// Pages of the reader's own (the list of verses is in mine.tsx): the reading map,
// the reading plans, the manuscripts, offline and editions. What the
// reader has kept is in the browser (localStorage/IndexedDB) and, with
// FLOGVIT.plus, synced; the server shows the synced copy and user.js the browser's.

import { Hono, type Context } from 'hono';
import type { AppEnv, SessionUser } from '../../lib/session.ts';
import { Layout } from '../../views/layout.tsx';
import { Breadcrumbs } from '../../views/breadcrumbs.tsx';
import type { Child } from 'hono/jsx';
import { mostIn, PAGE_BOOK } from '../../lib/covers.ts';
import { refData } from '../../lib/ref-data.ts';
import type { PlanDay } from '../../lib/shared-plan.ts';
import { PlanDays, PlanStart, PlanToday, SeriesDays, seriesDayPath } from '../../views/plan.tsx';
import { planRows, type PlanRow } from '../../lib/study-lists.ts';
import { banded, CoverArt, Covers } from '../../views/cover.tsx';
import { bookName, booksData, getBookInfoById } from '../../lib/books-data.ts';
import { CATALOG_PATHS } from '../../lib/publications.ts';
import { KIND_NAME, type CollectionKind } from '../../lib/shared-collection.ts';
import { getUserItems, getReadingProgress } from '../../lib/user-data.ts';
// @ts-expect-error — shared client module without types
import { heldLine, heldOf } from '../../../public/js/manuscript-versions.js';
import { summarizeProgress, fullHeat, nextUnread, planCoverage, type PlanCoverage } from '../../lib/reading-map.ts';
import {
  defaultBibleForLanguage, getBibleEditions, offlineEditions, getAllReadingPlansList, getReadingPlanById, getReadingPlanChapterSets, isSeries,
} from '../../lib/bible.ts';
import { editionLabel } from '../../lib/edition-label.ts';
import { editionGroups, OWN_NAMES } from '../../lib/edition-groups.ts';
import { fmtDate, layoutProps, makeT, tCtx, tFor, type Locale, type MessageKey, type Translator, lhref } from '../../lib/i18n.ts';
import { currentContentLanguage, originalScriptLang } from '../../lib/lang.ts';
import { metaText } from '../../lib/meta-text.ts';
import { passages } from '../../lib/passages.ts';
import { toUrlSlug } from '../../lib/url-utils.ts';
import { verseRefBook, verseRefLabel } from '../../lib/verse-ref-label.ts';
import { DETAIL_STYLES, Paragraphs, PassageText } from '../../views/detail.tsx';
import { FELLES_CSS, FELLES_JS, LinkRow, PrevNext, Section } from '../../views/felles.tsx';
import { Icon } from '../../views/icons.tsx';
import { ManuscriptEditor } from '../../views/manuscript-editor.tsx';
import { Mine } from '../../views/mine.tsx';
import { verseUrl } from '../../views/verse-display.tsx';
import { RoadChip } from '../../views/road-chip.tsx';

const r = new Hono<AppEnv>();

// The frame of the offline and editions pages. One with a book has its band.
function UserPage(props: {
  book?: number;
  title: string;
  crumb: string;
  heading: string;
  intro?: string;
  page: string;
  children?: Child;
  wide?: boolean;
  styles?: string[];
  scripts?: string[];
  locale: Locale;
  path: string;
}) {
  return (
    <Layout locale={props.locale} path={props.path}
      title={`${props.title} — FLOGVIT.bible`}
      description={props.intro || props.heading}
      {...(props.book && banded({ book: props.book, title: props.heading }))}
      styles={['user.css', ...(props.styles ?? [])]}
      scripts={['user.js', ...(props.scripts ?? [])]}
    >
      <div class="user-main">
        <div class={props.wide ? 'container' : 'reading-container'}>
          {!props.book && (
            <>
              <Breadcrumbs items={[{ label: props.crumb }]} />
              <h1>{props.heading}</h1>
            </>
          )}
          {props.intro && <p class="user-intro">{props.intro}</p>}
          <div data-user-page={props.page}>{props.children}</div>
        </div>
      </div>
    </Layout>
  );
}

