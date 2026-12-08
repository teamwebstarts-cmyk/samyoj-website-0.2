#!/usr/bin/env node
/**
 * Verify that the deployed CSS bundles still match their sources.
 *
 * Minifies css/src/*.css into memory and compares against what is sitting in
 * samyoj-homepage/. Catches the classic failure: someone hand-edits a minified
 * bundle in the deploy directory, and the next build silently wipes it.
 *
 * Exit 0 = in sync. Exit 1 = drift.
 */
import { build } from "esbuild";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "css", "src");
const outDir = join(root, "samyoj-homepage");

const entries = readdirSync(srcDir).filter((f) => f.endsWith(".css"));

// Normalize away differences that do not affect rendering: whitespace outside
// strings, and gradient stop percentages that esbuild trims when redundant.
function normalize(css) {
  return css
    .replace(/\s+/g, "")
    .replace(/#([0-9a-fA-F]{3,8})\b/g, (m) => m.toLowerCase())
    .replace(/\b(0%|100%)(?=[,)])/g, "");
}

let drift = 0;
const rows = [];

for (const name of entries) {
  const result = await build({
    entryPoints: [join(srcDir, name)],
    write: false,
    minify: true,
    bundle: false,
    logLevel: "silent",
  });
  const expected = normalize(result.outputFiles[0].text);

  const target = join(outDir, name);
  if (!existsSync(target)) {
    rows.push([name, "MISSING", ""]);
    drift++;
    continue;
  }
  const actual = normalize(readFileSync(target, "utf8"));

  if (expected === actual) {
    rows.push([name, "ok", ""]);
  } else {
    drift++;
    // Find first divergence for a useful message.
    let i = 0;
    while (i < expected.length && i < actual.length && expected[i] === actual[i]) i++;
    const ctx = expected.slice(Math.max(0, i - 40), i + 40);
    rows.push([name, "DRIFT", `at ${i}: ${ctx}`]);
  }
}

const width = Math.max(...rows.map((r) => r[0].length));
for (const [name, status, detail] of rows) {
  console.log(`${name.padEnd(width)}  ${status}${detail ? "  " + detail : ""}`);
}

if (drift) {
  console.error(`\n${drift} bundle(s) out of sync. Run: npm run build:css`);
  process.exit(1);
}
console.log("\nAll bundles match their sources.");
