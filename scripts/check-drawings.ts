// bun test ./scripts/check-drawings.ts
//
// Do the drawings and the figures say what the text says? Run it after a drawing,
// a figure or its verse is changed. It is not among the tests: the wording of our
// Bible is made better all the time, and that must never stop anything. A red line
// here after new wording is a verse to look at, and most often a word to add.

import { beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { createApp } from '../src/app.ts';
import { getAllPersonsData, getAllStories, getAllThemes, getGospelParallels, getProphecies, getReadingTextsByDate, getReadingTextsWithSlots, getTimelineEventsWhere, getVerse, getVerses, initBooks, type StoryData, type ThemeData } from '../src/lib/bible.ts';
import { booksData } from '../src/lib/books-data.ts';
import { churchDayOn, comingChurchDays, pictureOf } from '../src/lib/church-year.ts';
import { coverVerse } from '../src/lib/covers.ts';
import { lifePictures } from '../src/lib/life-pictures.ts';
import { scene, sceneLines, scenePicture, storyLines, type SceneKind } from '../src/lib/story-pictures.ts';
import { themePicture } from '../src/lib/theme-pictures.ts';
import { FLOOD, GENERATIONS, ISRAEL, JUDAH, LIVES } from '../src/views/chapter-figures.tsx';
import { TRIBES } from '../src/views/tribe-signs.ts';
import { chosen, words } from './chapter-pictures.ts';

setDefaultTimeout(60_000);
const app = createApp();
beforeAll(initBooks);

const all = [...chosen()].flatMap(([book, chapters]) => [...chapters].map(([chapter, it]) => ({ book, chapter, it })));
const thingsIn = (spec: string) => spec.split(/[+^/]/) as [string, ...string[]];

test('a cover is drawn from what its verse says', async () => {
  const wrong: string[] = [];
  for (const { id } of booksData) {
    const { book, chapter, verse, excerpt } = coverVerse(id);
    expect(book).toBe(id);
    const verses = await Promise.all([verse, verse + 1].map((v) => getVerse(id, chapter, v, 'osnb')));
    const text = verses.map((v) => v?.text ?? '').join(' ');
    const said = new Set(text.toLowerCase().match(/\p{L}{4,}/gu));
    const words = excerpt.toLowerCase().match(/\p{L}{4,}/gu) ?? [];
    if (words.length === 0 || words.filter((w) => said.has(w)).length < words.length / 2) wrong.push(`${id} ${chapter},${verse}: «${excerpt}» / «${text}»`);
  }
  expect(wrong).toEqual([]);
});

test('the pictures of the chapters: the thing stands in the verse the picture leads to, and what is around it in the chapter', async () => {
  const say = words();
  const wrong: string[] = [];
  for (const { book, chapter, it } of all) {
    if (!it) continue;
    const [ours, old] = await Promise.all([getVerses(book, chapter, 'osnb'), getVerses(book, chapter, 'dnb30')]);
    const verses = [...ours, ...old];
    const verse = ours.some((v) => v.verse === it.verse) && verses.filter((v) => v.verse === it.verse).map((v) => v.text).join(' / ');
    const [front, ...around] = thingsIn(it.spec);
    if (!verse || (!it.other && !say.get(front)!.test(verse))) wrong.push(`${book}:${chapter} «${front}» is not in verse ${it.verse}: ${verse}`);
    for (const thing of around) if (!verses.some((v) => say.get(thing)!.test(v.text))) wrong.push(`${book}:${chapter} «${thing}» is not in the chapter`);
  }
  expect(wrong).toEqual([]);
});

test('every theme has a picture, drawn from one of its own verses', async () => {
  const wrong: string[] = [];
  for (const { name, content } of await getAllThemes('nb')) {
    const picture = themePicture(name);
    const [book, chapter, verse] = picture ?? [];
    const verses = (JSON.parse(content) as ThemeData).sections.flatMap((s) => s.verses);
    if (!picture) wrong.push(`${name} has no drawing`);
    else if (!verses.some((v) => v.bookId === book && v.chapter === chapter && (v.verses ?? [v.verse]).includes(verse))) wrong.push(`${name}: ${picture} is not among its verses`);
  }
  expect(wrong).toEqual([]);
});

test('every story has a picture, drawn from one of its own verses', async () => {
  const wrong: string[] = [];
  const stories = await getAllStories('nb');
  for (const { slug, content } of stories) {
    if (!Object.hasOwn(storyLines, slug)) wrong.push(`${slug} has no picture`);
    else {
      try {
        const [book, chapter, verse] = scene(storyLines[slug]!).verse;
        const { references } = JSON.parse(content) as StoryData;
        const at = chapter * 1000 + verse;
        // Susanna is not in our Bible: no reference, and a picture without a verse.
        if (chapter && !references.some((ref) => ref.bookId === book && ref.startChapter * 1000 + ref.startVerse <= at && at <= ref.endChapter * 1000 + ref.endVerse)) wrong.push(`${slug}: ${book} ${chapter},${verse} is not in it`);
      } catch (error) {
        wrong.push(`${slug}: ${(error as Error).message}`);
      }
    }
  }
  const slugs = new Set(stories.map((story) => story.slug));
  for (const slug of Object.keys(storyLines)) if (!slugs.has(slug)) wrong.push(`${slug} has a picture, and is not a story any more: give the line its new name (STORY_SLUG_ALIASES)`);
  expect(wrong).toEqual([]);
});

/** What else has a picture made in the same way, and the verses each is about. */
async function others(): Promise<{ kind: SceneKind; id: string; about: Passage[] }[]> {
  const events = [...(await getTimelineEventsWhere('bible', () => true, Infinity, 'nb')).events, ...(await getTimelineEventsWhere('books', () => true, Infinity, 'nb')).events];
  // Every date there are readings for, and the days that are not in the lectionary.
  const lives = await Promise.all((await getAllPersonsData('nb')).map((person) => lifePictures(person.id, person.keyEvents)));
  const dates = await Promise.all([...new Set((await getReadingTextsWithSlots('nb')).map((r) => r.date))].map(async (date) => ({ day: await churchDayOn(date), readings: await getReadingTextsByDate(date, 'nb') })));
  return [
    ...events.map(({ id, references = [] }) => ({ kind: 'events' as const, id, about: references })),
    ...(await getProphecies('nb')).map((p) => ({ kind: 'prophecies' as const, id: p.id, about: [p.prophecy, ...p.fulfillments] })),
    ...(await getGospelParallels('nb')).map((p) => ({ kind: 'parallels' as const, id: p.id, about: Object.values(p.passages ?? {}) })),
    ...lives.flat().filter((picture) => picture?.kind === 'moments').map((picture) => ({ ...picture!, about: [] })),
    ...[...dates, ...(await comingChurchDays('2026-01-01', 'nb'))].map(({ day, readings }) => ({
      ...pictureOf({ day, readings }),
      about: [
        ...(day?.references ?? []).map((r) => ({ book_id: r.bookId, chapter: r.chapterId, verse_start: r.fromVerseId, verse_end: r.toVerseId })),
        ...readings.flatMap((r) => r.slots.flatMap((s) => s.options.flatMap((o) => o.parts.flatMap((p) => p.ranges)))),
      ],
    })),
  ];
}
interface Passage { book_id: number; chapter: number; verse_start: number; verse_end: number | null }

/** Two prophecies have the verses of an English Bible (Mal 4), and are left out of the base until that is right in free-bible. */
const WAITING = ['prophecies/elijah-returns', 'prophecies/judgment-day'];

test('the days, the events, the prophecies and the parallels have pictures, drawn from verses they are about', async () => {
  const wrong: string[] = [];
  const there = Map.groupBy(await others(), ({ kind, id }) => `${kind}/${id}`);
  for (const [name, all] of there) {
    const { kind, id } = all[0]!;
    const picture = scenePicture(kind, id);
    if (!picture) wrong.push(`${name} has no picture, or a line that cannot be read`);
    // One with the picture of a story tells the same, and not always in the same book.
    else if (!sceneLines[kind][id]!.startsWith('=')) {
      const [book, chapter, verse] = picture.verse;
      const at = (ch: number, v: number) => ch * 1000 + v;
      const verses = all.flatMap(({ about }) => about).filter((v) => v.book_id === book);
      // An event that goes over chapters has its first and its last verse, and a letter that is written has its first.
      const [first, last] = kind === 'events' ? [Math.min(...verses.map((v) => at(v.chapter, v.verse_start))), Math.max(...verses.map((v) => at(v.chapter, v.verse_end ?? v.verse_start)))] : [];
      const inIt = first ? first === at(1, 1) || (first <= at(chapter, verse) && at(chapter, verse) <= last!)
        // The lectionary numbers a few chapters one verse off from us.
        : verses.some((v) => v.chapter === chapter && v.verse_start - 1 <= verse && verse <= (v.verse_end ?? v.verse_start) + 1);
      if (all.some(({ about }) => about.length) && !inIt) wrong.push(`${name}: ${book} ${chapter},${verse} is not in it`);
    }
  }
  for (const [kind, lines] of Object.entries(sceneLines)) {
    for (const id of Object.keys(lines)) if (kind !== 'stories' && !there.has(`${kind}/${id}`) && !WAITING.includes(`${kind}/${id}`)) wrong.push(`${kind}/${id} has a picture, and is nowhere`);
  }
  expect(wrong).toEqual([]);
});

/** 1 to 999 999 as the Norwegian text writes them: «sekstito tusen og sjuhundre». */
const ONES = ['', 'en', 'to', 'tre', 'fire', 'fem', 'seks', 'sju', 'åtte', 'ni', 'ti', 'elleve', 'tolv', 'tretten', 'fjorten', 'femten', 'seksten', 'sytten', 'atten', 'nitten'];
const TENS = ['', '', 'tjue', 'tretti', 'førti', 'femti', 'seksti', 'sytti', 'åtti', 'nitti'];
const inWords = (n: number): string =>
  n < 20 ? ONES[n]! : n < 100 ? TENS[Math.floor(n / 10)]! + ONES[n % 10]!
  : n < 1000 ? `${n < 200 ? '' : ONES[Math.floor(n / 100)]}hundre${inWords(n % 100)}` : `${inWords(Math.floor(n / 1000))}tusen${inWords(n % 1000)}`;
/** Letters only, without «og», so that «hundre og sekstito» and «hundreogsekstito» are one. */
const squeezed = (text: string) => text.toLowerCase().replace(/\bog\b/g, '').replace(/[^a-zæøå]/g, '').replace(/ett(?=hundre|tusen)/g, '');
const chapter = async (book: number, ch: number) => (await getVerses(book, ch, 'osnb')).map((v) => v.text).join(' ');

describe('the numbers stand in the text', () => {
  test('Genesis 5: each lived as long as the chapter says, and Methuselah until the flood', async () => {
    const text = squeezed(await chapter(1, 5));
    // Noah's 950 years are in 9:29.
    const noah = squeezed(await chapter(1, 9));
    expect(LIVES.filter(([id, born, died]) => !(id === 'noah' ? noah : text).includes(inWords(died - born))).map(([id]) => id)).toEqual([]);
    expect(LIVES.find(([id]) => id === 'metusalem')![2]).toBe(FLOOD);
    expect(LIVES.find(([id]) => id === 'noah')![1] + 600).toBe(FLOOD);
  });

  test('Numbers 2: each tribe has as many men as the chapter says, and together 603 550', async () => {
    const text = squeezed(await chapter(4, 2));
    expect(TRIBES.filter(({ men }) => !text.includes(inWords(men))).map(({ id, men }) => `${id} ${inWords(men)}`)).toEqual([]);
    expect(TRIBES.reduce((sum, { men }) => sum + men, 0)).toBe(603_550);
  });

  test('Kings: every king reigned as long as his verse says', async () => {
    const wrong: string[] = [];
    for (const [id, how, unit, [book, ch, verse]] of [...ISRAEL, ...JUDAH]) {
      // The number is in the verse or beside it.
      const near = (await getVerses(book, ch, 'osnb')).filter((v) => Math.abs(v.verse - verse) <= 1).map((v) => v.text).join(' ');
      // With the unit after it: «tretti» stands in «trettien år» too.
      const said = `${how === 1 ? '(en|ett|hel)' : inWords(how)}${{ year: 'år', month: 'måned', day: 'dag' }[unit]}`;
      if (!new RegExp(said).test(squeezed(near.replaceAll('é', 'e')))) wrong.push(`${id} ${inWords(how)} ${unit}: ${near.slice(0, 200)}`);
    }
    expect(wrong).toEqual([]);
    expect([ISRAEL.length + JUDAH.length, ISRAEL.filter((k) => k[4]).length, JUDAH.filter((k) => k[4]).length]).toEqual([39, 0, 8]);
  });

  test('Matthew 1: fourteen, fourteen and thirteen, with five women, and every name is in the chapter', async () => {
    const text = await chapter(40, 1);
    expect(GENERATIONS.map((part) => part.length)).toEqual([14, 14, 13]);
    expect(GENERATIONS.flat().filter((pair) => pair.length > 1).length).toBe(5);
    const page = await (await app.request('/nb/figur/slekten/matt/1')).text();
    const names = [...page.slice(page.indexOf('fig-ancestors'), page.indexOf('fig-title')).matchAll(/<span>([^<]+)<\/span><\/a>/g)].map((m) => m[1]!);
    expect(names.length).toBe(46);
    // The chapter writes Aram and Aminadab, and «she who had been the wife of Uriah».
    expect(names.filter((n) => !text.includes(n))).toEqual(['Ram', 'Amminadab', 'Batseba']);
  });
});
