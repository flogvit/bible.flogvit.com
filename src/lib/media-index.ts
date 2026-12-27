// A public index on media.flogvit.com that pages read but never copy: the songs
// (songs.ts, #188) and the films (films.ts, #402). It is fetched server-side and
// kept in memory. The address is read per call, so a test can point it at a mock
// server; the timeout is short, and a failure is "nothing to show", never an error
// on a page that works without it.

const TIMEOUT_MS = 2500;
/** After a failed fetch, pages go on without (or with the old) index this long before the next try. */
const RETRY_MS = 60_000;
const TTL_MS = 10 * 60_000;

export interface MediaIndexOptions<T extends object> {
  /** For the log. */
  name: string;
  /** Where the index is. Empty turns it off. */
  url: () => string;
  ttlMs?: () => number;
  /** What pages read from the answer, or null when it is not such an index. */
  read: (raw: unknown, url: string) => T | null;
}

export class MediaIndex<T extends object> {
  private cached: { url: string; value: T; at: number } | null = null;
  private failedAt = 0;
  private inflight: Promise<void> | null = null;

  constructor(private readonly options: MediaIndexOptions<T>) {}

  /** The last index read, without asking for a newer one. */
  get current(): T | null {
    return this.cached?.value ?? null;
  }

  /**
   * The index, or null when it is off or has never been read. A fresh copy is
   * returned at once; a stale one is returned at once and refreshed behind the
   * request; only the very first read waits (at most `TIMEOUT_MS`), so the page
   * that fills the microcache after a restart has it.
   */
  async get(): Promise<T | null> {
    const url = this.options.url();
    if (!url) return null;
    const mine = this.cached?.url === url ? this.cached : null;
    const now = Date.now();
    if (mine && now - mine.at < (this.options.ttlMs?.() || TTL_MS)) return mine.value;
    if (now - this.failedAt < RETRY_MS) return mine?.value ?? null;
    const refresh = (this.inflight ??= this.load(url).finally(() => (this.inflight = null)));
    if (mine) return mine.value;
    await refresh;
    return this.cached?.url === url ? this.cached.value : null;
  }

  /**
   * Forgets the index; for tests that point the address somewhere new. A refresh
   * still on its way is waited for: one that ended after the reset would put its
   * failure on the next address.
   */
  async reset(): Promise<void> {
    if (this.inflight) await this.inflight.catch(() => {});
    this.cached = null;
    this.failedAt = 0;
    this.inflight = null;
  }

  private async load(url: string): Promise<void> {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const value = this.options.read(await res.json(), url);
      if (!value) throw new Error(`no ${this.options.name} in it`);
      this.cached = { url, value, at: Date.now() };
      this.failedAt = 0;
    } catch (err) {
      this.failedAt = Date.now();
      console.warn(`[${this.options.name}] ${url}: ${(err as Error).message} — pages go on without new ${this.options.name}`);
    }
  }
}

/**
 * What a chapter page shows of an index NOW, every field of it, as one short
 * string: '' without anything, and as long as the index has not been read. A page
 * kept for longer than the index (chapter-pages.ts) knows by it when it is out of date.
 */
export function chapterMarks<T extends object>(
  index: MediaIndex<T>,
  shown: (value: T, bookId: number, chapter: number) => unknown[],
): (bookId: number, chapter: number) => string {
  let marks: { value: T; byChapter: Map<string, string> } | null = null;
  return (bookId, chapter) => {
    const value = index.current;
    if (!value) return '';
    if (marks?.value !== value) marks = { value, byChapter: new Map() };
    const id = `${bookId}-${chapter}`;
    let mark = marks.byChapter.get(id);
    if (mark === undefined) {
      const items = shown(value, bookId, chapter);
      mark = items.length > 0 ? Bun.hash(JSON.stringify(items)).toString(36) : '';
      marks.byChapter.set(id, mark);
    }
    return mark;
  };
}
