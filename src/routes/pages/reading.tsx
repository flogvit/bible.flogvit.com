// The reading page (#337): the chapter, `/vers/<ref>` with what there is about
// one verse, and `/tekst` (passages gathered on one page).
//
// The chapter carries its text and the study panel. What belongs to a single
// verse is fetched from `/vers/<ref>` when the verse is opened (reading.js), and
// the number of the verse is a button that leads to the same page, so it is
// reachable without JavaScript. The bar and the sheets (chapter-controls.tsx) are
// popovers. An address per verse or per edition is never listed (#332): those are
// buttons in GET forms. studium.js owns the panel, the sheets and the
// commentary's reading view.
// The contract with shortcuts.js: <body data-book-slug data-chapter
// data-max-chapter data-next-book-slug data-prev-query data-next-query> and
// the CustomEvent 'bibel:layout-mode'.

import { Hono, type Context } from 'hono';
import { raw } from 'hono/html';
import type { AppEnv } from '../../lib/session.ts';
import { Layout } from '../../views/layout.tsx';
import { Breadcrumbs } from '../../views/breadcrumbs.tsx';
import { StrongsText } from '../../views/strongs-text.tsx';
import { InlineRefs } from '../../views/inline-refs.tsx';
import { OriginalVerseStrip, VerseView, verseUrl } from '../../views/verse-display.tsx';
import { FELLES_CSS } from '../../views/felles.tsx';
import { Band, CoverArt, Drawn, banded } from '../../views/cover.tsx';
import { ChapterArt, chapterDrawing } from '../../views/chapter-picture.tsx';
import { bookMinutes, coverVerse, PAGE_BOOK } from '../../lib/covers.ts';
import { minutesLabel } from '../../views/minutes.ts';
import { Icon } from '../../views/icons.tsx';
import { chapterCast, people } from '../../lib/study-lists.ts';
import { PEOPLE_CSS, PersonFace, WhoIsHere } from '../../views/person.tsx';
import { SCENES_CSS } from '../../views/story.tsx';
import { FigureButtons, FIGURES_CSS } from '../../views/figures.tsx';
import { StoryWindow, WATCH_CSS, WATCH_JS, WatchPicture, WatchStory } from '../../views/watch-story.tsx';
import { citedPlaces } from '../../views/cited.tsx';
import { VersePanel, VerseRows, type VerseDetails } from '../../views/verse-panel.tsx';
import { StudyPanel, chapterTheme, summaryParagraphs, type StudyData } from '../../views/study-panel.tsx';
import {
  BottomBar,
  ChoiceForm,
  EditionSheet,
  PickerSheet,
  TextSheet,
  TopControls,
  type ChapterRef,
  type Choices,
} from '../../views/chapter-controls.tsx';
import { booksData, getBookInfoBySlug, getBookInfoById, bookName, bookNameById, bookAbbrById } from '../../lib/books-data.ts';
import { editionLabel } from '../../lib/edition-label.ts';
import { verseRefLabel, verseRefName } from '../../lib/verse-ref-label.ts';
import { toUrlSlug } from '../../lib/url-utils.ts';
import { parseStandardRef, refSegmentToUrl, refSegmentsToVerseRefs } from '../../lib/standard-ref-parser.ts';
import { parseVerseTemplate } from '../../lib/verse-template.ts';
import {
  getVerses,
  getOriginalVerse,
  getOriginalVerses,
  getOriginalWord4Word,
  getOriginalLanguage,
  getReferences,
  getBibleEditions,
  getBookSummary,
  getChapterSummary,
  hasStoriesIn,
  getChapterContext,
  getChapterInsight,
  getImportantWords,
  getTimelineEventsForChapter,
  getPropheciesForChapter,
  getPersonsByChapter,
  getThemesByChapter,
  getStoriesByChapter,
  getNumberSymbolismByChapter,
  getReadingTextsByChapter,
  getGospelParallelsForChapter,
  getVersesWithOriginal,
  normalizeBibleId,
  readableBibleCandidates,
  offlineEditions,
  defaultBibleForLanguage,
  editionLang,
  getChapterAudio,
  chaptersInEdition,
  editionsWithChapter,
  langDir,
} from '../../lib/bible.ts';
import { currentChosenEdition } from '../../lib/edition-choice.ts';
import type { BibleCandidate, BibleEdition, Verse, Reference, Prophecy, VerseRef } from '../../lib/bible.ts';
import { mainOsnbChapter, mapChapter, resolveMappingId, selectableMappings, versesOfExtraChapter } from '../../lib/verse-mapper.ts';
// @ts-expect-error — shared client module without types (#91)
import { verseHash } from '../../../public/js/verse-hash.js';
import { getWorksForChapter } from '../../lib/works.ts';
import { filmIndex, filmsForPassage } from '../../lib/films.ts';
import { songIndex, songsForPassage } from '../../lib/songs.ts';
import { citedOn } from '../../lib/confessions.ts';
import { getCommentaryForChapter } from '../../lib/commentary-data.ts';
import { CommentaryParts, CommentaryReader, commentaryAnchor, commentaryPath, sectionCovers, sectionRange } from '../../views/commentary.tsx';
import { encode as encodeKvn } from '@free-bible/kvn/types';
import { currentLocale, layoutProps, tCtx, tFor, type Translator, lhref } from '../../lib/i18n.ts';
import { localeToContentLanguage } from '../../lib/lang.ts';
import { relFor } from '../../lib/crawl.ts';
import { remembered } from '../../lib/content-cache.ts';
import { talesInChapter } from '../../lib/tale-links.ts';
import { walkWords } from '../../lib/walk-words.ts';
import { chapterHeadline, metaText } from '../../lib/meta-text.ts';
import { chapterShareCard } from '../../lib/share-card.ts';
import { absoluteUrl } from '../../lib/site-url.ts';

const r = new Hono<AppEnv>();

// ── Hjelpere ──────────────────────────────────────────────────────────

/** The verse numbers belong to this form, one per page (`form=`). */
const VERSE_FORM = 'verse-details';

/** Kort etikett over undertekst-stripen (som undertekstShortLabel). */
function undertekstShortLabel(id: string | undefined): string {
  if (!id) return '';
  if (id === 'osnb') return 'nb';
  if (id === 'osnn') return 'nn';
  if (id === '1930') return '1930';
  if (id === 'dnb2024') return '2024';
  return id;
}

// ── Datamodell for SSR-kapittelet ────────────────────────────────────

interface DisplayVerse {
  verse: Verse; // verse.chapter/verse.verse er visningsnummerering
  osnbChapter: number;
  osnbVerse: number;
  /** Only when the reader has asked for the original text under each verse. */
  originalText: string | null;
  secondaryText: string | null;
}

interface ChapterData extends StudyData {
  verses: DisplayVerse[];
  insight: unknown | null;
  /** The stories that begin in the chapter, when they are written in the reader's language. */
  headlines: string[];
  ownLanguage: boolean;
}

function versesInProphecy(p: Prophecy, bookId: number, chapter: number, verse: number): boolean {
  const hit = (ref: { book_id: number; chapter: number; verse_start: number; verse_end: number }) =>
    ref.book_id === bookId && ref.chapter === chapter && verse >= ref.verse_start && verse <= ref.verse_end;
  if (hit(p.prophecy)) return true;
  return p.fulfillments.some(hit);
}

