#!/usr/bin/env node
/**
 * Generate the three page "chrome" stylesheets from one base plus per-page patches.
 *
 * Why: samyoj-shared-chrome.css, samyoj-features-chrome.css and
 * samyoj-contact-chrome.css were 98% identical (166 / 166 / 177 top-level
 * blocks, 184 / 184 / 195 leaf rules). Editing shared chrome meant editing
 * three files and hoping you remembered all three. They had already drifted in
 * six places, and one carried mojibake glyphs.
 *
 * Source:  css/src/chrome/_base.css          shared blocks, in cascade order
 *          css/src/chrome/_<page>.patch.json  positional replaces + appends
 * Output:  samyoj-homepage/samyoj-<page>-chrome.css
 *
 * Patches are positional, not selector-based. These files contain duplicate
 * preludes (two `@media (max-width: 700px)` blocks, two `.um-nav-drawerTrigger`
 * blocks), so matching by selector would patch the wrong one. Position is the
 * only unambiguous key, and it also preserves cascade order exactly.
 *
 * Each output stays a single self-contained file, so no HTML changes are needed
 * and each stylesheet keeps its position in the page.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const chromeDir = join(root, "css", "src", "chrome");
const outDir = join(root, "samyoj-homepage");

const PAGES = [
  { page: "index", out: "samyoj-shared-chrome.css" },
  { page: "features", out: "samyoj-features-chrome.css" },
  { page: "contact", out: "samyoj-contact-chrome.css" },
];

/** Split CSS into top-level blocks. At-rule bodies stay intact. */
export function parseBlocks(css) {
  const blocks = [];
  let i = 0;
  while (i < css.length) {
    while (i < css.length && /\s/.test(css[i])) i++;
    if (i >= css.length) break;
    if (css.startsWith("/*", i)) {
      const end = css.indexOf("*/", i + 2);
      i = end === -1 ? css.length : end + 2;
      continue;
    }
    const open = css.indexOf("{", i);
    if (open === -1) break;
    const prelude = css.slice(i, open).trim().replace(/\s+/g, " ");
    let depth = 0, j = open;
    for (; j < css.length; j++) {
      if (css[j] === "{") depth++;
      else if (css[j] === "}") { depth--; if (depth === 0) break; }
    }
    blocks.push({ prelude, body: css.slice(open + 1, j).trim() });
    i = j + 1;
  }
  return blocks;
}

const render = (blocks) => blocks.map((b) => `${b.prelude} {\n${b.body}\n}`).join("\n\n");

const basePath = join(chromeDir, "_base.css");
if (!existsSync(basePath)) {
  console.error(`Missing base: ${basePath}`);
  process.exit(1);
}
const base = parseBlocks(readFileSync(basePath, "utf8"));

let wrote = 0;
for (const { page, out } of PAGES) {
  const blocks = base.map((b) => ({ ...b }));

  const patchPath = join(chromeDir, `_${page}.patch.json`);
  let replaced = 0, appended = 0;
  if (existsSync(patchPath)) {
    const patch = JSON.parse(readFileSync(patchPath, "utf8"));
    for (const [idx, blk] of Object.entries(patch.replace ?? {})) {
      const at = Number(idx);
      if (at >= blocks.length) {
        console.error(`  ${page}: replace index ${at} out of range (base has ${blocks.length})`);
        process.exit(1);
      }
      blocks[at] = blk;
      replaced++;
    }
    for (const blk of patch.append ?? []) {
      blocks.push(blk);
      appended++;
    }
  }

  const header =
    `/* GENERATED FILE - do not edit.\n` +
    `   Source: css/src/chrome/_base.css` +
    (replaced + appended ? ` + _${page}.patch.json` : "") +
    `\n   Rebuild: npm run build:chrome */\n\n`;

  const text = header + render(blocks) + "\n";
  writeFileSync(join(outDir, out), text, "utf8");
  console.log(
    `  ${out.padEnd(30)} ${String(blocks.length).padStart(3)} blocks` +
    (replaced + appended ? `  (${replaced} replaced, ${appended} appended)` : "")
  );
  wrote++;
}

console.log(`\nGenerated ${wrote} chrome stylesheet(s).`);
