// The road the book came (#623, docs/claude/book-road.md): where the walk through time ends, another begins, from the
// stories by the fire to the text the reader has here. What is chosen by hand is in this file, with where each thing
// can be looked up. The words are dictionaries-road.ts, and those that only one language has are book-road-own.ts.

import { OWN_STOPS } from './book-road-own.ts';
import { isRead, type Passage } from './inside.ts';
import { currentIntlTag, langName, tEnum, type Locale, type Translator } from './i18n.ts';
import { verseRefLabel } from './verse-ref-label.ts';
import { place, readStops, standsAlone, type Place, type Stop } from './walk.ts';
import { readerOf, type Beat, type StopWords, type WalkPeriod } from './walk-words.ts';

/**
 * A line is as in walk-stops.ts: the stop, where the Bible tells of it, the picture, the sky, the land, and what else is
 * seen there. `*` is a picture of its own, in scene-pictures.json under `road`. What is under `#` is a part of the road,
 * and its `gate` has a word from the Bible that fits it. A stop is named as its story in public/js/tales/, where it has one:
 * some of them are told on the walk through time too.
 *
 * `=68` is the year, `~-604` one that is not certain, `=382..405` from one to another. `%nb,nn` is told in those
 * languages only. Their own first books come here, between what is the same for all. The land `home` is that of the
 * reader (HOME).
 */
const ROAD = `
# told
word 43.1.1 ~stars starry desert tents alone
gate 19.78.3 = starry desert tents
told-by-fire 5.6.7 * starry desert tents
first-written 2.17.14 * dusk desert sinai

# scrolls
gate 24.36.2 = morning city
scroll-burned 24.36.23-32 * evening city embers ~-604
silver-scrolls 4.6.24-26 * dusk hills ~-600
law-read 16.8.8 * morning city walls =-445
septuagint - * gold alexandria lighthouse ~-250
one-line-missing - * day cliffs ~-125
romans-written 45.16.22 * morning roman ships ~57
into-the-cave - * red cliffs caves dust =68

# by-hand
gate 55.4.13 = evening roman
scrap - * noon nile
sheets-bound - * day roman ~350
goths - * morning spruce
jerome - * night bethany roofs =382..405
monks - * fog abbey abbey =716
counted - * starry city =1008
stjorn - * dusk fjord fjord ~1310 %nb,nn

# printed
gate 19.147.15 = morning gables
press - * day gables ~1455
wartburg - * night spruce castle =1522
tyndale - * fog meadow ships =1526 %en
swedish-1526 - * morning lake church =1526 %sv
luther-1534 - * day gables =1534 %de
olivetan - * morning lake mountain =1535 %fr
gustav-vasa - * day gables =1541 %sv
agricola - * dusk lake church =1548 %fi
danish-1550 - * fog fjord ships =1550 %nb,nn
bear - * day gables =1569 %es
valera - * gold gables ships =1602 %es
king-james - * day meadow church =1611 %en
finnish-1642 - * morning lake church =1642 %fi
canstein - * morning gables =1710 %de
barefoot - * morning meadow =1800
segond - * day lake mountain =1880 %fr
norwegian-1904 - * morning fjord fjord =1904 %nb
nynorsk-1921 - * morning fjord fjord =1921 %nn

# with-you
gate 5.30.14 = evening home
stone-in-the-cave - * day cliffs caves =1947
open - * evening home =2026
many - * gold sea ships
told-again 19.78.4 * starry home
`;

/** What the country looks like where the reader is: where the road ends. */
const HOME: Record<Locale, string> = { nb: 'fjord', nn: 'fjord', sv: 'lake', fi: 'lake', en: 'meadow', de: 'spruce', fr: 'meadow', es: 'olives' };

export const ROAD_STOPS: Stop[] = readStops(ROAD);
/** The road as it is in one language. */
export const roadIn = (locale: Locale): Stop[] =>
  ROAD_STOPS.filter(({ only }) => !only || only.includes(locale)).map((stop) => (stop.land === 'home' ? { ...stop, land: HOME[locale] } : stop));

