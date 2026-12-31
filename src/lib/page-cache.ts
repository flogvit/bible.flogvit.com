// Mikrocache + lastavvisning for anonyme HTML-sidevisninger (GitHub #4, #14).
//
// Kapittelsidene er tung SSR (opptil ~1MB HTML), og uten cache ga et titalls
// samtidige forespørsler (bot-crawling) 502. Innholdet endres bare ved import,
// så anonyme GET-sider caches kort i minnet og får Cache-Control. Innloggede
// forespørsler (fv-session-cookie) går alltid rett gjennom — de kan rendre
// brukerspesifikt innhold (/innstillinger).
//
// Cachen alene hjelper ikke mot crawl over mange UNIKE stier (2026-07-28:
// 1068 unike stier → alt cache-miss → alt i kø på DB-poolen → 502 fra Caddy
// etter 10 s). Derfor en semafor rundt anonyme render: over taket serveres
// utløpt cache-innhold om det finnes (stale-while-shedding), ellers ærlig
// 503 med Retry-After etter kort køventetid. Innloggede berøres aldri.
//
// TAKET BESKYTTER RESPONSTIDEN, ikke bare mot kollaps (#19). 24 samtidige render
// på én delt vCPU betyr at hver enkelt tar 24× så lang tid: natt til 2026-07-29
// svarte vanlige kapittelsider på 8–29 sekunder mens semaforen «holdt». Riktig
// utfall under overlast er raske 503-er til noen få, ikke 20-sekunders svar til
// alle. Derfor er standarden lav (6) og skal måles, ikke gjettes oppover.
//
// Taket verner SSR-RENDEREN og ingenting annet. robots.txt, sitemapene og de
// statiske filene sto bak det og fikk 503 under last — se NOT_A_PAGE (#64).
//
// Searches have places of their own (#382): a wave of them never takes a page's.

import type { Context, Next } from 'hono';
import { chosenEditionFrom, prefsCookieIn } from './edition-choice.ts';
import { clearContentCache } from './content-cache.ts';
import { registrerMinnekilde } from './minne-regnskap.ts';
import { paceLimiter } from './rate-limit.ts';
import { senderOf } from './sender.ts';

/** Taket, lest én gang: køens standardlengde er det samme tallet (under). */
const MAX_CONCURRENT_RENDERS = Number(process.env.RENDER_MAX_CONCURRENT || 6);

/**
 * Verdiene modulen STARTER i — altså det lastvernet vi faktisk ruller ut.
 *
 * Eksportert med vilje: en vakt som skal måle at knappene er satt tilbake, må
 * måle mot standarden framfor å skrive av tallene. En kopi i testen ville
 * fortsatt vært grønn etter at standarden ble endret — samme grunn som at
 * `NOT_A_PAGE` importeres framfor å gjentas i `load-shedding.test.ts` (#64).
 */
