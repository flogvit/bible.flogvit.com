// Building blocks the lists and detail pages share (#330). The style is
// public/css/felles.css and the behaviour public/js/felles.js; a page that uses
// a block lists both, through FELLES_CSS and FELLES_JS.
//
// Everything here can be read and followed without JavaScript: rows are
// `<details>`, and the number of a verse is a link to it.

import type { Child } from 'hono/jsx';
import { getBookInfoById } from '../lib/books-data.ts';
import { relFor } from '../lib/crawl.ts';
import { lhref, tCtx } from '../lib/i18n.ts';
import { passageSpan } from '../lib/passages.ts';
import { verseRefLabel, verseRefMarks } from '../lib/verse-ref-label.ts';
import { verseUrl } from './verse-display.tsx';

export const FELLES_CSS = 'felles.css';
export const FELLES_JS = 'felles.js';

/** A part of a list, under a heading that stays below the site header while its rows scroll by. */
export function Section({ title, group, children }: { title: string; group?: string; children: Child }) {
  return (
    <section class="fl-section" data-group={group}>
      <h2 class="fl-section-title">{title}</h2>
      {children}
    </section>
  );
}

/** A row that opens: a name, one line below it, and what is inside. */
export function ExpandRow({
  id,
  cover,
  name,
  line,
  minor,
  open,
  attrs,
  children,
}: {
  /** The browser opens the row when the address ends in `#id`. */
  id?: string;
  cover?: Child;
  name: string;
  line?: Child;
  minor?: boolean;
  open?: boolean;
  attrs?: Record<string, string>;
  children: Child;
}) {
  return (
    <details class={minor ? 'fl-expand is-minor' : 'fl-expand'} open={open} {...attrs}>
      <summary class="fl-row">
        {cover}
        <span class="fl-row-name">{name}</span>
        {line && <span class="fl-row-line">{line}</span>}
      </summary>
      <div class="fl-expand-body" id={id}>{children}</div>
    </details>
  );
}

/**
 * A row that opens on its own (#337): the other rows leave, and the row's own
 * heading is the way back. That is CSS on `<details>`, so it works without
 * JavaScript. The rows are direct children of an element with class `fl-drills`.
 */
export function DrillRow({
  id,
  title,
  count,
  line,
  lineLang,
  attrs,
  children,
}: {
  id: string;
  title: Child;
  count?: number;
  /** One line that shows what is inside. */
  line?: Child;
  lineLang?: string;
  attrs?: Record<string, string | boolean | undefined>;
  children: Child;
}) {
  return (
    <details class="fl-drill" data-block-id={id} {...attrs}>
      <summary class="fl-drill-head">
        <DrillLabel title={title} count={count} line={line} lineLang={lineLang} />
      </summary>
      <div class="fl-drill-body">{children}</div>
    </details>
  );
}

/** What a row says: used by `DrillRow`, and by a row that is a link. */
export function DrillLabel({ title, count, line, lineLang }: { title: Child; count?: number; line?: Child; lineLang?: string }) {
  return (
    <span class="fl-drill-label">
      <span class="fl-drill-title">
        <span data-media-title>{title}</span>
        {count ? <span class="fl-drill-count" data-media-count> {count}</span> : null}
      </span>
      {line && (
        <span class="fl-drill-line" lang={lineLang} data-media-line>
          {line}
        </span>
      )}
    </span>
  );
}

