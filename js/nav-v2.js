(function () {
"use strict";
var THEME_KEY = "quantum_theme_v3";
var NOTIF_SEEN_KEY = "awael_notif_seen_v1";
var deferredInstallPrompt = null;
window.addEventListener("beforeinstallprompt", function (e) {
e.preventDefault();
deferredInstallPrompt = e;
var installBtns = document.querySelectorAll("[data-pwa-install]");
installBtns.forEach(function (b) { b.hidden = false; });
});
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
function applySavedTheme() {
var saved = localStorage.getItem(THEME_KEY);
var mode = saved === "dark" ? "dark" : "light";
document.documentElement.setAttribute("data-theme", mode);
var metaTheme = document.querySelector('meta[name="theme-color"]');
if (metaTheme) metaTheme.setAttribute("content", mode === "dark" ? "#070c22" : "#f5eddc");
return mode;
}
function syncThemeIcons(mode) {
var railTheme = document.getElementById("v2RailThemeBtn");
if (railTheme) {
railTheme.innerHTML = mode === "dark" ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
railTheme.title = mode === "dark" ? "التبديل إلى الوضع النهاري" : "التبديل إلى الوضع الليلي";
}
var orb = document.getElementById("themeOrb");
if (orb) {
orb.title = mode === "dark" ? "الوضع النهاري (دفتر الفيزياء)" : "التبديل إلى الوضع الليلي (السبورة الكحلية)";
}
}
function initScrollProgress() {
if (document.querySelector(".rp-scroll-progress")) return;
var bar = document.createElement("div");
bar.className = "rp-scroll-progress";
bar.setAttribute("aria-hidden", "true");
var fill = document.createElement("span");
bar.appendChild(fill);
document.body.appendChild(bar);
function update() {
var h = document.documentElement.scrollHeight - window.innerHeight;
var pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
fill.style.width = pct.toFixed(1) + "%";
}
window.addEventListener("scroll", update, { passive: true });
window.addEventListener("resize", update, { passive: true });
update();
}
function initSectionRail() {
var candidateSections = [
{ id: "home", code: "★", label: "الرئيسية" },
{ id: "quickHub", code: "01", label: "الأقسام السريعة" },
{ id: "matrix", code: "02", label: "المحاضرات والفصول" },
{ id: "lab", code: "03", label: "معمل الفيزياء 3D" },
{ id: "updates", code: "04", label: "التبليغات" },
{ id: "about", code: "05", label: "السيرة الذاتية" },
{ id: "bookstores", code: "06", label: "مراكز الملازم" },
{ id: "fame", code: "07", label: "نتائج وشهادات الطلاب" },
{ id: "vip", code: "08", label: "دورة 2027" }
];
var activeList = candidateSections.filter(function (s) { return !!document.getElementById(s.id); });
if (activeList.length < 4 || document.querySelector(".v2-section-rail")) return;
var rail = document.createElement("nav");
rail.className = "v2-section-rail";
rail.setAttribute("aria-label", "فهرس أقسام الصفحة");
var toggleBtn = document.createElement("button");
toggleBtn.type = "button";
toggleBtn.className = "v2-rail-btn";
toggleBtn.title = "طي أو فتح شريط الأقسام";
toggleBtn.setAttribute("aria-label", "طي أو فتح شريط الأقسام");
toggleBtn.innerHTML = '<i class="fas fa-compass"></i>';
toggleBtn.addEventListener("click", function () {
rail.classList.toggle("is-collapsed");
});
var listWrap = document.createElement("div");
listWrap.className = "v2-rail-list";
var linkMap = {};
activeList.forEach(function (s) {
var a = document.createElement("a");
a.href = "#" + s.id;
a.className = "v2-rail-item";
a.setAttribute("data-label", s.label);
a.setAttribute("aria-label", s.label);
a.textContent = s.code;
a.addEventListener("click", function (ev) {
var t = document.getElementById(s.id);
if (t) {
ev.preventDefault();
t.scrollIntoView({ behavior: "smooth", block: "start" });
}
});
linkMap[s.id] = a;
listWrap.appendChild(a);
});
var themeBtn = document.createElement("button");
themeBtn.type = "button";
themeBtn.id = "v2RailThemeBtn";
themeBtn.className = "v2-rail-btn v2-rail-theme";
themeBtn.setAttribute("aria-label", "تبديل الوضع الليلي أو النهاري");
themeBtn.addEventListener("click", function () {
var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
document.documentElement.setAttribute("data-theme", next);
localStorage.setItem(THEME_KEY, next);
var metaTheme = document.querySelector('meta[name="theme-color"]');
if (metaTheme) metaTheme.setAttribute("content", next === "dark" ? "#070c22" : "#f5eddc");
syncThemeIcons(next);
var mainOrb = document.getElementById("themeOrb");
if (mainOrb) {
mainOrb.innerHTML = next === "dark"
? '<i class="fas fa-moon" style="color:var(--v2-gold)"></i>'
: '<i class="fas fa-sun" style="color:#d99a1b"></i>';
}
});
rail.appendChild(toggleBtn);
rail.appendChild(listWrap);
rail.appendChild(themeBtn);
document.body.appendChild(rail);
if ("IntersectionObserver" in window) {
var io = new IntersectionObserver(function (entries) {
entries.forEach(function (e) {
if (!e.isIntersecting) return;
Object.keys(linkMap).forEach(function (k) { linkMap[k].classList.remove("is-active"); });
if (linkMap[e.target.id]) linkMap[e.target.id].classList.add("is-active");
});
}, { rootMargin: "-42% 0px -50% 0px" });
activeList.forEach(function (s) { io.observe(document.getElementById(s.id)); });
}
}
function pickNotifIcon(badge) {
var b = String(badge || "");
if (b.indexOf("امتحان") !== -1 || b.indexOf("اختبر") !== -1) return "fa-clipboard-check";
if (b.indexOf("دورة") !== -1 || b.indexOf("2027") !== -1) return "fa-graduation-cap";
if (b.indexOf("تراكم") !== -1) return "fa-calendar-check";
if (b.indexOf("دوري") !== -1) return "fa-trophy";
return "fa-bolt";
}
function initNotificationsAndPWA() {
var prefix = getRootPrefix();
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.protocol === "http:")) {
navigator.serviceWorker.register(prefix + "sw.js").catch(function () {});
}
if (document.querySelector(".sticky-mobile-enroll")) {
document.body.classList.add("has-sticky-enroll");
}
var actions = document.querySelector(".holo-actions");
if (!actions || document.getElementById("v2NotifBell")) return;
var bellWrap = document.createElement("div");
bellWrap.className = "v2-notif-wrap";
var bellBtn = document.createElement("button");
bellBtn.type = "button";
bellBtn.id = "v2NotifBell";
bellBtn.className = "theme-toggle-orb v2-notif-btn";
bellBtn.setAttribute("aria-label", "إشعارات الامتحانات والمحاضرات");
bellBtn.setAttribute("aria-expanded", "false");
bellBtn.title = "إشعارات الامتحانات والمحاضرات";
var seen = localStorage.getItem(NOTIF_SEEN_KEY) === "1";
bellBtn.innerHTML = '<i class="fas fa-bell"></i>' + (seen ? "" : '<span class="v2-notif-dot"></span>');
var panel = document.createElement("div");
panel.className = "v2-notif-panel";
panel.id = "v2NotifPanel";
panel.setAttribute("role", "dialog");
panel.setAttribute("aria-label", "إشعارات المنصة");
panel.hidden = true;
var alerts = [
{ badge: "امتحان أسبوعي", title: "دوري الأوائل — التحدي الأسبوعي متاح الآن لجميع المحافظات", link: prefix + "platform.html#league" },
{ badge: "اختبر نفسك", title: "بنك الامتحانات الإلكترونية للفصول التسعة (2013 - 2026)", link: prefix + "platform.html#quiz" },
{ badge: "دورة 2027", title: "التسجيل مفتوح في الدورة الإلكترونية دفعة 2027", link: prefix + "enroll.html" },
{ badge: "معالج التراكمات", title: "رتّب جدولك الدراسي اليومي وتخلص من التراكمات", link: prefix + "platform.html#backlog" }
];
try {
var liveSd = window.__DEFAULT_SITE_DATA__ || {};
if (sessionStorage.getItem("rp_admin_active") === "1" && localStorage.getItem("royal_physics_admin_draft_v1")) {
liveSd = JSON.parse(localStorage.getItem("royal_physics_admin_draft_v1")) || liveSd;
} else if (localStorage.getItem("royal_physics_published_cache_v1")) {
var pc = JSON.parse(localStorage.getItem("royal_physics_published_cache_v1"));
if (pc && pc.data) liveSd = pc.data;
}
if (Array.isArray(liveSd.notifications) && liveSd.notifications.length) {
alerts = liveSd.notifications.map(function (n) {
var lnk = String(n.link || "index.html");
if (!/^https?:\/\//i.test(lnk) && !lnk.startsWith("#")) lnk = prefix + lnk.replace(/^\.?\//, "");
return { badge: n.badge || "تنبيه", title: n.title || "", link: lnk };
});
}
} catch (e) {}
var shownAlerts = alerts.slice(0, 5);
var listHtml = shownAlerts.map(function (a) {
var ic = pickNotifIcon(a.badge);
return (
'<a class="v2-notif-item" href="' + esc(a.link) + '">' +
'<span class="v2-notif-ic"><i class="fas ' + ic + '"></i></span>' +
'<span class="v2-notif-body">' +
'<span class="v2-notif-tag">' + esc(a.badge) + '</span>' +
'<strong>' + esc(a.title) + '</strong>' +
'</span>' +
'<i class="fas fa-chevron-left v2-notif-arr" aria-hidden="true"></i>' +
'</a>'
);
}).join("");
panel.innerHTML =
'<div class="v2-notif-head">' +
'<div class="v2-notif-head-title">' +
'<span class="v2-notif-bell-ic"><i class="fas fa-bell"></i></span>' +
'<div><strong>إشعارات المنصة</strong><span>' + shownAlerts.length + ' تنبيهات دراسية نشطة</span></div>' +
'</div>' +
'<button type="button" class="v2-notif-close" id="v2NotifCloseBtn" aria-label="إغلاق الإشعارات"><i class="fas fa-times"></i></button>' +
'</div>' +
'<div class="v2-notif-list">' + listHtml + '</div>' +
'<div class="v2-notif-foot">' +
'<button type="button" class="v2-notif-act" id="v2EnablePushBtn"><i class="fas fa-bell"></i> <span>تفعيل التنبيهات</span></button>' +
'<button type="button" class="v2-notif-act v2-pwa-btn" id="v2InstallAppBtn" data-pwa-install><i class="fas fa-mobile-alt"></i> <span>تثبيت التطبيق</span></button>' +
'</div>' +
'<div class="v2-notif-msg" id="v2NotifMsg" hidden></div>';
bellWrap.appendChild(bellBtn);
actions.insertBefore(bellWrap, actions.firstChild);
document.body.appendChild(panel);
function positionNotifPanel() {
if (panel.hidden) return;
var vw = window.innerWidth || document.documentElement.clientWidth || 375;
var navEl = document.querySelector(".holo-nav");
var navRect = navEl ? navEl.getBoundingClientRect() : null;
var bellRect = bellBtn.getBoundingClientRect();
var topPos = Math.max(62, Math.round((navRect ? navRect.bottom : bellRect.bottom) + 10));
if (vw <= 640) {
panel.style.top = topPos + "px";
panel.style.left = "12px";
panel.style.right = "12px";
panel.style.width = "auto";
} else {
var panelW = Math.min(370, vw - 28);
var desiredLeft = Math.round(bellRect.left);
var clampedLeft = Math.max(14, Math.min(vw - panelW - 14, desiredLeft));
panel.style.top = topPos + "px";
panel.style.width = panelW + "px";
panel.style.left = clampedLeft + "px";
panel.style.right = "auto";
}
}
function closeNotifPanel() {
if (panel.hidden) return;
panel.hidden = true;
bellBtn.setAttribute("aria-expanded", "false");
bellBtn.classList.remove("is-open");
}
function openNotifPanel() {
var drawer = document.getElementById("mobileNavDrawer");
var menuBtn = document.getElementById("mobileMenuBtn");
if (drawer && !drawer.hidden) {
drawer.hidden = true;
if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
}
var einDrawer = document.getElementById("v2EinsteinDrawer");
if (einDrawer && !einDrawer.hidden) einDrawer.hidden = true;
panel.hidden = false;
bellBtn.setAttribute("aria-expanded", "true");
bellBtn.classList.add("is-open");
positionNotifPanel();
localStorage.setItem(NOTIF_SEEN_KEY, "1");
var dot = bellBtn.querySelector(".v2-notif-dot");
if (dot) dot.remove();
}
bellBtn.addEventListener("click", function (ev) {
ev.stopPropagation();
if (panel.hidden) openNotifPanel();
else closeNotifPanel();
});
panel.querySelector("#v2NotifCloseBtn").addEventListener("click", function (ev) {
ev.stopPropagation();
closeNotifPanel();
});
panel.querySelectorAll(".v2-notif-item").forEach(function (a) {
a.addEventListener("click", function () { closeNotifPanel(); });
});
var mobileMenuBtn = document.getElementById("mobileMenuBtn");
if (mobileMenuBtn) {
mobileMenuBtn.addEventListener("click", function () { closeNotifPanel(); });
}
document.addEventListener("click", function (ev) {
if (!panel.hidden && !panel.contains(ev.target) && !bellWrap.contains(ev.target)) {
closeNotifPanel();
}
});
document.addEventListener("keydown", function (ev) {
if (ev.key === "Escape") closeNotifPanel();
});
window.addEventListener("resize", positionNotifPanel, { passive: true });
window.addEventListener("scroll", function () {
if (!panel.hidden) positionNotifPanel();
}, { passive: true });
var pushBtn = panel.querySelector("#v2EnablePushBtn");
var installBtn = panel.querySelector("#v2InstallAppBtn");
var msgBox = panel.querySelector("#v2NotifMsg");
function showMsg(txt) {
if (!msgBox) return;
msgBox.textContent = txt;
msgBox.hidden = false;
}
if (pushBtn) {
pushBtn.addEventListener("click", function () {
if (!("Notification" in window)) {
showMsg("المتصفح الحالي لا يدعم إشعارات النظام المباشرة، ستصلك جميع التنبيهات هنا داخل الجرس.");
return;
}
Notification.requestPermission().then(function (perm) {
if (perm === "granted") {
showMsg("✅ ستصلك تنبيهات الامتحانات والمحاضرات الجديدة أولاً بأول.");
try {
new Notification("بوابة أوائل العراق", { body: "ستصلك تنبيهات الامتحانات والمحاضرات الجديدة أولاً بأول." });
} catch (e) {}
} else {
showMsg("يمكنك السماح بالإشعارات من إعدادات المتصفح في أي وقت.");
}
});
});
}
if (installBtn) {
installBtn.addEventListener("click", function () {
if (deferredInstallPrompt) {
deferredInstallPrompt.prompt();
deferredInstallPrompt.userChoice.then(function () { deferredInstallPrompt = null; });
} else {
showMsg("📲 لتثبيت المنصة كتطبيق: من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية / Install App».");
}
});
}
}
document.addEventListener("DOMContentLoaded", function () {
var mode = applySavedTheme();
initScrollProgress();
initSectionRail();
initNotificationsAndPWA();
syncThemeIcons(mode);
var orb = document.getElementById("themeOrb");
if (orb) {
orb.addEventListener("click", function () {
setTimeout(function () {
var cur = document.documentElement.getAttribute("data-theme") || "light";
var metaTheme = document.querySelector('meta[name="theme-color"]');
if (metaTheme) metaTheme.setAttribute("content", cur === "dark" ? "#070c22" : "#f5eddc");
syncThemeIcons(cur);
}, 0);
});
}
});
})();
