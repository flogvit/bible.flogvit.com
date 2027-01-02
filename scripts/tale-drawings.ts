// The drawings of a story on the walk (docs/claude/vandring.md), put together from what there is:
//
//     bun scripts/tale-drawings.ts jericho        # -> public/img/tales/jericho.svg
//
// `cast` in public/js/tales/<stop>.js says who is in the story, and `is` what they look like:
//
//     'josva.staff+staff'                         a person, a group, an animal or a thing, written as in
//                                                 the pictures of the stories (docs/claude/historiebilder.md)
//     { stands: 'josva.stand', walks: … }         one who has several poses
//     'arkcovenant@80,96 priest.walk@40'          several of them as one: 80,110 is the foot
//     'david-goliath/lion'                        a drawing from another story
//
// What somebody says or thinks is a bubble, with its tip at 0 0 and a limb for each thing in it (`m1`, `m2` …):
//
//     says: 'farmer.walk #coin !#house'           `!` has a line through it, and `>` is an arrow
//     thinks: 'king@40&man.kneel@90'              `&` puts several in one. `tail` is `left`, `right` or `middle`
//
// One without `is` is drawn for this story alone, in assets/tales/<stop>.svg: `<g id="wall">` with
// a `<g data-part="tower" data-at="0 -90">` for each limb that moves by itself, and where that turns.
// 0 0 is the foot on the ground, 200 is half the width of the picture, and a grown man is 156 high.
//
// Chrome measures them. test/walk-tales.test.ts goes red when it must be run again.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { scene, sceneSvg, type Node } from '../src/lib/story-pictures.ts';
import { Chrome } from '../test/chrome-cdp.ts';
import { book, CLASSES, still, withSymbols } from './export-graphics.ts';

const ROOT = join(import.meta.dir, '..');
/** A picture of a story is 160 wide. As large as this, a grown man is a third of the height of the screen. */
const UNIT = 2;

interface Bubble { says?: string; thinks?: string; tail?: 'left' | 'right' | 'middle' }
type Cast = Record<string, { is?: string | Record<string, string>; like?: string } & Bubble>;
interface Limb { part: string; pose?: string; at?: [number, number]; svg: string }

export const taleOf = async (id: string) => (await import(join(ROOT, `public/js/tales/${id}.js`))) as { cast: Cast; beats: { verse?: string }[] };
const drawn = (id: string) => join(ROOT, `public/img/tales/${id}.svg`);
const own = (id: string) => join(ROOT, `assets/tales/${id}.svg`);

/** Where a point is when what it stands in is moved, turned and made larger. */
function moved(transforms: (string | undefined)[], [x, y]: [number, number]): [number, number] {
  for (const [, kind, numbers] of transforms.flatMap((t) => [...(t ?? '').matchAll(/(\w+)\(([^)]*)\)/g)]).reverse()) {
    const [a = 0, b] = numbers!.split(/[ ,]+/).map(Number);
    const turn = (a * Math.PI) / 180;
    if (kind === 'translate') [x, y] = [x + a, y + (b ?? 0)];
    else if (kind === 'scale') [x, y] = [x * a, y * (b ?? a)];
    else if (kind === 'rotate') [x, y] = [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)];
    else throw new Error(`cannot move with ${kind}`);
  }
  return [x, y];
}

