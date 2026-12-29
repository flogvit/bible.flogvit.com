// AN EVENT DOES NOT PROMISE A TEXT IT DOES NOT HAVE (#73, rows since #348)
//
// An event in the life of a person is a row that leads to the text. One without
// a verse we can show (78 of them; Epaenetus has only such) keeps its name and
// what it was, which is real content, but is not a link and shows no reference.

import { beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getAllPersonsData, initBooks, type PersonData } from '../src/lib/bible.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
let persons: PersonData[];
beforeAll(async () => {
  await initBooks();
  persons = await getAllPersonsData('nb');
});

/** The rows of the events: whether each is a link, and whether it shows a reference. */
async function events(id: string) {
  const html = await (await app.request(`/nb/personer/${id}`)).text();
  return [...html.matchAll(/<(a|div) class="dt-stop"([^>]*)>(.*?)<\/\1>/gs)].map((m) => ({ link: /href="[^"]+#v\d/.test(m[2]!), ref: m[3]!.includes('dt-stop-ref') }));
}

test('an event leads to the text exactly when it has one', async () => {
  // None today (flogvit/free-bible#225); the rule stands for the next one.
  const withGap = persons.filter((p) => p.keyEvents.some((e) => e.verses.length === 0));
  const wrong: string[] = [];
  let links = 0;
  for (const p of [...withGap, ...persons.filter((x) => ['moses', 'jesus', 'paulus'].includes(x.id))]) {
    const rows = await events(p.id);
    expect(rows).toHaveLength(p.keyEvents.length);
    rows.forEach((row, i) => {
      const has = p.keyEvents[i]!.verses.length > 0;
      if (row.link) links++;
      if (row.link !== has || row.ref !== has) wrong.push(`${p.id}: ${p.keyEvents[i]!.title}`);
    });
  }
  expect(wrong).toEqual([]);
  expect(links).toBeGreaterThan(10);
});

test('a person without events has no heading over nothing', async () => {
  const person = persons.find((p) => p.keyEvents.length === 0)!;
  expect(await (await app.request(`/nb/personer/${person.id}`)).text()).not.toContain('<h2 class="dt-title">Livet</h2>');
  expect(await (await app.request('/nb/personer/moses')).text()).toContain('<h2 class="dt-title">Livet</h2>');
});