export const PAGE_CACHE_DEFAULTS = Object.freeze({
  // 5 minutter var unødvendig kort (#19). Innholdet endres BARE ved import, og
  // en crawler som går gjennom Bibelen kommer tilbake til samme URL flere ganger
  // i timen — 5289 forespørsler over 1068 unike stier i hendelsen. Med en time
  // blir de gjentakelsene gratis, og en import tømmer cachen umiddelbart
  // (contentVersion under), så lengre TTL koster ikke ferskhet.
  ttlMs: Number(process.env.PAGE_CACHE_TTL_MS || 60 * 60 * 1000),
  // 24 samtidige render på én delt vCPU ga 8–29 sekunders svar framfor raske
  // 503-er: semaforen beskyttet mot kollaps, men taket var satt for høyt til å
  // beskytte RESPONSTIDEN. 1,8 req/s holdt til å velte siden (#19).
  maxConcurrentRenders: MAX_CONCURRENT_RENDERS,
  // Hvor mange som får VENTE på en plass. Uten en lengde er køen et løfte vi
  // ikke kan holde: hver forespørsel over taket parkerte hele `queueWaitMs` før
  // den fikk høre nei, selv om vi visste det med en gang (#19).
  maxQueuedRenders: Number(process.env.RENDER_QUEUE_MAX || MAX_CONCURRENT_RENDERS),
  queueWaitMs: Number(process.env.RENDER_QUEUE_WAIT_MS || 3000),
  /**
   * The places of the searches, beside those of the pages (#382). Two, because they
   * share one connection to the database (`onSearchConnection()` in db.ts). The queue
   * is as long as the pages'.
   */
  maxConcurrentSearches: Number(process.env.RENDER_MAX_SEARCHES || 2),
  /**
   * Hvor mange plasser — render OG kø til sammen — ÉN avsender får holde (#126).
   *
   * Taket talte samtidige render uten å se HVEM: 2026-09-30 fylte én adresse
   * (13.140.37.198, fire roterende nettleserstrenger, ingen UA-signatur å
   * sette en Caddy-regel på) alle seks plassene alene, og alle andre fikk 503 i
   * sju sekunder — 135 av 136 avvisninger var dens egne. Fjerde gang. Med halve
   * taket per avsender står resten alltid åpent for alle andre, og N+1 fra den
   * samme avsenderen avvises før noen andre. Køen teller med: en avsender som
   * fyller køen har tatt plassene til de neste i det øyeblikket en blir ledig.
   */
  maxRendersPerSender: Number(
    process.env.RENDER_MAX_PER_SENDER || Math.max(1, Math.floor(MAX_CONCURRENT_RENDERS / 2)),
  ),
  /**
   * Hvor mange sider ÉN avsender får rendret: så mange på rad, og så mange i
   * sekundet over tid (#332). Sider fra cachen teller ikke. Farten er den vi ber
   * crawlerne om i robots.txt (`Crawl-delay: 2`). Forrådet er romslig fordi et
   * menighetshus eller et mobilnett kan være én adresse, og røyktesten henter
   * ~250 sider fra én; den som ber om tusenvis, er over det på noen minutter.
   */
  senderBurst: Number(process.env.RENDER_SENDER_BURST || 600),
  senderPerSecond: Number(process.env.RENDER_SENDER_PER_SECOND || 0.5),
  /** Hvor sjelden innholdsversjonen sjekkes (én liten spørring per intervall). */
  versionCheckMs: Number(process.env.PAGE_CACHE_VERSION_CHECK_MS || 30 * 1000),
  /**
   * Minnet cachen får bruke — og fra #105 er det EKTE byte, ikke tegn.
   *
   * Tallet er uendret (48 MB), men det betyr nå det det alltid sa: før holdt
   * cachen 48 M TEGN, altså ~96 MB.
   *
   * ENV-styrt fordi det må kunne settes mot containerens minnetak uten en
   * kodeendring — minnebudsjettet i driftsrepoet er oppbrukt, så den dagen
   * dette må ned igjen, skal det ikke kreve en deploy av appen.
   */
  maxTotalBytes: Number(process.env.PAGE_CACHE_MAX_BYTES || 48 * 1024 * 1024),
  /**
   * Taket for ÉN side. Sal 119 er den største vi serverer — 1,20 MB målt
   * 2026-08-28, over 2 MB i desember og dermed rendret på nytt for hver eneste
   * leser (#332) — og den skal fortsatt få plass: en side som er dyr å rendre er
   * nettopp den cachen finnes for, og en side som stille faller ut av cachen
   * ser helt lik ut i loggen.
   */
  maxEntryBytes: Number(process.env.PAGE_CACHE_MAX_ENTRY_BYTES || 4 * 1024 * 1024),
});

let config = { ...PAGE_CACHE_DEFAULTS };
let pace = paceLimiter<string>(config.senderBurst, config.senderPerSecond);
registrerMinnekilde('page-cache/pace', () => pace.maaling());

/** Kun for tester. */
export function configurePageCache(next: Partial<typeof PAGE_CACHE_DEFAULTS>): void {
  config = { ...PAGE_CACHE_DEFAULTS, ...next };
  pace = paceLimiter(config.senderBurst, config.senderPerSecond);
}

/** Det vi ber om når vi ikke vet når det blir plass. */
const RETRY_AFTER_S = 30;

const cacheControl = () =>
  `public, max-age=${Math.round(config.ttlMs / 1000)}, stale-while-revalidate=86400`;

/**
 * A page shows the edition the reader chose in `fv-prefs` (#182), so the same
 * URL is a different page for two readers. The microcache keys on the choice,
 * and the browser is told the page varies on the cookie — without it, a reader
 * who changes edition would get the old one from the browser's own cache for
 * the next hour.
 */
const VARY = 'Cookie';

