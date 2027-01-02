// Jerusalem through the ages (docs/claude/jerusalem.md): what is chosen by hand for each time, with the
// years of the timeline and the words of the reader's edition. What stands on the hill at each time is
// public/js/jerusalem-world.js, and the words of our own are dictionaries-jerusalem.ts.

import { getTimelineEventsWhere } from './bible.ts';
import { tEnum, type Translator } from './i18n.ts';
import { INSIDE_PATH } from './inside-path.ts';
import type { Passage } from './inside.ts';
import { periodYears } from './timeline.ts';
import { place as verseAt, type Place } from './walk.ts';
import { readerOf } from './walk-words.ts';

/**
 * The time | its verse | the event on the timeline that has its year, or the first and the last of it | its stop on the
 * walk, or in Holy Week | the temple one can walk into | the chapters that tell of it, each with its book.
 */
const CHOSEN = `
salem    | 1.14.18     | lot-rescued                    | abraham-covenant     |                | 1.14
david    | 10.5.7      | jerusalem-capital              | jerusalem-capital    |                | 10.5 10.6 10.24 13.11 13.21
solomon  | 11.8.11     | temple-dedication              | temple-dedication    | salomos-tempel | 11.6 11.7 11.8 14.3 14.5
hezekiah | 14.32.5     | hezekiah-deliverance           | hezekiah-deliverance |                | 12.18 12.19 12.20 14.32 23.36 23.37
fire     | 12.25.9     | jerusalem-falls                | jerusalem-falls      |                | 12.25 14.36 24.39 24.52
ruins    | 25.5.17-18  | jerusalem-falls..altar-rebuilt | lamentations         |                | 25.1 25.5
return   | 15.6.16     | second-temple                  | temple-foundation    |                | 15.3 15.6 37.1 37.2
nehemiah | 16.6.15     | nehemiah-walls                 | nehemiah-walls       |                | 16.2 16.3 16.4 16.6 16.7 16.12
herod    | 41.13.1     | triumphal-entry                | #temple-stones       | tempelet       | 40.24 41.13 42.19
seventy  | 41.13.2     | jerusalem-destroyed            | jerusalem-destroyed  |                | 42.21
new      | 66.21.2     |                                | river-of-life        |                | 66.21 66.22
`;

export interface JerusalemChoice {
  /** As in TIMES in jerusalem-world.js, and its address on the page. */
  id: string;
  verse: Place;
  /** None for the city that is to come. */
  years: string[];
  walk: string;
  inside: string | null;
  chapters: { book: number; chapter: number }[];
}
const need = <T>(value: T | null | undefined, line: string): T => {
  if (value === null || value === undefined) throw new Error(`jerusalem.ts: «${line}»`);
  return value;
};
export const JERUSALEM: JerusalemChoice[] = CHOSEN.trim().split('\n').map((line) => {
  const [id, verse, years, walk, inside, chapters] = line.split('|').map((v) => v.trim()) as [string, string, string, string, string, string];
  return {
    id, verse: need(verseAt(verse), line), years: years ? years.split('..') : [],
    walk: walk.startsWith('#') ? `/paaskeuka${walk}` : `/tidslinje/vandring#${walk}`,
    inside: inside ? `${INSIDE_PATH}/${inside}` : null,
    chapters: chapters.split(' ').map((at) => { const [book, chapter] = at.split('.').map(Number) as [number, number]; return { book, chapter }; }),
  };
});

/** What we build on, and what is not certain, with where the reader can look it up. Each has the name its page has. */
export const JERUSALEM_NOTES: { key: string; sources: { name: string; url: string }[] }[] = [
  { key: 'drawn', sources: [] },
  { key: 'town', sources: [
    { name: 'Jewish Virtual Library: The City of David', url: 'https://www.jewishvirtuallibrary.org/the-city-of-david' },
    { name: 'Bible History Daily: Ancient Jerusalem—Not Where We Thought?', url: 'https://www.biblicalarchaeology.org/daily/ancient-cultures/ancient-israel/ancient-jerusalem-not-where-we-thought/' },
  ] },
  { key: 'palace', sources: [{ name: 'BiblePlaces: The Location of the Royal Palace in Jerusalem', url: 'https://www.bibleplaces.com/blog/2012/09/the-location-of-royal-palace-in/' }] },
  { key: 'hill', sources: [
    { name: 'Bible History Daily: How Large Was King David’s Jerusalem?', url: 'https://www.biblicalarchaeology.org/daily/biblical-sites-places/jerusalem/how-large-was-king-davids-jerusalem/' },
    { name: 'Wikipedia: Broad Wall (Jerusalem)', url: 'https://en.wikipedia.org/wiki/Broad_Wall_(Jerusalem)' },
  ] },
  { key: 'nehemiah', sources: [
    { name: 'ESV Global Study Bible: Jerusalem in the Time of Nehemiah', url: 'https://www.esv.org/resources/esv-global-study-bible/illustration-16-jerusalem-in-the-time-of-nehemiah' },
    { name: 'Margreet L. Steiner: The Walls that Nehemiah Built', url: 'https://bibleinterp.arizona.edu/articles/walls-nehemiah-built-town-jerusalem-persian-period' },
  ] },
  { key: 'josephus', sources: [
    { name: 'The Wars of the Jews 1.401', url: 'https://lexundria.com/j_bj/1.401/wst' },
    { name: '6.5', url: 'https://lexundria.com/j_bj/6.5/wst' },
    { name: '7.1–4', url: 'https://lexundria.com/j_bj/7.1-7.4/wst' },
  ] },
];

export interface JerusalemTime extends JerusalemChoice {
  title: string;
  /** As the timeline writes it: «959 f.Kr.». For the ruins it is from one year to another. */
  when: string;
  /** What the year rolls from and to while the handle is pulled: the last of them. */
  year: number | null;
  /** What has changed on the hill. */
  says: string;
  text: string;
  lang?: string;
}

/** Each time with everything that is said of it. */
export async function jerusalemWords(t: Translator): Promise<JerusalemTime[]> {
  const wanted = new Set(JERUSALEM.flatMap(({ years }) => years));
  const [{ matched }, read] = await Promise.all([
    getTimelineEventsWhere('bible', (e) => wanted.has(e.id), 0),
    readerOf(JERUSALEM.map(({ verse }) => verse)),
  ]);
  return JERUSALEM.flatMap((time) => {
    const words = read(time.verse);
    const events = time.years.flatMap((id) => matched.find((e) => e.id === id) ?? []);
    if (!words || events.length < time.years.length) return [];
    const [first] = events;
    const last = events.at(-1);
    const when = events.length > 1 ? periodYears(t, events) : first ? first.year_display ?? '' : t('walk.atLast');
    return [{ ...time, ...words, when, year: last?.year ?? null, title: tEnum(t, 'jeru.at.', time.id), says: tEnum(t, 'jeru.is.', time.id) }];
  });
}

/** The way in from what is read, a chapter or a story: the time it tells of. */
export const jerusalemFrom = (passages: readonly Passage[]): JerusalemChoice | null =>
  JERUSALEM.find(({ chapters }) => chapters.some(({ book, chapter }) => passages.some((p) => p.bookId === book && chapter >= p.startChapter && chapter <= (p.endChapter ?? p.startChapter)))) ?? null;