// ---------- /lesekart ----------
//
// Which chapters the reader has read, book by book (#16, #351). A book opens
// where it stands, with its chapters as links. Without JavaScript `:target` opens
// it; user.js opens and closes it, and paints what is not synced yet.
/** The short name a book shows, and then its name: who speaks «Matt» to the page must reach it. */
const spoken = (bookId: number, name: string) => (name === verseRefBook(bookId) ? name : `${verseRefBook(bookId)}, ${name}`);

r.get('/lesekart', async (c) => {
  const t = tFor(c);
  const user = c.var.user;
  const progress = user?.plus ? await getReadingProgress(user.id) : [];
  const summary = summarizeProgress(progress);
  // The plans are 680 kB of JSON: they are read only when there is something to hold them against.
  const next = progress.length > 0 ? nextUnread(progress, await getReadingPlanChapterSets()) : null;
  const nextBook = next && getBookInfoById(next.bookId);
  const testaments = [
    { name: t('st.ot'), books: fullHeat(progress).filter((b) => b.testament === 'OT') },
    { name: t('st.nt'), books: fullHeat(progress).filter((b) => b.testament === 'NT') },
  ];

  return c.html(
    <Layout {...layoutProps(c)} wide
      {...banded({
        book: PAGE_BOOK.readingMap,
        title: t('nav.readingMap'),
        sub: (
          <span data-mine-in hidden={!user?.plus}>
            <span data-stat-chapters>{summary.chaptersRead}</span> {t('map.readOf', { n: summary.totalChapters })}
          </span>
        ),
      })}
      title={`${t('nav.readingMap')} — FLOGVIT.bible`} description={t('my.out.map')}
      styles={[FELLES_CSS, 'mine.css']} scripts={['user.js']}>
      <Mine user={user}>
        {next && nextBook && (
          <a class="rm-next" href={lhref(verseUrl(nextBook.short_name, next.chapter))}>
            <span>
              <span class="rm-next-name">{t('map.readNext', { chapter: `${bookName(nextBook)} ${next.chapter}` })}</span>
              {next.plan && (
                <span class="mv-under">
                  {`${next.plan.name}: ${next.plan.missing === 1 ? t('map.missingOne') : t('map.missingChapters', { n: next.plan.missing })}`}
                </span>
              )}
            </span>
            <Icon name="forward" size={18} />
          </a>
        )}
        <div data-reading-map data-total={summary.totalChapters}>
          {testaments.map((part) => (
            <section>
              <h2 class="fl-section-title">{part.name}</h2>
              <div class="rm-books">
                {part.books.map((b) => {
                  const read = b.chapters.filter((level) => level >= 1).length;
                  const path = `/${toUrlSlug(getBookInfoById(b.bookId)!.short_name)}`;
                  return (
                    <>
                      <a class={`rm-book book-${b.bookId}`} href={`#rm-${b.bookId}`} data-map-book={b.bookId}
                        style={`--read:${(read / b.chapters.length) * 100}%`} data-whole={read === b.chapters.length}
                        aria-label={t('map.bookAria', { book: spoken(b.bookId, b.name), n: read, total: b.chapters.length })}>
                        {/* The cover without its colours, and over it so much of it with them as is read. */}
                        <span class="rm-pale"><CoverArt book={b.bookId} /></span>
                        <span class="rm-coloured"><CoverArt book={b.bookId} /></span>
                        <span class="rm-book-name">{verseRefBook(b.bookId)}</span>
                      </a>
                      <section class={`rm-open book-${b.bookId}`} id={`rm-${b.bookId}`} aria-label={b.name}>
                        <div class="rm-open-head">
                          <h3>{b.name}</h3>
                          <span data-map-count>{t('map.bookOf', { n: read, total: b.chapters.length })}</span>
                        </div>
                        <div class="rm-chapters">
                          {b.chapters.map((level, i) => (
                            <a href={lhref(`${path}/${i + 1}`)} data-level={level} data-chapter={i + 1}
                              aria-label={level >= 1 ? t('map.chapterRead', { chapter: `${b.name} ${i + 1}` }) : `${b.name} ${i + 1}`}>
                              {i + 1}
                            </a>
                          ))}
                        </div>
                        <button type="button" class="fl-link" data-mark-book={b.bookId} hidden>{t('map.markBook')}</button>
                      </section>
                    </>
                  );
                })}
              </div>
            </section>
          ))}
          {/* The books that lack the least, from user.js: it knows what is read in this browser too. */}
          <section data-map-almost hidden>
            <h2 class="fl-section-title">{t('map.almost')}</h2>
            <div class="fl-list"></div>
          </section>
          {/* Put in the open book by user.js. A time is not needed: «don't know» is an answer. */}
          <div class="rm-when" data-map-when hidden>
            <label>
              {t('map.whenRead')} <select data-map-when-year></select>
            </label>
            <button type="button" class="fl-action is-main" data-map-when-ok>{t('common.save')}</button>
            <button type="button" class="fl-action" data-map-when-unknown>{t('map.unknownWhen')}</button>
          </div>
        </div>
      </Mine>
    </Layout>,
  );
});