// --- Innholdsversjon: én import skal tømme cachen, ikke vente ut TTL-en ------
//
// Leseren injiseres framfor at cachen slår opp i basen selv: den skal kunne
// brukes uten DB (testene), og en feilende spørring skal ikke kunne ta ned
// nettopp det laget som holder siden oppe under last. Registreres i index.ts.
type VersionReader = () => Promise<string | undefined>;
let readContentVersion: VersionReader | null = null;
let seenVersion: string | undefined;
let versionCheckedAt = 0;

export function setContentVersionReader(fn: VersionReader | null): void {
  readContentVersion = fn;
  seenVersion = undefined;
  versionCheckedAt = 0;
}

async function invalidateOnContentChange(): Promise<void> {
  if (!readContentVersion) return;
  const now = Date.now();
  if (now - versionCheckedAt < config.versionCheckMs) return;
  // FØR await: ellers fyrer alle samtidige forespørsler sin egen spørring.
  versionCheckedAt = now;
  try {
    const version = await readContentVersion();
    if (version === undefined) return;
    if (seenVersion !== undefined && version !== seenVersion) clearPageCache();
    seenVersion = version;
  } catch {
    // DB nede: behold cachen. Den er det eneste som fortsatt kan svare.
  }
}

export interface CacheEntry {
  /**
   * Hva en cachet side KOSTER — og enheten er BYTE, ikke tegn (#105).
   *
   * Sidene ble lagret som JS-strenger og budsjettert med `body.length`, altså
   * antall TEGN. En JS-streng koster én byte per tegn bare når HVERT tegn er
   * under 256; ett eneste tegn utenfor latin1 tvinger hele strengen til UTF-16,
   * og en kapittelside bærer hebraisk og gresk. Målt over 100 ekte kapittelsider:
   * 1,97 byte beholdt heap per tegn — altså et 48 MB-tak som i virkeligheten var
   * ~96 MB, og betydelig mer i RSS, som er det cgroup-en teller.
   *
   * Fiksen er ikke å gange med to. Kroppen LAGRES nå som byte: det er formen den
   * sendes i uansett, den er én flat allokering på nøyaktig den størrelsen vi
   * fører i regnskapet, og et anslag som kan drive fra virkeligheten er byttet
   * mot et tall som ER virkeligheten. Sidebonus: en treffende forespørsel slipper
   * å kode strengen til byte på nytt, og en bom slipper å dekode dem til en
   * streng bare for å telle dem.
   */
  body: Uint8Array;
  contentType: string;
  expires: number;
}

/** I bruksrekkefølge: den ingen har spurt om på lengst, først. */
const cache = new Map<string, CacheEntry>();
let totalBytes = 0;
/** Hvor mye av `totalBytes` som er sider med query. */
let queryBytes = 0;

/** Renderne som er i gang og HAR plassen sin, så den neste som spør om samme side venter på svaret. */
const rendering = new Map<string, Promise<CacheEntry | null>>();

const hasQuery = (key: string) => key.includes('?');

function count(key: string, bytes: number): void {
  totalBytes += bytes;
  if (hasQuery(key)) queryBytes += bytes;
}

function forget(key: string): void {
  count(key, -(cache.get(key)?.body.byteLength ?? 0));
  cache.delete(key);
}

/**
 * Legger siden i cachen, og sier om den fikk plass.
 *
 * Sidene med query har en fjerdedel av plassen for seg selv, og låner resten så
 * lenge ingen andre trenger den (#332). Parene av oversettelser er tusenvis per
 * kapittel og spørres nesten aldri om to ganger, og de presset ut nettopp sidene
 * alle ber om (`/bidra`, forsiden). Uten sin egen del fikk de på den andre siden
 * ingen plass når resten var full, og hver leser av et valgt par ga en ny render.
 */
function keep(key: string, entry: CacheEntry): boolean {
  const needed = entry.body.byteLength;
  if (needed > Math.min(config.maxEntryBytes, config.maxTotalBytes)) return false;
  forget(key);
  while (totalBytes + needed > config.maxTotalBytes) {
    const fromQuery = queryBytes + (hasQuery(key) ? needed : 0) > config.maxTotalBytes / 4;
    const keys = [...cache.keys()];
    forget(keys.find((k) => hasQuery(k) === fromQuery) ?? keys[0]!);
  }
  cache.set(key, entry);
  count(key, needed);
  return true;
}

