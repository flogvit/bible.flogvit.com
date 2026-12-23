// What a chapter page shows whatever translation the reader chose (#332).
//
// Persons, stories, numbers, themes, the timeline … are the same for every pair of
// translations, and several of the getters read a whole table to find one
// chapter's rows. With 60 editions there are thousands of pairs per chapter, so
// the finished page (page-cache.ts) is almost never asked for twice; this part is.
//
// The values are kept as zstd-packed JSON, not as objects: the budget is then the
// memory itself (#105), and nobody can change what the next page gets.
//
// Only what the IMPORT writes belongs here: nothing but a new `sync_version` empties
// it (`clearPageCache()` in page-cache.ts), there is no time limit.

import { registrerMinnekilde } from './minne-regnskap.ts';

const MAX_BYTES = Number(process.env.CONTENT_CACHE_MAX_BYTES || 32 * 1024 * 1024);

/** In order of use: the least recently used first. */
const packed = new Map<string, Uint8Array>();
let bytes = 0;
const loading = new Map<string, Promise<unknown>>();

export function contentCacheStats(): { entries: number; bytes: number } {
  return { entries: packed.size, bytes };
}

registrerMinnekilde('content-cache/packed', () => ({ oppforinger: packed.size, byte: bytes }));

/** A load in progress is let go too: what it read may be from before the import. */
export function clearContentCache(): void {
  packed.clear();
  loading.clear();
  bytes = 0;
}

function keep(key: string, value: unknown, maxBytes: number): void {
  const pack = Bun.zstdCompressSync(JSON.stringify(value));
  packed.set(key, pack);
  bytes += pack.byteLength;
  for (const [k, old] of packed) {
    if (bytes <= maxBytes) break;
    packed.delete(k);
    bytes -= old.byteLength;
  }
}

/**
 * `load()`'s answer, loaded once per key. The value must survive JSON (no Map, Set
 * or Date), and the key must name everything it depends on.
 */
export async function remembered<T>(key: string, load: () => Promise<T>, maxBytes = MAX_BYTES): Promise<T> {
  const hit = packed.get(key);
  if (hit) {
    packed.delete(key);
    packed.set(key, hit);
    return JSON.parse(Bun.zstdDecompressSync(hit).toString()) as T;
  }
  const running = loading.get(key);
  if (running) return running as Promise<T>;

  const mine = load();
  loading.set(key, mine);
  try {
    const value = await mine;
    if (loading.get(key) === mine) keep(key, value, maxBytes);
    return value;
  } finally {
    if (loading.get(key) === mine) loading.delete(key);
  }
}
