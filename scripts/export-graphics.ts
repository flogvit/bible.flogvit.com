// Every drawing on the site as a file of its own, for free-bible/graphics (#442).
//
//   bun scripts/export-graphics.ts --out ../free-bible/graphics
//
// On the site a drawing is a symbol whose colours come from CSS and which moves by
// a clock there. Here each of them is one SVG that opens in its colours in any
// program: the colours are written in, and what moves stands as it was drawn. The
// figures with words in them are read out of the page (export-figures.ts), so the
// local database and Chrome are needed.
//
// `index.json` says what each file is and which verse it is drawn from, and carries
// `source`, the mark of the drawings it was made from. test/graphics-in-free-bible.test.ts
// goes red when that mark is not the one of the drawings here.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { getAllDays, getAllStories, getAllThemes, getDictionaryList, getGospelParallels, getProphecies, getTimelineEventsWhere, themeTitle } from '../src/lib/bible.ts';
import { roadWords } from '../src/lib/book-road.ts';
import { bookName, booksData } from '../src/lib/books-data.ts';
import { chapterPicture, pictureSvg } from '../src/lib/chapter-pictures.ts';
import { coverVerse } from '../src/lib/covers.ts';
import { DICTIONARIES } from '../src/lib/dictionaries.ts';
import { TALES } from '../src/lib/walk-tales.ts';
import { howAreYouTexts } from '../src/lib/how-are-you.ts';
import { LOCALES, makeT } from '../src/lib/i18n.ts';
import { INSIDE_PLACES } from '../src/lib/inside.ts';
import { pictureVerse } from '../src/lib/person-pictures.ts';
import pictures from '../src/lib/person-pictures.json' with { type: 'json' };
import { sceneLines, scenePicture, sceneSvg, type SceneKind } from '../src/lib/story-pictures.ts';
import { people } from '../src/lib/study-lists.ts';
import { themePicture } from '../src/lib/theme-pictures.ts';
import { PATHS } from '../src/views/icons.tsx';
import { TRIBES } from '../src/views/tribe-signs.ts';
import { PersonArt } from '../src/views/person.tsx';

const ROOT = join(import.meta.dir, '..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

/** What the drawings are made of. A change in one of them is a change in the files. */
const SOURCES = [
  'public/img/covers.svg', 'public/img/people.svg', 'public/img/things.svg', 'public/img/sky.svg', 'public/img/themes.svg', 'public/img/weather.svg', 'public/img/answers.svg',
  'public/css/covers.css', 'public/css/people.css', 'public/css/sky.css', 'public/js/chapter-lines.js',
  'src/lib/person-pictures.json', 'src/lib/cover-verses.json', 'src/lib/theme-pictures.json', 'src/views/tribe-signs.ts', 'src/views/person.tsx', 'scripts/export-graphics.ts',
  'src/views/icons.tsx', 'src/views/chapter-figures.tsx', 'public/css/figures.css', 'scripts/export-figures.ts',
  'public/img/scenes.svg', 'public/css/scenes.css', 'src/lib/story-pictures.json', 'src/lib/scene-pictures.json', 'src/lib/word-pictures.json', 'src/lib/story-pictures.ts', 'src/lib/scene-parts.json', 'src/lib/scene-looks.ts', 'src/lib/scene-things.ts',
  'src/lib/walk-stops.ts', 'src/lib/walk.ts', 'src/lib/book-road.ts', 'public/css/book-road.css', 'src/views/walk-gates.ts', 'public/js/walk-world.js', 'public/js/walk-scenery.js', 'scripts/export-walk.ts',
  'src/lib/walk-tales.ts', ...Object.keys(TALES).flatMap((id) => [`public/img/tales/${id}.svg`, `public/js/tales/${id}.js`]),
  // The file of a place has the mark of all it is made from.
  'src/lib/jerusalem.ts', 'scripts/export-jerusalem.ts', 'public/img/jerusalem.svg',
  'src/lib/inside-stops.ts', 'scripts/export-rooms.ts', ...INSIDE_PLACES.map(({ id }) => `public/img/inside/${id}.svg`),
];
/** The words in the figures, in every language. */
const figureWords = () => JSON.stringify(LOCALES.map((l) => Object.entries(DICTIONARIES[l]).filter(([key]) => key.startsWith('fig.'))));
export const sourceMark = () => new Bun.CryptoHasher('sha256').update([...SOURCES.map(read), figureWords()].join('\0')).digest('hex').slice(0, 16);

// ── Colours ──

type Vars = Record<string, string>;
const declared = (body: string): Vars => Object.fromEntries([...body.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)].map((m) => [m[1]!, m[2]!.trim()]));