/**
 * Hva cachen MENER den bruker, og på hvor mange sider.
 *
 * Eksportert for vakta i `page-cache-memory-budget.test.ts`: den skal måle
 * regnskapet mot det som faktisk beholdes, og et regnskap ingen kan lese er et
 * regnskap ingen kan motsi (#105).
 */
export function pageCacheStats(): { entries: number; bytes: number } {
  return { entries: cache.size, bytes: totalBytes };
}

// Den ENESTE cachen som fører byte selv, fordi den er den eneste som har et
// budsjett å holde (`maxTotalBytes`). Tallet som meldes er cachens eget
// regnskap — ikke et nytt anslag ved siden av, som ville kunne være uenig med
// det uten at noen så det. Fra og med #110 er det lesbart i drift og ikke bare
// i `page-cache-memory-budget.test.ts`.
registrerMinnekilde('page-cache/cache', () => {
  const s = pageCacheStats();
  return { oppforinger: s.entries, byte: s.bytes };
});

// The ordinary chapter pages, on disk (#332). Set in index.ts, like the version
// reader. They go by `seenVersion`, the version this cache and content-cache.ts
// were last emptied for: read separately, it could be newer than what a render
// still finds in content-cache.ts.
/** What `ChapterPages` in chapter-pages.ts is to this file; described there. */
export interface ChapterStore {
  get(url: string, version: string | undefined): Promise<CacheEntry | null>;
  start(url: string, version: string | undefined): ((entry: CacheEntry) => Promise<boolean>) | null;
  has(url: string, version: string | undefined): boolean;
  count(version: string | undefined): number;
}
let chapterPages: ChapterStore | null = null;
registrerMinnekilde('page-cache/chapterPages', () => ({ oppforinger: chapterPages?.count(seenVersion) ?? 0 }));

export function setChapterPages(pages: ChapterStore | null): void {
  chapterPages = pages;
}

/** The chapter page at this address is on disk and up to date. */
export const chapterIsMade = (url: string): boolean => chapterPages?.has(url, seenVersion) ?? false;

/** Ved en import (og i tester): alt som er lest fra det gamle innholdet, slippes. */
export function clearPageCache(): void {
  cache.clear();
  rendering.clear();
  clearContentCache();
  totalBytes = 0;
  queryBytes = 0;
}

// Semafor for samtidige anonyme render. Køen er BEGRENSET og betjenes med den
// FERSKESTE først; den som verken får plass eller kø-plass får false med en
// gang (→ stale eller 503), og den som venter forgjeves gir opp etter
// queueWaitMs.
//
// Begge delene er samme lærdom fra #19, målt 2026-08-05 med taket allerede nede
// på 6: bare 2 forespørsler fikk 503 — men 12 fikk 3–9 sekunder, og de to
// 503-ene kom etter nøyaktig 3,003 s. «Raske 503-er til noen få» var hele
// poenget med taket, og det var ikke det som skjedde.
//
// UBEGRENSET KØ er det ene: over taket vet vi med en gang at vi ikke kan
// betjene alle, og brukte likevel opp hele fristen før vi sa nei. Verre for den
// som spurte om en side vi HAR en utløpt kopi av — den lå i minnet mens leseren
// ventet tre sekunder på å få høre at vi var opptatt. Køen er derfor like lang
// som taket: står du bakerst i en lengre kø, rekker du uansett ikke fram innen
// fristen når rendrene er trege, og da er ventingen bare ventetid.
//
// FIFO er det andre: plassen gikk til den som hadde ventet LENGST, altså den
// som er nærmest å gi opp — og køtiden ble dermed lagt oppå rendertiden for
// alle. Med den ferskeste først får den som nettopp klikket svar på rendertiden
// sin, framfor å stille bakerst i en byge fra én crawler. Antallet vi rekker å
// betjene er det samme; det er fordelingen av ventetid som endres, og under
// overlast er det den som er problemet. Er det ikke overlast, er køen tom eller
// én lang, og de to rekkefølgene er samme sak.
//
// EN LESER GÅR FORAN EN SKRAPER (#332). 20.–22. desember avviste taket opptil
// 160 000 forespørsler i døgnet: tusenvis av adresser med noen få forespørsler
// hver fylte plassene, så per-avsender-taket (#126) så ingen av dem. Avvisningen
// spurte aldri hvem den avviste. En leser er den som bærer en cookie av oss,
// eller har en adresse som også henter filene våre (#382) — aldri
// nettleserstrengen, den er ekte Chrome og byttes av skraperen, og aldri
// refereren alene, den sender skraperen også. Alle andre får høyst to tredeler
// av plassene og står bak leserne i køen. Et første besøk fra et søk ser ut som
// en skraper og får plass som en; fra side to er det en leser.
interface Visitor {
  sender: string | null;
  reader: boolean;
}