export const FOOT = 'translate(-80 -110)';
const LIMBS: Record<string, string> = { b: 'body', o: 'body', h: 'head', i: 'held', f: 'arm' };
/** One word of a line as the limbs it has: a person is a body, a head, what the hands hold and the arm in front of it. Jesus has `light` too, the soft light round him. */
function limbsOf(node: Node, around: string[] = [FOOT]): Limb[] {
  const inside = around.map((t) => `<g transform="${t}">`).join('');
  const wrapped = (parts: Node[], cls = '') => `${inside}${cls ? `<g class="${cls}">` : ''}${sceneSvg(parts)}${cls ? '</g>' : ''}${'</g>'.repeat(around.length)}`;
  if (!node.inside) return [{ part: 'all', svg: wrapped([node]) }];
  const within = node.at ? [...around, node.at] : around;
  if (!node.cls) return node.inside.flatMap((child) => limbsOf(child, within)).map((limb) => (limb.part === 'all' ? { ...limb, part: 'mount' } : limb));
  const limbs: Limb[] = [];
  for (const child of node.inside) {
    const part = child.id!.startsWith('o-wings') ? 'wings' : child.id === 'o-light' ? 'light' : LIMBS[child.id![0]!]!;
    const last = limbs.at(-1);
    // The clothes over the body move with it.
    if (part === 'body' && last?.part === 'body') last.svg = last.svg.replace(/(<\/g>)+$/, (ends) => sceneSvg([child]) + ends);
    else limbs.push({ part: limbs.some((limb) => limb.part === part) ? `${part}2` : part, at: moved([...around, child.at], [0, part === 'arm' ? -38 : part === 'wings' ? -34 : 0]), svg: wrapped([child], node.cls.replace(/^sc-\w( sc-still)? /, '')) });
  }
  return limbs;
}

function limbsOfLine(line: string, name: string): Limb[] {
  const { parts } = scene(`1.1.1|${line}`);
  if (parts.length > 1) return [{ part: 'all', svg: `<g transform="${FOOT}">${sceneSvg(parts)}</g>` }];
  const limbs = limbsOf(parts[0]!);
  if (!limbs.length) throw new Error(`${name}: nothing in «${line}»`);
  return limbs;
}

const PAPER = ['#fff6dc', '#efdfb8'] as const;
/** So wide and high is the place of each thing in a bubble, and it is made as large as it can be there. */
const ROOM = { wide: 54, high: 70 };
function bubble({ says, thinks, tail = 'left' }: Bubble, painted: (svg: string) => string): string {
  const words = (says ?? thinks)!.split(' ');
  const [w, h, lift] = [words.length * (ROOM.wide + 6) + 24, ROOM.high + 22, thinks ? 46 : 24];
  const [x, y] = [tail === 'left' ? -38 : tail === 'right' ? 38 - w : -w / 2, -lift - h];
  const box = (from: number, fill: string) => `<path d="M${from} ${y}H${x + w - 20}a20 20 0 0 1 20 20V${y + h - 20}a20 20 0 0 1 -20 20H${from}${from > x + 20 ? `a26 26 0 0 0 14 -24V${y + 24}a26 26 0 0 0 -14 -24` : `a20 20 0 0 1 -20 -20V${y + 20}a20 20 0 0 1 20 -20`}Z" fill="${fill}"/>`;
  const tip = thinks
    ? `<circle cx="0" cy="-6" r="5" fill="${PAPER[0]}"/><circle cx="${tail === 'right' ? -7 : 7}" cy="-25" r="9" fill="${PAPER[0]}"/>`
    : `<path d="M-9 ${y + h - 3}L0 0L${tail === 'right' ? '-26' : '26'} ${y + h - 3}Z" fill="${PAPER[0]}"/>`;
  const things = words.map((word, i) => {
    const middle = Math.round(x + 12 + (ROOM.wide + 6) * (i + 0.5));
    const not = word.startsWith('!');
    const line = word.replace(/^!/, '').replaceAll('&', ' ');
    const fit = `${middle - ROOM.wide / 2} ${y + 11} ${ROOM.wide} ${ROOM.high}`;
    const inside = line === '>'
      ? `<path d="M${middle - 20} ${y + h / 2 - 7}h20v-12l24 19l-24 19v-12h-20z" fill="#e0862a"/>`
      : `<g data-fit="${fit}"><g transform="${FOOT}">${painted(sceneSvg(scene(`1.1.1|${line}`).parts))}</g></g>`;
    const through = not ? `<path d="M${middle - 24} ${y + h - 15}L${middle + 24} ${y + 15}" stroke="#b3372b" stroke-width="8" stroke-linecap="round" fill="none"/>` : '';
    return `<g data-part="m${i + 1}" data-at="${middle} ${y + h / 2}">${inside}${through}</g>`;
  });
  return `<g data-part="bubble" data-at="0 0">${tip}${box(x + 20, PAPER[0])}${box(x + w - 26, PAPER[1])}</g>${things.join('')}`;
}

