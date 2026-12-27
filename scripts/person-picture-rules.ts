// What a person's picture is put together from, when nobody has drawn it by hand.
//
// The passage a person stands in decides what they hold: a man on the list of
// those who sealed the covenant holds a seal (Neh 10), a doorkeeper holds keys
// (1 Chr 9), a son of Judah carries the banner of his tribe (Num 2:2). Who they
// were decides what they wear, and when they lived decides what is behind them.
// The rest (skin, hair, colours) follows from the id, so a person always looks
// the same.
//
// Used by scripts/person-pictures.ts only. The site reads the finished list.

export interface Person {
  id: string;
  name: string;
  title: string;
  era: string;
  summary?: string;
  roles?: string[];
  references?: { bookId: number; chapterId: number; verseId: number }[];
  family?: { father?: string | null; mother?: string | null; spouse?: string | null; siblings?: string[]; children?: string[] };
}

/** book, chapter, first verse, last verse */
type Range = [number, number, number, number];
type Verse = [number, number, number];

interface Rule {
  at: Range[];
  /** One of these, chosen by the id. */
  hold: string[];
  /** The verse the thing is taken from. Without it: the person's own verse in the passage. */
  verse?: Verse;
  wear?: Partial<Clothes>;
}
interface Clothes { body: string; head: string[]; robe: string; cloth: string; skin: number; hair: number }

export const TRIBES = ['reuben', 'simeon', 'levi', 'judah', 'zebulun', 'issachar', 'dan', 'gad', 'asher', 'naphtali', 'ephraim', 'manasseh', 'benjamin'] as const;
type Tribe = (typeof TRIBES)[number];

/** Beside the banner: what Jacob or Moses said about the tribe (Gen 49, Deut 33). */
const TRIBE_SIGN: Record<Tribe, [string, Verse][]> = {
  reuben: [['flock', [4, 32, 1]]],
  simeon: [['sword', [1, 49, 5]], ['flock', [13, 4, 39]]],
  levi: [['censer', [5, 33, 10]]],
  judah: [['lion', [1, 49, 9]], ['grapes', [1, 49, 11]], ['sceptre', [1, 49, 10]]],
  zebulun: [['ship', [1, 49, 13]]],
  issachar: [['donkey', [1, 49, 14]]],
  dan: [['serpent', [1, 49, 17]]],
  gad: [['spear-shield', [13, 12, 9]]],
  asher: [['bread', [1, 49, 20]], ['oil-horn', [5, 33, 24]]],
  naphtali: [['deer', [1, 49, 21]]],
  ephraim: [['ox', [5, 33, 17]]],
  manasseh: [['well', [1, 49, 22]], ['ox', [5, 33, 17]]],
  benjamin: [['wolf', [1, 49, 27]], ['sling', [13, 12, 2]], ['bow', [13, 8, 40]]],
};
const BANNER: Verse = [4, 2, 2];

