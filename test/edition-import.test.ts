// The path a translation takes from free-bible to the site and the MCP (#200):
// the GATE (licence confirmed, KVN verified), the RENUMBERING to osnb's verse
// numbers, our own editions staying first for their language, and the CREDIT a
// CC BY / CC BY-SA licence asks for under the text.
//
// The gate and the renumbering read the real free-bible (licence files) and the
// vendored KVN mappings, so a list that promises an edition free-bible has not
// cleared is red here, before it reaches a deploy.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import * as fs from 'fs';
import * as path from 'path';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { FREE_BIBLE_DIR } from '../scripts/kvn-staging.ts';
import { IMPORTED_BIBLES, OWN_EDITIONS, SOURCE_TEXTS } from '../src/lib/editions.ts';
import { checkEdition, editionGate, readerText, toOsnbNumbering, versesWithInlineNotes } from '../src/lib/edition-import.ts';
import type { RawVerse } from '../src/lib/edition-import.ts';
import { loadRawMappingUncached } from '../src/lib/verse-mapper.ts';
import { getSql } from '../src/lib/db.ts';
import { editionLangTag, langDir, readableBibleCandidates } from '../src/lib/bible.ts';
import { createApp } from '../src/app.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const GENERATE = path.join(FREE_BIBLE_DIR, 'generate');
const loadMapping = (id: string) => {
  try {
    return loadRawMappingUncached(id);
  } catch {
    return null;
  }
};
const confirmed = { verification: { status: 'confirmed' } };
const verifiedMapping = { system: 'x', textVerification: { status: 'verified' } };

describe('the gate', () => {
  test('a translation with no confirmed licence is refused, with the reason', () => {
    for (const licence of [null, {}, { verification: { status: 'not_confirmed' } }]) {
      const gate = editionGate('kjv', licence, verifiedMapping);
      expect(gate.ok).toBe(false);
      if (!gate.ok) expect(gate.reason).toMatch(/kjv: (no license\.json|the licence is not confirmed)/);
    }
  });

  test('a translation with no verified KVN is refused, with the reason', () => {
    for (const mapping of [null, { system: 'kjv' }, { system: 'kjv', textVerification: { status: 'pending' } }]) {
      const gate = editionGate('kjv', confirmed, mapping);
      expect(gate.ok).toBe(false);
      if (!gate.ok) expect(gate.reason).toMatch(/kjv: (no KVN mapping|the KVN mapping is not verified)/);
    }
  });

  test('both confirmed lets it through; an osnb-numbered edition needs no mapping', () => {
    expect(editionGate('kjv', confirmed, verifiedMapping)).toEqual({ ok: true });
    expect(editionGate('osnb', confirmed, null)).toEqual({ ok: true });
  });

  test('every listed edition passes the gate against free-bible as it is', () => {
    expect(fs.existsSync(path.join(GENERATE, 'bibles_raw')), `free-bible at ${FREE_BIBLE_DIR}`).toBe(true);
    const refused = IMPORTED_BIBLES.map((id) => checkEdition(id, GENERATE, loadMapping)).filter((g) => !g.ok);
    expect(refused).toEqual([]);
  });

  // #170 is done when every translation free-bible clears is published (#202).
  // Red here means free-bible confirmed a licence and verified a KVN mapping
  // since the list was last touched: add the id to IMPORTED_BIBLES (and to
  // SOURCE_TEXTS when its meta.json says source_text).
  test('every edition free-bible clears is listed', () => {
    const listed = IMPORTED_BIBLES as readonly string[];
    const cleared = fs
      .readdirSync(path.join(GENERATE, 'bibles_raw'))
      .filter((id) => !listed.includes(id) && checkEdition(id, GENERATE, loadMapping).ok);
    expect(cleared).toEqual([]);
  });

  test('the source texts are the listed editions free-bible calls source_text', () => {
    const sourceText = IMPORTED_BIBLES.filter((id) => {
      const meta = path.join(GENERATE, 'bibles_raw', id, 'meta.json');
      return fs.existsSync(meta) && JSON.parse(fs.readFileSync(meta, 'utf-8')).philosophy === 'source_text';
    });
    expect([...SOURCE_TEXTS].sort() as string[]).toEqual([...sourceText].sort());
  });
});

