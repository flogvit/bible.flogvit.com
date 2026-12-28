// bun scripts/person-pictures.ts <persons.json> [out.json]
//
// Writes src/lib/person-pictures.json: id -> what the picture is put together
// from. The best known are chosen by hand (person-pictures-known.txt); the rest
// follow person-picture-rules.ts. No two people get the same picture.
//
// The people are read in Norwegian, because the rules read titles. The list is
// the same for every language.

import { pictureByRule, type Context, type Person, type Picture } from './person-picture-rules.ts';

const [, , source, out = 'src/lib/person-pictures.json'] = process.argv;
if (!source) throw new Error('Give me the people: bun scripts/person-pictures.ts persons.json');
const people: Person[] = await Bun.file(source).json();

const BOOKS = '1Mos 2Mos 3Mos 4Mos 5Mos Jos Dom Rut 1Sam 2Sam 1Kong 2Kong 1Krøn 2Krøn Esra Neh Est Job Sal Ordsp Fork Høys Jes Jer Klag Esek Dan Hos Joel Amos Ob Jona Mika Nah Hab Sef Hag Sak Mal Matt Mark Luk Joh Apg Rom 1Kor 2Kor Gal Ef Fil Kol 1Tess 2Tess 1Tim 2Tim Tit Filem Hebr Jak 1Pet 2Pet 1Joh 2Joh 3Joh Jud Åp'.split(' ');
const verseOf = (text: string): Picture['verse'] => {
  const m = text.match(/^(\S+) (\d+),(\d+)$/);
  if (!m) return null;
  const book = BOOKS.indexOf(m[1]!) + 1;
  if (!book) throw new Error(`No such book: ${text}`);
  return [book, Number(m[2]), Number(m[3])];
};

/** The book most of the verses are in, as on the person's page (mostIn in src/lib/covers.ts). */
const bookOf = (p: Person): number => {
  const count = new Map<number, number>();
  for (const { bookId } of p.references ?? []) count.set(bookId, (count.get(bookId) ?? 0) + 1);
  return [...count].reduce(([b, n], [id, k]) => (k > n || (k === n && id > b) ? [id, k] : [b, n]), [13, 0])[0]!;
};

const ctx: Context = { mothers: new Set(), fathers: new Set(), wives: new Set(), bookOf };
for (const { family } of people) {
  if (family?.mother) ctx.mothers.add(family.mother);
  if (family?.father) ctx.fathers.add(family.father);
}
for (const p of people) if (p.family?.spouse && (ctx.fathers.has(p.id) || !ctx.mothers.has(p.id)) && !ctx.fathers.has(p.family.spouse)) ctx.wives.add(p.family.spouse);

/** skin hair robe cloth | scene (+behind) | body | head | front | verse; or only a whole picture. */
type Known = Picture | { whole: string; verse: Picture['verse'] };
const known = new Map<string, Known>();
for (const line of (await Bun.file(new URL('person-pictures-known.txt', import.meta.url)).text()).split('\n')) {
  if (!line.trim() || line.startsWith('#')) continue;
  const [id, look, scene, body, head, front, verse] = line.split('|') as [string, string, string, string, string, string, string];
  if (!look) { known.set(id, { whole: scene, verse: verseOf(verse) }); continue; }
  const [skin, hair, robe, cloth] = look.split(' ') as [string, string, string, string];
  known.set(id, { skin: Number(skin), hair: Number(hair), robe, cloth, scene, body, head: head.split(' ').filter(Boolean), front: front.split(' ').filter(Boolean), verse: verseOf(verse) });
}

const HAIR = new Set(['short', 'curly', 'bald', 'locks', 'long', 'braids', 'bun']);
const part = (name: string) => (HAIR.has(name) || name.startsWith('beard-') ? `hair-${name}` : `hat-${name}`);
/** «look;behind;head;front;verse», every part by its id in people.svg. */
function written(p: Known): string {
  const verse = p.verse ? p.verse.join('.') : '';
  if ('whole' in p) {
    const [whole, scene] = p.whole.split('+');
    return `;${scene ? `scene-${scene} ` : ''}whole-${whole};;;${verse}`;
  }
  const [scene, behind] = p.scene.split('+');
  const back = [`scene-${scene}`, behind && `behind-${behind}`, `body-${p.body}`].filter(Boolean).join(' ');
  return [`skin-${p.skin} hair-${p.hair} robe-${p.robe} cloth-${p.cloth}`, back.replace(/^scene-great-fish/, 'behind-great-fish'), p.head.map(part).join(' '), p.front.map((t) => `thing-${t}`).join(' '), verse].join(';');
}

const COLOURS = ['wool', 'sand', 'brown', 'rust', 'green', 'blue', 'grey', 'linen', 'red', 'teal', 'saffron', 'purple', 'rose'];
const taken = new Set<string>();
const pictures: Record<string, string> = {};
const looksLike = (s: string) => s.slice(0, s.lastIndexOf(';'));
for (const p of people) {
  const chosen = known.get(p.id);
  if (!chosen) continue;
  const s = written(chosen);
  // The names for Jesus share his sign, and the names for Satan the serpent.
  if (taken.has(looksLike(s)) && !/whole-(cross-at-dawn|serpent)/.test(s)) console.warn('Looks like somebody else chosen by hand:', p.id);
  taken.add(looksLike(s));
  pictures[p.id] = s;
}
let changed = 0;
for (const p of [...people].sort((a, b) => a.id.localeCompare(b.id, 'en'))) {
  if (pictures[p.id]) continue;
  const picture = pictureByRule(p, ctx);
  let s = written(picture);
  // Somebody looks exactly like this already: another cloth, then other hair, then other skin.
  for (let turn = 1; taken.has(looksLike(s)); turn++) {
    changed += turn === 1 ? 1 : 0;
    const at = (COLOURS.indexOf(picture.cloth) + turn) % COLOURS.length;
    s = written({ ...picture, cloth: COLOURS[at]!, hair: ((picture.hair - 1 + Math.floor(turn / COLOURS.length)) % 5) + 1, skin: ((picture.skin - 1 + Math.floor(turn / 65)) % 3) + 1 });
  }
  taken.add(looksLike(s));
  pictures[p.id] = s;
}
// Chosen by hand, but not among the people yet: their picture is ready when they come.
const missing = [...known.keys()].filter((id) => !people.some((p) => p.id === id));
for (const id of missing) pictures[id] = written(known.get(id)!);
if (missing.length) console.warn('Not among the people yet:', missing.join(', '));
await Bun.write(out, `{\n${Object.keys(pictures).sort().map((id) => `  ${JSON.stringify(id)}: ${JSON.stringify(pictures[id])}`).join(',\n')}\n}\n`);
console.log(`${people.length} people, ${known.size - missing.length} by hand, ${people.length - known.size + missing.length} by rule, ${changed} moved to be alone. ${Object.values(pictures).filter((s) => !s.endsWith(';')).length} with a verse.`);
