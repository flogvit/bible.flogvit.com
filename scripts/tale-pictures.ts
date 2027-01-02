// A story on the walk as pictures, to look at while it is made (docs/claude/vandring.md):
//
//     bun scripts/tale-pictures.ts jericho                 every beat, on a phone, on a wide screen and on a phone on its side
//     bun scripts/tale-pictures.ts jericho 2+3.4 4+1       these moments, large, and on a small phone too: the beat (the first is 0) and seconds into it
//     bun scripts/tale-pictures.ts drawings                every drawing the stories have, with the name to borrow it by
//     … --out <folder>                                     otherwise a folder of its own among the temporary files
//
// It says where the pictures are, whom the edge of a phone cuts, how heavy the story is for one,
// and what ends inside the picture on a phone on its side. It needs the database, for the verses, and Chrome.

import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { BOOK_ROAD_PATH } from '../src/lib/book-road-path.ts';
import { STOPS } from '../src/lib/walk.ts';
import { TALES } from '../src/lib/walk-tales.ts';
import { Chrome, type Page } from '../test/chrome-cdp.ts';
import { startServer } from '../test/test-server.ts';

const asked = process.argv.slice(2);
const at = asked.indexOf('--out');
const [out] = at >= 0 ? asked.splice(at, 2).slice(1) : [mkdtempSync(join(tmpdir(), 'tale-'))];
const [id, ...moments] = asked;
if (!id || !out) {
  console.error('Usage: bun scripts/tale-pictures.ts <stop> [beat+seconds …] | drawings [--out <folder>]');
  process.exit(1);
}
mkdirSync(out, { recursive: true });

const PHONE = { width: 390, height: 844, mobile: true };
const WIDE = { width: 1280, height: 760, mobile: false };
/** Here the most is seen to each side: a ground that is too narrow ends in the middle of the picture. */
const SIDE = { width: 844, height: 390, mobile: true };
const SMALL = { width: 320, height: 568, mobile: true };
/** A story that keeps more than this many MB is heavy for an older phone. Jericho keeps 115. */
const HEAVY = 130;
interface Shot { name: string; picture: string }

const chrome = await Chrome.launch();
/** Pictures side by side in one file. */
async function sheet(file: string, shots: Shot[], each: { width: number; height: number }, across: number) {
  const rows = Math.ceil(shots.length / across);
  const page = await chrome.open('about:blank');
  await page.setViewport({ width: across * (each.width + 6), height: rows * (each.height + 24), mobile: false });
  await page.evaluate(
    (shots: Shot[], width: number, height: number, across: number) => {
      document.body.style.cssText = `margin:0;display:grid;grid-template-columns:repeat(${across},${width}px);gap:0 6px;font:600 13px/24px system-ui;background:#fff`;
      document.body.innerHTML = shots.map(({ name, picture }) => `<div>${name}<img src="${picture}" style="display:block;width:${width}px;height:${height}px;object-fit:contain"></div>`).join('');
      return Promise.all([...document.images].map((image) => image.decode())).then(() => undefined);
    },
    shots, each.width, each.height, across,
  );
  writeFileSync(join(out!, file), await page.screenshot());
  await page.close();
  console.log(join(out!, file));
}

if (id === 'drawings') {
  const folder = join(import.meta.dir, '../public/img/tales');
  for (const story of readdirSync(folder).filter((file) => file.endsWith('.svg'))) {
    const page = await chrome.open('about:blank');
    await page.setViewport({ width: 1500, height: 900, mobile: false });
    const high = await page.evaluate((svg: string, story: string) => {
      const drawings = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
      document.body.style.cssText = 'margin:8px;display:flex;flex-wrap:wrap;gap:8px;font:600 12px/18px system-ui;background:#fff';
      for (const flat of [...drawings.children] as HTMLElement[]) {
        const poses = [...new Set([...flat.children].flatMap((limb) => (limb.getAttribute('data-pose') ?? '').split(' ')).filter(Boolean))];
        for (const pose of poses.length ? poses : ['']) {
          const box = document.createElement('div');
          box.style.cssText = 'width:176px;overflow:hidden';
          const shown = [...flat.children].filter((limb) => !pose || (limb.getAttribute('data-pose') ?? pose).split(' ').includes(pose));
          const limbs = [...new Set(shown.map((limb) => limb.getAttribute('data-part')))].filter((name) => name !== 'all');
          const sides = shown.map((limb) => limb.getAttribute('viewBox')!.split(' ').map(Number) as [number, number, number, number]);
          const [x, y] = [Math.max(-400, Math.min(...sides.map((s) => s[0]))), Math.min(...sides.map((s) => s[1]))];
          const [w, h] = [Math.min(400, Math.max(...sides.map((s) => s[0] + s[2]))) - x, Math.max(...sides.map((s) => s[1] + s[3])) - y];
          box.innerHTML = `<svg viewBox="${x} ${y} ${w} ${h}" width="176" height="130" style="background:#d9d3c4">${shown.map((limb) => limb.innerHTML).join('')}</svg>${story}/${flat.id}${pose ? ` ${pose}` : ''}<br><span style="font-weight:400">${limbs.join(' ')}</span>`;
          document.body.append(box);
        }
      }
      return document.documentElement.scrollHeight;
    }, readFileSync(join(folder, story), 'utf8'), story.replace('.svg', ''));
    await page.setViewport({ width: 1500, height: Math.min(high, 8000), mobile: false });
    writeFileSync(join(out, `drawings-${story.replace('.svg', '')}.png`), await page.screenshot());
    console.log(join(out, `drawings-${story.replace('.svg', '')}.png`));
    await page.close();
  }
  await chrome.close();
  process.exit(0);
}

