// Åpen katalog for manuskripter (GitHub #15, del 2) og leseplaner (#571).
//
// Del 1 var den SKJULTE lenken: `/delt/<token>`, der lenken er tilgangen. Dette
// er det motsatte — en offentlig, listbar katalog. Det gir én ny risiko del 1
// ikke hadde: alt som er listbart, er verdt å spamme. Derfor review.
//
// REVIEW-MODELLEN: manuell godkjenning av hver publisering. Issuen lister fire
// alternativer; dette er det minste å bygge, og med dagens volum rekker det.
// Det viktige er at det kan VOKSE uten å rives: «betrodd konto etter N
// godkjente» er et spørsmål mot de samme radene, og etterhånds-moderering er
// rapportknappen som allerede står der.
//
// Tre valg som er verdt å kjenne før du endrer noe:
//
//   1. **Teksten fryses ved innsending.** Reviewen godkjenner en TEKST, ikke et
//      løfte. Leses manuskriptet live fra sync_items, kan en godkjent forfatter
//      bytte det ut med reklame i etterkant, og godkjenningen blir en vaskeri-
//      tjeneste. Redigering endrer derfor ikke katalogen. En ny innsending går
//      til `pending`, og den godkjente teksten blir stående til den nye er
//      godkjent (#658): `devotional_publications` er det som sist ble sendt inn,
//      `published_texts` er det som er ute, og alt leseren ser, kommer derfra.
//   2. **Sletting virker likevel.** Katalogsidene sjekker at kilderaden i
//      sync_items fortsatt finnes og ikke er slettet, akkurat som delingslenkene
//      (#15 del 1). Sletter forfatteren manuskriptet, forsvinner oppføringen —
//      øyeblikksbildet er for integritet, ikke for å holde på noe eieren har
//      fjernet.
//   3. **Rapporter skjuler ingenting av seg selv.** Tallet er et signal til den
//      som reviewer. Automatisk skjuling ved N rapporter ville gjort knappen til
//      et nedtakingsvåpen for hvem som helst.
//
// Å PUBLISERE forutsetter at manuskriptet er lagret i skyen, altså plus
// (husking=plus). Å LESE katalogen er gratis, som resten av appen.

import type { SQL } from 'bun';
import { getSql } from './db.ts';
import { clearPageCache } from './page-cache.ts';
import { foundBy } from './publication-search.ts';
import { searchFold } from './search-fold.ts';
import { collectionAsText, sharedCollection, type CollectionKind, type SharedCollection, type SharedPart } from './shared-collection.ts';
import { planAsText, sharedPlan, type SharedPlan } from './shared-plan.ts';
import { sharedContent, type SharedDevotional } from './shares.ts';
import { onlyChanged, textChanges, type Line } from './text-changes.ts';
import { parseData } from './user-data.ts';

export type PublicationStatus = 'pending' | 'approved' | 'rejected';

/** What can be published, by the name the synced item has. */
export type Published = 'devotionals' | 'collections' | 'readingPlans';

/** The two shelves of the catalogue (#15, #571). A book or a series stands among the manuscripts (#688). */
export type Shelf = 'devotionals' | 'readingPlans';
const ON_SHELF: Record<Shelf, Published[]> = { devotionals: ['devotionals', 'collections'], readingPlans: ['readingPlans'] };

export interface Publication {
  slug: string;
  itemId: string;
  dataType: Published;
  authorName: string | null;
  title: string;
  status: PublicationStatus;
  reviewNote: string | null;
  reports: number;
  submittedAt: number;
  decidedAt: number | null;
  /** Is there a text of it in the catalogue? The one that waits, or was turned down, may be another (#658). */
  isOut: boolean;
  /** The language it is written in, and the books of the Bible it refers to (#647). Of what is in the catalogue. */
  language: string | null;
  books: number[];
}

export interface PublicationWithContent extends Publication {
  content: string;
}

