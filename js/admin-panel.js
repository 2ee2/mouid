(function () {
"use strict";
let siteData = null;
let activeTab = "overview";
let initialized = false;
let isPublishing = false;
let bookstoreFilterGov = "الكل";
let bookstoreQuery = "";
let editingPostId = null;
let publishHistory = [];
const stagedImages = Object.create(null);
const SITEMAP_PATHS = [
"",
"login.html",
"platform.html",
"enroll.html",
"privacy.html",
"about.html",
"results.html",
"bookstores.html",
"galas.html",
"library.html",
"lab.html",
"search.html",
"articles/pioneer-virtual-labs-2019.html",
"articles/international-physics-union-2018.html",
"chapters/ch01.html", "chapters/ch02.html", "chapters/ch03.html",
"chapters/ch04.html", "chapters/ch05.html", "chapters/ch06.html",
"chapters/ch07.html", "chapters/ch08.html", "chapters/ch09.html",
"lectures/ch01-lectures.html", "lectures/ch02-lectures.html", "lectures/ch03-lectures.html",
"lectures/ch04-lectures.html", "lectures/ch05-lectures.html", "lectures/ch06-lectures.html",
"lectures/ch07-lectures.html", "lectures/ch08-lectures.html", "lectures/ch09-lectures.html",
"labs/ch01-capacitor.html", "labs/ch02-induction.html", "labs/ch03-ac.html",
"labs/ch04-waves.html", "labs/ch05-optics.html", "labs/ch06-modern.html",
"labs/ch07-solidstate.html", "labs/ch08-laser.html", "labs/ch09-nuclear.html",
"articles/ch01-dielectrics-guide.html", "articles/ch02-faraday-guide.html", "articles/ch03-ac-resonance-guide.html",
"articles/ch04-em-waves-guide.html", "articles/ch05-optics-young-guide.html", "articles/ch06-modern-relativity-guide.html",
"articles/ch07-semiconductors-guide.html", "articles/ch08-bohr-laser-guide.html", "articles/ch09-nuclear-binding-guide.html"
];
function core() {
return window.__RP_ADMIN_CORE__ || {};
}
function deepClone(obj) {
return JSON.parse(JSON.stringify(obj));
}
function esc(str) {
return String(str || "")
.replace(/&/g, "&amp;")
.replace(/</g, "&lt;")
.replace(/>/g, "&gt;")
.replace(/"/g, "&quot;");
}
function el(tag, cls, text) {
const n = document.createElement(tag);
if (cls) n.className = cls;
if (text !== undefined) n.textContent = text;
return n;
}
function btnEl(cls, html, onClick) {
const b = document.createElement("button");
b.type = "button";
b.className = cls;
b.innerHTML = html;
if (onClick) b.addEventListener("click", onClick);
return b;
}
function toast(msg, type) {
const old = document.getElementById("rpDashToast");
if (old) old.remove();
const t = el("div", "dash-toast " + (type || ""), msg);
t.id = "rpDashToast";
document.body.appendChild(t);
setTimeout(function () { if (t.parentNode) t.remove(); }, 3800);
}
function getGhSession() {
const c = core();
try {
const s = JSON.parse(sessionStorage.getItem(c.GH_SESSION_KEY) || "null");
if (s && s.token && s.repo) return s;
const saved = JSON.parse(localStorage.getItem(c.GH_CFG_KEY) || "null");
if (saved && saved.token && saved.repo) return saved;
} catch (_) {}
return null;
}
function saveDraft() {
const c = core();
try {
localStorage.setItem(c.ADMIN_DRAFT_KEY || "royal_physics_admin_draft_v1", JSON.stringify(siteData));
} catch (_) {}
refreshTopStatus();
}
function refreshTopStatus() {
const verLabel = document.getElementById("dashVersionLabel");
if (verLabel && siteData) {
const base = (siteData.seo && siteData.seo.baseUrl) || "";
verLabel.textContent = "الإصدار v" + ((siteData.meta && siteData.meta.version) || 1) + (base ? " • " + base : "");
}
const gh = getGhSession();
const stBtn = document.getElementById("dashGhStatusBtn");
const stTxt = document.getElementById("dashGhStatusText");
if (stBtn && stTxt) {
if (gh) {
stBtn.className = "dash-status-pill is-synced";
stTxt.textContent = "متصل: " + gh.repo + " (" + (gh.branch || "main") + ")";
} else {
stBtn.className = "dash-status-pill is-local";
stTxt.textContent = "محفوظ محلياً فقط — اربط GitHub للنشر";
}
}
}
function makeField(opts) {
const wrap = el("div", "form-group");
const lbl = el("label", "", opts.label);
let inp;
if (opts.type === "textarea") {
inp = document.createElement("textarea");
inp.rows = opts.rows || 3;
inp.className = "form-control" + (opts.ltr ? " ltr-input" : "");
inp.value = opts.value || "";
} else if (opts.type === "select") {
inp = document.createElement("select");
inp.className = "form-control";
(opts.options || []).forEach(function (o) {
const opt = document.createElement("option");
opt.value = o.value;
opt.textContent = o.label;
if (o.value === opts.value) opt.selected = true;
inp.appendChild(opt);
});
} else {
inp = document.createElement("input");
inp.type = opts.type || "text";
inp.className = "form-control" + (opts.ltr ? " ltr-input" : "");
inp.value = opts.value || "";
if (opts.placeholder) inp.placeholder = opts.placeholder;
}
if (opts.id) {
inp.id = opts.id;
lbl.htmlFor = opts.id;
}
inp.addEventListener("input", function () {
opts.onChange(inp.value);
saveDraft();
});
if (opts.type === "select") {
inp.addEventListener("change", function () {
opts.onChange(inp.value);
saveDraft();
});
}
wrap.appendChild(lbl);
wrap.appendChild(inp);
return wrap;
}
function makeCheckbox(labelText, checked, onChange) {
const lbl = el("label", "checkbox-row");
lbl.style.marginBottom = "10px";
const cb = document.createElement("input");
cb.type = "checkbox";
cb.checked = !!checked;
cb.addEventListener("change", function () {
onChange(cb.checked);
saveDraft();
});
lbl.appendChild(cb);
lbl.appendChild(el("span", "", labelText));
return lbl;
}
function compressImage(file, maxWidth) {
return new Promise(function (resolve, reject) {
const reader = new FileReader();
reader.onload = function () {
const img = new Image();
img.onload = function () {
const canvas = document.createElement("canvas");
const scale = Math.min(1, (maxWidth || 1200) / (img.width || 1200));
canvas.width = Math.max(1, Math.round(img.width * scale));
canvas.height = Math.max(1, Math.round(img.height * scale));
canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
const dataUrl = canvas.toDataURL("image/jpeg", 0.86);
resolve({ dataUrl: dataUrl, base64: dataUrl.split(",")[1] });
};
img.onerror = function () { reject(new Error("صورة غير صالحة")); };
img.src = reader.result;
};
reader.onerror = function () { reject(new Error("تعذر قراءة الملف")); };
reader.readAsDataURL(file);
});
}
function downloadTextFile(filename, content, mime) {
const blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = filename;
document.body.appendChild(a);
a.click();
a.remove();
setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}
function extractCnameHost(rawUrl) {
try {
const clean = String(rawUrl || "").trim();
if (!clean) return "";
const withProto = /^https?:\/\//i.test(clean) ? clean : "https://" + clean;
const host = new URL(withProto).hostname.toLowerCase();
if (host.endsWith(".github.io")) return "";
return host;
} catch (_) {
return "";
}
}
function buildRobotsTxt(data) {
const base = String((data.seo && data.seo.baseUrl) || "https://2ee2.github.io/mouid").replace(/\/+$/, "");
const brand = (data.brand && data.brand.officialIdentity) || "مؤيد سليم الزيدي – بوابة أوائل العراق – معسكر الفيزياء";
return [
"# Robots Policy for " + brand,
"User-agent: OAI-SearchBot",
"Allow: /",
"Disallow: /admin.html",
"Disallow: /scripts/",
"",
"User-agent: GPTBot",
"Allow: /",
"Disallow: /admin.html",
"Disallow: /scripts/",
"",
"User-agent: PerplexityBot",
"Allow: /",
"Disallow: /admin.html",
"Disallow: /scripts/",
"",
"User-agent: Googlebot",
"Allow: /",
"Disallow: /admin.html",
"Disallow: /scripts/",
"",
"User-agent: Bingbot",
"Allow: /",
"Disallow: /admin.html",
"Disallow: /scripts/",
"",
"User-agent: *",
"Allow: /",
"Disallow: /admin.html",
"Disallow: /scripts/",
"",
"Sitemap: " + base + "/sitemap.xml"
].join("\n");
}
function buildSitemapXml(data) {
const base = String((data.seo && data.seo.baseUrl) || "https://2ee2.github.io/mouid").replace(/\/+$/, "");
const today = new Date().toISOString().slice(0, 10);
const urls = SITEMAP_PATHS.map(function (rel, idx) {
const loc = rel ? (base + "/" + rel) : (base + "/");
return [
"  <url>",
"    <loc>" + esc(loc) + "</loc>",
"    <lastmod>" + today + "</lastmod>",
"    <changefreq>" + (idx === 0 ? "daily" : "weekly") + "</changefreq>",
"    <priority>" + (idx === 0 ? "1.0" : idx <= 6 ? "0.9" : "0.8") + "</priority>",
"  </url>"
].join("\n");
}).join("\n");
return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "\n</urlset>\n";
}
async function ghRequest(path, token, opts) {
const o = opts || {};
const headers = Object.assign({
Accept: "application/vnd.github+json",
Authorization: "Bearer " + token,
"X-GitHub-Api-Version": "2022-11-28"
}, o.headers || {});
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
async function publishAllToGitHub(includeSeoAndCname) {
const gh = getGhSession();
if (!gh) {
switchTab("publish");
toast("أدخل رابط المستودع و GitHub Token أولاً في تبويب GitHub للرفع التلقائي.", "err");
return;
}
if (isPublishing) return;
isPublishing = true;
const btn = document.getElementById("dashPublishBtn");
const orig = btn ? btn.innerHTML : "";
if (btn) {
btn.disabled = true;
btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>جاري النشر...</span>';
}
const stBtn = document.getElementById("dashGhStatusBtn");
const stTxt = document.getElementById("dashGhStatusText");
if (stBtn && stTxt) {
stBtn.className = "dash-status-pill is-saving";
stTxt.textContent = "جاري الرفع لـ GitHub...";
}
try {
const clean = deepClone(siteData);
clean.meta = clean.meta || {};
clean.meta.version = (parseInt(clean.meta.version, 10) || 0) + 1;
clean.meta.updatedAt = new Date().toISOString();
const jsonText = JSON.stringify(clean, null, 2) + "\n";
const jsText = "window.__DEFAULT_SITE_DATA__ = " + jsonText.trimEnd() + ";\n";
const treeEntries = [
{ path: "data/site-data.json", mode: "100644", type: "blob", content: jsonText },
{ path: "js/site-data.js", mode: "100644", type: "blob", content: jsText }
];
for (const imgPath of Object.keys(stagedImages)) {
const blob = await ghRequest("/repos/" + gh.repo + "/git/blobs", gh.token, {
method: "POST",
body: { content: stagedImages[imgPath].base64, encoding: "base64" }
});
treeEntries.push({ path: imgPath, mode: "100644", type: "blob", sha: blob.sha });
}
if (includeSeoAndCname || (clean.seo && clean.seo.syncCrawlerFiles)) {
treeEntries.push({ path: "robots.txt", mode: "100644", type: "blob", content: buildRobotsTxt(clean) });
treeEntries.push({ path: "sitemap.xml", mode: "100644", type: "blob", content: buildSitemapXml(clean) });
const cnameHost = (clean.seo && clean.seo.cnameHost) || extractCnameHost(clean.seo && clean.seo.baseUrl);
if (clean.seo && clean.seo.writeCnameOnPublish && cnameHost) {
treeEntries.push({ path: "CNAME", mode: "100644", type: "blob", content: cnameHost + "\n" });
}
}
const branch = encodeURIComponent(gh.branch || "main");
let committed = false;
for (let attempt = 0; attempt < 3 && !committed; attempt++) {
const refRaw = await ghRequest("/repos/" + gh.repo + "/git/ref/heads/" + branch + "?_ts=" + Date.now(), gh.token);
const refObj = Array.isArray(refRaw)
? (refRaw.find(function (r) { return r.ref === "refs/heads/" + (gh.branch || "main"); }) || refRaw[0])
: refRaw;
const latestCommitSha = refObj.object.sha;
const commitObj = await ghRequest("/repos/" + gh.repo + "/git/commits/" + latestCommitSha, gh.token);
const newTree = await ghRequest("/repos/" + gh.repo + "/git/trees", gh.token, {
method: "POST",
body: { base_tree: commitObj.tree.sha, tree: treeEntries }
});
const newCommit = await ghRequest("/repos/" + gh.repo + "/git/commits", gh.token, {
method: "POST",
body: {
message: "Admin Control Panel publish v" + clean.meta.version + " (" + clean.meta.updatedAt.slice(0, 16) + ")",
tree: newTree.sha,
parents: [latestCommitSha]
}
});
try {
await ghRequest("/repos/" + gh.repo + "/git/refs/heads/" + branch, gh.token, {
method: "PATCH",
body: { sha: newCommit.sha }
});
committed = true;
} catch (err) {
const isFastForward = err && err.status === 422 && /fast\s*forward/i.test(err.message || "");
if (!isFastForward || attempt === 2) throw err;
}
}
siteData = clean;
for (const k of Object.keys(stagedImages)) delete stagedImages[k];
const c = core();
localStorage.removeItem(c.ADMIN_DRAFT_KEY);
try {
localStorage.setItem(c.PUBLISHED_CACHE_KEY, JSON.stringify({
version: clean.meta.version,
data: clean,
ts: Date.now()
}));
} catch (_) {}
publishHistory.unshift({
version: clean.meta.version,
time: new Date().toLocaleTimeString("ar-IQ"),
files: treeEntries.map(function (e) { return e.path; }).join(", ")
});
refreshTopStatus();
if (stBtn && stTxt) {
stBtn.className = "dash-status-pill is-synced";
stTxt.textContent = "✓ تم النشر لـ GitHub (v" + clean.meta.version + ")";
}
toast("تم النشر إلى GitHub بنجاح! ستظهر التغييرات للزوار خلال 30-60 ثانية.", "ok");
renderActiveTab();
} catch (err) {
refreshTopStatus();
toast("تعذر النشر: " + (err && err.message ? err.message : "خطأ غير معروف"), "err");
} finally {
isPublishing = false;
if (btn) {
btn.disabled = false;
btn.innerHTML = orig;
}
}
}
function renderOverviewTab(container) {
const easyBar = el("div", "easy-steps-bar");
[
{ n: "1", t: "اختر أي قسم من القائمة", d: "عدّل النصوص، الحفلات، المكتبات، أو الدومين بكل سهولة." },
{ n: "2", t: "الحفظ التلقائي شغّال", d: "أي تعديل تكتبه يُحفظ فوراً في المسودة بدون ضياع." },
{ n: "3", t: "اضغط زر النشر الأخضر", d: "نشر واحد يرفع التحديث لـ GitHub ويحدّث الموقع للجميع." }
].forEach(function (st) {
const p = el("div", "easy-step-pill");
p.appendChild(el("span", "easy-step-num", st.n));
const tx = el("div");
tx.appendChild(el("strong", "", st.t));
tx.appendChild(el("span", "", st.d));
p.appendChild(tx);
easyBar.appendChild(p);
});
container.appendChild(easyBar);
const seo = siteData.seo || {};
const gh = getGhSession();
const cnameHost = (seo.cnameHost || extractCnameHost(seo.baseUrl));
const storesCount = (siteData.bookstores && siteData.bookstores.stores ? siteData.bookstores.stores.length : 0);
const chaptersCount = (siteData.chapters && siteData.chapters.items ? siteData.chapters.items.length : 0);
const postsCount = (siteData.posts || []).length;
const grid = el("div", "dash-grid-4");
[
{ val: String(SITEMAP_PATHS.length), label: "صفحة عامة مفهرسة (Sitemap)" },
{ val: String(chaptersCount), label: "فصول المنهج والكورسات" },
{ val: String(storesCount), label: "مركز بيع ملازم ومكتبة" },
{ val: String(postsCount), label: "منشورات وتبليغات" }
].forEach(function (k) {
const card = el("div", "kpi-card");
card.appendChild(el("strong", "", k.val));
card.appendChild(el("span", "", k.label));
grid.appendChild(card);
});
container.appendChild(grid);
const readyCard = el("div", "dash-card accent");
readyCard.appendChild(el("h3", "", "")).innerHTML = '<i class="fas fa-clipboard-check"></i> قائمة جاهزية الدومين والاستضافة (قبل الرفع)';
const checks = [
{ label: "الرابط الرئيسي للموقع (seo.baseUrl)", val: seo.baseUrl || "غير محدد", ok: !!(seo.baseUrl && /^https:\/\//.test(seo.baseUrl)) },
{ label: "إعداد الدومين المخصص (CNAME)", val: cnameHost ? cnameHost : "مؤقت على github.io لحين شراء الدومين", ok: !!cnameHost },
{ label: "Google Analytics 4 (GA4)", val: seo.ga4MeasurementId || "غير مربوط", ok: /^G-[A-Z0-9]{6,}$/i.test(seo.ga4MeasurementId || "") },
{ label: "Google Search Console (التحقق)", val: seo.gscVerification ? "مربوط" : "ناقص", ok: !!(seo.gscVerification && seo.gscVerification.trim()) },
{ label: "Bing Webmaster Tools (التحقق)", val: seo.bingVerification ? "مربوط" : "ناقص", ok: !!(seo.bingVerification && seo.bingVerification.trim()) },
{ label: "النشر الفوري عبر GitHub API", val: gh ? ("متصل: " + gh.repo) : "غير مربوط بعد", ok: !!gh }
];
checks.forEach(function (ch) {
const row = el("div", "checklist-item");
const left = el("div");
left.appendChild(el("strong", "", ch.label + ": "));
const valSpan = el("span", "", ch.val);
valSpan.style.color = "var(--text-muted)";
valSpan.style.fontSize = "0.84rem";
left.appendChild(valSpan);
row.appendChild(left);
row.appendChild(el("span", ch.ok ? "badge-ok" : "badge-warn", ch.ok ? "جاهز ✓" : "مؤقت / يحتاج ضبط"));
readyCard.appendChild(row);
});
container.appendChild(readyCard);
const quickCard = el("div", "dash-card");
quickCard.innerHTML = '<h3><i class="fas fa-bolt"></i> اختصارات الإدارة السريعة</h3>';
const actRow = el("div", "admin-topbar-actions");
actRow.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-plus"></i> نشر منشور جديد', function () { switchTab("posts"); }));
actRow.appendChild(btnEl("btn btn-outline btn-sm", '<i class="fas fa-brain"></i> إضافة سؤال امتحان / أينشتاين', function () { switchTab("platform"); }));
actRow.appendChild(btnEl("btn btn-outline btn-sm", '<i class="fas fa-bell"></i> إرسال إشعار جرس / حساب طالب', function () { switchTab("notifications"); }));
actRow.appendChild(btnEl("btn btn-outline btn-sm", '<i class="fas fa-globe"></i> ضبط الدومين و CNAME', function () { switchTab("seo"); }));
actRow.appendChild(btnEl("btn btn-outline btn-sm", '<i class="fas fa-store"></i> إدارة مراكز الملازم', function () { switchTab("bookstores"); }));
actRow.appendChild(btnEl("btn btn-success btn-sm", '<i class="fas fa-download"></i> تحميل نسخة JSON احتياطية', function () {
downloadTextFile("site-data-backup.json", JSON.stringify(siteData, null, 2) + "\n", "application/json");
}));
quickCard.appendChild(actRow);
container.appendChild(quickCard);
}
function renderPostsTab(container) {
siteData.announcementBar = siteData.announcementBar || {};
siteData.updatesSection = siteData.updatesSection || {};
siteData.posts = siteData.posts || [];
const annCard = el("div", "dash-card accent");
annCard.innerHTML = '<h3><i class="fas fa-bullhorn"></i> شريط التبليغ العاجل أعلى الموقع</h3>';
annCard.appendChild(makeCheckbox("تفعيل شريط التبليغ أعلى الصفحة", siteData.announcementBar.enabled !== false, function (v) { siteData.announcementBar.enabled = v; }));
const g2 = el("div", "dash-grid-2");
g2.appendChild(makeField({ label: "الشارة (مثال: تبليغ هام)", value: siteData.announcementBar.badge, onChange: function (v) { siteData.announcementBar.badge = v; } }));
g2.appendChild(makeField({ label: "نص التبليغ", value: siteData.announcementBar.text, onChange: function (v) { siteData.announcementBar.text = v; } }));
g2.appendChild(makeField({ label: "نص الزر", value: siteData.announcementBar.linkText, onChange: function (v) { siteData.announcementBar.linkText = v; } }));
g2.appendChild(makeField({ label: "الرابط", value: siteData.announcementBar.linkUrl, ltr: true, onChange: function (v) { siteData.announcementBar.linkUrl = v; } }));
annCard.appendChild(g2);
container.appendChild(annCard);
const editingPost = editingPostId ? siteData.posts.find(function (p) { return p.id === editingPostId; }) : null;
const draftPost = editingPost || {
id: "post-" + Date.now(),
title: "",
category: "announcement",
chapter: "إعلان عام",
date: new Date().toISOString().slice(0, 10),
pinned: false,
published: true,
summary: "",
imageUrl: "",
ctaLabel: "اقرأ المزيد",
ctaUrl: "https://t.me/Muaid92"
};
const formCard = el("div", "dash-card");
formCard.innerHTML = '<h3><i class="fas fa-edit"></i> ' + (editingPost ? "تعديل المنشور المحدد" : "نشر منشور أو تبليغ جديد") + "</h3>";
const fg = el("div", "dash-grid-2");
const fTitle = makeField({ label: "عنوان المنشور", value: draftPost.title, onChange: function (v) { draftPost.title = v; } });
const fCat = makeField({
label: "التصنيف",
type: "select",
value: draftPost.category,
options: [
{ value: "announcement", label: "تبليغ وإعلان" },
{ value: "lecture", label: "محاضرة جديدة" },
{ value: "notes", label: "ملزمة PDF" },
{ value: "exam", label: "امتحان ومراجعة" }
],
onChange: function (v) { draftPost.category = v; }
});
const fChap = makeField({ label: "الفصل / القسم", value: draftPost.chapter, onChange: function (v) { draftPost.chapter = v; } });
const fDate = makeField({ label: "التاريخ", type: "date", value: draftPost.date, ltr: true, onChange: function (v) { draftPost.date = v; } });
const fCtaLbl = makeField({ label: "نص زر الرابط", value: draftPost.ctaLabel, onChange: function (v) { draftPost.ctaLabel = v; } });
const fCtaUrl = makeField({ label: "رابط الإجراء", value: draftPost.ctaUrl, ltr: true, onChange: function (v) { draftPost.ctaUrl = v; } });
fg.appendChild(fTitle); fg.appendChild(fCat); fg.appendChild(fChap); fg.appendChild(fDate); fg.appendChild(fCtaLbl); fg.appendChild(fCtaUrl);
formCard.appendChild(fg);
formCard.appendChild(makeField({ label: "نص وتفاصيل المنشور", type: "textarea", rows: 3, value: draftPost.summary, onChange: function (v) { draftPost.summary = v; } }));
const imgGrp = el("div", "form-group");
imgGrp.appendChild(el("label", "", "إرفاق صورة اختيارية (تُرفع إلى img/posts/ عند النشر)"));
const imgInp = document.createElement("input");
imgInp.type = "file";
imgInp.accept = "image/*";
imgInp.className = "form-control";
imgInp.addEventListener("change", async function () {
if (!imgInp.files || !imgInp.files[0]) return;
try {
const res = await compressImage(imgInp.files[0], 1100);
const rel = "img/posts/post-" + Date.now() + ".jpg";
stagedImages[rel] = { base64: res.base64 };
draftPost.imageUrl = rel;
saveDraft();
toast("تم تجهيز الصورة — اضغط نشر لحفظها على الموقع.", "ok");
} catch (e) {
toast(e.message, "err");
}
});
imgGrp.appendChild(imgInp);
formCard.appendChild(imgGrp);
formCard.appendChild(makeCheckbox("تثبيت في أعلى المنشورات", draftPost.pinned, function (v) { draftPost.pinned = v; }));
formCard.appendChild(makeCheckbox("إظهار للزوار", draftPost.published !== false, function (v) { draftPost.published = v; }));
const formActs = el("div", "admin-topbar-actions");
formActs.appendChild(btnEl("btn btn-primary", editingPost ? '<i class="fas fa-save"></i> حفظ تعديل المنشور' : '<i class="fas fa-plus"></i> إضافة المنشور للموقع', function () {
if (!draftPost.title.trim()) {
toast("أدخل عنوان المنشور أولاً.", "err");
return;
}
if (!editingPost) {
siteData.posts.unshift(deepClone(draftPost));
}
editingPostId = null;
saveDraft();
renderActiveTab();
toast("تم حفظ المنشور في المسودة — يمكنك النشر الآن أو إضافة المزيد.", "ok");
}));
if (editingPost) {
formActs.appendChild(btnEl("btn btn-outline", "إلغاء التعديل", function () { editingPostId = null; renderActiveTab(); }));
}
formCard.appendChild(formActs);
container.appendChild(formCard);
const listCard = el("div", "dash-card");
listCard.innerHTML = '<h3><i class="fas fa-list"></i> قائمة المنشورات الحالية (' + siteData.posts.length + ")</h3>";
const list = el("div", "item-list");
siteData.posts.forEach(function (p, idx) {
const row = el("div", "item-row-card");
const head = el("div", "item-row-head");
const titleBox = el("div");
titleBox.appendChild(el("strong", "", p.title || "(بدون عنوان)"));
titleBox.appendChild(el("div", "", (p.chapter || "") + " • " + (p.date || "") + (p.pinned ? " • 📌 مثبت" : "") + (p.published === false ? " • مخفي" : "")));
titleBox.lastChild.style.fontSize = "0.78rem";
titleBox.lastChild.style.color = "var(--text-muted)";
const acts = el("div", "admin-topbar-actions");
acts.appendChild(btnEl("btn btn-outline btn-sm", '<i class="fas fa-pen"></i> تعديل', function () { editingPostId = p.id; renderActiveTab(); }));
acts.appendChild(btnEl("btn btn-outline btn-sm", p.pinned ? "إلغاء التثبيت" : "تثبيت", function () { p.pinned = !p.pinned; saveDraft(); renderActiveTab(); }));
acts.appendChild(btnEl("btn btn-danger btn-sm", '<i class="fas fa-trash"></i>', function () {
if (!window.confirm("حذف هذا المنشور؟")) return;
siteData.posts.splice(idx, 1);
saveDraft();
renderActiveTab();
}));
head.appendChild(titleBox);
head.appendChild(acts);
row.appendChild(head);
row.appendChild(el("p", "", p.summary || ""));
list.appendChild(row);
});
listCard.appendChild(list);
container.appendChild(listCard);
}
function renderChaptersTab(container) {
siteData.chapters = siteData.chapters || { items: [] };
const cfgCard = el("div", "dash-card accent");
cfgCard.innerHTML = '<h3><i class="fas fa-layer-group"></i> إعدادات قسم الفصول والكورسات</h3>';
const g = el("div", "dash-grid-2");
g.appendChild(makeField({ label: "عنوان القسم", value: siteData.chapters.title, onChange: function (v) { siteData.chapters.title = v; } }));
g.appendChild(makeField({ label: "رابط قوائم تشغيل الكورسات الكامل (@Mouid92)", value: siteData.chapters.playlistsHubUrl, ltr: true, onChange: function (v) { siteData.chapters.playlistsHubUrl = v; } }));
cfgCard.appendChild(g);
cfgCard.appendChild(makeField({ label: "وصف القسم", value: siteData.chapters.subtitle, onChange: function (v) { siteData.chapters.subtitle = v; } }));
cfgCard.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-plus"></i> إضافة فصل جديد', function () {
const n = String(siteData.chapters.items.length + 1).padStart(2, "0");
siteData.chapters.items.push({
id: "CH-" + n,
weight: "10-15 درجة",
title: "فصل جديد",
sub: "New Chapter",
description: "وصف الفصل...",
lectures: "كورس يوتيوب",
linkText: "دخول الفصل",
linkUrl: "chapters/ch" + n + ".html",
courseText: "كورس الفصل",
courseUrl: siteData.chapters.playlistsHubUrl || "https://www.youtube.com/@Mouid92/playlists"
});
saveDraft();
renderActiveTab();
}));
container.appendChild(cfgCard);
const list = el("div", "item-list");
(siteData.chapters.items || []).forEach(function (ch, idx) {
const card = el("div", "dash-card");
const head = el("div", "item-row-head");
head.style.marginBottom = "12px";
head.appendChild(el("h3", "", (ch.id || "") + " — " + (ch.title || "")));
head.appendChild(btnEl("btn btn-danger btn-sm", '<i class="fas fa-trash"></i> حذف الفصل', function () {
if (!window.confirm("حذف " + ch.title + "؟")) return;
siteData.chapters.items.splice(idx, 1);
saveDraft();
renderActiveTab();
}));
card.appendChild(head);
const g2 = el("div", "dash-grid-3");
g2.appendChild(makeField({ label: "الرمز", value: ch.id, ltr: true, onChange: function (v) { ch.id = v; } }));
g2.appendChild(makeField({ label: "اسم الفصل", value: ch.title, onChange: function (v) { ch.title = v; } }));
g2.appendChild(makeField({ label: "الوزن الوزاري", value: ch.weight, onChange: function (v) { ch.weight = v; } }));
g2.appendChild(makeField({ label: "العنوان الإنجليزي", value: ch.sub, ltr: true, onChange: function (v) { ch.sub = v; } }));
g2.appendChild(makeField({ label: "نص الزر", value: ch.linkText, onChange: function (v) { ch.linkText = v; } }));
g2.appendChild(makeField({ label: "رابط صفحة الفصل", value: ch.linkUrl, ltr: true, onChange: function (v) { ch.linkUrl = v; } }));
g2.appendChild(makeField({ label: "زر كورس اليوتيوب", value: ch.courseText || "كورس الفصل", onChange: function (v) { ch.courseText = v; } }));
g2.appendChild(makeField({ label: "رابط قائمة الكورس على يوتيوب", value: ch.courseUrl || "", ltr: true, onChange: function (v) { ch.courseUrl = v; } }));
g2.appendChild(makeField({ label: "وصف المصغر (محاضرات)", value: ch.lectures, onChange: function (v) { ch.lectures = v; } }));
card.appendChild(g2);
card.appendChild(makeField({ label: "وصف الفصل", type: "textarea", rows: 2, value: ch.description, onChange: function (v) { ch.description = v; } }));
list.appendChild(card);
});
container.appendChild(list);
}
function renderBookstoresTab(container) {
siteData.bookstores = siteData.bookstores || { stores: [], booklets: [] };
const cfg = siteData.bookstores;
const pubCard = el("div", "dash-card accent");
pubCard.innerHTML = '<h3><i class="fas fa-print"></i> إعدادات الناشر الرسمي والتوصيل للمحافظات</h3>';
const g = el("div", "dash-grid-3");
g.appendChild(makeField({ label: "الناشر الرسمي", value: cfg.publisherName, onChange: function (v) { cfg.publisherName = v; } }));
g.appendChild(makeField({ label: "رابط بوابة الوكلاء", value: cfg.publisherUrl, ltr: true, onChange: function (v) { cfg.publisherUrl = v; } }));
g.appendChild(makeField({ label: "رقم واتساب التوصيل", value: cfg.whatsappDisplay, ltr: true, onChange: function (v) { cfg.whatsappDisplay = v; cfg.whatsappDelivery = "+964" + v.replace(/\D/g, "").replace(/^0/, ""); } }));
g.appendChild(makeField({ label: "شريك التليكرام", value: cfg.telegramPartnerName, onChange: function (v) { cfg.telegramPartnerName = v; } }));
g.appendChild(makeField({ label: "رابط شريك التليكرام", value: cfg.telegramPartnerUrl, ltr: true, onChange: function (v) { cfg.telegramPartnerUrl = v; } }));
pubCard.appendChild(g);
pubCard.appendChild(makeField({
label: "قائمة الملازم المتوفرة (ملزمة في كل سطر)",
type: "textarea",
rows: 3,
value: (cfg.booklets || []).join("\n"),
onChange: function (v) { cfg.booklets = v.split("\n").map(function (s) { return s.trim(); }).filter(Boolean); }
}));
container.appendChild(pubCard);
const newStore = { gov: "بغداد", area: "", name: "", address: "", phone: "", url: "" };
const addCard = el("div", "dash-card");
addCard.innerHTML = '<h3><i class="fas fa-plus-circle"></i> إضافة مكتبة أو وكيل جديد</h3>';
const ag = el("div", "dash-grid-3");
ag.appendChild(makeField({ label: "المحافظة", value: newStore.gov, onChange: function (v) { newStore.gov = v; } }));
ag.appendChild(makeField({ label: "المنطقة / القضاء", value: newStore.area, onChange: function (v) { newStore.area = v; } }));
ag.appendChild(makeField({ label: "اسم المكتبة", value: newStore.name, onChange: function (v) { newStore.name = v; } }));
ag.appendChild(makeField({ label: "العنوان الكامل", value: newStore.address, onChange: function (v) { newStore.address = v; } }));
ag.appendChild(makeField({ label: "رقم الهاتف", value: newStore.phone, ltr: true, onChange: function (v) { newStore.phone = v; } }));
ag.appendChild(makeField({ label: "رابط خارجي اختياري", value: newStore.url, ltr: true, onChange: function (v) { newStore.url = v; } }));
addCard.appendChild(ag);
addCard.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-plus"></i> إضافة المكتبة للقائمة', function () {
if (!newStore.name.trim() || !newStore.gov.trim()) {
toast("أدخل المحافظة واسم المكتبة على الأقل.", "err");
return;
}
cfg.stores.unshift(deepClone(newStore));
saveDraft();
renderActiveTab();
toast("تمت إضافة المكتبة بنجاح.", "ok");
}));
container.appendChild(addCard);
const listCard = el("div", "dash-card");
listCard.innerHTML = '<h3><i class="fas fa-store"></i> المكاتب المسجلة (' + cfg.stores.length + ")</h3>";
const filterGrid = el("div", "dash-grid-2");
const govs = ["الكل"];
cfg.stores.forEach(function (s) { if (s.gov && govs.indexOf(s.gov) === -1) govs.push(s.gov); });
filterGrid.appendChild(makeField({
label: "تصفية حسب المحافظة",
type: "select",
value: bookstoreFilterGov,
options: govs.map(function (gv) { return { value: gv, label: gv }; }),
onChange: function (v) { bookstoreFilterGov = v; renderActiveTab(); }
}));
filterGrid.appendChild(makeField({
label: "بحث سريع في المكاتب",
value: bookstoreQuery,
placeholder: "اسم المكتبة أو العنوان أو الرقم...",
onChange: function (v) { bookstoreQuery = v; renderBookstoreRows(rowsWrap); }
}));
listCard.appendChild(filterGrid);
const rowsWrap = el("div", "item-list");
function renderBookstoreRows(target) {
target.innerHTML = "";
const q = bookstoreQuery.trim().toLowerCase();
cfg.stores.forEach(function (s, idx) {
if (bookstoreFilterGov !== "الكل" && s.gov !== bookstoreFilterGov) return;
if (q && ![s.gov, s.area, s.name, s.address, s.phone].join(" ").toLowerCase().includes(q)) return;
const row = el("div", "item-row-card");
const head = el("div", "item-row-head");
head.appendChild(el("strong", "", s.gov + " — " + s.name));
head.appendChild(btnEl("btn btn-danger btn-sm", '<i class="fas fa-trash"></i> حذف', function () {
cfg.stores.splice(idx, 1);
saveDraft();
renderActiveTab();
}));
row.appendChild(head);
const rg = el("div", "dash-grid-3");
rg.appendChild(makeField({ label: "المحافظة", value: s.gov, onChange: function (v) { s.gov = v; } }));
rg.appendChild(makeField({ label: "المنطقة", value: s.area, onChange: function (v) { s.area = v; } }));
rg.appendChild(makeField({ label: "اسم المكتبة", value: s.name, onChange: function (v) { s.name = v; } }));
rg.appendChild(makeField({ label: "العنوان", value: s.address, onChange: function (v) { s.address = v; } }));
rg.appendChild(makeField({ label: "الهاتف", value: s.phone, ltr: true, onChange: function (v) { s.phone = v; } }));
row.appendChild(rg);
target.appendChild(row);
});
}
renderBookstoreRows(rowsWrap);
listCard.appendChild(rowsWrap);
container.appendChild(listCard);
}
function renderResultsAndCvTab(container) {
siteData.cv = siteData.cv || {};
siteData.resultsArchive = siteData.resultsArchive || { records: [] };
siteData.fame = siteData.fame || { testimonials: [] };
const cvCard = el("div", "dash-card accent");
cvCard.innerHTML = '<h3><i class="fas fa-graduation-cap"></i> السيرة الذاتية والمؤهلات العلمية</h3>';
cvCard.appendChild(makeField({ label: "الشهادة / الاختصاص العلمي", value: siteData.cv.academicDegree, onChange: function (v) { siteData.cv.academicDegree = v; } }));
cvCard.appendChild(makeField({ label: "سنة البدء والخبرة الرقمية", value: siteData.cv.teachingStartYear, onChange: function (v) { siteData.cv.teachingStartYear = v; } }));
cvCard.appendChild(makeField({
label: "مناطق التدريس الحضوري (مفصولة بفاصلة)",
value: (siteData.cv.centers || []).join("، "),
onChange: function (v) { siteData.cv.centers = v.split(/[،,]/).map(function (s) { return s.trim(); }).filter(Boolean); }
}));
cvCard.appendChild(makeField({
label: "المؤلفات والملازم (مؤلف في كل سطر)",
type: "textarea",
rows: 3,
value: (siteData.cv.publications || []).join("\n"),
onChange: function (v) { siteData.cv.publications = v.split("\n").map(function (s) { return s.trim(); }).filter(Boolean); }
}));
container.appendChild(cvCard);
const archCard = el("div", "dash-card");
archCard.innerHTML = '<h3><i class="fas fa-trophy"></i> أرشيف نتائج الطلاب والأوائل لكل سنة ودور</h3>';
archCard.appendChild(makeField({ label: "المقدمة الوصفية للأرشيف", type: "textarea", rows: 2, value: siteData.resultsArchive.summaryNote, onChange: function (v) { siteData.resultsArchive.summaryNote = v; } }));
archCard.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-plus"></i> إضافة سنة / دور جديد للأرشيف', function () {
siteData.resultsArchive.records.push({
year: "2025",
round: "الدور الأول",
hundredsCount: "",
topIraqCount: "",
verifiedStatus: "موثق من إدارة المنصة",
notes: ""
});
saveDraft();
renderActiveTab();
}));
const recList = el("div", "item-list");
recList.style.marginTop = "14px";
(siteData.resultsArchive.records || []).forEach(function (rec, idx) {
const rCard = el("div", "item-row-card");
const rHead = el("div", "item-row-head");
rHead.appendChild(el("strong", "", "سجل سنة: " + rec.year + " (" + rec.round + ")"));
rHead.appendChild(btnEl("btn btn-danger btn-sm", '<i class="fas fa-trash"></i> حذف', function () {
siteData.resultsArchive.records.splice(idx, 1);
saveDraft();
renderActiveTab();
}));
rCard.appendChild(rHead);
const rg = el("div", "dash-grid-3");
rg.appendChild(makeField({ label: "السنة", value: rec.year, ltr: true, onChange: function (v) { rec.year = v; } }));
rg.appendChild(makeField({ label: "الدور", value: rec.round, onChange: function (v) { rec.round = v; } }));
rg.appendChild(makeField({ label: "الحاصلون على 100", value: rec.hundredsCount, ltr: true, onChange: function (v) { rec.hundredsCount = v; } }));
rg.appendChild(makeField({ label: "الأوائل على العراق", value: rec.topIraqCount, ltr: true, onChange: function (v) { rec.topIraqCount = v; } }));
rg.appendChild(makeField({ label: "حالة التوثيق", value: rec.verifiedStatus, onChange: function (v) { rec.verifiedStatus = v; } }));
rg.appendChild(makeField({ label: "ملاحظات موثقة", value: rec.notes, onChange: function (v) { rec.notes = v; } }));
rCard.appendChild(rg);
recList.appendChild(rCard);
});
archCard.appendChild(recList);
container.appendChild(archCard);
const fameCard = el("div", "dash-card");
fameCard.innerHTML = '<h3><i class="fas fa-star"></i> شهادات وتجارب الطلاب المتفوقين</h3>';
const fg = el("div", "dash-grid-2");
fg.appendChild(makeField({ label: "الرقم الإحصائي الموثق", value: siteData.fame.ratingScore, ltr: true, onChange: function (v) { siteData.fame.ratingScore = v; } }));
fg.appendChild(makeField({ label: "وصف الإحصائية", value: siteData.fame.ratingSubtitle, onChange: function (v) { siteData.fame.ratingSubtitle = v; } }));
fameCard.appendChild(fg);
fameCard.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-plus"></i> إضافة شهادة طالب جديد', function () {
siteData.fame.testimonials = siteData.fame.testimonials || [];
siteData.fame.testimonials.unshift({
initial: "ط",
avatarStyle: "primary",
name: "طالب متفوق جديد",
role: "كلية الطب العام",
score: "درجة الفيزياء: 100% وزاري",
quote: "تجربة رائعة مع شرح الأستاذ مؤيد سليم الزيدي..."
});
saveDraft();
renderActiveTab();
}));
(siteData.fame.testimonials || []).forEach(function (tm, idx) {
const tRow = el("div", "item-row-card");
tRow.style.marginTop = "10px";
const tHead = el("div", "item-row-head");
tHead.appendChild(el("strong", "", tm.name || ("شهادة #" + (idx + 1))));
tHead.appendChild(btnEl("btn btn-danger btn-sm", '<i class="fas fa-trash"></i> حذف', function () {
siteData.fame.testimonials.splice(idx, 1);
saveDraft();
renderActiveTab();
}));
tRow.appendChild(tHead);
const tg = el("div", "dash-grid-3");
tg.appendChild(makeField({ label: "الاسم", value: tm.name, onChange: function (v) { tm.name = v; tm.initial = (v.trim().charAt(0) || "ط"); } }));
tg.appendChild(makeField({ label: "الكلية / الجامعة", value: tm.role, onChange: function (v) { tm.role = v; } }));
tg.appendChild(makeField({ label: "الدرجة الوزارية", value: tm.score, onChange: function (v) { tm.score = v; } }));
tRow.appendChild(tg);
tRow.appendChild(makeField({ label: "نص الشهادة", type: "textarea", rows: 2, value: tm.quote, onChange: function (v) { tm.quote = v; } }));
fameCard.appendChild(tRow);
});
container.appendChild(fameCard);
}
function renderHeroAndBrandTab(container) {
siteData.hero = siteData.hero || {};
siteData.brand = siteData.brand || {};
const hCard = el("div", "dash-card accent");
hCard.innerHTML = '<h3><i class="fas fa-home"></i> الواجهة الرئيسية وصورة الأستاذ</h3>';
const hg = el("div", "dash-grid-2");
hg.appendChild(makeField({ label: "الوسم العلوي", value: siteData.hero.liveTag, onChange: function (v) { siteData.hero.liveTag = v; } }));
hg.appendChild(makeField({ label: "السطر الأول للعنوان", value: siteData.hero.titleLine1, onChange: function (v) { siteData.hero.titleLine1 = v; } }));
hg.appendChild(makeField({ label: "السطر الثاني", value: siteData.hero.titleLine2, onChange: function (v) { siteData.hero.titleLine2 = v; } }));
hg.appendChild(makeField({ label: "الاسم البارز (المتدرج)", value: siteData.hero.titleHighlight, onChange: function (v) { siteData.hero.titleHighlight = v; } }));
hg.appendChild(makeField({ label: "نص الزر الأول", value: siteData.hero.primaryBtnText, onChange: function (v) { siteData.hero.primaryBtnText = v; } }));
hg.appendChild(makeField({ label: "رابط الزر الأول", value: siteData.hero.primaryBtnUrl, ltr: true, onChange: function (v) { siteData.hero.primaryBtnUrl = v; } }));
hg.appendChild(makeField({ label: "نص الزر الثاني", value: siteData.hero.secondaryBtnText, onChange: function (v) { siteData.hero.secondaryBtnText = v; } }));
hg.appendChild(makeField({ label: "رابط الزر الثاني", value: siteData.hero.secondaryBtnUrl, ltr: true, onChange: function (v) { siteData.hero.secondaryBtnUrl = v; } }));
hCard.appendChild(hg);
hCard.appendChild(makeField({ label: "النص التعريفي في الواجهة", type: "textarea", rows: 3, value: siteData.hero.lead, onChange: function (v) { siteData.hero.lead = v; } }));
const photoRow = el("div", "checklist-item");
photoRow.style.marginTop = "10px";
const imgThumb = document.createElement("img");
imgThumb.src = siteData.hero.teacherImage || "img/teacher.jpg";
imgThumb.className = "img-preview-thumb";
imgThumb.alt = "صورة الأستاذ";
const photoInput = document.createElement("input");
photoInput.type = "file";
photoInput.accept = "image/*";
photoInput.className = "form-control";
photoInput.addEventListener("change", async function () {
if (!photoInput.files || !photoInput.files[0]) return;
try {
const res = await compressImage(photoInput.files[0], 900);
const rel = "img/teacher-custom-" + Date.now() + ".jpg";
stagedImages[rel] = { base64: res.base64 };
siteData.hero.teacherImage = rel;
imgThumb.src = res.dataUrl;
saveDraft();
toast("تم تجهيز الصورة الجديدة — اضغط نشر لحفظها على الموقع.", "ok");
} catch (e) { toast(e.message, "err"); }
});
photoRow.appendChild(imgThumb);
photoRow.appendChild(photoInput);
hCard.appendChild(photoRow);
container.appendChild(hCard);
const bCard = el("div", "dash-card");
bCard.innerHTML = '<h3><i class="fas fa-id-badge"></i> الهوية الرسمية والقنوات والفوتر</h3>';
const bg = el("div", "dash-grid-2");
bg.appendChild(makeField({ label: "اسم الأستاذ", value: siteData.brand.name, onChange: function (v) { siteData.brand.name = v; } }));
bg.appendChild(makeField({ label: "الهوية الرسمية الموحدة", value: siteData.brand.officialIdentity, onChange: function (v) { siteData.brand.officialIdentity = v; } }));
bg.appendChild(makeField({ label: "رابط اليوتيوب الرسمي", value: siteData.brand.youtubeUrl, ltr: true, onChange: function (v) { siteData.brand.youtubeUrl = v; } }));
bg.appendChild(makeField({ label: "رابط التليكرام الرسمي", value: siteData.brand.telegramUrl, ltr: true, onChange: function (v) { siteData.brand.telegramUrl = v; } }));
bg.appendChild(makeField({ label: "رابط الإنستغرام", value: siteData.brand.instagramUrl, ltr: true, onChange: function (v) { siteData.brand.instagramUrl = v; } }));
bg.appendChild(makeField({ label: "رابط الموقع الرسمي", value: siteData.brand.websiteUrl, ltr: true, onChange: function (v) { siteData.brand.websiteUrl = v; } }));
bg.appendChild(makeField({ label: "نص الحقوق (الفوتر)", value: siteData.brand.copyright, onChange: function (v) { siteData.brand.copyright = v; } }));
bg.appendChild(makeField({ label: "عبارة الفوتر الجانبية", value: siteData.brand.footerNote, onChange: function (v) { siteData.brand.footerNote = v; } }));
bCard.appendChild(bg);
bCard.appendChild(makeField({ label: "وصف الفوتر", type: "textarea", rows: 2, value: siteData.brand.footerDescription, onChange: function (v) { siteData.brand.footerDescription = v; } }));
container.appendChild(bCard);
}
function renderVipAndRoadmapTab(container) {
siteData.vip = siteData.vip || { perks: [] };
siteData.enroll = siteData.enroll || {};
siteData.roadmap = siteData.roadmap || { steps: [] };
siteData.about = siteData.about || { stats: [] };
const enrCard = el("div", "dash-card accent");
enrCard.innerHTML = '<h3><i class="fas fa-graduation-cap"></i> إعدادات صفحة الاشتراك المستقلة (enroll.html — دورة 2027)</h3>';
const eg = el("div", "dash-grid-2");
eg.appendChild(makeField({ label: "عنوان صفحة الاشتراك 2027", value: siteData.enroll.title || "الاشتراك في الدورة الإلكترونية لفيزياء السادس العلمي 2027", onChange: function (v) { siteData.enroll.title = v; } }));
eg.appendChild(makeField({ label: "رقم واتساب استلام طلبات الاشتراك", value: siteData.enroll.whatsappPhone || "9647744888822", ltr: true, onChange: function (v) { siteData.enroll.whatsappPhone = v.replace(/\D/g, ""); } }));
eg.appendChild(makeField({ label: "عنوان الباقة الأولى (الرئيسية)", value: siteData.enroll.pkg1Title || "الدورة الإلكترونية المتكاملة (المنهج الكامل 2027)", onChange: function (v) { siteData.enroll.pkg1Title = v; } }));
eg.appendChild(makeField({ label: "عنوان الباقة الثانية (الكورسات)", value: siteData.enroll.pkg2Title || "اشتراك الكورس الأول أو الكورس الثاني", onChange: function (v) { siteData.enroll.pkg2Title = v; } }));
enrCard.appendChild(eg);
enrCard.appendChild(makeField({ label: "النص الترحيبي لصفحة الاشتراك", type: "textarea", rows: 2, value: siteData.enroll.lead || "", onChange: function (v) { siteData.enroll.lead = v; } }));
container.appendChild(enrCard);
const vCard = el("div", "dash-card");
vCard.innerHTML = '<h3><i class="fas fa-crown"></i> الدورة الإلكترونية الشاملة (VIP)</h3>';
const vg = el("div", "dash-grid-2");
vg.appendChild(makeField({ label: "عنوان الدورة", value: siteData.vip.title, onChange: function (v) { siteData.vip.title = v; } }));
vg.appendChild(makeField({ label: "نص زر التسجيل", value: siteData.vip.ctaText, onChange: function (v) { siteData.vip.ctaText = v; } }));
vg.appendChild(makeField({ label: "رابط التسجيل", value: siteData.vip.ctaUrl, ltr: true, onChange: function (v) { siteData.vip.ctaUrl = v; } }));
vg.appendChild(makeField({ label: "اسم الدفعة الجانبي", value: siteData.vip.sideBatch, onChange: function (v) { siteData.vip.sideBatch = v; } }));
vCard.appendChild(vg);
vCard.appendChild(makeField({ label: "وصف الدورة", type: "textarea", rows: 2, value: siteData.vip.description, onChange: function (v) { siteData.vip.description = v; } }));
vCard.appendChild(makeField({
label: "المميزات (ميزة في كل سطر)",
type: "textarea",
rows: 4,
value: (siteData.vip.perks || []).join("\n"),
onChange: function (v) { siteData.vip.perks = v.split("\n").map(function (s) { return s.trim(); }).filter(Boolean); }
}));
container.appendChild(vCard);
const rCard = el("div", "dash-card");
rCard.innerHTML = '<h3><i class="fas fa-route"></i> مراحل خارطة الطريق الأربعة</h3>';
const rg = el("div", "dash-grid-2");
(siteData.roadmap.steps || []).forEach(function (st) {
const box = el("div", "item-row-card");
box.appendChild(makeField({ label: "عنوان المرحلة (" + st.num + ")", value: st.title, onChange: function (v) { st.title = v; } }));
box.appendChild(makeField({ label: "وصف المرحلة", type: "textarea", rows: 2, value: st.description, onChange: function (v) { st.description = v; } }));
rg.appendChild(box);
});
rCard.appendChild(rg);
container.appendChild(rCard);
const stCard = el("div", "dash-card");
stCard.innerHTML = '<h3><i class="fas fa-chart-bar"></i> الأرقام والإحصائيات الرئيسية</h3>';
const sg = el("div", "dash-grid-2");
(siteData.about.stats || []).forEach(function (s, idx) {
const box = el("div", "item-row-card");
box.appendChild(makeField({ label: "الرقم #" + (idx + 1), type: "number", value: String(s.count), ltr: true, onChange: function (v) { s.count = parseInt(v, 10) || 0; } }));
box.appendChild(makeField({ label: "التسمية", value: s.label, onChange: function (v) { s.label = v; } }));
sg.appendChild(box);
});
stCard.appendChild(sg);
container.appendChild(stCard);
}
function renderSeoDomainTab(container) {
siteData.seo = siteData.seo || {};
const seo = siteData.seo;
const dCard = el("div", "dash-card accent");
dCard.innerHTML = '<h3><i class="fas fa-globe"></i> الدومين الرسمي، CNAME، والاستضافة</h3>';
const dg = el("div", "dash-grid-2");
dg.appendChild(makeField({
label: "الرابط الرئيسي للموقع (Base URL)",
value: seo.baseUrl,
ltr: true,
placeholder: "https://mouaid-saleem.com",
onChange: function (v) {
seo.baseUrl = v.trim().replace(/\/+$/, "");
if (siteData.brand) siteData.brand.websiteUrl = seo.baseUrl;
const autoHost = extractCnameHost(seo.baseUrl);
if (autoHost) {
seo.cnameHost = autoHost;
const cnameInp = document.getElementById("dashCnameInput");
if (cnameInp) cnameInp.value = autoHost;
}
}
}));
dg.appendChild(makeField({
id: "dashCnameInput",
label: "اسم الدومين لملف CNAME (بدون https://)",
value: seo.cnameHost || extractCnameHost(seo.baseUrl),
ltr: true,
placeholder: "mouaid-saleem.com",
onChange: function (v) { seo.cnameHost = v.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, ""); }
}));
dg.appendChild(makeField({ label: "معرف Google Analytics 4 (GA4)", value: seo.ga4MeasurementId, ltr: true, onChange: function (v) { seo.ga4MeasurementId = v.trim(); } }));
dg.appendChild(makeField({ label: "كود تحقق Google Search Console", value: seo.gscVerification, ltr: true, onChange: function (v) { seo.gscVerification = v.trim(); } }));
dg.appendChild(makeField({ label: "كود تحقق Bing Webmaster Tools", value: seo.bingVerification, ltr: true, onChange: function (v) { seo.bingVerification = v.trim(); } }));
dg.appendChild(makeField({ label: "الدومين المستقبلي المحفوظ", value: seo.futureCustomDomain, ltr: true, onChange: function (v) { seo.futureCustomDomain = v.trim(); } }));
dCard.appendChild(dg);
dCard.appendChild(makeCheckbox("تحديث ورفع sitemap.xml و robots.txt تلقائياً مع كل نشر", seo.syncCrawlerFiles !== false, function (v) { seo.syncCrawlerFiles = v; }));
dCard.appendChild(makeCheckbox("إنشاء/تحديث ملف CNAME تلقائياً على GitHub عند تحديد دومين مخصص", !!seo.writeCnameOnPublish, function (v) { seo.writeCnameOnPublish = v; }));
const expRow = el("div", "admin-topbar-actions");
expRow.style.marginTop = "14px";
expRow.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-cloud-upload-alt"></i> نشر الدومين و SEO و CNAME لـ GitHub الآن', function () {
publishAllToGitHub(true);
}));
expRow.appendChild(btnEl("btn btn-outline btn-sm", '<i class="fas fa-file-download"></i> تنزيل CNAME', function () {
const host = (seo.cnameHost || extractCnameHost(seo.baseUrl) || "").trim();
if (!host) { toast("أدخل اسم دومين مخصص أولاً (مثل mouaid-saleem.com).", "err"); return; }
downloadTextFile("CNAME", host + "\n", "text/plain");
}));
expRow.appendChild(btnEl("btn btn-outline btn-sm", '<i class="fas fa-sitemap"></i> تنزيل sitemap.xml', function () {
downloadTextFile("sitemap.xml", buildSitemapXml(siteData), "application/xml");
}));
expRow.appendChild(btnEl("btn btn-outline btn-sm", '<i class="fas fa-robot"></i> تنزيل robots.txt', function () {
downloadTextFile("robots.txt", buildRobotsTxt(siteData), "text/plain");
}));
dCard.appendChild(expRow);
container.appendChild(dCard);
const dnsCard = el("div", "dash-card");
dnsCard.innerHTML = '<h3><i class="fas fa-server"></i> دليل ربط الدومين والاستضافة خطوة بخطوة</h3>' +
'<p style="color:var(--text-dim); font-size:0.88rem; margin-bottom:14px;">عند شراء الدومين أو تجهيز الاستضافة: (1) أضف السجلات أدناه في لوحة تحكم الدومين (DNS)، (2) اكتب الدومين هنا واضغط «نشر الدومين و CNAME»، (3) لتحديث وسم Canonical داخل الصفحات الـ 43 الثابتة، نفّذ الأمر <code>node scripts/generate-pages.mjs</code> ثم ارفع الملفات للاستضافة أو GitHub.</p>' +
'<table class="dns-table"><thead><tr><th>النوع (Type)</th><th>المضيف (Host)</th><th>القيمة (Points To)</th></tr></thead><tbody>' +
'<tr><td><code>A</code></td><td><code>@</code></td><td dir="ltr">185.199.108.153 / 109.153 / 110.153 / 111.153</td></tr>' +
'<tr><td><code>CNAME</code></td><td><code>www</code></td><td dir="ltr">2ee2.github.io.</td></tr>' +
'</tbody></table>';
container.appendChild(dnsCard);
}
function renderPublishBackupTab(container) {
const c = core();
const gh = getGhSession() || { repo: c.detectGithubPagesRepo ? c.detectGithubPagesRepo() : "", branch: "main", token: "" };
const ghCard = el("div", "dash-card accent");
ghCard.innerHTML = '<h3><i class="fab fa-github"></i> إعدادات النشر الفوري عبر GitHub</h3>';
const formVals = { repo: gh.repo || "", branch: gh.branch || "main", token: gh.token || "" };
const gg = el("div", "dash-grid-3");
gg.appendChild(makeField({ label: "المستودع (username/repo)", value: formVals.repo, ltr: true, onChange: function (v) { formVals.repo = v; } }));
gg.appendChild(makeField({ label: "الفرع (Branch)", value: formVals.branch, ltr: true, onChange: function (v) { formVals.branch = v; } }));
gg.appendChild(makeField({ label: "GitHub Token", type: "password", value: formVals.token, ltr: true, onChange: function (v) { formVals.token = v; } }));
ghCard.appendChild(gg);
const ghActs = el("div", "admin-topbar-actions");
ghActs.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-plug"></i> حفظ وفحص الاتصال بـ GitHub', async function () {
try {
const res = await c.verifyGithubConnection(formVals.repo, formVals.branch, formVals.token);
const sess = { repo: res.repo, branch: res.branch, token: res.token };
sessionStorage.setItem(c.GH_SESSION_KEY, JSON.stringify(sess));
localStorage.setItem(c.GH_CFG_KEY, JSON.stringify(sess));
refreshTopStatus();
toast("تم الاتصال بنجاح بالمستودع: " + res.repo, "ok");
} catch (err) {
toast(err && err.message ? err.message : "فشل الاتصال بـ GitHub", "err");
}
}));
ghActs.appendChild(btnEl("btn btn-success btn-sm", '<i class="fas fa-cloud-upload-alt"></i> نشر جميع البيانات الآن', function () { publishAllToGitHub(true); }));
ghCard.appendChild(ghActs);
container.appendChild(ghCard);
const bakCard = el("div", "dash-card");
bakCard.innerHTML = '<h3><i class="fas fa-hdd"></i> تنزيل الملفات للاستضافة والنسخ الاحتياطي</h3>';
const bActs = el("div", "admin-topbar-actions");
bActs.appendChild(btnEl("btn btn-outline btn-sm", '<i class="fas fa-file-code"></i> تنزيل data/site-data.json', function () {
downloadTextFile("site-data.json", JSON.stringify(siteData, null, 2) + "\n", "application/json");
}));
bActs.appendChild(btnEl("btn btn-outline btn-sm", '<i class="fas fa-file-code"></i> تنزيل js/site-data.js', function () {
downloadTextFile("site-data.js", "window.__DEFAULT_SITE_DATA__ = " + JSON.stringify(siteData, null, 2) + ";\n", "application/javascript");
}));
const impBtn = btnEl("btn btn-outline btn-sm", '<i class="fas fa-upload"></i> استيراد نسخة JSON احتياطية', function () { impInp.click(); });
const impInp = document.createElement("input");
impInp.type = "file"; impInp.accept = ".json,application/json"; impInp.hidden = true;
impInp.addEventListener("change", function () {
if (!impInp.files || !impInp.files[0]) return;
const r = new FileReader();
r.onload = function () {
try {
const parsed = JSON.parse(r.result);
if (!parsed || !parsed.hero || !parsed.chapters) throw new Error("ملف JSON غير متوافق مع هيكل الموقع");
siteData = parsed;
saveDraft();
renderActiveTab();
toast("تم استيراد النسخة الاحتياطية بنجاح.", "ok");
} catch (err) { toast(err.message, "err"); }
};
r.readAsText(impInp.files[0], "utf8");
});
bActs.appendChild(impBtn);
bActs.appendChild(impInp);
bActs.appendChild(btnEl("btn btn-danger btn-sm", '<i class="fas fa-undo"></i> مسح المسودة المحلية واستعادة المنشور', function () {
if (!window.confirm("مسح المسودة المحلية غير المنشورة والعودة لآخر نسخة محفوظة؟")) return;
localStorage.removeItem(c.ADMIN_DRAFT_KEY);
siteData = deepClone(window.__DEFAULT_SITE_DATA__);
renderActiveTab();
toast("تمت استعادة البيانات الافتراضية.", "ok");
}));
bakCard.appendChild(bActs);
if (publishHistory.length > 0) {
const hist = el("div", "item-list");
hist.style.marginTop = "16px";
publishHistory.forEach(function (h) {
hist.appendChild(el("div", "checklist-item", "v" + h.version + " (" + h.time + ") — تم رفع: " + h.files));
});
bakCard.appendChild(hist);
}
container.appendChild(bakCard);
}
function renderSecurityTab(container) {
siteData.meta = siteData.meta || {};
siteData.meta.auth = siteData.meta.auth || {};
const auth = siteData.meta.auth;
const c = core();
const accCard = el("div", "dash-card accent");
accCard.innerHTML = '<h3><i class="fas fa-user-tie"></i> بيانات حساب الأستاذ (اسم المستخدم والبريد الإلكتروني)</h3>' +
'<p style="color:var(--text-dim);font-size:0.86rem;margin-bottom:12px;">يمكنك تسجيل الدخول بهذا الحساب من صفحة <code>admin.html</code> مباشرة، أو بكتابة نفس اسم المستخدم وكلمة المرور في نافذة «دخول الطالب» في أي صفحة بالموقع ليتم تحويلك تلقائياً للوحة الأستاذ دون ظهور أي زر للطلاب.</p>';
const ag = el("div", "dash-grid-2");
ag.appendChild(makeField({ label: "اسم المستخدم لحساب الأستاذ", value: auth.adminUsername || "admin", ltr: true, onChange: function (v) { auth.adminUsername = v.trim(); } }));
ag.appendChild(makeField({ label: "البريد الإلكتروني لحساب الأستاذ", value: auth.adminEmail || "mouid@awael-iraq.com", ltr: true, onChange: function (v) { auth.adminEmail = v.trim(); } }));
accCard.appendChild(ag);
container.appendChild(accCard);
const sCard = el("div", "dash-card");
sCard.innerHTML = '<h3><i class="fas fa-shield-alt"></i> تغيير كلمة مرور الإدارة وإعدادات الأمان</h3>';
const pwdState = { next: "", confirm: "" };
const sg = el("div", "dash-grid-2");
sg.appendChild(makeField({ label: "كلمة المرور الجديدة", type: "password", ltr: true, onChange: function (v) { pwdState.next = v; } }));
sg.appendChild(makeField({ label: "تأكيد كلمة المرور الجديدة", type: "password", ltr: true, onChange: function (v) { pwdState.confirm = v; } }));
sCard.appendChild(sg);
sCard.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-key"></i> تحديث كلمة المرور (مع تشفير SHA-256)', async function () {
if (!pwdState.next || pwdState.next.length < 6) {
toast("اختر كلمة مرور من 6 أحرف على الأقل.", "err");
return;
}
if (pwdState.next !== pwdState.confirm) {
toast("كلمتا المرور غير متطابقتين.", "err");
return;
}
const salt = auth.passwordSalt || "royal-physics-2027";
auth.passwordHash = await c.sha256Hex(salt + ":" + pwdState.next);
saveDraft();
toast("تم تحديث كلمة المرور — اضغط نشر لحفظها نهائياً في المستودع.", "ok");
}));
sCard.appendChild(makeCheckbox("السماح بالدخول عبر GitHub Token فقط بدون كلمة مرور ثابتة", !!auth.githubOnlyLogin, function (v) { auth.githubOnlyLogin = v; }));
container.appendChild(sCard);
}
function extractYtId(raw) {
const m = String(raw || "").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([A-Za-z0-9_-]{6,20})/i);
return m ? m[1] : "";
}
function renderGalasAndHonorsTab(container) {
siteData.lab3d = siteData.lab3d || {};
siteData.galas = siteData.galas || { items: [] };
siteData.honors = siteData.honors || { shorts: [], instagram: [] };
const labCard = el("div", "dash-card accent");
labCard.innerHTML = '<h3><i class="fas fa-cube"></i> رابط وإعدادات المعمل التفاعلي 3D</h3>';
const lg = el("div", "dash-grid-2");
lg.appendChild(makeField({ label: "عنوان المعمل", value: siteData.lab3d.title, onChange: function (v) { siteData.lab3d.title = v; } }));
lg.appendChild(makeField({ label: "رابط المعمل (URL)", value: siteData.lab3d.url, ltr: true, onChange: function (v) { siteData.lab3d.url = v; } }));
labCard.appendChild(lg);
labCard.appendChild(makeField({ label: "وصف المعمل 3D", type: "textarea", rows: 2, value: siteData.lab3d.description, onChange: function (v) { siteData.lab3d.description = v; } }));
container.appendChild(labCard);
const newGala = { id: "gala-" + Date.now(), category: "2026", tag: "دفعة 2026", title: "", videoId: "", url: "" };
const addGalaCard = el("div", "dash-card");
addGalaCard.innerHTML = '<h3><i class="fas fa-plus-circle"></i> إضافة فيديو حفل تخرج جديد (يستخرج ID الفيديو تلقائياً)</h3>';
const ag = el("div", "dash-grid-3");
ag.appendChild(makeField({ label: "عنوان الحفل", value: newGala.title, placeholder: "حفل أوائل العراق 2027...", onChange: function (v) { newGala.title = v; } }));
ag.appendChild(makeField({ label: "الوسم / السنة / المحافظة", value: newGala.tag, placeholder: "دفعة 2026 / الموصل...", onChange: function (v) { newGala.tag = v; newGala.category = v; } }));
ag.appendChild(makeField({ label: "رابط الفيديو من يوتيوب", value: newGala.url, ltr: true, placeholder: "https://youtu.be/...", onChange: function (v) { newGala.url = v; newGala.videoId = extractYtId(v); } }));
addGalaCard.appendChild(ag);
addGalaCard.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-plus"></i> إضافة الحفل', function () {
if (!newGala.title.trim() || !newGala.videoId) {
toast("أدخل عنوان الحفل ورابط يوتيوب صحيح.", "err");
return;
}
siteData.galas.items.unshift(deepClone(newGala));
saveDraft();
renderActiveTab();
toast("تمت إضافة الحفل بنجاح.", "ok");
}));
container.appendChild(addGalaCard);
const gListCard = el("div", "dash-card");
gListCard.innerHTML = '<h3><i class="fas fa-film"></i> حفلات التخرج الحالية (' + (siteData.galas.items || []).length + ") — تعديل وحذف</h3>";
const gList = el("div", "item-list");
(siteData.galas.items || []).forEach(function (g, idx) {
const row = el("div", "item-row-card");
const head = el("div", "item-row-head");
head.appendChild(el("strong", "", (g.tag || "") + " — " + (g.title || "")));
head.appendChild(btnEl("btn btn-danger btn-sm", '<i class="fas fa-trash"></i> حذف', function () {
siteData.galas.items.splice(idx, 1);
saveDraft();
renderActiveTab();
}));
row.appendChild(head);
const eg = el("div", "dash-grid-3");
eg.appendChild(makeField({ label: "عنوان الحفل", value: g.title, onChange: function (v) { g.title = v; } }));
eg.appendChild(makeField({ label: "الوسم / المحافظة", value: g.tag, onChange: function (v) { g.tag = v; g.category = v; } }));
eg.appendChild(makeField({ label: "رابط يوتيوب", value: g.url, ltr: true, onChange: function (v) { g.url = v; const id = extractYtId(v); if (id) g.videoId = id; } }));
row.appendChild(eg);
gList.appendChild(row);
});
gListCard.appendChild(gList);
container.appendChild(gListCard);
siteData.honors.shorts = siteData.honors.shorts || [];
const shCard = el("div", "dash-card");
shCard.innerHTML = '<h3><i class="fas fa-video"></i> فيديوهات الإنجازات القصيرة Shorts (' + siteData.honors.shorts.length + ')</h3>';
const newSh = { badge: "إنجاز دولي", title: "", videoId: "", url: "" };
const shg = el("div", "dash-grid-3");
shg.appendChild(makeField({ label: "الشارة", value: newSh.badge, onChange: function (v) { newSh.badge = v; } }));
shg.appendChild(makeField({ label: "عنوان الإنجاز", value: newSh.title, onChange: function (v) { newSh.title = v; } }));
shg.appendChild(makeField({ label: "رابط يوتيوب / Shorts", value: newSh.url, ltr: true, onChange: function (v) { newSh.url = v; newSh.videoId = extractYtId(v); } }));
shCard.appendChild(shg);
shCard.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-plus"></i> إضافة فيديو إنجاز', function () {
if (!newSh.title.trim() || !newSh.videoId) { toast("أدخل العنوان ورابط يوتيوب صحيح.", "err"); return; }
siteData.honors.shorts.unshift(deepClone(newSh));
saveDraft();
renderActiveTab();
}));
const shList = el("div", "item-list");
shList.style.marginTop = "12px";
siteData.honors.shorts.forEach(function (s, idx) {
const r = el("div", "item-row-card");
const rh = el("div", "item-row-head");
rh.appendChild(el("strong", "", (s.badge || "") + " — " + (s.title || "")));
rh.appendChild(btnEl("btn btn-danger btn-sm", '<i class="fas fa-trash"></i> حذف', function () {
siteData.honors.shorts.splice(idx, 1);
saveDraft();
renderActiveTab();
}));
r.appendChild(rh);
const sg2 = el("div", "dash-grid-3");
sg2.appendChild(makeField({ label: "الشارة", value: s.badge, onChange: function (v) { s.badge = v; } }));
sg2.appendChild(makeField({ label: "العنوان", value: s.title, onChange: function (v) { s.title = v; } }));
sg2.appendChild(makeField({ label: "الرابط", value: s.url, ltr: true, onChange: function (v) { s.url = v; const id = extractYtId(v); if (id) s.videoId = id; } }));
r.appendChild(sg2);
shList.appendChild(r);
});
shCard.appendChild(shList);
container.appendChild(shCard);
siteData.honors.milestones = siteData.honors.milestones || [];
const msCard = el("div", "dash-card");
msCard.innerHTML = '<h3><i class="fas fa-certificate"></i> الوثائق والصور التاريخية الموثقة (' + siteData.honors.milestones.length + ')</h3>';
const newMs = { num: String(siteData.honors.milestones.length + 1), year: "2026", badge: "وثيقة رسمية", title: "", description: "", images: [] };
const msg = el("div", "dash-grid-3");
msg.appendChild(makeField({ label: "السنة", value: newMs.year, ltr: true, onChange: function (v) { newMs.year = v; } }));
msg.appendChild(makeField({ label: "نوع الوثيقة / الشارة", value: newMs.badge, onChange: function (v) { newMs.badge = v; } }));
msg.appendChild(makeField({ label: "عنوان الوثيقة", value: newMs.title, onChange: function (v) { newMs.title = v; } }));
msCard.appendChild(msg);
msCard.appendChild(makeField({ label: "شرح الوثيقة الكامل", type: "textarea", rows: 2, value: newMs.description, onChange: function (v) { newMs.description = v; } }));
const msImgInp = document.createElement("input");
msImgInp.type = "file";
msImgInp.accept = "image/*";
msImgInp.className = "form-control";
msImgInp.style.marginBottom = "10px";
msImgInp.addEventListener("change", async function () {
if (!msImgInp.files || !msImgInp.files[0]) return;
try {
const res = await compressImage(msImgInp.files[0], 1100);
const rel = "img/archive/doc-" + Date.now() + ".jpg";
stagedImages[rel] = { base64: res.base64 };
newMs.images = [rel];
toast("تم تجهيز صورة الوثيقة للرفع.", "ok");
} catch (e) { toast(e.message, "err"); }
});
msCard.appendChild(msImgInp);
msCard.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-plus"></i> إضافة الوثيقة للإنجازات', function () {
if (!newMs.title.trim()) { toast("أدخل عنوان الوثيقة أولاً.", "err"); return; }
if (!newMs.images.length) newMs.images = ["img/teacher.jpg"];
siteData.honors.milestones.push(deepClone(newMs));
saveDraft();
renderActiveTab();
toast("تمت إضافة الوثيقة بنجاح.", "ok");
}));
const msList = el("div", "item-list");
msList.style.marginTop = "14px";
siteData.honors.milestones.forEach(function (m, idx) {
const r = el("div", "item-row-card");
const rh = el("div", "item-row-head");
rh.appendChild(el("strong", "", "#" + (m.num || (idx + 1)) + " (" + (m.year || "") + ") — " + (m.title || "")));
rh.appendChild(btnEl("btn btn-danger btn-sm", '<i class="fas fa-trash"></i> حذف', function () {
siteData.honors.milestones.splice(idx, 1);
saveDraft();
renderActiveTab();
}));
r.appendChild(rh);
const mg2 = el("div", "dash-grid-3");
mg2.appendChild(makeField({ label: "الرقم", value: m.num, ltr: true, onChange: function (v) { m.num = v; } }));
mg2.appendChild(makeField({ label: "السنة", value: m.year, ltr: true, onChange: function (v) { m.year = v; } }));
mg2.appendChild(makeField({ label: "الشارة", value: m.badge, onChange: function (v) { m.badge = v; } }));
r.appendChild(mg2);
r.appendChild(makeField({ label: "العنوان", value: m.title, onChange: function (v) { m.title = v; } }));
r.appendChild(makeField({ label: "الشرح", type: "textarea", rows: 2, value: m.description, onChange: function (v) { m.description = v; } }));
msList.appendChild(r);
});
msCard.appendChild(msList);
container.appendChild(msCard);
const igCard = el("div", "dash-card");
igCard.innerHTML = '<h3><i class="fab fa-instagram"></i> منشورات إنستغرام الموثقة (' + (siteData.honors.instagram || []).length + ")</h3>";
const newIg = { url: "", permalink: "", title: "توثيق إنستغرام" };
const igGrid = el("div", "dash-grid-2");
igGrid.appendChild(makeField({ label: "وصف مختصر للمنشور", value: newIg.title, onChange: function (v) { newIg.title = v; } }));
igGrid.appendChild(makeField({ label: "رابط منشور إنستغرام", value: newIg.url, ltr: true, placeholder: "https://www.instagram.com/p/...", onChange: function (v) { newIg.url = v; newIg.permalink = v.split("?")[0]; } }));
igCard.appendChild(igGrid);
igCard.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-plus"></i> إضافة منشور إنستغرام', function () {
if (!newIg.url.includes("instagram.com/")) { toast("أدخل رابط إنستغرام صحيح.", "err"); return; }
siteData.honors.instagram.unshift(deepClone(newIg));
saveDraft();
renderActiveTab();
toast("تمت إضافة المنشور.", "ok");
}));
const igList = el("div", "item-list");
igList.style.marginTop = "12px";
(siteData.honors.instagram || []).forEach(function (it, idx) {
const r = el("div", "checklist-item");
r.appendChild(el("span", "", (it.title || "") + " (" + (it.permalink || it.url) + ")"));
r.appendChild(btnEl("btn btn-danger btn-sm", '<i class="fas fa-trash"></i>', function () {
siteData.honors.instagram.splice(idx, 1);
saveDraft();
renderActiveTab();
}));
igList.appendChild(r);
});
igCard.appendChild(igList);
container.appendChild(igCard);
}
function renderPlatformTab(container) {
siteData.platform = siteData.platform || {};
siteData.platform.customQuestions = siteData.platform.customQuestions || [];
siteData.platform.customFlashcards = siteData.platform.customFlashcards || [];
siteData.platform.customEinsteinKb = siteData.platform.customEinsteinKb || [];
siteData.platform.leaders = siteData.platform.leaders || [];
siteData.seo = siteData.seo || {};
const qCard = el("div", "dash-card accent");
qCard.innerHTML = '<h3><i class="fas fa-clipboard-check"></i> إدارة بنك امتحانات «اختبر نفسك» (إضافة وتعديل وحذف الأسئلة)</h3>';
const newQ = { id: "cq-" + Date.now(), ch: 1, topic: "وزاريات الفصل", q: "", opts: ["", "", "", ""], ans: 0, exp: "" };
const qg = el("div", "dash-grid-3");
qg.appendChild(makeField({
label: "الفصل (1 إلى 9)",
type: "select",
value: "1",
options: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return { value: String(n), label: "الفصل " + n }; }),
onChange: function (v) { newQ.ch = parseInt(v, 10) || 1; }
}));
qg.appendChild(makeField({ label: "الموضوع العلمي", value: newQ.topic, onChange: function (v) { newQ.topic = v; } }));
qg.appendChild(makeField({
label: "الاختيار الصحيح",
type: "select",
value: "0",
options: [
{ value: "0", label: "الاختيار الأول (1)" },
{ value: "1", label: "الاختيار الثاني (2)" },
{ value: "2", label: "الاختيار الثالث (3)" },
{ value: "3", label: "الاختيار الرابع (4)" }
],
onChange: function (v) { newQ.ans = parseInt(v, 10) || 0; }
}));
qCard.appendChild(qg);
qCard.appendChild(makeField({ label: "نص السؤال الوزاري", type: "textarea", rows: 2, value: "", onChange: function (v) { newQ.q = v; } }));
const optGrid = el("div", "dash-grid-2");
[0, 1, 2, 3].forEach(function (oi) {
optGrid.appendChild(makeField({ label: "الاختيار (" + (oi + 1) + ")", value: "", onChange: function (v) { newQ.opts[oi] = v; } }));
});
qCard.appendChild(optGrid);
qCard.appendChild(makeField({ label: "التفسير العلمي للجواب (يظهر بعد التصحيح)", value: "", onChange: function (v) { newQ.exp = v; } }));
qCard.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-plus"></i> إضافة السؤال لبنك الامتحانات', function () {
if (!newQ.q.trim() || newQ.opts.some(function (o) { return !o.trim(); })) {
toast("أدخل نص السؤال والاختيارات الأربعة كاملة.", "err");
return;
}
siteData.platform.customQuestions.unshift(deepClone(newQ));
saveDraft();
renderActiveTab();
toast("تمت إضافة السؤال لبنك الامتحانات بنجاح!", "ok");
}));
if (siteData.platform.customQuestions.length) {
const ql = el("div", "item-list");
ql.style.marginTop = "14px";
siteData.platform.customQuestions.forEach(function (q, idx) {
const row = el("div", "item-row-card");
const rh = el("div", "item-row-head");
rh.appendChild(el("strong", "", "الفصل " + q.ch + " • " + q.q));
rh.appendChild(btnEl("btn btn-danger btn-sm", '<i class="fas fa-trash"></i> حذف', function () {
siteData.platform.customQuestions.splice(idx, 1);
saveDraft();
renderActiveTab();
}));
row.appendChild(rh);
ql.appendChild(row);
});
qCard.appendChild(ql);
}
container.appendChild(qCard);
const fcCard = el("div", "dash-card");
fcCard.innerHTML = '<h3><i class="fas fa-layer-group"></i> إدارة بطاقات «احفظ قوانين الفيزياء» (' + siteData.platform.customFlashcards.length + ' مخصصة)</h3>';
const newFc = { id: "cfc-" + Date.now(), ch: 1, cat: "قانون وزاري", front: "", back: "" };
const fcg = el("div", "dash-grid-2");
fcg.appendChild(makeField({
label: "الفصل",
type: "select",
value: "1",
options: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return { value: String(n), label: "الفصل " + n }; }),
onChange: function (v) { newFc.ch = parseInt(v, 10) || 1; }
}));
fcg.appendChild(makeField({ label: "نوع البطاقة (قانون / علل / تعريف)", value: newFc.cat, onChange: function (v) { newFc.cat = v; } }));
fcCard.appendChild(fcg);
fcCard.appendChild(makeField({ label: "الوجه الأمامي (السؤال أو اسم القانون)", value: "", onChange: function (v) { newFc.front = v; } }));
fcCard.appendChild(makeField({ label: "الوجه الخلفي (الصيغة الرياضية أو الجواب النموذجي)", type: "textarea", rows: 2, value: "", onChange: function (v) { newFc.back = v; } }));
fcCard.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-plus"></i> إضافة البطاقة', function () {
if (!newFc.front.trim() || !newFc.back.trim()) { toast("أدخل وجهي البطاقة.", "err"); return; }
siteData.platform.customFlashcards.unshift(deepClone(newFc));
saveDraft();
renderActiveTab();
toast("تمت إضافة البطاقة!", "ok");
}));
if (siteData.platform.customFlashcards.length) {
const fcl = el("div", "item-list");
fcl.style.marginTop = "12px";
siteData.platform.customFlashcards.forEach(function (f, idx) {
const r = el("div", "checklist-item");
r.appendChild(el("span", "", "فصل " + f.ch + ": " + f.front));
r.appendChild(btnEl("btn btn-danger btn-sm", '<i class="fas fa-trash"></i>', function () {
siteData.platform.customFlashcards.splice(idx, 1);
saveDraft();
renderActiveTab();
}));
fcl.appendChild(r);
});
fcCard.appendChild(fcl);
}
container.appendChild(fcCard);
const einCard = el("div", "dash-card");
einCard.innerHTML = '<h3><i class="fas fa-brain"></i> تغذية «مساعد أينشتاين الذكي» ومفتاح الذكاء الاصطناعي</h3>';
einCard.appendChild(makeField({
label: "مفتاح Google Gemini API (اختياري — لتفعيل الشرح الحواري السحابي بجانب حلال المسائل المدمج)",
type: "password",
ltr: true,
value: siteData.seo.geminiApiKey || "",
placeholder: "AIzaSy...",
onChange: function (v) { siteData.seo.geminiApiKey = v.trim(); }
}));
const newEin = { keys: "", title: "", body: "", link: "library.html" };
const eg = el("div", "dash-grid-2");
eg.appendChild(makeField({ label: "الكلمات المفتاحية للسؤال (مفصولة بفاصلة)", placeholder: "مثال: مولد، ذروة الفولتية", value: "", onChange: function (v) { newEin.keys = v; } }));
eg.appendChild(makeField({ label: "عنوان الجواب العلمي", placeholder: "ذروة الفولتية المحتثة في المولد", value: "", onChange: function (v) { newEin.title = v; } }));
einCard.appendChild(eg);
einCard.appendChild(makeField({ label: "نص الجواب المعتمد من الأستاذ", type: "textarea", rows: 3, value: "", onChange: function (v) { newEin.body = v; } }));
einCard.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-plus"></i> إضافة المعلومة لذاكرة أينشتاين', function () {
if (!newEin.title.trim() || !newEin.body.trim()) { toast("أدخل العنوان والجواب العلمي.", "err"); return; }
siteData.platform.customEinsteinKb.unshift({
tag: "معتمد من الأستاذ",
keys: (newEin.keys || newEin.title).split(/[،,]/).map(function (s) { return s.trim(); }).filter(Boolean),
title: newEin.title,
body: newEin.body,
link: newEin.link || "library.html"
});
saveDraft();
renderActiveTab();
toast("تمت إضافة الإجابة لذاكرة أينشتاين!", "ok");
}));
if (siteData.platform.customEinsteinKb.length) {
const elist = el("div", "item-list");
elist.style.marginTop = "12px";
siteData.platform.customEinsteinKb.forEach(function (item, idx) {
const r = el("div", "checklist-item");
r.appendChild(el("span", "", item.title));
r.appendChild(btnEl("btn btn-danger btn-sm", '<i class="fas fa-trash"></i>', function () {
siteData.platform.customEinsteinKb.splice(idx, 1);
saveDraft();
renderActiveTab();
}));
elist.appendChild(r);
});
einCard.appendChild(elist);
}
container.appendChild(einCard);
const lgCard = el("div", "dash-card");
lgCard.innerHTML = '<h3><i class="fas fa-trophy"></i> إدارة متصدري «دوري الأوائل»</h3>';
const newLd = { name: "", gov: "بغداد", pts: 990, badge: "وسام الـ 100" };
const lgg = el("div", "dash-grid-4");
lgg.appendChild(makeField({ label: "اسم الطالب", value: "", onChange: function (v) { newLd.name = v; } }));
lgg.appendChild(makeField({ label: "المحافظة", value: newLd.gov, onChange: function (v) { newLd.gov = v; } }));
lgg.appendChild(makeField({ label: "النقاط", type: "number", ltr: true, value: "990", onChange: function (v) { newLd.pts = parseInt(v, 10) || 900; } }));
lgg.appendChild(makeField({ label: "الوسام", value: newLd.badge, onChange: function (v) { newLd.badge = v; } }));
lgCard.appendChild(lgg);
lgCard.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-plus"></i> إضافة طالب للوحة المتصدرين', function () {
if (!newLd.name.trim()) { toast("أدخل اسم الطالب.", "err"); return; }
siteData.platform.leaders.unshift(deepClone(newLd));
saveDraft();
renderActiveTab();
}));
if (siteData.platform.leaders.length) {
const llist = el("div", "item-list");
llist.style.marginTop = "12px";
siteData.platform.leaders.forEach(function (ld, idx) {
const r = el("div", "checklist-item");
r.appendChild(el("span", "", ld.name + " (" + ld.gov + " — " + ld.pts + " نقطة)"));
r.appendChild(btnEl("btn btn-danger btn-sm", '<i class="fas fa-trash"></i>', function () {
siteData.platform.leaders.splice(idx, 1);
saveDraft();
renderActiveTab();
}));
llist.appendChild(r);
});
lgCard.appendChild(llist);
}
container.appendChild(lgCard);
}
function renderNotificationsAndStudentsTab(container) {
siteData.notifications = siteData.notifications || [];
const nCard = el("div", "dash-card accent");
nCard.innerHTML = '<h3><i class="fas fa-bell"></i> إدارة إشعارات الجرس العاجلة (تظهر للطلاب في أعلى كل الصفحات)</h3>';
const newN = { badge: "تبليغ عاجل", title: "", link: "platform.html#quiz" };
const ng = el("div", "dash-grid-3");
ng.appendChild(makeField({ label: "الشارة", value: newN.badge, onChange: function (v) { newN.badge = v; } }));
ng.appendChild(makeField({ label: "نص الإشعار", value: "", placeholder: "انطلاق امتحان الفصل الثالث الساعة 8 مساءً...", onChange: function (v) { newN.title = v; } }));
ng.appendChild(makeField({ label: "رابط عند النقر", value: newN.link, ltr: true, onChange: function (v) { newN.link = v; } }));
nCard.appendChild(ng);
nCard.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-plus"></i> إضافة إشعار للجرس', function () {
if (!newN.title.trim()) { toast("أدخل نص الإشعار.", "err"); return; }
siteData.notifications.unshift(deepClone(newN));
saveDraft();
renderActiveTab();
toast("تمت إضافة الإشعار بنجاح!", "ok");
}));
const nList = el("div", "item-list");
nList.style.marginTop = "14px";
siteData.notifications.forEach(function (nt, idx) {
const row = el("div", "item-row-card");
const rh = el("div", "item-row-head");
rh.appendChild(el("strong", "", (nt.badge || "") + " — " + (nt.title || "")));
rh.appendChild(btnEl("btn btn-danger btn-sm", '<i class="fas fa-trash"></i> حذف', function () {
siteData.notifications.splice(idx, 1);
saveDraft();
renderActiveTab();
}));
row.appendChild(rh);
const eg = el("div", "dash-grid-3");
eg.appendChild(makeField({ label: "الشارة", value: nt.badge, onChange: function (v) { nt.badge = v; } }));
eg.appendChild(makeField({ label: "النص", value: nt.title, onChange: function (v) { nt.title = v; } }));
eg.appendChild(makeField({ label: "الرابط", value: nt.link, ltr: true, onChange: function (v) { nt.link = v; } }));
row.appendChild(eg);
nList.appendChild(row);
});
nCard.appendChild(nList);
container.appendChild(nCard);
const stuCard = el("div", "dash-card");
stuCard.innerHTML = '<h3><i class="fas fa-users"></i> إنشاء حساب طالب VIP وتوليد كود تفعيل فوري</h3>' +
'<p style="color:var(--text-dim);font-size:0.86rem;margin-bottom:12px;">يمكنك إنشاء حساب جاهز لأي طالب مشترك في الدورة الإلكترونية 2027 ونسخ «كود التفعيل AWAEL1» لإرساله له عبر واتساب أو تليكرام ليفتح حسابه مباشرة.</p>';
const newStu = { name: "", gov: "بغداد", identifier: "", pass: "2027", bonusXp: 250 };
const sg = el("div", "dash-grid-4");
sg.appendChild(makeField({ label: "اسم الطالب الثلاثي", value: "", onChange: function (v) { newStu.name = v; } }));
sg.appendChild(makeField({ label: "المحافظة", value: newStu.gov, onChange: function (v) { newStu.gov = v; } }));
sg.appendChild(makeField({ label: "رقم هاتف الطالب", value: "", ltr: true, onChange: function (v) { newStu.identifier = v; } }));
sg.appendChild(makeField({ label: "نقاط XP الترحيبية", type: "number", value: "250", ltr: true, onChange: function (v) { newStu.bonusXp = parseInt(v, 10) || 100; } }));
stuCard.appendChild(sg);
const codeBox = el("div", "form-group");
codeBox.hidden = true;
const codeArea = document.createElement("textarea");
codeArea.rows = 2;
codeArea.readOnly = true;
codeArea.className = "form-control ltr-input";
codeBox.appendChild(el("label", "", "كود تفعيل حساب الطالب (انسخه وأرسله للطالب):"));
codeBox.appendChild(codeArea);
stuCard.appendChild(btnEl("btn btn-primary btn-sm", '<i class="fas fa-id-card"></i> إنشاء الحساب وتوليد كود التفعيل', function () {
if (!newStu.name.trim() || !newStu.identifier.trim()) { toast("أدخل اسم الطالب ورقم هاتفه.", "err"); return; }
const accObj = {
id: "AW-2027-" + Math.floor(1000 + Math.random() * 9000),
name: newStu.name.trim(),
identifier: newStu.identifier.trim().replace(/\s+/g, ""),
passHash: "",
gov: newStu.gov,
track: "دفعة 2027 — مشترك رسمي معتمد",
bonusXp: newStu.bonusXp,
xp: newStu.bonusXp,
streak: 1,
notes: ["مرحباً بك في الدورة الإلكترونية 2027 مع الأستاذ مؤيد سليم الزيدي!"],
createdAt: new Date().toISOString().slice(0, 10),
lastStudyDate: new Date().toISOString().slice(0, 10),
platformData: { profile: { name: newStu.name.trim(), gov: newStu.gov }, completedChapters: {}, completedMinisterial: {}, examHistory: [], weakChapters: {}, backlogPlan: null, flashcards: {}, leagueScore: 0, leagueRuns: 0 }
};
try {
const rawList = JSON.parse(localStorage.getItem("awael_accounts_v1") || "[]");
rawList.unshift(accObj);
localStorage.setItem("awael_accounts_v1", JSON.stringify(rawList));
} catch (_) {}
const syncCode = "AWAEL1:" + btoa(unescape(encodeURIComponent(JSON.stringify(accObj))));
codeArea.value = syncCode;
codeBox.hidden = false;
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(syncCode).catch(function () {});
}
toast("تم إنشاء حساب الطالب ونسخ كود التفعيل!", "ok");
}));
stuCard.appendChild(codeBox);
let localAccounts = [];
try { localAccounts = JSON.parse(localStorage.getItem("awael_accounts_v1") || "[]"); } catch (_) {}
const regTitle = el("h4", "", "الحسابات المسجلة على هذا الجهاز (" + localAccounts.length + ")");
regTitle.style.margin = "18px 0 10px";
stuCard.appendChild(regTitle);
const sList = el("div", "item-list");
localAccounts.forEach(function (ac, idx) {
const r = el("div", "checklist-item");
r.appendChild(el("span", "", (ac.id || "") + " — " + (ac.name || "") + " (" + (ac.gov || "") + " • " + (ac.xp || 50) + " XP)"));
r.appendChild(btnEl("btn btn-danger btn-sm", '<i class="fas fa-trash"></i> حذف', function () {
localAccounts.splice(idx, 1);
try { localStorage.setItem("awael_accounts_v1", JSON.stringify(localAccounts)); } catch (_) {}
renderActiveTab();
}));
sList.appendChild(r);
});
stuCard.appendChild(sList);
container.appendChild(stuCard);
}
const TAB_META = {
overview: { title: "نظرة عامة وجاهزية الدومين والاستضافة", sub: "ملخص حي لمحتوى الموقع ومؤشرات الربط والنشر", render: renderOverviewTab },
posts: { title: "إدارة المنشورات وشريط التبليغ", sub: "أنشئ التبليغات والمحاضرات والملازم المثبتة مع رفع الصور", render: renderPostsTab },
notifications: { title: "إشعارات الجرس العاجلة وحسابات الطلاب", sub: "إرسال تنبيهات الامتحانات والمحاضرات للطلاب وإدارة حسابات المشتركين", render: renderNotificationsAndStudentsTab },
platform: { title: "إدارة المنصة التفاعلية، الامتحانات، وأينشتاين", sub: "إضافة وتعديل وحذف أسئلة الامتحانات، البطاقات، المتصدرين، وذاكرة أينشتاين", render: renderPlatformTab },
chapters: { title: "إدارة الفصول التسعة وكورسات اليوتيوب", sub: "تحكم بجميع الفصول وأوزانها الوزارية وروابط كورسات @Mouid92", render: renderChaptersTab },
bookstores: { title: "إدارة مراكز بيع الملازم والمكتبات", sub: "إضافة وتعديل وحذف وكلاء دار المشرق في كل محافظات العراق", render: renderBookstoresTab },
galas: { title: "حفلات الأوائل، الإنجازات ومعمل 3D", sub: "إدارة فيديوهات التخرج، الإنجازات الدولية، معمل 3D، وإنستغرام", render: renderGalasAndHonorsTab },
results: { title: "أرشيف النتائج والأوائل والسيرة الذاتية", sub: "توثيق الدرجات الكاملة والأوائل لكل سنة ودور ومؤهلات الأستاذ", render: renderResultsAndCvTab },
hero: { title: "الواجهة، صورة الأستاذ، الهوية والفوتر", sub: "تحديث النصوص الرئيسية وصورة البروفايل والروابط الرسمية", render: renderHeroAndBrandTab },
vip: { title: "الدورة الإلكترونية، خارطة الطريق والإحصائيات", sub: "تعديل مميزات الدورة الإلكترونية وخطوات الـ 100 وأرقام المنصة", render: renderVipAndRoadmapTab },
seo: { title: "إعدادات الدومين، CNAME، والاستضافة و SEO", sub: "تجهيز الدومين الرسمي، Sitemap، Robots، وأكواد Google و Bing", render: renderSeoDomainTab },
publish: { title: "النشر التلقائي على GitHub والنسخ الاحتياطي", sub: "ربط المستودع، الرفع الذري الآمن، وتصدير ملفات الاستضافة", render: renderPublishBackupTab },
security: { title: "الأمان وتغيير كلمة المرور", sub: "تشفير SHA-256 محلي دون إرسال أي كلمات سر", render: renderSecurityTab }
};
function switchTab(tabKey) {
if (!TAB_META[tabKey]) return;
activeTab = tabKey;
document.querySelectorAll("#dashSidebar .nav-tab-btn").forEach(function (b) {
b.classList.toggle("active", b.dataset.tab === tabKey);
});
const sb = document.getElementById("dashSidebar");
if (sb) sb.classList.remove("open");
renderActiveTab();
}
function renderActiveTab() {
const main = document.getElementById("dashMainContent");
if (!main || !siteData) return;
const spec = TAB_META[activeTab] || TAB_META.overview;
main.innerHTML = "";
const head = el("div", "pane-head");
const hTxt = el("div");
hTxt.appendChild(el("h2", "", spec.title));
hTxt.appendChild(el("p", "", spec.sub));
head.appendChild(hTxt);
main.appendChild(head);
spec.render(main);
}
async function loadInitialData() {
const c = core();
try {
const draftRaw = localStorage.getItem(c.ADMIN_DRAFT_KEY);
if (draftRaw) {
const parsed = JSON.parse(draftRaw);
if (parsed && parsed.hero && parsed.chapters) return parsed;
}
} catch (_) {}
if (window.location.protocol !== "file:") {
try {
const res = await fetch("data/site-data.json?v=" + Date.now(), { cache: "no-store" });
if (res.ok) return await res.json();
} catch (_) {}
}
return deepClone(window.__DEFAULT_SITE_DATA__ || {});
}
async function init() {
if (initialized) {
renderActiveTab();
return;
}
initialized = true;
siteData = await loadInitialData();
document.querySelectorAll("#dashSidebar .nav-tab-btn").forEach(function (btn) {
btn.addEventListener("click", function () { switchTab(btn.dataset.tab); });
});
const toggleBtn = document.getElementById("dashSidebarToggleBtn");
const sidebar = document.getElementById("dashSidebar");
if (toggleBtn && sidebar) {
toggleBtn.addEventListener("click", function () { sidebar.classList.toggle("open"); });
}
const ghStatusBtn = document.getElementById("dashGhStatusBtn");
if (ghStatusBtn) ghStatusBtn.addEventListener("click", function () { switchTab("publish"); });
const pubBtn = document.getElementById("dashPublishBtn");
if (pubBtn) pubBtn.addEventListener("click", function () { publishAllToGitHub(true); });
const floatPubBtn = document.getElementById("dashFloatPublishBtn");
if (floatPubBtn) floatPubBtn.addEventListener("click", function () { publishAllToGitHub(true); });
const logoutBtn = document.getElementById("dashLogoutBtn");
if (logoutBtn) {
logoutBtn.addEventListener("click", function () {
const c = core();
sessionStorage.removeItem(c.ADMIN_SESSION_KEY);
sessionStorage.removeItem(c.GH_SESSION_KEY);
localStorage.removeItem(c.ADMIN_DRAFT_KEY);
window.location.reload();
});
}
refreshTopStatus();
renderActiveTab();
}
window.__RP_ADMIN_PANEL__ = { init: init, switchTab: switchTab };
})();
