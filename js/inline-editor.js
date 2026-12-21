(function () {
  "use strict";

  const ADMIN_SESSION_KEY = "rp_admin_active";
  const GH_SESSION_KEY = "royal_physics_gh_session_v1";
  const GH_CFG_KEY = "royal_physics_gh_cfg_v1";
  const ADMIN_DRAFT_KEY = "royal_physics_admin_draft_v1";
  const PUBLISHED_CACHE_KEY = "royal_physics_published_cache_v1";

  if (sessionStorage.getItem(ADMIN_SESSION_KEY) !== "1" || !window.__RP_SITE__) {
    return;
  }

  let visitorPreview = false;
  let autoPublishTimer = null;
  let isPublishing = false;
  let queuedPublish = false;
  const stagedImages = Object.create(null);
  const previewImageCache = Object.create(null);

  document.body.classList.add("rp-admin-mode");

  // =========================================================
  // Crypto & Utilities
  // =========================================================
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

  function randomHex(byteCount) {
    const arr = new Uint8Array(byteCount || 16);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr)
      .map(function (b) { return b.toString(16).padStart(2, "0"); })
      .join("");
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function sanitizeFilename(name) {
    return String(name || "image.png")
      .toLowerCase()
      .replace(/[^a-z0-9.\-_]/g, "-")
      .replace(/-+/g, "-");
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

  function parseArabicInt(str, fallback) {
    const normalized = String(str || "")
      .replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); })
      .replace(/[۰-۹]/g, function (d) { return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)); })
      .replace(/[^\d]/g, "");
    if (!normalized) return fallback || 0;
    const n = parseInt(normalized, 10);
    return isNaN(n) ? (fallback || 0) : n;
  }

  function getData() {
    return window.__RP_SITE__.getData();
  }

  function showToast(msg, type) {
    let old = document.getElementById("rpToastEl");
    if (old) old.remove();
    const el = document.createElement("div");
    el.id = "rpToastEl";
    el.className = "rp-toast " + (type || "");
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.remove();
    }, 3600);
  }

  // =========================================================
  // GitHub Session & Auto-Save Sync
  // =========================================================
  function getGithubSession() {
    try {
      const s = JSON.parse(sessionStorage.getItem(GH_SESSION_KEY) || "null");
      if (s && s.token && s.repo) return s;
      const saved = JSON.parse(localStorage.getItem(GH_CFG_KEY) || "null");
      if (saved && saved.token && saved.repo) return saved;
    } catch (_) {}
    return null;
  }

  function updateDockStatus(stateName, text) {
    const pill = document.getElementById("rpDockStatusPill");
    if (!pill) return;
    pill.className = "rp-dock-status " + (stateName || "");
    pill.textContent = text;
  }

  function refreshDockStatusDefault() {
    const gh = getGithubSession();
    if (gh) {
      updateDockStatus("is-synced", "✓ النشر التلقائي مفعّل (" + gh.repo + ")");
    } else {
      updateDockStatus("is-local", "⚠ محفوظ محلياً — اضغط لربط GitHub");
    }
  }

  async function ghRequest(path, token, opts) {
    const o = opts || {};
    const headers = Object.assign(
      {
        Accept: "application/vnd.github+json",
        Authorization: "Bearer " + token,
        "X-GitHub-Api-Version": "2022-11-28"
      },
      o.headers || {}
    );
    if (o.body && !headers["Content-Type"]) headers["Content-Type"] = "application/json";
    const res = await fetch("https://api.github.com" + path, {
      method: o.method || "GET",
      cache: "no-store",
      headers: headers,
      body: o.body ? JSON.stringify(o.body) : undefined
    });
    const payload = await res.json().catch(function () { return null; });
    if (!res.ok) {
      const err = new Error((payload && payload.message) || ("HTTP " + res.status));
      err.status = res.status;
      throw err;
    }
    return payload;
  }

  async function publishNow(manualClick) {
    const gh = getGithubSession();
    if (!gh) {
      if (manualClick) openGithubConnectModal();
      return;
    }
    if (isPublishing) {
      queuedPublish = true;
      return;
    }

    isPublishing = true;
    queuedPublish = false;
    updateDockStatus("is-saving", "جاري الحفظ التلقائي على الموقع...");

    try {
      const clean = deepClone(getData());
      clean.meta = clean.meta || {};
      clean.meta.version = (parseInt(clean.meta.version, 10) || 0) + 1;
      clean.meta.updatedAt = new Date().toISOString();

      // Convert any staged image references that still hold previewDataUrl?
      // Note: post.imageUrl & hero.teacherImage hold relative paths "img/posts/..."
      const jsonText = JSON.stringify(clean, null, 2) + "\n";
      const jsText = "window.__DEFAULT_SITE_DATA__ = " + jsonText.trimEnd() + ";\n";

      const usedPaths = new Set();
      (clean.posts || []).forEach(function (p) { if (p && p.imageUrl) usedPaths.add(p.imageUrl.trim()); });
      if (clean.hero && clean.hero.teacherImage) usedPaths.add(clean.hero.teacherImage.trim());

      const uploadedImageEntries = [];
      for (const imgPath of Object.keys(stagedImages)) {
        if (!usedPaths.has(imgPath)) continue;
        const blob = await ghRequest("/repos/" + gh.repo + "/git/blobs", gh.token, {
          method: "POST",
          body: { content: stagedImages[imgPath].base64, encoding: "base64" }
        });
        uploadedImageEntries.push({ path: imgPath, mode: "100644", type: "blob", sha: blob.sha });
      }

      const treeEntries = [
        { path: "data/site-data.json", mode: "100644", type: "blob", content: jsonText },
        { path: "js/site-data.js", mode: "100644", type: "blob", content: jsText }
      ].concat(uploadedImageEntries);

      const getRefPath = "/repos/" + gh.repo + "/git/ref/heads/" + encodeURIComponent(gh.branch || "main");
      const patchRefPath = "/repos/" + gh.repo + "/git/refs/heads/" + encodeURIComponent(gh.branch || "main");
      let committed = false;
      for (let attempt = 0; attempt < 3 && !committed; attempt++) {
        const refRaw = await ghRequest(getRefPath + "?_ts=" + Date.now(), gh.token);
        const refObj = Array.isArray(refRaw)
          ? (refRaw.find(function (r) { return r.ref === "refs/heads/" + (gh.branch || "main"); }) || refRaw[0])
          : refRaw;
        const latestCommitSha = refObj.object.sha;
        const commitObj = await ghRequest("/repos/" + gh.repo + "/git/commits/" + latestCommitSha, gh.token);
        const baseTreeSha = commitObj.tree.sha;

        const newTree = await ghRequest("/repos/" + gh.repo + "/git/trees", gh.token, {
          method: "POST",
          body: { base_tree: baseTreeSha, tree: treeEntries }
        });

        const newCommit = await ghRequest("/repos/" + gh.repo + "/git/commits", gh.token, {
          method: "POST",
          body: {
            message: "Live edit via Admin Mode (" + clean.meta.updatedAt.slice(0, 16) + ")",
            tree: newTree.sha,
            parents: [latestCommitSha]
          }
        });

        try {
          await ghRequest(patchRefPath, gh.token, {
            method: "PATCH",
            body: { sha: newCommit.sha }
          });
          committed = true;
        } catch (patchErr) {
          const isFastForwardErr = patchErr && patchErr.status === 422 && /fast\s*forward/i.test(patchErr.message || "");
          if (!isFastForwardErr || attempt === 2) throw patchErr;
        }
      }

      for (const k of Object.keys(stagedImages)) delete stagedImages[k];
      localStorage.removeItem(ADMIN_DRAFT_KEY);
      try {
        localStorage.setItem(PUBLISHED_CACHE_KEY, JSON.stringify({
          version: clean.meta.version,
          data: clean,
          ts: Date.now()
        }));
      } catch (_) {}

      const isPagesOrigin = window.location.protocol !== "file:";
      updateDockStatus(
        "is-synced",
        isPagesOrigin
          ? "✓ تم الرفع لـ GitHub — جاري تحديث الموقع (30-60 ثانية)"
          : "✓ تم الحفظ والنشر للجميع (" + new Date().toLocaleTimeString("ar-IQ", { hour: "2-digit", minute: "2-digit" }) + ")"
      );
      if (manualClick) {
        showToast(
          isPagesOrigin
            ? "تم الرفع إلى GitHub! جاري بناء التحديث ليظهر لجميع الزوار (يستغرق عادة 30-60 ثانية)."
            : "تم حفظ التعديلات ونشرها على المستودع!",
          "ok"
        );
      }
      monitorLiveDeployment(gh, clean.meta.version);
    } catch (err) {
      updateDockStatus("is-local", "⚠ تعذر النشر — اضغط للمحاولة");
      showToast("خطأ في النشر: " + (err.message || "تحقق من رمز GitHub أو الصلاحيات"), "err");
    } finally {
      isPublishing = false;
      if (queuedPublish) {
        publishNow(false);
      }
    }
  }

  let deployPollTimer = null;
  function monitorLiveDeployment(gh, expectedVersion) {
    clearInterval(deployPollTimer);
    if (window.location.protocol === "file:") return;

    ghRequest("/repos/" + gh.repo + "?_ts=" + Date.now(), gh.token)
      .then(function (repoInfo) {
        if (repoInfo && repoInfo.private && !repoInfo.has_pages) {
          showToast("تنبيه: المستودع خاص (Private) و GitHub Pages غير مفعّل عليه في الحساب المجاني — حوّل المستودع إلى Public لكي يظهر التعديل للزوار.", "err");
        }
      })
      .catch(function () {});

    let checks = 0;
    deployPollTimer = setInterval(function () {
      checks++;
      if (checks > 24 || isPublishing) {
        clearInterval(deployPollTimer);
        return;
      }
      fetch("data/site-data.json?v=" + Date.now(), { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (live) {
          const liveVer = (live && live.meta && parseInt(live.meta.version, 10)) || 0;
          if (liveVer >= expectedVersion) {
            clearInterval(deployPollTimer);
            try { localStorage.removeItem(PUBLISHED_CACHE_KEY); } catch (_) {}
            updateDockStatus("is-synced", "✓ تم النشر والتحديث للجميع (" + new Date().toLocaleTimeString("ar-IQ", { hour: "2-digit", minute: "2-digit" }) + ")");
            showToast("تم تطبيق التحديث على الموقع العام بنجاح لجميع الزوار!", "ok");
          }
        })
        .catch(function () {});
    }, 5000);
  }

  function saveDraftAndScheduleSync(immediateGitHub) {
    try {
      localStorage.setItem(ADMIN_DRAFT_KEY, JSON.stringify(getData()));
    } catch (_) {}
    if (getGithubSession()) {
      clearTimeout(autoPublishTimer);
      if (immediateGitHub) {
        publishNow(false);
      } else {
        updateDockStatus("is-saving", "جاري حفظ التعديل...");
        autoPublishTimer = setTimeout(function () {
          publishNow(false);
        }, 2000);
      }
    } else {
      refreshDockStatusDefault();
    }
  }

  function applyAndRedecorate(immediateGitHub) {
    window.__RP_SITE__.applySiteData(getData());
    decorateAll();
    saveDraftAndScheduleSync(immediateGitHub);
  }

  // =========================================================
  // Inline Editable Binding Helpers
  // =========================================================
  function bindEditable(el, getter, setter, opts) {
    if (!el) return;
    const o = opts || {};
    el.dataset.rpEditable = "1";
    el.setAttribute("contenteditable", visitorPreview ? "false" : "true");

    el._rpGetter = getter;
    el._rpSetter = setter;
    el._rpOpts = o;

    if (el.dataset.rpBound === "1") return;
    el.dataset.rpBound = "1";

    el.addEventListener("input", function () {
      const raw = o.multiline ? el.innerText : el.textContent;
      el._rpSetter(raw);
      saveDraftAndScheduleSync(false);
    });

    el.addEventListener("keydown", function (e) {
      if (!o.multiline && e.key === "Enter") {
        e.preventDefault();
        el.blur();
      }
    });

    el.addEventListener("paste", function (e) {
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData("text/plain");
      if (document.queryCommandSupported && document.queryCommandSupported("insertText")) {
        document.execCommand("insertText", false, text);
      } else {
        el.textContent += text;
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });

    el.addEventListener("click", function (e) {
      if (!visitorPreview && el.closest("a")) {
        e.preventDefault();
        e.stopPropagation();
      }
    });
  }

  function bindById(id, getter, setter, opts) {
    bindEditable(document.getElementById(id), getter, setter, opts);
  }

  function bindLinkClick(el, title, getLinkObj, saveLinkObj, hideTextField) {
    if (!el) return;
    el.dataset.rpLinkEditable = "1";
    if (el.dataset.rpLinkBound === "1") {
      el._rpLinkCfg = { title: title, get: getLinkObj, save: saveLinkObj, hideText: hideTextField };
      return;
    }
    el.dataset.rpLinkBound = "1";
    el._rpLinkCfg = { title: title, get: getLinkObj, save: saveLinkObj, hideText: hideTextField };

    el.addEventListener("click", function (e) {
      if (visitorPreview) return;
      // If user clicked directly on editable text span inside button, let them edit text or open link modal?
      // Better: clicking button background/icon opens Link Modal, or small pencil handles it cleanly!
      if (e.target.closest('[data-rp-editable="1"]')) return;
      e.preventDefault();
      e.stopPropagation();
      const cfg = el._rpLinkCfg;
      openLinkModal(cfg.title, cfg.get(), cfg.save, cfg.hideText);
    });
  }

  // =========================================================
  // Page Decoration (Attaches Inline Controls to DOM)
  // =========================================================
  function removeOldAdminBars(root) {
    (root || document).querySelectorAll(".rp-card-admin-bar, .rp-section-toolbar, .rp-item-del-chip, .rp-stat-plus-toggle").forEach(function (n) {
      n.remove();
    });
  }

  function decoratePosts() {
    const data = getData();
    const section = document.getElementById("updates");
    const grid = document.getElementById("updatesGrid");
    if (!section || !grid) return;

    const toolbar = document.createElement("div");
    toolbar.className = "rp-section-toolbar rp-admin-ui-el";
    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "rp-inline-add-btn";
    addBtn.innerHTML = '<i class="fas fa-plus-circle"></i> <span>نشر منشور أو تبليغ جديد</span>';
    addBtn.addEventListener("click", function () { openPostModal(null); });
    toolbar.appendChild(addBtn);
    grid.parentNode.insertBefore(toolbar, grid);

    grid.querySelectorAll(".update-card").forEach(function (card) {
      const postId = card.dataset.postId;
      const post = (data.posts || []).find(function (p) { return p.id === postId; });
      if (!post) return;

      const bar = document.createElement("div");
      bar.className = "rp-card-admin-bar rp-admin-ui-el";

      const editBtn = mkMiniBtn('<i class="fas fa-edit"></i> تعديل كامل', function () {
        openPostModal(post);
      });
      const pinBtn = mkMiniBtn(post.pinned ? "إلغاء التثبيت" : "📌 تثبيت", function () {
        post.pinned = !post.pinned;
        applyAndRedecorate(true);
      });
      const pubBtn = mkMiniBtn(post.published !== false ? "إخفاء" : "نشر للطلبة", function () {
        post.published = post.published === false;
        applyAndRedecorate(true);
      });
      const delBtn = mkMiniBtn('<i class="fas fa-trash-alt"></i> حذف', function () {
        if (!window.confirm("حذف هذا المنشور؟")) return;
        const idx = data.posts.indexOf(post);
        if (idx > -1) data.posts.splice(idx, 1);
        applyAndRedecorate(true);
      }, true);

      bar.appendChild(editBtn);
      bar.appendChild(pinBtn);
      bar.appendChild(pubBtn);
      bar.appendChild(delBtn);
      card.insertBefore(bar, card.firstChild);

      // Direct inline edit for post title & summary
      if (post.imageUrl && previewImageCache[post.imageUrl]) {
        const imgEl = card.querySelector(".update-media img");
        if (imgEl) imgEl.src = previewImageCache[post.imageUrl];
      }
      bindEditable(card.querySelector(".update-title"), () => post.title, (v) => { post.title = v; });
      bindEditable(card.querySelector(".update-summary"), () => post.summary, (v) => { post.summary = v; }, { multiline: true });

      const cta = card.querySelector(".update-cta-btn");
      if (cta) {
        bindLinkClick(cta, "تعديل زر المنشور", () => ({ text: post.ctaLabel, url: post.ctaUrl }), (res) => {
          post.ctaLabel = res.text;
          post.ctaUrl = res.url;
          applyAndRedecorate(true);
        });
      }
    });
  }

  function decorateStatsRow(selector, statsArr) {
    const row = document.querySelector(selector);
    if (!row || !Array.isArray(statsArr)) return;
    row.querySelectorAll("[data-stat-index], [data-ch-stat-index]").forEach(function (box, idx) {
      const st = statsArr[idx];
      if (!st) return;
      const strongEl = box.querySelector("strong");
      const labelEl = box.querySelector("span");
      if (strongEl) {
        strongEl.textContent = String(st.count != null ? st.count : 0);
        bindEditable(strongEl, () => String(st.count || 0), (v) => {
          st.count = parseArabicInt(v, 0);
          strongEl.setAttribute("data-count", String(st.count));
        });
      }
      bindEditable(labelEl, () => st.label, (v) => { st.label = v; });

      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "rp-stat-plus-toggle rp-admin-ui-el";
      toggle.textContent = st.plus ? "إزالة +" : "إضافة +";
      toggle.addEventListener("click", function () {
        st.plus = !st.plus;
        applyAndRedecorate(true);
      });
      box.appendChild(toggle);
    });
  }

  function decorateAboutAndChannel() {
    const data = getData();
    const about = data.about || {};
    const ch = data.channel || {};
    const brand = data.brand || {};

    bindById("aboutBadgeText", () => about.badge, (v) => { about.badge = v; });
    bindById("aboutKicker", () => about.kicker, (v) => { about.kicker = v; });
    bindById("aboutName", () => about.name, (v) => { about.name = v; });
    bindById("aboutRole", () => about.role, (v) => { about.role = v; });
    bindById("aboutBio", () => about.bio, (v) => { about.bio = v; }, { multiline: true });
    bindById("aboutYearPillText", () => about.yearPill, (v) => { about.yearPill = v; });

    document.querySelectorAll("#aboutHighlightsGrid .about-highlight-card").forEach(function (card, idx) {
      const item = (about.highlights || [])[idx];
      if (!item) return;
      bindEditable(card.querySelector("strong"), () => item.title, (v) => { item.title = v; });
      bindEditable(card.querySelector("span"), () => item.subtitle, (v) => { item.subtitle = v; });
    });

    const featList = document.getElementById("aboutFeaturesList");
    if (featList && Array.isArray(about.features)) {
      featList.querySelectorAll("li").forEach(function (li, idx) {
        const sp = li.querySelector("span");
        bindEditable(sp, () => about.features[idx], (v) => { about.features[idx] = v; });
        const del = document.createElement("button");
        del.type = "button";
        del.className = "rp-item-del-chip rp-admin-ui-el";
        del.textContent = "×";
        del.title = "حذف الميزة";
        del.addEventListener("click", function () {
          about.features.splice(idx, 1);
          applyAndRedecorate(true);
        });
        li.appendChild(del);
      });
      const addWrap = document.createElement("li");
      addWrap.className = "rp-admin-ui-el";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rp-inline-add-btn";
      btn.textContent = "+ إضافة ميزة";
      btn.addEventListener("click", function () {
        about.features.push("ميزة جديدة");
        applyAndRedecorate(true);
      });
      addWrap.appendChild(btn);
      featList.appendChild(addWrap);
    }

    const tagsWrap = document.getElementById("aboutTags");
    if (tagsWrap && Array.isArray(about.tags)) {
      tagsWrap.querySelectorAll(".about-tag").forEach(function (sp, idx) {
        bindEditable(sp, () => about.tags[idx], (v) => { about.tags[idx] = v; });
        const del = document.createElement("button");
        del.type = "button";
        del.className = "rp-item-del-chip rp-admin-ui-el";
        del.textContent = "×";
        del.addEventListener("click", function () {
          about.tags.splice(idx, 1);
          applyAndRedecorate(true);
        });
        sp.parentNode.insertBefore(del, sp.nextSibling);
      });
      const addTagBtn = document.createElement("button");
      addTagBtn.type = "button";
      addTagBtn.className = "rp-inline-add-btn rp-admin-ui-el";
      addTagBtn.textContent = "+ وسم";
      addTagBtn.addEventListener("click", function () {
        about.tags.push("📌 وسم جديد");
        applyAndRedecorate(true);
      });
      tagsWrap.appendChild(addTagBtn);
    }

    decorateStatsRow("#aboutStatsRow", about.stats);

    bindById("channelEyebrow", () => ch.eyebrow, (v) => { ch.eyebrow = v; });
    bindById("channelTitle", () => ch.title, (v) => { ch.title = v; });
    bindById("channelSubtitle", () => ch.subtitle, (v) => { ch.subtitle = v; });
    bindById("channelName", () => ch.name, (v) => { ch.name = v; });
    bindById("channelDesc", () => ch.description, (v) => { ch.description = v; });
    bindById("channelSubscribeText", () => ch.subscribeText, (v) => { ch.subscribeText = v; });

    decorateStatsRow("#channelStatsRow", ch.stats);

    bindLinkClick(document.getElementById("channelSubscribeBtn"), "تعديل زر الاشتراك بالقناة", () => ({
      text: ch.subscribeText, url: brand.youtubeUrl
    }), (res) => {
      ch.subscribeText = res.text;
      brand.youtubeUrl = res.url;
      applyAndRedecorate(true);
    });
    bindLinkClick(document.getElementById("channelInstaLink"), "رابط إنستغرام", () => ({
      text: "", url: brand.instagramUrl
    }), (res) => {
      brand.instagramUrl = res.url;
      applyAndRedecorate(true);
    }, true);
    bindLinkClick(document.getElementById("channelTgLink"), "رابط التليكرام", () => ({
      text: "", url: brand.telegramUrl
    }), (res) => {
      brand.telegramUrl = res.url;
      applyAndRedecorate(true);
    }, true);
  }

  function decorateChapters() {
    const data = getData();
    const chapters = data.chapters || {};
    bindById("chaptersEyebrow", () => chapters.eyebrow, (v) => { chapters.eyebrow = v; });
    bindById("chaptersTitle", () => chapters.title, (v) => { chapters.title = v; });
    bindById("chaptersSubtitle", () => chapters.subtitle, (v) => { chapters.subtitle = v; });

    const grid = document.getElementById("chaptersMatrixGrid");
    if (!grid) return;

    const toolbar = document.createElement("div");
    toolbar.className = "rp-section-toolbar rp-admin-ui-el";
    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "rp-inline-add-btn";
    addBtn.innerHTML = '<i class="fas fa-plus"></i> <span>إضافة فصل جديد</span>';
    addBtn.addEventListener("click", function () {
      const next = String((chapters.items || []).length + 1).padStart(2, "0");
      chapters.items.push({
        id: "CH-" + next,
        weight: "10-15 درجة",
        title: "فصل جديد",
        sub: "New Chapter",
        description: "اضغط هنا لكتابة وصف الفصل...",
        lectures: "10 محاضرات",
        linkText: "مشاهدة",
        linkUrl: (data.brand && data.brand.youtubeUrl) || "https://www.youtube.com/@Mouid92"
      });
      applyAndRedecorate(true);
    });
    toolbar.appendChild(addBtn);
    grid.parentNode.insertBefore(toolbar, grid);

    grid.querySelectorAll(".matrix-card").forEach(function (card, idx) {
      const ch = (chapters.items || [])[idx];
      if (!ch) return;

      const bar = document.createElement("div");
      bar.className = "rp-card-admin-bar rp-admin-ui-el";
      bar.appendChild(mkMiniBtn('<i class="fas fa-link"></i> رابط الفصل', function () {
        openLinkModal("رابط صفحة " + ch.title, { text: ch.linkText, url: ch.linkUrl }, function (res) {
          ch.linkText = res.text;
          ch.linkUrl = res.url;
          applyAndRedecorate(true);
        });
      }));
      bar.appendChild(mkMiniBtn('<i class="fab fa-youtube"></i> كورس يوتيوب', function () {
        openLinkModal("رابط كورس يوتيوب: " + ch.title, { text: ch.courseText || "كورس الفصل", url: ch.courseUrl || "" }, function (res) {
          ch.courseText = res.text;
          ch.courseUrl = res.url;
          applyAndRedecorate(true);
        });
      }));
      bar.appendChild(mkMiniBtn('<i class="fas fa-trash-alt"></i> حذف', function () {
        if (!window.confirm("حذف هذا الفصل؟")) return;
        chapters.items.splice(idx, 1);
        applyAndRedecorate(true);
      }, true));
      card.insertBefore(bar, card.firstChild);

      bindEditable(card.querySelector(".matrix-id"), () => ch.id, (v) => { ch.id = v; });
      bindEditable(card.querySelector(".matrix-weight"), () => ch.weight, (v) => { ch.weight = v; });
      bindEditable(card.querySelector("h3"), () => ch.title, (v) => { ch.title = v; });
      bindEditable(card.querySelector(".matrix-sub"), () => ch.sub, (v) => { ch.sub = v; });
      bindEditable(card.querySelector("p"), () => ch.description, (v) => { ch.description = v; }, { multiline: true });
      bindEditable(card.querySelector(".lectures-text"), () => ch.lectures, (v) => { ch.lectures = v; });
      bindEditable(card.querySelector(".chap-link-text"), () => ch.linkText, (v) => { ch.linkText = v; });
      bindLinkClick(card.querySelector(".btn-open-chap"), "رابط الفصل", () => ({ text: ch.linkText, url: ch.linkUrl }), (res) => {
        ch.linkText = res.text;
        ch.linkUrl = res.url;
        applyAndRedecorate(true);
      });
    });
  }

  function decorateRoadmapAndVip() {
    const data = getData();
    const roadmap = data.roadmap || {};
    const vip = data.vip || {};

    bindById("roadmapEyebrow", () => roadmap.eyebrow, (v) => { roadmap.eyebrow = v; });
    bindById("roadmapTitle", () => roadmap.title, (v) => { roadmap.title = v; });
    bindById("roadmapSubtitle", () => roadmap.subtitle, (v) => { roadmap.subtitle = v; });

    const stepper = document.getElementById("roadmapStepper");
    if (stepper) {
      const toolbar = document.createElement("div");
      toolbar.className = "rp-section-toolbar rp-admin-ui-el";
      toolbar.style.marginTop = "20px";
      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "rp-inline-add-btn";
      addBtn.textContent = "+ إضافة مرحلة جديدة";
      addBtn.addEventListener("click", function () {
        const next = String((roadmap.steps || []).length + 1).padStart(2, "0");
        roadmap.steps.push({ num: next, title: "مرحلة جديدة", description: "اضغط لكتابة تفاصيل المرحلة..." });
        applyAndRedecorate(true);
      });
      toolbar.appendChild(addBtn);
      stepper.parentNode.insertBefore(toolbar, stepper);

      stepper.querySelectorAll(".timeline-step").forEach(function (box, idx) {
        const step = (roadmap.steps || [])[idx];
        if (!step) return;
        const bar = document.createElement("div");
        bar.className = "rp-card-admin-bar rp-admin-ui-el";
        bar.appendChild(mkMiniBtn('<i class="fas fa-trash-alt"></i> حذف', function () {
          if (!window.confirm("حذف هذه المرحلة؟")) return;
          roadmap.steps.splice(idx, 1);
          applyAndRedecorate(true);
        }, true));
        box.insertBefore(bar, box.firstChild);

        bindEditable(box.querySelector(".step-num"), () => step.num, (v) => { step.num = v; });
        bindEditable(box.querySelector("h4"), () => step.title, (v) => { step.title = v; });
        bindEditable(box.querySelector("p"), () => step.description, (v) => { step.description = v; }, { multiline: true });
      });
    }

    bindById("vipEyebrow", () => vip.eyebrow, (v) => { vip.eyebrow = v; });
    bindById("vipTitle", () => vip.title, (v) => { vip.title = v; });
    bindById("vipDesc", () => vip.description, (v) => { vip.description = v; }, { multiline: true });
    bindById("vipCtaText", () => vip.ctaText, (v) => { vip.ctaText = v; });
    bindById("vipSideTitle", () => vip.sideTitle, (v) => { vip.sideTitle = v; });
    bindById("vipSideSubtitle", () => vip.sideSubtitle, (v) => { vip.sideSubtitle = v; });
    bindById("vipSideBatch", () => vip.sideBatch, (v) => { vip.sideBatch = v; });

    bindLinkClick(document.getElementById("vipCtaBtn"), "رابط الاشتراك في الدورة", () => ({
      text: vip.ctaText, url: vip.ctaUrl
    }), (res) => {
      vip.ctaText = res.text;
      vip.ctaUrl = res.url;
      applyAndRedecorate(true);
    });

    const perksList = document.getElementById("vipPerksList");
    if (perksList && Array.isArray(vip.perks)) {
      perksList.querySelectorAll("li").forEach(function (li, idx) {
        bindEditable(li.querySelector("span"), () => vip.perks[idx], (v) => { vip.perks[idx] = v; });
        const del = document.createElement("button");
        del.type = "button";
        del.className = "rp-item-del-chip rp-admin-ui-el";
        del.textContent = "×";
        del.addEventListener("click", function () {
          vip.perks.splice(idx, 1);
          applyAndRedecorate(true);
        });
        li.appendChild(del);
      });
      const addLi = document.createElement("li");
      addLi.className = "rp-admin-ui-el";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rp-inline-add-btn";
      btn.textContent = "+ إضافة ميزة للدورة";
      btn.addEventListener("click", function () {
        vip.perks.push("ميزة جديدة في الدورة");
        applyAndRedecorate(true);
      });
      addLi.appendChild(btn);
      perksList.appendChild(addLi);
    }
  }

  function decorateFame() {
    const data = getData();
    const fame = data.fame || {};

    bindById("fameEyebrow", () => fame.eyebrow, (v) => { fame.eyebrow = v; });
    bindById("fameTitle", () => fame.title, (v) => { fame.title = v; });
    bindById("fameSubtitle", () => fame.subtitle, (v) => { fame.subtitle = v; });
    bindById("fameRatingScore", () => fame.ratingScore, (v) => { fame.ratingScore = v; });
    bindById("fameRatingSubtitle", () => fame.ratingSubtitle, (v) => { fame.ratingSubtitle = v; });

    document.querySelectorAll("#fameRatingBars .rating-bar-row").forEach(function (row, idx) {
      const barObj = (fame.ratingBars || [])[idx];
      if (!barObj) return;
      const pctSpan = row.querySelector(".rating-bar-pct");
      const fill = row.querySelector(".rating-bar-fill");
      bindEditable(pctSpan, () => String(barObj.pct), (v) => {
        const num = Math.max(0, Math.min(100, parseArabicInt(v, 0)));
        barObj.pct = num;
        if (fill) {
          fill.setAttribute("data-pct", String(num));
          fill.style.width = num + "%";
        }
      });
    });

    const grid = document.getElementById("fameGrid");
    if (!grid) return;
    const toolbar = document.createElement("div");
    toolbar.className = "rp-section-toolbar rp-admin-ui-el";
    toolbar.style.marginTop = "24px";
    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "rp-inline-add-btn";
    addBtn.textContent = "+ إضافة شهادة طالب متفوق";
    addBtn.addEventListener("click", function () {
      fame.testimonials.push({
        initial: "ط",
        avatarStyle: "primary",
        name: "اسم الطالب",
        role: "الكلية • الجامعة",
        quote: "\"اكتب تجربة الطالب هنا...\"",
        score: "درجة الفيزياء: 100% وزاري"
      });
      applyAndRedecorate(true);
    });
    toolbar.appendChild(addBtn);
    grid.parentNode.insertBefore(toolbar, grid);

    grid.querySelectorAll(".fame-badge-card").forEach(function (card, idx) {
      const item = (fame.testimonials || [])[idx];
      if (!item) return;

      const bar = document.createElement("div");
      bar.className = "rp-card-admin-bar rp-admin-ui-el";
      bar.appendChild(mkMiniBtn("تبديل اللون", function () {
        const order = ["primary", "plasma", "gold"];
        item.avatarStyle = order[(order.indexOf(item.avatarStyle || "primary") + 1) % order.length];
        applyAndRedecorate(true);
      }));
      bar.appendChild(mkMiniBtn('<i class="fas fa-trash-alt"></i> حذف', function () {
        if (!window.confirm("حذف هذه الشهادة؟")) return;
        fame.testimonials.splice(idx, 1);
        applyAndRedecorate(true);
      }, true));
      card.insertBefore(bar, card.firstChild);

      bindEditable(card.querySelector(".fame-avatar"), () => item.initial, (v) => { item.initial = v.slice(0, 2); });
      bindEditable(card.querySelector(".fame-details h4"), () => item.name, (v) => { item.name = v; });
      bindEditable(card.querySelector(".fame-details span"), () => item.role, (v) => { item.role = v; });
      bindEditable(card.querySelector(".fame-quote"), () => item.quote, (v) => { item.quote = v; }, { multiline: true });
      bindEditable(card.querySelector(".fame-score-pill"), () => item.score, (v) => { item.score = v; });
    });
  }

  function decorateBrandHeroAndFooter() {
    const data = getData();
    const brand = data.brand || {};
    const hero = data.hero || {};
    const ann = data.announcementBar || {};

    bindById("navBrandName", () => brand.name, (v) => { brand.name = v; });
    bindById("navBrandTagline", () => brand.headerTagline, (v) => { brand.headerTagline = v; });
    bindById("navTelegramText", () => brand.telegramLabel, (v) => { brand.telegramLabel = v; });

    bindById("liveAnnBadgeText", () => ann.badge, (v) => { ann.badge = v; });
    bindById("liveAnnText", () => ann.text, (v) => { ann.text = v; });
    bindById("liveAnnLinkText", () => ann.linkText, (v) => { ann.linkText = v; });
    bindLinkClick(document.getElementById("liveAnnLink"), "رابط شريط التبليغ", () => ({
      text: ann.linkText, url: ann.linkUrl
    }), (res) => {
      ann.linkText = res.text;
      ann.linkUrl = res.url;
      applyAndRedecorate(true);
    });

    bindById("heroLiveTag", () => hero.liveTag, (v) => { hero.liveTag = v; });
    bindById("heroTitle1", () => hero.titleLine1, (v) => { hero.titleLine1 = v; });
    bindById("heroTitle2", () => hero.titleLine2, (v) => { hero.titleLine2 = v; });
    bindById("heroTitleHighlight", () => hero.titleHighlight, (v) => { hero.titleHighlight = v; });
    bindById("heroLead", () => hero.lead, (v) => { hero.lead = v; }, { multiline: true });
    bindById("heroPrimaryBtnText", () => hero.primaryBtnText, (v) => { hero.primaryBtnText = v; });
    bindById("heroSecondaryBtnText", () => hero.secondaryBtnText, (v) => { hero.secondaryBtnText = v; });
    bindById("heroCardName", () => hero.cardName, (v) => { hero.cardName = v; });
    bindById("heroCardSubtitle", () => hero.cardSubtitle, (v) => { hero.cardSubtitle = v; });
    if (hero.teacherImage && previewImageCache[hero.teacherImage]) {
      ["heroTeacherImg", "aboutTeacherImg", "channelAvatarImg"].forEach(function (imgId) {
        const im = document.getElementById(imgId);
        if (im) im.src = previewImageCache[hero.teacherImage];
      });
    }

    bindById("updatesEyebrow", () => data.updatesSection.eyebrow, (v) => { data.updatesSection.eyebrow = v; });
    bindById("updatesTitle", () => data.updatesSection.title, (v) => { data.updatesSection.title = v; });
    bindById("updatesSubtitle", () => data.updatesSection.subtitle, (v) => { data.updatesSection.subtitle = v; });

    bindById("footerBrandName", () => brand.name, (v) => { brand.name = v; });
    bindById("footerBrandTagline", () => brand.footerTagline, (v) => { brand.footerTagline = v; });
    bindById("footerDesc", () => brand.footerDescription, (v) => { brand.footerDescription = v; }, { multiline: true });
    bindById("footerChannelsTitle", () => brand.channelsTitle, (v) => { brand.channelsTitle = v; });
    bindById("footerChannelsDesc", () => brand.channelsDescription, (v) => { brand.channelsDescription = v; });
    bindById("footerChannelsBtnText", () => brand.channelsButtonText, (v) => { brand.channelsButtonText = v; });
    bindById("footerCopyright", () => brand.copyright, (v) => { brand.copyright = v; });
    bindById("footerNote", () => brand.footerNote, (v) => { brand.footerNote = v; });

    bindLinkClick(document.getElementById("navTelegramBtn"), "زر التليكرام العلوي", () => ({
      text: brand.telegramLabel, url: brand.telegramUrl
    }), (res) => {
      brand.telegramLabel = res.text;
      brand.telegramUrl = res.url;
      applyAndRedecorate(true);
    });
    bindLinkClick(document.getElementById("heroPrimaryBtn"), "الزر الرئيسي في الواجهة", () => ({
      text: hero.primaryBtnText, url: hero.primaryBtnUrl
    }), (res) => {
      hero.primaryBtnText = res.text;
      hero.primaryBtnUrl = res.url;
      applyAndRedecorate(true);
    });
    bindLinkClick(document.getElementById("heroSecondaryBtn"), "الزر الثانوي في الواجهة", () => ({
      text: hero.secondaryBtnText, url: hero.secondaryBtnUrl
    }), (res) => {
      hero.secondaryBtnText = res.text;
      hero.secondaryBtnUrl = res.url;
      applyAndRedecorate(true);
    });
    bindLinkClick(document.getElementById("footerChannelsBtn"), "زر التليكرام بالفوتر", () => ({
      text: brand.channelsButtonText, url: brand.telegramUrl
    }), (res) => {
      brand.channelsButtonText = res.text;
      brand.telegramUrl = res.url;
      applyAndRedecorate(true);
    });
  }

  function mkMiniBtn(html, onClick, isDanger) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "rp-mini-btn" + (isDanger ? " danger" : "");
    btn.innerHTML = html;
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      onClick();
    });
    return btn;
  }

  function decorateAll() {
    removeOldAdminBars(document);
    decorateBrandHeroAndFooter();
    decoratePosts();
    decorateAboutAndChannel();
    decorateChapters();
    decorateRoadmapAndVip();
    decorateFame();
  }

  // =========================================================
  // Modals (Post Composer, Announcement Bar, Link, GitHub, Security)
  // =========================================================
  function ensureModalContainer() {
    let backdrop = document.getElementById("rpModalBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "rpModalBackdrop";
      backdrop.className = "rp-modal-backdrop rp-admin-ui-el";
      backdrop.hidden = true;
      backdrop.addEventListener("click", function (e) {
        if (e.target === backdrop) backdrop.hidden = true;
      });
      document.body.appendChild(backdrop);
    }
    return backdrop;
  }

  function openModal(title, bodyEl) {
    const backdrop = ensureModalContainer();
    backdrop.innerHTML = "";
    const box = document.createElement("div");
    box.className = "rp-modal";

    const head = document.createElement("div");
    head.className = "rp-modal-head";
    const h3 = document.createElement("h3");
    h3.textContent = title;
    const closeBtn = mkMiniBtn('<i class="fas fa-times"></i>', function () {
      backdrop.hidden = true;
    });
    head.appendChild(h3);
    head.appendChild(closeBtn);
    box.appendChild(head);
    box.appendChild(bodyEl);
    backdrop.appendChild(box);
    backdrop.hidden = false;
  }

  function closeModal() {
    const backdrop = document.getElementById("rpModalBackdrop");
    if (backdrop) backdrop.hidden = true;
  }

  function makeField(labelText, inputEl) {
    const wrap = document.createElement("div");
    wrap.className = "rp-field";
    const lbl = document.createElement("label");
    lbl.textContent = labelText;
    wrap.appendChild(lbl);
    wrap.appendChild(inputEl);
    return wrap;
  }

  function openLinkModal(title, current, onSave, hideTextField) {
    const form = document.createElement("form");
    const txtInp = document.createElement("input");
    txtInp.className = "rp-input";
    txtInp.value = current.text || "";

    const urlInp = document.createElement("input");
    urlInp.className = "rp-input ltr";
    urlInp.value = current.url || "";
    urlInp.placeholder = "https://... أو #section";

    if (!hideTextField) form.appendChild(makeField("نص الزر", txtInp));
    form.appendChild(makeField("الرابط (URL)", urlInp));

    const acts = document.createElement("div");
    acts.className = "rp-modal-actions";
    const saveBtn = document.createElement("button");
    saveBtn.type = "submit";
    saveBtn.className = "rp-dock-btn primary";
    saveBtn.textContent = "حفظ وتطبيق";
    acts.appendChild(saveBtn);
    form.appendChild(acts);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      closeModal();
      onSave({ text: txtInp.value.trim(), url: urlInp.value.trim() });
    });

    openModal(title, form);
  }

  function openPostModal(existingPost) {
    const data = getData();
    data.posts = Array.isArray(data.posts) ? data.posts : [];
    const isEdit = Boolean(existingPost);
    const form = document.createElement("form");

    const titleInp = document.createElement("input");
    titleInp.className = "rp-input";
    titleInp.required = true;
    titleInp.value = existingPost ? existingPost.title || "" : "";

    const catSel = document.createElement("select");
    catSel.className = "rp-input";
    [
      ["announcement", "تبليغ وإعلان"],
      ["lecture", "محاضرة جديدة"],
      ["notes", "ملزمة وملف"],
      ["exam", "امتحان ومراجعة"]
    ].forEach(function ([val, lbl]) {
      const o = document.createElement("option");
      o.value = val;
      o.textContent = lbl;
      catSel.appendChild(o);
    });
    catSel.value = existingPost ? existingPost.category || "announcement" : "announcement";

    const chapInp = document.createElement("input");
    chapInp.className = "rp-input";
    chapInp.placeholder = "مثلاً: الفصل الأول — المتسعات";
    chapInp.value = existingPost ? existingPost.chapter || "" : "";

    const dateInp = document.createElement("input");
    dateInp.type = "date";
    dateInp.className = "rp-input ltr";
    dateInp.value = (existingPost && existingPost.date) || new Date().toISOString().slice(0, 10);

    const sumInp = document.createElement("textarea");
    sumInp.className = "rp-input";
    sumInp.required = true;
    sumInp.value = existingPost ? existingPost.summary || "" : "";

    const imgUrlInp = document.createElement("input");
    imgUrlInp.className = "rp-input ltr";
    imgUrlInp.placeholder = "https://... أو اختر صورة من جهازك";
    imgUrlInp.value = existingPost ? existingPost.imageUrl || "" : "";

    const imgFileInp = document.createElement("input");
    imgFileInp.type = "file";
    imgFileInp.className = "rp-input";
    imgFileInp.accept = "image/png,image/jpeg,image/webp,image/gif";
    imgFileInp.addEventListener("change", function () {
      const f = imgFileInp.files && imgFileInp.files[0];
      if (!f) return;
      if (f.size > 4 * 1024 * 1024) {
        showToast("الحد الأقصى لحجم الصورة 4 ميجابايت.", "err");
        return;
      }
      const reader = new FileReader();
      reader.onload = function () {
        const dataUrl = String(reader.result || "");
        const b64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : "";
        const rel = "img/posts/post-" + Date.now() + "-" + sanitizeFilename(f.name);
        stagedImages[rel] = { base64: b64, previewDataUrl: dataUrl };
        previewImageCache[rel] = dataUrl;
        imgUrlInp.value = rel;
        showToast("تم إرفاق الصورة وستُرفع تلقائياً عند الحفظ.", "ok");
      };
      reader.readAsDataURL(f);
    });

    const ctaLblInp = document.createElement("input");
    ctaLblInp.className = "rp-input";
    ctaLblInp.placeholder = "مثلاً: مشاهدة المحاضرة / تحميل الملزمة";
    ctaLblInp.value = existingPost ? existingPost.ctaLabel || "" : "";

    const ctaUrlInp = document.createElement("input");
    ctaUrlInp.className = "rp-input ltr";
    ctaUrlInp.placeholder = "https://...";
    ctaUrlInp.value = existingPost ? existingPost.ctaUrl || "" : "";

    const pubLbl = document.createElement("label");
    pubLbl.className = "rp-check";
    const pubChk = document.createElement("input");
    pubChk.type = "checkbox";
    pubChk.checked = existingPost ? existingPost.published !== false : true;
    pubLbl.appendChild(pubChk);
    pubLbl.appendChild(document.createTextNode("نشر للطلبة فوراً"));

    const pinLbl = document.createElement("label");
    pinLbl.className = "rp-check";
    const pinChk = document.createElement("input");
    pinChk.type = "checkbox";
    pinChk.checked = existingPost ? Boolean(existingPost.pinned) : false;
    pinLbl.appendChild(pinChk);
    pinLbl.appendChild(document.createTextNode("تثبيت في الأعلى 📌"));

    const g1 = document.createElement("div");
    g1.className = "rp-grid-2";
    g1.appendChild(makeField("عنوان المنشور *", titleInp));
    g1.appendChild(makeField("التصنيف", catSel));
    g1.appendChild(makeField("الفصل (اختياري)", chapInp));
    g1.appendChild(makeField("التاريخ", dateInp));

    const g2 = document.createElement("div");
    g2.className = "rp-grid-2";
    g2.appendChild(makeField("رابط الصورة (اختياري)", imgUrlInp));
    g2.appendChild(makeField("أو رفع صورة من جهازك", imgFileInp));

    const g3 = document.createElement("div");
    g3.className = "rp-grid-2";
    g3.appendChild(makeField("نص الزر (اختياري)", ctaLblInp));
    g3.appendChild(makeField("رابط الزر (اختياري)", ctaUrlInp));

    form.appendChild(g1);
    form.appendChild(makeField("التفاصيل *", sumInp));
    form.appendChild(g2);
    form.appendChild(g3);
    form.appendChild(pubLbl);
    form.appendChild(pinLbl);

    const acts = document.createElement("div");
    acts.className = "rp-modal-actions";
    const saveBtn = document.createElement("button");
    saveBtn.type = "submit";
    saveBtn.className = "rp-dock-btn primary";
    saveBtn.textContent = isEdit ? "حفظ ونشر التعديل" : "نشر المنشور الآن";
    acts.appendChild(saveBtn);
    form.appendChild(acts);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const nextObj = {
        id: isEdit ? existingPost.id : "post-" + Date.now(),
        title: titleInp.value.trim(),
        category: catSel.value,
        chapter: chapInp.value.trim(),
        date: dateInp.value || new Date().toISOString().slice(0, 10),
        summary: sumInp.value.trim(),
        imageUrl: imgUrlInp.value.trim(),
        ctaLabel: ctaLblInp.value.trim(),
        ctaUrl: ctaUrlInp.value.trim(),
        published: pubChk.checked,
        pinned: pinChk.checked
      };
      if (isEdit) {
        Object.assign(existingPost, nextObj);
      } else {
        data.posts.unshift(nextObj);
      }
      closeModal();
      applyAndRedecorate(true);
      const sec = document.getElementById("updates");
      if (sec) sec.scrollIntoView({ behavior: "smooth" });
      showToast(isEdit ? "تم تحديث المنشور." : "تمت إضافة المنشور!", "ok");
    });

    openModal(isEdit ? "تعديل المنشور" : "نشر منشور أو تبليغ جديد", form);
  }

  function openAnnouncementModal() {
    const data = getData();
    data.announcementBar = data.announcementBar || {};
    const bar = data.announcementBar;
    const form = document.createElement("form");

    const enLbl = document.createElement("label");
    enLbl.className = "rp-check";
    const enChk = document.createElement("input");
    enChk.type = "checkbox";
    enChk.checked = Boolean(bar.enabled);
    enLbl.appendChild(enChk);
    enLbl.appendChild(document.createTextNode("تفعيل شريط التبليغ في أعلى الموقع"));

    const badgeInp = document.createElement("input");
    badgeInp.className = "rp-input";
    badgeInp.value = bar.badge || "تبليغ هام";

    const textInp = document.createElement("input");
    textInp.className = "rp-input";
    textInp.value = bar.text || "";

    const lTxtInp = document.createElement("input");
    lTxtInp.className = "rp-input";
    lTxtInp.value = bar.linkText || "";

    const lUrlInp = document.createElement("input");
    lUrlInp.className = "rp-input ltr";
    lUrlInp.value = bar.linkUrl || "";

    form.appendChild(enLbl);
    form.appendChild(makeField("الشارة", badgeInp));
    form.appendChild(makeField("نص التبليغ", textInp));
    form.appendChild(makeField("نص الزر (اختياري)", lTxtInp));
    form.appendChild(makeField("الرابط (اختياري)", lUrlInp));

    const acts = document.createElement("div");
    acts.className = "rp-modal-actions";
    const btn = document.createElement("button");
    btn.type = "submit";
    btn.className = "rp-dock-btn primary";
    btn.textContent = "حفظ وتطبيق";
    acts.appendChild(btn);
    form.appendChild(acts);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      bar.enabled = enChk.checked;
      bar.badge = badgeInp.value.trim();
      bar.text = textInp.value.trim();
      bar.linkText = lTxtInp.value.trim();
      bar.linkUrl = lUrlInp.value.trim();
      closeModal();
      applyAndRedecorate(true);
      showToast("تم تحديث شريط التبليغ.", "ok");
    });

    openModal("إدارة شريط التبليغ العلوي", form);
  }

  function openPhotoAndSocialsModal() {
    const data = getData();
    data.brand = data.brand || {};
    data.hero = data.hero || {};
    const form = document.createElement("form");

    const imgInp = document.createElement("input");
    imgInp.className = "rp-input ltr";
    imgInp.value = data.hero.teacherImage || "img/teacher.jpg";

    const imgFile = document.createElement("input");
    imgFile.type = "file";
    imgFile.className = "rp-input";
    imgFile.accept = "image/png,image/jpeg,image/webp";
    imgFile.addEventListener("change", function () {
      const f = imgFile.files && imgFile.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = function () {
        const dataUrl = String(reader.result || "");
        const b64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : "";
        const rel = "img/posts/teacher-" + Date.now() + "-" + sanitizeFilename(f.name);
        stagedImages[rel] = { base64: b64, previewDataUrl: dataUrl };
        previewImageCache[rel] = dataUrl;
        imgInp.value = rel;
        showToast("تم تجهيز الصورة الجديدة.", "ok");
      };
      reader.readAsDataURL(f);
    });

    const ytInp = document.createElement("input");
    ytInp.className = "rp-input ltr";
    ytInp.value = data.brand.youtubeUrl || "";

    const tgInp = document.createElement("input");
    tgInp.className = "rp-input ltr";
    tgInp.value = data.brand.telegramUrl || "";

    const igInp = document.createElement("input");
    igInp.className = "rp-input ltr";
    igInp.value = data.brand.instagramUrl || "";

    const siteInp = document.createElement("input");
    siteInp.className = "rp-input ltr";
    siteInp.value = data.brand.websiteUrl || "";

    form.appendChild(makeField("صورة الأستاذ (مسار أو رابط)", imgInp));
    form.appendChild(makeField("أو رفع صورة جديدة من جهازك", imgFile));
    form.appendChild(makeField("رابط اليوتيوب الرسمي", ytInp));
    form.appendChild(makeField("رابط التليكرام الرسمي", tgInp));
    form.appendChild(makeField("رابط الإنستغرام", igInp));
    form.appendChild(makeField("رابط الموقع الشخصي", siteInp));

    const acts = document.createElement("div");
    acts.className = "rp-modal-actions";
    const btn = document.createElement("button");
    btn.type = "submit";
    btn.className = "rp-dock-btn primary";
    btn.textContent = "حفظ وتطبيق";
    acts.appendChild(btn);
    form.appendChild(acts);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      data.hero.teacherImage = imgInp.value.trim() || "img/teacher.jpg";
      data.brand.youtubeUrl = ytInp.value.trim();
      data.brand.telegramUrl = tgInp.value.trim();
      data.brand.instagramUrl = igInp.value.trim();
      data.brand.websiteUrl = siteInp.value.trim();
      closeModal();
      applyAndRedecorate(true);
      showToast("تم تحديث الصورة والروابط.", "ok");
    });

    openModal("الصورة والروابط الرسمية", form);
  }

  function openGithubConnectModal() {
    const cur = getGithubSession();
    const detected = detectGithubPagesRepo();
    const form = document.createElement("form");

    const info = document.createElement("p");
    info.style.fontSize = "0.84rem";
    info.style.color = "#cbd5e1";
    info.style.marginBottom = "14px";
    info.style.lineHeight = "1.7";
    info.textContent = "بما أن الموقع مستضاف على GitHub Pages، أدخل رمز GitHub Token لمرة واحدة فقط حتى تتحفظ وتُنشر كل تعديلاتك تلقائياً لجميع الزوار.";

    const repoInp = document.createElement("input");
    repoInp.className = "rp-input ltr";
    repoInp.required = true;
    repoInp.placeholder = "username/repo";
    repoInp.value = (cur && cur.repo) || detected || "";

    const branchInp = document.createElement("input");
    branchInp.className = "rp-input ltr";
    branchInp.value = (cur && cur.branch) || "main";

    const tokenInp = document.createElement("input");
    tokenInp.type = "password";
    tokenInp.className = "rp-input ltr";
    tokenInp.required = true;
    tokenInp.placeholder = "github_pat_... أو ghp_...";
    tokenInp.value = (cur && cur.token) || "";

    form.appendChild(info);
    form.appendChild(makeField("المستودع على GitHub (username/repo)", repoInp));
    form.appendChild(makeField("الفرع (Branch)", branchInp));
    form.appendChild(makeField("رمز GitHub Token (صلاحية Contents: Read and write)", tokenInp));

    const acts = document.createElement("div");
    acts.className = "rp-modal-actions";

    const dlBtn = document.createElement("button");
    dlBtn.type = "button";
    dlBtn.className = "rp-dock-btn";
    dlBtn.textContent = "تحميل data/site-data.json يدوياً";
    dlBtn.addEventListener("click", function () {
      const blob = new Blob([JSON.stringify(getData(), null, 2) + "\n"], { type: "application/json;charset=utf-8" });
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = u;
      a.download = "site-data.json";
      a.click();
      setTimeout(function () { URL.revokeObjectURL(u); }, 800);
    });

    const saveBtn = document.createElement("button");
    saveBtn.type = "submit";
    saveBtn.className = "rp-dock-btn success";
    saveBtn.textContent = "ربط وحفظ ونشر الآن";

    acts.appendChild(dlBtn);
    acts.appendChild(saveBtn);
    form.appendChild(acts);

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      saveBtn.disabled = true;
      saveBtn.textContent = "جاري التحقق...";
      try {
        const repo = normalizeRepo(repoInp.value);
        const token = tokenInp.value.trim();
        const repoInfo = await ghRequest("/repos/" + repo, token);
        if (repoInfo.permissions && repoInfo.permissions.push === false) {
          throw new Error("الرمز للقراءة فقط ولا يملك صلاحية الكتابة.");
        }
        const branch = branchInp.value.trim() || repoInfo.default_branch || "main";
        await ghRequest("/repos/" + repo + "/git/ref/heads/" + encodeURIComponent(branch) + "?_ts=" + Date.now(), token);

        const cfg = { repo: repo, branch: branch, token: token };
        sessionStorage.setItem(GH_SESSION_KEY, JSON.stringify(cfg));
        localStorage.setItem(GH_CFG_KEY, JSON.stringify(cfg));
        closeModal();
        await publishNow(true);
      } catch (err) {
        showToast("تعذر الربط: " + (err.message || "تأكد من الاسم والرمز"), "err");
        saveBtn.disabled = false;
        saveBtn.textContent = "ربط وحفظ ونشر الآن";
      }
    });

    openModal("تفعيل النشر التلقائي على GitHub Pages", form);
  }

  function openSecurityModal() {
    const data = getData();
    data.meta = data.meta || {};
    data.meta.auth = data.meta.auth || {};
    const form = document.createElement("form");

    const p1 = document.createElement("input");
    p1.type = "password";
    p1.className = "rp-input ltr";
    p1.placeholder = "6 أحرف على الأقل";

    const p2 = document.createElement("input");
    p2.type = "password";
    p2.className = "rp-input ltr";
    p2.placeholder = "أعد كتابة كلمة المرور";

    const ghOnlyLbl = document.createElement("label");
    ghOnlyLbl.className = "rp-check";
    const ghOnlyChk = document.createElement("input");
    ghOnlyChk.type = "checkbox";
    ghOnlyChk.checked = Boolean(data.meta.auth.githubOnlyLogin);
    ghOnlyLbl.appendChild(ghOnlyChk);
    ghOnlyLbl.appendChild(document.createTextNode("حصر تسجيل الدخول على GitHub Token فقط (تعطيل كلمة المرور المحلية)"));

    form.appendChild(makeField("كلمة المرور الجديدة (اتركه فارغاً إذا لا تريد تغييرها)", p1));
    form.appendChild(makeField("تأكيد كلمة المرور الجديدة", p2));
    form.appendChild(ghOnlyLbl);

    const acts = document.createElement("div");
    acts.className = "rp-modal-actions";
    const saveBtn = document.createElement("button");
    saveBtn.type = "submit";
    saveBtn.className = "rp-dock-btn primary";
    saveBtn.textContent = "حفظ إعدادات الأمان";
    acts.appendChild(saveBtn);
    form.appendChild(acts);

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (p1.value || p2.value) {
        if (p1.value.length < 6) {
          showToast("كلمة المرور يجب أن تكون 6 أحرف على الأقل.", "err");
          return;
        }
        if (p1.value !== p2.value) {
          showToast("كلمتا المرور غير متطابقتين.", "err");
          return;
        }
        const salt = randomHex(16);
        const hash = await sha256Hex(salt + ":" + p1.value);
        data.meta.auth.passwordSalt = salt;
        data.meta.auth.passwordHash = hash;
      }
      data.meta.auth.githubOnlyLogin = ghOnlyChk.checked;
      closeModal();
      saveDraftAndScheduleSync(true);
      showToast("تم تحديث إعدادات الأمان.", "ok");
    });

    openModal("إعدادات الأمان وكلمة المرور", form);
  }

  // =========================================================
  // Floating Admin Dock
  // =========================================================
  function buildAdminDock() {
    if (document.getElementById("rpAdminDock")) return;
    const dock = document.createElement("div");
    dock.id = "rpAdminDock";
    dock.className = "rp-admin-dock";

    const statusPill = document.createElement("button");
    statusPill.type = "button";
    statusPill.id = "rpDockStatusPill";
    statusPill.className = "rp-dock-status";
    statusPill.addEventListener("click", openGithubConnectModal);

    const addPostBtn = document.createElement("button");
    addPostBtn.type = "button";
    addPostBtn.className = "rp-dock-btn primary";
    addPostBtn.innerHTML = '<i class="fas fa-plus"></i> <span>نشر منشور</span>';
    addPostBtn.addEventListener("click", function () { openPostModal(null); });

    const annBtn = document.createElement("button");
    annBtn.type = "button";
    annBtn.className = "rp-dock-btn";
    annBtn.innerHTML = '<i class="fas fa-bullhorn"></i> <span>شريط التبليغ</span>';
    annBtn.addEventListener("click", openAnnouncementModal);

    const linksBtn = document.createElement("button");
    linksBtn.type = "button";
    linksBtn.className = "rp-dock-btn";
    linksBtn.innerHTML = '<i class="fas fa-image"></i> <span>الصورة والروابط</span>';
    linksBtn.addEventListener("click", openPhotoAndSocialsModal);

    const previewToggle = document.createElement("button");
    previewToggle.type = "button";
    previewToggle.className = "rp-dock-btn";
    previewToggle.innerHTML = '<i class="fas fa-eye"></i> <span>معاينة كزائر</span>';
    previewToggle.addEventListener("click", function () {
      visitorPreview = !visitorPreview;
      document.body.classList.toggle("rp-visitor-preview", visitorPreview);
      document.querySelectorAll('[data-rp-editable="1"]').forEach(function (el) {
        el.setAttribute("contenteditable", visitorPreview ? "false" : "true");
      });
      previewToggle.innerHTML = visitorPreview
        ? '<i class="fas fa-pen"></i> <span>العودة للتعديل</span>'
        : '<i class="fas fa-eye"></i> <span>معاينة كزائر</span>';
    });

    const secBtn = document.createElement("a");
    secBtn.href = "admin.html";
    secBtn.className = "rp-dock-btn";
    secBtn.innerHTML = '<i class="fas fa-sliders-h"></i> <span>لوحة التحكم الشاملة</span>';

    const keyBtn = document.createElement("button");
    keyBtn.type = "button";
    keyBtn.className = "rp-dock-btn";
    keyBtn.innerHTML = '<i class="fas fa-key"></i> <span>الأمان</span>';
    keyBtn.addEventListener("click", openSecurityModal);

    const saveNowBtn = document.createElement("button");
    saveNowBtn.type = "button";
    saveNowBtn.id = "rpDockSaveNowBtn";
    saveNowBtn.className = "rp-dock-btn success";
    saveNowBtn.innerHTML = '<i class="fas fa-cloud-upload-alt"></i> <span>حفظ ونشر الآن</span>';
    saveNowBtn.addEventListener("click", function () { publishNow(true); });

    const logoutBtn = document.createElement("button");
    logoutBtn.type = "button";
    logoutBtn.id = "rpDockLogoutBtn";
    logoutBtn.className = "rp-dock-btn danger";
    logoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> <span>خروج</span>';
    logoutBtn.addEventListener("click", function () {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      sessionStorage.removeItem(GH_SESSION_KEY);
      localStorage.removeItem(ADMIN_DRAFT_KEY);
      window.location.reload();
    });

    dock.appendChild(statusPill);
    dock.appendChild(addPostBtn);
    dock.appendChild(annBtn);
    dock.appendChild(linksBtn);
    dock.appendChild(previewToggle);
    dock.appendChild(secBtn);
    dock.appendChild(keyBtn);
    dock.appendChild(saveNowBtn);
    dock.appendChild(logoutBtn);

    document.body.appendChild(dock);
    refreshDockStatusDefault();
  }

  window.__RP_INLINE_EDITOR__ = {
    refresh: decorateAll,
    syncFromData: function () { decorateAll(); }
  };

  buildAdminDock();
  decorateAll();
  showToast("تم تفعيل التعديل المباشر! اضغط على أي نص في الصفحة للتعديل أو انشر منشوراً جديداً.", "ok");
})();
