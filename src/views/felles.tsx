// Building blocks the lists and detail pages share (#330). The style is
// public/css/felles.css and the behaviour public/js/felles.js; a page that uses
// a block lists both, through FELLES_CSS and FELLES_JS.
//
// Everything here can be read and followed without JavaScript: rows are
// `<details>`, and the number of a verse is a link to it.

import type { Child } from 'hono/jsx';
import { defaultBibleForLanguage, getVersesWithOriginal, type VerseRef } from '../lib/bible.ts';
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
export function ExpandRow({ name, line, children }: { name: string; line?: Child; children: Child }) {
  return (
    <details class="fl-expand">
      <summary class="fl-row">
        <span class="fl-row-name">{name}</span>
        {line && <span class="fl-row-line">{line}</span>}
      </summary>
      <div class="fl-expand-body">{children}</div>
    </details>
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

/** Longest passage shown inside a row; the rest is in the chapter. */
const MAX_VERSES = 5;

/** Async: a passage as running text. A press on a verse opens the verse sheet (felles.js). */
export async function RunningVerses({
  bookId,
  bookShortName,
  chapter,
  start,
  end,
}: {
  bookId: number;
  bookShortName: string;
  chapter: number;
  start: number;
  end: number;
}) {
  const verses: number[] = [];
  for (let v = start; v <= end && verses.length < MAX_VERSES; v++) verses.push(v);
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
      {end - start + 1 > MAX_VERSES && (
        <a class="fl-more" href={lhref(verseUrl(bookShortName, chapter, start, end))}>
          {tCtx()('fl.readOn')}
        </a>
      )}
    </p>
  );
}
