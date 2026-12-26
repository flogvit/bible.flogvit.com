// /sok — one search for verses, words, people, topics and original words (#331).
// The lookup is lib/search.ts, shared with the quick search. Every choice on the
// page is a link, so it works without JavaScript; search.js only adds «show
// more» in place and hides what the reader has turned off.

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { SearchField } from '../../views/search-field.tsx';
import { Layout } from '../../views/layout.tsx';
import {
  defaultBibleForLanguage, normalizeBibleId, searchDays, searchGospelParallels, searchImportantWords,
  searchNumberSymbolism, searchPersons, searchProphecies, searchReadingPlans, searchStories, searchThemes,
  searchTimelineEvents, themeTitle,
} from '../../lib/bible.ts';
import { bookName, bookNameById, bookNameByShort, getBookInfoById } from '../../lib/books-data.ts';
import { searchCommentary } from '../../lib/commentary-data.ts';
import { rememberedSearch } from '../../lib/content-cache.ts';
import { onSearchConnection } from '../../lib/db.ts';
import { currentLocale, layoutProps, lhref, tCtx, tFor } from '../../lib/i18n.ts';
import {
  bookBySlug, findOriginalWord, findPassage, findPerson, findTheme, inTestament, isOriginalScript, markedParts, neighbour,
  originalMatcher, placesOf, placesWith, relatedGreek, versesAt,
  type NamedHit, type OriginalWord, type PassageHit, type Place, type Testament, type VerseHits, type Within,
} from '../../lib/search.ts';
import { toUrlSlug } from '../../lib/url-utils.ts';
import { verseRefLabel, verseRefName } from '../../lib/verse-ref-label.ts';

const r = new Hono<AppEnv>();

const PAGE_SIZE = 20;
const TESTAMENT_PARAM: Record<Testament, string> = { ot: 'gt', nt: 'nt' };

// ---------- the other kinds of hits ----------

interface Row {
  href: string;
  title: string;
  line?: string;
  /** The commentary the hit is from (#286): search.js hides one the reader has turned off. */
  work?: string;
}

interface Kind {
  key: string;
  name: string;
  rows: Row[];
}

const line = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(' · ') || undefined;

