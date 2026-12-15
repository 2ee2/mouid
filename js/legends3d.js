(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    const sec = document.getElementById("legends");
    if (!sec) return;
    const container = sec.querySelector(".quantum-container");
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 768;

    const aurora = document.createElement("div");
    aurora.className = "legends-aurora";
    sec.insertBefore(aurora, container);

    const sht = sec.querySelector(".section-hero-title");
    if (sht && !isCoarse) {
      sht.style.position = "relative";
      const atCanvas = document.createElement("canvas");
      atCanvas.className = "legends-atom-canvas";
      atCanvas.width = 360;
      atCanvas.height = 360;
      sht.appendChild(atCanvas);
      initHeroAtom(atCanvas, reducedMotion);
    }

    const cards = sec.querySelectorAll(".legend-card");
    const legendData = [
      { name: "newton", color: [34, 197, 94], icon: "fa-apple-alt", formulas: ["F = G·m₁m₂/r²", "F = m·a", "p = m·v"] },
      { name: "einstein", color: [168, 85, 247], icon: "fa-infinity", formulas: ["E = mc²", "Δt = γ·Δt₀", "R_μν = 0"] },
      { name: "faraday", color: [59, 130, 246], icon: "fa-bolt", formulas: ["ε = -N(ΔΦ/Δt)", "∮E·dl = -dΦ/dt", "Φ = B·A"] },
      { name: "maxwell", color: [251, 191, 36], icon: "fa-wave-square", formulas: ["c = 1/√(μ₀ε₀)", "S = E×H", "∇·B = 0"] },
      { name: "curie", color: [6, 182, 212], icon: "fa-radiation", formulas: ["N = N₀·e^(-λt)", "t½ = ln2/λ", "A = λN"] },
      { name: "bohr", color: [244, 63, 94], icon: "fa-atom", formulas: ["E_n = -13.6/n²", "L = n·ℏ", "ΔE = h·f"] }
    ];

    cards.forEach(function (card, idx) {
      const data = legendData[idx] || legendData[0];
      card.style.setProperty("--card-glow", data.color.join(","));

      const stage = document.createElement("div");
      stage.className = "legend-stage-3d";
      const canvas = document.createElement("canvas");
      canvas.className = "legend-stage-canvas";
      stage.appendChild(canvas);

      const badge = document.createElement("div");
      badge.className = "legend-badge-holo";
      badge.innerHTML = '<i class="fas ' + data.icon + '"></i>';
      stage.appendChild(badge);
      card.insertBefore(stage, card.firstChild);

      data.formulas.forEach(function (f, fi) {
        const tag = document.createElement("span");
        tag.className = "legend-formula-tag";
        tag.textContent = f;
        if (fi === 0) { tag.style.top = "8px"; tag.style.left = "12px"; }
        else if (fi === 1) { tag.style.bottom = "10px"; tag.style.left = "14px"; }
        else { tag.style.top = "8px"; tag.style.right = "55px"; }
        stage.appendChild(tag);
      });

      initCard3DStage(canvas, idx, data, reducedMotion, isCoarse);
      if (!isCoarse && !reducedMotion) initCardTilt(card);
    });

    function initHeroAtom(can, isStatic) {
      const ctx = can.getContext("2d");
      const w = can.width, h = can.height, cx = w / 2, cy = h / 2;
      let t = 0, visible = false, rafId = null;

      function drawFrame() {
        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, 10);
        rg.addColorStop(0, "rgba(190,24,75,1)");
        rg.addColorStop(1, "rgba(190,24,75,0.2)");
        ctx.fillStyle = rg;
        ctx.fill();

        const rings = [
          { rx: 70, ry: 30, tilt: 0.2, spd: 1.2, c: "59,130,246" },
          { rx: 65, ry: 45, tilt: 1.1, spd: 0.8, c: "34,197,94" },
          { rx: 60, ry: 50, tilt: -0.9, spd: 1.5, c: "244,63,94" },
          { rx: 75, ry: 25, tilt: 2.1, spd: 1.0, c: "251,191,36" }
        ];
        rings.forEach(function (r) {
          ctx.save();
          ctx.rotate(r.tilt);
          ctx.beginPath();
          ctx.ellipse(0, 0, r.rx, r.ry, 0, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(" + r.c + ",0.25)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
          const ang = t * r.spd;
          ctx.beginPath();
          ctx.arc(r.rx * Math.cos(ang), r.ry * Math.sin(ang), 4, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(" + r.c + ",1)";
          ctx.fill();
          ctx.restore();
        });
        ctx.restore();
      }

      if (isStatic) {
        drawFrame();
        return;
      }

      function loop() {
        if (!visible || document.hidden) { rafId = null; return; }
        t += 0.02;
        drawFrame();
        rafId = requestAnimationFrame(loop);
      }

      const io = new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && !rafId) rafId = requestAnimationFrame(loop);
      });
      io.observe(can);
    }

    function initCardTilt(card) {
      card.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--mouse-x", (e.clientX - r.left) + "px");
        card.style.setProperty("--mouse-y", (e.clientY - r.top) + "px");
        card.style.transform = "perspective(1000px) rotateX(" + (-y * 16).toFixed(2) + "deg) rotateY(" + (x * 16).toFixed(2) + "deg) translateZ(8px)";
      });
      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
      });
    }

    function initCard3DStage(can, idx, data, isStatic, mobileMode) {
      const ctx = can.getContext("2d");
      let w = 280, h = 140, cx = 140, cy = 70;
      let isHover = false, visible = false, rafId = null;

      can.parentElement.parentElement.addEventListener("pointerenter", function () { isHover = true; });
      can.parentElement.parentElement.addEventListener("pointerleave", function () { isHover = false; });

      function resize() {
        w = can.width = can.offsetWidth || can.parentElement.offsetWidth || 280;
        h = can.height = can.offsetHeight || can.parentElement.offsetHeight || 140;
        cx = w / 2;
        cy = h / 2;
      }
      resize();
      window.addEventListener("resize", resize, { passive: true });

      const colStr = data.color.join(",");
      const fl = 200;
      function project(x, y, z, rotY, rotX) {
        const cosY = Math.cos(rotY || 0), sinY = Math.sin(rotY || 0);
        const x1 = x * cosY - z * sinY, z1 = x * sinY + z * cosY;
        const cosX = Math.cos(rotX || 0), sinX = Math.sin(rotX || 0);
        const y2 = y * cosX - z1 * sinX, z2 = y * sinX + z1 * cosX;
        const sc = fl / (fl + z2 + 120);
        return { x: cx + x1 * sc, y: cy + y2 * sc, scale: sc };
      }

      let t = idx * 1.4, lastDraw = 0;
      const frameGap = mobileMode ? 45 : 22;

      function drawScene() {
        ctx.clearRect(0, 0, w, h);
        const rotY = t * 0.6;
        const rotX = Math.sin(t * 0.4) * 0.2;

        if (idx === 0) {
          const sunPt = project(0, 0, 0, rotY, rotX);
          ctx.beginPath();
          ctx.arc(sunPt.x, sunPt.y, 11 * sunPt.scale, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(" + colStr + ",0.85)";
          ctx.fill();
          [{ r: 34, spd: 1.8, incl: 0.3 }, { r: 54, spd: 1.1, incl: -0.4 }].forEach(function (orb) {
            ctx.beginPath();
            for (let a = 0; a <= Math.PI * 2; a += 0.25) {
              const ox = orb.r * Math.cos(a), oz = orb.r * Math.sin(a), oy = oz * Math.sin(orb.incl);
              const opt = project(ox, oy, oz, rotY, rotX);
              a === 0 ? ctx.moveTo(opt.x, opt.y) : ctx.lineTo(opt.x, opt.y);
            }
            ctx.closePath();
            ctx.strokeStyle = "rgba(" + colStr + ",0.35)";
            ctx.stroke();
            const pa = t * orb.spd;
            const ppt = project(orb.r * Math.cos(pa), orb.r * Math.sin(pa) * Math.sin(orb.incl), orb.r * Math.sin(pa), rotY, rotX);
            ctx.beginPath();
            ctx.arc(ppt.x, ppt.y, 4 * ppt.scale, 0, Math.PI * 2);
            ctx.fillStyle = "#fff";
            ctx.fill();
          });
        } else if (idx === 1) {
          ctx.lineWidth = 1;
          for (let gx = -4; gx <= 4; gx++) {
            ctx.beginPath();
            for (let gz = -4; gz <= 4; gz++) {
              const dist = Math.hypot(gx, gz);
              const pt = project(gx * 20, -40 / (1 + dist * 0.7), gz * 20, rotY, rotX + 0.35);
              gz === -4 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y);
            }
            ctx.strokeStyle = "rgba(" + colStr + ",0.35)";
            ctx.stroke();
          }
          const bh = project(0, -34, 0, rotY, rotX + 0.35);
          ctx.beginPath();
          ctx.arc(bh.x, bh.y, 9 * bh.scale, 0, Math.PI * 2);
          ctx.fillStyle = "#000";
          ctx.fill();
          ctx.strokeStyle = "rgba(" + colStr + ",0.9)";
          ctx.stroke();
        } else if (idx === 2) {
          ctx.beginPath();
          for (let th = 0; th <= 7 * Math.PI * 2; th += 0.25) {
            const prog = th / (7 * Math.PI * 2);
            const cpt = project(-45 + prog * 90, 22 * Math.sin(th), 22 * Math.cos(th), rotY * 0.4, rotX);
            th === 0 ? ctx.moveTo(cpt.x, cpt.y) : ctx.lineTo(cpt.x, cpt.y);
          }
          ctx.strokeStyle = "rgba(" + colStr + ",0.8)";
          ctx.lineWidth = 2;
          ctx.stroke();
          const magX = Math.sin(t * 2.5) * 35;
          const m1 = project(magX - 16, 0, 0, rotY * 0.4, rotX), m2 = project(magX + 16, 0, 0, rotY * 0.4, rotX);
          ctx.beginPath(); ctx.moveTo(m1.x, m1.y); ctx.lineTo(m2.x, m2.y);
          ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 5; ctx.stroke();
        } else if (idx === 3) {
          const wPts = 40;
          ctx.beginPath();
          for (let i = 0; i <= wPts; i++) {
            const wx = -55 + (i / wPts) * 110;
            const pt = project(wx, 20 * Math.sin(0.12 * wx - t * 3), 0, rotY * 0.4 + 0.4, rotX);
            i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y);
          }
          ctx.strokeStyle = "rgba(251,191,36,0.95)"; ctx.lineWidth = 2.2; ctx.stroke();
          ctx.beginPath();
          for (let i = 0; i <= wPts; i++) {
            const wx = -55 + (i / wPts) * 110;
            const pt = project(wx, 0, 20 * Math.sin(0.12 * wx - t * 3), rotY * 0.4 + 0.4, rotX);
            i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y);
          }
          ctx.strokeStyle = "rgba(6,182,212,0.9)"; ctx.lineWidth = 2.2; ctx.stroke();
        } else if (idx === 4) {
          for (let ni = 0; ni < 10; ni++) {
            const ang = ni * (Math.PI * 2 / 10) + t * 0.5;
            const np = project(8 * Math.cos(ang), 8 * Math.sin(ang), Math.sin(ni * 2) * 4, rotY, rotX);
            ctx.beginPath();
            ctx.arc(np.x, np.y, 4 * np.scale, 0, Math.PI * 2);
            ctx.fillStyle = ni % 2 === 0 ? "rgba(6,182,212,0.9)" : "rgba(255,255,255,0.85)";
            ctx.fill();
          }
          for (let ri = 0; ri < 5; ri++) {
            const rprog = ((t * 1.4 + ri * 1.1) % 5) / 5;
            const rpt = project(rprog * 60 * Math.cos(ri * 1.25), rprog * 60 * Math.sin(ri * 1.25), 0, rotY, rotX);
            ctx.beginPath();
            ctx.arc(rpt.x, rpt.y, (3.5 - rprog * 2.5) * rpt.scale, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(251,191,36," + (1 - rprog) + ")";
            ctx.fill();
          }
        } else {
          const nuc = project(0, 0, 0, rotY, rotX);
          ctx.beginPath();
          ctx.arc(nuc.x, nuc.y, 7 * nuc.scale, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(244,63,94,1)";
          ctx.fill();
          [{ r: 24, spd: 2.3, tilt: 0.3 }, { r: 44, spd: 1.5, tilt: 1.0 }, { r: 62, spd: 0.9, tilt: -0.8 }].forEach(function (sh) {
            ctx.beginPath();
            for (let a = 0; a <= Math.PI * 2; a += 0.25) {
              const spt = project(sh.r * Math.cos(a), sh.r * Math.sin(a) * Math.sin(sh.tilt), sh.r * Math.sin(a), rotY, rotX);
              a === 0 ? ctx.moveTo(spt.x, spt.y) : ctx.lineTo(spt.x, spt.y);
            }
            ctx.closePath();
            ctx.strokeStyle = "rgba(255,255,255,0.25)";
            ctx.stroke();
            const ea = t * sh.spd;
            const ept = project(sh.r * Math.cos(ea), sh.r * Math.sin(ea) * Math.sin(sh.tilt), sh.r * Math.sin(ea), rotY, rotX);
            ctx.beginPath();
            ctx.arc(ept.x, ept.y, 3.5 * ept.scale, 0, Math.PI * 2);
            ctx.fillStyle = "#fff";
            ctx.fill();
          });
        }
      }

      if (isStatic) {
        drawScene();
        return;
      }

      function loop(ts) {
        if (!visible || document.hidden) { rafId = null; return; }
        rafId = requestAnimationFrame(loop);
        if (ts - lastDraw < frameGap) return;
        lastDraw = ts;
        t += isHover ? 0.04 : 0.02;
        drawScene();
      }

      const io = new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && !rafId) rafId = requestAnimationFrame(loop);
      });
      io.observe(can);
    }
  });
})();