/** Verses a stop is about besides the one it stands with: the lines that were left out, and the verse in the strip. */
const ABOUT: Record<string, string> = { 'one-line-missing': '23.40.8', 'sheets-bound': '60.1.25' };
const BY_VERSE = ROAD_STOPS.flatMap((stop) => {
  const verse = ABOUT[stop.id] ? place(ABOUT[stop.id]!) : stop.verse;
  return verse && !stop.gate && stop.id !== 'word' ? [{ stop, verse }] : [];
});
/** The way in from what is read, a chapter or a story: the first stop that is about it. */
export const roadStopFrom = (passages: readonly Passage[]): Stop | null => BY_VERSE.find(({ verse }) => isRead(passages, verse))?.stop ?? null;

// ── The verse that comes along ──

const ISAIAH = place('23.40.8')!;
const PETER = place('60.1.25')!;
const HEBREW = 'יבש חציר נבל ציץ ודבר אלהינו יקום לעולם';
const LATIN = 'exsiccatum est faenum cecidit flos verbum autem Dei nostri stabit in aeternum';

/** What it is written on. What is told is in the `air`. */
export type WrittenOn = 'air' | 'leather' | 'papyrus' | 'parchment' | 'paper' | 'screen';
interface Written {
  on: WrittenOn;
  /** Each line with its language. `own` is the reader's edition. */
  lines: 'own' | [lang: string, text: string][];
  verse?: Place;
  /** What the reader should know of the letters: `road.with.*`. */
  with?: 'old' | 'capitals' | 'vowels';
  /** The year of the translation, where it is not that of the stop. */
  year?: number;
}

/**
 * Isaiah 40:8 in the letters and the languages of each time, from the stop that is named and on until the next. 1 Peter
 * 1:25 quotes it. These are the words of the editions named in docs/claude/book-road.md, not a copy of one manuscript.
 */
const WRITTEN: Record<string, Written> = {
  'told-by-fire': { on: 'air', lines: 'own' },
  'scroll-burned': { on: 'leather', lines: [['he', HEBREW]], with: 'old' },
  'law-read': { on: 'leather', lines: [['he', HEBREW]] },
  septuagint: { on: 'papyrus', lines: [['el', 'ἐξηράνθη ὁ χόρτος, καὶ τὸ ἄνθος ἐξέπεσε· τὸ δὲ ῥῆμα τοῦ θεοῦ ἡμῶν μένει εἰς τὸν αἰῶνα']] },
  'one-line-missing': { on: 'leather', lines: [['he', HEBREW]] },
  'romans-written': { on: 'papyrus', lines: [['el', 'τὸ δὲ ῥῆμα κυρίου μένει εἰς τὸν αἰῶνα']], verse: PETER },
  // Without spaces there is no place to break a line: on a small screen it is after «of the Lord».
  'sheets-bound': { on: 'parchment', lines: [['el', 'ΤΟΔΕΡΗΜΑΚΥΡΙΟΥ\u200bΜΕΝΕΙΕΙϹΤΟΝΑΙΩΝΑ']], verse: PETER, with: 'capitals' },
  jerome: { on: 'parchment', lines: [['la', LATIN]] },
  counted: { on: 'parchment', lines: [['he', 'יָבֵ֥שׁ חָצִ֖יר נָ֣בֵֽל צִ֑יץ וּדְבַר־אֱלֹהֵ֖ינוּ יָק֥וּם לְעוֹלָֽם']], with: 'vowels' },
  press: { on: 'paper', lines: [['la', LATIN]] },
  wartburg: { on: 'paper', lines: [['de', 'Das Heu verdorret, die Blume verwelket; aber das Wort unsers Gottes bleibet ewiglich.']], year: 1545 },
  tyndale: { on: 'paper', lines: [['en', 'but the worde of the LORde endureth ever']], verse: PETER, year: 1526 },
  'king-james': { on: 'paper', lines: [['en', 'The grass withereth, the flower fadeth: but the word of our God shall stand for ever.']], year: 1611 },
  bear: { on: 'paper', lines: [['es', 'La palabra del Dios nuestro permanece para siempre']], year: 1569 },
  'finnish-1642': { on: 'paper', lines: [['fi', 'Ruoho kuivettuu ja kukkanen lakastuu; mutta meidän Jumalamme sana pysyy ijankaikkisesti.']], year: 1776 },
  barefoot: { on: 'paper', lines: [['cy', 'Gwywa y gwelltyn, syrth y blodeuyn; ond gair ein Duw ni a saif byth.']] },
  segond: { on: 'paper', lines: [['fr', 'L’herbe sèche, la fleur tombe ; mais la parole de notre Dieu subsiste éternellement.']], year: 1910 },
  'norwegian-1904': { on: 'paper', lines: [['nb', 'Gresset blir tørt, blomsten visner; men vår Guds ord står fast til evig tid.']], year: 1930 },
  'nynorsk-1921': { on: 'paper', lines: [['nn', 'Graset visnar, blomen folnar, men ordet frå vår Gud stend æveleg.']], year: 1921 },
  'stone-in-the-cave': { on: 'leather', lines: [['he', HEBREW]] },
  open: { on: 'screen', lines: 'own' },
  many: { on: 'paper', lines: [['zh-Hant', '草必枯乾，花必凋殘，惟有我們神的話必永遠立定。'], ['hi', 'घास तो सूख जाती, और फूल मुर्झा जाता है; परन्तु हमारे परमेश्वर का वचन सदैव अटल रहेगा।']] },
  'told-again': { on: 'air', lines: 'own' },
};

