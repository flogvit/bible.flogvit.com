// Bun.sql-pool mot managed db-flogvit (ALDRI DB i Docker). Samme env-konvensjon
// som konto (DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME). Lokal utvikling går
// mot lokal MySQL (DBngin).
//
// TÅLER AT BASEN FORSVINNER EN LITEN STUND
// ----------------------------------------
// Instansen ligger på Scaleways «Cost Optimized»-tier: delte ressurser, og
// EKSPLISITT unntatt SLA-en. Den får derfor ordnede SIGTERM-er med jevne
// mellomrom — helt forventet oppførsel for den tieren, ikke en feil å eskalere.
// Selve avbruddet er kort: målt 28 s og 12 s 2026-07-28 i Scaleways error-logg.
// Appene sto likevel i 7–15 minutter, og hele den forsterkningen var vår egen:
// Bun venter 30 s på en død forbindelse som standard, poolen gikk full av
// ventende kall, og ingenting prøvde på nytt.
//
// Derfor to grep her: kort connect-timeout så en poolplass frigjøres raskt, og
// retry av LESNINGER gjennom hele restarten så brukeren venter litt i stedet
// for å få en feilside.
//
// OG BUDSJETTET FOR Å VENTE ER FORESPØRSELENS, IKKE SPØRRINGENS (#107)
// --------------------------------------------------------------------
// «Brukeren venter litt» over var et løfte om et TAK, og taket fantes ikke:
// deadlinen ble regnet ut på nytt inne i hvert eneste `sql`-kall, og en side
// gjør mange. `/personer/:id` slår opp far, mor, ektefelle, hvert søsken, hvert
// barn og hver relatert person — ett kall hver, i tur — så taket for den siden
// var ANTALL SPØRRINGER × budsjettet. Med 25 s og tjue oppslag er det over åtte
// minutter, og Caddy har ingen response-timeout som stopper det.
//
// Målt 2026-08-30T20:01:22–20:02:16Z, da nye forbindelser timet ut på 2 s:
// `/sv/historier/…` brukte 24,67 s og ble 500 — én spørring som spiste hele
// budsjettet. `/en/historier/daniel-i-lovehulen` brukte 24,8 s og ble **200**,
// og den kan ikke være det samme: et budsjett som løper ut, kaster. Det er
// flere spørringer som hver brukte sin del av hvert sitt budsjett.
//
// Prisen er mer enn den ene leserens tid. Den som venter, holder en render-plass
// i semaforen hele veien (#19), så en blipp som rammer noen få forespørsler kan
// stanse flata for alle — nettopp «bible.flogvit.com sto i ~55 s».

import { SQL } from 'bun';
import { AsyncLocalStorage } from 'node:async_hooks';

export const DB_NAME = process.env.DB_NAME || 'flogvit_bibel';

const CONNECT_TIMEOUT_S = Number(process.env.DB_CONNECT_TIMEOUT || 2);
const MAX_LIFETIME_S = Number(process.env.DB_MAX_LIFETIME || 900);
/**
 * Hvor lenge det er lov å vente på at basen kommer tilbake.
 *
 * Spenner over en hel DB-restart (målt 12 s og 28 s). Caddy tåler det: ingen
 * response-timeout er satt, bare standardene, og `dial_timeout` slår kun inn
 * når appen ikke tar imot forbindelsen i det hele tatt.
 *
 * Leses PER KALL framfor én gang ved import, av samme grunn som
 * `PAGE_CACHE_MAX_BYTES` (#105): den dagen tallet må ned, skal det ikke kreve
 * en deploy av appen — og en vakt skal kunne måle regelen uten å vente 25 s.
 */
const retryBudgetMs = () => Number(process.env.DB_RETRY_BUDGET_MS || 25_000);
const RETRY_BACKOFF_MAX_MS = 3000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Deadlinen ALLE lesninger i samme forespørsel deler.
 *
 * AsyncLocalStorage framfor hono sin `contextStorage()`: `db.ts` skal ikke
 * kjenne rammeverket, og skriptene (`init-db.ts`, `import-bible.ts`) har ingen
 * forespørsel i det hele tatt.
 */
const budsjett = new AsyncLocalStorage<{ deadline: number }>();

