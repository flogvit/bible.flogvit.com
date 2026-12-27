// Songs from FLOGVIT.music on the pages they are about (#188).
//
// The songs live in FLOGVIT.music's public index (flogvit/flogvit-bible-music
// publishes it to media.flogvit.com/music/). Bibel reads it, it never copies it:
// the index is fetched and kept by media-index.ts, and looked up per page.
//
// The index already speaks bibel's language: passages are osnb numbering, and
// themes, persons and stories carry bibel's own slugs (they are made from
// bibel's data). The one mapping is for addresses bibel has since renamed, and it
// goes through bibel's existing alias tables (`canonicalSlug`), so a renamed
// person or story never needs a second list here. `bun scripts/check-song-tags.ts`
// checks every slug in the live index against the database.

import type { Locale } from './i18n.ts';
import { MediaIndex, chapterMarks } from './media-index.ts';
import { PERSON_ID_ALIASES, normalizePersonId } from './person-id-aliases.ts';
import { STORY_SLUG_ALIASES } from './story-slug-aliases.ts';

export interface SongPassage {
  bookId: number;
  chapter: number;
  /** Without verses the passage is the whole chapter. */
  verseStart?: number;
  verseEnd?: number;
}

export interface Song {
  id: string;
  collection: string;
  title: string;
  style: string[];
  references: SongPassage[];
  tags: Partial<Record<SongTagKind, { slug: string }[]>>;
  music?: { duration?: string };
  /** Relative to index.json. */
  files: { mp3: string };
  /** `files.mp3` resolved against the index's address when it was read. */
  audio: string;
}

export interface SongIndex {
  url: string;
  songs: Song[];
}

export type SongTagKind = 'themes' | 'persons' | 'stories';

const DEFAULT_INDEX_URL = 'https://media.flogvit.com/music/index.json';
const MUSIC_SITE = 'https://music.flogvit.com';

/** `MUSIC_INDEX_URL=` (empty) turns the songs off; unset is FLOGVIT.music's own index. */
function indexUrl(): string {
  return process.env.MUSIC_INDEX_URL ?? DEFAULT_INDEX_URL;
}

const KINDS: SongTagKind[] = ['themes', 'persons', 'stories'];
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/**
 * Only what a page reads, in the shape it reads it. The index is another
 * repo's output: a song without a title or a file is dropped, and a field of the
 * wrong shape is emptied — one bad entry never takes a page or the other songs
 * with it.
 */
function readSongs(raw: unknown, url: string): Song[] | null {
  const songs = (raw as { songs?: unknown } | null)?.songs;
  if (!Array.isArray(songs)) return null;
  return songs
    .filter((s) => typeof s?.id === 'string' && typeof s.title === 'string' && typeof s.files?.mp3 === 'string')
    .map((s) => ({
      id: s.id,
      collection: typeof s.collection === 'string' ? s.collection : 'bible',
      title: s.title,
      style: list(s.style).filter((x): x is string => typeof x === 'string'),
      references: list(s.references).filter(
        (p): p is SongPassage =>
          typeof (p as SongPassage)?.bookId === 'number' && typeof (p as SongPassage).chapter === 'number',
      ),
      tags: Object.fromEntries(
        KINDS.map((k) => [k, list(s.tags?.[k]).filter((n): n is { slug: string } => typeof (n as { slug?: unknown })?.slug === 'string')]),
      ),
      music: typeof s.music?.duration === 'string' ? { duration: s.music.duration } : undefined,
      files: { mp3: s.files.mp3 },
      audio: new URL(s.files.mp3, url).href,
    }));
}

const index = new MediaIndex<SongIndex>({
  name: 'songs',
  url: indexUrl,
  ttlMs: () => Number(process.env.MUSIC_INDEX_TTL_MS),
  read: (raw, url) => {
    const songs = readSongs(raw, url);
    return songs && { url, songs };
  },
});

export const songIndex = () => index.get();
export const resetSongIndex = () => index.reset();

function covers(p: SongPassage, bookId: number, chapter: number, verse?: number): boolean {
  if (p.bookId !== bookId || p.chapter !== chapter) return false;
  if (verse === undefined || p.verseStart === undefined) return true;
  return p.verseStart <= verse && verse <= (p.verseEnd ?? p.verseStart);
}

/** Songs with a passage in the chapter, or — with a verse — a passage that contains that verse. */
export function songsForPassage(index: SongIndex | null, bookId: number, chapter: number, verse?: number): Song[] {
  return (index?.songs ?? []).filter((s) => s.references.some((p) => covers(p, bookId, chapter, verse)));
}

/** Which songs a chapter page shows now, for chapter-pages.ts. */
export const songsMark = chapterMarks(index, songsForPassage);

/** The address bibel serves a tag under today: an old person or story id goes through bibel's alias tables. */
export function canonicalSlug(kind: SongTagKind, slug: string): string {
  if (kind === 'persons') return PERSON_ID_ALIASES[slug] ?? normalizePersonId(slug);
  if (kind === 'stories') return STORY_SLUG_ALIASES[slug] ?? slug;
  return slug;
}

/** Songs tagged with the theme, person or story bibel serves as `slug`. */
export function songsTagged(index: SongIndex | null, kind: SongTagKind, slug: string): Song[] {
  return (index?.songs ?? []).filter((s) => (s.tags[kind] ?? []).some((n) => canonicalSlug(kind, n.slug) === slug));
}

/** The song in FLOGVIT.music's player, in the reader's language. */
export function songPageUrl(song: Song, locale: Locale): string {
  const url = new URL(`/${locale}/`, MUSIC_SITE);
  url.searchParams.set('song', `${song.collection}/${song.id}`);
  return url.href;
}
