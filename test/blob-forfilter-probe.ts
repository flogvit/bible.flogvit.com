// Måleprogrammet for `blob-forfilter.test.ts` (#110).
//
// Et EGET PROGRAM av samme grunn som `mapping-bulk-probe.ts` (#104),
// `page-cache-memory-probe.ts` (#105) og `minne-vekst-probe.ts`: `bun test`
// kjører alle testfilene i samme prosess, så et minnetall målt der inne er
// summen av alt som har kjørt før — et tak på det ville vært et tak på suiten.
//
// Det måler ÉN ting: hva koster det å slå opp personene for et kapittel?
//
// To moduser, og BEGGE måles i hver sin ferske prosess. `gammel` gjør ordrett
// det getteren gjorde før — hent hele `persons` for språket og `JSON.parse`
// hver rad — og finnes fordi et absolutt MB-tall er en egenskap ved maskinen,
// mens FORHOLDET mellom de to er en egenskap ved koden. Rekkefølgen kan heller
// ikke måles i én prosess: den første målingen ville fått allokatorens
// høyvannsmerke for seg selv, og den andre arvet det.
//
// RSS, ikke heapUsed. Det er tallet cgruppa teller når den bestemmer seg for å
// OOM-drepe containeren (#106), og hele #110 er at det klatrer mens live-settet
// står stille.

import { getSql } from '../src/lib/db.ts';
import { godInText } from '../src/lib/god-in-text.ts';
import { getPersonsByChapter, getVerses, initBooks, parsePersonContent } from '../src/lib/bible.ts';
import { contentLanguageChain } from '../src/lib/lang.ts';

const modus = process.argv[2] === 'gammel' ? 'gammel' : 'ny';
const RUNDER = Number(process.env.FORFILTER_PROBE_RUNDER || 10);

// Fast streng, ett `?`-parameter — ordrett spørringen getteren hadde før #110.
const GAMMEL_SQL = 'SELECT content FROM persons WHERE language = ?';

/** Ordrett veien getteren gikk før #110: hele tabellen inn, hver rad parset. */
async function gammelVei(bookId: number, chapter: number, lang: string): Promise<number> {
  const sql = getSql();
  for (const language of contentLanguageChain(lang)) {
    const rows = (await sql.unsafe(GAMMEL_SQL, [language])) as unknown as { content: string }[];
    if (rows.length === 0) continue;
    const ids = rows
      .map((r) => parsePersonContent(r.content))
      .filter(
        (p) =>
          p !== null && !!p.references?.some((r) => r.bookId === bookId && r.chapterId === chapter),
      )
      .map((p) => p!.id);
    // The new way has God, the Spirit and Jesus from the text as well (#428).
    return new Set([...ids, ...godInText(bookId, await getVerses(bookId, chapter, 'osnb')).keys()]).size;
  }
  return 0;
}

/** The highest RSS this process has had, in bytes. */
const peakRss = () => process.resourceUsage().maxRSS * 1024; // Bun reports KB on macOS too

await initBooks();

// PEAK above the start, not «RSS now». The baseline used to be taken after two
// warm-up calls, and in `gammel` those calls had already read the whole table
// (78 MB against 23): the growth measured after that was only whether the
// collector happened to have run, and came out between -38 and +99 MB on
// unchanged code. Both modes start from the same place here, so what the start
// costs is the same in both.
const før = peakRss();

const kall = (bok: number, kap: number, språk: string) =>
  modus === 'gammel' ? gammelVei(bok, kap, språk) : getPersonsByChapter(bok, kap, språk).then((p) => p.length);

await kall(45, 1, 'en');
await kall(45, 1, 'nb');

// Ulike kapitler og språk — som en crawler går dem.
const BØKER = [1, 40, 42, 43, 45];
const SPRÅK = ['nb', 'en'];
let treff = 0;
for (let i = 0; i < RUNDER; i++) {
  const bok = BØKER[i % BØKER.length]!;
  const språk = SPRÅK[i % SPRÅK.length]!;
  treff += await kall(bok, 1 + (i % 5), språk);
}

console.log(
  JSON.stringify({
    modus,
    runder: RUNDER,
    rssFør: før,
    rssEtter: peakRss(),
    vekst: peakRss() - før,
    // Uten treff måler probet ingenting — vakta krever at tallet er over null.
    treff,
  }),
);
process.exit(0);
