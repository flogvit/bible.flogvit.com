// Åpen katalog for manuskripter — /manuskripter/katalog (#15, del 2).
//
// Motstykket til den skjulte lenken i del 1: her er alt listbart, offentlig og
// indekserbart. Det er nettopp derfor oppføringene er reviewet — se
// lib/publications.ts for review-modellen og hvorfor teksten er frosset.
//
// VIKTIG OM RUTEREKKEFØLGE: `/manuskripter/:slug` finnes i user.tsx og ville
// slukt `/manuskripter/katalog`. Denne fila monteres derfor FØR user i
// pages.tsx, og `test/publications.test.ts` pinner det — et bytte ville ellers
// stille gjort katalogen om til brukerens egen manuskriptside.
//
// Innholdet er BRUKERTEKST og rendres med den samme markdown-/referanse-
// rendereren som resten av appen (views/markdown.tsx), altså aldri som rå HTML.

import { Hono } from 'hono';
import type { Context } from 'hono';
import { isReviewer, loginUrlHere, type AppEnv } from '../../lib/session.ts';
import { Layout } from '../../views/layout.tsx';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { banded } from '../../views/cover.tsx';
import { FELLES_CSS } from '../../views/felles.tsx';
import { Markdown } from '../../views/markdown.tsx';
import { layoutProps, tFor, tCtx, lhref, currentIntlTag } from '../../lib/i18n.ts';
import { SharedPlanPage } from '../../views/shared-plan.tsx';
import { PlanDays } from '../../views/plan.tsx';
import type { MessageKey } from '../../lib/i18n.ts';
import {
  catalogPagePath, CATALOG_PATHS, getPublication, listCatalog, listPendingPublications, listReportedPublications, planIn, type PendingPublication, type Published,
} from '../../lib/publications.ts';

/** Known to server/smoke-notify.sh too, which sends the owner here by e-mail. */
const REVIEW_PATH = '/manuskripter/gjennomgang';

const r = new Hono<AppEnv>();

/** What differs between the two shelves. */
const SHELVES: Record<Published, { title: MessageKey; intro: MessageKey; empty: MessageKey; hint: MessageKey; own: string; ownName: MessageKey; book: number }> = {
  devotionals: { title: 'pub.catalog', intro: 'pub.intro', empty: 'pub.empty', hint: 'pub.ownHint', own: '/manuskripter', ownName: 'nav.manuscripts', book: PAGE_BOOK.catalog },
  readingPlans: { title: 'op.catalog', intro: 'op.catalogIntro', empty: 'op.catalogEmpty', hint: 'op.catalogOwn', own: '/leseplan', ownName: 'home.readingPlans', book: PAGE_BOOK.plans },
};
const OTHER: Record<Published, Published> = { devotionals: 'readingPlans', readingPlans: 'devotionals' };

const fmtDate = (ms: number) =>
  new Intl.DateTimeFormat(currentIntlTag(), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(ms));

/**
 * Katalogen er PAGINERT PÅ STI, ikke på query (#75).
 *
 * `?side=2` ville vært en handlings-URL etter #60 — altså `nofollow` og
 * forbudt i robots.txt — og side 2 dermed like uoppdagbar som oppføringene den
 * skulle vise. To segmenter kolliderer heller ikke med `:slug` under.
 */
r.get('/manuskripter/katalog', (c) => renderCatalog(c, 1, 'devotionals'));
r.get('/manuskripter/katalog/leseplaner', (c) => renderCatalog(c, 1, 'readingPlans'));
r.get('/manuskripter/katalog/side/:page', (c) => numbered(c, c.req.param('page'), 'devotionals'));
r.get('/manuskripter/katalog/leseplaner/side/:page', (c) => numbered(c, c.req.param('page'), 'readingPlans'));

function numbered(c: Context<AppEnv>, raw: string, shelf: Published) {
  // Alt annet enn et ekte sidetall er 404: en side som ikke finnes skal ikke
  // svare 200 med en tom liste — det er en uendelig flate for en crawler.
  if (!/^[1-9][0-9]*$/.test(raw)) return c.notFound();
  const page = Number(raw);
  // Side 1 har ÉN adresse, og det er den korte — den som ligger i sitemapen.
  if (page === 1) return c.redirect(lhref(CATALOG_PATHS[shelf]), 301);
  return renderCatalog(c, page, shelf);
}