/** Where the tribes are listed by name. */
const TRIBE_AT: [Tribe, Range[]][] = [
  ['judah', [[1, 46, 12, 12], [4, 26, 19, 22], [13, 2, 3, 55], [13, 4, 1, 23], [13, 9, 4, 6], [16, 11, 4, 6]]],
  ['simeon', [[1, 46, 10, 10], [2, 6, 15, 15], [4, 26, 12, 14], [13, 4, 24, 43]]],
  ['reuben', [[1, 46, 9, 9], [2, 6, 14, 14], [4, 26, 5, 11], [13, 5, 1, 10]]],
  ['gad', [[1, 46, 16, 16], [4, 26, 15, 18], [13, 5, 11, 17], [13, 12, 9, 15]]],
  ['issachar', [[1, 46, 13, 13], [4, 26, 23, 25], [13, 7, 1, 5]]],
  ['zebulun', [[1, 46, 14, 14], [4, 26, 26, 27]]],
  ['dan', [[1, 46, 23, 23], [4, 26, 42, 43]]],
  ['naphtali', [[1, 46, 24, 24], [4, 26, 48, 50], [13, 7, 13, 13]]],
  ['asher', [[1, 46, 17, 17], [4, 26, 44, 47], [13, 7, 30, 40]]],
  ['manasseh', [[4, 26, 28, 34], [13, 5, 23, 24], [13, 7, 14, 19], [6, 17, 1, 3]]],
  ['ephraim', [[4, 26, 35, 37], [13, 7, 20, 29]]],
  ['benjamin', [[1, 46, 21, 21], [4, 26, 38, 41], [13, 7, 6, 12], [13, 8, 1, 40], [13, 9, 7, 9], [13, 9, 35, 44], [16, 11, 7, 9]]],
];
const TRIBE_WORDS: [Tribe, RegExp][] = [
  ['reuben', /rubenitt|\bRubens? (stamme|slekt|etterkommer|sønn)|sønn av Ruben|Etterkommer av Ruben/i],
  ['simeon', /simeonitt|\bSimeons? (stamme|slekt|etterkommer|sønn|stammehøvding)|sønn av Simeon|stammehøvding for Simeon/i],
  ['zebulun', /sebulonitt|\bSebulons? ?-?(stamme|slekt)|sønn av Sebulon/i],
  ['issachar', /\b(J?issakars?) ?-?(stamme|slekt|etterkommer)|sønn av J?issakar/i],
  ['dan', /\bdanitt|\bDans? ?-?stamme|sønn av Dan\b|fra Dan\b/i],
  ['gad', /gaditt|\bGads? ?-?stamme|sønn av Gad\b/i],
  ['asher', /asjeritt|\bA(sj|s)ers? ?-?(stamme|slekt|etterkommer)|sønn av As(j)?er\b|Etterkommer av Asjer/i],
  ['naphtali', /naftalitt|\bNaftalis? ?-?(stamme|slekt)|sønn av Naftali/i],
  ['ephraim', /efraimitt|\bEfraims? ?-?(stamme|slekt|etterkommer)|Etterkom\w+ av Efraim/i],
  ['manasseh', /manassitt|\bManasses? ?-?(stamme|halve stamme|slekt)|Etterkommer av Manasse|fra Manasse/i],
  ['benjamin', /benjaminitt|\bB[ie]njamins? ?-?(stamme|slekt|etterkommer)|Etterkommere? av B[ie]njamin|sønn av Benjamin/i],
  ['judah', /\bJudas? ?-?(stamme|slekt|slektstavle|etterkommer)|Etterkommere? av Juda\b|i Juda-/i],
];

