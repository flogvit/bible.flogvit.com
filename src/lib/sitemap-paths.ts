// Stiene sitemapene består av — ÉN kilde, og formatet er RÅTT (udekodet).
//
// Tidligere gikk stiene en runde gjennom public/sitemap.xml: generatoren skrev
// dem `encodeURI`-et, seo.ts leste dem tilbake med et regex og kodet dem på
// nytt ved utsending. `%C3%B8` ble da `%25C3%25B8`, og alle 95 kapitlene i de
// fire bøkene med ø/å (`åp`, `1krøn`, `2krøn`, `høys`) svarte 404 i alle åtte
// sitemaps (GitHub #42). Det var usynlig fordi `encodeURI` er idempotent for
// rene ASCII-stier — 62 av 66 bøker overlevde den doble kodingen uendret.
//
// Derfor: stiene finnes bare i én representasjon (rå, med ø og å som seg selv),
// og kodingen skjer på ETT sted — der URL-en skrives ut i seo.ts.
import { ERAS } from './lifetimes.ts';
import { booksData, getBookInfoBySlug } from './books-data.ts';
import { toUrlSlug } from './url-utils.ts';
import { getAllReadingTexts, getBibleEditions, getReadingTextContentLanguages, getStudyAddresses } from './bible.ts';
import { HOW_ARE_YOU_LOCALES, HOW_ARE_YOU_PATH } from './how-are-you.ts';
import { LOCALES, type Locale } from './i18n.ts';
import { localesWithContent, localeToContentLanguage } from './lang.ts';
import { ROLE_KEYS, STORY_PARTS } from './study-lists.ts';
import { SUBJECTS } from './confessions.ts';
import { CONFESSIONS_LOCALES, CONFESSIONS_PATH, SIDE_BY_SIDE_PATH, subjectPath } from './confessions-path.ts';
import { WORDS_PATH } from './words-path.ts';
import { INSIDE_PATH } from './inside-path.ts';
import { BOOK_ROAD_PATH } from './book-road-path.ts';
import { JERUSALEM_PATH } from './jerusalem-path.ts';
import { INSIDE_PLACES } from './inside.ts';

/**
 * Sider utenom kapitlene. Uprefiksede — seo.ts legger på språket.
 *
 * Lista er håndholdt, og det er nettopp derfor `test/sitemap-coverage.test.ts`
 * finnes: den krysser rutetabellen mot denne lista og krever at HVER
 * parameterløse siderute er enten her eller eksplisitt unntatt med en grunn
 * (#47). En rute som ble registrert uten å komme hit var usynlig i drift —
 * ingen 404, ingen logglinje, bare en side søkemotorene bare fant hvis de
 * fulgte en intern lenke.
 */
export const STATIC_PATHS: readonly string[] = [
  '/',
  '/om',
  '/sok',
  '/tidslinje',
  // The timeline as a road to walk.
  '/tidslinje/vandring',
  '/paaskeuka',
  // And the road the book came, from the last stop of it (#623).
  BOOK_ROAD_PATH,
  // The places one walks into, room by room (#621).
  JERUSALEM_PATH,
  INSIDE_PATH,
  ...INSIDE_PLACES.map(({ slug }) => `${INSIDE_PATH}/${slug}`),
  '/tidslinje/samtidige',
  ...ERAS.map(({ id }) => `/tidslinje/samtidige/${id}`),
  '/profetier',
  '/personer',
  '/temaer',
  '/leseplan',
  '/bidra',
  // Studie- og oversiktssidene (#47). De sto i navigasjonens «Studier»- og
  // «Oversikt»-grupper ved siden av /temaer og /personer, som lå inne — det
  // var altså ingen beslutning om å holde dem ute, bare fem oppføringer som
  // aldri ble skrevet. Alle rendrer det samme innholdet på alle åtte språk
  // (tysk faller til engelsk, som er terminalt).
  '/historier',
  '/historier/kategori/kan-ses',
  '/tall',
  '/dager',
  '/paralleller',
  '/statistikk',
  // What it costs to keep things (#414).
  '/abonnement',
  // The large map (#422).
  '/kart',
  // Endringsloggen. Samme slag som /om og /tilgjengelighet: en fast,
  // offentlig side med ekte innhold på alle åtte språk, lenket fra bunnteksten.
  '/changes',
  // Den åpne manuskriptkatalogen (#15, del 2). LISTA står her; de enkelte
  // oppføringene gjør ikke — de kommer og går med review og tilbaketrekking,
  // og en sitemap full av adresser som forsvinner er verre enn ingen.
  '/manuskripter/katalog',
  '/manuskripter/katalog/leseplaner', // Reading plans (#571).
  '/tilgjengelighet',
  // Hvordan man kobler en KI-assistent til MCP-serveren (#157). Lenket fra
  // bunnteksten og fra /om, på alle åtte språk.
  '/mcp',
  // Utgavesidene (#30). De er ferdig oversatt til alle åtte språk med hreflang
  // og canonical, og beskriver akkurat det en ny leser søker etter. LISTA står
  // her; de enkelte utgavene kommer fra basen — se `editionPaths()`.
  '/oversettelser',
];

