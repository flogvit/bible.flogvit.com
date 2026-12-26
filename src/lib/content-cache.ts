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
//
// What a search found is kept the same way, in a cache of its own (#382): a wave
// of searches must not push out the chapters.

import { registrerMinnekilde } from './minne-regnskap.ts';

/** What to do in every cache here when the content is new. */
const onClear: (() => void)[] = [];

/** `fn` runs each time the content cache is emptied: for what else is made from the imported content. */
export function whenContentIsNew(fn: () => void): void {
  onClear.push(fn);
}

function contentCache(budget: number) {
  /** In order of use: the least recently used first. */
  const packed = new Map<string, Uint8Array>();
  let bytes = 0;
  const loading = new Map<string, Promise<unknown>>();

  whenContentIsNew(() => {
    packed.clear();
    loading.clear(); // A load in progress too: what it read may be from before the import.
    bytes = 0;
  });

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
  async function remembered<T>(key: string, load: () => Promise<T>, maxBytes = budget): Promise<T> {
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

  return { remembered, stats: () => ({ entries: packed.size, bytes }) };
}

const study = contentCache(Number(process.env.CONTENT_CACHE_MAX_BYTES || 32 * 1024 * 1024));
export const remembered = study.remembered;
export const contentCacheStats = study.stats;
registrerMinnekilde('content-cache/packed', () => ({ oppforinger: study.stats().entries, byte: study.stats().bytes }));

const searches = contentCache(Number(process.env.SEARCH_CACHE_MAX_BYTES || 8 * 1024 * 1024));
export const rememberedSearch = searches.remembered;
registrerMinnekilde('content-cache/searches', () => ({ oppforinger: searches.stats().entries, byte: searches.stats().bytes }));

export function clearContentCache(): void {
  for (const clear of onClear) clear();
}