/** The colours a class gives, from the rules that are one class and nothing more. */
export const CLASSES = new Map<string, Vars>();
for (const file of ['public/css/covers.css', 'public/css/people.css', 'public/css/scenes.css']) {
  for (const [, name, body] of read(file).matchAll(/^\.([\w-]+)\s*\{([^}]*)\}/gm)) {
    CLASSES.set(name!, { ...declared(body!), ...CLASSES.get(name!) });
  }
}
/** The books where gold has another colour in the hands of a person (people.css). */
const PALE_GOLD = declared(read('public/css/people.css').match(/\.book-40 \.person[^{]*\{([^}]*)\}/)![1]!);
/** A night in a gold book has colours of its own (scenes.css). */
const GOLD_AT_NIGHT = declared(read('public/css/scenes.css').match(/^\.night:is\(\.book-40[^{]*\{([^}]*)\}/m)![1]!);
const LIGHTS = Object.fromEntries(
  [...read('public/css/sky.css').matchAll(/\.sky\[data-light='([\w-]+)'\]\s*\{([^}]*)\}/g)].map(([, light, body]) => [light!, { ...declared(body!), background: body!.match(/background:\s*(#\w+)/)![1]! }]),
);
export const book = (id: number): Vars => CLASSES.get(`book-${id}`)!;
/** The colours of a cloth: a class, or what a gate has of its own (walk.css, book-road.css). */
const GATES = read('public/css/walk.css') + read('public/css/book-road.css');
function classOf(name: string): Vars {
  const own = GATES.match(new RegExp(`^#${name} \\.walk-gate \\{([^}]*)\\}`, 'm'));
  return own ? declared(own[1]!) : (CLASSES.get(name) ?? {});
}

// ── From the page's SVG to a file ──

/** `var(--x, 0)` and `var(--x)` as they are when nothing moves. */
const withColours = (s: string, vars: Vars) =>
  s.replace(/var\((--[\w-]+)(?:\s*,\s*([^()]*))?\)/g, (all, name: string, otherwise?: string) => {
    const value = vars[name] ?? otherwise;
    if (value === undefined) throw new Error(`No colour for ${all}`);
    return value;
  });

const degrees = (s: string) => s.replace(/(-?[\d.]+)deg/g, '$1').replace(/px/g, '');
/** calc() with everything known: numbers, sin(), min() and max(). */
function calculated(s: string): string {
  let at: number;
  while ((at = s.lastIndexOf('calc(')) >= 0) {
    let depth = 0;
    let end = at + 4;
    do {
      if (s[end] === '(') depth++;
      if (s[end] === ')') depth--;
      end++;
    } while (depth > 0);
    const sum = degrees(s.slice(at + 5, end - 1));
    if (/[^\d\s.+\-*/(),a-z]/.test(sum) || sum.replace(/\b(sin|cos|min|max)\b/g, '').match(/[a-z]/)) throw new Error(`Cannot work out ${sum}`);
    const radians = (f: (n: number) => number) => (n: number) => f((n * Math.PI) / 180);
    const value = new Function('sin', 'cos', 'min', 'max', `return ${sum}`)(radians(Math.sin), radians(Math.cos), Math.min, Math.max) as number;
    s = s.slice(0, at) + String(Math.round(value * 1000) / 1000 || 0) + s.slice(end);
  }
  return s;
}

const NOTHING = /^(rotate\(0\)|translate[XY]?\(0(?:, ?0)?\)|skew[XY]\(0\)|scale[XY]?\(1(?:, ?1)?\))$/;
/** What a style says when nothing moves, as attributes: some programs do not read CSS transforms. */
function attributes(style: string): string {
  const css = Object.fromEntries(style.split(';').filter(Boolean).map((d) => [d.slice(0, d.indexOf(':')).trim(), d.slice(d.indexOf(':') + 1).trim()]));
  const out: string[] = [];
  for (const [name, value] of Object.entries(css)) {
    if (name === 'transform-origin' || name === 'transform-box') continue;
    if (name !== 'transform') {
      const plain = degrees(calculated(value));
      if (!(name === 'opacity' && plain === '1') && !(name === 'stroke-dashoffset' && plain === '0')) out.push(`${name}="${plain}"`);
      continue;
    }
    const steps = degrees(calculated(value)).match(/\w+\([^)]*\)/g)!.filter((step) => !NOTHING.test(step));
    if (steps.length === 0) continue;
    const moved = steps
      .map((step) => step.replace(/^translateX\((.*)\)$/, 'translate($1 0)').replace(/^translateY\((.*)\)$/, 'translate(0 $1)').replace(/^scaleX\((.*)\)$/, 'scale($1 1)').replace(/^scaleY\((.*)\)$/, 'scale(1 $1)'))
      .join(' ');
    const [x = '0', y = '0'] = degrees(css['transform-origin'] ?? '').split(' ').filter(Boolean);
    out.push(`transform="${x === '0' && y === '0' ? moved : `translate(${x} ${y}) ${moved} translate(${-Number(x)} ${-Number(y)})`}"`);
  }
  return out.join(' ');
}

interface Symbol { viewBox: string; aspect: string; inside: string }
const SHEETS = new Map(
  ['covers', 'people', 'things', 'sky', 'themes', 'weather', 'answers'].map((sheet) => [
    sheet,
    new Map(
      [...read(`public/img/${sheet}.svg`).matchAll(/<symbol ([^>]*)>(.*?)<\/symbol>/gs)].map(([, attrs, inside]) => [
        attrs!.match(/\bid="([^"]+)"/)![1]!,
        { viewBox: attrs!.match(/viewBox="([^"]+)"/)![1]!, aspect: attrs!.match(/preserveAspectRatio="([^"]+)"/)?.[1] ?? '', inside: inside! } satisfies Symbol,
      ]),
    ),
  ]),
);
function symbol(sheet: string, id: string): Symbol {
  const found = SHEETS.get(sheet)!.get(id);
  if (!found) throw new Error(`No drawing ${id} in ${sheet}.svg`);
  return found;
}

/** Every `<use>` of a sheet with what it points at, also when that uses another. */
export function withSymbols(svg: string, from = 'people'): string {
  return svg.replace(/<use ([^>]*?)\/?>(?:<\/use>)?/g, (_, attrs: string) => {
    const [, file, id] = attrs.match(/href="([^"#]*)#([^"]+)"/)!;
    const sheet = file!.match(/(\w+)\.svg/)?.[1] ?? from;
    const { viewBox, inside } = symbol(sheet, id!);
    const place = attrs.replace(/\s*(?:xlink:)?href="[^"]*"/, '').trim();
    return `<svg ${place} viewBox="${viewBox}" overflow="visible">${withSymbols(inside, sheet)}</svg>`;
  });
}

/** Colours written in, tag by tag: a class gives its colours to everything inside it. */
export function still(svg: string, vars: Vars): string {
  const around: Vars[] = [vars];
  return svg.replace(/<!--.*?-->/gs, '').replace(/<(\/?)([\w:]+)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*(\/?)>/g, (_, closes: string, tag: string, attrs: string, empty: string) => {
    if (closes) {
      around.pop();
      return `</${tag}>`;
    }
    const here = { ...around.at(-1)! };
    for (const name of attrs.match(/\bclass="([^"]*)"/)?.[1]!.split(' ') ?? []) Object.assign(here, name === 'person' ? { '--go': here['--go'], '--go2': here['--go2'] } : CLASSES.get(name));
    if (!empty) around.push(here);
    const said = withColours(attrs, here)
      // A clip is pointed at by its name.
      .replace(tag === 'clipPath' ? /\s+(?:class|aria-hidden)="[^"]*"/g : /\s+(?:class|aria-hidden|id|data-[\w-]+)="[^"]*"/g, '')
      .replace(/\s+style="([^"]*)"/, (__, style: string) => (attributes(style) ? ` ${attributes(style)}` : ''));
    return `<${tag}${said}${empty}>`;
  });
}

const escaped = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** Our own drawings are MIT; a map with places from OpenBible.info follows their licence (#496). */
export const licenceOf = (kind: string): string => (WITH_PLACES.has(kind) ? 'CC BY 4.0, places from OpenBible.info' : 'MIT');
const WITH_PLACES = new Set(['journeys', 'city']);
function file(title: string, viewBox: string, inside: string, background?: string, figure = ''): string {
  const [x, y, width, height] = viewBox.split(' ');
  const ground = background ? `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${background}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"><title>${escaped(title)}</title><desc>free-bible, https://github.com/flogvit/free-bible, ${licenceOf(figure)}</desc>${ground}${inside}</svg>\n`;
}

/** Halfway to white, where skin and cloth would be the colour of the ground (people.css). */
const paler = (hex: string) => `#${[1, 3, 5].map((i, n) => Math.round((parseInt(hex.slice(i, i + 2), 16) + [0xff, 0xf8, 0xea][n]!) / 2).toString(16).padStart(2, '0')).join('')}`;
/** What is behind a person or a theme (`.person-frame`). */
const ground = (id: number) => (id >= 42 && id <= 44 ? paler(book(id)['--a']!) : book(id)['--a']);

// ── The files ──

export interface Drawn { file: string; kind: string; title: string; verse?: string }

export async function drawings(): Promise<(Drawn & { svg: string })[]> {
  const out: (Drawn & { svg: string })[] = [];
  const folder = (id: number) => `${String(id).padStart(2, '0')}-${bookName(booksData[id - 1]!, 'en').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const verse = (b: number, chapter: number, v: number) => `${bookName(booksData[b - 1]!, 'en')} ${chapter}:${v}`;

  for (const { id, chapters } of booksData) {
    const title = bookName(booksData[id - 1]!, 'en');
    const { viewBox, inside } = symbol('covers', `cover-${id}`);
    const at = coverVerse(id);
    out.push({ file: `covers/${folder(id)}.svg`, kind: 'cover', title, verse: verse(id, at.chapter, at.verse), svg: file(title, viewBox, still(withSymbols(inside, 'covers'), book(id)), book(id)['--a']) });
    for (let chapter = 1; chapter <= chapters; chapter++) {
      const picture = chapterPicture(id, chapter);
      if (!picture) continue;
      out.push({
        file: `chapters/${folder(id)}/${String(chapter).padStart(3, '0')}.svg`, kind: 'chapter', title: `${title} ${chapter}`, verse: verse(id, chapter, picture.verse),
        svg: file(`${title} ${chapter}`, '0 0 72 72', still(withSymbols(pictureSvg(picture), 'things'), book(id)), book(id)['--a']),
      });
    }
  }

  // The time between the testaments has no book, and a cover of its own.
  const between = symbol('covers', 'cover-between');
  const colours = CLASSES.get('is-between')!;
  out.push({ file: 'covers/between-the-testaments.svg', kind: 'cover', title: 'Between the testaments', verse: verse(4, 24, 17), svg: file('Between the testaments', between.viewBox, still(withSymbols(between.inside, 'covers'), colours), colours['--a']) });

  const found = await people();
  for (const id of Object.keys(pictures).sort()) {
    const [person] = found([id]);
    if (!person) continue;
    const from = pictureVerse(id);
    const gold = person.book >= 40 && person.book <= 44 ? PALE_GOLD : CLASSES.get('person')!;
    const page = String(PersonArt({ id }));
    const inside = withSymbols(page.replace(/^<svg([^>]*?)>(.*)<\/svg>$/s, (_, attrs: string, all: string) => `<g class="${attrs.match(/class="([^"]*)"/)![1]}">${all}</g>`));
    out.push({
      file: `people/${id}.svg`, kind: 'person', title: person.name, ...(from && { verse: verse(...from) }),
      svg: file(person.name, '0 0 120 120', still(inside, { ...book(person.book), ...gold }), ground(person.book)),
    });
  }

  const names = new Map((await getAllThemes('en')).map((theme) => [theme.name, themeTitle(theme)]));
  for (const [id, { viewBox, inside }] of SHEETS.get('themes')!) {
    const theme = id.replace('theme-', '');
    const [from, chapter, v] = themePicture(theme)!;
    const title = names.get(theme) ?? theme;
    out.push({ file: `themes/${theme}.svg`, kind: 'theme', title, verse: verse(from, chapter, v), svg: file(title, viewBox, still(inside, book(from)), ground(from)) });
  }

  const scene = (kind: SceneKind, one: string, id: string, title: string) => {
    const own = scenePicture(kind, id);
    if (!own) return;
    const [from, chapter, v] = own.verse;
    const vars = { ...book(from), ...CLASSES.get('scene'), ...(own.night && from >= 40 && from <= 44 ? GOLD_AT_NIGHT : {}) };
    out.push({
      file: `${kind}/${id}.svg`, kind: one, title, ...(v && { verse: verse(from, chapter, v) }),
      svg: file(title, '0 0 160 120', still(sceneSvg(own.parts), vars), vars['--a']),
    });
  };
  for (const story of await getAllStories('en')) scene('stories', 'story', story.slug, story.title);
  // Many of the others have the picture of a story: what is here is what was drawn for them.
  const events = (await Promise.all((['bible', 'books'] as const).map(async (type) => (await getTimelineEventsWhere(type, () => true, Infinity, 'en')).events))).flat();
  const titles: [SceneKind, one: string, Map<string, string>][] = [
    ['days', 'day', new Map((await getAllDays('en')).map((day) => [day.id, day.name]))],
    ['readings', 'reading', new Map()],
    ['events', 'event', new Map(events.map((event) => [event.id, event.title]))],
    ['prophecies', 'prophecy', new Map((await getProphecies('en')).map((prophecy) => [prophecy.id, prophecy.title]))],
    ['parallels', 'parallel', new Map((await getGospelParallels('en')).map((parallel) => [parallel.id, parallel.title]))],
    ['moments', 'moment', new Map()],
    ['psalms', 'psalm', new Map(Object.keys(sceneLines.psalms).map((id) => [id, `Psalm ${id}`]))],
    // The road the book came has stops for some languages only: each has its name in the first one that knows it.
    ['road', 'stop on the road the book came', new Map((await Promise.all([...LOCALES].reverse().map((l) => roadWords(makeT(l), l)))).flatMap(({ stops }) => stops.map((stop) => [stop.id, stop.title])))],
    // The dictionary is in Norwegian only so far.
    ['words', 'word', new Map((await getDictionaryList('nb')).map((word) => [word.id, word.title]))],
  ];
  for (const [kind, one, title] of titles) {
    for (const [id, line] of Object.entries(sceneLines[kind])) {
      const [from, chapter, v] = id.split('.').map(Number);
      const plain = kind === 'readings' ? verse(from!, chapter!, v!) : id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
      if (!line.startsWith('=')) scene(kind, one, id, title.get(id) ?? plain);
    }
  }

  // «How are you?»: the house in its weathers, and the answers that have a picture of their own.
  const asked = (await howAreYouTexts('nb'))!;
  for (const [id, { viewBox, inside }] of SHEETS.get('weather')!) {
    const sky = id.replace('weather-', '');
    const vars = book(asked.skies[sky]?.book ?? (sky === 'light' ? 66 : 40));
    out.push({ file: `weather/${sky}.svg`, kind: 'weather', title: sky, verse: verse(40, 7, 24), svg: file(sky, viewBox, still(inside, vars), vars['--a']) });
  }
  for (const [id, { viewBox, inside }] of SHEETS.get('answers')!) {
    const answer = id.replace('answer-', '');
    const { drawnFrom, night } = asked.answers[answer]!;
    const [from, chapter, v] = drawnFrom!;
    const vars = { ...book(from), ...CLASSES.get('scene'), ...(night && from >= 40 && from <= 44 ? GOLD_AT_NIGHT : {}) };
    out.push({ file: `answers/${answer}.svg`, kind: 'answer', title: answer, verse: verse(from, chapter, v!), svg: file(answer, viewBox, still(inside, vars), vars['--a']) });
  }

  // A thing has the colours of the first book it stands in.
  const first = new Map<string, number>();
  for (const { id, chapters } of booksData) for (let c = 1; c <= chapters; c++) for (const [thing] of chapterPicture(id, c)?.things ?? []) if (!first.has(thing)) first.set(thing, id);
  for (const [id, { viewBox, inside }] of SHEETS.get('things')!) {
    out.push({ file: `things/${id}.svg`, kind: 'thing', title: id, svg: file(id, viewBox, still(withSymbols(inside, 'things'), book(first.get(id) ?? 1)), book(first.get(id) ?? 1)['--a']) });
  }

  for (const [id, { viewBox, inside }] of SHEETS.get('sky')!) {
    for (const [light, vars] of Object.entries(LIGHTS)) {
      out.push({ file: `sky/${id}-${light}.svg`, kind: 'sky', title: `${id}, ${light}`, svg: file(`${id}, ${light}`, viewBox, still(withSymbols(inside, 'sky'), vars), vars['background']) });
    }
  }

  for (const { id, sign } of TRIBES) {
    const vars = { ...book(4), '--u': '#ecc15a', '--l': '#f3efe2' };
    out.push({ file: `tribes/${id}.svg`, kind: 'tribe', title: id, svg: file(id, '-20 -20 40 40', still(sign.replace(/'/g, '"'), vars), book(4)['--m']) });
  }

  for (const [id, d] of Object.entries(PATHS)) {
    out.push({ file: `icons/${id}.svg`, kind: 'icon', title: id, svg: file(id, '0 0 24 24', `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`) });
  }
  return out;
}

if (import.meta.main) {
  const at = process.argv.indexOf('--out');
  const dir = at > 0 ? process.argv[at + 1] : undefined;
  if (!dir) {
    console.error('Usage: bun scripts/export-graphics.ts --out <free-bible>/graphics');
    process.exit(1);
  }
  const { figures } = await import('./export-figures.ts');
  const { walk } = await import('./export-walk.ts');
  const { rooms } = await import('./export-rooms.ts');
  const { jerusalem } = await import('./export-jerusalem.ts');
  const all = [...(await drawings()), ...(await walk({ file, still, withSymbols, classOf })), ...rooms(file), ...jerusalem(file), ...(await figures(file))];
  const index = join(dir, 'index.json');
  // Only what an earlier run wrote is taken away: README.md and anything else stands.
  const before: Drawn[] = existsSync(index) ? (JSON.parse(readFileSync(index, 'utf8')) as { files: Drawn[] }).files : [];
  const now = new Set(all.map((d) => d.file));
  for (const { file: old } of before) if (!now.has(old)) rmSync(join(dir, old), { force: true });
  for (const { file: name, svg } of all) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), svg);
  }
  const files = all.map(({ svg: _, ...d }) => d);
  writeFileSync(index, `${JSON.stringify({ licence: 'MIT, and CC BY 4.0 for figures/journeys and figures/city', by: 'free-bible', source: sourceMark(), files }, null, 1)}\n`);
  const kinds = Object.entries(Object.groupBy(files, (d) => d.kind)).map(([kind, list]) => `${list!.length} ${kind}`);
  console.log(`${files.length} drawings in ${readdirSync(dir).length} places: ${kinds.join(', ')}`);
  process.exit(0);
}