/** Choice of group, each with the number of rows it leaves. Needs JavaScript, so felles.js shows it. */
export function GroupChips({ label, all, groups }: { label: string; all: string; groups: { id: string; name: string; count: number }[] }) {
  const total = groups.reduce((n, g) => n + g.count, 0);
  return (
    <div class="fl-chips" role="group" aria-label={label} data-group-chips hidden>
      {[{ id: '', name: all, count: total }, ...groups].map((g) => (
        <button type="button" class="fl-chip" value={g.id} aria-pressed={g.id === '' ? 'true' : 'false'}>
          {g.name}
          <span class="fl-chip-count"> {g.count}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * What a list shows for the search and the choices made (#343). felles.js puts
 * the answer to a new search in its place while the reader types.
 */
export function ListResult({ children }: { children: Child }) {
  return <div data-list-result>{children}</div>;
}

/** How many a search found, said where the list begins. */
export function Hits({ n, shown = n, none, query }: { n: number; shown?: number; none: string; query: string }) {
  const t = tCtx();
  return (
    <div class="fl-head">
      <h2 class="fl-count" data-list-count>
        {n === 0 ? none : n > shown ? t('fl.hitsFirst', { n, shown }) : t('fl.hits', { n })}
      </h2>
      {n === 0 && <SearchBible query={query} />}
    </div>
  );
}

/** The way on from a list that has nothing for the search. */
export function SearchBible({ query }: { query: string }) {
  return query ? <a class="fl-link" href={lhref(`/sok?q=${encodeURIComponent(query)}`)} rel="nofollow">{tCtx()('fl.searchBible', { q: query })}</a> : null;
}

/** One choice at a time, each an address of its own. The row scrolls sideways. */
export function ChipRow({ label, chips }: { label: string; chips: { name: string; count?: number; path: string; on: boolean }[] }) {
  return (
    <nav class="fl-chips" aria-label={label}>
      {chips.map((c) => (
        <a class="fl-chip" href={lhref(c.path)} rel={relFor(c.path)} aria-current={c.on ? 'page' : undefined}>
          {c.name}
          {c.count !== undefined && <span class="fl-chip-count"> {c.count}</span>}
        </a>
      ))}
    </nav>
  );
}

/** `what`: what stands above the name, when it is not a story. */
interface Neighbour { path: string; name: string; cover?: Child; what?: string }
/** The way to the story before and the one after, in the order of the Bible. */
export function PrevNext({ label, prev, next }: { label: string; prev?: Neighbour; next?: Neighbour }) {
  const t = tCtx();
  const to = (link: Neighbour | undefined, what: string) =>
    link && (
      <a class="fl-row fl-link-row" href={lhref(link.path)}>
        {link.cover}
        <span class="fl-link-text">
          <span class="fl-row-line">{what}</span>
          <span class="fl-row-name">{link.name}</span>
        </span>
      </a>
    );
  if (!prev && !next) return null;
  return (
    <nav class="fl-list fl-prevnext" aria-label={label}>
      {to(prev, prev?.what ?? t('stories.prev'))}
      {to(next, next?.what ?? t('stories.next'))}
    </nav>
  );
}

/** A row that is a link: a cover, a name, one line below it, and a number or a reference at the end. */
export function LinkRow({ path, name, line, end, cover }: { path: string; name: string; line?: Child; end?: Child; cover?: Child }) {
  return (
    <a class="fl-row fl-link-row" href={lhref(path)}>
      {cover}
      <span class="fl-link-text">
        <span class="fl-row-name">{name}</span>
        {line && <span class="fl-row-line">{line}</span>}
      </span>
      {end !== undefined && <span class="fl-row-end">{end}</span>}
    </a>
  );
}

/** The other pages of a long list. felles.js lets «Show more» add the next page below the rows. */
export function Pager({ page, pages, pathOf }: { page: number; pages: number; pathOf: (page: number) => string }) {
  const t = tCtx();
  if (pages < 2) return null;
  return (
    <nav class="fl-pager" aria-label={t('fl.pages')}>
      {page < pages && (
        <a class="fl-action fl-wide" href={lhref(pathOf(page + 1))} rel={relFor(pathOf(page + 1))} data-list-more>
          {t('fl.showMore')}
        </a>
      )}
      <ol class="fl-page-list">
        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
          <li>
            <a href={lhref(pathOf(n))} rel={relFor(pathOf(n))} aria-current={n === page ? 'page' : undefined} aria-label={t('pub.pageN', { page: String(n) })}>
              {n}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The page number in an address, or null when it is not one: `/side/0` is not a page. */
export const pageNumber = (raw: string) => (/^[1-9][0-9]{0,4}$/.test(raw) ? Number(raw) : null);

/** Longest passage shown inside a row; the rest is in the chapter. */
const MAX_VERSES = 5;

/**
 * Verses as running text. A press on one opens the verse sheet (felles.js), and
 * its number is a link to it. Where the text runs over several chapters, each
 * chapter begins a paragraph and says which it is.
 */
export function VerseText({
  bookId,
  verses,
  children,
}: {
  bookId: number;
  verses: { chapter: number; verse: number; text: string; part?: string | null }[];
  /** After the last verse. */
  children?: Child;
}) {
  const [mark] = verseRefMarks();
  const book = getBookInfoById(bookId)?.short_name ?? '';
  const several = new Set(verses.map((v) => v.chapter)).size > 1;
  // A paragraph for each chapter, and where verses are left out (1 John 4:8 and 16).
  const parts: { chapter: number; verses: typeof verses; first: boolean }[] = [];
  for (const v of verses) {
    const part = parts.at(-1);
    const last = part?.verses.at(-1);
    if (last && last.chapter === v.chapter && v.verse - last.verse <= 1) part!.verses.push(v);
    else parts.push({ chapter: v.chapter, verses: [v], first: last?.chapter !== v.chapter });
  }
  return (
    <>
      {parts.map(({ chapter, verses: inPart, first }, i) => (
        <p class="fl-verses">
          {inPart.map((v, j) => (
            <span class="fl-verse" data-verse-ref={verseRefLabel(bookId, chapter, v.verse)}>
              <a class="fl-verse-num" href={lhref(verseUrl(book, chapter, v.verse))}>
                {j === 0 && first && several ? `${chapter}${mark}` : ''}
                {v.verse}
                {v.part || ''}
              </a>
              {/* The number never stands alone at the end of a line. */}
              {'\u00a0'}
              <span class="fl-verse-text">{v.text}</span>{' '}
            </span>
          ))}
          {i === parts.length - 1 && children}
        </p>
      ))}
    </>
  );
}

/** Async: a passage in one chapter as running text, and a way on when it is longer than `max`. */
export async function RunningVerses({
  bookId,
  chapter,
  start,
  end,
  max = MAX_VERSES,
}: {
  bookId: number;
  chapter: number;
  start: number;
  end: number;
  max?: number;
}) {
  const verses = await passageSpan(bookId, { startChapter: chapter, startVerse: start, endChapter: chapter, endVerse: end });
  return (
    <VerseText bookId={bookId} verses={verses.slice(0, max)}>
      {verses.length > max && (
        <a class="fl-more" href={lhref(verseUrl(getBookInfoById(bookId)?.short_name ?? '', chapter, start, end))}>
          {tCtx()('fl.readOn')}
        </a>
      )}
    </VerseText>
  );
}
