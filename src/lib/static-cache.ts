// Cache-headere for CSS og JS.
//
// `serveStatic` fra hono/bun sender hverken `Cache-Control`, `ETag` eller
// `Last-Modified`. HTML-en har `max-age=300` (page-cache.ts), så etter en deploy
// får en tilbakevendende leser NY HTML med GAMMEL CSS — et halvt design, med
// tomrom der oppsettet er endret. Nettleseren kunne ikke engang spørre om fila
// var endret, for det fantes ingen validator å spørre med.
//
// Løsningen er den konservative: `no-cache` betyr «bruk gjerne kopien din, men
// SPØR først». Med en sterk ETag koster det ett betinget kall som svarer 304 med
// tom kropp — noen hundre byte — i stedet for hele fila.
//
// I TILLEGG versjoneres URL-ene layout skriver ut (`assetUrl`), fordi ETag-en
// alene bare løser framtidig foreldelse: en kopi som ALLEREDE ligger i en
// nettleser uten validator blir liggende. Med `?v=<innholdshash>` er den gamle
// oppføringen irrelevant fra første sidevisning — og siden URL-en da er
// innholdsadressert, kan den caches hardt.

import { readFileSync } from 'node:fs';
import type { MiddlewareHandler } from 'hono';
import { registrerMinnekilde } from './minne-regnskap.ts';

interface Entry {
  etag: string;
  mtimeMs: number;
  size: number;
}

/** The `?v=` of a content hash: `assetUrl()` writes it, `staticCache()` recognises it. */
const versionOf = (hash: string) => hash.slice(0, 8);

const etags = new Map<string, Entry>();
// Vokser med ANTALL statiske filer som er servert, ikke med trafikken — den
// er altså bundet av imaget. Meldt likevel: et regnskap som bare viser de
// mistenkte kan ikke brukes til å frikjenne noen (#110).
registrerMinnekilde('static-cache/etags', () => ({ oppforinger: etags.size }));

/**
 * Sterk ETag fra innholdet. Cachet på (mtime, size) slik at fila leses én gang
 * per versjon — i prod endrer den seg bare når et nytt image rulles ut.
 */
async function etagFor(path: string): Promise<string | null> {
  const file = Bun.file(path);
  const stat = await file.stat().catch(() => null);
  // En KATALOG stat-er helt fint — det er `arrayBuffer()` under som kaster
  // EISDIR, altså forbi et `!stat`-vern (#95). `isFile()` er det som skiller
  // dem, og alt som ikke er en vanlig fil har ingen ETag å gi.
  if (!stat || !stat.isFile()) return null;

  const cached = etags.get(path);
  if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) return cached.etag;

  const hash = Bun.hash(await file.arrayBuffer()).toString(16);
  const etag = `"${hash}"`;
  etags.set(path, { etag, mtimeMs: stat.mtimeMs, size: stat.size });
  return etag;
}

/**
 * Legges FØR `serveStatic`. Svarer 304 selv når leserens kopi er gyldig, og
 * merker ellers svaret slik at neste forespørsel kan gjøre det samme.
 */
/**
 * `/css/home.css` → `/css/home.css?v=<hash>`.
 *
 * ETag-en over løser bare FRAMTIDIG foreldelse. En kopi som allerede ligger i
 * en nettleser uten validator blir liggende til den tilfeldigvis utløper, så
 * lesere som var innom før fiksen ville fortsatt sett gammelt design. Endrer vi
 * URL-en, er den gamle oppføringen irrelevant fra første sidevisning.
 *
 * Hashen er av INNHOLDET, så den endrer seg bare når fila gjør det — en deploy
 * som ikke rører CSS-en beholder cachen.
 *
 * Modulimportene inne i `public/js/` (`./locale.js`, `./dom.js` …) får sin
 * versjon av `importMap()` under.
 */
const versioned = new Map<string, string>();
registrerMinnekilde('static-cache/versioned', () => ({ oppforinger: versioned.size }));

export function assetUrl(path: string): string {
  const known = versioned.get(path);
  if (known) return known;
  let url = path;
  try {
    // Synkron lesing: layout rendres synkront, filene er små, og hver fil leses
    // nøyaktig én gang per prosess.
    url = `${path}?v=${versionOf(Bun.hash(readFileSync(`./public${path}`)).toString(16))}`;
  } catch {
    // Fila finnes ikke (eller er uleselig) — uversjonert URL er riktigere enn
    // å ta ned sida for en manglende stilfil.
  }
  versioned.set(path, url);
  return url;
}

