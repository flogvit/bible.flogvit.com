// What a page LOOKS like under the mouse and with the focus, and whether words on a drawing
// can be read (#549). axe reads the styles at rest and gives up on text over a picture; this
// reads the pixels. Used by hover-focus.test.ts.

import { inflateSync } from 'node:zlib';
import type { Page } from './chrome-cdp.ts';

type RGB = [number, number, number];
interface Picture { w: number; h: number; at(x: number, y: number): RGB }

function decode(bytes: Uint8Array): Picture {
  const b = Buffer.from(bytes);
  const data: Buffer[] = [];
  let w = 0, h = 0, channels = 3;
  for (let p = 8; p < b.length; ) {
    const length = b.readUInt32BE(p), type = b.toString('latin1', p + 4, p + 8), body = b.subarray(p + 8, p + 8 + length);
    if (type === 'IHDR') [w, h, channels] = [body.readUInt32BE(0), body.readUInt32BE(4), body[9] === 6 ? 4 : 3];
    if (type === 'IDAT') data.push(body);
    p += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(data)), row = w * channels, out = Buffer.alloc(row * h);
  for (let y = 0; y < h; y++) {
    const filter = raw[y * (row + 1)]!;
    for (let x = 0, i = y * (row + 1) + 1, o = y * row; x < row; x++, i++, o++) {
      const left = x >= channels ? out[o - channels]! : 0, up = y ? out[o - row]! : 0, corner = x >= channels && y ? out[o - row - channels]! : 0;
      let add = 0;
      if (filter === 1) add = left;
      else if (filter === 2) add = up;
      else if (filter === 3) add = (left + up) >> 1;
      else if (filter === 4) {
        const guess = left + up - corner, a = Math.abs(guess - left), u = Math.abs(guess - up), c = Math.abs(guess - corner);
        add = a <= u && a <= c ? left : u <= c ? up : corner;
      }
      out[o] = raw[i]! + add;
    }
  }
  return { w, h, at: (x, y) => { const i = (y * w + x) * channels; return [out[i]!, out[i + 1]!, out[i + 2]!]; } };
}

const light = (c: RGB) => c.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
export const contrast = (a: RGB, b: RGB) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
const over = (color: number[], share: number, behind: RGB) => behind.map((v, i) => color[i]! * share + v * (1 - share)) as RGB;
const apart = (a: RGB, b: RGB) => Math.max(...a.map((v, i) => Math.abs(v - b[i]!)));

interface Words { text: string; kind: string; color: number[]; halo: number[] | null; share: number; big: boolean; boxes: number[][] }
interface Control { i: number; kind: string; text: string }
interface Sight { words(root: Element): Words[]; controls: HTMLElement[]; rgba(c: string): number[]; kind(e: Element): string; seen(e: Element): boolean }

/** Puts the helpers in the page, and stops what moves. */
export const prepare = (page: Page) =>
  page.evaluate(() => {
    const dot = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const rgba = (c: string) => {
      dot.clearRect(0, 0, 1, 1);
      dot.fillStyle = c;
      dot.fillRect(0, 0, 1, 1);
      const d = dot.getImageData(0, 0, 1, 1).data;
      return [d[0]!, d[1]!, d[2]!, d[3]! / 255];
    };
    const kind = (e: Element) => {
      const parts: string[] = [];
      for (let x: Element | null = e; x && x !== document.body && parts.length < 3; x = x.parentElement)
        parts.unshift(x.tagName.toLowerCase() + [...x.classList].filter((c) => !/\d/.test(c)).slice(0, 3).map((c) => `.${c}`).join(''));
      return parts.join(' > ');
    };
    const seen = (e: Element) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const words = (root: Element) => {
      const out: Words[] = [];
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        const e = n.parentElement!, text = n.textContent!.trim();
        if (text.length < 2 || !seen(e) || e.closest('script, style, template, option, title, desc, .sr-only, :disabled')) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        const boxes = [...range.getClientRects()].filter((r) => r.width > 2 && r.height > 4).map((r) => [r.x, r.y, r.width, r.height]);
        if (!boxes.length) continue;
        const s = getComputedStyle(e);
        if (s.clipPath === 'inset(50%)') continue; // for a screen reader only
        let share = 1, size = parseFloat(s.fontSize);
        for (let a: Element | null = e; a; a = a.parentElement) share *= Number(getComputedStyle(a).opacity);
        const svg = e instanceof SVGGraphicsElement;
        if (svg) size *= Math.hypot(e.getScreenCTM()!.a, e.getScreenCTM()!.b);
        out.push({
          text: text.slice(0, 40), kind: kind(e), color: rgba(svg ? s.fill : s.color), share, boxes,
          halo: svg && s.paintOrder.startsWith('stroke') && s.stroke !== 'none' ? rgba(s.stroke) : null,
          big: size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700),
        });
      }
      return out;
    };
    (window as unknown as { sight: Sight }).sight = { words, controls: [], rgba, kind, seen };
    const style = document.createElement('style');
    style.textContent =
      '*, *::before, *::after { transition: none !important; animation: none !important; scroll-behavior: auto !important; }' +
      'html.no-words * { -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; text-shadow: none !important; }' +
      'html.no-words svg text, html.no-words svg tspan { fill: transparent !important; stroke: transparent !important; }';
    document.head.append(style);
  });

