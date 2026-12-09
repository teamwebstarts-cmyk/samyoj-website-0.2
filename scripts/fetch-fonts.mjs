/**
 * fetch-fonts.mjs
 * ---------------------------------------------------------------------------
 * Self-hosts the Google Fonts used by the Samyoj site (Inter + Manrope).
 *
 * Why: every page currently pulls two render-blocking stylesheets from
 * fonts.googleapis.com, which on mobile costs ~1000-1300ms of LCP
 * (DNS + TLS + round trip to a third-party origin, then another origin for
 * the woff2 itself). Serving the fonts from samyoj.com removes both hops.
 *
 * What it does:
 *   1. Requests the Google Fonts CSS2 API with a modern Chrome UA so Google
 *      returns woff2 (not ttf).
 *   2. Keeps only the `latin` and `latin-ext` subsets (site is lang="en-IN").
 *   3. Downloads each unique woff2 into samyoj-homepage/fonts/.
 *   4. Writes samyoj-homepage/samyoj-fonts.css with root-absolute URLs so the
 *      same file works from / and from /blog/.
 *
 * Run: npm run fonts:fetch
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const OUT_DIR = path.join(ROOT, 'samyoj-homepage', 'fonts');
const OUT_CSS = path.join(ROOT, 'samyoj-homepage', 'samyoj-fonts.css');

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

// Only the subsets this site actually renders. Adding cyrillic/greek/vietnamese
// would triple the download for glyphs no visitor ever sees.
const KEEP_SUBSETS = new Set(['latin', 'latin-ext']);

// Both families are served by Google as VARIABLE fonts, so asking for the full
// weight axis costs nothing extra and keeps the declared `font-weight` range
// honest. Requesting only 400-600 made the browser faux-bold every 700/800/900
// heading (the blog posts and legal pages use those).
const FAMILIES = [
  { name: 'Inter', query: 'family=Inter:ital,wght@0,100..900' },
  { name: 'Manrope', query: 'family=Manrope:wght@200..800' },
];

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Split a Google Fonts CSS payload into { subset, body } blocks. */
function parseCss(css) {
  const blocks = [];
  const re = /\/\*\s*([a-z0-9-]+)\s*\*\/\s*@font-face\s*\{([^}]*)\}/gi;
  let m;
  while ((m = re.exec(css))) {
    const subset = m[1].trim();
    const body = m[2];
    const get = (prop) => {
      const r = new RegExp(prop + '\\s*:\\s*([^;]+);', 'i');
      const mm = body.match(r);
      return mm ? mm[1].trim() : '';
    };
    const src = get('src');
    const url = (src.match(/url\(([^)]+)\)/) || [])[1];
    if (!url) continue;
    blocks.push({
      subset,
      family: get('font-family').replace(/["']/g, '').trim(),
      style: get('font-style') || 'normal',
      weight: get('font-weight') || '400',
      display: get('font-display') || 'swap',
      unicodeRange: get('unicode-range'),
      url: url.replace(/["']/g, '').trim(),
    });
  }
  return blocks;
}

async function fetchText(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

async function fetchBinary(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const kept = [];
  for (const fam of FAMILIES) {
    const cssUrl = `https://fonts.googleapis.com/css2?${fam.query}&display=swap`;
    process.stdout.write(`fetch css  ${fam.name} ... `);
    const css = await fetchText(cssUrl);
    const blocks = parseCss(css).filter((b) => KEEP_SUBSETS.has(b.subset));
    console.log(`${blocks.length} latin/latin-ext faces`);
    kept.push(...blocks);
  }

  if (!kept.length) throw new Error('No @font-face blocks parsed - Google markup changed?');

  // Group by source URL: both Inter and Manrope are variable fonts, so one
  // file per subset covers the whole weight axis.
  const byUrl = new Map();
  for (const b of kept) {
    if (!byUrl.has(b.url)) byUrl.set(b.url, []);
    byUrl.get(b.url).push(b);
  }

  const out = [];
  for (const [url, faces] of byUrl) {
    const family = faces[0].family;
    const subset = faces[0].subset;
    const weights = [...new Set(faces.map((f) => f.weight))];
    const isSingleWeight = weights.length === 1;
    const fname =
      slug(family) + (isSingleWeight ? '-w' + slug(weights[0]) : '') + '-' + slug(subset) + '.woff2';
    const dest = path.join(OUT_DIR, fname);

    const buf = await fetchBinary(url);
    fs.writeFileSync(dest, buf);
    console.log(
      `  saved  fonts/${fname.padEnd(28)} ${String(Math.round(buf.length / 1024)).padStart(4)}KB` +
        `  (${family} ${weights.join('/')} ${subset})`
    );

    const weightDecl = isSingleWeight
      ? weights[0]
      : `${weights[0]} ${weights[weights.length - 1]}`;

    out.push({
      family,
      style: faces[0].style,
      weightDecl,
      display: faces[0].display,
      unicodeRange: faces[0].unicodeRange,
      file: fname,
      order: faces[0].style === 'normal' ? 0 : 1,
    });
  }

  // Emit CSS. Root-absolute URLs so /blog/ pages resolve them too.
  const lines = [
    '/* ==========================================================================',
    '   Samyoj self-hosted fonts - Inter + Manrope (latin, latin-ext)',
    '   Generated by scripts/fetch-fonts.mjs - do not hand-edit.',
    '   Replaces the render-blocking fonts.googleapis.com stylesheets.',
    '   ========================================================================== */',
    '',
  ];
  const sorted = out.sort(
    (a, b) => a.family.localeCompare(b.family) || a.style.localeCompare(b.style) || a.weightDecl.localeCompare(b.weightDecl)
  );
  for (const f of sorted) {
    lines.push('@font-face {');
    lines.push(`  font-family: '${f.family}';`);
    lines.push(`  font-style: ${f.style};`);
    lines.push(`  font-weight: ${f.weightDecl};`);
    lines.push(`  font-display: ${f.display};`);
    lines.push(`  src: url('/fonts/${f.file}') format('woff2');`);
    if (f.unicodeRange) lines.push(`  unicode-range: ${f.unicodeRange};`);
    lines.push('}');
    lines.push('');
  }
  fs.writeFileSync(OUT_CSS, lines.join('\n'), 'utf8');

  const total = fs
    .readdirSync(OUT_DIR)
    .filter((f) => f.endsWith('.woff2'))
    .reduce((n, f) => n + fs.statSync(path.join(OUT_DIR, f)).size, 0);

  console.log('');
  console.log(`wrote samyoj-homepage/samyoj-fonts.css  (${sorted.length} @font-face rules)`);
  console.log(`fonts/ total: ${Math.round(total / 1024)}KB across ${byUrl.size} files`);
}

main().catch((e) => {
  console.error('FAILED:', e.message);
  process.exit(1);
});
