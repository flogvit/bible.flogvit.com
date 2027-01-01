// «Watch the story»: what the walk through time tells (docs/claude/vandring.md), on the pages
// about it. The story itself is a walk of one stop or a few, which public/js/watch-story.js opens.

import { raw } from 'hono/html';
// @ts-expect-error — shared client module without types
import { PACE } from '../../public/js/walk-world.js';
import { getBookInfoById } from '../lib/books-data.ts';
import { lhref, tCtx } from '../lib/i18n.ts';
import { assetUrl } from '../lib/static-cache.ts';
import { type SceneKind } from '../lib/story-pictures.ts';
import { eventOf, minutesToWatch, psalmsToWatch, type StopWords } from '../lib/walk-words.ts';
import { Icon } from './icons.tsx';
import { minutesLabel } from './minutes.ts';
import { ScenePicture } from './story.tsx';
import { verseUrl } from './verse-display.tsx';
import { Story, Ways } from './walk.tsx';

export const WATCH_CSS = 'watch-story.css';
export const WATCH_JS = 'watch-story.js';

/** On the picture of a story in a list: it can be watched on its page. */
export const WatchMark = () => <span class="watch-mark"><Icon name="play" size={15} /></span>;

const says = (stops: readonly StopWords[]) => tCtx()(stops.length > 1 ? 'walk.seeAll' : stops[0]!.psalm ? 'walk.seePsalm' : 'walk.see');

const minutes = (stops: readonly StopWords[]) => minutesLabel(minutesToWatch(stops), tCtx());
const psalmUrl = (psalm: number) => verseUrl(getBookInfoById(19)!.short_name, psalm);
/** Where a psalm is read, and begins when the reader comes. */
export const seePsalm = (psalm: number) => `${psalmUrl(psalm)}#se`;
/** Without JavaScript the way in is a link to the walk, where the story is too. What is told beside the walk has the page about it. */
const elsewhere = ({ id, story, psalm }: StopWords) => lhref(psalm ? psalmUrl(psalm) : story ? `/historier/${story}` : `/tidslinje/vandring#${id}`);
/** What the picture of it is listed as. */
const pictureOf = ({ id, story, psalm }: StopWords) => (psalm ? { kind: 'psalms', id: `${psalm}` } : story ? { kind: 'stories', id: story } : { kind: 'events', id: eventOf(id) }) as { kind: SceneKind; id: string };
/** One who wants no movement can read a psalm with pictures that stand still, and is not offered the rest. */
const forAll = ([first]: readonly StopWords[]) => (first!.psalm ? ' is-psalm' : '');

/** The way into it on the page of a story: in the band, over the picture it opens from. `named`: the page has another name than what is told. */
export function WatchStory({ stops, named }: { stops: StopWords[]; named?: boolean }) {
  const [first] = stops;
  if (!first) return null;
  return (
    <div class={`band-watch${forAll(stops)}`}>
      {(first.story || first.psalm) && !named && <noscript><style>{raw('.band .band-watch{display:none}')}</style></noscript>}
      <a class="watch" id="se" href={elsewhere(first)} data-watch>
        <span class="watch-mark"><Icon name="play" size={18} /></span>
        <span>
          {named && stops.length === 1 && <b>{first.title}</b>}
          <span>{says(stops)} <span class="watch-long">· {minutes(stops)}</span></span>
        </span>
      </a>
    </div>
  );
}

/** On the page of all the stories: the way to those that can be watched. */
export const WatchAll = ({ n }: { n: number }) => (
  <div class="band-watch">
    <a class="watch" href={lhref('/historier/kategori/kan-ses')}>
      <span class="watch-mark"><Icon name="play" size={18} /></span>
      <span>{tCtx()('walk.canSee')} <span class="watch-long">· {n}</span></span>
    </a>
  </div>
);