const attribute = (name: string, value: string | undefined) => (value ? ` ${name}="${value}"` : '');
/** A flat that another story has, as it stands in its file. */
function borrowed(from: string, name: string): string {
  const [story, flat] = from.split('/') as [string, string];
  const found = readFileSync(drawn(story), 'utf8').match(new RegExp(`^<g id="${flat}"[^]*?</svg></g>$`, 'm'))?.[0];
  if (!found) throw new Error(`${name}: ${story} has no drawing ${flat}`);
  return found.replace(`id="${flat}"`, `id="${name}"`);
}

/** The drawings before they are measured: what is made from the library, and what is borrowed as it is. */
export async function markup(id: string): Promise<{ made: string; ready: Map<string, string>; order: string[] }> {
  const { cast, beats } = await taleOf(id);
  // Between the testaments there is no verse: they have the colours of the last book before it.
  const vars = { ...book(Number(beats[0]!.verse?.split('.')[0] ?? 39)), ...CLASSES.get('scene') };
  const ready = new Map<string, string>();
  const made: string[] = existsSync(own(id)) ? [readFileSync(own(id), 'utf8').replace(/<\/?svg[^>]*>|<!--[^]*?-->/g, '').trim()] : [];
  for (const [name, { is, ...its }] of Object.entries(cast)) {
    if (its.says || its.thinks) {
      made.push(`<g id="${name}">${bubble(its, (svg) => still(withSymbols(svg, 'things'), vars))}</g>`);
      continue;
    }
    if (!is) continue;
    if (typeof is === 'string' && /^[a-z0-9-]+\/[a-z0-9-]+$/.test(is)) {
      ready.set(name, borrowed(is, name));
      continue;
    }
    const poses: [string | undefined, string][] = typeof is === 'string' ? [[undefined, is]] : Object.entries(is);
    const limbs = poses.flatMap(([pose, line]) => limbsOfLine(line, name).map((limb) => ({ ...limb, pose })));
    const person = limbs.some((limb) => limb.part === 'head') ? ' data-person=""' : '';
    made.push(`<g id="${name}" data-unit="${UNIT}"${person}>${limbs
      .map(({ part, pose, at, svg }) => `<g data-part="${part}"${attribute('data-pose', pose)}${attribute('data-at', at?.map((v) => Math.round(v * 10) / 10).join(' '))}>${still(withSymbols(svg, 'things'), vars)}</g>`)
      .join('')}</g>`);
  }
  return { made: made.join('\n'), ready, order: Object.keys(cast) };
}
/** The mark of what a file was made from. */
export async function mark(id: string): Promise<string> {
  const { made, ready } = await markup(id);
  return new Bun.CryptoHasher('sha256').update([made, ...ready.values()].join('\0')).digest('hex').slice(0, 12);
}
/** A story whose drawings are all made by hand, and stand in the file already. */
export const byHand = async (id: string) => !existsSync(own(id)) && !Object.values((await taleOf(id)).cast).some((one) => one.is);

