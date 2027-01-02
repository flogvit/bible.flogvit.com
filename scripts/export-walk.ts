// What is seen on the walk through time (#442, docs/claude/vandring.md), for
// free-bible/graphics: the picture of each stop in its own sky and land, the gates
// the periods begin with, what stands beside the road and far off, and the figures of
// the stories, one file for each way a figure stands. The road
// itself is drawn while the reader walks (public/js/walk.js) and is no picture.

import { readFileSync } from 'node:fs';
// @ts-expect-error: shared client module without types
import { ART, LANDS, SKIES } from '../public/js/walk-world.js';
import { roadWords } from '../src/lib/book-road.ts';
import { bookName, booksData } from '../src/lib/books-data.ts';
import { PERIOD_BOOK, ROAD_BOOK } from '../src/lib/covers.ts';
import { makeT } from '../src/lib/i18n.ts';
import { BESIDE, PICTURE, STOPS, stopPicture } from '../src/lib/walk.ts';
import { TALES } from '../src/lib/walk-tales.ts';
import { walkWords } from '../src/lib/walk-words.ts';
import { gateSvg } from '../src/views/walk-gates.ts';
import type { Drawn } from './export-graphics.ts';

type Vars = Record<string, string>;
interface Land { near: string; far: string; art: string[]; grows?: string[] }
interface Scenery { size: number; parts: [tone: string, shape: { svg: string }][] }

/** The scenery is written for a canvas. Here the same shapes are written down as SVG. */
class Shape {
  svg = '';
  constructor(d?: string) {
    if (d) this.svg = `<path d="${d}"/>`;
  }
  moveTo() {}
  arc(x: number, y: number, r: number) {
    this.svg += `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  }
  rect(x: number, y: number, w: number, h: number) {
    this.svg += `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  }
}

const lands = LANDS as Record<string, Land>;
const skies = SKIES as Record<string, { sky: string[] }>;
const artOf = (land: string): Vars => Object.fromEntries((ART as string[]).map((name, i) => [name, lands[land]!.art[i]!]));

/** The sky from top to horizon, the hills behind, and the ground from `floor` down. */
function landscape(sky: string, land: string, [x, y, w, h]: number[], floor: number): string {
  const stops = skies[sky]!.sky.map((colour, i) => `<stop offset="${i / 2}" stop-color="${colour}"/>`).join('');
  const hills = `M${x} ${floor + 3}V${floor - 7}Q${x! + w! * 0.22} ${floor - 16} ${x! + w! * 0.5} ${floor - 6}T${x! + w!} ${floor - 9}V${floor + 3}z`;
  return `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient></defs>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${floor - y! + 3}" fill="url(#sky)"/><path d="${hills}" fill="${lands[land]!.far}"/>` +
    `<rect x="${x}" y="${floor}" width="${w}" height="${y! + h! - floor}" fill="${lands[land]!.near}"/>`;
}

/** The figures drawn for a story, each put together from its limbs. Those that are made from the library's parts are there already. */
function figuresOf(id: string, title: string, file: (title: string, viewBox: string, inside: string) => string): (Drawn & { svg: string })[] {
  const { cast } = TALES[id]!;
  const drawings = readFileSync(new URL(`../public/img/tales/${id}.svg`, import.meta.url), 'utf8');
  return drawings.split(/(?=<g id=")/).slice(1).flatMap((flat) => {
    const name = /^<g id="([^"]+)"/.exec(flat)![1]!;
    if (cast[name]?.is || cast[name]?.says || cast[name]?.thinks) return [];
    // A limb is an <svg> with nothing of its kind inside.
    const limbs = [...flat.matchAll(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/g)].map(([, tag, inside]) => ({
      poses: /data-pose="([^"]*)"/.exec(tag!)?.[1]?.split(' '), box: /viewBox="([^"]+)"/.exec(tag!)![1]!.split(' ').map(Number) as [number, number, number, number], // They stand upright, as they do until something bends them.
      inside: inside!.replace(/ style="[^"]*var\(--lean,0\)[^"]*"/g, ''),
    }));
    const poses = [...new Set(limbs.flatMap((limb) => limb.poses ?? []))];
    const ways = poses.length ? poses.map((pose) => [`${name}-${pose}`, pose] as const) : [[name, null] as const];
    return ways.map(([way, pose]) => {
      const seen = limbs.filter((limb) => !pose || !limb.poses || limb.poses.includes(pose));
      const [x, y] = [Math.min(...seen.map(({ box }) => box[0])), Math.min(...seen.map(({ box }) => box[1]))];
      const [right, below] = [Math.max(...seen.map(({ box }) => box[0] + box[2])), Math.max(...seen.map(({ box }) => box[1] + box[3]))];
      const inside = seen.map(({ box: [bx, by, w, h], inside }) => `<svg x="${bx}" y="${by}" width="${w}" height="${h}" viewBox="${bx} ${by} ${w} ${h}" overflow="visible">${inside}</svg>`).join('');
      return { file: `walk/tales/${id}/${way}.svg`, kind: 'story figure', title: `${title}: ${way}`, svg: file(`${title}: ${way}`, `${x} ${y} ${right - x} ${below - y}`, inside) };
    });
  });
}

