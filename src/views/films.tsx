// Films from FLOGVIT.video and games from FLOGVIT.games (#402): one list, used by
// the chapter page (study block and verse detail) and the story page.

import { currentLocale, tCtx } from '../lib/i18n.ts';
import type { Film } from '../lib/films.ts';
import { minutesLabel } from './minutes.ts';

/** On the row around the list: media.js takes away what the reader has switched off, and calls what is left of the films by this name. */
export const filmsRow = () => ({ 'data-media': 'films', 'data-games': tCtx()('games.title') });

export function FilmList({ films }: { films: Film[] }) {
  const t = tCtx();
  const locale = currentLocale();
  return (
    <ul class="film-list">
      {films.map((film) => {
        // A film in another language than the page says so, to a screen reader too.
        const lang = film.lang === locale ? undefined : film.lang;
        return (
          <li class="film">
            <a class="film-watch" href={film.watch}>
              {film.poster && <img class="film-poster" src={film.poster} alt="" width="640" height="360" loading="lazy" />}
              <span class="film-text">
                <span class="film-title" lang={lang}>{film.title}</span>
                <span class="film-meta"><span lang={lang}>{film.ref}</span><span> · {minutesLabel(film.minutes, t)}</span></span>
                <span class="film-go">{t('films.watch')}</span>
              </span>
            </a>
            {film.play && <a class="film-play" href={film.play}>{t('films.play')}</a>}
          </li>
        );
      })}
    </ul>
  );
}