// ---------- /leseplan ----------

/** How long the plans of a group take, in days, up to but not including `to`. */
const PLAN_GROUPS: { name: MessageKey; to: number }[] = [
  { name: 'plan.short', to: 30 },
  { name: 'plan.medium', to: 100 },
  { name: 'plan.long', to: Infinity },
];

/** «16 days, one chapter a day». */
function paceOf(t: Translator, days: number, { pace }: PlanRow): string {
  if (pace <= 1.1) return t('plan.paceOne', { n: days });
  if (pace < 1.75) return t('plan.paceOneTwo', { n: days });
  return t('plan.paceAbout', { n: days, chapters: Math.round(pace) });
}

/** What is already read of each plan, from the reading map (#16). */
async function plansCovered(user: SessionUser | null): Promise<Map<string, PlanCoverage>> {
  const progress = user?.plus ? await getReadingProgress(user.id) : [];
  if (progress.length === 0) return new Map();
  return new Map(planCoverage(progress, await getReadingPlanChapterSets()).map((p) => [p.id, p]));
}

r.get('/leseplan', async (c) => {
  const t = tFor(c);
  const plans = await getAllReadingPlansList();
  const covered = await plansCovered(c.var.user);
  const about = new Map((await planRows()).map((p) => [p.id, p]));
  let from = 0;
  const series = plans.filter(isSeries);
  const groups = PLAN_GROUPS.map(({ name, to }) => {
    const rows = plans.filter((p) => !isSeries(p) && p.days >= from && p.days < to);
    from = to;
    return { name: t(name), rows };
  }).filter((g) => g.rows.length > 0);

  return c.html(
    <Layout {...layoutProps(c)} wide
      {...banded({ book: PAGE_BOOK.plans, title: t('home.readingPlans'), sub: t('plan.count', { n: plans.length }) })}
      title={`${t('home.readingPlans')} — FLOGVIT.bible`} description={t('my.out.plans')}
      styles={[FELLES_CSS, 'mine.css']} scripts={['user.js']}>
      <div class="mv-page fl-page" data-user-page="readingplan" {...refData()}>
        <PlanToday />
        <p class="pl-do">
          <a href={lhref('/leseplan/ny')} class="fl-action">{t('op.new')}</a>
          <a href={lhref(CATALOG_PATHS.readingPlans)} class="fl-action">{t('op.catalog')}</a>
        </p>
        <section class="fl-section" data-own-plans hidden>
          <h2 class="fl-section-title">{t('op.mine')}</h2>
          <div class="fl-list" data-list></div>
        </section>
        {series.length > 0 && (
          <Section title={t('series.title')}>
            <p class="mv-under">{t('series.lead')}</p>
            <div class="fl-list">
              {series.map((p) => <LinkRow path={`/leseplan/${p.id}`} name={p.name} line={`${t('u.planDays', { n: p.days })} · ${p.description}`} />)}
            </div>
          </Section>
        )}
        {groups.map((g) => (
          <Section title={g.name}>
            <div class="fl-list">
              {g.rows.map((p) => {
                const cover = covered.get(p.id);
                const plan = about.get(p.id);
                return (
                  <LinkRow path={`/leseplan/${p.id}`} name={p.name} cover={plan && <Covers books={plan.books} />}
                    line={[plan ? paceOf(t, p.days, plan) : t('u.planDays', { n: p.days }), cover?.read && t('plan.readOfTotal', { read: cover.read, total: cover.total })].filter(Boolean).join(' · ')} />
                );
              })}
            </div>
          </Section>
        ))}
      </div>
    </Layout>,
  );
});

