// Pages of the reader's own (the list of verses is in mine.tsx): the reading map,
// the reading plans, the manuscripts, settings, offline and editions. What the
// reader has kept is in the browser (localStorage/IndexedDB) and, with
// FLOGVIT.plus, synced; the server shows the synced copy and user.js the browser's.

import { Hono } from 'hono';
import type { AppEnv, SessionUser } from '../../lib/session.ts';
import { ACCOUNT_URL, loginUrlHere } from '../../lib/session.ts';
import { Layout } from '../../views/layout.tsx';
import { Breadcrumbs } from '../../views/breadcrumbs.tsx';
import type { Child } from 'hono/jsx';
import { mostIn, PAGE_BOOK } from '../../lib/covers.ts';
import { planRows, type PlanRow } from '../../lib/study-lists.ts';
import { banded, CoverArt, Covers } from '../../views/cover.tsx';
import { bookName, booksData, getBookInfoById } from '../../lib/books-data.ts';
import { getUserItems, getReadingProgress } from '../../lib/user-data.ts';
import { summarizeProgress, fullHeat, nextUnread, planCoverage, type PlanCoverage } from '../../lib/reading-map.ts';
import {
  defaultBibleForLanguage, editionLang, getBibleEditions, getVerse, offlineEditions, getAllReadingPlansList, getReadingPlanById, getReadingPlanChapterSets,
} from '../../lib/bible.ts';
import { editionLabel } from '../../lib/edition-label.ts';
import { editionGroups, OWN_NAMES, type EditionGroup } from '../../lib/edition-groups.ts';
import { selectableMappings } from '../../lib/verse-mapper.ts';
import { getCommentaryWorks } from '../../lib/commentary-data.ts';
import { layoutProps, makeT, tCtx, tFor, type Locale, type MessageKey, type Translator, lhref } from '../../lib/i18n.ts';
import { originalScriptLang } from '../../lib/lang.ts';
import { toUrlSlug } from '../../lib/url-utils.ts';
import { verseRefBook, verseRefLabel, verseRefMarks } from '../../lib/verse-ref-label.ts';
import { DrillRow, FELLES_CSS, LinkRow, Section } from '../../views/felles.tsx';
import { Icon } from '../../views/icons.tsx';
import { Mine } from '../../views/mine.tsx';
import { verseUrl } from '../../views/verse-display.tsx';

const r = new Hono<AppEnv>();

// The frame of the settings, offline and editions pages. One with a book has its band.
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

/** Today's reading in the plan the reader follows. user.js fills it in and shows it. */
function Today() {
  const t = tCtx();
  return (
    <section class="pl-today" data-plan-today hidden>
      <h2 class="pl-day" data-plan-day></h2>
      <p class="pl-what" data-plan-what></p>
      <div class="mv-meter" aria-hidden="true"><span data-plan-meter></span></div>
      <div class="pl-do">
        <a class="fl-action is-main" data-plan-read>{t('ms.read')}</a>
        <button type="button" class="fl-action" data-plan-done>{t('rd.markRead')}</button>
      </div>
      <a class="fl-link" data-plan-all>{t('plan.showDays')}</a>
    </section>
  );
}