const transpiler = new Bun.Transpiler({ loader: 'js' });
const imports = new Map<string, string[]>();
registrerMinnekilde('static-cache/imports', () => ({ oppforinger: imports.size }));

/** The modules a script imports itself, `import()` too, as paths under `public/`. */
function importsOf(path: string): string[] {
  let found = imports.get(path);
  if (!found) {
    try {
      const source = readFileSync(`./public${path}`, 'utf8');
      found = transpiler.scanImports(source).map((i) => new URL(i.path, `http://x${path}`).pathname);
    } catch {
      found = []; // As in assetUrl(): a missing script does not take the page down.
    }
    imports.set(path, found);
  }
  return found;
}

/** Every module the scripts reach through their imports. */
export function importedModules(scripts: readonly string[]): string[] {
  const reached = new Set<string>();
  const visit = (path: string) => {
    for (const module of importsOf(path)) {
      if (reached.has(module)) continue;
      reached.add(module);
      visit(module);
    }
  };
  scripts.forEach(visit);
  return [...reached];
}

/**
 * The import map that gives every module the page's scripts import its version
 * (#375). `./dom.js` in a script has none, and the service worker answered it
 * with the copy from the last visit: a new script that needed something the old
 * module lacks never started. A browser without import maps does as before.
 */
export function importMap(scripts: readonly string[]): string {
  return JSON.stringify({ imports: Object.fromEntries(importedModules(scripts).map((path) => [path, assetUrl(path)])) });
}

/**
 * Stiene appen serverer fra `public/`. ÉN sannhet, delt av cache-middlewaren,
 * fall-gjennom-svaret under og vakta — to lister ville vært to steder å glemme
 * en ny montering.
 */
export const STATIC_MOUNTS = ['/css/', '/js/', '/img/', '/styles.css', '/og.png'] as const;

/**
 * Legges ETTER `serveStatic`: under en statisk montering svares det aldri som
 * en SIDE. `/js/` er ingen adresse i side-navnerommet, så locale-forhandlingen
 * lovte `/en/js/` — som heller ikke finnes (302 → 301 → 404), altså to hopp og
 * en render-plass for et svar som uansett er «her er ingenting». Samme regel
 * som under `/og/` (#84). Bare KATALOG-monteringene: en fil-montering som
 * mangler (`/og.png`) har alt punktum i stien og 404-er av seg selv.
 *
 * Roten teller BEGGE veier (#96): `/js` uten skråstrek er formen en skanner —
 * og et menneske — faktisk skriver, og `startsWith('/js/')` ser den ikke.
 * Stien har heller ikke punktum, så `NOT_A_PAGE` (#64) ser ingen fil, og den
 * gikk dermed videre i locale-forhandlingen til `/en/js`: 302 → 404-SIDE,
 * altså den samme omveien og den samme render-plassen bak semaforen. Roten
 * matches EKSAKT, ellers ville en sideadresse som bare deler bokstavene
 * (`/jsonfil`) blitt slukt av monteringen.
 */
export function staticMountNotFound(prefixes: readonly string[]): MiddlewareHandler {
  const dirs = prefixes.filter((p) => p.endsWith('/'));
  const roots = dirs.map((p) => p.slice(0, -1));
  return async (c, next) => {
    const path = c.req.path;
    if (!dirs.some((p) => path.startsWith(p)) && !roots.includes(path)) return next();
    return c.text('Not Found', 404);
  };
}

export function staticCache(prefixes: readonly string[]): MiddlewareHandler {
  return async (c, next) => {
    const path = c.req.path;
    if (!prefixes.some((p) => path.startsWith(p))) return next();
    // Ingen stier ut av public/ — `..` skal aldri nå filsystemet.
    if (path.includes('..')) return next();

    const etag = await etagFor(`./public${path}`);
    if (!etag) return next();

    // Med `?v=<innholdshash>` er URL-en innholdsadressert: endres fila, endres
    // URL-en. Da kan den caches hardt. Uten `v` er `no-cache` riktig — da må
    // leseren spørre, og ETag-en gjør svaret billig (304, tom kropp).
    //
    // The hash of ANOTHER version gets the same as none (#380): a page from
    // before the deploy asks with the old hash and is sent the file we have now,
    // which must not be kept for a year under that address.
    const cacheControl = c.req.query('v') === versionOf(etag.slice(1, -1))
      ? 'public, max-age=31536000, immutable'
      : 'public, no-cache';

    if (c.req.header('if-none-match') === etag) {
      return c.body(null, 304, { ETag: etag, 'Cache-Control': cacheControl });
    }

    await next();
    c.header('ETag', etag);
    c.header('Cache-Control', cacheControl);
  };
}
