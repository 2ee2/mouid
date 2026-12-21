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
    return /^https?:\/\//i.test(raw) ? raw : (fallback || "https://www.youtube.com/@Mouid92");
  }

  function getSiteData() {
    if (window.__RP_SITE__ && typeof window.__RP_SITE__.getData === "function") {
      return window.__RP_SITE__.getData();
    }
    return window.__DEFAULT_SITE_DATA__ || {};
  }

  function createYoutubeEmbed(videoId, title) {
    const iframe = document.createElement("iframe");
    iframe.src = "https://www.youtube.com/embed/" + encodeURIComponent(videoId) + "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
    iframe.title = title || "فيديو يوتيوب";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    return iframe;
  }

  // =========================================================
  // 1. Royal Graduation Galas Theater & Filter Grid
  // =========================================================
  function renderGalas(root) {
    const data = getSiteData();
    const cfg = data.galas;
    if (!cfg || !Array.isArray(cfg.items) || cfg.items.length === 0) return;

    const ey = document.getElementById("galasEyebrow");
    const ti = document.getElementById("galasTitle");
    const su = document.getElementById("galasSubtitle");
    if (ey && cfg.eyebrow) ey.textContent = cfg.eyebrow;
    if (ti && cfg.title) ti.textContent = cfg.title;
    if (su && cfg.subtitle) su.textContent = cfg.subtitle;

    root.innerHTML = "";

    let currentVideo = cfg.items[0];
    let activeCat = "الكل";

    // Theater Stage (Cinema Frame)
    const stage = el("div", "gala-cinema-stage");
    const screenWrap = el("div", "gala-cinema-screen");
    const nowTitle = el("div", "gala-cinema-caption");

    function loadStagePreview(item, autoplay) {
      currentVideo = item;
      screenWrap.innerHTML = "";
      nowTitle.innerHTML = "";

      const tagSpan = el("span", "gala-tag-pill", item.tag || "");
      const titleH = el("strong", "", item.title || "");
      const extBtn = el("a", "btn-course-yt", "");
      extBtn.href = safeHttp(item.url);
      extBtn.target = "_blank";
      extBtn.rel = "noopener noreferrer";
      extBtn.appendChild(el("i", "fab fa-youtube"));
      extBtn.appendChild(document.createTextNode(" فتح في يوتيوب"));
      nowTitle.appendChild(tagSpan);
      nowTitle.appendChild(titleH);
      nowTitle.appendChild(extBtn);

      if (autoplay && /^[A-Za-z0-9_-]{6,20}$/.test(item.videoId || "")) {
        screenWrap.appendChild(createYoutubeEmbed(item.videoId, item.title || "حفل تخرج أوائل العراق"));
        if (window.location.protocol === "file:") {
          const note = el("div", "gala-file-notice", "ملاحظة: متصفحك يفتح الملف محلياً (file://)؛ لتشغيل يوتيوب داخل المسرح ارفع الموقع على GitHub Pages أو افتحه عبر رابط https/http.");
          screenWrap.appendChild(note);
        }
      } else {
        const poster = el("div", "gala-cinema-poster");
        const img = document.createElement("img");
        img.src = "https://i.ytimg.com/vi/" + encodeURIComponent(item.videoId || "") + "/hqdefault.jpg";
        img.alt = item.title || "حفل تخرج أوائل العراق";
        img.loading = "lazy";
        img.width = 480;
        img.height = 360;

        const playBtn = document.createElement("button");
        playBtn.type = "button";
        playBtn.className = "gala-play-orb";
        playBtn.setAttribute("aria-label", "تشغيل الفيديو: " + (item.title || ""));
        playBtn.appendChild(el("i", "fas fa-play"));
        playBtn.addEventListener("click", function () { loadStagePreview(item, true); });

        poster.appendChild(img);
        poster.appendChild(playBtn);
        screenWrap.appendChild(poster);
      }
    }

    stage.appendChild(screenWrap);
    stage.appendChild(nowTitle);
    root.appendChild(stage);

    // Filter Pills
    const cats = ["الكل"];
    cfg.items.forEach(function (it) {
      if (it.category && cats.indexOf(it.category) === -1) cats.push(it.category);
    });
    const filterBar = el("div", "gov-filter-bar");
    filterBar.style.justifyContent = "center";
    filterBar.style.margin = "24px 0 20px";

    const grid = el("div", "galas-grid");

    function renderCards() {
      grid.innerHTML = "";
      const list = cfg.items.filter(function (it) {
        return activeCat === "الكل" || it.category === activeCat;
      });
      list.forEach(function (item) {
        const card = el("article", "gala-card" + (currentVideo && currentVideo.id === item.id ? " is-playing" : ""));

        const thumbBox = el("div", "gala-thumb-box");
        const img = document.createElement("img");
        img.src = "https://i.ytimg.com/vi/" + encodeURIComponent(item.videoId || "") + "/hqdefault.jpg";
        img.alt = item.title || "";
        img.loading = "lazy";
        img.width = 480;
        img.height = 360;
        thumbBox.appendChild(img);
        thumbBox.appendChild(el("span", "gala-tag-pill overlay", item.tag || ""));

        const playChip = el("span", "gala-card-play");
        playChip.appendChild(el("i", "fas fa-play"));
        thumbBox.appendChild(playChip);
        thumbBox.style.cursor = "pointer";
        thumbBox.setAttribute("role", "button");
        thumbBox.setAttribute("tabindex", "0");
        thumbBox.setAttribute("aria-label", "تشغيل " + (item.title || ""));
        const playThis = function () {
          loadStagePreview(item, true);
          renderCards();
          stage.scrollIntoView({ behavior: "smooth", block: "nearest" });
        };
        thumbBox.addEventListener("click", playThis);
        thumbBox.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); playThis(); }
        });

        const body = el("div", "gala-card-body");
        body.appendChild(el("h3", "", item.title || ""));

        const foot = el("div", "gala-card-foot");
        const watchBtn = el("button", "btn-open-chap", "");
        watchBtn.type = "button";
        watchBtn.appendChild(el("i", "fas fa-play-circle"));
        watchBtn.appendChild(document.createTextNode(" تشغيل بالمسرح"));
        watchBtn.addEventListener("click", function () {
          loadStagePreview(item, true);
          renderCards();
          stage.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });

        const ytA = el("a", "btn-course-yt");
        ytA.href = safeHttp(item.url);
        ytA.target = "_blank";
        ytA.rel = "noopener noreferrer";
        ytA.appendChild(el("i", "fab fa-youtube"));
        ytA.appendChild(document.createTextNode(" يوتيوب"));

        foot.appendChild(watchBtn);
        foot.appendChild(ytA);
        body.appendChild(foot);

        card.appendChild(thumbBox);
        card.appendChild(body);
        grid.appendChild(card);
      });
    }

    cats.forEach(function (c) {
      const b = el("button", "gov-filter-btn" + (c === activeCat ? " active" : ""), c);
      b.type = "button";
      b.addEventListener("click", function () {
        activeCat = c;
        filterBar.querySelectorAll(".gov-filter-btn").forEach(function (x) {
          x.classList.toggle("active", x.textContent === c);
        });
        renderCards();
      });
      filterBar.appendChild(b);
    });

    root.appendChild(filterBar);
    root.appendChild(grid);

    loadStagePreview(cfg.items[0], false);
    renderCards();
  }

  // =========================================================
  // 2. Historical Milestones, Documentary Articles & Instagram
  // =========================================================
  function renderHonors(root) {
    const data = getSiteData();
    const h = data.honors;
    if (!h) return;

    const ey = document.getElementById("honorsEyebrow");
    const ti = document.getElementById("honorsTitle");
    const su = document.getElementById("honorsSubtitle");
    if (ey && h.eyebrow) ey.textContent = h.eyebrow;
    if (ti && h.title) ti.textContent = h.title;
    if (su && h.subtitle) su.textContent = h.subtitle;

    root.innerHTML = "";

    // Shorts Grid (Finnish Ambassador + 3D Iraq First)
    if (Array.isArray(h.shorts) && h.shorts.length) {
      const shortsGrid = el("div", "honors-shorts-grid");
      h.shorts.forEach(function (sh) {
        const card = el("article", "honor-short-card");
        const media = el("div", "honor-short-media");
        const img = document.createElement("img");
        img.src = "https://i.ytimg.com/vi/" + encodeURIComponent(sh.videoId || "") + "/hqdefault.jpg";
        img.alt = sh.title || "";
        img.loading = "lazy";
        img.width = 480;
        img.height = 360;
        media.appendChild(img);
        media.appendChild(el("span", "gala-tag-pill overlay", sh.badge || ""));

        const playBtn = document.createElement("button");
        playBtn.type = "button";
        playBtn.className = "gala-play-orb small";
        playBtn.setAttribute("aria-label", "تشغيل الفيديو: " + (sh.title || ""));
        playBtn.appendChild(el("i", "fas fa-play"));
        playBtn.addEventListener("click", function () {
          media.innerHTML = "";
          if (/^[A-Za-z0-9_-]{6,20}$/.test(sh.videoId || "")) {
            media.appendChild(createYoutubeEmbed(sh.videoId, sh.title || ""));
          }
        });
        media.appendChild(playBtn);

        const body = el("div", "honor-short-body");
        body.appendChild(el("h3", "", sh.title || ""));
        const a = el("a", "btn-course-yt");
        a.href = safeHttp(sh.url);
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.appendChild(el("i", "fab fa-youtube"));
        a.appendChild(document.createTextNode(" مشاهدة على YouTube Shorts"));
        body.appendChild(a);

        card.appendChild(media);
        card.appendChild(body);
        shortsGrid.appendChild(card);
      });
      root.appendChild(shortsGrid);
    }

    // Documentary Articles (2 Uploaded Images -> Chinese Delegation & International Physics Union)
    if (Array.isArray(h.articles) && h.articles.length) {
      const docsGrid = el("div", "docs-articles-grid");
      h.articles.forEach(function (art) {
        const card = el("article", "doc-article-card");
        const imgBox = el("div", "doc-article-img");
        const img = document.createElement("img");
        img.src = art.image || "";
        img.alt = art.title || "";
        img.loading = "lazy";
        imgBox.appendChild(img);

        const info = el("div", "doc-article-info");
        const metaRow = el("div", "bookstore-top");
        metaRow.appendChild(el("span", "bookstore-gov-badge", art.badge || ""));
        metaRow.appendChild(el("span", "bookstore-area-tag", art.date || ""));
        info.appendChild(metaRow);
        info.appendChild(el("h3", "", art.title || ""));
        info.appendChild(el("p", "", art.summary || ""));

        const a = el("a", "btn-open-chap");
        a.href = art.url || "about.html";
        a.appendChild(document.createTextNode("قراءة المقال الوثائقي الكامل "));
        a.appendChild(el("i", "fas fa-arrow-left"));
        info.appendChild(a);

        card.appendChild(imgBox);
        card.appendChild(info);
        docsGrid.appendChild(card);
      });
      root.appendChild(docsGrid);
    }

    // 9 Documented Historical Milestones Gallery (2017 - 2020)
    if (Array.isArray(h.milestones) && h.milestones.length) {
      const mWrap = el("div", "milestones-archive-wrap");
      const mHead = el("div", "ig-showcase-head");
      const mTitle = el("h3", "");
      mTitle.appendChild(el("i", "fas fa-medal"));
      mTitle.appendChild(document.createTextNode(" السجل التوثيقي المصوّر للإنجازات (2017 – 2020)"));
      mHead.appendChild(mTitle);
      mWrap.appendChild(mHead);

      const mFilterBar = el("div", "gov-filter-bar");
      mFilterBar.style.justifyContent = "center";
      mFilterBar.style.marginBottom = "20px";
      const mYears = ["الكل", "2017", "2018", "2019", "2020"];
      let activeMYear = "الكل";

      const mGrid = el("div", "milestones-gallery-grid");
      let activeMilestoneIdx = 0;

      function openLightbox(ms, startImgIdx) {
        const list = h.milestones || [];
        const foundIdx = list.indexOf(ms);
        if (foundIdx !== -1) activeMilestoneIdx = foundIdx;
        const imgs = Array.isArray(ms.images) ? ms.images : [];
        let lb = document.getElementById("rpArchiveLightbox");
        if (!lb) {
          lb = el("div", "rp-lightbox");
          lb.id = "rpArchiveLightbox";
          const inner = el("div", "rp-lightbox-inner rp-reader-modal");

          const topBar = el("div", "rp-reader-topbar");
          const topBadge = el("span", "rp-reader-crest");
          topBadge.id = "rpReaderCrest";
          const closeBtn = el("button", "rp-reader-close-btn", "× إغلاق");
          closeBtn.type = "button";
          closeBtn.setAttribute("aria-label", "إغلاق");
          topBar.appendChild(topBadge);
          topBar.appendChild(closeBtn);

          const layout = el("div", "rp-reader-layout");
          const textCol = el("div", "rp-reader-text");
          const meta = el("div", "rp-reader-meta");
          meta.id = "rpReaderMeta";
          const h3 = el("h3", "");
          h3.id = "rpReaderTitle";
          const descCard = el("div", "rp-reader-quote-box");
          const p = el("p", "rp-reader-desc");
          p.id = "rpReaderDesc";
          descCard.appendChild(p);

          const infoGrid = el("div", "rp-reader-info-grid");
          infoGrid.id = "rpReaderInfoGrid";

          const thumbs = el("div", "rp-reader-thumbs");
          thumbs.id = "rpReaderThumbs";

          const navRow = el("div", "rp-reader-nav");
          const prevBtn = el("button", "btn-glass-holo rp-nav-btn");
          prevBtn.type = "button";
          prevBtn.id = "rpReaderPrevBtn";
          prevBtn.innerHTML = "<i class=\"fas fa-arrow-right\"></i> السابق";
          const nextBtn = el("button", "btn-quantum-pulse rp-nav-btn");
          nextBtn.type = "button";
          nextBtn.id = "rpReaderNextBtn";
          nextBtn.innerHTML = "التالي <i class=\"fas fa-arrow-left\"></i>";
          navRow.appendChild(prevBtn);
          navRow.appendChild(nextBtn);

          textCol.appendChild(meta);
          textCol.appendChild(h3);
          textCol.appendChild(descCard);
          textCol.appendChild(infoGrid);
          textCol.appendChild(thumbs);
          textCol.appendChild(navRow);

          const imgCol = el("div", "rp-reader-media");
          const im = document.createElement("img");
          im.id = "rpLightboxImg";
          const fullA = el("a", "rp-reader-open-img");
          fullA.id = "rpReaderFullImg";
          fullA.target = "_blank";
          fullA.rel = "noopener noreferrer";
          fullA.innerHTML = "<i class=\"fas fa-expand-alt\"></i> فتح الوثيقة بالحجم الكامل";
          imgCol.appendChild(im);
          imgCol.appendChild(fullA);

          layout.appendChild(textCol);
          layout.appendChild(imgCol);

          closeBtn.addEventListener("click", function () { lb.hidden = true; });
          lb.addEventListener("click", function (ev) { if (ev.target === lb) lb.hidden = true; });
          prevBtn.addEventListener("click", function () {
            const arr = h.milestones || [];
            if (!arr.length) return;
            openLightbox(arr[(activeMilestoneIdx - 1 + arr.length) % arr.length], 0);
          });
          nextBtn.addEventListener("click", function () {
            const arr = h.milestones || [];
            if (!arr.length) return;
            openLightbox(arr[(activeMilestoneIdx + 1) % arr.length], 0);
          });

          inner.appendChild(topBar);
          inner.appendChild(layout);
          lb.appendChild(inner);
          document.body.appendChild(lb);
        }

        const imEl = document.getElementById("rpLightboxImg");
        const fullEl = document.getElementById("rpReaderFullImg");
        const crestEl = document.getElementById("rpReaderCrest");
        const metaEl = document.getElementById("rpReaderMeta");
        const titleEl = document.getElementById("rpReaderTitle");
        const descEl = document.getElementById("rpReaderDesc");
        const infoGridEl = document.getElementById("rpReaderInfoGrid");
        const thumbsEl = document.getElementById("rpReaderThumbs");

        const activeSrc = imgs[startImgIdx || 0] || "";
        imEl.src = activeSrc;
        imEl.alt = ms.title || "";
        fullEl.href = activeSrc;
        crestEl.textContent = "سجل الإنجازات الموثّق • وثيقة رقم " + String(ms.num || "").padStart(2, "0");

        metaEl.innerHTML = "";
        metaEl.appendChild(el("span", "bookstore-gov-badge", ms.badge || ""));
        metaEl.appendChild(el("span", "bookstore-area-tag", ms.year || ""));
        titleEl.textContent = ms.title || "";
        descEl.textContent = ms.description || "";

        infoGridEl.innerHTML = "";
        const c1 = el("div", "rp-reader-chip");
        c1.appendChild(el("span", "", "حالة التوثيق"));
        c1.appendChild(el("strong", "", "وثيقة أرشيفية معتمدة ✓"));
        const c2 = el("div", "rp-reader-chip");
        c2.appendChild(el("span", "", "التصنيف وسنة الحدث"));
        c2.appendChild(el("strong", "", (ms.badge || "") + " • " + (ms.year || "")));
        infoGridEl.appendChild(c1);
        infoGridEl.appendChild(c2);

        thumbsEl.innerHTML = "";
        if (imgs.length > 1) {
          imgs.forEach(function (s, idx) {
            const tb = el("button", "gov-filter-btn" + (idx === (startImgIdx || 0) ? " active" : ""), "صورة الوثيقة (" + (idx + 1) + ")");
            tb.type = "button";
            tb.addEventListener("click", function () {
              imEl.src = s;
              fullEl.href = s;
              thumbsEl.querySelectorAll("button").forEach(function (b, bi) {
                b.classList.toggle("active", bi === idx);
              });
            });
            thumbsEl.appendChild(tb);
          });
        }
        lb.hidden = false;
      }

      function renderMilestonesGrid() {
        mGrid.innerHTML = "";
        const filtered = h.milestones.filter(function (ms) {
          return activeMYear === "الكل" || String(ms.year || "").indexOf(activeMYear) !== -1;
        });
        filtered.forEach(function (ms) {
          const imgs = Array.isArray(ms.images) ? ms.images : [];
          const card = el("article", "milestone-doc-card" + (imgs.length > 1 ? " is-dual" : ""));

          const mediaBox = el("div", "milestone-doc-media" + (imgs.length > 1 ? " dual" : ""));
          imgs.forEach(function (src, idx) {
            const btn = el("button", "milestone-img-btn");
            btn.type = "button";
            btn.setAttribute("aria-label", "عرض التفاصيل والوثيقة: " + (ms.title || ""));
            const img = document.createElement("img");
            img.src = src;
            img.alt = (ms.title || "") + (imgs.length > 1 ? " (" + (idx + 1) + ")" : "");
            img.loading = "lazy";
            btn.appendChild(img);
            btn.addEventListener("click", function () { openLightbox(ms, idx); });
            mediaBox.appendChild(btn);
          });
          const numText = String(ms.num || "").padStart(2, "0");
          mediaBox.appendChild(el("span", "milestone-num-badge", numText));

          const body = el("div", "milestone-doc-body");
          const topRow = el("div", "bookstore-top");
          topRow.appendChild(el("span", "bookstore-gov-badge", ms.badge || ""));
          topRow.appendChild(el("span", "bookstore-area-tag", ms.year || ""));
          body.appendChild(topRow);
          body.appendChild(el("h4", "", ms.title || ""));
          body.appendChild(el("p", "", ms.description || ""));

          const readBtn = el("button", "btn-open-chap milestone-read-btn");
          readBtn.type = "button";
          readBtn.appendChild(el("i", "fas fa-book-reader"));
          readBtn.appendChild(document.createTextNode(" عرض التفاصيل والوثيقة"));
          readBtn.addEventListener("click", function () { openLightbox(ms, 0); });
          body.appendChild(readBtn);

          card.appendChild(mediaBox);
          card.appendChild(body);
          mGrid.appendChild(card);
        });
      }

      mYears.forEach(function (yr) {
        const b = el("button", "gov-filter-btn" + (yr === activeMYear ? " active" : ""), yr === "الكل" ? "كل السنوات" : yr);
        b.type = "button";
        b.addEventListener("click", function () {
          activeMYear = yr;
          mFilterBar.querySelectorAll(".gov-filter-btn").forEach(function (x, i) {
            x.classList.toggle("active", mYears[i] === yr);
          });
          renderMilestonesGrid();
        });
        mFilterBar.appendChild(b);
      });

      mWrap.appendChild(mFilterBar);
      renderMilestonesGrid();

      mWrap.appendChild(mGrid);
      root.appendChild(mWrap);
    }

    // Instagram Official Embeds
    if (Array.isArray(h.instagram) && h.instagram.length) {
      const igWrap = el("div", "ig-showcase-wrap");
      const igHead = el("div", "ig-showcase-head");
      const igT = el("h3", "");
      igT.appendChild(el("i", "fab fa-instagram"));
      igT.appendChild(document.createTextNode(" توثيقات إنستغرام الرسمية"));
      igHead.appendChild(igT);
      igWrap.appendChild(igHead);

      const igGrid = el("div", "ig-embeds-grid");
      h.instagram.forEach(function (ig) {
        const box = el("div", "ig-embed-card");
        const bq = document.createElement("blockquote");
        bq.className = "instagram-media";
        bq.setAttribute("data-instgrm-permalink", safeHttp(ig.permalink || ig.url));
        bq.setAttribute("data-instgrm-version", "14");
        bq.style.margin = "0 auto";
        bq.style.width = "100%";

        const fbLink = el("a", "ig-fallback-link");
        fbLink.href = safeHttp(ig.url);
        fbLink.target = "_blank";
        fbLink.rel = "noopener noreferrer";
        fbLink.appendChild(el("i", "fab fa-instagram"));
        fbLink.appendChild(document.createTextNode(" " + (ig.title || "فتح المنشور على إنستغرام")));
        bq.appendChild(fbLink);

        box.appendChild(bq);

        const foot = el("div", "ig-card-foot");
        const btnA = el("a", "btn-open-chap");
        btnA.href = safeHttp(ig.url);
        btnA.target = "_blank";
        btnA.rel = "noopener noreferrer";
        btnA.appendChild(el("i", "fab fa-instagram"));
        btnA.appendChild(document.createTextNode(" فتح في إنستغرام"));
        foot.appendChild(btnA);
        box.appendChild(foot);
        igGrid.appendChild(box);
      });
      igWrap.appendChild(igGrid);
      root.appendChild(igWrap);

      // Load Instagram embed script lazily when visible
      if (!window.__RP_IG_LOADED__) {
        const triggerIg = function () {
          if (window.__RP_IG_LOADED__) return;
          window.__RP_IG_LOADED__ = true;
          const s = document.createElement("script");
          s.async = true;
          s.src = "https://www.instagram.com/embed.js";
          document.body.appendChild(s);
        };
        if ("IntersectionObserver" in window) {
          const io = new IntersectionObserver(function (entries) {
            if (entries.some(function (e) { return e.isIntersecting; })) {
              io.disconnect();
              triggerIg();
            }
          }, { rootMargin: "200px" });
          io.observe(igWrap);
        } else {
          triggerIg();
        }
      }
    }
  }

  // =========================================================
  // 3. 3D Interactive Physics Lab (Built-in Three.js + Portal)
  // =========================================================
  function renderLab3d(root) {
    if (window.__RP_LAB3D__ && typeof window.__RP_LAB3D__.mount === "function") {
      window.__RP_LAB3D__.mount(root, getSiteData().lab3d || {});
      return;
    }
    const data = getSiteData();
    const cfg = data.lab3d;
    if (!cfg || !cfg.url) return;

    root.innerHTML = "";
    const card = el("div", "lab3d-portal-card");

    const top = el("div", "lab3d-portal-head");
    const txt = el("div");
    txt.appendChild(el("span", "lab-badge", cfg.badge || "بوابة أوائل العراق 3D"));
    txt.appendChild(el("h3", "", cfg.title || "المعمل التفاعلي ثلاثي الأبعاد 3D"));
    txt.appendChild(el("p", "", cfg.description || ""));

    const acts = el("div", "lab3d-portal-actions");
    const launchBtn = document.createElement("button");
    launchBtn.type = "button";
    launchBtn.className = "btn-quantum-pulse";
    launchBtn.appendChild(el("i", "fas fa-cube"));
    launchBtn.appendChild(el("span", "", cfg.ctaLaunch || "تشغيل المعمل التفاعلي 3D هنا"));

    const fullA = el("a", "btn-glass-holo");
    fullA.href = safeHttp(cfg.url, "https://boabat-awael-lab.vercel.app/");
    fullA.target = "_blank";
    fullA.rel = "noopener noreferrer";
    fullA.appendChild(el("i", "fas fa-external-link-alt"));
    fullA.appendChild(el("span", "", cfg.ctaFullscreen || "فتح المعمل بملء الشاشة"));

    acts.appendChild(launchBtn);
    acts.appendChild(fullA);
    top.appendChild(txt);
    top.appendChild(acts);
    card.appendChild(top);

    const frameWrap = el("div", "lab3d-frame-wrap");
    frameWrap.hidden = true;

    launchBtn.addEventListener("click", function () {
      if (!frameWrap.hidden) {
        frameWrap.hidden = true;
        frameWrap.innerHTML = "";
        return;
      }
      frameWrap.hidden = false;
      frameWrap.innerHTML = "";
      const ifr = document.createElement("iframe");
      ifr.src = safeHttp(cfg.url, "https://boabat-awael-lab.vercel.app/");
      ifr.title = cfg.title || "معمل بوابة أوائل العراق 3D";
      ifr.loading = "lazy";
      ifr.setAttribute("allowfullscreen", "true");
      frameWrap.appendChild(ifr);
    });

    card.appendChild(frameWrap);
    root.appendChild(card);
  }

  function initAll() {
    document.querySelectorAll("[data-galas-root]").forEach(renderGalas);
    document.querySelectorAll("[data-honors-root]").forEach(renderHonors);
    document.querySelectorAll("[data-lab3d-root]").forEach(renderLab3d);
  }

  document.addEventListener("DOMContentLoaded", initAll);
  window.__RP_RENDER_SHOWCASE__ = initAll;
})();
