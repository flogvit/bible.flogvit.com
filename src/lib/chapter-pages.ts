// Every ordinary chapter page, kept on disk once it has been made (#332).
//
// A chapter without a query, a chosen edition or a session is the same page for
// everyone: 1 189 chapters in 8 languages. The page cache in memory holds a few
// hundred of them, so a scraper that asks for each chapter once had nearly every
// one rendered again, and a burst of that turned first-time visitors away with 503.
//
// Measured on 25 December 2026: a page is 106 KB, 21 KB packed, about 194 MB for
// all 9 512. That is too much for the container's memory and little on its disk.
//
// The list of what is there lives in memory only, so a new process (a release, a
// restart) starts with none: files left on the disk are written over, never read.

import { mkdirSync, renameSync } from 'node:fs';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { LOCALES, href } from './i18n.ts';
import { chapterIsMade, renderInProgress, type CacheEntry, type ChapterStore } from './page-cache.ts';
import { chapterPaths } from './sitemap-paths.ts';
import { filmIndex, filmsMark } from './films.ts';
import { songIndex, songsMark } from './songs.ts';

/**
 * How long a page is left alone. Then it is made again, for what no version tells
 * of: the year in the footer, a row corrected by hand in the database.
 */
const RENEW_AFTER_MS = 24 * 60 * 60 * 1000;

interface Made {
  /** The content version the page was made for. Another one: never shown. */
  version: string;
  /** The songs and films it shows. Others now: due to be made again. */
  media: string;
  at: number;
  contentType: string;
}

/** The addresses as they stand in a request (`/nb/%C3%A5p/3`), and the chapter each one is. */
const CHAPTERS = LOCALES.flatMap((locale) =>
  chapterPaths().map(({ path, bookId, chapter }) => ({ url: encodeURI(href(locale, path)), bookId, chapter })),
);

export class ChapterPages implements ChapterStore {
  private readonly made = new Map<string, Made>();
  private readonly chapterAt = new Map(CHAPTERS.map((c) => [c.url, c]));
  private writes = 0;

  constructor(private readonly dir: string) {
    try {
      mkdirSync(dir, { recursive: true });
    } catch (err) {
      this.report(err); // the server starts without; every write says so too
    }
  }

  /** The page and when it is due, or null when it has not been made for this version. */
  async get(url: string, version: string | undefined): Promise<CacheEntry | null> {
    const made = this.made.get(url);
    if (!made || made.version !== version) return null;
    try {
      // Unpacked here and not on another thread: it takes 0.1 ms, less than the wait for one.
      const body = Bun.zstdDecompressSync(await readFile(this.file(url)));
      // Written over while it was being read: the file may be another page than `made` says.
      if (this.made.get(url) !== made) return null;
      return { body, contentType: made.contentType, expires: this.dueAt(url, made) };
    } catch (err) {
      this.made.delete(url);
      this.report(err);
      return null;
    }
  }

  /**
   * To be called BEFORE the render: what the page is made from is noted now, so a
   * page that was overtaken is known as old. Gives what saves the page (true when
   * it was saved), or null when this is not a chapter.
   */
  start(url: string, version: string | undefined): ((entry: CacheEntry) => Promise<boolean>) | null {
    if (version === undefined || !this.chapterAt.has(url)) return null;
    const media = this.mediaOn(url);
    return async ({ body, contentType }) => {
      const beside = `${this.file(url)}.${++this.writes}`;
      try {
        await writeFile(beside, await Bun.zstdCompress(body));
        // In one step, so what the list says is always about the file that is there.
        renameSync(beside, this.file(url));
        this.made.set(url, { version, media, at: Date.now(), contentType });
        return true;
      } catch (err) {
        this.report(err);
        await rm(beside, { force: true }).catch(() => {}); // half a file, on a disk that may be full
        return false;
      }
    };
  }

  /** Made for this version, and not due to be made again. */
  has(url: string, version: string | undefined): boolean {
    const made = this.made.get(url);
    return made !== undefined && made.version === version && this.dueAt(url, made) > Date.now();
  }

  count(version: string | undefined): number {
    return [...this.made.values()].filter((made) => made.version === version).length;
  }

  private dueAt(url: string, made: Made): number {
    return made.media === this.mediaOn(url) ? made.at + RENEW_AFTER_MS : 0;
  }

  private mediaOn(url: string): string {
    const { bookId, chapter } = this.chapterAt.get(url)!;
    return `${songsMark(bookId, chapter)}/${filmsMark(bookId, chapter)}`;
  }

  private file(url: string): string {
    return join(this.dir, url.slice(1).replaceAll('/', '-'));
  }

  private report(err: unknown): void {
    console.warn(`[chapter-pages] ${this.dir}: ${(err as Error).message}`);
  }
}

/**
 * Makes the pages nobody has asked for yet, so a burst finds them there. One at a
 * time, only while nobody else's page is being made, and with a rest after each
 * that is `rest` times as long as it took. Goes on until `signal` stops it.
 */
export async function fillChapterPages(
  ask: (url: string) => Response | Promise<Response>,
  { rest = 3, afterFailureMs = 30_000, lookAgainMs = 60_000, signal }: {
    rest?: number;
    afterFailureMs?: number;
    lookAgainMs?: number;
    signal?: AbortSignal;
  } = {},
): Promise<void> {
  while (!signal?.aborted) {
    // A page from a file does not ask for the songs and films, so new ones are looked for here.
    await Promise.all([songIndex(), filmIndex()]);
    for (const { url } of CHAPTERS) {
      if (chapterIsMade(url)) continue;
      while (renderInProgress()) await Bun.sleep(20);
      if (signal?.aborted) return;
      const began = performance.now();
      try {
        await ask(url);
      } catch (err) {
        console.warn(`[chapter-pages] ${url}: ${(err as Error).message}`);
      }
      await Bun.sleep(chapterIsMade(url) ? rest * (performance.now() - began) : afterFailureMs);
    }
    await Bun.sleep(lookAgainMs);
  }
}
