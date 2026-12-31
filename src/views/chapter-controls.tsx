// The controls of the chapter page (#337): the bar at the bottom of a phone, the
// row beside the heading on a wide screen, and the sheets they open — book and
// chapter, edition, and text. The sheets are popovers opened by `popovertarget`,
// and every choice that changes the page is a link or a button in a GET form, so
// all of it works without JavaScript. studium.js adds the search field and
// remembers the choices.

import type { PropsWithChildren } from 'hono/jsx';
import type { BibleEdition } from '../lib/bible.ts';
import { bookAbbr, bookName, booksData, type BookInfo } from '../lib/books-data.ts';
import { relFor } from '../lib/crawl.ts';
import { editionLabel } from '../lib/edition-label.ts';
import { editionGroups, editionLanguage, isOurs, ourEditions, OWN_NAMES, type EditionGroup } from '../lib/edition-groups.ts';
import { langName, lhref, type Locale, type MessageKey, type Translator } from '../lib/i18n.ts';
import { originalScriptLang } from '../lib/lang.ts';
import { toUrlSlug } from '../lib/url-utils.ts';
import { verseRefLabel, verseRefName } from '../lib/verse-ref-label.ts';
import { CoverArt } from './cover.tsx';
import { pictureFiles } from './chapter-picture.tsx';
import { Icon } from './icons.tsx';

/** The books that belong together, as on the front page: a wide screen shows only the book's own group. */
const GROUPS: { key: MessageKey; from: number; to: number }[] = [
  { key: 'grp.pentateuch', from: 1, to: 5 },
  { key: 'grp.historical', from: 6, to: 17 },
  { key: 'grp.poetic', from: 18, to: 22 },
  { key: 'grp.prophets', from: 23, to: 39 },
  { key: 'grp.gospels', from: 40, to: 44 },
  { key: 'grp.pauline', from: 45, to: 57 },
  { key: 'grp.other', from: 58, to: 66 },
];

/** What the edition is called where there is little room: «Bokmål», «KJV», «Diodati». */
export const editionShortName = (e: Pick<BibleEdition, 'id' | 'name_native' | 'abbreviation'>): string =>
  OWN_NAMES[e.id] ?? (e.abbreviation || e.name_native);

export interface ChapterRef {
  book: BookInfo;
  chapter: number;
}

const chapterPath = ({ book, chapter }: ChapterRef, query: string) => `/${toUrlSlug(book.short_name)}/${chapter}${query}`;

/** The query of a link to a chapter: it names the edition only when the edition has that chapter (#334). */
type QueryTo = (to: ChapterRef) => string;

export interface ControlsProps extends ChapterRef {
  queryTo: QueryTo;
  prev: ChapterRef | null;
  next: ChapterRef | null;
  /** The edition shown; null for a text that is not one of ours. */
  edition: BibleEdition | null;
  t: Translator;
}

function Step({ to, queryTo, label, icon, unavailable }: { to: ChapterRef | null; queryTo: QueryTo; label: string; icon: 'back' | 'forward'; unavailable: string }) {
  const cls = `rd-step rd-step-${icon}`;
  if (!to) {
    return (
      <span class={cls} role="link" aria-disabled="true" aria-label={`${label} (${unavailable})`}>
        <Icon name={icon} />
      </span>
    );
  }
  const path = chapterPath(to, queryTo(to));
  return (
    <a class={cls} href={lhref(path)} rel={relFor(path)} aria-label={`${label}: ${verseRefName(to.book.id, to.chapter)}`}>
      <Icon name={icon} />
    </a>
  );
}

/** What the address of a chapter carries: `bible`, `mapping` and `secondary`, by name and value. */
export type Choices = [name: string, value: string][];

/**
 * Another way to see this chapter is a button in a GET form, not a link (#332):
 * the reader gets the same address, with a keyboard and without JavaScript, but
 * the page does not list one per edition and pair for a scraper to fetch.
 */
export function ChoiceForm({ path, keep, id, children }: PropsWithChildren<{ path: string; keep: Choices; id?: string }>) {
  return (
    <form id={id} action={lhref(path)} rel="nofollow">
      {keep.map(([name, value]) => (
        <input type="hidden" name={name} value={value} />
      ))}
      {children}
    </form>
  );
}

const Down = () => (
  <span class="rd-down">
    <Icon name="down" size={12} />
  </span>
);

