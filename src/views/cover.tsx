// The covers of the 66 books and the band at the top of a page
// (docs/claude/farge-og-omslag.md). A drawing is a symbol in one file that is
// fetched once; `book-N` on the element or on something around it gives the
// colours (public/css/covers.css).

import type { Child } from 'hono/jsx';
import type { Cloth } from '../lib/covers.ts';
import { lhref, tCtx } from '../lib/i18n.ts';
import { assetUrl } from '../lib/static-cache.ts';
import { Icon } from './icons.tsx';

/** The drawing alone; `art` is what moves once (public/css/live.css). Always decoration: the name of the book stands beside it. */
export function CoverArt({ book, cls, slice }: { book: Cloth; cls?: string; slice?: boolean }) {
  return (
    <svg class={cls ? `art ${cls}` : 'art'} viewBox="0 0 120 120" preserveAspectRatio={slice ? 'xMidYMid slice' : undefined} aria-hidden="true">
      <use href={`${assetUrl('/img/covers.svg')}#cover-${book}`} />
    </svg>
  );
}

/** A small cover beside a line of text; `round` for a person. */
export function Cover({ book, cls = 'cover-small' }: { book: number; cls?: string }) {
  return (
    <span class={`cover book-${book} ${cls}`} aria-hidden="true">
      <CoverArt book={book} />
    </span>
  );
}

/** Up to three covers on top of each other: the books of a reading plan. */
export function Covers({ books }: { books: number[] }) {
  return (
    <span class="covers" data-n={books.length} aria-hidden="true">
      {books.map((book) => <Cover book={book} />)}
    </span>
  );
}

/** What decides the size of a title: up to 12 characters, up to 18, longer. */
export const titleLength = (title: string) => (title.length <= 12 ? 1 : title.length <= 16 ? 2 : 3);

export interface BandProps {
  /** The book whose cover the page has. The colours come from <html> (`Layout` gets the same `book`). */
  book: Cloth;
  title: string;
  /** What the title leaves out, for those who hear the page: the 1 of «Jonah». */
  heard?: string;
  sub?: Child;
  /** The page this one belongs under. */
  back?: { href: string; label: string };
  /** The large one: the first chapter of a book, a story, a person, a theme. */
  open?: boolean;
  /** A chapter: there is a button at the top right. */
  chapter?: boolean;
  /** What stands in the band in place of the cover: people, or a picture as wide as the band (`band-wide`). */
  art?: Child;
  /** The picture is of something at night, and the cloth is dark with it (scenes.css). */
  night?: boolean;
  /** What stands in front of the cover, which then steps back: the picture of the chapter. */
  now?: Child;
  /** The size of the title, when something else than its length decides it. */
  len?: 1 | 2 | 3;
  /** The title is the reader's own, and user.js may know a newer one. */
  named?: boolean;
  children?: Child;
}
/** What a band has when the page has a picture of its own: the picture, and the book it is drawn from. */
export type DrawnBand = Pick<BandProps, 'night' | 'art' | 'children'> & { book: number };

/** Which verse the drawing in the band is from, and the way to it. The reference is never divided. */
export const Drawn = ({ href, verse }: { href: string; verse: string }) => (
  <p class="band-drawn">
    <a href={href}>{tCtx()('pe.onDrawing')} {verse.replaceAll(' ', '\u00a0')}</a>
  </p>
);

/** What a page with a band gives `Layout`: `<Layout {...banded({ book, title })}>`. */
export const banded = (band: BandProps) => ({ book: band.book, band: <Band {...band} /> });

/** The band at the top of a page: the title on the book's cloth, with its drawing. */
export function Band({ book, title, heard, sub, back, open, chapter, art, night, now, len, named, children }: BandProps) {
  return (
    <header class={`band${chapter ? ' band-chapter' : ''}${open ? ' band-open' : ''}${now ? ' has-now' : ''}${night ? ' night' : ''}`} data-len={len ?? titleLength(title)}>
      <div class="band-in">
        {art ?? <CoverArt book={book} cls={now ? 'band-art is-back' : 'band-art'} />}
        {back && (
          <a class="band-back" href={lhref(back.href)}>
            <Icon name="up" size={17} />
            {back.label}
          </a>
        )}
        <h1 data-list-name={named}>
          {title}
          {heard && <span class="sr-only"> {heard}</span>}
        </h1>
        {sub && <p>{sub}</p>}
        {now}
        {children}
      </div>
    </header>
  );
}
