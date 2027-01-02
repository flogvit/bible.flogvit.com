// The places the reader walks into (docs/claude/go-inside.md), put together from what there is:
//
//     bun scripts/inside-drawings.ts tabernacle                 # -> public/img/inside/tabernacle.svg and a still picture of each stop
//     bun scripts/inside-drawings.ts tabernacle --look 390x450  # -> look.png: every stop as it is seen on a screen of that size
//
// `cast` in public/js/inside/<place>.js says who is there: a person or a thing as in the pictures of the
// stories (docs/claude/historiebilder.md), or a drawing from a story on the walk ('tabernacle/horeb').
// The rest is drawn for the place alone, in assets/inside/<place>.svg, where 100 is a cubit and 0 0 the foot.
//
// Chrome measures them. test/inside.test.ts goes red when it must be run again.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
// @ts-expect-error — shared client module without types
import { css, groundAt, lights, mix, rgb, seen, view } from '../public/js/inside-world.js';
// @ts-expect-error — shared client module without types
import { skyBetween } from '../public/js/walk-world.js';
import { scene, sceneSvg } from '../src/lib/story-pictures.ts';
import { Chrome } from '../test/chrome-cdp.ts';
import { book, CLASSES, still, withSymbols } from './export-graphics.ts';
import { FOOT, measured } from './tale-drawings.ts';

const ROOT = join(import.meta.dir, '..');
export const PLACES = readdirSync(join(ROOT, 'public/js/inside')).map((file) => file.replace('.js', ''));
/** The still pictures are this wide and high. */
export const STILL = [800, 600] as const;

interface Stop { id: string; at: [number, number, number]; look?: number; level?: number; sky?: string; ground?: [string, string] }
interface Place { cast: Cast; place: { ground: [string, string]; rooms: unknown }; stops: Stop[] }
export const placeOf = async (id: string): Promise<Place> => import(join(ROOT, `public/js/inside/${id}.js`));
const drawn = (id: string) => join(ROOT, `public/img/inside/${id}.svg`);
export const stillOf = (id: string, stop: string) => join(ROOT, `public/img/inside/${id}-${stop}.svg`);

export type Cast = Record<string, { is: string; pose?: string }>;
/** The drawings before they are measured: what is drawn for a page alone (`own`), and who is in its cast. */
export function gathered(own: string, cast: Cast): string {
  const made = existsSync(own) ? [readFileSync(own, 'utf8').replace(/<\/?svg[^>]*>|<!--[^]*?-->/g, '').trim()] : [];
  const vars = { ...book(2), ...CLASSES.get('scene') };
  for (const [name, { is, pose }] of Object.entries(cast)) {
    const [, story, flat, limb] = is.match(/^([a-z0-9-]+)\/([a-z0-9-]+)(?:\.([a-z0-9-]+))?$/) ?? [];
    if (story) {
      const found = readFileSync(join(ROOT, `public/img/tales/${story}.svg`), 'utf8').match(new RegExp(`^<g id="${flat}"[^>]*>(.*)</g>$`, 'm'))?.[1];
      if (!found) throw new Error(`${name}: ${story} has no drawing ${flat}`);
      // Of a limb with several poses, the one that is asked for, or the first.
      const limbs = found.split(/(?=<svg data-part=)/).map((svg) => ({ part: svg.match(/data-part="([^"]+)"/)![1], its: svg.match(/^[^>]*data-pose="([^"]*)"/)?.[1], inside: svg.replace(/^<svg[^>]*>|<\/svg>$/g, '') }));
      const shown = limbs.filter((it, i) => (!limb || it.part === limb) && (pose && limbs.some((other) => other.part === it.part && other.its === pose) ? it.its === pose : limbs.findIndex((other) => other.part === it.part) === i));
      if (!shown.length) throw new Error(`${name}: ${story}/${flat} has no ${limb ?? pose}`);
      made.push(`<g id="${name}">${shown.map(({ inside }) => inside).join('')}</g>`);
    } else made.push(`<g id="${name}"><g transform="${FOOT}">${still(withSymbols(sceneSvg(scene(`1.1.1|${is}`).parts), 'things'), vars)}</g></g>`);
  }
  return made.join('\n');
}

/** The drawings of a place before they are measured. */
export const markup = async (id: string) => gathered(join(ROOT, `assets/inside/${id}.svg`), (await placeOf(id)).cast);

const MADE_BY = ['public/js/inside-world.js', 'scripts/inside-drawings.ts'];
/** The mark of what a file was made from. */
export async function mark(id: string): Promise<string> {
  const files = [...MADE_BY, `public/js/inside/${id}.js`].map((file) => readFileSync(join(ROOT, file), 'utf8'));
  return new Bun.CryptoHasher('sha256').update([await markup(id), ...files].join('\0')).digest('hex').slice(0, 12);
}

