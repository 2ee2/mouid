import fs from "fs";
import path from "path";

const rootDir = "d:\\Download GooGle\\MOUID2-main\\MOUID2-main";
const siteData = JSON.parse(fs.readFileSync(path.join(rootDir, "data/site-data.json"), "utf8"));
const currData = JSON.parse(fs.readFileSync(path.join(rootDir, "data/curriculum-content.json"), "utf8"));

const baseUrl = String((siteData.seo && siteData.seo.baseUrl) || "https://2ee2.github.io/mouid").replace(/\/+$/, "");
const officialBrand = (siteData.brand && siteData.brand.officialIdentity) || "بوابة أوائل العراق 🇮🇶 — الأستاذ مؤيد سليم الزيدي";
const todayIso = new Date().toISOString().slice(0, 10);

function esc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function jsonLdScript(obj) {
  return `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2).replace(/<\/script>/gi, "<\\/script>")}\n</script>`;
}

function makeBreadcrumbsSchema(items) {
  return {
    "@type": "BreadcrumbList",
    "itemListElement": items.map((it, idx) => ({
      "@type": "ListItem",
      "position": idx + 1,
      "name": it.name,
      "item": it.url
    }))
  };
}

function personRef() {
  return {
    "@type": "Person",
    "@id": `${baseUrl}/#person`,
    "name": "مؤيد سليم الزيدي",
    "url": `${baseUrl}/about.html`,
    "jobTitle": "مدرّس فيزياء السادس العلمي",
    "image": `${baseUrl}/img/teacher.jpg`
  };
}

function orgRef() {
  return {
    "@type": "EducationalOrganization",
    "@id": `${baseUrl}/#organization`,
    "name": "بوابة أوائل العراق 🇮🇶",
    "url": `${baseUrl}/`,
    "logo": `${baseUrl}/img/teacher.jpg`
  };
}

function renderHead({ title, description, relPath, prefix, ogType, schemaGraph, extraStyles }) {
  const canonical = relPath === "index.html" ? `${baseUrl}/` : `${baseUrl}/${relPath}`;
  const gsc = (siteData.seo && siteData.seo.gscVerification || "").trim();
  const bing = (siteData.seo && siteData.seo.bingVerification || "").trim();
  const ga4 = (siteData.seo && siteData.seo.ga4MeasurementId || "").trim();

  const verificationTags = [
    gsc
      ? `<meta name="google-site-verification" content="${esc(gsc)}">`
      : `<!-- <meta name="google-site-verification" content="YOUR_GSC_VERIFICATION_CODE"> -->`,
    bing
      ? `<meta name="msvalidate.01" content="${esc(bing)}">`
      : `<!-- <meta name="msvalidate.01" content="YOUR_BING_VERIFICATION_CODE"> -->`
  ].join("\n  ");

  const gaSnippet = /^G-[A-Z0-9]{6,}$/i.test(ga4)
    ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${esc(ga4)}');</script>`
    : `<!-- Google Analytics 4: أضف G-XXXXXXXXXX في data/site-data.json لتفعيل التتبع تلقائياً -->`;

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(canonical)}">
  <link rel="alternate" hreflang="ar-IQ" href="${esc(canonical)}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
  ${verificationTags}
  <meta name="theme-color" content="#f5eddc">
  <link rel="manifest" href="${prefix}manifest.webmanifest">
  <link rel="icon" type="image/svg+xml" href="${prefix}assets/icon.svg">
  <link rel="apple-touch-icon" href="${prefix}assets/icon.svg">
  <meta property="og:type" content="${esc(ogType || "website")}">
  <meta property="og:locale" content="ar_IQ">
  <meta property="og:site_name" content="${esc(officialBrand)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${esc(`${baseUrl}/img/teacher.jpg`)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(`${baseUrl}/img/teacher.jpg`)}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" media="print" onload="this.media='all'">
  <noscript><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"></noscript>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Reem+Kufi:wght@500;600;700&family=Tajawal:wght@400;500;700;800;900&family=Fira+Code:wght@500;800&display=swap" media="print" onload="this.media='all'">
  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Reem+Kufi:wght@500;600;700&family=Tajawal:wght@400;500;700;800;900&family=Fira+Code:wght@500;800&display=swap"></noscript>
  <script>(function(){try{var t=localStorage.getItem("quantum_theme_v3");document.documentElement.setAttribute("data-theme",t==="dark"?"dark":"light");}catch(e){document.documentElement.setAttribute("data-theme","light");}})();</script>
  <link rel="stylesheet" href="${prefix}css/style.css">
  <link rel="stylesheet" href="${prefix}css/pages.css">
  <link rel="stylesheet" href="${prefix}css/theme-v2.css">
  ${extraStyles || ""}
  ${jsonLdScript({ "@context": "https://schema.org", "@graph": schemaGraph })}
  ${gaSnippet}
</head>`;
}

const ATOM_SVG = `<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><ellipse cx="16" cy="16" rx="12" ry="4.8" transform="rotate(32 16 16)" stroke="#00f0ff" stroke-width="1.8" opacity=".95"/><ellipse cx="16" cy="16" rx="12" ry="4.8" transform="rotate(-32 16 16)" stroke="#fbbf24" stroke-width="1.8" opacity=".9"/><ellipse cx="16" cy="16" rx="12" ry="4.8" transform="rotate(90 16 16)" stroke="#ffffff" stroke-width="1.6" opacity=".82"/><circle cx="16" cy="16" r="3.1" fill="#ffffff"/></svg>`;

function renderChapterPager(idx, getUrl, getLabel) {
  const prev = idx > 0 ? currData.chapters[idx - 1] : null;
  const next = idx < currData.chapters.length - 1 ? currData.chapters[idx + 1] : null;
  return `<nav class="chapter-pager" aria-label="التنقل بين الفصول">
      ${prev ? `<a href="${getUrl(prev)}"><i class="fas fa-arrow-right"></i> <span>السابق: ${esc(getLabel(prev))}</span></a>` : `<span></span>`}
      ${next ? `<a href="${getUrl(next)}"><span>التالي: ${esc(getLabel(next))}</span> <i class="fas fa-arrow-left"></i></a>` : `<span></span>`}
    </nav>`;
}

function renderHeader(prefix, activeNav) {
  const nav = [
    { href: `${prefix}index.html`, label: "الرئيسية", key: "home" },
    { href: `${prefix}platform.html`, label: "المنصة", key: "platform" },
    { href: `${prefix}index.html#matrix`, label: "المحاضرات", key: "chapters" },
    { href: `${prefix}lab.html`, label: "المعمل 3D", key: "lab" },
    { href: `${prefix}library.html`, label: "القوانين", key: "library" },
    { href: `${prefix}results.html`, label: "الأوائل", key: "results" },
    { href: `${prefix}bookstores.html`, label: "الملازم", key: "bookstores" },
    { href: `${prefix}galas.html`, label: "الحفلات", key: "galas" }
  ];

  return `<body>
  <a class="skip-link" href="#mainContent">تخطَّ إلى المحتوى</a>
  <canvas id="physicsCanvas"></canvas>
  <header class="holo-nav-container">
    <nav class="holo-nav" aria-label="القائمة الرئيسية">
      <a href="${prefix}index.html" class="brand-capsule">
        <div class="holo-atom-core">${ATOM_SVG}</div>
        <div class="brand-text">
          <span style="font-size:0.96rem; font-weight:900; color:var(--text-pure);">بوابة أوائل العراق 🇮🇶</span>
          <span>الأستاذ مؤيد سليم الزيدي</span>
        </div>
      </a>
      <ul class="holo-links">
        ${nav.map((n) => `<li><a href="${n.href}" class="${activeNav === n.key ? "active" : ""}">${n.label}</a></li>`).join("\n        ")}
      </ul>
      <div class="holo-actions">
        <button class="theme-toggle-orb" id="themeOrb" aria-label="تبديل المود"><i class="fas fa-moon"></i></button>
        <a href="${prefix}enroll.html" class="btn-quantum-pulse">
          <i class="fas fa-graduation-cap"></i>
          <span>دورة 2027</span>
        </a>
        <button type="button" class="mobile-menu-btn" id="mobileMenuBtn" aria-label="فتح القائمة" aria-expanded="false">
          <i class="fas fa-bars"></i>
        </button>
      </div>
    </nav>
    <div class="mobile-nav-drawer" id="mobileNavDrawer" hidden>
      ${nav.map((n) => `<a href="${n.href}">${n.label}</a>`).join("\n      ")}
      <a href="${prefix}search.html">البحث في المنهج</a>
      <a href="${prefix}login.html">بوابة دخول الطلاب</a>
      <a href="${prefix}enroll.html">الاشتراك بالدورة الإلكترونية 2027</a>
    </div>
  </header>`;
}

