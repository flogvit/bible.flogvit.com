// The walk through time (docs/claude/vandring.md): the stops as a list that can
// be read as it is. public/js/walk.js makes a road of it.

import { raw } from 'hono/html';
// @ts-expect-error — shared client module without types
import { ART, LANDS, PACE, SKIES } from '../../public/js/walk-world.js';
import { langDir } from '../lib/bible.ts';
import { getBookInfoById } from '../lib/books-data.ts';
import { clothClass, PERIOD_BOOK, periodCover } from '../lib/covers.ts';
import { lhref, tCtx, tEnum } from '../lib/i18n.ts';
import { JERUSALEM_PATH } from '../lib/jerusalem-path.ts';
import { assetUrl } from '../lib/static-cache.ts';
import { verseRefLabel } from '../lib/verse-ref-label.ts';
import { PICTURE, standsAlone, stopPicture, WEEK_STOPS, type Place } from '../lib/walk.ts';
import type { Beat, StopWords, WalkPeriod } from '../lib/walk-words.ts';
import { Icon } from './icons.tsx';
import { verseUrl } from './verse-display.tsx';
import { gateSvg } from './walk-gates.ts';

/** The colours of the skies and the lands, from the same table the road is drawn from. */
const colours = () => {
  const lands = Object.entries(LANDS as Record<string, { near: string; art: string[] }>).map(
    ([name, land]) => `[data-land=${name}]{--near:${land.near};${(ART as string[]).map((v, i) => `${v}:${land.art[i]}`).join(';')}}`,
  );
  const skies = Object.entries(SKIES as Record<string, { sky: string[] }>).map(([name, { sky }]) => `[data-sky=${name}]{--sky:${sky.join(',')}}`);
  return lands.join('') + skies.join('');
};

/** The road from the first paint, not the list first and then the road. If walk.js never comes, the list is there after all. */
export const READY = `<script>(function (w, d) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || d.dataset.motion === 'off') return;
  w.classList.add('is-walking');
  setTimeout(function () { if (!w.classList.contains('is-ready')) w.classList.remove('is-walking'); }, 8000);
})(document.currentScript.parentElement, document.documentElement)</script>`;

/** The colours of a period's cover. */
const clothOf = (period: string) => clothClass(periodCover(period));

/** How long a verse is: the longest are set a little smaller. */
export const long = (text: string) => (text.length > 150 ? '2' : text.length > 95 ? '1' : undefined);

const placeUrl = ({ book, chapter, from, to }: Place) => verseUrl(getBookInfoById(book)!.short_name, chapter, from, to);

export const Reference = ({ verse }: { verse: Place }) => (
  <a class="walk-ref" href={lhref(placeUrl(verse))} data-at={verseRefLabel(verse.book, verse.chapter, verse.from)}>
    <span class="sr-only">{tCtx()('walk.read')} </span>
    {verseRefLabel(verse.book, verse.chapter, verse.from, verse.to)}
  </a>
);

function Verse({ verse, text, lang }: Pick<Beat, 'text' | 'lang'> & { verse: Place }) {
  return (
    <>
      <p class="walk-verse" lang={lang} dir={lang && langDir(lang)}>{standsAlone(text, lang)}</p>
      <Reference verse={verse} />
    </>
  );
}

/**
 * A story is told without words (public/js/walk-tale.js). Under the pictures is a line that
 * says how far it has come, and where in the Bible this is; the verse itself is for one who
 * does not see the pictures. Between the testaments there is no verse, and no line about where.
 *
 * A psalm is nothing without its words, so they stand there, a line at a time. One who hears
 * them has the whole verse, as in a story.
 */
export function Story({ beats }: { beats: Beat[] }) {
  return (
    <div class="walk-story">
      <span class="walk-beats" aria-hidden="true">{beats.map(() => <i></i>)}</span>
      {beats.some(({ lines }) => lines) && (
        <div class="walk-read" aria-hidden="true">
          {beats.flatMap(({ lines = [], lang }, i) => lines.map((line) => <p data-line={i} lang={lang} dir={lang && langDir(lang)}>{line}</p>))}
        </div>
      )}
      {beats.map(({ verse, text, lang }) => (
        <div data-beat>
          {text && <p class="sr-only" lang={lang} dir={lang && langDir(lang)}>{standsAlone(text, lang)}</p>}
          {verse && <Reference verse={verse} />}
        </div>
      ))}
    </div>
  );
}