/** In the page: each limb with the box it fills, lines and all. */
export function measured(markup: string): [id: string, flat: string][] {
  document.body.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" style="overflow:visible">${markup}</svg>`;
  const round = (v: number) => Math.round(v * 10) / 10;
  for (const one of document.querySelectorAll<SVGGElement>('[data-fit]')) {
    const [x, y, w, h] = one.dataset.fit!.split(' ').map(Number) as [number, number, number, number];
    const is = one.getBBox();
    const k = Math.min(w / is.width, h / is.height);
    one.setAttribute('transform', `translate(${round(x + w / 2 - (is.x + is.width / 2) * k)} ${round(y + h / 2 - (is.y + is.height / 2) * k)}) scale(${Math.round(k * 1000) / 1000})`);
    one.removeAttribute('data-fit');
  }
  return [...document.querySelectorAll('body > svg > g')].map((flat) => {
    const limbs = [...flat.children].some((child) => child.hasAttribute('data-part')) ? ([...flat.children] as SVGGElement[]) : null;
    if (limbs?.some((limb) => !limb.hasAttribute('data-part'))) throw new Error(`${flat.id}: something is outside the limbs`);
    const svgs = (limbs ?? [flat as SVGGElement]).map((limb) => {
      let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
      const from = limb.getScreenCTM()!.inverse();
      for (const el of limb.querySelectorAll<SVGGraphicsElement>('path, circle, ellipse, rect, line, polygon, polyline')) {
        if (el.closest('defs, clipPath, mask')) continue;
        const { x, y, width, height } = el.getBBox();
        const { stroke, strokeWidth, strokeLinejoin } = getComputedStyle(el);
        const line = stroke === 'none' ? 0 : (parseFloat(strokeWidth) / 2) * (strokeLinejoin === 'miter' ? 1.5 : 1);
        const to = from.multiply(el.getScreenCTM()!);
        for (const [px, py] of [[x - line, y - line], [x + width + line, y - line], [x - line, y + height + line], [x + width + line, y + height + line]]) {
          const p = new DOMPoint(px, py).matrixTransform(to);
          [x0, y0, x1, y1] = [Math.min(x0, p.x), Math.min(y0, p.y), Math.max(x1, p.x), Math.max(y1, p.y)];
        }
      }
      if (x0 === Infinity) throw new Error(`${flat.id}: ${limb.getAttribute('data-part')} is empty`);
      const box = [round(x0 - 0.6), round(y0 - 0.6), round(x1 - x0 + 1.2), round(y1 - y0 + 1.2)].join(' ');
      const said = ['data-pose', 'data-at'].map((name) => (limb.hasAttribute(name) ? ` ${name}="${limb.getAttribute(name)}"` : '')).join('');
      return `<svg data-part="${limb.getAttribute('data-part') ?? 'all'}" viewBox="${box}"${said}>${limb.innerHTML.trim().replace(/><\/(?:path|circle|ellipse|rect|line|polygon|polyline|use|stop)>/g, '/>').replace(/>\s+</g, '><')}</svg>`;
    });
    const said = [...flat.attributes].filter((a) => a.name.startsWith('data-')).map((a) => ` ${a.name}="${a.value}"`).join('');
    return [flat.id, `<g id="${flat.id}"${said}>${svgs.join('')}</g>`];
  });
}

export async function build(id: string, chrome: Chrome): Promise<string> {
  const { made, ready, order } = await markup(id);
  const page = await chrome.open('about:blank');
  const flats = new Map([...(await page.evaluate(measured, made)), ...ready]);
  await page.close();
  const { cast } = await taleOf(id);
  const missing = order.filter((name) => !flats.has(name) && !cast[name]!.like);
  if (missing.length) throw new Error(`${id}: there is no drawing of ${missing.join(', ')}. Say what it \`is\` in the cast, or draw it in assets/tales/${id}.svg`);
  const unused = [...flats.keys()].filter((name) => !order.includes(name));
  // One that others stand on comes first, and it is among the own drawings.
  return `<svg xmlns="http://www.w3.org/2000/svg" data-made="${await mark(id)}">\n${[...unused, ...order.filter((name) => flats.has(name))].map((name) => flats.get(name)).join('\n')}\n</svg>\n`;
}

if (import.meta.main) {
  const asked = process.argv.slice(2);
  if (!asked.length) {
    console.error('Usage: bun scripts/tale-drawings.ts <stop> …');
    process.exit(1);
  }
  const chrome = await Chrome.launch();
  try {
    for (const id of asked) {
      if (await byHand(id)) {
        console.log(`${id}: drawn by hand, there is nothing to make`);
        continue;
      }
      const file = await build(id, chrome);
      writeFileSync(drawn(id), file);
      console.log(`${id}: ${file.match(/^<g /gm)!.length} drawings, ${Math.round(Bun.gzipSync(file).length / 1024)} kB on the way`);
    }
  } finally {
    await chrome.close();
  }
  process.exit(0);
}
