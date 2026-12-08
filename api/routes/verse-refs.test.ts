/**
 * Vakta for #97: innsiktspanelet (`VerseTemplateText`) POST-er hver
 * `{{matt 6,9-13}}`-mal til `/api/verse-refs`, men serveren hadde aldri en
 * slik rute. Express svarte med sin egen HTML-404, klienten svelget feilen, og
 * 103 kapittelsider viste `[matt 6,9-13]` i klammer i stedet for verset.
 *
 * Testen går gjennom HTTP med samme JSON-mellomvare som `api/server.ts`, så
 * både monteringen og svarformen klienten leser er målt — ikke bare funksjonen.
 */
import { test, expect, describe, mock, beforeAll, afterAll } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import express from 'express';
import type { Server } from 'node:http';
import { booksData } from '../../src/lib/books-data';

const books = booksData.map((b) => ({ ...b, name: b.name_no }));

// Versoppslaget mot basen er ikke det som måles; det stubbes framfor å kreve en database.
mock.module('../../src/lib/bible', () => ({
  getAllBooks: () => books,
  getBookById: (id: number) => books.find((b) => b.id === id),
  getBookUrlSlug: (b: { short_name: string }) => b.short_name.toLowerCase(),
  getVerse: (bookId: number, chapter: number, verse: number, bible: string) =>
    bookId === 40 && chapter === 6 && verse <= 34
      ? { id: verse, book_id: bookId, chapter, verse, text: `M6:${verse}/${bible}`, bible }
      : undefined,
}));

const { verseRefsRouter } = await import('./verse-refs');

let server: Server;
let base: string;

beforeAll(async () => {
  const app = express();
  app.use(express.json());
  app.use('/api/verse-refs', verseRefsRouter);
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => resolve());
  });
  const addr = server.address();
  base = `http://127.0.0.1:${typeof addr === 'object' && addr ? addr.port : 0}`;
});

afterAll(() => server?.close());

const post = (body: unknown) =>
  fetch(`${base}/api/verse-refs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

describe('POST /api/verse-refs', () => {
  test('svarer med versteksten, lenka og referansen per mal', async () => {
    const res = await post({ refs: ['matt 6,9-11', 'Matt 6:13'], bible: 'osnb2' });
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('application/json');
    expect(await res.json()).toEqual({
      'matt 6,9-11': {
        refString: 'matt 6,9-11',
        text: 'M6:9/osnb2 M6:10/osnb2 M6:11/osnb2',
        url: '/matt/6#v9',
        formattedRef: 'Matteus 6:9-11',
      },
      'Matt 6:13': {
        refString: 'Matt 6:13',
        text: 'M6:13/osnb2',
        url: '/matt/6#v13',
        formattedRef: 'Matteus 6:13',
      },
    });
  });

  test('en referanse som ikke kan leses eller ikke har vers, er utelatt', async () => {
    const res = await post({ refs: ['tull 1,1', 'matt 6,90'] });
    expect(await res.json()).toEqual({});
  });

  test('uten refs-liste er svaret 400, ikke en kastet feil', async () => {
    expect((await post({ bible: 'osnb2' })).status).toBe(400);
    expect((await post({ refs: [1, 2] })).status).toBe(400);
  });
});

test('api/server.ts monterer ruta klienten kaller', () => {
  const server = readFileSync(join(import.meta.dir, '..', 'server.ts'), 'utf-8');
  expect(server).toContain("app.use('/api/verse-refs', verseRefsRouter)");
});
