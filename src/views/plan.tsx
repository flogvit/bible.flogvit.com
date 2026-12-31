// What a page with a reading plan has, our own plans and the reader's. user.js fills it in and shows it.

import { tCtx } from '../lib/i18n.ts';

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

export function PlanStart() {
  const t = tCtx();
  return (
    <div data-plan-start hidden>
      <button type="button" class="fl-action is-main pl-start">{t('plan.start')}</button>
      <p class="mv-under" data-plan-pause hidden></p>
    </div>
  );
}