const MAX_TITLE = 255;
/** Ett manuskript er en tekst, ikke et arkiv — taket stopper feilbruk, ikke bruk. */
const MAX_CONTENT = 200_000;
/** A plan is kept as JSON and cannot be cut; a longer one is refused. */
const MAX_PLAN = 1_000_000;
/** The same for a book: the Bible itself is four million signs. */
const MAX_COLLECTION = 4_000_000;

/**
 * Lesbar tittel-slug + seks tilfeldige tegn.
 *
 * Tilfeldigheten er ikke en hemmelighet (katalogen er listbar) — den gjør
 * adressen UNIK og STABIL uten å bruke en rad-id. To manuskripter kan hete det
 * samme, og tittelen kan endres senere uten at adressen dør (#40).
 */
export function publicationSlug(title: string, random = crypto.getRandomValues(new Uint8Array(8))): string {
  const base = title
    .toLowerCase()
    .replace(/[æ]/g, 'ae').replace(/[ø]/g, 'oe').replace(/[å]/g, 'aa')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
  const suffix = [...random].map((b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('').slice(0, 6);
  return base ? `${base}-${suffix}` : suffix;
}

const bookIds = (kept: unknown): number[] => String(kept ?? '').split(',').filter(Boolean).map(Number);

function toRow(r: Record<string, unknown>): Publication {
  return {
    slug: String(r.slug),
    itemId: String(r.item_id),
    dataType: r.data_type as Published,
    authorName: (r.author_name as string | null) ?? null,
    title: String(r.title),
    status: r.status as PublicationStatus,
    reviewNote: (r.review_note as string | null) ?? null,
    reports: Number(r.reports ?? 0),
    submittedAt: Number(r.submitted_at),
    decidedAt: r.decided_at == null ? null : Number(r.decided_at),
    isOut: Number(r.is_out) > 0,
    language: (r.language as string | null) ?? null,
    books: bookIds(r.books),
  };
}

/** A row of `published_texts`. */
const toOut = (r: Record<string, unknown>): PublicationWithContent => ({ ...toRow({ ...r, status: 'approved', is_out: 1 }), content: String(r.content) });

/** What was sent in last, and whether there is a text in the catalogue. After SELECT: Bun takes no query that begins with a part. */
const sentIn = (sql: SQL) => sql`p.*, EXISTS (SELECT 1 FROM published_texts o WHERE o.slug = p.slug) AS is_out FROM devotional_publications p`;

/** What is sent in, as it is with its author now: the source of the frozen copy. */
async function owned(userId: number, itemId: string): Promise<{ dataType: Published; title: string; content: string } | null> {
  const [row] = (await getSql()`
    SELECT data_type, data FROM sync_items
    WHERE user_id = ${userId} AND data_type IN ('devotionals', 'readingPlans', 'collections') AND item_id = ${itemId} AND deleted = 0
  `) as { data_type: Published; data: unknown }[];
  if (row?.data_type === 'readingPlans') {
    // A copy of a plan somebody else has shared is theirs to publish.
    const data = parseData<{ from?: string }>(row.data);
    const plan = data?.from ? null : sharedPlan(data);
    const content = JSON.stringify(plan);
    return plan && content.length <= MAX_PLAN ? { dataType: row.data_type, title: plan.name, content } : null;
  }
  if (row?.data_type === 'collections') {
    const collection = await sharedCollection(userId, parseData<unknown>(row.data));
    const content = JSON.stringify(collection);
    return collection && content.length <= MAX_COLLECTION ? { dataType: row.data_type, title: collection.name, content } : null;
  }
  const dev = row && parseData<SharedDevotional>(row.data);
  return dev ? { dataType: 'devotionals', title: dev.title?.trim() || '', content: sharedContent(dev).slice(0, MAX_CONTENT) } : null;
}

/** The plan in an entry, or null when it is something else. */
export const planIn = (p: { dataType: Published; content: string }): SharedPlan | null =>
  p.dataType === 'readingPlans' ? parseData<SharedPlan>(p.content) : null;
/** The book or the series in an entry, or null when it is something else. */
export const collectionIn = (p: { dataType: Published; content: string }): SharedCollection | null =>
  p.dataType === 'collections' ? parseData<SharedCollection>(p.content) : null;

/**
 * Melder et manuskript inn til katalogen, eller sender det inn PÅ NYTT.
 *
 * Ny innsending av noe som alt er godkjent, venter på svar som den første. Den
 * godkjente teksten står i katalogen imens, og blir stående om den nye avvises.
 * Slugen beholdes, så en adresse som har vært delt ikke dør av en retting.
 *
 * Returnerer null om manuskriptet ikke finnes hos brukeren — man publiserer
 * ikke noe man ikke eier, og et eget «finnes, men ikke din» ville vært et
 * oppslagsverktøy for andres item-id-er.
 */
export async function submitPublication(
  userId: number,
  itemId: string,
  authorName: string | null,
): Promise<Publication | null> {
  const sql = getSql();
  const source = await owned(userId, itemId);
  if (!source) return null;

  const { dataType, content } = source;
  const title = source.title.slice(0, MAX_TITLE);
  // Et tomt manuskript er ingenting å reviewe, og ville stått som en tom
  // oppføring i katalogen om det slapp gjennom.
  if (!title || !content.trim()) return null;

  const now = Date.now();
  const [existing] = (await sql`
    SELECT slug FROM devotional_publications WHERE user_id = ${userId} AND item_id = ${itemId}
  `) as { slug: string }[];
  const slug = existing?.slug ?? publicationSlug(title);
  if (existing) {
    await sql`
      UPDATE devotional_publications
      SET data_type = ${dataType}, title = ${title}, content = ${content}, author_name = ${authorName},
          status = 'pending', review_note = NULL, submitted_at = ${now}, decided_at = NULL
      WHERE slug = ${slug}
    `;
  } else {
    await sql`
      INSERT INTO devotional_publications (slug, user_id, item_id, data_type, author_name, title, content, status, submitted_at)
      VALUES (${slug}, ${userId}, ${itemId}, ${dataType}, ${authorName}, ${title}, ${content}, 'pending', ${now})
    `;
  }
  const [row] = (await sql`SELECT ${sentIn(sql)} WHERE p.slug = ${slug}`) as Record<string, unknown>[];
  return row ? toRow(row) : null;
}

/** Forfatteren trekker oppføringen. Adressen dør i samme øyeblikk. */
export async function withdrawPublication(userId: number, itemId: string): Promise<boolean> {
  const sql = getSql();
  const [before] = (await sql`
    SELECT slug FROM devotional_publications WHERE user_id = ${userId} AND item_id = ${itemId}
  `) as { slug: string }[];
  if (!before) return false;
  await takeDown(sql, before.slug);
  await sql`DELETE FROM devotional_publications WHERE slug = ${before.slug}`;
  return true;
}

/** Out of the catalogue, and out of the searches that are kept (#647). */
async function takeDown(sql: SQL, slug: string): Promise<void> {
  await sql`DELETE FROM published_texts WHERE slug = ${slug}`;
  clearPageCache();
}

/** The author has deleted the source of an entry, and it is gone with it: also from the searches that are kept (#647). */
export async function sourceDeleted(userId: number, itemIds: string[]): Promise<void> {
  if (itemIds.length === 0) return;
  const sql = getSql();
  const [out] = (await sql`
    SELECT 1 FROM published_texts WHERE user_id = ${userId} AND item_id IN ${sql(itemIds)} LIMIT 1
  `) as unknown[];
  if (out) clearPageCache();
}

/** Forfatterens egne oppføringer, uansett status — han skal se at noe venter. */
export async function listOwnPublications(userId: number): Promise<Publication[]> {
  const sql = getSql();
  const rows = (await sql`SELECT ${sentIn(sql)} WHERE p.user_id = ${userId} ORDER BY p.submitted_at DESC`) as Record<string, unknown>[];
  return rows.map(toRow);
}

/**
 * Hvor mange oppføringer én katalogside viser.
 *
 * Tallet er ikke et TAK på katalogen — det er sidelengden. Før #75 var det et
 * tak: `LIMIT 100` uten en side 2, og enkeltoppføringene ligger med vilje ikke
 * i sitemapen (#42-lærdommen), så oppføring nummer 101 var godkjent, publisert
 * og uoppdagbar. Forfatteren så «Publisert» med en lenke som virket, og ingen
 * leser hadde en vei dit.
 */
export const CATALOG_PAGE_SIZE = 50;

export interface CatalogPage {
  items: PublicationWithContent[];
  /** 1-basert, som i adressen. */
  page: number;
  /** Alltid minst 1: en tom katalog HAR en førsteside, den er bare tom. */
  pageCount: number;
  total: number;
}

/** Adressen til en katalogside. Side 1 er den korte — den ligger i sitemapen. */
export function catalogPagePath(page: number, shelf: Shelf = 'devotionals'): string {
  return page <= 1 ? CATALOG_PATHS[shelf] : `${CATALOG_PATHS[shelf]}/side/${page}`;
}

/** Under one address, which page-cache.ts never keeps: what is taken back is gone at once. */
export const CATALOG_PATHS: Record<Shelf, string> = {
  devotionals: '/manuskripter/katalog',
  readingPlans: '/manuskripter/katalog/leseplaner',
};

/** What the reader has asked the catalogue for (#647). */
export interface CatalogSearch {
  q?: string;
  /** The number of a book of the Bible the entry has a reference to. */
  book?: number;
  /** Bokmål and Nynorsk are one, and what does not say its language is always with (#686). */
  language?: string;
}

/** Who reads one of these reads the other. */
const NORWEGIAN = ['nb', 'nn'];
export const readWith = (language: string): string[] => (NORWEGIAN.includes(language) ? NORWEGIAN : [language]);

/** `%` and `_` as they stand, in a LIKE. */
const anything = (text: string) => text.replace(/[\\%_]/g, '\\$&');

/** Every word of the query begins a word of the entry: «jul» is not in «skjult». */
function onlyAsked(sql: SQL, { q, book, language }: CatalogSearch) {
  const words = searchFold(q ?? '').split(' ').filter(Boolean);
  return [
    // Signs and nothing else: there is no such thing.
    ...(q?.trim() && words.length === 0 ? [sql`AND FALSE`] : []),
    ...words.map((word) => sql`AND p.words LIKE ${`% ${word}%`}`),
    ...(book ? [sql`AND p.books LIKE ${`%,${book},%`}`] : []),
    ...(language ? [sql`AND (p.language IN ${sql(readWith(language))} OR p.language IS NULL)`] : []),
  ].reduce((all, one) => sql`${all} ${one}`, sql``);
}

/** The books and the languages there is something for, in the whole shelf. */
export interface CatalogChoices { books: number[]; languages: string[] }

export async function catalogChoices(shelf: Shelf): Promise<CatalogChoices> {
  const sql = getSql();
  const rows = (await sql`
    SELECT DISTINCT p.language, p.books FROM published_texts p
    JOIN sync_items i
      ON i.user_id = p.user_id AND i.item_id = p.item_id AND i.data_type = p.data_type
    WHERE p.data_type IN ${sql(ON_SHELF[shelf])} AND i.deleted = 0
  `) as { language: string | null; books: string | null }[];
  return {
    books: [...new Set(rows.flatMap((r) => bookIds(r.books)))].sort((a, b) => a - b),
    languages: [...new Set(rows.flatMap((r) => r.language ?? []))].sort(),
  };
}

/**
 * Katalogen, én side om gangen: de godkjente tekstene der kilderaden fortsatt
 * finnes.
 *
 * JOIN-en mot sync_items er tilgangskontroll, ikke pynt: sletter forfatteren
 * manuskriptet, skal oppføringen forsvinne selv om teksten ligger frosset her.
 *
 * `asked` leaves only what a search or a choice is for (#647).
 *
 * `total` er ikke pynt heller: den er det siden SIER (#75 — «og sier ikke fra»)
 * og det som avgjør om det finnes en side til. Uten den kunne en side være
 * siste side uten å vite det.
 */
export async function listCatalog(page = 1, pageSize = CATALOG_PAGE_SIZE, shelf: Shelf = 'devotionals', asked: CatalogSearch = {}): Promise<CatalogPage> {
  const sql = getSql();
  const only = onlyAsked(sql, asked);
  const q = asked.q?.trim();
  const [count] = (await sql`
    SELECT COUNT(*) AS n FROM published_texts p
    JOIN sync_items i
      ON i.user_id = p.user_id AND i.item_id = p.item_id AND i.data_type = p.data_type
    WHERE p.data_type IN ${sql(ON_SHELF[shelf])} AND i.deleted = 0 ${only}
  `) as { n: number | string }[];
  const total = Number(count?.n ?? 0);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, Math.trunc(page)), pageCount);

  const rows = (await sql`
    SELECT p.* FROM published_texts p
    JOIN sync_items i
      ON i.user_id = p.user_id AND i.item_id = p.item_id AND i.data_type = p.data_type
    WHERE p.data_type IN ${sql(ON_SHELF[shelf])} AND i.deleted = 0 ${only}
    -- Slugen til slutt gjør sorteringen TOTAL. To oppføringer godkjent i samme
    -- millisekund har ellers ingen innbyrdes rekkefølge, og en rad kan da
    -- havne på begge sider av et sideskille — altså bli listet to ganger, eller
    -- ingen. Det er nettopp usynligheten saken handler om.
    -- What is called the query comes before what only mentions it.
    ORDER BY ${q ? sql`p.title LIKE ${`%${anything(q)}%`} DESC,` : sql``} p.decided_at DESC, p.submitted_at DESC, p.slug ASC
    LIMIT ${pageSize} OFFSET ${(current - 1) * pageSize}
  `) as Record<string, unknown>[];
  return { items: rows.map((r) => toOut(r)), page: current, pageCount, total };
}

