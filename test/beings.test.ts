// God, the Holy Spirit, the angels, Satan and the idols are not people with a
// role and a life (#449): «Leder og vismann» stood first on God's page.

import { beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getAllPersonsData, initBooks, type PersonData } from '../src/lib/bible.ts';
import { LOCALES, makeT } from '../src/lib/i18n.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const app = createApp();
const html = async (path: string) => (await app.request(path)).text();
const main = (page: string) => page.slice(page.indexOf('<main'));
let beings: PersonData[];

beforeAll(async () => {
  await initBooks();
  beings = (await getAllPersonsData('nb')).filter((p) => p.kind && p.kind !== 'group');
}, 60_000);

test('they have a kind and no roles, and God is only God and the Holy Spirit', () => {
  expect(beings.filter((p) => p.kind === 'god').map((p) => p.id).sort()).toEqual(['den-hellige-and', 'gud']);
  expect(beings.filter((p) => p.roles.length || p.lifespan).map((p) => p.id)).toEqual([]);
  for (const id of ['gabriel', 'mikael', 'satan', 'baal-sebub', 'molok']) expect(beings.map((p) => p.id)).toContain(id);
});

test('God stands above the people, and is not counted or listed among them', async () => {
  const page = main(await html('/nb/personer'));
  const [above, below] = page.split('data-list-count') as [string, string];
  for (const id of ['gud', 'den-hellige-and']) {
    expect(above).toContain(`/nb/personer/${id}"`);
    expect(below).not.toContain(`/nb/personer/${id}"`);
    expect(await html('/nb/personer/side/1')).not.toContain(`/nb/personer/${id}"`);
  }
  expect(above.indexOf('/personer/gud"')).toBeLessThan(above.indexOf('/personer/den-hellige-and"'));
  expect(await html('/nb/personer?q=gud')).toContain('/nb/personer/gud"');
});

test('what God has done, in every language, and nothing about a life, a period or a number of verses', async () => {
  for (const locale of LOCALES) {
    const t = makeT(locale);
    const page = main(await html(`/${locale}/personer/gud`));
    expect(page).toContain(t('persons.godDeeds'));
    expect(page).not.toContain(`>${t('persons.life')}<`);
    expect(page).not.toContain('pe-places');
    expect(page.split('pe-life')[0]).not.toContain(t('era.creation')); // «Creation» is also something God has done
    expect(main(await html(`/${locale}/personer/den-hellige-and`))).toContain(t('persons.spiritDeeds'));
  }
});

test('the angels and the idols are found together', async () => {
  for (const [kind, role] of [['angel', 'engel'], ['idol', 'avgud']] as const) {
    const list = main(await html(`/nb/personer/rolle/${role}`));
    expect(beings.filter((p) => p.kind === kind && !list.includes(`/nb/personer/${p.id}"`)).map((p) => p.id)).toEqual([]);
  }
});