function StopView({ stop, first }: { stop: StopWords; first: boolean }) {
  const t = tCtx();
  const book = PERIOD_BOOK[stop.period];
  const { verse } = stop;
  return (
    <li
      id={stop.id}
      class={`walk-stop${stop.gate ? ' is-gate' : stop.left ? ' is-left' : ''}${first ? ' is-here' : ''}`}
      data-sky={stop.sky}
      data-land={stop.land}
      data-also={stop.also.join(' ') || undefined}
      data-year={stop.year ?? undefined}
      data-says={stop.year === null && stop.hour === undefined ? stop.when : undefined}
      data-hour={stop.hour}
      data-tale={stop.beats.length ? assetUrl(`/js/tales/${stop.tale.id}.js`) : undefined}
      data-from={stop.tale.from || undefined}
      data-drawings={stop.beats.length ? assetUrl(`/img/tales/${stop.tale.id}.svg`) : undefined}
    >
      {stop.gate ? (
        <svg class={`walk-art walk-gate ${clothOf(stop.period)}`} viewBox="0 0 200 170" aria-hidden="true">
          {raw(gateSvg(stop.id, book ? `${assetUrl('/img/covers.svg')}#cover-${book}` : null))}
        </svg>
      ) : (
        <svg class="walk-art" viewBox={`0 0 ${PICTURE.width} ${PICTURE.height}`} aria-hidden="true">
          {raw(stopPicture(stop))}
        </svg>
      )}
      <div class="walk-words" data-long={long(stop.text)}>
        <p class="walk-when">
          {stop.when}
          {stop.reads && (
            <>
              {t('week.whole')}: <a href={lhref(placeUrl(stop.reads.place))}>{stop.reads.label}</a>
            </>
          )}
        </p>
        <h2 class="walk-title" data-long={stop.title.length > 26 ? '1' : undefined}>{stop.title}</h2>
        {verse ? (
          <Verse verse={verse} text={stop.text} lang={stop.lang} />
        ) : (
          <p class="walk-verse is-told">{stop.text}</p>
        )}
        {stop.beats.length > 0 && (
          <button type="button" class="walk-way is-tell" data-walk-tell aria-label={t('walk.tell')}><Icon name="unfold" size={28} /></button>
        )}
      </div>
      {stop.beats.length > 0 && <Story beats={stop.beats} />}
      {stop.elsewhere && <p class="walk-elsewhere">{stop.elsewhere}</p>}
    </li>
  );
}

/** One back, pause, and one on: along the road, and in a story while it is told. What they do there is `data-tells`. In a psalm it is a line back and a line on. */
export function Ways({ psalm }: { psalm?: boolean }) {
  const t = tCtx();
  const tells = psalm ? (['walk.lineBack', 'walk.psalmPlay', 'walk.lineOn'] as const) : (['walk.tellBack', 'walk.tell', 'walk.tellOn'] as const);
  return (
    <div class="walk-ways">
      <button type="button" class="walk-way" data-walk-by="-1" data-tells={t(tells[0])} aria-label={t('walk.back')}><Icon name="up" size={22} /></button>
      <button type="button" class="walk-way is-play" data-walk-play data-tells={t(tells[1])} aria-pressed="false" aria-label={t('walk.play')}>
        <Icon name="play" size={20} />
        <Icon name="pause" size={20} />
      </button>
      <button type="button" class="walk-way" data-walk-by="1" data-tells={t(tells[2])} aria-label={t('walk.on')}><Icon name="next" size={22} /></button>
    </div>
  );
}

/**
 * The hour of the day, where the walk is a week: the sun goes over the arc from six to six, and then the moon does.
 * The marks are the twelve hours the Bible counts, with the third, the sixth and the ninth longer, and at night its four watches.
 */
function Dial() {
  const mark = (long: number) => `M10 58h${long}`;
  return (
    <svg class="walk-dial" viewBox="0 0 120 62" aria-hidden="true">
      <path class="walk-arc" d="M10 58A50 50 0 0 1 110 58" />
      <g class="walk-hours">{Array.from({ length: 13 }, (_, i) => <path d={mark(i % 3 ? 4 : 8)} transform={`rotate(${i * 15} 60 58)`} />)}</g>
      <g class="walk-watches">{Array.from({ length: 5 }, (_, i) => <path d={mark(8)} transform={`rotate(${i * 45} 60 58)`} />)}</g>
      <g data-sun><circle cx="10" cy="58" r="7.5" /></g>
      <g data-moon><circle cx="10" cy="58" r="6.5" /></g>
    </svg>
  );
}