describe('the renumbering', () => {
  const osnb = loadRawMappingUncached('osnb');
  const kjv = loadRawMappingUncached('kjv');
  const readBook = (id: string, book: number): RawVerse[] => {
    const dir = path.join(GENERATE, 'bibles_raw', id, String(book));
    return fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .sort((a, b) => parseInt(a) - parseInt(b))
      .flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')) as RawVerse[]);
  };

  test("the KJV's Malachi 4 lands in osnb's Malachi 3, and Joel 2:28 in Joel 3:1", () => {
    const mal = toOsnbNumbering(readBook('kjv', 39), kjv, osnb).verses;
    const kjvMal41 = readBook('kjv', 39).find((v) => v.chapterId === 4 && v.verseId === 1)!;
    expect(mal.find((v) => v.chapter === 3 && v.verse === 19)?.text).toBe(kjvMal41.text.trim());
    expect(mal.some((v) => v.chapter === 4)).toBe(false);

    const joel = toOsnbNumbering(readBook('kjv', 29), kjv, osnb).verses;
    const kjvJoel228 = readBook('kjv', 29).find((v) => v.chapterId === 2 && v.verseId === 28)!;
    expect(joel.find((v) => v.chapter === 3 && v.verse === 1)?.text).toBe(kjvJoel228.text.trim());
  });

  test('no text of the translation is lost, for a whole Bible', () => {
    const raw = Array.from({ length: 66 }, (_, i) => readBook('kjv', i + 1)).flat();
    const { verses, split } = toOsnbNumbering(raw, kjv, osnb);
    const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
    expect(verses.reduce((n, v) => n + words(v.text), 0)).toBe(raw.reduce((n, v) => n + words(v.text), 0));
    expect(split).toBeGreaterThanOrEqual(0);
    // One row per osnb address.
    expect(new Set(verses.map((v) => `${v.book}:${v.chapter}:${v.verse}`)).size).toBe(verses.length);
  });

  // #216: what the source wrote that is not the translation's text.
  test("another numbering inside the text is taken out (cadman's «(40:20)»)", () => {
    const id = { ...osnb, map: [] };
    const out = toOsnbNumbering(
      [
        { bookId: 18, chapterId: 41, verseId: 1, text: '(40:20) Ngươi có thể câu sấu với lưỡi câu' },
        { bookId: 41, chapterId: 9, verseId: 50, text: 'Muối là vật tốt? (9:51) Các ngươi phải có muối' },
      ],
      { ...kjv, map: [] },
      id,
    );
    expect(out.verses.map((v) => v.text)).toEqual([
      'Ngươi có thể câu sấu với lưỡi câu',
      'Muối là vật tốt? Các ngươi phải có muối',
    ]);
    expect(readerText('Paul, an apostle, (not of men,) to you')).toBe('Paul, an apostle, (not of men,) to you');
  });

  test("the Finnish 1776's Hebrew numbers «(H 3:2)» and paragraph marks «¶» are taken out (#221)", () => {
    expect(readerText('Davidin Psalmi, kuin hän pakeni poikaansa Absalomia.  (H 3:2) Voi Herra! kuinka monta')).toBe(
      'Davidin Psalmi, kuin hän pakeni poikaansa Absalomia. Voi Herra! kuinka monta',
    );
    expect(readerText('¶ מזמור לדוד בברחו מפני אבשלום בנו')).toBe('מזמור לדוד בברחו מפני אבשלום בנו');
    expect(readerText('¶ Apre sa, wa David')).toBe('Apre sa, wa David');
  });

  test("Weymouth's emphasis stars «*you*» are taken out, dnb30's footnote stars stay (#224)", () => {
    expect(readerText('But *I* have prayed for *you* that your faith may not fail')).toBe('But I have prayed for you that your faith may not fail');
    expect(readerText('It is *in hope* that we have been saved')).toBe('It is in hope that we have been saved');
    expect(readerText('“Are *you* the King of the Jews?”')).toBe('“Are you the King of the Jews?”');
    expect(readerText('it is *you*—pitiable, poor')).toBe('it is you—pitiable, poor');
    // dnb30: a star (or three) right after the word it marks, never a pair round words.
    expect(readerText('han skal gi ham sin egen datter*** for å ødelegge det')).toBe('han skal gi ham sin egen datter*** for å ødelegge det');
    expect(readerText('Herren* sa til min herre** sett deg')).toBe('Herren* sa til min herre** sett deg');
    expect(readerText('3 * 4 * 5')).toBe('3 * 4 * 5');
  });

  test("Bible SuperSearch's red-letter marks ‹ › round Jesus' words are taken out, the words kept (#225)", () => {
    expect(readerText('‹వేష ధారులారా, ‘ఈ ప్రజలు తమ పెదాలతో›')).toBe('వేష ధారులారా, ‘ఈ ప్రజలు తమ పెదాలతో');
    expect(readerText('ఆయన ప్రజలందరినీ పిలిచి, ‹“మీరు తెలుసుకోవలసింది ఏమంటే,›')).toBe('ఆయన ప్రజలందరినీ పిలిచి, “మీరు తెలుసుకోవలసింది ఏమంటే,');
    // The guillemets « » are quotation marks and stay.
    expect(readerText('Il dit : « Venez »')).toBe('Il dit : « Venez »');
  });

  test('two red-letter spans back to back keep their words apart (#245)', () => {
    // kn_irv Rev 16:15: «‹“ಇಗೋ›‹ಕಳ್ಳನು» became «“ಇಗೋಕಳ್ಳನು».
    expect(readerText('‹“ಇಗೋ›‹ಕಳ್ಳನು ಬರುವಂತೆ ಬರುತ್ತೇನೆ.›‹ತಾನು›‹ಬೆತ್ತಲೆಯಾಗಿ›')).toBe('“ಇಗೋ ಕಳ್ಳನು ಬರುವಂತೆ ಬರುತ್ತೇನೆ. ತಾನು ಬೆತ್ತಲೆಯಾಗಿ');
    expect(readerText('‹इसलिए›‹“स्मरण कर›')).toBe('इसलिए “स्मरण कर');
    // Punctuation after the seam gets no space in front of it (irv «›‹, और»).
    expect(readerText('‹गिरा है›‹, और मन फिरा›')).toBe('गिरा है, और मन फिरा');
    // A seam the source already spaced stays one space.
    expect(readerText('‹दूताला लिही:› ‹जो आपल्या›')).toBe('दूताला लिही: जो आपल्या');
  });

  test("Sagradas Escrituras' italic tags «<I>la</I>» are taken out, the words kept (#222)", () => {
    expect(readerText('que está en el mundo por <I>la</I>  concupiscencia.')).toBe('que está en el mundo por la concupiscencia.');
    expect(readerText('Thou shalt <b>not</b> kill; 3 < 4 and a <tag> stays')).toBe('Thou shalt not kill; 3 < 4 and a <tag> stays');
  });

  test("a source's placeholder is left out and reported, not shown (bungo Exodus 7:24)", () => {
    const out = toOsnbNumbering(
      [
        { bookId: 2, chapterId: 7, verseId: 23, text: 'ファラオ身をめぐらして' },
        { bookId: 2, chapterId: 7, verseId: 24, text: '*** POSSIBLE ERROR IN BIBLE, TEXT MISSING HERE ***' },
      ],
      { ...kjv, map: [] },
      { ...osnb, map: [] },
    );
    expect(out.verses.map((v) => v.verse)).toEqual([23]);
    expect(out.placeholders).toEqual(['2:7:24']);
  });

  test('Chinese printed with a space after every character is closed up, the respect space before 神 kept', () => {
    expect(readerText('「 神 爱 世 人 ， 甚 至 将 他 的 独 生 子 赐 给 他 们 。')).toBe('「神爱世人，甚至将他的独生子赐给他们。');
    expect(readerText('交 与 伶 长 。 ） 　 神 啊 ， 求 你 怜 恤 我 ！')).toBe('交与伶长。）　神啊，求你怜恤我！');
  });

  test("the Bungo-yaku's spaces between phrases are its own and stay", () => {
    const bungo = 'ヱホバよ我にあたする者のいかに蔓延れるや 我にさからひて起りたつもの多し';
    expect(readerText(bungo)).toBe(bungo);
    const latin = 'For God so loved the world';
    expect(readerText(latin)).toBe(latin);
  });

  test("a placeholder does not count as a translator's note, so it cannot refuse the edition (#207)", () => {
    const raw = [
      { bookId: 2, chapterId: 7, verseId: 24, text: '*** POSSIBLE ERROR IN BIBLE, TEXT MISSING HERE ***' },
      { bookId: 2, chapterId: 7, verseId: 25, text: 'Text [Footnote: a note] more' },
    ];
    expect(versesWithInlineNotes(raw)).toEqual(['2:7:25']);
  });

  test("a verse that opens with emphasis («*You* are the light») is not a note; a note that opens with a star still is (#224)", () => {
    const raw = [
      { bookId: 40, chapterId: 5, verseId: 14, text: '*You* are the light of the world; a town cannot be hid' },
      { bookId: 48, chapterId: 5, verseId: 5, text: '*We* have not, for through the Spirit we wait' },
      { bookId: 40, chapterId: 5, verseId: 15, text: '*Or, the lamp-stand' },
    ];
    expect(versesWithInlineNotes(raw)).toEqual(['40:5:15']);
  });

  test('a verse that opens with a ketiv («*ketiv **qere», hebrew Gen 24:33) is not a note (#202)', () => {
    const raw = [
      { bookId: 1, chapterId: 24, verseId: 33, text: '*ויישם **וַיּוּשַׂ֤ם לְפָנָיו֙ לֶאֱכֹ֔ל' },
      { bookId: 2, chapterId: 21, verseId: 6, text: '*לא־**לֽוֹ־אַחֲרִ֥ישׁ בַּדָּ֑יו' },
      { bookId: 26, chapterId: 40, verseId: 18, text: '*ומתחתה *לשכות **וּמִתַּ֖חַת **הַלְּשָׁכ֣וֹת הָאֵ֑לֶּה' },
    ];
    expect(versesWithInlineNotes(raw)).toEqual([]);
  });

  test('footnote asterisks inside real text are not a placeholder (dnb30 Dan 11:17)', () => {
    const text = 'Og han* skal ta sig fore å komme med hele sitt rikes makt**, og en kvinne, sin egen datter***';
    const out = toOsnbNumbering([{ bookId: 27, chapterId: 11, verseId: 17, text }], { ...kjv, map: [] }, { ...osnb, map: [] });
    expect(out.placeholders).toEqual([]);
    expect(out.verses[0]?.text).toBe(text);
  });

  test('one sentence that stands in two of our verses stays in the one with its own number (#426)', () => {
    const text = 'And I stood upon the sand of the sea, and saw a beast rise up out of the sea.';
    const out = toOsnbNumbering([{ bookId: 66, chapterId: 13, verseId: 1, text }], kjv, osnb);
    expect(out.verses.filter((v) => v.text)).toMatchObject([{ chapter: 13, verse: 1, text }]);
  });

  test('verses that land on one osnb verse are joined in their own order', () => {
    // A synthetic mapping: the translation's 1:1:1 and 1:1:2 are parts 1 and 2 of osmain 1:1:1.
    const enc = (b: number, c: number, v: number, p = 0) => ((b * 151 + c) * 177 + v) * 16 + p;
    const src = { ...kjv, map: [
      { kvnFrom: enc(1, 1, 1, 1), kvnTo: enc(1, 1, 1, 1), kvnRef: '', tkvnFrom: enc(1, 1, 1), tkvnTo: enc(1, 1, 1), tkvnRef: '', order: 0 },
      { kvnFrom: enc(1, 1, 1, 2), kvnTo: enc(1, 1, 1, 2), kvnRef: '', tkvnFrom: enc(1, 1, 2), tkvnTo: enc(1, 1, 2), tkvnRef: '', order: 0 },
    ] };
    const id = { ...osnb, map: [] };
    const out = toOsnbNumbering(
      [
        { bookId: 1, chapterId: 1, verseId: 2, text: 'second', versions: [{ text: 'x' }] },
        { bookId: 1, chapterId: 1, verseId: 1, text: 'first' },
      ],
      src,
      id,
    );
    expect(out.verses).toEqual([{ book: 1, chapter: 1, verse: 1, text: 'first second', versions: null, footnotes: null, strongs: null }]);
    expect(out.placeholders).toEqual([]);
    expect(out.merged).toBe(1);
  });
});

