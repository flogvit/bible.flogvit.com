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
import { bookName, booksData, getBookInfoById } from '../../lib/books-data.ts';
import { getUserItems, getReadingProgress } from '../../lib/user-data.ts';
import { summarizeProgress, fullHeat, nextUnread, planCoverage, type PlanCoverage } from '../../lib/reading-map.ts';
import {
  getBibleEditions, offlineEditions, getAllReadingPlansList, getReadingPlanById, getReadingPlanChapterSets, type BibleEdition,
} from '../../lib/bible.ts';
import { editionLabel } from '../../lib/edition-label.ts';
import { getAvailableMappings } from '../../lib/verse-mapper.ts';
import { getCommentaryWorks } from '../../lib/commentary-data.ts';
import { layoutProps, makeT, tCtx, tFor, type Locale, type MessageKey, lhref } from '../../lib/i18n.ts';
import { originalScriptLang } from '../../lib/lang.ts';
import { toUrlSlug } from '../../lib/url-utils.ts';
import { verseRefBook, verseRefLabel, verseRefMarks } from '../../lib/verse-ref-label.ts';
import { FELLES_CSS, LinkRow, Section } from '../../views/felles.tsx';
import { Icon } from '../../views/icons.tsx';
import { Mine } from '../../views/mine.tsx';
import { verseUrl } from '../../views/verse-display.tsx';

const r = new Hono<AppEnv>();

