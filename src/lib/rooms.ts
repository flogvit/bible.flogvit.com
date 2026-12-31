// A room that follows the large screen on its own phones (#578). The speaker's app opens it and
// says what is shown, as references and nothing else; the phones read the list with the address
// in the QR code (docs/claude/skjerm.md).
//
// The database is the truth, so that a new version of the site does not end a meeting. The phones
// are answered from memory: two hundred of them listen, and none of them costs a query.

import { createHash, timingSafeEqual } from 'node:crypto';
import { getSql } from './db.ts';
import { registrerMinnekilde } from './minne-regnskap.ts';

export interface Room {
  id: string;
  endsAt: number;
  /** What has been shown, in order: `vers:43.3.16`, `historie:…` (room-items.ts). */
  shown: string[];
  /** Resolves at the next change, and is then replaced. */
  changed: Promise<void>;
  /** The speaker has ended it. */
  over: boolean;
}

export const HOURS = { least: 1, most: 7 * 24, usual: 12 };
/** A long day has a hundred; more than this is a program that has run wild. */
export const MOST_SHOWN = 1000;
const HOUR = 3_600_000;

interface Held extends Room {
  keyHash: string;
  tell: () => void;
}
const held = new Map<string, Held>();
registrerMinnekilde('rooms/held', () => ({ oppforinger: held.size }));

/** 96 bits: nobody guesses it, and the squares of the code stay large enough for the back row. */
const newId = () => Buffer.from(crypto.getRandomValues(new Uint8Array(12))).toString('base64url');
const newKey = () => Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');
const hash = (key: string) => createHash('sha256').update(key).digest('hex');
export const isRoomId = (id: string) => /^[\w-]{16}$/.test(id);

function hold(id: string, keyHash: string, endsAt: number, shown: string[]): Held {
  const room = { id, keyHash, endsAt, shown, over: false, ...bell() };
  held.set(id, room);
  return room;
}

function bell(): Pick<Held, 'changed' | 'tell'> {
  const { promise, resolve } = Promise.withResolvers<void>();
  return { changed: promise, tell: resolve };
}

function changed(room: Held): void {
  const { tell } = room;
  Object.assign(room, bell());
  tell();
}

export async function openRoom(hours: number = HOURS.usual): Promise<{ id: string; key: string; endsAt: number }> {
  const [id, key, now] = [newId(), newKey(), Date.now()];
  const endsAt = now + hours * HOUR;
  await getSql()`INSERT INTO rooms (id, key_hash, created_at, ends_at) VALUES (${id}, ${hash(key)}, ${now}, ${endsAt})`;
  hold(id, hash(key), endsAt, []);
  await forgetOld(now);
  return { id, key, endsAt };
}

/** Those whose time is out are deleted when the next one opens. Until then nobody can read them. */
async function forgetOld(now: number): Promise<void> {
  for (const room of held.values()) if (room.endsAt <= now) end(room);
  await getSql()`DELETE s FROM room_shown s JOIN rooms r ON r.id = s.room_id WHERE r.ends_at <= ${now}`;
  await getSql()`DELETE FROM rooms WHERE ends_at <= ${now}`;
}

function end(room: Held): void {
  held.delete(room.id);
  room.over = true;
  changed(room);
}

const loading = new Map<string, Promise<Held | null>>();
registrerMinnekilde('rooms/loading', () => ({ oppforinger: loading.size }));

/** After a restart a whole room asks at once: they share the reading. */
function load(id: string): Promise<Held | null> {
  const running = loading.get(id);
  if (running) return running;
  const mine = (async () => {
    const sql = getSql();
    const [row] = (await sql`SELECT key_hash, ends_at FROM rooms WHERE id = ${id} AND ends_at > ${Date.now()}`) as { key_hash: string; ends_at: number }[];
    if (!row) return null;
    const shown = (await sql`SELECT ref FROM room_shown WHERE room_id = ${id} ORDER BY n`) as { ref: string }[];
    return held.get(id) ?? hold(id, row.key_hash, Number(row.ends_at), shown.map((s) => s.ref));
  })().finally(() => loading.delete(id));
  loading.set(id, mine);
  return mine;
}

/** Null when there is none, when it is over and when its time is out: the same answer for all three. */
export async function roomOf(id: string): Promise<Room | null> {
  return find(id);
}
async function find(id: string): Promise<Held | null> {
  if (!isRoomId(id)) return null;
  const room = held.get(id) ?? (await load(id));
  if (!room) return null;
  if (room.endsAt > Date.now()) return room;
  end(room);
  return null;
}

/** The room, for the one who opened it. */
async function ownRoom(id: string, key: string): Promise<Held | null> {
  const room = await find(id);
  return room && timingSafeEqual(Buffer.from(room.keyHash), Buffer.from(hash(key))) ? room : null;
}

export const isOwner = async (id: string, key: string) => (await ownRoom(id, key)) !== null;

/**
 * What is shown now, and what was shown while there was no network. `from` is how many the app knows
 * have arrived: an answer that was lost on the way is sent again, and is not shown twice.
 * A number is how many there are, when `from` is beyond it.
 */
export async function show(id: string, key: string, from: number, refs: string[]): Promise<Room | number | null> {
  const room = await ownRoom(id, key);
  if (!room) return null;
  if (from > room.shown.length) return room.shown.length;
  const fresh = refs.slice(room.shown.length - from);
  if (fresh.length === 0) return room;
  const at = room.shown.length;
  await getSql()`INSERT IGNORE INTO room_shown ${getSql()(fresh.map((ref, i) => ({ room_id: id, n: at + i, ref })))}`;
  // Two of the same at once: the first has put them there.
  if (room.shown.length === at) {
    room.shown.push(...fresh);
    changed(room);
  }
  return room;
}

export async function endRoom(id: string, key: string): Promise<boolean> {
  const room = await ownRoom(id, key);
  if (!room) return false;
  await getSql()`DELETE FROM room_shown WHERE room_id = ${id}`;
  await getSql()`DELETE FROM rooms WHERE id = ${id}`;
  end(room);
  return true;
}

/** For the tests: as after a restart. */
export const forgetHeldRooms = () => held.clear();
