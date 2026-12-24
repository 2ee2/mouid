(function () {
"use strict";
const H_PLANCK = 6.626e-34;
const C_LIGHT = 3.0e8;
const E_CHARGE = 1.602e-19;
const M_ELEC = 9.109e-31;
const M_H = 1.007825;
const M_N = 1.008665;
const MEV_PER_U = 931.5;
const NUCLIDES = {
He4: { label: "الهيليوم ⁴₂He", Z: 2, A: 4, M: 4.002603 },
C12: { label: "الكربون ¹²₆C", Z: 6, A: 12, M: 12.000000 },
Fe56: { label: "الحديد ⁵⁶₂₆Fe", Z: 26, A: 56, M: 55.934937 },
U235: { label: "اليورانيوم ²³⁵₉₂U", Z: 92, A: 235, M: 235.043930 }
};
function el(tag, cls, text) {
const n = document.createElement(tag);
if (cls) n.className = cls;
if (text !== undefined) n.textContent = text;
return n;
}
function mkSlider(label, id, min, max, step, val, unitFmt, onChange) {
const wrap = el("div", "control-item");
const lbl = document.createElement("label");
lbl.htmlFor = id;
const spL = el("span", "", label);
const spR = el("span", "", unitFmt(val));
spR.style.color = "var(--neon-cyan)";
spR.style.fontFamily = "var(--font-mono)";
lbl.appendChild(spL);
lbl.appendChild(spR);
const inp = document.createElement("input");
inp.type = "range";
inp.id = id;
inp.className = "sim-slider";
inp.min = String(min);
inp.max = String(max);
inp.step = String(step);
inp.value = String(val);
inp.addEventListener("input", function () {
const v = parseFloat(inp.value);
spR.textContent = unitFmt(v);
onChange(v);
});
wrap.appendChild(lbl);
wrap.appendChild(inp);
return { wrap, input: inp, valSpan: spR };
}
function mkReadout(label, initialVal, colorVar) {
const box = el("div", "readout-box");
const val = el("span", "readout-val", initialVal);
if (colorVar) val.style.color = colorVar;
const lbl = el("span", "readout-lbl", label);
box.appendChild(val);
box.appendChild(lbl);
return { box, set: function (t) { val.textContent = t; } };
}
function setupHiResCanvas(canvas) {
const w = canvas.clientWidth || 500;
const h = canvas.clientHeight || 280;
const dpr = Math.min(window.devicePixelRatio || 1, 2);
canvas.width = w * dpr;
canvas.height = h * dpr;
const ctx = canvas.getContext("2d");
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
return { ctx, w, h };
}
const SIMS = {
ch01: {
tabLabel: "1. المتسعات",
title: "محاكي المتسعات والعوازل (متصلة / مفصولة)",
desc: "تحقق من تغير السعة C والشحنة Q وفرق الجهد V والمجال E والطاقة المختزنة PE عند إدخال عازل ثابت عزله k.",
mount: function (controlsEl, readoutsEl, canvas) {
let mode = "connected";
let k = 2.0, d = 5, v0 = 50;
const modeRow = el("div", "lab-mode-toggle");
const bConn = el("button", "lab-mode-btn active", "متصلة بالمصدر (V ثابت)");
const bDisc = el("button", "lab-mode-btn", "مفصولة عن المصدر (Q ثابت)");
bConn.type = "button"; bDisc.type = "button";
modeRow.appendChild(bConn); modeRow.appendChild(bDisc);
controlsEl.appendChild(modeRow);
const sK = mkSlider("ثابت العزل الكهربائي (k)", "labCh1K", 1, 6, 0.5, k, (v) => "k = " + v.toFixed(1), (v) => { k = v; calc(); });
const sD = mkSlider("البعد بين الصفيحتين (d)", "labCh1D", 2, 10, 1, d, (v) => v + " mm", (v) => { d = v; calc(); });
const sV = mkSlider("جهد الشحن الابتدائي (V₀)", "labCh1V", 10, 100, 10, v0, (v) => v + " V", (v) => { v0 = v; calc(); });
controlsEl.appendChild(sK.wrap); controlsEl.appendChild(sD.wrap); controlsEl.appendChild(sV.wrap);
const rC = mkReadout("السعة (C = k·C₀)", "");
const rQ = mkReadout("الشحنة (Q)", "", "var(--neon-cyan)");
const rV = mkReadout("فرق الجهد (ΔV)", "", "var(--neon-amber)");
const rPE = mkReadout("الطاقة المختزنة (PE)", "", "var(--neon-emerald)");
readoutsEl.appendChild(rC.box); readoutsEl.appendChild(rQ.box);
readoutsEl.appendChild(rV.box); readoutsEl.appendChild(rPE.box);
bConn.addEventListener("click", () => { mode = "connected"; bConn.classList.add("active"); bDisc.classList.remove("active"); calc(); });
bDisc.addEventListener("click", () => { mode = "disconnected"; bDisc.classList.add("active"); bConn.classList.remove("active"); calc(); });
function calc() {
const c0 = 12 * (5 / d);
const c = k * c0;
const q = mode === "connected" ? c * v0 : c0 * v0;
const v = mode === "connected" ? v0 : v0 / k;
const peMilliJ = 0.5 * c * 1e-6 * v * v * 1e3;
rC.set(c.toFixed(1) + " µF");
rQ.set(q.toFixed(0) + " µC");
rV.set(v.toFixed(1) + " V");
rPE.set(peMilliJ.toFixed(2) + " mJ");
const { ctx, w, h } = setupHiResCanvas(canvas);
ctx.clearRect(0, 0, w, h);
const gap = 40 + d * 18;
const cx = w / 2, cy = h / 2;
ctx.fillStyle = "#be184b";
ctx.fillRect(cx - gap / 2 - 14, cy - 85, 14, 170);
ctx.fillStyle = "#3b82f6";
ctx.fillRect(cx + gap / 2, cy - 85, 14, 170);
ctx.fillStyle = `rgba(190, 24, 75, ${Math.min(0.75, k / 7)})`;
ctx.fillRect(cx - gap / 2 + 4, cy - 80, gap - 8, 160);
ctx.strokeStyle = "#be184b";
ctx.setLineDash([5, 4]);
ctx.strokeRect(cx - gap / 2 + 4, cy - 80, gap - 8, 160);
ctx.setLineDash([]);
const lines = 4;
ctx.strokeStyle = `rgba(0, 240, 255, ${Math.min(1, v / 100 + 0.2)})`;
ctx.lineWidth = 1.6;
for (let i = 0; i < lines; i++) {
const yy = cy - 55 + i * 36;
ctx.beginPath(); ctx.moveTo(cx - gap / 2 + 6, yy); ctx.lineTo(cx + gap / 2 - 6, yy); ctx.stroke();
}
ctx.fillStyle = "#fff"; ctx.font = "bold 13px monospace"; ctx.textAlign = "center";
ctx.fillText(`k = ${k.toFixed(1)} | E = ${(v / d).toFixed(1)} kV/m`, cx, cy + 112);
}
calc();
}
},
ch02: {
tabLabel: "2. الحث الكهرومغناطيسي",
title: "محاكي قانون فاراداي والفيض المغناطيسي",
desc: "احسب تغير الفيض المغناطيسي ΔΦ_B والقوة الدافعة الكهربائية المحتثة ε_ind = -N · (ΔΦ_B / Δt).",
mount: function (controlsEl, readoutsEl, canvas) {
let N = 200, dB = 0.5, A_cm2 = 200, dt = 0.1, theta = 0;
const sN = mkSlider("عدد اللفات (N)", "labCh2N", 50, 500, 25, N, (v) => v + " لفة", (v) => { N = v; calc(); });
const sB = mkSlider("تغير كثافة الفيض (ΔB)", "labCh2B", 0.1, 2.0, 0.1, dB, (v) => v.toFixed(1) + " T", (v) => { dB = v; calc(); });
const sA = mkSlider("مساحة اللفة (A)", "labCh2A", 50, 500, 25, A_cm2, (v) => v + " cm²", (v) => { A_cm2 = v; calc(); });
const sT = mkSlider("زمن التغير (Δt)", "labCh2T", 0.05, 1.0, 0.05, dt, (v) => v.toFixed(2) + " s", (v) => { dt = v; calc(); });
const sTh = mkSlider("الزاوية θ مع متجه المساحة", "labCh2Th", 0, 85, 5, theta, (v) => v + "°", (v) => { theta = v; calc(); });
[sN, sB, sA, sT, sTh].forEach((s) => controlsEl.appendChild(s.wrap));
const rPhi = mkReadout("تغير الفيض (ΔΦ_B)", "");
const rEmf = mkReadout("القوة الدافعة |ε_ind|", "", "var(--neon-cyan)");
const rCur = mkReadout("التيار المحتث (عند R=5Ω)", "", "var(--neon-amber)");
const rE = mkReadout("توجيه لنز", "تعاكس المسبب", "var(--neon-emerald)");
[rPhi, rEmf, rCur, rE].forEach((r) => readoutsEl.appendChild(r.box));
function calc() {
const A_m2 = A_cm2 * 1e-4;
const dPhi = dB * A_m2 * Math.cos((theta * Math.PI) / 180);
const emf = N * (dPhi / dt);
const iInd = emf / 5;
rPhi.set((dPhi * 1000).toFixed(2) + " mWb");
rEmf.set(emf.toFixed(1) + " V");
rCur.set(iInd.toFixed(2) + " A");
const { ctx, w, h } = setupHiResCanvas(canvas);
ctx.clearRect(0, 0, w, h);
const cx = w / 2, cy = h / 2;
ctx.strokeStyle = "#f59e0b";
ctx.lineWidth = 3;
const loops = Math.min(8, Math.max(3, Math.round(N / 60)));
for (let i = 0; i < loops; i++) {
ctx.beginPath();
ctx.ellipse(cx - 50 + i * 14, cy, 18, 62, 0, 0, Math.PI * 2);
ctx.stroke();
}
ctx.save();
ctx.translate(cx, cy);
ctx.rotate((theta * Math.PI) / 180);
ctx.strokeStyle = "#00f0ff";
ctx.lineWidth = 1.8;
for (let y = -40; y <= 40; y += 20) {
ctx.beginPath(); ctx.moveTo(-140, y); ctx.lineTo(140, y); ctx.stroke();
}
ctx.restore();
ctx.fillStyle = "#fff"; ctx.font = "bold 13px monospace"; ctx.textAlign = "center";
ctx.fillText(`ε = -${emf.toFixed(1)} V | ΔΦ = ${(dPhi * 1e3).toFixed(2)} mWb`, cx, h - 18);
}
calc();
}
},
ch03: {
tabLabel: "3. التيار المتناوب",
title: "محاكي دوائر التيار المتناوب RLC والرنين",
desc: "تحقق من تغير الرادة الحثية X_L والسعوية X_C والممانعة Z وعامل القدرة cosφ ومنحنى الرنين.",
mount: function (controlsEl, readoutsEl, canvas) {
let R = 30, L_mH = 200, C_uF = 30, f = 50, V = 100;
const sR = mkSlider("المقاومة (R)", "labCh3R", 10, 100, 5, R, (v) => v + " Ω", (v) => { R = v; calc(); });
const sL = mkSlider("معامل الحث الذاتي (L)", "labCh3L", 50, 500, 25, L_mH, (v) => v + " mH", (v) => { L_mH = v; calc(); });
const sC = mkSlider("سعة المتسعة (C)", "labCh3C", 10, 100, 5, C_uF, (v) => v + " µF", (v) => { C_uF = v; calc(); });
const sF = mkSlider("التردد (f)", "labCh3F", 20, 150, 2, f, (v) => v + " Hz", (v) => { f = v; calc(); });
[sR, sL, sC, sF].forEach((s) => controlsEl.appendChild(s.wrap));
const rXL = mkReadout("الرادة الحثية (X_L)", "");
const rXC = mkReadout("الرادة السعوية (X_C)", "", "var(--neon-cyan)");
const rZ = mkReadout("الممانعة (Z) وعامل القدرة", "", "var(--neon-amber)");
const rFr = mkReadout("التردد الرنيني (f_r)", "", "var(--neon-emerald)");
[rXL, rXC, rZ, rFr].forEach((r) => readoutsEl.appendChild(r.box));
function calc() {
const L = L_mH * 1e-3, C = C_uF * 1e-6;
const xl = 2 * Math.PI * f * L;
const xc = 1 / (2 * Math.PI * f * C);
const z = Math.hypot(R, xl - xc);
const pf = R / z;
const fr = 1 / (2 * Math.PI * Math.sqrt(L * C));
rXL.set(xl.toFixed(1) + " Ω");
rXC.set(xc.toFixed(1) + " Ω");
rZ.set(`${z.toFixed(1)} Ω | cosφ=${pf.toFixed(2)}`);
rFr.set(fr.toFixed(1) + " Hz");
const { ctx, w, h } = setupHiResCanvas(canvas);
ctx.clearRect(0, 0, w, h);
const pad = 34;
const maxI = V / R;
ctx.strokeStyle = "rgba(255,255,255,0.25)";
ctx.beginPath(); ctx.moveTo(pad, pad); ctx.lineTo(pad, h - pad); ctx.lineTo(w - pad, h - pad); ctx.stroke();
ctx.beginPath();
for (let freq = 15; freq <= 155; freq += 2) {
const xli = 2 * Math.PI * freq * L, xci = 1 / (2 * Math.PI * freq * C);
const zi = Math.hypot(R, xli - xci);
const cur = V / zi;
const px = pad + ((freq - 15) / 140) * (w - pad * 2);
const py = h - pad - (cur / maxI) * (h - pad * 2);
freq === 15 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
}
ctx.strokeStyle = "#be184b"; ctx.lineWidth = 2.6; ctx.stroke();
const curX = pad + ((f - 15) / 140) * (w - pad * 2);
const curY = h - pad - (V / z / maxI) * (h - pad * 2);
ctx.beginPath(); ctx.arc(curX, curY, 6, 0, Math.PI * 2);
ctx.fillStyle = "#00f0ff"; ctx.fill();
ctx.fillStyle = "#fff"; ctx.font = "bold 12px monospace"; ctx.textAlign = "left";
ctx.fillText(`I = ${(V / z).toFixed(2)} A | f_r = ${fr.toFixed(1)} Hz`, pad + 8, 22);
}
calc();
}
},
ch04: {
tabLabel: "4. الموجات الكهرومغناطيسية",
title: "محاكي الموجة الكهرومغناطيسية والهوائي",
desc: "احسب تردد التوليف f والطول الموجي λ = c/f وأطوال هوائيات الإرسال والاستقبال.",
mount: function (controlsEl, readoutsEl, canvas) {
let L_uH = 10, C_pF = 250;
const sL = mkSlider("محاثة دائرة التوليف (L)", "labCh4L", 1, 100, 1, L_uH, (v) => v + " µH", (v) => { L_uH = v; calc(); });
const sC = mkSlider("سعة المتسعة (C)", "labCh4C", 10, 500, 10, C_pF, (v) => v + " pF", (v) => { C_pF = v; calc(); });
controlsEl.appendChild(sL.wrap); controlsEl.appendChild(sC.wrap);
const rF = mkReadout("التردد (f)", "");
const rLam = mkReadout("الطول الموجي (λ)", "", "var(--neon-cyan)");
const rHalf = mkReadout("هوائي نصف موجة (λ/2)", "", "var(--neon-amber)");
const rQtr = mkReadout("هوائي مؤرض (λ/4)", "", "var(--neon-emerald)");
[rF, rLam, rHalf, rQtr].forEach((r) => readoutsEl.appendChild(r.box));
function calc() {
const f = 1 / (2 * Math.PI * Math.sqrt(L_uH * 1e-6 * C_pF * 1e-12));
const lam = C_LIGHT / f;
rF.set((f / 1e6).toFixed(2) + " MHz");
rLam.set(lam.toFixed(2) + " m");
rHalf.set((lam / 2).toFixed(2) + " m");
rQtr.set((lam / 4).toFixed(2) + " m");
const { ctx, w, h } = setupHiResCanvas(canvas);
ctx.clearRect(0, 0, w, h);
const cy = h / 2, cycles = Math.max(1.5, Math.min(5, (f / 1e6) / 3));
ctx.strokeStyle = "rgba(255,255,255,0.25)";
ctx.beginPath(); ctx.moveTo(20, cy); ctx.lineTo(w - 20, cy); ctx.stroke();
ctx.beginPath();
for (let x = 20; x <= w - 20; x += 3) {
const p = ((x - 20) / (w - 40)) * cycles * Math.PI * 2;
const y = cy - Math.sin(p) * 65;
x === 20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
}
ctx.strokeStyle = "#be184b"; ctx.lineWidth = 2.5; ctx.stroke();
ctx.beginPath();
for (let x = 20; x <= w - 20; x += 3) {
const p = ((x - 20) / (w - 40)) * cycles * Math.PI * 2;
const y = cy + Math.sin(p) * 32;
x === 20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
}
ctx.strokeStyle = "#00f0ff"; ctx.lineWidth = 2; ctx.stroke();
ctx.fillStyle = "#fff"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
ctx.fillText("E (أحمر) ⊥ B (سماوي) | E/B = c", w / 2, h - 16);
}
calc();
}
},
ch05: {
tabLabel: "5. البصريات الفيزيائية",
title: "محاكي تجربة شقي يونك وتداخل الضوء",
desc: "شاهد تغير فاصلة الهدب Δy = (λ · L) / d وأهداب التداخل الملونة حسب الطول الموجي.",
mount: function (controlsEl, readoutsEl, canvas) {
let lam_nm = 600, d_mm = 0.5, L_m = 2.0;
const sLam = mkSlider("الطول الموجي (λ)", "labCh5Lam", 400, 700, 10, lam_nm, (v) => v + " nm", (v) => { lam_nm = v; calc(); });
const sD = mkSlider("البعد بين الشقين (d)", "labCh5D", 0.2, 2.0, 0.1, d_mm, (v) => v.toFixed(1) + " mm", (v) => { d_mm = v; calc(); });
const sL = mkSlider("بعد الشاشة (L)", "labCh5L", 0.5, 4.0, 0.25, L_m, (v) => v.toFixed(2) + " m", (v) => { L_m = v; calc(); });
[sLam, sD, sL].forEach((s) => controlsEl.appendChild(s.wrap));
const rDy = mkReadout("فاصلة الهدب (Δy)", "");
const rY3 = mkReadout("بُعد الهدب المضيء 3", "", "var(--neon-cyan)");
[rDy, rY3].forEach((r) => readoutsEl.appendChild(r.box));
function nmToRgb(nm) {
if (nm < 450) return "139, 92, 246";
if (nm < 495) return "59, 130, 246";
if (nm < 570) return "34, 197, 94";
if (nm < 600) return "250, 204, 21";
return "239, 68, 68";
}
function calc() {
const dy_mm = ((lam_nm * 1e-9 * L_m) / (d_mm * 1e-3)) * 1000;
rDy.set(dy_mm.toFixed(2) + " mm");
rY3.set((dy_mm * 3).toFixed(2) + " mm");
const { ctx, w, h } = setupHiResCanvas(canvas);
ctx.clearRect(0, 0, w, h);
const rgb = nmToRgb(lam_nm);
const pxPerMm = 14;
const periodPx = Math.max(8, dy_mm * pxPerMm);
for (let x = 20; x < w - 20; x++) {
const dx = x - w / 2;
const intensity = Math.pow(Math.cos((Math.PI * dx) / periodPx), 2);
ctx.fillStyle = `rgba(${rgb}, ${intensity.toFixed(3)})`;
ctx.fillRect(x, 32, 1, h - 72);
}
ctx.fillStyle = "#fff"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
ctx.fillText(`Δy = ${dy_mm.toFixed(2)} mm | λ = ${lam_nm} nm`, w / 2, h - 14);
}
calc();
}
},
ch06: {
tabLabel: "6. الفيزياء الحديثة والنسبية",
title: "محاكي الظاهرة الكهروضوئية والنسبية المدمجة",
desc: "تحقق من معادلة آينشتاين KE_max = h·f - W وجهد القطع V_s، إضافةً لحسابات معامل لورنتز γ في النسبية الخاصة.",
mount: function (controlsEl, readoutsEl, canvas) {
let lam_nm = 300, W_eV = 2.0, beta = 0.6;
const sLam = mkSlider("الطول الموجي الساقط (λ)", "labCh6Lam", 200, 750, 10, lam_nm, (v) => v + " nm", (v) => { lam_nm = v; calc(); });
const sW = mkSlider("دالة الشغل للمعدن (W)", "labCh6W", 1.5, 5.0, 0.25, W_eV, (v) => v.toFixed(2) + " eV", (v) => { W_eV = v; calc(); });
const sBeta = mkSlider("السرعة النسبية (v / c)", "labCh6B", 0.1, 0.96, 0.02, beta, (v) => v.toFixed(2) + " c", (v) => { beta = v; calc(); });
[sLam, sW, sBeta].forEach((s) => controlsEl.appendChild(s.wrap));
const rE = mkReadout("طاقة الفوتون (hf)", "");
const rKE = mkReadout("الطاقة الحركية (KE_max)", "", "var(--neon-cyan)");
const rVs = mkReadout("جهد القطع (V_s)", "", "var(--neon-amber)");
const rGam = mkReadout("معامل لورنتز (γ للنسبية)", "", "var(--neon-emerald)");
[rE, rKE, rVs, rGam].forEach((r) => readoutsEl.appendChild(r.box));
function calc() {
const ePhoton = (H_PLANCK * C_LIGHT) / (lam_nm * 1e-9 * E_CHARGE);
const ke = Math.max(0, ePhoton - W_eV);
const gamma = 1 / Math.sqrt(1 - beta * beta);
rE.set(ePhoton.toFixed(2) + " eV");
rKE.set(ke > 0 ? ke.toFixed(2) + " eV" : "0 (لا انبعاث)");
rVs.set(ke > 0 ? ke.toFixed(2) + " V" : "0 V");
rGam.set(`γ = ${gamma.toFixed(3)}`);
const { ctx, w, h } = setupHiResCanvas(canvas);
ctx.clearRect(0, 0, w, h);
const pad = 34;
ctx.strokeStyle = "rgba(255,255,255,0.28)";
ctx.beginPath(); ctx.moveTo(pad, 24); ctx.lineTo(pad, h - pad); ctx.lineTo(w - pad, h - pad); ctx.stroke();
ctx.beginPath();
for (let l = 200; l <= 750; l += 10) {
const ep = (H_PLANCK * C_LIGHT) / (l * 1e-9 * E_CHARGE);
const kVal = Math.max(0, ep - W_eV);
const px = pad + ((l - 200) / 550) * (w - pad * 2);
const py = h - pad - Math.min(1, kVal / 5) * (h - pad - 30);
l === 200 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
}
ctx.strokeStyle = "#be184b"; ctx.lineWidth = 2.5; ctx.stroke();
const cx = pad + ((lam_nm - 200) / 550) * (w - pad * 2);
const cy = h - pad - Math.min(1, ke / 5) * (h - pad - 30);
ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2);
ctx.fillStyle = ke > 0 ? "#10b981" : "#ef4444"; ctx.fill();
ctx.fillStyle = "#fff"; ctx.font = "bold 12px monospace"; ctx.textAlign = "left";
ctx.fillText(`λ₀ = ${((H_PLANCK * C_LIGHT) / (W_eV * E_CHARGE) * 1e9).toFixed(0)} nm | Δt = ${gamma.toFixed(2)}·Δt₀`, pad + 8, 22);
}
calc();
}
},
ch07: {
tabLabel: "7. الحالة الصلبة",
title: "محاكي الثنائي البلوري p-n والانحياز",
desc: "ادرس عرض منطقة الاستنزاف ومرور التيار في الثنائي البلوري (Si / Ge) تحت الانحياز الأمامي والعكسي.",
mount: function (controlsEl, readoutsEl, canvas) {
let bias = "forward", mat = "Si", V = 2.5, R = 300;
const modeRow = el("div", "lab-mode-toggle");
const bFwd = el("button", "lab-mode-btn active", "انحياز أمامي");
const bRev = el("button", "lab-mode-btn", "انحياز عكسي");
bFwd.type = "button"; bRev.type = "button";
modeRow.appendChild(bFwd); modeRow.appendChild(bRev);
controlsEl.appendChild(modeRow);
const matRow = el("div", "lab-mode-toggle");
const bSi = el("button", "lab-mode-btn active", "سيليكون (0.7 V)");
const bGe = el("button", "lab-mode-btn", "جرمانيوم (0.3 V)");
bSi.type = "button"; bGe.type = "button";
matRow.appendChild(bSi); matRow.appendChild(bGe);
controlsEl.appendChild(matRow);
const sV = mkSlider("جهد البطارية (V)", "labCh7V", 0, 5, 0.1, V, (v) => v.toFixed(1) + " V", (v) => { V = v; calc(); });
const sR = mkSlider("مقاومة الدائرة (R)", "labCh7R", 100, 1000, 50, R, (v) => v + " Ω", (v) => { R = v; calc(); });
controlsEl.appendChild(sV.wrap); controlsEl.appendChild(sR.wrap);
const rVb = mkReadout("حاجز الجهد (V_B)", "");
const rI = mkReadout("تيار الثنائي (I)", "", "var(--neon-cyan)");
const rZone = mkReadout("منطقة الاستنزاف", "", "var(--neon-amber)");
[rVb, rI, rZone].forEach((r) => readoutsEl.appendChild(r.box));
bFwd.addEventListener("click", () => { bias = "forward"; bFwd.classList.add("active"); bRev.classList.remove("active"); calc(); });
bRev.addEventListener("click", () => { bias = "reverse"; bRev.classList.add("active"); bFwd.classList.remove("active"); calc(); });
bSi.addEventListener("click", () => { mat = "Si"; bSi.classList.add("active"); bGe.classList.remove("active"); calc(); });
bGe.addEventListener("click", () => { mat = "Ge"; bGe.classList.add("active"); bSi.classList.remove("active"); calc(); });
function calc() {
const Vb = mat === "Si" ? 0.7 : 0.3;
let i_mA = 0, depWidth = 44;
if (bias === "forward") {
i_mA = V > Vb ? ((V - Vb) / R) * 1000 : 0;
depWidth = Math.max(8, 44 - (V / Vb) * 26);
} else {
i_mA = 0;
depWidth = Math.min(120, 44 + V * 14);
}
rVb.set(Vb.toFixed(1) + " V");
rI.set(bias === "forward" ? i_mA.toFixed(2) + " mA" : "≈ 0 µA");
rZone.set(bias === "forward" ? "تضيق" : "تتسع");
const { ctx, w, h } = setupHiResCanvas(canvas);
ctx.clearRect(0, 0, w, h);
const cx = w / 2, cy = h / 2;
ctx.fillStyle = "rgba(190, 24, 75, 0.38)";
ctx.fillRect(cx - 150, cy - 65, 150 - depWidth / 2, 130);
ctx.fillStyle = "rgba(59, 130, 246, 0.38)";
ctx.fillRect(cx + depWidth / 2, cy - 65, 150 - depWidth / 2, 130);
ctx.fillStyle = "rgba(245, 158, 11, 0.25)";
ctx.fillRect(cx - depWidth / 2, cy - 65, depWidth, 130);
ctx.strokeStyle = "#f59e0b";
ctx.strokeRect(cx - depWidth / 2, cy - 65, depWidth, 130);
ctx.fillStyle = "#fff"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center";
ctx.fillText("P (فجوات)", cx - 95, cy);
ctx.fillText("N (إلكترونات)", cx + 95, cy);
ctx.font = "bold 12px monospace";
ctx.fillText(bias === "forward" && V > Vb ? "يمر تيار أمامي" : "منطقة حاجزة", cx, cy + 95);
}
calc();
}
},
ch08: {
tabLabel: "8. الأطياف والليزر",
title: "محاكي مستويات بور لذرة الهيدروجين والأشعة السينية",
desc: "احسب طاقة الفوتون المنبعث وطوله الموجي والسلسلة الطيفية عند انتقال الإلكترون، وأقصر طول موجي للأشعة السينية.",
mount: function (controlsEl, readoutsEl, canvas) {
let ni = 3, nf = 2, v_kV = 50;
const sNi = mkSlider("المستوى الابتدائي (n_i)", "labCh8Ni", 2, 6, 1, ni, (v) => "n = " + v, (v) => {
ni = v;
if (nf >= ni) { nf = ni - 1; sNf.input.value = String(nf); sNf.valSpan.textContent = "n = " + nf; }
calc();
});
const sNf = mkSlider("المستوى النهائي (n_f)", "labCh8Nf", 1, 5, 1, nf, (v) => "n = " + v, (v) => {
nf = Math.min(v, ni - 1);
sNf.input.value = String(nf); sNf.valSpan.textContent = "n = " + nf;
calc();
});
const sVx = mkSlider("جهد أنبوبة الأشعة السينية (V)", "labCh8Vx", 10, 100, 5, v_kV, (v) => v + " kV", (v) => { v_kV = v; calc(); });
[sNi, sNf, sVx].forEach((s) => controlsEl.appendChild(s.wrap));
const rDE = mkReadout("طاقة الفوتون (ΔE)", "");
const rLam = mkReadout("الطول الموجي (λ)", "", "var(--neon-cyan)");
const rSer = mkReadout("السلسلة الطيفية", "", "var(--neon-amber)");
const rXray = mkReadout("أقصر طول للأشعة السينية", "", "var(--neon-emerald)");
[rDE, rLam, rSer, rXray].forEach((r) => readoutsEl.appendChild(r.box));
const SERIES_NAMES = { 1: "ليمان (فوق بنفسجي)", 2: "بالمر (مرئي)", 3: "باشن (تحت حمراء)", 4: "براكيت (تحت حمراء)", 5: "فوند (تحت حمراء)" };
function calc() {
const Ei = -13.6 / (ni * ni);
const Ef = -13.6 / (nf * nf);
const dE = Ei - Ef;
const lam_nm = (H_PLANCK * C_LIGHT) / (dE * E_CHARGE) * 1e9;
const xMin_pm = (H_PLANCK * C_LIGHT) / (E_CHARGE * v_kV * 1e3) * 1e12;
rDE.set(dE.toFixed(2) + " eV");
rLam.set(lam_nm.toFixed(1) + " nm");
rSer.set(SERIES_NAMES[nf] || "طيف ذري");
rXray.set(xMin_pm.toFixed(1) + " pm");
const { ctx, w, h } = setupHiResCanvas(canvas);
ctx.clearRect(0, 0, w, h);
const yOfN = (n) => h - 30 - ((1 - 1 / (n * n)) / 1) * (h - 65);
for (let n = 1; n <= 6; n++) {
const yy = yOfN(n);
ctx.strokeStyle = n === ni || n === nf ? "#00f0ff" : "rgba(255,255,255,0.22)";
ctx.lineWidth = n === ni || n === nf ? 2 : 1;
ctx.beginPath(); ctx.moveTo(60, yy); ctx.lineTo(w - 60, yy); ctx.stroke();
ctx.fillStyle = "#cbd5e1"; ctx.font = "11px monospace"; ctx.textAlign = "left";
ctx.fillText(`n=${n} (${(-13.6 / (n * n)).toFixed(2)}eV)`, 64, yy - 4);
}
const y1 = yOfN(ni), y2 = yOfN(nf), mx = w / 2 + 40;
ctx.strokeStyle = "#be184b"; ctx.lineWidth = 3;
ctx.beginPath(); ctx.moveTo(mx, y1); ctx.lineTo(mx, y2); ctx.stroke();
ctx.fillStyle = "#fbbf24"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
ctx.fillText(`λ = ${lam_nm.toFixed(1)} nm`, mx + 60, (y1 + y2) / 2);
}
calc();
}
},
ch09: {
tabLabel: "9. الفيزياء النووية",
title: "محاكي طاقة الربط النووي والانحلال الإشعاعي",
desc: "احسب نصف القطر النووي R ونقص الكتلة Δm وطاقة الربط E_b/A ومقدار النوى المتبقية بمرور الزمن.",
mount: function (controlsEl, readoutsEl, canvas) {
let nucKey = "Fe56", tHalf = 4, tElapsed = 12;
const nucRow = el("div", "lab-mode-toggle");
nucRow.style.gridTemplateColumns = "repeat(4, 1fr)";
Object.keys(NUCLIDES).forEach((k) => {
const b = el("button", "lab-mode-btn" + (k === nucKey ? " active" : ""), k);
b.type = "button";
b.addEventListener("click", () => {
nucKey = k;
nucRow.querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b));
calc();
});
nucRow.appendChild(b);
});
controlsEl.appendChild(nucRow);
const sTh = mkSlider("عمر النصف (T_½)", "labCh9Th", 1, 24, 1, tHalf, (v) => v + " h", (v) => { tHalf = v; calc(); });
const sTe = mkSlider("الزمن المنقضي (t)", "labCh9Te", 0, 48, 1, tElapsed, (v) => v + " h", (v) => { tElapsed = v; calc(); });
controlsEl.appendChild(sTh.wrap); controlsEl.appendChild(sTe.wrap);
const rR = mkReadout("نصف القطر النووي (R)", "");
const rEb = mkReadout("طاقة الربط الكلية (E_b)", "", "var(--neon-cyan)");
const rEbA = mkReadout("معدل الربط للنيوكليون", "", "var(--neon-amber)");
const rN = mkReadout("النسبة المتبقية N/N₀", "", "var(--neon-emerald)");
[rR, rEb, rEbA, rN].forEach((r) => readoutsEl.appendChild(r.box));
function calc() {
const nuc = NUCLIDES[nucKey];
const N = nuc.A - nuc.Z;
const R_fm = 1.2 * Math.cbrt(nuc.A);
const dm = nuc.Z * M_H + N * M_N - nuc.M;
const eb = dm * MEV_PER_U;
const ebA = eb / nuc.A;
const frac = Math.pow(0.5, tElapsed / tHalf);
rR.set(R_fm.toFixed(2) + " fm");
rEb.set(eb.toFixed(1) + " MeV");
rEbA.set(ebA.toFixed(2) + " MeV");
rN.set((frac * 100).toFixed(1) + "%");
const { ctx, w, h } = setupHiResCanvas(canvas);
ctx.clearRect(0, 0, w, h);
const pad = 34;
ctx.strokeStyle = "rgba(255,255,255,0.28)";
ctx.beginPath(); ctx.moveTo(pad, 24); ctx.lineTo(pad, h - pad); ctx.lineTo(w - pad, h - pad); ctx.stroke();
ctx.beginPath();
for (let tt = 0; tt <= 48; tt += 0.5) {
const ff = Math.pow(0.5, tt / tHalf);
const px = pad + (tt / 48) * (w - pad * 2);
const py = h - pad - ff * (h - pad - 30);
tt === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
}
ctx.strokeStyle = "#be184b"; ctx.lineWidth = 2.5; ctx.stroke();
const cx = pad + (tElapsed / 48) * (w - pad * 2);
const cy = h - pad - frac * (h - pad - 30);
ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2);
ctx.fillStyle = "#10b981"; ctx.fill();
ctx.fillStyle = "#fff"; ctx.font = "bold 12px monospace"; ctx.textAlign = "left";
ctx.fillText(`${nuc.label} | λ = ${(0.693 / tHalf).toFixed(3)} h⁻¹`, pad + 8, 22);
}
calc();
}
}
};
const LAB_PEDAGOGY = {
ch01: {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpSPqleLwHqevlAnyuVDucF1",
minQ: "وزاري (2013 - 2026): متسعة مشحونة ومفصولة عن المصدر أُدخل بين صفيحتيها عازل ثابت عزله k=2، ماذا يحصل لكل من: السعة، الشحنة، فرق الجهد، والمجال الكهربائي؟ ولماذا؟",
minA: "السعة تزداد إلى الضعف (C_k = k·C)، الشحنة تبقى ثابتة لأنها مفصولة، فرق الجهد يقل إلى النصف (ΔV_k = ΔV/k)، والمجال يقل إلى النصف لتولد مجال داخل العازل يعاكس المجال الأصلي.",
defaultReason: "عند إدخال عازل قطبي أو غير قطبي يتولد مجال كهربائي E_d يعاكس المجال الأصلي فيقل المجال المحصل وتزداد السعة حسب C_k = k·C."
},
ch02: {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpSy4bLEICfrJq9dBWViDTqV",
minQ: "وزاري (2013 - 2026): علامَ يعتمد مقدار القوة الدافعة الكهربائية المحتثة في ملف وفق قانون فاراداي؟ وما دلالة الإشارة السالبة؟",
minA: "يعتمد على عدد لفات الملف N والمعدل الزمني لتغير الفيض المغناطيسي (ΔΦ_B/Δt). الإشارة السالبة تدل على قطبية ε_ind وفق قانون لنز بحيث تعاكس المسبب الذي ولّدها.",
defaultReason: "تتناسب القوة الدافعة المحتثة طردياً مع المعدل الزمني لتغير الفيض المغناطيسي وعدد اللفات، وتقل بزيادة الزاوية θ تبعاً لـ cosθ."
},
ch03: {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpRG9RrIcr04Gu1wL4X-9Q5K",
minQ: "وزاري (2013 - 2026): ما مميزات دائرة رنين التوالي الكهربائية التي تحتوي مقاومة صرف ومحث صرف ومتسعة ذات سعة صرف؟",
minA: "X_L = X_C، الممانعة بأقل مقدار Z = R، التيار بأعظم مقدار I = V/R، زاوية فرق الطور φ = 0، وعامل القدرة Pf = cos0 = 1، والقدرة الحقيقية تساوي القدرة الظاهرية.",
defaultReason: "بزيادة التردد تزداد X_L طردياً وتقل X_C عكسياً؛ وعند تساويهما (f = f_r) يتحقق الرنين وتكون الممانعة مساوية للمقاومة فقط."
},
ch04: {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpQRFqF67Mj-1rm921okYtVi",
minQ: "وزاري (2013 - 2026): متى يحقق الهوائي إرسالاً أو استقبالاً بأكبر طاقة للإشارة الكهرومغناطيسية؟ ولماذا يؤرض أحياناً؟",
minA: "عندما يكون طول الهوائي نصف طول الموجة (λ/2). وعند تأريض أحد قطبيه تتكون صورة خيالية في الأرض فيكتفى بطول ربع موجة (λ/4).",
defaultReason: "تتذبذب الموجة الكهرومغناطيسية بمجالين متعامدين متلازمين بنفس الطور (E ⊥ B) وبسرعة الضوء فينقص الطول الموجي كلما زاد تردد دائرة التوليف."
},
ch05: {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpQUGXO4QuzYUDdraqjS63g7",
minQ: "وزاري (2013 - 2026): في تجربة شقي يونك، ماذا يحصل للبعد بين أهداب التداخل المتتالية عندما يقل البعد بين الشقين (d) أو يُستعمل ضوء أحمر بدل الأزرق؟",
minA: "تزداد فاصلة الهدب Δy في الحالتين لأن Δy = λL/d تتناسب عكسياً مع d وطردياً مع الطول الموجي λ (والأحمر أطول موجياً من الأزرق).",
defaultReason: "تعتمد فاصلة الهدب Δy طردياً على الطول الموجي λ وبعد الشاشة L وعكسياً على البعد بين الشقين d وفق العلاقة Δy = λL/d."
},
ch06: {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpTk9T6MDKPtFY-kFlEJZcLn",
minQ: "وزاري (2013 - 2026): ما تأثير زيادة تردد الضوء الساقط (المؤثر) في كل من: الطاقة الحركية العظمى للإلكترونات الضوئية، وجهد القطع؟",
minA: "تزداد الطاقة الحركية العظمى KE_max خطياً حسب KE_max = hf - W، ويزداد جهد القطع V_s لأن e·V_s = KE_max، بينما يعتمد تيار الإشباع على شدة الضوء الساقط.",
defaultReason: "ينبعث الإلكترون الضوئي فقط عندما تفوق طاقة الفوتون الساقط (hf) دالة الشغل للمعدن (W)، وتزداد معاملات النسبية γ كلما اقتربت السرعة من سرعة الضوء."
},
ch07: {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpTphvC7a8pna2WY64zakeDB",
minQ: "وزاري (2013 - 2026): علل: ينساب تيار كبير في دائرة الثنائي البلوري pn المحيز بالاتجاه الأمامي بينما يكاد ينعدم بالانحياز العكسي؟",
minA: "لأنه في الانحياز الأمامي تضيق منطقة الاستنزاف ويقل حاجز الجهد فتقل ممانعة الملتقى، أما في الانحياز العكسي فتتسع منطقة الاستنزاف ويزداد حاجز الجهد.",
defaultReason: "في الانحياز الأمامي يتغلب المجال الخارجي على حاجز الجهد (0.7V للسيليكون و0.3V للجرمانيوم) فتضيق منطقة الاستنزاف ويمر تيار واضح."
},
ch08: {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpQbejEsMxpXNKGB2zvdlOjw",
minQ: "وزاري (2013 - 2026): كيف تنشأ سلسلة بالمر في طيف ذرة الهيدروجين؟ وأين تقع خطوطها الطيفية؟",
minA: "تنشأ عند انتقال إلكترون ذرة الهيدروجين من المستويات العليا (n > 2) إلى المستوى الثاني (n_f = 2)، وتقع خطوطها في المنطقة المرئية وتمتد حتى المنطقة فوق البنفسجية القريبة.",
defaultReason: "يبعث الإلكترون فوتوناً طاقته تساوي فرق الطاقة بين المستويين (hf = E_i - E_f)، ويقل أقصر طول موجي للأشعة السينية بزيادة فرق الجهد المسلط."
},
ch09: {
videoUrl: "https://www.youtube.com/playlist?list=PLN31gUFodYpSB0KWHV-wb1xZbYVpXr_ql",
minQ: "وزاري (2013 - 2026): أي النوى تكون أكثر استقراراً وفق منحني معدل طاقة الربط النووية لكل نيوكليون؟ وماذا يعني نقص الكتلة Δm؟",
minA: "النوى المتوسطة الكتلة مثل نواة الحديد ⁵⁶Fe هي الأكثر استقراراً لامتلاكها أعلى معدل طاقة ربط لكل نيوكليون (≈ 8.8 MeV). ونقص الكتلة هو الفرق المتحول إلى طاقة ربط نووية E_b = Δm·c².",
defaultReason: "يتناسب نصف قطر النواة طردياً مع الجذر التكعيبي للعدد الكتلي (R = r₀·A^⅓)، وتتناقص النوى المشعة أُسّياً إلى النصف بعد كل عمر نصف T_½."
}
};
function mountSingleSim(root, chapterKey) {
const spec = SIMS[chapterKey] || SIMS.ch01;
const ped = LAB_PEDAGOGY[chapterKey] || LAB_PEDAGOGY.ch01;
root.innerHTML = "";
const head = el("div", "lab2d-head-row");
head.style.marginBottom = "18px";
const headTxt = el("div", "");
const h2 = el("h2", "", spec.title);
h2.style.marginBottom = "6px";
const p = el("p", "", spec.desc);
p.style.color = "var(--text-dim)";
headTxt.appendChild(h2);
headTxt.appendChild(p);
const actions = el("div", "lab2d-toolbar");
actions.style.display = "flex";
actions.style.flexWrap = "wrap";
actions.style.gap = "8px";
actions.style.marginTop = "10px";
const sbBtn = el("button", "lab-mode-btn", "🖥️ وضع السبورة الإلكترونية");
sbBtn.type = "button";
sbBtn.addEventListener("click", function () {
const on = root.classList.toggle("smartboard-active");
sbBtn.classList.toggle("active", on);
if (on && root.requestFullscreen) root.requestFullscreen().catch(function () {});
else if (!on && document.fullscreenElement) document.exitFullscreen().catch(function () {});
});
const vidA = el("a", "lab-mode-btn", "🎬 شرح التجربة (يوتيوب)");
vidA.href = ped.videoUrl;
vidA.target = "_blank";
vidA.rel = "noopener noreferrer";
vidA.style.textDecoration = "none";
const reasonLive = el("div", "lab2d-live-reason");
reasonLive.textContent = "💡 التعليل العلمي اللحظي: " + ped.defaultReason;
const voiceBtn = el("button", "lab-mode-btn", "🔊 شرح صوتي");
voiceBtn.type = "button";
voiceBtn.addEventListener("click", function () {
if (!("speechSynthesis" in window)) return;
window.speechSynthesis.cancel();
const u = new SpeechSynthesisUtterance(spec.title + ". " + reasonLive.textContent);
u.lang = "ar-SA";
window.speechSynthesis.speak(u);
});
actions.appendChild(sbBtn);
actions.appendChild(vidA);
actions.appendChild(voiceBtn);
head.appendChild(headTxt);
head.appendChild(actions);
root.appendChild(head);
const grid = el("div", "lab-sim-grid");
const left = el("div", "lab-canvas-box");
const canvas = document.createElement("canvas");
left.appendChild(canvas);
const readoutsEl = el("div", "lab-readouts-grid");
left.appendChild(readoutsEl);
left.appendChild(reasonLive);
const right = el("div", "lab-controls");
grid.appendChild(left);
grid.appendChild(right);
root.appendChild(grid);
const minBox = el("div", "lab2d-ministerial-card");
const minTitle = el("strong", "", "📝 " + ped.minQ);
const minAns = el("p", "", "✅ الجواب النموذجي: " + ped.minA);
minAns.hidden = true;
minAns.style.marginTop = "8px";
const minToggle = el("button", "lab-mode-btn", "إظهار الجواب الوزاري النموذجي");
minToggle.type = "button";
minToggle.style.marginTop = "10px";
minToggle.addEventListener("click", function () {
minAns.hidden = !minAns.hidden;
minToggle.textContent = minAns.hidden ? "إظهار الجواب الوزاري النموذجي" : "إخفاء الجواب النموذجي";
});
minBox.appendChild(minTitle);
minBox.appendChild(minToggle);
minBox.appendChild(minAns);
root.appendChild(minBox);
spec.mount(right, readoutsEl, canvas);
function refreshLiveReason(changedLabel) {
const vals = Array.from(readoutsEl.querySelectorAll(".readout-box")).map(function (b) {
const l = b.querySelector(".readout-lbl");
const v = b.querySelector(".readout-val");
return (l ? l.textContent : "") + ": " + (v ? v.textContent : "");
}).join(" | ");
reasonLive.textContent = "💡 التفسير العلمي للتجربة" + (changedLabel ? " (عند تغيير " + changedLabel + ")" : "") + ": " + ped.defaultReason + " — القراءات الآن: [" + vals + "]";
}
right.addEventListener("input", function (ev) {
const lbl = ev.target && ev.target.parentElement ? ev.target.parentElement.querySelector("label span") : null;
refreshLiveReason(lbl ? lbl.textContent : "");
});
right.addEventListener("click", function (ev) {
if (ev.target && ev.target.tagName === "BUTTON") refreshLiveReason(ev.target.textContent);
});
}
document.addEventListener("DOMContentLoaded", function () {
document.querySelectorAll("[data-lab-root]").forEach(function (root) {
const fixedChapter = root.getAttribute("data-lab-chapter");
if (fixedChapter && SIMS[fixedChapter]) {
mountSingleSim(root, fixedChapter);
return;
}
const tabsBar = el("div", "lab-tabs-bar");
const stage = el("div", "lab-sim-shell");
root.appendChild(tabsBar);
root.appendChild(stage);
const keys = Object.keys(SIMS);
let active = (window.location.hash || "").replace("#", "");
if (!SIMS[active]) active = "ch01";
function select(k) {
active = k;
tabsBar.querySelectorAll("button").forEach(function (b) {
b.classList.toggle("active", b.dataset.key === k);
});
mountSingleSim(stage, k);
}
keys.forEach(function (k) {
const b = el("button", "lab-tab-btn" + (k === active ? " active" : ""), SIMS[k].tabLabel);
b.type = "button";
b.dataset.key = k;
b.addEventListener("click", function () { select(k); });
tabsBar.appendChild(b);
});
select(active);
});
});
})();