// The frame of the settings, offline and editions pages.
function UserPage(props: {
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
      styles={['user.css', ...(props.styles ?? [])]}
      scripts={['user.js', ...(props.scripts ?? [])]}
    >
      <div class="user-main">
        <div class={props.wide ? 'container' : 'reading-container'}>
          <Breadcrumbs items={[{ label: props.crumb }]} />
          <h1>{props.heading}</h1>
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
r.get('/lesekart', async (c) => {
  const t = tFor(c);
  const user = c.var.user;
  const progress = user?.plus ? await getReadingProgress(user.id) : [];
  const summary = summarizeProgress(progress);
  // The plans are 680 kB of JSON: they are read only when there is something to hold them against.
  const next = progress.length > 0 ? nextUnread(progress, await getReadingPlanChapterSets()) : null;
  const nextBook = next && getBookInfoById(next.bookId);
  const testaments = [
    { name: t('st.nt'), books: fullHeat(progress).filter((b) => b.testament === 'NT') },
    { name: t('st.ot'), books: fullHeat(progress).filter((b) => b.testament === 'OT') },
  ];

  return c.html(
    <Layout {...layoutProps(c)} title={`${t('nav.readingMap')} — FLOGVIT.bible`} description={t('my.out.map')}
      styles={[FELLES_CSS, 'mine.css']} scripts={['user.js']}>
      <Mine user={user}>
        <h1>{t('nav.readingMap')}</h1>
        <p class="rm-sum">
          <strong data-stat-chapters>{summary.chaptersRead}</strong> {t('map.readOf', { n: summary.totalChapters })}
        </p>
        <div class="mv-meter" aria-hidden="true"><span data-map-meter style={`width:${summary.percent.toFixed(2)}%`}></span></div>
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
                      <a class="rm-book" href={`#rm-${b.bookId}`} data-map-book={b.bookId}
                        aria-label={t('map.bookAria', { book: b.name, n: read, total: b.chapters.length })}>
                        <span class="rm-book-name">{verseRefBook(b.bookId)}</span>
                        <span class="rm-book-bar"><span style={`width:${(read / b.chapters.length) * 100}%`}></span></span>
                      </a>
                      <section class="rm-open" id={`rm-${b.bookId}`} aria-label={b.name}>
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
  let from = 0;
  const groups = PLAN_GROUPS.map(({ name, to }) => {
    const rows = plans.filter((p) => p.days >= from && p.days < to);
    from = to;
    return { name: t(name), rows };
  }).filter((g) => g.rows.length > 0);

  return c.html(
    <Layout {...layoutProps(c)} title={`${t('home.readingPlans')} — FLOGVIT.bible`} description={t('my.out.plans')}
      styles={[FELLES_CSS, 'mine.css']} scripts={['user.js']}>
      <div class="mv-page" data-user-page="readingplan">
        <h1>{t('home.readingPlans')}</h1>
        <Today />
        {groups.map((g) => (
          <Section title={g.name}>
            <div class="fl-list">
              {g.rows.map((p) => {
                const cover = covered.get(p.id);
                return (
                  <LinkRow path={`/leseplan/${p.id}`} name={p.name} end={t('u.planDays', { n: p.days })}
                    line={cover?.read ? t('plan.readOfTotal', { read: cover.read, total: cover.total }) : undefined} />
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
    <Layout {...layoutProps(c)} title={`${plan.name} — FLOGVIT.bible`} description={plan.description || plan.name}
      styles={[FELLES_CSS, 'mine.css']} scripts={['user.js']}>
      <div class="mv-page" data-user-page="readingplan" data-plan-id={plan.id} data-plan-days={plan.days} data-plan-name={plan.name}>
        <a class="fl-link" href={lhref('/leseplan')}>
          <Icon name="back" size={16} /> {t('home.readingPlans')}
        </a>
        <h1>{plan.name}</h1>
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
    <Layout {...layoutProps(c)} title={`${t('nav.manuscripts')} — FLOGVIT.bible`} description={t('my.out.manuscripts')}
      styles={[FELLES_CSS, 'mine.css']} scripts={['user.js']}>
      <Mine user={user}>
        <h1>{t('nav.manuscripts')}</h1>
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
    <Layout {...layoutProps(c)} title={`${t('nav.manuscripts')} — FLOGVIT.bible`} description={t('u.manuscriptOne')} styles={[FELLES_CSS, 'user.css', 'mine.css']} scripts={['user.js']}>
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
const TOGGLE_KEYS = [
  'showBookSummary', 'showChapterSummary', 'showChapterContext', 'showChapterInsights',
  'showImportantWords', 'showVerseDetails', 'showWord4Word', 'showOriginalText',
  'showTimeline', 'showParallels', 'showDailyVerse', 'showTodaysDay', 'showReadingTexts',
  'showVerseFootnotes', 'copyVerseNumbers', 'showContinueReading',
] as const;

// Søkeresultat-typer (GitHub #2) — samme nøkler som gamle appen
// (bible-settings.searchResultTypes.*, default på).
// Etikettene gjenbruker nav-nøklene der de finnes — samme ord i menyen og i
// innstillingene skal ikke oversettes to steder.
const SEARCH_TYPE_TOGGLES: { key: string; label: MessageKey }[] = [
  { key: 'stories', label: 'nav.stories' },
  { key: 'themes', label: 'nav.themes' },
  { key: 'persons', label: 'nav.persons' },
  { key: 'prophecies', label: 'nav.prophecies' },
  { key: 'timeline', label: 'nav.timeline' },
  { key: 'parallels', label: 'nav.parallels' },
  { key: 'plans', label: 'set.type.plans' },
  { key: 'words', label: 'set.type.words' },
  { key: 'commentary', label: 'set.type.commentary' },
  { key: 'numberSymbolism', label: 'nav.numbers' },
  { key: 'days', label: 'nav.days' },
];
r.get('/innstillinger', async (c) => {
  const t = tFor(c);
  const user = c.var.user;
  const mappings = getAvailableMappings();
  // Bare lesbare utgaver hører hjemme i «bibeloversettelse» — grunntekstene
  // (SBLGNT, Tanach) velges som UNDERTEKST, ikke som hovedtekst, og ligger
  // allerede der som «Grunntekst».
  const readable = (await getBibleEditions()).filter((e) => e.philosophy !== 'source_text');
  const commentaryWorks = await getCommentaryWorks();
  return c.html(
    <UserPage {...layoutProps(c)} title={t('chrome.settings')} crumb={t('chrome.settings')} heading={t('chrome.settings')} page="settings" intro={t('set.intro')}>
      <form data-settings-form class="settings-form">
        <fieldset class="settings-group">
          <legend>{t('settings.appearance')}</legend>
          {/* Global familie-pref (portal/PREFS.md). chrome.js speiler verdien
              og persisterer til cookie + konto — samme #fv-theme som før,
              flyttet hit fra FLOGVIT-menyen. */}
          <label class="settings-row">
            <span>{t('u.theme')}</span>
            <span class="fvmenu-seg" id="fv-theme" role="group" aria-label={t('u.theme')}>
              <button type="button" class="fvmenu-segBtn" data-theme="system" aria-pressed="false">
                {t('u.themeSystem')}
              </button>
              <button type="button" class="fvmenu-segBtn" data-theme="light" aria-pressed="false">
                {t('u.themeLight')}
              </button>
              <button type="button" class="fvmenu-segBtn" data-theme="dark" aria-pressed="false">
                {t('u.themeDark')}
              </button>
            </span>
          </label>
        </fieldset>
        <fieldset class="settings-group">
          <legend>{t('u.accountSync')}</legend>
          {user ? (
            user.plus ? (
              <>
                <p class="settings-account">
                  {t('u.loggedInAs', { name: user.displayName || user.email })} (FLOGVIT.plus).{' '}
                  <a href={ACCOUNT_URL}>{t('u.manageAccount')}</a>
                </p>
                <p class="settings-sync" data-sync-status>
                  {t('u.syncOn')}
                </p>
              </>
            ) : (
              <>
                <p class="settings-account">
                  {t('u.loggedInAs', { name: user.displayName || user.email })}.{' '}
                  <a href={ACCOUNT_URL}>{t('u.manageAccount')}</a>
                </p>
                <p class="settings-sync">
                  {t('u.rememberPlus')} <a href="https://flogvit.com/plus/">FLOGVIT.plus</a>.
                </p>
              </>
            )
          ) : (
            <p class="settings-account">
              {t('u.notLoggedIn')}{' '}
              <a href={loginUrlHere()}>FLOGVIT-konto</a> {t('u.accountWith')}{' '}
              <a href="https://flogvit.com/plus/">FLOGVIT.plus</a>.
            </p>
          )}
        </fieldset>
        <fieldset class="settings-group">
          <legend>{t('u.text')}</legend>
          <label class="settings-row">
            <span>{t('u.fontSize')}</span>
            <select data-setting="fontSize" class="user-input">
              <option value="small">{t('u.small')}</option>
              <option value="medium" selected>{t('u.medium')}</option>
              <option value="large">{t('u.large')}</option>
            </select>
          </label>
        </fieldset>
        <fieldset class="settings-group">
          <legend>{t('u.readTracking')}</legend>
          <label class="settings-row">
            <span>{t('u.readTrackingMode')}</span>
            <select data-setting="readTracking" class="user-input">
              <option value="suggest">{t('u.readTrackingSuggest')}</option>
              <option value="auto">{t('u.readTrackingAuto')}</option>
              <option value="manual">{t('u.readTrackingManual')}</option>
            </select>
          </label>
          <p class="settings-hint">{t('u.readTrackingHint')}</p>
        </fieldset>
        <fieldset class="settings-group">
          <legend>{t('u.translationAndNumbering')}</legend>
          {/* Utgavene kommer fra bible_editions, ikke fra en liste her (#28).
              Hardkodet osnb/osnn betydde at OSEN aldri dukket opp — og at
              enhver ny oversettelse ville krevd en kodeendring, stikk i strid
              med hele poenget med tabellen. */}
          <label class="settings-row">
            <span>{t('u.bibleEdition')}</span>
            <select data-setting="bible" class="user-input" data-proper-names>
              {/* No choice: the interface language decides (#182). */}
              <option value="">{t('u.editionFollowsLanguage')}</option>
              {readable.map((e) => (
                <option value={e.id} lang={originalScriptLang(editionLabel(e))}>{editionLabel(e)}</option>
              ))}
            </select>
          </label>
          <label class="settings-row">
            <span>{t('u.secondaryText')}</span>
            <select data-setting="secondaryBible" class="user-input" data-proper-names>
              <option value="">{t('common.none')}</option>
              <option value="original">{t('u.originalText')}</option>
              {readable.map((e) => (
                <option value={e.id} lang={originalScriptLang(editionLabel(e))}>{editionLabel(e)}</option>
              ))}
            </select>
          </label>
          {mappings.length > 0 && (
            <label class="settings-row">
              <span>{t('u.versification')}</span>
              {/* Uten en standardoppføring vant den ALFABETISK første, så
                  «aceh» sto som brukerens valg — og ble skrevet inn i
                  innstillingene ved første lagring på siden (#27).
                  Versnummerering er en overstyring, ikke et valg de fleste
                  skal ta, så tom verdi = følg utgaven. */}
              <select data-setting="verseMapping" class="user-input" data-proper-names>
                <option value="">{t('u.followsEdition')}</option>
                {mappings.map((m) => (
                  <option value={m.id}>{m.displayName}</option>
                ))}
              </select>
            </label>
          )}
          <p class="user-note">
            {t('u.textDefaults')}
          </p>
        </fieldset>
        <fieldset class="settings-group">
          <legend>{t('nav.translations')}</legend>
          <p class="user-note">
            {t('u.bibleVisibility')} <a href={lhref('/oversettelser')}>{t('nav.translations')}</a>-siden.
          </p>
          <div data-bible-visibility>
            <p class="user-note">{t('common.loading')}</p>
          </div>
        </fieldset>
        <fieldset class="settings-group">
          <legend>{t('u.display')}</legend>
          <label class="settings-row">
            <span>{t('u.defaultView')}</span>
            <select data-setting="layoutMode" class="user-input">
              <option value="normal">{t('u.normal')}</option>
              <option value="reading">{t('u.readingMode')}</option>
              <option value="panel">{t('u.panelMode')}</option>
            </select>
          </label>
          {/* Løkkevariabelen het `t` og skygget oversetteren — derfor kunne
              etikettene aldri ha vært annet enn hardkodet her (#22). */}
          {TOGGLE_KEYS.map((key) => (
            <label class="settings-toggle">
              <input type="checkbox" data-setting={key} />
              <span>{t(`set.${key}`)}</span>
            </label>
          ))}
        </fieldset>
        {/* Én bryter per kommentarverk siden har (#286), lest fra basen: et
            nytt verk får sin bryter uten kode. `commentaries.<id>`, på som
            standard; user.js leser startverdien med `commentaryOn`. */}
        {commentaryWorks.length > 0 && (
          <fieldset class="settings-group" data-commentary-settings>
            <legend>{t('set.type.commentary')}</legend>
            <p class="user-note">{t('set.commentariesHelp')}</p>
            {commentaryWorks.map((w) => (
              <label class="settings-toggle">
                <input type="checkbox" data-setting={`commentaries.${w.id}`} />
                <span lang={w.title === w.sourceTitle ? w.sourceLanguage : undefined} data-proper-names={w.title === w.sourceTitle || undefined}>
                  {w.title}
                </span>
              </label>
            ))}
          </fieldset>
        )}
        <fieldset class="settings-group">
          <legend>{t('u.searchResults')}</legend>
          <p class="user-note">{t('set.searchTypesHelp')}</p>
          {SEARCH_TYPE_TOGGLES.map((type) => (
            <label class="settings-toggle">
              <input type="checkbox" data-setting={`searchResultTypes.${type.key}`} />
              <span>{t(type.label)}</span>
            </label>
          ))}
        </fieldset>
        <fieldset class="settings-group">
          <legend>{t('u.yourData')}</legend>
          <div class="settings-data-buttons">
            <button type="button" class="user-btn" data-export-data>
              {t('u.exportAll')}
            </button>
            <label class="user-btn-ghost settings-import-label">
              {t('u.importFromFile')}
              <input type="file" accept="application/json,.json" data-import-data hidden />
            </label>
          </div>
          <p class="user-note" data-data-status>
            {t('u.exportContains')}
          </p>
        </fieldset>
      </form>
    </UserPage>,
  );
});

// ---------- /offline ----------
r.get('/offline', async (c) => {
  const t = tFor(c);
  const editions = await offlineEditions();
  return c.html(
    <UserPage {...layoutProps(c)}
      title="Offline"
      crumb="Offline"
      heading={t('about.offline')}
      page="offline"
      intro={t('u.offlineIntro')}
      styles={['offline.css']}
      scripts={['offline.js']}
    >
      <section class="offline-section">
        <h2>Status</h2>
        <div data-offline-status class="offline-status">
          <p>{t('u.checkingStorage')}</p>
        </div>
      </section>

      <section class="offline-section">
        <h2>{t('u.download')}</h2>
        <div class="offline-download" data-offline-download>
          {/* Utgavene språket har, i språkets rekkefølge (#136). Sto som OSNB
              og OSNN hardkodet på alle åtte språk, så /en/offline kunne ikke
              laste ned OSEN. Den første er den lesesiden viser, og er valgt. */}
          {editions.map((e, i) => (
            <label class="settings-toggle">
              <input type="checkbox" data-dl-bible={e.id} checked={i === 0} /> <span data-proper-names lang={originalScriptLang(e.label)}>{e.label}</span>
            </label>
          ))}
          <div class="offline-actions">
            <button type="button" class="user-btn" data-dl-start>{t('u.downloadOffline')}</button>
            <button type="button" class="user-btn-ghost" data-dl-pause hidden>{t('u.pause')}</button>
          </div>
          <div class="offline-progress" data-dl-progress hidden>
            <div class="offline-progress-bar"><div class="offline-progress-fill" data-dl-fill></div></div>
            <p class="user-note" data-dl-text></p>
          </div>
        </div>
        <p class="user-note">{t('u.offlineNote')}</p>
      </section>

      <section class="offline-section">
        <h2>{t('u.downloadedContent')}</h2>
        <div data-offline-content>
          <p class="user-note">{t('common.loading')}</p>
        </div>
        <div class="offline-actions">
          <button type="button" class="user-btn-ghost" data-dl-clear>{t('u.deleteDownloaded')}</button>
        </div>
      </section>
      <noscript>
        <p class="user-note">{t('u.offlineNeedsJs')}</p>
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
  const editions = await getBibleEditions();

  return c.html(
    <UserPage {...layoutProps(c)}
      title={t('nav.translations')}
      crumb={t('nav.translations')}
      heading={t('nav.translations')}
      page="translations"
      intro={t('tr.intro')}
      styles={['translations.css']}
      scripts={['translations.js']}
    >
      <section class="trans-section">
        <h2>{t('u.builtIn')}</h2>
        <ul class="trans-builtin">
          {editions.map((e) => (
            <li>
              <a href={lhref(`/oversettelser/${e.id}`)}>
                <span lang={originalScriptLang(e.name_native)}>{e.name_native}</span>
                {e.abbreviation && e.abbreviation !== e.name_native ? ` (${e.abbreviation})` : ''}
              </a>
              {e.license_name ? <span class="trans-license"> {e.license_name}</span> : null}
            </li>
          ))}
        </ul>
      </section>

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
          <label class="settings-row">
            <span>{t('u.versification')}</span>
            <select class="user-input" data-trans-mapping></select>
          </label>
          <label class="settings-row">
            <span>{t('u.name')}</span>
            <input type="text" class="user-input" data-trans-name placeholder={t('u.transNamePh')} />
          </label>
          <div class="trans-file-row">
            <label class="user-btn-ghost settings-import-label">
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