/** Én katalogoppføring med tekst. Ikke godkjent eller slettet kilde ⇒ null. */
export async function getPublication(slug: string, shelf: Shelf = 'devotionals'): Promise<PublicationWithContent | null> {
  if (!slug) return null;
  const sql = getSql();
  const rows = (await sql`
    SELECT p.* FROM published_texts p
    JOIN sync_items i
      ON i.user_id = p.user_id AND i.item_id = p.item_id AND i.data_type = p.data_type
    WHERE p.slug = ${slug} AND p.data_type IN ${sql(ON_SHELF[shelf])} AND i.deleted = 0
  `) as Record<string, unknown>[];
  const row = rows[0];
  return row ? toOut(row) : null;
}

/**
 * Rapportering fra en leser. Teller opp, skjuler ingenting.
 *
 * Svarer likt for ukjent og kjent slug: en rapportknapp skal ikke kunne brukes
 * til å kartlegge hva som finnes.
 */
export async function reportPublication(slug: string): Promise<void> {
  await getSql()`UPDATE published_texts SET reports = reports + 1 WHERE slug = ${slug}`;
}

// ── The open API, for the apps (#433) ────────────────────────────────────

/** What anybody may see of an entry. `author.key` says that two are by the same author, and nothing else. */
export interface OpenPublication {
  slug: string;
  title: string;
  author: { key: string; name: string | null };
  publishedAt: number;
  language: string | null;
  books: number[];
  /** A book, a series of sermons or Bible studies, and how many parts it has (#688). Null for one manuscript. */
  collection: { kind: CollectionKind; parts: number } | null;
}