async function otherKinds(query: string): Promise<Kind[]> {
  const t = tCtx();
  // Without a letter there is no name to find, and the lookups read % and _ as «anything».
  if (!/[\p{L}\p{N}]/u.test(query)) return [];
  const persons = await searchPersons(query);
  const themes = await searchThemes(query);
  const stories = await searchStories(query);
  const prophecies = await searchProphecies(query);
  const words = await searchImportantWords(query);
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
    { key: 'prophecies', name: t('nav.prophecies'), rows: prophecies.map((p) => ({ href: '/profetier', title: p.title, line: line(p.prophecy_ref, p.explanation) })) },
    {
      key: 'words',
      name: t('set.type.words'),
      rows: words.map((w) => ({
        href: `/${toUrlSlug(w.book_short_name)}/${w.chapter}`,
        title: w.word,
        line: line(`${bookNameByShort(w.book_short_name)} ${w.chapter}`, w.explanation),
      })),
    },
    { key: 'parallels', name: t('nav.parallels'), rows: parallels.map((p) => ({ href: `/paralleller/${p.id}`, title: p.title, line: line(p.section_name) })) },
    { key: 'timeline', name: t('nav.timeline'), rows: timeline.map((e) => ({ href: e.timeline_type === 'bible' && e.period_id ? `/tidslinje/${e.period_id}#${e.id}` : '/tidslinje', title: e.title, line: line(e.year_display, e.description) })) },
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
  const named = (row: Row) => (row.title.toLowerCase().includes(q) ? 0 : 1);
  for (const kind of kinds) if (kind.key !== 'commentary') kind.rows.sort((a, b) => named(a) - named(b));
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

function PersonCard({ person }: { person: NamedHit }) {
  return (
    <a class="sr-best sr-person" href={lhref(person.url)} data-best="person">
      <span class="sr-best-title">{person.title}</span> <span class="sr-line">{tCtx()('badge.person')}</span>
      <span class="sr-person-line">{person.line}</span>
    </a>
  );
}

/** A topic and an original word with the same meaning. */
function Tiles({ theme, word }: { theme: NamedHit | null; word: OriginalWord | null }) {
  const t = tCtx();
  if (!theme && !word) return null;
  return (
    <div class="sr-tiles">
      {theme && (
        <a class="sr-tile" href={lhref(theme.url)}>
          <span class="sr-line">{t('s.theme')}</span> <span class="sr-tile-name">{theme.title}</span>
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

function VerseRows({ hits, marks, word }: { hits: VerseHits; marks: string[]; word: OriginalWord | null }) {
  const isWord = word ? originalMatcher(word) : () => false;
  const parts = (text: string) => markedParts(text, marks).map((p) => (p.hit ? <mark>{p.text}</mark> : p.text));
  return (
    <>
      {hits.verses.map((v) => (
        <a class="sr-row sr-verse" href={lhref(`/${toUrlSlug(v.book_short_name)}/${v.chapter}#v${v.verse}`)}>
          <span class="sr-ref">{verseRefName(v.book_id, v.chapter, v.verse)}</span>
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

function OtherRows({ rows }: { rows: Row[] }) {
  return (
    <>
      {rows.map((row) => (
        <a class="sr-row sr-other" href={lhref(row.href)} data-commentary-work={row.work}>
          <span class="sr-other-title">{row.title}</span>
          {row.line && <span class="sr-line">{row.line}</span>}
        </a>
      ))}
    </>
  );
}

/** Where the verses are: a book with its number, and a press leaves only that one. */
function Where({ hits, within, link }: { hits: VerseHits; within: Within; link: Link }) {
  const t = tCtx();
  const books = [...hits.byBook].filter(([id]) => !within.testament || inTestament(id, within.testament));
  if (hits.byBook.size < 2) return null;
  const most = Math.max(...books.map(([, n]) => n));
  return (
    <aside class="sr-where">
      <h2 class="sr-where-head">{t('s.where')}</h2>
      {within.bookId && <a class="sr-book" href={link({ bok: undefined })} rel="nofollow">{t('s.allBooks')}</a>}
      {books.map(([id, n]) => (
        <a
          class="sr-book"
          href={link({ bok: toUrlSlug(getBookInfoById(id)!.short_name) })}
          rel="nofollow"
          aria-current={within.bookId === id ? 'true' : undefined}
        >
          <span class="sr-book-name">{bookNameById(id)}</span>
          <span class="sr-bar" aria-hidden="true"><span style={`width:${Math.max(3, Math.round((n / most) * 100))}%`} /></span>
          <span class="sr-n">{n}</span>
        </a>
      ))}
    </aside>
  );
}

// ---------- /sok ----------

/** All that a query finds, whichever part of it the page shows. */
interface Found {
  places: Place[];
  /** What to mark in the text of the verses. */
  marks: string[];
  /** The original word the verses are of, when they are not of the query as it stands. */
  word: OriginalWord | null;
  person: NamedHit | null;
  theme: NamedHit | null;
  kinds: Kind[];
  related: OriginalWord | null;
}

/**
 * One lookup after the other: the searches have one connection to the database
 * between them, and the rest are the pages' (#382).
 */
async function find(query: string, bible: string, passage: boolean): Promise<Found> {
  const typed = isOriginalScript(query) ? await findOriginalWord(query) : null;
  const own = typed ? { places: [], marks: [] } : await placesWith(query, bible);
  const person = typed ? null : await findPerson(query);
  const theme = typed ? null : await findTheme(query);
  const kinds = await otherKinds(query);
  // «agape» is in no translation, but it is a Greek word: those are its verses.
  const word = typed ?? (own.places.length ? null : await findOriginalWord(query));
  const { places, marks } = word ? { places: await placesOf(word), marks: [] } : own;
  const related = word || person || passage ? null : await relatedGreek(query, places);
  return { places, marks, word, person, theme, kinds, related };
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
  const within: Within = { testament, bookId: book?.id };
  const link: Link = (change) => {
    const params = new URLSearchParams();
    const now = { q: query, bible: askedBible, slag: c.req.query('slag'), del: testament && TESTAMENT_PARAM[testament], bok: book && toUrlSlug(book.short_name), side: undefined };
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
        styles={['felles.css', 'search.css']}
        scripts={['search.js']}
      >
        <div class="sr-page">
          <SearchField query={query} bible={askedBible} />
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

  // The next page, a testament and a book are the same search (#382).
  const { places, marks, word, person, theme, kinds, related } = await rememberedSearch(
    `${currentLocale()}/${bible}/${query}`, () => onSearchConnection(() => find(query, bible, Boolean(passage))),
  );
  const offset = (side - 1) * PAGE_SIZE;
  const hits = await versesAt(places, word, bible, within, PAGE_SIZE, offset);
  const all = places.length;
  const ntVerses = places.filter(([id]) => inTestament(id, 'nt')).length;
  if (!all && !kinds.length && !person && !passage) {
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
  const total = list ? list.rows.length : hits.total;
  const rest = total - offset - PAGE_SIZE;
  const ot = all - ntVerses;

  return page(
    <div class="sr-results">
      <h1 class="sr-title">
        {word ? <span lang={word.language === 'greek' ? 'el' : 'he'}>{word.word}</span> : t('s.heading', { q: query })}
        {word && <span class="sr-line"> {t(word.language === 'greek' ? 's.greek' : 's.hebrew', { n: word.verses })}</span>}
      </h1>
      <nav class="sr-kinds" aria-label={t('s.kinds')}>
        {chips.map((chip) => (
          <a
            class="sr-chip"
            href={link({ slag: chip.key === 'vers' ? undefined : chip.key, del: undefined, bok: undefined })}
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
        {person && <PersonCard person={person} />}
        <Tiles theme={theme} word={related} />
      </div>
      <div class="sr-main">
        {!list && ot > 0 && ntVerses > 0 && (
          <div class="sr-testament" role="group" aria-label={t('s.testament')}>
            {([[undefined, t('s.all'), all], ['ot', t('s.ot'), ot], ['nt', t('s.nt'), ntVerses]] as const).map(([which, name, n]) => (
              <a
                href={link({ del: which && TESTAMENT_PARAM[which], bok: undefined })}
                rel="nofollow"
                aria-current={!book && testament === which ? 'true' : undefined}
              >
                {name} <span class="sr-n">{n}</span>
              </a>
            ))}
          </div>
        )}
        {book && !list && (
          <a class="sr-only-book" href={link({ bok: undefined })} rel="nofollow" aria-label={`${bookName(book)}. ${t('s.allBooks')}`}>
            {bookName(book)} <span aria-hidden="true">✕</span>
          </a>
        )}
        <div data-rows>{list ? <OtherRows rows={list.rows.slice(offset, offset + PAGE_SIZE)} /> : <VerseRows hits={hits} marks={marks} word={word} />}</div>
        <div class="sr-pager">
          {side > 1 && <a class="fl-action" href={link({ side: side > 2 ? String(side - 1) : undefined })} rel="nofollow">← {t('rd.prevShort')}</a>}
          {rest > 0 && (
            <a class="fl-action" data-more href={link({ side: String(side + 1) })} rel="nofollow">
              {t('s.showMore', { n: Math.min(rest, PAGE_SIZE) })}
            </a>
          )}
        </div>
      </div>
      {!list && <Where hits={hits} within={within} link={link} />}
    </div>,
  );
});

// The search in the original languages is part of the one above (#331).
r.get('/sok/original', (c) => c.redirect(lhref('/sok') + new URL(c.req.url).search, 301));

export default r;
