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
//      tjeneste. Redigering endrer derfor ikke katalogen — ny innsending gjør,
//      og den går tilbake til `pending`.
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

import { getSql } from './db.ts';
import { sharedPlan, type SharedPlan } from './shared-plan.ts';
import { sharedContent, type SharedDevotional } from './shares.ts';
import { parseData } from './user-data.ts';

export type PublicationStatus = 'pending' | 'approved' | 'rejected';

/** The two shelves of the catalogue (#15, #571), by the name the synced item has. */
export type Published = 'devotionals' | 'readingPlans';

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
}

export interface PublicationWithContent extends Publication {
  content: string;
}

const MAX_TITLE = 255;
/** Ett manuskript er en tekst, ikke et arkiv — taket stopper feilbruk, ikke bruk. */
const MAX_CONTENT = 200_000;
/** A plan is kept as JSON and cannot be cut; a longer one is refused. */
const MAX_PLAN = 1_000_000;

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
  };
}

/** What is sent in, as it is with its author now: the source of the frozen copy. */
async function owned(userId: number, itemId: string): Promise<{ dataType: Published; title: string; content: string } | null> {
  const [row] = (await getSql()`
    SELECT data_type, data FROM sync_items
    WHERE user_id = ${userId} AND data_type IN ('devotionals', 'readingPlans') AND item_id = ${itemId} AND deleted = 0
  `) as { data_type: Published; data: unknown }[];
  if (row?.data_type === 'readingPlans') {
    // A copy of a plan somebody else has shared is theirs to publish.
    const data = parseData<{ from?: string }>(row.data);
    const plan = data?.from ? null : sharedPlan(data);
    const content = JSON.stringify(plan);
    return plan && content.length <= MAX_PLAN ? { dataType: row.data_type, title: plan.name, content } : null;
  }
  const dev = row && parseData<SharedDevotional>(row.data);
  return dev ? { dataType: 'devotionals', title: dev.title?.trim() || '', content: sharedContent(dev).slice(0, MAX_CONTENT) } : null;
}

/** The plan in an entry, or null when the entry is a manuscript. */
export const planIn = (p: { dataType: Published; content: string }): SharedPlan | null =>
  p.dataType === 'readingPlans' ? parseData<SharedPlan>(p.content) : null;

/**
 * Melder et manuskript inn til katalogen, eller sender det inn PÅ NYTT.
 *
 * Ny innsending av noe som alt er godkjent setter status tilbake til `pending`
 * med den nye teksten: det er nettopp bytte-etter-godkjenning vi ikke vil ha.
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
  const existing = (await sql`
    SELECT * FROM devotional_publications WHERE user_id = ${userId} AND item_id = ${itemId}
  `) as Record<string, unknown>[];

  if (existing[0]) {
    const slug = String(existing[0].slug);
    await sql`
      UPDATE devotional_publications
      SET data_type = ${dataType}, title = ${title}, content = ${content}, author_name = ${authorName},
          status = 'pending', review_note = NULL, submitted_at = ${now}, decided_at = NULL
      WHERE slug = ${slug}
    `;
    const [row] = (await sql`SELECT * FROM devotional_publications WHERE slug = ${slug}`) as Record<string, unknown>[];
    return row ? toRow(row) : null;
  }

  const slug = publicationSlug(title);
  await sql`
    INSERT INTO devotional_publications (slug, user_id, item_id, data_type, author_name, title, content, status, submitted_at)
    VALUES (${slug}, ${userId}, ${itemId}, ${dataType}, ${authorName}, ${title}, ${content}, 'pending', ${now})
  `;
  const [row] = (await sql`SELECT * FROM devotional_publications WHERE slug = ${slug}`) as Record<string, unknown>[];
  return row ? toRow(row) : null;
}

/** Forfatteren trekker oppføringen. Adressen dør i samme øyeblikk. */
export async function withdrawPublication(userId: number, itemId: string): Promise<boolean> {
  const sql = getSql();
  const before = (await sql`
    SELECT slug FROM devotional_publications WHERE user_id = ${userId} AND item_id = ${itemId}
  `) as { slug: string }[];
  if (before.length === 0) return false;
  await sql`DELETE FROM devotional_publications WHERE user_id = ${userId} AND item_id = ${itemId}`;
  return true;
}

