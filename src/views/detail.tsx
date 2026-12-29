// What the detail pages have in common (#348): person, story, theme, number and
// day. The content comes first; the songs and the reader's own topics are rows
// at the bottom that open. Two columns on a wide screen: `dt-aside` stands to
// the right of the rest. The style is public/css/detail.css.

import type { Child } from 'hono/jsx';
import { bookNameById, getBookInfoById } from '../lib/books-data.ts';
import { lhref, tCtx } from '../lib/i18n.ts';
import type { Film } from '../lib/films.ts';
import type { Song } from '../lib/songs.ts';
import type { Passage } from '../lib/passages.ts';
import { verseListLabel, verseRefLabel } from '../lib/verse-ref-label.ts';
import { FELLES_CSS, FELLES_JS, VerseText } from './felles.tsx';
import { FilmList, filmsRow } from './films.tsx';
import { InlineRefs } from './inline-refs.tsx';
import { ItemTagging, type ItemType } from './item-tagging.tsx';
import { SongList } from './songs.tsx';
import { verseUrl } from './verse-display.tsx';

export const DETAIL_STYLES = [FELLES_CSS, 'detail.css'];
export const DETAIL_SCRIPTS = [FELLES_JS, 'tagging.js'];

const slugOf = (bookId: number) => getBookInfoById(bookId)?.short_name ?? '';

/** The verses from the first on, without a gap: what an address can point to. */
function firstRun(verses: { chapter: number; verse: number }[]) {
  const [first] = verses;
  let end = first!.verse;
  for (const v of verses.slice(1)) {
    if (v.chapter !== first!.chapter || v.verse !== end + 1) break;
    end = v.verse;
  }
  return { chapter: first!.chapter, start: first!.verse, end };
}

/** Where a passage begins: its address, and its reference in short. */
export function passageStart({ bookId, verses }: Passage): { path: string; label: string } {
  const { chapter, start, end } = firstRun(verses);
  return { path: verseUrl(slugOf(bookId), chapter, start, end), label: verseRefLabel(bookId, chapter, start, end) };
}

/** Running text: a paragraph for each part between blank lines. */
export function Paragraphs({ text }: { text: string }) {
  return <>{text.split(/\n{2,}/).map((p) => <p class="dt-text"><InlineRefs text={p} /></p>)}</>;
}

/** A passage in one chapter as running text, with its one reference below. */
export function PassageText({ passage }: { passage: Passage }) {
  const { bookId, verses } = passage;
  return (
    <div class="dt-passage">
      <VerseText bookId={bookId} verses={verses} />
      <a class="fl-link" href={lhref(passageStart(passage).path)}>
        {verseListLabel(bookId, verses[0]!.chapter, verses.map((v) => v.verse))}
      </a>
    </div>
  );
}

export interface Place {
  bookId: number;
  chapter: number;
  verse: number;
  end?: number;
}

/** So few places are shown as they are; more are put together per book. */
const FEW = 12;
const BOOKS_OPEN = 6;

function BookRow({ bookId, places, open }: { bookId: number; places: Place[]; open: boolean }) {
  const t = tCtx();
  const chapters = [...Map.groupBy(places, (p) => p.chapter)].sort((a, b) => a[0] - b[0]);
  const book = bookNameById(bookId);
  return (
    <details class="fl-group dt-book" open={open}>
      <summary class="fl-group-head">
        <span class="dt-book-name">{book}</span>
        <span class="fl-row-end">{places.length}</span>
      </summary>
      <p class="dt-key">{t('dt.chapterCount')}</p>
      <div class="dt-chapters">
        {chapters.map(([chapter, inChapter]) => (
          <a href={lhref(verseUrl(slugOf(bookId), chapter, Math.min(...inChapter.map((p) => p.verse))))} aria-label={t('dt.chapterPlaces', { chapter: `${book} ${chapter}`, n: inChapter.length })}>
            {chapter}
            <span>{inChapter.length}</span>
          </a>
        ))}
      </div>
    </details>
  );
}

/** Where in the Bible something is: the places themselves when they are few, else a row per book, the most first. */
export function Places({ places }: { places: Place[] }) {
  if (places.length <= FEW) {
    return (
      <div class="dt-refs">
        {places.map((p) => (
          <a class="fl-chip" href={lhref(verseUrl(slugOf(p.bookId), p.chapter, p.verse, p.end))}>
            {verseRefLabel(p.bookId, p.chapter, p.verse, p.end)}
          </a>
        ))}
      </div>
    );
  }
  const books = [...Map.groupBy(places, (p) => p.bookId)].sort((a, b) => b[1].length - a[1].length || a[0] - b[0]);
  const row = ([bookId, inBook]: (typeof books)[number]) => <BookRow bookId={bookId} places={inBook} open={books.length === 1} />;
  const rest = books.slice(BOOKS_OPEN);
  return (
    <>
      {books.slice(0, BOOKS_OPEN).map(row)}
      {rest.length > 0 && (
        <details class="fl-rest">
          <summary class="fl-link">{tCtx()('dt.moreBooks', { n: rest.length })}</summary>
          {rest.map(row)}
        </details>
      )}
    </>
  );
}

function MediaRow({ title, count, attrs, children }: { title: string; count: number; attrs: Record<string, string>; children?: Child }) {
  if (count === 0) return null;
  return (
    <details class="fl-group dt-songs" {...attrs}>
      <summary class="fl-group-head">
        <h2 class="fl-count" data-media-title>{title}</h2>
        <span class="fl-row-end" data-media-count>{count}</span>
      </summary>
      {children}
    </details>
  );
}

/** The songs, one row until it is opened: no player is loaded before that. */
export const SongsRow = ({ songs }: { songs: Song[] }) => (
  <MediaRow title={tCtx()('songs.title')} count={songs.length} attrs={{ 'data-media': 'songs' }}><SongList songs={songs} /></MediaRow>
);

export const FilmsRow = ({ films }: { films: Film[] }) => (
  <MediaRow title={tCtx()('films.title')} count={films.length} attrs={filmsRow()}><FilmList films={films} /></MediaRow>
);

/** The reader's own topics on the item. tagging.js opens the row when there are some. */
export function TopicRow({ itemType, itemId }: { itemType: ItemType; itemId: string }) {
  return (
    <details class="dt-topic">
      <summary>
        {tCtx()('is.addTopic')} <span class="fl-plus">plus</span>
      </summary>
      <ItemTagging itemType={itemType} itemId={itemId} />
    </details>
  );
}

export const DetailSection = ({ title, children }: { title: string; children: Child }) => (
  <section class="dt-section">
    <h2 class="dt-title">{title}</h2>
    {children}
  </section>
);
