import fs from "fs";
import path from "path";

const rootDir = "d:\\Download GooGle\\MOUID2-main\\MOUID2-main";
const siteData = JSON.parse(fs.readFileSync(path.join(rootDir, "data/site-data.json"), "utf8"));
const currData = JSON.parse(fs.readFileSync(path.join(rootDir, "data/curriculum-content.json"), "utf8"));

const baseUrl = String((siteData.seo && siteData.seo.baseUrl) || "https://2ee2.github.io/mouid").replace(/\/+$/, "");
const officialBrand = (siteData.brand && siteData.brand.officialIdentity) || "مؤيد سليم الزيدي – بوابة أوائل العراق – معسكر الفيزياء";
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
    "name": "بوابة أوائل العراق – معسكر الفيزياء",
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
<html lang="ar" dir="rtl" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(canonical)}">
  <link rel="alternate" hreflang="ar-IQ" href="${esc(canonical)}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
  ${verificationTags}
  <meta name="theme-color" content="#020414">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='80'>⚛️</text></svg>">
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
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800;900&family=Fira+Code:wght@500;800&family=Space+Grotesk:wght@500;700&display=swap">
  <link rel="stylesheet" href="${prefix}css/style.css">
  <link rel="stylesheet" href="${prefix}css/pages.css">
  ${extraStyles || ""}
  ${jsonLdScript({ "@context": "https://schema.org", "@graph": schemaGraph })}
  ${gaSnippet}
</head>`;
}

function renderHeader(prefix, activeNav) {
  const nav = [
    { href: `${prefix}index.html`, label: "الرئيسية", key: "home" },
    { href: `${prefix}index.html#matrix`, label: "فصول المنهج", key: "chapters" },
    { href: `${prefix}lab.html`, label: "المعمل الشامل", key: "lab" },
    { href: `${prefix}library.html`, label: "المكتبة المجانية", key: "library" },
    { href: `${prefix}results.html`, label: "نتائج الأوائل", key: "results" },
    { href: `${prefix}about.html`, label: "السيرة الذاتية", key: "about" },
    { href: `${prefix}search.html`, label: "بحث", key: "search" }
  ];

  return `<body>
  <a class="skip-link" href="#mainContent">تخطَّ إلى المحتوى</a>
  <canvas id="physicsCanvas"></canvas>
  <header class="holo-nav-container">
    <nav class="holo-nav" aria-label="القائمة الرئيسية">
      <a href="${prefix}index.html" class="brand-capsule">
        <div class="holo-atom-core"><i class="fas fa-atom"></i></div>
        <div class="brand-text">
          <span style="font-size:0.96rem; font-weight:900; color:var(--text-pure);">أ. مؤيد سليم الزيدي</span>
          <span>بوابة أوائل العراق • معسكر الفيزياء</span>
        </div>
      </a>
      <ul class="holo-links">
        ${nav.map((n) => `<li><a href="${n.href}" class="${activeNav === n.key ? "active" : ""}">${n.label}</a></li>`).join("\n        ")}
      </ul>
      <div class="holo-actions">
        <button class="theme-toggle-orb" id="themeOrb" aria-label="تبديل المود"><i class="fas fa-moon"></i></button>
        <a href="https://t.me/Muaid92" target="_blank" rel="noopener noreferrer" class="btn-quantum-pulse">
          <i class="fab fa-telegram-plane"></i>
          <span>التليكرام</span>
        </a>
        <button type="button" class="mobile-menu-btn" id="mobileMenuBtn" aria-label="فتح القائمة" aria-expanded="false">
          <i class="fas fa-bars"></i>
        </button>
      </div>
    </nav>
    <div class="mobile-nav-drawer" id="mobileNavDrawer" hidden>
      ${nav.map((n) => `<a href="${n.href}">${n.label}</a>`).join("\n      ")}
    </div>
  </header>`;
}

