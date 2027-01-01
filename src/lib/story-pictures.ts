// The picture of a story: a scene put together from drawn parts (public/img/scenes.svg).
//
// story-pictures.json has one line for each story: `verse|part part part …`, from the
// back to the front. How a line is written: docs/claude/historiebilder.md. The parts and
// where a head or a hand goes on each: scene-parts.json.
//
// scene-pictures.json has the same for the days of the church year, the events on the
// timeline, the prophecies and what the Gospels tell together, and word-pictures.json for
// the important words: `book|part part …`, with the book that gives the colours and no verse.

import stories from './story-pictures.json' with { type: 'json' };
import others from './scene-pictures.json' with { type: 'json' };
import words from './word-pictures.json' with { type: 'json' };
import partsFile from './scene-parts.json' with { type: 'json' };
import { readFileSync } from 'node:fs';
import { drawn } from './chapter-pictures.ts';
import { registrerMinnekilde } from './minne-regnskap.ts';
import { recipe } from './person-pictures.ts';
import { LOOKS } from './scene-looks.ts';
import { THINGS } from './scene-things.ts';

/** What has such a picture. `readings`: a Sunday without a day of its own, by where its gospel begins (`43.10.11`). */
export type SceneKind = 'stories' | 'words' | keyof typeof others;
export const sceneLines: Record<SceneKind, Record<string, string>> = { stories, words, ...others };

interface Pose { v: 'f' | 's' | 'b'; head: [number, number, number]; size?: number; hand?: [number, number, number]; hand2?: [number, number, number]; waves?: 1; front?: 1 }
interface Part { moves?: 1; foot?: 1; width?: number; back?: [number, number]; lying?: [number, number] }
const POSES = partsFile.poses as unknown as Record<string, Pose>;
const HAND = partsFile.hand as Record<string, number>;
const PARTS = partsFile.parts as unknown as Record<string, Part>;
const HEADS = partsFile.heads as string[];
const OVER = partsFile.over as string[];

export type StoryVerse = [book: number, chapter: number, verse: number, end?: number];
/** One part of a picture: a drawing in scenes.svg (`file` undefined) or things.svg, or a group of them. */
export interface Node { id?: string; file?: 'things'; at?: string; cls?: string; box?: string; inside?: Node[] }

const n = (v: number) => String(Math.round(v * 100) / 100);
const put = (x: number, y: number, s = 1, flip = false, turn = 0) => `translate(${n(x)} ${n(y)})${turn ? `rotate(${n(turn)})` : ''}${flip ? `scale(${n(-s)} ${n(s)})` : s !== 1 ? `scale(${n(s)})` : ''}`;

/** Where people stand, and how large they are there: what is further up is further away. */
const GROUND = 110;
const SIZE = 1.2;
const depth = (y: number) => SIZE * Math.max(0.3, 1 + (y - GROUND) * 0.011);
/** What is in the air. */
const FLIES = ['a-eagle', 'a-eagle2', 'a-dove', 'a-dovebranch', 'a-raven', 'a-ravenbread', 'a-ravens', 'a-locusts', 'x-scrollfly', 'x-stars7'];

/** Poses near the ground, from the front and from the side. */
const DRAPED = { t: ['sit', 'sitsad', 'sittalk', 'sitraise'], k: ['kneel', 'plead', 'kneelgive', 'tend', 'kneelsad'] };

interface Look { classes: string; head: string; over: string[] }
const COLOURS = ['wool', 'linen', 'sand', 'brown', 'red', 'blue', 'green', 'purple', 'saffron', 'grey', 'black', 'teal', 'rust', 'rose'];