/** What the strip over the road says at a stop, and what it is. */
export interface Thread extends Pick<Written, 'on' | 'with'> {
  lines: { lang?: string; text: string }[];
  says: string;
}

// ── Where it can be looked up ──

/**
 * Who says it, what the page is called, and where it is. `in` is for the languages that can read it. A long name has a
 * soft hyphen where a small screen can break it.
 */
export interface Source { who: string; what: string; url: string; in?: readonly Locale[] }
const NORWEGIAN: readonly Locale[] = ['nb', 'nn'];

export const ROAD_SOURCES: Record<string, Source[]> = {
  'first-written': [
    { who: 'Store norske leksikon', what: 'Mosebøkene', url: 'https://snl.no/Moseb%C3%B8kene', in: NORWEGIAN },
    { who: 'Konrad Schmid', what: 'Who Wrote the Torah?', url: 'https://www.ias.edu/ideas/2018/schmid-torah' },
  ],
  'silver-scrolls': [{ who: 'Israel Museum', what: 'Priestly Benediction on Amulets', url: 'https://artsandculture.google.com/asset/priestly-benediction-on-amulets/WgGs7fls-QiYdw' }],
  septuagint: [
    { who: 'Sefaria', what: 'Letter of Aristeas', url: 'https://www.sefaria.org/Letter_of_Aristeas?lang=en' },
    { who: 'Wikipedia', what: 'Septuagint', url: 'https://en.wikipedia.org/wiki/Septuagint' },
  ],
  'one-line-missing': [
    { who: 'Israel Museum', what: 'The Great Isaiah Scroll', url: 'https://artsandculture.google.com/story/discover-the-secrets-of-the-dead-sea-scrolls/mAVBYIU6bF6wDA?hl=en' },
    { who: 'Årstein Justnes', what: 'The Hand of the Corrector in 1QIsa a XXXIII 7 (Isa 40,7–8)', url: 'https://uia.brage.unit.no/uia-xmlui/handle/11250/2380350' },
    { who: 'Biblical Archaeology Society', what: 'Insertions in the Great Isaiah Scroll', url: 'https://library.biblicalarchaeology.org/department/biblical-views-insertions-in-the-great-isaiah-scroll/' },
  ],
  'into-the-cave': [{ who: 'Biblical Archaeology Society', what: 'Where Were the Dead Sea Scrolls Found and Who Put Them There?', url: 'https://www.biblicalarchaeology.org/daily/biblical-artifacts/dead-sea-scrolls/where-were-the-dead-sea-scrolls-found-and-who-put-them-there/' }],
  scrap: [{ who: 'John Rylands Library', what: 'St John Fragment', url: 'https://www.library.manchester.ac.uk/rylands/visit/visitor-information/explore/st-john-fragment' }],
  'sheets-bound': [
    { who: 'UB Leipzig', what: 'Codex Sinaiticus', url: 'https://www.ub.uni-leipzig.de/en/about-us/exhibitions/permanent-exhibition/codex-sinaiticus' },
    { who: 'New Advent', what: 'Athanasius, Letter 39 (367)', url: 'https://www.newadvent.org/fathers/2806039.htm' },
  ],
  goths: [
    { who: 'Uppsala universitet', what: 'Silverbibelns historia', url: 'https://www.uu.se/bibliotek/besoka-och-kontakta/utstallningar/silverbibeln/silverbibelns-historia-', in: ['sv', 'nb', 'nn'] },
    { who: 'Uppsala University', what: 'The history of Codex Argenteus', url: 'https://www.uu.se/en/library/visit-and-contact/exhibitions/codex-argenteus/the-history-of-codex-argenteus', in: ['en', 'fr', 'es', 'fi', 'de'] },
  ],
  jerome: [{ who: 'Christian History', what: 'Jerome Completes the Vulgate', url: 'https://christianhistoryinstitute.org/magazine/article/jerome-completes-vulgate' }],
  monks: [
    { who: 'Smarthistory', what: 'Codex Amiatinus', url: 'https://smarthistory.org/codex-amiatinus/' },
    { who: 'Church Times', what: 'Oldest Latin Bible to return to Britain', url: 'https://www.churchtimes.co.uk/articles/2017/8-december/news/uk/oldest-latin-bible-to-return-to-britain' },
  ],
  counted: [
    { who: 'Tyndale House', what: 'The Masoretic Text', url: 'https://tyndale.cam.ac.uk/explore/articles/the-masoretic-text/' },
    { who: 'Wikipedia', what: 'Leningrad Codex', url: 'https://en.wikipedia.org/wiki/Leningrad_Codex' },
  ],
  stjorn: [
    { who: 'Store norske leksikon', what: 'Stjórn', url: 'https://snl.no/Stj%C3%B3rn' },
    { who: 'lokalhistorie\u00adwiki.no', what: 'Bibelen', url: 'https://lokalhistoriewiki.no/wiki/Bibelen' },
  ],
  press: [
    { who: 'Library of Congress', what: 'The Gutenberg Bible', url: 'https://www.loc.gov/exhibits/bibles/interactives/gutenberg/index.html' },
    { who: 'The Morgan Library', what: 'Gutenberg Bible', url: 'https://www.themorgan.org/exhibitions/online/imperial-splendor/gutenberg-bible' },
  ],
  wartburg: [
    { who: 'Deutsche Bibel\u00adgesellschaft', what: 'Luther als Bibelübersetzer', url: 'https://www.die-bibel.de/bibeluebersetzungen/lutherbibel/die-geschichte-der-lutherbibel/luther-als-bibeluebersetzer' },
    { who: 'Lutheran Reformation', what: 'VDMA', url: 'https://lutheranreformation.org/?p=401' },
  ],
  tyndale: [
    { who: 'St Paul’s Cathedral', what: 'Tyndale’s New Testament', url: 'https://stpauls.co.uk/node/574' },
    { who: 'Cambridge University Library', what: 'The Bible in English', url: 'https://wwwe.lib.cam.ac.uk/CUL/exhibitions/KJV/bibleinen.html' },
  ],
  'king-james': [{ who: 'King’s College London', what: 'The King James Bible', url: 'https://kingscollections.org/exhibitions/specialcollections/bible/king-james-bible' }],
  'swedish-1526': [{ who: 'Svenska kyrkan', what: 'Nya testamentet på svenska 500 år', url: 'https://www.svenskakyrkan.se/ststaffan/nt1526-500ar' }],
  'gustav-vasa': [
    { who: 'Litteratur\u00adbanken', what: 'Biblia, Uppsala 1541', url: 'https://litteraturbanken.se/f%C3%B6rfattare/Anonym/titlar/BibliaGV/sida/20/faksimil' },
    { who: 'Svenska kyrkan', what: 'Nya testamentet på svenska 500 år', url: 'https://www.svenskakyrkan.se/ststaffan/nt1526-500ar' },
  ],
  olivetan: [{ who: 'Dict. historique de la Suisse', what: 'Olivétan', url: 'https://hls-dhs-dss.ch/fr/articles/011263' }],
  segond: [{ who: 'Dict. historique de la Suisse', what: 'Louis Segond', url: 'https://hls-dhs-dss.ch/fr/articles/011323' }],
  bear: [
    { who: 'Museum of the Bible', what: 'Bible of the Bear', url: 'https://collections.museumofthebible.org/artifacts/993-bible-of-the-bear-la-biblia-que-es-los-sacros-libros-del-vieio-y-nueuo-testamento' },
    { who: 'archive.org', what: 'La Biblia, 1569', url: 'https://archive.org/details/labibliaqveeslos00rein' },
  ],
  valera: [{ who: 'Universidad Pablo de Olavide', what: 'Cipriano de Valera', url: 'https://www.upo.es/lareformaensevilla/?p=250' }],
  agricola: [{ who: 'Doria', what: 'Se Wsi Testamenti', url: 'https://doria.fi/handle/10024/43367' }, { who: 'Turun yliopisto', what: 'Reformation in Finland', url: 'https://blogit.utu.fi/reformationfinland/?p=105' }],
  'finnish-1642': [{ who: 'Turun yliopisto', what: 'Reformation in Finland', url: 'https://blogit.utu.fi/reformationfinland/?p=105' }],
  'luther-1534': [{ who: 'Deutsche Bibel\u00adgesellschaft', what: 'Luther als Bibelübersetzer', url: 'https://www.die-bibel.de/bibeluebersetzungen/lutherbibel/die-geschichte-der-lutherbibel/luther-als-bibeluebersetzer' }],
  canstein: [{ who: 'evangelisch.de', what: 'Die Cansteinsche Bibelanstalt', url: 'https://www.evangelisch.de/inhalte/98664/26-02-2010' }],
  'danish-1550': [
    { who: 'lokalhistorie\u00adwiki.no', what: 'Bibelen', url: 'https://lokalhistoriewiki.no/wiki/Bibelen' },
    { who: 'Store norske leksikon', what: 'Bibeloversettelser', url: 'https://snl.no/bibeloversettelser' },
  ],
  'norwegian-1904': [{ who: 'Store norske leksikon', what: 'Det Norske Bibelselskap', url: 'https://snl.no/Det_Norske_Bibelselskap' }],
  'nynorsk-1921': [{ who: 'Store norske leksikon', what: 'Fyrebilsbibelen', url: 'https://snl.no/Fyrebilsbibelen' }],
  barefoot: [{ who: 'Bible Society', what: 'Our history', url: 'https://biblesociety.org.uk/about-us/our-history' }],
  'stone-in-the-cave': [{ who: 'Israel Antiquities Authority', what: 'Discovery and Publication', url: 'https://www.deadseascrolls.org.il/learn-about-the-scrolls/discovery-and-publication' }],
  open: [{ who: 'GitHub', what: 'free-bible', url: 'https://github.com/flogvit/free-bible' }],
  many: [
    { who: 'Wycliffe', what: 'Global Scripture Access', url: 'https://wycliffe.net/global-scripture-access' },
    { who: 'Wikipedia', what: 'List of Bible translations by language', url: 'https://en.wikipedia.org/wiki/List_of_Bible_translations_by_language' },
  ],
};
/** The timeline has these years. */
const ON_TIMELINE = ['scroll-burned', 'law-read', 'septuagint', 'romans-written'];