function renderFooter(prefix, extraScripts) {
  return `<footer class="quantum-footer">
    <div class="quantum-container">
      <div class="footer-inner-grid">
        <div>
          <a href="${prefix}index.html" class="brand-capsule" style="margin-bottom: 14px;">
            <div class="holo-atom-core"><i class="fas fa-atom"></i></div>
            <div class="brand-text">
              <h3>أ. مؤيد سليم الزيدي</h3>
              <span>بوابة أوائل العراق • معسكر الفيزياء</span>
            </div>
          </a>
          <p style="font-size:0.9rem; color:var(--text-dim); line-height: 1.8;">${esc(siteData.brand.footerDescription)}</p>
          <div class="footer-social-hubs">
            <a href="https://www.youtube.com/@Mouid92" target="_blank" rel="noopener noreferrer" class="hub-btn" title="يوتيوب"><i class="fab fa-youtube"></i></a>
            <a href="https://t.me/Muaid92" target="_blank" rel="noopener noreferrer" class="hub-btn" title="تليكرام"><i class="fab fa-telegram-plane"></i></a>
            <a href="https://www.instagram.com/mouiad.92/?hl=ar" target="_blank" rel="noopener noreferrer" class="hub-btn" title="انستغرام"><i class="fab fa-instagram"></i></a>
          </div>
        </div>
        <div>
          <h4 style="font-size: 1.05rem; font-weight:800; margin-bottom: 18px;">أقسام المرجع</h4>
          <ul style="list-style: none; display:flex; flex-direction:column; gap:10px; font-size:0.88rem;">
            <li><a href="${prefix}about.html" style="text-decoration:none; color:var(--text-dim);">السيرة الذاتية والمؤهلات</a></li>
            <li><a href="${prefix}lab.html" style="text-decoration:none; color:var(--text-dim);">المعمل التفاعلي الشامل</a></li>
            <li><a href="${prefix}library.html" style="text-decoration:none; color:var(--text-dim);">مكتبة القوانين والوزاريات</a></li>
            <li><a href="${prefix}results.html" style="text-decoration:none; color:var(--text-dim);">أرشيف نتائج الأوائل</a></li>
            <li><a href="${prefix}search.html" style="text-decoration:none; color:var(--text-dim);">محرك البحث الداخلي</a></li>
          </ul>
        </div>
        <div>
          <h4 style="font-size: 1.05rem; font-weight:800; margin-bottom: 18px;">الفصول التسعة</h4>
          <ul style="list-style: none; display:flex; flex-direction:column; gap:10px; font-size:0.88rem;">
            ${currData.chapters.slice(0, 5).map((c) => `<li><a href="${prefix}chapters/${c.slug}.html" style="text-decoration:none; color:var(--text-dim);">${c.num}. ${esc(c.title)}</a></li>`).join("\n            ")}
          </ul>
        </div>
        <div>
          <h4 style="font-size: 1.05rem; font-weight:800; margin-bottom: 18px;">بقية الفصول والقنوات</h4>
          <ul style="list-style: none; display:flex; flex-direction:column; gap:10px; font-size:0.88rem; margin-bottom: 14px;">
            ${currData.chapters.slice(5).map((c) => `<li><a href="${prefix}chapters/${c.slug}.html" style="text-decoration:none; color:var(--text-dim);">${c.num}. ${esc(c.title)}</a></li>`).join("\n            ")}
          </ul>
          <a href="https://t.me/Muaid92" target="_blank" rel="noopener noreferrer" class="btn-quantum-pulse" style="font-size:0.84rem; padding: 9px 16px;">
            <i class="fab fa-telegram-plane"></i>
            <span>قناة التليكرام الرسمية</span>
          </a>
        </div>
      </div>
      <div style="padding-top: 22px; border-top: 1px solid var(--border-light); display:flex; justify-content:space-between; align-items:center; font-size:0.82rem; color:var(--text-ghost); flex-wrap:wrap; gap:12px;">
        <p>${esc(siteData.brand.copyright)}</p>
        <p>${esc(siteData.brand.footerNote)}</p>
      </div>
    </div>
  </footer>
  <script src="${prefix}js/main.js"></script>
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
for (const ch of currData.chapters) {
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
        <span class="page-meta-pill"><i class="fas fa-award"></i> الوزن الوزاري: ${esc(ch.weight)}</span>
      </div>
      <div class="subpage-links-row">
        <a href="../lectures/${ch.lecturesSlug}.html" class="btn-quantum-pulse"><i class="fab fa-youtube"></i> <span>محاضرات الفصل</span></a>
        <a href="../labs/${ch.labSlug}.html" class="btn-glass-holo"><i class="fas fa-flask"></i> <span>التجربة التفاعلية للفصل</span></a>
        <a href="../articles/${ch.articleSlug}.html" class="btn-glass-holo"><i class="fas fa-file-alt"></i> <span>المقال التعليمي والوزاريات</span></a>
      </div>
    </article>

    <section class="glass-panel accent">
      <h2><i class="fas fa-list-check"></i> المفردات المعتمدة في المنهج العراقي الموحد</h2>
      <ul class="clean-list">
        ${ch.topics.map((t) => `<li><i class="fas fa-check-circle"></i> <span>${esc(t)}</span></li>`).join("\n        ")}
      </ul>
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
for (const ch of currData.chapters) {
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
      "contentUrl": "https://www.youtube.com/@Mouid92",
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
        <a href="https://www.youtube.com/@Mouid92" target="_blank" rel="noopener noreferrer" class="btn-quantum-pulse">
          <i class="fab fa-youtube"></i>
          <span>مشاهدة المحاضرات على قناة @Mouid92</span>
        </a>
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
for (const ch of currData.chapters) {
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
      <h2><i class="fas fa-calculator"></i> مثال محلول ومدقق علمياً</h2>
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
for (const ch of currData.chapters) {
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
        <span class="page-meta-pill"><i class="fas fa-calendar-alt"></i> محدّث للمنهج الموحد</span>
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
  const desc = "معمل الفيزياء التفاعلي لطلبة السادس العلمي في العراق: محاكاة علمية مدققة المعادلات للمتسعات، الحث، التيار المتناوب، الموجات، البصريات، الفيزياء الحديثة والنسبية، الإلكترونيات، الأطياف، والنووية.";
  const bc = [
    { name: "الرئيسية", href: "index.html", url: `${baseUrl}/` },
    { name: "المعمل التفاعلي الشامل", href: "lab.html", url: `${baseUrl}/${relPath}` }
  ];
  const body = `<main class="page-shell" id="mainContent">
  <div class="quantum-container">
    ${renderBreadcrumbsHtml("", bc)}
    <article class="page-hero-card">
      <span class="lab-badge">ROYAL PHYSICS INTERACTIVE LAB • الفصول 1 إلى 9</span>
      <h1>المعمل التفاعلي الشامل لفيزياء السادس العلمي</h1>
      <p class="page-hero-lead">${esc(desc)}</p>
    </article>

    <div data-lab-root="1"></div>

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
    }) + "\n" + renderHeader("", "lab") + "\n" + body + "\n" + renderFooter("", `<script src="js/labs-engine.js"></script>`)
  );
}