/** What a person with a name wears here: the same clothes, skin and hair as in their own picture. */
function ownLook(id: string): [robe: string, cloth: string, skin: string, hair: string, head: string, over: string[]] | null {
  const own = recipe(id);
  if (!own?.look) return null;
  const has = (part: string) => own.head.includes(part) || own.back.includes(part);
  const of = (kind: string) => own.look.match(new RegExp(`${kind}-(\\w+)`))?.[1] ?? '';
  const beard = own.head.some((part) => part.startsWith('hair-beard'));
  const woman = !beard && (has('body-dress') || ['hair-braids', 'hair-bun', 'hair-long', 'hat-veil', 'hat-shawl'].some(has));
  const long = has('hair-beard-long');
  const head =
    has('hat-crown') || has('hat-persian-crown') ? (woman ? 'queen' : long ? 'oldcrown' : beard ? 'crown' : 'youngcrown')
    : has('hat-gold-plate') ? 'mitre'
    : has('hat-cap') ? (has('body-linen') ? 'priestcap' : 'cap')
    : has('hat-helmet') || has('hat-iron-horns') ? 'helmet'
    : has('hat-roman-helmet') ? 'roman'
    : has('hat-laurel') ? 'laurel'
    : has('hat-nemes') ? 'nemes'
    : has('hat-wig') ? 'wig'
    : has('hat-tall-hat') ? 'tallhat'
    : has('hat-turban') ? 'turban'
    : has('hat-hood') ? 'hood'
    : has('hat-veil') || has('hat-shawl') ? 'veil'
    : has('hat-headcloth') ? (woman ? 'veil' : 'cloth')
    : has('hat-band') || has('hat-circlet') || has('hat-feathers') || has('hat-flowers') ? (woman ? 'band' : 'manband')
    : has('hair-bald') ? 'bald'
    : woman ? 'hair'
    : long ? 'long'
    : beard ? (has('hair-locks') || has('hair-long') ? 'locks' : 'beard')
    : has('hair-curly') ? 'curls' : 'young';
  const over = has('body-mantle') || has('body-drape') ? ['mantle'] : has('body-royal') ? ['royal'] : has('body-scales') ? ['armour'] : has('body-ephod') ? ['ephod'] : has('body-linen') ? ['priest'] : has('body-sackcloth') ? ['sack'] : [];
  return [of('robe'), of('cloth'), of('skin'), of('hair'), head, over];
}

/** `david:young,red/wool`: who it is, and what is different here. */
export function lookOf(who: string, options: string[]): Look | null {
  const plain = LOOKS[who];
  let [robe, cloth, skin, hair, head, over] = plain ? (([a, b, c, d, e, ...rest]) => [a!, b!, c!, d!, e!, rest] as const)(plain.split(' ')) : (ownLook(who) ?? ['', '', '', '', '', [] as string[]]);
  if (!head) return null;
  over = [...over];
  for (const option of options) {
    const [a, b] = option.split('/') as [string, string?];
    if (COLOURS.includes(a) || (a === '' && b)) { if (a) robe = a; if (b) cloth = b; }
    else if (HEADS.includes(a)) head = a;
    else if (OVER.includes(a) || OVER.includes(`${a}-f`)) over = a === 'wings' ? [...over, a] : [...over.filter((o) => o === 'wings' || o === 'light'), a];
    else if (a === 'bare') over = over.filter((o) => o === 'light');
    else if (/^s[1-5]$/.test(a)) skin = a[1]!;
    else if (/^h[1-6]$/.test(a)) hair = a[1]!;
    else throw new Error(`does not know ${option}`);
  }
  return { classes: `robe-${robe} cloth-${cloth} skin-${skin} hair-${hair}`, head, over };
}

const ITEM = /^([^.:@*<~^]+)(?:\.([a-z]+))?(?::([^@*<~^]+))?(?:\^([a-z0-9-]+))?(?:@(-?[\d.]+)(?:,(-?[\d.]+))?)?(?:\*([\d.]+))?(<)?(?:~(-?[\d.]+))?$/;

