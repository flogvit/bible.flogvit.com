// A reading plan somebody shares, by a link (#570) or in the open catalogue (#571). Whoever opens it can follow it: shared-plan.js.

import type { Locale } from '../lib/i18n.ts';
import { makeT } from '../lib/i18n.ts';
import { mostIn, PAGE_BOOK } from '../lib/covers.ts';
import { CATALOG_PATHS } from '../lib/publications.ts';
import type { SharedPlan } from '../lib/shared-plan.ts';
import { banded } from './cover.tsx';
import { FELLES_CSS } from './felles.tsx';
import { Layout } from './layout.tsx';
import { PlanDays } from './plan.tsx';

/** `from`: what the reader's copy says it came by. `by`: who made it, and when, for a plan in the catalogue. */
export function SharedPlanPage({ plan, from, by, ...props }: { plan: SharedPlan; from: string; by?: string; locale: Locale; path: string }) {
  const t = makeT(props.locale);
  const days = t('u.planDays', { n: plan.readings.length });
  const title = plan.name || t('is.untitled');
  return (
    <Layout {...props} wide noindex={!by} title={`${title} — FLOGVIT.bible`} description={by ? `${by}. ${plan.description || days}` : t('op.sharedMeta')}
      {...banded({
        book: mostIn(plan.readings.flatMap((d) => (d.chapters ?? []).map((ch) => ch.bookId))) ?? PAGE_BOOK.plans,
        title,
        sub: by ? `${by} · ${days}` : days,
        back: by ? { href: CATALOG_PATHS.readingPlans, label: t('op.catalog') } : undefined,
      })}
      styles={[FELLES_CSS, 'user.css', 'mine.css']} scripts={['shared-plan.js', ...(by ? ['publication.js'] : [])]}>
      <div class="mv-page" data-shared-plan={JSON.stringify(plan)} data-from={from}>
        <p class="mv-lead">{plan.description || t('op.sharedMeta')}</p>
        <div data-plan-start hidden>
          <button type="button" class="fl-action is-main pl-start">{t('plan.start')}</button>
          <p class="mv-under">{t('op.copyNote')}</p>
        </div>
        <p data-plan-mine hidden><a class="fl-action is-main">{t('op.yourCopy')}</a></p>
        <PlanDays readings={plan.readings} />
        {by && (
          <p class="mv-under">
            <button type="button" class="fl-action" data-report-publication={from}>{t('op.report')}</button>
            <span data-report-status role="status" />
          </p>
        )}
      </div>
    </Layout>
  );
}
