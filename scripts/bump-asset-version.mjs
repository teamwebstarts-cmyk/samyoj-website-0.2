#!/usr/bin/env node
/**
 * Bump cache-busting query strings for two shared assets:
 *   samyoj-nav.css?v=<old>  ->  samyoj-nav.css?v=<new>
 *   consent.js              ->  consent.js?v=<new>
 *
 * Run: node scripts/bump-asset-version.mjs 16
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const siteDir = join(root, "samyoj-homepage");
const version = process.argv[2] || "16";

const dirs = [siteDir, join(siteDir, "blog"), join(siteDir, "legal")];
let touched = 0;

for (const dir of dirs) {
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".html")) continue;
    const full = join(dir, file);
    if (!statSync(full).isFile()) continue;
    const before = readFileSync(full, "utf8");
    let after = before
      .replace(/samyoj-nav\.css\?v=\d+/g, `samyoj-nav.css?v=${version}`)
      .replace(/consent\.js(\?v=\d+)?/g, `consent.js?v=${version}`);
    if (after !== before) {
      writeFileSync(full, after);
      touched += 1;
    }
  }
}

console.log(`bumped nav.css + consent.js to v=${version} in ${touched} files`);
