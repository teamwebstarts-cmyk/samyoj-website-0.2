// Balance the inline hero SVGs whose drawing stops well short of the viewBox
// width. Each entry sets the new viewBox width so the artwork sits with equal
// margins on both sides, which also raises the render scale (and therefore the
// effective type size) because the SVG is laid out at width:100%.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BLOG = 'samyoj-homepage/blog';

// file -> { from: current viewBox width, to: new viewBox width }
const FIXES = {
  'aisensy-vs-samyoj-whatsapp-crm-comparison.html': { from: 1200, to: 800 },
  'gallabox-vs-samyoj-whatsapp-crm-comparison.html': { from: 1200, to: 800 },
  'wati-vs-samyoj-whatsapp-crm-comparison.html': { from: 1200, to: 800 },
  'whatsapp-crm-for-agencies-multi-client-management.html': { from: 1200, to: 800 },
  'whatsapp-crm-for-restaurants-hospitality.html': { from: 1200, to: 800 },
  'whatsapp-crm-vs-traditional-crm.html': { from: 1200, to: 960 },
};

let changed = 0;
for (const [file, { from, to }] of Object.entries(FIXES)) {
  const path = join(BLOG, file);
  let src = readFileSync(path, 'utf8');
  const before = src;

  // 1. the hero svg's viewBox
  const heroRe = new RegExp(`(<div class="hero">\\s*<svg\\b[^>]*viewBox="0 0 )${from}( \\d+")`);
  if (!heroRe.test(src)) throw new Error(`${file}: hero viewBox ${from} not found`);
  src = src.replace(heroRe, `$1${to}$2`);

  // 2. the full-canvas background rect inside that hero svg
  const heroBlock = /<div class="hero">\s*<svg\b[\s\S]*?<\/svg>/.exec(src);
  if (!heroBlock) throw new Error(`${file}: hero block not found`);
  const bgRe = new RegExp(`(<rect width=")${from}(" height="\\d+" fill="#f8fafc")`);
  if (!bgRe.test(heroBlock[0])) throw new Error(`${file}: hero background rect ${from} not found`);
  const fixedBlock = heroBlock[0].replace(bgRe, `$1${to}$2`);
  src = src.replace(heroBlock[0], fixedBlock);

  if (src === before) throw new Error(`${file}: nothing changed`);
  writeFileSync(path, src);
  changed += 1;
  console.log(`${file}: viewBox 0 0 ${from} -> 0 0 ${to}`);
}
console.log(`\n${changed} files updated.`);
