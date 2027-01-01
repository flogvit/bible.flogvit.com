// What a page with a reading plan has, our own plans and the reader's. user.js fills it in and shows it.

import { lhref, tCtx } from '../lib/i18n.ts';
import { getBookInfoById } from '../lib/books-data.ts';
import type { PlanDay, PlanPlace } from '../lib/shared-plan.ts';
import { verseRefMarks, verseRefName } from '../lib/verse-ref-label.ts';
import { Markdown } from './markdown.tsx';
import { verseUrl } from './verse-display.tsx';
// @ts-expect-error — shared client module without types
import { placeRuns } from '../../public/js/own-plans.js';

/** The days of a devotional series from us (#677): each has a page of its own. */
export function SeriesDays({ id, readings, lang }: { id: string; readings: PlanDay[]; lang?: string }) {
  const t = tCtx();
  return (
    <ol class="pl-days">
      {readings.map((d) => (
        <li data-day={d.day}>
          <span class="pl-nr">{t('is.offlineDay', { n: d.day })}</span>
          <span class="pl-chapters"><a href={lhref(seriesDayPath(id, d.day))} lang={lang}>{d.title}</a></span>
        </li>
      ))}
    </ol>
  );
}
export const seriesDayPath = (id: string, day: number) => `/leseplan/${id}/dag/${day}`;

/** What is read each day, with the text of the day when there is one, unfolded with `open`. As user.js makes the reader's own. */
export function PlanDays({ readings, open }: { readings: PlanDay[]; open?: boolean }) {
  const t = tCtx();
  const [, dash] = verseRefMarks();
  return (
    <ol class="pl-days">
      {readings.map((d) => (
        <li data-day={d.day}>
          <span class="pl-nr">{t('is.offlineDay', { n: d.day })}</span>
          <span class="pl-chapters">
            {(placeRuns(d.chapters) as (PlanPlace & { to: number })[]).map(({ bookId, chapter, start, end, to }) => {
              const book = getBookInfoById(bookId);
              return book && (
                <a href={lhref(verseUrl(book.short_name, chapter, start, end))}>
                  {`${verseRefName(bookId, chapter, start, end)}${to > chapter ? `${dash}${to}` : ''}`}
                </a>
              );
            })}
          </span>
          {d.text && (
            <details class="pl-more" open={open}>
              <summary class="fl-link">{t('op.text')}</summary>
              <div class="pl-text devotional-article"><Markdown quotes text={d.text} /></div>
            </details>
          )}
        </li>
      ))}
    </ol>
  );
}

/** Today's reading in the plan the reader follows. */
export function PlanToday() {
  const t = tCtx();
  return (
    <section class="pl-today" data-plan-today hidden>
      <h2 class="pl-day" data-plan-day></h2>
      <p class="pl-what" data-plan-what></p>
      <div class="pl-text devotional-article" data-plan-text hidden></div>
      <div class="mv-meter" aria-hidden="true"><span data-plan-meter></span></div>
      <div class="pl-do">
        <a class="fl-action is-main" data-plan-read>{t('ms.read')}</a>
        <button type="button" class="fl-action" data-plan-done>{t('rd.markRead')}</button>
      </div>
      <a class="fl-link" data-plan-all>{t('plan.showDays')}</a>
    </section>
  );
}

export function PlanStart({ series }: { series?: boolean }) {
  const t = tCtx();
  return (
    <div data-plan-start hidden>
      <button type="button" class="fl-action is-main pl-start">{t(series ? 'series.start' : 'plan.start')}</button>
      <p class="mv-under" data-plan-pause hidden></p>
    </div>
  );
}