/** The verses as the reader sees them, with the osnb verse each one is. Null when the edition lacks the chapter. */
async function displayedVerses(
  bookId: number,
  chapter: number,
  bible: string,
  mapping: string | null,
): Promise<{ verse: Verse; osnbChapter: number; osnbVerse: number }[] | null> {
  if (mapping && mapping !== 'osnb') {
    const mapped = await mapChapter(bookId, chapter, mapping, bible);
    return mapped.length === 0
      ? null
      : mapped.map((m) => ({
          verse: { ...m.verse, chapter: m.displayChapter, verse: m.displayVerse },
          osnbChapter: m.osnbChapter,
          osnbVerse: m.osnbVerse,
        }));
  }
  const verses = await getVerses(bookId, chapter, bible);
  return verses.length === 0 ? null : verses.map((v) => ({ verse: v, osnbChapter: v.chapter, osnbVerse: v.verse }));
}

/**
 * What stands beside the text, the same whatever editions the reader chose, so it
 * is read once per chapter and language (#332). Trimmed to what the page shows.
 * The commentary is not here: large, and cheap to read.
 */
const loadStudy = (bookId: number, chapter: number, lang: string) =>
  remembered(`study/${bookId}/${chapter}/${lang}`, async () => {
    const [summary, context, insight, importantWords, timelineEvents, chapterProphecies, parallels] = await Promise.all([
      getChapterSummary(bookId, chapter, lang),
      getChapterContext(bookId, chapter, lang),
      getChapterInsight(bookId, chapter, lang),
      getImportantWords(bookId, chapter, lang),
      getTimelineEventsForChapter(bookId, chapter, lang),
      getPropheciesForChapter(bookId, chapter, lang),
      getGospelParallelsForChapter(bookId, chapter, lang),
    ]);
    // Same calls as /api/search/chapter-resources.
    const [persons, themes, stories, numbers, readingTexts, ownLanguage, cited] = await Promise.all([
      getPersonsByChapter(bookId, chapter, lang),
      getThemesByChapter(bookId, chapter, lang),
      getStoriesByChapter(bookId, chapter, lang),
      getNumberSymbolismByChapter(bookId, chapter, lang),
      getReadingTextsByChapter(bookId, chapter, lang),
      hasStoriesIn(lang),
      citedOn(bookId, chapter, lang),
    ]);
    return {
      summary,
      context,
      insight,
      importantWords,
      timelineEvents,
      chapterProphecies,
      parallels,
      persons: persons.map((p) => ({
        id: p.id,
        name: p.name,
        verses: (p.references || [])
          .filter((ref) => ref.bookId === bookId && ref.chapterId === chapter)
          .map((ref) => ref.verseId),
      })),
      themes: themes.map((t) => ({ id: t.id, name: t.name, title: t.title, verses: t.verses })),
      stories: stories.map((s) => ({ slug: s.slug, title: s.title, category: s.category })),
      // For the title of the page: only in the reader's own language, not a neighbour's (#502).
      headlines: stories.filter((s) => s.language === lang && s.startsHere).sort((a, b) => a.verses[0]! - b.verses[0]!).map((s) => s.title),
      ownLanguage,
      confessions: citedPlaces(cited),
      numbers: numbers.map((n) => ({ number: n.number, meaning: n.meaning })),
      readingTexts: readingTexts.map((rt) => ({ id: rt.id, name: rt.name, date: rt.date })),
    };
  });

async function loadChapterData(
  bookId: number,
  chapter: number,
  bible: string,
  mapping: string | null,
  secondary: string | undefined,
  contentLang = 'nb',
): Promise<ChapterData | null> {
  // Derivert innhold (sammendrag, referanser, ord-for-ord …) følger UI-ets
  // innholdsspråk, ikke bibelutgaven — getterne faller selv tilbake via
  // contentLanguageChain når språket mangler.
  const lang = contentLang;

  const base = await displayedVerses(bookId, chapter, bible, mapping);
  if (!base) return null;

  // Kapittelmetadata bruker osnb-kapittelet (primærinnholdet).
  const primaryChapter = mainOsnbChapter(base, chapter);

  const [study, bookSummary, commentary, allWorks, music, video, cast, who] = await Promise.all([
    loadStudy(bookId, primaryChapter, lang),
    getBookSummary(bookId, lang),
    getCommentaryForChapter(bookId, primaryChapter, lang),
    getWorksForChapter(bookId, primaryChapter),
    songIndex(),
    filmIndex(),
    chapterCast(bookId, primaryChapter),
    people(),
  ]);
  // Works on a single verse or passage belong to that verse (/vers).
  const chapterWorks = allWorks
    .filter((w) => w.level === 'chapter' || w.level === 'book')
    .filter((w, i, arr) => arr.findIndex((o) => o.work_id === w.work_id) === i);

  // The text under each verse, when the reader has asked for one. Fetched per
  // chapter, not per verse (#19). The key is the osnb chapter: with a mapping one
  // displayed chapter can span two of them (it does in the Psalms).
  const osnbChapters = [...new Set(base.map((b) => b.osnbChapter))];
  const under = secondary && secondary !== bible ? secondary : undefined;
  const underText = new Map<string, string>();
  if (under) {
    const rows = await Promise.all(
      osnbChapters.map((ch) => (under === 'original' ? getOriginalVerses(bookId, ch) : getVerses(bookId, ch, under))),
    );
    rows.forEach((list, i) => list.forEach((v) => underText.set(`${osnbChapters[i]}-${v.verse}`, v.text)));
  }
  const verses: DisplayVerse[] = base.map((b) => {
    const text = underText.get(`${b.osnbChapter}-${b.osnbVerse}`) ?? null;
    return { ...b, originalText: under === 'original' ? text : null, secondaryText: under === 'original' ? null : text };
  });

  return {
    verses,
    chapterWorks,
    // A display chapter can span two osnb chapters (see perChapter above).
    songs: [...new Set(osnbChapters.flatMap((ch) => songsForPassage(music, bookId, ch)))],
    films: filmsForPassage(video, currentLocale(), bookId, osnbChapters),
    bookSummary,
    commentary,
    cast: who(cast),
    ...study,
  };
}

/** The longest text shown under a reference; the reference leads to the rest. */
const REFERENCE_VERSES = 4;

