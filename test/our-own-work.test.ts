// «Made by us» (#442): a reader is told what we have made, that it is free, and
// what comes from others; and our own edition stands first in its language.

import { describe, expect, test, setDefaultTimeout } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { bookInOldEnglish } from './old-english-book.ts';
import { createApp } from '../src/app.ts';
import { getBibleEditions } from '../src/lib/bible.ts';
import { editionGroups } from '../src/lib/edition-groups.ts';
import { OWN_EDITIONS } from '../src/lib/editions.ts';
import { href, LOCALES, makeT } from '../src/lib/i18n.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();

const page = async (path: string) => {
  const res = await app.request(path);
  expect({ path, status: res.status }).toEqual({ path, status: 200 });
  return res.text();
};
const LICENCE = 'https://github.com/flogvit/free-bible#licence';
const CC_BY = 'https://creativecommons.org/licenses/by/4.0/';
const PROJECT = 'https://github.com/flogvit/free-bible';

describe('made by us', () => {
  test.each([...LOCALES])('/%s/om says what is ours, what is not, and the licence', async (locale) => {
    const t = makeT(locale);
    const html = await page(href(locale, '/om'));
    const own = html.slice(html.indexOf('id="laget-av-oss"'));
    for (const key of ['own.bibles', 'own.henry', 'own.texts', 'own.drawings', 'own.others', 'own.othersBody'] as const) expect(own).toContain(t(key));
    expect(own).toContain(LICENCE);
    // What is made from the SBLGNT or OpenBible.info keeps their licence (#496).
    expect(own).toContain(CC_BY);
    expect(own).toContain(PROJECT);
    expect(own).not.toMatch(/\{(licence|ccby|project)\}/);
  });

  test('a commentary we have translated says so, and the original keeps its own licence', async () => {
    const t = makeT('nb');
    const said = t('own.translated', { models: '' });
    const nb = await page('/nb/1mos/1/kommentar');
    expect(nb).toContain(said);
    expect(nb).toContain(LICENCE);
    expect(nb).toContain(`${t('own.original')}: Matthew Henry`);
    // In English it is Matthew Henry's own text: nobody has translated it.
    const book = await bookInOldEnglish();
    if (!book) return;
    const en = await page(`/en/${book.slug}/1/kommentar`);
    expect(en).not.toContain(makeT('en')('own.translated', { models: '' }));
    expect(en).not.toContain(`${makeT('en')('own.original')}:`);
  });

  test('our own editions say that they are ours, the others do not', async () => {
    for (const id of OWN_EDITIONS) expect(await page(`/nb/oversettelser/${id}`)).toContain('data-own-edition');
    expect(await page('/nb/oversettelser/kjv')).not.toContain('data-own-edition');
  });
});

test.each([...LOCALES])('our own edition is the first in its language, for a reader of %s', async (locale) => {
  const ours = new Set<string>(OWN_EDITIONS);
  for (const { name, editions } of editionGroups(await getBibleEditions(), locale, makeT(locale))) {
    const ids = editions.map((e) => e.id);
    const count = ids.filter((id) => ours.has(id)).length;
    expect({ name, first: ids.slice(0, count).every((id) => ours.has(id)) }).toEqual({ name, first: true });
  }
});
