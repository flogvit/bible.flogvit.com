// What a phone shows of the large screen (#578): one thing at a time, in the reader's own language
// and edition. The page is routes/pages/room.tsx, the behaviour public/js/room.js.

import type { Child } from 'hono/jsx';
import { raw } from 'hono/html';
import {
  defaultBibleForLanguage, editionLang, getBibleEditionById, getBibleEditions, getBookSummary, getChapterSummary, getDayById, getGospelParallelById, getPersonData, getProphecyById, getStoryBySlug, getThemeByName,
  getVerses, languageEdition, normalizeBibleId, type DayData, type StoryData,
} from '../lib/bible.ts';
import { getBookInfoById } from '../lib/books-data.ts';
import { chapterMap, cityMap, journeyMap, overviewMap } from '../lib/chapter-map.ts';
import { clothClass, PAGE_BOOK, periodCover } from '../lib/covers.ts';
import { OWN_NAMES } from '../lib/edition-groups.ts';
import { currentLocale, lhref, tCtx, type MessageKey } from '../lib/i18n.ts';
import { cutText } from '../lib/meta-text.ts';
import { chapterReader, passageSpan } from '../lib/passages.ts';
import { personBook } from '../lib/person-pictures.ts';
import { roomItemName, type RoomItem } from '../lib/room-items.ts';
import { themeBook } from '../lib/theme-pictures.ts';
import { verseRefLabel, verseRefName } from '../lib/verse-ref-label.ts';
import { PICTURE, stopPicture } from '../lib/walk.ts';
import { walkWords } from '../lib/walk-words.ts';
import { ChapterArt } from './chapter-picture.tsx';
import { CoverArt } from './cover.tsx';
import { Paragraphs } from './detail.tsx';
import { VerseText } from './felles.tsx';
import { contentPath, withoutRefCodes } from './inline-refs.tsx';
import { PersonPicture } from './person.tsx';
import { ScenePicture } from './story.tsx';
import type { SceneKind } from '../lib/story-pictures.ts';
import { summaryParagraphs } from './study-panel.tsx';
import { ThemePicture } from './theme.tsx';
import { verseUrl } from './verse-display.tsx';

const slugOf = (book: number) => getBookInfoById(book)!.short_name;

export const readable = async () => (await getBibleEditions()).filter((e) => e.philosophy !== 'source_text');

/** The edition asked for, or the one the reader has. */
export async function editionOf(named: string | undefined): Promise<string> {
  const id = normalizeBibleId(named);
  return id && (await readable()).some((e) => e.id === id) ? id : defaultBibleForLanguage();
}

interface Look { edition: string; large: boolean }

/** The frame round each of them: what it is, what there is to see, and where it leads. */
function Shown({ item, title, path, book, more, children }: { item: RoomItem; title: string; path: string; book?: string; more?: string; children: Child }) {
  const t = tCtx();
  return (
    <article class={`rm-item is-${item.kind} ${book ?? ''}`} data-item={`${item.kind}:${item.id}`}>
      <h2 tabindex={-1}>{title}</h2>
      {children}
      <p class="rm-ways">
        <a class="fl-action is-main" href={lhref(path)}>{more ?? t('room.open')}</a>
        <button type="button" class="fl-action" data-room-share={lhref(path)} data-title={title}>{t('fl.share')}</button>
      </p>
    </article>
  );
}

/** Verses in the edition of the reader. One that lacks them (a New Testament has no psalm) leaves it to the edition of the language. */
async function Verses({ book, chapter, from, to, edition, head }: { book: number; chapter: number; from: number; to: number; edition: string; head?: boolean }) {
  const span = { startChapter: chapter, startVerse: from, endChapter: chapter, endVerse: to };
  let bible = edition;
  let verses = await passageSpan(book, span, await chapterReader(bible));
  if (verses.length === 0) {
    bible = await languageEdition();
    verses = await passageSpan(book, span, await chapterReader(bible));
  }
  const [lang, about] = await Promise.all([editionLang(bible), getBibleEditionById(bible)]);
  return (
    <div class="rm-verses">
      {head && <h3>{verseRefLabel(book, chapter, from, to)}</h3>}
      <div lang={lang} dir="auto">{verses.length === 1 ? <p class="fl-verses">{verses[0]!.text}</p> : <VerseText bookId={book} verses={verses} />}</div>
      {!head && about && <p class="rm-from" data-proper-names lang={lang}>{OWN_NAMES[bible] ?? about.name_native}</p>}
    </div>
  );
}

/** Enough to know what it is; the rest is on its page. */
const Short = ({ text }: { text: string | null | undefined }) => (text ? <Paragraphs text={cutText(withoutRefCodes(text.split(/\n{2,}/)[0]!), 420)} /> : null);

const Scene = ({ kind, id, book, ids }: { kind: SceneKind; id: string; book?: number; ids?: string[] }) => (
  <div class="rm-art"><ScenePicture kind={kind} id={id} book={book} ids={ids} cls="person-wide" alone /></div>
);