/** The walk through time, or through Holy Week (`week`), which is the same road with days and hours on it. */
export function Walk({ stops, periods, week }: { stops: StopWords[]; periods: WalkPeriod[]; week?: boolean }) {
  const t = tCtx();
  return (
    <div class={week ? 'walk is-week' : 'walk'} data-walk style={`--walk-length:${(stops.length - 1) * PACE}px`}>
      <style>{raw(colours())}</style>
      {raw(READY)}
      <div class="walk-stage">
        <canvas class="walk-sky" aria-hidden="true"></canvas>
        {week ? (
          <div class="walk-year"><Dial /></div>
        ) : (
          <p class="walk-year" aria-hidden="true" data-before={t('walk.bc')} data-after={t('walk.ad')}>
            <span></span> <span></span>
          </p>
        )}
        <canvas class="walk-land" aria-hidden="true"></canvas>
        <header class="walk-start">
          <a class="walk-up" href={lhref('/tidslinje')}>
            <Icon name="up" size={17} />
            {t('nav.timeline')}
          </a>
          <h1>{t(week ? 'week.title' : 'walk.title')}</h1>
          <p>{t(week ? 'week.from' : 'walk.from')}</p>
          <p class="walk-how">
            {t('walk.how')}
            <Icon name="down" size={22} />
          </p>
        </header>
        <details class="walk-periods">
          <summary>
            <span class="walk-other">{t(week ? 'week.days' : 'walk.periods')}</span>
            <span class="walk-now" data-walk-now>{periods[0]?.name}</span>
            <Icon name="down" size={16} />
          </summary>
          <ol>
            {periods.map((p) => (
              <li>
                <a href={`#${p.id}`} data-period={p.id}>
                  <span class={`walk-mark ${clothOf(p.id)}`} aria-hidden="true"></span>
                  <span data-name>{p.name}</span>
                  <span class="walk-years">{p.years}</span>
                </a>
              </li>
            ))}
          </ol>
        </details>
        <ol class="walk-stops">
          {stops.map((stop, i) => <StopView stop={stop} first={i === 0} />)}
        </ol>
        <canvas class="walk-air" aria-hidden="true"></canvas>
        <div class="walk-ground">
          <Ways />
          <p class="sr-only" role="status" data-walk-says></p>
        </div>
        <div class="walk-far" aria-hidden="true">
          {periods.map((p) => <span class={clothOf(p.id)} data-period={p.id}></span>)}
        </div>
      </div>
    </div>
  );
}

/** Below the last stop: the ground goes on, and so can the reader. */
export function WalkEnd({ first }: { first: string }) {
  const t = tCtx();
  return (
    <nav class="walk-end" aria-label={t('walk.title')}>
      <a class="is-first" href={lhref('/1mos/1')}>{t('walk.readFirst')}</a>
      <a href={`#${first}`}>{t('walk.again')}</a>
      <a href={lhref(JERUSALEM_PATH)}>{t('jeru.title')}</a>
      <a href={lhref('/tidslinje')}>{t('nav.timeline')}</a>
    </nav>
  );
}

export const HOLY_WEEK_PATH = '/paaskeuka';

/** The way in to a day of Holy Week: the door of the day, with its sky behind. `now` is where it is that day today. */
export function WeekLink({ day, now }: { day: string; now?: boolean }) {
  const t = tCtx();
  const { sky } = WEEK_STOPS.find(({ gate, period }) => gate && period === day)!;
  const name = tEnum(t, 'week.day.', day);
  return (
    <a class={`week-link ${clothOf(day)}`} data-day={day} href={lhref(`${HOLY_WEEK_PATH}#${day}`)}>
      <svg class="week-door" viewBox="0 -14 200 184" preserveAspectRatio="xMidYMax meet" style={`background:linear-gradient(${(SKIES as Record<string, { sky: string[] }>)[sky]!.sky.join(',')})`} aria-hidden="true">{raw(gateSvg(day, null))}</svg>
      <span>
        {now && <small>{t('week.now')}</small>}
        <b>{now ? name : t('week.go')}</b>
        <span>{now ? t('week.go') : t('week.from')}</span>
      </span>
    </a>
  );
}

/** After Easter: the gospel that has the week day by day, the road once more, and the long road it is a part of. */
export function WeekEnd() {
  const t = tCtx();
  return (
    <nav class="walk-end" aria-label={t('week.title')}>
      <a class="is-first" href={lhref('/mark/11')}>{t('week.readMark')}</a>
      <a href="#palm-sunday">{t('walk.again')}</a>
      <a href={lhref('/tidslinje/vandring')}>{t('walk.title')}</a>
    </nav>
  );
}
