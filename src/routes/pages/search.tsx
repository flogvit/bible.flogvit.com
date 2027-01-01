// /sok — one search for verses, words, people, topics and original words (#331).
// The lookup is lib/search.ts, shared with the quick search. Every choice on the
// page is a link, so it works without JavaScript; search.js only adds «show
// more» in place and hides what the reader has turned off.

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { SearchField } from '../../views/search-field.tsx';
import { Layout } from '../../views/layout.tsx';
import { Cover, CoverArt } from '../../views/cover.tsx';
import { PEOPLE_CSS, PersonFace } from '../../views/person.tsx';
import { ScenePicture, SCENES_CSS, StoryPicture } from '../../views/story.tsx';
import { ThemePicture } from '../../views/theme.tsx';
import { PAGE_BOOK } from '../../lib/covers.ts';
import {
  defaultBibleForLanguage, getBibleEditions, getVerse, normalizeBibleId, searchDays, searchDictionary, searchGospelParallels, searchImportantWords,
  searchNumberSymbolism, searchPersons, searchProphecies, searchReadingPlans, searchStories, searchThemes,
  searchTimelineEvents, themeTitle,
} from '../../lib/bible.ts';
import { bookNameById, bookNameByShort, booksData, getBookInfoById } from '../../lib/books-data.ts';
import { searchCommentary } from '../../lib/commentary-data.ts';
import { rememberedSearch } from '../../lib/content-cache.ts';
import { onSearchConnection } from '../../lib/db.ts';
import { currentLocale, layoutProps, lhref, tCtx, tFor } from '../../lib/i18n.ts';
import {
  bookBySlug, calledThat, findArticle, findCreed, findOriginalWord, findPassage, findPerson, findTheme, inTestament, isOriginalScript, markedParts, neighbour,
  originalMatcher, placesOf, placesWith, recall, relatedGreek, versesAt,
  type Known, type NamedHit, type OriginalWord, type PassageHit, type Place, type Recalled, type Testament, type VerseHit, type WordPlaces,
} from '../../lib/search.ts';
import { likeParts, named, searchIndexStamp, thingsLike, versesLike, type LikeVerses, type ThingKind } from '../../lib/search-index.ts';
import { NEAR } from '../../lib/search-words.ts';
import { currentContentLanguage } from '../../lib/lang.ts';
import { CATALOG_PATHS, listCatalog, type Shelf } from '../../lib/publications.ts';
import { foundIn } from '../../lib/publication-search.ts';
import { scenePicture, storyPicture, type SceneKind } from '../../lib/story-pictures.ts';
import { toUrlSlug } from '../../lib/url-utils.ts';
import { verseRefLabel, verseRefName, verseSpan } from '../../lib/verse-ref-label.ts';
import { WORDS_PATH } from '../../lib/words-path.ts';

const r = new Hono<AppEnv>();

const PAGE_SIZE = 20;
/** In all of the Bible: so many books on a page, and so many verses of each. */
const BOOKS = 8;
const OF_EACH = 3;
/** So many of the words like the query are named on the page. */
const WORDS_LIKE = 6;
const TESTAMENT_PARAM: Record<Testament, string> = { ot: 'gt', nt: 'nt' };

// ---------- the other kinds of hits ----------

interface Row {
  href: string;
  title: string;
  line?: string;
  /** The commentary the hit is from (#286): search.js hides one the reader has turned off. */
  work?: string;
  /** The id of an event on a timeline, for its picture. */
  event?: string;
}

interface Kind {
  key: string;
  name: string;
  rows: Row[];
}

const line = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(' · ') || undefined;

const KIND_OF: Record<ThingKind, string | null> = {
  passage: null, person: 'persons', theme: 'themes', word: 'words', story: 'stories', prophecy: 'prophecies', parallel: 'parallels', timeline: 'timeline', day: 'days', plan: 'plans',
};
/** With so many that have the word itself, those with a word like it are in the way. */
const ENOUGH = 5;
const MOST_LIKE = 20;