/** The first rule a person's verses fit decides. */
const RULES: Rule[] = [
  { at: [[15, 10, 18, 43]], hold: ['rain'], verse: [15, 10, 9] },
  { at: [[16, 3, 1, 32]], hold: ['trowel', 'trowel', 'stone', 'gate'] },
  { at: [[4, 13, 4, 15]], hold: ['grapes'], verse: [4, 13, 23] },
  { at: [[4, 34, 18, 28]], hold: ['measuring-line'] },
  { at: [[11, 4, 2, 6]], hold: ['pen', 'scroll'] },
  { at: [[11, 4, 8, 19]], hold: ['bread', 'produce', 'sheaf', 'cow'], verse: [11, 4, 7] },
  { at: [[17, 1, 10, 10], [17, 2, 21, 21], [17, 7, 9, 9]], hold: ['cup'], verse: [17, 1, 7], wear: { body: 'mantle', head: ['short', 'band'] } },
  { at: [[17, 1, 14, 16]], hold: ['scroll'], verse: [17, 1, 13], wear: { body: 'mantle', head: ['locks', 'beard-curled', 'tall-hat'] } },
  { at: [[17, 9, 7, 9]], hold: ['lots'], verse: [17, 9, 24], wear: { body: 'mantle', head: ['locks', 'beard-pointed', 'tall-hat'] } },
  { at: [[14, 17, 7, 8]], hold: ['open-scroll'], verse: [14, 17, 9] },
  { at: [[14, 31, 12, 15]], hold: ['produce', 'sheaf', 'chest'] },
  { at: [[14, 29, 12, 14]], hold: ['jar', 'lampstand'], verse: [14, 29, 16] },
  { at: [[13, 15, 19, 19], [13, 16, 5, 5]], hold: ['cymbals', 'harp'] },
  { at: [[13, 15, 20, 22]], hold: ['harp'] },
  { at: [[13, 15, 24, 24], [13, 16, 6, 6]], hold: ['trumpet'], wear: { body: 'linen', head: ['beard-full', 'cap'] } },
  { at: [[13, 25, 2, 31]], hold: ['harp', 'cymbals', 'harp'], verse: [13, 25, 6] },
  { at: [[13, 24, 7, 18]], hold: ['lots', 'censer'], verse: [13, 24, 5], wear: { body: 'linen', head: ['beard-full', 'cap'] } },
  { at: [[13, 26, 1, 19], [13, 9, 17, 27], [16, 11, 19, 19], [15, 2, 42, 42], [16, 7, 45, 45], [16, 12, 25, 25]], hold: ['keys', 'gate', 'great-key'], verse: [13, 9, 27] },
  { at: [[13, 26, 20, 32]], hold: ['chest'] },
  { at: [[13, 9, 31, 32]], hold: ['bread', 'showbread'] },
  { at: [[13, 27, 2, 15]], hold: ['sword-shield', 'sword', 'spear-shield'], wear: { body: 'scales', head: ['beard-full', 'helmet'] } },
  { at: [[10, 23, 8, 39], [13, 11, 10, 47], [13, 27, 5, 15], [10, 21, 15, 22]], hold: ['spear', 'spear-shield', 'sword-shield', 'sword', 'shield'], wear: { body: 'scales', head: ['beard-short', 'helmet'] } },
  { at: [[13, 12, 3, 8]], hold: ['bow', 'sling'], verse: [13, 12, 2], wear: { head: ['curly', 'beard-short', 'band'] } },
  { at: [[13, 12, 10, 14]], hold: ['spear-shield', 'lion', 'deer'], verse: [13, 12, 9], wear: { body: 'scales', head: ['locks', 'beard-full', 'band'] } },
  { at: [[13, 12, 19, 21]], hold: ['sword-shield', 'spear-shield'], wear: { body: 'scales', head: ['beard-full', 'helmet'] } },
  { at: [[16, 8, 4, 7]], hold: ['open-scroll'] },
  { at: [[16, 12, 35, 35], [16, 12, 41, 42]], hold: ['trumpet'], verse: [16, 12, 35] },
  { at: [[16, 12, 36, 36]], hold: ['harp', 'cymbals'] },
  { at: [[16, 12, 31, 34]], hold: ['harp', 'staff'], verse: [16, 12, 31] },
  { at: [[16, 10, 2, 28]], hold: ['seal'], verse: [16, 10, 1] },
  { at: [[15, 2, 43, 54], [16, 7, 46, 56]], hold: ['jar', 'firewood', 'jar'] },
  { at: [[15, 2, 2, 35], [15, 2, 55, 60], [16, 7, 7, 38], [16, 7, 57, 62], [15, 8, 1, 20]], hold: ['bundle', 'donkey', 'camel', 'bundle'], verse: [15, 2, 67] },
  { at: [[15, 2, 36, 39], [15, 2, 61, 61], [16, 7, 39, 42], [16, 7, 63, 63], [16, 12, 1, 21], [13, 9, 10, 13], [16, 11, 10, 14]], hold: ['censer', 'trumpet', 'showbread', 'censer'], verse: [5, 33, 10], wear: { body: 'linen', head: ['beard-full', 'cap'] } },
  { at: [[16, 11, 3, 24], [13, 9, 3, 16]], hold: ['gate', 'keys', 'produce'], verse: [16, 11, 1] },
  { at: [[44, 6, 5, 5]], hold: ['bread'], verse: [44, 6, 2] },
  { at: [[44, 13, 1, 1]], hold: ['open-hand'], verse: [44, 13, 3] },
  { at: [[44, 20, 4, 4]], hold: ['staff', 'ship', 'bundle'] },
  { at: [[45, 16, 3, 23], [51, 4, 9, 17], [55, 4, 10, 21], [55, 1, 15, 16], [46, 16, 17, 17], [57, 1, 2, 24], [56, 3, 12, 13], [50, 4, 2, 3], [46, 1, 11, 11]], hold: ['letter'] },
  { at: [[1, 5, 3, 32], [1, 11, 10, 26]], hold: ['tree-rings'] },
  { at: [[1, 4, 17, 22]], hold: ['gate', 'tent'] },
  { at: [[1, 10, 2, 5], [13, 1, 5, 7]], hold: ['ship'], verse: [1, 10, 5] },
  { at: [[1, 10, 13, 14], [13, 1, 11, 12]], hold: ['lotus'], verse: [1, 10, 13], wear: { body: 'egypt', head: ['wig'] } },
  { at: [[1, 10, 15, 19], [13, 1, 13, 16]], hold: ['gate'], verse: [1, 10, 19] },
  { at: [[1, 10, 6, 12], [13, 1, 8, 10]], hold: ['gold-bar', 'censer'], verse: [26, 27, 22], wear: { skin: 5 } },
  { at: [[1, 10, 26, 30], [13, 1, 20, 23]], hold: ['gold-bar', 'tent'], verse: [1, 10, 30] },
  { at: [[1, 10, 21, 25], [13, 1, 17, 19]], hold: ['tent'], verse: [1, 9, 27] },
  { at: [[1, 25, 2, 4], [13, 1, 32, 33]], hold: ['camel'], verse: [23, 60, 6] },
  { at: [[1, 25, 13, 15], [13, 1, 29, 31]], hold: ['tent', 'bow'], verse: [1, 25, 16] },
  { at: [[1, 22, 20, 24]], hold: ['flock'], verse: [1, 29, 9] },
  { at: [[1, 36, 31, 39], [13, 1, 43, 50]], hold: ['sceptre', 'sword'], wear: { body: 'royal', head: ['locks', 'beard-full', 'crown'] } },
  { at: [[1, 36, 20, 30], [13, 1, 38, 42]], hold: ['cave', 'donkey', 'crook'], verse: [1, 36, 20] },
  { at: [[1, 36, 1, 19], [1, 36, 40, 43], [13, 1, 35, 37], [13, 1, 51, 54]], hold: ['sword', 'spear', 'bow'], verse: [1, 27, 40] },
  { at: [[13, 2, 55, 55]], hold: ['pen'] },
  { at: [[13, 4, 14, 14]], hold: ['tools'] },
  { at: [[13, 4, 21, 21]], hold: ['linen-cloth'] },
  { at: [[13, 4, 22, 23]], hold: ['jar'], verse: [13, 4, 23] },
  { at: [[13, 4, 34, 41]], hold: ['flock'], verse: [13, 4, 39] },
  { at: [[13, 8, 39, 40]], hold: ['bow'], verse: [13, 8, 40] },
  { at: [[10, 3, 2, 5], [10, 5, 14, 16], [13, 3, 1, 9], [13, 14, 4, 7]], hold: ['donkey', 'banner-judah', 'flock@10.13.23'], verse: [10, 13, 29], wear: { head: ['curly', 'beard-short', 'circlet'] } },
  { at: [[13, 3, 10, 24]], hold: ['sapling', 'sceptre@1.49.10', 'banner-judah'], verse: [23, 11, 1], wear: { head: ['locks', 'beard-full', 'circlet'] } },
  { at: [[40, 1, 2, 16], [42, 3, 23, 38]], hold: ['sapling'], verse: [23, 11, 1] },
];