r.get('/leseplan/:planId', async (c) => {
  const t = tFor(c);
  const plan = await getReadingPlanById(c.req.param('planId'));
  if (!plan) return c.notFound();
  const cover = (await plansCovered(c.var.user)).get(plan.id);
  const series = isSeries(plan);
  const lang = plan.language === currentContentLanguage() ? undefined : plan.language;
  return c.html(
    <Layout {...layoutProps(c)} wide
      {...banded({
        book: mostIn((plan.readings as PlanDay[]).flatMap((d) => (d.chapters ?? []).map((ch) => ch.bookId))) ?? PAGE_BOOK.plans,
        title: plan.name,
        sub: t('u.planDays', { n: plan.days }),
        back: { href: '/leseplan', label: t('home.readingPlans') },
      })}
      title={`${plan.name} — FLOGVIT.bible`} description={plan.description || plan.name}
      styles={[FELLES_CSS, 'mine.css']} scripts={['user.js']}>
      <div class="mv-page" data-user-page="readingplan" data-plan-id={plan.id} data-plan-days={plan.days} data-plan-name={plan.name} data-series={series}>
        {plan.description && <p class="mv-lead" lang={lang}>{plan.description}</p>}
        {cover?.read ? <p class="mv-under">{t('plan.readOfTotal', { read: cover.read, total: cover.total })}</p> : null}
        <PlanToday />
        <PlanStart series={series} />
        {series ? <SeriesDays id={plan.id} readings={plan.readings as PlanDay[]} lang={lang} /> : <PlanDays readings={plan.readings as PlanDay[]} />}
      </div>
    </Layout>,
  );
});

/** One day of a devotional series (#677): the word, the devotion and a prayer. */
r.get('/leseplan/:planId/dag/:day{[0-9]+}', async (c) => {
  const t = tFor(c);
  const plan = await getReadingPlanById(c.req.param('planId'));
  const readings = (plan?.readings ?? []) as PlanDay[];
  const at = readings.findIndex((d) => String(d.day) === c.req.param('day'));
  const day = readings[at];
  if (!plan || !isSeries(plan) || !day) return c.notFound();
  const lang = plan.language === currentContentLanguage() ? undefined : plan.language;
  const word = await passages((day.chapters ?? []).map(({ bookId, chapter, start, end }) => ({ bookId, chapter, verses: Array.from({ length: end! - start! + 1 }, (_, i) => start! + i) })));
  const beside = (d: PlanDay | undefined) => d && { path: seriesDayPath(plan.id, d.day), name: d.title!, what: t('is.offlineDay', { n: d.day }) };
  return c.html(
    <Layout {...layoutProps(c)} wide
      {...banded({ book: day.chapters?.[0]?.bookId ?? PAGE_BOOK.plans, title: day.title!, sub: t('is.offlineDay', { n: `${at + 1}/${plan.days}` }), back: { href: `/leseplan/${plan.id}`, label: plan.name } })}
      title={`${day.title} — ${plan.name} — FLOGVIT.bible`} description={metaText(day.text!)}
      styles={[...DETAIL_STYLES, 'mine.css']} scripts={[FELLES_JS, 'user.js']}>
      <article class="mv-page sd" data-user-page="seriesday" data-plan-id={plan.id} data-day={day.day}>
        {word.map((passage) => <PassageText passage={passage} />)}
        <div lang={lang}><Paragraphs text={day.text!} /></div>
        <section class="sd-prayer" lang={lang}>
          <h2>{t('series.prayer')}</h2>
          <Paragraphs text={day.prayer!} />
        </section>
        <button type="button" class="fl-action is-main pl-start" data-day-done hidden>{t('rd.markRead')}</button>
        <PrevNext label={plan.name} prev={beside(readings[at - 1])} next={beside(readings[at + 1])} />
      </article>
    </Layout>,
  );
});