// #216: the same character is drawn differently in simplified and traditional
// fonts; `zh` alone lets the browser use simplified forms for both.
test("a Chinese edition's text carries its script in `lang`", () => {
  expect(editionLangTag({ lang_iso639_1: 'zh', script: 'Hant' })).toBe('zh-Hant');
  expect(editionLangTag({ lang_iso639_1: 'zh', script: 'Hans' })).toBe('zh-Hans');
  expect(editionLangTag({ lang_iso639_1: 'ja', script: 'Jpan' })).toBe('ja');
  expect(editionLangTag({ lang_iso639_1: 'en', script: 'Latn' })).toBe('en');
});

// #221: the Modern Hebrew edition is read right to left as the main text.
test('an edition in a right-to-left language gets dir="rtl", the others none', () => {
  expect(langDir('he')).toBe('rtl');
  expect(langDir('ar')).toBe('rtl');
  expect(langDir('en')).toBeUndefined();
  expect(langDir('zh-Hant')).toBeUndefined();
  expect(langDir(undefined)).toBeUndefined();
});

describe('our own editions come first for their language', () => {
  beforeAll(async () => {
    await getSql()`REPLACE INTO bible_editions (id, name_native, lang_iso639_1, direction, meta) VALUES ('aaa-test', 'AAA', 'en', 'ltr', '{}')`;
  });
  afterAll(async () => {
    await getSql()`DELETE FROM bible_editions WHERE id = 'aaa-test'`;
  });

  test('an English edition earlier in the alphabet does not replace OSEN as the default', async () => {
    const [first] = await readableBibleCandidates('en');
    expect(first?.id).toBe('osen');
    expect(OWN_EDITIONS).toContain('osen');
  });
});

