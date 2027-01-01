// The picture of a chapter: one or two things that stand in it, in the colours of
// the book (docs/claude/farge-og-omslag.md). Here it is part of the page, half a
// kilobyte and there with the first paint. Where there are many, the browser puts
// them together when they are to be seen (public/js/chapter-pictures.js).

import { raw } from 'hono/html';
import { coverVerse } from '../lib/covers.ts';
import { chapterPicture, pictureSvg } from '../lib/chapter-pictures.ts';
import { assetUrl } from '../lib/static-cache.ts';
import { verseRefLabel } from '../lib/verse-ref-label.ts';
import { CoverArt, Drawn } from './cover.tsx';

interface OfChapter {
  book: number;
  chapter: number;
}

const has = ({ book, chapter }: OfChapter) => chapterPicture(book, chapter) !== null;

function Art({ book, chapter, cls }: OfChapter & { cls: string }) {
  return (
    <svg class={`art ${cls}`} viewBox="0 0 72 72" aria-hidden="true">
      {raw(pictureSvg(chapterPicture(book, chapter)!))}
    </svg>
  );
}

/** A verse as it is numbered on the page, and where it stands with us. */
interface Shown {
  verse: { chapter: number; verse: number };
  osnbChapter: number;
  osnbVerse: number;
}

/**
 * In the band of the chapter: the picture of it in front of the cover, and which verse it is from.
 * The verse is found among those on the page: with another numbering, chapter 3 of Joel is our 4.
 * No `now` where the cover itself is drawn from the chapter, so that the band keeps it.
 */
export function chapterDrawing(book: number, verses: readonly Shown[]) {
  const cover = coverVerse(book);
  const shown = verses.find((v) => chapterPicture(book, v.osnbChapter)?.verse === v.osnbVerse);
  const own = shown ?? verses.find((v) => v.osnbChapter === cover.chapter && v.osnbVerse === cover.verse);
  if (!own) return {};
  const { chapter, verse } = own.verse;
  const href = `#v${verse}`;
  return {
    drawn: <Drawn href={href} verse={verseRefLabel(book, chapter, verse)} />,
    // The line beside it is the same way, for those who cannot press a picture.
    now: shown && (
      <a class="band-now" href={href} tabindex={-1} aria-hidden="true">
        <Art book={book} chapter={shown.osnbChapter} cls="is-front" />
      </a>
    ),
  };
}

/** Beside the name of a chapter somewhere else: the cover, with the picture in front of it. The first chapter is the book, and has the cover alone. */
export function ChapterArt({ book, chapter }: OfChapter) {
  if (chapter === 1 || !has({ book, chapter })) return <CoverArt book={book} />;
  return (
    <>
      <CoverArt book={book} cls="is-back" />
      <Art book={book} chapter={chapter} cls="is-front" />
    </>
  );
}

/** Where the browser finds the drawings when it shows many chapters at once (public/js/chapter-pictures.js). */
export const pictureFiles = () => ({ 'data-things': assetUrl('/img/things.svg'), 'data-covers': assetUrl('/img/covers.svg') });
