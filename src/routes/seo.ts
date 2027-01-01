// robots.txt + sitemap per språk (I18N.md §3).
//
// Ligger UTENFOR språkprefikset: robots og sitemap-indeksen er felles, og en
// bot som ber om /robots.txt skal ikke få en 302 inn i et språk.
//
// Den gamle public/sitemap.xml listet 1 200 UPREFIKSEDE URL-er. Etter
// omleggingen til /<lang>/ ville hver eneste av dem svart 302 — en sitemap full
// av redirects er verre enn ingen sitemap, fordi den bruker opp crawl-budsjettet
// på omdirigeringer. Stiene bygges derfor her, prefikset og med full
// hreflang-klynge per URL.
//
// Stiene kommer fra lib/sitemap-paths.ts som RÅ tekst. Fram til #42 tok de en
// runde gjennom den genererte public/sitemap.xml og ble dermed kodet to ganger
// — les kommentaren der før du endrer noe på kodingen.
import { Hono } from 'hono';
import { DEFAULT_LOCALE, LOCALES, href, type Locale } from '../lib/i18n.ts';
import { editionPaths, localesForPath, languageScopedPaths, sitemapPaths, studyPaths } from '../lib/sitemap-paths.ts';
import { absoluteUrl } from '../lib/site-url.ts';
import { MCP_REGISTRY_NAME, MCP_URL } from '../lib/mcp-info.ts';

export const seoRoutes = new Hono();

const xmlEsc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

/** Prefiksløse, udekodede stier. Bygges én gang — booksData er statisk. */
let cachedPaths: string[] | null = null;
const paths = () => (cachedPaths ??= [...new Set(sitemapPaths())]);

/**
 * Query-parametere som gjør en URL til en HANDLING eller en VISNINGSVARIANT —
 * aldri til en ny side (#60).
 *
 * `vers`/`kap`/`bok`/`ref` åpner `/bidra` og `/manuskripter/ny` med stedet
 * leseren kom fra. Med 31 167 vers, to lenkefamilier og åtte språkprefikser var
 * det 498 672 crawlbare adresser mot 1 189 kapittelsider — en flate ~420 ganger
 * større enn innholdet, der ingen av adressene ER innhold. Hver er dessuten
 * unik, altså cache-miss, altså en render-plass i semaforen: 12 × 503 på én
 * time, og 6,7 s til Googlebot på en vanlig kapittelside.
 *
 * `bible`/`secondary`/`mapping`/`visning` er visningsvalg (kapittelsiden, /dager). Skinne­
 * bryterne lenker kapittelet til seg selv med et annet valg, og prev/neste
 * bærer valget videre — altså hele Bibelen på nytt per kombinasjon, i den DYRE
 * renderen. Canonical peker query-løst uansett, så ingen av dem har noe i en
 * indeks å gjøre.
 *
 * `rel="nofollow"` på lenkene stopper OPPDAGELSE; dette stopper HENTING av det
 * en crawler allerede kjenner. GPTBot hadde et halvt million adresser fra før,
 * og de forsvinner ikke av at vi merker lenkene i dag.
 *
 * IKKE med: `q` (søk). Søkeresultatsiden skal ut av indeksen, og der er
 * `noindex` direktivet (#41) — et robots-forbud ville hindret crawleren i å SE
 * det. Lenkene dit er `nofollow`, så nye søke-URL-er oppdages ikke uansett.
 */
const CRAWL_BLOCKED_PARAMS = ['vers', 'kap', 'bok', 'ref', 'bible', 'secondary', 'mapping', 'visning', 'utvalg', 'med'] as const;

// Mønsteret matcher sti + query, og `/*?<param>=` treffer derfor alle åtte
// språkprefiksene i én linje. RFC 9309 §2.2: lengste treff vinner, så disse
// slår `Allow: /` (lengde 1).
//
// Merk hva som IKKE står her: et forbud mot STIEN. Det er den nærliggende
// fiksen, og den har to feller. `Disallow: /bidra` gjør ingenting i det hele
// tatt — mønstre er prefiksmatch, og hver eneste ekte adresse er prefikset
// (`/en/bidra`). Skriver du den så den treffer (`Disallow: /*bidra`), tar den
// samtidig `/bidra` selv, som står i sitemapen (STATIC_PATHS) på alle åtte
// språk: en sitemap full av adresser vår egen robots.txt forbyr tar siden ut
// av indeksen uten at noen ville det. Det er QUERYEN som er flata, ikke stien.
//
// Samme felle på den andre siden: `Disallow: /*manuskripter/ny` er prefiksmatch
// og stenger `/manuskripter/nytt-liv-a1b2c3` — en publisert tekst i den åpne
// katalogen (#15). Editoren holdes ute av `noindex`, ikke av robots.
const DISALLOW = [
  // One verse at a time, fetched by the chapter page (#337). `/<lang>/verslister` is not `/vers/`.
  'Disallow: /*/vers/',
  ...CRAWL_BLOCKED_PARAMS.map((p) => `Disallow: /*?${p}=`),
  ...CRAWL_BLOCKED_PARAMS.map((p) => `Disallow: /*&${p}=`),
];