function renderFooter(prefix, extraScripts) {
  return `<footer class="quantum-footer">
    <div class="quantum-container">
      <div class="footer-inner-grid">
        <div>
          <a href="${prefix}index.html" class="brand-capsule" style="margin-bottom: 14px;">
            <div class="holo-atom-core">${ATOM_SVG}</div>
            <div class="brand-text">
              <h3>بوابة أوائل العراق 🇮🇶</h3>
              <span>الأستاذ مؤيد سليم الزيدي • «تصير الأول من تختار الأول»</span>
            </div>
          </a>
          <p style="font-size:0.9rem; color:var(--text-dim); line-height: 1.8;">${esc(siteData.brand.footerDescription)}</p>
          <div class="footer-social-hubs">
            <a href="https://www.youtube.com/@Mouid92" target="_blank" rel="noopener noreferrer" class="hub-btn" title="يوتيوب"><i class="fab fa-youtube"></i></a>
            <a href="https://t.me/Muaid92" target="_blank" rel="noopener noreferrer" class="hub-btn" title="تليكرام"><i class="fab fa-telegram-plane"></i></a>
            <a href="https://www.instagram.com/mouiad.92/?hl=ar" target="_blank" rel="noopener noreferrer" class="hub-btn" title="انستغرام"><i class="fab fa-instagram"></i></a>
            <a href="https://wa.me/9647744888822" target="_blank" rel="noopener noreferrer" class="hub-btn" title="واتساب"><i class="fab fa-whatsapp"></i></a>
          </div>
        </div>
        <div>
          <h4 style="font-size: 1.05rem; font-weight:800; margin-bottom: 18px;">المنصة والأدوات اليومية</h4>
          <ul style="list-style: none; display:flex; flex-direction:column; gap:10px; font-size:0.88rem;">
            <li><a href="${prefix}platform.html#quiz" style="text-decoration:none; color:var(--text-dim);">اختبر نفسك (امتحانات مؤقتة)</a></li>
            <li><a href="${prefix}platform.html#backlog" style="text-decoration:none; color:var(--text-dim);">معالج التراكمات الدراسي</a></li>
            <li><a href="${prefix}platform.html#league" style="text-decoration:none; color:var(--text-dim);">دوري الأوائل الأسبوعي</a></li>
            <li><a href="${prefix}lab.html" style="text-decoration:none; color:var(--text-dim);">معمل الفيزياء التفاعلي 3D</a></li>
            <li><a href="${prefix}library.html" style="text-decoration:none; color:var(--text-dim);">الوزاريات (2013 - 2026) والقوانين</a></li>
            <li><a href="${prefix}results.html" style="text-decoration:none; color:var(--text-dim);">نتائج وشهادات الأوائل</a></li>
            <li><a href="${prefix}bookstores.html" style="text-decoration:none; color:var(--text-dim);">طلب الملازم والوكلاء</a></li>
            <li><a href="${prefix}enroll.html" style="text-decoration:none; color:var(--text-dim);">الاشتراك بالدورة الإلكترونية 2027</a></li>
            <li><a href="${prefix}privacy.html" style="text-decoration:none; color:var(--text-dim);">سياسة الخصوصية وحماية البيانات</a></li>
          </ul>
        </div>
        <div>
          <h4 style="font-size: 1.05rem; font-weight:800; margin-bottom: 18px;">الفصول التسعة</h4>
          <ul style="list-style: none; display:flex; flex-direction:column; gap:10px; font-size:0.88rem;">
            ${currData.chapters.slice(0, 5).map((c) => `<li><a href="${prefix}chapters/${c.slug}.html" style="text-decoration:none; color:var(--text-dim);">${c.num}. ${esc(c.title)}</a></li>`).join("\n            ")}
          </ul>
        </div>
        <div>
          <h4 style="font-size: 1.05rem; font-weight:800; margin-bottom: 18px;">بقية الفصول والدورة</h4>
          <ul style="list-style: none; display:flex; flex-direction:column; gap:10px; font-size:0.88rem; margin-bottom: 14px;">
            ${currData.chapters.slice(5).map((c) => `<li><a href="${prefix}chapters/${c.slug}.html" style="text-decoration:none; color:var(--text-dim);">${c.num}. ${esc(c.title)}</a></li>`).join("\n            ")}
            <li><a href="${prefix}about.html" style="text-decoration:none; color:var(--text-dim);">السيرة الذاتية والمؤهلات</a></li>
            <li><a href="${prefix}galas.html" style="text-decoration:none; color:var(--text-dim);">حفلات الأوائل والإنجازات</a></li>
          </ul>
          <a href="${prefix}enroll.html" class="btn-quantum-pulse" style="font-size:0.84rem; padding: 9px 16px;">
            <i class="fas fa-rocket"></i>
            <span>الاشتراك بدورة 2027</span>
          </a>
        </div>
      </div>
      <div class="footer-bottom-bar">
        <p>${esc(siteData.brand.copyright)}</p>
        <div class="footer-meta-credits">
          <p>${esc(siteData.brand.footerNote)}</p>
          <a href="https://codxstudio.site/" target="_blank" rel="noopener noreferrer" class="codx-credit-pill"><i class="fas fa-code"></i> تطوير: <strong>CoDx-Studio</strong></a>
        </div>
      </div>
    </div>
  </footer>
  <script src="${prefix}js/main.js"></script>
  <script src="${prefix}js/nav-v2.js"></script>
  <script src="${prefix}js/student-auth.js"></script>
  <script src="${prefix}js/einstein-engine.js"></script>
  ${extraScripts || ""}
</body>
</html>`;
}

function renderBreadcrumbsHtml(prefix, items) {
  return `<nav class="breadcrumbs" aria-label="مسار التنقل">
    ${items.map((it, idx) => idx < items.length - 1
      ? `<a href="${it.href}">${esc(it.name)}</a> <span aria-hidden="true">/</span>`
      : `<span aria-current="page" style="color:var(--maroon-glow);">${esc(it.name)}</span>`).join(" ")}
  </nav>`;
}

function writeOut(relPath, html) {
  const full = path.join(rootDir, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, "utf8");
}

const sitemapUrls = [`${baseUrl}/`];

// =======================================================
// 1. Standalone Chapter Pages (chapters/ch01.html .. ch09.html)
// =======================================================
for (let ci = 0; ci < currData.chapters.length; ci++) {
  const ch = currData.chapters[ci];
  const relPath = `chapters/${ch.slug}.html`;
  sitemapUrls.push(`${baseUrl}/${relPath}`);
  const bc = [
    { name: "الرئيسية", href: "../index.html", url: `${baseUrl}/` },
    { name: "فصول المنهج", href: "../index.html#matrix", url: `${baseUrl}/#matrix` },
    { name: ch.fullTitle, href: `${ch.slug}.html`, url: `${baseUrl}/${relPath}` }
  ];

  const schema = [
    {
      "@type": "LearningResource",
      "name": ch.fullTitle,
      "description": ch.seoDescription,
      "inLanguage": "ar-IQ",
      "educationalLevel": "الصف السادس العلمي - العراق",
      "learningResourceType": "Chapter Guide",
      "author": personRef(),
      "provider": orgRef(),
      "url": `${baseUrl}/${relPath}`
    },
    {
      "@type": "FAQPage",
      "mainEntity": ch.ministerialFaqs.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a }
      }))
    },
    makeBreadcrumbsSchema(bc)
  ];

  const body = `<main class="page-shell" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("../", bc)}
    <article class="page-hero-card">
      <span class="lab-badge">${esc(ch.id)} • ${esc(ch.weight)}</span>
      <h1>${esc(ch.fullTitle)}</h1>
      <p class="page-hero-lead">${esc(ch.summary)}</p>
      <div class="page-meta-row">
        <span class="page-meta-pill"><i class="fas fa-book"></i> ${esc(ch.curriculumNotes)}</span>
        <span class="page-meta-pill"><i class="fas fa-award"></i> حصة الفصل الوزارية: ${esc(ch.weight)} (تقديرية حسب الأدوار الامتحانية)</span>
      </div>
      <div class="subpage-links-row">
        <a href="${esc(ch.courseUrl || "https://www.youtube.com/@Mouid92/playlists")}" target="_blank" rel="noopener noreferrer" class="btn-quantum-pulse"><i class="fab fa-youtube"></i> <span>كورس الفصل على يوتيوب</span></a>
        <a href="../lectures/${ch.lecturesSlug}.html" class="btn-glass-holo"><i class="fas fa-play-circle"></i> <span>خطة محاضرات الفصل</span></a>
        <a href="../labs/${ch.labSlug}.html" class="btn-glass-holo"><i class="fas fa-flask"></i> <span>التجربة التفاعلية للفصل</span></a>
        <a href="../articles/${ch.articleSlug}.html" class="btn-glass-holo"><i class="fas fa-file-alt"></i> <span>المقال التعليمي والوزاريات</span></a>
      </div>
    </article>

    <section class="glass-panel accent">
      <h2><i class="fas fa-list-check"></i> المفردات المعتمدة في المنهج العراقي الموحد</h2>
      <ol class="syllabus-grid">
        ${ch.topics.map((t, idx) => `<li><span class="syllabus-num">${String(idx + 1).padStart(2, "0")}</span> <span>${esc(t)}</span></li>`).join("\n        ")}
      </ol>
    </section>

    <section class="glass-panel">
      <h2><i class="fas fa-square-root-alt"></i> القوانين الفيزيائية الأساسية ووحدات القياس</h2>
      <div class="laws-grid">
        ${ch.laws.map((l) => `<div class="law-card">
          <div class="law-card-head"><strong>${esc(l.name)}</strong><span class="law-unit">${esc(l.unit)}</span></div>
          <div class="law-formula">${esc(l.formula)}</div>
          <p class="law-notes">${esc(l.notes)}</p>
        </div>`).join("\n        ")}
      </div>
    </section>

    <section class="glass-panel">
      <h2><i class="fas fa-question-circle"></i> أسئلة وإجابات وزارية ومفاهيمية شائعة</h2>
      <div class="faq-list">
        ${ch.ministerialFaqs.map((f) => `<div class="faq-item">
          <h3>${esc(f.q)}</h3>
          <p>${esc(f.a)}</p>
        </div>`).join("\n        ")}
      </div>
    </section>
    ${renderChapterPager(ci, (c) => `${c.slug}.html`, (c) => c.title)}
  </div>
</main>`;

  writeOut(
    relPath,
    renderHead({
      title: ch.seoTitle,
      description: ch.seoDescription,
      relPath,
      prefix: "../",
      ogType: "article",
      schemaGraph: schema
    }) + "\n" + renderHeader("../", "chapters") + "\n" + body + "\n" + renderFooter("../")
  );
}

// =======================================================
// 2. Standalone Lecture Pages (lectures/ch01-lectures.html ..)
// =======================================================
for (let ci = 0; ci < currData.chapters.length; ci++) {
  const ch = currData.chapters[ci];
  const relPath = `lectures/${ch.lecturesSlug}.html`;
  sitemapUrls.push(`${baseUrl}/${relPath}`);
  const title = `محاضرات ${ch.title} | فيزياء السادس العلمي — أ. مؤيد سليم الزيدي`;
  const desc = `سلسلة محاضرات ${ch.fullTitle} للأستاذ مؤيد سليم الزيدي لطلبة السادس العلمي في العراق: خطة المحاضرات، الشروحات التفصيلية، وحلول المسائل الوزارية.`;
  const bc = [
    { name: "الرئيسية", href: "../index.html", url: `${baseUrl}/` },
    { name: ch.fullTitle, href: `../chapters/${ch.slug}.html`, url: `${baseUrl}/chapters/${ch.slug}.html` },
    { name: `محاضرات ${ch.title}`, href: `${ch.lecturesSlug}.html`, url: `${baseUrl}/${relPath}` }
  ];

  const schema = [
    {
      "@type": "VideoObject",
      "name": `سلسلة محاضرات ${ch.fullTitle} — أ. مؤيد سليم الزيدي`,
      "description": desc,
      "thumbnailUrl": `${baseUrl}/img/teacher.jpg`,
      "uploadDate": "2026-01-01T00:00:00+03:00",
      "contentUrl": ch.courseUrl || "https://www.youtube.com/@Mouid92/playlists",
      "author": personRef(),
      "publisher": orgRef()
    },
    makeBreadcrumbsSchema(bc)
  ];

  const body = `<main class="page-shell" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("../", bc)}
    <article class="page-hero-card">
      <span class="lab-badge">VIDEO LECTURES • ${esc(ch.id)}</span>
      <h1>محاضرات ${esc(ch.fullTitle)}</h1>
      <p class="page-hero-lead">${esc(desc)}</p>
      <div class="subpage-links-row">
        <a href="${esc(ch.courseUrl || "https://www.youtube.com/@Mouid92/playlists")}" target="_blank" rel="noopener noreferrer" class="btn-quantum-pulse">
          <i class="fab fa-youtube"></i>
          <span>مشاهدة كورس ${esc(ch.title)} على يوتيوب</span>
        </a>
        <a href="${esc(ch.playlistsHubUrl || "https://www.youtube.com/@Mouid92/playlists")}" target="_blank" rel="noopener noreferrer" class="btn-glass-holo"><i class="fas fa-list-ul"></i> <span>كل قوائم التشغيل @Mouid92</span></a>
        <a href="../chapters/${ch.slug}.html" class="btn-glass-holo"><i class="fas fa-book"></i> <span>صفحة الفصل والقوانين</span></a>
        <a href="../labs/${ch.labSlug}.html" class="btn-glass-holo"><i class="fas fa-flask"></i> <span>تجربة المحاكاة للفصل</span></a>
      </div>
    </article>

    <section class="glass-panel accent">
      <h2><i class="fas fa-play-circle"></i> خريطة محاضرات الفصل</h2>
      <ul class="clean-list">
        ${ch.lectureTopics.map((lt) => `<li><i class="fas fa-video"></i> <span>${esc(lt)}</span></li>`).join("\n        ")}
      </ul>
    </section>
    ${renderChapterPager(ci, (c) => `${c.lecturesSlug}.html`, (c) => `محاضرات ${c.title}`)}
  </div>
</main>`;

  writeOut(
    relPath,
    renderHead({
      title,
      description: desc,
      relPath,
      prefix: "../",
      ogType: "video.other",
      schemaGraph: schema
    }) + "\n" + renderHeader("../", "chapters") + "\n" + body + "\n" + renderFooter("../")
  );
}

