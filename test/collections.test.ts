// Manuscripts in chapters (#688): the collection, and a whole book that is divided. What the pages do
// with them is in collection-pages.test.ts.

import { beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
// @ts-expect-error — client module without types
import * as own from '../public/js/collections.js';
// @ts-expect-error — the same
import { divideText, fromHtml, joinParts, linesToDivide, splitPart, waysToDivide } from '../public/js/divide-text.js';

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  (globalThis as { localStorage: unknown }).localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (value.length > 20_000) throw new Error('QuotaExceededError');
      store.set(key, value);
    },
  };
});
const manuscripts = () => JSON.parse(store.get('bible-devotionals') ?? '[]') as { id: string; slug: string; title: string; versions: { content: string }[] }[];

describe('a collection', () => {
  test('keeps its manuscripts in order, and passes over one that is not here', () => {
    const ids = own.makeManuscripts([{ title: 'En', content: 'a' }, { title: 'To', content: 'b' }]);
    const kept = own.saveCollection({ ...own.newCollection(), name: 'Serien', parts: [ids[1], 'dev-gone', ids[0]] });
    expect(own.partsOf(kept).map((d: { title: string }) => d.title)).toEqual(['To', 'En']);
    expect(own.findCollection(kept.id).parts).toHaveLength(3);
    expect(own.shelf().alone).toEqual([]);
    expect(own.collectionsWith(ids[0]).map((c: { id: string }) => c.id)).toEqual([kept.id]);
  });

  test('the manuscripts that are made have an id and an address each, whatever was there', () => {
    const now = Date.now();
    own.makeManuscripts([{ title: 'Lik', content: 'a' }], now + 1);
    own.makeManuscripts([{ title: 'Lik', content: 'b' }, { title: 'Lik', content: 'c' }, { title: 'Lik', content: 'd' }], now);
    expect(new Set(manuscripts().map((d) => d.id)).size).toBe(4);
    expect(new Set(manuscripts().map((d) => d.slug)).size).toBe(4);
  });

  test('with no room in the browser nothing is kept, and it is said', () => {
    own.makeManuscripts([{ title: 'Før', content: 'a' }]);
    expect(own.makeManuscripts([{ title: 'Stor', content: 'x'.repeat(30_000) }])).toBeNull();
    expect(manuscripts().map((d) => d.title)).toEqual(['Før']);
  });

  test('when it is deleted the manuscripts stay, or go with it, but never one another collection has', () => {
    const ids = own.makeManuscripts([{ title: 'En', content: 'a' }, { title: 'To', content: 'b' }]);
    const make = (parts: string[]) => own.saveCollection({ ...own.newCollection(), parts }).id;
    own.deleteCollection(make(ids));
    expect(manuscripts()).toHaveLength(2);
    const [first] = [make(ids), make([ids[1]])];
    own.deleteCollection(first, true);
    expect(manuscripts().map((d) => d.title)).toEqual(['To']);
  });

  test('the place is kept for each, and the oldest go', () => {
    for (let i = 0; i < 60; i++) own.keepPlace(`k${i}`, i);
    expect([own.placeIn('k0'), own.placeIn('k59')]).toEqual([null, 59]);
  });
});

describe('a whole book is divided', () => {
  const titles = (text: string, by = waysToDivide(text)[0].by) => divideText(text, by).parts.map((p: { title: string }) => p.title);

  test('at its headings, and the one that is alone at the top is the name of the book', () => {
    const text = '# Nåden\n\n## Hvem\n\nen\n\n### Under\n\nmer\n\n## Hva\n\nto';
    expect(waysToDivide(text)).toEqual([{ by: 2, n: 2 }, { by: 1, n: 1 }, { by: 3, n: 1 }]);
    const { title, parts } = divideText(text, 2);
    expect(title).toBe('Nåden');
    expect(parts).toEqual([{ title: 'Hvem', content: 'en\n\n### Under\n\nmer' }, { title: 'Hva', content: 'to' }]);
  });

  test('what stands before the first chapter is kept', () => {
    expect(divideText('Til mor\n\n# En\n\na\n\n# To\n\nb', 1).parts[0]).toEqual({ title: '', content: 'Til mor' });
  });

  test('a part with only a name is over the chapter that comes after it', () => {
    expect(titles('# Del I\n\n## En\n\na\n\n## To\n\nb\n\n# Del II\n\n## Tre\n\nc', 2)).toEqual(['Del I: En', 'To', 'Del II: Tre']);
  });

  test('at the lines that name a chapter when there are no headings, and not at the list of contents', () => {
    const text = 'Kapittel 1\nKapittel 2: Nåden\n\nKapittel 1\n\nKapittel 3 i Romerbrevet sier noe annet.\n\nKapittel 2: Nåden\n\nto';
    expect(titles(text)).toEqual(['Kapittel 1', 'Kapittel 2: Nåden']);
    for (const line of ['Chapter IV', 'Kapitel 3 – Nåd', 'Capítulo 2: La gracia', '3. luku', 'Dag 2', 'Preken 4. Hyrden']) expect([line, titles(`${line}\n\na\n\n${line}\n\nb`)]).toEqual([line, [line, line]]);
  });

  test('a text with nothing to divide at is one part', () => {
    expect(waysToDivide('En tekst.\n\nDel deres brød.')).toEqual([]);
    expect(divideText('En tekst.').parts).toEqual([{ title: '', content: 'En tekst.' }]);
  });

  test('parts are joined, and divided again where one points', () => {
    const joined = joinParts({ title: 'En', content: 'a' }, { title: 'To', content: 'b\n\nc' });
    expect(joined).toEqual({ title: 'En', content: 'a\n\n# To\n\nb\n\nc' });
    expect(linesToDivide(joined).map((l: { text: string }) => l.text)).toEqual(['To', 'b', 'c']);
    expect(splitPart(joined, 2)).toEqual([{ title: 'En', content: 'a' }, { title: 'To', content: 'b\n\nc' }]);
    expect(splitPart(joined, 6)[1]).toEqual({ title: '', content: 'c' });
  });
});

describe('what comes from a word processor', () => {
  const read = (html: string) => fromHtml(new new Window().DOMParser().parseFromString(`<body>${html}</body>`, 'text/html').body);

  test('headings, paragraphs, marks, lists and quotations', () => {
    expect(read('<h1>Kapittel <b>1</b></h1><p>Han er <b>god</b>\n og <i>nær </i>oss.</p><p>Ny.</p><ul><li>en</li><li><p>to</p></li></ul><blockquote><p>Sagt.</p></blockquote>'))
      .toBe('# Kapittel 1\n\nHan er **god** og *nær* oss.\n\nNy.\n\n- en\n- to\n\n> Sagt.');
  });
  test('Google Docs puts everything in a <b> that is not bold, and marks with styles', () => {
    expect(read('<b style="font-weight:normal"><h2><span>To</span></h2><p><span style="font-weight:700">Fet</span> vanlig</p></b>')).toBe('## To\n\n**Fet** vanlig');
  });
  test('nothing that is run or hidden comes along', () => {
    expect(read('<style>p{}</style><script>x()</script><p>Tekst<img src=x onerror=y></p>')).toBe('Tekst');
  });
});
