// The walk through Holy Week (#620): the same road as /tidslinje/vandring, with the hours of eight
// days. What the two have in common is measured in walk.test.ts.

import { afterEach, beforeAll, describe, expect, setDefaultTimeout, setSystemTime, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { resetPageCache } from '../src/lib/page-cache.ts';
import { holyWeekDay } from '../src/lib/church-wheel.ts';
import { DICTIONARIES } from '../src/lib/dictionaries.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { STOPS, WEEK_STOPS } from '../src/lib/walk.ts';
import { TALES } from '../src/lib/walk-tales.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const html = async (path: string) => (await app.request(path)).text();
const DAYS = WEEK_STOPS.filter((stop) => stop.gate).map((stop) => stop.period);
const GOSPELS = [40, 41, 42, 43];

beforeAll(initBooks);
// Back to today, and nothing kept from the days that were tried.
afterEach(() => { setSystemTime(); resetPageCache(); });

describe('the stops', () => {
  test('the hours never go back, and a day begins where the one before it ended', () => {
    const hours = WEEK_STOPS.map(({ id, hour }) => ({ id, hour: hour! }));
    expect(hours.filter(({ hour }) => hour === undefined)).toEqual([]);
    expect(hours.filter(({ hour }, i) => i && hour < hours[i - 1]!.hour).map(({ id }) => id)).toEqual([]);
  });

  test('a day opens with a word from the Old Testament, and the rest is from the gospels', () => {
    expect(WEEK_STOPS.filter(({ gate, verse }) => (gate ? verse!.book >= 40 : !GOSPELS.includes(verse!.book))).map(({ id }) => id)).toEqual([]);
  });

  test('a stop that tells a part of a story has one that is there', () => {
    const wrong = WEEK_STOPS.filter(({ tale, told }) => told.length > 0 && tale.from + told.length > TALES[tale.id]!.beats.length);
    expect(wrong.map(({ id }) => id)).toEqual([]);
    // And what it says it tells is a story.
    expect(WEEK_STOPS.filter(({ id, tale, told }) => tale.id !== id && !told.length).map(({ id }) => id)).toEqual([]);
  });

  test('no picture of a story is told at two stops', () => {
    const told = WEEK_STOPS.flatMap(({ tale, told }) => told.map((_, i) => `${tale.id} ${tale.from + i}`));
    expect(told.filter((one, i) => told.indexOf(one) !== i)).toEqual([]);
  });

  test('the long walk tells each of its stories whole', () => {
    expect(STOPS.filter(({ id, tale, told }) => tale.id !== id || tale.from !== 0 || (TALES[id] && told.length !== TALES[id]!.beats.length)).map(({ id }) => id)).toEqual([]);
  });
});

describe('the page', () => {
  test('every stop is there in every language, with its words, and a verse for each picture of its story', async () => {
    for (const locale of LOCALES) {
      const page = await html(`/${locale}/paaskeuka`);
      const stops = [...page.matchAll(/<li id="([^"]+)" class="walk-stop[^"]*"([^>]*)>([\s\S]*?)<\/li>/g)].map(([, id, , inside]) => ({
        id: id!, title: /<h2[^>]*>([\s\S]*?)<\/h2>/.exec(inside!)?.[1] ?? '', verse: (/class="walk-verse[^>]*>([\s\S]*?)<\/p>/.exec(inside!)?.[1] ?? '').replace(/<[^>]+>/g, ''), beats: inside!.split('data-beat').length - 1,
      }));
      expect(stops.map(({ id }) => id), locale).toEqual(WEEK_STOPS.map(({ id }) => id));
      expect(stops.filter(({ title, verse }) => !title || title.includes('week.') || !verse).map(({ id }) => id), locale).toEqual([]);
      expect(stops.filter(({ beats }, i) => beats !== WEEK_STOPS[i]!.told.length).map(({ id }) => id), locale).toEqual([]);
      if (['nb', 'nn', 'en'].includes(locale)) expect(stops.filter(({ verse }) => verse.length > 230).map(({ id }) => id), locale).toEqual([]);
      expect(page, locale).not.toMatch(/week\.(at|day|hour|place|note)\./);
    }
  });

  test('every word the stops use is in the dictionary, and no more than they use', () => {
    const used = (part: string, names: (string | undefined)[]) => [...new Set(names.filter(Boolean))].map((name) => `week.${part}.${name}`);
    const rest = WEEK_STOPS.filter(({ gate }) => !gate);
    const named = [
      ...used('at', rest.map(({ id }) => id)), ...used('day', DAYS), ...used('hour', WEEK_STOPS.map(({ called }) => called)), ...used('place', rest.map(({ land }) => land)), ...used('note', WEEK_STOPS.map(({ note }) => note)),
    ];
    const keys = Object.keys(DICTIONARIES.en).filter((key) => /^week\.(at|day|hour|place|note)\./.test(key));
    expect(keys.sort()).toEqual(named.sort());
  });
});

describe('the way in', () => {
  test('the week follows Easter', () => {
    const day = (date: number) => new Date(Date.UTC(2027, 2, 21 + date)).toISOString().slice(0, 10);
    expect([-1, 0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => holyWeekDay(day(i)))).toEqual([undefined, ...DAYS, undefined]);
    expect([holyWeekDay('2026-04-05'), holyWeekDay('2028-04-16'), holyWeekDay('2027-12-24')]).toEqual(['easter', 'easter', undefined]);
  });

  test('the front page leads to the day it is, that week and no other', async () => {
    const frontPage = (date: string) => (resetPageCache(), setSystemTime(new Date(`${date}T09:00:00Z`)), html('/nb'));
    for (const [date, day] of [['2027-03-21', 'palm-sunday'], ['2027-03-26', 'friday'], ['2027-03-28', 'easter']] as const) expect(await frontPage(date), date).toContain(`href="/nb/paaskeuka#${day}"`);
    for (const date of ['2027-03-20', '2027-03-29']) expect(await frontPage(date), date).not.toContain('/nb/paaskeuka');
  });

  test('a day of the church year that is in the week leads to its hours, and another does not', async () => {
    for (const [id, day] of [['palmesoendag', 'palm-sunday'], ['skjaertorsdag', 'thursday'], ['langfredag', 'friday'], ['paaskedag', 'easter']] as const) expect(await html(`/nb/dager/${id}`), id).toContain(`href="/nb/paaskeuka#${day}"`);
    expect(await html('/nb/dager/pinsedag')).not.toContain('/nb/paaskeuka');
  });

  test('the timeline leads to it', async () => {
    expect(await html('/nb/tidslinje')).toContain('href="/nb/paaskeuka"');
  });
});
