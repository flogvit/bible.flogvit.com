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
import { FELLES_CSS, FELLES_JS, Hits, ListResult } from '../../views/felles.tsx';
import { SearchField } from '../../views/search-field.tsx';
import { Markdown } from '../../views/markdown.tsx';
import { layoutProps, makeT, tFor, tCtx, lhref, currentIntlTag, currentLocale, isLocale, LOCALE_NAMES } from '../../lib/i18n.ts';
import { KIND_NAME } from '../../lib/shared-collection.ts';
import { SharedCollectionPage } from '../../views/shared-collection.tsx';
import { SharedPlanPage } from '../../views/shared-plan.tsx';
import { PlanDays } from '../../views/plan.tsx';
import type { Locale, MessageKey } from '../../lib/i18n.ts';
import { bookNameById, getBookInfoById } from '../../lib/books-data.ts';
import { relFor } from '../../lib/crawl.ts';
import { bookBySlug } from '../../lib/search.ts';
import { foundIn } from '../../lib/publication-search.ts';
import { toUrlSlug } from '../../lib/url-utils.ts';
import {
  catalogChoices, catalogPagePath, CATALOG_PATHS, changesIn, collectionIn, getPublication, listCatalog, listPendingPublications, listReportedPublications, planIn, readWith, type CatalogChoices, type PendingPublication, type Publication, type PublicationWithContent, type Shelf,
} from '../../lib/publications.ts';

/** Known to server/smoke-notify.sh too, which sends the owner here by e-mail. */
const REVIEW_PATH = '/manuskripter/gjennomgang';

const r = new Hono<AppEnv>();

/** What differs between the two shelves. */
const SHELVES: Record<Shelf, { title: MessageKey; intro: MessageKey; empty: MessageKey; search: MessageKey; none: MessageKey; hint: MessageKey; own: string; ownName: MessageKey; book: number }> = {
  devotionals: { title: 'pub.catalog', intro: 'pub.intro', empty: 'pub.empty', search: 'pub.search', none: 'pub.none', hint: 'pub.ownHint', own: '/manuskripter', ownName: 'nav.manuscripts', book: PAGE_BOOK.catalog },
  readingPlans: { title: 'op.catalog', intro: 'op.catalogIntro', empty: 'op.catalogEmpty', search: 'pub.searchPlans', none: 'pub.noPlans', hint: 'op.catalogOwn', own: '/leseplan', ownName: 'home.readingPlans', book: PAGE_BOOK.plans },
};
const OTHER: Record<Shelf, Shelf> = { devotionals: 'readingPlans', readingPlans: 'devotionals' };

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

function numbered(c: Context<AppEnv>, raw: string, shelf: Shelf) {
  // Alt annet enn et ekte sidetall er 404: en side som ikke finnes skal ikke
  // svare 200 med en tom liste — det er en uendelig flate for en crawler.
  if (!/^[1-9][0-9]*$/.test(raw)) return c.notFound();
  const page = Number(raw);
  // Side 1 har ÉN adresse, og det er den korte — den som ligger i sitemapen.
  if (page === 1) return c.redirect(lhref(CATALOG_PATHS[shelf]), 301);
  return renderCatalog(c, page, shelf);
}

/** So many books are named on a card; a whole plan may have all of them. */
const BOOKS_NAMED = 4;

/** «Norsk bokmål · Salmene, Lukas +2» */
function aboutEntry({ language, books }: Publication): string {
  const named = books.slice(0, BOOKS_NAMED).map((id) => bookNameById(id)).join(', ');
  const more = books.length > BOOKS_NAMED ? ` +${books.length - BOOKS_NAMED}` : '';
  return [isLocale(language) && LOCALE_NAMES[language], named && named + more].filter(Boolean).join(' · ');
}

/** `?sprak=alle`: every language. Without a choice the reader has those in their own (#686). */
const ALL = 'alle' as const;
/** What a choice is called in the address, and in the list: one name for the two Norwegian ones. */
const languageKey = (language: Locale) => readWith(language)[0] as Locale;
const languageName = (language: Locale) => (readWith(language).length > 1 ? 'Norsk' : LOCALE_NAMES[language]);

