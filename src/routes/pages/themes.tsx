// Studie-innhold: /temaer, /historier, /tall (+ detaljsider).
// Portert fra ThemesPage/ThemePage/StoriesPage/StoryPage/NumberSymbolism*/Days*.
// Innholdet er JSON i DB-en (noen temaer i gammelt txt-format) og parses her.

import { Hono } from 'hono';
import type { Child } from 'hono/jsx';
import type { AppEnv } from '../../lib/session.ts';
import { Layout } from '../../views/layout.tsx';
import { banded, Cover, CoverArt } from '../../views/cover.tsx';
import { DotSymbols, NumberDots } from '../../views/number-dots.tsx';
import { minutesLabel } from '../../views/minutes.ts';
import { InlineRefs, withoutRefCodes } from '../../views/inline-refs.tsx';
import { Footnotes } from '../../views/footnotes.tsx';
import { DETAIL_SCRIPTS, DETAIL_STYLES, DetailSection, FilmsRow, Paragraphs, PassageText, Places, SongsRow, TopicRow } from '../../views/detail.tsx';
import { GroupPicture, PEOPLE_CSS } from '../../views/person.tsx';
import { ExpandRow, FELLES_CSS, FELLES_JS, GroupChips, Hits, LinkRow, ListResult, PrevNext, Section, VerseText } from '../../views/felles.tsx';
import { SearchField } from '../../views/search-field.tsx';
import { verseUrl } from '../../views/verse-display.tsx';
import { filmIndex, filmsForStory } from '../../lib/films.ts';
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
import { mostIn, PAGE_BOOK, readingMinutes } from '../../lib/covers.ts';
import { chapterReader, passages, passageSpan } from '../../lib/passages.ts';
import { faceName, find, namesElsewhere, KNOWN_STORIES, people, STORY_PARTS, storyCasts, storyRows, type StoryRow } from '../../lib/study-lists.ts';
import themeCasts from '../../lib/theme-casts.json' with { type: 'json' };
import { verseSpan } from '../../lib/verse-ref-label.ts';
import { STORY_SLUG_ALIASES } from '../../lib/story-slug-aliases.ts';
import { currentLocale, layoutProps, tFor, lhref, currentIntlTag, tEnum, type Translator } from '../../lib/i18n.ts';
import { tCtx } from '../../lib/i18n.ts';

const r = new Hono<AppEnv>();

// The parts of the stories are keys in the data, equal in every language. The
// labels are in the dictionary (`story.cat.*`, #21), the order in
// study-lists.ts.
const storyCat = (t: Translator, key: string) => tEnum(t, 'story.cat.', key);

// ---------- /temaer ----------

/** The sections of a theme; one in the old text format has a line per part, and no verses. */
const themeSections = (content: string) => {
  try {
    return (JSON.parse(content) as ThemeData).sections;
  } catch {
    return [];
  }
};

/** The parts of /temaer, in order. The labels are in the dictionary (`themes.group.*`). */
const THEME_GROUPS = ['gud', 'jesus', 'frelse', 'menigheten', 'liv-med-gud', 'hverdag', 'vanskelig', 'siste-tid', 'personer'];

/** The part a theme is in; '' when the data do not say, and then it stands last. */
const themeGroup = (content: string): string => {
  try {
    const { group = '' } = JSON.parse(content) as ThemeData;
    return THEME_GROUPS.includes(group) ? group : '';
  } catch {
    return '';
  }
};

/** The book most of a theme's verses are in. */
const themeBook = (content: string) =>
  mostIn(themeSections(content).flatMap((s) => s.verses.flatMap((ref) => (ref.verses ?? [ref.verse]).map(() => ref.bookId)))) ?? PAGE_BOOK.themes;

const THEME_CASTS: Record<string, string[]> = themeCasts;

