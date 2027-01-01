// Åpen katalog for manuskripter (#15, del 2) — forfatterens og reviewerens side.
//
// Tre adskilte flater i én fil, med hver sin port:
//
//   - Forfatteren (`requirePlus`): melde inn, se status, trekke tilbake.
//     Publisering forutsetter at manuskriptet er lagret i skyen, altså plus.
//   - Leseren (åpen): rapportere en oppføring. Ingen konto — den som ser noe
//     galt er som regel ikke innlogget, og et krav om konto ville gjort
//     rapportering til noe bare våre egne kunne gjøre.
//   - Reviewen (`x-review-token`): køen og avgjørelsen, transporten for
//     scripts/publications-review.ts. Samme mønster som contrib: uten
//     REVIEW_TOKEN i env FINNES ikke endepunktene (404), så en
//     feilkonfigurert prod lekker ingenting.

import { Hono } from 'hono';
import type { Context, Next } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { isReviewer, requirePlus } from '../../lib/session.ts';
import {
  changesIn,
  decidePublication,
  DECISIONS,
  getPublicationForReview,
  listOwnPublications,
  listPendingPublications,
  listReportedPublications,
  openCatalog,
  openPublication,
  inWords,
  reportPublication,
  submitPublication,
  withdrawPublication,
  type Decision,
  type PendingPublication,
} from '../../lib/publications.ts';
import { getBookInfoById } from '../../lib/books-data.ts';
import { NO_CACHE } from './util.ts';
import { registrerMinnekilde } from '../../lib/minne-regnskap.ts';
import { rateLimiter } from '../../lib/rate-limit.ts';
import { senderOf } from '../../lib/sender.ts';

const r = new Hono<AppEnv>();

// 30/min: en forfatter som retter og publiserer på nytt et par ganger skal ALDRI
// treffe taket — det er løpske klienter det stopper, ikke redigering.
const submitLimit = rateLimiter<string>(30);
registrerMinnekilde('publications/submitLimit', submitLimit.maaling);
// Rapportering er anonym, så nøkkelen er avsenderen kanten skrev — høyre ledd
// i X-Forwarded-For, aldri klientens egen påstand til venstre (#103). Taket er
// lavt: tallet er et signal til en reviewer, og en enkelt kilde skal ikke kunne
// blåse det opp.
const reportLimit = rateLimiter<string>(5);
registrerMinnekilde('publications/reportLimit', reportLimit.maaling);

export const clientKey = (c: Context<AppEnv>): string => senderOf(c) ?? 'ukjent';

/** The script has the token; the review page has a reviewer who is signed in, with the CSRF token of the session. */
async function requireReviewer(c: Context<AppEnv>, next: Next): Promise<Response | void> {
  if (isReviewer(c.var.user) && c.var.user.csrf && c.req.header('x-csrf') === c.var.user.csrf) return next();
  return requireReviewToken(c, next);
}

async function requireReviewToken(c: Context<AppEnv>, next: Next): Promise<Response | void> {
  const token = process.env.REVIEW_TOKEN;
  if (!token) return c.json({ error: 'Not found' }, 404);
  if (c.req.header('x-review-token') !== token) return c.json({ error: 'forbidden' }, 403);
  await next();
}

// ── Leseren: rapportér ───────────────────────────────────────────────────
//
// Står FØRST fordi den er åpen: `requirePlus` under gjelder resten.
r.post('/report/:slug', async (c) => {
  if (!reportLimit(clientKey(c))) return c.json({ error: 'Too many requests' }, 429);
  await reportPublication(c.req.param('slug'));
  // Samme svar for ukjent og kjent slug: knappen skal ikke kunne brukes til å
  // kartlegge hva som finnes i katalogen.
  return c.json({ reported: true }, 200, NO_CACHE);
});

// The catalogue for the apps (#433). Open, as the pages are.
r.get('/catalog', async (c) => {
  const page = c.req.query('page') ?? '1';
  if (!/^[1-9][0-9]{0,5}$/.test(page)) return c.json({ error: 'bad_page' }, 400);
  const { q, book, language } = c.req.query();
  if (book && !getBookInfoById(Number(book))) return c.json({ error: 'bad_book' }, 400);
  return c.json(await openCatalog(Number(page), { q: q?.slice(0, 200), book: Number(book) || undefined, language }), 200, NO_CACHE);
});

