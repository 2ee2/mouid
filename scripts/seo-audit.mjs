import fs from "fs";
import path from "path";

const rootDir = "d:\\Download GooGle\\MOUID2-main\\MOUID2-main";
const siteData = JSON.parse(fs.readFileSync(path.join(rootDir, "data/site-data.json"), "utf8"));
const baseUrl = String((siteData.seo && siteData.seo.baseUrl) || "https://2ee2.github.io/mouid").replace(/\/+$/, "");

const failures = [];
const warnings = [];

function fail(msg) {
  failures.push(msg);
}

function warn(msg) {
  warnings.push(msg);
}

// 1. Check robots.txt
const robotsPath = path.join(rootDir, "robots.txt");
if (!fs.existsSync(robotsPath)) {
  fail("Missing robots.txt");
} else {
  const robotsTxt = fs.readFileSync(robotsPath, "utf8");
  if (!/User-agent:\s*OAI-SearchBot[\s\S]*?Allow:\s*\//i.test(robotsTxt)) {
    fail("robots.txt does not explicitly allow OAI-SearchBot");
  }
  if (!/Disallow:\s*\/admin\.html/i.test(robotsTxt)) {
    fail("robots.txt does not disallow /admin.html");
  }
  if (!robotsTxt.includes(`Sitemap: ${baseUrl}/sitemap.xml`)) {
    fail(`robots.txt Sitemap line mismatch (expected ${baseUrl}/sitemap.xml)`);
  }
}

// 2. Check sitemap.xml
const sitemapPath = path.join(rootDir, "sitemap.xml");
let sitemapRelPaths = [];
if (!fs.existsSync(sitemapPath)) {
  fail("Missing sitemap.xml");
} else {
  const sitemapXml = fs.readFileSync(sitemapPath, "utf8");
  const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  if (locs.length < 40) {
    fail(`sitemap.xml has too few URLs (${locs.length})`);
  }
  for (const loc of locs) {
    if (!loc.startsWith(baseUrl)) {
      fail(`sitemap.xml URL outside baseUrl: ${loc}`);
      continue;
    }
    if (loc.includes("admin.html")) {
      fail(`admin.html leaked into sitemap.xml: ${loc}`);
    }
    let rel = loc.slice(baseUrl.length).replace(/^\/+/, "");
    if (!rel) rel = "index.html";
    sitemapRelPaths.push(rel);
  }
}

// 3. Collect public HTML files on disk (excluding admin.html)
const diskPublicHtml = [];
function walkHtml(dir, prefix = "") {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (["node_modules", ".git", "scripts", "data", "css", "js", "img"].includes(entry.name)) continue;
      walkHtml(path.join(dir, entry.name), rel);
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      if (rel === "admin.html") continue;
      diskPublicHtml.push(rel);
    }
  }
}
walkHtml(rootDir);

// Compare disk HTML vs sitemap
const sitemapSet = new Set(sitemapRelPaths);
const diskSet = new Set(diskPublicHtml);
for (const f of diskPublicHtml) {
  if (!sitemapSet.has(f)) fail(`Public HTML file missing from sitemap.xml: ${f}`);
}
for (const s of sitemapRelPaths) {
  if (!diskSet.has(s)) fail(`sitemap.xml references missing HTML file: ${s}`);
}

// 4. Audit each public HTML page
const titles = new Map();
const descriptions = new Map();
const schemaTypesFound = new Set();
let brokenRefs = 0;