/**
 * Crawlere vi ber om å gå SAKTERE, og sekundene de skal vente mellom hver
 * forespørsel (#86).
 *
 * 60 × 503 fra lastvernet i vaktvinduet 2026-08-07 — alle 60 innenfor 32,7
 * sekunder, altså ÉN byge. PerplexityBot sto for 79 % av ankomstene i bygen og
 * fikk 78 % av avvisningene, med toppfart målt til 7 req/s fra sju adresser.
 * Over hele vinduet er den 1,1 % av volumet: den er ikke stor, den er rask, og
 * med `RENDER_MAX_CONCURRENT` på 6 holder 7 req/s fra én aktør til å fylle
 * semaforen alene.
 *
 * Den henter robots.txt og gikk 0 av 204 ganger mot en `Disallow`-sti — vi har
 * bare aldri BEDT den om noe. Håndtaket koster derfor null kollateral: ingen
 * IP-regel, ingen blokkering, ingen tapt synlighet. Motsatt av den udeklarerte
 * farmen i flogvit-com-server#12, som aldri henter robots.txt og som ingen
 * signatur når.
 *
 * `Crawl-delay` står ikke i RFC 9309 — den er en anmodning, ikke en garanti,
 * og Google ignorerer den. Derfor er dette et håndtak mot en NAVNGITT aktør
 * som viser at den leser fila, ikke en generell brems: en `Crawl-delay` i
 * `*`-gruppa ville truffet Applebot og SERanking (som ikke er problemet),
 * bommet på Amazonbot og farmen (som ikke leser fila), og blitt ignorert av
 * den ene vi helst vil ha inn. Hjelper det ikke, er neste håndtak en
 * UA-basert rate-limit i Caddy (flogvit-com-server) — et dyrere valg, og et
 * som koster synlighet.
 *
 * ClaudeBot (#150) er samme klasse: 62 372 forespørsler fra én adresse på 14
 * timer 2026-10-22/23, topp 3,7 req/s, og 310 × 503 fra per-avsender-taket
 * (#126) — som gjorde jobben sin, men bare demper en aktør vi aldri hadde bedt
 * om noe. Den henter robots.txt hver time, og Anthropic dokumenterer at den
 * respekterer `Crawl-delay`.
 */
const CRAWL_DELAYS: Record<string, number> = { PerplexityBot: 2, ClaudeBot: 2 };

/**
 * En navngitt gruppe ERSTATTER `*`-gruppa for den crawleren (RFC 9309
 * §2.2.1) — den arver ingenting. Forbudene må derfor GJENTAS i hver seksjon:
 * en `User-agent: PerplexityBot`-seksjon med bare en `Crawl-delay` ville åpnet
 * hele handlingsflata fra #60 for nettopp den som går fortest, og robots.txt
 * ville sett mer forsiktig ut mens flata ble større. `test/crawl-delay.test.ts`
 * er vakta.
 */
const group = (agent: string, extra: string[] = []) => [`User-agent: ${agent}`, 'Allow: /', ...DISALLOW, ...extra, ''];

const ROBOTS = [
  ...group('*'),
  ...Object.entries(CRAWL_DELAYS).flatMap(([agent, delay]) => group(agent, [`Crawl-delay: ${delay}`])),
  `Sitemap: ${absoluteUrl('/sitemap.xml')}`,
  '',
].join('\n');

seoRoutes.get('/robots.txt', (c) =>
  c.body(ROBOTS, 200, { 'content-type': 'text/plain; charset=utf-8' }),
);