/** After what has the query as typed: what has it in other words (#404). */
function addLike(kinds: Kind[], query: string): void {
  const names = new Map(named(query, currentContentLanguage()).map((k) => [k.url + k.title, k.score]));
  const score = (k: Known) => (names.get(k.url + k.title) ?? 0) + k.score;
  const like = Map.groupBy(thingsLike(query, currentContentLanguage()), (k) => KIND_OF[k.kind]);
  for (const kind of kinds) {
    // An event on a book's own timeline has no address, so under the same title it says nothing new.
    const there = new Set(kind.rows.flatMap((row) => [row.href + row.title, `/tidslinje${row.title}`]));
    const near = kind.rows.length < ENOUGH ? 0 : NEAR.ending;
    const more = (like.get(kind.key) ?? []).filter((k) => k.score >= near && !there.has(k.url + k.title));
    kind.rows.push(...more.sort((a, b) => score(b) - score(a)).slice(0, MOST_LIKE).map((k) => ({ href: k.url, title: k.title, line: k.line || undefined })));
  }
}

async function otherKinds(query: string): Promise<Kind[]> {
  const t = tCtx();
  // Without a letter there is no name to find, and the lookups read % and _ as «anything».
  if (!/[\p{L}\p{N}]/u.test(query)) return [];
  const persons = await searchPersons(query);
  const themes = await searchThemes(query);
  const stories = await searchStories(query);
  const prophecies = await searchProphecies(query);
  const words = await searchImportantWords(query);
  const articles = await searchDictionary(query);
  const parallels = await searchGospelParallels(query);
  const timeline = await searchTimelineEvents(query);
  const numbers = await searchNumberSymbolism(query);
  const days = await searchDays(query);
  const plans = await searchReadingPlans(query);
  const commentary = await searchCommentary(query);
  const kinds: Kind[] = [
    { key: 'persons', name: t('nav.persons'), rows: persons.map((p) => ({ href: `/personer/${p.id}`, title: p.name, line: line(p.title, p.summary) })) },
    { key: 'themes', name: t('nav.themes'), rows: themes.map((th) => ({ href: `/temaer/${encodeURIComponent(th.name)}`, title: themeTitle(th) })) },
    { key: 'stories', name: t('nav.stories'), rows: stories.map((s) => ({ href: `/historier/${s.slug}`, title: s.title, line: line(s.description) })) },
    { key: 'prophecies', name: t('nav.prophecies'), rows: prophecies.map((p) => ({ href: `/profetier#${p.id}`, title: p.title, line: line(p.prophecy_ref, p.explanation) })) },
    {
      key: 'words',
      name: t('set.type.words'),
      rows: [
        ...articles.map((a) => ({ href: `/viktige-ord/${a.id}`, title: a.title, line: a.introduction })),
        ...words.map((w) => ({
          href: `/${toUrlSlug(w.book_short_name)}/${w.chapter}`,
          title: w.word,
          line: line(`${bookNameByShort(w.book_short_name)} ${w.chapter}`, w.explanation),
        })),
      ],
    },
    { key: 'parallels', name: t('nav.parallels'), rows: parallels.map((p) => ({ href: `/paralleller/${p.id}`, title: p.title, line: line(p.section_name) })) },
    { key: 'timeline', name: t('nav.timeline'), rows: timeline.map((e) => ({ href: e.timeline_type === 'bible' && e.period_id ? `/tidslinje/${e.period_id}#${e.id}` : '/tidslinje', title: e.title, line: line(e.year_display, e.description), event: e.id })) },
    {
      key: 'numberSymbolism',
      name: t('nav.numbers'),
      rows: numbers.map((n) => ({ href: `/tall/${n.number}`, title: t('num.theNumber', { n: n.number }), line: line(n.meaning) })),
    },
    { key: 'days', name: t('nav.days'), rows: days.map((d) => ({ href: `/dager/${d.id}`, title: d.name, line: line(d.description) })) },
    { key: 'plans', name: t('set.type.plans'), rows: plans.map((p) => ({ href: `/leseplan/${p.id}`, title: p.name, line: line(p.category, p.description) })) },
    {
      key: 'commentary',
      name: t('set.type.commentary'),
      rows: commentary.flatMap((h) => {
        const book = getBookInfoById(h.bookId);
        return book
          ? [{
              href: `/${toUrlSlug(book.short_name)}/${h.chapter}#cm-${h.work}-${h.part}`,
              title: verseRefName(h.bookId, h.chapter, h.verse ?? undefined),
              line: line(h.author ?? h.workTitle, h.snippet),
              work: h.work,
            }]
          : [];
      }),
    },
  ];
  // What is called the query comes before what only mentions it.
  const q = query.toLowerCase();
  const says = (row: Row) => (row.title.toLowerCase().includes(q) ? 0 : 1);
  for (const kind of kinds) if (kind.key !== 'commentary') kind.rows.sort((a, b) => says(a) - says(b));
  addLike(kinds, query);
  return kinds.filter((k) => k.rows.length > 0);
}