// ---------- /manuskripter ----------
interface Held { date: string; location?: string; event?: string }
interface CollectionItem { id: string; name: string; kind: CollectionKind; parts: string[]; updatedAt: number }
interface DevotionalItem { id: string; slug: string; title?: string; type?: string; updatedAt: number }

/** When it was last held, as user.js writes it too. */
function lastHeld(t: Translator, dev: DevotionalItem): string | undefined {
  const held: Held | undefined = heldOf(dev)[0];
  const day = (date: string) => (Date.parse(`${date}T00:00:00Z`) ? fmtDate(date, { day: 'numeric', month: 'long', year: 'numeric' }) : '');
  return held && `${t('ms.vHeld')} ${heldLine(held, day)}`;
}

r.get('/manuskripter', async (c) => {
  const t = tFor(c);
  const user = c.var.user;
  const newest = (a: { updatedAt: number }, b: { updatedAt: number }) => b.updatedAt - a.updatedAt;
  const collections = user?.plus ? (await getUserItems<CollectionItem>(user.id, 'collections')).sort(newest) : [];
  const inside = new Set(collections.flatMap((c) => c.parts));
  const all = user?.plus ? (await getUserItems<DevotionalItem>(user.id, 'devotionals')).sort(newest) : [];
  const devs = all.filter((d) => !inside.has(d.id));
  return c.html(
    <Layout {...layoutProps(c)} wide {...banded({ book: PAGE_BOOK.manuscripts, title: t('nav.manuscripts') })}
      title={`${t('nav.manuscripts')} — FLOGVIT.bible`} description={t('my.out.manuscripts')}
      styles={[FELLES_CSS, 'mine.css']} scripts={['user.js']}>
      {/* What others have shared is for everybody, with an account or without (#647). */}
      <p class="mv-page mv-shared"><a href={lhref(CATALOG_PATHS.devotionals)} class="fl-action">{t('pub.catalog')}</a></p>
      <Mine user={user}>
        <p class="pe-do">
          <a href={lhref('/manuskripter/ny')} class="fl-action is-main">{t('u.newManuscript')}</a>
          <a href={lhref('/manuskripter/samling/ny')} class="fl-action">{t('co.new')}</a>
        </p>
        <div data-user-page="devotionals">
          {/* A book or a series, and under it those that are in none (#688). */}
          <div data-collections hidden={collections.length === 0}>
            <h2 class="fl-section-title">{t('co.title')}</h2>
            <div class="fl-list">
              {collections.map((c) => <LinkRow path={`/manuskripter/samling/${c.id}`} name={c.name || t('is.untitled')} line={`${t(KIND_NAME[c.kind] ?? KIND_NAME.book)} · ${t('co.result', { n: c.parts.length })}`} />)}
            </div>
            <h2 class="fl-section-title">{t('nav.manuscripts')}</h2>
          </div>
          <div class="fl-list" data-list>
            {devs.map((d) => <LinkRow path={`/manuskripter/${d.slug}`} name={d.title || t('is.untitled')} line={lastHeld(t, d)} />)}
          </div>
          <p class="mv-empty" data-empty hidden={all.length + collections.length > 0}>{t('u.noManuscripts')}</p>
        </div>
      </Mine>
    </Layout>,
  );
});

r.get('/manuskripter/ny', async (c) => c.html(<ManuscriptEditor {...layoutProps(c)} user={c.var.user} bible={await defaultBibleForLanguage()} />));
r.get('/manuskripter/:slug/rediger', async (c) =>
  c.html(<ManuscriptEditor {...layoutProps(c)} user={c.var.user} bible={await defaultBibleForLanguage()} slug={c.req.param('slug')} />));
