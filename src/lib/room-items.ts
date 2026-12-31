// What can stand on the large screen, and what it is called in the language of the one who reads
// (#578). A reference is the only thing the speaker's app sends, so a name or a text of the
// speaker's own can never come out here: what is not one of these, or is not found, is refused.
//
// The numbers of the verses are ours (osnb): every edition we have is moved there through KVN when
// it is imported, and an app moves a text of the reader's own the same way.

import { getDayById, getGospelParallelById, getPersonData, getProphecyById, getStoryBySlug, getThemeByName, themeTitle, type DayData } from './bible.ts';
import { bookNameById } from './books-data.ts';
import { JOURNEYS, hasMap } from './chapter-map.ts';
import { remembered } from './content-cache.ts';
import { makeT, type Locale, type MessageKey } from './i18n.ts';
import { currentContentLanguage } from './lang.ts';
import { verseCounts } from './verse-counts.ts';
import { verseRefLabel, verseRefName } from './verse-ref-label.ts';
import { walkWords } from './walk-words.ts';

export type RoomItem =
  | { kind: 'vers'; id: string; book: number; chapter: number; from: number; to: number }
  | { kind: 'kapittel'; id: string; book: number; chapter: number }
  | { kind: 'bok'; id: string; book: number }
  | { kind: 'person' | 'historie' | 'tema' | 'dag' | 'profeti' | 'parallell' | 'vandring'; id: string }
  | { kind: 'kart'; id: string; map: 'all' | 'city' | { journey: number } | { book: number; chapter: number } };

const NAMED = ['person', 'historie', 'tema', 'dag', 'profeti', 'parallell', 'vandring'] as const;

/** `vers:43.3.16-18`, `kapittel:43.3`, `bok:43`, `kart:44.13`, `historie:<slug>`. Null for all else. */
export function roomItem(ref: string): RoomItem | null {
  const [, kind, id] = /^([a-z]+):([\p{L}\p{N}._/-]{1,140})$/u.exec(ref) ?? [];
  if (!kind || !id) return null;
  if (kind === 'vers') {
    const m = /^(\d+)\.(\d+)\.(\d+)(?:-(\d+))?$/.exec(id);
    if (!m) return null;
    const [book, chapter, from] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const last = verseCounts[book]?.[chapter - 1] ?? 0;
    // «To the end» may be written with a number beyond it.
    const to = Math.min(last, Number(m[4] ?? from));
    return from >= 1 && from <= to ? { kind, id, book, chapter, from, to } : null;
  }
  if (kind === 'kapittel') {
    const at = chapterIn(id);
    return at && { kind, id, ...at };
  }
  if (kind === 'bok') return /^\d+$/.test(id) && verseCounts[Number(id)] ? { kind, id, book: Number(id) } : null;
  if (kind === 'kart') {
    const key = id.split('/')[0]!;
    if (key === 'all' || key === 'city') return { kind, id, map: key };
    const journey = /^journey\.(\d)$/.exec(key);
    if (journey) return JOURNEYS[Number(journey[1])] ? { kind, id, map: { journey: Number(journey[1]) } } : null;
    const at = chapterIn(key);
    return at && hasMap(at.book, at.chapter) ? { kind, id, map: at } : null;
  }
  const named = NAMED.find((k) => k === kind);
  return named ? { kind: named, id } : null;
}

function chapterIn(id: string): { book: number; chapter: number } | null {
  const m = /^(\d+)\.(\d+)$/.exec(id);
  if (!m) return null;
  const [book, chapter] = [Number(m[1]), Number(m[2])];
  return verseCounts[book]?.[chapter - 1] ? { book, chapter } : null;
}

/** What it is called in the list, in the language of the request; null when there is no such thing. */
export function roomItemName(ref: string, locale: Locale): Promise<string | null> {
  return remembered(`room-item:${locale}:${currentContentLanguage()}:${ref}`, async () => {
    const item = roomItem(ref);
    return item && nameOf(item, locale);
  });
}

async function nameOf(item: RoomItem, locale: Locale): Promise<string | null> {
  const t = makeT(locale);
  switch (item.kind) {
    case 'vers': return verseRefLabel(item.book, item.chapter, item.from, item.to);
    case 'kapittel': return verseRefName(item.book, item.chapter);
    case 'bok': return bookNameById(item.book);
    case 'kart':
      if (item.map === 'all') return t('fig.map');
      if (item.map === 'city') return t('fig.byen');
      if ('journey' in item.map) return `${t(`fig.reise${item.map.journey + 1}` as MessageKey)}: ${t(`fig.reise${item.map.journey + 1}Head` as MessageKey)}`;
      return `${t('fig.map')}: ${verseRefName(item.map.book, item.map.chapter)}`;
    case 'historie': return (await getStoryBySlug(item.id))?.title ?? null;
    case 'person': return (await getPersonData(item.id))?.name ?? null;
    case 'profeti': return (await getProphecyById(item.id))?.title ?? null;
    case 'parallell': return (await getGospelParallelById(item.id))?.title ?? null;
    case 'tema': {
      const theme = await getThemeByName(item.id);
      return theme ? themeTitle(theme).split(' - ')[0]! : null;
    }
    case 'dag': {
      const day = await getDayById(item.id);
      return day ? (JSON.parse(day.content) as DayData).name : null;
    }
    case 'vandring': return (await walkWords(t)).stops.find((stop) => stop.id === item.id)?.title ?? null;
  }
}