/** What the list is narrowed to, at `?q=…&bok=…&sprak=…&side=…` (#647). A page of its own only without it. */
function askedFor(c: Context<AppEnv>, { languages }: CatalogChoices) {
  const q = (c.req.query('q') ?? '').trim().replace(/\s+/g, ' ').slice(0, 200);
  const own = languageKey(currentLocale());
  // With nothing in the language of the reader, all of it is there from the start.
  const usual: Locale | typeof ALL = languages.some((l) => readWith(own).includes(l)) ? own : ALL;
  const raw = c.req.query('sprak');
  const wanted: Locale | typeof ALL = raw === ALL ? ALL : isLocale(raw) ? languageKey(raw) : usual;
  return { q: q || undefined, book: bookBySlug(c.req.query('bok'))?.id, language: wanted === usual ? undefined : wanted, usual };
}

const SEARCH_FORM = 'catalog-search';

/** One choice, of what there is something for. It belongs to the search form, so both are asked at once. The first is what stands without a choice. */
function Choose({ name, label, chosen = '', options }: { name: string; label: string; chosen?: string; options: [string, string][] }) {
  if (options.length < 3 && !chosen) return null;
  return (
    <select class="fl-select" form={SEARCH_FORM} name={name} aria-label={label} data-list-choose data-proper-names>
      {options.map(([value, text]) => <option value={value} selected={value === chosen}>{text}</option>)}
    </select>
  );
}

const slugOf = (book: number) => toUrlSlug(getBookInfoById(book)!.short_name);

