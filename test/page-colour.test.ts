// Every page has the colours of a book, or a reason to stay on paper (#393,
// docs/claude/farge-og-omslag.md).

import { beforeAll, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { PAGES } from './pages.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const ON_PAPER: Record<string, string> = {
  '/': 'the sky over the town, and all 66 covers',
};

beforeAll(initBooks);

test('a page has the colours of a book, or a reason to stay on paper', async () => {
  const app = createApp();
  const wrong: string[] = [];
  for (const { path } of PAGES) {
    const html = await (await app.request(`/nb${path === '/' ? '' : path}`)).text();
    const coloured = /<html[^>]* class="in-book book-\d+"/.test(html);
    if (coloured === path in ON_PAPER) wrong.push(`${path}: ${coloured ? 'in colour, and listed as paper' : 'on paper without a reason'}`);
    if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) wrong.push(`${path}: not one <h1>`);
  }
  expect(wrong).toEqual([]);
  expect(Object.keys(ON_PAPER).filter((path) => !PAGES.some((p) => p.path === path))).toEqual([]);
});
