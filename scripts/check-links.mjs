#!/usr/bin/env node
/**
 * Check every internal link in the site resolves to a real file.
 *
 * Understands the clean-URL forms Vercel serves, so `/features` counts as valid
 * when `features.html` exists. Skips external URLs, template tokens, and
 * non-page assets.
 *
 * Exit 0 = no broken links. Exit 1 = at least one broken link.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(root, "samyoj-homepage");
const SKIP_DIRS = new Set(["images", "video", "node_modules", ".git", "docs"]);

function walkAll(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(name)) continue;
      walkAll(p, out);
    } else out.push(p);
  }
  return out;
}

const allFiles = walkAll(SITE);
const htmlFiles = allFiles.filter((f) => f.endsWith(".html"));

// Every real path, plus the clean-URL aliases Vercel serves.
const exists = new Set(["/"]);
for (const f of allFiles) {
  const rel = "/" + relative(SITE, f).split("\\").join("/");
  exists.add(rel);
  if (rel.endsWith(".html")) exists.add(rel.slice(0, -5));
  if (rel.endsWith("/index.html")) exists.add(rel.slice(0, -10) || "/");
}

const EXTERNAL = /^(https?:|\/\/|mailto:|tel:|sms:|javascript:|data:|#)/i;

const broken = [];
for (const f of htmlFiles) {
  const html = readFileSync(f, "utf8");
  const from = "/" + relative(SITE, f).split("\\").join("/");
  const re = /href="([^"]*)"/g;
  let m;
  while ((m = re.exec(html))) {
    const href = m[1];
    if (EXTERNAL.test(href)) continue;
    const clean = href.split(/[?#]/)[0];
    if (!clean) continue;
    if (clean.startsWith("{{") || clean.includes("'+")) continue;

    let abs = clean.startsWith("/")
      ? clean
      : "/" + relative(SITE, resolve(dirname(f), clean)).split("\\").join("/");
    abs = abs.replace(/\/{2,}/g, "/");

    const candidates = [abs, abs + ".html", abs.replace(/\/$/, "") + "/index.html", abs + "/"];
    if (!candidates.some((c) => exists.has(c))) broken.push({ from, href });
  }
}

console.log(`Checked ${htmlFiles.length} pages, ${exists.size} known paths.`);

if (!broken.length) {
  console.log("No broken internal links.");
  process.exit(0);
}

console.log(`\n${broken.length} broken internal link(s):\n`);
const grouped = new Map();
for (const b of broken) {
  if (!grouped.has(b.href)) grouped.set(b.href, []);
  grouped.get(b.href).push(b.from);
}
for (const [href, froms] of [...grouped.entries()].sort((a, b) => b[1].length - a[1].length)) {
  console.log(`  ${href}`);
  froms.slice(0, 3).forEach((f) => console.log(`      from ${f}`));
  if (froms.length > 3) console.log(`      ...and ${froms.length - 3} more`);
}

process.exit(1);
