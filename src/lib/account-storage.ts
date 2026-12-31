// The room an account has for files, counted over all the FLOGVIT products by konto (its README →
// «Lagringsregnskapet»), and the accounts that are deleted. Asked with the secret the two share.

import { accountApiUrl } from './session.ts';

const TIMEOUT_MS = 5000;
const ATTEMPTS = 3;

/** Read at each call, as `accountApiUrl()` is. */
export const storageSecret = () => process.env.STORAGE_SECRET ?? '';

/** Every call may be repeated: konto keeps one number for each file, not a sum. */
async function ask(path: string, body?: unknown): Promise<Response> {
  let why = '';
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    if (attempt) await Bun.sleep(200 * 3 ** (attempt - 1));
    try {
      const res = await fetch(accountApiUrl() + path, {
        method: body ? 'POST' : 'GET',
        headers: { authorization: `Bearer ${storageSecret()}`, ...(body ? { 'content-type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (res.ok || res.status === 413) return res;
      why = `answered ${res.status}`;
      if (res.status < 500) break;
    } catch (e) {
      why = (e as Error).message;
    }
  }
  throw new Error(`konto ${path.split('?')[0]}: ${why}`);
}

/** Whether there is room. Asked BEFORE the file is written: a crash in between counts too much, never too little. */
export const reserve = async (uid: number, key: string, bytes: number) => (await ask('/api/storage/reserve', { uid, key, bytes, force: false })).ok;

/** The files are gone: the room is given back. */
export const release = async (uid: number, keys: string[]) => void (await ask('/api/storage/release', { uid, keys }));

export interface Room {
  usedBytes: number;
  quotaBytes: number;
}
export async function roomOf(uid: number): Promise<Room> {
  const { usedBytes, quotaBytes } = (await (await ask(`/api/storage/usage?uid=${uid}`)).json()) as Room;
  return { usedBytes, quotaBytes };
}

export interface Deletions {
  deletions: { seq: number; uid: number }[];
  latestSeq: number;
}
export const deletionsAfter = async (seq: number) => (await (await ask(`/api/account/deletions?after=${seq}`)).json()) as Deletions;