// =======================================================
// 6. Free Laws, Ministerial & Review Library (library.html)
// =======================================================
{
  const relPath = "library.html";
  sitemapUrls.push(`${baseUrl}/${relPath}`);
  const title = "المكتبة المجانية للقوانين والوزاريات والمراجعات | أ. مؤيد سليم الزيدي";
  const desc = "مكتبة مجانية منظمة لجميع قوانين فيزياء السادس العلمي بالوحدات القياسية، وأهم الأسئلة الوزارية والمراجعات المركزة للفصول التسعة في العراق.";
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
        <img src="img/teacher.jpg" alt="الأستاذ مؤيد سليم الزيدي" width="140" height="140" style="border-radius:50%; border:3px solid var(--maroon-glow);">
        <div>
          <span class="lab-badge">PROFILE & QUALIFICATIONS</span>
          <h1>الأستاذ مؤيد سليم الزيدي</h1>
          <p class="page-hero-lead">${esc(siteData.about.role)} — ${esc(siteData.about.bio)}</p>
        </div>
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
              <td><strong>${esc(r.year)}</strong></td>
              <td>${esc(r.round)}</td>
              <td><span class="fame-score-pill" style="margin-top:0;">${esc(r.hundredsCount)}</span></td>
              <td><strong>${esc(r.topIraqCount)}</strong></td>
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
      <span class="lab-badge">SMART ARABIC SEARCH</span>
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