async function openRows(publications: PublicationWithContent[]): Promise<OpenPublication[]> {
  if (publications.length === 0) return [];
  const rows = (await getSql()`
    SELECT p.slug, a.author_key FROM published_texts p JOIN publication_authors a ON a.user_id = p.user_id
    WHERE p.slug IN ${getSql()(publications.map((p) => p.slug))}
  `) as { slug: string; author_key: string }[];
  const keys = new Map(rows.map((r) => [String(r.slug), String(r.author_key)]));
  const about = (c: SharedCollection | null) => c && { kind: c.kind, parts: c.parts.length };
  return publications.map((p) => ({
    slug: p.slug,
    title: p.title,
    author: { key: keys.get(p.slug) ?? '', name: p.authorName },
    publishedAt: p.decidedAt ?? p.submittedAt,
    language: p.language,
    books: p.books,
    collection: about(collectionIn(p)),
  }));
}

export async function openCatalog(page: number, asked: CatalogSearch = {}): Promise<{ items: OpenPublication[]; page: number; pageCount: number; total: number; choices: CatalogChoices }> {
  const [catalog, choices] = await Promise.all([listCatalog(page, undefined, undefined, asked), catalogChoices('devotionals')]);
  return { ...catalog, items: await openRows(catalog.items), choices };
}