/** Forfatterens egne oppføringer, uansett status — han skal se at noe venter. */
export async function listOwnPublications(userId: number): Promise<Publication[]> {
  const rows = (await getSql()`
    SELECT * FROM devotional_publications WHERE user_id = ${userId} ORDER BY submitted_at DESC
  `) as Record<string, unknown>[];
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
export function catalogPagePath(page: number, dataType: Published = 'devotionals'): string {
  return page <= 1 ? CATALOG_PATHS[dataType] : `${CATALOG_PATHS[dataType]}/side/${page}`;
}

/** Under one address, which page-cache.ts never keeps: what is taken back is gone at once. */
export const CATALOG_PATHS: Record<Published, string> = {
  devotionals: '/manuskripter/katalog',
  readingPlans: '/manuskripter/katalog/leseplaner',
};

/**
 * Katalogen, én side om gangen: godkjente oppføringer der kilderaden fortsatt
 * finnes.
 *
 * JOIN-en mot sync_items er tilgangskontroll, ikke pynt: sletter forfatteren
 * manuskriptet, skal oppføringen forsvinne selv om teksten ligger frosset her.
 *
 * `total` er ikke pynt heller: den er det siden SIER (#75 — «og sier ikke fra»)
 * og det som avgjør om det finnes en side til. Uten den kunne en side være
 * siste side uten å vite det.
 */
export async function listCatalog(page = 1, pageSize = CATALOG_PAGE_SIZE, dataType: Published = 'devotionals'): Promise<CatalogPage> {
  const sql = getSql();
  const [count] = (await sql`
    SELECT COUNT(*) AS n FROM devotional_publications p
    JOIN sync_items i
      ON i.user_id = p.user_id AND i.item_id = p.item_id AND i.data_type = p.data_type
    WHERE p.data_type = ${dataType} AND p.status = 'approved' AND i.deleted = 0
  `) as { n: number | string }[];
  const total = Number(count?.n ?? 0);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, Math.trunc(page)), pageCount);

  const rows = (await sql`
    SELECT p.* FROM devotional_publications p
    JOIN sync_items i
      ON i.user_id = p.user_id AND i.item_id = p.item_id AND i.data_type = p.data_type
    WHERE p.data_type = ${dataType} AND p.status = 'approved' AND i.deleted = 0
    -- Slugen til slutt gjør sorteringen TOTAL. To oppføringer godkjent i samme
    -- millisekund har ellers ingen innbyrdes rekkefølge, og en rad kan da
    -- havne på begge sider av et sideskille — altså bli listet to ganger, eller
    -- ingen. Det er nettopp usynligheten saken handler om.
    ORDER BY p.decided_at DESC, p.submitted_at DESC, p.slug ASC
    LIMIT ${pageSize} OFFSET ${(current - 1) * pageSize}
  `) as Record<string, unknown>[];
  return { items: rows.map((r) => ({ ...toRow(r), content: String(r.content) })), page: current, pageCount, total };
}

/** Én katalogoppføring med tekst. Ikke godkjent eller slettet kilde ⇒ null. */
export async function getPublication(slug: string, dataType: Published = 'devotionals'): Promise<PublicationWithContent | null> {
  if (!slug) return null;
  const rows = (await getSql()`
    SELECT p.* FROM devotional_publications p
    JOIN sync_items i
      ON i.user_id = p.user_id AND i.item_id = p.item_id AND i.data_type = p.data_type
    WHERE p.slug = ${slug} AND p.data_type = ${dataType} AND p.status = 'approved' AND i.deleted = 0
  `) as Record<string, unknown>[];
  const row = rows[0];
  return row ? { ...toRow(row), content: String(row.content) } : null;
}

/**
 * Rapportering fra en leser. Teller opp, skjuler ingenting.
 *
 * Svarer likt for ukjent og kjent slug: en rapportknapp skal ikke kunne brukes
 * til å kartlegge hva som finnes.
 */
export async function reportPublication(slug: string): Promise<void> {
  await getSql()`UPDATE devotional_publications SET reports = reports + 1 WHERE slug = ${slug}`;
}

// ── The open API, for the apps (#433) ────────────────────────────────────

/** What anybody may see of an entry. `author.key` says that two are by the same author, and nothing else. */
export interface OpenPublication {
  slug: string;
  title: string;
  author: { key: string; name: string | null };
  publishedAt: number;
}

