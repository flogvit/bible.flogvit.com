// «About John 3» (#337): what there is about the chapter, as a list of rows with
// a count and one line that shows what is inside. Each row opens on its own
// (`DrillRow`). The panel is ONE element in one place: a column beside the text
// on a wide screen, and a sheet from the bottom bar under 1100 px (a popover, so
// it opens without JavaScript too). A row without content is not rendered.

import type { GospelParallel, ImportantWord, Prophecy, TimelineEvent } from '../lib/bible.ts';
import { bookName, GOSPELS, gospelName, type BookInfo } from '../lib/books-data.ts';
import type { CommentaryForChapter } from '../lib/commentary-data.ts';
import { CONFESSIONS_PATH } from '../lib/confessions-path.ts';
import { fmtDate, lhref, tEnum, type Translator } from '../lib/i18n.ts';
import type { Film } from '../lib/films.ts';
import type { Song } from '../lib/songs.ts';
import { toUrlSlug } from '../lib/url-utils.ts';
import { verseRefLabel, verseRefName } from '../lib/verse-ref-label.ts';
import type { PersonRow } from '../lib/study-lists.ts';
import type { WorkRef } from '../lib/works.ts';
import { CommentaryBookIntros, CommentaryPanel, commentaryCount, commentaryPath } from './commentary.tsx';
import { CitedOnChapter, type CitedPlaces } from './cited.tsx';
import { DrillRow } from './felles.tsx';
import { FigureButtons } from './figures.tsx';
import { Icon } from './icons.tsx';
import { InlineRefs } from './inline-refs.tsx';
import { Markdown } from './markdown.tsx';
import { FilmList, filmsRow } from './films.tsx';
import { PersonFace } from './person.tsx';
import { ScenePicture, StoryPicture } from './story.tsx';
import { ThemePicture } from './theme.tsx';
import { SongList } from './songs.tsx';
import { verseUrl } from './verse-display.tsx';
import { WorkItem } from './verse-panel.tsx';

export interface StudyData {
  bookSummary: string | null;
  summary: string | null;
  context: string | null;
  importantWords: ImportantWord[];
  timelineEvents: TimelineEvent[];
  persons: { id: string; name: string; verses: number[] }[];
  themes: { id: number; name: string; title: string; verses: number[] }[];
  stories: { slug: string; title: string; category: string }[];
  numbers: { number: number; meaning: string }[];
  readingTexts: { id: number; name: string; date: string }[];
  parallels: GospelParallel[];
  chapterProphecies: Prophecy[];
  chapterWorks: WorkRef[];
  songs: Song[];
  films: Film[];
  /** What the confessions of the churches build on the chapter (#675). */
  confessions: CitedPlaces;
  /** Who is in the chapter, the most important first. */
  cast: PersonRow[];
  commentary: CommentaryForChapter[];
}

/** The paragraphs of a summary without their «**Main theme:**» labels and headings. */
export function summaryParagraphs(summary: string): string[] {
  return summary
    .split('\n')
    .filter((line) => line.trim() && !/^#|^[-*] /.test(line))
    .map((line) => line.replace(/^\*\*[^*]+:\*\*\s*/, '').replace(/\*/g, '').trim());
}

/** What the chapter is about, in one sentence: the first paragraph of its summary. */
export function chapterTheme(summary: string | null): string | null {
  return (summary && summaryParagraphs(summary)[0]) || null;
}

/** The start of `text`, for the one line of a row; CSS cuts it to the width. */
const taste = (text: string | undefined) => text?.slice(0, 90);

const names = (items: string[]) => taste(items.filter(Boolean).join(' · '));

function AllLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={lhref(href)} class="fl-link">
      {children}
    </a>
  );
}

const allOf = (t: Translator, what: string) => t('st.allOf', { what: what.toLowerCase() });

function SummaryItem({ title, content, kind }: { title: string; content: string; kind: string }) {
  return (
    <div class="rd-summary" data-summary-kind={kind}>
      <h3 class="rd-sub">{title}</h3>
      <Markdown text={content} />
    </div>
  );
}