export async function openPublication(slug: string): Promise<(OpenPublication & { content: string; description?: string; parts?: SharedPart[] }) | null> {
  const publication = await getPublication(slug);
  if (!publication) return null;
  const [open] = await openRows([publication]);
  const collection = collectionIn(publication);
  // `content` is the whole of it, for an app that knows only manuscripts.
  return { ...open!, content: inWords(publication.dataType, publication.content), ...(collection && { description: collection.description, parts: collection.parts }) };
}

// ── Review (token-gatet, som contrib) ────────────────────────────────────

export interface PendingPublication extends PublicationWithContent {
  userId: number;
  /** The text that is in the catalogue while this one waits, or when it was turned down (#658). */
  out: { title: string; content: string } | null;
}

/**
 * Hvor mange oppføringer én KØ-side viser.
 *
 * Tallet er sidelengden, ikke et tak. Før #81 var det et tak: `LIMIT 50` uten
 * en side 2, og CLI-en skrev «Til vurdering (50)» — et tall som ser ut som hele
 * køen. Innsending nummer 51 ble aldri vist, altså aldri godkjent, og
 * forfatteren så «Til vurdering» i det uendelige. Samme feil som #75 gjorde på
 * katalogen, én flate over.
 */
export const REVIEW_PAGE_SIZE = 50;