// =======================================================
// 3. Standalone Interactive Lab Pages (labs/ch01-capacitor.html ..)
// =======================================================
for (let ci = 0; ci < currData.chapters.length; ci++) {
  const ch = currData.chapters[ci];
  const relPath = `labs/${ch.labSlug}.html`;
  sitemapUrls.push(`${baseUrl}/${relPath}`);
  const title = `التجربة التفاعلية: ${ch.title} | معمل أ. مؤيد سليم الزيدي`;
  const desc = `${ch.lab.goal}`;
  const bc = [
    { name: "الرئيسية", href: "../index.html", url: `${baseUrl}/` },
    { name: "المعمل التفاعلي الشامل", href: "../lab.html", url: `${baseUrl}/lab.html` },
    { name: `تجربة ${ch.title}`, href: `${ch.labSlug}.html`, url: `${baseUrl}/${relPath}` }
  ];

  const schema = [
    {
      "@type": "LearningResource",
      "name": `محاكي ${ch.fullTitle}`,
      "description": desc,
      "learningResourceType": "Interactive Simulation",
      "inLanguage": "ar-IQ",
      "author": personRef(),
      "provider": orgRef(),
      "url": `${baseUrl}/${relPath}`
    },
    makeBreadcrumbsSchema(bc)
  ];

  const body = `<main class="page-shell" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("../", bc)}
    <article class="page-hero-card">
      <span class="lab-badge">INTERACTIVE LAB • ${esc(ch.id)}</span>
      <h1>المعمل التفاعلي: ${esc(ch.fullTitle)}</h1>
      <p class="page-hero-lead">${esc(ch.lab.goal)}</p>
      <div class="subpage-links-row">
        <a href="../lab.html#${ch.slug}" class="btn-glass-holo"><i class="fas fa-th-large"></i> <span>فتح المعمل الشامل لكل الفصول</span></a>
        <a href="../chapters/${ch.slug}.html" class="btn-glass-holo"><i class="fas fa-book"></i> <span>العودة لصفحة الفصل</span></a>
      </div>
    </article>

    <section class="lab-sim-shell" data-lab-root="1" data-lab-chapter="${ch.slug}"></section>

    <section class="glass-panel accent" style="margin-top:28px;">
      <h2><i class="fas fa-calculator"></i> مثال تطبيقي محلول</h2>
      <p>${esc(ch.lab.workedExample)}</p>
    </section>

    <section class="glass-panel">
      <h2><i class="fas fa-square-root-alt"></i> المعادلات المستخدمة في التجربة</h2>
      <div class="laws-grid">
        ${ch.laws.slice(0, 4).map((l) => `<div class="law-card">
          <div class="law-card-head"><strong>${esc(l.name)}</strong><span class="law-unit">${esc(l.unit)}</span></div>
          <div class="law-formula">${esc(l.formula)}</div>
          <p class="law-notes">${esc(l.notes)}</p>
        </div>`).join("\n        ")}
      </div>
    </section>
    ${renderChapterPager(ci, (c) => `${c.labSlug}.html`, (c) => `تجربة ${c.title}`)}
  </div>
</main>`;

  writeOut(
    relPath,
    renderHead({
      title,
      description: desc,
      relPath,
      prefix: "../",
      ogType: "website",
      schemaGraph: schema
    }) + "\n" + renderHeader("../", "lab") + "\n" + body + "\n" + renderFooter("../", `<script src="../js/labs-engine.js"></script>`)
  );
}

// =======================================================
// 4. Standalone Educational Articles (articles/ch01-dielectrics-guide.html ..)
// =======================================================
for (let ci = 0; ci < currData.chapters.length; ci++) {
  const ch = currData.chapters[ci];
  const relPath = `articles/${ch.articleSlug}.html`;
  sitemapUrls.push(`${baseUrl}/${relPath}`);
  const art = ch.article;
  const bc = [
    { name: "الرئيسية", href: "../index.html", url: `${baseUrl}/` },
    { name: ch.fullTitle, href: `../chapters/${ch.slug}.html`, url: `${baseUrl}/chapters/${ch.slug}.html` },
    { name: art.title, href: `${ch.articleSlug}.html`, url: `${baseUrl}/${relPath}` }
  ];

  const schema = [
    {
      "@type": "Article",
      "headline": art.title,
      "description": art.seoDescription,
      "inLanguage": "ar-IQ",
      "datePublished": "2026-12-16",
      "dateModified": todayIso,
      "image": `${baseUrl}/img/teacher.jpg`,
      "author": personRef(),
      "publisher": orgRef(),
      "mainEntityOfPage": `${baseUrl}/${relPath}`
    },
    {
      "@type": "FAQPage",
      "mainEntity": ch.ministerialFaqs.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a }
      }))
    },
    makeBreadcrumbsSchema(bc)
  ];

  const body = `<main class="page-shell" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("../", bc)}
    <article class="page-hero-card">
      <span class="lab-badge">EDUCATIONAL GUIDE • ${esc(ch.id)}</span>
      <h1>${esc(art.title)}</h1>
      <p class="page-hero-lead">${esc(art.intro)}</p>
      <div class="page-meta-row">
        <span class="page-meta-pill"><i class="fas fa-user-tie"></i> بقلم: الأستاذ مؤيد سليم الزيدي</span>
        <span class="page-meta-pill"><i class="fas fa-calendar-alt"></i> المنهج العراقي المعتمد</span>
      </div>
    </article>

    ${art.sections.map((sec) => `<section class="glass-panel accent">
      <h2><i class="fas fa-lightbulb"></i> ${esc(sec.heading)}</h2>
      <p style="margin-bottom:12px;">${esc(sec.body)}</p>
      <ul class="clean-list">
        ${sec.points.map((pt) => `<li><i class="fas fa-check-circle"></i> <span>${esc(pt)}</span></li>`).join("\n        ")}
      </ul>
    </section>`).join("\n    ")}

    <section class="glass-panel">
      <h2><i class="fas fa-question-circle"></i> أسئلة وزارية ومفاهيمية مرتبطة بالمقال</h2>
      <div class="faq-list">
        ${ch.ministerialFaqs.map((f) => `<div class="faq-item"><h3>${esc(f.q)}</h3><p>${esc(f.a)}</p></div>`).join("\n        ")}
      </div>
      <div class="subpage-links-row">
        <a href="../chapters/${ch.slug}.html" class="btn-quantum-pulse"><i class="fas fa-book"></i> <span>الانتقال لصفحة ${esc(ch.title)}</span></a>
        <a href="../labs/${ch.labSlug}.html" class="btn-glass-holo"><i class="fas fa-flask"></i> <span>تشغيل محاكي الفصل</span></a>
      </div>
    </section>
    ${renderChapterPager(ci, (c) => `${c.articleSlug}.html`, (c) => c.title)}
  </div>
</main>`;

  writeOut(
    relPath,
    renderHead({
      title: art.seoTitle,
      description: art.seoDescription,
      relPath,
      prefix: "../",
      ogType: "article",
      schemaGraph: schema
    }) + "\n" + renderHeader("../", "chapters") + "\n" + body + "\n" + renderFooter("../")
  );
}

// =======================================================
// 5. Full Multi-Chapter Lab Hub (lab.html)
// =======================================================
{
  const relPath = "lab.html";
  sitemapUrls.push(`${baseUrl}/${relPath}`);
  const title = "المعمل التفاعلي الشامل لجميع فصول الفيزياء (9 فصول) | أ. مؤيد سليم الزيدي";
  const desc = "مختبر الفيزياء التفاعلي لطلبة السادس العلمي في العراق: تجارب وأنشطة عملية للمتسعات، الحث، التيار المتناوب، الموجات، البصريات، الفيزياء الحديثة والنسبية، الإلكترونيات، الأطياف، والنووية.";
  const bc = [
    { name: "الرئيسية", href: "index.html", url: `${baseUrl}/` },
    { name: "المعمل التفاعلي الشامل", href: "lab.html", url: `${baseUrl}/${relPath}` }
  ];
  const body = `<main class="page-shell" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("", bc)}
    <article class="page-hero-card">
      <span class="lab-badge">بوابة أوائل العراق 🇮🇶 • المعمل التفاعلي الشامل (الفصول 1 إلى 9)</span>
      <h1>المعمل التفاعلي الشامل لفيزياء السادس العلمي</h1>
      <p class="page-hero-lead">${esc(desc)}</p>
    </article>

    <div data-lab-root="1"></div>
    <div data-lab3d-root="1"></div>

    <section class="glass-panel" style="margin-top:32px;">
      <h2><i class="fas fa-external-link-alt"></i> صفحات التجارب المستقلة لكل فصل</h2>
      <div class="content-grid-3">
        ${currData.chapters.map((c) => `<div class="law-card">
          <strong>${c.num}. ${esc(c.title)}</strong>
          <p class="law-notes">${esc(c.lab.goal)}</p>
          <a href="labs/${c.labSlug}.html" class="btn-open-chap">فتح صفحة التجربة <i class="fas fa-arrow-left"></i></a>
        </div>`).join("\n        ")}
      </div>
    </section>
  </div>
</main>`;

  writeOut(
    relPath,
    renderHead({
      title,
      description: desc,
      relPath,
      prefix: "",
      ogType: "website",
      schemaGraph: [
        { "@type": "LearningResource", "name": title, "description": desc, "author": personRef(), "provider": orgRef(), "url": `${baseUrl}/${relPath}` },
        makeBreadcrumbsSchema(bc)
      ]
    }) + "\n" + renderHeader("", "lab") + "\n" + body + "\n" + renderFooter("", `<script src="js/site-data.js"></script>\n  <script src="js/labs-engine.js"></script>\n  <script src="js/lab3d-engine.js"></script>\n  <script src="js/showcase.js"></script>`)
  );
}

