// Jerusalem through the ages (docs/claude/jerusalem.md), put together from what there is:
//
//     bun scripts/jerusalem-drawings.ts                     # -> public/img/jerusalem.svg, and public/img/jerusalem/<time>.svg
//     bun scripts/jerusalem-drawings.ts --look 390x420      # -> look.png: every time as it is seen on a screen of that size
//     bun scripts/jerusalem-drawings.ts --look 1280x667:567 --at 3.5,4   # the picture goes down to 567
//
// What is drawn for this page alone is in assets/jerusalem.svg, and who stands there is in `cast` in
// public/js/jerusalem-world.js. Chrome measures them. test/jerusalem.test.ts goes red when it must be run again.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
// @ts-expect-error — shared client module without types
import { css, lights } from '../public/js/inside-world.js';
// @ts-expect-error — shared client module without types
import { cast, hill, look, SKY_ENDS, TIMES } from '../public/js/jerusalem-world.js';
import { Chrome } from '../test/chrome-cdp.ts';
import { circle, drawingsIn, faintness, gathered, num, symbols, tinted } from './inside-drawings.ts';

const ROOT = join(import.meta.dir, '..');
export const FILE = join(ROOT, 'public/img/jerusalem.svg');
/** The still pictures are this wide and high. */
export const STILL = [1000, 640] as const;
export const stillOf = (id: string) => join(ROOT, `public/img/jerusalem/${id}.svg`);

const markup = () => gathered(join(ROOT, 'assets/jerusalem.svg'), cast);
/** The mark of what the files were made from. */
export function mark(): string {
  const files = ['public/js/jerusalem-world.js', 'public/js/inside-world.js', 'scripts/jerusalem-drawings.ts'].map((file) => readFileSync(join(ROOT, file), 'utf8'));
  return new Bun.CryptoHasher('sha256').update([markup(), ...files].join('\0')).digest('hex').slice(0, 12);
}

/** The hill at one time, as a picture that stands alone. */
export function picture(t: number, drawings: ReturnType<typeof drawingsIn>, W: number, H: number, more: object = {}): string {
  const v = look(t, { W, H, ...more });
  const { ops, sky } = hill(t) as { ops: any[]; sky: any };
  // From point to point, as short as it can be written: there are thousands of walls.
  const path = (points: number[][]) => {
    let [px, py] = [0, 0];
    return points.map((point, i) => {
      const [x, y] = [num(point[0]! * v.scale + v.x), num(point[1]! * v.scale + v.y)];
      const [dx, dy] = [num(x - px), num(y - py)];
      [px, py] = [x, y];
      return i ? `${dx}${dy < 0 ? '' : ' '}${dy}` : `M${x} ${y}l`;
    }).join(' ').replace('l ', 'l').replace(/(^|[ -])0\./g, '$1.');
  };
  const down = num(SKY_ENDS * v.scale + v.y);
  const { wide = W, middle = W / 2 } = more as { wide?: number; middle?: number };
  // What is out of the picture, or as good as not there, is left out.
  const seen = ops.filter((it) => it.a > 0.03 && !(it.q && it.q.length < 12 && (Math.max(...it.q.map((p: number[]) => p[0]! * v.scale + v.x)) < 0 || Math.min(...it.q.map((p: number[]) => p[0]! * v.scale + v.x)) > W)));
  const parts = [`<path fill="url(#sky)" d="M0 0H${W}V${down + 2}H0z"/>`, ...lights({ W: wide, level: down, middle }, sky).map(circle)];
  for (const it of seen) {
    const faint = faintness(it.a);
    if (it.glow) parts.push(circle({ glow: [it.glow[0] * v.scale + v.x, it.glow[1] * v.scale + v.y, it.glow[2] * v.scale], c: it.c, a: it.a }));
    else if (it.art) {
      const { box, inside } = drawings.get(it.art)!;
      // A person is as wide as the drawing says, and stands with the middle at x.
      const wide = it.w ?? (it.h * box[2]!) / box[3]!;
      const [x, y, w, h] = [(it.w ? it.x : it.x - wide / 2) * v.scale + v.x, it.y * v.scale + v.y, wide * v.scale, it.h * v.scale];
      const built = it.built ?? 1;
      const turned = it.flip ? ` transform="translate(${num(x * 2 + w)} 0) scale(-1 1)"` : '';
      const drawing = `<svg x="${num(x)}" y="${num(y + h * (1 - built))}" width="${num(w)}" height="${num(h * built)}" viewBox="${[box[0], num(box[1]! + box[3]! * (1 - built)), box[2], num(box[3]! * built)].join(' ')}" preserveAspectRatio="none">${tinted(inside, it.tints ?? [])}</svg>`;
      parts.push(turned || faint ? `<g${turned}${faint}>${drawing}</g>` : drawing);
    } else parts.push(`<path d="${path(it.q)}z" fill="${css(it.c)}"${faint}/>`);
  }
  return `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${sky.sky.map((c: number[], i: number) => `<stop offset="${i / 2}" stop-color="${css(c)}"/>`).join('')}</linearGradient></defs>${parts.join('')}`;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const option = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1]! : null);
  const size = option('--look')?.split(/[x:]/).map(Number);
  const chrome = await Chrome.launch();
  try {
    const file = await symbols(markup(), mark(), chrome);
    writeFileSync(FILE, file);
    const drawings = drawingsIn(file);
    if (size) {
      const [W, H, floor = H] = size as [number, number, number?];
      const times = option('--at')?.split(',').map(Number) ?? TIMES.map((_: unknown, i: number) => i);
      const across = Math.max(1, Math.floor(1900 / (W + 8)));
      const page = await chrome.open('about:blank');
      await page.setViewport({ width: Math.min(times.length, across) * (W + 8), height: Math.ceil(times.length / across) * (H + 8), mobile: false });
      await page.evaluate((html: string) => { document.body.style.cssText = 'margin:0;background:#f0f;display:flex;flex-wrap:wrap;gap:8px'; document.body.innerHTML = html; }, times.map((t: number, i: number) => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${picture(t, drawings, W, H, W > 900 ? { floor, wide: W - 430, middle: W / 2 + 215 } : { floor }).replace(/(id="|#)sky/g, `$1sky${i}`)}</svg>`).join(''));
      await Bun.write('look.png', await page.screenshot({ format: 'png' }));
      await page.close();
    } else {
      mkdirSync(join(ROOT, 'public/img/jerusalem'), { recursive: true });
      TIMES.forEach(({ id }: { id: string }, i: number) => writeFileSync(stillOf(id), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${STILL.join(' ')}">${picture(i, drawings, ...STILL)}</svg>\n`));
    }
    console.log(`${drawings.size} drawings, ${Math.round(Bun.gzipSync(file).length / 1024)} kB on the way, ${TIMES.length} times`);
  } finally {
    await chrome.close();
  }
  process.exit(0);
}
