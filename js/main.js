document.addEventListener("DOMContentLoaded", () => {
  initThemeOrb();
  initMobileMenu();
  initSmoothNavigation();
  initScrollSpy();
  initFloatingActions();
  initMagneticCanvas();
  initPhysicsLabSimulator();
  initRCChart();
  init3DHoloCard();
  initElectricFX();
  initCountersAndRatings();
});

function initThemeOrb() {
  const btn = document.getElementById("themeOrb");
  if (!btn) return;
  const saved = localStorage.getItem("quantum_theme_v3") || "light";
  applyTheme(saved);
  btn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });
  function applyTheme(mode) {
    document.documentElement.setAttribute("data-theme", mode);
    localStorage.setItem("quantum_theme_v3", mode);
    btn.innerHTML =
      mode === "dark"
        ? '<i class="fas fa-moon" style="color:var(--maroon-glow)"></i>'
        : '<i class="fas fa-sun" style="color:#f59e0b"></i>';
  }
}

function initMobileMenu() {
  const btn = document.getElementById("mobileMenuBtn");
  const drawer = document.getElementById("mobileNavDrawer");
  if (!btn || !drawer) return;
  const toggle = (force) => {
    const nextOpen = typeof force === "boolean" ? force : drawer.hidden;
    drawer.hidden = !nextOpen;
    btn.setAttribute("aria-expanded", nextOpen ? "true" : "false");
    btn.innerHTML = nextOpen ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
  };
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggle();
  });
  drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggle(false)));
  document.addEventListener("click", (e) => {
    if (!drawer.hidden && !drawer.contains(e.target) && e.target !== btn) toggle(false);
  });
}

function initSmoothNavigation() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", function (e) {
      const targetSel = this.getAttribute("href");
      if (!targetSel || targetSel === "#") return;
      const targetEl = document.querySelector(targetSel);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

function initScrollSpy() {
  const links = [...document.querySelectorAll('.holo-links a[href^="#"]')];
  if (!links.length) return;
  const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.remove("active"));
        const match = map.get(entry.target.id);
        if (match) match.classList.add("active");
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  map.forEach((_, id) => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });
}

function initFloatingActions() {
  if (document.querySelector(".fab-stack")) return;
  const stack = document.createElement("div");
  stack.className = "fab-stack";
  const tg = document.querySelector('a[href*="t.me"]');
  if (tg) {
    stack.insertAdjacentHTML(
      "beforeend",
      `<a class="fab-btn" href="${tg.href}" target="_blank" rel="noopener noreferrer" aria-label="تواصل عبر تيليجرام"><i class="fab fa-telegram-plane"></i></a>`
    );
  }
  const topBtn = document.createElement("button");
  topBtn.className = "fab-btn fab-top";
  topBtn.setAttribute("aria-label", "العودة للأعلى");
  topBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
  topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  stack.appendChild(topBtn);
  document.body.appendChild(stack);
  window.addEventListener(
    "scroll",
    () => topBtn.classList.toggle("show", window.scrollY > 600),
    { passive: true }
  );
}

function initMagneticCanvas() {
  const canvas = document.getElementById("physicsCanvas");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    canvas.style.display = "none";
    return;
  }
  const isMobile = window.innerWidth <= 768 || window.matchMedia("(pointer: coarse)").matches;
  const ctx = canvas.getContext("2d");
  let w = 0,
    h = 0,
    rafId = null;
  const count = isMobile ? 12 : 30;
  const linkDist = isMobile ? 95 : 125;
  const mouse = { x: null, y: null, radius: 140 };

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });
  if (!isMobile) {
    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });
    window.addEventListener("mouseleave", () => {
      mouse.x = null;
      mouse.y = null;
    });
  }

  class Particle {
    constructor() {
      this.x = Math.random() * w;
      this.y = Math.random() * h;
      this.vx = (Math.random() - 0.5) * 0.6;
      this.vy = (Math.random() - 0.5) * 0.6;
      this.r = Math.random() * 1.8 + 1.4;
      this.charge = Math.random() > 0.5 ? 1 : -1;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > w) this.vx *= -1;
      if (this.y < 0 || this.y > h) this.vy *= -1;
      if (mouse.x !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          const ang = Math.atan2(dy, dx);
          const step = this.charge === 1 ? -force * 2.5 : force * 1.8;
          this.x += Math.cos(ang) * step;
          this.y += Math.sin(ang) * step;
        }
      }
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.charge === 1 ? "#be184b" : "#3d5cb8";
      ctx.fill();
    }
  }

  const particles = Array.from({ length: count }, () => new Particle());
  let lastDraw = 0;
  const frameInterval = isMobile ? 42 : 24;

  function render(ts) {
    if (document.hidden) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(render);
    if (ts - lastDraw < frameInterval) return;
    lastDraw = ts;

    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d = Math.hypot(dx, dy);
        if (d < linkDist) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(190, 24, 75, ${(1 - d / linkDist) * 0.22})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !rafId) rafId = requestAnimationFrame(render);
  });
  rafId = requestAnimationFrame(render);
}

