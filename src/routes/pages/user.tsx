// Brukersider: favoritter, emner, notater, lister, leseplan, manuskripter,
// innstillinger, offline, oversettelser. All brukerdata bor klient-side i
// localStorage/IndexedDB (samme nøkler som gamle appen — se user.js), så disse
// er SSR-skall + øyer. Leseplan-LISTA og innstillingsskjemaet rendres server-
// side der data finnes sentralt; resten fylles av user.js.
//
// TODO(#12): koble user.js til sync-klienten (push/pull mot /api/sync).
// TODO(#14): offline-nedlasting + service worker.

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { ACCOUNT_URL, loginUrlHere } from '../../lib/session.ts';
import { Layout } from '../../views/layout.tsx';
import { Breadcrumbs } from '../../views/breadcrumbs.tsx';
import type { Child } from 'hono/jsx';
import { bookNameByShort, booksData, bookName, getBookInfoBySlug } from '../../lib/books-data.ts';
// @ts-expect-error — delt klient-modul uten typer (formen bor ett sted, se #133)
import { parseVerseListRef } from '../../../public/js/verse-list.js';
// @ts-expect-error — delt klient-modul uten typer (se #91)
import { verseHash } from '../../../public/js/verse-hash.js';
import { getUserItems, getUserSingleton, getReadingProgress } from '../../lib/user-data.ts';
import { summarizeProgress, fullHeat, stalestBooks, suggestedPlans, planCoverage } from '../../lib/reading-map.ts';
import { getBibleEditions, offlineEditions, getFavoriteVerses, getVersesWithOriginal, getAllReadingPlansList, getReadingPlanChapterSets, type BibleEdition } from '../../lib/bible.ts';
import { getAvailableMappings } from '../../lib/verse-mapper.ts';
import { getCommentaryWorks } from '../../lib/commentary-data.ts';
import { layoutProps, makeT, tFor, tEnum, type Locale, type MessageKey, lhref } from '../../lib/i18n.ts';
import { tCtx } from '../../lib/i18n.ts';
import { originalScriptLang } from '../../lib/lang.ts';

const r = new Hono<AppEnv>();

// Felles skall for de localStorage-drevne sidene.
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

// ---------- /favoritter ----------
// Server-først (2026-07-22): for plus-brukere SSR-es innholdet fra sync_items;
// user.js re-rendrer identisk fra lokal kopi etter full sync.
interface FavoriteItem { bookId: number; chapter: number; verse: number; addedAt?: number }

r.get('/favoritter', async (c) => {
  const t = tFor(c);
  const user = c.var.user;
  let cards: { href: string; ref: string; text: string }[] = [];
  if (user?.plus) {
    const favs = await getUserItems<FavoriteItem>(user.id, 'favorites');
    const sorted = favs.sort((a, b) => (b.addedAt ?? 0) - (a.addedAt ?? 0));
    cards = (await getFavoriteVerses(sorted)).map((v) => ({
      href: `/${v.bookShortName.toLowerCase()}/${v.chapter}#v${v.verse}`,
      ref: `${bookNameByShort(v.bookShortName)} ${v.chapter}:${v.verse}`,
      text: v.text,
    }));
  }
  return c.html(
    <UserPage {...layoutProps(c)} title={t('nav.favorites')} crumb={t('nav.favorites')} heading={t('u.favVerses')} page="favorites" intro={t('u.favIntro')}>
      <div class="user-list" data-list>
        {cards.map((card) => (
          <a class="user-card" href={lhref(card.href)}>
            <span class="user-card-ref">{card.ref}</span>
            <p class="user-card-text">{card.text}</p>
          </a>
        ))}
      </div>
      <p class="user-empty" data-empty hidden={cards.length > 0}>{t('u.favEmpty')}</p>
    </UserPage>,
  );
});

// ---------- /emner ----------
interface TopicsData { topics?: { id: string; name: string }[]; verseTopics?: { topicId: string }[]; itemTopics?: { topicId: string }[] }

