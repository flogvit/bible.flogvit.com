// Bibelkommentarene på kapittelsiden og i kapittel-API-et (#269).
//
// Målt mot det som er IMPORTERT, ikke mot en liste: en bok som blir ferdig
// oversatt flytter testene selv. Krever den lokale basen med kommentarene
// importert (`bun scripts/import-bible.ts`).

import { describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { bookInOldEnglish } from './old-english-book.ts';
import { createApp } from '../src/app.ts';
import { getSql } from '../src/lib/db.ts';
import { getCommentaryForChapter, searchCommentary } from '../src/lib/commentary-data.ts';
import { commentaryRefHref } from '../src/views/commentary.tsx';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const html = async (path: string) => (await app.request(`http://x${path}`)).text();
const block = (page: string) => {
  const a = page.indexOf('data-block-id="kommentar"');
  return a < 0 ? '' : page.slice(a, page.indexOf('</details>', page.indexOf('cm-block', a)));
};

/** Hele teksten, del for del, på kommentarens egen side (#286, #337). */
const readerOf = (page: string) => {
  const a = page.indexOf('data-cm-parts');
  return a < 0 ? '' : page.slice(a, page.lastIndexOf('</article>'));
};
/** Én del i lesevisningen, ved adressen. */
const partOf = (page: string, id: string) => {
  const a = page.indexOf(`id="${id}"`);
  return a < 0 ? '' : page.slice(a, page.indexOf('</article>', a));
};
/** Lesevisningen uten innholdet i originalbryteren. */
const outsideOriginal = (reader: string) => reader.replace(/<details class="cm-original">[\s\S]*?<\/details>/g, '');

describe('the commentary on the chapter page (#286)', () => {
  test('/nb: only Norwegian is shown; the English is behind one closed toggle per part', async () => {
    const reader = readerOf(await html('/nb/1mos/1/kommentar'));
    expect(reader).toMatch(/<div class="cm-p[^"]*" lang="nb">/);
    // The rendering is not the work's own text, so it never carries data-verbatim.
    expect(reader).not.toMatch(/lang="nb" data-verbatim/);
    expect(outsideOriginal(reader)).not.toMatch(/<div class="cm-p[^"]*" lang="en"/);
    expect(outsideOriginal(reader)).not.toContain('The Creation');
    expect(reader).not.toContain('cm-pair');
    // The source keeps its own language and stays verbatim (#23), closed by default.
    expect(reader).toMatch(/<details class="cm-original"><summary>Vis originalteksten \(engelsk\)<\/summary><div class="cm-original-text"><div class="cm-p[^"]*" lang="en" data-verbatim="true">/);
    expect(reader).not.toMatch(/<details class="cm-original" open/);
    expect(reader).toContain('Oversatt av oss i free-bible, med');
    expect(reader).toContain('Lisens: Public Domain');
    // Kildens henvisninger er lenker til lesesiden på leserens språk.
    expect(reader).toMatch(/<a class="cm-ref" href="\/nb\/[a-z0-9]+\/\d+(#v\d+(-\d+)?)?"( data-label-numbering="kjv")?>/);
    expect(reader).not.toContain('cm-source-only');
  });

  test("/nb: the work's title is Norwegian, in the panel and the reader", async () => {
    const page = await html('/nb/1mos/1');
    const text = await html('/nb/1mos/1/kommentar');
    expect(block(page)).toContain('Matthew Henrys kommentar til hele Bibelen');
    expect(readerOf(text)).toContain('Matthew Henrys kommentar til hele Bibelen');
    expect(page + text).not.toContain('Complete Commentary on the Whole Bible');
  });

  test('the preface to the Pentateuch is the book introduction, in «Sammendrag», never under «Vers 1–2»', async () => {
    const page = await html('/nb/1mos/1');
    const text = await html('/nb/1mos/1/kommentar');
    const verses12 = partOf(text, 'cm-mhc-1-0');
    expect(verses12).toContain('Vers 1–2');
    expect(verses12).not.toContain('FORORD');
    expect(verses12).not.toContain('Første Mosebok til Femte Mosebok');
    expect(verses12).not.toContain('tre ting');
    const book = partOf(text, 'cm-mhc-book');
    expect(book).toContain('FORORD');
    expect(book).toContain('Innledning til boka');
    expect(book.match(/Første Mosebok til Femte Mosebok/g)?.length).toBe(1);
    // «Dette kapittelet inneholder tre ting» is the chapter's introduction.
    expect(partOf(text, 'cm-mhc-1-0-intro')).toContain('tre ting');
    // The teaser for it stands with the summary of the book.
    const summary = page.slice(page.indexOf('data-block-id="boka"'), page.indexOf('</details>', page.indexOf('data-block-id="boka"')));
    expect(summary).toMatch(/data-summary-kind="commentary-intro" data-commentary-work="mhc"/);
    expect(summary).toContain('href="/nb/1mos/1/kommentar#cm-mhc-book"');
    expect(block(page)).not.toContain('#cm-mhc-book');
  });

  test('the Bible text is not repeated: no part quotes the verses', async () => {
    const reader = readerOf(await html('/nb/1mos/1/kommentar'));
    expect(reader).not.toContain('I begynnelsen skapte Gud himmelen og jorden');
    expect(reader).not.toMatch(/<div class="cm-p[^"]*" lang="nb"><sup>\d+<\/sup>/);
  });

  test('the side panel shows each part’s label and first lines, and opens it in the reader; no full text', async () => {
    const page = await html('/nb/1mos/1');
    const b = block(page);
    const teasers = [...b.matchAll(/<a class="cm-teaser" href="\/nb\/1mos\/1\/kommentar#(cm-mhc-[^"]+)" data-cm-open(?:="true")?>/g)].map((m) => m[1]);
    expect(teasers.length).toBeGreaterThan(5);
    expect(page).not.toContain('<article class="cm-read"');
    const text = await html('/nb/1mos/1/kommentar');
    for (const id of teasers) expect(text).toContain(`<article class="cm-read" id="${id}"`);
    expect(b).toContain('<span class="cm-teaser-label">Innledning</span>');
    expect(b).toContain('<span class="cm-teaser-label">Vers 1–2</span>');
    expect(b).not.toContain('class="cm-p');
  });

  test('every place that shows a work says which, so it can be switched off', async () => {
    const page = await html('/nb/1mos/1');
    expect(block(page)).toContain('data-commentary-work="mhc"');
    expect(await html('/nb/vers/1mos-1-1')).toMatch(/<a class="fl-drill fl-drill-head"[^>]* data-commentary-work="mhc"/);
    for (const m of readerOf(await html('/nb/1mos/1/kommentar')).matchAll(/<article class="cm-read"[^>]*>/g)) expect(m[0]).toContain('data-commentary-work="mhc"');
    expect(page).toMatch(/data-block-id="kommentar" data-commentary-group/);
  });

  // Every book is in Norwegian since 2026-12-30, so the reader without a rendering is a German one.
  test('a reader with no rendering in their language gets the source, and is told', async () => {
    const [c] = await getCommentaryForChapter(1, 1, 'de');
    expect(c?.language).toBe('en');
    expect(c?.sourceOnly).toBe(true);
    expect(await html('/de/1mos/1/kommentar')).toContain('class="cm-source-only"');
    expect((await getCommentaryForChapter(1, 1, 'nb'))[0]?.sourceOnly).toBe(false);
    expect(await html('/nb/1mos/1/kommentar')).not.toContain('class="cm-source-only"');
  });

  test('in English the source is the text, with no toggle and nothing marked', async () => {
    // A book that is not in modern English yet; when the last one is, his own words are always behind the toggle.
    const book = await bookInOldEnglish();
    if (!book) return;
    const page = await html(`/en/${book.slug}/1`);
    const text = await html(`/en/${book.slug}/1/kommentar`);
    const reader = readerOf(text);
    expect(reader).toMatch(/<div class="cm-p[^"]*" lang="en" data-verbatim="true">/);
    expect(reader).not.toContain('cm-original');
    expect(reader).not.toContain('Translated by us');
    expect(block(page)).toContain('Complete Commentary on the Whole Bible');
  });

  test('a book in modern English: that is the text, with the author’s own words behind a closed toggle (#530)', async () => {
    const [row] = (await getSql()`SELECT book_id FROM commentary_sections WHERE language = 'en-old' ORDER BY book_id LIMIT 1`) as { book_id: number }[];
    if (!row) return console.log('no modern English is imported here: the import plan is tested in commentary.test.ts');
    const book = Number(row.book_id);
    for (const lang of ['en', 'sv', 'nb']) {
      const [c] = await getCommentaryForChapter(book, 1, lang);
      const [old] = (await getSql()`SELECT paragraphs FROM commentary_sections WHERE language = 'en-old' AND book_id = ${book} AND source_chapter = 1 AND section_no = 1`) as { paragraphs: string }[];
      const part = c!.sections.find((s) => s.sourceChapter === 1 && s.sectionNo === 1)!;
      expect(c!.language).toBe(lang === 'nb' ? 'nb' : 'en');
      expect(part.models?.length).toBeGreaterThan(0);
      expect(JSON.parse(old!.paragraphs)).toEqual(expect.arrayContaining(part.sourceParagraphs!));
      expect(part.sourceParagraphs).not.toEqual(part.paragraphs);
    }
    const slug = book === 57 ? 'philemon' : 'matt';
    const reader = readerOf(await html(`/en/${slug}/1/kommentar`));
    expect(outsideOriginal(reader)).not.toContain('data-verbatim');
    expect(reader).toContain('<summary>Show the original (1706–1721)</summary>');
    expect(reader).toContain('Put into modern English by us');
  });

  test('nynorsk reads the bokmål rendering before the source', async () => {
    const [c] = await getCommentaryForChapter(1, 1, 'nn');
    expect(c?.language).toBe('nb');
    expect(c?.sections[0]?.sourceParagraphs?.length).toBeGreaterThan(0);
  });

  test('KJV Exod 8:1–4 is commented on where the osnb reader has those verses: 7:26–29', async () => {
    const [c] = await getCommentaryForChapter(2, 7, 'nb');
    const crossing = c?.sections.find((s) => s.sourceChapter === 8 && s.from.verse > 0);
    expect(crossing?.from).toEqual({ chapter: 7, verse: 26 });
    expect(crossing?.to.chapter).toBe(8);
  });

  test('the verse details link to the sections on the verse, which open in the reader', async () => {
    const link = (await html('/nb/vers/1mos-1-1')).match(/<a class="fl-drill fl-drill-head" href="\/nb\/1mos\/1\/kommentar#(cm-[a-z0-9-]+)"/);
    expect(link).not.toBeNull();
    expect(readerOf(await html('/nb/1mos/1/kommentar'))).toContain(`id="${link![1]}"`);
  });

});

describe('a reference in the commentary links to the verses the reader has', () => {
  test('the same numbering: the whole range, no marker', () => {
    expect(commentaryRefHref('Gal.1.15-Gal.1.16')).toBe('/en/gal/1#v15-16');
    expect(commentaryRefHref('Rom.10.17')).toBe('/en/rom/10#v17');
  });

  test('a psalm with a title: the osnb range, and the label says it is KJV', () => {
    expect(commentaryRefHref('Ps.38.13-Ps.38.15')).toEqual({ href: '/en/sal/38#v14-16', labelNumbering: 'kjv' });
  });

  test('a chapter the book does not have is plain text, not a link to a 404 (#357)', async () => {
    expect(commentaryRefHref('Esth.14.11')).toBeNull();
    expect(commentaryRefHref('Dan.15')).toBeNull();
    // Malachi 4 is KJV's numbering, and the reader has those verses in chapter 3.
    expect(commentaryRefHref('Mal.4.5-Mal.4.6')).toEqual({ href: '/en/mal/3#v23-24', labelNumbering: 'kjv' });
    const page = await html('/en/1kor/1/kommentar');
    expect(page).toContain('Esth. xiv. 11');
    expect(page).not.toContain('/est/14');
  });
});

describe('the chapter API carries the commentary', () => {
  test('/api/chapter?book=1&chapter=1&lang=nb', async () => {
    const res = await app.request('http://x/api/chapter?book=1&chapter=1&lang=nb');
    const body = (await res.json()) as { commentary?: { work: { id: string }; language: string; sections: { paragraphs: string[]; sourceParagraphs: string[] | null }[] }[] };
    expect(res.status).toBe(200);
    const mhc = body.commentary?.find((c) => c.work.id === 'mhc');
    expect(mhc?.language).toBe('nb');
    expect(mhc?.sections[0]?.paragraphs.length).toBeGreaterThan(0);
    expect(mhc?.sections[0]?.sourceParagraphs?.length).toBe(mhc?.sections[0]?.paragraphs.length);
  });
});

describe('Innstillinger: one switch per commentary work (#286)', () => {
  test('listed from the works the site has, under the title in the reader’s language; the single switch is gone', async () => {
    const page = await html('/nb/innstillinger');
    const works = (await getSql()`SELECT id FROM commentary_works`) as { id: string }[];
    expect(works.length).toBeGreaterThan(0);
    for (const w of works) expect(page).toContain(`data-setting="commentaries.${w.id}"`);
    expect(page).toContain('Matthew Henrys kommentar til hele Bibelen');
    expect(page).not.toContain('data-setting="showCommentary"');
  });
});

describe('the commentary search', () => {
  test("every word must match, in the reader's language, capped by the limit", async () => {
    const hits = await searchCommentary('god light', 'en', 3);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.length).toBeLessThanOrEqual(3);
    for (const h of hits) expect(h.snippet.toLowerCase()).toContain('god');
    expect(hits[0]?.workTitle).toContain('Matthew Henry');
  });

  test('a hit in the preface opens the book introduction, not «Vers 1–2» (#286)', async () => {
    const hits = await searchCommentary('religionen ene nyttige', 'nb');
    const genesis = hits.find((h) => h.bookId === 1 && h.chapter === 1);
    expect(genesis?.part).toBe('book');
    const page = await html('/nb/sok?q=religionen%20ene%20nyttige');
    expect(page).toContain('/nb/1mos/1#cm-mhc-book');
    expect(page).toMatch(/data-search-type="commentary"[^>]* data-works="mhc"/);
    expect(page).toMatch(/class="sr-row sr-other"[^>]* data-commentary-work="mhc"/);
  });

  test('a quote in the query is a word, not SQL', async () => {
    expect(await searchCommentary("o'neil' OR 1=1 --", 'en')).toEqual([]);
  });
});
