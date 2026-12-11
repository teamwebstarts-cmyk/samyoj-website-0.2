#!/usr/bin/env node
/**
 * Syncs <lastmod> in sitemap.xml with real git commit dates.
 *
 * Why: a hand-stamped lastmod that does not match the file's actual last change
 * is a lie to crawlers. Google ignores lastmod it cannot trust, and a future
 * date (2026-12-07 on a file last touched 2026-11-12) is the fastest way to
 * lose that trust.
 *
 * Rules:
 *   - lastmod = date of the last commit that touched the HTML file
 *   - uncommitted edits are ignored on purpose; they are not live yet
 *   - if git has no history for a file, lastmod is dropped rather than faked
 *   - URLs in the sitemap that map to no file are reported and left alone
 *
 * Usage:
 *   node scripts/sitemap-lastmod.mjs            # report only
 *   node scripts/sitemap-lastmod.mjs --write    # rewrite sitemap.xml
 */
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..");
const SITE = join(REPO, "samyoj-homepage");
const SITEMAP = join(SITE, "sitemap.xml");
const WRITE = process.argv.includes("--write");

/** Resolve a sitemap URL path to the HTML file that serves it. */
function fileFor(urlPath) {
  const clean = urlPath.replace(/^\/+|\/+$/g, "");
  const candidates = clean === ""
    ? ["index.html"]
    : [`${clean}.html`, `${clean}/index.html`];
  for (const c of candidates) {
    const abs = join(SITE, c);
    if (existsSync(abs)) return abs;
  }
  return null;
}

/** Last commit date (YYYY-MM-DD) for a file, or null when git has no history. */
function gitDate(abs) {
  const rel = abs.slice(REPO.length + 1).replace(/\\/g, "/");
  try {
    const out = execSync(`git log -1 --format=%cs -- "${rel}"`, {
      cwd: REPO,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return out || null;
  } catch {
    return null;
  }
}

const xml = readFileSync(SITEMAP, "utf8");
const blockRe = /<url>[\s\S]*?<\/url>/g;
const blocks = xml.match(blockRe) ?? [];

if (blocks.length === 0) {
  console.error("No <url> blocks found in sitemap.xml");
  process.exit(1);
}

const rows = [];
for (const block of blocks) {
  const loc = (block.match(/<loc>([^<]+)<\/loc>/) ?? [])[1] ?? "";
  const current = (block.match(/<lastmod>([^<]+)<\/lastmod>/) ?? [])[1] ?? null;
  const urlPath = loc.replace(/^https?:\/\/[^/]+/, "");
  const abs = fileFor(urlPath);
  const real = abs ? gitDate(abs) : null;
  rows.push({ block, loc, current, abs, real });
}

/**
 * Today's date as YYYY-MM-DD in the machine's own timezone.
 *
 * This has to be local, not UTC. `git log --format=%cs` reports the commit
 * date in the commit's own timezone, so a commit made at 00:16 IST carries the
 * date of the next UTC day. Comparing that against a UTC "today" made every
 * commit between midnight and 05:30 IST look like a future date, which is
 * exactly the state --write produces and then immediately flags.
 */
function localToday() {
  const now = new Date();
  const shifted = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return shifted.toISOString().slice(0, 10);
}

const missingFile = rows.filter((r) => !r.abs);
const noHistory = rows.filter((r) => r.abs && !r.real);
const stale = rows.filter((r) => r.abs && r.real && r.current !== r.real);
const today = localToday();
const future = rows.filter(
  (r) => r.abs && r.real && r.current && r.current > today
);

console.log(`sitemap URLs: ${rows.length}`);
console.log(`  file not found       : ${missingFile.length}`);
console.log(`  no git history       : ${noHistory.length}`);
console.log(`  lastmod out of sync  : ${stale.length}`);
console.log(`  lastmod in the future: ${future.length}`);

for (const r of missingFile) console.log(`  [NO FILE] ${r.loc}`);
for (const r of noHistory) console.log(`  [NO GIT]  ${r.loc}`);
for (const r of stale) {
  console.log(`  [STALE]   ${r.loc}  sitemap=${r.current ?? "none"} git=${r.real}`);
}

if (!WRITE) {
  if (stale.length || missingFile.length || noHistory.length) {
    console.log("\nDry run. Re-run with --write to apply.");
  }
  process.exit(0);
}

let next = xml;
let changed = 0;
for (const r of rows) {
  if (!r.abs || !r.real) continue;
  let updated = r.block;
  if (/<lastmod>/.test(updated)) {
    updated = updated.replace(/<lastmod>[^<]*<\/lastmod>/, `<lastmod>${r.real}</lastmod>`);
  } else {
    updated = updated.replace("</url>", `<lastmod>${r.real}</lastmod></url>`);
  }
  if (updated !== r.block) {
    next = next.replace(r.block, updated);
    changed++;
  }
}

if (changed) {
  writeFileSync(SITEMAP, next);
  console.log(`\nWrote sitemap.xml — ${changed} lastmod values updated.`);
} else {
  console.log("\nNothing to write; sitemap already in sync.");
}