// =======================================================
// 6. Free Laws, Ministerial & Review Library (library.html)
// =======================================================
{
  const relPath = "library.html";
  sitemapUrls.push(`${baseUrl}/${relPath}`);
  const title = "مكتبة القوانين والوزاريات (2013 - 2026) والمراجعات | بوابة أوائل العراق 🇮🇶";
  const desc = "مكتبة شاملة لجميع قوانين فيزياء السادس العلمي بالوحدات القياسية، وأهم الأسئلة الوزارية (2013 - 2026) والمراجعات المركزة للفصول التسعة في العراق.";
  const bc = [
    { name: "الرئيسية", href: "index.html", url: `${baseUrl}/` },
    { name: "المكتبة المجانية", href: "library.html", url: `${baseUrl}/${relPath}` }
  ];

  const body = `<main class="page-shell" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("", bc)}
    <article class="page-hero-card">
      <span class="lab-badge">FREE PHYSICS LIBRARY • مجاناً للجميع</span>
      <h1>المكتبة المجانية للقوانين والوزاريات والمراجعات</h1>
      <p class="page-hero-lead">${esc(desc)}</p>
      <div class="subpage-links-row">
        <a href="search.html" class="btn-quantum-pulse"><i class="fas fa-search"></i> <span>ابحث في القوانين والوزاريات</span></a>
        <a href="https://t.me/Muaid92" target="_blank" rel="noopener noreferrer" class="btn-glass-holo"><i class="fab fa-telegram-plane"></i> <span>ملفات وملازم التليكرام</span></a>
      </div>
    </article>

    <nav class="chapter-jump-strip" aria-label="الانتقال السريع بين الفصول">
      ${currData.chapters.map((c) => `<a href="#${c.slug}" class="chapter-jump-pill">${c.num}. ${esc(c.title)}</a>`).join("\n      ")}
    </nav>

    ${currData.chapters.map((c) => `<section class="glass-panel accent" id="${c.slug}">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
        <h2 style="margin-bottom:0;"><i class="fas fa-book-open"></i> ${esc(c.fullTitle)}</h2>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <a href="chapters/${c.slug}.html" class="btn-open-chap">صفحة الفصل</a>
          <a href="articles/${c.articleSlug}.html" class="btn-open-chap">مراجعة الفصل</a>
        </div>
      </div>
      <div class="laws-grid" style="margin-bottom:18px;">
        ${c.laws.map((l) => `<div class="law-card">
          <div class="law-card-head"><strong>${esc(l.name)}</strong><span class="law-unit">${esc(l.unit)}</span></div>
          <div class="law-formula">${esc(l.formula)}</div>
          <p class="law-notes">${esc(l.notes)}</p>
        </div>`).join("\n        ")}
      </div>
      <div class="faq-list">
        ${c.ministerialFaqs.map((f) => `<div class="faq-item"><h3>${esc(f.q)}</h3><p>${esc(f.a)}</p></div>`).join("\n        ")}
      </div>
    </section>`).join("\n    ")}
  </div>
</main>`;

  writeOut(
    relPath,
    renderHead({
      title,
      description: desc,
      relPath,
      prefix: "",
      ogType: "website",
      schemaGraph: [
        { "@type": "CollectionPage", "name": title, "description": desc, "publisher": orgRef(), "url": `${baseUrl}/${relPath}` },
        makeBreadcrumbsSchema(bc)
      ]
    }) + "\n" + renderHeader("", "library") + "\n" + body + "\n" + renderFooter("")
  );
}

// =======================================================
// 7. Verified CV & Qualifications Page (about.html)
// =======================================================
{
  const relPath = "about.html";
  sitemapUrls.push(`${baseUrl}/${relPath}`);
  const title = "السيرة الذاتية والمؤهلات العلمية | الأستاذ مؤيد سليم الزيدي";
  const desc = "السيرة الذاتية والخبرة التدريسية للأستاذ مؤيد سليم الزيدي مدرّس فيزياء السادس العلمي في العراق ومؤسس بوابة أوائل العراق وسلسلة معسكر الفيزياء.";
  const bc = [
    { name: "الرئيسية", href: "index.html", url: `${baseUrl}/` },
    { name: "السيرة الذاتية", href: "about.html", url: `${baseUrl}/${relPath}` }
  ];

  const body = `<main class="page-shell" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("", bc)}
    <article class="page-hero-card">
      <div style="display:flex; align-items:center; gap:24px; flex-wrap:wrap;">
        <img src="img/teacher.jpg" alt="الأستاذ مؤيد سليم الزيدي" width="140" height="140" style="border-radius:50%; border:3px solid var(--maroon-glow); box-shadow: 0 0 28px rgba(190, 24, 75, 0.45);">
        <div style="flex:1; min-width:260px;">
          <span class="lab-badge">PROFILE & QUALIFICATIONS</span>
          <h1>الأستاذ مؤيد سليم الزيدي</h1>
          <p class="page-hero-lead">${esc(siteData.about.role)} — ${esc(siteData.about.bio)}</p>
        </div>
      </div>
      <div class="about-stats-row" style="margin-top:24px;">
        <div class="about-stat"><strong class="stat-plus">1800</strong><span>درجة 100 (2026)</span></div>
        <div class="about-stat"><strong>245</strong><span>أوائل العراق (2026)</span></div>
        <div class="about-stat"><strong class="stat-plus">1.19M</strong><span>مشترك يوتيوب</span></div>
        <div class="about-stat"><strong class="stat-plus">228M</strong><span>مشاهدة تعليمية</span></div>
      </div>
    </article>

    <div class="content-grid-2">
      <section class="glass-panel accent">
        <h2><i class="fas fa-graduation-cap"></i> المؤهلات والخبرة التدريسية الموثقة</h2>
        <ul class="clean-list">
          <li><i class="fas fa-check-circle"></i> <span><strong>الاختصاص العلمي:</strong> ${esc(siteData.cv.academicDegree)}</span></li>
          <li><i class="fas fa-check-circle"></i> <span><strong>الخبرة الرقمية:</strong> ${esc(siteData.cv.teachingStartYear)} — بأكثر من 1.19 مليون مشترك و228 مليون مشاهدة.</span></li>
          <li><i class="fas fa-check-circle"></i> <span><strong>أماكن التدريس الحضوري في بغداد:</strong> ${siteData.cv.centers.map(esc).join(" • ")}</span></li>
          <li><i class="fas fa-check-circle"></i> <span><strong>الهوية التعليمية:</strong> ${esc(officialBrand)}</span></li>
        </ul>
      </section>

      <section class="glass-panel">
        <h2><i class="fas fa-book"></i> المؤلفات والملازم المعتمدة</h2>
        <ul class="clean-list">
          ${siteData.cv.publications.map((pub) => `<li><i class="fas fa-file-alt"></i> <span>${esc(pub)}</span></li>`).join("\n          ")}
        </ul>
      </section>
    </div>

    <div class="royal-banner-showcase">
      <div class="royal-banner-frame">
        <img src="img/banner.jpg" alt="الأستاذ مؤيد سليم الزيدي - أماكن التدريس" width="2560" height="424" loading="lazy">
      </div>
    </div>
  </div>
</main>`;

  writeOut(
    relPath,
    renderHead({
      title,
      description: desc,
      relPath,
      prefix: "",
      ogType: "profile",
      schemaGraph: [
        { "@type": "ProfilePage", "mainEntity": personRef(), "url": `${baseUrl}/${relPath}` },
        personRef(),
        makeBreadcrumbsSchema(bc)
      ]
    }) + "\n" + renderHeader("", "about") + "\n" + body + "\n" + renderFooter("")
  );
}

// =======================================================
// 8. Verified Results Archive Page (results.html)
// =======================================================
{
  const relPath = "results.html";
  sitemapUrls.push(`${baseUrl}/${relPath}`);
  const title = "أرشيف نتائج الطلاب والأوائل لكل سنة ودور | أ. مؤيد سليم الزيدي";
  const desc = "الأرشيف الموثق لنتائج وإحصائيات طلبة الأستاذ مؤيد سليم الزيدي والحاصلين على الدرجة الكاملة 100 في فيزياء السادس العلمي في العراق.";
  const bc = [
    { name: "الرئيسية", href: "index.html", url: `${baseUrl}/` },
    { name: "أرشيف النتائج والأوائل", href: "results.html", url: `${baseUrl}/${relPath}` }
  ];

  const body = `<main class="page-shell" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("", bc)}
    <article class="page-hero-card">
      <span class="lab-badge">VERIFIED HONOR ARCHIVE</span>
      <h1>أرشيف نتائج الطلاب والأوائل لكل سنة ودور</h1>
      <p class="page-hero-lead">${esc(siteData.resultsArchive.summaryNote)}</p>
      <div class="about-stats-row" style="margin-top:24px;">
        <div class="about-stat"><strong class="stat-plus">1800</strong><span>طالب نال 100 في الفيزياء (2026)</span></div>
        <div class="about-stat"><strong>245</strong><span>من أوائل العراق للدورين (2026)</span></div>
        <div class="about-stat"><strong>9</strong><span>فصول منهج موحد مغطاة بالكامل</span></div>
        <div class="about-stat"><strong>2018</strong><span>بداية العطاء على يوتيوب</span></div>
      </div>
    </article>

    <section class="glass-panel accent">
      <h2><i class="fas fa-trophy"></i> السجل السنوي الموثق</h2>
      <div class="archive-table-wrap">
        <table class="archive-table">
          <thead>
            <tr>
              <th>السنة الدراسية</th>
              <th>الدور الامتحاني</th>
              <th>الحاصلون على 100</th>
              <th>الأوائل على العراق</th>
              <th>حالة التوثيق والملاحظات</th>
            </tr>
          </thead>
          <tbody id="resultsArchiveTbody">
            ${siteData.resultsArchive.records.map((r) => `<tr>
              <td><strong class="kpi-gold-pill">${esc(r.year)}</strong></td>
              <td>${esc(r.round)}</td>
              <td><span class="fame-score-pill" style="margin-top:0;">${esc(r.hundredsCount)}</span></td>
              <td><strong class="kpi-gold-pill">${esc(r.topIraqCount)}</strong></td>
              <td>${esc(r.verifiedStatus)} — ${esc(r.notes)}</td>
            </tr>`).join("\n            ")}
          </tbody>
        </table>
      </div>
    </section>

    <section class="glass-panel">
      <h2><i class="fas fa-award"></i> نماذج موثقة من شهادات الأوائل</h2>
      <div class="fame-grid" style="margin-top:16px;">
        ${siteData.fame.testimonials.map((t) => `<div class="fame-badge-card">
          <div class="fame-top-row">
            <div class="fame-avatar">${esc(t.initial)}</div>
            <div class="fame-details"><h4>${esc(t.name)}</h4><span>${esc(t.role)}</span></div>
          </div>
          <p style="color:var(--text-dim); font-size:0.92rem; line-height:1.8;">${esc(t.quote)}</p>
          <span class="fame-score-pill">${esc(t.score)}</span>
        </div>`).join("\n        ")}
      </div>
    </section>
  </div>
</main>`;

  writeOut(
    relPath,
    renderHead({
      title,
      description: desc,
      relPath,
      prefix: "",
      ogType: "website",
      schemaGraph: [
        { "@type": "CollectionPage", "name": title, "description": desc, "publisher": orgRef(), "url": `${baseUrl}/${relPath}` },
        makeBreadcrumbsSchema(bc)
      ]
    }) + "\n" + renderHeader("", "results") + "\n" + body + "\n" + renderFooter("")
  );
}

