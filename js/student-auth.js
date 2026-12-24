(function () {
"use strict";
var ACCOUNTS_KEY = "awael_accounts_v1";
var ACTIVE_ID_KEY = "awael_active_student_v1";
var PLATFORM_KEY = "awael_student_v1";
var ENROLL_REQ_KEY = "awael_enroll_requests_v1";
var CLOUD_CFG_KEY = "awael_cloud_cfg_v1";
var ADMIN_SESSION_KEY = "rp_admin_active";
var verifiedResetSession = null;
function isAdminActive() {
try { return sessionStorage.getItem(ADMIN_SESSION_KEY) === "1"; } catch (e) { return false; }
}
function getLiveSiteData() {
try {
if (isAdminActive()) {
var d = localStorage.getItem("royal_physics_admin_draft_v1");
if (d) return JSON.parse(d);
}
var p = localStorage.getItem("royal_physics_published_cache_v1");
if (p) {
var parsed = JSON.parse(p);
if (parsed && parsed.data) return parsed.data;
}
} catch (e) {}
return window.__DEFAULT_SITE_DATA__ || {};
}
function getCloudConfig() {
try {
var sd = getLiveSiteData();
if (sd && sd.cloudDb && sd.cloudDb.enabled && sd.cloudDb.url) {
return sd.cloudDb;
}
var localCfg = localStorage.getItem(CLOUD_CFG_KEY);
if (localCfg) {
var parsed = JSON.parse(localCfg);
if (parsed && parsed.enabled && parsed.url) return parsed;
}
} catch (e) {}
return null;
}
function safeCloudKey(identOrId) {
return String(identOrId || "stu")
.trim()
.toLowerCase()
.replace(/[.#$\[\]\/\\:@\s]+/g, "_");
}
function toAsciiDigits(raw) {
var s = String(raw == null ? "" : raw);
var ar = "٠١٢٣٤٥٦٧٨٩";
var fa = "۰۱۲۳۴۵۶۷۸۹";
for (var i = 0; i < 10; i++) {
s = s.split(ar[i]).join(String(i));
s = s.split(fa[i]).join(String(i));
}
return s;
}
function normalizePhone(raw) {
var s = toAsciiDigits(raw).trim();
if (!s || s.indexOf("@") !== -1) return "";
s = s.replace(/[\s\-().+]/g, "");
if (s.indexOf("00964") === 0) s = "0" + s.slice(5);
else if (s.indexOf("964") === 0 && s.length >= 12) s = "0" + s.slice(3);
else if (/^7[3-9]\d{8}$/.test(s)) s = "0" + s;
return s;
}
function normalizeEmail(raw) {
var s = toAsciiDigits(raw).trim().toLowerCase();
if (!s || s.indexOf("@") === -1) return "";
return s.replace(/\s+/g, "");
}
function canonicalEmailKey(raw) {
var em = normalizeEmail(raw);
if (!em) return "";
var parts = em.split("@");
if (parts.length !== 2) return em;
var local = parts[0];
var domain = parts[1];
if (domain === "googlemail.com") domain = "gmail.com";
if (domain === "gmail.com") {
local = local.split("+")[0].replace(/\./g, "");
}
return local + "@" + domain;
}
function isValidEmailFormat(em) {
return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em);
}
function isValidPhoneFormat(ph) {
return /^0\d{9,13}$/.test(ph) || /^\d{8,14}$/.test(ph);
}
function normalizeIdentifier(raw) {
var s = toAsciiDigits(raw).trim();
if (!s) return "";
if (s.indexOf("@") !== -1) return normalizeEmail(s);
return normalizePhone(s);
}
function normalizeArabicName(raw) {
return String(raw || "")
.trim()
.replace(/\s+/g, " ")
.replace(/[أإآ]/g, "ا")
.replace(/ة/g, "ه")
.replace(/ى/g, "ي");
}
function getAccountPhones(acc) {
if (!acc) return [];
var out = [];
[acc.phone, acc.identifier].forEach(function (v) {
if (v && String(v).indexOf("@") === -1) {
var p = normalizePhone(v);
if (p && out.indexOf(p) === -1) out.push(p);
}
});
return out;
}
function getAccountEmailKeys(acc) {
if (!acc) return [];
var out = [];
[acc.email, acc.identifier].forEach(function (v) {
if (v && String(v).indexOf("@") !== -1) {
var k = canonicalEmailKey(v);
if (k && out.indexOf(k) === -1) out.push(k);
}
});
return out;
}
function findDuplicateAccount(accountsList, phoneRaw, emailRaw, excludeId) {
var pNorm = normalizePhone(phoneRaw);
var eKey = canonicalEmailKey(emailRaw);
var list = Array.isArray(accountsList) ? accountsList : [];
for (var i = 0; i < list.length; i++) {
var acc = list[i];
if (!acc || (excludeId && acc.id === excludeId)) continue;
if (pNorm) {
var phones = getAccountPhones(acc);
if (phones.indexOf(pNorm) !== -1) {
return { matched: acc, field: "phone", value: pNorm };
}
}
if (eKey) {
var emails = getAccountEmailKeys(acc);
if (emails.indexOf(eKey) !== -1) {
return { matched: acc, field: "email", value: normalizeEmail(emailRaw) };
}
}
}
return null;
}
function findAccountByLogin(accountsList, rawInput) {
var s = String(rawInput || "").trim();
if (!s) return null;
var list = Array.isArray(accountsList) ? accountsList : [];
if (s.indexOf("@") !== -1) {
var eKey = canonicalEmailKey(s);
return list.find(function (a) { return a && getAccountEmailKeys(a).indexOf(eKey) !== -1; }) || null;
}
var pNorm = normalizePhone(s);
if (!pNorm) return null;
return list.find(function (a) { return a && getAccountPhones(a).indexOf(pNorm) !== -1; }) || null;
}
var cloudSyncTimer = null;
async function cloudUpsertStudent(acc) {
var cfg = getCloudConfig();
if (!cfg || !cfg.url || !acc || !acc.id) return false;
var base = String(cfg.url).trim().replace(/\/+$/, "");
var provider = cfg.provider || (base.indexOf("firebaseio.com") !== -1 || base.indexOf("firebasedatabase.app") !== -1 ? "firebase" : (base.indexOf("script.google.com") !== -1 ? "apps_script" : "rest"));
var payload = JSON.parse(JSON.stringify(acc));
payload.updatedAt = new Date().toISOString();
try {
if (provider === "firebase") {
var key = safeCloudKey(payload.id);
var authQ = cfg.apiKey ? ("?auth=" + encodeURIComponent(cfg.apiKey)) : "";
var res = await fetch(base + "/awael_students/" + key + ".json" + authQ, {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(payload)
});
return res.ok;
}
if (provider === "apps_script") {
var resGs = await fetch(base, {
method: "POST",
headers: { "Content-Type": "text/plain;charset=utf-8" },
body: JSON.stringify({ action: "upsert_student", student: payload })
});
return resGs.ok;
}
var headers = { "Content-Type": "application/json" };
if (cfg.apiKey) {
headers["apikey"] = cfg.apiKey;
headers["Authorization"] = "Bearer " + cfg.apiKey;
}
var resRest = await fetch(base + "/students", {
method: "POST",
headers: headers,
body: JSON.stringify(payload)
});
return resRest.ok;
} catch (e) {
return false;
}
}
function scheduleCloudSync(acc) {
if (!acc || !getCloudConfig()) return;
if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
cloudSyncTimer = setTimeout(function () {
cloudUpsertStudent(acc);
}, 600);
}
async function cloudFetchAllStudents() {
var cfg = getCloudConfig();
if (!cfg || !cfg.url) return [];
var base = String(cfg.url).trim().replace(/\/+$/, "");
var provider = cfg.provider || (base.indexOf("firebaseio.com") !== -1 || base.indexOf("firebasedatabase.app") !== -1 ? "firebase" : (base.indexOf("script.google.com") !== -1 ? "apps_script" : "rest"));
try {
if (provider === "firebase") {
var authQ = cfg.apiKey ? ("?auth=" + encodeURIComponent(cfg.apiKey)) : "";
var res = await fetch(base + "/awael_students.json" + authQ, { cache: "no-store" });
if (!res.ok) return [];
var obj = await res.json();
if (!obj || typeof obj !== "object") return [];
return Object.keys(obj).map(function (k) { return obj[k]; }).filter(function (x) { return x && x.id; });
}
if (provider === "apps_script") {
var sep = base.indexOf("?") === -1 ? "?" : "&";
var resGs = await fetch(base + sep + "action=list_students&_ts=" + Date.now(), { cache: "no-store" });
if (!resGs.ok) return [];
var dataGs = await resGs.json();
return Array.isArray(dataGs && dataGs.students) ? dataGs.students : (Array.isArray(dataGs) ? dataGs : []);
}
var headers = {};
if (cfg.apiKey) {
headers["apikey"] = cfg.apiKey;
headers["Authorization"] = "Bearer " + cfg.apiKey;
}
var resRest = await fetch(base + "/students", { headers: headers, cache: "no-store" });
if (!resRest.ok) return [];
var arr = await resRest.json();
return Array.isArray(arr) ? arr : [];
} catch (e) {
return [];
}
}
async function cloudDeleteStudent(stuId) {
var cfg = getCloudConfig();
if (!cfg || !cfg.url || !stuId) return false;
var base = String(cfg.url).trim().replace(/\/+$/, "");
var provider = cfg.provider || (base.indexOf("firebaseio.com") !== -1 || base.indexOf("firebasedatabase.app") !== -1 ? "firebase" : (base.indexOf("script.google.com") !== -1 ? "apps_script" : "rest"));
try {
if (provider === "firebase") {
var authQ = cfg.apiKey ? ("?auth=" + encodeURIComponent(cfg.apiKey)) : "";
var res = await fetch(base + "/awael_students/" + safeCloudKey(stuId) + ".json" + authQ, { method: "DELETE" });
return res.ok;
}
if (provider === "apps_script") {
var resGs = await fetch(base, {
method: "POST",
headers: { "Content-Type": "text/plain;charset=utf-8" },
body: JSON.stringify({ action: "delete_student", id: stuId })
});
return resGs.ok;
}
} catch (e) {}
return false;
}
async function cloudRequestEmailOtp(acc) {
var cfg = getCloudConfig();
if (!cfg || !cfg.url || !acc || !acc.email) {
return { ok: false, error: "إرسال الرمز عبر البريد غير مربوط حالياً؛ يمكنك استعادة الحساب مباشرة برمز الأمان الشخصي أو مراجعة الإدارة." };
}
var base = String(cfg.url).trim().replace(/\/+$/, "");
if (base.indexOf("script.google.com") === -1 && cfg.provider !== "apps_script") {
return { ok: false, error: "استخدم رمز الأمان الشخصي (4 أرقام) أو اطلب كود الاستعادة الفوري من الإدارة." };
}
try {
var otp = getAdminResetOtp(acc);
var res = await fetch(base, {
method: "POST",
headers: { "Content-Type": "text/plain;charset=utf-8" },
body: JSON.stringify({ action: "send_reset_otp", email: acc.email, name: acc.name, otp: otp })
});
if (res.ok) return { ok: true };
} catch (e) {}
return { ok: false, error: "تعذر إرسال البريد حالياً، استخدم رمز الأمان الشخصي أو كود الإدارة." };
}
async function pushEnrollRequest(reqObj) {
var record = Object.assign({
id: "ENR-" + Date.now().toString(36).toUpperCase(),
status: "new",
createdAt: new Date().toISOString().slice(0, 16).replace("T", " ")
}, reqObj || {});
try {
var raw = localStorage.getItem(ENROLL_REQ_KEY);
var list = raw ? JSON.parse(raw) : [];
if (!Array.isArray(list)) list = [];
list.unshift(record);
localStorage.setItem(ENROLL_REQ_KEY, JSON.stringify(list));
} catch (e) {}
var cfg = getCloudConfig();
if (cfg && cfg.url) {
var base = String(cfg.url).trim().replace(/\/+$/, "");
var provider = cfg.provider || (base.indexOf("firebaseio.com") !== -1 || base.indexOf("firebasedatabase.app") !== -1 ? "firebase" : (base.indexOf("script.google.com") !== -1 ? "apps_script" : "rest"));
try {
if (provider === "firebase") {
var authQ = cfg.apiKey ? ("?auth=" + encodeURIComponent(cfg.apiKey)) : "";
await fetch(base + "/awael_enroll_2027/" + safeCloudKey(record.id) + ".json" + authQ, {
method: "PUT",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(record)
});
} else if (provider === "apps_script") {
await fetch(base, {
method: "POST",
headers: { "Content-Type": "text/plain;charset=utf-8" },
body: JSON.stringify({ action: "upsert_enroll", request: record })
});
}
} catch (e) {}
}
return record;
}
async function cloudFetchEnrollRequests() {
var cfg = getCloudConfig();
if (!cfg || !cfg.url) return [];
var base = String(cfg.url).trim().replace(/\/+$/, "");
var provider = cfg.provider || (base.indexOf("firebaseio.com") !== -1 || base.indexOf("firebasedatabase.app") !== -1 ? "firebase" : (base.indexOf("script.google.com") !== -1 ? "apps_script" : "rest"));
try {
if (provider === "firebase") {
var authQ = cfg.apiKey ? ("?auth=" + encodeURIComponent(cfg.apiKey)) : "";
var res = await fetch(base + "/awael_enroll_2027.json" + authQ, { cache: "no-store" });
if (!res.ok) return [];
var obj = await res.json();
if (!obj || typeof obj !== "object") return [];
return Object.keys(obj).map(function (k) { return obj[k]; }).filter(function (x) { return x && x.id; });
}
if (provider === "apps_script") {
var sep = base.indexOf("?") === -1 ? "?" : "&";
var resGs = await fetch(base + sep + "action=list_enrolls&_ts=" + Date.now(), { cache: "no-store" });
if (!resGs.ok) return [];
var dataGs = await resGs.json();
return Array.isArray(dataGs && dataGs.enrollRequests) ? dataGs.enrollRequests : [];
}
} catch (e) {}
return [];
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
var sd = getLiveSiteData();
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
function hashStudentPass(ident, pass) {
return simpleHash("awael:" + normalizeIdentifier(ident) + ":" + String(pass || ""));
}
function hashRecoveryPin(stuId, pinRaw) {
var clean = toAsciiDigits(pinRaw).trim().toLowerCase().replace(/\s+/g, "");
return simpleHash("awael-pin-v1:" + String(stuId || "") + ":" + clean);
}
function getTodayKey() {
return new Date().toISOString().slice(0, 10);
}
function getAdminResetOtp(acc) {
if (!acc || !acc.id) return "";
var hex = simpleHash("awael-otp-v2:" + acc.id + ":" + (acc.passHash || "nopass") + ":" + getTodayKey());
var num = (parseInt(hex.slice(0, 8), 16) % 900000) + 100000;
return String(num);
}
function evaluatePasswordStrength(pw) {
var s = String(pw || "");
if (!s) return { lvl: 0, label: "أدخل كلمة السر" };
if (s.length < 4) return { lvl: 1, label: "قصيرة جداً" };
var score = 1;
if (s.length >= 6) score++;
if (/[A-Za-z\u0600-\u06FF]/.test(s) && /\d/.test(s) && s.length >= 7) score++;
if (score >= 3) return { lvl: 3, label: "قوية وممتازة" };
if (score === 2) return { lvl: 2, label: "جيدة" };
return { lvl: 1, label: "مقبولة" };
}
function maskStudentName(name) {
var parts = String(name || "").trim().split(/\s+/);
if (!parts.length || !parts[0]) return "طالب مسجّل";
var first = parts[0];
var maskedFirst = first.slice(0, Math.min(2, first.length)) + "***";
var last = parts.length > 1 ? parts[parts.length - 1] : "";
return maskedFirst + (last ? " " + last : "");
}
function loadAccounts() {
var localArr = [];
try {
var raw = localStorage.getItem(ACCOUNTS_KEY);
var parsed = raw ? JSON.parse(raw) : [];
if (Array.isArray(parsed)) localArr = parsed;
} catch (e) {}
var sd = getLiveSiteData();
var regArr = (sd && Array.isArray(sd.studentsRegistry)) ? sd.studentsRegistry : [];
if (!regArr.length) return localArr;
var byKey = Object.create(null);
localArr.forEach(function (a) {
if (a && a.id) byKey[a.id] = a;
});
var changed = false;
regArr.forEach(function (r) {
if (!r || !r.id) return;
var dup = findDuplicateAccount(localArr, r.phone || r.identifier, r.email || (String(r.identifier || "").indexOf("@") !== -1 ? r.identifier : ""));
var existing = byKey[r.id] || (dup ? dup.matched : null);
if (!existing) {
localArr.push(JSON.parse(JSON.stringify(r)));
changed = true;
} else {
if (typeof r.vip === "boolean") existing.vip = r.vip;
if (typeof r.blocked === "boolean") existing.blocked = r.blocked;
if (r.adminUpdatedAt && (!existing.adminUpdatedAt || r.adminUpdatedAt > existing.adminUpdatedAt)) {
if (r.passHash) existing.passHash = r.passHash;
if (r.recoveryHash) existing.recoveryHash = r.recoveryHash;
if (r.track) existing.track = r.track;
if (r.email) existing.email = normalizeEmail(r.email);
if (r.phone) existing.phone = normalizePhone(r.phone);
if (typeof r.bonusXp === "number") existing.bonusXp = r.bonusXp;
existing.adminUpdatedAt = r.adminUpdatedAt;
changed = true;
}
}
});
if (changed) saveAccounts(localArr);
return localArr;
}
function saveAccounts(list) {
try {
localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
} catch (e) {}
}
function syncDraftRegistryIfPresent(updatedAcc) {
try {
var rawDraft = localStorage.getItem("royal_physics_admin_draft_v1");
if (!rawDraft) return;
var draft = JSON.parse(rawDraft);
if (!draft || !Array.isArray(draft.studentsRegistry)) return;
var idx = draft.studentsRegistry.findIndex(function (x) { return x && x.id === updatedAcc.id; });
if (idx >= 0) {
draft.studentsRegistry[idx] = JSON.parse(JSON.stringify(updatedAcc));
localStorage.setItem("royal_physics_admin_draft_v1", JSON.stringify(draft));
}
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
function computeXP(acc, pState) {
var base = acc && typeof acc.bonusXp === "number" ? acc.bonusXp : 50;
var st = pState || (acc && acc.platformData) || {};
var chCount = Object.keys(st.completedChapters || {}).filter(function (k) { return st.completedChapters[k]; }).length;
var minCount = Object.keys(st.completedMinisterial || {}).filter(function (k) { return st.completedMinisterial[k]; }).length;
var exams = Array.isArray(st.examHistory) ? st.examHistory.length : 0;
var fcMastered = Object.keys(st.flashcards || {}).filter(function (k) { return st.flashcards[k] && st.flashcards[k].level >= 2; }).length;
return base + chCount * 35 + minCount * 30 + exams * 40 + fcMastered * 15;
}
function getRankTitle(xp, isVip) {
if (isVip && xp >= 700) return "👑 أسطورة الـ 100 — مشترك VIP دفعة 2027";
if (isVip) return "👑 مشترك رسمي — دورة 2027";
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
if (found && found.blocked) {
try { localStorage.removeItem(ACTIVE_ID_KEY); } catch (e) {}
return null;
}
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
list[idx].updatedAt = new Date().toISOString();
saveAccounts(list);
scheduleCloudSync(list[idx]);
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
function validateAndBuildAccount(payload, existingAccounts) {
var name = String(payload.name || "").trim();
var rawIdent = String(payload.identifier || payload.phone || "").trim();
var rawEmailExtra = String(payload.email || "").trim();
var pass = String(payload.password || "");
var confirmPass = payload.confirmPassword !== undefined ? String(payload.confirmPassword) : pass;
var rawPin = payload.recoveryPin !== undefined ? String(payload.recoveryPin).trim() : "";
var gov = payload.gov || "بغداد";
var track = payload.track || "دفعة 2027 — الدورة الإلكترونية";
if (name.length < 4) {
return { ok: false, error: "يرجى كتابة الاسم الثلاثي الكامل للطالب (4 أحرف على الأقل)." };
}
var phoneNorm = "";
var emailNorm = "";
if (rawIdent.indexOf("@") !== -1) {
emailNorm = normalizeEmail(rawIdent);
} else {
phoneNorm = normalizePhone(rawIdent);
}
if (rawEmailExtra) {
if (rawEmailExtra.indexOf("@") !== -1) emailNorm = normalizeEmail(rawEmailExtra);
else if (!phoneNorm) phoneNorm = normalizePhone(rawEmailExtra);
}
if (!phoneNorm && !emailNorm) {
return { ok: false, error: "يرجى إدخال رقم هاتف صحيح أو بريد إلكتروني صالح." };
}
if (phoneNorm && !isValidPhoneFormat(phoneNorm)) {
return { ok: false, error: "رقم الهاتف غير صالح. أدخل رقم هاتف صحيح (مثال: 07701234567)." };
}
if (emailNorm && !isValidEmailFormat(emailNorm)) {
return { ok: false, error: "صيغة البريد الإلكتروني غير صحيحة (مثال: student@gmail.com)." };
}
if (pass.length < 4) {
return { ok: false, error: "كلمة المرور يجب أن تتكون من 4 أحرف أو أرقام على الأقل." };
}
if (pass !== confirmPass) {
return { ok: false, error: "كلمتا المرور غير متطابقتين، يرجى التأكد من إعادة كتابتها بشكل صحيح." };
}
if (payload.requirePin && toAsciiDigits(rawPin).replace(/\s+/g, "").length < 4) {
return { ok: false, error: "يرجى إدخال رمز الأمان الشخصي (4 أرقام أو أحرف فأكثر) لاستخدامه عند نسيان كلمة المرور." };
}
var dup = findDuplicateAccount(existingAccounts, phoneNorm, emailNorm);
if (dup) {
if (dup.field === "phone") {
return {
ok: false,
duplicate: "phone",
error: "⚠️ رقم الهاتف (" + phoneNorm + ") مسجّل مسبقاً في المنصة ولا يمكن التسجيل به مرة ثانية! سجّل دخولك أو استعد كلمة المرور."
};
}
return {
ok: false,
duplicate: "email",
error: "⚠️ البريد الإلكتروني (" + emailNorm + ") مسجّل مسبقاً في المنصة ولا يمكن التسجيل به مرة ثانية! سجّل دخولك أو استعد كلمة المرور."
};
}
var primaryIdent = phoneNorm || emailNorm;
var existingPlatform = !getActiveStudent() ? loadPlatformState() : null;
var codeNum = String(Math.floor(1000 + Math.random() * 9000));
var stuId = "AW-2027-" + codeNum;
while (existingAccounts.some(function (a) { return a && a.id === stuId; })) {
stuId = "AW-2027-" + String(Math.floor(1000 + Math.random() * 9000));
}
var newAcc = {
id: stuId,
name: name,
identifier: primaryIdent,
phone: phoneNorm || "",
email: emailNorm || "",
passHash: hashStudentPass(primaryIdent, pass),
recoveryHash: rawPin && rawPin.length >= 4 ? hashRecoveryPin(stuId, rawPin) : "",
gov: gov,
track: track,
vip: !!payload.vip,
blocked: false,
bonusXp: typeof payload.bonusXp === "number" ? payload.bonusXp : 50,
xp: typeof payload.bonusXp === "number" ? payload.bonusXp : 50,
streak: 1,
notes: [],
createdAt: getTodayKey(),
lastStudyDate: getTodayKey(),
updatedAt: new Date().toISOString(),
deviceHint: /iPad|Tablet/i.test(navigator.userAgent) ? "iPad/Tablet" : (/Mobi|Android|iPhone/i.test(navigator.userAgent) ? "Mobile" : "Desktop"),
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
return { ok: true, account: newAcc };
}
function registerStudent(payload) {
var list = loadAccounts();
var check = validateAndBuildAccount(payload || {}, list);
if (!check.ok) return check;
list.push(check.account);
saveAccounts(list);
cloudUpsertStudent(check.account);
var active = activateSession(check.account);
return { ok: true, student: active };
}
async function registerStudentAsync(payload) {
var list = loadAccounts();
if (getCloudConfig()) {
var remoteList = await cloudFetchAllStudents();
if (Array.isArray(remoteList) && remoteList.length) {
remoteList.forEach(function (r) {
if (r && r.id && !findDuplicateAccount(list, r.phone || r.identifier, r.email || (String(r.identifier || "").indexOf("@") !== -1 ? r.identifier : ""))) {
list.push(r);
}
});
saveAccounts(list);
}
}
var check = validateAndBuildAccount(payload || {}, list);
if (!check.ok) return check;
list.push(check.account);
saveAccounts(list);
await cloudUpsertStudent(check.account);
var active = activateSession(check.account);
return { ok: true, student: active };
}
function loginStudent(identifier, password) {
var list = loadAccounts();
var found = findAccountByLogin(list, identifier);
if (!found) {
return { ok: false, error: "لا يوجد حساب مسجّل بهذا الرقم أو البريد الإلكتروني، تأكد من البيانات أو أنشئ حساباً جديداً." };
}
if (found.blocked) {
return { ok: false, error: "تم إيقاف هذا الحساب مؤقتاً من إدارة المنصة. يرجى مراجعة الدعم الفني." };
}
var expectedHash = hashStudentPass(found.identifier, password);
var altEmailHash = found.email ? hashStudentPass(found.email, password) : "";
var passMatches = !found.passHash || found.passHash === expectedHash || (altEmailHash && found.passHash === altEmailHash);
if (!passMatches) {
return { ok: false, wrongPassword: true, error: "كلمة المرور غير صحيحة! تأكد من كتابتها بشكل صحيح أو اضغط «استعادة كلمة السر»." };
}
if (!found.passHash) {
found.passHash = expectedHash;
saveAccounts(list);
}
var active = activateSession(found);
return { ok: true, student: active };
}
async function loginStudentWithCloudFallback(identifier, password) {
var localRes = loginStudent(identifier, password);
if (localRes.ok || !getCloudConfig()) return localRes;
var remoteList = await cloudFetchAllStudents();
var remoteFound = findAccountByLogin(remoteList, identifier);
if (!remoteFound) return localRes;
if (remoteFound.blocked) {
return { ok: false, error: "تم إيقاف هذا الحساب مؤقتاً من إدارة المنصة. يرجى مراجعة الدعم الفني." };
}
var expectedHash = hashStudentPass(remoteFound.identifier, password);
var altEmailHash = remoteFound.email ? hashStudentPass(remoteFound.email, password) : "";
if (remoteFound.passHash && remoteFound.passHash !== expectedHash && (!altEmailHash || remoteFound.passHash !== altEmailHash)) {
return { ok: false, wrongPassword: true, error: "كلمة المرور غير صحيحة! يمكنك استعادتها فوراً من تبويب «استعادة كلمة السر»." };
}
if (!remoteFound.passHash) remoteFound.passHash = expectedHash;
var list = loadAccounts();
var idx = list.findIndex(function (x) { return x && x.id === remoteFound.id; });
if (idx >= 0) list[idx] = remoteFound;
else list.push(remoteFound);
saveAccounts(list);
var active = activateSession(remoteFound);
return { ok: true, student: active };
}
async function startPasswordReset(rawPhoneOrEmail) {
verifiedResetSession = null;
var clean = String(rawPhoneOrEmail || "").trim();
if (!clean) {
return { ok: false, error: "يرجى إدخال رقم الهاتف أو البريد الإلكتروني المسجّل في حسابك." };
}
var list = loadAccounts();
var found = findAccountByLogin(list, clean);
if (!found && getCloudConfig()) {
var remoteList = await cloudFetchAllStudents();
found = findAccountByLogin(remoteList, clean);
if (found) {
list.push(found);
saveAccounts(list);
}
}
if (!found) {
return { ok: false, error: "❌ لم يتم العثور على أي حساب مسجّل بهذا الرقم أو البريد الإلكتروني." };
}
if (found.blocked) {
return { ok: false, error: "هذا الحساب موقوف مؤقتاً من إدارة المنصة. تواصل مع الدعم الفني." };
}
return {
ok: true,
accountSummary: {
id: found.id,
maskedName: maskStudentName(found.name),
gov: found.gov || "بغداد",
hasPin: !!found.recoveryHash,
hasEmail: !!found.email
}
};
}
function verifyPasswordReset(stuId, method, secretValue, extraGov) {
var list = loadAccounts();
var acc = list.find(function (a) { return a && a.id === stuId; });
if (!acc) return { ok: false, error: "الحساب غير موجود، أعد البحث من الخطوة الأولى." };
var sec = String(secretValue || "").trim();
if (!sec) return { ok: false, error: "يرجى إدخال رمز التحقق المطلوب للمتابعة." };
var verified = false;
if (method === "pin") {
if (!acc.recoveryHash) {
return { ok: false, error: "هذا الحساب أُنشئ بدون رمز أمان شخصي. اختر التحقق عبر «كود الاستعادة (OTP)» أو «بيانات الحساب الموثقة»." };
}
verified = (hashRecoveryPin(acc.id, sec) === acc.recoveryHash);
if (!verified) {
return { ok: false, error: "❌ رمز الأمان الشخصي غير صحيح! تأكد من الرمز أو استخدم كود الاستعادة من الإدارة." };
}
} else if (method === "otp") {
var digits = toAsciiDigits(sec).replace(/\D/g, "");
var validOtp = getAdminResetOtp(acc);
verified = (digits.length === 6 && digits === validOtp);
if (!verified) {
return { ok: false, error: "❌ كود الاستعادة المؤقت (6 أرقام) غير صحيح أو منتهي الصلاحية." };
}
} else if (method === "backup") {
if (sec.indexOf("AWAEL1:") === 0) {
try {
var decoded = JSON.parse(decodeURIComponent(escape(atob(sec.slice(7)))));
verified = !!(decoded && decoded.id === acc.id && normalizeIdentifier(decoded.identifier) === normalizeIdentifier(acc.identifier));
} catch (e) {
verified = false;
}
if (!verified) return { ok: false, error: "❌ كود المزامنة الاحتياطي لا يطابق هذا الحساب." };
} else if (!acc.recoveryHash) {
var nameOk = normalizeArabicName(sec) === normalizeArabicName(acc.name);
var govOk = !extraGov || extraGov === acc.gov;
verified = nameOk && govOk;
if (!verified) return { ok: false, error: "❌ الاسم الثلاثي أو المحافظة لا تطابق البيانات المسجّلة لهذا الحساب." };
} else {
return { ok: false, error: "❌ الصق كود المزامنة الصحيح الذي يبدأ بـ AWAEL1: أو استخدم رمز الأمان الشخصي." };
}
} else {
return { ok: false, error: "طريقة تحقق غير صالحة." };
}
var token = simpleHash(acc.id + ":" + Date.now() + ":" + Math.random());
verifiedResetSession = {
stuId: acc.id,
token: token,
expiresAt: Date.now() + 10 * 60 * 1000
};
return { ok: true, resetToken: token };
}
async function completePasswordReset(stuId, resetToken, newPassword, confirmPassword, newRecoveryPin) {
if (!verifiedResetSession || verifiedResetSession.stuId !== stuId || verifiedResetSession.token !== resetToken || Date.now() > verifiedResetSession.expiresAt) {
return { ok: false, error: "انتهت جلسة التحقق الأمني، يرجى إعادة التحقق من الحساب." };
}
var pw = String(newPassword || "");
var cpw = confirmPassword !== undefined ? String(confirmPassword) : pw;
if (pw.length < 4) {
return { ok: false, error: "كلمة المرور الجديدة يجب أن تكون 4 أحرف أو أرقام على الأقل." };
}
if (pw !== cpw) {
return { ok: false, error: "كلمة المرور الجديدة وتأكيدها غير متطابقتين." };
}
var list = loadAccounts();
var idx = list.findIndex(function (a) { return a && a.id === stuId; });
if (idx === -1) return { ok: false, error: "تعذر العثور على الحساب لتحديثه." };
var acc = list[idx];
var nextHash = hashStudentPass(acc.identifier, pw);
if (acc.passHash && acc.passHash === nextHash) {
return { ok: false, error: "يرجى اختيار كلمة مرور جديدة تختلف عن كلمة المرور القديمة." };
}
acc.passHash = nextHash;
if (newRecoveryPin && toAsciiDigits(newRecoveryPin).trim().length >= 4) {
acc.recoveryHash = hashRecoveryPin(acc.id, newRecoveryPin);
}
acc.updatedAt = new Date().toISOString();
acc.passwordResetAt = acc.updatedAt;
list[idx] = acc;
saveAccounts(list);
syncDraftRegistryIfPresent(acc);
verifiedResetSession = null;
await cloudUpsertStudent(acc);
var active = activateSession(acc);
return { ok: true, student: active };
}
function changePasswordLoggedIn(currentPass, newPass, newPin) {
var stu = getActiveStudent();
if (!stu) return { ok: false, error: "يرجى تسجيل الدخول أولاً." };
var list = loadAccounts();
var idx = list.findIndex(function (a) { return a && a.id === stu.id; });
if (idx === -1) return { ok: false, error: "الحساب غير موجود." };
var acc = list[idx];
var curHash = hashStudentPass(acc.identifier, currentPass);
if (acc.passHash && acc.passHash !== curHash) {
return { ok: false, error: "كلمة المرور الحالية غير صحيحة." };
}
if (newPass) {
if (String(newPass).length < 4) return { ok: false, error: "كلمة المرور الجديدة يجب أن تكون 4 أحرف أو أرقام فأكثر." };
acc.passHash = hashStudentPass(acc.identifier, newPass);
}
if (newPin) {
if (toAsciiDigits(newPin).trim().length < 4) return { ok: false, error: "رمز الأمان الشخصي يجب أن يكون 4 أرقام أو أحرف فأكثر." };
acc.recoveryHash = hashRecoveryPin(acc.id, newPin);
}
acc.updatedAt = new Date().toISOString();
list[idx] = acc;
saveAccounts(list);
syncDraftRegistryIfPresent(acc);
cloudUpsertStudent(acc);
return { ok: true, student: acc };
}
function logoutStudent() {
syncActiveStudentProgress();
try { localStorage.removeItem(ACTIVE_ID_KEY); } catch (e) {}
refreshNavAuthUI();
window.dispatchEvent(new CustomEvent("awael:auth-changed", { detail: { student: null } }));
}
function exportSyncCode(targetAcc) {
var stu = targetAcc || syncActiveStudentProgress();
if (!stu) return "";
try {
var json = JSON.stringify(stu);
return "AWAEL1:" + btoa(unescape(encodeURIComponent(json)));
} catch (e) {
return "";
}
}
function importSyncCode(codeStr, skipActivate) {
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
obj.identifier = normalizeIdentifier(obj.identifier);
if (obj.phone) obj.phone = normalizePhone(obj.phone);
if (obj.email) obj.email = normalizeEmail(obj.email);
var list = loadAccounts();
var idx = list.findIndex(function (a) { return a && (a.id === obj.id || a.identifier === obj.identifier); });
if (idx >= 0) list[idx] = obj;
else list.push(obj);
saveAccounts(list);
cloudUpsertStudent(obj);
if (skipActivate) return { ok: true, student: obj };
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
var idx = list.findIndex(function (a) { return a && a.id === stu.id; });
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
var notifPanel = document.getElementById("v2NotifPanel");
if (notifPanel) notifPanel.hidden = true;
var bd = ensureModal();
var stu = syncActiveStudentProgress();
if (stu) {
renderProfileModal(bd, stu);
} else {
renderLoginSignupModal(bd, initialTab || "login");
}
bd.hidden = false;
}
function wirePasswordEyes(container) {
container.querySelectorAll("[data-toggle-pwd]").forEach(function (btn) {
btn.addEventListener("click", function () {
var targetId = btn.getAttribute("data-toggle-pwd");
var inp = container.querySelector("#" + targetId);
if (!inp) return;
var nextType = inp.type === "password" ? "text" : "password";
inp.type = nextType;
btn.innerHTML = nextType === "text" ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
});
});
}
function wireStrengthMeter(inp, meterEl) {
if (!inp || !meterEl) return;
function update() {
var st = evaluatePasswordStrength(inp.value);
meterEl.setAttribute("data-lvl", String(st.lvl));
var lbl = meterEl.querySelector(".stu-pwd-lbl");
if (lbl) lbl.textContent = st.label;
}
inp.addEventListener("input", update);
update();
}
function renderLoginSignupModal(host, tab, prefillIdent) {
var prefix = getRootPrefix();
var isPageHost = host && host.id === "studentAuthPageRoot";
var sd = getLiveSiteData();
var supportWa = ((sd && sd.enroll && sd.enroll.whatsappPhone) || "9647744888822").replace(/\D/g, "");
host.innerHTML =
'<div class="stu-auth-modal" role="dialog" aria-modal="true" aria-label="بوابة دخول الطلاب">' +
'<div class="stu-royal-hero">' +
(isPageHost ? '' : '<button type="button" class="stu-modal-close" id="stuModalCloseBtn" aria-label="إغلاق"><i class="fas fa-times"></i></button>') +
'<div class="stu-royal-brand">' +
'<span class="stu-royal-crest"><i class="fas fa-user-graduate"></i></span>' +
'<div>' +
'<h3>بوابة حساب الطالب — أوائل العراق</h3>' +
'<p>سجّل دخولك لحفظ درجات امتحاناتك، جدول التراكمات، ونقاط دوري الأوائل</p>' +
'</div>' +
'</div>' +
'</div>' +
'<div class="stu-modal-body">' +
'<div class="stu-auth-tabs" role="tablist">' +
'<button type="button" class="stu-tab-btn' + (tab === "login" ? " active" : "") + '" data-stu-tab="login"><i class="fas fa-sign-in-alt"></i> دخول</button>' +
'<button type="button" class="stu-tab-btn' + (tab === "register" ? " active" : "") + '" data-stu-tab="register"><i class="fas fa-user-plus"></i> حساب جديد</button>' +
'<button type="button" class="stu-tab-btn' + (tab === "reset" ? " active" : "") + '" data-stu-tab="reset"><i class="fas fa-unlock-alt"></i> نسيت السر؟</button>' +
'<button type="button" class="stu-tab-btn' + (tab === "sync" ? " active" : "") + '" data-stu-tab="sync"><i class="fas fa-sync-alt"></i> مزامنة</button>' +
'</div>' +
'<div class="stu-auth-err" id="stuAuthMsg" hidden></div>' +
'<div class="stu-auth-ok" id="stuAuthOkMsg" hidden></div>' +
'<form id="stuLoginForm" class="stu-auth-form"' + (tab === "login" ? "" : " hidden") + '>' +
'<label class="stu-field"><span>رقم الهاتف أو البريد الإلكتروني</span>' +
'<div class="stu-inp-wrap">' +
'<i class="fas fa-id-card stu-inp-ic"></i>' +
'<input type="text" id="stuLoginId" required value="' + esc(prefillIdent || "") + '" placeholder="07701234567 أو student@gmail.com" dir="ltr">' +
'</div>' +
'</label>' +
'<label class="stu-field"><span>كلمة المرور</span>' +
'<div class="stu-inp-wrap">' +
'<i class="fas fa-lock stu-inp-ic"></i>' +
'<input type="password" id="stuLoginPass" required placeholder="••••••••" dir="ltr">' +
'<button type="button" class="stu-eye-btn" data-toggle-pwd="stuLoginPass" aria-label="إظهار أو إخفاء كلمة المرور"><i class="fas fa-eye"></i></button>' +
'</div>' +
'</label>' +
'<div class="stu-row-between">' +
'<button type="button" class="stu-link-btn" id="stuForgotQuickBtn"><i class="fas fa-key"></i> نسيت كلمة المرور؟ استعدها الآن</button>' +
'<button type="button" class="stu-link-btn" data-stu-tab="register">إنشاء حساب جديد</button>' +
'</div>' +
'<button type="submit" class="btn-quantum-pulse stu-submit-btn" id="stuLoginSubmitBtn"><i class="fas fa-sign-in-alt"></i> تسجيل الدخول إلى حسابي</button>' +
'</form>' +
'<form id="stuRegForm" class="stu-auth-form"' + (tab === "register" ? "" : " hidden") + '>' +
'<div class="stu-grid-2">' +
'<label class="stu-field"><span>الاسم الثلاثي للطالب</span>' +
'<div class="stu-inp-wrap">' +
'<i class="fas fa-user stu-inp-ic"></i>' +
'<input type="text" id="stuRegName" required placeholder="مثال: زهراء علي الكناني">' +
'</div>' +
'</label>' +
'<label class="stu-field"><span>المحافظة</span>' +
'<div class="stu-inp-wrap">' +
'<i class="fas fa-map-marker-alt stu-inp-ic"></i>' +
'<select id="stuRegGov">' +
GOVERNORATES.map(function (g) { return '<option value="' + esc(g) + '">' + esc(g) + '</option>'; }).join("") +
'</select>' +
'</div>' +
'</label>' +
'</div>' +
'<div class="stu-grid-2">' +
'<label class="stu-field"><span>رقم الهاتف</span>' +
'<div class="stu-inp-wrap">' +
'<i class="fas fa-phone-alt stu-inp-ic"></i>' +
'<input type="text" id="stuRegId" required placeholder="07701234567" dir="ltr">' +
'</div>' +
'<div class="stu-dup-warn" id="stuRegPhoneDup" hidden></div>' +
'</label>' +
'<label class="stu-field"><span>البريد الإلكتروني</span>' +
'<div class="stu-inp-wrap">' +
'<i class="fas fa-envelope stu-inp-ic"></i>' +
'<input type="email" id="stuRegEmail" placeholder="student@gmail.com" dir="ltr">' +
'</div>' +
'<div class="stu-dup-warn" id="stuRegEmailDup" hidden></div>' +
'</label>' +
'</div>' +
'<div class="stu-grid-2">' +
'<label class="stu-field"><span>كلمة المرور</span>' +
'<div class="stu-inp-wrap">' +
'<i class="fas fa-lock stu-inp-ic"></i>' +
'<input type="password" id="stuRegPass" required minlength="4" placeholder="4 أحرف أو أرقام فأكثر" dir="ltr">' +
'<button type="button" class="stu-eye-btn" data-toggle-pwd="stuRegPass" aria-label="إظهار كلمة المرور"><i class="fas fa-eye"></i></button>' +
'</div>' +
'<div class="stu-pwd-meter" id="stuRegPwdMeter" data-lvl="0"><div class="stu-pwd-bars"><span></span><span></span><span></span></div><span class="stu-pwd-lbl">قوة السر</span></div>' +
'</label>' +
'<label class="stu-field"><span>رمز الأمان لاستعادة الحساب (4 أرقام+)</span>' +
'<div class="stu-inp-wrap">' +
'<i class="fas fa-shield-alt stu-inp-ic"></i>' +
'<input type="text" id="stuRegPin" required minlength="4" placeholder="مثال: 2008 (احفظه جيداً)" dir="ltr">' +
'</div>' +
'<small class="stu-field-hint">تستخدم هذا الرمز السري لإعادة تعيين كلمة مرورك فوراً إذا نسيتها.</small>' +
'</label>' +
'</div>' +
'<label class="stu-field"><span>نظام الدراسة</span>' +
'<div class="stu-inp-wrap">' +
'<i class="fas fa-graduation-cap stu-inp-ic"></i>' +
'<select id="stuRegTrack">' +
'<option value="دفعة 2027 — الدورة الإلكترونية">دفعة 2027 — الدورة الإلكترونية</option>' +
'<option value="دفعة 2027 — طالب حضوري">دفعة 2027 — طالب حضوري (بغداد)</option>' +
'<option value="طالب منصة بوابة أوائل العراق (دراسة ذاتية)">طالب منصة بوابة أوائل العراق (دراسة ذاتية)</option>' +
'</select>' +
'</div>' +
'</label>' +
'<button type="submit" class="btn-quantum-pulse stu-submit-btn" id="stuRegSubmitBtn"><i class="fas fa-rocket"></i> إنشاء الحساب وبدء رحلة الـ 100 (+50 XP)</button>' +
'<p class="stu-switch-hint">لديك حساب مسجّل؟ <button type="button" class="stu-link-btn" data-stu-tab="login">سجّل الدخول الآن</button></p>' +
'</form>' +
'<div id="stuResetWizard" class="stu-auth-form"' + (tab === "reset" ? "" : " hidden") + '>' +
'<div class="stu-reset-steps">' +
'<div class="stu-rstep active" id="stuRStepInd1">1. تحديد الحساب</div>' +
'<div class="stu-rstep" id="stuRStepInd2">2. التحقق الأمني</div>' +
'<div class="stu-rstep" id="stuRStepInd3">3. كلمة سر جديدة</div>' +
'</div>' +
'<form id="stuResetStep1Form" class="stu-auth-form">' +
'<p style="font-size:0.85rem;color:var(--v2-ink-soft);margin:0;">أدخل رقم هاتفك أو بريدك الإلكتروني المسجّل للبحث عن حسابك وبدء إعادة تعيين كلمة المرور:</p>' +
'<label class="stu-field"><span>رقم الهاتف أو البريد الإلكتروني المسجّل</span>' +
'<div class="stu-inp-wrap">' +
'<i class="fas fa-search stu-inp-ic"></i>' +
'<input type="text" id="stuResetLookupInput" required value="' + esc(prefillIdent || "") + '" placeholder="07701234567 أو student@gmail.com" dir="ltr">' +
'</div>' +
'</label>' +
'<button type="submit" class="btn-quantum-pulse stu-submit-btn"><i class="fas fa-arrow-left"></i> البحث عن الحساب والمتابعة</button>' +
'</form>' +
'<form id="stuResetStep2Form" class="stu-auth-form" hidden>' +
'<div class="stu-found-acc-box" id="stuFoundAccBadge"></div>' +
'<label class="stu-field"><span>اختر طريقة التحقق من ملكية الحساب</span>' +
'<div class="stu-inp-wrap">' +
'<i class="fas fa-user-check stu-inp-ic"></i>' +
'<select id="stuResetMethodSelect">' +
'<option value="pin">🔐 رمز الأمان الشخصي (الذي حددته عند التسجيل)</option>' +
'<option value="otp">🔑 كود الاستعادة المؤقت لمرة واحدة (6 أرقام — بريد / إدارة)</option>' +
'<option value="backup">📋 كود المزامنة الاحتياطي (AWAEL1) أو التحقق الموثق</option>' +
'</select>' +
'</div>' +
'</label>' +
'<div id="stuResetEmailOtpBar" hidden style="margin-bottom:4px;">' +
'<button type="button" class="stu-sm-btn primary" id="stuSendEmailOtpBtn" style="width:100%;padding:9px;"><i class="fas fa-paper-plane"></i> إرسال كود تحقق (6 أرقام) إلى بريدي الإلكتروني</button>' +
'</div>' +
'<label class="stu-field"><span id="stuResetSecretLabel">أدخل رمز الأمان الشخصي</span>' +
'<div class="stu-inp-wrap">' +
'<i class="fas fa-key stu-inp-ic"></i>' +
'<input type="text" id="stuResetSecretInput" required placeholder="أدخل الرمز هنا..." dir="ltr">' +
'</div>' +
'</label>' +
'<label class="stu-field" id="stuResetLegacyGovWrap" hidden><span>المحافظة المسجّلة في الحساب</span>' +
'<select id="stuResetLegacyGov">' +
GOVERNORATES.map(function (g) { return '<option value="' + esc(g) + '">' + esc(g) + '</option>'; }).join("") +
'</select>' +
'</label>' +
'<div class="stu-row-between">' +
'<a id="stuAskAdminOtpWa" href="https://wa.me/' + supportWa + '" target="_blank" rel="noopener noreferrer" class="stu-link-btn" style="text-decoration:none;"><i class="fab fa-whatsapp"></i> طلب كود استعادة فوري (6 أرقام) من الدعم</a>' +
'<button type="button" class="stu-link-btn" id="stuResetBackBtn">تغيير الرقم/الإيميل</button>' +
'</div>' +
'<button type="submit" class="btn-quantum-pulse stu-submit-btn"><i class="fas fa-shield-alt"></i> التحقق ومتابعة تعيين كلمة السر</button>' +
'</form>' +
'<form id="stuResetStep3Form" class="stu-auth-form" hidden>' +
'<label class="stu-field"><span>كلمة المرور الجديدة</span>' +
'<div class="stu-inp-wrap">' +
'<i class="fas fa-lock stu-inp-ic"></i>' +
'<input type="password" id="stuResetNewPass" required minlength="4" placeholder="أدخل كلمة مرور جديدة قوية" dir="ltr">' +
'<button type="button" class="stu-eye-btn" data-toggle-pwd="stuResetNewPass" aria-label="إظهار"><i class="fas fa-eye"></i></button>' +
'</div>' +
'<div class="stu-pwd-meter" id="stuResetPwdMeter" data-lvl="0"><div class="stu-pwd-bars"><span></span><span></span><span></span></div><span class="stu-pwd-lbl">قوة السر</span></div>' +
'</label>' +
'<label class="stu-field"><span>تأكيد كلمة المرور الجديدة</span>' +
'<div class="stu-inp-wrap">' +
'<i class="fas fa-check-double stu-inp-ic"></i>' +
'<input type="password" id="stuResetConfirmPass" required minlength="4" placeholder="أعد كتابة كلمة المرور الجديدة" dir="ltr">' +
'<button type="button" class="stu-eye-btn" data-toggle-pwd="stuResetConfirmPass" aria-label="إظهار"><i class="fas fa-eye"></i></button>' +
'</div>' +
'</label>' +
'<label class="stu-field"><span>تحديث رمز الأمان الشخصي (اختياري — 4 أرقام+)</span>' +
'<div class="stu-inp-wrap">' +
'<i class="fas fa-shield-alt stu-inp-ic"></i>' +
'<input type="text" id="stuResetNewPin" placeholder="اتركه فارغاً للإبقاء على رمزك الحالي" dir="ltr">' +
'</div>' +
'</label>' +
'<button type="submit" class="btn-quantum-pulse stu-submit-btn"><i class="fas fa-save"></i> حفظ كلمة المرور الجديدة والدخول للحساب</button>' +
'</form>' +
'</div>' +
'<form id="stuSyncForm" class="stu-auth-form"' + (tab === "sync" ? "" : " hidden") + '>' +
'<p style="font-size:0.86rem;color:var(--v2-ink-soft);margin-bottom:6px;">إذا كان لديك حساب على جهاز آخر أو استلمت «كود التفعيل AWAEL1» من الإدارة، الصقه هنا لفتح حسابك وتقدمك بالكامل:</p>' +
'<label class="stu-field"><span>كود مزامنة الحساب (AWAEL1)</span>' +
'<textarea id="stuSyncInput" rows="3" dir="ltr" placeholder="AWAEL1:eyJpZCI6..."></textarea>' +
'</label>' +
'<button type="submit" class="btn-quantum-pulse stu-submit-btn"><i class="fas fa-cloud-download-alt"></i> استعادة وتفعيل الحساب</button>' +
'</form>' +
'<div class="stu-modal-foot"><a href="' + prefix + 'privacy.html"><i class="fas fa-shield-alt"></i> بياناتك الدراسية مشفّرة ومحفوظة بخصوصية تامة</a></div>' +
'</div>' +
'</div>';
var closeBtn = host.querySelector("#stuModalCloseBtn");
if (closeBtn) closeBtn.addEventListener("click", function () { host.hidden = true; });
wirePasswordEyes(host);
wireStrengthMeter(host.querySelector("#stuRegPass"), host.querySelector("#stuRegPwdMeter"));
wireStrengthMeter(host.querySelector("#stuResetNewPass"), host.querySelector("#stuResetPwdMeter"));
host.querySelectorAll("[data-stu-tab]").forEach(function (b) {
b.addEventListener("click", function () {
var curId = (host.querySelector("#stuLoginId") && host.querySelector("#stuLoginId").value) || "";
renderLoginSignupModal(host, b.getAttribute("data-stu-tab"), curId);
});
});
var forgotQuick = host.querySelector("#stuForgotQuickBtn");
if (forgotQuick) {
forgotQuick.addEventListener("click", function () {
var curId = (host.querySelector("#stuLoginId") && host.querySelector("#stuLoginId").value) || "";
renderLoginSignupModal(host, "reset", curId);
});
}
var msgEl = host.querySelector("#stuAuthMsg");
var okEl = host.querySelector("#stuAuthOkMsg");
function clearAlerts() {
msgEl.hidden = true;
okEl.hidden = true;
}
function showErr(t, offerResetIdent) {
okEl.hidden = true;
msgEl.innerHTML = "";
var span = document.createElement("span");
span.textContent = t;
msgEl.appendChild(span);
if (offerResetIdent) {
var actRow = document.createElement("div");
actRow.style.marginTop = "8px";
actRow.style.display = "flex";
actRow.style.gap = "10px";
actRow.style.flexWrap = "wrap";
var bLogin = document.createElement("button");
bLogin.type = "button";
bLogin.className = "stu-sm-btn primary";
bLogin.textContent = "تسجيل الدخول بهذا الحساب";
bLogin.addEventListener("click", function () { renderLoginSignupModal(host, "login", offerResetIdent); });
var bReset = document.createElement("button");
bReset.type = "button";
bReset.className = "stu-sm-btn";
bReset.textContent = "🔑 استعادة كلمة المرور";
bReset.addEventListener("click", function () { renderLoginSignupModal(host, "reset", offerResetIdent); });
actRow.appendChild(bLogin);
actRow.appendChild(bReset);
msgEl.appendChild(actRow);
}
msgEl.hidden = false;
}
function showOk(t) {
msgEl.hidden = true;
okEl.textContent = t;
okEl.hidden = false;
}
var regPhoneInp = host.querySelector("#stuRegId");
var regEmailInp = host.querySelector("#stuRegEmail");
var phoneDupEl = host.querySelector("#stuRegPhoneDup");
var emailDupEl = host.querySelector("#stuRegEmailDup");
function checkLiveDuplicates() {
if (!regPhoneInp) return;
var list = loadAccounts();
var rawP = regPhoneInp.value.trim();
var pDup = null;
if (rawP.length >= 7) {
if (rawP.indexOf("@") !== -1) pDup = findDuplicateAccount(list, "", rawP);
else pDup = findDuplicateAccount(list, rawP, "");
}
if (pDup && phoneDupEl) {
phoneDupEl.innerHTML = '<i class="fas fa-exclamation-triangle"></i> مسجّل مسبقاً! لا يمكن تكراره.';
phoneDupEl.hidden = false;
} else if (phoneDupEl) {
phoneDupEl.hidden = true;
}
var rawE = regEmailInp ? regEmailInp.value.trim() : "";
var eDup = (rawE.length >= 5 && rawE.indexOf("@") !== -1) ? findDuplicateAccount(list, "", rawE) : null;
if (eDup && emailDupEl) {
emailDupEl.innerHTML = '<i class="fas fa-exclamation-triangle"></i> هذا الإيميل مسجّل مسبقاً لحساب آخر!';
emailDupEl.hidden = false;
} else if (emailDupEl) {
emailDupEl.hidden = true;
}
}
if (regPhoneInp) regPhoneInp.addEventListener("input", checkLiveDuplicates);
if (regEmailInp) regEmailInp.addEventListener("input", checkLiveDuplicates);
host.querySelector("#stuLoginForm").addEventListener("submit", async function (e) {
e.preventDefault();
clearAlerts();
var idVal = host.querySelector("#stuLoginId").value;
var pwVal = host.querySelector("#stuLoginPass").value;
var isProf = await trySilentAdminLogin(idVal, pwVal);
if (isProf) {
var pfx = getRootPrefix();
window.location.href = pfx + ["ad", "min.html"].join("");
return;
}
var res = await loginStudentWithCloudFallback(idVal, pwVal);
if (!res.ok) {
return showErr(res.error, res.wrongPassword ? idVal : "");
}
renderProfileModal(host, res.student);
});
host.querySelector("#stuRegForm").addEventListener("submit", async function (e) {
e.preventDefault();
clearAlerts();
var idVal = host.querySelector("#stuRegId").value;
var emVal = host.querySelector("#stuRegEmail").value;
var res = await registerStudentAsync({
name: host.querySelector("#stuRegName").value,
gov: host.querySelector("#stuRegGov").value,
identifier: idVal,
email: emVal,
password: host.querySelector("#stuRegPass").value,
recoveryPin: host.querySelector("#stuRegPin").value,
requirePin: true,
track: host.querySelector("#stuRegTrack").value
});
if (!res.ok) {
var dupHint = res.duplicate === "email" ? emVal : (res.duplicate === "phone" ? idVal : "");
return showErr(res.error, dupHint);
}
renderProfileModal(host, res.student);
});
var targetResetSummary = null;
var activeResetToken = "";
var s1Form = host.querySelector("#stuResetStep1Form");
var s2Form = host.querySelector("#stuResetStep2Form");
var s3Form = host.querySelector("#stuResetStep3Form");
var ind1 = host.querySelector("#stuRStepInd1");
var ind2 = host.querySelector("#stuRStepInd2");
var ind3 = host.querySelector("#stuRStepInd3");
var methodSel = host.querySelector("#stuResetMethodSelect");
var secretLbl = host.querySelector("#stuResetSecretLabel");
var secretInp = host.querySelector("#stuResetSecretInput");
var legacyGovWrap = host.querySelector("#stuResetLegacyGovWrap");
var emailOtpBar = host.querySelector("#stuResetEmailOtpBar");
function syncResetMethodUI() {
var m = methodSel.value;
if (m === "pin") {
secretLbl.textContent = "أدخل رمز الأمان الشخصي (الذي اخترته عند إنشاء الحساب)";
secretInp.placeholder = "مثال: 2008";
secretInp.dir = "ltr";
legacyGovWrap.hidden = true;
emailOtpBar.hidden = true;
} else if (m === "otp") {
secretLbl.textContent = "أدخل كود الاستعادة المؤقت المكون من 6 أرقام";
secretInp.placeholder = "123456";
secretInp.dir = "ltr";
legacyGovWrap.hidden = true;
emailOtpBar.hidden = !(targetResetSummary && targetResetSummary.hasEmail && getCloudConfig());
} else {
if (targetResetSummary && !targetResetSummary.hasPin) {
secretLbl.textContent = "أدخل كود AWAEL1 الاحتياطي (أو الاسم الثلاثي الكامل للحسابات القديمة)";
secretInp.placeholder = "الاسم الثلاثي أو AWAEL1:...";
secretInp.dir = "auto";
legacyGovWrap.hidden = false;
} else {
secretLbl.textContent = "الصق كود المزامنة الاحتياطي (AWAEL1)";
secretInp.placeholder = "AWAEL1:eyJpZCI6...";
secretInp.dir = "ltr";
legacyGovWrap.hidden = true;
}
emailOtpBar.hidden = true;
}
}
methodSel.addEventListener("change", syncResetMethodUI);
s1Form.addEventListener("submit", async function (e) {
e.preventDefault();
clearAlerts();
var lookupVal = host.querySelector("#stuResetLookupInput").value;
var res = await startPasswordReset(lookupVal);
if (!res.ok) return showErr(res.error);
targetResetSummary = res.accountSummary;
host.querySelector("#stuFoundAccBadge").innerHTML =
'<div><strong><i class="fas fa-check-circle" style="color:#10b981"></i> ' + esc(targetResetSummary.maskedName) + '</strong>' +
'<span>' + esc(targetResetSummary.id) + ' • ' + esc(targetResetSummary.gov) + '</span></div>' +
'<span class="stu-badge-pill" style="margin:0">' + (targetResetSummary.hasPin ? "محمي برمز أمان" : "حساب مسجّل") + '</span>';
var waAsk = host.querySelector("#stuAskAdminOtpWa");
if (waAsk) {
var waMsg = "السلام عليكم، أرجو تزويدي بكود استعادة كلمة المرور المؤقت (6 أرقام) لحسابي في بوابة أوائل العراق:\n• كود الطالب: " + targetResetSummary.id + "\n• الرقم/الإيميل: " + lookupVal;
waAsk.href = "https://wa.me/" + supportWa + "?text=" + encodeURIComponent(waMsg);
}
if (!targetResetSummary.hasPin) {
methodSel.value = "otp";
} else {
methodSel.value = "pin";
}
syncResetMethodUI();
s1Form.hidden = true;
s2Form.hidden = false;
s3Form.hidden = true;
ind1.className = "stu-rstep done";
ind2.className = "stu-rstep active";
ind3.className = "stu-rstep";
});
host.querySelector("#stuResetBackBtn").addEventListener("click", function () {
clearAlerts();
s1Form.hidden = false;
s2Form.hidden = true;
s3Form.hidden = true;
ind1.className = "stu-rstep active";
ind2.className = "stu-rstep";
});
var sendEmailOtpBtn = host.querySelector("#stuSendEmailOtpBtn");
if (sendEmailOtpBtn) {
sendEmailOtpBtn.addEventListener("click", async function () {
if (!targetResetSummary) return;
var list = loadAccounts();
var acc = list.find(function (a) { return a && a.id === targetResetSummary.id; });
var r = await cloudRequestEmailOtp(acc);
if (r.ok) showOk("✅ تم إرسال كود التحقق المكون من 6 أرقام إلى بريدك الإلكتروني المسجّل!");
else showErr(r.error);
});
}
s2Form.addEventListener("submit", function (e) {
e.preventDefault();
clearAlerts();
if (!targetResetSummary) return;
var govExtra = host.querySelector("#stuResetLegacyGov") ? host.querySelector("#stuResetLegacyGov").value : "";
var vRes = verifyPasswordReset(targetResetSummary.id, methodSel.value, secretInp.value, govExtra);
if (!vRes.ok) return showErr(vRes.error);
activeResetToken = vRes.resetToken;
s1Form.hidden = true;
s2Form.hidden = true;
s3Form.hidden = false;
ind1.className = "stu-rstep done";
ind2.className = "stu-rstep done";
ind3.className = "stu-rstep active";
showOk("✅ تم التحقق من هويتك بنجاح! عيّن كلمة المرور الجديدة الآن.");
});
s3Form.addEventListener("submit", async function (e) {
e.preventDefault();
clearAlerts();
if (!targetResetSummary || !activeResetToken) return;
var np = host.querySelector("#stuResetNewPass").value;
var cp = host.querySelector("#stuResetConfirmPass").value;
var npin = host.querySelector("#stuResetNewPin").value;
var doneRes = await completePasswordReset(targetResetSummary.id, activeResetToken, np, cp, npin);
if (!doneRes.ok) return showErr(doneRes.error);
renderProfileModal(host, doneRes.student, "✅ تم تحديث كلمة المرور وتسجيل دخولك إلى حسابك.");
});
host.querySelector("#stuSyncForm").addEventListener("submit", function (e) {
e.preventDefault();
clearAlerts();
var res = importSyncCode(host.querySelector("#stuSyncInput").value);
if (!res.ok) return showErr(res.error);
renderProfileModal(host, res.student);
});
}
function renderProfileModal(host, stu, flashBannerMsg) {
var prefix = getRootPrefix();
var isPageHost = host && host.id === "studentAuthPageRoot";
var pData = stu.platformData || {};
var chDone = Object.keys(pData.completedChapters || {}).filter(function (k) { return pData.completedChapters[k]; }).length;
var minDone = Object.keys(pData.completedMinisterial || {}).filter(function (k) { return pData.completedMinisterial[k]; }).length;
var pct = Math.round(((chDone + minDone) / 18) * 100);
var examsCount = Array.isArray(pData.examHistory) ? pData.examHistory.length : 0;
var notes = Array.isArray(stu.notes) ? stu.notes : [];
host.innerHTML =
'<div class="stu-auth-modal stu-profile-modal" role="dialog" aria-modal="true" aria-label="ملف الطالب الشخصي">' +
'<div class="stu-modal-body">' +
(isPageHost ? '' : '<button type="button" class="stu-modal-close" id="stuModalCloseBtn" aria-label="إغلاق" style="top:14px;left:14px;"><i class="fas fa-times"></i></button>') +
(flashBannerMsg ? '<div class="stu-auth-ok">' + esc(flashBannerMsg) + '</div>' : '') +
'<div class="stu-id-card">' +
'<div class="stu-id-top">' +
'<div class="stu-id-avatar">' + esc(stu.name.charAt(0)) + '</div>' +
'<div class="stu-id-meta">' +
'<span class="stu-id-code">' + esc(stu.id) + ' • ' + esc(stu.gov) + (stu.vip ? ' • 👑 VIP 2027' : '') + '</span>' +
'<h3>' + esc(stu.name) + '</h3>' +
'<span class="stu-id-rank">' + esc(getRankTitle(stu.xp || 50, !!stu.vip)) + '</span>' +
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
'<details class="stu-sec-details">' +
'<summary><span><i class="fas fa-user-lock"></i> الأمان وتغيير كلمة المرور ورمز الاستعادة</span><i class="fas fa-chevron-down"></i></summary>' +
'<div class="stu-sec-body">' +
'<form id="stuChangePwdForm" class="stu-auth-form">' +
'<div class="stu-grid-2">' +
'<label class="stu-field"><span>كلمة المرور الحالية</span>' +
'<input type="password" id="stuCurPwdInp" required placeholder="••••••••" dir="ltr">' +
'</label>' +
'<label class="stu-field"><span>كلمة المرور الجديدة</span>' +
'<input type="password" id="stuNewPwdInp" placeholder="اتركها فارغة إذا لم ترد تغييرها" dir="ltr">' +
'</label>' +
'</div>' +
'<label class="stu-field"><span>رمز الأمان الشخصي للاستعادة (4 أرقام+)</span>' +
'<input type="text" id="stuNewPinInp" placeholder="' + (stu.recoveryHash ? "محفوظ ✓ — اكتب رمزاً جديداً لتغييره" : "عيّن رمز أمان من 4 أرقام لحماية حسابك") + '" dir="ltr">' +
'</label>' +
'<button type="submit" class="stu-sm-btn primary" style="padding:9px 14px;"><i class="fas fa-save"></i> تحديث بيانات الأمان</button>' +
'</form>' +
'</div>' +
'</details>' +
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
'<div class="stu-auth-ok" id="stuSyncCopiedMsg" style="margin-top:10px;margin-bottom:0;" hidden></div>' +
'</div>' +
'</div>';
var closeB = host.querySelector("#stuModalCloseBtn");
if (closeB) closeB.addEventListener("click", function () { host.hidden = true; });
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
var idx = list.findIndex(function (a) { return a && a.id === stu.id; });
if (idx !== -1) {
list[idx].notes = list[idx].notes || [];
list[idx].notes.unshift(txt);
saveAccounts(list);
scheduleCloudSync(list[idx]);
renderProfileModal(host, list[idx]);
}
});
host.querySelectorAll("[data-del-note]").forEach(function (btn) {
btn.addEventListener("click", function () {
var ni = parseInt(btn.getAttribute("data-del-note"), 10);
var list = loadAccounts();
var idx = list.findIndex(function (a) { return a && a.id === stu.id; });
if (idx !== -1 && Array.isArray(list[idx].notes)) {
list[idx].notes.splice(ni, 1);
saveAccounts(list);
scheduleCloudSync(list[idx]);
renderProfileModal(host, list[idx]);
}
});
});
host.querySelector("#stuChangePwdForm").addEventListener("submit", function (e) {
e.preventDefault();
var curP = host.querySelector("#stuCurPwdInp").value;
var newP = host.querySelector("#stuNewPwdInp").value;
var newPin = host.querySelector("#stuNewPinInp").value;
var msg = host.querySelector("#stuSyncCopiedMsg");
if (!newP && !newPin) {
msg.textContent = "⚠️ أدخل كلمة مرور جديدة أو رمز أمان جديد لتحديثه.";
msg.hidden = false;
return;
}
var res = changePasswordLoggedIn(curP, newP, newPin);
if (!res.ok) {
msg.textContent = "❌ " + res.error;
msg.hidden = false;
return;
}
renderProfileModal(host, res.student, "✅ تم تحديث كلمة المرور وبيانات الأمان الخاصة بك بنجاح!");
});
host.querySelector("#stuCopySyncBtn").addEventListener("click", function () {
var code = exportSyncCode();
var msg = host.querySelector("#stuSyncCopiedMsg");
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(code).then(function () {
msg.textContent = "✅ تم نسخ كود الحساب؛ الصقه في خانة «مزامنة» لفتح حسابك على أي جهاز آخر.";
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
if (isPageHost) renderLoginSignupModal(host, "login");
else host.hidden = true;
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
'<span class="v2-stu-ava">' + (stu.vip ? "👑" : esc(firstName.charAt(0))) + '</span>' +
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
if (isAdminActive()) {
window.location.href = prefix + ["ad", "min.html"].join("");
return;
}
openAuthModal("login");
});
}
dLink.innerHTML = adminMode
? '<i class="fas fa-crown"></i> فتح لوحة تحكم الأستاذ الشاملة'
: (stu
? '<i class="fas fa-id-badge"></i> حسابي: ' + esc(stu.name) + ' (' + computeXP(stu, loadPlatformState()) + ' XP)'
: '<i class="fas fa-user-graduate"></i> تسجيل دخول الطالب / حساب جديد');
}
var pageHost = document.getElementById("studentAuthPageRoot");
if (pageHost) {
var active = syncActiveStudentProgress();
if (active) renderProfileModal(pageHost, active);
else renderLoginSignupModal(pageHost, "login");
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
loginAsync: loginStudentWithCloudFallback,
register: registerStudent,
registerAsync: registerStudentAsync,
logout: logoutStudent,
addBonusXp: addBonusXp,
hashStudentPass: hashStudentPass,
normalizeIdentifier: normalizeIdentifier,
normalizePhone: normalizePhone,
normalizeEmail: normalizeEmail,
findDuplicateAccount: findDuplicateAccount,
findAccountByLogin: findAccountByLogin,
getAdminResetOtp: getAdminResetOtp,
startPasswordReset: startPasswordReset,
verifyPasswordReset: verifyPasswordReset,
completePasswordReset: completePasswordReset,
changePasswordLoggedIn: changePasswordLoggedIn,
exportSyncCode: exportSyncCode,
importSyncCode: importSyncCode,
pushEnrollRequest: pushEnrollRequest,
cloudUpsertStudent: cloudUpsertStudent,
cloudFetchAllStudents: cloudFetchAllStudents,
cloudDeleteStudent: cloudDeleteStudent,
cloudFetchEnrollRequests: cloudFetchEnrollRequests
};
document.addEventListener("DOMContentLoaded", function () {
syncActiveStudentProgress();
refreshNavAuthUI();
upgradeIraqiFlags();
setTimeout(upgradeIraqiFlags, 220);
setTimeout(upgradeIraqiFlags, 700);
});
})();
