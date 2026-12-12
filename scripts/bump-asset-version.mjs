#!/usr/bin/env node
/**
 * Bump cache-busting query strings on shared assets across every page.
 *
 * Usage:
 *   node scripts/bump-asset-version.mjs 16
 *       -> legacy: bumps samyoj-nav.css and consent.js to v=16
 *   node scripts/bump-asset-version.mjs samyoj-footer.css=10 samyoj-blog-batch01.css=5
 *       -> bumps each named asset to the given version
 *
 * A named asset is matched as `<asset>?v=<n>` anywhere in the HTML, and the
 * query string is rewritten in place. Assets with no existing `?v=` are left
 * alone (add the query string in the markup first).
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const siteDir = join(root, "samyoj-homepage");
const dirs = [siteDir, join(siteDir, "blog"), join(siteDir, "legal")];

const argv = process.argv.slice(2);
let targets;

if (argv.length === 1 && /^\d+$/.test(argv[0])) {
  targets = { "samyoj-nav.css": argv[0], "consent.js": argv[0] };
} else {
  targets = {};
  for (const arg of argv) {
    const m = /^(.+?)=(\d+)$/.exec(arg);
    if (!m) {
      console.error(`bad argument: ${arg} (expected <asset>=<version>)`);
      process.exit(1);
    }
    targets[m[1]] = m[2];
  }
}

if (!Object.keys(targets).length) {
  console.error("nothing to do - pass a version number or <asset>=<version> pairs");
  process.exit(1);
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const rules = Object.entries(targets).map(([asset, version]) => ({
  asset,
  version,
  re: new RegExp(`${escape(asset)}\\?v=\\d+`, "g"),
}));

let touched = 0;
const perAsset = {};

for (const dir of dirs) {
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".html")) continue;
    const full = join(dir, file);
    if (!statSync(full).isFile()) continue;

    const before = readFileSync(full, "utf8");
    let after = before;
    for (const { asset, version, re } of rules) {
      after = after.replace(re, () => {
        perAsset[asset] = (perAsset[asset] || 0) + 1;
        return `${asset}?v=${version}`;
      });
    }
    if (after !== before) {
      writeFileSync(full, after);
      touched += 1;
    }
  }
}

console.log(`updated ${touched} files`);
for (const [asset, version] of Object.entries(targets)) {
  console.log(`  ${asset} -> v=${version}  (${perAsset[asset] || 0} refs)`);
}
