// What the buttons and the keys of the manuscript editor do with the text (#581), and what the
// text is read as. The same cases as WritingTest in the apps: a manuscript is written on one
// device and changed on another.

import { describe, expect, test } from 'bun:test';
// @ts-expect-error — shared client module without types
import { applied, edit, isOnEmptyLine, onward, put } from '../public/js/writing.js';
// @ts-expect-error — shared client module without types
import { linePieces, textParts } from '../public/js/manuscript-text.js';

interface Edit { from: number; length: number; text: string; mark: number; marked: number }

/** «|» is where one stands, and two of them are what is marked. */
function after(text: string, change: (all: string, at: number, length: number) => Edit | null): string | null {
  const parts = text.split('|');
  const all = parts.join('');
  const own = change(all, parts[0]!.length, parts.length > 2 ? parts[1]!.length : 0);
  if (!own) return null;
  const now = applied(own, all) as string;
  const end = own.mark + own.marked;
  return `${now.slice(0, own.mark)}|${own.marked ? `${now.slice(own.mark, end)}|` : ''}${now.slice(end)}`;
}
const press = (command: string) => (before: string, wanted: string) => expect(after(before, (all, at, n) => edit(command, all, at, n))).toBe(wanted);

describe('the buttons', () => {
  test.each([
    ['Gud |elsket| oss', 'Gud **|elsket|** oss'],
    ['Gud **|elsket|** oss', 'Gud |elsket| oss'],
    ['Gud |elsket |oss', 'Gud **|elsket|** oss'],
    ['a |', 'a **|**'],
    ['a **|**', 'a |'],
    ['a **fet|** b', 'a **fet**| b'],
    ['🕊️ |fred|', '🕊️ **|fred|**'],
  ])('bold: %s', press('bold'));
  test.each([
    ['Gud **|elsket|** oss', 'Gud ***|elsket|*** oss'],
    ['Gud ***|elsket|*** oss', 'Gud **|elsket|** oss'],
    ['a *fet|* b', 'a *fet*| b'],
  ])('italic: %s', press('italic'));
  test.each([
    ['En\nTit|tel\nTo', 'En\n# Tit|tel\nTo'],
    ['# Tit|tel', '## Tit|tel'],
    ['## Tittel|', 'Tittel|'],
    ['#Tittel|', '## Tittel|'],
    ['- Tittel|', '# Tittel|'],
    ['|', '# |'],
    ['|\nTo', '# |\nTo'],
  ])('a heading is large, then smaller, then none: %s', press('heading'));
  test.each([
    ['|en\n\nto|', '|- en\n\n- to|'],
    ['|- en\n\n- to|', '|en\n\nto|'],
    ['over\n|', 'over\n- |'],
    ['|en\n|to', '- en|\nto'],
  ])('a list: %s', press('list'));
  test('numbers and quotations', () => {
    press('numbers')('|- en\nto|', '|1. en\n2. to|');
    press('quote')('ordet|', '> ordet|');
    press('quote')('> ordet|', 'ordet|');
  });
});

test.each([
  ['- en|', '- en\n- |'],
  ['9. en| to', '9. en\n10. | to'],
  ['x\n- en\n- |', 'x\n- en\n|'],
  ['> ord|', '> ord\n> |'],
  ['vanlig|', null],
  ['**fet**|', null],
])('Enter: a list goes on by itself, and ends: %s', (before, wanted) => expect(after(before, (all, at) => onward(all, at))).toBe(wanted));

test('what is put in stands alone or in the sentence', () => {
  const putIn = (alone: boolean, before: string) => after(before, (all, at, n) => put('[x]', alone, all, at, n));
  expect(putIn(true, 'Først.  |  så')).toBe('Først.\n\n[x]\n\n|så');
  expect(putIn(true, '|')).toBe('[x]\n\n|');
  expect(putIn(false, 'Om|.')).toBe('Om [x]|.');
  expect(putIn(false, 'Om (|)')).toBe('Om ([x]|)');
  expect(putIn(false, 'Om |han| der')).toBe('Om [x]| der');
  expect([isOnEmptyLine('a\n \nb', 3), isOnEmptyLine('a\n \nb', 1), isOnEmptyLine('', 0)]).toEqual([true, false, true]);
});

describe('what the text is read as', () => {
  test('its parts', () => {
    const parts = textParts('#Tittel\n### Mindre\nOrd\n> Sagt\n> mer\n1. en\n2) to\n- tre\n\n![Kart](https://a.no/b.png)\n[ref:Joh 3,16]\n[person:david|David]');
    expect(parts.map(({ line, ...part }: { line: number }) => part)).toEqual([
      { kind: 'heading', level: 1, text: 'Tittel' }, { kind: 'heading', level: 3, text: 'Mindre' }, { kind: 'text', text: 'Ord' },
      { kind: 'quote', lines: ['Sagt', 'mer'] }, { kind: 'list', start: 1, items: ['en', 'to'] }, { kind: 'list', start: null, items: ['tre'] },
      { kind: 'picture', url: 'https://a.no/b.png', text: 'Kart' }, { kind: 'passage', inside: 'Joh 3,16' },
      { kind: 'content', content: { kind: 'person', id: 'david', name: 'David' } },
    ]);
    expect(parts.map((p: { line: number }) => p.line)).toEqual([0, 1, 2, 3, 5, 7, 9, 10, 11]);
  });
  test('a picture is fetched only by a safe way, and a sign alone is a sign', () => {
    for (const line of ['![x](javascript:alert(1))', '![x](http://a.no/b.png)', '#', '# #to']) expect(textParts(line)).toEqual([{ kind: 'text', line: 0, text: line }]);
  });
  test('the pieces of a line', () => {
    const seen = (line: string) => linePieces(line).map(({ kind, text }: { kind: string; text: string }) => `${kind}: ${text}`);
    expect(seen('a **b c** *d* 2 * 3 * 4')).toEqual(['plain: a ', 'bold: b c', 'plain:  ', 'italic: d', 'plain:  2 * 3 * 4']);
    expect(seen('***alt***')).toEqual(['both: alt']);
    expect(linePieces('se [her](https://a.no/b)')[1]).toEqual({ kind: 'link', text: 'her', url: 'https://a.no/b' });
    expect(seen('[x](javascript:alert(1))')).toEqual(['plain: [x](javascript:alert(1))']);
  });
});
