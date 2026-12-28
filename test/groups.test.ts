// Groups of people (#418): the apostles, the Pharisees and the others have a
// picture of several people, a page, and a place in «Who is here».

import { beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getAllPersonsData, initBooks, type PersonData } from '../src/lib/bible.ts';
import { recipe } from '../src/lib/person-pictures.ts';
import { personLinks } from '../src/lib/person-links.ts';
import { chapterCast } from '../src/lib/study-lists.ts';
import { LOCALES } from '../src/lib/i18n.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const app = createApp();
const html = async (path: string) => (await app.request(path)).text();
const LUKE_17 = ['jesus', 'gud', 'disiplene', 'samaritanerne', 'de-tolv-apostlene', 'fariseerne', 'lot', 'noah'];
let groups: PersonData[];

beforeAll(async () => {
  await initBooks();
  groups = (await getAllPersonsData('nb')).filter((p) => p.kind === 'group');
}, 60_000);

test('Luke 17 has those who are there first, in every language, and Noah and Lot after them', async () => {
  for (const locale of LOCALES) {
    const row = (await html(`/${locale}/luk/17`)).match(/<div class="who-row">.*?<\/div>/s)![0];
    expect([...row.matchAll(/personer\/([a-z-]+)/g)].map((m) => m[1]!)).toEqual(LUKE_17);
  }
});

test('Moses is on the mountain in Matthew 17, and only spoken of in John 8', async () => {
  const mountain = await chapterCast(40, 17);
  expect(mountain.indexOf('moses')).toBeLessThan(mountain.indexOf('johannes-doperen'));
  expect((await chapterCast(43, 8)).slice(-2).sort()).toEqual(['abraham', 'moses']);
});

test('a tribe is not the man it is named after', async () => {
  const men = ['dan', 'naftali', 'asjer', 'sebulon', 'benjamin', 'josef-gt', 'ruben', 'juda'];
  const cast = await chapterCast(6, 19);
  expect(cast.filter((id) => men.includes(id))).toEqual([]);
  expect(await chapterCast(1, 42)).toContain('josef-gt');
});

test('every group is drawn as three people, and nobody else is', async () => {
  expect(groups.length).toBeGreaterThan(25);
  for (const { id } of groups) {
    expect(recipe(id)!.back).toContain('behind-others');
    const picture = (await html(`/nb/personer/${id}`)).match(/<svg class="art person[^"]*band-person".*?<\/g><use|<svg class="art person[^"]*band-person".*/s)![0];
    // Three heads, and no two of them with the same colours.
    const looks = [...picture.matchAll(/class="(?:art )?person (skin-[^"]*?)(?: band-person)?"/g)].slice(0, 3).map((m) => m[1]);
    expect(new Set(looks).size).toBe(3);
  }
  const single = (await getAllPersonsData('nb')).filter((p) => p.kind !== 'group' && recipe(p.id)?.back.includes('behind-others'));
  expect(single.map((p) => p.id)).toEqual([]);
});

describe('the pages', () => {
  test('a group shows its members, and a member shows the group', async () => {
    const page = await html('/nb/personer/de-tolv-apostlene');
    const members = page.match(/De vi kjenner ved navn.*?<\/section>/s)![0];
    expect([...members.matchAll(/personer\/([a-z-]+)/g)].map((m) => m[1]!)).toEqual(groups.find((g) => g.id === 'de-tolv-apostlene')!.members!);
    expect(page).toContain('Det som hendte');
    for (const id of ['peter', 'mattias']) expect(await html(`/nb/personer/${id}`)).toContain('/nb/personer/de-tolv-apostlene"');
    // Nobody is named in Luke 10, so there is no empty heading.
    expect(await html('/nb/personer/de-sytti')).not.toContain('De vi kjenner ved navn');
  });

  test('the list of groups has them all', async () => {
    const list = await html('/nb/personer/rolle/gruppe');
    expect(groups.filter((g) => !list.includes(`/nb/personer/${g.id}"`)).map((g) => g.id)).toEqual([]);
    expect(list).toContain(`${groups.length} grupper`);
  });
});

test('a group is in a story only when the story names it', () => {
  const at = [1, 2, 3].map((verseId) => ({ bookId: 40, chapterId: 9, verseId }));
  const people = [{ id: 'jesus', name: 'Jesus', references: at }, { id: 'disiplene', name: 'Disiplene', kind: 'group' as const, references: at }];
  const story = (slug: string, title: string) => ({ slug, title, keywords: [], references: [{ bookId: 40, startChapter: 9, startVerse: 1, endChapter: 9, endVerse: 3 }] });
  const { stories } = personLinks(people, [story('a', 'Jesus går'), story('b', 'Disiplene går')]);
  expect(stories.a).toEqual(['jesus']);
  expect(stories.b).toContain('disiplene');
});