/**
 * Én adresse per utgave som HAR en infoside: radene i `bible_editions`, samme
 * kilde som `/oversettelser/:id` og lista på `/oversettelser` (#229).
 *
 * Den ble bygget av `IMPORTED_BIBLES`, og koden ruller ut før dataene: tre
 * grupper på rad sto i sitemapen fra kode-deployen og svarte 404 til
 * data-deployen kom — 48 adresser crawlerne hentet. Lista sier hva vi VIL
 * importere; bare basen vet hva som finnes.
 */
export async function editionPaths(): Promise<string[]> {
  return (await getBibleEditions()).map((e) => `/oversettelser/${e.id}`);
}

/**
 * The addresses that are not in all eight languages, with the languages they are
 * in (#77): the coming dates of the lectionary, which only Norwegian has, the
 * dictionary (#614) and «How are you?». The dates are read from the database, so a language that is
 * imported is there at once.
 * The themes, people and stories are in `studyPaths()`.
 * Every address that is not in the map is in all eight.
 */
export async function languageScopedPaths(): Promise<Map<string, readonly Locale[]>> {
  const today = new Date().toISOString().slice(0, 10);
  const languages = new Map<string, Set<string>>();
  for (const language of await getReadingTextContentLanguages()) {
    for (const { date } of await getAllReadingTexts(language)) {
      if (date >= today) languages.set(date, (languages.get(date) ?? new Set()).add(language));
    }
  }
  const words = (await getStudyAddresses()).filter(({ path }) => path.startsWith(`${WORDS_PATH}/`));
  return new Map<string, readonly Locale[]>([
    ...(words.length ? [[WORDS_PATH, localesWithContent(words.flatMap((w) => w.languages))] as const] : []),
    ...words.map((w) => [w.path, localesWithContent(w.languages)] as const),
    ...[...languages].map(([date, langs]) => [`/lesetekster/${date}`, localesWithContent([...langs])] as const),
    [HOW_ARE_YOU_PATH, HOW_ARE_YOU_LOCALES],
    [CONFESSIONS_PATH, CONFESSIONS_LOCALES],
    [SIDE_BY_SIDE_PATH, CONFESSIONS_LOCALES],
    ...SUBJECTS.map((subject) => [subjectPath(subject), CONFESSIONS_LOCALES] as const),
  ]);
}

/**
 * Every theme, person, story and confession, under the languages it is written in (#502). The page
 * answers in the other languages too, with the English text: that is a help for the
 * reader who comes there, and a copy for a search engine.
 */
export async function studyPaths(): Promise<Map<string, readonly Locale[]>> {
  return new Map((await getStudyAddresses()).map(({ path, languages }) => [path, LOCALES.filter((l) => languages.includes(localeToContentLanguage(l)))]));
}

/** Locale-ene en sti skal annonseres under. Uten språkakse: alle åtte. */
export function localesForPath(path: string, scoped: Map<string, readonly Locale[]>): readonly Locale[] {
  return scoped.get(path) ?? LOCALES;
}

/**
 * Every chapter, without the language and not encoded.
 *
 * Kapittel-slugene er de samme som canonical på lesesidene
 * (`toUrlSlug(short_name)`, altså norske slugs som `/1mos/1` og `/1krøn/1`) —
 * tidligere genererte vi fra `books.name` (engelsk, mellomrom→bindestrek), som
 * ga 237 URL-er appen ikke løste opp (#1).
 */
export function chapterPaths(): { path: string; bookId: number; chapter: number }[] {
  return booksData.flatMap((book) => {
    const slug = toUrlSlug(book.short_name);
    if (!getBookInfoBySlug(slug)) throw new Error(`Slug løses ikke opp av appen: ${slug}`);
    return Array.from({ length: book.chapters }, (_, i) => ({
      path: `/${slug}/${i + 1}`,
      bookId: book.id,
      chapter: i + 1,
    }));
  });
}

/** Alle stier i sitemapen, uprefikset og UDEKODET. */
export function sitemapPaths(): string[] {
  return [
    ...STATIC_PATHS,
    // The parts of the two longest lists (#343): the way to every person and story.
    ...ROLE_KEYS.map((role) => `/personer/rolle/${role}`),
    ...STORY_PARTS.map((part) => `/historier/kategori/${part.key}`),
    ...chapterPaths().map((c) => c.path),
  ];
}
