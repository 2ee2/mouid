(function () {
  "use strict";

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function safeHttp(url, fallback) {
    const raw = String(url || "").trim();
    if (/^https?:\/\//i.test(raw)) return raw;
    return fallback || "https://www.dar-almashreq.org";
  }

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .trim();
  }

  function renderBookstoreMount(root) {
    const data = (window.__RP_SITE__ && typeof window.__RP_SITE__.getData === "function"
      ? window.__RP_SITE__.getData()
      : window.__DEFAULT_SITE_DATA__) || {};
    const cfg = data.bookstores;
    if (!cfg || !Array.isArray(cfg.stores)) return;

    const eyebrowEl = document.getElementById("bookstoresEyebrow");
    const titleEl = document.getElementById("bookstoresTitle");
    const subEl = document.getElementById("bookstoresSubtitle");
    if (eyebrowEl && cfg.eyebrow) eyebrowEl.textContent = cfg.eyebrow;
    if (titleEl && cfg.title) titleEl.textContent = cfg.title;
    if (subEl && cfg.subtitle) subEl.textContent = cfg.subtitle;

    root.innerHTML = "";

    // Publisher & Official Order Ribbon
    const pubBar = el("div", "publisher-showcase-bar");
    const pubInfo = el("div", "publisher-info");
    const pubBadge = el("span", "publisher-pill");
    pubBadge.appendChild(el("i", "fas fa-print"));
    pubBadge.appendChild(document.createTextNode(" الناشر والموزّع الرسمي: " + (cfg.publisherName || "مطبعة دار المشرق")));
    pubInfo.appendChild(pubBadge);

    const bookletsLine = el("div", "booklets-chips");
    (cfg.booklets || []).forEach(function (b) {
      bookletsLine.appendChild(el("span", "booklet-chip", b));
    });
    pubInfo.appendChild(bookletsLine);

    const pubActions = el("div", "publisher-actions");
    const waHref = "https://wa.me/" + String(cfg.whatsappDelivery || "9647744888822").replace(/[^0-9]/g, "");
    const waBtn = el("a", "btn-quantum-pulse");
    waBtn.href = waHref;
    waBtn.target = "_blank";
    waBtn.rel = "noopener noreferrer";
    waBtn.appendChild(el("i", "fab fa-whatsapp"));
    waBtn.appendChild(el("span", "", "توصيل دار المشرق: "));
    const waNum = el("span", "", cfg.whatsappDisplay || "0774 488 8822");
    waNum.dir = "ltr";
    waNum.style.unicodeBidi = "isolate";
    waBtn.appendChild(waNum);

    const tgBtn = el("a", "btn-glass-holo");
    tgBtn.href = safeHttp(cfg.telegramPartnerUrl, "https://t.me/sham1lib");
    tgBtn.target = "_blank";
    tgBtn.rel = "noopener noreferrer";
    tgBtn.appendChild(el("i", "fab fa-telegram-plane"));
    tgBtn.appendChild(el("span", "", cfg.telegramPartnerName || "مكتبة الشام"));

    const portalBtn = el("a", "btn-glass-holo");
    portalBtn.href = safeHttp(cfg.publisherUrl, "https://www.dar-almashreq.org");
    portalBtn.target = "_blank";
    portalBtn.rel = "noopener noreferrer";
    portalBtn.appendChild(el("i", "fas fa-map-marked-alt"));
    portalBtn.appendChild(el("span", "", "دليل الـ 194 مكتبة"));

    pubActions.appendChild(waBtn);
    pubActions.appendChild(tgBtn);
    pubActions.appendChild(portalBtn);
    pubBar.appendChild(pubInfo);
    pubBar.appendChild(pubActions);
    root.appendChild(pubBar);

    // Search + Governorate Filters
    const controlsWrap = el("div", "bookstores-controls");
    const searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.className = "search-input bookstore-search-input";
    searchInput.placeholder = "ابحث باسم المكتبة، المنطقة (المنصور، الحلة، العشار...)، أو الرقم...";
    searchInput.setAttribute("aria-label", "ابحث عن مركز بيع ملازم الأستاذ مؤيد سليم الزيدي");
    controlsWrap.appendChild(searchInput);

    const govs = ["الكل"];
    cfg.stores.forEach(function (s) {
      if (s.gov && govs.indexOf(s.gov) === -1) govs.push(s.gov);
    });

    const filterRow = el("div", "gov-filter-bar");
    let activeGov = "الكل";

    const grid = el("div", "bookstores-grid");

    function renderGrid() {
      const q = normalizeText(searchInput.value);
      grid.innerHTML = "";
      const filtered = cfg.stores.filter(function (s) {
        if (activeGov !== "الكل" && s.gov !== activeGov) return false;
        if (!q) return true;
        return normalizeText([s.gov, s.area, s.name, s.address, s.phone].join(" ")).includes(q);
      });

      if (filtered.length === 0) {
        const empty = el("div", "updates-empty", "لا توجد مكتبة مطابقة لبحثك. جرّب اختيار 'الكل' أو تواصل مع توصيل دار المشرق: " + (cfg.whatsappDisplay || "0774 488 8822"));
        grid.appendChild(empty);
        return;
      }

      filtered.forEach(function (s) {
        const card = el("article", "bookstore-card");

        const top = el("div", "bookstore-top");
        top.appendChild(el("span", "bookstore-gov-badge", s.gov || ""));
        top.appendChild(el("span", "bookstore-area-tag", s.area || ""));
        card.appendChild(top);

        const body = el("div");
        body.appendChild(el("h3", "", s.name || ""));
        const addr = el("p", "bookstore-addr");
        addr.appendChild(el("i", "fas fa-map-pin"));
        addr.appendChild(document.createTextNode(" " + (s.address || "")));
        body.appendChild(addr);
        card.appendChild(body);

        const foot = el("div", "bookstore-foot");
        if (s.phone) {
          const telA = el("a", "bookstore-phone-btn");
          telA.href = "tel:" + String(s.phone).replace(/[^0-9+]/g, "");
          telA.appendChild(el("i", "fas fa-phone-alt"));
          telA.appendChild(el("span", "", s.phone));
          foot.appendChild(telA);
        } else {
          foot.appendChild(el("span", "bookstore-verified-note", "وكيل دار المشرق المعتمد"));
        }

        if (s.url) {
          const extA = el("a", "btn-open-chap");
          extA.href = safeHttp(s.url);
          extA.target = "_blank";
          extA.rel = "noopener noreferrer";
          extA.appendChild(el("span", "", "فتح الموقع"));
          extA.appendChild(document.createTextNode(" "));
          extA.appendChild(el("i", "fas fa-external-link-alt"));
          foot.appendChild(extA);
        }
        card.appendChild(foot);
        grid.appendChild(card);
      });
    }

    govs.forEach(function (gov) {
      const btn = el("button", "gov-filter-btn" + (gov === activeGov ? " active" : ""), gov);
      btn.type = "button";
      btn.addEventListener("click", function () {
        activeGov = gov;
        filterRow.querySelectorAll(".gov-filter-btn").forEach(function (b) {
          b.classList.toggle("active", b.textContent === gov);
        });
        renderGrid();
      });
      filterRow.appendChild(btn);
    });

    searchInput.addEventListener("input", renderGrid);
    controlsWrap.appendChild(filterRow);
    root.appendChild(controlsWrap);
    root.appendChild(grid);
    renderGrid();
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-bookstores-root]").forEach(renderBookstoreMount);
  });

  window.__RP_RENDER_BOOKSTORES__ = function () {
    document.querySelectorAll("[data-bookstores-root]").forEach(renderBookstoreMount);
  };
})();