// =======================================================
// 8b. Verified Bookstores & Distribution Network Page (bookstores.html)
// =======================================================
{
  const relPath = "bookstores.html";
  sitemapUrls.push(`${baseUrl}/${relPath}`);
  const bCfg = siteData.bookstores || {};
  const stores = Array.isArray(bCfg.stores) ? bCfg.stores : [];
  const title = "مراكز بيع ملازم الأستاذ مؤيد سليم الزيدي في العراق | وكلاء دار المشرق";
  const desc = "دليل المكتبات المعتمدة ووكلاء مطبعة دار المشرق لبيع وتوصيل ملازم الفيزياء للأستاذ مؤيد سليم الزيدي في بغداد والمحافظات العراقية مع أرقام الهواتف والعناوين.";
  const bc = [
    { name: "الرئيسية", href: "index.html", url: `${baseUrl}/` },
    { name: "مراكز بيع الملازم", href: "bookstores.html", url: `${baseUrl}/${relPath}` }
  ];

  const body = `<main class="page-shell" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("", bc)}
    <article class="page-hero-card">
      <span class="lab-badge">${esc(bCfg.eyebrow || "OFFICIAL BOOKSTORES")}</span>
      <h1>مراكز بيع ملازم الأستاذ مؤيد سليم الزيدي في العراق</h1>
      <p class="page-hero-lead">${esc(bCfg.subtitle || desc)}</p>
      <div class="subpage-links-row">
        <a href="https://wa.me/${esc(String(bCfg.whatsappDelivery || "9647744888822").replace(/[^0-9]/g, ""))}" target="_blank" rel="noopener noreferrer" class="btn-quantum-pulse"><i class="fab fa-whatsapp"></i> <span>توصيل دار المشرق: <span dir="ltr" style="unicode-bidi:isolate;">${esc(bCfg.whatsappDisplay || "0774 488 8822")}</span></span></a>
        <a href="${esc(bCfg.telegramPartnerUrl || "https://t.me/sham1lib")}" target="_blank" rel="noopener noreferrer" class="btn-glass-holo"><i class="fab fa-telegram-plane"></i> <span>${esc(bCfg.telegramPartnerName || "مكتبة الشام")}</span></a>
        <a href="${esc(bCfg.publisherUrl || "https://www.dar-almashreq.org")}" target="_blank" rel="noopener noreferrer" class="btn-glass-holo"><i class="fas fa-print"></i> <span>بوابة وكلاء دار المشرق (194+ مكتبة)</span></a>
      </div>
    </article>

    <section class="glass-panel accent">
      <h2 style="margin-bottom:18px;"><i class="fas fa-store"></i> ابحث عن أقرب مكتبة معتمدة حسب محافظتك</h2>
      <div data-bookstores-root="1"></div>
    </section>

    <section class="glass-panel">
      <h2><i class="fas fa-list"></i> الجدول المرجعي الكامل للمكتبات المعتمدة (للفهرسة والطباعة)</h2>
      <div class="archive-table-wrap">
        <table class="archive-table">
          <thead>
            <tr>
              <th>المحافظة</th>
              <th>المنطقة</th>
              <th>اسم المكتبة / الوكيل</th>
              <th>العنوان الكامل</th>
              <th>الهاتف</th>
            </tr>
          </thead>
          <tbody>
            ${stores.map((s) => `<tr>
              <td><strong class="kpi-gold-pill">${esc(s.gov)}</strong></td>
              <td>${esc(s.area)}</td>
              <td><strong>${esc(s.name)}</strong></td>
              <td>${esc(s.address)}</td>
              <td style="direction:ltr; font-family:var(--font-mono);">${s.phone ? esc(s.phone) : "وكيل معتمد"}</td>
            </tr>`).join("\n            ")}
          </tbody>
        </table>
      </div>
    </section>
  </div>
</main>`;

  writeOut(
    relPath,
    renderHead({
      title,
      description: desc,
      relPath,
      prefix: "",
      ogType: "website",
      schemaGraph: [
        {
          "@type": "CollectionPage",
          "name": title,
          "description": desc,
          "publisher": orgRef(),
          "url": `${baseUrl}/${relPath}`,
          "mainEntity": {
            "@type": "ItemList",
            "numberOfItems": stores.length,
            "itemListElement": stores.map((s, idx) => ({
              "@type": "ListItem",
              "position": idx + 1,
              "name": `${s.name} (${s.gov} - ${s.area}): ${s.address}`
            }))
          }
        },
        makeBreadcrumbsSchema(bc)
      ]
    }) + "\n" + renderHeader("", "bookstores") + "\n" + body + "\n" + renderFooter("", `<script src="js/site-data.js"></script>\n  <script src="js/bookstores.js"></script>`)
  );
}

// =======================================================
// 8c. Galas, Honors & Documentary Articles (galas.html + 2 articles)
// =======================================================
{
  const relPath = "galas.html";
  sitemapUrls.push(`${baseUrl}/${relPath}`);
  const galasCfg = siteData.galas || { items: [] };
  const honorsCfg = siteData.honors || { shorts: [], articles: [] };
  const title = "حفلات تخرج أوائل العراق والإنجازات التاريخية | أ. مؤيد سليم الزيدي";
  const desc = "أرشيف حفلات تخرج أوائل العراق (2022–2026) في بغداد والموصل وكركوك وأربيل، واختيار السفير الفنلندي، وعضوية الاتحاد الدولي للفيزياء، والمختبرات الافتراضية.";
  const bc = [
    { name: "الرئيسية", href: "index.html", url: `${baseUrl}/` },
    { name: "الحفلات والإنجازات التاريخية", href: "galas.html", url: `${baseUrl}/${relPath}` }
  ];
  const body = `<main class="page-shell galas-royal-page" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("", bc)}
    <article class="galas-royal-hero">
      <div class="galas-hero-spotlight" aria-hidden="true"></div>
      <div class="galas-hero-inner">
        <span class="lab-badge" id="galasEyebrow">${esc(galasCfg.eyebrow || "IRAQ TOPPERS GRADUATION GALAS")}</span>
        <h1>موسوعة حفلات تخرج أوائل العراق والإنجازات الدولية</h1>
        <p class="page-hero-lead">${esc(desc)}</p>
        <div class="galas-kpi-strip">
          <div class="galas-kpi-box"><strong>${(galasCfg.items || []).length}</strong><span>حفل تخرج مركزي</span></div>
          <div class="galas-kpi-box"><strong>${(honorsCfg.shorts || []).length}</strong><span>اعتمادات وإنجازات دولية</span></div>
          <div class="galas-kpi-box"><strong>2018 – 2026</strong><span>توثيق تاريخي متواصل</span></div>
          <div class="galas-kpi-box"><strong>كل العراق</strong><span>بغداد • الموصل • كركوك • أربيل</span></div>
        </div>
        <div class="galas-jump-pills">
          <a href="#galasStageSection" class="btn-quantum-pulse"><i class="fas fa-film"></i> <span>مسرح الحفلات</span></a>
          <a href="#honorsStageSection" class="btn-glass-holo"><i class="fas fa-award"></i> <span>الإنجازات والوثائق</span></a>
          <a href="lab.html" class="btn-glass-holo"><i class="fas fa-cube"></i> <span>المعمل التفاعلي 3D</span></a>
        </div>
      </div>
    </article>

    <section class="galas-showcase-panel" id="galasStageSection">
      <div class="galas-panel-head">
        <span class="lab-badge" style="margin-bottom:8px;">IRAQ TOPPERS CINEMA</span>
        <h2 id="galasTitle"><i class="fas fa-graduation-cap"></i> مسرح حفلات تخرج أوائل العراق</h2>
        <p id="galasSubtitle" style="color:var(--text-dim);">${esc(galasCfg.subtitle || "شاهد جميع حفلات تكريم أوائل العراق مباشرة داخل المسرح التفاعلي")}</p>
      </div>
      <div data-galas-root="1"></div>
    </section>

    <section class="galas-showcase-panel honors-panel" id="honorsStageSection">
      <div class="galas-panel-head">
        <span class="lab-badge" id="honorsEyebrow" style="margin-bottom:8px;">${esc(honorsCfg.eyebrow || "INTERNATIONAL HONORS & MILESTONES")}</span>
        <h2 id="honorsTitle"><i class="fas fa-award"></i> الإنجازات التاريخية والاعتمادات الدولية</h2>
        <p id="honorsSubtitle" style="color:var(--text-dim);">${esc(honorsCfg.subtitle || "اختيار السفير الفنلندي، التمثيل العراقي في المختبرات الافتراضية، وعضوية الاتحاد الدولي للفيزياء")}</p>
      </div>
      <div data-honors-root="1"></div>
    </section>
  </div>
</main>`;

  const videosSchema = (galasCfg.items || []).slice(0, 8).map((g) => ({
    "@type": "VideoObject",
    "name": g.title,
    "description": g.title,
    "thumbnailUrl": `https://i.ytimg.com/vi/${g.videoId}/hqdefault.jpg`,
    "uploadDate": "2026-01-01T00:00:00+03:00",
    "contentUrl": g.url,
    "author": personRef(),
    "publisher": orgRef()
  }));

  writeOut(
    relPath,
    renderHead({
      title,
      description: desc,
      relPath,
      prefix: "",
      ogType: "website",
      schemaGraph: [
        { "@type": "CollectionPage", "name": title, "description": desc, "publisher": orgRef(), "url": `${baseUrl}/${relPath}` },
        makeBreadcrumbsSchema(bc)
      ].concat(videosSchema)
    }) + "\n" + renderHeader("", "galas") + "\n" + body + "\n" + renderFooter("", `<script src="js/site-data.js"></script>\n  <script src="js/showcase.js"></script>`)
  );
}

