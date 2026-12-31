// The names of the places in Nynorsk, Swedish, Finnish, Spanish, French and German, read out of our own
// editions: the word that comes back in the verses where the place is mentioned.
// A name that is not certain is left out, and the map shows the English one
// (Nynorsk: the Bokmål one). Run again when places.json is made again:
//
//   bun scripts/make-place-names.ts [language]   (with a language: prints what it left out)
import { getSql } from '../src/lib/db.ts';
import type { PlaceLine } from '../src/lib/map.ts';

const EDITIONS = { nn: 'osnn', sv: 'ossv', es: 'oses', fr: 'osfr', de: 'osde' } as const;
const places = (await Bun.file('src/lib/places.json').json()) as PlaceLine[];
const sql = getSql();

const plain = (word: string) =>
  [['sh', 's'], ['sj', 's'], ['sch', 's'], ['ch', 'k'], ['ph', 'f'], ['th', 't'], ['ck', 'k'], ['c', 'k'], ['q', 'k'], ['w', 'v'], ['z', 's'], ['j', 'i'], ['y', 'i'], ['ou', 'u']]
    .reduce((s, [a, b]) => s.replaceAll(a!, b!), word.toLowerCase().normalize('NFD').replace(/[^a-zæø]/g, ''))
    .replace(/(.)\1/g, '$1');

/** The people of the place, not the place. */
const PEOPLE = { sv: /(it(en|er|erna|ernas|iska?)?|éerna?|isk.*)$/, nn: /(itt(en|ar|arane|ane)?|arane|isk.*)$/, de: /(iters?|iterin|itin|itern|ister|äers?)$/, es: /(itas?|eos?|enses?)$/, fr: /(ites?|iens?|éens?|ins)$/ };

/** Read by a person: a genitive or a word beside the name, and no name. */
const NOT_A_NAME = new Set(['Machbenas', 'Magdalas', 'Parwaim-Gold', 'Felde Kirjathaim', 'Stadt Nahas', 'Haus Arbeel', 'Mehusal', 'Harabba', 'Happara']);

/** How alike two names are, from 0 to 1, by the letters that must be changed. */
function alike(a: string, b: string): number {
  const [x, y] = [plain(a), plain(b)];
  let row = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) {
    const next = [i];
    for (let j = 1; j <= y.length; j++) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (x[i - 1] === y[j - 1] ? 0 : 1));
    row = next;
  }
  return 1 - row[y.length]! / Math.max(x.length, y.length, 1);
}

// A Finnish name in a verse is inflected (Betlehemissä): the base forms are from the list the translation
// was made with, and stay as they are here.
const { fi } = (await Bun.file('src/lib/place-names.json').json()) as Record<string, Record<string, string>>;
const out: Record<string, Record<string, string>> = {};
for (const [lang, bible] of Object.entries(EDITIONS)) {
  const rows = (await sql`SELECT book_id AS b, chapter AS c, verse AS v, text FROM verses WHERE bible = ${bible}`) as { b: number; c: number; v: number; text: string }[];
  const wordsIn = (text: string) => {
    const words = (text.match(/\p{Lu}[\p{L}'’-]+(?: \p{Lu}[\p{L}'’-]+)?/gu) ?? []).flatMap((w) => [w, ...w.split(' ')]);
    return new Set(words.map((w) => w.replace(/^[DLJNSCQ]['’](?=\p{Lu})/u, '').replace(/['’-]+$/, '')));
  };
  const wordsAt = new Map(rows.map((r) => [`${r.b}-${r.c}-${r.v}`, wordsIn(r.text)]));
  const everywhere = new Map<string, number>();
  for (const words of wordsAt.values()) for (const w of words) everywhere.set(w, (everywhere.get(w) ?? 0) + 1);
  const found: Record<string, string> = {};
  const without: string[] = [];
  for (const [id, nb, en, , , , , verses] of places) {
    const model = lang === 'nn' ? nb : en;
    if (/\s/.test(model)) { without.push(model); continue; }
    const counts = new Map<string, number>();
    for (const v of verses) for (const w of wordsAt.get(v.join('-')) ?? []) counts.set(w, (counts.get(w) ?? 0) + 1);
    const best = [...counts]
      .map(([w, n]) => ({ w, like: alike(model, w), here: n / verses.length, only: n / everywhere.get(w)! }))
      // «Beth-shemesh» is «Bet Semes», never «Semes» alone, and nothing else is two words.
      .filter(({ w, like }) => (/[- ]/.test(model) ? /[- ]/.test(w) || like >= 0.7 : !w.includes(' ')))
      .filter(({ w }) => !NOT_A_NAME.has(w) && !PEOPLE[lang as keyof typeof PEOPLE].test(w) || alike(model, w) > 0.9)
      .filter(({ like, here, only }) => (like >= 0.7 && here >= 0.3) || (like >= 0.5 && here >= 0.6 && only >= 0.3) || (verses.length >= 4 && like >= 0.3 && here >= 0.8 && only >= 0.6))
      .sort((a, b) => Number(b.w === model && b.here >= 0.3) - Number(a.w === model && a.here >= 0.3) || b.like + b.here + b.only * 0.5 - (a.like + a.here + a.only * 0.5))[0];
    if (!best) { without.push(model); continue; }
    // «Edoms» is Edom, unless the name has that s in the other language too.
    const bare = best.w.slice(0, -1);
    found[id] = best.w.endsWith('s') && (everywhere.has(bare) || lang === 'nn' || (lang === 'sv' && !plain(model).endsWith('s'))) && lang !== 'es' && lang !== 'fr' && (alike(model, bare) > alike(model, best.w) || (lang === 'sv' && alike(model, bare) === alike(model, best.w))) ? bare : best.w;
  }
  // Two places in one verse are not one name: it is the one it is most like.
  // Not a name that comes back in ten verses («Babel», also the town in Genesis 11).
  const modelOf = (p: PlaceLine) => (lang === 'nn' ? p[1] : p[2]);
  const holders = Map.groupBy(places.filter((p) => found[p[0]]), (p) => found[p[0]]!);
  for (const [name, ps] of holders)
    for (const p of ps)
      if (p[7].length < 10 && ps.some((q) => alike(modelOf(q), name) > alike(modelOf(p), name) && q[7].some((v) => p[7].some((u) => u.join() === v.join())))) delete found[p[0]];
  out[lang] = found;
  if (process.argv[2] === lang) console.log(without.join(' · '), '\n\n', places.filter((p) => found[p[0]] && plain(found[p[0]]!) !== plain(lang === 'nn' ? p[1] : p[2])).map((p) => `${lang === 'nn' ? p[1] : p[2]}=${found[p[0]]}`).join(' · '));
  console.log(lang, Object.keys(found).length, 'of', places.length);
}
out.fi = fi!;
await Bun.write('src/lib/place-names.json', `${JSON.stringify(out)}\n`);
process.exit(0);