/** Everything about one displayed verse, for `/vers/<ref>`. Null when it does not exist in `bible`. */
async function loadVerse(
  bookId: number,
  chapter: number,
  verse: number,
  bible: string,
  mapping: string | null,
  lang: string,
  commentaryHref: string,
): Promise<VerseDetails | null> {
  const shown = (await displayedVerses(bookId, chapter, bible, mapping))?.find((v) => v.verse.verse === verse);
  if (!shown) return null;
  const { osnbChapter, osnbVerse } = shown;
  const [original, words, references, prophecies, works, music, video, commentary, persons, cast, confessions] = await Promise.all([
    getOriginalVerse(bookId, osnbChapter, osnbVerse),
    getOriginalWord4Word(bookId, osnbChapter, osnbVerse, lang),
    getReferences(bookId, osnbChapter, osnbVerse, lang),
    getPropheciesForChapter(bookId, osnbChapter, lang),
    getWorksForChapter(bookId, osnbChapter),
    songIndex(),
    filmIndex(),
    getCommentaryForChapter(bookId, osnbChapter, lang),
    getPersonsByChapter(bookId, osnbChapter, lang),
    chapterCast(bookId, osnbChapter),
    citedOn(bookId, osnbChapter, lang, osnbVerse),
  ]);
  const place = (id: string) => (cast.includes(id) ? cast.indexOf(id) : cast.length);
  const texts = new Map<string, Verse[]>();
  await Promise.all(
    [...new Set(references.map((r) => `${r.to_book_id}-${r.to_chapter}`))].map(async (key) => {
      const [b, ch] = key.split('-').map(Number);
      texts.set(key, await getVerses(b!, ch!, bible));
    }),
  );
  const textOf = (r: Reference) => {
    const end = r.to_verse_end ?? r.to_verse_start;
    const found = (texts.get(`${r.to_book_id}-${r.to_chapter}`) ?? []).filter((v) => v.verse >= r.to_verse_start && v.verse <= end);
    if (found.length === 0) return null;
    return found.slice(0, REFERENCE_VERSES).map((v) => v.text).join(' ') + (found.length > REFERENCE_VERSES ? ' …' : '');
  };
  const kvn = encodeKvn(bookId, osnbChapter, osnbVerse);
  return {
    verse: shown.verse,
    persons: persons
      .filter((p) => p.references?.some((ref) => ref.bookId === bookId && ref.chapterId === osnbChapter && ref.verseId === osnbVerse))
      .sort((a, b) => place(a.id) - place(b.id))
      .map((p) => ({ id: p.id, name: p.name })),
    originalText: original?.text ?? null,
    word4word: words,
    references: references.map((r) => ({ ...r, text: textOf(r) })),
    prophecies: prophecies.filter((p) => versesInProphecy(p, bookId, osnbChapter, osnbVerse)),
    works: works.filter((w) => (w.level === 'verse' || w.level === 'passage') && w.kvn_from <= kvn + 15 && w.kvn_to >= kvn),
    songs: songsForPassage(music, bookId, osnbChapter, osnbVerse),
    films: filmsForPassage(video, currentLocale(), bookId, [osnbChapter], osnbVerse),
    confessions,
    commentary: commentary.flatMap((c) =>
      c.sections
        .filter((s) => sectionCovers(s, osnbChapter, osnbVerse))
        .map((s) => ({
          work: c.work.id,
          title: c.work.author ?? c.work.title,
          range: sectionRange(osnbChapter, s.from, s.to),
          href: `${commentaryHref}#${commentaryAnchor(c.work.id, s)}`,
        })),
    ),
  };
}

/**
 * Prøver kandidat-utgavene i rekkefølge og serverer den første som har
 * kapittelet (GitHub #13). Gyldige bok/kapittel-referanser skal aldri 404-e
 * fordi språkets utgave (eller ett av kapitlene dens) mangler — de faller til
 * neste utgave i kjeden. Eksportert for test.
 */
export async function loadChapterWithFallback(
  bookId: number,
  chapter: number,
  candidates: BibleCandidate[],
  mapping: string | null,
  secondary: string | undefined,
  contentLang: string,
): Promise<{ data: ChapterData | null; bible: BibleCandidate }> {
  for (const candidate of candidates) {
    const data = await loadChapterData(bookId, chapter, candidate.id, mapping, secondary, contentLang);
    if (data) return { data, bible: candidate };
  }
  return { data: null, bible: candidates[0] ?? { id: 'osnb', lang: 'nb' } };
}

// ── Tekst med {{ref}}-maler (port av VerseTemplateText, server-side) ─

async function TemplateText({ text }: { text: string }) {
  const parts = parseVerseTemplate(text);
  if (!parts.some((p) => p.type === 'verse')) return <>{text}</>;

  const rendered = await Promise.all(
    parts.map(async (part) => {
      if (part.type === 'text') return <>{part.content}</>;
      const segments = parseStandardRef(part.refString || part.content);
      const first = segments[0];
      if (!first) return <span class="vtt-missing">[{part.content}]</span>;
      const verseNums = first.verses || (first.fromVerse ? [first.fromVerse] : []);
      const refObj: VerseRef = { bookId: first.bookId, chapter: first.chapter, verses: verseNums };
      const verses = await getVersesWithOriginal([refObj]);
      const textJoined = verses.map((v) => v.verse.text).join(' ');
      const label = `${first.bookShortName} ${first.chapter}`;
      if (!textJoined) return <span class="vtt-missing">[{part.content}]</span>;
      return (
        <a href={lhref(refSegmentToUrl(first))} class="inline-ref vtt-verse" data-ref={part.refString} title={label}>
          {textJoined}
        </a>
      );
    }),
  );
  return <span>{rendered}</span>;
}

// ── Kapittelinnsikt (port av ChapterInsightsPanel) ───────────────────
// Data er JSON fra chapter_insights — samme typer som gamle
// data/chapterInsightTypes.ts (genealogy/list/two-column/person-list/
// creation/faith-heroes). Rendres som <details> (virker uten JS).

/* eslint-disable @typescript-eslint/no-explicit-any */
function ChapterInsights({ t, insight }: { t: Translator; insight: any }) {
  if (!insight || typeof insight !== 'object' || !insight.type) return null;
  return (
    <details class="insights-panel">
      <summary class="insights-toggle">
        <span class="insights-toggle-icon" aria-hidden="true"></span>
        <span>{insight.buttonText}</span>
      </summary>
      <div class="insights-content">
        <p class="insights-intro">
          <TemplateText text={insight.intro || ''} />
        </p>
        <InsightContent t={t} insight={insight} />
      </div>
    </details>
  );
}

function InsightContent({ t, insight }: { t: Translator; insight: any }) {
  switch (insight.type) {
    case 'genealogy':
      return <GenealogyContent insight={insight} />;
    case 'list':
      return <ListContent insight={insight} />;
    case 'two-column':
      return <TwoColumnContent insight={insight} />;
    case 'person-list':
      return <PersonListContent insight={insight} />;
    case 'creation':
      return <CreationContent t={t} insight={insight} />;
    case 'faith-heroes':
      return <FaithHeroesContent insight={insight} />;
    default:
      return null;
  }
}

/**
 * Et navn i en ættetavle, personliste eller trosheltefortegnelse. Uten
 * `personId` er det ren tekst — den formen finnes allerede i dataene («Peres»,
 * «Hesron»), og den er også det ryddingen i `person-refs.ts` etterlater når
 * adressen ikke finnes (#61). Da er det navnet som blir stående, ikke en lenke
 * til 404.
 */
function PersonLink({ personId, name, className, face = true }: { personId?: string; name: string; className: string; face?: boolean }) {
  if (personId) {
    return (
      <a href={lhref(`/personer/${personId}`)} class={className} title={tCtx()('pe.readMoreAbout', { name })}>
        {face && <PersonFace id={personId} />}
        {name}
      </a>
    );
  }
  return <span class={className}>{name}</span>;
}