// Standalone Documentary Articles from Uploaded Archive Images
const docArticles = [
  {
    relPath: "articles/pioneer-virtual-labs-2019.html",
    title: "ممثلو العراق للتباحث مع الوفد التعليمي الصيني حول دخول أول المختبرات الافتراضية",
    seoTitle: "توثيق ممثلي العراق مع الوفد التعليمي الصيني للمختبرات الافتراضية | أ. مؤيد سليم الزيدي",
    desc: "وثيقة تاريخية بتاريخ 27 شباط 2019 لاجتماع الأستاذ مؤيد سليم الزيدي مع الوفد التعليمي الصيني للإعداد والتدريب على إدخال المختبرات الافتراضية للسبورة الذكية في العراق.",
    date: "2019-02-27",
    dateAr: "27 شباط 2019",
    badge: "المختبرات الافتراضية",
    imgPath: "img/archive/chinese-delegation-2019.jpg",
    paragraphs: [
      "تاريخنا وبكل عز وفخر: تم اختيارنا ممثلين عن العراق للتباحث مع الوفد التعليمي الصيني في دخول أول المختبرات الافتراضية للمدارس العراقية.",
      "نص التوثيق المؤرّخ في 27 شباط 2019: «اليوم اجتماع ومناقشات مع الوفد التعليمي الصيني في الإعداد والتدريب حول المختبرات الافتراضية على السبورة الذكية المستخدمة في الدول المتقدمة، إن شاء الله عن قريب هذه التقنية المتقدمة تدخل إلى مدارسنا».",
      "وقد تُوِّجت هذه الرؤية التعليمية بتطوير بيئة المعامل التفاعلية وتطبيق بوابة أوائل العراق لإدخال التعليم التفاعلي ثلاثي الأبعاد 3D لطلبة السادس العلمي في العراق."
    ]
  },
  {
    relPath: "articles/international-physics-union-2018.html",
    title: "عضوية الاتحاد الدولي للفيزياء — ممثلاً عن جمهورية العراق",
    seoTitle: "عضوية الأستاذ مؤيد سليم أرحيم حمزة في الاتحاد الدولي للفيزياء عن العراق",
    desc: "وثيقة بطاقة عضوية الأستاذ مؤيد سليم أرحيم حمزة في الاتحاد الدولي للفيزياء (المكتب التنفيذي للأمانة العامة) ممثلاً عن جمهورية العراق بتاريخ إصدار 2018/6/16.",
    date: "2018-06-16",
    dateAr: "16 حزيران 2018",
    badge: "الاتحاد الدولي للفيزياء",
    imgPath: "img/archive/international-physics-union-2018.jpg",
    paragraphs: [
      "تاريخنا بكل فخر: عضوية الاتحاد الدولي للفيزياء — ممثل العراق.",
      "نص بيان الأمانة العامة للمكتب التنفيذي للاتحاد الدولي للفيزياء: «الزملاء الزميلات الكرام: وبعد استيفاء كافة المتطلبات بشأن طلب العضوية نبارك للأستاذ مؤيد سليم أرحيم حمزة من جمهورية العراق للانضمام إلى مسيرة الاتحاد الدولي للفيزياء يداً بيد نحو تعليم أفضل».",
      "بيانات بطاقة العضوية الموثقة: الاسم: مؤيد سليم أرحيم حمزة • الصفة: عضواً • الدولة: العراق • تاريخ الإصدار: 2018/6/16م."
    ]
  }
];

for (const doc of docArticles) {
  sitemapUrls.push(`${baseUrl}/${doc.relPath}`);
  const bc = [
    { name: "الرئيسية", href: "../index.html", url: `${baseUrl}/` },
    { name: "الحفلات والإنجازات", href: "../galas.html", url: `${baseUrl}/galas.html` },
    { name: doc.title, href: doc.relPath.split("/")[1], url: `${baseUrl}/${doc.relPath}` }
  ];
  const body = `<main class="page-shell" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("../", bc)}
    <article class="page-hero-card">
      <span class="lab-badge">${esc(doc.badge)} • ${esc(doc.dateAr)}</span>
      <h1>${esc(doc.title)}</h1>
      <p class="page-hero-lead">${esc(doc.desc)}</p>
    </article>

    <div class="content-grid-2">
      <section class="glass-panel accent">
        <h2><i class="fas fa-image"></i> الوثيقة التاريخية المصوّرة</h2>
        <img src="../${doc.imgPath}" alt="${esc(doc.title)}" style="width:100%; border-radius:var(--radius-md); border:1px solid var(--border-maroon);">
      </section>
      <section class="glass-panel">
        <h2><i class="fas fa-file-alt"></i> تفاصيل التوثيق</h2>
        <div class="faq-list">
          ${doc.paragraphs.map((p) => `<div class="faq-item"><p>${esc(p)}</p></div>`).join("\n          ")}
        </div>
        <div class="subpage-links-row">
          <a href="../galas.html" class="btn-quantum-pulse"><i class="fas fa-award"></i> <span>كل الحفلات والإنجازات</span></a>
          <a href="../lab.html" class="btn-glass-holo"><i class="fas fa-cube"></i> <span>المعمل التفاعلي 3D</span></a>
        </div>
      </section>
    </div>
  </div>
</main>`;

  writeOut(
    doc.relPath,
    renderHead({
      title: doc.seoTitle,
      description: doc.desc,
      relPath: doc.relPath,
      prefix: "../",
      ogType: "article",
      schemaGraph: [
        {
          "@type": "Article",
          "headline": doc.title,
          "description": doc.desc,
          "inLanguage": "ar-IQ",
          "datePublished": doc.date,
          "dateModified": todayIso,
          "image": `${baseUrl}/${doc.imgPath}`,
          "author": personRef(),
          "publisher": orgRef(),
          "mainEntityOfPage": `${baseUrl}/${doc.relPath}`
        },
        makeBreadcrumbsSchema(bc)
      ]
    }) + "\n" + renderHeader("../", "galas") + "\n" + body + "\n" + renderFooter("../")
  );
}

// =======================================================
// 9. Internal Arabic Search Engine Page (search.html) + Search Index
// =======================================================
const searchItems = [];
for (const ch of currData.chapters) {
  searchItems.push({
    type: "chapter",
    typeLabel: "فصل المنهج",
    chapterId: ch.id,
    chapterTitle: ch.fullTitle,
    title: ch.fullTitle,
    snippet: ch.summary,
    keywords: ch.topics.join(" "),
    url: `chapters/${ch.slug}.html`
  });
  searchItems.push({
    type: "lecture",
    typeLabel: "محاضرات يوتيوب",
    chapterId: ch.id,
    chapterTitle: ch.fullTitle,
    title: `محاضرات ${ch.title}`,
    snippet: ch.lectureTopics.join(" | "),
    keywords: ch.title,
    url: `lectures/${ch.lecturesSlug}.html`
  });
  searchItems.push({
    type: "lab",
    typeLabel: "تجربة تفاعلية",
    chapterId: ch.id,
    chapterTitle: ch.fullTitle,
    title: `المعمل التفاعلي: ${ch.title}`,
    snippet: ch.lab.goal,
    keywords: ch.title + " محاكاة تجربة",
    url: `labs/${ch.labSlug}.html`
  });
  searchItems.push({
    type: "article",
    typeLabel: "مقال تعليمي",
    chapterId: ch.id,
    chapterTitle: ch.fullTitle,
    title: ch.article.title,
    snippet: ch.article.intro,
    keywords: ch.article.seoDescription,
    url: `articles/${ch.articleSlug}.html`
  });
  for (const law of ch.laws) {
    searchItems.push({
      type: "law",
      typeLabel: "قانون فيزيائي",
      chapterId: ch.id,
      chapterTitle: ch.fullTitle,
      title: law.name,
      formula: law.formula,
      snippet: `${law.unit} — ${law.notes}`,
      keywords: law.name + " " + law.unit,
      url: `library.html#${ch.slug}`
    });
  }
  for (const faq of ch.ministerialFaqs) {
    searchItems.push({
      type: "faq",
      typeLabel: "سؤال وزاري",
      chapterId: ch.id,
      chapterTitle: ch.fullTitle,
      title: faq.q,
      snippet: faq.a,
      keywords: faq.q,
      url: `chapters/${ch.slug}.html`
    });
  }
}

for (const st of (siteData.bookstores && siteData.bookstores.stores) || []) {
  searchItems.push({
    type: "bookstore",
    typeLabel: "مكتبة ووكيل ملازم",
    chapterId: "BOOKSTORES",
    chapterTitle: `${st.gov} — ${st.area}`,
    title: st.name,
    snippet: `${st.address}${st.phone ? " • هاتف: " + st.phone : ""}`,
    keywords: `${st.gov} ${st.area} ${st.name} ملازم دار المشرق`,
    url: "bookstores.html"
  });
}

for (const g of (siteData.galas && siteData.galas.items) || []) {
  searchItems.push({
    type: "article",
    typeLabel: "حفل أوائل العراق",
    chapterId: "GALAS",
    chapterTitle: g.tag || "حفلات التخرج",
    title: g.title,
    snippet: `توثيق مرئي — ${g.tag || ""}`,
    keywords: `حفل تخرج أوائل العراق ${g.tag} ${g.title}`,
    url: "galas.html"
  });
}

for (const art of (siteData.honors && siteData.honors.articles) || []) {
  searchItems.push({
    type: "article",
    typeLabel: "مقال توثيقي",
    chapterId: "HONORS",
    chapterTitle: art.badge || "إنجازات تاريخية",
    title: art.title,
    snippet: art.summary,
    keywords: `${art.badge} ${art.date} ${art.title}`,
    url: art.url
  });
}

writeOut("data/search-index.json", JSON.stringify(searchItems, null, 2) + "\n");
writeOut("js/search-index.js", "window.__SEARCH_INDEX__ = " + JSON.stringify(searchItems) + ";\n");