/**
 * What readers have shared in the open catalogue (#647). Never remembered with the rest of a
 * search: what its author takes back, or a reviewer takes down, is gone at once.
 */
async function sharedKinds(query: string): Promise<Kind[]> {
  const t = tCtx();
  const shelves: [Shelf, Kind['key'], string][] = [['devotionals', 'manuscripts', t('nav.manuscripts')], ['readingPlans', 'sharedPlans', t('op.catalog')]];
  const kinds: Kind[] = [];
  for (const [shelf, key, name] of shelves) {
    const { items } = await listCatalog(1, undefined, shelf, { q: query });
    kinds.push({
      key,
      name,
      rows: items.map((p) => {
        const { text, part } = foundIn(p, query);
        return { href: `${CATALOG_PATHS[shelf]}/${p.slug}${part ? `/${part}` : ''}`, title: p.title, line: line(p.authorName, text) };
      }),
    });
  }
  return kinds.filter((k) => k.rows.length > 0);
}

// ---------- parts of the page ----------

type Link = (change: Record<string, string | undefined>) => string;

function Examples() {
  const t = tCtx();
  const examples = [
    [verseRefLabel(43, 3, 16), t('s.aVerse')],
    [verseRefLabel(45, 8), t('s.aChapter')],
    [t('s.exWord'), t('s.aWord')],
    [t('s.exPerson'), t('s.aPerson')],
  ] as const;
  return (
    <>
      <ul class="sr-examples">
        {examples.map(([q, what]) => (
          <li>
            <a class="sr-row sr-example" href={lhref(`/sok?q=${encodeURIComponent(q)}`)} rel="nofollow">
              <span class="sr-example-q">{q}</span>
              <span class="sr-line">{what}</span>
            </a>
          </li>
        ))}
      </ul>
      <a class="sr-browse" href={lhref('/')}>{t('s.browse')}</a>
    </>
  );
}

function PassageCard({ hit, near }: { hit: PassageHit; near: PassageHit | null }) {
  const t = tCtx();
  const chapters = hit.book.chapters === 1 ? t('s.oneChapter') : t('s.chapters', { n: hit.book.chapters });
  const about = !hit.chapter ? chapters : hit.tooFar === 'verse' ? t('s.versesInChapter', { n: hit.verseCount ?? 0 }) : undefined;
  return (
    <>
      <section class="sr-best" data-best="passage">
        <h1 class="sr-best-title">{hit.title}</h1>
        {hit.verses.length > 0 && (
          <p class="sr-best-text">
            {hit.verses.map((v) => (
              <>
                {hit.verses.length > 1 && <span class="fl-verse-num">{v.verse} </span>}
                {v.text}{' '}
              </>
            ))}
          </p>
        )}
        {about && <p class="sr-line">{about}</p>}
        <a class="fl-action is-main" href={lhref(hit.url)}>
          {hit.verses.length ? t('fl.readInChapter') : hit.chapter ? t('s.readChapter') : t('s.openBook')}
        </a>
      </section>
      {near && (
        <>
          <h2 class="sr-small-head">{t('s.didYouMean')}</h2>
          <a class="sr-row sr-verse" href={lhref(near.url)}>
            <span class="sr-ref">{near.title}</span>
            <span class="sr-text">{near.verses[0]!.text}</span>
          </a>
        </>
      )}
    </>
  );
}