async function renderCatalog(c: Context<AppEnv>, page: number, shelf: Published) {
  const t = tFor(c);
  const about = SHELVES[shelf];
  const { items, pageCount, page: current } = await listCatalog(page, undefined, shelf);
  // Et sidetall forbi siste side er 404, ikke en tom side med 200.
  if (page > pageCount) return c.notFound();
  const pageHref = (n: number) => lhref(catalogPagePath(n, shelf));

  return c.html(
    <Layout {...layoutProps(c)}
      title={`${t(about.title)} — FLOGVIT.bible`}
      description={t(about.intro)}
      {...banded({
        book: about.book,
        title: t(about.title),
        sub: current > 1 && t('pub.pageN', { page: String(current) }),
        back: current > 1 ? { href: CATALOG_PATHS[shelf], label: t(about.title) } : undefined,
      })}
      styles={['user.css', 'mine.css']}
    >
      <div class="user-main">
        <div class="reading-container">
          <p class="user-intro">{t(about.intro)}</p>

          <div class="user-list">
            {items.map((p) => (
              <a class="user-card" href={lhref(`${CATALOG_PATHS[shelf]}/${p.slug}`)}>
                <span class="user-card-title" data-proper-names>{p.title}</span>
                <span class="user-card-meta">
                  {p.authorName ? t('pub.by', { name: p.authorName }) : t('pub.byAnonymous')}
                  {p.decidedAt != null ? ` · ${fmtDate(p.decidedAt)}` : ''}
                  {shelf === 'readingPlans' && ` · ${t('u.planDays', { n: planIn(p)!.readings.length })}`}
                </span>
                {shelf === 'readingPlans' && planIn(p)!.description && <span class="user-card-about" data-proper-names>{planIn(p)!.description}</span>}
              </a>
            ))}
          </div>
          {items.length === 0 && <p class="user-empty">{t(about.empty)}</p>}

          {/* Veien videre. Uten den er oppføringene på side 2 godkjent,
              publisert og uoppdagbare (#75) — de ligger med vilje ikke i
              sitemapen, så DENNE lenka er hele oppdagelsesveien. */}
          {pageCount > 1 && (
            <nav class="pager" aria-label={t(about.title)}>
              {current > 1 ? (
                <a class="pager-link" data-pager="prev" rel="prev" href={pageHref(current - 1)}>
                  {t('pub.prevPage')}
                </a>
              ) : <span class="pager-gap" />}
              <span class="pager-status">
                {t('pub.pageOf', { page: String(current), pages: String(pageCount) })}
              </span>
              {current < pageCount ? (
                <a class="pager-link" data-pager="next" rel="next" href={pageHref(current + 1)}>
                  {t('pub.nextPage')}
                </a>
              ) : <span class="pager-gap" />}
            </nav>
          )}

          {isReviewer(c.var.user) && <p class="user-note"><a href={lhref(REVIEW_PATH)}>{t('pub.review')}</a></p>}
          <p class="user-note">{t(about.hint)} <a href={lhref(about.own)}>{t(about.ownName)}</a></p>
          <p class="user-note"><a href={lhref(CATALOG_PATHS[OTHER[shelf]])}>{t(SHELVES[OTHER[shelf]].title)}</a></p>
        </div>
      </div>
    </Layout>,
  );
}

/**
 * The review (#433): what waits, and what has been reported, with the whole text. For the
 * accounts in REVIEWER_EMAILS; to anybody else who is signed in the page does not exist.
 * How the work is done is in REVIEW.md.
 */