{
  const relPath = "search.html";
  sitemapUrls.push(`${baseUrl}/${relPath}`);
  const title = "محرك البحث الداخلي للمحاضرات والقوانين والوزاريات | أ. مؤيد سليم الزيدي";
  const desc = "ابحث بسرعة في محاضرات فيزياء السادس العلمي، القوانين الفيزيائية، التجارب التفاعلية، والأسئلة الوزارية المقررة في العراق.";
  const bc = [
    { name: "الرئيسية", href: "index.html", url: `${baseUrl}/` },
    { name: "محرك البحث الداخلي", href: "search.html", url: `${baseUrl}/${relPath}` }
  ];

  const body = `<main class="page-shell" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("", bc)}
    <article class="page-hero-card">
      <span class="lab-badge">البحث في المنهج</span>
      <h1>محرك البحث الداخلي للمحاضرات والأسئلة الوزارية</h1>
      <p class="page-hero-lead">ابحث باللغة العربية عن أي فصل، قانون فيزيائي، محاضرة، تجربة تفاعلية، أو سؤال وزاري عبر الفصول التسعة.</p>
    </article>

    <section class="glass-panel accent">
      <div class="search-bar-box">
        <input type="search" id="siteSearchInput" class="search-input" placeholder="اكتب للبحث مثلاً: المتسعات، فاراداي، الرنين، النسبية، جهد القطع..." aria-label="البحث في المنهج">
        <select id="siteSearchType" class="search-select" aria-label="تصفية حسب النوع">
          <option value="all">جميع الأقسام</option>
          <option value="chapter">الفصول</option>
          <option value="lecture">المحاضرات</option>
          <option value="law">القوانين</option>
          <option value="faq">الأسئلة الوزارية</option>
          <option value="lab">التجارب التفاعلية</option>
          <option value="article">المقالات والشروحات</option>
          <option value="bookstore">مراكز بيع الملازم</option>
        </select>
        <select id="siteSearchChapter" class="search-select" aria-label="تصفية حسب الفصل">
          <option value="all">كل الفصول التسعة</option>
          ${currData.chapters.map((c) => `<option value="${c.id}">${c.num}. ${esc(c.title)}</option>`).join("\n          ")}
        </select>
      </div>
      <p id="siteSearchStats" style="color:var(--text-ghost); font-size:0.88rem; margin-bottom:18px;"></p>
      <div id="siteSearchGrid" class="search-results-grid"></div>
    </section>
  </div>
</main>`;

  writeOut(
    relPath,
    renderHead({
      title,
      description: desc,
      relPath,
      prefix: "",
      ogType: "website",
      schemaGraph: [
        { "@type": "SearchResultsPage", "name": title, "description": desc, "url": `${baseUrl}/${relPath}` },
        makeBreadcrumbsSchema(bc)
      ]
    }) + "\n" + renderHeader("", "search") + "\n" + body + "\n" + renderFooter("", `<script src="js/search-index.js"></script>\n  <script src="js/search-engine.js"></script>`)
  );
}

// =======================================================
// 9b. Daily Interactive Student Platform (platform.html), Enroll 2027 (enroll.html), Privacy Policy (privacy.html)
// =======================================================
{
  const relPath = "platform.html";
  sitemapUrls.push(`${baseUrl}/${relPath}`);
  const title = "الامتحانات الوزارية وجدول الدراسة ودوري الأوائل | بوابة أوائل العراق 🇮🇶";
  const desc = "صفحة الدراسة والامتحانات اليومية لطلبة فيزياء السادس العلمي في العراق: امتحانات وزارية لكل فصل، تنظيم المحاضرات المتراكمة، حل المسائل، دوري الأوائل، وبطاقات حفظ القوانين.";
  const bc = [
    { name: "الرئيسية", href: "index.html", url: `${baseUrl}/` },
    { name: "الدراسة والامتحانات", href: "platform.html", url: `${baseUrl}/${relPath}` }
  ];
  const body = `<main class="page-shell" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("", bc)}
    <article class="page-hero-card">
      <span class="lab-badge">بوابة أوائل العراق 🇮🇶 • الدراسة والامتحانات</span>
      <h1>طريقك اليومي نحو الـ 100 في الفيزياء</h1>
      <p class="page-hero-lead">امتحن نفسك بالأسئلة الوزارية لكل فصل، تعرّف على المواضيع التي تحتاج مراجعة، رتّب جدول محاضراتك، وتنافس مع طلبة المحافظات في دوري الأوائل.</p>
    </article>

    <div id="studentPlatformApp"></div>
  </div>
</main>`;

  writeOut(
    relPath,
    renderHead({
      title,
      description: desc,
      relPath,
      prefix: "",
      ogType: "website",
      extraStyles: `<link rel="stylesheet" href="css/platform.css">`,
      schemaGraph: [
        { "@type": "LearningResource", "name": title, "description": desc, "author": personRef(), "provider": orgRef(), "url": `${baseUrl}/${relPath}` },
        makeBreadcrumbsSchema(bc)
      ]
    }) + "\n" + renderHeader("", "platform") + "\n" + body + "\n" + renderFooter("", `<script src="js/search-index.js"></script>\n  <script src="js/student-platform.js"></script>`)
  );
}

{
  const relPath = "login.html";
  sitemapUrls.push(`${baseUrl}/${relPath}`);
  const title = "تسجيل دخول الطلاب وحساب الطالب | بوابة أوائل العراق 🇮🇶 — الأستاذ مؤيد سليم الزيدي";
  const desc = "سجّل دخولك أو أنشئ حساب طالب مجاني في منصة بوابة أوائل العراق لحفظ نتائج امتحاناتك، جدول معالجة التراكمات، نقاط دوري الأوائل، ومزامنة تقدمك بين أجهزتك.";
  const bc = [
    { name: "الرئيسية", href: "index.html", url: `${baseUrl}/` },
    { name: "تسجيل دخول الطلاب", href: "login.html", url: `${baseUrl}/${relPath}` }
  ];
  const body = `<main class="page-shell" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("", bc)}
    <section class="stu-login-page-layout">
      <aside class="stu-login-showcase">
        <span class="stu-showcase-kicker"><i class="fas fa-atom"></i> البوابة الرقمية الرسمية لطلبة السادس العلمي</span>
        <h1>حسابك الشخصي في بوابة أوائل العراق 🇮🇶</h1>
        <p class="stu-showcase-lead">احفظ رحلتك الدراسية بالكامل في مكان واحد آمن ومشفّر مع الأستاذ مؤيد سليم الزيدي — نتائج امتحاناتك، جدول تراكماتك، ونقاطك في دوري الأوائل.</p>
        <div class="stu-showcase-perks">
          <div class="stu-perk-item">
            <span class="stu-perk-ic"><i class="fas fa-clipboard-check"></i></span>
            <div><strong>سجل الامتحانات والمراجعة</strong><span>حفظ درجاتك في امتحانات الفصول التسعة وتحديد المواضيع التي تحتاج منك تركيزاً إضافياً.</span></div>
          </div>
          <div class="stu-perk-item">
            <span class="stu-perk-ic"><i class="fas fa-calendar-check"></i></span>
            <div><strong>مزامنة جدول معالج التراكمات</strong><span>تابع خطتك اليومية ومؤقت التركيز (Pomodoro) ودفتر ملاحظاتك السريعة.</span></div>
          </div>
          <div class="stu-perk-item">
            <span class="stu-perk-ic"><i class="fas fa-trophy"></i></span>
            <div><strong>بطاقة الطالب ودوري الأوائل</strong><span>اكسب نقاط XP مع كل فصل وامتحان، ونافس باسمك ومحافظتك على الصدارة.</span></div>
          </div>
          <div class="stu-perk-item">
            <span class="stu-perk-ic"><i class="fas fa-laptop-house"></i></span>
            <div><strong>متابعة دراستك من أي جهاز</strong><span>افتح حسابك وتابع تقدمك في المحاضرات والوزاريات من الهاتف أو الآيباد أو الحاسوب.</span></div>
          </div>
        </div>
        <div class="stu-showcase-stats">
          <div><strong>+1800</strong><span>درجة كاملة (100)</span></div>
          <div><strong>245</strong><span>من أوائل العراق</span></div>
          <div><strong>2013–2026</strong><span>بنك الوزاريات</span></div>
        </div>
      </aside>
      <div id="studentAuthPageRoot" class="stu-login-card-host"></div>
    </section>
  </div>
</main>`;

  writeOut(
    relPath,
    renderHead({
      title,
      description: desc,
      relPath,
      prefix: "",
      ogType: "website",
      extraStyles: `<link rel="stylesheet" href="css/platform.css">`,
      schemaGraph: [
        { "@type": "WebPage", "name": title, "description": desc, "publisher": orgRef(), "url": `${baseUrl}/${relPath}` },
        makeBreadcrumbsSchema(bc)
      ]
    }) + "\n" + renderHeader("", "login") + "\n" + body + "\n" + renderFooter("")
  );
}

