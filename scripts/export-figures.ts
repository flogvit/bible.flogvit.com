// The figures that explain a text, as files in eight languages (#442). Their words
// and colours come from the page, so they are read out of it in a real browser and
// the look of each part is written into the part itself. Used by export-graphics.ts.
//
// The kings, the family and the debt are lists of text on the page and not drawings.

import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { Chrome } from '../test/chrome-cdp.ts';
import { startServer } from '../test/test-server.ts';
import type { Drawn } from './export-graphics.ts';

/** The figure, its page, and the verse it is drawn from. */
export const FIGURE_FILES: [name: string, page: string, verse: string][] = [
  ['goliath', 'goliat/1sam/17', '1 Samuel 17:4'],
  ['gideon', 'gideon/dom/7', 'Judges 7:7'],
  ['lifetimes', 'levetid/1mos/5', 'Genesis 5:5'],
  ['camp', 'leiren/4mos/2', 'Numbers 2:2'],
  ['good-friday', 'langfredag/mark/15', 'Mark 15:25'],
  ['journeys', 'reisene/apg/20', 'Acts 20:1'],
  ['city', `byen/${encodeURI('åp/21')}`, 'Revelation 21:16'],
];

/** Runs in the page: a copy of the figure where every part says how it looks. */
async function drawnOut(): Promise<{ svg: string; title: string }> {
  const LOOK = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'font-size', 'font-weight', 'letter-spacing', 'text-anchor', 'dominant-baseline', 'paint-order'];
  const USUAL: Record<string, string> = { 'fill-opacity': '1', 'stroke-opacity': '1', 'stroke-dasharray': 'none', 'stroke-linecap': 'butt', 'stroke-linejoin': 'miter', opacity: '1', 'letter-spacing': 'normal', 'text-anchor': 'start', 'dominant-baseline': 'auto', stroke: 'none', 'paint-order': 'normal' };
  const svg = [...document.querySelectorAll('main svg')].find((s) => s.getAttribute('viewBox')?.startsWith('0 0 366'))!;
  // What is drawn elsewhere and used here is put in its place, so that it stands in the file.
  const SVG = 'http://www.w3.org/2000/svg';
  for (let use = svg.querySelector('use'); use; use = svg.querySelector('use')) {
    const [address, id] = use.getAttribute('href')!.split('#') as [string, string];
    const from = address ? new DOMParser().parseFromString(await (await fetch(address)).text(), 'image/svg+xml') : document;
    const drawn = from.getElementById(id)!;
    const inside = document.createElementNS(SVG, drawn.localName === 'symbol' ? 'svg' : 'g');
    const outside = document.createElementNS(SVG, 'g');
    for (const { name, value } of use.attributes) {
      if (name === 'href' || name === 'x' || name === 'y' || name === 'width' || name === 'height') continue;
      outside.setAttribute(name, value);
    }
    if (drawn.localName === 'symbol') {
      for (const name of ['x', 'y', 'width', 'height']) if (use.hasAttribute(name)) inside.setAttribute(name, use.getAttribute(name)!);
      for (const name of ['viewBox', 'preserveAspectRatio']) if (drawn.hasAttribute(name)) inside.setAttribute(name, drawn.getAttribute(name)!);
      inside.setAttribute('overflow', getComputedStyle(use).overflow === 'visible' ? 'visible' : 'hidden');
      inside.append(...[...drawn.childNodes].map((n) => document.importNode(n, true)));
    } else {
      if (use.hasAttribute('x') || use.hasAttribute('y')) inside.setAttribute('transform', `translate(${use.getAttribute('x') ?? 0} ${use.getAttribute('y') ?? 0})`);
      const copied = document.importNode(drawn, true) as Element;
      copied.removeAttribute('id');
      inside.append(copied);
    }
    outside.append(inside);
    use.replaceWith(outside);
  }
  // A drawing that comes in with a movement is taken when it has come to rest.
  document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.cancel(); } });
  const copy = svg.cloneNode(true) as SVGElement;
  const parts = [...svg.querySelectorAll('*')];
  const copies = [...copy.querySelectorAll('*')];
  parts.forEach((part, i) => {
    const to = copies[i]!;
    const look = getComputedStyle(part);
    const pattern = part.closest('defs');
    if (part.localName === 'defs' || part.localName === 'pattern') return;
    if ((!pattern && look.display === 'none') || look.visibility === 'hidden') return to.setAttribute('data-gone', '');
    const isText = part instanceof SVGTextContentElement;
    for (const name of LOOK) {
      to.removeAttribute(name);
      if (!isText && /font|letter|text-anchor|baseline/.test(name)) continue;
      const value = look.getPropertyValue(name);
      if (part instanceof SVGGElement && name !== 'opacity') continue;
      if (value === USUAL[name] || (look.stroke === 'none' && name.startsWith('stroke'))) continue;
      to.setAttribute(name, value.replace(/px|"/g, ''));
    }
    if (isText) to.setAttribute('font-family', /serif/i.test(look.fontFamily) && !/sans-serif/i.test(look.fontFamily) ? 'Georgia, serif' : 'Helvetica, Arial, sans-serif');
    const moved = look.transform;
    if (moved !== 'none' && !part.hasAttribute('transform') && part instanceof SVGGraphicsElement && !(part instanceof SVGSVGElement)) {
      // The point it turns about counts from the corner of the part itself, or from that of the drawing.
      const corner = look.transformBox === 'fill-box' ? part.getBBox() : { x: 0, y: 0 };
      const [x = 0, y = 0] = look.transformOrigin.split(' ').map((n, axis) => Math.round((parseFloat(n) + (axis ? corner.y : corner.x)) * 100) / 100);
      to.setAttribute('transform', `translate(${x} ${y}) ${moved} translate(${-x} ${-y})`);
    }
    for (const name of [...to.getAttributeNames()]) if (/^(class|style|id|role|tabindex|aria-|data-(?!gone))/.test(name)) to.removeAttribute(name);
  });
  copy.querySelectorAll('[data-gone]').forEach((part) => part.remove());
  let ground: Element | null = svg;
  let background = 'rgba(0, 0, 0, 0)';
  while (ground && background === 'rgba(0, 0, 0, 0)') {
    background = getComputedStyle(ground).backgroundColor;
    ground = ground.parentElement;
  }
  const box = svg.getAttribute('viewBox')!.split(' ');
  // The serializer closes empty parts and writes the text as XML.
  const inside = [...copy.childNodes].map((n) => new XMLSerializer().serializeToString(n)).join('').replace(/ xmlns="[^"]*"/g, '');
  return { title: document.querySelector('h1')!.textContent!.trim(), svg: `<rect width="${box[2]}" height="${box[3]}" fill="${background}"/>${inside}` };
}

export async function figures(file: (title: string, viewBox: string, inside: string, background: undefined, figure: string) => string): Promise<(Drawn & { svg: string })[]> {
  await initBooks();
  const server = startServer({ fetch: createApp().fetch });
  const chrome = await Chrome.launch();
  try {
    const page = await chrome.open('about:blank');
    await page.setViewport({ width: 1200, height: 1000, mobile: false });
    await page.emulateMedia({ 'prefers-reduced-motion': 'reduce', 'prefers-color-scheme': 'light' });
    const out: (Drawn & { svg: string })[] = [];
    for (const [name, at, verse] of FIGURE_FILES) {
      for (const language of LOCALES) {
        await page.navigate(`${server.url.origin}/${language}/figur/${at}`);
        const { title, svg } = await page.evaluate(drawnOut);
        const height = svg.match(/height="([\d.]+)"/)![1]!;
        out.push({ file: `figures/${name}/${language}.svg`, kind: 'figure', title, verse, svg: file(title, `0 0 366 ${height}`, svg, undefined, name) });
      }
    }
    return out;
  } finally {
    await chrome.close();
    server.stop(true);
  }
}
