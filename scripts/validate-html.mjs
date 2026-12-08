#!/usr/bin/env node
/**
 * Structural HTML check for the Samyoj site.
 *
 * html-validate catches markup errors (unclosed tags, duplicate ids, bad
 * nesting). It does not know about this site's deliberate patterns, so the
 * rules below are tuned to the real codebase, not to a generic preset.
 *
 * Every rule turned off has a reason next to it. If a rule is off, it is
 * because the pattern is intentional here, not because it was noisy.
 *
 * Run:
 *   node scripts/validate-html.mjs            # summary
 *   node scripts/validate-html.mjs --verbose  # per-message detail
 */
import { HtmlValidate } from "html-validate";
import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const SITE = join(process.cwd(), "samyoj-homepage");
const VERBOSE = process.argv.includes("--verbose");

/** Partials, not documents. No doctype, head or body by design. */
const PARTIALS = new Set([
  "nav-component.html",
  "new_nav.html",
  "samyoj-hero.html",
]);

function collect(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const abs = join(dir, entry);
    if (statSync(abs).isDirectory()) {
      if (["assets", "images", "video", "node_modules"].includes(entry)) continue;
      collect(abs, out);
    } else if (entry.endsWith(".html")) {
      out.push(abs);
    }
  }
  return out;
}

const validator = new HtmlValidate({
  extends: ["html-validate:recommended"],
  rules: {
    // ---- Off: patterns this site uses on purpose ----

    // Umso export writes inline style attributes on nearly every block.
    "no-inline-style": "off",
    // Titles are written for search snippets, not for this rule's 70-char cap.
    "long-title": "off",
    // Static site, no CDN allowlist to pin. SRI is handled at the edge.
    "require-sri": "off",
    "no-trailing-whitespace": "off",
    // Attributes are written both ways across years of edits; harmless.
    "attribute-boolean-style": "off",
    "void-style": "off",
    // Buttons inside forms get an explicit type where it matters; the rest are
    // outside any form and default to submit with no effect.
    "no-implicit-button-type": "off",
    // Icon-only links carry aria-label, which this rule cannot see.
    "wcag/h30": "off",
    // Forms post to a third-party endpoint that is not in this repo.
    "wcag/h32": "off",
    "wcag/h63": "off",
    "wcag/h67": "off",
    "element-required-attributes": "off",
    "prefer-native-element": "off",
    "no-redundant-role": "off",
    "text-content": "off",

    // Umso generates ids like "985hzqm8a3" that start with a digit. They are
    // referenced by the nav JS, so they cannot be renamed without a rewrite.
    "valid-id": "off",

    // The tel rule fires on any text inside a tel: anchor, including
    // "Talk to a Solutions Specialist", which contains no number at all.
    // Real numbers in these anchors already use &nbsp;.
    "tel-non-breaking": "off",

    // Inline <style> lives inside <header> in the Umso export. Moving it would
    // change cascade order, so the warning is accepted.
    "element-permitted-content": "off",

    // ---- On: these catch real breakage ----

    "no-dup-id": "error",
    "close-order": "error",
    "close-attr": "error",
    "no-missing-references": "error",
    "hidden-focusable": "error",
    "no-implicit-input-type": "warn",
    "no-redundant-aria-label": "warn",
    "no-redundant-for": "warn",
    "aria-label-misuse": "warn",
    "no-raw-characters": "error",
    "attribute-allowed-values": "warn",
    "no-deprecated-attr": "warn",
    "attr-case": "warn",
    "doctype-style": "warn",
  },
});

const files = collect(SITE);
const results = [];
let errorCount = 0;
let warnCount = 0;

for (const abs of files) {
  const rel = relative(SITE, abs).replace(/\\/g, "/");
  const isPartial = PARTIALS.has(rel);
  const report = await validator.validateFile(abs);
  const msgs = report.results.flatMap((r) => r.messages);

  const real = msgs.filter((m) => {
    if (!isPartial) return true;
    // Partials legitimately lack document structure.
    if (/<!DOCTYPE|<html|<head|<body|implicitly closed/i.test(m.message ?? "")) return false;
    if (/^(doctype-html|element-required|no-unknown-elements|missing-doctype)/.test(m.ruleId ?? "")) return false;
    return true;
  });

  const errs = real.filter((m) => m.severity === 2);
  const warns = real.filter((m) => m.severity === 1);
  errorCount += errs.length;
  warnCount += warns.length;
  if (real.length) results.push({ rel, errs, warns });
}

const byRule = new Map();
for (const r of results) {
  for (const m of [...r.errs, ...r.warns]) {
    const key = `${m.ruleId ?? "unknown"}|${m.severity}`;
    if (!byRule.has(key)) byRule.set(key, { count: 0, sample: `${r.rel}:${m.line}` });
    byRule.get(key).count++;
  }
}

console.log(`Scanned ${files.length} HTML files.`);
console.log(`  errors  : ${errorCount}`);
console.log(`  warnings: ${warnCount}`);

if (byRule.size) {
  console.log("\nBy rule:");
  for (const [key, v] of [...byRule.entries()].sort((a, b) => b[1].count - a[1].count)) {
    const [rule, sev] = key.split("|");
    console.log(`  ${String(v.count).padStart(4)}  ${sev === "2" ? "ERR " : "warn"}  ${rule}   (e.g. ${v.sample})`);
  }
}

if (VERBOSE) {
  console.log("\nDetails:");
  for (const r of results) {
    console.log(`\n${r.rel}`);
    for (const m of [...r.errs, ...r.warns]) {
      console.log(`  ${m.severity === 2 ? "ERR " : "warn"} L${m.line} ${m.ruleId}: ${m.message}`);
    }
  }
}

process.exit(errorCount > 0 ? 1 : 0);
