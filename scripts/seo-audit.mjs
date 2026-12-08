#!/usr/bin/env node
/**
 * Samyoj SEO Audit
 * -------------------------------------------------------------------
 * Static analysis of all site HTML files — no server needed.
 *
 * Usage:
 *   node scripts/seo-audit.mjs            # critical-only gate (CI default)
 *   node scripts/seo-audit.mjs --strict   # also fail on SHOULD issues
 *   node scripts/seo-audit.mjs --all      # print INFO findings too
 *   node scripts/seo-audit.mjs --json     # machine-readable output
 *
 * Severity model:
 *   CRITICAL  Blocks release. Broken/absent things a crawler cannot recover from.
 *   SHOULD    Real SEO/UX debt. Worth fixing, does not block.
 *   INFO      Noise or style. Printed only with --all.
 *
 * Exit codes: 0 = clean, 1 = CRITICAL (or SHOULD with --strict).
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..", "samyoj-homepage");
const SITE = "https://samyoj.com";

const ARGS = new Set(process.argv.slice(2));
const STRICT = ARGS.has("--strict");
const SHOW_ALL = ARGS.has("--all");
const AS_JSON = ARGS.has("--json");

const SKIP_DIRS = new Set(["images", "New images", "New-images", "doc", "node_modules", "legal", "favicon_io"]);
const SKIP_FILES = new Set(["nav-component.html", "new_nav.html", "samyoj-hero.html", "blog-template.html"]);

// This site is English-only. A self-referencing hreflang="en" on every page is
// valid but pointless; absence is not a defect. Flip to true only if localized
// versions are ever added.
const SITE_IS_MULTILINGUAL = false;

const pages = [];
(function collect(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) {
      if (!SKIP_DIRS.has(f)) collect(p);
    } else if (f.endsWith(".html") && !SKIP_FILES.has(f)) {
      pages.push(p);
    }
  }
})(ROOT);

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");

function metaTag(html, needle) {
  return html.match(new RegExp(`<meta[^>]*${needle}[^>]*>`, "i"))?.[0] ?? null;
}
function metaContent(html, name, prop = false) {
  const tag = metaTag(html, prop ? `property="${name}"` : `name="${name}"`);
  if (!tag) return null;
  return tag.match(/content="([^"]*)"/i)?.[1] ?? null;
}

const isBlogPost = (rel) => /^blog\//.test(rel) && rel !== "blog.html";
const isUtility = (rel) => rel === "404.html";

const findings = [];

for (const file of pages) {
  const html = readFileSync(file, "utf8");
  const rel = relative(ROOT, file).replace(/\\/g, "/");
  const add = (severity, message) => findings.push({ page: rel, severity, message });

  const robots = metaContent(html, "robots");
  const isNoindex = Boolean(robots && /noindex/i.test(robots));
  const skipSEOTags = isNoindex || isUtility(rel);

  // ---------- title ----------
  const title = decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? "");
  if (!title) add("CRITICAL", "missing <title>");
  else if (!skipSEOTags) {
    if (title.length > 65) add("SHOULD", `title ${title.length} chars (>65, truncates in SERP)`);
    else if (title.length < 30) add("SHOULD", `title only ${title.length} chars (<30)`);
  }

  // ---------- meta description ----------
  if (!skipSEOTags) {
    const desc = decode(metaContent(html, "description") ?? "");
    if (!desc) add("CRITICAL", "missing meta description");
    else if (desc.length > 165) add("SHOULD", `description ${desc.length} chars (>165)`);
    else if (desc.length < 100) add("SHOULD", `description only ${desc.length} chars (<100)`);
  }

  // ---------- canonical ----------
  if (!skipSEOTags) {
    const canon = html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1];
    if (!canon) add("CRITICAL", "missing canonical");
    else {
      if (!canon.startsWith(SITE)) add("CRITICAL", `canonical not on ${SITE}: ${canon}`);
      if (canon.endsWith(".html")) add("SHOULD", `canonical ends in .html: ${canon}`);
    }
  }

  // ---------- robots meta ----------
  if (!isNoindex && !isUtility(rel)) {
    if (!robots) add("SHOULD", "missing robots meta");
    else if (!robots.includes("max-image-preview:large"))
      add("INFO", "robots missing max-image-preview:large");
  }

  // ---------- og / twitter ----------
  const ogTitle = metaContent(html, "og:title", true);
  const ogImage = metaContent(html, "og:image", true);
  const ogType = metaContent(html, "og:type", true);
  const twCard = metaContent(html, "twitter:card");

  if (!skipSEOTags) {
    if (!ogTitle) add("SHOULD", "missing og:title");
    if (!ogImage) add("CRITICAL", "missing og:image");
    else {
      const ogPath = ogImage.replace(`${SITE}/`, "");
      if (ogPath.includes("{{")) add("CRITICAL", "og:image contains template placeholder");
      else if (!existsSync(join(ROOT, decodeURIComponent(ogPath))))
        add("CRITICAL", `og:image not on disk (404): ${ogPath}`);
      else {
        const sz = statSync(join(ROOT, decodeURIComponent(ogPath))).size;
        if (sz > 150 * 1024) add("SHOULD", `og:image ${(sz / 1024).toFixed(0)} KB (>150 KB)`);
      }
    }
    if (ogImage && !metaContent(html, "og:image:width", true)) add("SHOULD", "missing og:image:width");
    if (ogImage && !metaContent(html, "og:image:height", true)) add("SHOULD", "missing og:image:height");
    if (ogImage && !metaContent(html, "og:image:alt", true)) add("SHOULD", "missing og:image:alt");
    if (!twCard) add("SHOULD", "missing twitter:card");
    else if (twCard !== "summary_large_image") add("INFO", `twitter:card=${twCard} (want summary_large_image)`);
    if (isBlogPost(rel) && ogType !== "article") add("SHOULD", `og:type=${ogType} (want article)`);
  }

  // ---------- hreflang (only meaningful on a multilingual site) ----------
  if (SITE_IS_MULTILINGUAL && !skipSEOTags) {
    const hreflangs = [...html.matchAll(/<link[^>]*rel="alternate"[^>]*hreflang="([^"]+)"/gi)].map((m) => m[1]);
    if (!hreflangs.includes("en")) add("SHOULD", "hreflang: missing en alternate");
    if (!hreflangs.includes("x-default")) add("SHOULD", "hreflang: missing x-default");
  }

  // ---------- lang + h1 ----------
  const langMatch = html.match(/<html[^>]*lang="([^"]*)"/i);
  if (!langMatch) add("SHOULD", "html tag missing lang attribute");
  else if (!/^en(-|$)/i.test(langMatch[1])) add("SHOULD", `html lang="${langMatch[1]}" (expected en/en-IN)`);

  const h1s = [...html.matchAll(/<h1[\s>]/gi)].length;
  if (h1s === 0) add("CRITICAL", "no <h1> found");
  if (h1s > 1) add("SHOULD", `${h1s} <h1> tags (want exactly 1)`);

  // ---------- images ----------
  const imgs = [...html.matchAll(/<img[^>]*>/gi)].map((m) => m[0]);
  const noAlt = imgs.filter((t) => !/\balt=/i.test(t));
  if (noAlt.length) add("SHOULD", `${noAlt.length}/${imgs.length} <img> missing alt attribute`);
  const noDims = imgs.filter((t) => !/\bwidth=/i.test(t) || !/\bheight=/i.test(t));
  if (noDims.length) add("SHOULD", `${noDims.length}/${imgs.length} <img> missing width/height (CLS risk)`);

  // ---------- links / legacy ----------
  const dead = [...html.matchAll(/<a[^>]*href="#"/gi)].length;
  if (dead) add("SHOULD", `${dead} placeholder a[href="#"] link(s)`);

  const headEnd = html.indexOf("</head>");
  const headHtml = headEnd > 0 ? html.substring(0, headEnd) : "";
  if (headHtml.includes("{{")) add("CRITICAL", "template placeholder leaked into <head>");
  if (/name="keywords"/i.test(html)) add("INFO", "dead meta name=keywords present");

  // ---------- schema ----------
  const types = [];
  let schemaBroken = false;
  for (const b of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const d = JSON.parse(b[1]);
      (Array.isArray(d) ? d : [d]).forEach((x) => {
        if (x && x["@graph"]) x["@graph"].forEach((g) => g["@type"] && types.push(g["@type"]));
        else if (x && x["@type"]) types.push(x["@type"]);
      });
    } catch (e) {
      schemaBroken = true;
      add("CRITICAL", "JSON-LD parse error: " + String(e.message).slice(0, 80));
    }
  }
  if (!schemaBroken) {
    if (isBlogPost(rel)) {
      if (!types.includes("Article") && !types.includes("BlogPosting"))
        add("CRITICAL", "blog post missing Article/BlogPosting schema");
      if (!types.includes("BreadcrumbList")) add("SHOULD", "blog post missing BreadcrumbList schema");
    }
    if (!skipSEOTags) {
      if (rel === "blog.html" && types.length === 0) add("CRITICAL", "blog hub has zero schema");
      if (rel === "contact.html" && !types.includes("ContactPage"))
        add("SHOULD", "contact missing ContactPage schema");
      if (!types.includes("Organization") && !isBlogPost(rel) && rel !== "index.html")
        add("INFO", "missing Organization schema");
    }
  }

  // ---------- inline CSS bloat ----------
  let styleBytes = 0;
  for (const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) styleBytes += m[1].length;
  if (styleBytes > 40 * 1024) add("SHOULD", `inline <style> ${(styleBytes / 1024).toFixed(0)} KB (externalize)`);
}

// ---------------- report ----------------
const byPage = new Map();
for (const f of findings) {
  if (!byPage.has(f.page)) byPage.set(f.page, []);
  byPage.get(f.page).push(f);
}

const count = (sev) => findings.filter((f) => f.severity === sev).length;
const criticalCount = count("CRITICAL");
const shouldCount = count("SHOULD");
const infoCount = count("INFO");
const failed = criticalCount > 0 || (STRICT && shouldCount > 0);

if (AS_JSON) {
  console.log(
    JSON.stringify(
      { pages: pages.length, critical: criticalCount, should: shouldCount, info: infoCount, findings },
      null,
      2
    )
  );
  process.exit(failed ? 1 : 0);
}

const sevTag = { CRITICAL: "CRIT", SHOULD: "SHLD", INFO: "INFO" };
const sevOrder = { CRITICAL: 0, SHOULD: 1, INFO: 2 };

console.log(`\n SAMYOJ SEO AUDIT — ${new Date().toISOString().slice(0, 10)}`);
console.log(` Pages: ${pages.length}   CRITICAL: ${criticalCount}   SHOULD: ${shouldCount}   INFO: ${infoCount}\n`);

const sorted = [...byPage.entries()].sort((a, b) => {
  const aWorst = Math.min(...a[1].map((x) => sevOrder[x.severity]));
  const bWorst = Math.min(...b[1].map((x) => sevOrder[x.severity]));
  return aWorst - bWorst || a[0].localeCompare(b[0]);
});

for (const [page, items] of sorted) {
  const shown = items
    .filter((i) => SHOW_ALL || i.severity !== "INFO")
    .sort((a, b) => sevOrder[a.severity] - sevOrder[b.severity]);
  if (!shown.length) continue;
  console.log(` - ${page}`);
  for (const i of shown) console.log(`     [${sevTag[i.severity]}] ${i.message}`);
}

if (!findings.length) console.log(" All pages clean.");

if (SHOW_ALL) {
  const clean = pages.map((p) => relative(ROOT, p).replace(/\\/g, "/")).filter((p) => !byPage.has(p));
  if (clean.length) {
    console.log(`\n Clean pages (${clean.length}):`);
    clean.forEach((p) => console.log(`   OK ${p}`));
  }
}

console.log(
  `\n Result: ${
    criticalCount > 0
      ? `${criticalCount} CRITICAL (exit 1)`
      : STRICT && shouldCount > 0
        ? `${shouldCount} SHOULD with --strict (exit 1)`
        : `no blocking issues (exit 0) — ${shouldCount} SHOULD, ${infoCount} INFO`
  }\n`
);

process.exit(failed ? 1 : 0);