/** One figure: garments and arms, head, what the hands hold, and the arm in front of it. */
function figure(poseName: string, look: Look, held: string[], moves: number): Node {
  const pose = POSES[poseName];
  if (!pose) throw new Error(`has no pose ${poseName}`);
  const inside: Node[] = [];
  const angel = look.over.includes('wings');
  const kneeling = pose.head[1] > -47;
  // Jesus has a soft light round him.
  if (look.over.includes('light')) inside.push({ id: 'o-light', at: put(pose.head[0], pose.head[1], pose.size ?? 1) });
  if (angel) inside.push({ id: kneeling ? 'o-wings-k' : pose.v === 's' ? 'o-wings-s' : 'o-wings' });
  // A spear is held at the side, and what is carried lies on the shoulder behind the head.
  const behind = held.length > 0 && (poseName === 'guard' || poseName === 'carry');
  const grip = (name: string, hand: [number, number, number]): Node => {
    if (!(name in HAND)) throw new Error(`has nothing to hold called ${name}`);
    const load = poseName === 'headload' || poseName === 'carry' ? HAND[name]! : 0;
    return { id: `i-${name}`, at: put(hand[0], hand[1] - load, 1, false, hand[2]) };
  };
  if (behind) inside.push(grip(held[0]!, pose.hand!));
  inside.push({ id: `b-${poseName}` });
  const side = pose.v === 's' ? 's' : 'f';
  if (!kneeling) for (const over of look.over) if (!['wings', 'light'].includes(over) && poseName !== 'throne' || (over === 'royal' && poseName.startsWith('throne'))) if (OVER.includes(`${over}-${side}`)) inside.push({ id: `o-${over}-${side}` });
  // The mantle over one shoulder is drawn for those who sit and those who kneel too.
  if (kneeling && look.over.includes('drape')) for (const [way, names] of Object.entries(DRAPED)) if (names.includes(poseName)) inside.push({ id: `o-drape-${way}` });
  inside.push({ id: `h-${look.head}-${pose.v}`, at: put(pose.head[0], pose.head[1], pose.size ?? 1, false, pose.head[2]) });
  const rest = behind ? held.slice(1) : held;
  rest.forEach((name, i) => {
    const hand = behind ? pose.hand2 : i === 0 ? pose.hand : (pose.hand2 ?? pose.hand);
    if (!hand) throw new Error(`${poseName} has no hand for ${name}`);
    inside.push(grip(name, hand));
  });
  if (pose.front) inside.push({ id: `f-${poseName}` });
  return { cls: `sc-${'abc'[moves % 3]}${held.length && pose.waves ? ' sc-still' : ''} ${look.classes}`, inside };
}

/** The verse a line is drawn from: `9.17.49|…`, `40.25.14-17|…`. Of a word there is only the book: `16|…`. */
export function sceneVerse(line: string): StoryVerse {
  const [ref, end] = line.split('|')[0]!.split('-');
  return [...ref!.split('.').map(Number), ...(end ? [Number(end)] : [])] as StoryVerse;
}

/** A line as a list of parts. Throws, with the word that is wrong, so a bad line is found when it is checked. */
export function scene(line: string): { verse: StoryVerse; parts: Node[]; night: boolean } {
  const [, words = ''] = line.split('|') as [string, string?];
  const parts: Node[] = [];
  let night = false;
  words.split(' ').filter(Boolean).forEach((word, i) => {
    const [, ...held] = word.match(/^[^+]*|\+[a-z0-9]+/g)!.map((w) => w.replace('+', ''));
    const m = ITEM.exec(word.replace(/\+[a-z0-9]+/g, ''));
    if (!m) throw new Error(`«${word}» cannot be read`);
    const [, name, poseName, options, on, sx, sy, ss, flip, turn] = m as unknown as [string, string, string?, string?, string?, string?, string?, string?, string?, string?];
    try {
      if (name.startsWith('/')) {
        const id = `s-${name.slice(1)}`;
        if (!PARTS[id]) throw new Error('is not a place');
        parts.push({ id });
        return;
      }
      if (name === 'night' || name === 'dark') night = true;
      if (!poseName && !options && !name.startsWith('#')) {
        const id = PARTS[name] ? name : ['l', 'g', 'a', 'x'].map((kind) => `${kind}-${name}`).find((key) => PARTS[key]);
        if (id) {
          const part = PARTS[id]!;
          if (id.startsWith('l-') && !part.moves) { parts.push({ id }); return; }
          const air = (id.startsWith('l-') && !part.foot) || FLIES.includes(id);
          const x = Number(sx ?? 80);
          const y = Number(sy ?? (air ? 44 : GROUND));
          const s = Number(ss ?? 1) * (air || part.foot ? 1 : depth(y));
          parts.push({ id, at: put(x, y, s, !!flip, Number(turn ?? 0)) });
          return;
        }
      }
      const look = name.startsWith('#') ? null : lookOf(name, (options ?? '').split(',').filter(Boolean));
      if (look) {
        const x = Number(sx ?? 80);
        const y = Number(sy ?? GROUND);
        const s = Number(ss ?? 1) * depth(y);
        const person = figure(poseName ?? 'stand', look, held, i);
        if (on) {
          const id = ['a', 'x'].map((kind) => `${kind}-${on}`).find((key) => PARTS[key]?.back ?? PARTS[key]?.lying);
          if (!id) throw new Error(`cannot be on ${on}`);
          const [bx, by] = (PARTS[id]!.back ?? PARTS[id]!.lying)!;
          parts.push({ at: put(x, y, s, !!flip), inside: [{ id }, { at: put(bx, by), inside: [person] }] });
        } else parts.push({ at: put(x, y, s, !!flip, Number(turn ?? 0)), inside: [person] });
        return;
      }
      if (!name.startsWith('#') && name in HAND) {
        const y = Number(sy ?? GROUND);
        const colour = (options ?? '').split(',').find((o) => COLOURS.includes(o));
        parts.push({ id: `i-${name}`, at: put(Number(sx ?? 80), y, Number(ss ?? 1) * depth(y), !!flip, Number(turn ?? 0)), ...(colour ? { cls: `robe-${colour} cloth-${colour}` } : {}) });
        return;
      }
      const thing = name.replace('#', '');
      const known = THINGS[thing];
      const box = drawn().get(thing)?.box;
      if (!known || !box) throw new Error('is not a part, a person or a thing');
      const x = Number(sx ?? 80);
      const y = Number(sy ?? GROUND);
      const h = known[0] * Number(ss ?? 1) * depth(y);
      const w = (h * box[2]) / box[3];
      parts.push({ id: thing, file: 'things', cls: `of-${known[1]}`, box: `x="${n(-w / 2)}" y="${n(-h)}" width="${n(w)}" height="${n(h)}"`, at: put(x, y, 1, !!flip, Number(turn ?? 0)) });
    } catch (error) {
      throw new Error(`«${word}» ${(error as Error).message}`);
    }
  });
  return { verse: sceneVerse(line), parts, night };
}