export interface ReviewQueue {
  items: PendingPublication[];
  /** 1-basert, som i kommandoen `kø <side>`. */
  page: number;
  /** Alltid minst 1: en tom kø HAR en førsteside, den er bare tom. */
  pageCount: number;
  /** HELE køen, ikke det denne siden rakk å vise — det er tallet som skrives ut. */
  total: number;
}

const toPending = (r: Record<string, unknown>): PendingPublication => ({
  ...toRow(r),
  content: String(r.content),
  userId: Number(r.user_id),
  out: r.out_content == null || r.status === 'approved' ? null : { title: String(r.out_title), content: String(r.out_content) },
});

/** What was sent in last, with what is in the catalogue beside it, while its author still has it. */
const toReview = (sql: SQL) => sql`
  p.*, o.slug IS NOT NULL AS is_out, COALESCE(o.reports, 0) AS reports, o.title AS out_title, o.content AS out_content
  FROM devotional_publications p
  JOIN sync_items i
    ON i.user_id = p.user_id AND i.item_id = p.item_id AND i.data_type = p.data_type
  LEFT JOIN published_texts o ON o.slug = p.slug`;

/** Køen, eldste først — den som har ventet lengst skal ses på først. */
export async function listPendingPublications(page = 1, pageSize = REVIEW_PAGE_SIZE): Promise<ReviewQueue> {
  const sql = getSql();
  const [count] = (await sql`
    SELECT COUNT(*) AS n FROM devotional_publications p
    JOIN sync_items i
      ON i.user_id = p.user_id AND i.item_id = p.item_id AND i.data_type = p.data_type
    WHERE p.status = 'pending' AND i.deleted = 0
  `) as { n: number | string }[];
  const total = Number(count?.n ?? 0);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, Math.trunc(page) || 1), pageCount);

  const rows = (await sql`
    SELECT ${toReview(sql)}
    WHERE p.status = 'pending' AND i.deleted = 0
    -- Slugen til slutt gjør sorteringen TOTAL, av samme grunn som i katalogen
    -- (#75): to innsendinger i samme millisekund har ellers ingen innbyrdes
    -- rekkefølge, og en rad kan da havne på begge sider av et sideskille —
    -- altså bli vist to ganger, eller ingen. Det er nettopp usynligheten.
    ORDER BY p.submitted_at ASC, p.slug ASC
    LIMIT ${pageSize} OFFSET ${(current - 1) * pageSize}
  `) as Record<string, unknown>[];
  return { items: rows.map(toPending), page: current, pageCount, total };
}