const LEVITE_CLAN: [RegExp, string[], Verse][] = [
  [/kehat|kahat|korah/i, ['covenant-ark', 'showbread', 'lampstand'], [4, 3, 31]],
  [/gersjon|gersjom/i, ['tent-cloth', 'embroidery'], [4, 3, 25]],
  [/merari/i, ['plank', 'pillar'], [4, 3, 36]],
];

// ── The id decides what nothing else does ──

/** A number from 0 to 1 that is the same every time. */
function chance(id: string, salt: string): number {
  let h = 2166136261;
  for (const ch of `${salt}:${id}`) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const pick = <T>(list: readonly T[], id: string, salt: string): T => list[Math.floor(chance(id, salt) * list.length)]!;

/** The cloth behind each book, as lightness and hue: a robe must not disappear into it. */
const dark = (book: number) => !(book >= 40 && book <= 44);
const TOO_NEAR: [number, number, string[]][] = [
  [1, 5, ['green', 'teal']],
  [6, 17, ['brown', 'saffron', 'rust']],
  [18, 22, ['red', 'rust']],
  [23, 39, ['blue', 'purple', 'black']],
  [40, 44, ['saffron', 'sand', 'rust']],
  [45, 56, ['teal', 'blue']],
  [57, 65, ['purple', 'red']],
  [66, 66, ['blue', 'purple', 'black']],
];
const nearTo = (book: number) => TOO_NEAR.find(([from, to]) => book >= from && book <= to)?.[2] ?? [];

const PLAIN = ['wool', 'sand', 'brown', 'rust', 'green', 'blue', 'grey', 'linen', 'red', 'teal', 'saffron'];
const WOMEN = ['rose', 'blue', 'teal', 'rust', 'purple', 'saffron', 'green', 'red', 'wool'];

const SCENE: Record<string, string> = {
  creation: 'garden', patriarchs: 'tents', exodus: 'sinai', conquest: 'city-wall', judges: 'hills',
  'united-kingdom': 'jerusalem', 'divided-kingdom': 'two-cities', exile: 'ziggurat', return: 'rebuilding',
  intertestamental: 'greek-temple', jesus: 'lake', 'early-church': 'arches',
};

/** What a title says about whether this is a woman or a man, before anything else is asked. */
const HER = /\b(datter(?! av kong)|hustru|kone|husfrue|dronning|kvinnen?|profetinne|enken|søster|medhustru|trellkvinne|medkone|jordmor|prinsesse|stammor|stammoder|svigermor|bestemoren|svigerdatter|tjenestepike|vertinne|matriark|heltinnen|frue|kvinnelig)\b|^(\S+ ){0,3}(mor|datter) (til|av)\b|\bmor$/i;
const HIM = /\b(far|farfar|bestefar|svigerfar|fosterfar|stamfar|sønn|sønnesønn|bror|konge|kongen|farao|høvding|levitt|prest|hærfører|ektemann|mann|første mann|andre mann|fogd|etnark|tetrark|kriger|helt|portvakt|fyrste|fyrsten|brødre)\b/i;
/** Those the title does not tell, or tells wrongly. */
const SURELY: Record<string, 'woman' | 'man'> = {
  andronikos: 'man', filologos: 'man', karsjena: 'man', kusa: 'man', lappidot: 'man', sjimeat: 'man', tobias: 'man', vaisata: 'man', sjuah: 'man', mesjillemit: 'man', hassobeba: 'man', aristobulus: 'man', epainetos: 'man', stakys: 'man', 'kilab-daniel': 'man', 'sjobab-son-av-batseba': 'man',
  junia: 'woman', evodia: 'woman', syntyke: 'woman', persis: 'woman', tryfena: 'woman', tryfosa: 'woman', apfia: 'woman', kloe: 'woman', claudia: 'woman', sjeera: 'woman', 'kvinnen-grepet-i-hor': 'woman', 'den-utvalgte-frue': 'woman', 'hodias-hustru': 'woman',
};
const DROVE_AWAY = /(sendte bort|skilte seg fra|hadde tatt|som tok|giftet seg med|gift med|forlot sin)/i;

export interface Context {
  /** Ids that stand as somebody's mother, or as the wife of a man. */
  mothers: Set<string>;
  fathers: Set<string>;
  wives: Set<string>;
  /** The book whose colour the picture has. */
  bookOf: (p: Person) => number;
}

export function isWoman(p: Person, ctx: Context): boolean {
  if (SURELY[p.id]) return SURELY[p.id] === 'woman';
  const { title } = p;
  if (DROVE_AWAY.test(title)) return false;
  const her = title.search(HER);
  const him = title.search(HIM);
  // «Far til dronning …» is a man and «Davids hustru og Adonjas mor» a woman: the word that comes first counts.
  if (her >= 0 || him >= 0) return her >= 0 && (him < 0 || her < him);
  if (ctx.mothers.has(p.id)) return true;
  if (ctx.fathers.has(p.id)) return false;
  if (/matriark|dronning|prinsesse|hustru|kvinne/i.test((p.roles ?? []).join(' '))) return true;
  if (ctx.wives.has(p.id)) return true;
  const text = ` ${p.summary ?? ''} `;
  const she = (text.match(/\b(hun|henne|hennes)\b/gi) ?? []).length;
  const he = (text.match(/\b(han|ham|hans)\b/gi) ?? []).length;
  return she > he + 1;
}

export function tribeOf(p: Person): Tribe | null {
  for (const [tribe, ranges] of TRIBE_AT) if (firstIn(p, ranges)) return tribe;
  for (const text of [p.title, (p.roles ?? []).join(' '), p.summary ?? '']) {
    for (const [tribe, words] of TRIBE_WORDS) if (words.test(text)) return tribe;
  }
  return null;
}

function firstIn(p: Person, ranges: Range[]): Verse | null {
  for (const ref of p.references ?? []) {
    for (const [book, chapter, from, to] of ranges) {
      if (ref.bookId === book && ref.chapterId === chapter && ref.verseId >= from && ref.verseId <= to) return [book, chapter, ref.verseId];
    }
  }
  return null;
}

const PEOPLE_AT: [string, Range[]][] = [
  ['desert', [[1, 36, 1, 43], [1, 25, 2, 15], [4, 31, 8, 8]]],
  ['mesopotamia', [[24, 39, 3, 13], [12, 19, 37, 37]]],
  ['persia', [[17, 1, 10, 16], [17, 9, 7, 9]]],
];

/** Where they were from, when they were not from Israel. */
function peopleOf(text: string, era: string): string | null {
  const of = (re: RegExp) => re.test(text);
  if (of(/etiop|kusjitt|Kusjs konge|Etiopia/i)) return 'cush';
  if (of(/farao|egypt(isk|er|s)|Misrajim/i) && !of(/erobrer av Egypt|trollmann/i)) return 'egypt';
  if (of(/persisk|perserkong|Persia|medisk|kong Ahasv/i)) return 'persia';
  if (of(/assyri(sk|as|ens)|nybabylonsk|babylonsk (konge|hoff|offiser|embets)|Babylons (konge|livvakt|siste)|Babels høvding|Sinear|Kongen av Elam|Gojim|Ellasar|Sanherib/i)) return 'mesopotamia';
  if (of(/filist(er|isk)|Gats konge|gattitt|Rafa-|refaim|Abimeleks? venn/i) && !of(/beseirer/i)) return 'philistia';
  if (of(/seleukid|syrisk tronraner|gresk|makedon|kappadok/i)) return 'greece';
  if (of(/romersk|romerrik|centurion|prokonsul|tribun|keiser|landshøvding over Judea|i Rom[ae]?\b/i)) return 'rome';
  if (of(/midjan|edomitt|Edom|arab|amalek|ismael|moabitt|Moabs|ammonitt|Ammons|horitt|Se'ir|nabate/i)) return 'desert';
  if (of(/arameisk|arameer|Arams|Hamat|Soba|Tyros|sidonier|kanaane|hetitt|hevitt|amoritt|jebusitt/i)) return 'canaan';
  if (era === 'early-church' && of(/Roma|Korint|Filippi|Kolossæ|Tessalonika|Efesos|Athen|Berøa|Akaia|Makedonia/i)) return 'greece';
  return null;
}

function dress(p: Person, ctx: Context, text: string): { clothes: Clothes; who: string } {
  const { id } = p;
  const woman = isWoman(p, ctx);
  const head = `${p.title} ${(p.roles ?? []).join(' ')}`;
  const people = peopleOf(head, p.era) ?? PEOPLE_AT.find(([, ranges]) => firstIn(p, ranges))?.[0] ?? null;
  const is = (re: RegExp) => re.test(head);
  const old = /gammel|eldste|bestefar|stamfar|oldefar|forfader|farfar|patriark|bestemor/i.test(head) || ctx.fathers.has(id);
  const book = ctx.bookOf(p);
  const allowed = (list: string[]) => list.filter((c) => !nearTo(book).includes(c));

  let skin = pick([1, 2, 2, 2, 2, 3, 3], id, 'skin');
  if (people === 'cush') skin = 5;
  else if (people === 'egypt' || people === 'desert') skin = pick([3, 3, 4], id, 'skin');
  else if (people === 'rome' || people === 'greece') skin = pick([1, 1, 2], id, 'skin');
  const hair = old ? pick([4, 4, 5, 2, 1], id, 'hair') : pick([1, 1, 1, 2, 2, 3], id, 'hair');

  const colours = allowed(woman ? WOMEN : PLAIN);
  const robe = pick(colours, id, 'robe');
  const others = [...new Set([...allowed(PLAIN), 'wool', 'saffron', 'red', 'blue', 'purple'])].filter((c) => c !== robe);
  const cloth = pick(others, id, 'cloth');
  const made = (body: string, on: string[], more: Partial<Clothes> = {}) => ({ clothes: { skin, hair, robe, cloth, body, head: on, ...more } });

  if (woman) {
    if (is(/dronning|prinsesse|kongs?mor|kongemor|konge.*hustru|mor til kong|hustru til Herodes/i)) return { ...made('dress', [pick(['long', 'bun', 'braids'], id, 'hat'), 'circlet'], { robe: dark(book) ? 'purple' : 'red' }), who: 'queen' };
    if (people === 'egypt') return { ...made('egypt', ['wig', 'circlet'], { robe: 'linen' }), who: 'woman' };
    if (people === 'rome' || people === 'greece' || p.era === 'early-church') return { ...made('dress', pick([['bun'], ['braids', 'band'], ['shawl'], ['veil']], id, 'hat')), who: 'woman' };
    return { ...made('dress', pick([['veil'], ['veil'], ['shawl'], ['shawl'], ['braids', 'band'], ['long', 'band']], id, 'hat')), who: old ? 'mother' : 'woman' };
  }

  const beard = pick(['beard-full', 'beard-full', 'beard-short', 'beard-pointed', old ? 'beard-long' : 'beard-full'], id, 'beard');
  const crowned = (p.roles ?? []).some((r) => /^(konge|farao|keiser|hersker|tetrark|etnark|selvutnevnt konge)\b|(stor|små)konge$/i.test(r));
  const titled = /^(\S+ ){0,4}?(konge|kongen|storkonge|småkonge|farao|keiser|tetrark|etnark|hersker)( (av|i|over|fra|som|med|på|nevnt|og|drept|etter)\b|$|,)/i.test(p.title);
  const king = (crowned || titled) && !/^(far|mor|sønn|bror|farfar|etterkommer|forfader|ledd|venn|tjener|gjeter|gudfryktig vert)\b/i.test(p.title);

  if (king) {
    if (people === 'egypt') return { ...made('egypt', ['nemes'], { robe: 'linen' }), who: 'king' };
    if (people === 'cush') return { ...made('egypt', ['nemes'], { robe: 'linen' }), who: 'king' };
    if (people === 'mesopotamia') return { ...made('fringe', ['locks', 'beard-curled', 'tall-hat'], { hair: 1 }), who: 'king' };
    if (people === 'persia') return { ...made('mantle', ['locks', 'beard-curled', 'persian-crown'], { hair: 1 }), who: 'king' };
    if (people === 'greece') return { ...made('drape', ['curly', 'band'], { cloth: dark(book) ? 'purple' : 'red' }), who: 'king' };
    if (people === 'rome') return { ...made('drape', ['short', 'laurel'], { robe: 'linen', cloth: 'purple' }), who: 'king' };
    return { ...made('royal', [pick(['locks', 'curly', 'short'], id, 'hat'), people ? 'beard-curled' : beard, 'crown']), who: 'king' };
  }
  if (is(/øverste ?prest|ypperste ?prest/i)) return { ...made('ephod', [beard, 'gold-plate'], { robe: 'linen', cloth: 'blue' }), who: 'high-priest' };
  if (is(/\bprest|prestelig|presteslekt/i) && p.era !== 'patriarchs') return { ...made('linen', [beard, 'cap'], { robe: pick(['blue', 'red', 'green', 'purple', 'saffron'], id, 'robe') }), who: 'priest' };
  if (people === 'egypt') return { ...made('egypt', [pick(['wig', 'bald', 'wig'], id, 'hat')], { robe: 'linen' }), who: 'man' };
  if (people === 'rome' && is(/kriger|offiser|centurion|tribun|kommandant/i)) return { ...made('roman', ['roman-helmet'], { cloth: 'red', robe: 'wool' }), who: 'soldier' };
  if (people === 'philistia') return { ...made('scales', [beard, 'feathers']), who: 'soldier' };
  if (is(/kriger|hærfører|helt|våpenbærer|krigshær|hæravdeling|stridsmann/i)) return { ...made('scales', [people === 'mesopotamia' ? 'beard-curled' : beard, 'helmet']), who: 'soldier' };
  if (people === 'mesopotamia') return { ...made('fringe', ['beard-curled', 'tall-hat'], { hair: 1 }), who: 'official' };
  if (people === 'persia') return { ...made('mantle', ['short', 'beard-curled', 'tall-hat'], { hair: 1 }), who: 'official' };
  if (is(/profet|seer\b|seeren/i)) return { ...made(pick(['mantle', 'hair', 'mantle'], id, 'body'), pick([['locks', 'beard-full'], [beard, 'hood'], ['locks', 'beard-long'], [beard, 'turban']], id, 'hat')), who: 'prophet' };
  if (people === 'greece' || people === 'rome') return { ...made('drape', pick([['short', 'beard-short'], ['curly'], ['short'], ['curly', 'beard-short'], ['bald', 'beard-short']], id, 'hat')), who: 'man' };
  if (p.era === 'early-church' || p.era === 'jesus') return { ...made(pick(['drape', 'tunic', 'drape'], id, 'body'), pick([['short', beard], ['curly', beard], ['locks', beard], [beard, 'turban'], [beard, 'headcloth']], id, 'hat')), who: 'man' };
  const wearing = p.era === 'patriarchs' || people === 'desert' ? pick([[beard, 'headcloth'], [beard, 'headcloth'], [beard, 'turban'], ['locks', beard], ['curly', beard], [beard, 'band']], id, 'hat')
    : pick([[beard, 'turban'], [beard, 'turban'], [beard, 'headcloth'], ['short', beard], ['curly', beard], ['locks', beard], [beard, 'band']], id, 'hat');
  return { ...made(pick(['tunic', 'mantle', 'tunic', 'drape'], id, 'body'), wearing), who: is(/skriver|vismann|rådgiver/i) ? 'scribe' : is(/dommer/i) ? 'judge' : is(/tjener/i) ? 'servant' : is(/sanger|musiker/i) ? 'singer' : 'man' };
}

/** When no passage says more: what someone like this, then, would hold. */
const BY_WHO: Record<string, string[]> = {
  king: ['sceptre', 'sword', 'sceptre'], queen: ['crown-in-hand', 'cup', 'purple-cloth'], 'high-priest': ['oil-horn', 'censer'], priest: ['censer', 'trumpet', 'showbread'],
  soldier: ['spear-shield', 'sword-shield', 'spear', 'sword', 'shield'], official: ['scroll', 'seal', 'cup'], prophet: ['scroll', 'staff', 'open-scroll'], scribe: ['pen', 'scroll', 'open-scroll'],
  judge: ['staff', 'gate'], servant: ['jar', 'cup', 'bread'], singer: ['harp', 'cymbals'], mother: ['baby', 'bread', 'jar'], woman: ['jar', 'lamp', 'bread', 'sheaf'],
};
const BY_ERA: Record<string, string[]> = {
  creation: ['spade', 'sheaf'], patriarchs: ['tent', 'crook', 'staff', 'well'], exodus: ['staff', 'manna', 'tent'], conquest: ['staff', 'produce'], judges: ['sickle', 'sheaf', 'produce'],
  'united-kingdom': ['lamp', 'sheaf', 'seal'], 'divided-kingdom': ['lamp', 'jar', 'produce'], exile: ['bundle', 'staff'], return: ['trowel', 'bundle'], intertestamental: ['scroll', 'coins', 'lamp'],
  jesus: ['fish', 'bread', 'lamp'], 'early-church': ['letter', 'lamp', 'bread'],
};

export interface Picture { skin: number; hair: number; robe: string; cloth: string; scene: string; body: string; head: string[]; front: string[]; verse: Verse | null }

export function pictureByRule(p: Person, ctx: Context): Picture {
  const { id } = p;
  const { clothes, who } = dress(p, ctx, '');
  const scene = SCENE[p.era] ?? 'hills';
  const drawn = (thing: string, verse: Verse | null, wear?: Partial<Clothes>): Picture => {
    const c = who === 'king' || who === 'queen' || who === 'woman' || who === 'mother' ? clothes : { ...clothes, ...wear };
    return { skin: c.skin, hair: c.hair, robe: c.robe, cloth: c.cloth, scene, body: c.body, head: c.head, front: [thing], verse };
  };

  for (const rule of RULES) {
    const own = firstIn(p, rule.at);
    if (!own) continue;
    if ((who === 'king' || who === 'high-priest') && !rule.wear) break;
    // «flock@10.13.23»: this thing has a verse of its own. The banners always have theirs.
    const [thing, at] = pick(rule.hold, id, 'hold').split('@') as [string, string?];
    const verse = thing.startsWith('banner-') ? BANNER : at ? (at.split('.').map(Number) as Verse) : (rule.verse ?? own);
    return drawn(thing, verse, rule.wear);
  }

  const text = `${p.title} ${(p.roles ?? []).join(' ')} ${p.summary ?? ''}`;
  if (/levitt|kehat|kahat|gersjon|merari/i.test(text) && who !== 'king') {
    for (const [clan, hold, verse] of LEVITE_CLAN) if (clan.test(text)) return drawn(pick(hold, id, 'hold'), verse);
  }
  if (/portvakt|portvokt|dørvokt|tempelvakt|tempelvokter/i.test(text)) return drawn(pick(['keys', 'gate'], id, 'hold'), [13, 9, 27]);
  if (/sanger|musiker|lovsang/i.test(`${p.title} ${(p.roles ?? []).join(' ')}`)) return drawn(pick(['harp', 'cymbals'], id, 'hold'), [13, 25, 6]);
  if (/levitt/i.test(`${p.title} ${(p.roles ?? []).join(' ')}`)) return drawn(pick(['censer', 'covenant-ark', 'open-scroll', 'produce'], id, 'hold'), [5, 33, 10]);

  const tribe = tribeOf(p);
  if (tribe && (who === 'man' || who === 'scribe' || who === 'servant' || who === 'judge' || who === 'soldier')) {
    const sign = pick(TRIBE_SIGN[tribe], id, 'sign');
    return chance(id, 'banner') < 0.5 ? drawn(`banner-${tribe}`, BANNER) : drawn(sign[0], sign[1]);
  }
  if (BY_WHO[who]) return drawn(pick(BY_WHO[who]!, id, 'hold'), null);
  return drawn(pick(BY_ERA[p.era] ?? ['lamp'], id, 'hold'), null);
}