for (const rel of diskPublicHtml.sort()) {
  const fullPath = path.join(rootDir, rel);
  const html = fs.readFileSync(fullPath, "utf8");

  if (!/<html[^>]*lang="ar"[^>]*dir="rtl"/i.test(html)) {
    fail(`${rel}: missing <html lang="ar" dir="rtl">`);
  }

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  if (!titleMatch) {
    fail(`${rel}: missing <title>`);
  } else {
    const t = titleMatch[1].trim();
    if (titles.has(t)) {
      fail(`${rel}: duplicate <title> with ${titles.get(t)} -> "${t}"`);
    } else {
      titles.set(t, rel);
    }
  }

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  if (!descMatch || !descMatch[1].trim()) {
    fail(`${rel}: missing <meta name="description">`);
  } else {
    const d = descMatch[1].trim();
    if (descriptions.has(d)) {
      fail(`${rel}: duplicate meta description with ${descriptions.get(d)}`);
    } else {
      descriptions.set(d, rel);
    }
    if (d.length < 70 || d.length > 260) {
      warn(`${rel}: meta description length=${d.length} (recommended 80-170 chars)`);
    }
  }

  const expectedCanonical = rel === "index.html" ? `${baseUrl}/` : `${baseUrl}/${rel}`;
  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  if (!canonMatch) {
    fail(`${rel}: missing canonical link`);
  } else if (canonMatch[1].trim() !== expectedCanonical) {
    fail(`${rel}: canonical mismatch (got ${canonMatch[1]}, expected ${expectedCanonical})`);
  }

  const robotsMeta = html.match(/<meta\s+name="robots"\s+content="([^"]+)"/i);
  if (!robotsMeta || !/index/i.test(robotsMeta[1]) || !/follow/i.test(robotsMeta[1])) {
    fail(`${rel}: missing index, follow meta robots`);
  }

  if (html.includes('id="cinematicIntro"')) {
    fail(`${rel}: still contains blocked cinematicIntro overlay`);
  }
  if (/admin\.html/i.test(html) || /inline-editor\.js/i.test(html)) {
    fail(`${rel}: leaks admin.html or inline-editor.js in public HTML`);
  }

  const gscCode = (siteData.seo && siteData.seo.gscVerification || "").trim();
  const bingCode = (siteData.seo && siteData.seo.bingVerification || "").trim();
  const ga4Code = (siteData.seo && siteData.seo.ga4MeasurementId || "").trim();
  if (gscCode && !html.includes(`content="${gscCode}"`)) {
    fail(`${rel}: missing active GSC verification meta tag (${gscCode})`);
  }
  if (bingCode && !html.includes(`content="${bingCode}"`)) {
    fail(`${rel}: missing active Bing verification meta tag (${bingCode})`);
  }
  if (ga4Code && (!html.includes(`googletagmanager.com/gtag/js?id=${ga4Code}`) || !html.includes(ga4Code))) {
    fail(`${rel}: missing active GA4 measurement snippet (${ga4Code})`);
  }

  // JSON-LD validation
  const ldBlocks = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  if (!ldBlocks.length) {
    fail(`${rel}: missing JSON-LD Schema Markup`);
  } else {
    for (let i = 0; i < ldBlocks.length; i++) {
      try {
        const parsed = JSON.parse(ldBlocks[i][1]);
        const nodes = Array.isArray(parsed["@graph"]) ? parsed["@graph"] : [parsed];
        for (const n of nodes) {
          if (n && n["@type"]) {
            if (Array.isArray(n["@type"])) n["@type"].forEach((t) => schemaTypesFound.add(t));
            else schemaTypesFound.add(n["@type"]);
          }
        }
      } catch (err) {
        fail(`${rel}: invalid JSON-LD block #${i + 1}: ${err.message}`);
      }
    }
  }

  // Relative asset/link validation (exclude template literals or empty attrs)
  const attrMatches = [...html.matchAll(/\b(?:href|src)="([^"]+)"/gi)];
  for (const m of attrMatches) {
    const val = m[1].trim();
    if (
      !val ||
      val.startsWith("http://") ||
      val.startsWith("https://") ||
      val.startsWith("data:") ||
      val.startsWith("mailto:") ||
      val.startsWith("tel:") ||
      val.startsWith("#") ||
      val.startsWith("javascript:")
    ) {
      continue;
    }
    const cleanRel = val.split("#")[0].split("?")[0];
    if (!cleanRel) continue;
    const resolved = path.resolve(path.dirname(fullPath), cleanRel);
    if (!resolved.startsWith(rootDir) || !fs.existsSync(resolved)) {
      brokenRefs++;
      fail(`${rel}: broken relative reference "${val}" -> ${resolved}`);
    }
  }
}

for (const reqType of ["Person", "EducationalOrganization", "Article", "VideoObject", "LearningResource", "FAQPage", "BreadcrumbList", "WebSite"]) {
  if (!schemaTypesFound.has(reqType)) {
    fail(`Missing required Schema.org type across site: ${reqType}`);
  }
}

const searchIndexPath = path.join(rootDir, "data/search-index.json");
let searchCount = 0;
if (!fs.existsSync(searchIndexPath)) {
  fail("Missing data/search-index.json");
} else {
  const idx = JSON.parse(fs.readFileSync(searchIndexPath, "utf8"));
  searchCount = Array.isArray(idx) ? idx.length : (Array.isArray(idx.items) ? idx.items.length : 0);
  if (searchCount < 50) fail(`Search index too small: ${searchCount}`);
}

const report = {
  baseUrl,
  publicPagesCount: diskPublicHtml.length,
  sitemapUrlsCount: sitemapRelPaths.length,
  uniqueTitles: titles.size,
  uniqueDescriptions: descriptions.size,
  searchIndexItems: searchCount,
  schemaTypesFound: [...schemaTypesFound].sort(),
  brokenRelativeRefs: brokenRefs,
  warningsCount: warnings.length,
  warnings: warnings.slice(0, 10),
  failuresCount: failures.length,
  failures
};

console.log(JSON.stringify(report, null, 2));
if (failures.length > 0) {
  process.exit(1);
}