const OUR_COOKIE = /(?:^|;\s*)fv-[^=;\s]+=/;

/** The files a browser fetches to show a page, and the one an open page asks for now and then (#161). */
const OF_A_PAGE = /^\/(?:(?:js|css)\/.+|styles\.css|versjon\.json)$/;
const FILES_COUNT_FOR_MS = 24 * 60 * 60 * 1000;
const MAX_ADDRESSES = 20_000;
/** When each address last fetched one of them, the longest ago first. */
const filesFetchedAt = new Map<string, number>();
registrerMinnekilde('page-cache/filesFetchedAt', () => ({ oppforinger: filesFetchedAt.size }));

function noteFile(c: Context): void {
  const sender = senderOf(c);
  if (sender === null || !OF_A_PAGE.test(c.req.path)) return;
  filesFetchedAt.delete(sender);
  filesFetchedAt.set(sender, Date.now());
  if (filesFetchedAt.size > MAX_ADDRESSES) filesFetchedAt.delete(filesFetchedAt.keys().next().value!);
}

function visitorOf(c: Context): Visitor {
  const sender = senderOf(c);
  const fetchedAt = (sender !== null && filesFetchedAt.get(sender)) || 0;
  return {
    sender,
    reader: OUR_COOKIE.test(c.req.header('cookie') ?? '') || Date.now() - fetchedAt < FILES_COUNT_FOR_MS,
  };
}

interface Waiter {
  reader: boolean;
  settle: (ok: boolean) => void;
}

/** Places of one kind, with the queue for them. */
interface Lane {
  name: string;
  places: () => number;
  active: number;
  /** Hvor mange av `active` som ikke er lesere. */
  activeOthers: number;
  /** I ankomstrekkefølge. */
  waiters: Waiter[];
}
const lane = (name: string, places: () => number): Lane => ({ name, places, active: 0, activeOthers: 0, waiters: [] });
const pages = lane('page', () => config.maxConcurrentRenders);
const searches = lane('search', () => config.maxConcurrentSearches);

const laneOf = (path: string): Lane => (/^\/(?:[a-z]{2}\/)?sok$/.test(path) ? searches : pages);

const hasPlace = (lane: Lane, reader: boolean) =>
  lane.active < lane.places() && (reader || lane.activeOthers < lane.places() - Math.floor(lane.places() / 3));

/** Whether a page is being made. A search does not hold the filler of the chapters back (#382). */
export const renderInProgress = (): boolean => pages.active > 0;

function takePlace(lane: Lane, reader: boolean): void {
  lane.active++;
  if (!reader) lane.activeOthers++;
}

// Plasser (render + kø) per avsender og slag, se `maxRendersPerSender`. En avsender
// står her bare så lenge den holder noe, så kartet vokser ikke med trafikken.
const heldBySender = new Map<string, number>();

/** Lesere og andre telles hver for seg: på mobilnett deler de adresse (#332). */
const bucket = (sender: string, reader: boolean) => `${reader ? 'reader' : 'other'} ${sender}`;

function holdFor(lane: Lane, { sender, reader }: Visitor, delta: number): void {
  if (sender === null) return;
  const id = `${lane.name} ${bucket(sender, reader)}`;
  const n = (heldBySender.get(id) ?? 0) + delta;
  if (n > 0) heldBySender.set(id, n);
  else heldBySender.delete(id);
}

/**
 * Sekundene ÉN avsender må vente fordi den ber om for mye selv; 0 når den ikke gjør det.
 *
 * Avsenderen er `senderOf()` (høyre ledd i X-Forwarded-For, #103). Uten den
 * gjelder bare det felles taket: å samle alle ukjente i én bøtte ville gjort
 * halve taket til hele taket for nettopp den trafikken vi ikke kan skille.
 */