/** A manuscript, or one version of it that is kept (#657). Both are drawn by user.js from what the browser has. */
function manuscriptPage(c: Context<AppEnv>) {
  const t = tFor(c);
  const { slug, version } = c.req.param() as { slug: string; version?: string };
  return c.html(
    <Layout {...layoutProps(c)} wide book={PAGE_BOOK.manuscripts} title={`${t('nav.manuscripts')} — FLOGVIT.bible`} description={t('u.manuscriptOne')} styles={[FELLES_CSS, 'user.css', 'mine.css']} scripts={['user.js']}>
      <div class="mv-page">
        <a class="fl-link" data-ms-back href={lhref(version ? `/manuskripter/${slug}` : '/manuskripter')}>
          <Icon name="back" size={16} /> <span>{version ? t('ins.manuscript') : t('nav.manuscripts')}</span>
        </a>
        <div data-user-page="devotional-view" data-slug={slug} data-version={version} {...refData()}>
          <article class="devotional-article" data-article>
            {/* What the page is called until the browser has found the title, and when there is none. */}
            <h1>{t('ins.manuscript')}</h1>
          </article>
          <p class="mv-empty" data-empty hidden>{t(version ? 'ms.vGone' : 'u.manuscriptNotFound')}</p>
        </div>
      </div>
    </Layout>,
  );
}
r.get('/manuskripter/:slug', manuscriptPage);
r.get('/manuskripter/:slug/versjon/:version', manuscriptPage);

// ---------- /offline ----------
r.get('/offline', async (c) => {
  const t = tFor(c);
  const locale = layoutProps(c).locale;
  const [offered, all] = await Promise.all([offlineEditions(), getBibleEditions()]);
  const byId = new Map(all.map((e) => [e.id, e]));
  const groups = editionGroups(offered.flatMap((o) => byId.get(o.id) ?? []), locale, t);
  // The one the chapter page shows is chosen (#136).
  const first = offered[0]?.id;
  return c.html(
    <UserPage {...layoutProps(c)}
      book={PAGE_BOOK.offline}
      title={t('nav.offline')}
      crumb={t('nav.offline')}
      heading={t('nav.offline')}
      page="offline"
      intro={t('u.offlineIntro')}
      styles={[FELLES_CSS, 'settings.css', 'offline.css']}
      scripts={['offline.js']}
    >
      {/* Only what is downloaded (offline.js). */}
      <section class="offline-section" data-offline-has hidden>
        <h2 class="set-title">{t('u.downloadedContent')}</h2>
        <div data-offline-status></div>
        <details class="set-language">
          <summary>{t('off.books')}</summary>
          <div data-offline-content></div>
        </details>
        <button type="button" class="fl-action" data-dl-clear>{t('u.deleteDownloaded')}</button>
      </section>

      <section class="offline-section" data-offline-download>
        <h2 class="set-title">{t('u.download')}</h2>
        {groups.map((g) => (
          <details class="set-language" open={g.own}>
            <summary>{g.name} <span class="fl-drill-count">{g.editions.length}</span></summary>
            {g.editions.map((e) => (
              <label class="set-switch">
                <span data-proper-names lang={originalScriptLang(editionLabel(e))}>{editionLabel(e)}</span>
                <input type="checkbox" data-dl-bible={e.id} data-name={editionLabel(e)} checked={e.id === first} />
              </label>
            ))}
          </details>
        ))}
        <div class="offline-actions">
          <button type="button" class="fl-action is-main" data-dl-start>{t('u.downloadOffline')}</button>
          <button type="button" class="fl-action" data-dl-pause hidden>{t('u.pause')}</button>
        </div>
        <div class="offline-progress" data-dl-progress hidden>
          <div class="offline-progress-bar"><div class="offline-progress-fill" data-dl-fill></div></div>
          <p class="set-note" data-dl-text role="status"></p>
        </div>
        <p class="set-note">{t('u.offlineNote')}</p>
      </section>
      <noscript>
        <p class="set-note">{t('u.offlineNeedsJs')}</p>
      </noscript>
    </UserPage>,
  );
});