/**
 * Kjør `fn` med ETT retry-budsjett for alt den gjør mot basen (#107).
 *
 * Monteres ytterst i `app.ts`, så hver forespørsel har ett tak uansett hvor
 * mange spørringer siden gjør. UTENFOR et slikt kall — altså i skriptene — får
 * hvert kall sitt eget budsjett som før: en import som rir av en DB-restart
 * skal ikke gi opp fordi den forrige spørringen brukte tid.
 */
export function withRetryBudget<T>(fn: () => T, budgetMs: number = retryBudgetMs()): T {
  return budsjett.run({ deadline: Date.now() + budgetMs }, fn);
}

/** Hva som er igjen av forespørselens budsjett, eller null utenfor et. */
export function retryBudgetRemainingMs(): number | null {
  const store = budsjett.getStore();
  return store ? store.deadline - Date.now() : null;
}

/**
 * Feil som betyr «forbindelsen er borte», ikke «spørringen er gal».
 * Bun legger koden på `err.code` (ERR_MYSQL_CONNECTION_CLOSED er den vi faktisk
 * så i prod), mens meldingsteksten varierer — derfor sjekkes begge, og
 * skilletegnet er `[ _]` siden koden bruker understrek der teksten bruker
 * mellomrom. Fra Bun 1.4 heter en NEKTET tilkobling
 * ERR_MYSQL_CONNECTION_REFUSED («Failed to connect») (#146).
 *
 * «max lifetime» er VÅR EGEN maxLifetime som slår til: Bun kaster da en feil
 * til kalleren i stedet for å resirkulere stille. Den ER en forbindelsesfeil
 * og skal gjentas — uten dette ga resirkuleringen hver 15. minutt en 500 til
 * en tilfeldig bruker (sett i prod 2026-07-28 kveld, /en/2kong/18).
 */
export function isConnectionError(err: unknown): boolean {
  const e = err as { message?: unknown; code?: unknown } | null;
  const text = `${typeof e?.code === 'string' ? e.code : ''} ${typeof e?.message === 'string' ? e.message : String(err ?? '')}`;
  return /connection[ _]closed|connection[ _]refused|connection[ _]timeout|shutdown[ _]in[ _]progress|server[ _]has[ _]gone[ _]away|lost[ _]connection|not[ _]connected|ECONNREFUSED|ECONNRESET|EPIPE|too[ _]many[ _]connections|max[ _]lifetime/i.test(text);
}

/**
 * Bare LESNINGER gjentas. En avbrutt skriving kan ha rukket å treffe serveren
 * før forbindelsen døde, og et blindt nytt forsøk kunne telt noe to ganger.
 */
export function isReadOnly(first: string): boolean {
  return /^\s*(SELECT|SHOW|EXPLAIN|DESCRIBE|WITH)\b/i.test(first);
}

/** Two that write at once can lock each other out: MySQL undoes all of one of them, and says «try restarting transaction» (#600). */
export function isDeadlock(err: unknown): boolean {
  return (err as { errno?: unknown } | null)?.errno === 1213;
}

const DEADLOCK_TRIES = 5;

/**
 * Runs `run` again after a deadlock, or another error `again` names. Only for what stands alone or can be
 * repeated: a statement inside a transaction must not be, since the rest of the transaction is undone too.
 */
export async function retryDeadlock<T>(run: () => T | Promise<T>, again: (err: unknown) => boolean = isDeadlock): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await run();
    } catch (err) {
      if (i === DEADLOCK_TRIES || !again(err)) throw err;
      await sleep(Math.random() * 50 * 2 ** i);
    }
  }
}

// The searches ask on a connection of their own (#382). Bun hands the questions out
// to the connections in turn, busy or not, so a third of what a page asks at once
// stood behind a search's slow question while other connections were free. It is one
// of the DB_POOL_MAX, not one more: that number is this product's share of the database.
interface Pool {
  base: SQL;
  sql: SQL;
}
let pagePool: Pool | null = null;
let searchPool: Pool | null = null;
let forSearches = false;
const inSearch = new AsyncLocalStorage<true>();

/** The web server does; the scripts and MCP use all their connections for everything. */
export async function keepConnectionForSearches(keep: boolean): Promise<void> {
  await closeSql();
  forSearches = keep;
}

/** What `fn` asks the database, it asks on the connection of the searches. */
export function onSearchConnection<T>(fn: () => T): T {
  return inSearch.run(true, fn);
}

