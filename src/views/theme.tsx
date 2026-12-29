// The pictures of the themes: in a frame where there are many, and across the
// whole band on the page of one. Always decoration: the name stands beside it.

import { raw } from 'hono/html';
import themeCasts from '../lib/theme-casts.json' with { type: 'json' };
import { getBookInfoById } from '../lib/books-data.ts';
import { PAGE_BOOK } from '../lib/covers.ts';
import { lhref, tCtx } from '../lib/i18n.ts';
import { assetUrl } from '../lib/static-cache.ts';
import { themeDrawing, themePicture } from '../lib/theme-pictures.ts';
import { verseRefLabel } from '../lib/verse-ref-label.ts';
import { CoverArt, type BandProps } from './cover.tsx';
import { GroupPicture } from './person.tsx';
import { verseUrl } from './verse-display.tsx';

const THEME_CASTS: Record<string, string[]> = themeCasts;

/**
 * The drawing of a theme. One that is newer than the drawings has the people it is
 * about, or the cover of `book`, its book.
 *
 * It comes from the file with all of them, which is large. `alone`: it is the only one
 * on the page, so it stands in it. `later`: it is in a list that is closed, and the file
 * is fetched when the reader opens the list (public/js/studium.js).
 */
export function ThemePicture({ id, book = PAGE_BOOK.themes, cls = 'person-wide', alone, later }: { id: string; book?: number; cls?: string; alone?: boolean; later?: boolean }) {
  const own = themePicture(id);
  const cast = THEME_CASTS[id] ?? [];
  if (!own && cast.length > 0) return <GroupPicture ids={cast} book={book} cls={cls} />;
  return (
    <span class={`person-frame book-${own?.[0] ?? book} ${cls}`} aria-hidden="true">
      {own ? (
        <svg class="art" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice">
          {alone ? raw(themeDrawing(id)) : <use {...{ [later ? 'data-href' : 'href']: `${assetUrl('/img/themes.svg')}#theme-${id}` }} />}
        </svg>
      ) : (
        <CoverArt book={book} slice />
      )}
    </span>
  );
}

/** What the band of a theme has: its own drawing, whose land goes on to both sides, the colour of the verse, and the way to it. */
export function themeBand(id: string, book: number): Pick<BandProps, 'book' | 'art' | 'children'> {
  const own = themePicture(id);
  if (!own) return { book };
  const [from, chapter, verse, end] = own;
  return {
    book: from,
    art: (
      <svg class="art band-art band-theme" viewBox="0 0 160 120" preserveAspectRatio="xMinYMax" aria-hidden="true">
        {raw(themeDrawing(id))}
      </svg>
    ),
    children: (
      <p class="band-drawn">
        <a href={lhref(verseUrl(getBookInfoById(from)!.short_name, chapter, verse, end))}>
          {tCtx()('pe.onDrawing')} {verseRefLabel(from, chapter, verse, end)}
        </a>
      </p>
    ),
  };
}