export async function walk(tools: {
  file: (title: string, viewBox: string, inside: string, background?: string) => string;
  still: (svg: string, vars: Vars) => string;
  withSymbols: (svg: string) => string;
  /** The colours of a class, or of the one stop that has its own. */
  classOf: (name: string) => Vars;
}): Promise<(Drawn & { svg: string })[]> {
  const { file, still, withSymbols, classOf } = tools;
  const out: (Drawn & { svg: string })[] = [];
  const gate = (stop: { id: string; sky: string; land: string }, about: { title: string; verse?: string }, book: number | undefined, colours: Vars) => {
    const box = [-30, -20, 260, 200];
    const inside = gateSvg(stop.id, book ? `/img/covers.svg#cover-${book}` : null);
    out.push({ file: `walk/gates/${stop.id}.svg`, kind: 'gate', ...about, svg: file(about.title, box.join(' '), landscape(stop.sky, stop.land, box, 150) + still(withSymbols(inside), colours)) });
  };
  // Outside a request the words are English, as in the rest of the list.
  const { stops } = await walkWords(makeT('en'), [...STOPS, ...BESIDE]);
  for (const stop of stops) {
    const { verse, title } = stop;
    const from = verse && `${bookName(booksData[verse.book - 1]!, 'en')} ${verse.chapter}:${verse.from}${verse.to > verse.from ? `-${verse.to}` : ''}`;
    const about = { title, ...(from && { verse: from }) };
    // A story beside the road has no stop, and its picture is that of the page about it.
    if (stop.story) {
      out.push(...figuresOf(stop.id, title, file));
      continue;
    }
    if (stop.gate) {
      const book = PERIOD_BOOK[stop.period];
      gate(stop, about, book, stop.id === 'come' ? classOf('come') : book ? classOf(`book-${book}`) : classOf('is-between'));
      continue;
    }
    if (TALES[stop.id]) out.push(...figuresOf(stop.id, title, file));
    const box = [-30, -26, PICTURE.width + 60, PICTURE.height + 36];
    out.push({ file: `walk/${stop.id}.svg`, kind: 'stop', ...about, svg: file(title, box.join(' '), landscape(stop.sky, stop.land, box, 70) + still(withSymbols(stopPicture(stop)), artOf(stop.land))) });
  }

  // The road the book came: its gates, and the figures of the stories that are told there and nowhere else. The pictures of its
  // stops are with the other scenes.
  const told = new Set([...STOPS, ...BESIDE].map(({ id }) => id));
  for (const stop of (await roadWords(makeT('en'), 'en')).stops) {
    if (stop.gate) gate(stop, { title: stop.title }, ROAD_BOOK[stop.period], { ...classOf(`book-${ROAD_BOOK[stop.period]}`), ...classOf(stop.id) });
    else if (TALES[stop.id] && !told.has(stop.id)) out.push(...figuresOf(stop.id, stop.title, file));
  }

  Object.assign(globalThis, { Path2D: Shape });
  // @ts-expect-error: shared client module without types
  const { GROWS, FAR_OFF } = (await import('../public/js/walk-scenery.js')) as { GROWS: Record<string, Scenery>; FAR_OFF: Record<string, Scenery> };
  const landWith = (name: string) => Object.values(lands).find((l) => l.grows?.includes(name)) ?? lands.hills!;
  for (const [place, all] of [['beside', GROWS], ['far', FAR_OFF]] as const) {
    for (const [name, { parts }] of Object.entries(all)) {
      const land = place === 'beside' ? landWith(name) : lands.desert!;
      const [, dark, light] = land.art as [string, string, string];
      const tones: Vars = { m: land.near, d: dark, l: light, g: '#f0be5a', f: '#58985c', e: '#8cc07a', r: '#9e3e2c', w: '#fffdf4' };
      const wide = place === 'beside' ? 2.4 : 4;
      out.push({
        file: `walk/${place}/${name}.svg`, kind: place === 'beside' ? 'beside the road' : 'far off', title: name,
        svg: file(name, `${-wide / 2} -1.3 ${wide} 1.5`, parts.map(([tone, shape]) => `<g fill="${tones[tone]}">${shape.svg}</g>`).join(''), land.far),
      });
    }
  }
  return out;
}
