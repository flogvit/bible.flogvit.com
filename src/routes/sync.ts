// Sync-API — port av gamle api/routes/sync.ts (Express/mysql2) til Hono +
// Bun.sql, med EKSAKT samme JSON-kontrakt. user_id er nå konto-bruker-id
// (requirePlus fra session.ts — husking er plus-gated); bibels egen users-tabell finnes ikke lenger.

import { Hono } from 'hono';
import type { SQL } from 'bun';
import { getSql } from '../lib/db.ts';
import type { AppEnv } from '../lib/session.ts';
import { parseData } from '../lib/user-data.ts';
import { requirePlus } from '../lib/session.ts';
// @ts-expect-error — delt klient-modul uten typer (samme kjernelogikk som reading.js)
import { mergeProgress } from '../../public/js/reading-progress.js';
// @ts-expect-error — client module without types, so both sides replay a change the same way
import { same } from '../../public/js/replay-change.js';
// @ts-expect-error — the same
import { replaySingleton } from '../../public/js/replay-singleton.js';
import { internFeil } from './api/util.ts';
import { registrerMinnekilde } from '../lib/minne-regnskap.ts';
import { rateLimiter } from '../lib/rate-limit.ts';
import { sourceDeleted } from '../lib/publications.ts';

// Rate-limit per bruker, 30/minutt (som originalen).
const checkRateLimit = rateLimiter<number>(30);
registrerMinnekilde('sync/rateLimitMap', checkRateLimit.maaling);

interface SyncChange {
  dataType: string;
  itemId: string;
  data: unknown;
  updatedAt: number;
  deleted?: boolean;
  // Singletons only (#132, #370): the version the client's copy was made from.
  /** The server's updatedAt for it, 0 for none. */
  baseUpdatedAt?: number;
  /** Its content, when the client knows it. */
  base?: unknown;
  /** The updatedAt of the client's own pushes that got no answer. */
  unanswered?: number[];
  /** In an answer: the client has this version, so `data` is left out (#688). */
  same?: boolean;
}

interface SyncItemRow {
  data_type?: string;
  item_id?: string;
  data: unknown;
  updated_at: number | bigint;
  deleted: number | boolean;
}

interface PlanProgress {
  completedDays?: number[];
  [key: string]: unknown;
}

/** Leseplan-progresjon merges: completedDays som union av begge sider. */
function mergeReadingPlanProgress(clientData: unknown, serverData: unknown): PlanProgress {
  const client = (clientData ?? {}) as PlanProgress;
  const server = (serverData ?? {}) as PlanProgress;
  const merged = [...new Set([...(client.completedDays ?? []), ...(server.completedDays ?? [])])].sort(
    (a, b) => a - b,
  );
  return { ...server, ...client, completedDays: merged };
}

/**
 * Datatyper som må FLETTES framfor å overskrives, uansett hvem som er nyest.
 *
 * Standardregelen (nyeste updatedAt vinner) er feil for framdrift: leser du på
 * mobilen mens nettbrettet ligger offline med eldre data, skal ingen av
 * lesingene forsvinne når nettbrettet synker. Fletterne er kommutative, så det
 * spiller ingen rolle hvilken vei sammenligningen faller ut.
 */
const MERGERS: Record<string, (client: unknown, server: unknown) => unknown> = {
  planProgress: mergeReadingPlanProgress,
  readingProgress: mergeProgress,
};

/** Was the client's copy made from the version the server has? Its own push that got no answer counts. */
const hasSeen = (change: SyncChange, serverAt: number): boolean =>
  change.baseUpdatedAt === serverAt || (change.unanswered ?? []).includes(serverAt);

/**
 * Er dette en `null`-singleton over ekte data fra en klient som ikke har lest
 * den? (#132)
 *
 * En singleton er én blob, og «nyeste updatedAt vinner» lot en NY enhet — som
 * bare manglet verdien lokalt — skrive null over brukerens emner og
 * innstillinger, fordi `now` alltid er nyere. Klienten er rettet, men gamle
 * klienter lever videre i service worker-cachen, og datatap skal ikke hvile på
 * ett ledd. En sletting godtas derfor bare når klienten oppgir at den har SETT
 * versjonen den sletter (`hasSeen`). Lister slettes per element ut fra hva
 * enheten har sett (skyggen i sync.js), og records er aldri null — derfor bare
 * singletons.
 */
