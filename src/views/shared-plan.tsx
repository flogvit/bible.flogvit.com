// A reading plan somebody shares, by a link (#570). Whoever opens it can follow it: shared-plan.js.

import type { Locale } from '../lib/i18n.ts';
import { makeT } from '../lib/i18n.ts';
import { mostIn, PAGE_BOOK } from '../lib/covers.ts';
import type { SharedPlan } from '../lib/shared-plan.ts';
import { banded } from './cover.tsx';
import { FELLES_CSS } from './felles.tsx';
import { Layout } from './layout.tsx';
import { PlanDays } from './plan.tsx';

/** `from`: what the reader's copy says it came by. */
export function SharedPlanPage({ plan, from, ...props }: { plan: SharedPlan; from: string; locale: Locale; path: string }) {
  const t = makeT(props.locale);
  const title = plan.name || t('is.untitled');
  return (
    <Layout {...props} wide noindex title={`${title} — FLOGVIT.bible`} description={t('op.sharedMeta')}
      {...banded({
        book: mostIn(plan.readings.flatMap((d) => (d.chapters ?? []).map((ch) => ch.bookId))) ?? PAGE_BOOK.plans,
        title,
        sub: t('u.planDays', { n: plan.readings.length }),
      })}
      styles={[FELLES_CSS, 'user.css', 'mine.css']} scripts={['shared-plan.js']}>
      <div class="mv-page" data-shared-plan={JSON.stringify(plan)} data-from={from}>
        <p class="mv-lead">{plan.description || t('op.sharedMeta')}</p>
        <div data-plan-start hidden>
          <button type="button" class="fl-action is-main pl-start">{t('plan.start')}</button>
          <p class="mv-under">{t('op.copyNote')}</p>
        </div>
        <p data-plan-mine hidden><a class="fl-action is-main">{t('op.yourCopy')}</a></p>
        <PlanDays readings={plan.readings} />
      </div>
    </Layout>
  );
}