await initBooks();
const app = createApp();
const server = startServer({ idleTimeout: 60, fetch: (req) => app.fetch(req) });

async function shots(size: typeof PHONE, wanted: (lasts: number[]) => string[]): Promise<Shot[]> {
  const page: Page = await chrome.open('about:blank');
  await page.setViewport(size);
  // One without a stop is told on the page about it, and some only on the road the book came.
  const { beside } = TALES[id!] ?? {};
  const road = STOPS.some((stop) => stop.id === id) ? '/tidslinje/vandring' : BOOK_ROAD_PATH;
  await page.navigate(`${server.url.origin}/nb/${beside ? `${beside.psalm ? `sal/${beside.psalm}` : `historier/${beside.story}`}#se` : `${road.slice(1)}#${id}`}`);
  for (let i = 0; i < 80 && !(await page.evaluate(() => 'tellAt' in (document.querySelector('.watch-window .walk, [data-walk]') ?? {}))); i++) await Bun.sleep(100);
  // A mistake in the story is told here: the road goes on without it.
  await page.evaluate(() => {
    const wrong = ((window as unknown as { wrong: string[] }).wrong = [] as string[]);
    const said = console.error;
    console.error = (...what: unknown[]) => (wrong.push(what.map((it) => (it instanceof Error ? it.stack : String(it))).join(' ')), said(...what));
    addEventListener('unhandledrejection', (e) => wrong.push(String((e as unknown as { reason: Error }).reason?.stack)));
  });
  const tell = (second: number) => page.evaluate((id: string, second: number) => (document.querySelector('.watch-window .walk, [data-walk]') as unknown as { tellAt(id: string, second: number): Promise<{ starts: number[]; end: number }> }).tellAt(id, second), id!, second);
  const { starts, end } = await tell(0);
  const lasts = starts.map((from, i) => (starts[i + 1] ?? end) - from);
  await Bun.sleep(900);
  const found: Shot[] = [];
  for (const moment of wanted(lasts)) {
    const [beat, second] = moment.split('+').map(Number) as [number, number];
    if (starts[beat] === undefined) throw new Error(`${id} has beats 0–${starts.length - 1}`);
    await tell(starts[beat]! + (second || 0));
    // The words of a psalm come a little after the picture.
    await Bun.sleep(beside?.psalm ? 1300 : 260);
    const wrong = await page.evaluate(() => (window as unknown as { wrong: string[] }).wrong);
    if (wrong.length) throw new Error(`At ${moment}: ${wrong[0]}`);
    found.push({ name: moment, picture: `data:image/jpeg;base64,${Buffer.from(await page.screenshot({ format: 'jpeg', quality: 88 })).toString('base64')}` });
    const cut = size === PHONE ? await page.evaluate(outside) : [];
    if (cut.length) console.log(`  ${moment}: the edge of a phone cuts ${cut.map(([name, part]) => `${name} (${part} %)`).join(', ')}`);
  }
  if (size === PHONE && !moments.length) {
    let [most, at] = [0, 0];
    for (let second = 0.5; second < end; second += 0.5) {
      await tell(second);
      const now = await page.evaluate(kept);
      if (now > most) [most, at] = [now, second];
    }
    const beat = starts.findLastIndex((from) => from <= at);
    console.log(`  A phone keeps ${Math.round(most)} MB of drawings at the most, at ${beat}+${(at - starts[beat]!).toFixed(1)}${most > HEAVY ? `. That is more than ${HEAVY}: put \`limbs: false\` on those who only pass by, and fold down what is no longer seen` : ''}`);
  }
  if (size === SIDE && !moments.length) {
    const ended = new Map<string, string>();
    for (let second = 0.5; second < end; second += 0.5) {
      await tell(second);
      const beat = starts.findLastIndex((from) => from <= second);
      for (const [name, gap] of await page.evaluate(ends)) if (!ended.has(name)) ended.set(name, `${name} (${gap} points from the edge at ${beat}+${(second - starts[beat]!).toFixed(1)})`);
    }
    if (ended.size) console.log(`  A phone on its side sees where these end: ${[...ended.values()].join(', ')}. If it is ground, a wall or the sea, draw it wider or give it more \`travels\``);
  }
  await page.close();
  return found;
}
/** In the page: what goes most of the way across the picture and stops before its edge, and how far before. */
function ends(): [string, number][] {
  const picture = document.querySelector('.walk-stage')!.getBoundingClientRect();
  return [...document.querySelectorAll<HTMLElement>('.tale-flat')].filter((flat) => flat.checkVisibility() && Number(getComputedStyle(flat).opacity) > 0.5).flatMap((flat) => {
    const boxes = [...flat.children].filter((limb) => limb.checkVisibility()).map((limb) => limb.getBoundingClientRect());
    const [left, right] = [Math.min(...boxes.map((b) => b.left)) - picture.left, picture.right - Math.max(...boxes.map((b) => b.right))];
    const gap = Math.round(Math.max(left, right));
    return gap > 1 && gap < picture.width * 0.4 && picture.width - left - right > picture.width * 0.6 ? [[flat.dataset.name!, gap] as [string, number]] : [];
  });
}
/**
 * In the page: how much a phone with three points for each keeps in memory now, in MB. It keeps a
 * picture of every drawing that stands, and what is large is painted with two (`fit` in walk-tale.js).
 */
