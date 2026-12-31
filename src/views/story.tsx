// The pictures of the stories, and of the days, the events, the prophecies and the
// parallels: in a frame where there are many, and across the whole band on the page
// of one. Always decoration: the title stands beside it.

import { raw } from 'hono/html';
import { getBookInfoById } from '../lib/books-data.ts';
import { chapterPicture, pictureBox, pictureSvg } from '../lib/chapter-pictures.ts';
import { PAGE_BOOK } from '../lib/covers.ts';
import { lhref, tCtx } from '../lib/i18n.ts';
import { recipe } from '../lib/person-pictures.ts';
import { assetUrl } from '../lib/static-cache.ts';
import { scenePicture, sceneSvg, type SceneKind } from '../lib/story-pictures.ts';
import { verseRefLabel } from '../lib/verse-ref-label.ts';
import { CoverArt, type DrawnBand } from './cover.tsx';
import { GroupPicture } from './person.tsx';
import { verseUrl } from './verse-display.tsx';

/** The colours of the land and the clothes. A page with these pictures has it together with PEOPLE_CSS. */
export const SCENES_CSS = 'scenes.css';

/** `alone`: the page has one picture or two, so their parts stand in it instead of in the files. */
interface Shown { ids?: string[]; book?: number; chapter?: number; cls?: string; alone?: boolean; later?: boolean }

/**
 * The picture of a story or of something else that has one. What is newer than the pictures
 * has the people in it (`ids`), the picture of its `chapter`, or the cover of `book`, its book.
 *
 * The parts come from two files that are fetched once, and they are large. `later`: it is
 * in a list that is closed, and the files are fetched when the reader opens the list
 * (public/js/live.js).
 */
export function ScenePicture({ kind, id, ids = [], book = PAGE_BOOK.stories, chapter = 0, cls = 'person-wide', alone, later }: { kind: SceneKind; id: string } & Shown) {
  const own = scenePicture(kind, id);
  if (!own && ids.some(recipe)) return <GroupPicture ids={ids} book={book} cls={cls} />;
  if (!own) {
    const things = chapterPicture(book, chapter);
    return (
      <span class={`person-frame book-${book} ${cls}`} aria-hidden="true">
        {things ? <svg class="art" viewBox={pictureBox(things, 4 / 3)} preserveAspectRatio="xMidYMid slice">{raw(pictureSvg(things))}</svg> : <CoverArt book={book} slice />}
      </span>
    );
  }
  const files = { scenes: assetUrl('/img/scenes.svg'), things: assetUrl('/img/things.svg'), attribute: later ? 'data-href' : 'href' };
  return (
    <span class={`person-frame scene-frame book-${own.verse[0]}${own.night ? ' night' : ''} ${cls}`} aria-hidden="true">
      <svg class="art scene" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice">
        {raw(sceneSvg(own.parts, alone ? undefined : files))}
      </svg>
    </span>
  );
}

export const StoryPicture = ({ slug, ...shown }: { slug: string } & Shown) => <ScenePicture kind="stories" id={slug} {...shown} />;

/** What the band of a story, a day or a parallel has: its own picture, whose land goes on to both sides, the colour of the verse, and the way to it. */
export function sceneBand(kind: SceneKind, id: string, book: number): DrawnBand {
  const own = scenePicture(kind, id);
  if (!own) return { book };
  const [from, chapter, verse, end] = own.verse;
  return {
    book: from,
    night: own.night,
    art: (
      <svg class="art scene band-art band-wide" viewBox="0 0 160 120" preserveAspectRatio="xMinYMax" aria-hidden="true">
        {raw(sceneSvg(own.parts))}
      </svg>
    ),
    // One story (Susanna) is in no book we have: a picture, and no verse to go to.
    children: chapter && verse && (
      <p class="band-drawn">
        <a href={lhref(verseUrl(getBookInfoById(from)!.short_name, chapter, verse, end))}>
          {tCtx()('pe.onDrawing')} {verseRefLabel(from, chapter, verse, end)}
        </a>
      </p>
    ),
  };
}
export const storyBand = (slug: string, book: number) => sceneBand('stories', slug, book);
