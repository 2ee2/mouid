(function () {
  "use strict";

  // 1. Sync Day/Night default immediately (Light Graph Paper default, Dark Blueprint optional)
  var THEME_KEY = "quantum_theme_v3";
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
      orb.title = mode === "dark" ? "الوضع النهاري (دفتر الفيزياء)" : "الوضع الليلي (السبورة الكحلية)";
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
    // Only render on pages with multiple anchored sections (like index.html)
    var candidateSections = [
      { id: "home", code: "★", label: "الرئيسية" },
      { id: "updates", code: "01", label: "التبليغات" },
      { id: "about", code: "02", label: "السيرة الذاتية" },
      { id: "channel", code: "03", label: "يوتيوب" },
      { id: "lab", code: "04", label: "المعمل 3D" },
      { id: "matrix", code: "05", label: "الفصول التسعة" },
      { id: "bookstores", code: "06", label: "مراكز الملازم" },
      { id: "legends", code: "07", label: "أبطال المنهج" },
      { id: "roadmap", code: "08", label: "خارطة الطريق" },
      { id: "vip", code: "09", label: "الدورة الإلكترونية" },
      { id: "fame", code: "10", label: "آراء الطلبة" }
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

  document.addEventListener("DOMContentLoaded", function () {
    var mode = applySavedTheme();
    initScrollProgress();
    initSectionRail();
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