function initPhysicsLabSimulator() {
  const kS = document.getElementById("kSlider");
  const dS = document.getElementById("dSlider");
  const vS = document.getElementById("vSlider");
  const kV = document.getElementById("kVal");
  const dV = document.getElementById("dVal");
  const vV = document.getElementById("vVal");
  const capOut = document.getElementById("capReadout");
  const qOut = document.getElementById("qReadout");
  const slab = document.getElementById("dielectricSlab");
  const fieldLines = document.getElementById("electricFieldLines");
  if (!kS || !capOut) return;

  function update() {
    const k = parseFloat(kS.value);
    const d = parseInt(dS.value, 10);
    const v = parseInt(vS.value, 10);
    kV.textContent = `k = ${k.toFixed(1)}`;
    dV.textContent = `${d} mm`;
    vV.textContent = `${v} V`;

    // C = k * C0 * (5 / d), Q = C * V (µF * V = µC)
    const cMicroF = 12 * k * (5 / d);
    const qMicroC = cMicroF * v;
    capOut.textContent = `${cMicroF.toFixed(1)} µF`;
    qOut.textContent = `${qMicroC.toFixed(0)} µC`;

    if (slab) {
      slab.style.opacity = Math.max(0.28, k / 6).toString();
      slab.textContent = `k = ${k.toFixed(1)}`;
      slab.style.boxShadow = `0 0 ${k * 6}px rgba(190, 24, 75, 0.6)`;
    }
    if (fieldLines) {
      fieldLines.style.opacity = Math.max(0.25, v / 100).toString();
    }
  }

  [kS, dS, vS].forEach((el) => el.addEventListener("input", update));
  update();
}

function initRCChart() {
  const canvas = document.getElementById("rcChart");
  const kS = document.getElementById("kSlider");
  const dS = document.getElementById("dSlider");
  const vS = document.getElementById("vSlider");
  if (!canvas || !kS) return;

  const ctx = canvas.getContext("2d");
  const R_kOhm = 10;
  const maxT = 2000;
  let visible = false;
  let rafId = null;

  const io = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible && !rafId) rafId = requestAnimationFrame(draw);
  });
  io.observe(canvas);

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });
  const t0 = performance.now();

  function draw(now) {
    if (!visible || document.hidden) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(draw);

    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const pad = 30;
    const C = 12 * parseFloat(kS.value) * (5 / parseInt(dS.value, 10));
    const V = parseInt(vS.value, 10);
    const tau = R_kOhm * C; // ms (10 kΩ * µF = 10^-2 * 10^-3 = ms)
    const xOf = (t) => pad + (t / maxT) * (w - pad * 2);
    const yOf = (frac) => h - pad - frac * (h - pad * 2);
    const dimColor = getComputedStyle(document.documentElement).getPropertyValue("--text-dim").trim() || "#cbd5e1";

    ctx.clearRect(0, 0, w, h);
    ctx.direction = "ltr";
    ctx.strokeStyle = dimColor;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad, pad - 6);
    ctx.lineTo(pad, h - pad);
    ctx.lineTo(w - pad + 6, h - pad);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const tauX = xOf(Math.min(tau, maxT));
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "#f59e0b";
    ctx.beginPath();
    ctx.moveTo(pad, yOf(0.632));
    ctx.lineTo(tauX, yOf(0.632));
    ctx.lineTo(tauX, h - pad);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    for (let t = 0; t <= maxT; t += 16) {
      const px = xOf(t);
      const py = yOf(1 - Math.exp(-t / tau));
      t ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.strokeStyle = "#be184b";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const curT = Math.min(((now - t0) * 0.7) % (maxT * 1.4), maxT);
    const curFrac = 1 - Math.exp(-curT / tau);
    ctx.beginPath();
    ctx.arc(xOf(curT), yOf(curFrac), 5, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();

    ctx.fillStyle = dimColor;
    ctx.font = "12px monospace";
    ctx.textAlign = "left";
    ctx.fillText(`τ = R·C = ${Math.round(tau)} ms`, pad + 8, pad - 10);
    ctx.textAlign = "right";
    ctx.fillText(`Q(t) = ${(C * V * curFrac).toFixed(0)} µC`, w - pad, pad - 10);
    ctx.fillText("t (ms)", w - pad, h - pad + 18);
    ctx.textAlign = "left";
    ctx.fillText("63%", pad + 6, yOf(0.632) - 6);
  }
}