async function renderCatalog(c: Context<AppEnv>, asPath: number, shelf: Shelf) {
  const t = tFor(c);
  const about = SHELVES[shelf];
  const choices = await catalogChoices(shelf);
  const { usual, ...asked } = askedFor(c, choices);
  const isAsked = Object.values(asked).some(Boolean);
  const language = asked.language ?? usual;
  const inAll = { q: asked.q, book: asked.book };
  const page = isAsked ? Math.max(1, parseInt(c.req.query('side') ?? '1', 10) || 1) : asPath;
  const { items, pageCount, page: current, total } = await listCatalog(page, undefined, shelf, { ...inAll, language: language === ALL ? undefined : language });
  // A search that stops at a language says what there is beyond it.
  const beyond = isAsked && language !== ALL ? (await listCatalog(1, 1, shelf, inAll)).total - total : 0;
  // Et sidetall forbi siste side er 404, ikke en tom side med 200.
  if (page > pageCount) return c.notFound();
  const pagePath = (n: number, sprak = asked.language) => {
    if (!isAsked) return catalogPagePath(n, shelf);
    const params = new URLSearchParams();
    const now = { q: asked.q, bok: asked.book && slugOf(asked.book), sprak, side: n > 1 && String(n) };
    for (const [key, value] of Object.entries(now)) if (value) params.set(key, value);
    return `${CATALOG_PATHS[shelf]}?${params}`;
  };

  // Their own first, then the others, and all of them at the end.
  const written = [...new Set(choices.languages.filter(isLocale).map(languageKey))];
  const languages = [...new Set<Locale | typeof ALL>([usual, ...written, ALL])];

  return c.html(
    <Layout {...layoutProps(c)}
      title={`${t(about.title)}${asked.q ? `: ${asked.q}` : ''} — FLOGVIT.bible`}
      description={t(about.intro)}
      noindex={isAsked}
      {...banded({
        book: about.book,
        title: t(about.title),
        sub: current > 1 && t('pub.pageN', { page: String(current) }),
        back: current > 1 ? { href: CATALOG_PATHS[shelf], label: t(about.title) } : undefined,
      })}
      styles={[FELLES_CSS, 'user.css', 'mine.css']} scripts={[FELLES_JS]}
    >
      <div class="user-main">
        <div class="reading-container">
          <p class="user-intro">{t(about.intro)}</p>

          {(total > 0 || isAsked) && (
            <div class="cat-search">
              <SearchField id={SEARCH_FORM} action={CATALOG_PATHS[shelf]} query={asked.q} placeholder={t(about.search)} />
              <div class="cat-choose">
                <Choose name="bok" label={t('s.allBooks')} chosen={asked.book ? slugOf(asked.book) : undefined} options={[['', t('s.allBooks')], ...choices.books.map((id): [string, string] => [slugOf(id), bookNameById(id)])]} />
                <Choose name="sprak" label={t('pub.language')} chosen={asked.language} options={languages.map((l) => [l === usual ? '' : l, l === ALL ? t('pub.allLanguages') : languageName(l)])} />
              </div>
            </div>
          )}

          <ListResult>
            {isAsked && <Hits n={total} none={t(about.none)} query={asked.q ?? ''} />}
            {beyond > 0 && <p class="user-note cat-beyond"><a rel={relFor(pagePath(1, ALL))} href={lhref(pagePath(1, ALL))}>{t('pub.beyond', { n: beyond })}</a></p>}
            {usual === ALL && !isAsked && total > 0 && <p class="user-note cat-beyond">{t('pub.noneInYours')}</p>}
            <div class="user-list">
              {items.map((p) => {
                const plan = planIn(p);
                const collection = collectionIn(p);
                const found = asked.q ? foundIn(p, asked.q) : { text: (plan ?? collection)?.description, part: 0 };
                const what = aboutEntry(p);
                return (
                  <a class="user-card" href={lhref(`${CATALOG_PATHS[shelf]}/${p.slug}${found.part ? `/${found.part}` : ''}`)}>
                    <span class="user-card-title" data-proper-names>{p.title}</span>
                    <span class="user-card-meta">
                      {p.authorName ? t('pub.by', { name: p.authorName }) : t('pub.byAnonymous')}
                      {p.decidedAt != null ? ` · ${fmtDate(p.decidedAt)}` : ''}
                      {plan && ` · ${t('u.planDays', { n: plan.readings.length })}`}
                      {collection && ` · ${t(KIND_NAME[collection.kind])} · ${t('co.result', { n: collection.parts.length })}`}
                    </span>
                    {found.part > 0 && <span class="user-card-meta" data-proper-names>{collection!.parts[found.part - 1]!.title}</span>}
                    {what && <span class="user-card-meta cat-about" data-proper-names>{what}</span>}
                    {found.text && <span class="user-card-about" data-proper-names>{found.text}</span>}
                  </a>
                );
              })}
            </div>
            {total === 0 && !isAsked && <p class="user-empty">{t(about.empty)}</p>}

            {/* Veien videre. Uten den er oppføringene på side 2 godkjent,
                publisert og uoppdagbare (#75) — de ligger med vilje ikke i
                sitemapen, så DENNE lenka er hele oppdagelsesveien. */}
            {pageCount > 1 && (
              <nav class="pager" aria-label={t(about.title)}>
                {current > 1 ? (
                  <a class="pager-link" data-pager="prev" rel={['prev', relFor(pagePath(current - 1))].filter(Boolean).join(' ')} href={lhref(pagePath(current - 1))}>
                    {t('pub.prevPage')}
                  </a>
                ) : <span class="pager-gap" />}
                <span class="pager-status">
                  {t('pub.pageOf', { page: String(current), pages: String(pageCount) })}
                </span>
                {current < pageCount ? (
                  <a class="pager-link" data-pager="next" rel={['next', relFor(pagePath(current + 1))].filter(Boolean).join(' ')} href={lhref(pagePath(current + 1))}>
                    {t('pub.nextPage')}
                  </a>
                ) : <span class="pager-gap" />}
              </nav>
            )}
          </ListResult>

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

  const entry = (p: PendingPublication, isOut: boolean) => {
    const plan = planIn(p);
    const collection = collectionIn(p);
    const changes = changesIn(p);
    return (
    <article class="review-entry" data-slug={p.slug} data-seen={String(p.submittedAt)}>
      <h3>{p.title}</h3>
      <p class="user-card-meta">
        {p.authorName ? t('pub.by', { name: p.authorName }) : t('pub.byAnonymous')} · {fmtDate(p.submittedAt)}
        {p.reports > 0 && ` · ${t('pub.reportsN', { n: String(p.reports) })}`}
        {plan && ` · ${t('nav.readingPlan')} · ${t('u.planDays', { n: plan.readings.length })}`}
        {collection && ` · ${t(KIND_NAME[collection.kind])} · ${t('co.result', { n: collection.parts.length })}`}
      </p>
      {changes && (
        <details class="review-changes" open>
          <summary>{t('pub.changes')}</summary>
          {changes.map(({ kind, text }) => (kind === 'gone' ? <p><del>{text}</del></p> : kind === 'new' ? <p><ins>{text}</ins></p> : <p>{text}</p>))}
          {changes.length === 0 && <p>{t('pub.noChanges')}</p>}
        </details>
      )}
      {plan
        ? <><p>{plan.description}</p><PlanDays readings={plan.readings} open /></>
        : collection
          ? <>
              <p>{collection.description}</p>
              {collection.parts.map((part, i) => (
                <details><summary>{i + 1}. {part.title}</summary><div class="devotional-article"><Markdown quotes text={part.content} /></div></details>
              ))}
            </>
          : <div class="devotional-article"><Markdown quotes text={p.content} /></div>}
      <label class="review-note">
        <span>{t('pub.reason')}</span>
        <textarea class="user-input" rows={2} />
      </label>
      <p class="review-buttons">
        <button type="button" class="user-btn" data-decide={isOut ? 'kept' : 'approved'}>{t(isOut ? 'pub.keepIt' : 'pub.approve')}</button>
        <button type="button" class="user-btn-ghost" data-decide={isOut ? 'removed' : 'rejected'}>{t(isOut ? 'pub.takeDown' : 'pub.reject')}</button>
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
          {pending.items.map((p) => entry(p, false))}
          {pending.total === 0 && <p class="user-empty">{t('pub.nothingWaits')}</p>}
          {reported.total > 0 && <h2>{t('pub.reportedStill')} ({reported.total})</h2>}
          {reported.items.map((p) => entry(p, true))}
        </div>
      </div>
    </Layout>,
  );
});

/** Nobody needs an account to report: who sees something wrong is seldom signed in. It counts, and hides nothing by itself. */
function Report({ slug }: { slug: string }) {
  return (
    <p class="user-note">
      <button type="button" class="user-btn-ghost" data-report-publication={slug}>{tCtx()('pub.report')}</button>
      <span data-report-status />
    </p>
  );
}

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
  if (pub.dataType === 'collections') return c.html(<CollectionEntry {...layoutProps(c)} pub={pub} />);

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

          <Report slug={pub.slug} />
          <p class="user-note">
            <a href={lhref('/manuskripter/katalog')}>{t('pub.backToCatalog')}</a>
          </p>
        </div>
      </div>
    </Layout>,
  );
});

/** One part of a book or a series in the catalogue (#688). */
r.get('/manuskripter/katalog/:slug/:at{[1-9][0-9]*}', async (c) => {
  const pub = await getPublication(c.req.param('slug'));
  const at = Number(c.req.param('at'));
  if (!pub || at > (collectionIn(pub)?.parts.length ?? 0)) return c.notFound();
  return c.html(<CollectionEntry {...layoutProps(c)} pub={pub} at={at} />);
});

function CollectionEntry({ pub, at, ...props }: { pub: PublicationWithContent; at?: number; locale: Locale; path: string }) {
  const t = makeT(props.locale);
  const by = [pub.authorName ? t('pub.by', { name: pub.authorName }) : t('pub.byAnonymous'), pub.decidedAt != null && fmtDate(pub.decidedAt)].filter(Boolean).join(' · ');
  return <SharedCollectionPage {...props} collection={collectionIn(pub)!} base={`${CATALOG_PATHS.devotionals}/${pub.slug}`} at={at} by={by} foot={<Report slug={pub.slug} />} />;
}

export default r;