export function StudyPanel({ data, book, chapter, t }: { data: StudyData; book: BookInfo; chapter: number; t: Translator }) {
  const chapterName = verseRefName(book.id, chapter);
  const theme = chapterTheme(data.summary);
  const newManuscriptRef = `${book.short_name.toLowerCase()}-${chapter}-1`;
  const hasIntro = data.commentary.some((c) => c.bookIntro);
  const contextTerms = [...(data.context ?? '').matchAll(/^\*\*([^*]+)\*\*/gm)].map((m) => m[1]!);
  const contribHref = `/bidra?kap=${newManuscriptRef.replace(/-1$/, '')}`;

  return (
    <aside class="rd-panel rd-study" id="rd-study" data-study-panel popover="auto" aria-labelledby="rd-study-title">
      <div class="rd-panel-head">
        <h2 id="rd-study-title" class="rd-panel-title">{t('rd.about', { chapter: chapterName })}</h2>
        <button type="button" class="rd-close" popovertarget="rd-study" popovertargetaction="hide" aria-label={t('common.close')}>
          <Icon name="close" size={18} />
        </button>
      </div>
      <FigureButtons book={book} chapter={chapter} place="panel" />
      <div class="fl-drills">
        {theme && <p class="rd-theme">{theme}</p>}

        {data.summary && (
          <DrillRow id="sammendrag" title={t('rd.summary')} line={taste(summaryParagraphs(data.summary)[1])}>
            <SummaryItem title={chapterName} content={data.summary} kind="chapter" />
          </DrillRow>
        )}

        {/* A row of its own (#461): inside the chapter's summary nobody found it. */}
        {(data.bookSummary || hasIntro) && (
          <DrillRow id="boka" title={t('set.showBookSummary')} line={taste(summaryParagraphs(data.bookSummary ?? '')[0])}>
            {data.bookSummary && <SummaryItem title={`${t('rd.aboutBook')} ${bookName(book)}`} content={data.bookSummary} kind="book" />}
            {/* The commentary's introduction to the book belongs here, not to a verse (#286). */}
            <CommentaryBookIntros commentary={data.commentary} chapter={chapter} path={commentaryPath(toUrlSlug(book.short_name), chapter)} t={t} />
          </DrillRow>
        )}

        {data.context && (
          <DrillRow id="kontekst" title={t('rd.historicalContext')} line={names(contextTerms)}>
            <Markdown text={data.context} />
          </DrillRow>
        )}

        {commentaryCount(data.commentary) > 0 && (
          <DrillRow
            id="kommentar"
            title={t('rd.commentary')}
            count={commentaryCount(data.commentary)}
            line={names(data.commentary.map((c) => c.work.author ?? c.work.title))}
            attrs={{ 'data-commentary-group': true }}
          >
            <CommentaryPanel commentary={data.commentary} chapter={chapter} path={commentaryPath(toUrlSlug(book.short_name), chapter)} t={t} />
          </DrillRow>
        )}

        {data.persons.length > 0 && (
          <DrillRow id="personer" title={t('nav.persons')} count={data.persons.length} line={names(data.persons.map((p) => p.name))}>
            <ul class="rd-list">
              {data.persons.map((p) => (
                <li>
                  <a class="rd-person" href={lhref(`/personer/${p.id}`)}><PersonFace id={p.id} />{p.name}</a>
                  {p.verses.length > 0 && <span class="rd-list-note">{t('cm.verses', { range: verseList(p.verses) })}</span>}
                </li>
              ))}
            </ul>
            <AllLink href="/personer">{allOf(t, t('nav.persons'))}</AllLink>
          </DrillRow>
        )}

        {data.importantWords.length > 0 && (
          <DrillRow id="viktige-ord" title={t('rd.keyWords')} count={data.importantWords.length} line={names(data.importantWords.map((w) => w.word))}>
            {data.importantWords.map((w) => (
              <div class="fl-item">
                {w.article ? <ScenePicture kind="words" id={w.article.id} cls="person-day" later /> : w.person && <PersonFace id={w.person.id} />}
                <h3 class="rd-sub">{w.word}</h3>
                {w.explanation && (
                  <p class="fl-item-note">
                    <InlineRefs text={w.explanation} />
                  </p>
                )}
                {w.article && <a class="fl-link" href={lhref(`/viktige-ord/${w.article.id}`)}>{t('words.more', { word: w.article.title })}</a>}
                {w.person && <a class="fl-link" href={lhref(`/personer/${w.person.id}`)}>{t('words.more', { word: w.person.name })}</a>}
              </div>
            ))}
            {data.importantWords.some((w) => w.article) && <AllLink href="/viktige-ord">{allOf(t, t('rd.keyWords'))}</AllLink>}
          </DrillRow>
        )}

        {data.themes.length > 0 && (
          <DrillRow id="temaer" title={t('nav.themes')} count={data.themes.length} line={names(data.themes.map((x) => x.title || x.name))}>
            <ul class="rd-list">
              {data.themes.map((theme) => (
                <li>
                  <a class="rd-person" href={lhref(`/temaer/${theme.name || String(theme.id)}`)}><ThemePicture id={theme.name} cls="person-theme" later />{theme.title || theme.name}</a>
                </li>
              ))}
            </ul>
            <AllLink href="/temaer">{allOf(t, t('nav.themes'))}</AllLink>
          </DrillRow>
        )}

        {data.stories.length > 0 && (
          <DrillRow id="historier" title={t('nav.stories')} count={data.stories.length} line={names(data.stories.map((s) => s.title))}>
            <ul class="rd-list">
              {data.stories.map((s) => (
                <li>
                  <a class="rd-person" href={lhref(`/historier/${s.slug}`)}>
                    <StoryPicture slug={s.slug} cls="person-theme" later />
                    <span>{s.title}{s.category && <small class="rd-list-note">{tEnum(t, 'story.cat.', s.category)}</small>}</span>
                  </a>
                </li>
              ))}
            </ul>
            <AllLink href="/historier">{allOf(t, t('nav.stories'))}</AllLink>
          </DrillRow>
        )}

        {data.timelineEvents.length > 0 && (
          <DrillRow id="tidslinje" title={t('nav.timeline')} count={data.timelineEvents.length} line={names(data.timelineEvents.map((e) => e.title))}>
            {data.timelineEvents.map((e) => (
              <div class="fl-item">
                <ScenePicture kind="events" id={e.id} cls="person-day" later />
                <h3 class="rd-sub">{e.title}</h3>
                {e.year_display && <p class="rd-list-note">{e.year_display}</p>}
                {e.description && (
                  <p class="fl-item-note">
                    <InlineRefs text={e.description} />
                  </p>
                )}
                <p class="rd-refs">
                  {(e.references ?? []).map((ref) => (
                    <a href={lhref(verseUrl(ref.book_short_name || '', ref.chapter, ref.verse_start, ref.verse_end))}>
                      {verseRefLabel(ref.book_id, ref.chapter, ref.verse_start, ref.verse_end)}
                    </a>
                  ))}
                </p>
              </div>
            ))}
            <AllLink href="/tidslinje">{t('rd.seeWholeTimeline')}</AllLink>
          </DrillRow>
        )}

        {data.readingTexts.length > 0 && (
          <DrillRow id="lesetekster" title={t('nav.readingTexts')} count={data.readingTexts.length} line={names(data.readingTexts.map((r) => r.name))}>
            <ul class="rd-list">
              {data.readingTexts.map((r) => (
                <li>
                  <a href={lhref(`/lesetekster/${r.date}`)}>{r.name}</a>
                  {r.date && <span class="rd-list-note">{fmtDate(r.date, { day: 'numeric', month: 'long', year: 'numeric' })}</span>}
                </li>
              ))}
            </ul>
            <AllLink href="/dager">{t('nav.days')}</AllLink>
          </DrillRow>
        )}

        {data.parallels.length > 0 && (
          <DrillRow id="paralleller" title={t('rd.parallels')} count={data.parallels.length} line={names(data.parallels.map((p) => p.title))}>
            {data.parallels.map((p) => (
              <div class="fl-item">
                <ScenePicture kind="parallels" id={p.id} cls="person-day" later />
                <h3 class="rd-sub"><a href={lhref(`/paralleller/${p.id}`)}>{p.title}</a></h3>
                {p.notes && <p class="fl-item-note">{p.notes}</p>}
                <p class="rd-refs">
                  {GOSPELS.filter((g) => p.passages?.[g]).map((g) => {
                    const at = p.passages![g]!;
                    return (
                      <a href={lhref(verseUrl(at.book_short_name || '', at.chapter, at.verse_start, at.verse_end))} title={gospelName(g)}>
                        {verseRefLabel(at.book_id, at.chapter, at.verse_start, at.verse_end)}
                      </a>
                    );
                  })}
                </p>
              </div>
            ))}
            <AllLink href="/paralleller">{allOf(t, t('nav.parallels'))}</AllLink>
          </DrillRow>
        )}

        {data.numbers.length > 0 && (
          <DrillRow id="tall" title={t('nav.numbers')} count={data.numbers.length} line={names(data.numbers.map((n) => [n.number, n.meaning].filter(Boolean).join(' ')))}>
            <ul class="rd-list">
              {data.numbers.map((n) => (
                <li>
                  <a href={lhref(`/tall/${n.number}`)}>{n.number}</a>
                  {n.meaning && <span class="rd-list-note">{n.meaning}</span>}
                </li>
              ))}
            </ul>
            <AllLink href="/tall">{allOf(t, t('nav.numbers'))}</AllLink>
          </DrillRow>
        )}

        {data.chapterProphecies.length > 0 && (
          <DrillRow id="profetier" title={t('nav.prophecies')} count={data.chapterProphecies.length} line={names(data.chapterProphecies.map((p) => p.title))}>
            <ul class="rd-list">
              {data.chapterProphecies.map((p) => (
                <li>
                  <a class="rd-person" href={lhref(`/profetier#${p.id}`)}>
                    <ScenePicture kind="prophecies" id={p.id} cls="person-theme" later />
                    <span>{p.title}{p.category?.name && <small class="rd-list-note">{p.category.name}</small>}</span>
                  </a>
                </li>
              ))}
            </ul>
            <AllLink href="/profetier">{allOf(t, t('nav.prophecies'))}</AllLink>
          </DrillRow>
        )}

        {data.confessions.length > 0 && (
          <DrillRow id="bekjennelser" title={t('conf.name')} count={data.confessions.length} line={names(data.confessions.map((c) => c.title))}>
            <CitedOnChapter confessions={data.confessions} verseList={verseList} t={t} />
            <AllLink href={CONFESSIONS_PATH}>{allOf(t, t('conf.name'))}</AllLink>
          </DrillRow>
        )}

        {data.chapterWorks.length > 0 && (
          <DrillRow id="litteratur" title={t('contrib.worksChapter')} count={data.chapterWorks.length} line={names(data.chapterWorks.map((w) => w.title || w.authors || ''))}>
            {data.chapterWorks.map((work) => (
              <>
                <WorkItem work={work} t={t} />
                <p class="rd-list-note">{work.level === 'book' ? t('contrib.worksBook') : t('contrib.worksChapterLevel')}</p>
              </>
            ))}
          </DrillRow>
        )}

        {data.films.length > 0 && (
          <DrillRow id="filmer" attrs={filmsRow()} title={t('films.title')} count={data.films.length} line={names(data.films.map((f) => f.title))}>
            <FilmList films={data.films} />
          </DrillRow>
        )}

        {data.songs.length > 0 && (
          <DrillRow id="sanger" attrs={{ 'data-media': 'songs' }} title={t('songs.title')} count={data.songs.length} line={names(data.songs.map((s) => s.title))}>
            <SongList songs={data.songs} />
          </DrillRow>
        )}

        {/* The reader's own, in this browser: filled in and shown by studium.js. */}
        <DrillRow id="manuskripter" title={t('nav.manuscripts')} attrs={{ hidden: true }}>
          <ul class="rd-list" data-chapter-devotionals data-chapter-prefix={`${book.short_name.toLowerCase()}-${chapter}-`}></ul>
          <a href={lhref(`/manuskripter/ny?ref=${encodeURIComponent(newManuscriptRef)}`)} rel="nofollow" class="fl-link">
            {`${t('rd.newManuscriptAbout')} ${chapterName}`}
          </a>
        </DrillRow>

        {/* What the reader needs least often, last (#56). */}
        <a href={lhref(contribHref)} rel="nofollow" class="fl-link rd-contribute">
          {t('contrib.title')}
        </a>
      </div>
    </aside>
  );
}

/** «1–3, 9»: the verses a person is in. */
function verseList(verses: number[]): string {
  const sorted = [...new Set(verses)].sort((a, b) => a - b);
  const ranges: [number, number][] = [];
  for (const v of sorted) {
    const last = ranges.at(-1);
    if (last && v === last[1] + 1) last[1] = v;
    else ranges.push([v, v]);
  }
  return ranges.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(', ');
}
