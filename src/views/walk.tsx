// The walk through time (docs/claude/vandring.md): the stops as a list that can
// be read as it is. public/js/walk.js makes a road of it.

import { raw } from 'hono/html';
// @ts-expect-error — shared client module without types
import { ART, LANDS, PACE, SKIES } from '../../public/js/walk-world.js';
import { langDir } from '../lib/bible.ts';
import { getBookInfoById } from '../lib/books-data.ts';
import { PERIOD_BOOK } from '../lib/covers.ts';
import { lhref, tCtx } from '../lib/i18n.ts';
import { assetUrl } from '../lib/static-cache.ts';
import { verseRefLabel } from '../lib/verse-ref-label.ts';
import { PICTURE, standsAlone, stopPicture } from '../lib/walk.ts';
import type { StopWords, WalkPeriod } from '../lib/walk-words.ts';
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
const READY = `<script>(function (w, d) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || d.dataset.motion === 'off') return;
  w.classList.add('is-walking');
  setTimeout(function () { if (!w.classList.contains('is-ready')) w.classList.remove('is-walking'); }, 8000);
})(document.currentScript.parentElement, document.documentElement)</script>`;

/** The colours of a period's cover, or of the time that has no book. */
const clothOf = (period: string) => (PERIOD_BOOK[period] ? `book-${PERIOD_BOOK[period]}` : 'is-between');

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
      data-says={stop.year === null ? stop.when : undefined}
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
      <div class="walk-words" data-long={stop.text.length > 150 ? '2' : stop.text.length > 95 ? '1' : undefined}>
        <p class="walk-when">{stop.when}</p>
        <h2 class="walk-title" data-long={stop.title.length > 26 ? '1' : undefined}>{stop.title}</h2>
        {verse ? (
          <>
            <p class="walk-verse" lang={stop.lang} dir={stop.lang && langDir(stop.lang)}>{standsAlone(stop.text)}</p>
            <a class="walk-ref" href={lhref(verseUrl(getBookInfoById(verse.book)!.short_name, verse.chapter, verse.from, verse.to))}>
              <span class="sr-only">{t('walk.read')} </span>
              {verseRefLabel(verse.book, verse.chapter, verse.from, verse.to)}
            </a>
          </>
        ) : (
          <p class="walk-verse is-told">{stop.text}</p>
        )}
      </div>
      {stop.elsewhere && <p class="walk-elsewhere">{t('walk.elsewhere', { event: stop.elsewhere })}</p>}
    </li>
  );
}

export function Walk({ stops, periods }: { stops: StopWords[]; periods: WalkPeriod[] }) {
  const t = tCtx();
  return (
    <div class="walk" data-walk style={`--walk-length:${(stops.length - 1) * PACE}px`}>
      <style>{raw(colours())}</style>
      {raw(READY)}
      <div class="walk-stage">
        <canvas class="walk-sky" aria-hidden="true"></canvas>
        <p class="walk-year" aria-hidden="true" data-before={t('walk.bc')} data-after={t('walk.ad')}>
          <span></span> <span></span>
        </p>
        <canvas class="walk-land" aria-hidden="true"></canvas>
        <header class="walk-start">
          <a class="walk-up" href={lhref('/tidslinje')}>
            <Icon name="up" size={17} />
            {t('nav.timeline')}
          </a>
          <h1>{t('walk.title')}</h1>
          <p>{t('walk.from')}</p>
          <p class="walk-how">
            {t('walk.how')}
            <Icon name="down" size={22} />
          </p>
        </header>
        <details class="walk-periods">
          <summary>
            <span class="walk-other">{t('walk.periods')}</span>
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
          <div class="walk-ways">
            <button type="button" class="walk-way" data-walk-by="-1" aria-label={t('walk.back')}><Icon name="up" size={22} /></button>
            <button type="button" class="walk-way is-play" data-walk-play aria-pressed="false" aria-label={t('walk.play')}>
              <Icon name="play" size={20} />
              <Icon name="pause" size={20} />
            </button>
            <button type="button" class="walk-way" data-walk-by="1" aria-label={t('walk.on')}><Icon name="next" size={22} /></button>
          </div>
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
      <a href={lhref('/tidslinje')}>{t('nav.timeline')}</a>
    </nav>
  );
}