// ---------- /oversettelser ----------
// «Innebygde» kommer fra bible_editions (fylt av importøren for hver oversettelse
// vi henter tekst for), ikke fra en hardkodet liste — en ny oversettelse dukker
// opp her og får info-side under /oversettelser/:id av seg selv.
r.get('/oversettelser', async (c) => {
  const t = tFor(c);
  const groups = editionGroups(await getBibleEditions(), layoutProps(c).locale, t);

  return c.html(
    <UserPage {...layoutProps(c)}
      book={PAGE_BOOK.translations}
      title={t('nav.translations')}
      crumb={t('nav.translations')}
      heading={t('nav.translations')}
      page="translations"
      intro={t('tr.intro')}
      styles={[FELLES_CSS, 'settings.css', 'translations.css']}
      scripts={['translations.js']}
    >
      <p class="ed-road"><RoadChip /></p>
      <label class="sr-form ed-search" hidden data-edition-search>
        <Icon name="search" size={18} />
        <input class="sr-input" type="search" autocomplete="off" placeholder={t('rd.searchEditions')} aria-label={t('rd.searchEditions')} />
      </label>
      <div data-editions>
        {groups.map((g) => (
          <details class="set-language" open={g.own}>
            <summary>{g.name} <span class="fl-drill-count">{g.editions.length}</span></summary>
            <div class="fl-list">
              {g.editions.map((e) => (
                <a class="fl-row fl-link-row" href={lhref(`/oversettelser/${e.id}`)} data-edition={e.id} data-search={`${editionLabel(e)} ${OWN_NAMES[e.id] ?? ''} ${g.name}`.toLowerCase()}>
                  <span class="fl-link-text">
                    <span class="fl-row-name" data-proper-names lang={originalScriptLang(e.name_native)}>{OWN_NAMES[e.id] ?? e.name_native}</span>
                    <span class="fl-row-line" data-proper-names lang={originalScriptLang(e.name_native)}>
                      {[OWN_NAMES[e.id] && e.name_native, e.abbreviation !== e.name_native && e.abbreviation].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                  <span class="fl-plus" data-in-use hidden>{t('tr.inUse')}</span>
                </a>
              ))}
            </div>
          </details>
        ))}
      </div>
      <p class="set-note" data-editions-none hidden></p>

      <section class="trans-section">
        <h2>{t('u.yourTranslations')}</h2>
        <div class="user-list" data-trans-list></div>
        <p class="user-empty" data-trans-empty hidden>{t('tr.noneUploaded')}</p>
      </section>

      <section class="trans-section" data-trans-upload>
        <h2>{t('u.uploadNew')}</h2>
        {/* Plus-kravet står FØR skjemaet, ikke i porten på siste steg (#29).
            Porten i translations.js står der fortsatt og er uendret — dette
            er ikke en innstramming, bare at brukeren får vite det før hen
            velger fil og venter på analysen. */}
        <p class="user-note trans-plus-notice">{t('u.uploadPlusNotice')}</p>
        <p class="user-note">
          {t('u.uploadHelp')}
        </p>
        <div class="trans-form">
          <label class="trans-field">
            <span>{t('u.versification')}</span>
            <select class="user-input" data-trans-mapping></select>
          </label>
          <label class="trans-field">
            <span>{t('u.name')}</span>
            <input type="text" class="user-input" data-trans-name placeholder={t('u.transNamePh')} />
          </label>
          <div class="trans-file-row">
            <label class="user-btn-ghost">
              {t('u.chooseFile')}
              <input type="file" accept=".txt,.text,text/plain" data-trans-file hidden />
            </label>
            <span class="user-note" data-trans-filename></span>
          </div>
          <textarea class="user-input trans-textarea" data-trans-text rows={6} placeholder={t('u.transPastePh')}></textarea>
          <div class="offline-actions">
            <button type="button" class="user-btn" data-trans-parse>{t('u.analyseText')}</button>
            <button type="button" class="user-btn" data-trans-import hidden>{t('u.import')}</button>
          </div>
          <div data-trans-result hidden></div>
          <div class="offline-progress" data-trans-progress hidden>
            <div class="offline-progress-bar"><div class="offline-progress-fill" data-trans-fill></div></div>
          </div>
        </div>
      </section>
      <noscript>
        <p class="user-note">{t('u.uploadNeedsJs')}</p>
      </noscript>
    </UserPage>,
  );
});

export default r;
