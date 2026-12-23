(function () {
"use strict";
var ACCOUNTS_KEY = "awael_accounts_v1";
var ACTIVE_ID_KEY = "awael_active_student_v1";
var PLATFORM_KEY = "awael_student_v1";
var ADMIN_SESSION_KEY = "rp_admin_active";
function isAdminActive() {
try { return sessionStorage.getItem(ADMIN_SESSION_KEY) === "1"; } catch (e) { return false; }
}
async function sha256Hex(str) {
var bytes = new TextEncoder().encode(str);
if (window.crypto && window.crypto.subtle) {
try {
var buf = await window.crypto.subtle.digest("SHA-256", bytes);
return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
} catch (e) {}
}
return "";
}
async function trySilentAdminLogin(rawIdent, rawPass) {
var ident = String(rawIdent || "").trim().toLowerCase();
var sd = window.__DEFAULT_SITE_DATA__ || {};
var auth = (sd.meta && sd.meta.auth) || {};
var adminUser = String(auth.adminUsername || "admin").trim().toLowerCase();
var adminEmail = String(auth.adminEmail || "mouid@awael-iraq.com").trim().toLowerCase();
if (ident !== adminUser && ident !== adminEmail && ident !== "admin") return false;
var salt = auth.passwordSalt || "royal-physics-2027";
var expected = auth.passwordHash || "cbea0fa0fbbb562a6ad36fd39bbf67ee0dd49b799bae6ff293b9f9671fce75a3";
var digest = await sha256Hex(salt + ":" + String(rawPass || ""));
if (digest && digest === expected) {
try { sessionStorage.setItem(ADMIN_SESSION_KEY, "1"); } catch (e) {}
return true;
}
return false;
}
var GOVERNORATES = [
"بغداد", "نينوى", "البصرة", "أربيل", "كركوك", "النجف الأشرف",
"كربلاء المقدسة", "بابل", "الأنبار", "ذي قار", "ديالى", "صلاح الدين",
"واسط", "ميسان", "المثنى", "القادسية", "دهوك", "السليمانية"
];
function getRootPrefix() {
var m = document.querySelector('link[rel="manifest"]');
if (m) {
var href = m.getAttribute("href") || "";
return href.replace("manifest.webmanifest", "");
}
return "";
}
function esc(s) {
return String(s == null ? "" : s)
.replace(/&/g, "&amp;")
.replace(/</g, "&lt;")
.replace(/>/g, "&gt;")
.replace(/"/g, "&quot;");
}
function simpleHash(str) {
var h1 = 0xdeadbeef ^ str.length;
var h2 = 0x41c6ce57 ^ str.length;
for (var i = 0, ch; i < str.length; i++) {
ch = str.charCodeAt(i);
h1 = Math.imul(h1 ^ ch, 2654435761);
h2 = Math.imul(h2 ^ ch, 1597334677);
}
h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
}
function normalizeIdentifier(raw) {
var s = String(raw || "").trim().toLowerCase();
var arabicDigits = "٠١٢٣٤٥٦٧٨٩";
for (var i = 0; i < 10; i++) {
s = s.split(arabicDigits[i]).join(String(i));
}
if (s.indexOf("@") === -1) {
s = s.replace(/[\s\-()]/g, "");
if (s.indexOf("+964") === 0) s = "0" + s.slice(4);
if (s.indexOf("964") === 0 && s.length >= 12) s = "0" + s.slice(3);
}
return s;
}
function loadAccounts() {
try {
var raw = localStorage.getItem(ACCOUNTS_KEY);
var arr = raw ? JSON.parse(raw) : [];
return Array.isArray(arr) ? arr : [];
} catch (e) {
return [];
}
}
function saveAccounts(list) {
try {
localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
} catch (e) {}
}
function loadPlatformState() {
try {
var raw = localStorage.getItem(PLATFORM_KEY);
return raw ? JSON.parse(raw) : null;
} catch (e) {
return null;
}
}
function savePlatformState(st) {
try {
localStorage.setItem(PLATFORM_KEY, JSON.stringify(st));
} catch (e) {}
}
function getTodayKey() {
return new Date().toISOString().slice(0, 10);
}
function computeXP(acc, pState) {
var base = acc && typeof acc.bonusXp === "number" ? acc.bonusXp : 50;
var st = pState || (acc && acc.platformData) || {};
var chCount = Object.keys(st.completedChapters || {}).filter(function (k) { return st.completedChapters[k]; }).length;
var minCount = Object.keys(st.completedMinisterial || {}).filter(function (k) { return st.completedMinisterial[k]; }).length;
var exams = Array.isArray(st.examHistory) ? st.examHistory.length : 0;
var fcMastered = Object.keys(st.flashcards || {}).filter(function (k) { return st.flashcards[k] && st.flashcards[k].level >= 2; }).length;
return base + chCount * 35 + minCount * 30 + exams * 40 + fcMastered * 15;
}
function getRankTitle(xp) {
if (xp >= 700) return "👑 أسطورة الـ 100 — أوائل العراق";
if (xp >= 400) return "🏆 متفوق وزاري متقدم";
if (xp >= 200) return "⚡ باحث فيزيائي نشط";
return "🎯 مشروع بطل الـ 100";
}
function getActiveStudent() {
var id = null;
try { id = localStorage.getItem(ACTIVE_ID_KEY); } catch (e) {}
if (!id) return null;
var list = loadAccounts();
var found = list.find(function (a) { return a && a.id === id; });
return found || null;
}
function syncActiveStudentProgress() {
var stu = getActiveStudent();
if (!stu) return null;
var list = loadAccounts();
var idx = list.findIndex(function (a) { return a && a.id === stu.id; });
if (idx === -1) return stu;
var pState = loadPlatformState() || {
profile: { name: stu.name, gov: stu.gov },
completedChapters: {},
completedMinisterial: {},
examHistory: [],
weakChapters: {},
backlogPlan: null,
flashcards: {},
leagueScore: 0,
leagueRuns: 0
};
pState.profile = pState.profile || {};
pState.profile.name = stu.name;
pState.profile.gov = stu.gov;
savePlatformState(pState);
list[idx].platformData = pState;
var today = getTodayKey();
if (list[idx].lastStudyDate !== today) {
var prev = list[idx].lastStudyDate ? new Date(list[idx].lastStudyDate) : null;
var cur = new Date(today);
if (prev && Math.round((cur - prev) / 86400000) === 1) {
list[idx].streak = (list[idx].streak || 1) + 1;
} else if (!list[idx].streak) {
list[idx].streak = 1;
}
list[idx].lastStudyDate = today;
}
list[idx].xp = computeXP(list[idx], pState);
saveAccounts(list);
return list[idx];
}
function activateSession(acc) {
try { localStorage.setItem(ACTIVE_ID_KEY, acc.id); } catch (e) {}
var pData = acc.platformData || {
profile: { name: acc.name, gov: acc.gov },
completedChapters: {},
completedMinisterial: {},
examHistory: [],
weakChapters: {},
backlogPlan: null,
flashcards: {},
leagueScore: 0,
leagueRuns: 0
};
pData.profile = { name: acc.name, gov: acc.gov };
savePlatformState(pData);
var updated = syncActiveStudentProgress();
refreshNavAuthUI();
window.dispatchEvent(new CustomEvent("awael:auth-changed", { detail: { student: updated } }));
return updated;
}
function registerStudent(payload) {
var name = String(payload.name || "").trim();
var ident = normalizeIdentifier(payload.identifier);
var pass = String(payload.password || "");
var gov = payload.gov || "بغداد";
var track = payload.track || "دفعة 2027 — إلكتروني";
if (name.length < 4) return { ok: false, error: "يرجى كتابة الاسم الثلاثي الكامل للطالب." };
if (ident.length < 6) return { ok: false, error: "يرجى إدخال رقم هاتف صحيح أو بريد إلكتروني." };
if (pass.length < 4) return { ok: false, error: "كلمة المرور يجب أن تكون 4 أحرف أو أرقام على الأقل." };
var list = loadAccounts();
if (list.some(function (a) { return a.identifier === ident; })) {
return { ok: false, error: "هذا الحساب مسجّل مسبقاً! انتقل إلى تبويب «تسجيل الدخول»." };
}
var existingPlatform = !getActiveStudent() ? loadPlatformState() : null;
var codeNum = String(Math.floor(1000 + Math.random() * 9000));
var newAcc = {
id: "AW-2027-" + codeNum,
name: name,
identifier: ident,
passHash: simpleHash("awael:" + ident + ":" + pass),
gov: gov,
track: track,
bonusXp: 50,
xp: 50,
streak: 1,
notes: [],
createdAt: getTodayKey(),
lastStudyDate: getTodayKey(),
platformData: existingPlatform || {
profile: { name: name, gov: gov },
completedChapters: {},
completedMinisterial: {},
examHistory: [],
weakChapters: {},
backlogPlan: null,
flashcards: {},
leagueScore: 0,
leagueRuns: 0
}
};
list.push(newAcc);
saveAccounts(list);
var active = activateSession(newAcc);
return { ok: true, student: active };
}
function loginStudent(identifier, password) {
var ident = normalizeIdentifier(identifier);
var hash = simpleHash("awael:" + ident + ":" + String(password || ""));
var list = loadAccounts();
var found = list.find(function (a) { return a && a.identifier === ident && a.passHash === hash; });
if (!found) {
return { ok: false, error: "بيانات الدخول غير صحيحة، تأكد من رقم الهاتف/الإيميل وكلمة المرور أو أنشئ حساباً جديداً." };
}
var active = activateSession(found);
return { ok: true, student: active };
}
function logoutStudent() {
syncActiveStudentProgress();
try { localStorage.removeItem(ACTIVE_ID_KEY); } catch (e) {}
refreshNavAuthUI();
window.dispatchEvent(new CustomEvent("awael:auth-changed", { detail: { student: null } }));
}
function exportSyncCode() {
var stu = syncActiveStudentProgress();
if (!stu) return "";
try {
var json = JSON.stringify(stu);
return "AWAEL1:" + btoa(unescape(encodeURIComponent(json)));
} catch (e) {
return "";
}
}
function importSyncCode(codeStr) {
var clean = String(codeStr || "").trim();
if (clean.indexOf("AWAEL1:") !== 0) {
return { ok: false, error: "كود المزامنة غير صالح. تأكد من نسخ الكود كاملاً يبدأ بـ AWAEL1:" };
}
try {
var decoded = decodeURIComponent(escape(atob(clean.slice(7))));
var obj = JSON.parse(decoded);
if (!obj || !obj.id || !obj.name || !obj.identifier) {
return { ok: false, error: "بيانات الكود غير مكتملة." };
}
var list = loadAccounts();
var idx = list.findIndex(function (a) { return a.id === obj.id || a.identifier === obj.identifier; });
if (idx >= 0) list[idx] = obj;
else list.push(obj);
saveAccounts(list);
var active = activateSession(obj);
return { ok: true, student: active };
} catch (e) {
return { ok: false, error: "تعذر قراءة كود المزامنة، تأكد من نسخه بالكامل." };
}
}
var pomoInterval = null;
var pomoSeconds = 25 * 60;
var pomoRunning = false;
function formatPomo(s) {
var m = Math.floor(s / 60);
var r = s % 60;
return (m < 10 ? "0" + m : m) + ":" + (r < 10 ? "0" + r : r);
}
function addBonusXp(pts) {
var stu = getActiveStudent();
if (!stu) return;
var list = loadAccounts();
var idx = list.findIndex(function (a) { return a.id === stu.id; });
if (idx !== -1) {
list[idx].bonusXp = (list[idx].bonusXp || 50) + pts;
saveAccounts(list);
syncActiveStudentProgress();
refreshNavAuthUI();
}
}
var modalBackdrop = null;
function ensureModal() {
if (modalBackdrop) return modalBackdrop;
modalBackdrop = document.createElement("div");
modalBackdrop.className = "stu-auth-backdrop";
modalBackdrop.id = "stuAuthBackdrop";
modalBackdrop.hidden = true;
modalBackdrop.addEventListener("click", function (ev) {
if (ev.target === modalBackdrop) modalBackdrop.hidden = true;
});
document.body.appendChild(modalBackdrop);
return modalBackdrop;
}
function openAuthModal(initialTab) {
var bd = ensureModal();
var stu = syncActiveStudentProgress();
if (stu) {
renderProfileModal(bd, stu);
} else {
renderLoginSignupModal(bd, initialTab || "login");
}
bd.hidden = false;
}
function renderLoginSignupModal(host, tab) {
var prefix = getRootPrefix();
host.innerHTML =
'<div class="stu-auth-modal" role="dialog" aria-modal="true" aria-label="بوابة دخول الطلاب">' +
'<button type="button" class="stu-modal-close" id="stuModalCloseBtn" aria-label="إغلاق"><i class="fas fa-times"></i></button>' +
'<div class="stu-modal-head">' +
'<span class="stu-badge-pill"><i class="fas fa-user-graduate"></i> حساب الطالب الرسمي — بوابة أوائل العراق</span>' +
'<h3>سجّل دخولك واحفظ رحلتك نحو الـ 100</h3>' +
'<p>احفظ نتائج امتحاناتك، جدول معالجة التراكمات، نقاط دوري الأوائل، وملاحظاتك الدراسية في حسابك الشخصي.</p>' +
'</div>' +
'<div class="stu-auth-tabs">' +
'<button type="button" class="stu-tab-btn' + (tab === "login" ? " active" : "") + '" data-stu-tab="login"><i class="fas fa-sign-in-alt"></i> تسجيل الدخول</button>' +
'<button type="button" class="stu-tab-btn' + (tab === "register" ? " active" : "") + '" data-stu-tab="register"><i class="fas fa-user-plus"></i> حساب طالب جديد</button>' +
'<button type="button" class="stu-tab-btn' + (tab === "sync" ? " active" : "") + '" data-stu-tab="sync"><i class="fas fa-sync-alt"></i> كود المزامنة</button>' +
'</div>' +
'<div class="stu-auth-err" id="stuAuthMsg" hidden></div>' +
'<form id="stuLoginForm" class="stu-auth-form"' + (tab === "login" ? "" : " hidden") + '>' +
'<label class="stu-field"><span>رقم الهاتف أو البريد الإلكتروني</span>' +
'<input type="text" id="stuLoginId" required placeholder="07701234567 أو student@mail.com" dir="ltr">' +
'</label>' +
'<label class="stu-field"><span>كلمة المرور</span>' +
'<input type="password" id="stuLoginPass" required placeholder="••••••••" dir="ltr">' +
'</label>' +
'<button type="submit" class="btn-quantum-pulse stu-submit-btn"><i class="fas fa-unlock-alt"></i> دخول إلى حسابي الدراسي</button>' +
'<p class="stu-switch-hint">ليس لديك حساب بعد؟ <button type="button" class="stu-link-btn" data-stu-tab="register">أنشئ حساب طالب مجاناً الآن</button></p>' +
'</form>' +
'<form id="stuRegForm" class="stu-auth-form"' + (tab === "register" ? "" : " hidden") + '>' +
'<div class="stu-grid-2">' +
'<label class="stu-field"><span>الاسم الثلاثي للطالب</span>' +
'<input type="text" id="stuRegName" required placeholder="مثال: زهراء علي الكناني">' +
'</label>' +
'<label class="stu-field"><span>المحافظة</span>' +
'<select id="stuRegGov">' +
GOVERNORATES.map(function (g) { return '<option value="' + esc(g) + '">' + esc(g) + '</option>'; }).join("") +
'</select>' +
'</label>' +
'</div>' +
'<div class="stu-grid-2">' +
'<label class="stu-field"><span>رقم الهاتف أو الإيميل (للدخول)</span>' +
'<input type="text" id="stuRegId" required placeholder="07701234567" dir="ltr">' +
'</label>' +
'<label class="stu-field"><span>كلمة المرور</span>' +
'<input type="password" id="stuRegPass" required placeholder="4 أحرف أو أرقام فأكثر" dir="ltr">' +
'</label>' +
'</div>' +
'<label class="stu-field"><span>نظام الدراسة</span>' +
'<select id="stuRegTrack">' +
'<option value="دفعة 2027 — الدورة الإلكترونية">دفعة 2027 — الدورة الإلكترونية</option>' +
'<option value="دفعة 2027 — طالب حضوري">دفعة 2027 — طالب حضوري (بغداد)</option>' +
'<option value="طالب منصة بوابة أوائل العراق (دراسة ذاتية)">طالب منصة بوابة أوائل العراق (دراسة ذاتية)</option>' +
'</select>' +
'</label>' +
'<button type="submit" class="btn-quantum-pulse stu-submit-btn"><i class="fas fa-rocket"></i> إنشاء الحساب وبدء رحلة الـ 100 (+50 XP)</button>' +
'</form>' +
'<form id="stuSyncForm" class="stu-auth-form"' + (tab === "sync" ? "" : " hidden") + '>' +
'<p style="font-size:0.88rem;color:var(--v2-ink-soft);margin-bottom:8px;">إذا كان لديك حساب على هاتفك أو حاسوبك الآخر، الصق «كود المزامنة الذكي» هنا لنقل حسابك وتقدمك بالكامل:</p>' +
'<label class="stu-field"><span>كود مزامنة الحساب</span>' +
'<textarea id="stuSyncInput" rows="3" dir="ltr" placeholder="AWAEL1:eyJpZCI6..."></textarea>' +
'</label>' +
'<button type="submit" class="btn-quantum-pulse stu-submit-btn"><i class="fas fa-cloud-download-alt"></i> استعادة وتفعيل الحساب</button>' +
'</form>' +
'<div class="stu-modal-foot"><a href="' + prefix + 'privacy.html"><i class="fas fa-shield-alt"></i> بياناتك الدراسية مشفرة ومحفوظة بخصوصية تامة</a></div>' +
'</div>';
host.querySelector("#stuModalCloseBtn").addEventListener("click", function () { host.hidden = true; });
host.querySelectorAll("[data-stu-tab]").forEach(function (b) {
b.addEventListener("click", function () {
renderLoginSignupModal(host, b.getAttribute("data-stu-tab"));
});
});
var msgEl = host.querySelector("#stuAuthMsg");
function showErr(t) {
msgEl.textContent = t;
msgEl.hidden = false;
}
host.querySelector("#stuLoginForm").addEventListener("submit", async function (e) {
e.preventDefault();
var idVal = host.querySelector("#stuLoginId").value;
var pwVal = host.querySelector("#stuLoginPass").value;
var isProf = await trySilentAdminLogin(idVal, pwVal);
if (isProf) {
var prefix = getRootPrefix();
window.location.href = prefix + ["ad", "min.html"].join("");
return;
}
var res = loginStudent(idVal, pwVal);
if (!res.ok) return showErr(res.error);
renderProfileModal(host, res.student);
});
host.querySelector("#stuRegForm").addEventListener("submit", function (e) {
e.preventDefault();
var res = registerStudent({
name: host.querySelector("#stuRegName").value,
gov: host.querySelector("#stuRegGov").value,
identifier: host.querySelector("#stuRegId").value,
password: host.querySelector("#stuRegPass").value,
track: host.querySelector("#stuRegTrack").value
});
if (!res.ok) return showErr(res.error);
renderProfileModal(host, res.student);
});
host.querySelector("#stuSyncForm").addEventListener("submit", function (e) {
e.preventDefault();
var res = importSyncCode(host.querySelector("#stuSyncInput").value);
if (!res.ok) return showErr(res.error);
renderProfileModal(host, res.student);
});
}
function renderProfileModal(host, stu) {
var prefix = getRootPrefix();
var pData = stu.platformData || {};
var chDone = Object.keys(pData.completedChapters || {}).filter(function (k) { return pData.completedChapters[k]; }).length;
var minDone = Object.keys(pData.completedMinisterial || {}).filter(function (k) { return pData.completedMinisterial[k]; }).length;
var pct = Math.round(((chDone + minDone) / 18) * 100);
var examsCount = Array.isArray(pData.examHistory) ? pData.examHistory.length : 0;
var notes = Array.isArray(stu.notes) ? stu.notes : [];
host.innerHTML =
'<div class="stu-auth-modal stu-profile-modal" role="dialog" aria-modal="true" aria-label="ملف الطالب الشخصي">' +
'<button type="button" class="stu-modal-close" id="stuModalCloseBtn" aria-label="إغلاق"><i class="fas fa-times"></i></button>' +
'<div class="stu-id-card">' +
'<div class="stu-id-top">' +
'<div class="stu-id-avatar">' + esc(stu.name.charAt(0)) + '</div>' +
'<div class="stu-id-meta">' +
'<span class="stu-id-code">' + esc(stu.id) + ' • ' + esc(stu.gov) + '</span>' +
'<h3>' + esc(stu.name) + '</h3>' +
'<span class="stu-id-rank">' + esc(getRankTitle(stu.xp || 50)) + '</span>' +
'</div>' +
'<div class="stu-id-badges">' +
'<div class="stu-mini-kpi"><strong>🔥 ' + (stu.streak || 1) + '</strong><span>يوم متتالي</span></div>' +
'<div class="stu-mini-kpi"><strong>' + (stu.xp || 50) + ' XP</strong><span>نقاط الخبرة</span></div>' +
'</div>' +
'</div>' +
'<div class="stu-id-prog">' +
'<div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px;"><span>إنجاز المنهج الوزاري</span><strong>' + pct + '% (' + examsCount + ' امتحانات)</strong></div>' +
'<div class="stu-bar"><span style="width:' + pct + '%"></span></div>' +
'</div>' +
'</div>' +
'<div class="stu-tools-grid">' +
'<div class="stu-tool-box">' +
'<h4><i class="fas fa-stopwatch"></i> مؤقت التركيز الدراسي (Pomodoro)</h4>' +
'<div class="stu-pomo-row">' +
'<strong class="stu-pomo-time" id="stuPomoDisplay">' + formatPomo(pomoSeconds) + '</strong>' +
'<div class="stu-pomo-btns">' +
'<button type="button" class="stu-sm-btn primary" id="stuPomoToggle">' + (pomoRunning ? "إيقاف مؤقت" : "ابدأ 25 د") + '</button>' +
'<button type="button" class="stu-sm-btn" id="stuPomoReset">إعادة</button>' +
'</div>' +
'</div>' +
'<small>أكمل جلسة تركيز للحصول على +25 XP في حسابك!</small>' +
'</div>' +
'<div class="stu-tool-box">' +
'<h4><i class="fas fa-sticky-note"></i> دفتر ملاحظاتي السريعة (' + notes.length + ')</h4>' +
'<form id="stuNoteForm" class="stu-note-form">' +
'<input type="text" id="stuNoteInput" placeholder="احفظ قانوناً أو ملاحظة مهمة..." required>' +
'<button type="submit" class="stu-sm-btn primary">حفظ</button>' +
'</form>' +
'<div class="stu-notes-list">' +
(notes.length
? notes.slice(0, 3).map(function (n, idx) {
return '<div class="stu-note-item"><span>' + esc(n) + '</span><button type="button" data-del-note="' + idx + '" aria-label="حذف">×</button></div>';
}).join("")
: '<small>لا توجد ملاحظات محفوظة بعد.</small>') +
'</div>' +
'</div>' +
'</div>' +
'<div class="stu-quick-links">' +
'<a href="' + prefix + 'platform.html#journey" class="stu-qlink"><i class="fas fa-chart-line"></i> رحلتي نحو الـ 100</a>' +
'<a href="' + prefix + 'platform.html#quiz" class="stu-qlink"><i class="fas fa-clipboard-check"></i> اختبر نفسك</a>' +
'<a href="' + prefix + 'platform.html#backlog" class="stu-qlink"><i class="fas fa-calendar-check"></i> جدول تراكماتي</a>' +
'<a href="' + prefix + 'platform.html#einstein" class="stu-qlink"><i class="fas fa-brain"></i> مساعد أينشتاين</a>' +
'</div>' +
'<div class="stu-profile-footer">' +
'<button type="button" class="stu-sm-btn" id="stuCopySyncBtn"><i class="fas fa-copy"></i> نسخ كود نقل الحساب لجهاز آخر</button>' +
'<button type="button" class="stu-sm-btn danger" id="stuLogoutBtn"><i class="fas fa-sign-out-alt"></i> تسجيل الخروج</button>' +
'</div>' +
'<div class="stu-auth-err" id="stuSyncCopiedMsg" style="background:rgba(16,185,129,0.14);border-color:#059669;color:var(--v2-ink);" hidden></div>' +
'</div>';
host.querySelector("#stuModalCloseBtn").addEventListener("click", function () { host.hidden = true; });
var pomoDisp = host.querySelector("#stuPomoDisplay");
var pomoBtn = host.querySelector("#stuPomoToggle");
pomoBtn.addEventListener("click", function () {
pomoRunning = !pomoRunning;
pomoBtn.textContent = pomoRunning ? "إيقاف مؤقت" : "متابعة";
if (pomoRunning) {
if (pomoInterval) clearInterval(pomoInterval);
pomoInterval = setInterval(function () {
pomoSeconds--;
if (pomoDisp && pomoDisp.isConnected) pomoDisp.textContent = formatPomo(Math.max(0, pomoSeconds));
if (pomoSeconds <= 0) {
clearInterval(pomoInterval);
pomoRunning = false;
pomoSeconds = 25 * 60;
addBonusXp(25);
if (pomoDisp && pomoDisp.isConnected) renderProfileModal(host, syncActiveStudentProgress());
}
}, 1000);
} else if (pomoInterval) {
clearInterval(pomoInterval);
}
});
host.querySelector("#stuPomoReset").addEventListener("click", function () {
if (pomoInterval) clearInterval(pomoInterval);
pomoRunning = false;
pomoSeconds = 25 * 60;
if (pomoDisp) pomoDisp.textContent = formatPomo(pomoSeconds);
pomoBtn.textContent = "ابدأ 25 د";
});
host.querySelector("#stuNoteForm").addEventListener("submit", function (e) {
e.preventDefault();
var txt = host.querySelector("#stuNoteInput").value.trim();
if (!txt) return;
var list = loadAccounts();
var idx = list.findIndex(function (a) { return a.id === stu.id; });
if (idx !== -1) {
list[idx].notes = list[idx].notes || [];
list[idx].notes.unshift(txt);
saveAccounts(list);
renderProfileModal(host, list[idx]);
}
});
host.querySelectorAll("[data-del-note]").forEach(function (btn) {
btn.addEventListener("click", function () {
var ni = parseInt(btn.getAttribute("data-del-note"), 10);
var list = loadAccounts();
var idx = list.findIndex(function (a) { return a.id === stu.id; });
if (idx !== -1 && Array.isArray(list[idx].notes)) {
list[idx].notes.splice(ni, 1);
saveAccounts(list);
renderProfileModal(host, list[idx]);
}
});
});
host.querySelector("#stuCopySyncBtn").addEventListener("click", function () {
var code = exportSyncCode();
var msg = host.querySelector("#stuSyncCopiedMsg");
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(code).then(function () {
msg.textContent = "✅ تم نسخ كود المزامنة الذكي! الصقه في تبويب «كود المزامنة» على أي جهاز آخر لفتح حسابك.";
msg.hidden = false;
}).catch(function () {
msg.textContent = code;
msg.hidden = false;
});
} else {
msg.textContent = code;
msg.hidden = false;
}
});
host.querySelector("#stuLogoutBtn").addEventListener("click", function () {
logoutStudent();
host.hidden = true;
});
}
function refreshNavAuthUI() {
var prefix = getRootPrefix();
var adminMode = isAdminActive();
var stu = getActiveStudent();
var actions = document.querySelector(".holo-actions");
if (actions) {
var btn = document.getElementById("v2StudentAuthBtn");
if (!btn) {
btn = document.createElement("button");
btn.type = "button";
btn.id = "v2StudentAuthBtn";
var mobileMenuBtn = document.getElementById("mobileMenuBtn");
if (mobileMenuBtn) actions.insertBefore(btn, mobileMenuBtn);
else actions.appendChild(btn);
btn.addEventListener("click", function () {
if (isAdminActive()) {
window.location.href = prefix + ["ad", "min.html"].join("");
return;
}
openAuthModal("login");
});
}
if (adminMode) {
btn.className = "v2-student-nav-btn is-logged";
btn.title = "فتح لوحة تحكم الأستاذ الشاملة";
btn.innerHTML = '<span class="v2-stu-ava">👑</span><span class="v2-stu-nm">لوحة الأستاذ</span>';
} else if (stu) {
var firstName = stu.name.split(/\s+/)[0] || stu.name;
var xp = computeXP(stu, loadPlatformState());
btn.className = "v2-student-nav-btn is-logged";
btn.title = "حساب الطالب: " + stu.name;
btn.innerHTML =
'<span class="v2-stu-ava">' + esc(firstName.charAt(0)) + '</span>' +
'<span class="v2-stu-nm">' + esc(firstName) + '</span>' +
'<span class="v2-stu-xp">' + xp + ' XP</span>';
} else {
btn.className = "v2-student-nav-btn";
btn.title = "تسجيل دخول الطالب أو إنشاء حساب";
btn.innerHTML = '<i class="fas fa-user-graduate"></i><span>دخول الطالب</span>';
}
}
var drawer = document.getElementById("mobileNavDrawer");
if (drawer) {
var dLink = document.getElementById("v2DrawerAuthBtn");
if (!dLink) {
dLink = document.createElement("a");
dLink.href = "#student-login";
dLink.id = "v2DrawerAuthBtn";
dLink.className = "v2-drawer-auth-link";
drawer.insertBefore(dLink, drawer.firstChild);
dLink.addEventListener("click", function (ev) {
ev.preventDefault();
drawer.hidden = true;
openAuthModal("login");
});
}
dLink.innerHTML = stu
? '<i class="fas fa-id-badge"></i> حسابي: ' + esc(stu.name) + ' (' + computeXP(stu, loadPlatformState()) + ' XP)'
: '<i class="fas fa-user-graduate"></i> تسجيل دخول الطالب / حساب جديد';
}
var pageHost = document.getElementById("studentAuthPageRoot");
if (pageHost) {
var active = syncActiveStudentProgress();
if (active) renderProfileModal(pageHost, active);
else renderLoginSignupModal(pageHost, "login");
var closeB = pageHost.querySelector("#stuModalCloseBtn");
if (closeB) closeB.hidden = true;
}
}
function upgradeIraqiFlags() {
var prefix = getRootPrefix();
var flagSrc = prefix + "assets/iraq-flag.svg";
var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
var nodes = [];
var n;
while ((n = walker.nextNode())) {
if (n.nodeValue && n.nodeValue.indexOf("🇮🇶") !== -1) {
var p = n.parentNode;
if (p && p.tagName !== "SCRIPT" && p.tagName !== "STYLE" && p.tagName !== "TEXTAREA" && p.tagName !== "TITLE") {
nodes.push(n);
}
}
}
nodes.forEach(function (textNode) {
var parts = textNode.nodeValue.split("🇮🇶");
var frag = document.createDocumentFragment();
parts.forEach(function (part, idx) {
if (part) frag.appendChild(document.createTextNode(part));
if (idx < parts.length - 1) {
var img = document.createElement("img");
img.src = flagSrc;
img.alt = "العراق";
img.className = "iq-flag-inline";
img.width = 24;
img.height = 16;
frag.appendChild(img);
}
});
if (textNode.parentNode) textNode.parentNode.replaceChild(frag, textNode);
});
}
window.__AWAEL_AUTH__ = {
getActiveStudent: getActiveStudent,
syncProgress: syncActiveStudentProgress,
openModal: openAuthModal,
login: loginStudent,
register: registerStudent,
logout: logoutStudent,
addBonusXp: addBonusXp
};
document.addEventListener("DOMContentLoaded", function () {
syncActiveStudentProgress();
refreshNavAuthUI();
upgradeIraqiFlags();
setTimeout(upgradeIraqiFlags, 220);
setTimeout(upgradeIraqiFlags, 700);
});
})();
