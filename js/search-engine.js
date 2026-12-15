(function () {
  "use strict";

  function normalizeArabic(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/\s+/g, " ")
      .trim();
  }

  function createCard(item) {
    const card = document.createElement("article");
    card.className = "search-result-card";

    const top = document.createElement("div");
    const badge = document.createElement("span");
    badge.className = "search-type-badge";
    badge.textContent = item.typeLabel || item.type || "مرجع";
    top.appendChild(badge);

    if (item.chapterTitle) {
      const ch = document.createElement("div");
      ch.style.fontSize = "0.78rem";
      ch.style.fontWeight = "800";
      ch.style.color = "var(--neon-cyan)";
      ch.style.marginTop = "8px";
      ch.textContent = item.chapterTitle;
      top.appendChild(ch);
    }

    const h3 = document.createElement("h3");
    h3.style.margin = "8px 0";
    h3.textContent = item.title || "";
    top.appendChild(h3);

    if (item.formula) {
      const f = document.createElement("div");
      f.className = "law-formula";
      f.style.margin = "8px 0";
      f.style.fontSize = "0.9rem";
      f.textContent = item.formula;
      top.appendChild(f);
    }

    const p = document.createElement("p");
    p.style.fontSize = "0.9rem";
    p.style.color = "var(--text-dim)";
    p.style.lineHeight = "1.75";
    p.textContent = item.snippet || "";
    top.appendChild(p);

    card.appendChild(top);

    if (item.url) {
      const foot = document.createElement("div");
      foot.style.paddingTop = "10px";
      foot.style.borderTop = "1px solid var(--border-subtle)";
      const a = document.createElement("a");
      a.className = "btn-open-chap";
      a.href = item.url;
      a.textContent = "فتح الصفحة ";
      const ic = document.createElement("i");
      ic.className = "fas fa-arrow-left";
      a.appendChild(ic);
      foot.appendChild(a);
      card.appendChild(foot);
    }

    return card;
  }

  document.addEventListener("DOMContentLoaded", function () {
    const input = document.getElementById("siteSearchInput");
    const typeSel = document.getElementById("siteSearchType");
    const chapSel = document.getElementById("siteSearchChapter");
    const grid = document.getElementById("siteSearchGrid");
    const stats = document.getElementById("siteSearchStats");
    if (!input || !grid) return;

    const indexData = Array.isArray(window.__SEARCH_INDEX__) ? window.__SEARCH_INDEX__ : [];

    const params = new URLSearchParams(window.location.search);
    if (params.get("q")) input.value = params.get("q");
    if (params.get("type") && typeSel) typeSel.value = params.get("type");
    if (params.get("ch") && chapSel) chapSel.value = params.get("ch");

    function runSearch() {
      const rawQ = input.value.trim();
      const normQ = normalizeArabic(rawQ);
      const terms = normQ ? normQ.split(" ").filter(Boolean) : [];
      const typeFilter = typeSel ? typeSel.value : "all";
      const chapFilter = chapSel ? chapSel.value : "all";

      const matches = indexData.filter(function (item) {
        if (typeFilter !== "all" && item.type !== typeFilter) return false;
        if (chapFilter !== "all" && item.chapterId !== chapFilter) return false;
        if (terms.length === 0) return true;
        const hay = normalizeArabic(
          [item.title, item.snippet, item.formula, item.chapterTitle, item.keywords].join(" ")
        );
        return terms.every(function (t) { return hay.includes(t); });
      });

      grid.innerHTML = "";
      if (stats) {
        stats.textContent = rawQ
          ? `عُثر على ${matches.length} نتيجة مطابقة لـ "${rawQ}"`
          : `عرض ${matches.length} مرجعاً عبر الفصول التسعة والمحاضرات والقوانين والوزاريات`;
      }

      if (matches.length === 0) {
        const empty = document.createElement("div");
        empty.className = "updates-empty";
        empty.textContent = "لم يتم العثور على نتائج مطابقة. جرّب كلمات أبسط مثل: المتسعات، فاراداي، الرنين، النسبية، أو قانون.";
        grid.appendChild(empty);
        return;
      }

      matches.slice(0, 80).forEach(function (item) {
        grid.appendChild(createCard(item));
      });
    }

    input.addEventListener("input", runSearch);
    if (typeSel) typeSel.addEventListener("change", runSearch);
    if (chapSel) chapSel.addEventListener("change", runSearch);
    runSearch();
  });
})();