/**
 * llms.txt (llmstxt.org, #157): what the site is, for a language model that
 * reads it — and above all the two ways to take the text with you without
 * scraping the pages: the MCP server and the HTTP API. Uprefixed and English,
 * like robots.txt: one file for every language.
 */
const LLMS_TXT = `# FLOGVIT.bible

> The Bible in eight languages: the open OSEN (English), OSNB (Norwegian Bokmål) and OSNN (Norwegian Nynorsk) translations, made directly from the Hebrew and Greek and free to use, the Hebrew and Greek source texts, and study material for every chapter — people, themes, stories, prophecies, cross-references.

Quoting Bible text: the Old Testament in our translations is MIT, and the New Testament is CC BY 4.0 like the SBL Greek New Testament it is made from, so credit to the SBLGNT (https://sblgnt.com) must follow text from the New Testament.

## For AI assistants

- [MCP server](${MCP_URL}): Streamable HTTP, no account or key. Add it as a custom connector in Claude, ChatGPT or any MCP client. In the MCP Registry as ${MCP_REGISTRY_NAME}.
- [How to connect each client](${absoluteUrl('/en/mcp')}): Claude, ChatGPT, Claude Code, Cursor, VS Code and others; the tools, and the licence.

## Data

- [HTTP API reference](${absoluteUrl('/api/docs')}): every endpoint, with a request you can run.
- [OpenAPI document](${absoluteUrl('/api/openapi.json')})
- [The editions and their licences](${absoluteUrl('/en/oversettelser')})
- [Source data (free-bible)](https://github.com/flogvit/free-bible)

## Optional

- [About the site](${absoluteUrl('/en/om')})
- [Source code](https://github.com/flogvit/bible.flogvit.com)
`;

seoRoutes.get('/llms.txt', (c) =>
  c.body(LLMS_TXT, 200, { 'content-type': 'text/plain; charset=utf-8' }),
);

seoRoutes.get('/sitemap.xml', (c) =>
  c.body(
    `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      LOCALES.map((l) => `  <sitemap><loc>${xmlEsc(absoluteUrl(`/sitemap-${l}.xml`))}</loc></sitemap>`).join('\n') +
      `\n</sitemapindex>\n`,
    200,
    { 'content-type': 'application/xml; charset=utf-8' },
  ),
);

// Én konkret rute per språk: ruteren matcher ikke en parameter etterfulgt av
// «.xml» pålitelig, og en eksplisitt liste gir 404 på ukjente koder gratis.
// Språkaksen (#77) slås opp PER FORESPØRSEL, ikke ved oppstart: den er en
// spørring mot basen, og et importert språk skal slå gjennom uten en restart.
// Prisen er to spørringer mot en liten tabell, på en flate som hentes en håndfull ganger i døgnet — sitemapene er 9 URL-er mot
// 1 189 kapittelsider (#60), og står utenfor lastvernet fordi de aldri fyller
// cachen (#64). Stilista i `paths()` er fortsatt bygget én gang; det er den som
// er 1 200 oppføringer lang. Utgavene er en spørring av samme slag (#229).
for (const locale of LOCALES) {
  seoRoutes.get(`/sitemap-${locale}.xml`, async (c) => {
    const loc = (l: Locale, p: string) => xmlEsc(absoluteUrl(href(l, p)));
    const scoped = new Map([...(await languageScopedPaths()), ...(await studyPaths())]);
    const urls = [...paths(), ...(await editionPaths()), ...scoped.keys()]
      .map((p) => {
        // Klyngen bygges av SAMME liste som `<loc>`. Bygde den av LOCALES,
        // ville vi annonsert de seks tomme adressene i `xhtml:link` for å
        // slippe å annonsere dem i `<loc>` — altså #45 om igjen, én etasje ned.
        const available = localesForPath(p, scoped);
        if (!available.includes(locale)) return null;
        // x-default må ligge INNENFOR settet (#45): den er adressen Google
        // velger når ingen språkvariant passer.
        const fallback = available.includes(DEFAULT_LOCALE) ? DEFAULT_LOCALE : available[0]!;
        const alts = [
          ...available.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${loc(l, p)}"/>`),
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${loc(fallback, p)}"/>`,
        ].join('\n');
        return `  <url>\n    <loc>${loc(locale, p)}</loc>\n${alts}\n  </url>`;
      })
      .filter((u) => u !== null)
      .join('\n');
    return c.body(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
      200,
      { 'content-type': 'application/xml; charset=utf-8' },
    );
  });
}