/** A passage or a story by the name people know it by, with those that nearly are called the same. */
function KnownCard({ known, text }: { known: Known[]; text?: string }) {
  const t = tCtx();
  const [hit, ...others] = known;
  if (!hit) return null;
  const isStory = hit.kind === 'story';
  const story = isStory ? hit.url.slice(STORY.length) : hit.story;
  return (
    <section class="sr-best" data-best={hit.kind}>
      {story && storyPicture(story) && <StoryPicture slug={story} cls="sr-scene" alone />}
      <h2 class="sr-best-title">{hit.title}</h2>
      <p class="sr-line">{isStory ? t('s.story') : hit.line}</p>
      {(isStory ? hit.line : text) && <p class="sr-best-text">{isStory ? hit.line : text}</p>}
      <div class="sr-best-links">
        <a class="fl-action is-main" href={lhref(hit.url)}>{isStory ? t('cmdk.open') : t('fl.readInChapter')}</a>
        {hit.story && <a class="fl-action" href={lhref(`/historier/${hit.story}`)}>{t('s.story')}</a>}
      </div>
      {others.map((o) => (
        <a class="sr-row sr-other" href={lhref(o.url)}>
          <span class="sr-other-title">{o.title}</span>
          <span class="sr-line">{o.line}</span>
        </a>
      ))}
    </section>
  );
}

/** The verse someone remembers, and where it stands as they typed it. */
function RecalledCard({ hit }: { hit: Recalled & { edition?: string } }) {
  const t = tCtx();
  return (
    <section class="sr-best" data-best="recalled">
      <p class="sr-line">{t('s.recalled')}</p>
      <h2 class="sr-best-title">{hit.title}</h2>
      <p class="sr-best-text">{hit.text}</p>
      {hit.other && <p class="sr-line">{t('s.readsIn', { edition: hit.edition ?? hit.other.bible })} {hit.other.text}</p>}
      <a class="fl-action is-main" href={lhref(hit.url)}>{t('fl.readInChapter')}</a>
    </section>
  );
}

function PersonCard({ person }: { person: NamedHit }) {
  return (
    <a class="sr-best sr-person" href={lhref(person.url)} data-best="person">
      <PictureOf href={person.url} />
      <span class="sr-best-title">{person.title}</span> <span class="sr-line">{tCtx()('badge.person')}</span>
      <span class="sr-person-line">{person.line}</span>
    </a>
  );
}

/** A topic, the article on the word, and an original word with the same meaning. */
function Tiles({ theme, article, creed, word }: { theme: NamedHit | null; article: NamedHit | null; creed: NamedHit | null; word: OriginalWord | null }) {
  const t = tCtx();
  if (!theme && !article && !creed && !word) return null;
  return (
    <div class="sr-tiles">
      {theme && (
        <a class="sr-tile" href={lhref(theme.url)}>
          <ThemePicture id={decodeURIComponent(theme.url.slice(THEME.length))} cls="person-theme" alone />
          <span class="sr-line">{t('s.theme')}</span> <span class="sr-tile-name">{theme.title}</span>
        </a>
      )}
      {article && (
        <a class="sr-tile" href={lhref(article.url)}>
          <ScenePicture kind="words" id={article.url.slice(WORDS_PATH.length + 1)} cls="person-theme" alone />
          <span class="sr-line">{t('ins.word')}</span> <span class="sr-tile-name">{article.title}</span>
        </a>
      )}
      {creed && (
        <a class="sr-tile" href={lhref(creed.url)}>
          <span class="sr-line">{t('conf.name')}</span> <span class="sr-tile-name">{creed.title}</span>
        </a>
      )}
      {word && (
        <a class="sr-tile" href={lhref(`/sok?q=${encodeURIComponent(word.word)}`)} rel="nofollow">
          <span class="sr-line">{t(word.language === 'greek' ? 's.greek' : 's.hebrew', { n: word.verses })}</span>{' '}
          <span class="sr-tile-name" lang={word.language === 'greek' ? 'el' : 'he'}>{word.word}</span>
        </a>
      )}
    </div>
  );
}

function VerseRows({ verses, cut, word }: { verses: VerseHit[]; cut: (text: string) => { text: string; hit: boolean }[]; word: OriginalWord | null }) {
  const isWord = word ? originalMatcher(word) : () => false;
  const parts = (text: string) => cut(text).map((p) => (p.hit ? <mark>{p.text}</mark> : p.text));
  return (
    <>
      {verses.map((v) => (
        <a class="sr-row sr-verse" href={lhref(`/${toUrlSlug(v.book_short_name)}/${v.chapter}#v${v.verse}`)}>
          <span class="sr-ref">
            <span class="sr-only">{bookNameById(v.book_id)} </span>
            {verseSpan({ startChapter: v.chapter, startVerse: v.verse, endChapter: v.chapter, endVerse: v.verse })}
          </span>
          <span class="sr-text">{parts(v.text)}</span>
          {word && v.original && (
            <span class="sr-original" lang={word.language === 'greek' ? 'el' : 'he'} dir={word.language === 'greek' ? 'ltr' : 'rtl'}>
              {v.original.split(/(\s+)/).map((w) => (isWord(w) ? <mark>{w}</mark> : w))}
            </span>
          )}
        </a>
      ))}
    </>
  );
}