/** Async: what `item` is, on a phone. Null when there is no such thing in this language. */
export async function RoomView({ item, edition, large }: { item: RoomItem } & Look) {
  const t = tCtx();
  const locale = currentLocale();
  const title = await roomItemName(`${item.kind}:${item.id}`, locale);
  if (title === null) return null;
  switch (item.kind) {
    case 'vers': {
      const { book, chapter, from, to } = item;
      return (
        <Shown item={item} title={verseRefName(book, chapter, from, to)} path={verseUrl(slugOf(book), chapter, from, to)} book={`book-${book}`} more={t('fl.readInChapter')}>
          <Verses {...{ book, chapter, from, to, edition }} />
        </Shown>
      );
    }
    case 'kapittel': {
      const { book, chapter } = item;
      const summary = await getChapterSummary(book, chapter);
      return (
        <Shown item={item} title={title} path={verseUrl(slugOf(book), chapter)} book={`book-${book}`} more={t('fl.readInChapter')}>
          <div class="rm-art is-cover"><ChapterArt book={book} chapter={chapter} /></div>
          <Short text={summary && summaryParagraphs(summary)[0]} />
        </Shown>
      );
    }
    case 'bok': {
      const summary = await getBookSummary(item.book);
      return (
        <Shown item={item} title={title} path={verseUrl(slugOf(item.book), 1)} book={`book-${item.book}`}>
          <div class="rm-art is-cover"><CoverArt book={item.book} /></div>
          <Short text={summary && summaryParagraphs(summary)[0]} />
        </Shown>
      );
    }
    case 'kart': {
      const path = contentPath('kart', item.id)!;
      const look = { large, label: title };
      return (
        <Shown item={item} title={title} path={path} book={item.map === 'all' ? `book-${PAGE_BOOK.map}` : item.map === 'city' ? 'book-66' : 'journey' in item.map ? 'book-44' : `book-${item.map.book}`}>
          <div class="fig-art">{raw(await mapSvg(item.map, look))}</div>
          <p class="fig-note">{t('fig.mapFrom')}</p>
        </Shown>
      );
    }
    case 'historie': {
      const story = await getStoryBySlug(item.id);
      const data = JSON.parse(story!.content) as StoryData;
      return (
        <Shown item={item} title={title} path={contentPath('historie', item.id)!}>
          <Scene kind="stories" id={item.id} book={data.references[0]?.bookId} />
          <Short text={data.description} />
        </Shown>
      );
    }
    case 'person': {
      const person = (await getPersonData(item.id))!;
      return (
        <Shown item={item} title={title} path={contentPath('person', person.id)!}>
          <div class="rm-art"><PersonPicture id={person.id} book={personBook(person)} cls="person-wide" /></div>
          <Short text={person.summary} />
        </Shown>
      );
    }
    case 'tema': {
      const theme = (await getThemeByName(item.id))!;
      return (
        <Shown item={item} title={title} path={contentPath('tema', encodeURIComponent(theme.name))!}>
          <div class="rm-art"><ThemePicture id={theme.name} book={themeBook(theme.content)} alone /></div>
          <Short text={introductionOf(theme.content)} />
        </Shown>
      );
    }
    case 'dag': {
      const day = JSON.parse((await getDayById(item.id))!.content) as DayData;
      return (
        <Shown item={item} title={title} path={contentPath('dag', item.id)!}>
          <Scene kind="days" id={item.id} book={PAGE_BOOK.churchYear} />
          <Short text={day.description} />
        </Shown>
      );
    }
    case 'profeti': {
      const { prophecy: said, fulfillments } = (await getProphecyById(item.id))!;
      return (
        <Shown item={item} title={title} path={contentPath('profeti', item.id)!}>
          <Scene kind="prophecies" id={item.id} book={said.book_id} />
          {[said, ...fulfillments.slice(0, 2)].map((p) => <Verses head book={p.book_id} chapter={p.chapter} from={p.verse_start} to={p.verse_end} edition={edition} />)}
        </Shown>
      );
    }
    case 'parallell': {
      const parallel = (await getGospelParallelById(item.id))!;
      return (
        <Shown item={item} title={title} path={contentPath('parallell', item.id)!}>
          <Scene kind="parallels" id={item.id} book={PAGE_BOOK.parallels} />
          <Short text={parallel.notes} />
        </Shown>
      );
    }
    case 'vandring': {
      const stop = (await walkWords(t)).stops.find((s) => s.id === item.id)!;
      return (
        <Shown item={item} title={title} path={contentPath('vandring', item.id)!} book={clothClass(periodCover(stop.period))}>
          <div class="rm-art is-stop"><svg class="art" viewBox={`0 0 ${PICTURE.width} ${PICTURE.height}`} aria-hidden="true">{raw(stopPicture(stop))}</svg></div>
          {stop.when && <p class="rm-when">{stop.when}</p>}
          {stop.verse ? <Verses head book={stop.verse.book} chapter={stop.verse.chapter} from={stop.verse.from} to={stop.verse.to} edition={edition} /> : <Short text={stop.text} />}
        </Shown>
      );
    }
  }
}

function introductionOf(content: string): string | undefined {
  try {
    return (JSON.parse(content) as { introduction?: string }).introduction;
  } catch {
    return undefined; // The old text format has none.
  }
}

async function mapSvg(map: Extract<RoomItem, { kind: 'kart' }>['map'], look: { large: boolean; label: string }): Promise<string> {
  const locale = currentLocale();
  if (map === 'all') return overviewMap(locale, look.label).svg;
  if (map === 'city') return cityMap(locale, look);
  if ('journey' in map) return journeyMap(map.journey, locale, look);
  // The names are written as the Norwegian chapter writes them.
  const own = locale === 'nb' ? 'osnb' : locale === 'nn' ? 'osnn' : undefined;
  const text = own ? (await getVerses(map.book, map.chapter, own)).map((v) => v.text).join(' ') : '';
  const t = tCtx();
  return chapterMap(map.book, map.chapter, locale, { large: look.large, text, label: (names) => `${t('fig.map' as MessageKey)}: ${names}` }).svg;
}