function erBlindSletting(change: SyncChange, existing: SyncItemRow): boolean {
  if (change.itemId !== '_singleton') return false;
  if (!change.deleted && change.data != null) return false;
  if (existing.deleted || parseData(existing.data) == null) return false;
  return !hasSeen(change, Number(existing.updated_at));
}

/**
 * What a singleton becomes after a push from a client that says what its copy
 * was made from (#370). Seen: the push replaces it. Not seen: only what the
 * client changed goes on top, since the rest of its copy is older than the
 * server's.
 *
 * `updatedAt` names the version and only goes up, whatever the client's clock
 * says. It is the client's own number only when the row is exactly what the
 * client sent: a number made here is odd, and sync.js sends even ones, so
 * `unanswered` never takes a replayed version for the client's own (#635).
 */
function nextSingleton(change: SyncChange, existing: SyncItemRow) {
  const serverAt = Number(existing.updated_at);
  const serverData = parseData(existing.data);
  const seen = hasSeen(change, serverAt);
  const data = seen ? change.data : replaySingleton(change.dataType, change.base, change.data, serverData);
  if (same(data, serverData)) return { data, updatedAt: serverAt, changed: false };
  if (seen && change.updatedAt > serverAt) return { data, updatedAt: change.updatedAt, changed: true };
  const after = Math.max(change.updatedAt, serverAt) + 1;
  return { data, updatedAt: after % 2 ? after : after + 1, changed: true };
}

const sync = new Hono<AppEnv>();

// Husking (skylagring/sync) er en del av FLOGVIT.plus (2026-07-22).
sync.use('*', requirePlus);