function EditionButton({ edition, t }: Pick<ControlsProps, 'edition' | 't'>) {
  const short = edition ? editionShortName(edition) : t('rd.edition');
  return (
    <button type="button" class="rd-edition-button" popovertarget="rd-edition">
      <span class="rd-edition-name" data-edition-name data-proper-names lang={edition ? originalScriptLang(short) : undefined}>
        {short}
      </span>
      {/* Where the name has no room, the short form stands instead of half a name (#361). */}
      <span class="rd-edition-abbr" aria-hidden="true" data-proper-names>{edition?.abbreviation || short}</span>
      <span class="sr-only">, {t('rd.chooseEdition')}</span>
      <Down />
    </button>
  );
}

function TextButton({ t }: Pick<ControlsProps, 't'>) {
  return (
    <button type="button" class="rd-text-button" popovertarget="rd-text" aria-label={t('rd.textAndView')}>
      <span aria-hidden="true">Aa</span>
    </button>
  );
}

/** Beside the heading, from 1100 px. */
export function TopControls({ queryTo, prev, next, edition, t }: ControlsProps) {
  return (
    <div class="rd-top-controls">
      <EditionButton edition={edition} t={t} />
      <TextButton t={t} />
      <span class="rd-steps">
        <Step to={prev} queryTo={queryTo} label={t('rd.prevChapter')} icon="back" unavailable={t('rd.unavailable')} />
        <Step to={next} queryTo={queryTo} label={t('rd.nextChapter')} icon="forward" unavailable={t('rd.unavailable')} />
      </span>
    </div>
  );
}

/** At the bottom of the screen, under 1100 px. */
export function BottomBar({ book, chapter, queryTo, prev, next, edition, t }: ControlsProps) {
  return (
    <nav class="rd-bar" data-bottom-bar aria-label={t('rd.chapterNavAria')}>
      {/* How far down the chapter the reader is (reading.js). It is not kept. */}
      <span class="rd-progress" data-progress aria-hidden="true"></span>
      <Step to={prev} queryTo={queryTo} label={t('rd.prevChapter')} icon="back" unavailable={t('rd.unavailable')} />
      <div class="rd-pill">
        <button type="button" class="rd-chapter-button" popovertarget="rd-picker">
          <span>
            <abbr title={bookName(book)}>{verseRefLabel(book.id, chapter).replace(/ \d+$/, '')}</abbr> <span data-bar-chapter>{chapter}</span>
          </span>
          <span class="sr-only">, {t('rd.chooseChapter')}</span>
          <Down />
        </button>
        <EditionButton edition={edition} t={t} />
      </div>
      <TextButton t={t} />
      <button type="button" class="rd-study-button" popovertarget="rd-study">
        {t('rd.study')}
      </button>
      <Step to={next} queryTo={queryTo} label={t('rd.nextChapter')} icon="forward" unavailable={t('rd.unavailable')} />
    </nav>
  );
}

function Sheet({ id, title, titleAttrs, t, children }: { id: string; title: string; titleAttrs?: Record<string, boolean>; t: Translator; children: unknown }) {
  return (
    <section class="rd-panel rd-sheet" id={id} popover="auto" aria-labelledby={`${id}-title`}>
      <div class="rd-panel-head">
        <h2 id={`${id}-title`} class="rd-panel-title" {...titleAttrs}>{title}</h2>
        <button type="button" class="rd-close" popovertarget={id} popovertargetaction="hide" aria-label={t('common.close')}>
          <Icon name="close" size={18} />
        </button>
      </div>
      {children}
    </section>
  );
}

