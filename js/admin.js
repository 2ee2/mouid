(function () {
  "use strict";

  const ADMIN_SESSION_KEY = "rp_admin_active";
  const GH_SESSION_KEY = "royal_physics_gh_session_v1";
  const GH_CFG_KEY = "royal_physics_gh_cfg_v1";
  const ADMIN_DRAFT_KEY = "royal_physics_admin_draft_v1";

  const PUBLISHED_CACHE_KEY = "royal_physics_published_cache_v1";

  function openWorkspaceUI() {
    const authEl = document.getElementById("authScreen");
    const wsEl = document.getElementById("adminWorkspace");
    if (authEl) authEl.hidden = true;
    if (wsEl) wsEl.hidden = false;
    if (window.__RP_ADMIN_PANEL__ && typeof window.__RP_ADMIN_PANEL__.init === "function") {
      window.__RP_ADMIN_PANEL__.init();
    }
  }

  function pureSha256(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = "";
    const words = [];
    const asciiBitLength = ascii.length * 8;
    const hash = (pureSha256.h = pureSha256.h || []);
    const k = (pureSha256.k = pureSha256.k || []);
    let primeCounter = k.length;

    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }

    ascii += "\x80";
    while ((ascii.length % 64) - 56) ascii += "\x00";
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      if (j >> 8) return "";
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    const h = hash.slice(0);
    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = h.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = h[0], e = h[4];
        const temp1 =
          h[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & h[5]) ^ (~e & h[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & h[1]) ^ (a & h[2]) ^ (h[1] & h[2]));
        h[7] = h[6]; h[6] = h[5]; h[5] = h[4];
        h[4] = (h[3] + temp1) | 0;
        h[3] = h[2]; h[2] = h[1]; h[1] = h[0];
        h[0] = (temp1 + temp2) | 0;
      }
      for (let i = 0; i < 8; i++) h[i] = (h[i] + oldHash[i]) | 0;
    }

    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (h[i] >> (j * 8)) & 255;
        result += (b < 16 ? "0" : "") + b.toString(16);
      }
    }
    return result;
  }

  async function sha256Hex(str) {
    const bytes = new TextEncoder().encode(str);
    if (window.crypto && window.crypto.subtle) {
      try {
        const buf = await window.crypto.subtle.digest("SHA-256", bytes);
        return Array.from(new Uint8Array(buf))
          .map(function (b) { return b.toString(16).padStart(2, "0"); })
          .join("");
      } catch (_) {}
    }
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return pureSha256(binary);
  }

  function base64ToUtf8(b64) {
    const clean = String(b64 || "").replace(/\s+/g, "");
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }

  function detectGithubPagesRepo() {
    const host = (window.location.hostname || "").toLowerCase();
    if (!host.endsWith(".github.io")) return "";
    const owner = host.split(".")[0];
    const parts = (window.location.pathname || "/").split("/").filter(Boolean);
    if (parts.length > 0 && !/\.html?$/i.test(parts[0])) {
      return owner + "/" + parts[0];
    }
    return owner + "/" + owner + ".github.io";
  }

  function normalizeRepo(val) {
    let s = String(val || "").trim();
    s = s.replace(/^https?:\/\/github\.com\//i, "").replace(/\.git$/i, "").replace(/^\/+|\/+$/g, "");
    const parts = s.split("/").filter(Boolean);
    return parts.length >= 2 ? parts[0] + "/" + parts[1] : s;
  }

  async function ghGet(path, token) {
    const sep = path.includes("?") ? "&" : "?";
    const res = await fetch("https://api.github.com" + path + sep + "_ts=" + Date.now(), {
      cache: "no-store",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: "Bearer " + token,
        "X-GitHub-Api-Version": "2022-11-28"
      }
    });
    const payload = await res.json().catch(function () { return null; });
    if (!res.ok) {
      const err = new Error((payload && payload.message) || ("HTTP " + res.status));
      err.status = res.status;
      throw err;
    }
    return payload;
  }

  async function verifyGithubConnection(repoRaw, branchRaw, tokenRaw) {
    const repo = normalizeRepo(repoRaw || detectGithubPagesRepo());
    const token = String(tokenRaw || "").trim();
    if (!/^[^/]+\/[^/]+$/.test(repo)) {
      throw new Error("يرجى كتابة اسم المستودع بصيغة: username/repo");
    }
    if (!token) {
      throw new Error("يرجى إدخال رمز GitHub Token.");
    }
    const repoInfo = await ghGet("/repos/" + repo, token);
    if (repoInfo.permissions && repoInfo.permissions.push === false) {
      throw new Error("هذا الرمز للقراءة فقط ولا يملك صلاحية التعديل (Contents: Read and write).");
    }
    const branch = String(branchRaw || "").trim() || repoInfo.default_branch || "main";
    await ghGet("/repos/" + repo + "/git/ref/heads/" + encodeURIComponent(branch), token);

    let remoteData = null;
    try {
      const f = await ghGet("/repos/" + repo + "/contents/data/site-data.json?ref=" + encodeURIComponent(branch), token);
      if (f && f.content) remoteData = JSON.parse(base64ToUtf8(f.content));
    } catch (e) {
      if (e.status !== 404) throw e;
    }

    return { repo: repo, branch: branch, token: token, remoteData: remoteData };
  }

  async function loadAuthMeta() {
    if (window.location.protocol !== "file:") {
      try {
        const res = await fetch("data/site-data.json?v=" + Date.now(), { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          return (data && data.meta && data.meta.auth) || {};
        }
      } catch (_) {}
    }
    const def = window.__DEFAULT_SITE_DATA__;
    return (def && def.meta && def.meta.auth) || {};
  }

  function showError(msg) {
    const el = document.getElementById("authError");
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
    } else {
      el.hidden = false;
      el.textContent = msg;
    }
  }

  function bindRevealBtn(btnId, inputId) {
    const btn = document.getElementById(btnId);
    const inp = document.getElementById(inputId);
    if (!btn || !inp) return;
    btn.addEventListener("click", function () {
      const show = inp.type === "password";
      inp.type = show ? "text" : "password";
      btn.innerHTML = show ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
    });
  }

  window.__RP_ADMIN_CORE__ = {
    ADMIN_SESSION_KEY: ADMIN_SESSION_KEY,
    GH_SESSION_KEY: GH_SESSION_KEY,
    GH_CFG_KEY: GH_CFG_KEY,
    ADMIN_DRAFT_KEY: ADMIN_DRAFT_KEY,
    PUBLISHED_CACHE_KEY: PUBLISHED_CACHE_KEY,
    pureSha256: pureSha256,
    sha256Hex: sha256Hex,
    detectGithubPagesRepo: detectGithubPagesRepo,
    normalizeRepo: normalizeRepo,
    ghGet: ghGet,
    verifyGithubConnection: verifyGithubConnection,
    loadAuthMeta: loadAuthMeta
  };

  document.addEventListener("DOMContentLoaded", function () {
    bindRevealBtn("togglePwdBtn", "adminPasswordInput");
    bindRevealBtn("toggleTokenBtn", "ghTokenInput");

    if (sessionStorage.getItem(ADMIN_SESSION_KEY) === "1") {
      openWorkspaceUI();
      return;
    }

    const authMetaPromise = loadAuthMeta();
    const detectedRepo = detectGithubPagesRepo();

    if (detectedRepo) {
      document.getElementById("ghRepoInput").value = detectedRepo;
    }

    try {
      const savedGh = JSON.parse(localStorage.getItem(GH_CFG_KEY) || "null");
      if (savedGh && savedGh.token) {
        document.getElementById("ghRepoInput").value = savedGh.repo || detectedRepo || "";
        document.getElementById("ghBranchInput").value = savedGh.branch || "main";
        document.getElementById("ghTokenInput").value = savedGh.token;
        document.getElementById("ghReadyPill").hidden = false;
        document.getElementById("ghReadyText").textContent = "النشر التلقائي مفعّل ومربوط مع: " + (savedGh.repo || detectedRepo);
      }
    } catch (_) {}

    authMetaPromise.then(function (authMeta) {
      if (authMeta && authMeta.githubOnlyLogin) {
        document.getElementById("pwdGroup").hidden = true;
        document.getElementById("adminPasswordInput").required = false;
        document.getElementById("ghDetailsBox").open = true;
        document.getElementById("ghTokenInput").required = true;
      }
    });

    document.getElementById("adminLoginForm").addEventListener("submit", async function (e) {
      e.preventDefault();
      showError("");

      const btn = document.getElementById("loginSubmitBtn");
      const origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>جاري الدخول...</span>';

      try {
        const authMeta = await authMetaPromise;
        if (!authMeta.githubOnlyLogin) {
          const pwd = document.getElementById("adminPasswordInput").value;
          const salt = authMeta.passwordSalt || "royal-physics-2027";
          const expected = authMeta.passwordHash || "";
          const digest = await sha256Hex(salt + ":" + pwd);
          if (digest !== expected) {
            throw new Error("كلمة المرور غير صحيحة.");
          }
        }

        const repoVal = document.getElementById("ghRepoInput").value;
        const branchVal = document.getElementById("ghBranchInput").value;
        const tokenVal = document.getElementById("ghTokenInput").value.trim();

        if (tokenVal) {
          const gh = await verifyGithubConnection(repoVal, branchVal, tokenVal);
          sessionStorage.setItem(GH_SESSION_KEY, JSON.stringify({ repo: gh.repo, branch: gh.branch, token: gh.token }));
          if (document.getElementById("ghRememberCheck").checked) {
            localStorage.setItem(GH_CFG_KEY, JSON.stringify({ repo: gh.repo, branch: gh.branch, token: gh.token }));
          } else {
            localStorage.removeItem(GH_CFG_KEY);
          }
          if (gh.remoteData && !localStorage.getItem(ADMIN_DRAFT_KEY)) {
            localStorage.setItem(ADMIN_DRAFT_KEY, JSON.stringify(gh.remoteData));
          }
        } else {
          sessionStorage.removeItem(GH_SESSION_KEY);
        }

        sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
        btn.disabled = false;
        btn.innerHTML = origHtml;
        openWorkspaceUI();
      } catch (err) {
        let msg = err && err.message ? err.message : "فشل تسجيل الدخول";
        if (err && err.status === 401) msg = "رمز GitHub Token غير صالح أو منتهي الصلاحية.";
        if (err && err.status === 404) msg = "المستودع أو الفرع غير موجود على GitHub.";
        showError(msg);
        btn.disabled = false;
        btn.innerHTML = origHtml;
      }
    });
  });
})();
