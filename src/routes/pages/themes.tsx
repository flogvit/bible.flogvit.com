// Studie-innhold: /temaer, /historier, /tall, /dager (+ detaljsider).
// Portert fra ThemesPage/ThemePage/StoriesPage/StoryPage/NumberSymbolism*/Days*.
// Innholdet er JSON i DB-en (noen temaer i gammelt txt-format) og parses her.

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { Layout } from '../../views/layout.tsx';
import { Breadcrumbs } from '../../views/breadcrumbs.tsx';
import { InlineRefs, withoutRefCodes } from '../../views/inline-refs.tsx';
import { Footnotes } from '../../views/footnotes.tsx';
import { ItemTagging } from '../../views/item-tagging.tsx';
import { FELLES_CSS, FELLES_JS, GroupSelect, Hits, LinkRow, ListResult, Section } from '../../views/felles.tsx';
import { SearchField } from '../../views/search-field.tsx';
import { VerseRefList, verseUrl } from '../../views/verse-display.tsx';
import { SongSection } from '../../views/songs.tsx';
import { songIndex, songsTagged } from '../../lib/songs.ts';
import {
  getAllThemes,
  getThemeByName,
  getStoryBySlug,
  getAllNumberSymbolism,
  getNumberSymbolismByNumber,
  getAllDays,
  getDayById,
  type ThemeData,
  type ThemeVerseRef,
  type StoryData,
  type NumberSymbolismData,
  type DayData,
  themeTitle,
} from '../../lib/bible.ts';
import { getBookInfoById, bookAbbrById, bookName, bookNameById } from '../../lib/books-data.ts';
import { find, STORY_PARTS, storyRows } from '../../lib/study-lists.ts';
import { verseSpan } from '../../lib/verse-ref-label.ts';
import { STORY_SLUG_ALIASES } from '../../lib/story-slug-aliases.ts';
import { layoutProps, tFor, lhref, currentIntlTag, tEnum, type Translator } from '../../lib/i18n.ts';
import { tCtx } from '../../lib/i18n.ts';

const r = new Hono<AppEnv>();

// The parts of the stories are keys in the data, equal in every language. The
// labels are in the dictionary (`story.cat.*`, `day.cat.*`, #21), the order in
// study-lists.ts.
const storyCat = (t: Translator, key: string) => tEnum(t, 'story.cat.', key);
const dayCat = (t: Translator, key: string) => tEnum(t, 'day.cat.', key);

/** Referansene i /tall/:number og /dager/:dayId har samme form (bok, kapittel, fra–til). */
type ChapterVerseRef = { bookId: number; chapterId: number; fromVerseId: number; toVerseId: number };

function refUrl(ref: ChapterVerseRef): string {
  return verseUrl(getBookInfoById(ref.bookId)?.short_name ?? '', ref.chapterId, ref.fromVerseId, ref.toVerseId);
}

function refLabel(ref: ChapterVerseRef): string {
  const book = getBookInfoById(ref.bookId);
  const name = book ? bookName(book) : `Bok ${ref.bookId}`;
  return ref.fromVerseId === ref.toVerseId
    ? `${name} ${ref.chapterId}:${ref.fromVerseId}`
    : `${name} ${ref.chapterId}:${ref.fromVerseId}-${ref.toVerseId}`;
}

// ---------- /temaer ----------

r.get('/temaer', async (c) => {
  const t = tFor(c);
  const query = c.req.query('q')?.trim() ?? '';
  const themes = (await getAllThemes()).map((theme) => {
    let line = '';
    let search = theme.content;
    try {
      const parsed = JSON.parse(theme.content) as ThemeData;
      line = parsed.introduction ?? '';
      search = [line, ...(parsed.sections || []).flatMap((s) => [s.title, s.description ?? ''])].join(' ');
    } catch {
      // A theme in the old text format: its first line says what it is about.
      line = theme.content.split('\n').find((l) => l.trim())?.split(':')[0] ?? '';
    }
    return { id: theme.name, title: themeTitle(theme), line: withoutRefCodes(line), search: search.toLowerCase() };
  });
  const shown = query ? find(themes, query, (th) => th.title, (th) => th.search) : themes;

  return c.html(
    <Layout {...layoutProps(c)} title={`${t('themes.title')} — FLOGVIT.bible`} description={t('themes.meta')} noindex={query.length > 0} styles={[FELLES_CSS]} scripts={[FELLES_JS]}>
      <div class="reading-container">
        <Breadcrumbs items={[{ label: t('nav.themes') }]} />
        <h1>{t('nav.themes')}</h1>
        <SearchField action="/temaer" query={query} placeholder={t('themes.searchPh')} />
        <ListResult>
          {query && <Hits n={shown.length} none={t('themes.noMatch')} />}
          <div class="fl-list">
            {shown.map((th) => (
              <LinkRow path={`/temaer/${encodeURIComponent(th.id)}`} name={th.title} line={th.line && <span class="fl-clamp">{th.line}</span>} />
            ))}
          </div>
        </ListResult>
      </div>
    </Layout>,
  );
});