r.get('/emner', async (c) => {
  const t = tFor(c);
  const user = c.var.user;
  const data: TopicsData = (user?.plus ? await getUserSingleton<TopicsData>(user.id, 'topics') : null) ?? {};
  const topics = (data.topics ?? []).map((t) => ({
    name: t.name,
    count:
      (data.itemTopics ?? []).filter((it) => it.topicId === t.id).length +
      (data.verseTopics ?? []).filter((vt) => vt.topicId === t.id).length,
  }));
  return c.html(
    <UserPage {...layoutProps(c)} title={t('nav.topicsMine')} crumb={t('nav.topicsMine')} heading={t('nav.topicsMine')} page="topics" intro={t('u.topicsIntro')}>
      <div class="user-list" data-list>
        {topics.map((t) => (
          <div class="user-card">
            <span class="user-card-title">{t.name}</span>
            <span class="user-card-meta">{tCtx()('is.taggedCount', { n: t.count })}</span>
          </div>
        ))}
      </div>
      <p class="user-empty" data-empty hidden={topics.length > 0}>{t('u.noTopics')}</p>
    </UserPage>,
  );
});

// ---------- /notater ----------
interface NoteItem { id: string; bookId: number; chapter: number; verse: number; content: string; updatedAt: number }

r.get('/notater', async (c) => {
  const t = tFor(c);
  const user = c.var.user;
  const notes = user?.plus ? (await getUserItems<NoteItem>(user.id, 'notes')).sort((a, b) => b.updatedAt - a.updatedAt) : [];
  return c.html(
    <UserPage {...layoutProps(c)} title={t('nav.notes')} crumb={t('nav.notes')} heading={t('nav.notes')} page="notes" intro={t('u.notesIntro')}>
      <div class="user-list" data-list>
        {notes.map((n) => (
          <div class="user-card">
            <span class="user-card-ref">{`${n.bookId}-${n.chapter}-${n.verse}`}</span>
            <p class="user-card-text">{n.content}</p>
          </div>
        ))}
      </div>
      <p class="user-empty" data-empty hidden={notes.length > 0}>{t('u.noNotes')}</p>
    </UserPage>,
  );
});

// ---------- /lister ----------
interface VerseListItem { id: string; name: string; refs?: string[]; updatedAt: number }

r.get('/lister', async (c) => {
  const t = tFor(c);
  const user = c.var.user;
  const lists = user?.plus ? (await getUserItems<VerseListItem>(user.id, 'verseLists')).sort((a, b) => b.updatedAt - a.updatedAt) : [];
  return c.html(
    <UserPage {...layoutProps(c)} title={t('nav.verseLists')} crumb={t('nav.verseLists')} heading={t('nav.verseLists')} page="verselists" intro={t('u.listsIntro')}>
      <form class="user-create" data-create-list>
        <input type="text" name="name" placeholder={t('u.newListPh')} aria-label={t('u.listNameAria')} class="user-input" />
        <button type="submit" class="user-btn">{t('u.createList')}</button>
      </form>
      <div class="user-list" data-list>
        {lists.map((l) => (
          <a class="user-card" href={lhref(`/lister/${encodeURIComponent(l.id)}`)}>
            <span class="user-card-title">{l.name}</span>
            <span class="user-card-meta">{t('is.verseCount', { n: (l.refs ?? []).length })}</span>
          </a>
        ))}
      </div>
      <p class="user-empty" data-empty hidden={lists.length > 0}>{t('u.noLists')}</p>
    </UserPage>,
  );
});

/** Ett kort per adresse i lista: etikett, lenke til stedet, og versteksten. */
interface ListCard { href: string | null; label: string; text: string }

async function verseListCards(refs: readonly string[]): Promise<ListCard[]> {
  return Promise.all(
    refs.map(async (ref) => {
      const parsed: { slug: string; chapter: number; start: number; end: number } | null = parseVerseListRef(ref);
      const book = parsed && getBookInfoBySlug(parsed.slug);
      // En adresse vi ikke kan lese vises som den står, så den kan fjernes —
      // å kaste den stille ville tatt bort noe brukeren har lagt der.
      if (!parsed || !book) return { href: null, label: ref, text: '' };
      const nums = Array.from({ length: Math.min(parsed.end - parsed.start + 1, 200) }, (_, i) => parsed.start + i);
      const verses = await getVersesWithOriginal([{ bookId: book.id, chapter: parsed.chapter, verses: nums }]);
      const span = parsed.end > parsed.start ? `${parsed.start}-${parsed.end}` : `${parsed.start}`;
      return {
        href: `/${book.short_name.toLowerCase()}/${parsed.chapter}${verseHash(parsed.start, parsed.end)}`,
        label: `${bookName(book)} ${parsed.chapter}:${span}`,
        text: verses.map((v) => v.verse.text).join(' '),
      };
    }),
  );
}