/** The psalms that can be watched, each with its picture and the words it is known by. */
export async function PsalmTiles() {
  const t = tCtx();
  return (
    <div class="person-tiles person-groups story-tiles psalm-tiles">
      {(await psalmsToWatch()).map(({ psalm, words, lang }) => (
        <a class="is-psalm" href={lhref(seePsalm(psalm))}>
          <span class="watch-over">
            <ScenePicture kind="psalms" id={`${psalm}`} book={19} />
            <WatchMark />
          </span>
          <b>{t('walk.psalm', { n: psalm })}</b>
          <small lang={lang}>{words}</small>
        </a>
      ))}
    </div>
  );
}

/** The way into it from a chapter, beside the faces of those who are in it: it takes no room from the text. A wide screen has it in the band (`WatchStory`), where there is nothing beside the title. */
export function WatchPicture({ stops, book, chapter }: { stops: StopWords[]; book: number; chapter: number }) {
  const [first] = stops;
  if (!first) return null;
  return (
    <a class={`watch-picture${forAll(stops)}`} href={elsewhere(first)} data-watch>
      <span class="watch-says">{says(stops)}</span>
      <span class="watch-over" data-watch-from>
        <ScenePicture {...pictureOf(first)} book={book} chapter={chapter} cls="watch-scene" alone />
        <WatchMark />
      </span>
      <span class="watch-name">{stops.length > 1 ? minutes(stops) : first.title}</span>
    </a>
  );
}

/** Where there are several: the name of the one that is told opens into all of them. */
const Which = ({ stops }: { stops: StopWords[] }) => (
  <details class="walk-periods">
    <summary>
      <span class="walk-other">{tCtx()('walk.stories')}</span>
      <span class="walk-now" data-walk-now>{stops[0]!.title}</span>
      <Icon name="down" size={16} />
    </summary>
    <ol>
      {stops.map((stop, i) => (
        <li><button type="button" data-walk-to={i} aria-current={i === 0 ? 'true' : undefined}><span data-name>{stop.title}</span></button></li>
      ))}
    </ol>
  </details>
);

/** The story, folded up in the page: nothing is shown, and no drawing is fetched, before somebody asks for it. */
export function StoryWindow({ stops }: { stops: StopWords[] }) {
  const [first] = stops;
  if (!first) return null;
  const t = tCtx();
  const many = stops.length > 1;
  return (
    <template data-watch-window data-css={assetUrl('/css/walk.css')}>
      <dialog class="watch-window" aria-label={`${says(stops)}: ${stops.map((stop) => stop.title).join(', ')}`}>
        <div class="watch-road">
          <div class={`walk is-walking is-alone${forAll(stops)}`} style={`--walk-length:${(stops.length - 1) * PACE}px`}>
            <div class="walk-stage">
              <canvas class="walk-sky" aria-hidden="true"></canvas>
              <canvas class="walk-land" aria-hidden="true"></canvas>
              {many && <Which stops={stops} />}
              <ol class="walk-stops">
                {stops.map((stop) => (
                  <li
                    class="walk-stop"
                    data-sky={stop.sky}
                    data-land={stop.land}
                    data-also={stop.also.join(' ') || undefined}
                    data-tale={assetUrl(`/js/tales/${stop.id}.js`)}
                    data-drawings={assetUrl(`/img/tales/${stop.id}.svg`)}
                  >
                    <svg class="walk-art" aria-hidden="true"></svg>
                    <h2 class={many ? 'sr-only' : 'watch-title'}>{stop.title}</h2>
                    <div class="walk-words"></div>
                    <Story beats={stop.beats} />
                  </li>
                ))}
              </ol>
              <canvas class="walk-air" aria-hidden="true"></canvas>
              <div class="walk-ground">
                <Ways psalm={first.psalm !== null} />
                <p class="sr-only" role="status" data-walk-says></p>
              </div>
            </div>
          </div>
        </div>
        <button type="button" class="watch-close" data-watch-close aria-label={t('common.close')}><Icon name="close" size={22} /></button>
      </dialog>
    </template>
  );
}