/**
 * Rapporterte oppføringer som ALLEREDE er ute — reviewerens andre kø.
 *
 * Samme JOIN som katalogen, og av samme grunn: «fortsatt publisert» må være
 * SANT. Sletter forfatteren manuskriptet, er oppføringen borte for leseren —
 * uten JOIN-en her ble den likevel stående i køen, og revieweren ville vurdert
 * en tekst ingen kan se. Verre: ingen avgjørelse tar den ut igjen, siden en
 * rapport på noe usynlig aldri kommer i veien for noen.
 *
 * Paginert som køen over, og av samme grunn (#81): en rapport ingen reviewer
 * kommer til, er en rapport ingen behandler.
 */
export async function listReportedPublications(page = 1, pageSize = REVIEW_PAGE_SIZE): Promise<ReviewQueue> {
  const sql = getSql();
  const [count] = (await sql`
    SELECT COUNT(*) AS n FROM published_texts p
    JOIN sync_items i
      ON i.user_id = p.user_id AND i.item_id = p.item_id AND i.data_type = p.data_type
    WHERE p.reports > 0 AND i.deleted = 0
  `) as { n: number | string }[];
  const total = Number(count?.n ?? 0);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, Math.trunc(page) || 1), pageCount);

  const rows = (await sql`
    SELECT p.* FROM published_texts p
    JOIN sync_items i
      ON i.user_id = p.user_id AND i.item_id = p.item_id AND i.data_type = p.data_type
    WHERE p.reports > 0 AND i.deleted = 0
    ORDER BY p.reports DESC, p.submitted_at ASC, p.slug ASC
    LIMIT ${pageSize} OFFSET ${(current - 1) * pageSize}
  `) as Record<string, unknown>[];
  return { items: rows.map((r) => toPending({ ...r, status: 'approved', is_out: 1 })), page: current, pageCount, total };
}

/**
 * Én oppføring for REVIEWEREN, slått opp på slugen alene (#81).
 *
 * `vis` lette tidligere i køen den nettopp hadde hentet, så en oppføring bak
 * sideskillet ikke kunne leses i det hele tatt — og teksten er det revieweren
 * faktisk vurderer. Oppslaget står derfor utenfor køen, og gjelder enhver
 * status: har man slugen (fra en side lenger ute, fra tavla, fra forfatteren),
 * skal man kunne lese teksten som ble sendt inn.
 *
 * Samme JOIN som køene: er kilderaden slettet, finnes ikke oppføringen.
 */