function init3DHoloCard() {
  const card = document.querySelector(".holo-card-3d");
  if (!card || window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  card.addEventListener("mousemove", (e) => {
    const r = card.getBoundingClientRect();
    const rx = ((e.clientY - r.top - r.height / 2) / (r.height / 2)) * -10;
    const ry = ((e.clientX - r.left - r.width / 2) / (r.width / 2)) * 10;
    card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = "perspective(1000px) rotateX(3deg) rotateY(-4deg) translateY(0)";
  });
}

function initElectricFX() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bar = document.createElement("div");
  bar.id = "currentBar";
  document.body.appendChild(bar);
  const updateBar = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  };
  window.addEventListener("scroll", updateBar, { passive: true });
  updateBar();

  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.replace("power-off", "power-on");
        io.unobserve(entry.target);
      }),
    { threshold: 0.15 }
  );
  document.querySelectorAll(".section-hero-title").forEach((el) => {
    el.classList.add("power-off");
    io.observe(el);
  });

  const isCoarse = window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 768;
  if (reduced || isCoarse) return;

  // Idle-zero spark canvas (only runs rAF when particles exist)
  const sparkCanvas = document.createElement("canvas");
  sparkCanvas.id = "sparkCanvas";
  document.body.appendChild(sparkCanvas);
  const ctx = sparkCanvas.getContext("2d");
  let w = 0,
    h = 0,
    rafId = null;
  const resize = () => {
    w = sparkCanvas.width = window.innerWidth;
    h = sparkCanvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener("resize", resize, { passive: true });

  const sparks = [],
    rings = [];
  const spawn = (x, y, count, speed) => {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = Math.random() * speed + 0.5;
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        life: 1,
        d: 0.03 + Math.random() * 0.03,
        c: Math.random() < 0.5 ? "190,24,75" : "120,160,255"
      });
    }
    if (!rafId) rafId = requestAnimationFrame(stepSparks);
  };

  let lastMove = 0;
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const now = performance.now();
    if (now - lastMove < 36) return;
    lastMove = now;
    spawn(e.clientX, e.clientY, 2, 1.4);
  }, { passive: true });

  window.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    spawn(e.clientX, e.clientY, 12, 4.2);
    rings.push({ x: e.clientX, y: e.clientY, r: 4, a: 0.7 });
    if (!rafId) rafId = requestAnimationFrame(stepSparks);
  }, { passive: true });

  function stepSparks() {
    ctx.clearRect(0, 0, w, h);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.95;
      p.vy *= 0.95;
      p.life -= p.d;
      if (p.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(${p.c},${p.life})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 2.8, p.y - p.vy * 2.8);
      ctx.stroke();
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.r += 3.5;
      r.a -= 0.045;
      if (r.a <= 0) {
        rings.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(120,160,255,${r.a})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (sparks.length > 0 || rings.length > 0) {
      rafId = requestAnimationFrame(stepSparks);
    } else {
      rafId = null;
    }
  }
}

function initCountersAndRatings() {
  const nums = document.querySelectorAll(".about-stat strong[data-count], .channel-stat strong[data-count]");
  const bars = document.querySelectorAll(".rating-bar-fill");
  const run = (el) => {
    const target = parseInt(el.dataset.count, 10);
    if (isNaN(target)) return;
    if (el.dataset.plain === "true") {
      el.textContent = target;
      return;
    }
    const dur = 1000,
      t0 = performance.now();
    const step = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.floor(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        if (e.target.classList.contains("rating-bar-fill")) {
          e.target.style.width = e.target.dataset.pct + "%";
        } else {
          run(e.target);
        }
        io.unobserve(e.target);
      }),
    { threshold: 0.35 }
  );
  nums.forEach((el) => io.observe(el));
  bars.forEach((el) => io.observe(el));
}