/** Every drawing in a file, with the box it fills: [x, y, width, height]. */
export function drawingsIn(svg: string): Map<string, { box: number[]; inside: string }> {
  return new Map([...svg.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">([^]*?)<\/symbol>/g)].map((m) => [m[1]!, { box: m[2]!.split(' ').map(Number), inside: m[3]! }]));
}

type Tints = [color: number[], part: number][];
export const tinted = (inside: string, tints: Tints) => (tints.length ? inside.replace(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi, (c) => css(tints.reduce((was, [color, part]) => mix(was, color, part), rgb(c)))) : inside);
export const num = (v: number) => Math.round(v * 10) / 10;
export const faintness = (a: number) => (a < 0.995 ? ` opacity="${Math.round(a * 100) / 100}"` : '');
export const circle = ({ glow: [x, y, r], c, a }: { glow: number[]; c: number[]; a: number }) => `<circle cx="${num(x!)}" cy="${num(y!)}" r="${num(r!)}" fill="${css(c)}"${faintness(a)}/>`;

/** A stop as a picture that stands alone. */
export function picture({ place, stops }: Place, stop: Stop, drawings: ReturnType<typeof drawingsIn>, W: number, H: number, floor = H): string {
  const v = view({ ...stop, W, H, floor });
  const boxes = Object.fromEntries([...drawings].map(([name, { box }]) => [name, box]));
  const name = stops.slice(0, stops.indexOf(stop) + 1).findLast((s) => s.sky)!.sky;
  const sky = skyBetween(name, name, 0);
  const shades: string[] = [];
  const shade = (line: number[], colors: number[][]) => {
    const [x1, y1, x2, y2] = line.map(num);
    shades.push(`<linearGradient id="g${shades.length}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${css(c)}"/>`).join('')}</linearGradient>`);
    return `url(#g${shades.length - 1})`;
  };
  const level = Math.round(v.level);
  const here = stops.indexOf(stop);
  const ground = groundAt({ place, stops }, here, here, 0).map((c: number[]) => mix(c, [14, 20, 48], Math.min(0.72, Math.max(0, (1 - sky.light) * 0.95))));
  const parts = [`<path fill="${shade([0, 0, 0, level], sky.sky)}" d="M0 0H${W}V${level}H0z"/>`, `<path fill="${shade([0, level, 0, H], ground)}" d="M0 ${level}H${W}V${H}H0z"/>`];
  parts.splice(1, 0, ...lights(v, sky).map(circle));
  for (const it of seen(place, v, boxes, { sky }) as any[]) {
    const faint = faintness(it.a);
    if (it.glow) parts.push(circle(it));
    else if (it.art) {
      const { box, inside } = drawings.get(it.art)!;
      const at = it.flip ? ` transform="translate(${num(it.x * 2 + it.w)} 0) scale(-1 1)"` : '';
      const drawing = `<svg x="${num(it.x)}" y="${num(it.y)}" width="${num(it.w)}" height="${num(it.h)}" viewBox="${[...box.slice(0, 3), num(box[3]! * it.part)].join(' ')}" preserveAspectRatio="none">${tinted(inside, it.tints)}</svg>`;
      parts.push(at || faint ? `<g${at}${faint}>${drawing}</g>` : drawing);
    } else parts.push(`<path d="M${it.q.map((c: number[]) => `${num(c[0]!)} ${num(c[1]!)}`).join('L')}Z" fill="${it.line ? shade(it.line, [it.from, it.to]) : css(it.c)}"${faint}/>`);
  }
  return `<defs>${shades.join('')}</defs>${parts.join('')}`;
}

/** A file with a symbol for each drawing, and the mark of what it was made from. */
export async function symbols(markup: string, mark: string, chrome: Chrome): Promise<string> {
  const page = await chrome.open('about:blank');
  const flats = await page.evaluate(measured, markup);
  await page.close();
  const all = flats.map(([name, flat]) => flat.replace(/^<g id="[^"]+"><svg data-part="all" viewBox="([^"]+)"[^>]*>([^]*)<\/svg><\/g>$/, `<symbol id="${name}" viewBox="$1">$2</symbol>`));
  return `<svg xmlns="http://www.w3.org/2000/svg" data-made="${mark}">\n${all.join('\n')}\n</svg>\n`;
}
export const build = async (id: string, chrome: Chrome) => symbols(await markup(id), await mark(id), chrome);

if (import.meta.main) {
  const args = process.argv.slice(2);
  const look = args.includes('--look') ? args.splice(args.indexOf('--look'), 2)[1]!.split(/[x:]/).map(Number) : null;
  const only = args.includes('--only') ? args.splice(args.indexOf('--only'), 2)[1]!.split(',') : null;
  const chrome = await Chrome.launch();
  try {
    for (const id of args.length ? args : PLACES) {
      const file = await build(id, chrome);
      mkdirSync(join(ROOT, 'public/img/inside'), { recursive: true });
      writeFileSync(drawn(id), file);
      const here = await placeOf(id);
      const drawings = drawingsIn(file);
      if (look) {
        const [W, H, floor = H] = look as [number, number, number?];
        const stops = here.stops.filter((stop) => !only || only.includes(stop.id));
        const across = Math.max(1, Math.floor(1700 / (W + 8)));
        const page = await chrome.open('about:blank');
        await page.setViewport({ width: Math.min(stops.length, across) * (W + 8), height: Math.ceil(stops.length / across) * (H + 8), mobile: false });
        await page.evaluate((html: string) => { document.body.style.cssText = 'margin:0;background:#f0f;display:flex;flex-wrap:wrap;gap:8px'; document.body.innerHTML = html; }, stops.map((stop, i) => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${picture(here, stop, drawings, W, H, floor).replace(/\bg(\d+)\b(?=["')])/g, `s${i}g$1`)}</svg>`).join(''));
        await Bun.write('look.png', await page.screenshot({ format: 'png' }));
        await page.close();
      } else {
        for (const stop of here.stops) writeFileSync(stillOf(id, stop.id), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${STILL.join(' ')}">${picture(here, stop, drawings, ...STILL)}</svg>\n`);
      }
      console.log(`${id}: ${drawings.size} drawings, ${Math.round(Bun.gzipSync(file).length / 1024)} kB on the way, ${here.stops.length} stops`);
    }
  } finally {
    await chrome.close();
  }
  process.exit(0);
}
