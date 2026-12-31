// The picture of each event in a life (/personer/<id>): that of the story, or of the
// event on the timeline, that tells it, and else a moment drawn for the lives. Found by
// the verses they share, so a person who is new or has more events needs nobody to
// choose one.

import { getAllStories, type StoryData, type VerseRef } from './bible.ts';
import { getSql } from './db.ts';
import { sceneLines, sceneVerse, type SceneKind } from './story-pictures.ts';
import { keptPerLanguage } from './study-lists.ts';
import { getChapterVerseCount } from './verse-counts.ts';

export interface SceneId { kind: SceneKind; id: string }
/** `drawn`: the verse the picture is drawn from. `size`: how many verses are about it. `who`: what is in it, people by their id. */
interface Told extends SceneId { drawn: number; size: number; who: ReadonlySet<string> }
type Span = [told: Told, from: number, to: number];

const at = (book: number, chapter: number, verse = 0) => book * 1e6 + chapter * 1e3 + verse;
const chapterOf = (verse: number) => Math.floor(verse / 1e3);
const bookOf = (verse: number) => Math.floor(verse / 1e6);
/** The books that tell the same: Samuel, Kings and Chronicles, and the Gospels. */
const TWICE = [[9, 14], [40, 43]] as const;

/** What has a picture of its own, by the chapters it is about. The places are the same in every language. */
const toldIn = async (): Promise<Map<number, Span[]>> =>
  (await keptPerLanguage('told-in', async () => {
    const chapters = new Map<number, Span[]>();
    const add = (kind: SceneKind, id: string, spans: [from: number, to: number][]) => {
      const line = sceneLines[kind][id];
      // A line that borrows has the picture of another, which is here itself.
      if (!line || line.startsWith('=')) return;
      const [book, chapter, verse] = sceneVerse(line);
      const told: Told = {
        kind, id, drawn: at(book, chapter, verse), size: spans.reduce((n, [from, to]) => n + to - from + 1, 0),
        who: new Set(line.slice(line.indexOf('|') + 1).match(/(?<![^ ])[a-z][a-z0-9-]*/g)),
      };
      for (const [from, to] of spans) {
        const chapter = chapterOf(from);
        (chapters.get(chapter) ?? chapters.set(chapter, []).get(chapter)!).push([told, from, to]);
      }
    };

    for (const story of await getAllStories('nb')) {
      add('stories', story.slug, ((JSON.parse(story.content) as StoryData).references ?? []).flatMap((ref) =>
        Array.from({ length: ref.endChapter - ref.startChapter + 1 }, (_, i): [number, number] => {
          const chapter = ref.startChapter + i;
          return [
            at(ref.bookId, chapter, i === 0 ? ref.startVerse : 1),
            at(ref.bookId, chapter, chapter === ref.endChapter ? ref.endVerse : getChapterVerseCount(ref.bookId, chapter)),
          ];
        })));
    }
    const events = (await getSql()`
      SELECT event_id, book_id, chapter, verse_start, verse_end FROM timeline_references WHERE language = 'nb' ORDER BY id
    `) as { event_id: string; book_id: number; chapter: number; verse_start: number; verse_end: number }[];
    for (const [id, refs] of Map.groupBy(events, (ref) => ref.event_id)) {
      add('events', id, refs.map((ref) => [at(ref.book_id, ref.chapter, ref.verse_start), at(ref.book_id, ref.chapter, ref.verse_end)]));
    }
    // The others are about the verses they are drawn from.
    for (const kind of ['moments', 'prophecies', 'parallels', 'days', 'readings'] as const) {
      for (const [id, line] of Object.entries(sceneLines[kind])) {
        const [book, chapter, verse, end = verse] = sceneVerse(line);
        add(kind, id, [[at(book, chapter, verse), at(book, chapter, end)]]);
      }
    }
    return [chapters];
  }, ''))[0]!;

/**
 * A picture belongs to an event when it is drawn from
 * - one of its verses, or
 * - the chapter it begins in or is most in, and the story has at least half of its
 *   verses. In the same book: a promise to David is also in what the angel says to Mary,
 *   and is not a picture of her. Or
 * - the same told in another book, and the story has all of its verses.
 *
 * The best pair is given out first, and no picture twice in a life. Of two that tell the
 * same, the one with the person in it comes first.
 */
export async function lifePictures(person: string, events: readonly { verses: readonly VerseRef[] }[]): Promise<(SceneId | undefined)[]> {
  const chapters = await toldIn();
  const pairs = events.flatMap(({ verses }, event) => {
    const own = new Set(verses.flatMap((ref) => (ref.verses ?? []).map((verse) => at(ref.bookId, ref.chapter, verse))));
    const inChapters = Map.groupBy(own, chapterOf);
    const book = verses[0]?.bookId ?? 0;
    const begins = at(book, verses[0]?.chapter ?? 0) / 1e3;
    const shared = new Map<Told, number>();
    for (const verse of own) {
      const here = (chapters.get(chapterOf(verse)) ?? []).filter(([, from, to]) => from <= verse && verse <= to);
      for (const told of new Set(here.map(([told]) => told))) shared.set(told, (shared.get(told) ?? 0) + 1);
    }
    return [...shared].flatMap(([told, n]) => {
      const from = bookOf(told.drawn);
      const beside = inChapters.get(chapterOf(told.drawn)) ?? [];
      const exact = own.has(told.drawn);
      const near = 2 * n >= own.size && from === book && (2 * beside.length > own.size || chapterOf(told.drawn) === begins);
      const again = n === own.size && TWICE.some(([first, last]) => first <= Math.min(from, book) && Math.max(from, book) <= last);
      if (!exact && !near && !again) return [];
      // An event names some of the verses it is told in: between two of them is nearly as
      // good as one of them. A moment is for what no story tells, and comes after them.
      const between = Math.min(...beside) < told.drawn && told.drawn < Math.max(...beside);
      const drawnHere = told.kind === 'moments' ? 0 : exact ? 1 : between ? 0.7 : 0;
      return [{ event, told, fit: (2 * n) / own.size + Math.min(1, (3 * n) / told.size) + drawnHere + (told.who.has(person) ? 0.3 : 0) }];
    });
  });

  const found: SceneId[] = [];
  const given = new Set<Told>();
  for (const { event, told } of pairs.sort((a, b) => b.fit - a.fit || a.told.size - b.told.size || a.event - b.event)) {
    if (found[event] || given.has(told)) continue;
    found[event] = { kind: told.kind, id: told.id };
    given.add(told);
  }
  return events.map((_, i) => found[i]);
}
