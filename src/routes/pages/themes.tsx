// Studie-innhold: /temaer, /historier, /tall (+ detaljsider).
// Portert fra ThemesPage/ThemePage/StoriesPage/StoryPage/NumberSymbolism*/Days*.
// Innholdet er JSON i DB-en (noen temaer i gammelt txt-format) og parses her.

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { Layout } from '../../views/layout.tsx';
import { Breadcrumbs } from '../../views/breadcrumbs.tsx';
import { InlineRefs, withoutRefCodes } from '../../views/inline-refs.tsx';
import { Footnotes } from '../../views/footnotes.tsx';
import { DETAIL_SCRIPTS, DETAIL_STYLES, DetailSection, PassageText, Places, SongsRow, TopicRow } from '../../views/detail.tsx';
import { ExpandRow, FELLES_CSS, FELLES_JS, GroupSelect, Hits, LinkRow, ListResult, PrevNext, Section, VerseText } from '../../views/felles.tsx';
import { SearchField } from '../../views/search-field.tsx';
import { verseUrl } from '../../views/verse-display.tsx';
import { songIndex, songsTagged } from '../../lib/songs.ts';
import {
  getAllThemes,
  getThemeByName,
  getStoryBySlug,
  getAllNumberSymbolism,
  getNumberSymbolismByNumber,
  type ThemeData,
  type StoryData,
  type StoryReference,
  type NumberSymbolismData,
  themeTitle,
} from '../../lib/bible.ts';
import { getBookInfoById, bookAbbrById, bookNameById } from '../../lib/books-data.ts';
import { chapterReader, passages, passageSpan } from '../../lib/passages.ts';
import { find, STORY_PARTS, storyRows } from '../../lib/study-lists.ts';
import { verseSpan } from '../../lib/verse-ref-label.ts';
import { STORY_SLUG_ALIASES } from '../../lib/story-slug-aliases.ts';
import { layoutProps, tFor, lhref, currentIntlTag, tEnum, type Translator } from '../../lib/i18n.ts';
import { tCtx } from '../../lib/i18n.ts';

const r = new Hono<AppEnv>();