function senderMustWait(lane: Lane, { sender, reader }: Visitor): number {
  if (sender === null) return 0;
  const held = (asReader: boolean) => heldBySender.get(`${lane.name} ${bucket(sender, asReader)}`) ?? 0;
  const mine = held(reader);
  const both = mine + held(!reader);
  // Begge slag til sammen: aldri alle plassene (#126).
  const most = Math.max(config.maxRendersPerSender, lane.places() - 1);
  if (mine >= config.maxRendersPerSender || both >= most) return RETRY_AFTER_S;
  return pace(bucket(sender, reader));
}

/**
 * En plass til renderen. Svarer uten løfte når svaret er kjent med en gang, så
 * den som får plassen kan melde seg i `rendering` før noen andre slipper til.
 */
function acquireRenderSlot(lane: Lane, visitor: Visitor, mayQueue: boolean): boolean | Promise<boolean> {
  const { reader } = visitor;
  if (hasPlace(lane, reader)) {
    takePlace(lane, reader);
    holdFor(lane, visitor, 1);
    return true;
  }
  if (!mayQueue) return false;
  const { waiters } = lane;
  if (waiters.length >= config.maxQueuedRenders) {
    // Full kø: en leser tar plassen til den eldste som ikke er det.
    const oldest = reader ? waiters.find((w) => !w.reader) : undefined;
    if (!oldest) return false;
    oldest.settle(false);
  }
  holdFor(lane, visitor, 1);
  return new Promise((resolve) => {
    const waiter: Waiter = {
      reader,
      settle: (ok) => {
        clearTimeout(timer);
        const i = waiters.indexOf(waiter);
        if (i !== -1) waiters.splice(i, 1);
        if (ok) takePlace(lane, reader);
        else holdFor(lane, visitor, -1);
        resolve(ok);
      },
    };
    const timer = setTimeout(() => waiter.settle(false), config.queueWaitMs);
    waiters.push(waiter);
  });
}

function releaseRenderSlot(lane: Lane, visitor: Visitor): void {
  holdFor(lane, visitor, -1);
  // Gulvet på null er ikke pynt: `resetPageCache()` nuller tellerne mens en
  // render kan være i gang, og uten gulvet ville dens release tatt `active`
  // til -1 — altså et STØRRE tak enn det som er konfigurert, permanent og
  // stille. En teller som beskriver kapasiteten kan ikke være negativ.
  lane.active = Math.max(0, lane.active - 1);
  if (!visitor.reader) lane.activeOthers = Math.max(0, lane.activeOthers - 1);
  // Lesere først, og ferskest først blant like, se begrunnelsen over.
  const next = lane.waiters.findLast((w) => w.reader) ?? lane.waiters.at(-1);
  if (next && hasPlace(lane, next.reader)) next.settle(true);
}

/**
 * Kun for tester: setter modulen tilbake til den tilstanden den STARTET i.
 *
 * `bun test` kjører alle filene i SAMME prosess, og både knappene, cachen,
 * semaforen og versjonsleseren er modulnivå-tilstand. En fil som skrur taket
 * ned til ett spor for å måle lastavvisning, måler alt som kjører etterpå mot
 * en app vi ikke ruller ut — feilmeldingen peker da på feil fil, og i verste
 * fall består en vakt fordi den stille målte en 503-side (#72).
 *
 * `configurePageCache({})` setter bare knappene tilbake. SEMAFOREN er også
 * tilstand, og den er det ingenting som kunne nullstille: en render som aldri
 * ble ferdig — en test som røk på taket, en port som aldri ble åpnet — holder
 * plassen sin ut prosessen, og kapasiteten er dermed lavere enn den som står i
 * konfigurasjonen. Venterne får nei framfor plassen: de holder ingen plass, så
 * ingen av dem slipper en de ikke har.
 */
export function resetPageCache(): void {
  configurePageCache({});
  clearPageCache();
  setChapterPages(null);
  setContentVersionReader(null);
  for (const lane of [pages, searches]) {
    lane.active = 0;
    lane.activeOthers = 0;
    for (const waiter of lane.waiters.splice(0)) waiter.settle(false);
  }
  heldBySender.clear();
  filesFetchedAt.clear();
}

function serveEntry(c: Context, entry: CacheEntry, xCache: 'hit' | 'stale'): Response {
  // Kroppen ligger som byte (#105) — samme form `og.ts` serverer kortene i.
  return c.body(entry.body as unknown as ArrayBuffer, 200, {
    'content-type': entry.contentType,
    'cache-control': cacheControl(),
    vary: VARY,
    'x-cache': xCache,
  });
}