function GenealogyContent({ insight }: { insight: any }) {
  return (
    <>
      <div class="ins-sections">
        {(insight.sections || []).map((section: any) => (
          <div class="ins-section">
            <h3 class="ins-section-title">
              {section.title}
              <span class="ins-verse-ref">
                v.{section.startVerse}-{section.endVerse}
              </span>
            </h3>
            <div class="ins-person-list">
              {(section.persons || []).map((person: any, i: number) => (
                <div class="ins-person-item">
                  {i > 0 && <span class="ins-arrow">→</span>}
                  <span class="ins-person">
                    <PersonLink personId={person.personId} name={person.name} className="ins-person-link" />
                    {person.years && <span class="ins-person-years">{person.years}</span>}
                    {person.note && <span class="ins-person-note">{person.note}</span>}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {insight.footer && (
        <div class="ins-footer">
          <h4>{insight.footer.title}</h4>
          <p>
            <TemplateText text={insight.footer.content || ''} />
            {insight.footer.links && (
              <>
                {' '}
                {insight.footer.links.map((link: any, i: number) => (
                  <span>
                    {i > 0 && ', '}
                    <PersonLink personId={link.personId} name={link.text} className="ins-footer-link" face={false} />
                  </span>
                ))}
              </>
            )}
          </p>
        </div>
      )}
    </>
  );
}

function ListContent({ insight }: { insight: any }) {
  return (
    <div class="ins-list">
      {(insight.items || []).map((item: any) => (
        <div class="ins-list-item">
          {item.number != null && <span class="ins-list-number">{item.number}</span>}
          <div class="ins-list-content">
            <h4 class="ins-list-title">{item.title}</h4>
            <p class="ins-list-text">
              <TemplateText text={item.text || ''} />
            </p>
            <span class="ins-list-verses">v.{(item.verses || []).join(', ')}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function TwoColumnContent({ insight }: { insight: any }) {
  return (
    <>
      <div class="ins-two-column">
        <div class="ins-column">
          <h4 class="ins-column-title">{insight.leftTitle}</h4>
          <span class="ins-column-verses">v.{(insight.verses?.left || []).join('-')}</span>
          <ul class="ins-column-list">
            {(insight.leftItems || []).map((item: any) => (
              <li class="ins-column-item">
                <TemplateText text={item.text || ''} />
              </li>
            ))}
          </ul>
        </div>
        <div class="ins-column-divider" />
        <div class="ins-column">
          <h4 class="ins-column-title">{insight.rightTitle}</h4>
          <span class="ins-column-verses">v.{(insight.verses?.right || []).join('-')}</span>
          <ul class="ins-column-list">
            {(insight.rightItems || []).map((item: any) => (
              <li class="ins-column-item">
                <TemplateText text={item.text || ''} />
              </li>
            ))}
          </ul>
        </div>
      </div>
      {insight.footer && (
        <div class="ins-footer">
          <p>
            <TemplateText text={insight.footer} />
          </p>
        </div>
      )}
    </>
  );
}

function PersonListContent({ insight }: { insight: any }) {
  return (
    <div class="ins-person-grid">
      {(insight.persons || []).map((person: any, index: number) => (
        <div class="ins-person-card">
          <span class="ins-person-number">{index + 1}</span>
          <div class="ins-person-info">
            <PersonLink personId={person.personId} name={person.name} className="ins-person-card-name" />
            <p class="ins-person-description">
              <TemplateText text={person.description || ''} />
            </p>
            {person.note && <span class="ins-person-card-note">{person.note}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

function CreationContent({ t, insight }: { t: Translator; insight: any }) {
  return (
    <div class="ins-creation">
      {(insight.days || []).map((day: any) => (
        <div class="ins-creation-day">
          <div class="ins-day-number">
            <span>{t('is.offlineDay', { n: day.day })}</span>
          </div>
          <div class="ins-day-content">
            <h4 class="ins-day-title">{day.title}</h4>
            <ul class="ins-day-created">
              {(day.created || []).map((item: string) => (
                <li>{item}</li>
              ))}
            </ul>
            <span class="ins-day-verses">
              v.{day.verses?.[0]}-{day.verses?.[day.verses.length - 1]}
            </span>
          </div>
        </div>
      ))}
      <div class="ins-creation-day">
        <div class="ins-day-number ins-day-rest">
          <span>{t('rd.day7')}</span>
        </div>
        <div class="ins-day-content">
          <h4 class="ins-day-title">{t('rd.rest')}</h4>
          {/* De øvrige dagene har beskrivelsen fra dataene; dag 7 står i koden
              og er derfor UI-tekst som må gjennom ordboka. */}
          <p class="ins-day-description">{t('rd.day7Description')}</p>
        </div>
      </div>
    </div>
  );
}

function FaithHeroesContent({ insight }: { insight: any }) {
  return (
    <div class="ins-heroes-grid">
      {(insight.heroes || []).map((hero: any) => (
        <div class="ins-hero-card">
          <PersonLink personId={hero.personId} name={hero.name} className="ins-hero-name" />
          <p class="ins-hero-deed">
            <TemplateText text={hero.deed || ''} />
          </p>
          <span class="ins-hero-verses">v.{(hero.verses || []).join(', ')}</span>
        </div>
      ))}
    </div>
  );
}
/* eslint-enable @typescript-eslint/no-explicit-any */

// ── Verses ───────────────────────────────────────────────────────────

function VerseStrip({
  originalText,
  secondaryText,
  secondary,
  hebrew,
}: {
  originalText: string | null;
  secondaryText: string | null;
  secondary: string | undefined;
  hebrew: boolean;
}) {
  if (secondary === 'original' && originalText) {
    return <OriginalVerseStrip text={originalText} hebrew={hebrew} />;
  }
  if (secondary && secondary !== 'original' && secondaryText) {
    return (
      <div class="secondary-verse">
        <span class="undertekst-label" aria-hidden="true">
          {undertekstShortLabel(secondary)}
        </span>
        {secondaryText}
      </div>
    );
  }
  return null;
}

function VerseBlock({
  data,
  bookId,
  secondary,
  lang,
  slug,
  initial,
}: {
  data: DisplayVerse;
  bookId: number;
  secondary: string | undefined;
  /** Utgavens språk (3.1.2, #163) — på selve versteksten, ikke på det rundt. */
  lang?: string;
  /** The book as it is written in `/vers/<ref>`. */
  slug: string;
  /** The verse a book begins with: its first letter is set large. */
  initial?: boolean;
}) {
  const v = data.verse;
  const n = v.verse;

  // Vers 0 er en salmeoverskrift i en nummerering som trykker den uten nummer
  // (#173): over vers 1, uten nummer og uten anker.
  if (n === 0) {
    return (
      <p class="psalm-title" lang={lang} dir={langDir(lang)}>
        {v.text}
      </p>
    );
  }

  return (
    <div
      id={`v${n}`}
      class={initial ? 'verse is-initial' : 'verse'}
      data-verse-num={n}
      data-osnb={data.osnbChapter === v.chapter && data.osnbVerse === n ? undefined : `${data.osnbChapter}-${data.osnbVerse}`}
      data-verse-id={`${bookId}-${v.chapter}-${n}`}
      data-ref={verseRefLabel(bookId, v.chapter, n)}
    >
      <button class="verse-number" form={VERSE_FORM} name="vers" value={`${slug}-${v.chapter}-${n}`} data-verse-open aria-label={verseRefName(bookId, v.chapter, n)}>
        {n}
      </button>
      <span class="verse-text" data-verse-text>
        <span data-verse-plain lang={lang} dir={langDir(lang)}><StrongsText text={v.text} strongs={v.strongs} /></span>
      </span>{' '}
      <VerseStrip
        originalText={data.originalText}
        secondaryText={data.secondaryText}
        secondary={secondary}
        hebrew={getOriginalLanguage(bookId) === 'hebrew'}
      />
    </div>
  );
}

// ── Which edition, mapping and secondary text the page shows ─────────

async function readingChoice(c: Context<AppEnv>, bookId: number, chapter: number) {
  // Utgavevalget følger locale (GitHub #13): kandidatene kommer fra
  // contentLanguageChain over importerte utgaver, så /en/ serverer osen den
  // dagen den finnes og faller til osnb (med hint) til da — per kapittel.
  // Et eksplisitt ?bible=-valg overstyrer. Mangler utgaven kapittelet, vises
  // det samme som uten valget, og siden sier det (#334).
  const contentLang = localeToContentLanguage(c.get('locale'));
  // The reader's chosen edition (#182) goes first, whatever the interface
  // language; the language's editions stay behind it for a chapter the chosen
  // one does not have. The choice is the default, so it is kept out of the
  // URLs like the language's default is.
  const chosen = currentChosenEdition();
  const [languageCandidates, allEditions, withChapter] = await Promise.all([
    readableBibleCandidates(contentLang),
    getBibleEditions(),
    editionsWithChapter(bookId, chapter),
  ]);
  const editionById = new Map(allEditions.map((e) => [e.id, e]));
  const candidates: BibleCandidate[] = chosen
    ? [
        { id: chosen, lang: (await editionLang(chosen)) ?? contentLang },
        ...languageCandidates.filter((x) => x.id !== chosen),
      ]
    : languageCandidates;
  const localeDefault = candidates[0] ?? { id: 'osnb', lang: 'nb' };

  // Egne opplastede bibler ('user:<uuid>') bor i IndexedDB på klienten: SSR
  // rendrer osnb som grunnlag (studieverktøyene hentes derfra uansett), og
  // user-bibles.js bytter ut versteksten fra IndexedDB (#14).
  const explicitBible = normalizeBibleId(c.req.query('bible')) || undefined;
  const requestedBible = explicitBible || localeDefault.id;
  const userBible = requestedBible.startsWith('user:') ? requestedBible : undefined;
  const mappingParam = normalizeBibleId(c.req.query('mapping'));
  const mapping = (mappingParam && mappingParam !== 'osnb' ? resolveMappingId(mappingParam) : null) ?? null;
  const requestedSecondary = normalizeBibleId(c.req.query('secondary')) || undefined;
  // The edition asked for, when it is one of ours and lacks this chapter. An id
  // we do not know stays the only candidate, and so a 404.
  const requested = explicitBible ?? chosen;
  const missing = requested && !withChapter.has(requested) ? editionById.get(requested) : undefined;
  const ssrCandidates: BibleCandidate[] =
    userBible ? [{ id: 'osnb', lang: 'nb' }]
    : explicitBible && !missing
      ? [{ id: explicitBible, lang: (await editionLang(explicitBible)) ?? contentLang }]
    // Asked here, not by whether rows came back: with a mapping, mapChapter()
    // fills in osnb's text for what the edition lacks.
    : candidates.filter((x) => withChapter.has(x.id));
  // Språket versteksten står på (3.1.2, #163). Grunntekstene har faste koder
  // (de samme som `lang` på grunnteksten ellers på sida); en leseutgave har
  // språket fra `bible_editions`, som kandidatlista alt har lest.
  const textLang = (served: BibleCandidate) =>
    served.id === 'tanach' ? 'he'
    : served.id === 'sblgnt' ? 'el'
    : (candidates.find((x) => x.id === served.id)?.lang ?? served.lang);
  /** What the reader ASKED for, uploaded editions too, as addresses and forms carry it on. */
  const choicesWith = (bible: string): Choices => {
    const all: Choices = [];
    if (bible !== localeDefault.id) all.push(['bible', bible]);
    if (mapping) all.push(['mapping', mapping]);
    if (requestedSecondary) all.push(['secondary', requestedSecondary]);
    return all;
  };
  const queryOf = (all: Choices) => (all.length > 0 ? `?${new URLSearchParams(all)}` : '');
  /** For this chapter: the edition is among them only when it has the chapter (#334). */
  const choices = choicesWith(missing ? localeDefault.id : requestedBible);
  /** The query of a link to any of `links`: the edition is named only where it has the chapter (#334). */
  const queryForLinks = async (links: ChapterRef[]) => {
    const has =
      explicitBible && editionById.has(explicitBible)
        ? await chaptersInEdition(explicitBible, links.map((l) => ({ bookId: l.book.id, chapter: l.chapter })))
        : null;
    return (to: ChapterRef) =>
      queryOf(choicesWith(!has || has.has(`${to.book.id}-${to.chapter}`) ? requestedBible : localeDefault.id));
  };
  return {
    contentLang, explicitBible, chosen, userBible, mapping, requestedSecondary, ssrCandidates, textLang, choices,
    query: queryOf(choices), queryForLinks, editionById, withChapter, missing,
    hebrew: getOriginalLanguage(bookId) === 'hebrew',
  };
}

/** One line that says which translation lacks the chapter, and which one is shown (#334). */
function EditionMissing({ missing, shown, t }: { missing: BibleEdition | undefined; shown: BibleEdition | undefined; t: Translator }) {
  if (!missing || !shown) return null;
  return (
    <p class="chapter-untranslated" data-edition-missing>
      {t('is.chapterMissingInOwn', { name: editionLabel(missing), fallback: editionLabel(shown) })}
    </p>
  );
}

// ── What there is about one verse ────────────────────────────────────
//
// A page of its own, fetched by the chapter page when a verse is opened. Not in
// the index and not crawled: 31 000 verses in eight languages are the chapter
// pages once more (#60).

/** Where the number of a verse leads without JavaScript: a form can only put its value in the query. */
r.get('/vers', (c) => {
  const { vers, ...rest } = c.req.query();
  if (!vers) return c.notFound();
  const query = new URLSearchParams(rest).toString();
  return c.redirect(lhref(`/vers/${encodeURIComponent(vers)}${query && `?${query}`}`));
});

r.get('/vers/:ref', async (c) => {
  const t = tFor(c);
  const match = c.req.param('ref').match(/^(.+)-(\d{1,3})-(\d{1,3})$/);
  const book = match && getBookInfoBySlug(match[1]!);
  if (!book) return c.notFound();
  const chapter = Number(match![2]);
  const verse = Number(match![3]);
  if (chapter < 1 || chapter > book.chapters || verse < 1) return c.notFound();

  const choice = await readingChoice(c, book.id, chapter);
  const slug = toUrlSlug(book.short_name);
  const chapterHref = lhref(`/${slug}/${chapter}${choice.query}`);
  for (const served of choice.ssrCandidates) {
    const data = await loadVerse(book.id, chapter, verse, served.id, choice.mapping, choice.contentLang, commentaryPath(slug, chapter));
    if (!data) continue;
    const name = verseRefName(book.id, chapter, verse);
    const lang = choice.textLang(served);
    return c.html(
      <Layout
        {...layoutProps(c)}
        title={`${name} — FLOGVIT.bible`}
        description={metaText(data.verse.text)}
        canonical={absoluteUrl(lhref(`/${slug}/${chapter}`))}
        styles={[FELLES_CSS, 'reading.css', 'chapter.css', 'read-chapters.css', PEOPLE_CSS, SCENES_CSS]}
        scripts={['ref-preview.js', 'verse-rows.js']}
        noindex
        book={book.id}
        band={<Band book={book.id} title={name} back={{ href: `/${slug}/${chapter}${choice.query}#v${verse}`, label: verseRefName(book.id, chapter) }} />}
      >
        <article class="rd-verse-page">
          <EditionMissing missing={choice.missing} shown={choice.editionById.get(served.id)} t={t} />
          <p class="rd-verse-quote" lang={lang} dir={langDir(lang)}>{data.verse.text}</p>
          <p>
            <a class="fl-link" href={`${chapterHref}#v${verse}`}>{t('fl.readInChapter')}</a>
          </p>
          <div class="fl-drills" data-verse-rows>
            <VerseRows data={data} bookId={book.id} hebrew={choice.hebrew} lang={lang} t={t} />
          </div>
        </article>
      </Layout>,
    );
  }
  return c.notFound();
});

// ── Kapittelsiden ────────────────────────────────────────────────────

/**
 * The view the reader has chosen, on <html> before the page is drawn, so the
 * text does not move once it is on the screen. studium.js changes the same
 * classes. `same-book`: the chapter before this one in the tab was in the same
 * book, and then the drawing stands still (live.css).
 */
const VIEW_SCRIPT = `try{var s=JSON.parse(localStorage.getItem('bible-settings')||'{}')||{},h=document.documentElement.classList;h.toggle('rd-reading',s.layoutMode==='reading');h.toggle('rd-half',s.layoutMode==='panel');h.toggle('rd-no-numbers',s.showVerseNumbers===false);h.toggle('rd-flow',s.flowingText===true);var b=(/book-\\d+/.exec(h.value)||[''])[0];h.toggle('same-book',sessionStorage.getItem('bible-last-book')===b);sessionStorage.setItem('bible-last-book',b)}catch(e){}`;

r.get('/:book/:chapter', async (c) => {
  const t = tFor(c);
  const bookSlug = c.req.param('book');
  const chapterStr = c.req.param('chapter');

  // Bokoppslag med alias-støtte (som gamle getBookInfoBySlug via book-aliases).
  const book = getBookInfoBySlug(bookSlug);
  if (!book) return c.notFound();

  const chapter = parseInt(chapterStr, 10);
  if (isNaN(chapter) || chapter < 1 || !/^\d+$/.test(chapterStr)) return c.notFound();
  if (chapter > book.chapters) {
    // A chapter only another numbering has: KJV's Malachi 4 (#334).
    const numbering = resolveMappingId(normalizeBibleId(c.req.query('mapping') || c.req.query('bible')) ?? '');
    const ours = numbering && versesOfExtraChapter(numbering, book.id, chapter);
    if (!ours) return c.notFound();
    // The target is in our numbering; with `mapping` those verses would not be there.
    const url = new URL(c.req.url);
    url.searchParams.delete('mapping');
    const target = encodeURI(lhref(`/${toUrlSlug(book.short_name)}/${ours.chapter}`));
    return c.redirect(target + url.search + verseHash(ours.start, ours.end), 301);
  }

  const choice = await readingChoice(c, book.id, chapter);
  const { contentLang, explicitBible, chosen, userBible, mapping, requestedSecondary, choices, editionById, withChapter } = choice;
  const userSecondary = requestedSecondary?.startsWith('user:') ? requestedSecondary : undefined;
  const secondary = userSecondary ? undefined : requestedSecondary;
  const { data, bible: served } = await loadChapterWithFallback(
    book.id, chapter, choice.ssrCandidates, mapping, secondary, contentLang,
  );
  if (!data) return c.notFound();
  const bible = served.id;
  const verseLang = choice.textLang(served);
  // Hint når leseren ba om ett språk og fikk et annet (utgaven/kapittelet
  // er ikke oversatt ennå). Aldri ved eksplisitt valg.
  const untranslated = !explicitBible && !chosen && !userBible && served.lang !== contentLang;

  const canonicalSlug = toUrlSlug(book.short_name);
  const nextBook = getBookInfoById(book.id + 1);
  const prevBook = getBookInfoById(book.id - 1);
  // The last chapter of a book leads on to the next book, and back again.
  const next: ChapterRef | null =
    chapter < book.chapters ? { book, chapter: chapter + 1 } : nextBook ? { book: nextBook, chapter: 1 } : null;
  const prev: ChapterRef | null =
    chapter > 1 ? { book, chapter: chapter - 1 } : prevBook ? { book: prevBook, chapter: prevBook.chapters } : null;

  // The sheet offers only editions that have this chapter (#221, #238): Tyndale
  // on Isaiah, or JPS on John 3, led to a 404. `next` is a chapter of this book
  // or the first of another, so it is among the links already.
  const tales = talesInChapter(book.id, chapter);
  const [inOrder, queryTo, nextSummary, audio, scenes] = await Promise.all([
    offlineEditions(contentLang),
    choice.queryForLinks([
      ...booksData.map((b) => ({ book: b, chapter: 1 })),
      ...Array.from({ length: book.chapters }, (_, i) => ({ book, chapter: i + 1 })),
      ...(prev ? [prev] : []),
    ]),
    next ? getChapterSummary(next.book.id, next.chapter, contentLang) : null,
    // Of the edition shown, and of no other (#587).
    userBible ? null : getChapterAudio(bible, book.id, chapter),
    tales.length ? walkWords(t, tales) : null,
  ]);
  const watch = scenes?.stops.filter((stop) => stop.beats.length > 0) ?? [];
  // The Spotify app on a computer opens only addresses of its own kind (#595).
  const audioApp = audio?.replace(/^https:\/\/open\.spotify\.com\/(episode|show)\/(\w+).*$/, 'spotify:$1:$2');
  const editions = inOrder.flatMap((e) => (withChapter.has(e.id) ? (editionById.get(e.id) ?? []) : []));
  const locale = c.get('locale');

  const chapterName = verseRefName(book.id, chapter);
  const path = `/${canonicalSlug}/${chapter}`;
  const theme = data.ownLanguage ? chapterTheme(data.summary) : null;
  const title = `${chapterHeadline(`${bookName(book)} ${chapter}`, data.headlines, theme)} — FLOGVIT.bible`;
  const description = data.summary && data.ownLanguage
    ? metaText(summaryParagraphs(data.summary).join(' '))
    : t('rd.chapterMeta', { book: bookName(book), chapter });
  const nextTheme = chapterTheme(nextSummary);

  // Kontrakten mot shortcuts.js: data-attributter på <body>.
  const bodyData = `(function(d){d.bookSlug=${JSON.stringify(canonicalSlug)};d.chapter='${chapter}';d.maxChapter='${book.chapters}';${
    nextBook ? `d.nextBookSlug=${JSON.stringify(toUrlSlug(nextBook.short_name))};` : ''
  }d.prevQuery=${JSON.stringify(prev ? queryTo(prev) : '')};d.nextQuery=${JSON.stringify(next ? queryTo(next) : '')};d.bookId='${book.id}';d.bookName=${JSON.stringify(bookName(book))};d.bibleName=${JSON.stringify(bible.toUpperCase())};d.totalVerses='${data.verses.length}';${
    userBible ? `d.userBible=${JSON.stringify(userBible)};`
    : explicitBible && editionById.has(explicitBible) ? `d.askedEdition=${JSON.stringify(explicitBible)};` : ''
  }${userSecondary ? `d.userSecondary=${JSON.stringify(userSecondary)};` : ''}})(document.body.dataset);`;

  const props = layoutProps(c);
  const first = chapter === 1;
  const cover = coverVerse(book.id);
  // The first chapter is the book, and has its cover.
  const drawing = first ? null : chapterDrawing(book.id, data.verses);
  // Of a long book the minutes say nothing: nobody reads it in one go.
  const minutes = bookMinutes(book.id);
  const bookSize = [
    book.chapters === 1 ? t('s.oneChapter') : t('s.chapters', { n: book.chapters }),
    ...(minutes < 60 ? [minutesLabel(minutes, t)] : []),
  ].join(' · ');
  const hint = (data.insight as { hint?: string } | null)?.hint;
  const controls = { book, chapter, queryTo, prev, next, edition: editionById.get(bible) ?? null, t };

  return c.html(
    <Layout {...props}
      title={title}
      description={description}
      canonical={absoluteUrl(lhref(path))}
      // Delekortet sier hvilket kapittel lenken peker på (#68). Det er
      // kapittellenkene folk deler, og det generiske kortet gjorde en delt
      // `/en/matt/5` umulig å skille fra en delt forside.
      shareCard={chapterShareCard(book.id, chapter, props.locale)}
      styles={[FELLES_CSS, 'reading.css', 'chapter.css', 'read-chapters.css', PEOPLE_CSS, SCENES_CSS, FIGURES_CSS, ...(watch.length ? [WATCH_CSS] : [])]}
      scripts={['reading.js', 'studium.js', 'ref-preview.js', 'tagging.js', 'user-bibles.js', ...(watch.length ? [WATCH_JS] : [])]}
      book={book.id}
      band={
        <Band
          book={book.id}
          chapter
          open={first}
          title={first ? bookName(book) : chapterName}
          heard={first ? '1' : undefined}
          sub={first ? bookSize : hint}
          now={drawing?.now}
        >
          <div class="band-side">
            <WatchStory stops={watch} named />
            {drawing ? drawing.drawn : <Drawn href={lhref(verseUrl(book.short_name, cover.chapter, cover.verse))} verse={verseRefLabel(book.id, cover.chapter, cover.verse)} />}
          </div>
          <button type="button" class="rd-mode" data-reading-mode aria-pressed="false" aria-label={t('u.readingMode')} title={t('u.readingMode')}>
            <Icon name="book" size={21} />
            <Icon name="close" size={18} />
          </button>
        </Band>
      }
      // Sida er tre deler som deler bredden, ikke én spalte (#78) — lesebredden
      // `--maxw` ville tatt pikslene fra teksten og gitt dem til margen.
      wide
    >
      {raw(`<script>${VIEW_SCRIPT}${bodyData}</script>`)}
      <div class="rd-page" data-reading-root>
        <div class="rd-left">
          <PickerSheet book={book} chapter={chapter} queryTo={queryTo} t={t} />
        </div>

        <article class="rd-main" data-reading-column>
          <WhoIsHere people={data.cast} story={watch.length > 0 && <WatchPicture stops={watch} book={book.id} chapter={chapter} />} />
          <StoryWindow stops={watch} />
          <FigureButtons book={book} chapter={chapter} place="text" />
          <div class="rd-tools">
            <ChapterInsights t={t} insight={data.insight} />
            <TopControls {...controls} />
          </div>

          <EditionMissing missing={choice.missing} shown={editionById.get(bible)} t={t} />
          {untranslated && (
            <p class="chapter-untranslated" data-untranslated>
              {t('rd.untranslated')}
            </p>
          )}

          {audio && (
            <a class="rd-listen" href={audio} target="_blank" rel="noopener" data-chapter-audio>
              <Icon name="play" size={18} />
              {t('rd.listenSpotify')}
            </a>
          )}
          {audioApp?.startsWith('spotify:') && (
            <a class="rd-listen-app" href={audioApp}>
              {t('rd.openSpotifyApp')}
            </a>
          )}

          {/* Vises kun mens et utvalg står inne i versene (reading.js). */}
          <button type="button" class="mark-selection-read" data-mark-selection-read hidden>
            {t('rd.markSelectionRead')}
          </button>

          <section class="verses" data-verses>
            {data.verses.map((v) => (
              <VerseBlock
                data={v}
                bookId={book.id}
                secondary={secondary}
                lang={verseLang}
                slug={canonicalSlug}
                initial={first && v.verse.verse === 1 && !langDir(verseLang)}
              />
            ))}
          </section>
          <ChoiceForm id={VERSE_FORM} path="/vers" keep={choices} />

          <footer class="rd-end">
            {/* Foreslå-modus: heuristikken spør i stedet for å markere selv. */}
            <div class="read-suggestion" data-read-suggestion hidden>
              <span>{t('rd.markReadPrompt').replace('%s', chapterName)}</span>
              <button type="button" class="rs-yes" data-suggestion-yes>{t('rd.yes')}</button>
              <button type="button" class="rs-no" data-suggestion-no>{t('common.close')}</button>
            </div>
            {/* Shown by reading.js. What is remembered requires plus (#16). */}
            <button
              type="button"
              class="rd-mark-read"
              data-chapter-read
              hidden
              aria-pressed="false"
              data-label-mark={t('rd.markRead')}
              data-label-read={t('rd.read')}
              data-label-last-read={t('rd.lastRead')}
              data-label-times={t('rd.times')}
            >
              <span data-crr-label>{t('rd.markRead')}</span> <span class="rd-plus">plus</span>
            </button>
            {next && (
              <a class={`rd-next book-${next.book.id}`} href={lhref(`/${toUrlSlug(next.book.short_name)}/${next.chapter}${queryTo(next)}`)} rel={relFor(queryTo(next))}>
                <ChapterArt book={next.book.id} chapter={next.chapter} />
                <span class="rd-next-head">{t('rd.nextHead')}</span>
                <span class="rd-next-name">{verseRefName(next.book.id, next.chapter)}</span>
                {nextTheme && <span class="rd-next-theme">{nextTheme}</span>}
              </a>
            )}
            {/* Reading mode ends in the drawing. */}
            <CoverArt book={book.id} cls="rd-end-art" />
          </footer>

          {/* Kommentarene leses i hovedspaltens bredde og skrift (#286). */}
          {data.commentary.length > 0 && <CommentaryReader src={commentaryPath(canonicalSlug, chapter)} t={t} />}
        </article>

        <div class="rd-right">
          <div class="rd-resize" data-sidebar-resize title={t('rd.resizeHint')}></div>
          <StudyPanel data={data} book={book} chapter={chapter} t={t} />
          <VersePanel t={t} lang={verseLang} />
        </div>

        <EditionSheet
          editions={editions}
          locale={locale}
          bible={userBible ?? bible}
          secondary={requestedSecondary}
          path={path}
          keepWithEdition={choices.filter(([name]) => name !== 'bible')}
          keepWithSecondary={choices.filter(([name]) => name !== 'secondary')}
          t={t}
        />
        <TextSheet mapping={mapping ?? undefined} mappings={selectableMappings()} t={t} />
        <BottomBar {...controls} />
      </div>
    </Layout>,
  );
});

// ── The commentary on a chapter ──────────────────────────────────────
//
// Read here without JavaScript; the chapter page fetches it into its reading view.

r.get('/:book/:chapter/kommentar', async (c) => {
  const t = tFor(c);
  const book = getBookInfoBySlug(c.req.param('book'));
  const chapter = /^\d+$/.test(c.req.param('chapter')) ? Number(c.req.param('chapter')) : 0;
  if (!book || chapter < 1 || chapter > book.chapters) return c.notFound();
  const commentary = await getCommentaryForChapter(book.id, chapter, localeToContentLanguage(c.get('locale')));
  if (commentary.length === 0) return c.notFound();
  const slug = toUrlSlug(book.short_name);
  const chapterHref = lhref(`/${slug}/${chapter}`);
  const name = `${verseRefName(book.id, chapter)}: ${t('rd.commentary')}`;
  return c.html(
    <Layout
      {...layoutProps(c)}
      title={`${name} — FLOGVIT.bible`}
      description={`${name}. ${commentary.map((w) => w.work.title).join(', ')}.`}
      canonical={absoluteUrl(commentaryPath(slug, chapter))}
      styles={[FELLES_CSS, 'reading.css', 'chapter.css', 'read-chapters.css']}
      scripts={['ref-preview.js']}
      book={book.id}
      band={<Band book={book.id} title={name} back={{ href: `/${slug}/${chapter}`, label: verseRefName(book.id, chapter) }} />}
    >
      <article class="rd-verse-page">
        <CommentaryParts commentary={commentary} chapter={chapter} chapterHref={chapterHref} t={t} />
      </article>
    </Layout>,
  );
});

// ── /tekst — port av TextPage.tsx (query-baserte passasjer) ──────────

interface ParsedTextRef {
  bookSlug: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
}

/** What a reader types in the field: «Joh 3,16; Rom 8,28–30». */
function typedRefs(input: string): VerseRef[] {
  return input.split(';').flatMap((ref) => refSegmentsToVerseRefs(parseStandardRef(ref.trim())));
}

function parseRefs(refsParam: string | undefined): ParsedTextRef[] {
  if (!refsParam) return [];
  return refsParam
    .split(',')
    .map((ref) => {
      const parts = ref.trim().split('-');
      if (parts.length < 3) return null;
      const bookSlug = parts[0]!;
      const chapter = parseInt(parts[1]!, 10);
      const verseStart = parseInt(parts[2]!, 10);
      const verseEnd = parts[3] ? parseInt(parts[3], 10) : verseStart;
      if (isNaN(chapter) || isNaN(verseStart) || isNaN(verseEnd)) return null;
      return { bookSlug, chapter, verseStart, verseEnd };
    })
    .filter((ref): ref is ParsedTextRef => ref !== null);
}

r.get('/tekst', async (c) => {
  const t = tFor(c);
  const refsParam = c.req.query('refs');
  const bible = normalizeBibleId(c.req.query('bible')) || (await defaultBibleForLanguage());
  const parsedRefs = parseRefs(refsParam);

  // Slug → VerseRef via bok-metadata (alias-støtte som ellers).
  const verseRefs: VerseRef[] = [];
  for (const ref of parsedRefs) {
    const book = getBookInfoBySlug(ref.bookSlug);
    if (!book) continue;
    const verseNumbers: number[] = [];
    for (let v = ref.verseStart; v <= ref.verseEnd; v++) verseNumbers.push(v);
    verseRefs.push({ bookId: book.id, chapter: ref.chapter, verses: verseNumbers });
  }
  if (refsParam && verseRefs.length === 0) verseRefs.push(...typedRefs(refsParam));

  const verses = verseRefs.length > 0 ? await getVersesWithOriginal(verseRefs, bible) : [];

  // Grupper per bok/kapittel (som gamle TextPage).
  const grouped: { key: string; bookShortName: string; chapter: number; verses: typeof verses }[] = [];
  for (const verse of verses) {
    const key = `${verse.verse.book_id}-${verse.verse.chapter}`;
    let group = grouped.find((g) => g.key === key);
    if (!group) {
      group = { key, bookShortName: verse.bookShortName, chapter: verse.verse.chapter, verses: [] };
      grouped.push(group);
    }
    group.verses.push(verse);
  }

  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({ book: verseRefs[0]?.bookId ?? PAGE_BOOK.search, title: t('rd.passages') })}
      title={`${t('rd.passagesTitle')} — FLOGVIT.bible`}
      description={t('rd.passagesMeta')}
      canonical={absoluteUrl(lhref('/tekst'))}
      styles={['reading.css']}
      scripts={['ref-preview.js']}
    >
      <div class="text-page">
        <div class="reading-container">
          <form method="get" class="text-form">
            <label for="text-refs">{t('rd.passagesField')}</label>
            <div class="text-form-row">
              <input
                id="text-refs"
                type="text"
                name="refs"
                value={parsedRefs.length > 0 ? '' : (refsParam ?? '')}
                placeholder={`${bookNameById(43)} 3,16; ${bookNameById(45)} 8,28-30`}
                aria-describedby="text-refs-help"
                autocomplete="off"
              />
              <button type="submit">{t('rd.passagesShow')}</button>
            </div>
            <p id="text-refs-help">{t('rd.passagesHelp')}</p>
          </form>

          {refsParam && grouped.length === 0 && (
            <p class="text-error">{t('rd.noValidRefs')}</p>
          )}

          {grouped.length > 0 && (
            <div class="text-passages">
              {grouped.map((group) => {
                const firstVerse = group.verses[0]?.verse.verse;
                const lastVerse = group.verses[group.verses.length - 1]?.verse.verse;
                const verseRange = firstVerse === lastVerse ? `${firstVerse}` : `${firstVerse}-${lastVerse}`;
                const contextUrl = verseUrl(group.bookShortName, group.chapter, firstVerse, lastVerse);
                return (
                  <div class="text-passage">
                    <div class="text-passage-header">
                      <h2>
                        <a href={lhref(contextUrl)}>
                          {bookNameById(group.verses[0]!.verse.book_id)} {group.chapter}:{verseRange}
                        </a>
                      </h2>
                      <a href={lhref(contextUrl)} class="text-context-link">
                        {t('common.showInContext')} →
                      </a>
                    </div>
                    <div class="text-verse-list">
                      {group.verses.map((verseData) => (
                        <VerseView data={verseData} />
                      ))}
                    </div>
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

// ── Bok uten kapittel (#217) ─────────────────────────────────────────
// En leser som kutter kapittelet av adressen skal få boka, ikke 404: en kjent
// bokslug (eller et alias) 301-er til kapittel 1 under bokas egen slug,
// prosentkodet som den publiserte formen (#80). SIST i fila, og fila monteres
// sist (pages.tsx): Hono matcher i registreringsrekkefølge, så enhver
// ett-ledds side (`/tekst`, `/om` …) må vinne over denne.

r.get('/:book', (c) => {
  const book = getBookInfoBySlug(c.req.param('book'));
  if (!book) return c.notFound();
  const target = encodeURI(lhref(`/${toUrlSlug(book.short_name)}/1`));
  return c.redirect(target + new URL(c.req.url).search, 301);
});

export default r;
