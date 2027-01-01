// Pictures of stories on one sheet, to look at while a line is written
// (docs/claude/historiebilder.md).
//
//   bun scripts/story-picture-sheet.ts parts > sheet.html                      every part, with its name
//   bun scripts/story-picture-sheet.ts jesu-fodsel david-og-goliat > sheet.html   the stories as they are
//   bun scripts/story-picture-sheet.ts words/pakt events/pentecost > sheet.html   and the others, by their kind
//   bun scripts/story-picture-sheet.ts '9.17.40-49|haze /tents david.sling:young@52 goliat.guard+spear@104*1.2' > sheet.html
//   bun scripts/story-picture-sheet.ts figure jesus.bless                      one figure for a drawing of its own (themes.svg):
//                                                                              60 high, the foot in 0 0, its colours written in
//
// The sheet has its colours in itself: open the file. A line that cannot be read says why
// in place of the picture.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { heads, hand, over, parts, poses } from '../src/lib/scene-parts.json' with { type: 'json' };
import { LOOKS } from '../src/lib/scene-looks.ts';
import { THINGS } from '../src/lib/scene-things.ts';
import { scene, sceneLine, sceneLines, sceneSvg, storyLines, type SceneKind } from '../src/lib/story-pictures.ts';

const asked = process.argv.slice(2);
if (asked.length === 0) {
  console.error('Usage: bun scripts/story-picture-sheet.ts parts | <slug or line> … > sheet.html, or: figure <who.pose>');
  process.exit(1);
}
if (asked[0] === 'figure') {
  const [drawn] = scene(`1.1.1|${asked[1]}@0,110`).parts;
  const markup = sceneSvg(drawn!.inside ?? [{ ...drawn!, at: undefined }]);
  const css = readFileSync(join(import.meta.dir, '../public/css/people.css'), 'utf8');
  const worn = ['person', ...(markup.match(/class="([^"]*)"/)?.[1]?.split(' ') ?? [])].flatMap((name) => [...(css.match(new RegExp(`\\.${name} \\{([^}]*)\\}`))?.[1] ?? '').matchAll(/(--\w+): (#\w{6})/g)]);
  console.log(worn.reduce((svg, [, name, colour]) => svg.replaceAll(`var(${name})`, colour!), markup).replace(/ class="[^"]*"/g, ''));
  process.exit(0);
}

const escaped = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function picture(line: string, name: string): string {
  try {
    const { verse, parts: inside, night } = scene(line);
    return `<figure><span class="book-${verse[0]}${night ? ' night' : ''}"><svg class="scene" viewBox="0 0 160 120">${sceneSvg(inside)}</svg></span><figcaption>${escaped(name)}</figcaption></figure>`;
  } catch (error) {
    return `<figure><span class="wrong">${escaped((error as Error).message)}</span><figcaption>${escaped(name)}</figcaption></figure>`;
  }
}

/** What is asked for: a line, a story, something of another kind, or a part alone. */
function lineOf(it: string): string {
  const [kind, id] = it.split('/') as [SceneKind, string?];
  if (it.includes('|')) return it;
  return id && Object.hasOwn(sceneLines, kind) ? sceneLine(kind, id) : (storyLines[it] ?? `1.1.1|${it}`);
}

const of = (kind: string) => Object.keys(parts).filter((id) => id.startsWith(kind)).map((id) => id.slice(2));
const LYING = Object.entries(parts).filter(([, part]) => 'back' in part || 'lying' in part).map(([id]) => id.slice(2));
/** Heading, names, and the line that shows one of them. */
const PARTS: [string, string[], (name: string) => string][] = [
  ['Poses: noah.<pose>@80', Object.keys(poses), (p) => `noah.${p}@80`],
  ['On the head: man.stand:<head>@80', heads, (h) => `man.stand:${h}@80*1.4`],
  ['Over the clothes: man.stand:<over>@80', [...new Set(over.map((o) => o.replace(/-[fskt]$/, '')))], (o) => `man.stand:${o}@80*1.2`],
  ['People without a name: <who>.stand@80', Object.keys(LOOKS), (who) => `${who}.stand@80`],
  ['In the hand, or alone: man.hold+<thing>@80, <thing>@80', Object.keys(hand), (thing) => `man.hold+${thing}@50 ${thing}@118,96*1.8`],
  ['Skies and lights: <name>@x,y', of('l-'), (name) => name],
  ['Places: /<name>', of('s-'), (name) => `/${name}`],
  ['Groups: <name>@x,y', of('g-'), (name) => `${name}@80`],
  ['Animals: <name>@x,y', of('a-'), (name) => `${name}@80`],
  ['Large things: <name>@x,y', of('x-'), (name) => `${name}@80`],
  [`Somebody on it: man.sit^<name>@80`, LYING, (name) => `man.sit^${name}@80`],
  ['Things from the chapters: #<name>@x,y', Object.keys(THINGS), (thing) => `#${thing}@80`],
];

const body = asked[0] === 'parts'
  ? PARTS.map(([heading, names, line]) => `<h2>${escaped(heading)}</h2><main>${names.map((name) => picture(`1.1.1|${line(name)}`, name)).join('')}</main>`).join('')
  : `<main>${asked.map((it) => picture(lineOf(it), it)).join('')}</main>`;
const css = ['covers', 'people', 'scenes'].map((file) => readFileSync(join(import.meta.dir, `../public/css/${file}.css`), 'utf8')).join('\n');
const width = asked[0] === 'parts' ? 120 : 480;
process.stdout.write(`<!doctype html><html lang="en"><meta charset="utf-8"><title>Pictures of stories</title><style>${css}
body { margin: 16px; background: #f4f1ea; color: #222; font: 13px/1.3 system-ui, sans-serif; }
main { display: grid; grid-template-columns: repeat(auto-fill, ${width}px); gap: 12px; }
figure { margin: 0; overflow-wrap: anywhere; }
figure > span { display: block; aspect-ratio: 4 / 3; overflow: hidden; border-radius: 10px; background: var(--a); }
figure svg.scene { display: block; width: 100%; height: 100%; }
.wrong { padding: 8px; box-sizing: border-box; background: #fff; color: #a11; }
</style>${body}</html>\n`);