const poolMax = () => Number(process.env.DB_POOL_MAX || 5);

function createPool(max: number): Pool {
  const base = newSql(max);
  return { base, sql: withRetry(base) };
}

function newSql(max: number): SQL {
  return new SQL({
    adapter: 'mysql',
    hostname: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: DB_NAME,
    max,
    connectionTimeout: CONNECT_TIMEOUT_S,
    maxLifetime: MAX_LIFETIME_S,
    // DB_TLS=1 connects over TLS. Tried 2026-10-01 against MySQL 9.7: a fresh
    // caching_sha2_password user created through Bun's own driver was refused
    // in plain text and accepted over TLS (one created with the mysql CLI was
    // accepted either way). bibel/mcp's grant test creates its user through
    // Bun, so it sets this; production uses whatever provisioning found.
    ...(process.env.DB_TLS === '1' ? { tls: true } : {}),
  });
}

/**
 * Poolen pakket i en Proxy som fanger LESNINGENE — både tagged-template-kallene
 * (``sql`SELECT …` ``) og `sql.unsafe('SELECT …', […])`. Kallstedene trenger
 * derfor ingen endring.
 *
 * `unsafe` sto lenge utenfor, under antakelsen om at den bare brukes til
 * skrivinger og migrasjoner. Den brukes også til lesninger på kapittelsida
 * (`blob-forfilter.ts`, `bible.ts`), og der ble vår egen maxLifetime en 503 til
 * leseren på 0,03 s mens basen var frisk (#117). En `unsafe` som IKKE er en
 * lesning går rett til poolen og returnerer poolens eget spørreobjekt, så
 * `.simple()` i `schema.ts` virker som før. `sql.begin(…)` og alt annet treffer
 * poolen direkte, uendret — transaksjoner er skrivinger, som ikke skal gjentas.
 * En skriving som står alene, gjentas bare etter en deadlock: da er den angret (#600).
 *
 * Eksportert for vaktene i `test/db-retry-budget.test.ts` og
 * `test/db-retry-unsafe.test.ts`: regelen skal kunne måles mot en «pool» som
 * bare er svaret sitt, uten en database som er nede.
 */
export function withRetry(base: SQL): SQL {
  const unsafe = (query: string, ...rest: unknown[]) => {
    const run = () => (base.unsafe as (...a: unknown[]) => unknown).call(base, query, ...rest);
    return typeof query === 'string' && isReadOnly(query) ? retryRead(run) : run();
  };
  return new Proxy(base, {
    apply(target, thisArg, args: unknown[]) {
      const strings = args[0] as TemplateStringsArray | undefined;
      const run = () => Reflect.apply(target as unknown as (...a: unknown[]) => unknown, thisArg, args);
      const first = strings?.[0] ?? '';
      if (isReadOnly(first)) return retryRead(run);
      return /^\s*(INSERT|UPDATE|DELETE|REPLACE)\b/i.test(first) ? retryDeadlock(run) : run();
    },
    get(target, prop, receiver) {
      return prop === 'unsafe' ? unsafe : Reflect.get(target, prop, receiver);
    },
  }) as SQL;
}

/** Gjentar en lesning så lenge feilen er en forbindelsesfeil og budsjettet rekker. */
function retryRead(run: () => unknown): Promise<unknown> {
  // Forespørselens deadline om vi er i en, ellers vår egen (skriptene).
  // Leses her, i den synkrone delen av kallet, mens konteksten er vår.
  const store = budsjett.getStore();
  return (async () => {
    const deadline = store ? store.deadline : Date.now() + retryBudgetMs();
    let wait = 200;
    for (;;) {
      try {
        return await run();
      } catch (err) {
        if (!isConnectionError(err)) throw err;
        if (Date.now() + wait >= deadline) throw err;
        await sleep(wait);
        wait = Math.min(wait * 2, RETRY_BACKOFF_MAX_MS);
      }
    }
  })();
}

export function getSql(): SQL {
  if (forSearches && inSearch.getStore()) return (searchPool ??= createPool(1)).sql;
  return (pagePool ??= createPool(forSearches ? Math.max(1, poolMax() - 1) : poolMax())).sql;
}

export async function closeSql(): Promise<void> {
  const open = [pagePool, searchPool];
  pagePool = null;
  searchPool = null;
  for (const pool of open) await pool?.base.end();
}
