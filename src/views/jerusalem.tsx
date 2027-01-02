// Jerusalem through the ages (docs/claude/jerusalem.md): a list of times that can be read as it is, with a
// still picture of each. public/js/jerusalem.js makes one picture of them, with a handle through the years.

import { raw } from 'hono/html';
import { langDir } from '../lib/bible.ts';
import { lhref, tCtx, tEnum } from '../lib/i18n.ts';
import { INSIDE_PATH } from '../lib/inside-path.ts';
import { JERUSALEM_NOTES, type JerusalemChoice, type JerusalemTime } from '../lib/jerusalem.ts';
import { JERUSALEM_PATH } from '../lib/jerusalem-path.ts';
import { assetUrl } from '../lib/static-cache.ts';
import { standsAlone } from '../lib/walk.ts';
import { Icon } from './icons.tsx';
import { Reference } from './walk.tsx';

/** Before the first paint, so that the list is not seen where the handle is to be. Without the module it is a list again. */
const READY = `<script>(function (w) {
  w.classList.add('is-on');
  setTimeout(function () { if (!w.classList.contains('is-ready')) w.classList.remove('is-on'); }, 8000);
})(document.currentScript.parentElement)</script>`;

function TimeView({ time, first }: { time: JerusalemTime; first: boolean }) {
  const t = tCtx();
  return (
    <li id={time.id} class={first ? 'is-here' : undefined} data-year={time.year ?? undefined} data-when={time.when}>
      <img class="jeru-art" src={assetUrl(`/img/jerusalem/${time.id}.svg`)} width="1000" height="640" alt="" loading="lazy" />
      <div class="jeru-words">
        <p class="jeru-when">{time.when}</p>
        <h2>{time.title}</h2>
        <p class="jeru-says">{time.says}</p>
        <p class="walk-verse" lang={time.lang} dir={time.lang && langDir(time.lang)}>{standsAlone(time.text, time.lang)}</p>
        <p class="jeru-links">
          <Reference verse={time.verse} />
          <a href={lhref(time.walk)}>{t(time.walk.startsWith('/paaskeuka') ? 'jeru.week' : 'jeru.walk')}<span class="sr-only">: {time.title}</span></a>
          {time.inside && <a href={lhref(time.inside)}>{t('jeru.inside')}<span class="sr-only">: {time.title}</span></a>}
        </p>
      </div>
    </li>
  );
}

export function Jerusalem({ times }: { times: JerusalemTime[] }) {
  const t = tCtx();
  const last = times.length - 1;
  const title = t('jeru.title');
  return (
    <div class="jeru" data-jerusalem={assetUrl('/img/jerusalem.svg')}>
      {raw(READY)}
      <div class="jeru-stage">
        <canvas class="jeru-hill" aria-hidden="true"></canvas>
        <header class="jeru-start">
          <a class="walk-up" href={lhref('/tidslinje')}>
            <Icon name="up" size={17} />
            {t('nav.timeline')}
          </a>
          <h1 data-long={title.length > 26 ? '1' : undefined}>{title}</h1>
          <p>{t('jeru.from')}</p>
        </header>
        <div class="jeru-time">
          <div class="jeru-track" style={`--last:${last}`}>
            <p class="jeru-year" aria-hidden="true" data-before={t('walk.bc')} data-after={t('walk.ad')}>{times[0]?.when}</p>
            <p class="jeru-how" aria-hidden="true">{t('jeru.how')}</p>
            <span class="jeru-line" aria-hidden="true"></span>
            <input type="range" min="0" max={String(last)} step="0.01" value="0" aria-label={t('jeru.handle')} aria-valuetext={`${times[0]?.title}, ${times[0]?.when}`} />
            <ol class="jeru-marks" aria-hidden="true">
              {/* The number alone: whether it is before our time or after stands on the handle. */}
              {times.map(({ year }, i) => <li style={`--i:${i}`} data-to={String(i)}><span>{year === null ? '' : Math.abs(year)}</span></li>)}
            </ol>
          </div>
          <div class="walk-ways">
            <button type="button" class="walk-way" data-by="-1" aria-label={t('jeru.back')}><Icon name="up" size={22} /></button>
            <button type="button" class="walk-way is-play" data-play aria-pressed="false" aria-label={t('jeru.play')}>
              <Icon name="play" size={20} />
              <Icon name="pause" size={20} />
            </button>
            <button type="button" class="walk-way" data-by="1" aria-label={t('jeru.on')}><Icon name="next" size={22} /></button>
          </div>
        </div>
        <ol class="jeru-times">
          {times.map((time, i) => <TimeView time={time} first={i === 0} />)}
        </ol>
        <p class="sr-only" role="status" data-says></p>
      </div>
    </div>
  );
}

/** Below the hill: other roads to take, and what we build on. */
export function JerusalemEnd() {
  const t = tCtx();
  return (
    <>
      <nav class="walk-end" aria-label={t('jeru.title')}>
        <a class="is-first" href={lhref('/tidslinje/vandring')}>{t('walk.title')}</a>
        <a href={lhref('/paaskeuka')}>{t('week.title')}</a>
        <a href={lhref(INSIDE_PATH)}>{t('inside.title')}</a>
      </nav>
      <section class="walk-known">
        <h2>{t('jeru.known')}</h2>
        <ul>
          {JERUSALEM_NOTES.map(({ key, sources }) => (
            <li>
              <p>{tEnum(t, 'jeru.note.', key)}</p>
              {sources.length > 0 && (
                <p class="jeru-sources" lang="en">
                  {sources.map(({ name, url }, i) => <>{i > 0 && ' · '}<a href={url} target="_blank" rel="noopener noreferrer">{name}</a></>)}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

/** The way in from a chapter or a story, to the time it tells of. */
export function JerusalemChip({ time }: { time: JerusalemChoice }) {
  return (
    <a class="fl-chip" href={lhref(`${JERUSALEM_PATH}#${time.id}`)} data-door>
      <Icon name="city" size={19} />
      {tCtx()('jeru.title')}
    </a>
  );
}