// ---------- /lister/:id (#133) ----------
// Lista bor hos brukeren (sync_items for plus, localStorage på enheten). For en
// synket liste rendres versene her; user.js rendrer på nytt fra den lokale
// kopien, så en liste som ikke er synket ennå også vises. Boktabellen følger
// med på sida, ellers måtte øya slå opp alle 66 bøkene over nettet for å finne
// bok-id-en til `joh`. `noindex`: en privat liste er aldri svaret på et søk.
r.get('/lister/:id', async (c) => {
  const t = tFor(c);
  const user = c.var.user;
  const id = c.req.param('id');
  const list = user?.plus
    ? (await getUserItems<VerseListItem>(user.id, 'verseLists')).find((l) => l.id === id)
    : undefined;
  const cards = list ? await verseListCards(list.refs ?? []) : [];
  const books = booksData.map((b) => [b.short_name.toLowerCase(), b.id, bookName(b)]);
  const { locale, path } = layoutProps(c);
  return c.html(
    <Layout locale={locale} path={path} noindex
      title={`${list?.name ?? t('nav.verseLists')} — FLOGVIT.bible`}
      description={t('u.listsIntro')}
      styles={['user.css']}
      scripts={['user.js']}
    >
      <div class="user-main">
        <div class="reading-container">
          <Breadcrumbs items={[{ label: t('nav.verseLists'), href: '/lister' }, { label: list?.name ?? id }]} />
          <h1 data-list-name>{list?.name ?? t('nav.verseLists')}</h1>
          <div data-user-page="verselist" data-list-id={id} data-books={JSON.stringify(books)}>
            <div class="user-list" data-list>
              {cards.map((card) => (
                <div class="user-card">
                  {card.href
                    ? <a class="user-card-ref" href={lhref(card.href)}>{card.label}</a>
                    : <span class="user-card-ref">{card.label}</span>}
                  {card.text && <p class="user-card-text">{card.text}</p>}
                </div>
              ))}
            </div>
            <p class="user-empty" data-empty hidden={cards.length > 0}>{list ? t('u.listEmpty') : t('u.noLists')}</p>
          </div>
        </div>
      </div>
    </Layout>,
  );
});

