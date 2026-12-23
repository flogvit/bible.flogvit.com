// Building blocks the lists and detail pages share (#330). The style is
// public/css/felles.css and the behaviour public/js/felles.js; a page that uses
// a block lists both, through FELLES_CSS and FELLES_JS.
//
// Everything here can be read and followed without JavaScript: rows are
// `<details>`, and the number of a verse is a link to it.

import type { Child } from 'hono/jsx';
import { defaultBibleForLanguage, getVersesWithOriginal, type VerseRef } from '../lib/bible.ts';
import { relFor } from '../lib/crawl.ts';
import { lhref, tCtx } from '../lib/i18n.ts';
import { verseRefLabel } from '../lib/verse-ref-label.ts';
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
  name,
  line,
  minor,
  children,
}: {
  /** The browser opens the row when the address ends in `#id`. */
  id?: string;
  name: string;
  line?: Child;
  minor?: boolean;
  children: Child;
}) {
  return (
    <details class={minor ? 'fl-expand is-minor' : 'fl-expand'}>
      <summary class="fl-row">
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
        {title}
        {count ? <span class="fl-drill-count"> {count}</span> : null}
      </span>
      {line && (
        <span class="fl-drill-line" lang={lineLang}>
          {line}
        </span>
      )}
    </span>
  );
}

/** Choice of group, with the number of rows it leaves. Needs JavaScript, so felles.js shows it. */
export function GroupSelect({
  label,
  all,
  groups,
}: {
  label: string;
  all: string;
  groups: { id: string; name: string; count: number }[];
}) {
  return (
    <select class="fl-select" data-group-select aria-label={label} hidden>
      <option value="">{all}</option>
      {groups.map((g) => (
        <option value={g.id} data-count={g.count}>{`${g.name} (${g.count})`}</option>
      ))}
    </select>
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
export function Hits({ n, shown = n, none }: { n: number; shown?: number; none: string }) {
  const t = tCtx();
  return (
    <div class="fl-head">
      <h2 class="fl-count" data-list-count>
        {n === 0 ? none : n > shown ? t('fl.hitsFirst', { n, shown }) : t('fl.hits', { n })}
      </h2>
    </div>
  );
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

/** A row that is a link: a name, one line below it, and a number or a reference at the end. */
export function LinkRow({ path, name, line, end }: { path: string; name: string; line?: Child; end?: Child }) {
  return (
    <a class="fl-row fl-link-row" href={lhref(path)}>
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

/** Async: a passage as running text. A press on a verse opens the verse sheet (felles.js). */
export async function RunningVerses({
  bookId,
  bookShortName,
  chapter,
  start,
  end,
  max = MAX_VERSES,
}: {
  bookId: number;
  bookShortName: string;
  chapter: number;
  start: number;
  end: number;
  max?: number;
}) {
  const verses: number[] = [];
  for (let v = start; v <= end && verses.length < max; v++) verses.push(v);
  const ref: VerseRef = { bookId, chapter, verses };
  const rows = await getVersesWithOriginal([ref], await defaultBibleForLanguage());
  return (
    <p class="fl-verses">
      {rows.map(({ verse }) => (
        <span class="fl-verse" data-verse-ref={verseRefLabel(bookId, chapter, verse.verse)}>
          <a class="fl-verse-num" href={lhref(verseUrl(bookShortName, chapter, verse.verse))}>
            {verse.verse}
          </a>{' '}
          <span class="fl-verse-text">{verse.text}</span>{' '}
        </span>
      ))}
      {end - start + 1 > max && (
        <a class="fl-more" href={lhref(verseUrl(bookShortName, chapter, start, end))}>
          {tCtx()('fl.readOn')}
        </a>
      )}
    </p>
  );
}