const picture = async (page: Page, clip?: { x: number; y: number; width: number; height: number }) =>
  decode(await page.screenshot({ format: 'png', ...(clip && { clip: { ...clip, scale: 1 } }) }));

const withoutWords = async (page: Page, clip?: { x: number; y: number; width: number; height: number }) => {
  await page.evaluate(() => { document.documentElement.classList.add('no-words'); });
  const bare = await picture(page, clip);
  await page.evaluate(() => { document.documentElement.classList.remove('no-words'); });
  return bare;
};

/** The words that cannot be read against what is behind them: a twentieth of the surface may be worse. */
function unreadable(words: Words[], bare: Picture, x0 = 0, y0 = 0): string[] {
  const out: string[] = [];
  for (const w of words) {
    const ratios: number[] = [];
    for (const [x, y, width, height] of w.boxes as [number, number, number, number][])
      for (let i = 0; i < 24; i++)
        for (let j = 0; j < 6; j++) {
          const px = Math.round(x - x0 + (width * (i + 0.5)) / 24), py = Math.round(y - y0 + (height * (j + 0.5)) / 6);
          if (px < 0 || py < 0 || px >= bare.w || py >= bare.h) continue;
          const behind = w.halo ? over(w.halo, w.halo[3]! * w.share, bare.at(px, py)) : bare.at(px, py);
          ratios.push(contrast(over(w.color, w.color[3]! * w.share, behind), behind));
        }
    if (!ratios.length) continue;
    const ratio = ratios.sort((a, b) => a - b)[Math.floor(ratios.length / 20)]!, need = w.big ? 3 : 4.5;
    if (ratio < need - 0.005) out.push(`${w.kind} «${w.text}» ${ratio.toFixed(2)} : 1, needs ${need}`);
  }
  return out;
}

/** 1.4.3 where axe is blind: words inside `root` that stand on a drawing. */
export async function wordsOnDrawings(page: Page, root: string): Promise<string[]> {
  const words = await page.evaluate((s: string) => {
    scrollTo(0, 0);
    const { sight } = window as unknown as { sight: Sight };
    return [...document.querySelectorAll(s)].filter(sight.seen).flatMap((e) => sight.words(e));
  }, root);
  return words.length ? unreadable(words, await withoutWords(page)) : [];
}

/** 1.4.11: the frame of a field, or its surface, against what is round it. A field without either is not a box. */
export async function weakFields(page: Page): Promise<string[]> {
  const fields = await page.evaluate(() => {
    const { sight } = window as unknown as { sight: Sight };
    return [...document.querySelectorAll('input:not([type=hidden], [type=checkbox], [type=radio], [type=range]), textarea, select')].filter(sight.seen).flatMap((e) => {
      const box = [e, e.closest('.sr-form, .set-search')].find((x) => x && parseFloat(getComputedStyle(x).borderTopWidth) > 0);
      if (!box) return [];
      let around = box.parentElement;
      while (around && !sight.rgba(getComputedStyle(around).backgroundColor)[3]) around = around.parentElement;
      return [{ kind: sight.kind(e), frame: sight.rgba(getComputedStyle(box).borderTopColor), around: sight.rgba(getComputedStyle(around ?? document.body).backgroundColor) }];
    });
  });
  return [...new Set(fields.map((f) => ({ kind: f.kind, ratio: contrast(over(f.frame, f.frame[3]!, f.around.slice(0, 3) as RGB), f.around.slice(0, 3) as RGB) })).filter((f) => f.ratio < 3).map((f) => `${f.kind} has a frame of ${f.ratio.toFixed(2)} : 1, needs 3`))];
}