/**
 * Stier som ALDRI caches, selv anonymt.
 *
 * `/delt/<token>` er en capability-URL til et manuskript (#15): en cachet kopi
 * ville overlevd at eieren trakk tilbake lenken — med den nye TTL-en i opptil
 * en time. «Trekk tilbake» må virke i samme øyeblikk, så siden rendres alltid.
 * Den er dessuten unik per token, så cachen ville ikke gitt treff uansett.
 */
const NEVER_CACHED = [
  /^\/(?:[a-z]{2}\/)?delt\//,
  // A room that has ended is gone at once (#578).
  /^\/(?:[a-z]{2}\/)?skjerm\//,
  // Katalogen (#15, del 2): trekkes en oppføring — av forfatteren eller etter
  // en rapport — skal den være borte med en gang, også fra LISTA. En tittel er
  // tekst den som rapporterte kan ha reagert på, så «teksten er borte, men
  // overskriften står i en time» er ikke moderering. Prisen er liten: lista er
  // én spørring mot en tabell med hundre rader, ikke 1189 kapittelsider.
  /^\/(?:[a-z]{2}\/)?manuskripter\/katalog(?:\/|$)/,
];

/**
 * Stier som ALDRI når SSR-renderen, og som derfor ikke skal kunne ta en plass i
 * semaforen: `/robots.txt`, sitemapene og alt i `public/` (#64).
 *
 * `/robots.txt` fikk 503 av vårt eget lastvern natt til 2026-08-02 — 1 av 7
 * hentinger, `Retry-After: 30`, varighet nøyaktig 3,003 s (= `queueWaitMs`).
 * Det er selvopphevende: robots.txt er BREMSEN på lasten som utløste
 * avvisningen. #60 la `Disallow: /*?vers=` der nettopp for å få crawlerne bort
 * fra handlingsflata, og den regelen virker bare hvis crawleren får LESE fila.
 * Alle de store behandler 5xx på robots.txt som «stopp crawlingen av hele siten
 * en stund», og vedvarende 5xx (Google: over ~30 dager) som `Disallow: /`. Jo
 * hardere crawlen presser oss, desto mindre sannsynlig er det at den som
 * presser får se at vi ba den la være. En brems bak sin egen port er ingen
 * brems. En 503 på en sitemap er mildere: en indekseringsrunde som går tapt.
 *
 * Samme regel tar de statiske filene, og der var utslaget verre enn i saken:
 * `/styles.css` og `/js/*` sto også bak semaforen, så en leser som fikk sida fra
 * CACHEN (`x-cache: hit`, ingen plass brukt) kunne få 503 på stilarket rett
 * etterpå. Å skjære bort en filutlevering for å berge en SSR-render er nøyaktig
 * baklengs.
 *
 * Felles for dem: de kan aldri fylle cachen — bare `text/html` caches (nederst
 * i fila) — så de KOSTER en plass og GIR ingenting tilbake. Ren kostnad i
 * akkurat det øyeblikket kapasiteten er knapp. Og de er billige, målt: 0,02 ms
 * for robots.txt og 0,35 ms for `/styles.css`, 3,3 ms for den dyreste sitemapen
 * (ren strengbygging, ingen DB), mot ~47 ms + DB for en kapittelside. Det finnes
 * dessuten 9 sitemap-URL-er mot 1 189 kapittelsider — ingen crawl-flate (#60).
 *
 * Regelen er FILNAVNET, ikke en liste over ruter: en ny SEO-rute eller en ny fil
 * i `public/` arver den gratis. Det er samme skille `app.ts` allerede bruker for
 * å avgjøre at en sti med punktum ikke er en side (den 404-er framfor å bli
 * forhandlet inn i et språk), og ingen siderute har punktum i stien —
 * `test/load-shedding.test.ts` holder på begge deler.
 *
 * Det ene som følger med: en ukjent sti MED punktum (`/foo.php`) rendrer
 * 404-siden, og den går nå utenom taket. Den koster 1,15 ms uten DB, og den ble
 * uansett aldri cachet (status ≠ 200) — altså samme regnestykke som over.
 */
export const NOT_A_PAGE = /\.[^./]+$/;

