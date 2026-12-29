// The longer articles on the person pages, and the themes in their parts (#457).
import { expect, setDefaultTimeout, test } from 'bun:test';
import { createApp } from '../src/app.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const app = createApp();
const get = async (path: string) => {
  const res = await app.request(path);
  return { status: res.status, to: res.headers.get('location'), html: await res.text() };
};
/** The parts of the longer article: their titles, paragraphs and links to the places. */
const parts = (html: string) => html.split('<section class="pe-story">').slice(1).map((s) => s.split('</section>')[0]!);

test('those the Bible tells most about have a longer article, with its places', async () => {
  for (const lang of ['nb', 'en']) {
    for (const id of ['david', 'moses', 'jesus', 'paulus']) {
      const story = parts((await get(`/${lang}/personer/${id}`)).html);
      expect({ lang, id, enough: story.length >= 4 }).toEqual({ lang, id, enough: true });
      for (const part of story) {
        expect(part).toMatch(/^<h3>[^<]+<\/h3>/);
        expect(part).toContain('class="dt-text"');
        expect(part).toContain(`href="/${lang}/`);
      }
    }
  }
});

test('a person without one has no empty heading', async () => {
  const { status, html } = await get('/nb/personer/zetar');
  expect(status).toBe(200);
  expect(parts(html)).toEqual([]);
  expect(html).not.toContain('Fortellingen');
});

test('Josef is the foster father of Jesus, and nobody else has one', async () => {
  expect((await get('/nb/personer/jesus')).html).toContain('Fosterfar');
  expect((await get('/en/personer/jesus')).html).toContain('Foster father');
  expect((await get('/nb/personer/isak')).html).not.toContain('Fosterfar');
});

test('the names that are Jesus lead to him', async () => {
  for (const id of ['profeten', 'spire', 'sjilo', 'immanuel']) {
    const { status, to } = await get(`/nb/personer/${id}`);
    expect({ id, status, to }).toEqual({ id, status: 301, to: '/nb/personer/jesus' });
  }
});

test('the themes stand in their parts, every one once', async () => {
  const { html } = await get('/nb/temaer');
  const links = [...html.matchAll(/href="\/nb\/temaer\/([^"/]+)"/g)].map((m) => m[1]!);
  expect(links.length).toBeGreaterThan(110);
  expect(new Set(links).size).toBe(links.length);
  for (const part of ['Jesus Kristus', 'Frelsen', 'Hvem Gud er']) expect(html).toContain(part);
});

test('a theme has running text, in paragraphs', async () => {
  const { html } = await get('/nb/temaer/nattverden');
  expect(html.match(/class="dt-text"/g)!.length).toBeGreaterThan(15);
});