function kept(): number {
  const drawings = [...document.querySelectorAll<SVGElement>('.tale-flat > svg')].filter((svg) => svg.checkVisibility());
  return drawings.reduce((sum, { style }) => {
    const covers = (parseFloat(style.width) * parseFloat(style.height)) / 1.35 ** 2;
    return sum + (covers * 4 * (covers > 40000 ? 2 : 3) ** 2) / 1e6;
  }, 0);
}
/** In the page: who stands near, and has the edge of the picture through them, with how many per cent are outside. */
function outside(): [string, number][] {
  const picture = document.querySelector('.walk-stage')!.getBoundingClientRect();
  return [...document.querySelectorAll<HTMLElement>('.tale-near > .tale-flat')].filter((flat) => flat.checkVisibility() && Number(getComputedStyle(flat).opacity) > 0.3).flatMap((flat) => {
    const boxes = [...flat.children].filter((limb) => limb.checkVisibility()).map((limb) => limb.getBoundingClientRect());
    const [left, right] = [Math.min(...boxes.map((b) => b.left)), Math.max(...boxes.map((b) => b.right))];
    const part = 1 - Math.max(0, Math.min(right, picture.right) - Math.max(left, picture.left)) / (right - left);
    return part > 0.15 && part < 0.8 ? [[flat.dataset.name!, Math.round(part * 100)] as [string, number]] : [];
  });
}

try {
  if (moments.length) {
    await sheet(`${id}-phone.png`, await shots(PHONE, () => moments), { width: 390, height: 844 }, Math.min(5, moments.length));
    await sheet(`${id}-wide.png`, await shots(WIDE, () => moments), { width: 1100, height: 653 }, Math.min(2, moments.length));
    await sheet(`${id}-side.png`, await shots(SIDE, () => moments), { width: 844, height: 390 }, Math.min(2, moments.length));
    await sheet(`${id}-small.png`, await shots(SMALL, () => moments), { width: 320, height: 568 }, Math.min(5, moments.length));
  } else {
    const parts = (which: number[]) => (lasts: number[]) => lasts.flatMap((long, beat) => which.map((part) => `${beat}+${(long * part).toFixed(1)}`));
    await sheet(`${id}-phone.png`, await shots(PHONE, parts([0.3, 0.62, 0.97])), { width: 250, height: 541 }, 9);
    await sheet(`${id}-wide.png`, await shots(WIDE, parts([0.35, 0.8])), { width: 560, height: 332 }, 4);
    await sheet(`${id}-side.png`, await shots(SIDE, parts([0.35, 0.8])), { width: 560, height: 259 }, 4);
  }
} finally {
  await chrome.close();
  server.stop(true);
}
process.exit(0);