// The parts of the stories are keys in the data, equal in every language. The
// labels are in the dictionary (`story.cat.*`, #21), the order in
// study-lists.ts.
const storyCat = (t: Translator, key: string) => tEnum(t, 'story.cat.', key);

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
  const read = await chapterReader();
  // A theme in the old text format has a line per part: «title: description».
  const parts = json?.sections ?? theme.content.split('\n').filter((l) => l.trim()).map((line) => {
    const [head, ...rest] = line.split(':');
    return { title: head!.trim(), description: rest.join(':').trim(), verses: [] };
  });
  const sections = await Promise.all(parts.map(async (part, i) => ({ ...part, id: `del-${i + 1}`, texts: await passages(part.verses, read) })));

  return c.html(
    <Layout {...layoutProps(c)} wide title={`${title} — FLOGVIT.bible`} description={(json?.introduction && withoutRefCodes(json.introduction).slice(0, 155)) || `${t('themes.studyFallback')}: ${title}`} styles={DETAIL_STYLES} scripts={DETAIL_SCRIPTS}>
      <Breadcrumbs items={[{ label: t('nav.themes'), href: '/temaer' }, { label: title }]} />
      <div class="dt-page">
        <div class="dt-head">
          <h1>{title}</h1>
          {json?.introduction && (
            <p class="dt-intro">
              <InlineRefs text={json.introduction} />
            </p>
          )}
        </div>
        {sections.length > 1 && (
          <nav class="dt-aside dt-contents" aria-label={t('dt.contents')}>
            {sections.map((s) => (
              <a href={`#${s.id}`}>
                <span>{s.title}</span>
                {s.texts.length > 0 && <span class="fl-row-end">{s.texts.length}</span>}
              </a>
            ))}
          </nav>
        )}
        <div class="dt-main">
          {sections.map((s) => (
            <section class="dt-part" id={s.id}>
              <h2>{s.title}</h2>
              {s.description && (
                <p class="dt-part-line">
                  <InlineRefs text={s.description} />
                </p>
              )}
              {s.texts.map((passage) => (
                <PassageText passage={passage} />
              ))}
            </section>
          ))}
        </div>
        <div class="dt-foot">
          <SongsRow songs={songs} />
          <TopicRow itemType="theme" itemId={tema} />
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
  const read = await chapterReader();
  // A text we do not have (Susanna) is not promised with a reference.
  const texts = (await Promise.all(data.references.map(async (ref) => ({ ref, verses: await passageSpan(ref.bookId, ref, read) })))).filter((x) => x.verses.length > 0);
  // The story is told in the book it begins in; the same story in another book is a row that opens.
  // Where one reference is a part of another (the crucifixion has both 27:32-56 and 27:32-44), the whole is enough.
  const keys = texts.map((x) => new Set(x.verses.map((v) => `${x.ref.bookId}-${v.chapter}-${v.verse}`)));
  const whole = texts.filter((_, i) => !keys.some((other, j) => j !== i && keys[i]!.isSubsetOf(other) && (other.size > keys[i]!.size || j < i)));
  const told = whole.filter((x) => x.ref.bookId === whole[0]!.ref.bookId);
  const elsewhere = whole.filter((x) => !told.includes(x));

  const all = await storyRows();
  const at = all.findIndex((s) => s.slug === story.slug);
  const neighbour = (i: number) => (all[i] ? { path: `/historier/${all[i].slug}`, name: all[i].title } : undefined);
  const refPath = (ref: StoryReference) => verseUrl(getBookInfoById(ref.bookId)?.short_name ?? '', ref.startChapter, ref.startVerse, ref.startChapter === ref.endChapter ? ref.endVerse : undefined);
  const refName = (ref: StoryReference) => `${bookNameById(ref.bookId)} ${verseSpan(ref)}`;

  return c.html(
    <Layout {...layoutProps(c)} wide title={`${data.title} — FLOGVIT.bible`} description={data.description && withoutRefCodes(data.description).slice(0, 155)} styles={DETAIL_STYLES} scripts={DETAIL_SCRIPTS}>
      <Breadcrumbs items={[{ label: t('nav.stories'), href: '/historier' }, { label: storyCat(t, data.category), href: `/historier/kategori/${data.category}` }, { label: data.title }]} />
      <div class="dt-page">
        <div class="dt-main">
          <h1>{data.title}</h1>
          {data.description && (
            <p class="dt-intro">
              <InlineRefs text={data.description} />
            </p>
          )}
          {told.map(({ ref, verses }) => (
            <section class="dt-story">
              <h2>
                <a href={lhref(refPath(ref))}>{refName(ref)}</a>
              </h2>
              <VerseText bookId={ref.bookId} verses={verses} />
            </section>
          ))}
          {elsewhere.map(({ ref, verses }) => (
            <ExpandRow name={refName(ref)}>
              <VerseText bookId={ref.bookId} verses={verses} />
              <a class="fl-link" href={lhref(refPath(ref))}>{t('fl.readInChapter')}</a>
            </ExpandRow>
          ))}
        </div>
        <div class="dt-aside">
          <PrevNext label={t('nav.stories')} prev={neighbour(at - 1)} next={neighbour(at + 1)} />
        </div>
        <div class="dt-foot">
          <SongsRow songs={songs} />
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

  const places = data.references.map((ref) => ({ bookId: ref.bookId, chapter: ref.chapterId, verse: ref.fromVerseId, end: ref.toVerseId }));

  return c.html(
    <Layout {...layoutProps(c)} wide title={`${t('numbers.crumb', { n: data.number })}: ${data.meaning} — FLOGVIT.bible`} description={data.description.slice(0, 155)} styles={DETAIL_STYLES} scripts={DETAIL_SCRIPTS}>
      <Breadcrumbs items={[{ label: t('nav.numbers'), href: '/tall' }, { label: t('numbers.crumb', { n: data.number }) }]} />
      <div class="dt-page">
        <div class="dt-main">
          <h1 class="dt-number">
            <span>{data.number}</span> {data.meaning}
          </h1>
          <div class="dt-text">
            {data.description}
            {data.footnotes && data.footnotes.length > 0 && <Footnotes footnotes={data.footnotes} defaultOpen />}
          </div>
        </div>
        {places.length > 0 && (
          <aside class="dt-aside" aria-label={t('numbers.references', { n: places.length })}>
            <DetailSection title={t('numbers.references', { n: places.length })}>
              <Places places={places} />
            </DetailSection>
          </aside>
        )}
        <div class="dt-foot">
          <TopicRow itemType="number-symbolism" itemId={String(data.number)} />
        </div>
      </div>
    </Layout>,
  );
});

export default r;
