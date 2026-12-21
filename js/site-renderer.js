(function () {
  const ADMIN_SESSION_KEY = "rp_admin_active";
  const ADMIN_DRAFT_KEY = "royal_physics_admin_draft_v1";
  const PUBLISHED_CACHE_KEY = "royal_physics_published_cache_v1";

  const CATEGORY_META = {
    announcement: { label: "تبليغ وإعلان", icon: "fas fa-bullhorn", cls: "cat-announcement" },
    lecture: { label: "محاضرة جديدة", icon: "fas fa-video", cls: "cat-lecture" },
    notes: { label: "ملزمة وملف", icon: "fas fa-file-pdf", cls: "cat-notes" },
    exam: { label: "امتحان ومراجعة", icon: "fas fa-clipboard-check", cls: "cat-exam" }
  };

  let currentData = null;
  let activePostFilter = "all";
  let isInitialSyncPass = true;

  function isAdminSession() {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
    } catch (_) {
      return false;
    }
  }

  function sanitizeUrl(url, fallback) {
    const fb = fallback || "#";
    if (typeof url !== "string") return fb;
    const trimmed = url.trim();
    if (!trimmed) return fb;
    if (trimmed.startsWith("#")) return trimmed;
    if (/^(https?:\/\/|\/|\.\/)/i.test(trimmed)) return trimmed;
    if (/^[a-z0-9][a-z0-9/_.-]*$/i.test(trimmed) && !/^[a-z]+:/i.test(trimmed)) return trimmed;
    return fb;
  }

  function isExternalHttpUrl(url) {
    return /^https?:\/\//i.test(url || "");
  }

  function sanitizeImageUrl(url) {
    if (typeof url !== "string") return "";
    const trimmed = url.trim();
    if (!trimmed) return "";
    if (/^(https?:\/\/|\/|\.\/|img\/|data:image\/(png|jpeg|jpg|webp|gif);base64,)/i.test(trimmed)) {
      return trimmed;
    }
    return "";
  }

  function sanitizeIconClass(cls) {
    if (typeof cls === "string" && /^fa[bsrl]?\s+fa-[a-z0-9-]+$/i.test(cls.trim())) {
      return cls.trim();
    }
    return "fas fa-star";
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el && val !== undefined && val !== null) {
      el.textContent = String(val);
    }
  }

  function setHref(id, url, fallback) {
    const el = document.getElementById(id);
    if (!el) return;
    const safe = sanitizeUrl(url, fallback || "#");
    el.setAttribute("href", safe);
    if (!isExternalHttpUrl(safe)) {
      el.removeAttribute("target");
      el.removeAttribute("rel");
    } else {
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    }
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = String(text);
    return el;
  }

  function getAvatarGradient(styleKey) {
    if (styleKey === "plasma") return "var(--grad-plasma)";
    if (styleKey === "gold") return "var(--grad-gold)";
    return "var(--grad-primary)";
  }

  function attachCardTilt(card) {
    if (!card || card.dataset.tiltBound === "1") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    card.dataset.tiltBound = "1";
    card.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", function () {
      card.style.transform = "";
    });
  }

  function renderAnnouncementBar(bar) {
    const el = document.getElementById("liveAnnouncementBar");
    if (!el) return;
    const adminMode = isAdminSession();
    if (!bar || (!bar.enabled && !adminMode) || !String(bar.text || "").trim()) {
      el.hidden = true;
      return;
    }
    el.hidden = false;
    el.classList.toggle("is-disabled-preview", !bar.enabled && adminMode);
    setText("liveAnnBadgeText", bar.badge || "تبليغ هام");
    setText("liveAnnText", bar.text);

    const linkEl = document.getElementById("liveAnnLink");
    const linkTextEl = document.getElementById("liveAnnLinkText");
    if (linkEl && linkTextEl) {
      if (bar.linkText && bar.linkUrl) {
        linkEl.hidden = false;
        linkTextEl.textContent = bar.linkText;
        setHref("liveAnnLink", bar.linkUrl, "#updates");
      } else {
        linkEl.hidden = true;
      }
    }
  }

  function getVisiblePosts(data) {
    const raw = Array.isArray(data.posts) ? data.posts : [];
    const adminMode = isAdminSession();
    return raw
      .filter(function (p) {
        return p && (adminMode || p.published !== false);
      })
      .slice()
      .sort(function (a, b) {
        const pinDiff = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
        if (pinDiff !== 0) return pinDiff;
        return String(b.date || "").localeCompare(String(a.date || ""));
      });
  }

  function renderPostsGrid(data) {
    const section = document.getElementById("updates");
    const grid = document.getElementById("updatesGrid");
    const navItem = document.getElementById("navUpdatesLinkItem");
    if (!section || !grid) return;

    const adminMode = isAdminSession();
    const secMeta = data.updatesSection || {};
    setText("updatesEyebrow", secMeta.eyebrow || "UPDATES & ANNOUNCEMENTS");
    setText("updatesTitle", secMeta.title || "أحدث المنشورات والتبليغات");
    setText("updatesSubtitle", secMeta.subtitle || "");

    const allVisible = getVisiblePosts(data);
    if (allVisible.length === 0 && !adminMode) {
      section.hidden = true;
      if (navItem) navItem.hidden = true;
      return;
    }

    section.hidden = false;
    if (navItem) navItem.hidden = false;

    const filtered = activePostFilter === "all"
      ? allVisible
      : allVisible.filter(function (p) { return (p.category || "announcement") === activePostFilter; });

    grid.innerHTML = "";
    if (filtered.length === 0) {
      const empty = createEl(
        "div",
        "updates-empty",
        adminMode
          ? "لا توجد منشورات حالياً. اضغط «نشر منشور جديد» من شريط الأدمن لإضافة أول منشور."
          : "لا توجد منشورات ضمن هذا التصنيف حالياً."
      );
      grid.appendChild(empty);
      return;
    }

    filtered.forEach(function (post) {
      const cat = CATEGORY_META[post.category] || CATEGORY_META.announcement;
      const isDraft = post.published === false;
      const card = createEl("article", "update-card" + (post.pinned ? " is-pinned" : "") + (isDraft ? " is-draft-card" : ""));
      card.dataset.postId = post.id || "";

      const topRow = createEl("div", "update-card-top");
      const badges = createEl("div", "update-badges");

      const catPill = createEl("span", "update-cat-pill " + cat.cls);
      catPill.appendChild(createEl("i", cat.icon));
      catPill.appendChild(document.createTextNode(" " + cat.label));
      badges.appendChild(catPill);

      if (post.pinned) {
        const pinPill = createEl("span", "update-pin-pill");
        pinPill.appendChild(createEl("i", "fas fa-thumbtack"));
        pinPill.appendChild(document.createTextNode(" مثبّت"));
        badges.appendChild(pinPill);
      }

      if (isDraft && adminMode) {
        const draftPill = createEl("span", "update-pin-pill");
        draftPill.style.borderColor = "rgba(245, 158, 11, 0.5)";
        draftPill.textContent = "مسودة مخفية عن الزوار";
        badges.appendChild(draftPill);
      }

      topRow.appendChild(badges);

      if (post.date) {
        const dateEl = createEl("span", "update-date");
        dateEl.appendChild(createEl("i", "far fa-calendar-alt"));
        dateEl.appendChild(document.createTextNode(" " + post.date));
        topRow.appendChild(dateEl);
      }

      const bodyWrap = createEl("div", "");
      bodyWrap.appendChild(topRow);

      const safeImg = sanitizeImageUrl(post.imageUrl);
      if (safeImg) {
        const media = createEl("div", "update-media");
        media.style.marginTop = "14px";
        const img = document.createElement("img");
        img.src = safeImg;
        img.alt = post.title || "صورة المنشور";
        img.loading = "lazy";
        media.appendChild(img);
        bodyWrap.appendChild(media);
      }

      if (post.chapter) {
        const chapTag = createEl("div", "update-chapter-tag");
        chapTag.style.marginTop = "14px";
        chapTag.appendChild(createEl("i", "fas fa-layer-group"));
        chapTag.appendChild(document.createTextNode(" " + post.chapter));
        bodyWrap.appendChild(chapTag);
      }

      const titleEl = createEl("h3", "update-title", post.title || "");
      if (!post.chapter) titleEl.style.marginTop = "14px";
      bodyWrap.appendChild(titleEl);

      if (post.summary) {
        bodyWrap.appendChild(createEl("p", "update-summary", post.summary));
      }

      card.appendChild(bodyWrap);

      if (post.ctaLabel && post.ctaUrl) {
        const footer = createEl("div", "update-footer");
        const safeHref = sanitizeUrl(post.ctaUrl, "");
        if (safeHref) {
          const btn = createEl("a", "update-cta-btn");
          btn.href = safeHref;
          if (isExternalHttpUrl(safeHref)) {
            btn.target = "_blank";
            btn.rel = "noopener noreferrer";
          }
          btn.appendChild(createEl("span", "", post.ctaLabel));
          btn.appendChild(createEl("i", "fas fa-arrow-left"));
          footer.appendChild(btn);
          card.appendChild(footer);
        }
      }

      grid.appendChild(card);
    });
  }

  function setupPostFilters() {
    const bar = document.getElementById("updatesFilterTabs");
    if (!bar || bar.dataset.bound === "1") return;
    bar.dataset.bound = "1";
    bar.addEventListener("click", function (e) {
      const btn = e.target.closest(".updates-filter-btn");
      if (!btn) return;
      activePostFilter = btn.dataset.filter || "all";
      bar.querySelectorAll(".updates-filter-btn").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      if (currentData) {
        renderPostsGrid(currentData);
        if (window.__RP_INLINE_EDITOR__ && typeof window.__RP_INLINE_EDITOR__.refresh === "function") {
          window.__RP_INLINE_EDITOR__.refresh();
        }
      }
    });
  }

  function renderBrandAndHero(data) {
    const brand = data.brand || {};
    const hero = data.hero || {};

    setText("navBrandName", brand.name);
    setText("navBrandTagline", brand.headerTagline);
    setText("navTelegramText", brand.telegramLabel || "التليكرام");
    setHref("navTelegramBtn", brand.telegramUrl, "https://t.me/Muaid92");

    setText("heroLiveTag", hero.liveTag);
    setText("heroTitle1", hero.titleLine1);
    setText("heroTitle2", hero.titleLine2);
    setText("heroTitleHighlight", hero.titleHighlight);
    setText("heroLead", hero.lead);

    setText("heroPrimaryBtnText", hero.primaryBtnText);
    setHref("heroPrimaryBtn", hero.primaryBtnUrl, "https://www.youtube.com/@Mouid92");
    setText("heroSecondaryBtnText", hero.secondaryBtnText);
    setHref("heroSecondaryBtn", hero.secondaryBtnUrl, "#lab");

    const heroImg = document.getElementById("heroTeacherImg");
    const safeHeroImg = sanitizeImageUrl(hero.teacherImage) || "img/teacher.jpg";
    if (heroImg && heroImg.getAttribute("src") !== safeHeroImg) {
      heroImg.src = safeHeroImg;
    }
    setText("heroCardName", hero.cardName);
    setText("heroCardSubtitle", hero.cardSubtitle);

    const fabTg = document.querySelector('.fab-stack a[href*="t.me"], .fab-stack a.fab-btn');
    if (fabTg && brand.telegramUrl) {
      fabTg.href = sanitizeUrl(brand.telegramUrl, "https://t.me/Muaid92");
    }
  }

  function renderAbout(data) {
    const about = data.about || {};
    setText("aboutBadgeText", about.badge);
    setText("aboutKicker", about.kicker);
    setText("aboutName", about.name);
    setText("aboutRole", about.role);
    setText("aboutBio", about.bio);
    setText("aboutYearPillText", about.yearPill);

    const aboutImg = document.getElementById("aboutTeacherImg");
    const safeImg = sanitizeImageUrl((data.hero && data.hero.teacherImage) || "") || "img/teacher.jpg";
    if (aboutImg && aboutImg.getAttribute("src") !== safeImg) {
      aboutImg.src = safeImg;
    }

    const hlGrid = document.getElementById("aboutHighlightsGrid");
    if (hlGrid && Array.isArray(about.highlights)) {
      hlGrid.innerHTML = "";
      about.highlights.forEach(function (item, idx) {
        const card = createEl("div", "about-highlight-card");
        card.dataset.hlIndex = String(idx);
        const iconBox = createEl("div", "highlight-icon");
        iconBox.appendChild(createEl("i", sanitizeIconClass(item.iconClass)));
        const textBox = createEl("div", "highlight-text");
        textBox.appendChild(createEl("strong", "", item.title || ""));
        textBox.appendChild(createEl("span", "", item.subtitle || ""));
        card.appendChild(iconBox);
        card.appendChild(textBox);
        hlGrid.appendChild(card);
      });
    }

    const featList = document.getElementById("aboutFeaturesList");
    if (featList && Array.isArray(about.features)) {
      featList.innerHTML = "";
      about.features.forEach(function (feat, idx) {
        const li = createEl("li");
        li.dataset.featIndex = String(idx);
        li.appendChild(createEl("i", "fas fa-check-circle"));
        li.appendChild(createEl("span", "", feat));
        featList.appendChild(li);
      });
    }

    const statsRow = document.getElementById("aboutStatsRow");
    if (statsRow && Array.isArray(about.stats)) {
      statsRow.innerHTML = "";
      about.stats.forEach(function (st, idx) {
        const box = createEl("div", "about-stat");
        box.dataset.statIndex = String(idx);
        const num = parseInt(st.count, 10) || 0;
        const strong = createEl("strong", st.plus ? "stat-plus" : "", isInitialSyncPass ? "0" : String(num));
        strong.setAttribute("data-count", String(num));
        box.appendChild(strong);
        box.appendChild(createEl("span", "", st.label || ""));
        statsRow.appendChild(box);
      });
    }

    const tagsWrap = document.getElementById("aboutTags");
    if (tagsWrap && Array.isArray(about.tags)) {
      tagsWrap.innerHTML = "";
      about.tags.forEach(function (tag, idx) {
        const sp = createEl("span", "about-tag", tag);
        sp.dataset.tagIndex = String(idx);
        tagsWrap.appendChild(sp);
      });
    }
  }

  function renderChannel(data) {
    const ch = data.channel || {};
    const brand = data.brand || {};

    setText("channelEyebrow", ch.eyebrow);
    setText("channelTitle", ch.title);
    setText("channelSubtitle", ch.subtitle);
    setText("channelName", ch.name);
    setText("channelDesc", ch.description);
    setText("channelSubscribeText", ch.subscribeText);

    const chImg = document.getElementById("channelAvatarImg");
    const safeImg = sanitizeImageUrl((data.hero && data.hero.teacherImage) || "") || "img/teacher.jpg";
    if (chImg && chImg.getAttribute("src") !== safeImg) {
      chImg.src = safeImg;
    }

    setHref("channelSubscribeBtn", brand.youtubeUrl, "https://www.youtube.com/@Mouid92");
    setHref("channelInstaLink", brand.instagramUrl, "https://www.instagram.com/mouiad.92/?hl=ar");
    setHref("channelTgLink", brand.telegramUrl, "https://t.me/Muaid92");

    const statsRow = document.getElementById("channelStatsRow");
    if (statsRow && Array.isArray(ch.stats)) {
      statsRow.innerHTML = "";
      ch.stats.forEach(function (st, idx) {
        const box = createEl("div", "channel-stat");
        box.dataset.chStatIndex = String(idx);
        const num = parseInt(st.count, 10) || 0;
        const strong = createEl("strong", st.plus ? "stat-plus" : "", isInitialSyncPass ? "0" : String(num));
        strong.setAttribute("data-count", String(num));
        box.appendChild(strong);
        box.appendChild(createEl("span", "", st.label || ""));
        statsRow.appendChild(box);
      });
    }
  }

  function renderChapters(data) {
    const chapters = data.chapters || {};
    setText("chaptersEyebrow", chapters.eyebrow);
    setText("chaptersTitle", chapters.title);
    setText("chaptersSubtitle", chapters.subtitle);

    const grid = document.getElementById("chaptersMatrixGrid");
    if (!grid || !Array.isArray(chapters.items)) return;
    grid.innerHTML = "";

    chapters.items.forEach(function (item, idx) {
      const card = createEl("div", "matrix-card");
      card.dataset.chapterIndex = String(idx);
      card.dataset.num = String(idx + 1).padStart(2, "0");

      const topWrap = createEl("div");
      const topBar = createEl("div", "matrix-card-top");
      topBar.appendChild(createEl("span", "matrix-id", item.id || ""));
      topBar.appendChild(createEl("span", "matrix-weight", item.weight || ""));
      topWrap.appendChild(topBar);
      topWrap.appendChild(createEl("h3", "", item.title || ""));
      topWrap.appendChild(createEl("div", "matrix-sub", item.sub || ""));
      topWrap.appendChild(createEl("p", "", item.description || ""));

      const footer = createEl("div", "matrix-card-footer");
      const lecSpan = createEl("span", "matrix-lectures");
      lecSpan.appendChild(createEl("i", "fas fa-video"));
      lecSpan.appendChild(document.createTextNode(" "));
      lecSpan.appendChild(createEl("span", "lectures-text", item.lectures || ""));

      const actions = createEl("div", "matrix-card-actions");

      const courseUrl = sanitizeUrl(item.courseUrl, chapters.playlistsHubUrl || "https://www.youtube.com/@Mouid92/playlists");
      const ytLink = createEl("a", "btn-course-yt");
      ytLink.href = courseUrl;
      ytLink.target = "_blank";
      ytLink.rel = "noopener noreferrer";
      ytLink.appendChild(createEl("i", "fab fa-youtube"));
      ytLink.appendChild(document.createTextNode(" "));
      ytLink.appendChild(createEl("span", "", item.courseText || "كورس الفصل"));

      const link = createEl("a", "btn-open-chap");
      const safeHref = sanitizeUrl(item.linkUrl, "chapters/ch01.html");
      link.href = safeHref;
      if (isExternalHttpUrl(safeHref)) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      link.appendChild(createEl("span", "chap-link-text", item.linkText || "مشاهدة"));
      link.appendChild(document.createTextNode(" "));
      link.appendChild(createEl("i", "fas fa-arrow-left"));

      actions.appendChild(ytLink);
      actions.appendChild(link);

      footer.appendChild(lecSpan);
      footer.appendChild(actions);

      card.appendChild(topWrap);
      card.appendChild(footer);
      grid.appendChild(card);

      if (!isInitialSyncPass) attachCardTilt(card);
    });

    const ytHubBtn = document.getElementById("chaptersPlaylistsHubBtn");
    if (ytHubBtn) {
      ytHubBtn.href = sanitizeUrl(chapters.playlistsHubUrl, "https://www.youtube.com/@Mouid92/playlists");
    }
  }

  function renderRoadmap(data) {
    const roadmap = data.roadmap || {};
    setText("roadmapEyebrow", roadmap.eyebrow);
    setText("roadmapTitle", roadmap.title);
    setText("roadmapSubtitle", roadmap.subtitle);

    const stepper = document.getElementById("roadmapStepper");
    if (!stepper || !Array.isArray(roadmap.steps)) return;
    stepper.innerHTML = "";

    roadmap.steps.forEach(function (step, idx) {
      const box = createEl("div", "timeline-step");
      box.dataset.stepIndex = String(idx);
      box.appendChild(createEl("div", "step-num", step.num || ""));
      box.appendChild(createEl("h4", "", step.title || ""));
      box.appendChild(createEl("p", "", step.description || ""));
      stepper.appendChild(box);
    });
  }

  function renderVip(data) {
    const vip = data.vip || {};
    setText("vipEyebrow", vip.eyebrow);
    setText("vipTitle", vip.title);
    setText("vipDesc", vip.description);
    setText("vipCtaText", vip.ctaText);
    setHref("vipCtaBtn", vip.ctaUrl, "https://t.me/Muaid92");
    setText("vipSideTitle", vip.sideTitle);
    setText("vipSideSubtitle", vip.sideSubtitle);
    setText("vipSideBatch", vip.sideBatch);

    const list = document.getElementById("vipPerksList");
    if (list && Array.isArray(vip.perks)) {
      list.innerHTML = "";
      vip.perks.forEach(function (perk, idx) {
        const li = createEl("li");
        li.dataset.perkIndex = String(idx);
        li.appendChild(createEl("i", "fas fa-check-circle"));
        li.appendChild(document.createTextNode(" "));
        li.appendChild(createEl("span", "", perk));
        list.appendChild(li);
      });
    }
  }

  function renderFame(data) {
    const fame = data.fame || {};
    setText("fameEyebrow", fame.eyebrow);
    setText("fameTitle", fame.title);
    setText("fameSubtitle", fame.subtitle);
    setText("fameRatingScore", fame.ratingScore);
    setText("fameRatingSubtitle", fame.ratingSubtitle);

    const barsWrap = document.getElementById("fameRatingBars");
    if (barsWrap && Array.isArray(fame.ratingBars)) {
      barsWrap.innerHTML = "";
      fame.ratingBars.forEach(function (row, idx) {
        const pct = Math.max(0, Math.min(100, parseInt(row.pct, 10) || 0));
        const r = createEl("div", "rating-bar-row");
        r.dataset.barIndex = String(idx);
        r.appendChild(createEl("span", "", String(row.stars)));
        const track = createEl("div", "rating-bar-track");
        const fill = createEl("div", "rating-bar-fill");
        fill.setAttribute("data-pct", String(pct));
        if (!isInitialSyncPass) fill.style.width = pct + "%";
        track.appendChild(fill);
        r.appendChild(track);
        r.appendChild(createEl("span", "rating-bar-pct", pct + "%"));
        barsWrap.appendChild(r);
      });
    }

    const grid = document.getElementById("fameGrid");
    if (!grid || !Array.isArray(fame.testimonials)) return;
    grid.innerHTML = "";

    fame.testimonials.forEach(function (t, idx) {
      const card = createEl("div", "fame-badge-card");
      card.dataset.fameIndex = String(idx);
      const topRow = createEl("div", "fame-top-row");

      const avatar = createEl("div", "fame-avatar", t.initial || "ط");
      avatar.style.background = getAvatarGradient(t.avatarStyle);

      const details = createEl("div", "fame-details");
      details.appendChild(createEl("h4", "", t.name || ""));
      details.appendChild(createEl("span", "", t.role || ""));

      topRow.appendChild(avatar);
      topRow.appendChild(details);

      const quote = createEl("p", "fame-quote", t.quote || "");
      quote.style.color = "var(--text-dim)";
      quote.style.fontSize = "0.92rem";
      quote.style.lineHeight = "1.8";

      const score = createEl("span", "fame-score-pill", t.score || "");

      card.appendChild(topRow);
      card.appendChild(quote);
      card.appendChild(score);
      grid.appendChild(card);

      if (!isInitialSyncPass) attachCardTilt(card);
    });
  }

  function renderFooter(data) {
    const brand = data.brand || {};
    setText("footerBrandName", brand.name);
    setText("footerBrandTagline", brand.footerTagline);
    setText("footerDesc", brand.footerDescription);

    setHref("footerYtLink", brand.youtubeUrl, "https://www.youtube.com/@Mouid92");
    setHref("footerTgLink", brand.telegramUrl, "https://t.me/Muaid92");
    setHref("footerSiteLink", brand.websiteUrl, "https://mouaid-saleem.com");

    setText("footerChannelsTitle", brand.channelsTitle);
    setText("footerChannelsDesc", brand.channelsDescription);
    setText("footerChannelsBtnText", brand.channelsButtonText);
    setHref("footerChannelsBtn", brand.telegramUrl, "https://t.me/Muaid92");

    setText("footerCopyright", brand.copyright);
    setText("footerNote", brand.footerNote);
  }

  function initAnalyticsFromConfig(data) {
    const gid = data && data.seo && typeof data.seo.ga4MeasurementId === "string"
      ? data.seo.ga4MeasurementId.trim()
      : "";
    if (!/^G-[A-Z0-9]{6,}$/i.test(gid) || document.getElementById("rpGa4Script") || document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) return;
    const s = document.createElement("script");
    s.id = "rpGa4Script";
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gid);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", gid);
  }

  function applySiteData(data) {
    if (!data || typeof data !== "object") return;
    currentData = data;
    initAnalyticsFromConfig(data);
    renderBrandAndHero(data);
    renderAnnouncementBar(data.announcementBar);
    renderPostsGrid(data);
    renderAbout(data);
    renderChannel(data);
    renderChapters(data);
    renderRoadmap(data);
    renderVip(data);
    renderFame(data);
    renderFooter(data);
    if (typeof window.__RP_RENDER_BOOKSTORES__ === "function") {
      window.__RP_RENDER_BOOKSTORES__();
    }
    if (typeof window.__RP_RENDER_SHOWCASE__ === "function") {
      window.__RP_RENDER_SHOWCASE__();
    }
  }

  function getAdminDraft() {
    if (!isAdminSession()) return null;
    try {
      const raw = localStorage.getItem(ADMIN_DRAFT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && parsed.hero ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function loadInlineAdminAssets() {
    const intro = document.getElementById("cinematicIntro");
    if (intro) {
      intro.classList.add("dismissed");
      intro.style.display = "none";
    }

    window.__RP_SITE__ = {
      getData: function () { return currentData; },
      applySiteData: function (nextData) {
        applySiteData(nextData);
      }
    };

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "css/inline-editor.css";
    document.head.appendChild(link);

    const script = document.createElement("script");
    script.src = "js/inline-editor.js";
    document.body.appendChild(script);
  }

  function getPublishedCache() {
    try {
      const raw = localStorage.getItem(PUBLISHED_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.data || !parsed.ts) return null;
      if (Date.now() - parsed.ts > 10 * 60 * 1000) {
        localStorage.removeItem(PUBLISHED_CACHE_KEY);
        return null;
      }
      return parsed;
    } catch (_) {
      return null;
    }
  }

  setupPostFilters();

  const adminMode = isAdminSession();
  const initialDraft = adminMode ? getAdminDraft() : null;
  const pubCache = !initialDraft ? getPublishedCache() : null;

  if (initialDraft) {
    applySiteData(initialDraft);
  } else if (pubCache) {
    applySiteData(pubCache.data);
  } else if (window.__DEFAULT_SITE_DATA__) {
    applySiteData(window.__DEFAULT_SITE_DATA__);
  }
  isInitialSyncPass = false;

  if (adminMode) {
    loadInlineAdminAssets();
  }

  if (window.location.protocol !== "file:" && !initialDraft) {
    fetch("data/site-data.json?v=" + Date.now(), { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (remoteData) {
        const remoteVer = (remoteData && remoteData.meta && parseInt(remoteData.meta.version, 10)) || 0;
        const freshCache = getPublishedCache();
        if (freshCache && remoteVer < (parseInt(freshCache.version, 10) || 0)) {
          return;
        }
        if (freshCache) {
          localStorage.removeItem(PUBLISHED_CACHE_KEY);
        }
        if (!adminMode || !getAdminDraft()) {
          applySiteData(remoteData);
          if (window.__RP_INLINE_EDITOR__ && typeof window.__RP_INLINE_EDITOR__.syncFromData === "function") {
            window.__RP_INLINE_EDITOR__.syncFromData(remoteData);
          }
        }
      })
      .catch(function () {});
  }
})();