export function PickerSheet({ book, chapter, queryTo, t }: ChapterRef & { queryTo: QueryTo; t: Translator }) {
  const group = GROUPS.find((g) => book.id >= g.from && book.id <= g.to)!;
  const near = (b: BookInfo) => b.id >= group.from && b.id <= group.to;
  const link = (to: ChapterRef) => {
    const path = chapterPath(to, queryTo(to));
    return { href: lhref(path), rel: relFor(path) };
  };
  return (
    <Sheet id="rd-picker" title={bookName(book)} titleAttrs={{ 'data-picker-book': true }} t={t}>
      <div class="rd-grid" data-picker-grid data-book-id={String(book.id)} {...pictureFiles()} data-current-slug={toUrlSlug(book.short_name)} data-current-chapter={String(chapter)}>
        {Array.from({ length: book.chapters }, (_, i) => i + 1).map((ch) => (
          <a {...link({ book, chapter: ch })} class="rd-cell" aria-current={ch === chapter ? 'page' : undefined}>
            {ch}
          </a>
        ))}
      </div>
      {/* «Det nye testamente · Evangeliene & Apg»: the part after the testament. */}
      <h3 class="rd-group rd-near-title">{t(group.key).split(' · ').at(-1)}</h3>
      {(['OT', 'NT'] as const).map((testament) => (
        <>
          <h3 class="rd-group">{t(testament === 'OT' ? 'st.ot' : 'st.nt')}</h3>
          <div class="rd-grid rd-grid-books">
            {booksData
              .filter((b) => b.testament === testament)
              .map((b) => (
                <a
                  {...link({ book: b, chapter: 1 })}
                  class={`rd-cell ${near(b) ? `is-near book-${b.id}` : ''}`}
                  aria-current={b.id === book.id ? 'true' : undefined}
                  data-picker-slug={toUrlSlug(b.short_name)}
                  data-book-id={String(b.id)}
                  data-picker-chapters={String(b.chapters)}
                >
                  {near(b) && <CoverArt book={b.id} />}
                  <span class="rd-abbr">{bookAbbr(b)} </span>
                  <span class="rd-full">{bookName(b)}</span>
                </a>
              ))}
          </div>
        </>
      ))}
      <a href={lhref('/')} class="fl-link rd-all-books">{t('rd.allBooks')}</a>
    </Sheet>
  );
}

/** The languages with the most editions are shown at once. */
const FIRST_LANGUAGES = 5;

export interface EditionSheetProps {
  /** The editions that have this chapter, the language's own first. */
  editions: BibleEdition[];
  locale: Locale;
  bible: string;
  secondary: string | undefined;
  /** The edition the address does not name. */
  defaultBible: string;
  /** This chapter, and the choices that stand when the edition, or the text under the verses, is changed. */
  path: string;
  keepWithEdition: Choices;
  keepWithSecondary: Choices;
  t: Translator;
}