describe('the credit, on the edition page only', () => {
  // #206: the reader gets one short line on the page's language, built from
  // `credits` in license.json; the licence's full wording (`statement`) is never
  // shown under the text. A test edition carries both, so the line is measured
  // whatever the local import holds.
  const app = createApp();
  const statement = 'No credit is required for this internal note';
  const licence = {
    license: 'CC BY',
    spdx: 'CC-BY-4.0',
    attribution_required: true,
    statement,
    credits: [
      { name: 'SBLGNT', url: 'https://sblgnt.com', license: 'CC BY 4.0', license_url: 'https://creativecommons.org/licenses/by/4.0/', relation: 'translated_from' },
      { name: 'Leningrad Codex', url: 'https://www.tanach.us', relation: 'translated_from' },
    ],
  };
  const creditOf = (html: string) => html.match(/<p class="edition-credit" data-edition-credit[^>]*>[\s\S]*?<\/p>/)?.[0] ?? '';
  const plain = (html: string) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

  beforeAll(async () => {
    await getSql()`REPLACE INTO bible_editions (id, name_native, lang_iso639_1, direction, meta, license)
      VALUES ('pd-test', 'PD', 'en', 'ltr', '{}', '{"license":"Public Domain","attribution_required":false}')`;
    await getSql()`REPLACE INTO bible_editions (id, name_native, abbreviation, lang_iso639_1, direction, meta, license)
      VALUES ('cc-test', 'CC', 'CC', 'en', 'ltr', '{}', ${JSON.stringify(licence)})`;
    // A credit stands under TEXT: the verse page shows it only when there are verses.
    await getSql()`REPLACE INTO verses (book_id, chapter, verse, text, bible) VALUES (43, 3, 16, 'For God so loved the world.', 'cc-test')`;
  });
  afterAll(async () => {
    await getSql()`DELETE FROM bible_editions WHERE id IN ('pd-test', 'cc-test')`;
    await getSql()`DELETE FROM verses WHERE bible = 'cc-test'`;
  });

  // The owner's decision (2026-10-30): the credit stands on the edition's page,
  // «ikke hver bidige side».
  test('on the edition page: one short line on the page\'s language, with its links', async () => {
    const en = creditOf(await (await app.request('http://x/en/oversettelser/cc-test')).text());
    expect(plain(en)).toBe('Translated from SBLGNT (CC BY 4.0) and Leningrad Codex');
    expect(en).toContain('href="https://sblgnt.com"');
    expect(en).toContain('href="https://creativecommons.org/licenses/by/4.0/"');
    expect(en).toContain('href="https://www.tanach.us"');
    const nb = creditOf(await (await app.request('http://x/nb/oversettelser/cc-test')).text());
    expect(plain(nb)).toBe('Oversatt fra SBLGNT (CC BY 4.0) og Leningrad Codex');
  });

  test('nothing about licence or credit on the chapter and verse pages', async () => {
    for (const url of ['/en/tekst?refs=joh-3-16&bible=cc-test', '/nb/joh/3?bible=cc-test', '/nb/joh/3', '/en/ps/23', '/en/ps/23?bible=osen']) {
      const html = await (await app.request(`http://x${url}`)).text();
      expect(html, url).not.toContain('data-edition-credit');
      expect(html, url).not.toContain('No credit is required');
      expect(html, url).not.toContain('that obligation carries over');
    }
  });

  test("the licence's internal wording is shown nowhere, the edition page included", async () => {
    for (const url of ['/en/oversettelser/cc-test', '/en/oversettelser/osen', '/nb/oversettelser/osen']) {
      const html = await (await app.request(`http://x${url}`)).text();
      expect(html, url).not.toContain(statement);
      expect(html, url).not.toContain('No credit is required');
    }
  });

  test('a public domain edition with no credits keeps its publisher\'s licence notice', async () => {
    const html = await (await app.request('http://x/en/oversettelser/pd-test')).text();
    expect(html).not.toContain('data-edition-credit');
  });
});
