// The readers' own pictures for their manuscripts (#581). A picture stands in the text by its address
// on this site, `/bilde/<id>.jpg`, so the site and the apps show it as any other, and the one who is
// given the manuscript sees it too. The address is the access, as with a shared manuscript (shares.ts):
// it cannot be guessed, and nothing lists it but its owner's own page.
//
// Room is asked for before the file is written and given back after it is gone. A row that is taken away
// stays, marked, until konto has got its room back: tidyPictures() tries again.

import { getSql } from './db.ts';
import { deletionsAfter, release, reserve, roomOf, storageSecret, type Room } from './account-storage.ts';
import { isCounted, pictureFiles } from './picture-files.ts';

/** The browser and the apps make a picture smaller before it is sent, and this is far above that. */
export const MOST_BYTES = 8_000_000;
export const MOST_PICTURES = 2000;

export interface Picture {
  id: string;
  /** The path on this site. */
  path: string;
  bytes: number;
  createdAt: number;
}
type Row = { id: string; user_id: number; type: string; bytes: number; created_at: number | bigint };

const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
export const PICTURE_PATH = /^\/bilde\/([A-Za-z0-9_-]{22})\.(?:jpg|png|webp)$/;

const keyOf = (row: Pick<Row, 'id' | 'user_id' | 'type'>) => `${row.user_id}/pictures/${row.id}.${TYPES[row.type]}`;
const toPicture = (row: Row): Picture => ({ id: row.id, path: `/bilde/${row.id}.${TYPES[row.type]}`, bytes: Number(row.bytes), createdAt: Number(row.created_at) });

/** What the file is, by its first bytes: what the sender calls it is not to be trusted. */
export function pictureType(data: Uint8Array): string | null {
  const at = (from: number, text: string) => [...text].every((ch, i) => data[from + i] === ch.charCodeAt(0));
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return 'image/jpeg';
  if (data[0] === 0x89 && at(1, 'PNG\r\n')) return 'image/png';
  if (at(0, 'RIFF') && at(8, 'WEBP')) return 'image/webp';
  return null;
}

/** Whether pictures can be kept here at all. */
export const canKeepPictures = () => Boolean(pictureFiles()) && (!isCounted() || Boolean(storageSecret()));

export async function listPictures(uid: number): Promise<{ pictures: Picture[]; room: Room | null }> {
  const [rows, room] = await Promise.all([
    getSql()`SELECT id, user_id, type, bytes, created_at FROM user_pictures WHERE user_id = ${uid} AND removed_at IS NULL ORDER BY created_at DESC, id` as Promise<Row[]>,
    isCounted() ? roomOf(uid) : null,
  ]);
  return { pictures: rows.map(toPicture), room };
}

export async function keepPicture(uid: number, data: Uint8Array): Promise<Picture | 'not_a_picture' | 'full' | 'many'> {
  const type = pictureType(data);
  if (!type) return 'not_a_picture';
  const sql = getSql();
  const [count] = (await sql`SELECT COUNT(*) AS n FROM user_pictures WHERE user_id = ${uid} AND removed_at IS NULL`) as { n: number }[];
  if (Number(count!.n) >= MOST_PICTURES) return 'many';
  const row: Row = { id: Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString('base64url'), user_id: uid, type, bytes: data.length, created_at: Date.now() };
  const key = keyOf(row);
  if (isCounted() && !(await reserve(uid, key, data.length))) return 'full';
  // The row first, as taken away: were this to stop here, tidyPictures() clears both the file and the room.
  await sql`INSERT INTO user_pictures (id, user_id, type, bytes, created_at, removed_at) VALUES (${row.id}, ${uid}, ${type}, ${row.bytes}, ${row.created_at}, ${Date.now()})`;
  await pictureFiles()!.put(key, data, type);
  await sql`UPDATE user_pictures SET removed_at = NULL WHERE id = ${row.id}`;
  return toPicture(row);
}

/** Where the picture is to be fetched, or null when there is none. */
export async function openPicture(id: string): Promise<string | Blob | null> {
  const [row] = (await getSql()`SELECT id, user_id, type, bytes, created_at FROM user_pictures WHERE id = ${id} AND removed_at IS NULL`) as Row[];
  return row && pictureFiles() ? pictureFiles()!.open(keyOf(row), row.type) : null;
}

/** Take the files away, give the room back, and forget the rows. */
async function clear(rows: Row[]): Promise<void> {
  const files = pictureFiles();
  if (!files) return;
  for (const row of rows) {
    await files.remove(keyOf(row));
    if (isCounted()) await release(row.user_id, [keyOf(row)]);
    await getSql()`DELETE FROM user_pictures WHERE id = ${row.id}`;
  }
}

/** False when the reader has no such picture. */
export async function removePicture(uid: number, id: string): Promise<boolean> {
  const sql = getSql();
  const rows = (await sql`SELECT id, user_id, type, bytes, created_at FROM user_pictures WHERE id = ${id} AND user_id = ${uid} AND removed_at IS NULL`) as Row[];
  if (!rows[0]) return false;
  await sql`UPDATE user_pictures SET removed_at = ${Date.now()} WHERE id = ${id}`;
  // It is gone for the reader now; the room comes back with tidyPictures() if konto or the bucket does not answer.
  await clear(rows).catch((e) => console.error(`[pictures] not cleared yet: ${(e as Error).message}`));
  return true;
}

/** How far the list of deleted accounts is read. An import that replaces db_meta starts it again, and that does no harm. */
const CURSOR = 'pictures_deletions_seq';
/** An upload may be under way for this long. */
const UNDER_WAY_MS = 600_000;

/** Every hour: what was not cleared when it was taken away, and the pictures of accounts that are deleted. */
export async function tidyPictures(): Promise<void> {
  const sql = getSql();
  if (isCounted()) {
    const [kept] = (await sql`SELECT value FROM db_meta WHERE \`key\` = ${CURSOR}`) as { value: string }[];
    let after = Number(kept?.value ?? 0);
    for (;;) {
      const page = await deletionsAfter(after);
      for (const { uid } of page.deletions) await sql`UPDATE user_pictures SET removed_at = 0 WHERE user_id = ${uid}`;
      const last = page.deletions.at(-1)?.seq ?? after;
      if (last > after) await sql`REPLACE INTO db_meta (\`key\`, value) VALUES (${CURSOR}, ${String(last)})`;
      if (last === after || last >= page.latestSeq) break;
      after = last;
    }
  }
  await clear((await sql`SELECT id, user_id, type, bytes, created_at FROM user_pictures WHERE removed_at < ${Date.now() - UNDER_WAY_MS} LIMIT 1000`) as Row[]);
}

/** Run from the server's start. */
export function tidyPicturesHourly(): void {
  if (!canKeepPictures()) return;
  const tidy = () => void tidyPictures().catch((e) => console.error(`[pictures] tidying: ${(e as Error).message}`));
  setTimeout(tidy, 30_000).unref();
  setInterval(tidy, 3_600_000).unref();
}
