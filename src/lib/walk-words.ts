// What is said at the stops on the walk through time (docs/claude/vandring.md): the
// titles and the years are the timeline's, the verses are from the reader's edition.

import { defaultBibleForLanguage, editionLang, getStoryTitles, getTimelineEventsWhere, getTimelinePeriods, languageEdition } from './bible.ts';
import { tEnum, type Translator } from './i18n.ts';
import { linesOf } from './psalm-lines.ts';
import { versesAt } from './search.ts';
import { periodYears } from './timeline.ts';
import { STOPS, type Place, type Stop } from './walk.ts';

export interface StopWords extends Stop {
  title: string;
  /** As the timeline writes it: «Ca. 2091 f.Kr.». */
  when: string;
  year: number | null;
  /** The verse, or what the timeline says where the stop has none. */
  text: string;
  /** The language of the verse. */
  lang?: string;
  /** «Roma grunnlegges · 753 f.Kr.»: about then, in another place. */
  elsewhere: string | null;
  /** The story it unfolds into: a verse for each beat, where there is one. */
  beats: Beat[];
}

export interface Beat {
  /** Null between the testaments: nothing in the Bible tells it. */
  verse: Place | null;
  text: string;
  lang?: string;
  /** A psalm is read while it is shown, a line at a time. */
  lines?: string[];
}

export interface WalkPeriod {
  id: string;
  name: string;
  years: string;
}

/** They are not on the timeline: nobody has the year. */
const NO_YEAR = ['river-of-life', 'come'];
/** The seven days are one event there. */
export const eventOf = (id: string) => (/^day-\d$/.test(id) ? 'creation' : id);

const versesOf = ({ book, chapter, from, to }: Place) =>
  Array.from({ length: to - from + 1 }, (_, i): [number, number, number] => [book, chapter, from + i]);

type Reader = (place: Place) => Pick<StopWords, 'text' | 'lang'> | null;

/** The verses of an edition, all in one query. */
async function reader(places: Place[], bible: string): Promise<Reader> {
  const [found, lang] = await Promise.all([versesAt(places.flatMap(versesOf), null, bible), editionLang(bible)]);
  const text = new Map(found.map((v) => [`${v.book_id}.${v.chapter}.${v.verse}`, v.text]));
  return (place) => {
    const verses = versesOf(place).map((at) => text.get(at.join('.')));
    return verses.every(Boolean) ? { text: verses.join(' '), lang } : null;
  };
}

/** The stops we have words for, in order, and the periods they are in: all of them, or `which` of them a page is about. */
export async function walkWords(t: Translator, which: readonly Stop[] = STOPS): Promise<{ stops: StopWords[]; periods: WalkPeriod[] }> {
  const places = which.flatMap((stop) => [...(stop.verse ? [stop.verse] : []), ...stop.told.filter((place) => place !== null)]);
  const wanted = new Set(which.map((stop) => stop.world));
  const [periods, { matched: events }, { matched: world }, own, titles] = await Promise.all([
    getTimelinePeriods(),
    getTimelineEventsWhere('bible', () => true, 0),
    getTimelineEventsWhere('world', (e) => wanted.has(e.id), 0),
    defaultBibleForLanguage().then((bible) => reader(places, bible)),
    getStoryTitles(which.flatMap((stop) => stop.story ?? [])),
  ]);
  // An edition with one testament lacks some of them: those are read in the edition of the language.
  const lacks = places.filter((place) => own(place) === null);
  const other = lacks.length ? await reader(lacks, await languageEdition()) : own;

  const eventById = new Map(events.map((e) => [e.id, e]));
  // The year is kept on one line.
  const elsewhere = new Map(world.map((e) => [e.id, [e.title, e.year_display?.replaceAll(' ', '\u00a0')].filter(Boolean).join(' · ')]));
  const eventsIn = (period: string) => events.filter((e) => e.period_id === period);

  const stops = which.flatMap((stop): StopWords[] => {
    const { id, verse } = stop;
    const named = stop.psalm ? t('walk.psalm', { n: stop.psalm }) : titles.get(stop.story ?? '');
    const period = periods.find((p) => p.id === stop.period);
    const event = eventById.get(eventOf(id));
    const said = verse ? (own(verse) ?? other(verse)) : event?.description ? { text: event.description } : null;
    if (!(period || named) || !said) return [];
    const beats = stop.told.flatMap((place, i): Beat[] => {
      // Without a verse, one who does not see the pictures hears what the timeline says, once.
      if (!place) return [{ verse: null, text: i ? '' : said.text }];
      const words = own(place) ?? other(place);
      return words ? [{ verse: place, ...words, ...(stop.psalm && { lines: linesOf(words.text) }) }] : [];
    });
    // A story that lacks a verse is not told.
    const words = { ...stop, ...said, beats: beats.length === stop.told.length ? beats : [], elsewhere: elsewhere.get(stop.world ?? '') ?? null };
    // What Jesus told has no year, and the page about it has the name. A psalm has its number.
    if (named) return [{ ...words, title: named, when: '', year: null }];
    if (!period) return [];
    if (NO_YEAR.includes(id)) return [{ ...words, title: tEnum(t, 'walk.at.', id), when: t('walk.atLast'), year: null }];
    if (id === stop.period) {
      const its = eventsIn(id);
      return [{ ...words, title: period.name, when: periodYears(t, its), year: its.find((e) => e.year !== null)?.year ?? null }];
    }
    if (!event) return [];
    return [{ ...words, title: event.id === id ? event.title : tEnum(t, 'walk.at.', id), when: event.year_display ?? '', year: event.year }];
  });
  return {
    stops,
    periods: periods
      .filter((p) => stops.some((stop) => stop.id === p.id))
      .map((p) => ({ id: p.id, name: p.name, years: periodYears(t, eventsIn(p.id)) })),
  };
}