/** POST / — hovedsync: push klientendringer, pull serverendringer. */
sync.post('/', async (c) => {
  const userId = c.var.user!.id;
  if (!checkRateLimit(userId)) return c.json({ error: 'Too many requests' }, 429);

  const body = await c.req.json().catch(() => null);
  const { deviceId, lastSyncAt, changes, have } = (body ?? {}) as {
    deviceId?: string;
    lastSyncAt?: number;
    changes?: SyncChange[];
    /** The versions the client has of its large items: `{ devotionals: { <id>: updatedAt } }` (#688). */
    have?: Record<string, Record<string, number>>;
  };
  if (!deviceId) return c.json({ error: 'Missing deviceId' }, 400);

  const sql = getSql();
  try {
    const result = await sql.begin(async (tx: SQL) => {
      const serverChanges: SyncChange[] = [];
      const now = Date.now();

      // Always in the same order: two devices that lock the same rows in opposite
      // orders wait for each other, and one of them is refused (#370).
      const place = (ch: SyncChange) => `${ch.dataType}:${ch.itemId}`;
      const ordered = (changes ?? []).toSorted((a, b) => (place(a) < place(b) ? -1 : place(a) > place(b) ? 1 : 0));
      for (const change of ordered) {
        const { dataType, itemId, data, updatedAt, deleted } = change;
        const singleton = itemId === '_singleton';
        if (singleton) {
          // Two devices may push at once, also the first value ever: make sure
          // there is a row, and hold it until this push is saved (#370).
          await tx`
            INSERT INTO sync_items (user_id, data_type, item_id, data, updated_at, deleted)
            VALUES (${userId}, ${dataType}, ${itemId}, 'null', 0, 1)
            ON DUPLICATE KEY UPDATE user_id = VALUES(user_id)
          `;
        }
        const [existing] = (await tx`
          SELECT data, updated_at, deleted FROM sync_items
          WHERE user_id = ${userId} AND data_type = ${dataType} AND item_id = ${itemId}
          ${singleton ? tx`FOR UPDATE` : tx``}
        `) as SyncItemRow[];

        if (existing && erBlindSletting(change, existing)) {
          // Klienten har aldri sett denne versjonen, så den kan ikke ha ment å
          // slette den. Serverversjonen står og sendes tilbake, så enheten
          // fyller hullet framfor å stå med et tomt felt.
          serverChanges.push({
            dataType,
            itemId,
            data: parseData(existing.data),
            updatedAt: Number(existing.updated_at),
            deleted: false,
          });
          continue;
        }

        if (existing && singleton && typeof change.baseUpdatedAt === 'number') {
          const next = nextSingleton(change, existing);
          const gone = next.data == null;
          if (next.changed) {
            await tx`
              UPDATE sync_items
              SET data = ${JSON.stringify(next.data)}, updated_at = ${next.updatedAt}, deleted = ${gone ? 1 : 0}
              WHERE user_id = ${userId} AND data_type = ${dataType} AND item_id = ${itemId}
            `;
          }
          // Saved as it was sent, under the client's own number: nothing to tell.
          if (!next.changed || next.updatedAt !== updatedAt) {
            serverChanges.push({ dataType, itemId, data: next.data, updatedAt: next.updatedAt, deleted: gone });
          }
          continue;
        }

        if (!existing) {
          await tx`
            INSERT INTO sync_items (user_id, data_type, item_id, data, updated_at, deleted)
            VALUES (${userId}, ${dataType}, ${itemId}, ${JSON.stringify(data)}, ${updatedAt}, ${deleted ? 1 : 0})
          `;
        } else if (updatedAt > Number(existing.updated_at)) {
          // Klienten er nyest — oppdater serveren.
          const merger = MERGERS[dataType];
          const payload = merger ? merger(data, parseData(existing.data)) : data;
          await tx`
            UPDATE sync_items
            SET data = ${JSON.stringify(payload)}, updated_at = ${updatedAt}, deleted = ${deleted ? 1 : 0}
            WHERE user_id = ${userId} AND data_type = ${dataType} AND item_id = ${itemId}
          `;
        } else if (Number(existing.updated_at) > updatedAt) {
          // Serveren er nyest — send serverversjonen tilbake (flettet, der
          // typen flettes, og da lagres flettingen også).
          const merger = MERGERS[dataType];
          const serverData = merger ? merger(data, parseData(existing.data)) : parseData(existing.data);
          serverChanges.push({
            dataType,
            itemId,
            data: serverData,
            updatedAt: Number(existing.updated_at),
            deleted: !!existing.deleted,
          });
          if (merger) {
            await tx`
              UPDATE sync_items SET data = ${JSON.stringify(serverData)}
              WHERE user_id = ${userId} AND data_type = ${dataType} AND item_id = ${itemId}
            `;
          }
        }
        // Like tidsstempler = ingenting å gjøre.
      }

      // Pull: serverendringer siden forrige sync som ikke alt er håndtert over.
      const serverRows = (await tx`
        SELECT data_type, item_id, data, updated_at, deleted FROM sync_items
        WHERE user_id = ${userId} AND updated_at > ${lastSyncAt ?? 0}
      `) as SyncItemRow[];

      const processedKeys = new Set(ordered.map(place));
      for (const row of serverRows) {
        const key = `${row.data_type}:${row.item_id}`;
        if (processedKeys.has(key)) continue;
        const updatedAt = Number(row.updated_at);
        const isSame = !row.deleted && have?.[row.data_type!]?.[row.item_id!] === updatedAt;
        serverChanges.push({
          dataType: row.data_type!,
          itemId: row.item_id!,
          data: isSame ? null : parseData(row.data),
          updatedAt,
          deleted: !!row.deleted,
          ...(isSame && { same: true }),
        });
      }

      await tx`
        INSERT INTO sync_cursors (user_id, device_id, last_sync_at)
        VALUES (${userId}, ${deviceId}, ${now})
        ON DUPLICATE KEY UPDATE last_sync_at = ${now}
      `;

      return { syncedAt: now, changes: serverChanges };
    });
    await sourceDeleted(userId, (changes ?? []).flatMap((change) => (change.deleted ? change.itemId : [])));
    return c.json(result);
  } catch (err) {
    return internFeil(c, 'Sync error', err, { error: 'Sync failed' });
  }
});

interface UserBibleIn {
  id: string;
  name: string;
  mappingId: string;
  verseCounts?: unknown;
  uploadedAt: number;
  deleted?: boolean;
}

interface UserBibleRow {
  id: string;
  name: string;
  mapping_id: string;
  verse_counts: unknown;
  uploaded_at: number | bigint;
  deleted: number | boolean;
}

async function userBibleRows(sql: SQL, userId: number): Promise<UserBibleRow[]> {
  return (await sql`
    SELECT id, name, mapping_id, verse_counts, uploaded_at, deleted
    FROM user_bibles WHERE user_id = ${userId}
  `) as UserBibleRow[];
}

