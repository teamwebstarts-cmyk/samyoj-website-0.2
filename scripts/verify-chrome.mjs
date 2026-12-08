#!/usr/bin/env node
/**
 * Prove the generated chrome stylesheets are equivalent to what they replaced.
 *
 * Compares against git HEAD, not the working tree, so it stays meaningful after
 * the originals are overwritten by the build.
 *
 * Compares block-by-block in order: same prelude, same declarations modulo
 * whitespace. Order matters because these files rely on cascade position.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const PAIRS = [
  ["samyoj-homepage/samyoj-shared-chrome.css", "index"],
  ["samyoj-homepage/samyoj-features-chrome.css", "features"],
  ["samyoj-homepage/samyoj-contact-chrome.css", "contact"],
];

function parseBlocks(css) {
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
    blocks.push({
      prelude,
      body: css.slice(open + 1, j).replace(/\s+/g, " ").trim(),
    });
    i = j + 1;
  }
  return blocks;
}

let failures = 0;

/**
 * Differences from HEAD that are intentional, keyed by block prelude.
 * Anything not listed here is treated as a regression.
 */
const INTENTIONAL = {
  ".btn--error:after": "mojibake repair: CP437-mangled U+26A0 restored to a real warning sign",
  ".btn--success:after": "mojibake repair: CP437-mangled U+2713 restored to a real check mark",
};

for (const [file, label] of PAIRS) {
  let original;
  try {
    original = execFileSync("git", ["show", `HEAD:${file}`], { cwd: root, encoding: "utf8" });
  } catch {
    console.log(`${label.padEnd(9)} SKIP (not in HEAD)`);
    continue;
  }
  const current = readFileSync(join(root, file), "utf8");

  const a = parseBlocks(original);
  const b = parseBlocks(current);

  if (a.length !== b.length) {
    console.log(`${label.padEnd(9)} FAIL  block count ${a.length} -> ${b.length}`);
    failures++;
    continue;
  }

  const diffs = [];
  const allowed = [];
  for (let i = 0; i < a.length; i++) {
    if (a[i].prelude !== b[i].prelude) {
      diffs.push(`#${i} selector: "${a[i].prelude.slice(0, 50)}" -> "${b[i].prelude.slice(0, 50)}"`);
    } else if (a[i].body !== b[i].body) {
      if (INTENTIONAL[a[i].prelude]) allowed.push(`#${i} ${a[i].prelude.slice(0, 50)}`);
      else diffs.push(`#${i} body differs: ${a[i].prelude.slice(0, 50)}`);
    }
  }

  if (diffs.length) {
    console.log(`${label.padEnd(9)} FAIL  ${diffs.length} difference(s)`);
    diffs.slice(0, 8).forEach((d) => console.log(`            ${d}`));
    failures++;
  } else {
    const note = allowed.length ? `, ${allowed.length} intentional` : "";
    console.log(`${label.padEnd(9)} ok    ${a.length} blocks identical${note}`);
  }
}

if (failures) {
  console.error(`\n${failures} chrome stylesheet(s) differ from HEAD.`);
  process.exit(1);
}
console.log("\nAll chrome stylesheets match HEAD block-for-block.");