let drawings: Map<string, string> | undefined;
registrerMinnekilde('story-pictures/drawings', () => ({ oppforinger: drawings?.size ?? 0 }));
/** The parts as they are drawn, read once. */
export function sceneParts(): Map<string, string> {
  if (!drawings) {
    const file = readFileSync(new URL('../../public/img/scenes.svg', import.meta.url), 'utf8');
    drawings = new Map([...file.matchAll(/^<g id="([^"]+)"[^>]*>(.*)<\/g>$/gm)].map(([, id, svg]) => [id!, svg!]));
  }
  return drawings;
}

/** As markup. With `files` the parts are fetched from them; without, they stand in the page itself. */
export function sceneSvg(parts: Node[], files?: { scenes: string; things: string; attribute?: string }): string {
  return parts
    .map((part) => {
      const at = part.at ? ` transform="${part.at}"` : '';
      const cls = part.cls ? ` class="${part.cls}"` : '';
      if (part.inside) return `<g${at}${cls}>${sceneSvg(part.inside, files)}</g>`;
      if (files) return `<use ${files.attribute ?? 'href'}="${part.file ? files.things : files.scenes}#${part.id}"${part.box ? ` ${part.box}` : ''}${at}${cls}/>`;
      if (!part.file) return at || cls ? `<g${at}${cls}>${sceneParts().get(part.id!) ?? ''}</g>` : (sceneParts().get(part.id!) ?? '');
      const it = drawn().get(part.id!);
      return it ? `<g${at}><svg ${part.box} viewBox="${it.box.join(' ')}" overflow="visible"${cls}>${it.inside}</svg></g>` : '';
    })
    .join('');
}

/** How many times a picture is borrowed on, from a reading to an event to a story. */
const BORROWED = 3;
/** The line of a picture. `=david-og-goliat` is the picture of that story, and `=events/pentecost` that of the event. */
export function sceneLine(kind: SceneKind, id: string): string {
  let [of, name] = [kind, id];
  // Not by calling itself: two that borrow from each other would go on for ever.
  for (let i = 0; i <= BORROWED; i++) {
    const line = Object.hasOwn(sceneLines[of], name) && sceneLines[of][name];
    if (!line) throw new Error(`there is no picture of ${of}/${name}`);
    if (!line.startsWith('=')) return line;
    const [first, second] = line.slice(1).split('/') as [string, string?];
    [of, name] = second ? [first as SceneKind, second] : ['stories', first];
  }
  throw new Error(`${kind}/${id} is borrowed too many times`);
}

/**
 * Null for a story that is newer than the pictures, and for a line with a mistake in it:
 * a drawing never takes a page down. scripts/check-drawings.ts and the tests say which.
 */
export function scenePicture(kind: SceneKind, id: string): ReturnType<typeof scene> | null {
  try {
    return scene(sceneLine(kind, id));
  } catch {
    return null;
  }
}
export const storyPicture = (slug: string) => scenePicture('stories', slug);
export const storyLines = sceneLines.stories;