/** How much of a change an eye sees: of 255, in the strongest channel. */
const CHANGE = 14;

/** One of each kind of control the page has, that is not in `known`: under the mouse, and with the focus. */
export async function controls(page: Page, known: Set<string>): Promise<string[]> {
  const list = await page.evaluate(() => {
    const { sight } = window as unknown as { sight: Sight };
    const all: Control[] = [], met = new Set<string>();
    sight.controls = [];
    for (const e of document.querySelectorAll<HTMLElement>('a[href], button, summary, select, [role=button]')) {
      const box = e.getClientRects()[0];
      if (!sight.seen(e) || !box || box.width < 3 || box.height < 3 || e.matches(':disabled, .skip-link') || e.closest('[inert]')) continue;
      // What is chosen already has nothing to say to the mouse.
      const chosen = e.matches('[aria-current], [aria-pressed=true], [aria-selected=true]');
      const kind = sight.kind(e) + (chosen ? ' (chosen)' : '');
      if (met.has(kind)) continue;
      met.add(kind);
      all.push({ i: sight.controls.push(e) - 1, kind, text: (e.textContent || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 30) });
    }
    return all;
  });
  const faults: string[] = [];
  for (const c of list) {
    if (known.has(c.kind)) continue;
    known.add(c.kind);
    await page.mouseMove(1, 1);
    await page.evaluate((i: number) => (window as unknown as { sight: Sight }).sight.controls[i]!.scrollIntoView({ block: 'center', inline: 'nearest' }), c.i);
    // A panel that sticks to the edge finds its place in the next frame.
    const box = await page.evaluate((i: number) => new Promise<{ x: number; y: number; clip: { x: number; y: number; width: number; height: number }; around: number; hit: boolean }>((done) => requestAnimationFrame(() => requestAnimationFrame(() => {
      const e = (window as unknown as { sight: Sight }).sight.controls[i]!, r = e.getBoundingClientRect(), first = e.getClientRects()[0]!;
      let x = first.x + first.width / 2;
      const y = first.y + first.height / 2;
      if (!e.contains(document.elementFromPoint(x, y))) x = first.x + Math.min(8, first.width / 2);
      const left = Math.max(0, r.x - 8), top = Math.max(0, r.y - 8);
      done({ x, y, hit: e.contains(document.elementFromPoint(x, y)), around: r.width + r.height, clip: { x: left, y: top, width: Math.min(innerWidth, r.right + 8) - left, height: Math.min(innerHeight, r.bottom + 8) - top } });
    }))), c.i);
    if (box.clip.width < 4 || box.clip.height < 4) continue;
    const name = `${c.kind} «${c.text}»`;
    if (!box.hit) { faults.push(`${name}: something lies over it, the mouse does not reach it`); continue; }
    const onPage = await page.evaluate((x: number, y: number) => ({ x: x + scrollX, y: y + scrollY }), box.clip.x, box.clip.y);
    const clip = { ...box.clip, ...onPage };
    const rest = await picture(page, clip);

    await page.mouseMove(box.x, box.y);
    const words = await page.evaluate((i: number) => { const { sight } = window as unknown as { sight: Sight }; return sight.words(sight.controls[i]!); }, c.i);
    const under = await picture(page, clip);
    let most = 0;
    for (let y = 0; y < Math.min(rest.h, under.h); y++) for (let x = 0; x < Math.min(rest.w, under.w); x++) most = Math.max(most, apart(rest.at(x, y), under.at(x, y)));
    if (most < CHANGE && !c.kind.endsWith('(chosen)')) faults.push(`${name}: nothing happens under the mouse`);
    faults.push(...unreadable(words, await withoutWords(page, clip), box.clip.x, box.clip.y).map((u) => `under the mouse: ${u}`));
    await page.mouseMove(1, 1);

    if (!(await page.evaluate((i: number) => { const e = (window as unknown as { sight: Sight }).sight.controls[i]!; e.focus({ preventScroll: true }); return document.activeElement === e; }, c.i))) continue;
    const focused = await picture(page, clip);
    let clear = 0;
    for (let y = 0; y < Math.min(rest.h, focused.h); y++) for (let x = 0; x < Math.min(rest.w, focused.w); x++) if (contrast(rest.at(x, y), focused.at(x, y)) >= 3) clear++;
    // A ring of one pixel, half the way round, is the least.
    if (clear < box.around) faults.push(`${name}: the focus is hard to see (${clear} clear pixels, needs ${Math.round(box.around)})`);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  }
  return faults;
}