export function EditionSheet({ editions, locale, bible, secondary, defaultBible, path, keepWithEdition, keepWithSecondary, t }: EditionSheetProps) {
  // Ours first, whatever the reader's language is; then every language, with everything there is in it.
  const ours = ourEditions(editions, locale);
  const languages = editionGroups(editions, locale, t);
  const other = languages.find((g) => g.own)?.editions.find((e) => e.id !== bible);
  const choices = [
    { id: undefined, name: t('common.none') as string, proper: false },
    ...(other ? [{ id: other.id, name: editionShortName(other), proper: true }] : []),
    { id: 'original', name: t('u.originalText') as string, proper: false },
  ];
  const rest = languages.slice(FIRST_LANGUAGES);
  const chosen = (l: EditionGroup) => l.editions.some((e) => e.id === bible && !isOurs(e));
  const chosenElsewhere = secondary && !choices.some((c) => c.id === secondary);

  const Row = ({ e, again }: { e: BibleEdition; again?: boolean }) => {
    const label = editionLabel(e);
    return (
      <li data-edition={e.id} data-again={again || undefined} data-search={`${label} ${editionShortName(e)} ${langName(t, editionLanguage(e))}`.toLowerCase()}>
        {/* A button without a name adds nothing to the address: the default needs no parameter. */}
        <button name={e.id === defaultBible ? undefined : 'bible'} value={e.id} class="rd-edition" aria-current={e.id === bible ? 'true' : undefined} data-own-choice>
          <span class="rd-radio" aria-hidden="true"></span>
          <span class="rd-edition-label" data-proper-names lang={originalScriptLang(label)}>
            {OWN_NAMES[e.id] && <span class="rd-edition-title">{OWN_NAMES[e.id]}</span>}
            <span class={OWN_NAMES[e.id] ? 'rd-edition-line' : 'rd-edition-title'}>{e.name_native}</span>
          </span>
          {e.abbreviation && <span class="rd-edition-code">{e.abbreviation}</span>}
        </button>
      </li>
    );
  };

  // One is open at a time; those in the rest are a group of their own, or opening one would close the rest.
  const Language = ({ l, inRest }: { l: EditionGroup; inRest?: boolean }) => (
    <details class="rd-language" name={inRest ? 'rd-language-rest' : 'rd-language'} open={chosen(l)}>
      <summary>
        {l.name} <span class="rd-count">{l.editions.length}</span>
      </summary>
      <ul class="rd-editions">
        {l.editions.map((e) => (
          <Row e={e} again={isOurs(e)} />
        ))}
      </ul>
    </details>
  );

  return (
    <Sheet id="rd-edition" title={t('rd.edition')} t={t}>
      <label class="rd-search" hidden data-edition-search>
        <Icon name="search" size={17} />
        <input type="search" autocomplete="off" placeholder={t('rd.searchEditions')} aria-label={t('rd.searchEditions')} />
      </label>
      <ChoiceForm path={path} keep={keepWithEdition}>
        <ul class="rd-editions" data-own-editions>
          {ours.map((e) => (
            <Row e={e} />
          ))}
        </ul>
        {languages.length > 0 && (
          <div data-other-editions>
            <h3 class="rd-group">{t('rd.otherLanguages')}</h3>
            <div class="rd-languages">
              {languages.slice(0, FIRST_LANGUAGES).map((l) => <Language l={l} />)}
              {rest.length > 0 && (
                <details class="rd-language rd-rest" name="rd-language" open={rest.some(chosen)}>
                  <summary>{t('rd.allLanguages', { n: languages.length })}</summary>
                  <div>{rest.map((l) => <Language l={l} inRest />)}</div>
                </details>
              )}
            </div>
          </div>
        )}
      </ChoiceForm>
      <h3 class="rd-group" id="rd-under">{t('rd.alsoUnder')}</h3>
      <ChoiceForm path={path} keep={keepWithSecondary}>
        <div class="rd-segment" role="group" aria-labelledby="rd-under">
          {choices.map((c) => (
            <button name={c.id && 'secondary'} value={c.id} data-secondary={c.id ?? ''} data-own-choice aria-current={secondary === c.id ? 'true' : undefined}>
              <span data-proper-names={c.proper || undefined}>{c.name}</span>
            </button>
          ))}
        </div>
        {/* Without a name it is not sent; studium.js opens the address. */}
        <select class="rd-select" data-secondary-select data-own-choice hidden aria-label={t('rd.alsoUnder')} data-proper-names>
          <option value="" selected={!chosenElsewhere}>
            {t('rd.otherEdition')}
          </option>
          {editions
            .filter((e) => e.id !== bible && e.id !== other?.id)
            .map((e) => (
              <option value={e.id} selected={secondary === e.id} lang={originalScriptLang(editionLabel(e))}>
                {editionLabel(e)}
              </option>
            ))}
        </select>
      </ChoiceForm>
    </Sheet>
  );
}

function Toggle({ name, label }: { name: string; label: string }) {
  return (
    <label class="rd-toggle">
      <span>{label}</span>
      <input type="checkbox" data-text-toggle={name} />
    </label>
  );
}

export function TextSheet({ mapping, mappings, t }: { mapping: string | undefined; mappings: { id: string; displayName: string }[]; t: Translator }) {
  return (
    <Sheet id="rd-text" title={t('u.text')} t={t}>
      <div class="rd-segment rd-sizes" role="group" aria-label={t('u.fontSize')}>
        {(['small', 'medium', 'large'] as const).map((size) => (
          <button type="button" data-font-size={size} aria-pressed={size === 'medium' ? 'true' : 'false'} aria-label={t(`u.${size}`)}>
            <span aria-hidden="true">Aa</span>
          </button>
        ))}
      </div>
      <Toggle name="showVerseNumbers" label={t('rd.verseNumbers')} />
      <Toggle name="flowingText" label={t('rd.flowingText')} />
      <button type="button" class="rd-toggle rd-reading-toggle" data-reading-mode aria-pressed="false">
        <span>{t('u.readingMode')}</span>
        <Icon name="book" />
      </button>
      {mappings.length > 0 && (
        <label class="rd-toggle rd-mapping">
          <span>{t('u.versification')}</span>
          <select class="rd-select" data-mapping-select data-own-choice data-proper-names>
            {mappings.map((m) => (
              <option value={m.id} selected={(mapping || 'osnb') === m.id}>
                {m.displayName}
              </option>
            ))}
          </select>
        </label>
      )}
      <a href={lhref('/innstillinger')} class="fl-link">
        {t('u.allSettings')}
      </a>
    </Sheet>
  );
}