r.get('/leseplan', async (c) => {
  const t = tFor(c);
  const plans = await getAllReadingPlansList();
  const covered = await plansCovered(c.var.user);
  const about = new Map((await planRows()).map((p) => [p.id, p]));
  let from = 0;
  const groups = PLAN_GROUPS.map(({ name, to }) => {
    const rows = plans.filter((p) => p.days >= from && p.days < to);
    from = to;
    return { name: t(name), rows };
  }).filter((g) => g.rows.length > 0);

  return c.html(
    <Layout {...layoutProps(c)} wide
      {...banded({ book: PAGE_BOOK.plans, title: t('home.readingPlans'), sub: t('plan.count', { n: plans.length }) })}
      title={`${t('home.readingPlans')} — FLOGVIT.bible`} description={t('my.out.plans')}
      styles={[FELLES_CSS, 'mine.css']} scripts={['user.js']}>
      <div class="mv-page fl-page" data-user-page="readingplan">
        <Today />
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

interface PlanDay { day: number; chapters?: { bookId: number; chapter: number }[] }

/** The chapters of a day, put together where they follow on: «Joh 13–14». */
function chapterRuns(chapters: { bookId: number; chapter: number }[]) {
  const runs: { bookId: number; from: number; to: number }[] = [];
  for (const ch of chapters) {
    const last = runs.at(-1);
    if (last && last.bookId === ch.bookId && last.to + 1 === ch.chapter) last.to = ch.chapter;
    else runs.push({ bookId: ch.bookId, from: ch.chapter, to: ch.chapter });
  }
  return runs;
}

r.get('/leseplan/:planId', async (c) => {
  const t = tFor(c);
  const plan = await getReadingPlanById(c.req.param('planId'));
  if (!plan) return c.notFound();
  const cover = (await plansCovered(c.var.user)).get(plan.id);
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
      <div class="mv-page" data-user-page="readingplan" data-plan-id={plan.id} data-plan-days={plan.days} data-plan-name={plan.name}>
        {plan.description && <p class="mv-lead">{plan.description}</p>}
        {cover?.read ? <p class="mv-under">{t('plan.readOfTotal', { read: cover.read, total: cover.total })}</p> : null}
        <Today />
        <div data-plan-start hidden>
          <button type="button" class="fl-action is-main pl-start">{t('plan.start')}</button>
          <p class="mv-under" data-plan-pause hidden></p>
        </div>
        <ol class="pl-days">
          {(plan.readings as PlanDay[]).map((d) => (
            <li data-day={d.day}>
              <span class="pl-nr">{t('is.offlineDay', { n: d.day })}</span>
              <span class="pl-chapters">
                {chapterRuns(d.chapters ?? []).map((run) => {
                  const book = getBookInfoById(run.bookId);
                  return book && (
                    <a href={lhref(verseUrl(book.short_name, run.from))}>
                      {`${bookName(book)} ${run.from}${run.to > run.from ? `–${run.to}` : ''}`}
                    </a>
                  );
                })}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Layout>,
  );
});

// ---------- /manuskripter ----------
interface DevotionalItem { id: string; slug: string; title?: string; type?: string; updatedAt: number }

r.get('/manuskripter', async (c) => {
  const t = tFor(c);
  const user = c.var.user;
  const devs = user?.plus ? (await getUserItems<DevotionalItem>(user.id, 'devotionals')).sort((a, b) => b.updatedAt - a.updatedAt) : [];
  return c.html(
    <Layout {...layoutProps(c)} wide {...banded({ book: PAGE_BOOK.manuscripts, title: t('nav.manuscripts') })}
      title={`${t('nav.manuscripts')} — FLOGVIT.bible`} description={t('my.out.manuscripts')}
      styles={[FELLES_CSS, 'mine.css']} scripts={['user.js']}>
      <Mine user={user}>
        <p><a href={lhref('/manuskripter/ny')} class="fl-action is-main">{t('u.newManuscript')}</a></p>
        <div data-user-page="devotionals">
          <div class="fl-list" data-list>
            {devs.map((d) => <LinkRow path={`/manuskripter/${d.slug}`} name={d.title || t('is.untitled')} />)}
          </div>
          <p class="mv-empty" data-empty hidden={devs.length > 0}>{t('u.noManuscripts')}</p>
        </div>
      </Mine>
    </Layout>,
  );
});

/** The books as user.js needs them to read a reference in a manuscript, and to write one. */
const manuscriptBooks = () =>
  JSON.stringify(booksData.map((b) => [b.short_name.toLowerCase(), b.id, bookName(b), verseRefBook(b.id), verseRefBook(b.id, 'nb')]));

// Writing and reading (#351): one at a time on a phone, side by side on a wide screen.
function DevotionalEditor(props: { slug?: string; user: SessionUser | null; locale: Locale; path: string }) {
  const t = makeT(props.locale);
  // `noindex`: editoren er en TOM skriveflate bak innlogging — aldri svaret på
  // et søk — og `/manuskripter/ny?vers=…` er dessuten én adresse per vers
  // (#60). Ingen av dem har noe i en indeks å gjøre.
  return (
    <Layout locale={props.locale} path={props.path} noindex title={`${t('u.editManuscript')} — FLOGVIT.bible`} description={t('u.manuscriptMeta')}
      styles={[FELLES_CSS, 'mine.css']} scripts={['user.js']}>
      <Mine user={props.user} wide>
        <h1 class="sr-only">{props.slug ? t('u.editManuscript') : t('u.newManuscript')}</h1>
        <div class="ms" data-user-page="devotional-editor" data-slug={props.slug || ''} data-books={manuscriptBooks()}
          data-marks={JSON.stringify(verseRefMarks())} data-show="write">
          <div class="ms-bar">
            <a class="fl-link" href={lhref('/manuskripter')}>
              <Icon name="back" size={16} /> {t('nav.manuscripts')}
            </a>
            <div class="ms-tabs" role="group" aria-label={t('fl.show')}>
              <button type="button" data-ms-show="write" aria-pressed="true">{t('ms.write')}</button>
              <button type="button" data-ms-show="read" aria-pressed="false">{t('ms.read')}</button>
            </div>
          </div>
          <input type="text" data-editor-title placeholder={t('u.titleLabel')} class="ms-title" aria-label={t('u.titleLabel')} />
          <div class="ms-split">
            <textarea data-editor-content class="ms-text" placeholder={t('u.writeHerePh')} aria-label={t('u.contentLabel')}></textarea>
            <div class="ms-preview devotional-article" data-editor-preview></div>
          </div>
          <div class="ms-foot" data-ms-foot>
            <button type="button" class="fl-action is-main" data-ms-insert>{t('ms.insert')}</button>
            <span class="mv-under" data-ms-saved role="status"></span>
            <button type="button" class="fl-action" data-editor-save>{t('ms.done')}</button>
          </div>
          <form class="ms-verse" data-ms-verse hidden>
            <div class="ms-verse-field">
              <input type="text" class="mv-field" data-ms-ref autocomplete="off" aria-label={t('ms.insert')}
                placeholder={t('ms.refPh', { ref: verseRefLabel(43, 3, 16) })} />
              <button type="button" class="fl-sheet-close" data-ms-close aria-label={t('common.close')}>✕</button>
            </div>
            <div data-ms-found aria-live="polite"></div>
          </form>
        </div>
      </Mine>
    </Layout>
  );
}
r.get('/manuskripter/ny', (c) => c.html(<DevotionalEditor {...layoutProps(c)} user={c.var.user} />));
r.get('/manuskripter/:slug/rediger', (c) => c.html(<DevotionalEditor {...layoutProps(c)} user={c.var.user} slug={c.req.param('slug')} />));
r.get('/manuskripter/:slug', (c) => {
  const t = tFor(c);
  return c.html(
    <Layout {...layoutProps(c)} wide book={PAGE_BOOK.manuscripts} title={`${t('nav.manuscripts')} — FLOGVIT.bible`} description={t('u.manuscriptOne')} styles={[FELLES_CSS, 'user.css', 'mine.css']} scripts={['user.js']}>
      <div class="mv-page">
        <a class="fl-link" href={lhref('/manuskripter')}>
          <Icon name="back" size={16} /> {t('nav.manuscripts')}
        </a>
        <div data-user-page="devotional-view" data-slug={c.req.param('slug')} data-books={manuscriptBooks()} data-marks={JSON.stringify(verseRefMarks())}>
          <article class="devotional-article" data-article></article>
          <p class="mv-empty" data-empty hidden>{t('u.manuscriptNotFound')}</p>
        </div>
      </div>
    </Layout>,
  );
});

// ---------- /innstillinger ----------
//
// Every row shows what applies (#353). A choice of one is a `<select>`, which
// says its value itself; switches stand together inside a row that says how many
// are on (user.js). The switches show their saved state only with JavaScript,
// where the settings are.

/** What the switches turn on and off, by where the reader meets it. */
const SWITCHES: { id: string; title: MessageKey; keys: { key: string; label: MessageKey }[] }[] = [
  {
    id: 'reading',
    title: 'set.onReading',
    keys: ['showBookSummary', 'showChapterSummary', 'showChapterContext', 'showChapterInsights', 'showImportantWords', 'showTimeline', 'showParallels', 'showVerseFootnotes']
      .map((key) => ({ key, label: `set.${key}` as MessageKey })),
  },
  {
    id: 'verse',
    title: 'set.onVerse',
    keys: ['showVerseDetails', 'showOriginalText', 'copyVerseNumbers'].map((key) => ({ key, label: `set.${key}` as MessageKey })),
  },
  {
    id: 'front',
    title: 'set.onFront',
    keys: [
      { key: 'showDailyVerse', label: 'home.verseOfDay' },
      { key: 'showChurchYear', label: 'nav.days' },
      { key: 'showContinueReading', label: 'set.showContinueReading' },
    ],
  },
  {
    id: 'search',
    title: 'set.onSearch',
    keys: [
      { key: 'searchResultTypes.stories', label: 'nav.stories' },
      { key: 'searchResultTypes.themes', label: 'nav.themes' },
      { key: 'searchResultTypes.persons', label: 'nav.persons' },
      { key: 'searchResultTypes.prophecies', label: 'nav.prophecies' },
      { key: 'searchResultTypes.timeline', label: 'nav.timeline' },
      { key: 'searchResultTypes.parallels', label: 'nav.parallels' },
      { key: 'searchResultTypes.plans', label: 'set.type.plans' },
      { key: 'searchResultTypes.words', label: 'set.type.words' },
      { key: 'searchResultTypes.commentary', label: 'set.type.commentary' },
      { key: 'searchResultTypes.numberSymbolism', label: 'nav.numbers' },
      { key: 'searchResultTypes.days', label: 'nav.days' },
    ],
  },
];

function Switch({ setting, children }: { setting: string; children: Child }) {
  return (
    <label class="set-switch">
      <span>{children}</span>
      <input type="checkbox" role="switch" data-setting={setting} checked />
    </label>
  );
}

/** A choice of one: its name, and the value that applies below it. */
function Choice({ setting, label, names, children }: { setting: string; label: string; names?: boolean; children: Child }) {
  return (
    <label class="set-choice">
      <span class="set-label">{label}</span>
      <select data-setting={setting} data-proper-names={names || undefined}>{children}</select>
    </label>
  );
}

function EditionOptions({ groups }: { groups: EditionGroup[] }) {
  return (
    <>
      {groups.map((g) => (
        <optgroup label={g.name}>
          {g.editions.map((e) => (
            <option value={e.id} lang={originalScriptLang(editionLabel(e))}>{editionLabel(e)}</option>
          ))}
        </optgroup>
      ))}
    </>
  );
}

r.get('/innstillinger', async (c) => {
  const t = tFor(c);
  const user = c.var.user;
  const mappings = selectableMappings();
  // The source texts are chosen as the second text, not as the text.
  const readable = (await getBibleEditions()).filter((e) => e.philosophy !== 'source_text');
  const groups = editionGroups(readable, layoutProps(c).locale, t);
  const works = await getCommentaryWorks();
  // A line of the Bible, so the reader sees the size that is chosen.
  const edition = await defaultBibleForLanguage();
  const sample = await getVerse(43, 3, 16, edition);
  return c.html(
    <UserPage {...layoutProps(c)} title={t('chrome.settings')} crumb={t('chrome.settings')} heading={t('chrome.settings')} page="settings" styles={[FELLES_CSS, 'settings.css']}>
      <form data-settings-form class="fl-drills">
        {/* Global family setting (portal/PREFS.md): chrome.js shows it and keeps it. */}
        <div class="set-row">
          <span class="set-label">{t('u.theme')}</span>
          <span class="set-segment" id="fv-theme" role="group" aria-label={t('u.theme')}>
            <button type="button" class="fvmenu-segBtn" data-theme="system">{t('u.themeSystem')}</button>
            <button type="button" class="fvmenu-segBtn" data-theme="light">{t('u.themeLight')}</button>
            <button type="button" class="fvmenu-segBtn" data-theme="dark">{t('u.themeDark')}</button>
          </span>
        </div>
        <div class="set-row" role="radiogroup" aria-labelledby="set-size">
          <span class="set-label" id="set-size">{t('u.fontSize')}</span>
          <span class="set-segment">
            {(['small', 'medium', 'large'] as const).map((size) => (
              <label>
                <input type="radio" name="fontSize" value={size} data-setting="fontSize" checked={size === 'medium'} />
                <span>{t(`u.${size}`)}</span>
              </label>
            ))}
          </span>
        </div>

        {sample && <p class="set-sample" lang={await editionLang(edition)}>{sample.text}</p>}

        <h2 class="set-title">{t('set.bibleText')}</h2>
        <Choice setting="bible" label={t('u.bibleEdition')} names>
          {/* No choice: the interface language decides (#182). */}
          <option value="">{t('u.editionFollowsLanguage')}</option>
          <EditionOptions groups={groups} />
        </Choice>
        <Choice setting="secondaryBible" label={t('set.second')} names>
          <option value="">{t('common.none')}</option>
          <option value="original">{t('u.originalText')}</option>
          <EditionOptions groups={groups} />
        </Choice>
        <Choice setting="layoutMode" label={t('u.display')}>
          <option value="normal">{t('u.normal')}</option>
          <option value="reading">{t('u.readingMode')}</option>
          <option value="panel">{t('u.panelMode')}</option>
        </Choice>
        {mappings.length > 0 && (
          <Choice setting="verseMapping" label={t('u.versification')} names>
            {/* Empty follows the edition; without it the first in the alphabet stood as the reader's choice (#27). */}
            <option value="">{t('u.followsEdition')}</option>
            {mappings.map((m) => (
              <option value={m.id}>{m.displayName}</option>
            ))}
          </Choice>
        )}
        <Choice setting="readTracking" label={t('nav.readingMap')}>
          <option value="suggest">{t('u.readTrackingSuggest')}</option>
          <option value="auto">{t('u.readTrackingAuto')}</option>
          <option value="manual">{t('u.readTrackingManual')}</option>
        </Choice>
        <DrillRow id="editions" title={t('set.inPicker')} line={t('set.allOn')}>
          <div data-bible-visibility>
            {groups.map((g) => (
              <details class="set-language" open={g.own}>
                <summary>{g.name} <span class="fl-drill-count">{g.editions.length}</span></summary>
                {g.editions.map((e) => (
                  <label class="set-switch">
                    <span data-proper-names lang={originalScriptLang(editionLabel(e))}>{editionLabel(e)}</span>
                    <input type="checkbox" role="switch" data-edition-shown={e.id} checked />
                  </label>
                ))}
              </details>
            ))}
          </div>
        </DrillRow>

        <h2 class="set-title">{t('set.shown')}</h2>
        {SWITCHES.map((group) => (
          <DrillRow id={`set-${group.id}`} title={t(group.title)} line={t('set.allOn')}>
            {group.keys.map(({ key, label }) => (
              <Switch setting={key}>{t(label)}</Switch>
            ))}
            {/* One switch per commentary (#286), read from the database: a new work needs no code. */}
            {group.id === 'reading' &&
              works.map((w) => (
                <Switch setting={`commentaries.${w.id}`}>
                  <span lang={w.title === w.sourceTitle ? w.sourceLanguage : undefined} data-proper-names={w.title === w.sourceTitle || undefined}>
                    {w.title}
                  </span>
                </Switch>
              ))}
          </DrillRow>
        ))}

        <h2 class="set-title">{t('u.yourData')}</h2>
        <button type="button" class="set-action" data-export-data>{t('set.export')}</button>
        <label class="set-action">
          {t('set.import')}
          <input type="file" class="sr-only" accept="application/json,.json" data-import-data />
        </label>
        <p class="set-note" data-data-status role="status"></p>
        {user?.plus ? (
          <p class="set-note">
            {t('u.syncOn')} <a href={ACCOUNT_URL}>{t('u.manageAccount')}</a>
          </p>
        ) : user ? (
          <p class="set-note">
            {t('set.thisBrowser')} {t('my.out.plus')} <a href="https://flogvit.com/plus/">{t('plus.readAbout')}</a>
          </p>
        ) : (
          <p class="set-note">
            {t('set.thisBrowser')} <a href={loginUrlHere()}>{t('chrome.login')}</a>
          </p>
        )}
      </form>
    </UserPage>,
  );
});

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