async function openRows(publications: Publication[]): Promise<OpenPublication[]> {
  if (publications.length === 0) return [];
  const rows = (await getSql()`
    SELECT p.slug, a.author_key FROM devotional_publications p JOIN publication_authors a ON a.user_id = p.user_id
    WHERE p.slug IN ${getSql()(publications.map((p) => p.slug))}
  `) as { slug: string; author_key: string }[];
  const keys = new Map(rows.map((r) => [String(r.slug), String(r.author_key)]));
  return publications.map((p) => ({
    slug: p.slug,
    title: p.title,
    author: { key: keys.get(p.slug) ?? '', name: p.authorName },
    publishedAt: p.decidedAt ?? p.submittedAt,
  }));
}

export async function openCatalog(page: number): Promise<{ items: OpenPublication[]; page: number; pageCount: number; total: number }> {
  const catalog = await listCatalog(page);
  return { ...catalog, items: await openRows(catalog.items) };
}

export async function openPublication(slug: string): Promise<(OpenPublication & { content: string }) | null> {
  const publication = await getPublication(slug);
  if (!publication) return null;
  const [open] = await openRows([publication]);
  return { ...open!, content: publication.content };
}

// ── Review (token-gatet, som contrib) ────────────────────────────────────

export interface PendingPublication extends PublicationWithContent {
  userId: number;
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
});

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
    SELECT p.* FROM devotional_publications p
    JOIN sync_items i
      ON i.user_id = p.user_id AND i.item_id = p.item_id AND i.data_type = p.data_type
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
    SELECT COUNT(*) AS n FROM devotional_publications p
    JOIN sync_items i
      ON i.user_id = p.user_id AND i.item_id = p.item_id AND i.data_type = p.data_type
    WHERE p.reports > 0 AND p.status = 'approved' AND i.deleted = 0
  `) as { n: number | string }[];
  const total = Number(count?.n ?? 0);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, Math.trunc(page) || 1), pageCount);

  const rows = (await sql`
    SELECT p.* FROM devotional_publications p
    JOIN sync_items i
      ON i.user_id = p.user_id AND i.item_id = p.item_id AND i.data_type = p.data_type
    WHERE p.reports > 0 AND p.status = 'approved' AND i.deleted = 0
    ORDER BY p.reports DESC, p.submitted_at ASC, p.slug ASC
    LIMIT ${pageSize} OFFSET ${(current - 1) * pageSize}
  `) as Record<string, unknown>[];
  return { items: rows.map(toPending), page: current, pageCount, total };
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
  const rows = (await getSql()`
    SELECT p.* FROM devotional_publications p
    JOIN sync_items i
      ON i.user_id = p.user_id AND i.item_id = p.item_id AND i.data_type = p.data_type
    WHERE p.slug = ${slug} AND i.deleted = 0
  `) as Record<string, unknown>[];
  return rows[0] ? toPending(rows[0]) : null;
}

/**
 * Avgjørelsen. `approved` legger ut, `rejected` holder tilbake — begge med en
 * valgfri begrunnelse forfatteren ser på sin egen side.
 *
 * Rapport-telleren nullstilles ved en NY avgjørelse: den gjaldt teksten som ble
 * vurdert, og etter en gjennomgang skal ikke gamle rapporter ligge og se
 * ubehandlede ut.
 *
 * `seen` is when the text the reviewer read was submitted (#433). With a newer
 * one in the table the answer is `changed`: nobody approves what they have not read.
 */
export async function decidePublication(
  slug: string,
  status: Exclude<PublicationStatus, 'pending'>,
  note: string | null = null,
  seen: number | null = null,
): Promise<boolean | 'changed'> {
  const sql = getSql();
  const [before] = (await sql`SELECT user_id, submitted_at FROM devotional_publications WHERE slug = ${slug}`) as { user_id: number; submitted_at: number | string }[];
  if (!before) return false;
  if (seen != null && Number(before.submitted_at) !== seen) return 'changed';
  if (status === 'approved') {
    const key = [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join('');
    await sql`INSERT IGNORE INTO publication_authors (user_id, author_key) VALUES (${before.user_id}, ${key})`;
  }
  await sql`
    UPDATE devotional_publications
    SET status = ${status}, review_note = ${note}, decided_at = ${Date.now()}, reports = 0
    WHERE slug = ${slug} AND submitted_at = ${before.submitted_at}
  `;
  return true;
}