/** POST /user-bibles — sync av bibel-metadata (ikke kapitteldata). */
sync.post('/user-bibles', async (c) => {
  const userId = c.var.user!.id;
  const body = await c.req.json().catch(() => null);
  const { bibles } = (body ?? {}) as { bibles?: UserBibleIn[] };

  const sql = getSql();
  try {
    const serverBibles = await sql.begin(async (tx: SQL) => {
      const existingMap = new Map((await userBibleRows(tx, userId)).map((r) => [r.id, r]));

      for (const bible of bibles ?? []) {
        const existing = existingMap.get(bible.id);
        if (!existing) {
          await tx`
            INSERT INTO user_bibles (id, user_id, name, mapping_id, verse_counts, uploaded_at, deleted)
            VALUES (${bible.id}, ${userId}, ${bible.name}, ${bible.mappingId},
                    ${JSON.stringify(bible.verseCounts ?? null)}, ${bible.uploadedAt}, ${bible.deleted ? 1 : 0})
          `;
        } else if (bible.uploadedAt > Number(existing.uploaded_at)) {
          await tx`
            UPDATE user_bibles
            SET name = ${bible.name}, mapping_id = ${bible.mappingId},
                verse_counts = ${JSON.stringify(bible.verseCounts ?? null)},
                uploaded_at = ${bible.uploadedAt}, deleted = ${bible.deleted ? 1 : 0}
            WHERE id = ${bible.id}
          `;
          // En slettet oversettelse skal ikke bli liggende på kontoen (#134).
          // Raden står som tombstone, så de andre enhetene får vite om
          // slettingen — men teksten er brukerens eget innhold, og den har
          // ingen grunn til å overleve at hen slettet den.
          if (bible.deleted) {
            await tx`DELETE FROM user_bible_chapters WHERE bible_id = ${bible.id}`;
          }
        }
      }

      return (await userBibleRows(tx, userId)).map((row) => ({
        id: row.id,
        name: row.name,
        mappingId: row.mapping_id,
        verseCounts: parseData(row.verse_counts),
        uploadedAt: Number(row.uploaded_at),
        deleted: !!row.deleted,
      }));
    });
    return c.json({ bibles: serverBibles });
  } catch (err) {
    return internFeil(c, 'User bible sync error', err, { error: 'User bible sync failed' });
  }
});

async function ownsBible(sql: SQL, bibleId: string, userId: number): Promise<boolean> {
  const rows = (await sql`
    SELECT id FROM user_bibles WHERE id = ${bibleId} AND user_id = ${userId}
  `) as { id: string }[];
  return rows.length > 0;
}

/** POST /user-bible-chapters/:id — last opp kapitler (chunket). */
sync.post('/user-bible-chapters/:id', async (c) => {
  const userId = c.var.user!.id;
  const bibleId = c.req.param('id');
  const body = await c.req.json().catch(() => null);
  const { chapters } = (body ?? {}) as {
    chapters?: Array<{ bookId: number; chapter: number; data: unknown }>;
  };

  const sql = getSql();
  try {
    if (!(await ownsBible(sql, bibleId, userId))) {
      return c.json({ error: 'Bible not found' }, 404);
    }
    await sql.begin(async (tx: SQL) => {
      for (const ch of chapters ?? []) {
        await tx`
          INSERT INTO user_bible_chapters (bible_id, book_id, chapter, data)
          VALUES (${bibleId}, ${ch.bookId}, ${ch.chapter}, ${JSON.stringify(ch.data)})
          ON DUPLICATE KEY UPDATE data = VALUES(data)
        `;
      }
    });
    return c.json({ ok: true, count: chapters?.length ?? 0 });
  } catch (err) {
    return internFeil(c, 'Upload chapters error', err, { error: 'Upload failed' });
  }
});

/** GET /user-bible-chapters/:id — last ned alle kapitler for en bibel. */
sync.get('/user-bible-chapters/:id', async (c) => {
  const userId = c.var.user!.id;
  const bibleId = c.req.param('id');

  const sql = getSql();
  try {
    if (!(await ownsBible(sql, bibleId, userId))) {
      return c.json({ error: 'Bible not found' }, 404);
    }
    const rows = (await sql`
      SELECT book_id, chapter, data FROM user_bible_chapters
      WHERE bible_id = ${bibleId} ORDER BY book_id, chapter
    `) as { book_id: number; chapter: number; data: unknown }[];
    return c.json({
      chapters: rows.map((row) => ({
        bookId: row.book_id,
        chapter: row.chapter,
        data: parseData(row.data),
      })),
    });
  } catch (err) {
    return internFeil(c, 'Download chapters error', err, { error: 'Download failed' });
  }
});

export default sync;