// ---------- /lesekart ----------
//
// Kartet forteller hvor i Bibelen brukeren faktisk oppholder seg: varmere celle
// = flere gjenlesinger. Det er PULL — siden oppsøkes, den oppsøker ikke noen.
r.get('/lesekart', async (c) => {
  const t = tFor(c);
  const user = c.var.user;
  const progress = user?.plus ? await getReadingProgress(user.id) : [];
  const summary = summarizeProgress(progress);
  const heat = fullHeat(progress);
  const stale = stalestBooks(progress);
  // Forslagene er et SPØRSMÅL MOT KARTET (#16): en leseplan er bare et
  // kapittelsett, og «du mangler 3» faller ut av dekningen. Planene hentes bare
  // når det finnes framdrift å måle dem mot — 680 kB plan-JSON er ingen grunn
  // til å laste for en tom side.
  const suggestions = progress.length > 0
    ? suggestedPlans(progress, await getReadingPlanChapterSets())
    : [];
  const fmt = (ms: number) => new Date(ms).toLocaleDateString(c.get('locale'));

  return c.html(
    <UserPage {...layoutProps(c)}
      title={t('nav.readingMap')}
      crumb={t('nav.readingMap')}
      heading={t('map.heading')}
      page="readingmap"
      wide
      styles={['reading-map.css']}
    >
      <div class="map-stats" data-map-stats>
        <div class="map-stat">
          <strong data-stat-chapters>{summary.chaptersRead}</strong>
          <span>{t('map.chaptersRead')}</span>
        </div>
        <div class="map-stat">
          <strong data-stat-percent>{summary.percent.toFixed(1)} %</strong>
          <span>{t('map.ofBible')}</span>
        </div>
        <div class="map-stat">
          <strong>{summary.otRead}</strong>
          <span>{t('ed.otShort')}</span>
        </div>
        <div class="map-stat">
          <strong>{summary.ntRead}</strong>
          <span>{t('ed.ntShort')}</span>
        </div>
        {summary.lastReadAt != null && (
          <div class="map-stat">
            <strong>{fmt(summary.lastReadAt)}</strong>
            <span>{t('rd.lastRead')}</span>
          </div>
        )}
        {summary.undatedChapters > 0 && (
          <div class="map-stat is-muted">
            <strong>{summary.undatedChapters}</strong>
            <span>{t('map.undated')}</span>
          </div>
        )}
      </div>

      {suggestions.length > 0 && (
        <section class="map-suggest">
          <h2>{t('map.suggestions')}</h2>
          <ul>
            {suggestions.map((s) => (
              <li>
                <a href={lhref('/leseplan')}>{s.name}</a>
                <span class="map-suggest-missing">
                  {s.missing === 1 ? t('map.missingOne') : t('map.missingChapters', { n: s.missing })}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {stale.length > 0 && (
        <ul class="map-stale">
          {stale.map((s) => (
            <li>
              {s.name} — {fmt(s.lastAt)}
            </li>
          ))}
        </ul>
      )}

      <div class="map-grid" data-reading-map>
        {heat.map((b) => (
          <section class="map-book" data-map-book={b.bookId} data-book-chapters={b.chapters.length}>
            <h2 class="map-book-name">{b.name}</h2>
            <div class="map-cells">
              {b.chapters.map((level, i) => (
                <span class="map-cell" data-level={level} data-chapter={i + 1} title={`${b.name} ${i + 1}`} />
              ))}
            </div>
            <button type="button" class="map-book-mark" data-mark-book={b.bookId} title={t('map.markBook')}>
              ✓
            </button>
          </section>
        ))}
      </div>

      {/* Bulk-markering: historikk fra før appen fantes. Tidspunkt er valgfritt —
          «vet ikke» er et gyldig svar og holdes utenfor tidslinjen. */}
      <div class="map-when" data-map-when hidden>
        <span data-map-when-label>{t('map.whenRead')}</span>
        <select data-map-when-year class="user-input" />
        <button type="button" class="user-btn" data-map-when-ok>OK</button>
        <button type="button" class="user-btn" data-map-when-unknown>{t('map.unknownWhen')}</button>
      </div>
    </UserPage>,
  );
});

// ---------- /leseplan ----------
r.get('/leseplan', async (c) => {
  const t = tFor(c);
  const plans = await getAllReadingPlansList();
  const user = c.var.user;
  const activePlan = user?.plus ? await getUserSingleton<string>(user.id, 'activePlan') : null;
  // Planen leses mot LESEKARTET (#16): fri lesing utenfor planen har alltid
  // vært det irriterende hullet, og dekningen svarer på det uten å røre planens
  // eget dag-regnskap — «12 av 16 lest fra før» er en opplysning, ikke en
  // avkryssing noen ikke har gjort.
  const progress = user?.plus ? await getReadingProgress(user.id) : [];
  const coverage = new Map(
    progress.length > 0
      ? planCoverage(progress, await getReadingPlanChapterSets()).map((p) => [p.id, p] as const)
      : [],
  );

  return c.html(
    <Layout {...layoutProps(c)} title={`${t('home.readingPlans')} — FLOGVIT.bible`} description={t('u.plansIntro')} styles={['user.css']} scripts={['user.js']}>
      <div class="user-main">
        <div class="reading-container">
          <Breadcrumbs items={[{ label: tCtx()('nav.readingPlan') }]} />
          <h1>{t('home.readingPlans')}</h1>
          <p class="user-intro">
            {t('u.plansIntro')}
          </p>
          <div data-user-page="readingplan">
            <div class="plan-grid">
              {plans.map((p) => (
                <div class="plan-card" data-plan-id={p.id} data-plan-days={p.days}>
                  <h2 class="plan-name">{p.name}</h2>
                  {p.description && <p class="plan-desc">{p.description}</p>}
                  <div class="plan-meta">
                    <span class="plan-days">{t('u.planDays', { n: p.days })}</span>
                    {/* Kategorien er en ENUM-verdi i dataene (kort/middels/lang/
                        intensiv/tematisk), ikke visningstekst — tEnum holder
                        typesikkerheten, så en glemt oversettelse blir byggefeil. */}
                    {p.category && <span class="plan-cat">{tEnum(t, 'plan.cat.', p.category)}</span>}
                  </div>
                  {coverage.get(p.id)?.read ? (
                    <p class="plan-covered">
                      {t('plan.readOfTotal', {
                        read: coverage.get(p.id)!.read,
                        total: coverage.get(p.id)!.total,
                      })}
                    </p>
                  ) : null}
                  <div class="plan-actions">
                    <button type="button" class="user-btn plan-activate" data-plan={p.id}
                      data-active-label={t('u.activePlan')} data-gate-label={t('nav.readingPlan')}>
                      {activePlan === p.id ? t('u.activePlan') : t('u.choosePlanThis')}
                    </button>
                    <span class="plan-active-badge" hidden={activePlan !== p.id}>{t('u.active')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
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
    <UserPage {...layoutProps(c)} title={t('nav.manuscripts')} crumb={t('nav.manuscripts')} heading={t('nav.manuscripts')} page="devotionals" intro={t('u.manuscriptsIntro')} wide>
      <div class="user-toolbar">
        <a href={lhref('/manuskripter/ny')} class="user-btn">{t('u.newManuscript')}</a>
      </div>
      <div class="user-list" data-list>
        {devs.map((d) => (
          <a class="user-card" href={lhref(`/manuskripter/${d.slug}`)}>
            <span class="user-card-title">{d.title || t('is.untitled')}</span>
            <span class="user-card-meta">{d.type || ''}</span>
          </a>
        ))}
      </div>
      <p class="user-empty" data-empty hidden={devs.length > 0}>{t('u.noManuscripts')}</p>
    </UserPage>,
  );
});

// Editor (ny + rediger) — CodeMirror erstattet av textarea + markdown-preview i user.js.
function DevotionalEditor(props: { slug?: string; locale: Locale; path: string }) {
  const t = makeT(props.locale);
  // `noindex`: editoren er en TOM skriveflate bak innlogging — aldri svaret på
  // et søk — og `/manuskripter/ny?vers=…` er dessuten én adresse per vers
  // (#60). Ingen av dem har noe i en indeks å gjøre.
  return (
    <Layout locale={props.locale} path={props.path} noindex title={`${t('u.editManuscript')} — FLOGVIT.bible`} description={t('u.manuscriptMeta')} styles={['user.css']} scripts={['user.js']}>
      <div class="user-main">
        <div class="container">
          <Breadcrumbs items={[{ label: tCtx()('nav.manuscripts'), href: '/manuskripter' }, { label: props.slug ? t('common.edit') : t('common.new') }]} />
          <h1 class="sr-only">{props.slug ? t('u.editManuscript') : t('u.newManuscript')}</h1>
          <div data-user-page="devotional-editor" data-slug={props.slug || ''}>
            <div class="editor-head">
              <input type="text" data-editor-title placeholder={t('u.titlePh')} class="user-input editor-title" aria-label={t('u.titleLabel')} />
              <div class="editor-actions">
                <button type="button" class="user-btn" data-editor-save>{t('common.save')}</button>
                <a href={lhref('/manuskripter')} class="user-btn-ghost">{t('common.cancel')}</a>
              </div>
            </div>
            <p class="editor-hint">
              {t('u.editorHintRefs')} <code>[ref:Joh 3,16]</code>. {t('u.editorHintMd')}
            </p>
            <div class="editor-split">
              <textarea data-editor-content class="editor-textarea" placeholder={t('u.writeHerePh')} aria-label={t('u.contentLabel')}></textarea>
              <div class="editor-preview" data-editor-preview aria-live="polite"></div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
r.get('/manuskripter/ny', (c) => c.html(<DevotionalEditor {...layoutProps(c)} />));
r.get('/manuskripter/:slug/rediger', (c) => c.html(<DevotionalEditor {...layoutProps(c)} slug={c.req.param('slug')} />));
r.get('/manuskripter/:slug', (c) => {
  const t = tFor(c);
  return c.html(
    <Layout {...layoutProps(c)} title={`${t('nav.manuscripts')} — FLOGVIT.bible`} description={t('u.manuscriptOne')} styles={['user.css']} scripts={['user.js']}>
      <div class="user-main">
        <div class="reading-container">
          <Breadcrumbs items={[{ label: tCtx()('nav.manuscripts'), href: '/manuskripter' }, { label: '…' }]} />
          <div data-user-page="devotional-view" data-slug={c.req.param('slug')}>
            <article class="devotional-article" data-article></article>
            <p class="user-empty" data-empty hidden>{t('u.manuscriptNotFound')}</p>
          </div>
        </div>
      </div>
    </Layout>,
  );
});

/**
 * Etiketten for en utgave i velgerne. Navnet står på utgavens EGET språk
 * («Open Source Norsk Bokmål»), for det er slik utgaven heter — ikke noe som
 * skal oversettes. Forkortelsen tas med fordi den er det brukeren ser i
 * URL-er og delte lenker.
 */
function editionLabel(e: BibleEdition): string {
  return e.abbreviation ? `${e.name_native} (${e.abbreviation})` : e.name_native;
}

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