// ── The words ──

/** «Ca. 604 f.Kr.», «382–405 e.Kr.», and «1455»: after the year 1000 nobody asks which side of Christ it is. */
export function yearWords(t: Translator, { year, from, about }: NonNullable<Stop['dated']>): string {
  const number = `${from ? `${from}–` : ''}${Math.abs(year)}`;
  const said = year < 0 ? t('tl.bc', { year: number }) : year < 1000 ? t('tl.ad', { year: number }) : number;
  return about ? t('road.about', { year: said }) : said;
}

/** What begins and ends the road is the Bible's own words, as at a gate. */
const QUOTED = ['word', 'told-again'];

export async function roadWords(t: Translator, locale: Locale): Promise<{ stops: StopWords[]; periods: WalkPeriod[] }> {
  const its = roadIn(locale);
  const read = await readerOf([ISAIAH, ...its.flatMap(({ verse, told }) => [...(verse ? [verse] : []), ...told.filter((at) => at !== null)])]);
  const own = read(ISAIAH);
  const thread = (id: string): Thread | null => {
    const written = WRITTEN[id];
    if (!written) return null;
    const lines = written.lines === 'own' ? (own ? [{ ...own, text: standsAlone(own.text, own.lang) }] : []) : written.lines.map(([lang, text]) => ({ lang, text }));
    if (!lines.length) return null;
    const names = written.lines === 'own' ? (written.on === 'screen' && own?.lang ? [langName(t, own.lang)] : []) : written.lines.map(([lang]) => langName(t, lang.split('-')[0]!));
    const language = new Intl.ListFormat(currentIntlTag(), { type: 'conjunction' }).format(names);
    const { book, chapter, from } = written.verse ?? ISAIAH;
    const what = id === 'told-by-fire' ? t('road.along') : written.with ? t(`road.with.${written.with}`, { language }) : [language, written.year].filter(Boolean).join(', ');
    return { on: written.on, ...(written.with && { with: written.with }), lines, says: [verseRefLabel(book, chapter, from), what].filter(Boolean).join(' · ') };
  };
  const stops = its.flatMap((stop): StopWords[] => {
    const { id, gate, verse, dated } = stop;
    const words = OWN_STOPS[locale][id];
    // The first, the gates and the last are told with a verse, everything else in our own words.
    const isVerse = gate || QUOTED.includes(id);
    const quoted = verse && isVerse ? read(verse) : null;
    if (isVerse && !quoted) return [];
    const said = quoted ?? { text: words?.is ?? tEnum(t, 'road.is.', id) };
    const beats = stop.told.flatMap((at, i): Beat[] => {
      if (!at) return [{ verse: null, text: i ? '' : said.text }];
      const verseThere = read(at);
      return verseThere ? [{ verse: at, ...verseThere }] : [];
    });
    return [{
      ...stop, ...said, verse: quoted ? verse : null, elsewhere: null,
      title: gate ? tEnum(t, 'road.part.', id) : words?.title ?? tEnum(t, 'road.at.', id),
      when: gate ? tEnum(t, 'road.years.', id) : dated ? yearWords(t, dated) : tEnum(t, 'road.when.', id),
      year: dated?.year ?? null,
      beats: beats.length === stop.told.length ? beats : [],
      road: {
        thread: gate ? null : thread(id),
        tells: quoted ? null : verse,
        sources: (ROAD_SOURCES[id] ?? []).filter((source) => !source.in || source.in.includes(locale)),
        dated: ON_TIMELINE.includes(id),
      },
    }];
  });
  return { stops, periods: stops.flatMap(({ gate, id, title, when }) => (gate ? [{ id, name: title, years: when }] : [])) };
}
