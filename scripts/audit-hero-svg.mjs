// Audit inline hero/figure SVGs in samyoj-homepage/blog/*.html
// Reports the viewBox, the horizontal extent actually used by the drawing,
// and the dead space left over on the right.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const BLOG = 'samyoj-homepage/blog';

function num(re, s, g = 1) {
  const m = re.exec(s);
  return m ? parseFloat(m[g]) : null;
}

function extent(svg, vbWidth) {
  let min = Infinity;
  let max = -Infinity;
  const push = (a, b) => {
    if (a == null) return;
    min = Math.min(min, a);
    if (b == null) max = Math.max(max, a);
    else max = Math.max(max, b);
  };

  // rect: x + width  (ignore the full-canvas background rect)
  for (const m of svg.matchAll(/<rect\b([^>]*)>/g)) {
    const a = m[1];
    const x = num(/\bx="([-\d.]+)"/, a) ?? 0;
    const w = num(/\bwidth="([-\d.]+)"/, a);
    const h = num(/\bheight="([-\d.]+)"/, a);
    if (x === 0 && w != null && w >= vbWidth) continue; // background
    if (w == null) continue;
    // a rect that spans the whole canvas vertically is a band, still fine to count
    push(x, x + w);
    void h;
  }
  // text: x (anchor middle => centre, anchor start => left edge)
  for (const m of svg.matchAll(/<text\b([^>]*)>/g)) {
    const a = m[1];
    const x = num(/\bx="([-\d.]+)"/, a);
    push(x, null);
  }
  // circle: cx + r
  for (const m of svg.matchAll(/<circle\b([^>]*)>/g)) {
    const a = m[1];
    const cx = num(/\bcx="([-\d.]+)"/, a) ?? 0;
    const r = num(/\br="([-\d.]+)"/, a) ?? 0;
    push(cx - r, cx + r);
  }
  // line / path endpoints
  for (const m of svg.matchAll(/<line\b([^>]*)>/g)) {
    const a = m[1];
    push(num(/\bx1="([-\d.]+)"/, a), num(/\bx2="([-\d.]+)"/, a));
  }
  for (const m of svg.matchAll(/<path\b([^>]*)\bd="([^"]+)"/g)) {
    const d = m[2];
    // absolute only: lowercase m/l/h are relative and would pollute the extent
    for (const p of d.matchAll(/[ML]\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/g)) push(parseFloat(p[1]), null);
    for (const p of d.matchAll(/[H]\s*(-?[\d.]+)/g)) push(parseFloat(p[1]), null);
  }
  return { min, max };
}

const rows = [];
for (const f of readdirSync(BLOG).filter((n) => n.endsWith('.html'))) {
  const src = readFileSync(join(BLOG, f), 'utf8');
  for (const m of src.matchAll(/<div class="(hero|figure)">\s*<svg\b[^>]*viewBox="([^"]+)"[\s\S]*?<\/svg>/g)) {
    const kind = m[1];
    const vb = m[2].trim().split(/\s+/).map(Number);
    const svg = m[0];
    const { min, max } = extent(svg, vb[2]);
    const left = min;
    const right = vb[2] - max;
    rows.push({
      file: f,
      kind,
      vb: `${vb[2]}x${vb[3]}`,
      min: Number.isFinite(min) ? min : '-',
      max: Number.isFinite(max) ? max : '-',
      left: Number.isFinite(left) ? left : '-',
      right: Number.isFinite(right) ? right : '-',
      dead: Number.isFinite(right) ? ((right / vb[2]) * 100).toFixed(0) + '%' : '-',
    });
  }
}

const pad = (v, n) => String(v).padEnd(n);
console.log(pad('file', 56) + pad('kind', 8) + pad('viewBox', 10) + pad('minX', 8) + pad('maxX', 8) + pad('gapL', 8) + pad('gapR', 8) + 'deadR');
for (const r of rows) {
  console.log(
    pad(r.file, 56) + pad(r.kind, 8) + pad(r.vb, 10) + pad(r.min, 8) + pad(r.max, 8) + pad(r.left, 8) + pad(r.right, 8) + r.dead,
  );
}
console.log(`\n${rows.length} graphics found.`);