r.get('/catalog/:slug', async (c) => {
  const publication = await openPublication(c.req.param('slug'));
  if (!publication) return c.json({ error: 'not_found' }, 404, NO_CACHE);
  return c.json({ publication }, 200, NO_CACHE);
});

// ── Reviewen: kø og avgjørelse ───────────────────────────────────────────

// Begge køene er PAGINERT, og svaret bærer `total` (#81). Uten det kunne
// CLI-en bare skrive antallet den fikk — «Til vurdering (50)» — og en
// innsending bak sideskillet var usynlig for den eneste som kan slippe den ut.
/** As the script shows it: in words, and with what is changed since the text that is out. */
const toRead = ({ out, ...p }: PendingPublication) => ({ ...p, content: inWords(p.dataType, p.content), changes: changesIn({ ...p, out }) });
r.get('/pending', requireReviewToken, async (c) => {
  const page = Number(c.req.query('side') ?? '1');
  const [pending, reported] = await Promise.all([listPendingPublications(page), listReportedPublications(page)]);
  const queue = (q: typeof pending) => ({ ...q, items: q.items.map(toRead) });
  return c.json({ pending: queue(pending), reported: queue(reported) }, 200, NO_CACHE);
});

/**
 * GET /api/publications/review/:slug — én oppføring, uansett hvor i køen den
 * står. Det er dette som gjør at ingenting blir uavgjørbart bak et sideskille.
 */
r.get('/review/:slug', requireReviewToken, async (c) => {
  const publication = await getPublicationForReview(c.req.param('slug') ?? '');
  if (!publication) return c.json({ error: 'not_found' }, 404, NO_CACHE);
  return c.json({ publication: toRead(publication) }, 200, NO_CACHE);
});

r.post('/decide', requireReviewer, async (c) => {
  const body = (await c.req.json().catch(() => null)) as
    | { slug?: string; status?: string; note?: string; seen?: number }
    | null;
  const slug = body?.slug?.trim();
  const status = body?.status;
  if (!slug) return c.json({ error: 'slug_required' }, 400);
  if (!DECISIONS.includes(status as Decision)) return c.json({ error: 'bad_status' }, 400);
  const ok = await decidePublication(slug, status as Decision, body?.note?.trim() || null, typeof body?.seen === 'number' ? body.seen : null);
  if (ok === 'changed') return c.json({ error: 'changed' }, 409, NO_CACHE);
  return c.json({ decided: ok }, ok ? 200 : 404, NO_CACHE);
});

// ── Forfatteren ──────────────────────────────────────────────────────────

r.use('*', requirePlus);

/** GET /api/publications — forfatterens egne oppføringer, uansett status. */
r.get('/', async (c) => {
  const publications = await listOwnPublications(c.var.user!.id);
  return c.json({ publications }, 200, NO_CACHE);
});

/**
 * POST /api/publications — {itemId} → oppføringen, med status `pending`.
 *
 * Ny innsending av noe som alt er godkjent er også `pending`: reviewen godkjente en
 * TEKST. Den teksten står i katalogen til den nye er godkjent (#658), og `isOut` sier det.
 */
r.post('/', async (c) => {
  const user = c.var.user!;
  if (!submitLimit(String(user.id))) return c.json({ error: 'Too many requests' }, 429);
  const body = (await c.req.json().catch(() => null)) as { itemId?: string } | null;
  const itemId = body?.itemId?.trim();
  if (!itemId) return c.json({ error: 'itemId_required' }, 400);

  const publication = await submitPublication(user.id, itemId, user.displayName ?? null);
  // Ikke funnet, ikke brukerens, eller tomt manuskript: samme svar.
  if (!publication) return c.json({ error: 'not_found' }, 404);
  return c.json({ publication }, 200, NO_CACHE);
});

/** DELETE /api/publications/:itemId — forfatteren trekker oppføringen. */
r.delete('/:itemId', async (c) => {
  const withdrawn = await withdrawPublication(c.var.user!.id, c.req.param('itemId'));
  return c.json({ withdrawn }, 200, NO_CACHE);
});

export default r;
