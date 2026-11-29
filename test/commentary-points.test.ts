// Henrys disposisjon på egne linjer (#293). Kilden (CrossWire MHC) har punktene
// I., 1., (1.) og [1.] INNE i løpende avsnitt — 2 Mos 1:1–7 er ett avsnitt på
// 3915 tegn i selve OSIS-en. Rendreren deler avsnittet ved punktene, så teksten
// kommer i biter og ikke som én vegg, på begge språk og i frakoblet lesing.
//
// Fiksturen er avsnittene ordrett fra free-bible (generate/commentary/mhc/
// {en,nb}/2/1.json, seksjon 1–7).

import { describe, expect, test } from 'bun:test';
import { commentaryPlain, renderCommentaryParagraph } from '../src/lib/commentary.ts';
import fixture from './commentary-points.fixture.json';

const link = (ref: string) => `/x/${ref}`;
const points = (html: string) => [...html.matchAll(/<span class="cm-point" data-depth="(\d)">([\s\S]*?)<\/span>(?=<span class="cm-point"|$)/g)];
const plain = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const letters = (s: string) => s.replace(/\s+/g, '');

describe('a long paragraph is split where Henry numbers his points', () => {
  for (const lang of ['en', 'nb'] as const) {
    test(`2 Mos 1:1–7 (${lang}): 1.–4., (1.)–(2.) and [1.]–[2.] each start a point`, () => {
      const html = renderCommentaryParagraph(fixture.points[lang], link);
      const found = points(html);
      expect(found.map((m) => plain(m[2] ?? '').match(/^\S+/)?.[0])).toEqual(['1.', '2.', '3.', '4.', '(1.)', '(2.)', '[1.]', '[2.]']);
      expect(found.map((m) => Number(m[1]))).toEqual([0, 0, 0, 0, 1, 1, 2, 2]);
      // Ingenting er mistet eller lagt til: teksten er den samme.
      expect(letters(plain(html))).toBe(letters(commentaryPlain(fixture.points[lang])));
      // Henvisningene er fortsatt lenker, og ingen lenke er delt.
      expect(html.match(/<a class="cm-ref"/g)?.length).toBe(fixture.points[lang].match(/<ref /g)?.length);
      expect(html).not.toMatch(/<a [^>]*>[^<]*<span/);
    });

    test(`the outline (${lang}): I. and II. at the top, 1. and 2. under II.`, () => {
      const found = points(renderCommentaryParagraph(fixture.outline[lang], link));
      expect(found.map((m) => plain(m[2] ?? '').match(/^\S+/)?.[0])).toEqual(['I.', 'II.', '1.', '2.']);
    });
  }
});

describe('only a real outline is split', () => {
  const split = (text: string) => points(renderCommentaryParagraph(text, () => null)).map((m) => plain(m[2] ?? '').match(/^\S+/)?.[0]);

  test('a lone number, a book abbreviation and «ver. 1.» are text', () => {
    expect(split('Se jf. 1. Kor 13. Det er alt.')).toEqual([]);
    expect(split('Det står i ver. 1. Then ver. 2. Then more.')).toEqual([]);
    expect(split('As in Gen. 1. The Lord, and Gen. 2. The garden.')).toEqual([]);
    expect(split('Observe, (1.) That is all.')).toEqual([]);
    expect(split('Than I. Then he went.')).toEqual([]);
  });

  test('not inside a heading, italics or a reference, and not lowercase roman', () => {
    expect(split('<i>He said, 1. One. 2. Two.</i> And so.')).toEqual([]);
    expect(split('<h>Note, 1. One. 2. Two.</h>')).toEqual([]);
    expect(split('See <ref osisRef="Gen.10.1">Gen. x. 1. And 2. And</ref> there.')).toEqual([]);
    expect(split('Read Gen. i. A and ii. B here.')).toEqual([]);
  });

  test('a line break in a quoted poem does not hide the points after it', () => {
    expect(split('He sang, line one<br>line two. 1. One. 2. Two.')).toEqual(['1.', '2.']);
  });

  test('a sequence needs its next number, of the same kind', () => {
    expect(split('We have, 1. One thing. (2.) Another.')).toEqual([]);
    expect(split('We have, 1. One. 2. Two. 4. Four.')).toEqual(['1.', '2.']);
  });

  test('a marker first in the paragraph is the paragraph, not a point', () => {
    expect(split('I. The first. 1. One. 2. Two.')).toEqual(['1.', '2.']);
  });

  test('the source still cannot inject markup, also not a span of its own', () => {
    const html = renderCommentaryParagraph('Note, 1. <span class="cm-point">x</span>. 2. <script>y</script>.', () => null);
    expect(html).toContain('&lt;span class=&quot;cm-point&quot;&gt;');
    expect(html).toContain('&lt;script&gt;');
    expect(html.match(/<span class="cm-point"/g)?.length).toBe(2);
  });
});