/** The picture of what a row leads to. An event on a book's own timeline has a picture and no address. */
function PictureOf({ href, event }: { href: string; event?: string }) {
  if (event && scenePicture('events', event)) return <ScenePicture kind="events" id={event} cls="person-theme" />;
  if (href.startsWith(PERSON)) return <PersonFace id={href.slice(PERSON.length)} />;
  if (href.startsWith(THEME)) return <ThemePicture id={decodeURIComponent(href.slice(THEME.length))} cls="person-theme" />;
  for (const [at, kind] of SCENES) {
    const id = at.exec(href)?.[1];
    if (id) return <ScenePicture kind={kind} id={id} cls="person-theme" />;
  }
  return null;
}
const PERSON = '/personer/';
const THEME = '/temaer/';
const STORY = '/historier/';
const SCENES: [RegExp, SceneKind][] = [
  [/^\/historier\/(.+)/, 'stories'], [/^\/viktige-ord\/(.+)/, 'words'], [/^\/dager\/(.+)/, 'days'], [/^\/tidslinje\/.+#(.+)/, 'events'], [/^\/profetier#(.+)/, 'prophecies'], [/^\/paralleller\/(.+)/, 'parallels'],
];

function OtherRows({ rows }: { rows: Row[] }) {
  return (
    <>
      {rows.map((row) => (
        <a class="sr-row sr-other" href={lhref(row.href)} data-commentary-work={row.work}>
          <PictureOf href={row.href} event={row.event} />
          <span class="sr-other-title">{row.title}</span>
          {row.line && <span class="sr-line">{row.line}</span>}
        </a>
      ))}
    </>
  );
}

/** What the page shows verses from. */
interface Within {
  testament?: Testament;
  bookId?: number;
}

/** Where in the Bible the verses are: the 66 books in their colours, and a press leaves only that one. */
function Where({ byBook, within, link }: { byBook: Map<number, number>; within: Within; link: Link }) {
  const t = tCtx();
  const most = Math.max(...byBook.values());
  const sum = (which: Testament) => [...byBook].reduce((n, [id, k]) => n + (inTestament(id, which) ? k : 0), 0);
  const isIn = (id: number) => (within.bookId ? id === within.bookId : !within.testament || inTestament(id, within.testament));
  return (
    <nav class="sr-where" aria-label={t('s.where')}>
      <div class="sr-bars">
        {booksData.map(({ id, short_name }) => {
          const n = byBook.get(id);
          if (!n) return <span class="sr-bar" />;
          return (
            <a
              class={`sr-bar book-mark book-${id}${isIn(id) ? '' : ' is-out'}`}
              href={link({ bok: within.bookId === id ? undefined : toUrlSlug(short_name) })}
              style={`--n:${id}`}
              rel="nofollow"
              aria-label={`${bookNameById(id)}: ${n}`}
              aria-current={within.bookId === id ? 'true' : undefined}
              title={`${bookNameById(id)}: ${n}`}
            >
              <span style={`height:${((n / most) * 100).toFixed(1)}%`} />
            </a>
          );
        })}
      </div>
      <div class="sr-parts">
        {(['ot', 'nt'] as const).map((which) => {
          const on = !within.bookId && within.testament === which;
          return sum(which) > 0 && (
            <a href={link({ del: on ? undefined : TESTAMENT_PARAM[which], bok: undefined })} rel="nofollow" aria-current={on ? 'true' : undefined}>
              {t(`st.${which}`)} <span class="sr-n">{sum(which)}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}

/** The books with the most of them, beside the verses on a wide screen. */
function Most({ byBook, link }: { byBook: Map<number, number>; link: Link }) {
  if (byBook.size < 2) return null;
  const top = [...byBook].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 10);
  return (
    <aside class="sr-most">
      <h2 class="sr-most-head">{tCtx()('s.mostHits')}</h2>
      {top.map(([id, n]) => (
        <a class="sr-most-book" href={link({ bok: toUrlSlug(getBookInfoById(id)!.short_name) })} rel="nofollow">
          <Cover book={id} />
          <span class="fl-row-name">{bookNameById(id)}</span>
          <span class="sr-n">{n}</span>
        </a>
      ))}
    </aside>
  );
}

// ---------- /sok ----------

/** All that a query finds, whichever part of it the page shows. */
interface Found extends WordPlaces {
  /** The original word the verses are of, when they are not of the query as it stands. */
  word: OriginalWord | null;
  person: NamedHit | null;
  theme: NamedHit | null;
  article: NamedHit | null;
  creed: NamedHit | null;
  kinds: Kind[];
  related: OriginalWord | null;
  known: Known[];
  /** It is called just that: it goes before a person. */
  exact: boolean;
  /** The first verse of the passage that is known by the query. */
  knownText?: string;
  recalled: (Recalled & { edition?: string }) | null;
  /** The verses that have it in other words. */
  like: LikeVerses | null;
}

/**
 * One lookup after the other: the searches have one connection to the database
 * between them, and the rest are the pages' (#382).
 */
async function find(query: string, bible: string, passage: boolean): Promise<Found> {
  const typed = isOriginalScript(query) ? await findOriginalWord(query) : null;
  const none: WordPlaces = { places: [], whole: [], inside: [], marks: [] };
  const own = typed ? none : await placesWith(query, bible);
  const { known, person, theme, exact } = typed
    ? { known: [], person: null, theme: null, exact: false }
    : calledThat(query, await findPerson(query), await findTheme(query));
  const article = typed ? null : await findArticle(query);
  const creed = typed ? null : await findCreed(query);
  const kinds = await otherKinds(query);
  const like = typed ? null : versesLike(query, bible);
  // «agape» is in no translation, but it is a Greek word: those are its verses. A word that sounds like it is nearer.
  const isLike = Boolean(like?.places.length) && like?.guess !== 'spelling';
  const word = typed ?? (own.places.length || isLike ? null : await findOriginalWord(query));
  const at = word ? { ...none, places: await placesOf(word) } : own;
  const related = word || person || passage ? null : await relatedGreek(query, at.places);
  const recalled = typed || exact || own.places.length ? null : await recall(query, bible);
  const edition = recalled?.other && (await getBibleEditions()).find((e) => e.id === recalled.other!.bible)?.name_native;
  const first = known[0]?.kind === 'passage' ? await firstVerse(known[0].url, bible) : undefined;
  return { ...at, word, person, theme, article, creed, kinds, related, known, exact, knownText: first, recalled: recalled && { ...recalled, edition }, like: word ? null : like };
}

/** The text of the verse an address of a passage begins at. */
async function firstVerse(url: string, bible: string): Promise<string | undefined> {
  const [, slug, chapter, verse] = /^\/([^/]+)\/(\d+)(?:#v(\d+))?/.exec(url) ?? [];
  const book = bookBySlug(slug);
  return book && (await getVerse(book.id, Number(chapter), Number(verse ?? 1), bible))?.text;
}

r.get('/sok', async (c) => {
  const t = tFor(c);
  const query = (c.req.query('q') || '').trim().replace(/\s+/g, ' ').slice(0, 200);
  const side = Math.max(1, parseInt(c.req.query('side') || '1', 10) || 1);
  const askedBible = normalizeBibleId(c.req.query('bible')) || undefined;
  const bible = askedBible ?? (await defaultBibleForLanguage());
  const del = c.req.query('del');
  const testament: Testament | undefined = del === 'gt' ? 'ot' : del === 'nt' ? 'nt' : undefined;
  const book = bookBySlug(c.req.query('bok'));
  const ord = c.req.query('ord');
  const link: Link = (change) => {
    const params = new URLSearchParams();
    const now = { q: query, bible: askedBible, slag: c.req.query('slag'), del: testament && TESTAMENT_PARAM[testament], bok: book && toUrlSlug(book.short_name), ord, side: undefined };
    for (const [key, value] of Object.entries({ ...now, ...change })) if (value) params.set(key, value);
    return lhref(`/sok?${params}`);
  };

  const page = (body: unknown) =>
    c.html(
      <Layout {...layoutProps(c)}
        title={query ? `${t('search.title')}: ${query} — FLOGVIT.bible` : `${t('search.title')} — FLOGVIT.bible`}
        description={t('s.meta')}
        // With a query the address is anyone's, not ours (#41). The empty page is
        // a real one, in the sitemap.
        noindex={query.length > 0}
        wide
        book={PAGE_BOOK.search}
        band={
          <div class="band sr-band">
            <div class="band-in">
              <div class="sr-art"><CoverArt book={PAGE_BOOK.search} cls="band-art" /></div>
              <SearchField query={query} bible={askedBible} />
            </div>
          </div>
        }
        styles={['felles.css', 'search.css', PEOPLE_CSS, SCENES_CSS]}
        scripts={['search.js']}
      >
        <div class="sr-page">
          {body as never}
        </div>
      </Layout>,
    );

  if (!query) {
    return page(<><h1 class="sr-empty-title">{t('s.empty')}</h1><Examples /></>);
  }
  if (query.length < 2) return page(<p class="sr-line" role="status">{t('search.minChars')}</p>);

  const passage = await findPassage(query, bible);
  if (passage?.chapter) return page(<PassageCard hit={passage} near={await neighbour(passage, bible)} />);

  // The next page, a testament, a book and the ways a word stands are the same search (#382).
  const found = await rememberedSearch(
    `${currentLocale()}/${bible}/${searchIndexStamp()}/${query}`, () => onSearchConnection(() => find(query, bible, Boolean(passage))),
  );
  const kinds = [...found.kinds, ...(await onSearchConnection(() => sharedKinds(query)))];
  const { marks, word, person, theme, article, creed, related, known, recalled, like } = found;
  // «jul» is three verses, and stands inside «skjult» in three hundred.
  const likes = like?.places ?? [];
  const isLike = likes.length > 0 && (ord === 'lik' ? likes.length > found.places.length : !found.places.length && ord !== 'inni');
  const how = isLike ? 'like' : ord === 'helt' && found.whole.length ? 'whole' : found.inside.length && (ord === 'inni' || !found.places.length) ? 'inside' : 'starts';
  const places = how === 'like' ? likes : how === 'whole' ? found.whole : how === 'inside' ? [...found.places, ...found.inside].sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]) : found.places;
  const all = places.length;
  const byBook = new Map([...Map.groupBy(places, ([id]) => id)].map(([id, at]) => [id, at.length]));
  if (!all && !kinds.length && !person && !creed && !passage && !known.length && !recalled) {
    return page(
      <>
        <h1 class="sr-empty-title">{t('search.noHits', { q: query })}</h1>
        <p class="sr-line">{t('s.tryThese')}</p>
        <Examples />
      </>,
    );
  }

  const chips = [...(all ? [{ key: 'vers', name: t('s.verses'), n: all, works: undefined as string | undefined }] : []),
    ...kinds.map((k) => ({
      key: k.key, name: k.name, n: k.rows.length,
      works: k.key === 'commentary' ? [...new Set(k.rows.map((row) => row.work))].join(' ') : undefined,
    }))];
  const chosen = chips.find((chip) => chip.key === c.req.query('slag'))?.key ?? chips[0]?.key;
  const list = kinds.find((k) => k.key === chosen);
  // Few verses, or those of one book, one after the other; else some of each book.
  const inside = places.filter(([id]) => (book ? id === book.id : !testament || inTestament(id, testament)));
  const books = [...Map.groupBy(inside, ([id]) => id)];
  const byTheBook = books.length > 1 && inside.length > PAGE_SIZE;
  const size = !list && byTheBook ? BOOKS : PAGE_SIZE;
  const offset = (side - 1) * size;
  const shownBooks = byTheBook ? books.slice(offset, offset + size).map(([id, at]) => [id, at.slice(0, OF_EACH)] as const) : [...Map.groupBy(inside.slice(offset, offset + size), ([id]) => id)];
  const verses = list ? [] : await versesAt(shownBooks.flatMap(([, at]) => at), word, bible);
  const rest = (list ? list.rows.length : byTheBook ? books.length : inside.length) - offset - size;
  const wordsLike = like?.words.slice(0, WORDS_LIKE).join(', ') ?? '';
  const ways = [
    how !== 'starts' && found.places.length > 0 && { ord: undefined, name: t('s.wordBegins', { q: query, n: found.places.length }) },
    how !== 'whole' && found.whole.length > 0 && found.whole.length < found.places.length && { ord: 'helt', name: t('s.onlyWord', { q: query, n: found.whole.length }) },
    how !== 'inside' && found.inside.length > 0 && { ord: 'inni', name: t('s.alsoInside', { n: found.inside.length }) },
    how !== 'like' && found.places.length > 0 && likes.length > found.places.length && wordsLike !== '' && { ord: 'lik', name: t('s.like', { words: wordsLike, n: likes.length }) },
  ].filter((w) => w !== false);

  return page(
    <div class="sr-results">
      <h1 class={word ? 'sr-title' : 'sr-only'}>
        {word ? <span lang={word.language === 'greek' ? 'el' : 'he'}>{word.word}</span> : all && (how !== 'like' || found.places.length) ? t('s.verseCount', { n: all, q: query }) : t('s.heading', { q: query })}
        {word && <span class="sr-line"> {t(word.language === 'greek' ? 's.greek' : 's.hebrew', { n: word.verses })}</span>}
      </h1>
      <nav class="sr-kinds" aria-label={t('s.kinds')}>
        {chips.map((chip) => (
          <a
            class="sr-chip"
            href={link({ slag: chip.key === 'vers' ? undefined : chip.key, del: undefined, bok: undefined, ord: undefined })}
            rel="nofollow"
            aria-current={chip.key === chosen ? 'true' : undefined}
            data-search-type={chip.key === 'vers' ? undefined : chip.key}
            data-works={chip.works}
          >
            {chip.name} <span class="sr-n">{chip.n}</span>
          </a>
        ))}
      </nav>
      <div class="sr-top">
        {passage && <PassageCard hit={passage} near={null} />}
        {recalled && <RecalledCard hit={recalled} />}
        {found.exact && <KnownCard known={known} text={found.knownText} />}
        {person && <PersonCard person={person} />}
        {!found.exact && <KnownCard known={known} text={found.knownText} />}
        <Tiles theme={theme} article={article} creed={creed} word={related} />
      </div>
      {!list && all > 0 && <Where byBook={byBook} within={{ testament, bookId: book?.id }} link={link} />}
      <div class="sr-main">
        {!list && how === 'like' && !found.places.length && wordsLike && <p class="sr-line">{t('s.likeOnly', { q: query, words: wordsLike })}</p>}
        {!list && ways.length > 0 && (
          <p class="sr-ways">
            {ways.map((w) => <a href={link({ ord: w.ord, bok: undefined, del: undefined })} rel="nofollow">{w.name}</a>)}
          </p>
        )}
        <div data-rows>
          {list ? <OtherRows rows={list.rows.slice(offset, offset + PAGE_SIZE)} /> : shownBooks.map(([id, at]) => {
            const n = byBook.get(id)!;
            return (
              <section class={`sr-of-book book-mark book-${id}`} data-book={id}>
                <h2>
                  <Cover book={id} /> {bookNameById(id)} <span class="sr-n">{n}</span>
                </h2>
                <VerseRows verses={verses.filter((v) => v.book_id === id)} word={word} cut={(text) => (how === 'like' ? likeParts(text, query, bible) : markedParts(text, marks, how === 'inside'))} />
                {book
                  ? <a class="fl-link" href={link({ bok: undefined })} rel="nofollow">{t('s.allBooks')}</a>
                  : at.length < n && byTheBook && <a class="fl-link" href={link({ bok: toUrlSlug(getBookInfoById(id)!.short_name) })} rel="nofollow">{t('fl.showAll', { n })}</a>}
              </section>
            );
          })}
        </div>
        <div class="sr-pager">
          {side > 1 && <a class="fl-action" href={link({ side: side > 2 ? String(side - 1) : undefined })} rel="nofollow">← {t('rd.prevShort')}</a>}
          {rest > 0 && (
            <a class="fl-action" data-more href={link({ side: String(side + 1) })} rel="nofollow">
              {!list && byTheBook ? t('fl.showMore') : t('s.showMore', { n: Math.min(rest, size) })}
            </a>
          )}
        </div>
      </div>
      {!list && <Most byBook={byBook} link={link} />}
    </div>,
  );
});

// The search in the original languages is part of the one above (#331).
r.get('/sok/original', (c) => c.redirect(lhref('/sok') + new URL(c.req.url).search, 301));

export default r;
