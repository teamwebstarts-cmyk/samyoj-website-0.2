#!/usr/bin/env node
/**
 * Build the five page CSS bundles.
 *
 * Source of truth: css/src/*.css  (readable, hand-edited)
 * Deploy output:   samyoj-homepage/*.css  (minified, what the browser gets)
 *
 * The old script minified in place with --allow-overwrite, which destroyed the
 * readable source on first run. This one never reads from the deploy directory,
 * so the source survives every build.
 */
import { build } from "esbuild";
import { readdirSync, statSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "css", "src");
const outDir = join(root, "samyoj-homepage");

const entries = readdirSync(srcDir)
  .filter((f) => f.endsWith(".css"))
  .map((f) => join(srcDir, f));

if (!entries.length) {
  console.error("No CSS sources found in css/src/");
  process.exit(1);
}

const before = new Map();
for (const e of entries) {
  const target = join(outDir, basename(e));
  try { before.set(target, statSync(target).size); } catch { before.set(target, 0); }
}

await build({
  entryPoints: entries,
  outdir: outDir,
  minify: true,
  bundle: false,
  logLevel: "warning",
});

console.log("Built CSS bundles:\n");
let totalDelta = 0;
for (const e of entries) {
  const target = join(outDir, basename(e));
  const after = statSync(target).size;
  const was = before.get(target) ?? 0;
  const delta = after - was;
  totalDelta += delta;
  const sign = delta > 0 ? "+" : "";
  console.log(`  ${basename(e).padEnd(28)} ${String(after).padStart(7)} B  (${sign}${delta})`);
}
console.log(`\n  net ${totalDelta > 0 ? "+" : ""}${totalDelta} B`);