r.get('/temaer/:tema', async (c) => {
  const t = tFor(c);
  const tema = c.req.param('tema');
  const theme = await getThemeByName(tema);
  if (!theme) return c.notFound();

  let json: ThemeData | null = null;
  try {
    json = JSON.parse(theme.content) as ThemeData;
  } catch {
    json = null;
  }

  const title = themeTitle(theme);
  const songs = songsTagged(await songIndex(), 'themes', theme.name);

  return c.html(
    <Layout {...layoutProps(c)} title={`${title} — FLOGVIT.bible`} description={json?.introduction?.slice(0, 155) || `${t('themes.studyFallback')}: ${title}`} styles={['study.css']} scripts={['tagging.js']}>
      <div class="study-main">
        <div class="reading-container">
          <Breadcrumbs items={[{ label: tCtx()('nav.themes'), href: '/temaer' }, { label: title }]} />
          <h1>{title}</h1>
          <div class="study-tagging"><ItemTagging itemType="theme" itemId={tema} /></div>

          {json ? (
            <>
              {json.introduction && (
                <p class="study-introduction">
                  <InlineRefs text={json.introduction} />
                </p>
              )}
              <SongSection songs={songs} />
              <div class="study-sections">
                {json.sections.map((section) => (
                  <div class="study-section">
                    <h2>{section.title}</h2>
                    {section.description && (
                      <p class="study-section-desc">
                        <InlineRefs text={section.description} />
                      </p>
                    )}
                    <VerseRefList refs={section.verses as ThemeVerseRef[]} />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div class="study-sections">
              <SongSection songs={songs} />
              {theme.content
                .split('\n')
                .filter((l) => l.trim())
                .map((line) => {
                  const idx = line.indexOf(':');
                  const t = idx > 0 ? line.slice(0, idx).trim() : line;
                  const d = idx > 0 ? line.slice(idx + 1).trim() : '';
                  return (
                    <div class="study-section">
                      <h2>{t}</h2>
                      {d && (
                        <p>
                          <InlineRefs text={d} />
                        </p>
                      )}
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    </Layout>,
  );
});

// ---------- /historier ----------

const STORY_HITS = 100;

/** The books a part of the stories is about: «1. Mosebok 4–50», «Josva – Dommerne». */
function partBooks({ books: [first, last], chapters }: (typeof STORY_PARTS)[number]): string {
  return first === last ? `${bookNameById(first)} ${chapters?.join('–')}` : `${bookNameById(first)} – ${bookNameById(last)}`;
}

/** /historier: the 16 parts in the order of the Bible (#343), or what a search finds. */
r.get('/historier', async (c) => {
  const t = tFor(c);
  const query = c.req.query('q')?.trim() ?? '';
  const stories = await storyRows();
  const hits = query ? find(stories, query, (s) => s.title, (s) => s.search) : [];

  return c.html(
    <Layout {...layoutProps(c)} title={`${t('stories.title')} — FLOGVIT.bible`} description={t('stories.meta')} noindex={query.length > 0} styles={[FELLES_CSS]} scripts={[FELLES_JS]}>
      <div class="reading-container">
        <Breadcrumbs items={[{ label: t('nav.stories') }]} />
        <h1>{t('stories.title')}</h1>
        <SearchField action="/historier" query={query} placeholder={t('stories.searchAmong', { n: stories.length })} />
        <ListResult>
          {query ? (
            <>
              <Hits n={hits.length} shown={STORY_HITS} none={t('stories.noMatch')} />
              <div class="fl-list">
                {hits.slice(0, STORY_HITS).map((s) => (
                  <LinkRow path={`/historier/${s.slug}`} name={s.title} end={s.ref && `${bookAbbrById(s.ref.bookId)} ${verseSpan(s.ref)}`} />
                ))}
              </div>
            </>
          ) : (
            <div class="fl-list">
              {STORY_PARTS.map((part) => (
                <LinkRow
                  path={`/historier/kategori/${part.key}`}
                  name={storyCat(t, part.key)}
                  line={partBooks(part)}
                  end={stories.filter((s) => s.category === part.key).length}
                />
              ))}
            </div>
          )}
        </ListResult>
      </div>
    </Layout>,
  );
});

/** One part of the stories, book by book. */
r.get('/historier/kategori/:part', async (c) => {
  const t = tFor(c);
  const part = STORY_PARTS.find((p) => p.key === c.req.param('part'));
  if (!part) return c.notFound();
  const stories = (await storyRows()).filter((s) => s.category === part.key);
  const books = [...new Set(stories.map((s) => s.ref?.bookId))].map((id) => ({
    id: String(id ?? 'none'),
    name: id ? bookNameById(id) : t('stories.otherBooks'),
    rows: stories.filter((s) => s.ref?.bookId === id),
  }));
  const name = storyCat(t, part.key);

  return c.html(
    <Layout {...layoutProps(c)} title={`${name} — ${t('stories.title')} — FLOGVIT.bible`} description={`${t('stories.title')}: ${name}. ${partBooks(part)}.`} styles={[FELLES_CSS]} scripts={[FELLES_JS]}>
      <div class="reading-container">
        <Breadcrumbs items={[{ label: t('nav.stories'), href: '/historier' }, { label: name }]} />
        <h1>{name}</h1>
        <div class="fl-head">
          <p class="fl-count" role="status" data-group-count={t('stories.count')}>{t('stories.count', { n: stories.length })}</p>
          {books.length > 1 && (
            <GroupSelect label={t('st.book')} all={t('stories.allBooks')} groups={books.map((b) => ({ id: b.id, name: b.name, count: b.rows.length }))} />
          )}
        </div>
        {books.map((b) => (
          <Section title={b.name} group={b.id}>
            <div class="fl-list">
              {b.rows.map((s) => (
                <LinkRow path={`/historier/${s.slug}`} name={s.title} end={s.ref && verseSpan(s.ref)} />
              ))}
            </div>
          </Section>
        ))}
      </div>
    </Layout>,
  );
});

r.get('/historier/:slug', async (c) => {
  const t = tFor(c);
  const requested = c.req.param('slug');
  const story = await getStoryBySlug(requested);
  if (!story) {
    // En slug historien hadde før korrekturen 301-er til den nåværende (#153).
    // Slås opp først ETTER basen, så en levende adresse alltid vinner. Queryen
    // bæres over (#24).
    const alias = STORY_SLUG_ALIASES[requested];
    if (alias) return c.redirect(lhref(`/historier/${alias}`) + new URL(c.req.url).search, 301);
    return c.notFound();
  }
  let data: StoryData;
  try {
    data = JSON.parse(story.content) as StoryData;
  } catch {
    return c.notFound();
  }
  const songs = songsTagged(await songIndex(), 'stories', story.slug);

  return c.html(
    <Layout {...layoutProps(c)} title={`${data.title} — FLOGVIT.bible`} description={data.description && withoutRefCodes(data.description).slice(0, 155)} styles={['study.css']} scripts={['tagging.js']}>
      <div class="study-main">
        <div class="reading-container">
          <Breadcrumbs items={[{ label: tCtx()('nav.stories'), href: '/historier' }, { label: data.title }]} />
          <span class="study-card-cat">{storyCat(t, data.category)}</span>
          <h1>{data.title}</h1>
          {data.description && (
            <p class="study-introduction">
              <InlineRefs text={data.description} />
            </p>
          )}
          <SongSection songs={songs} />
          <div class="study-sections">
            {data.references.map((ref) => {
              const book = getBookInfoById(ref.bookId);
              const sameChapter = ref.startChapter === ref.endChapter;
              const label = book
                ? sameChapter
                  ? `${bookName(book)} ${ref.startChapter},${ref.startVerse}${ref.startVerse !== ref.endVerse ? `-${ref.endVerse}` : ''}`
                  : `${bookName(book)} ${ref.startChapter},${ref.startVerse}-${ref.endChapter},${ref.endVerse}`
                : '';
              // Bygg eksplisitte verslister per kapittel (som gamle StoryPage:
              // 1..200 for mellomkapitler, endVerse for siste). Ikke-eksisterende
              // vers filtreres bort server-side i getVersesWithOriginal.
              const refsForRange: ThemeVerseRef[] = [];
              for (let ch = ref.startChapter; ch <= ref.endChapter; ch++) {
                const from = ch === ref.startChapter ? ref.startVerse : 1;
                const to = ch === ref.endChapter ? ref.endVerse : 200;
                refsForRange.push({
                  bookId: ref.bookId,
                  chapter: ch,
                  verses: Array.from({ length: to - from + 1 }, (_, k) => from + k),
                });
              }
              return (
                <div class="study-section">
                  {label && <h2>{label}</h2>}
                  <VerseRefList refs={refsForRange} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Layout>,
  );
});

// ---------- /tall ----------

interface NumberRow {
  number: number;
  meaning: string;
  search: string;
}

const NUMBER_GROUPS: [number, number][] = [[1, 12], [13, 99], [100, 999], [1000, Infinity]];

function NumberRows({ rows }: { rows: NumberRow[] }) {
  const t = tCtx();
  const bare = rows.filter((n) => !n.meaning);
  return (
    <>
      <div class="fl-list">
        {rows.filter((n) => n.meaning).map((n) => (
          <a class="fl-row fl-link-row fl-number-row" href={lhref(`/tall/${n.number}`)}>
            <span class="fl-number">{n.number}</span>
            <span class="fl-link-text fl-clamp">{n.meaning}</span>
          </a>
        ))}
      </div>
      {bare.length > 0 && (
        <div class="fl-bare">
          <p class="fl-note">{t('numbers.onlyCount')}</p>
          {bare.map((n) => <a class="fl-chip" href={lhref(`/tall/${n.number}`)}>{n.number}</a>)}
        </div>
      )}
    </>
  );
}

/** /tall: 1–12 open and the rest in groups (#343). A number in the search gives that number first. */
r.get('/tall', async (c) => {
  const t = tFor(c);
  const query = c.req.query('q')?.trim() ?? '';
  const numbers: NumberRow[] = (await getAllNumberSymbolism()).map((n) => {
    try {
      const d = JSON.parse(n.content) as NumberSymbolismData;
      return { number: n.number, meaning: d.meaning ?? '', search: `${d.meaning} ${d.description}`.toLowerCase() };
    } catch {
      return { number: n.number, meaning: '', search: '' };
    }
  });
  const digits = query.replace(/[\s.,]/g, '');
  const hits = /^\d+$/.test(digits)
    ? numbers.filter((n) => String(n.number).startsWith(digits)).sort((a, b) => a.number - b.number)
    : find(numbers, query, (n) => n.meaning, (n) => n.search);

  return c.html(
    <Layout {...layoutProps(c)} title={`${t('nav.numbers')} — FLOGVIT.bible`} description={t('numbers.meta')} noindex={query.length > 0} styles={[FELLES_CSS]} scripts={[FELLES_JS]}>
      <div class="reading-container">
        <Breadcrumbs items={[{ label: t('nav.numbers') }]} />
        <h1>{t('numbers.title')}</h1>
        <SearchField action="/tall" query={query} placeholder={t('numbers.searchPh')} />
        <ListResult>
          {query ? (
            <>
              <Hits n={hits.length} none={t('numbers.noMatch')} />
              <NumberRows rows={hits} />
            </>
          ) : (
            NUMBER_GROUPS.map(([from, to]) => {
              const rows = numbers.filter((n) => n.number >= from && n.number <= to);
              return (
                <details class="fl-group" open={from === 1}>
                  <summary class="fl-group-head">
                    <h2 class="fl-count">{to === Infinity ? t('numbers.from', { n: from }) : `${from}–${to}`}</h2>
                    <span class="fl-row-end">{rows.length}</span>
                  </summary>
                  <NumberRows rows={rows} />
                </details>
              );
            })
          )}
        </ListResult>
      </div>
    </Layout>,
  );
});

r.get('/tall/:number', async (c) => {
  const t = tFor(c);
  const num = parseInt(c.req.param('number'), 10);
  if (isNaN(num)) return c.notFound();
  const row = await getNumberSymbolismByNumber(num);
  if (!row) return c.notFound();
  let data: NumberSymbolismData;
  try {
    data = JSON.parse(row.content) as NumberSymbolismData;
  } catch {
    return c.notFound();
  }

  return c.html(
    <Layout {...layoutProps(c)} title={`${t('numbers.crumb', { n: data.number })}: ${data.meaning} — FLOGVIT.bible`} description={data.description.slice(0, 155)} styles={['study.css']} scripts={['tagging.js']}>
      <div class="study-main">
        <div class="reading-container">
          <Breadcrumbs items={[{ label: tCtx()('nav.numbers'), href: '/tall' }, { label: tCtx()('numbers.crumb', { n: data.number }) }]} />
          <div class="study-number-header">
            <span class="study-big-number">{data.number}</span>
            <h1>{data.meaning}</h1>
          </div>
          <div class="study-tagging"><ItemTagging itemType="number-symbolism" itemId={String(data.number)} /></div>
          <div class="study-description">
            <p>
              {data.description}
              {data.footnotes && data.footnotes.length > 0 && <Footnotes footnotes={data.footnotes} defaultOpen />}
            </p>
          </div>
          {data.references.length > 0 && (
            <div class="study-refs">
              <h2>{t('numbers.references', { n: data.references.length })}</h2>
              <div class="study-ref-list">
                {data.references.map((ref) => (
                  <a href={lhref(refUrl(ref))} class="person-ref-chip">{refLabel(ref)}</a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>,
  );
});

// ---------- /dager ----------

// Kronologisk/tematisk-visning som i gamle DaysListPage; SSR via ?visning=.
const DAY_CATEGORY_ORDER = ['advent', 'christmas', 'epiphany', 'lent', 'easter', 'ascension', 'pentecost', 'trinity', 'special', 'jewish'];

function nextDayDate(dates: Record<string, string> | undefined): string | null {
  if (!dates) return null;
  const today = new Date().toISOString().slice(0, 10);
  const future = Object.values(dates).filter((d) => d >= today).sort();
  return future[0] ?? null;
}

function formatDayDate(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString(currentIntlTag(), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

r.get('/dager', async (c) => {
  const t = tFor(c);
  const thematic = c.req.query('visning') === 'tematisk';
  const days = await getAllDays();
  const items = days.map((d) => {
    try {
      const data = JSON.parse(d.content) as DayData;
      return { id: d.id, name: data.name, category: data.category, description: data.description, nextDate: nextDayDate(data.dates), search: `${data.name} ${data.description}`.toLowerCase() };
    } catch {
      return { id: d.id, name: d.name, category: '', description: '', nextDate: null as string | null, search: d.name.toLowerCase() };
    }
  });

  const byNextDate = (a: (typeof items)[number], b: (typeof items)[number]) => {
    if (a.nextDate && b.nextDate) return a.nextDate.localeCompare(b.nextDate);
    if (a.nextDate) return -1;
    if (b.nextDate) return 1;
    return a.name.localeCompare(b.name, 'nb');
  };

  const DayCard = ({ d }: { d: (typeof items)[number] }) => (
    <a href={lhref(`/dager/${d.id}`)} class="study-card" data-search={d.search}>
      {d.category && <span class="study-card-cat">{dayCat(t, d.category)}</span>}
      <h2 class="study-card-title">{d.name}</h2>
      {d.description && <p class="study-card-desc">{d.description}</p>}
      {d.nextDate && <p class="study-card-date">{formatDayDate(d.nextDate)}</p>}
    </a>
  );

  const groups = thematic
    ? DAY_CATEGORY_ORDER.map((cat) => ({
        title: dayCat(t, cat),
        items: items.filter((d) => d.category === cat).sort(byNextDate),
      })).filter((g) => g.items.length > 0)
    : [{ title: '', items: [...items].sort(byNextDate) }];

  return c.html(
    <Layout {...layoutProps(c)} title={`${t('days.title')} — FLOGVIT.bible`} description={t('days.meta')} styles={['study.css']} scripts={['card-filter.js']}>
      <div class="study-main">
        <div class="container">
          <Breadcrumbs items={[{ label: tCtx()('nav.days') }]} />
          <h1>{t('days.title')}</h1>
          <nav class="study-view-tabs" aria-label={t('days.view')}>
            <a href={lhref('/dager')} class={`study-view-tab ${thematic ? '' : 'is-active'}`} aria-current={thematic ? undefined : 'true'}>{t('days.chronological')}</a>
            <a href={lhref('/dager?visning=tematisk')} rel="nofollow" class={`study-view-tab ${thematic ? 'is-active' : ''}`} aria-current={thematic ? 'true' : undefined}>{t('days.thematic')}</a>
          </nav>
          <div class="study-search-container">
            <input type="text" class="study-search-input" data-card-search placeholder={t('days.searchPh')} aria-label={t('search.title')} autocomplete="off" />
          </div>
          <div data-card-list>
            {groups.map((g) => (
              <section class="study-group">
                {g.title && <h2 class="study-group-title">{g.title}</h2>}
                <div class="study-grid">
                  {g.items.map((d) => (
                    <DayCard d={d} />
                  ))}
                </div>
              </section>
            ))}
          </div>
          <p class="study-empty" data-card-empty hidden>{t('days.noMatch')}</p>
        </div>
      </div>
    </Layout>,
  );
});

r.get('/dager/:dayId', async (c) => {
  const t = tFor(c);
  const row = await getDayById(c.req.param('dayId'));
  if (!row) return c.notFound();
  let data: DayData;
  try {
    data = JSON.parse(row.content) as DayData;
    data.references = data.references || [];
  } catch {
    return c.notFound();
  }

  const primary = (data.references || []).filter((ref) => ref.relevance === 'primary');
  const secondary = (data.references || []).filter((ref) => ref.relevance === 'secondary');
  const sections: { title: string; text: string }[] = [];
  if (data.biblicalBasis) sections.push({ title: t('days.basis'), text: data.biblicalBasis });
  if (data.significance) sections.push({ title: t('days.significance'), text: data.significance });
  if (data.otConnections) sections.push({ title: t('days.otConnections'), text: data.otConnections });
  if (data.liturgicalContext) sections.push({ title: t('days.liturgical'), text: data.liturgicalContext });
  if (data.history) sections.push({ title: t('days.history'), text: data.history });

  return c.html(
    <Layout {...layoutProps(c)} title={`${data.name} — FLOGVIT.bible`} description={data.description.slice(0, 155)} styles={['study.css']} scripts={['tagging.js']}>
      <div class="study-main">
        <div class="reading-container">
          <Breadcrumbs items={[{ label: tCtx()('nav.days'), href: '/dager' }, { label: data.name }]} />
          <header class="study-day-header">
            <h1>{data.name}</h1>
            <div class="study-day-meta">
              <span class="study-card-cat">{dayCat(t, data.category)}</span>
            </div>
          </header>
          <div class="study-tagging"><ItemTagging itemType="day" itemId={data.id} /></div>
          <div class="study-description">
            <p>
              {data.description}
              {data.footnotes && data.footnotes.length > 0 && <Footnotes footnotes={data.footnotes} defaultOpen />}
            </p>
          </div>
          {sections.map((s) => (
            <section class="study-section">
              <h2>{s.title}</h2>
              <p>
                <InlineRefs text={s.text} />
              </p>
            </section>
          ))}
          {primary.length > 0 && (
            <section class="study-refs">
              <h2>{t('days.mainTexts')}</h2>
              <div class="study-ref-cards">
                {primary.map((ref) => (
                  <a href={lhref(refUrl(ref))} class="study-ref-card">
                    <span class="study-ref-name">{refLabel(ref)}</span>
                    {ref.reason && <span class="study-ref-reason">{ref.reason}</span>}
                  </a>
                ))}
              </div>
            </section>
          )}
          {secondary.length > 0 && (
            <section class="study-refs">
              <h2>{t('rd.parallels')}</h2>
              <div class="study-ref-cards">
                {secondary.map((ref) => (
                  <a href={lhref(refUrl(ref))} class="study-ref-card">
                    <span class="study-ref-name">{refLabel(ref)}</span>
                    {ref.reason && <span class="study-ref-reason">{ref.reason}</span>}
                  </a>
                ))}
              </div>
            </section>
          )}
          {Object.keys(data.dates).length > 0 && (
            <section class="study-refs">
              <h2>{t('days.dates')}</h2>
              <div class="study-date-list">
                {Object.entries(data.dates)
                  .sort(([a], [b]) => a.localeCompare(b))
                  .map(([year, date]) => (
                    <div class="study-date-item">
                      <span class="study-date-year">{year}</span>
                      <span class="study-date-value">{date}</span>
                    </div>
                  ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </Layout>,
  );
});

export default r;