r.get(REVIEW_PATH, async (c) => {
  if (!c.var.user) return c.redirect(loginUrlHere(), 302);
  if (!isReviewer(c.var.user)) return c.notFound();
  const t = tFor(c);
  const [pending, reported] = await Promise.all([listPendingPublications(), listReportedPublications()]);

  const entry = (p: PendingPublication) => {
    const plan = planIn(p);
    return (
    <article class="review-entry" data-slug={p.slug} data-seen={String(p.submittedAt)}>
      <h3>{p.title}</h3>
      <p class="user-card-meta">
        {p.authorName ? t('pub.by', { name: p.authorName }) : t('pub.byAnonymous')} · {fmtDate(p.submittedAt)}
        {p.reports > 0 && ` · ${t('pub.reportsN', { n: String(p.reports) })}`}
        {plan && ` · ${t('nav.readingPlan')} · ${t('u.planDays', { n: plan.readings.length })}`}
      </p>
      {plan
        ? <><p>{plan.description}</p><PlanDays readings={plan.readings} open /></>
        : <div class="devotional-article"><Markdown quotes text={p.content} /></div>}
      <label class="review-note">
        <span>{t('pub.reason')}</span>
        <textarea class="user-input" rows={2} />
      </label>
      <p class="review-buttons">
        <button type="button" class="user-btn" data-approve>{t(p.status === 'approved' ? 'pub.keepIt' : 'pub.approve')}</button>
        <button type="button" class="user-btn-ghost" data-reject>{t(p.status === 'approved' ? 'pub.takeDown' : 'pub.reject')}</button>
      </p>
      <p class="user-note" data-status role="status" />
    </article>
    );
  };

  return c.html(
    <Layout {...layoutProps(c)}
      title={`${t('pub.review')} — FLOGVIT.bible`}
      description={t('pub.review')}
      {...banded({ book: PAGE_BOOK.catalog, title: t('pub.review'), back: { href: '/manuskripter/katalog', label: t('pub.catalog') } })}
      styles={[FELLES_CSS, 'user.css', 'mine.css']}
      scripts={['review.js']}
    >
      <div class="user-main">
        <div class="reading-container" data-review={c.var.user.csrf}>
          <h2>{t('pub.statusPending')} ({pending.total})</h2>
          {pending.items.map(entry)}
          {pending.total === 0 && <p class="user-empty">{t('pub.nothingWaits')}</p>}
          {reported.total > 0 && <h2>{t('pub.reportedStill')} ({reported.total})</h2>}
          {reported.items.map(entry)}
        </div>
      </div>
    </Layout>,
  );
});

/** A plan in the catalogue (#571): the same page as a plan shared by a link, and starting it gives a copy. */
r.get('/manuskripter/katalog/leseplaner/:slug', async (c) => {
  const t = tFor(c);
  const pub = await getPublication(c.req.param('slug'), 'readingPlans');
  if (!pub) return c.notFound();
  return c.html(
    <SharedPlanPage {...layoutProps(c)} plan={planIn(pub)!} from={pub.slug}
      by={pub.authorName ? t('pub.by', { name: pub.authorName }) : t('pub.byAnonymous')} />,
  );
});

/**
 * Én oppføring. Teksten er ØYEBLIKKSBILDET som ble godkjent, ikke forfatterens
 * gjeldende utkast — se lib/publications.ts.
 *
 * Siden står utenfor mikrocachen (`NEVER_CACHED` i page-cache.ts): trekker
 * forfatteren oppføringen, eller trekkes den etter en rapport, skal teksten
 * være borte MED EN GANG. Lista tåler derimot cache — en oppføring som er
 * trukket gir 404 når noen klikker, og det er hele skaden.
 */
r.get('/manuskripter/katalog/:slug', async (c) => {
  const t = tFor(c);
  const pub = await getPublication(c.req.param('slug'));
  // Ukjent, ikke godkjent, trukket og slettet gir samme svar: 404.
  if (!pub) return c.notFound();

  return c.html(
    <Layout {...layoutProps(c)}
      title={`${pub.title} — ${t('pub.catalog')} — FLOGVIT.bible`}
      description={t('pub.detailMeta', { name: pub.authorName || t('pub.anonymous') })}
      {...banded({
        book: PAGE_BOOK.catalog,
        title: pub.title,
        sub: [pub.authorName ? t('pub.by', { name: pub.authorName }) : t('pub.byAnonymous'), pub.decidedAt != null && fmtDate(pub.decidedAt)].filter(Boolean).join(' · '),
        back: { href: '/manuskripter/katalog', label: t('pub.catalog') },
      })}
      styles={['user.css', 'mine.css']}
      scripts={['publication.js']}
    >
      <div class="user-main">
        <div class="reading-container">
          <article class="devotional-article">
            <Markdown quotes text={pub.content} />
          </article>

          {/* Rapportering krever ingen konto: den som ser noe galt er som regel
              ikke innlogget. Knappen teller opp et signal til den som reviewer
              og skjuler ingenting av seg selv. */}
          <p class="user-note">
            <button type="button" class="user-btn-ghost" data-report-publication={pub.slug}>
              {t('pub.report')}
            </button>
            <span data-report-status />
          </p>
          <p class="user-note">
            <a href={lhref('/manuskripter/katalog')}>{t('pub.backToCatalog')}</a>
          </p>
        </div>
      </div>
    </Layout>,
  );
});

export default r;