export async function getPublicationForReview(slug: string): Promise<PendingPublication | null> {
  if (!slug) return null;
  const sql = getSql();
  const rows = (await sql`SELECT ${toReview(sql)} WHERE p.slug = ${slug} AND i.deleted = 0`) as Record<string, unknown>[];
  return rows[0] ? toPending(rows[0]) : null;
}

/** A plan and a collection are kept as JSON; the one who reviews them gets words. */
export const inWords = (dataType: Published, content: string): string => {
  const plan = planIn({ dataType, content });
  const collection = collectionIn({ dataType, content });
  return plan ? planAsText(plan) : collection ? collectionAsText(collection) : content;
};

/** What is changed since the text that is in the catalogue, or null when this is not a new text of it (#658). */
export const changesIn = ({ dataType, title, content, out }: PendingPublication): Line[] | null =>
  out && onlyChanged(textChanges(...([out, { title, content }].map((text) => `${text.title}\n${inWords(dataType, text.content)}`) as [string, string])));

/**
 * What the reviewer can say. `approved` and `rejected` are about what was sent in last; `kept` and
 * `removed` are about the text that is in the catalogue, which may be another (#658).
 */
export const DECISIONS = ['approved', 'rejected', 'kept', 'removed'] as const;
export type Decision = (typeof DECISIONS)[number];

/**
 * The decision, with a reason the author sees on their own page.
 *
 * What is approved takes the place of the text that was in the catalogue. What is turned down leaves it
 * there; has nothing new been sent in, the text that is turned down is the one that is out, and it goes.
 * The reports are gone when somebody has looked: they were about the text that was read.
 *
 * `seen` is when the text the reviewer read was submitted (#433). With a newer
 * one in the table the answer is `changed`: nobody approves what they have not read.
 */
export async function decidePublication(slug: string, decision: Decision, note: string | null = null, seen: number | null = null): Promise<boolean | 'changed'> {
  const sql = getSql();
  const isAboutOut = decision === 'kept' || decision === 'removed';
  const [sent] = (await sql`SELECT * FROM devotional_publications WHERE slug = ${slug}`) as Record<string, unknown>[];
  const [out] = (await sql`SELECT submitted_at FROM published_texts WHERE slug = ${slug}`) as Record<string, unknown>[];
  const read = isAboutOut ? out : sent;
  if (!sent || !read) return false;
  const submittedAt = Number(read.submitted_at);
  if (seen != null && submittedAt !== seen) return 'changed';

  const now = Date.now();
  const isSameText = sent.status === 'approved';
  if (decision === 'kept') {
    await sql`UPDATE published_texts SET reports = 0 WHERE slug = ${slug}`;
    return true;
  }
  if (decision === 'approved') {
    const key = [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join('');
    await sql`INSERT IGNORE INTO publication_authors (user_id, author_key) VALUES (${sent.user_id}, ${key})`;
    // The text that was read, whatever has come in since.
    const [title, content] = [String(sent.title), String(sent.content)];
    const { language, books, words } = foundBy(sent.data_type as Published, title, content, sent.author_name as string | null);
    await sql`
      REPLACE INTO published_texts (slug, user_id, item_id, data_type, author_name, title, content, language, books, words, reports, submitted_at, decided_at)
      VALUES (${slug}, ${sent.user_id}, ${sent.item_id}, ${sent.data_type}, ${sent.author_name}, ${title}, ${content}, ${language}, ${books}, ${words}, 0, ${submittedAt}, ${now})
    `;
    clearPageCache();
  } else if (decision === 'removed' || isSameText) await takeDown(sql, slug);

  // A new text still waits when the one that was out is taken down, and its author is told why.
  const status = decision === 'approved' ? 'approved' : decision === 'removed' && !isSameText ? sent.status : 'rejected';
  await sql`
    UPDATE devotional_publications SET status = ${status}, review_note = ${note}, decided_at = ${status === 'pending' ? null : now}
    WHERE slug = ${slug} AND submitted_at = ${sent.submitted_at}
  `;
  return true;
}
