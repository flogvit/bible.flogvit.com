// Every event of the timelines in free-bible is on ours. They are written apart
// and use the same ids, and the import let the last one win: 46 events of the
// Bible's timeline were not shown, David and Goliath and the fall of Jerusalem
// among them, because 1 Samuel and 2 Kings have a timeline of their own.

import { beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { FREE_BIBLE_DIR } from '../scripts/kvn-staging.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { getSql } from '../src/lib/db.ts';
import { timelineEventId } from '../src/lib/timeline.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

describe('the id of an event', () => {
  test('says whose timeline it is on, and the Bible keeps its own: they are addresses', () => {
    const taken = new Set<string>();
    expect([timelineEventId('david-goliath', 'bible', taken), timelineEventId('david-goliath', 9, taken), timelineEventId('rome-founded', 'world', taken)]).toEqual([
      'david-goliath', '9.david-goliath', 'world.rome-founded',
    ]);
  });

  test('is never used twice', () => {
    const taken = new Set<string>();
    const ids = [1, 2, 3].map(() => timelineEventId('james-martyred', 'bible', taken));
    expect(ids).toEqual(['james-martyred', 'james-martyred-2', 'james-martyred-3']);
  });
});

describe('the database', () => {
  const root = join(FREE_BIBLE_DIR, 'generate', 'timeline');
  const languages = existsSync(root) ? readdirSync(root).filter((name) => /^[a-z]{2}$/.test(name)) : [];
  const FOLDERS = { bible: 'events', world: 'world', books: 'books' } as const;

  test('has every event that is written', async () => {
    expect(languages.length, `no timeline in ${root}`).toBeGreaterThan(0);
    for (const language of languages) {
      for (const [type, folder] of Object.entries(FOLDERS)) {
        const dir = join(root, language, folder);
        const written = readdirSync(dir)
          .filter((file) => file !== 'periods.json')
          .flatMap((file) => (JSON.parse(readFileSync(join(dir, file), 'utf8')) as { events: { title: string }[] }).events.map((e) => e.title));
        const kept = (await getSql()`SELECT title FROM timeline_events WHERE timeline_type = ${type} AND language = ${language}`) as { title: string }[];
        expect(kept.map((e) => e.title).toSorted(), `${language}/${folder}: run scripts/import-bible.ts`).toEqual(written.toSorted());
      }
    }
  });
});

describe('on the page', () => {
  beforeAll(initBooks);

  test('an event that a book tells too is there, at its own address', async () => {
    const app = createApp();
    const html = await (await app.request('/nb/tidslinje/united-kingdom')).text();
    for (const id of ['david-anointed', 'david-goliath', 'temple-dedication']) expect(html).toContain(`id="${id}"`);
  });
});
