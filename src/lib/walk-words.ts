// What is said at the stops on the walk through time (docs/claude/vandring.md): the
// titles and the years are the timeline's, the verses are from the reader's edition.

// @ts-expect-error — shared client module without types
import { paced } from '../../public/js/walk-world.js';
import type { Source, Thread } from './book-road.ts';
import { defaultBibleForLanguage, editionLang, getStoryTitles, getTimelineEventsWhere, getTimelinePeriods, languageEdition } from './bible.ts';
import { tEnum, type Translator } from './i18n.ts';
import { knownBy, linesOf } from './psalm-lines.ts';
import { versesAt } from './search.ts';
import { periodYears } from './timeline.ts';
import { TALES } from './walk-tales.ts';
import { verseRefBook, verseSpan } from './verse-ref-label.ts';
import { BESIDE, STOPS, WEEK_STOPS, type Place, type Stop } from './walk.ts';
import { DAY_TEXTS } from './week-stops.ts';

export interface StopWords extends Stop {
  title: string;
  /** As the timeline writes it: «Ca. 2091 f.Kr.». */
  when: string;
  year: number | null;
  /** The verse, or what the timeline says where the stop has none. */
  text: string;
  /** The language of the verse. */
  lang?: string;
  /** «Ellers i verden: Roma grunnlegges · 753 f.Kr.»: about then, in another place. In Holy Week: where the gospels do not tell it the same way. */
  elsewhere: string | null;
  /** In Holy Week: the day, and at a gate what to read of it. */
  day?: string;
  reads?: { label: string; place: Place };
  /** The story it unfolds into: a verse for each beat, where there is one. */
  beats: Beat[];
  /** On the road the book came: the verse as it was written there, where the Bible tells of it, and where it can be looked up. `dated`: its year is on the timeline. */
  road?: { thread: Thread | null; tells: Place | null; sources: Source[]; dated: boolean };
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

type Reader = (place: Place, together?: readonly (Place | null)[]) => Pick<StopWords, 'text' | 'lang'> | null;

const PSALMS = 19;

/** The verses of an edition, all in one query. */
async function reader(places: Place[], bible: string): Promise<Reader> {
  const [found, lang] = await Promise.all([versesAt(places.flatMap(versesOf), null, bible), editionLang(bible)]);
  const text = new Map(found.map((v) => [`${v.book_id}.${v.chapter}.${v.verse}`, v.text]));
  return (place) => {
    const verses = versesOf(place).map((at) => text.get(at.join('.')));
    // What stands over a psalm can be a verse of its own, and there are editions without it.
    if (place.book === PSALMS && place.from === 1 && verses.length > 1 && !verses[0]) verses.shift();
    return verses.every(Boolean) ? { text: verses.join(' '), lang } : null;
  };
}

/**
 * The verses in the reader's edition. One with one testament lacks some of them: those are read in the edition of the
 * language. What is read `together`, as a psalm is, is read in one of them.
 */
export async function readerOf(places: Place[]): Promise<Reader> {
  const own = await defaultBibleForLanguage().then((bible) => reader(places, bible));
  const lacks = places.filter((place) => own(place) === null);
  const other = lacks.length ? await reader(places.filter((place) => place.book === PSALMS || lacks.includes(place)), await languageEdition()) : own;
  return (place, together = [place]) => (together.every((one) => !one || own(one)) ? own : other)(place);
}

/** The psalms that can be watched, each with the words it is known by. */
export async function psalmsToWatch(): Promise<{ psalm: number; words: string; lang?: string }[]> {
  const psalms = BESIDE.flatMap(({ psalm, verse }) => (psalm && verse ? [{ psalm, verse }] : [])).sort((a, b) => a.psalm - b.psalm);
  const read = await readerOf(psalms.map(({ verse }) => verse));
  return psalms.map(({ psalm, verse }) => {
    const { text = '', lang } = read(verse) ?? {};
    return { psalm, words: knownBy(psalm, text), lang };
  });
}

/** How long one takes, in seconds. A psalm takes as long as it does to read it, in the edition the reader has. */
function seconds({ tale: { id }, beats }: StopWords): number {
  const lines = beats.flatMap(({ lines = [] }, beat) => lines.map(({ length }) => ({ beat, long: length })));
  const its = TALES[id]!.beats;
  return (lines.length ? (paced(its, lines).beats as typeof its) : its).reduce((sum, { lasts }) => sum + lasts, 0);
}
/** How long it takes to see them. */
export const minutesToWatch = (stops: readonly StopWords[]): number => Math.max(1, Math.round(stops.reduce((sum, stop) => sum + seconds(stop), 0) / 60));

/** The stops we have words for, in order, and the periods they are in: all of them, or `which` of them a page is about. */
export async function walkWords(t: Translator, which: readonly Stop[] = STOPS): Promise<{ stops: StopWords[]; periods: WalkPeriod[] }> {
  const places = which.flatMap((stop) => [...(stop.verse ? [stop.verse] : []), ...stop.told.filter((place) => place !== null)]);
  const wanted = new Set(which.map((stop) => stop.world));
  const [periods, { matched: events }, { matched: world }, read, titles] = await Promise.all([
    getTimelinePeriods(),
    getTimelineEventsWhere('bible', () => true, 0),
    getTimelineEventsWhere('world', (e) => wanted.has(e.id), 0),
    readerOf(places),
    getStoryTitles(which.flatMap((stop) => stop.story ?? [])),
  ]);

  const eventById = new Map(events.map((e) => [e.id, e]));
  // The year is kept on one line.
  const elsewhere = new Map(world.map((e) => [e.id, [e.title, e.year_display?.replaceAll(' ', '\u00a0')].filter(Boolean).join(' · ')]));
  const eventsIn = (period: string) => events.filter((e) => e.period_id === period);

  const stops = which.flatMap((stop): StopWords[] => {
    const { id, verse } = stop;
    const named = stop.psalm ? t('walk.psalm', { n: stop.psalm }) : titles.get(stop.story ?? '');
    const period = periods.find((p) => p.id === stop.period);
    const event = eventById.get(eventOf(id));
    const said = verse ? read(verse) : event?.description ? { text: event.description } : null;
    if (!(period || named) || !said) return [];
    const beats = stop.told.flatMap((place, i): Beat[] => {
      // Without a verse, one who does not see the pictures hears what the timeline says, once.
      if (!place) return [{ verse: null, text: i ? '' : said.text }];
      const words = read(place, stop.psalm ? stop.told : undefined);
      return words ? [{ verse: place, ...words, ...(stop.psalm && { lines: linesOf(words.text) }) }] : [];
    });
    // A story that lacks a verse is not told.
    const words = { ...stop, ...said, beats: beats.length === stop.told.length ? beats : [], elsewhere: elsewhere.has(stop.world ?? '') ? t('walk.elsewhere', { event: elsewhere.get(stop.world!)! }) : null };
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

/** Holy Week, hour by hour: the days are the periods, and what a stop says of the hour is what the gospels say. */
export async function weekWords(t: Translator): Promise<{ stops: StopWords[]; periods: WalkPeriod[] }> {
  const read = await readerOf(WEEK_STOPS.flatMap((stop) => [stop.verse!, ...stop.told.filter((place) => place !== null)]));
  const readsOf = (day: string) => {
    const [book, startChapter, startVerse, endChapter, endVerse] = DAY_TEXTS[day]!;
    const label = `${verseRefBook(book)} ${verseSpan({ startChapter, startVerse, endChapter, endVerse })}`;
    return { label, place: { book, chapter: startChapter, from: startVerse, to: startChapter === endChapter ? endVerse : startVerse } };
  };
  const stops = WEEK_STOPS.flatMap((stop): StopWords[] => {
    const said = read(stop.verse!);
    if (!said) return [];
    const beats = stop.told.map((place) => ({ verse: place, ...(place ? read(place) : null) }));
    const day = tEnum(t, 'week.day.', stop.period);
    return [{
      ...stop, ...said, day, year: null,
      title: stop.gate ? day : tEnum(t, 'week.at.', stop.id),
      when: [stop.called && tEnum(t, 'week.hour.', stop.called), stop.gate ? '' : tEnum(t, 'week.place.', stop.land)].filter(Boolean).join(' · '),
      beats: beats.every((beat): beat is Beat => 'text' in beat) ? beats : [],
      elsewhere: stop.note ? tEnum(t, 'week.note.', stop.note) : null,
      ...(stop.gate && { reads: readsOf(stop.period) }),
    }];
  });
  const periods = stops.flatMap(({ gate, period, day }) => (gate ? [{ id: period, name: day!, years: readsOf(period).label }] : []));
  return { stops, periods };
}