{
  const relPath = "enroll.html";
  sitemapUrls.push(`${baseUrl}/${relPath}`);
  const title = "الاشتراك في الدورة الإلكترونية 2027 | بوابة أوائل العراق 🇮🇶 — الأستاذ مؤيد سليم الزيدي";
  const desc = "صفحة التسجيل الرسمية في الدورة الإلكترونية دفعة 2027 لفيزياء السادس العلمي مع الأستاذ مؤيد سليم الزيدي: نظام المحاضرات، الامتحانات اليومية والأسبوعية، المتابعة الفردية، وطرق الاشتراك.";
  const bc = [
    { name: "الرئيسية", href: "index.html", url: `${baseUrl}/` },
    { name: "الاشتراك بالدورة الإلكترونية 2027", href: "enroll.html", url: `${baseUrl}/${relPath}` }
  ];
  const body = `<main class="page-shell" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("", bc)}
    <article class="page-hero-card">
      <span class="lab-badge">دفعة 2027 الرسمية • «تصير الأول من تختار الأول»</span>
      <h1>التسجيل في الدورة الإلكترونية لفيزياء السادس العلمي — دفعة 2027</h1>
      <p class="page-hero-lead">سجّل في الدورة الإلكترونية لفيزياء السادس العلمي مع الأستاذ مؤيد سليم الزيدي (أكثر من 1800 طالب بالدرجة الكاملة 100 و245 من أوائل العراق) — شرح وافٍ من الأساس، تجارب عملية، وامتحانات يومية وأسبوعية شاملة للوزاريات (2013 - 2026).</p>
    </article>

    <div class="enroll-packages-grid">
      <section class="enroll-pkg-card featured">
        <span class="sp-fc-badge">الأكثر اختياراً لطلاب الـ 100</span>
        <h3 style="margin:12px 0 8px;font-size:1.35rem;">الدورة الإلكترونية المتكاملة (المنهج الكامل 2027)</h3>
        <p style="margin-bottom:12px;">تغطية شاملة للفصول التسعة بالكامل مع المتابعة اليومية والامتحانات الحضورية أو الإلكترونية.</p>
        <ul class="clean-list">
          <li><i class="fas fa-check-circle"></i> <span>محاضرات مصورة بجودة 4K مع تجارب عملية وتفاعلية ثلاثية الأبعاد (3D).</span></li>
          <li><i class="fas fa-check-circle"></i> <span>امتحانات يومية بعد كل محاضرة + امتحانات أسبوعية وفصلية شاملة لوزاريات (2013 - 2026).</span></li>
          <li><i class="fas fa-check-circle"></i> <span>مساعدون علميون لمتابعة أوراق الطالب وتصحيح الأخطاء أولاً بأول.</span></li>
          <li><i class="fas fa-check-circle"></i> <span>خطة مراجعة مركزة قبل الامتحان الوزاري لضمان الـ 100.</span></li>
        </ul>
      </section>
      <section class="enroll-pkg-card">
        <span class="sp-kicker">خيارات مرنة</span>
        <h3 style="margin:8px 0;font-size:1.25rem;">اشتراك الكورس الأول أو الكورس الثاني</h3>
        <p style="margin-bottom:12px;">إمكانية التسجيل حسب الكورسات مع توفير بطاقات الحجز والملازم الأصلية عبر وكلاء دار المشرق في كافة محافظات العراق.</p>
        <ul class="clean-list">
          <li><i class="fas fa-check-circle"></i> <span>الكورس الأول: الفصول (1 المتسعات، 2 الحث الكهرومغناطيسي، 3 التيار المتناوب).</span></li>
          <li><i class="fas fa-check-circle"></i> <span>الكورس الثاني: الفصول من الرابع حتى التاسع (الفيزياء النووية) مع الوزاريات.</span></li>
          <li><i class="fas fa-check-circle"></i> <span>خدمة توصيل البطاقات والملازم لباب البيت في بغداد وجميع المحافظات.</span></li>
        </ul>
        <div class="subpage-links-row" style="margin-top:16px;">
          <a href="bookstores.html" class="btn-glass-holo"><i class="fas fa-store"></i> <span>وكلاء ومكتبات المحافظات</span></a>
        </div>
      </section>
    </div>

    <section class="glass-panel accent">
      <h2><i class="fas fa-clipboard-list"></i> استمارة طلب الاشتراك السريع — دفعة 2027</h2>
      <p style="margin-bottom:12px;">أدخل بياناتك ليتم توجيه طلبك منسقاً مباشرةً إلى فريق التسجيل الرسمي لتفعيل اشتراكك أو توصيل بطاقة الدورة:</p>
      <form id="enroll2027Form" class="enroll-form">
        <label class="sp-field"><span>الاسم الثلاثي للطالب</span>
          <input type="text" id="enrName" required placeholder="مثال: محمد علي حسن">
        </label>
        <label class="sp-field"><span>المحافظة والمنطقة</span>
          <input type="text" id="enrGov" required placeholder="مثال: بغداد - المنصور">
        </label>
        <label class="sp-field"><span>رقم الهاتف</span>
          <input type="tel" id="enrPhone" required dir="ltr" placeholder="0770 000 0000">
        </label>
        <label class="sp-field"><span>نوع الاشتراك المطلوب</span>
          <select id="enrPackage">
            <option value="الدورة الإلكترونية الكاملة 2027 (المنهج كاملاً)">الدورة الإلكترونية الكاملة 2027 (المنهج كاملاً)</option>
            <option value="الكورس الأول 2027">الكورس الأول 2027</option>
            <option value="الكورس الثاني 2027">الكورس الثاني 2027</option>
            <option value="طلب بطاقة الدورة مع المجموعة الكاملة للملازم">طلب بطاقة الدورة مع المجموعة الكاملة للملازم</option>
          </select>
        </label>
        <div class="sp-field" style="justify-content:center;">
          <span>إرسال الطلب عبر:</span>
          <div style="display:flex;gap:14px;padding-top:6px;">
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="radio" name="enrChannel" value="whatsapp" checked> واتساب التوصيل والتسجيل</label>
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="radio" name="enrChannel" value="telegram"> تليكرام المكتب الرسمي</label>
          </div>
        </div>
        <div style="display:flex;align-items:end;">
          <button type="submit" class="btn-quantum-pulse" style="width:100%;justify-content:center;"><i class="fas fa-paper-plane"></i> إرسال طلب الاشتراك الآن</button>
        </div>
      </form>
      <p id="enrollConfirmMsg" class="sp-q-explain" hidden></p>
    </section>
  </div>
</main>`;

  writeOut(
    relPath,
    renderHead({
      title,
      description: desc,
      relPath,
      prefix: "",
      ogType: "website",
      extraStyles: `<link rel="stylesheet" href="css/platform.css">`,
      schemaGraph: [
        { "@type": "Course", "name": "الدورة الإلكترونية لفيزياء السادس العلمي 2027", "description": desc, "provider": orgRef(), "url": `${baseUrl}/${relPath}` },
        makeBreadcrumbsSchema(bc)
      ]
    }) + "\n" + renderHeader("", "enroll") + "\n" + body + "\n" + renderFooter("", `<script src="js/student-platform.js"></script>`)
  );
}

{
  const relPath = "privacy.html";
  sitemapUrls.push(`${baseUrl}/${relPath}`);
  const title = "سياسة الخصوصية وحماية بيانات الطلاب | بوابة أوائل العراق 🇮🇶";
  const desc = "سياسة الخصوصية وحماية بيانات الطلاب في منصة بوابة أوائل العراق للأستاذ مؤيد سليم الزيدي: حفظ التقدم الدراسي محلياً، أمان البيانات، وشفافية الإحصائيات.";
  const bc = [
    { name: "الرئيسية", href: "index.html", url: `${baseUrl}/` },
    { name: "سياسة الخصوصية وحماية البيانات", href: "privacy.html", url: `${baseUrl}/${relPath}` }
  ];
  const body = `<main class="page-shell" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("", bc)}
    <article class="page-hero-card">
      <span class="lab-badge">PRIVACY & STUDENT DATA PROTECTION</span>
      <h1>سياسة الخصوصية وحماية بيانات الطلاب</h1>
      <p class="page-hero-lead">تلتزم منصة «بوابة أوائل العراق 🇮🇶» (الأستاذ مؤيد سليم الزيدي) بأعلى معايير الخصوصية والأمان الرقمي لحماية بيانات طلبة السادس العلمي.</p>
    </article>

    <section class="glass-panel accent">
      <h2><i class="fas fa-shield-alt"></i> 1. حفظ بيانات الدراسة والامتحانات محلياً</h2>
      <p>جميع نتائجك في قسم «اختبر نفسك»، وجداول «معالج التراكمات»، وتقدمك في «رحلتك نحو الـ 100» وبطاقات حفظ القوانين تُحفظ محلياً داخل متصفح جهازك فقط (Local Storage) دون رفعها أو مشاركتها مع أي طرف ثالث.</p>
    </section>

    <section class="glass-panel">
      <h2><i class="fas fa-user-lock"></i> 2. بيانات طلب الاشتراك والتواصل الرسمي</h2>
      <p>عند تعبئة استمارة الاشتراك في الدورة الإلكترونية 2027، يتم إرسال البيانات التي تدخلها مباشرة عبر تطبيق واتساب أو تليكرام الرسمي الخاص بمكتب الأستاذ وخدمة التوصيل المعتمدة لغرض تفعيل الاشتراك فقط، ولا تُخزن في قواعد بيانات إعلانية.</p>
    </section>

    <section class="glass-panel">
      <h2><i class="fas fa-chart-bar"></i> 3. ملفات تعريف الارتباط وإحصائيات الأداء</h2>
      <p>يستخدم الموقع أداة قياس الزيارات المجهولة الهوية (Google Analytics 4) لتحسين سرعة التحميل على الهواتف ومعرفة الفصول والتجارب الأكثر استفادة للطلاب دون جمع أي معلومات شخصية حساسة.</p>
    </section>

    <section class="glass-panel">
      <h2><i class="fas fa-headset"></i> 4. القنوات الرسمية المعتمدة للتواصل</h2>
      <ul class="clean-list">
        <li><i class="fab fa-telegram-plane"></i> <span>قناة التليكرام الرسمية: <a href="https://t.me/Muaid92" target="_blank" rel="noopener noreferrer">t.me/Muaid92</a></span></li>
        <li><i class="fab fa-youtube"></i> <span>القناة الرسمية على يوتيوب: <a href="https://www.youtube.com/@Mouid92" target="_blank" rel="noopener noreferrer">youtube.com/@Mouid92</a></span></li>
        <li><i class="fab fa-instagram"></i> <span>الحساب الرسمي على إنستغرام: <a href="https://www.instagram.com/mouiad.92/?hl=ar" target="_blank" rel="noopener noreferrer">instagram.com/mouiad.92</a></span></li>
      </ul>
    </section>
  </div>
</main>`;

  writeOut(
    relPath,
    renderHead({
      title,
      description: desc,
      relPath,
      prefix: "",
      ogType: "website",
      schemaGraph: [
        { "@type": "WebPage", "name": title, "description": desc, "publisher": orgRef(), "url": `${baseUrl}/${relPath}` },
        makeBreadcrumbsSchema(bc)
      ]
    }) + "\n" + renderHeader("", "") + "\n" + body + "\n" + renderFooter("")
  );
}

// =======================================================
// 10. Generate sitemap.xml & robots.txt (OAI-SearchBot allowed!)
// =======================================================
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((u, idx) => `  <url>
    <loc>${esc(u)}</loc>
    <lastmod>${todayIso}</lastmod>
    <changefreq>${idx === 0 ? "daily" : "weekly"}</changefreq>
    <priority>${idx === 0 ? "1.0" : idx <= 5 ? "0.9" : "0.8"}</priority>
  </url>`).join("\n")}
</urlset>
`;
writeOut("sitemap.xml", sitemapXml);

const robotsTxt = `# Robots Policy for ${officialBrand}
User-agent: OAI-SearchBot
Allow: /
Disallow: /admin.html
Disallow: /scripts/

User-agent: GPTBot
Allow: /
Disallow: /admin.html
Disallow: /scripts/

User-agent: PerplexityBot
Allow: /
Disallow: /admin.html
Disallow: /scripts/

User-agent: Googlebot
Allow: /
Disallow: /admin.html
Disallow: /scripts/

User-agent: Bingbot
Allow: /
Disallow: /admin.html
Disallow: /scripts/

User-agent: *
Allow: /
Disallow: /admin.html
Disallow: /scripts/

Sitemap: ${baseUrl}/sitemap.xml
`;
writeOut("robots.txt", robotsTxt);

console.log(`Generated ${sitemapUrls.length} public pages, ${searchItems.length} search items, sitemap.xml, and robots.txt for ${baseUrl}`);