export async function withPageCache(c: Context, next: Next): Promise<Response | void> {
  const anonymous = !(c.req.header('cookie') ?? '').includes('fv-session=');
  if (
    c.req.method !== 'GET' ||
    !anonymous ||
    c.req.path.startsWith('/api/') ||
    NOT_A_PAGE.test(c.req.path) ||
    NEVER_CACHED.some((re) => re.test(c.req.path))
  ) {
    noteFile(c);
    return next();
  }

  await invalidateOnContentChange();

  const url = new URL(c.req.url);
  const edition = chosenEditionFrom(prefsCookieIn(c.req.header('cookie')));
  const key = url.pathname + url.search + (edition ? `#edition=${edition}` : '');
  const inMemory = cache.get(key);
  if (inMemory) {
    // Sist i rekka igjen: det som ryker først, er det ingen har spurt om.
    cache.delete(key);
    cache.set(key, inMemory);
  }
  const hit = inMemory ?? (await chapterPages?.get(key, seenVersion));
  if (hit && hit.expires > Date.now()) return serveEntry(c, hit, 'hit');
  // Utløpte entries beholdes til de re-rendres eller evictes på plass — en side
  // vi HAR, svares aldri med et nei (#332): er det ikke en ledig plass med en
  // gang, holder noen alt på med den, eller feiler renderen, serveres den gamle.

  const running = rendering.get(key);
  if (running) {
    const shared = hit ?? (await running);
    if (shared) return serveEntry(c, shared, hit ? 'stale' : 'hit');
    // Den lot seg ikke dele (404, for stor, …): da spør vi for egen regning.
  }

  const visitor = visitorOf(c);
  const lane = laneOf(c.req.path);
  const wait = senderMustWait(lane, visitor);
  if (wait > 0) {
    if (hit) return serveEntry(c, hit, 'stale');
    return refuse(c, 429, 'Too many pages at once from your address, try again shortly.\n', wait);
  }
  const place = acquireRenderSlot(lane, visitor, !hit);
  if (!(typeof place === 'boolean' ? place : await place)) {
    if (hit) return serveEntry(c, hit, 'stale');
    return refuse(c, 503, 'Service overloaded, try again shortly.\n', RETRY_AFTER_S);
  }

  let kept: CacheEntry | null = null;
  let finish!: (entry: CacheEntry | null) => void;
  const mine = new Promise<CacheEntry | null>((resolve) => (finish = resolve));
  rendering.set(key, mine);
  const saveChapter = chapterPages?.start(key, seenVersion);
  try {
    await next();
    if (hit && c.res.status >= 500) {
      c.res = undefined; // ellers flettes feilsvarets hoder inn i siden
      c.res = serveEntry(c, hit, 'stale');
      return;
    }
    const entry = await cacheable(c.res);
    // Er cachen tømt imens, kan siden være lest fra det gamle innholdet.
    if (entry && rendering.get(key) === mine) {
      if (await saveChapter?.(entry)) {
        forget(key); // the file is newer than what memory may hold
        kept = entry;
      } else if (rendering.get(key) === mine && keep(key, entry)) kept = entry;
    }
  } finally {
    releaseRenderSlot(lane, visitor);
    if (rendering.get(key) === mine) rendering.delete(key);
    finish(kept);
  }
}

function refuse(c: Context, status: 429 | 503, text: string, retryAfter: number): Response {
  return c.body(text, status, {
    'content-type': 'text/plain; charset=utf-8',
    'retry-after': String(retryAfter),
  });
}

/** Siden slik den kan ligge i cachen, eller null når den ikke skal dit. */
async function cacheable(res: Response): Promise<CacheEntry | null> {
  const contentType = res.headers.get('content-type') ?? '';
  if (res.status !== 200 || !contentType.includes('text/html')) return null;
  // Sider som satte sin egen Set-Cookie skal ikke deles på tvers.
  if (res.headers.get('set-cookie')) return null;

  // `arrayBuffer()` framfor `text()`: kroppen skal ligge som byte, og en
  // omvei om en JS-streng ville både doblet minnet og kostet en dekoding.
  const body = new Uint8Array(await res.clone().arrayBuffer());
  res.headers.set('cache-control', cacheControl());
  res.headers.set('vary', VARY);
  return { body, contentType, expires: Date.now() + config.ttlMs };
}