/** Every theme with the people it is about, in the colour of its book. «Abraham - father of faith» says the rest on its own page. */
r.get('/temaer', async (c) => {
  const t = tFor(c);
  const themes = (await getAllThemes()).map((theme) => ({ id: theme.name, name: themeTitle(theme).split(' - ')[0]!, book: themeBook(theme.content), group: themeGroup(theme.content) }));
  const order = new Intl.Collator(currentIntlTag());
  const groups = [...THEME_GROUPS, ''].map((key) => ({ key, rows: themes.filter((th) => th.group === key).sort((a, b) => order.compare(a.name, b.name)) })).filter((g) => g.rows.length > 0);

  return c.html(
    <Layout {...layoutProps(c)} {...banded({ book: PAGE_BOOK.themes, title: t('nav.themes'), sub: t('themes.count', { n: themes.length }) })}
      wide title={`${t('themes.title')} — FLOGVIT.bible`} description={t('themes.meta')} styles={[FELLES_CSS, PEOPLE_CSS]}>
      {groups.map(({ key, rows }) => (
        <Section title={key && tEnum(t, 'themes.group.', key)}>
          <div class="person-tiles person-groups" data-live-list>
            {rows.map((th) => (
              <a href={lhref(`/temaer/${encodeURIComponent(th.id)}`)}>
                <GroupPicture ids={THEME_CASTS[th.id] ?? []} book={th.book} cls="person-wide" />
                <b>{th.name}</b>
              </a>
            ))}
          </div>
        </Section>
      ))}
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
    <Layout {...layoutProps(c)}
      {...banded({ book: themeBook(theme.content), title, open: true, back: { href: '/temaer', label: t('nav.themes') } })}
      wide title={`${title} — FLOGVIT.bible`} description={(json?.introduction && withoutRefCodes(json.introduction).slice(0, 155)) || `${t('themes.studyFallback')}: ${title}`} styles={DETAIL_STYLES} scripts={DETAIL_SCRIPTS}>
      <div class="dt-page">
        {json?.introduction && (
          <div class="dt-head">
            <p class="dt-intro">
              <InlineRefs text={json.introduction} />
            </p>
          </div>
        )}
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
              {s.description && <Paragraphs text={s.description} />}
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

/** Stories with who is in each: the picture and the names, or the cover of the book when nobody is. */
async function StoryList({ stories, large = 0, end }: { stories: StoryRow[]; large?: number; end?: (s: StoryRow) => Child }) {
  const [casts, who] = [await storyCasts(), await people()];
  const row = (s: StoryRow) => {
    const cast = who(casts[s.slug] ?? []);
    return { s, ids: cast.map((p) => p.id), names: cast.map((p) => faceName(p.name)).join(', '), book: s.ref?.bookId ?? PAGE_BOOK.stories };
  };
  return (
    <>
      {large > 0 && (
        <div class="person-tiles person-large" data-live-list>
          {stories.slice(0, large).map(row).map(({ s, ids, names, book }) => (
            <a href={lhref(`/historier/${s.slug}`)}>
              <GroupPicture ids={ids} book={book} cls="person-wide" />
              <b>{s.title}</b>
              <small>{names}</small>
            </a>
          ))}
        </div>
      )}
      <div class="fl-list story-list" data-live-list>
        {stories.slice(large).map(row).map(({ s, ids, names, book }) => (
          <LinkRow path={`/historier/${s.slug}`} name={s.title} line={names} end={end?.(s)}
            cover={ids.length > 0 ? <GroupPicture ids={ids} book={book} /> : <span class="story-cover"><Cover book={book} /></span>} />
        ))}
      </div>
    </>
  );
}

/** /historier: the 16 parts in the order of the Bible (#343), or what a search finds. */
r.get('/historier', async (c) => {
  const t = tFor(c);
  const query = c.req.query('q')?.trim() ?? '';
  const stories = await storyRows();
  const known = KNOWN_STORIES.flatMap((slug) => stories.find((s) => s.slug === slug) ?? []);
  const alsoCalled = query ? await namesElsewhere('stories') : () => [];
  const hits = query ? find(stories, query, (s) => s.title, (s) => s.search, (s) => alsoCalled(s.slug)) : [];

  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({ book: PAGE_BOOK.stories, title: t('stories.title'), sub: t('stories.inParts', { n: stories.length, parts: STORY_PARTS.length }) })}
      wide title={`${t('stories.title')} — FLOGVIT.bible`} description={t('stories.meta')} noindex={query.length > 0} styles={[FELLES_CSS, 'tiles.css', PEOPLE_CSS]} scripts={[FELLES_JS]}>
      <div class="fl-page">
        <SearchField action="/historier" query={query} placeholder={t('stories.searchAmong', { n: stories.length })} />
        <ListResult>
          {query ? (
            <>
              <Hits query={query} n={hits.length} shown={STORY_HITS} none={t('stories.noMatch')} />
              <StoryList stories={hits.slice(0, STORY_HITS)} end={(s) => s.ref && `${bookAbbrById(s.ref.bookId)} ${verseSpan(s.ref)}`} />
            </>
          ) : (
            <>
            <StoryList stories={known} large={2} />
            <h2 class="fl-count">{t('stories.allParts')}</h2>
            <div class="tiles">
              {STORY_PARTS.map((part) => (
                <a class={`tile tile-art book-${part.cover}`} href={lhref(`/historier/kategori/${part.key}`)}>
                  <CoverArt book={part.cover} />
                  <span class="tile-name">{storyCat(t, part.key)}</span>
                  <span class="tile-line">{t('stories.count', { n: stories.filter((s) => s.category === part.key).length })}</span>
                </a>
              ))}
            </div>
            </>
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
    <Layout {...layoutProps(c)}
      {...banded({ book: part.cover, title: name, sub: `${partBooks(part)} · ${t('stories.count', { n: stories.length })}`, back: { href: '/historier', label: t('nav.stories') } })}
      wide title={`${name} — ${t('stories.title')} — FLOGVIT.bible`} description={`${t('stories.title')}: ${name}. ${partBooks(part)}.`} styles={[FELLES_CSS, PEOPLE_CSS]} scripts={[FELLES_JS]}>
      <div class="fl-page">
        {books.length > 1 && (
          <GroupChips label={t('st.book')} all={t('stories.allBooks')} groups={books.map((b) => ({ id: b.id, name: b.name, count: b.rows.length }))} />
        )}
        {books.map((b) => (
          <Section title={b.name} group={b.id}>
            <StoryList stories={b.rows} end={(s) => s.ref && verseSpan(s.ref)} />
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
  const films = filmsForStory(await filmIndex(), currentLocale(), data.references);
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
  const part = STORY_PARTS.find((p) => p.key === data.category);
  const words = told.flatMap((x) => x.verses).reduce((n, v) => n + v.text.split(/\s+/).length, 0);
  const refName = (ref: StoryReference) => `${bookNameById(ref.bookId)} ${verseSpan(ref)}`;

  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({
        book: whole[0]?.ref.bookId ?? part?.cover ?? PAGE_BOOK.stories,
        title: data.title,
        sub: whole[0] && `${refName(whole[0].ref)} · ${minutesLabel(readingMinutes(words), t)}`,
        open: true,
        back: { href: `/historier/kategori/${data.category}`, label: storyCat(t, data.category) },
      })}
      wide title={`${data.title} — FLOGVIT.bible`} description={data.description && withoutRefCodes(data.description).slice(0, 155)} styles={DETAIL_STYLES} scripts={DETAIL_SCRIPTS}>
      <div class="dt-page">
        <div class="dt-main">
          {data.description && (
            <p class="dt-intro">
              <InlineRefs text={data.description} />
            </p>
          )}
          {told.map(({ ref, verses }) => (
            <section class="dt-story">
              {told.length > 1 && <h2>{refName(ref)}</h2>}
              <VerseText bookId={ref.bookId} verses={verses} />
              <a class="fl-link" href={lhref(refPath(ref))}>{t('fl.readInChapter')}</a>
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
          <FilmsRow films={films} />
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
  /** The book the number is mentioned most in. */
  book: number;
  search: string;
}

const numberBook = (data: NumberSymbolismData) => mostIn(data.references.map((ref) => ref.bookId)) ?? PAGE_BOOK.numbers;

const NUMBER_GROUPS: [number, number][] = [[1, 12], [13, 99], [100, 999], [1000, Infinity]];

/** «The number 11 stands for disorder»: the number is above it, so the line begins with what it means. */
const withoutNumber = (meaning: string, n: number) => {
  const rest = meaning.replace(new RegExp(`^\\p{L}+ ${n} \\p{L}+ `, 'u'), '');
  return rest === meaning ? meaning : rest.charAt(0).toUpperCase() + rest.slice(1);
};

/** Each number with its dots: large tiles say what it means, small ones only which it is. */
function NumberTiles({ rows, small }: { rows: NumberRow[]; small?: boolean }) {
  const t = tCtx();
  const bare = rows.filter((n) => !n.meaning);
  return (
    <>
      <div class={small ? 'tiles tiles-small' : 'tiles tiles-numbers'}>
        {rows.filter((n) => n.meaning).map((n) => (
          <a class={`tile tile-number book-${n.book}`} href={lhref(`/tall/${n.number}`)}>
            <span class="tile-number-head">
              <span class="tile-digits">{n.number}</span>
              <NumberDots n={n.number} />
            </span>
            <span class={small ? 'sr-only' : 'tile-line'}>{withoutNumber(n.meaning, n.number)}</span>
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
      return { number: n.number, meaning: d.meaning ?? '', book: numberBook(d), search: `${d.meaning} ${d.description}`.toLowerCase() };
    } catch {
      return { number: n.number, meaning: '', book: PAGE_BOOK.numbers, search: '' };
    }
  });
  const alsoCalled = query ? await namesElsewhere('number_symbolism') : () => [];
  const digits = query.replace(/[\s.,]/g, '');
  const hits = /^\d+$/.test(digits)
    ? numbers.filter((n) => String(n.number).startsWith(digits)).sort((a, b) => a.number - b.number)
    : find(numbers, query, (n) => n.meaning, (n) => n.search, (n) => alsoCalled(n.number));

  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({ book: PAGE_BOOK.numbers, title: t('nav.numbers'), sub: t('numbers.lead', { n: numbers.length }) })}
      wide title={`${t('nav.numbers')} — FLOGVIT.bible`} description={t('numbers.meta')} noindex={query.length > 0} styles={[FELLES_CSS, 'tiles.css']} scripts={[FELLES_JS]}>
      <div class="fl-page">
        <DotSymbols />
        <SearchField action="/tall" query={query} placeholder={t('numbers.searchPh')} />
        <ListResult>
          {query ? (
            <>
              <Hits query={query} n={hits.length} none={t('numbers.noMatch')} />
              <NumberTiles rows={hits} />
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
                  <NumberTiles rows={rows} small={from > 1} />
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
    <Layout {...layoutProps(c)}
      {...banded({ book: numberBook(data), title: String(data.number), sub: withoutNumber(data.meaning, data.number), open: true, back: { href: '/tall', label: t('nav.numbers') } })}
      wide title={`${t('numbers.crumb', { n: data.number })}: ${data.meaning} — FLOGVIT.bible`} description={data.description.slice(0, 155)} styles={DETAIL_STYLES} scripts={DETAIL_SCRIPTS}>
      <div class="dt-page">
        <div class="dt-main">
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
