// The search finds what people call things (#404): names of passages, words that
// mean the same, sounds and misspellings, and a verse remembered in the words of
// another translation. Without its index it finds what it did before.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { getVerses } from '../src/lib/bible.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { clearContentCache } from '../src/lib/content-cache.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { localeToContentLanguage } from '../src/lib/lang.ts';
import { makeSearchIndex, named, namesOf, remember, searchIndexStamp, thingsLike, useSearchIndex, versesLike } from '../src/lib/search-index.ts';
import { lettersWrong, plainWords, readSearchWords, soundOf, understand } from '../src/lib/search-words.ts';
import { sceneSvg, storyPicture } from '../src/lib/story-pictures.ts';
import { wordList } from '../src/lib/word-list.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();
const languages = LOCALES.map(localeToContentLanguage);

/** The index rests between its readings; here nobody is waiting for the CPU. */
async function make(...which: string[]): Promise<void> {
  useSearchIndex(true, true);
  for (const language of which) await makeSearchIndex(language);
}
beforeAll(async () => {
  await initBooks();
  await make(...languages);
}, 180_000);
afterAll(() => useSearchIndex(false));

const quick = async (q: string, lang = 'nb') =>
  ((await (await app.request(`/api/search/top?q=${encodeURIComponent(q)}&lang=${lang}`)).json()) as { hits: { kind: string; title: string; line: string; url: string }[] }).hits;
const page = async (q: string, more = '', lang = 'nb') => {
  const res = await app.request(`/${lang}/sok?q=${encodeURIComponent(q)}${more}`);
  expect(res.status).toBe(200);
  return (await res.text()).replaceAll('&amp;', '&');
};

describe('a name people use is the first hit', () => {
  test.each([
    ['nb', 'Den bortkomne sønnen', '/luk/15#v11-32'],
    ['nb', 'den bortkomne mynten', '/luk/15#v8-10'],
    ['nb', 'Den fortapte sønn', '/luk/15#v11-32'],
    ['nb', 'fader vaar', '/matt/6#v9-13'],
    ['nb', 'juleevangeliet', '/luk/2#v1-20'],
    ['nb', 'jona og hvalen', '/jona/2'],
    ['nb', 'barmjertig samaritan', '/luk/10#v25-37'],
    ['nn', 'den bortkomne sonen', '/luk/15#v11-32'],
    ['en', 'the lords prayer', '/matt/6#v9-13'],
    ['sv', 'den förlorade sonen', '/luk/15#v11-32'],
    ['fr', "l'enfant prodigue", '/luk/15#v11-32'],
    ['es', 'padre nuestro', '/matt/6#v9-13'],
    ['fi', 'isä meidän', '/matt/6#v9-13'],
    ['de', 'vater unser', '/matt/6#v9-13'],
    ['de', 'verlorener sohn', '/luk/15#v11-32'],
  ])('%s: «%s»', async (lang, q, url) => {
    expect((await quick(q, lang))[0]).toMatchObject({ kind: 'passage', url });
    const html = await page(q, '', lang);
    const card = html.slice(html.indexOf('data-best="passage"'));
    expect(card.slice(0, card.indexOf('</section>'))).toContain(`href="/${lang}${url}"`);
  });

  test('with the picture of the story, which stands in the page itself', async () => {
    for (const [q, slug] of [['jona og hvalen', 'jona-i-fiskens-buk'], ['Israelittene går gjennom Rødehavet', 'israelittene-gar-gjennom-rodehavet']] as const) {
      const html = await page(q);
      expect(html, q).toContain(sceneSvg(storyPicture(slug)!.parts));
    }
    // One picture does not need the file with all the parts.
    expect(await page('jona og hvalen')).not.toMatch(/ href="\/img\/scenes\.svg/);
  });

  test('every passage is found by every name it has, in every language', async () => {
    const lost: string[] = [];
    for (const language of languages) {
      for (const { names, book, chapter } of (await readSearchWords(language)).passages) {
        for (const name of names) {
          const at = named(name, language).filter((k) => k.score > 0.99 && k.at).map((k) => `${k.at!.book}:${k.at!.chapter}`);
          if (!at.includes(`${book}:${chapter}`)) lost.push(`${language}: ${name}`);
        }
      }
    }
    expect(lost).toEqual([]);
  });

  test('a person whatever way the name is spelled', async () => {
    for (const q of ['Sakkeus', 'Zakkeus', 'Zakeus', 'Sakeus']) {
      expect((await quick(q))[0]).toMatchObject({ kind: 'person', url: '/personer/sakkeus' });
    }
    expect((await quick('Nebukadnezar'))[0]!.url).toBe('/personer/nebukadnesar');
    expect((await quick('Nebuchadnezar', 'en'))[0]!.kind).toBe('person');
  });

  test('the person comes before a passage that only mentions the name', async () => {
    expect((await quick('Jesus'))[0]).toMatchObject({ kind: 'person', url: '/personer/jesus' });
  });
});

describe('the verse someone remembers', () => {
  test.each([
    ['nb', 'salige er de som er fattige i ånden', [40, 5, 3]],
    ['nb', 'herren er min hyrde jeg mangler ingenting', [19, 23, 1]],
    ['nb', 'the lord is my shepherd I shall not want', [19, 23, 1]],
    ['nb', 'en ny bud gir jeg dere', [43, 13, 34]],
    ['en', 'ask and it shall be given you', [40, 7, 7]],
    ['de', 'der herr ist mein hirte mir wird nichts mangeln', [19, 23, 1]],
    ['es', 'el señor es mi pastor nada me falta', [19, 23, 1]],
  ])('%s: «%s»', async (lang, q, place) => {
    expect((await remember(q, lang))?.place).toEqual(place as [number, number, number]);
  });

  test('is shown in the reader’s edition, and in the one it was remembered from', async () => {
    const html = await page('the lord is my shepherd I shall not want');
    const card = html.slice(html.indexOf('data-best="recalled"'));
    const text = card.slice(0, card.indexOf('</section>'));
    expect(text).toContain((await getVerses(19, 23, 'osnb')).find((v) => v.verse === 1)!.text.slice(0, 20));
    expect(text).toContain('my shepherd; I shall not want');
  });

  test('words that are not a verse are not made into one', async () => {
    for (const q of ['hvordan bytter jeg passord her inne', 'oppskrift på pannekaker med blåbær', 'gud', 'xqzzy qwrt plok vubb']) {
      expect({ q, hit: await remember(q, 'nb') }).toEqual({ q, hit: null });
    }
  });
});

describe('verses with a word like the one typed', () => {
  test('are shown at once when no verse has the word, and marked', async () => {
    const html = await page('zakkeus');
    expect(html).toContain('<mark>Sakkeus</mark>');
    expect(html).toContain('Ingen vers har «zakkeus»');
  });

  test('are a choice when some have it, and never fewer', async () => {
    const html = await page('bekymring');
    expect(html).toMatch(/ord=lik"[^>]*>Ta med lignende ord: [^<]*bekymre/);
    const like = versesLike('bekymring', 'osnb')!;
    expect(like.words).toContain('bekymret');
    expect(await page('bekymring', '&ord=lik')).toContain('<mark>');
  });

  test('a word that is there is not taken for another', () => {
    expect(versesLike('nåde', 'osnb')!.guess).toBeUndefined();
    expect(versesLike('nåde', 'osnb')!.words).toContain('miskunn');
    expect(versesLike('ånd', 'osnb')!.words).not.toContain('and');
  });

  test('another ending of the word counts, also a shorter one', () => {
    const there = new Map([['profet', 0], ['profeten', 1], ['profeter', 2], ['prosa', 3]]);
    const list = wordList([1], [new Uint32Array([0, 1, 2, 3])], there);
    const [term] = understand('profetens', { endings: ['en', 'er', 'ens'], common: [], same: [], passages: [] }, [list], 'nb');
    expect([...term!.ways.keys()].sort()).toEqual(['profet', 'profeten', 'profeter']);
    expect(term!.guess).toBeUndefined();
  });

  test('a Greek word in our letters is still the Greek word', async () => {
    expect((await quick('agape')).map((h) => h.kind)).toEqual(['greek']);
  });
});

test('stories and persons with another word for it come after those with the word', () => {
  expect(thingsLike('bortkomne sønnen', 'nb').map((k) => k.url)).toContain('/historier/den-fortapte-sonn');
});

test('a phrase is found across a comma', async () => {
  const html = await page('frykt ikke for jeg er med deg');
  expect(html).toContain('<mark>Frykt ikke, for jeg er med deg</mark>');
});

describe('the sound and the spelling', () => {
  test.each([
    ['nb', 'zakkeus', 'sakkeus'], ['nb', 'betlehem', 'bethlehem'], ['nb', 'hvete', 'vete'], ['nb', 'kjærlighet', 'tjærlighet'],
    ['en', 'zacchaeus', 'zakkeus'], ['en', 'pharaoh', 'farao'], ['de', 'zachæus', 'zakeus'], ['fr', 'pharaon', 'faraon'], ['es', 'jehova', 'jeoba'],
  ])('%s: %s sounds like %s', (lang, a, b) => expect(soundOf(a, lang)).toBe(soundOf(b, lang)));

  test('words that sound different stay different', () => {
    for (const [a, b] of [['synd', 'sang'], ['hus', 'mus'], ['tro', 'tre'], ['herre', 'hore']]) expect(soundOf(a!, 'nb')).not.toBe(soundOf(b!, 'nb'));
  });

  test('letters wrong', () => {
    expect(lettersWrong('bergpreken', 'bergpreken', 2)).toBe(0);
    expect(lettersWrong('begrpreken', 'bergpreken', 2)).toBe(1); // changed places
    expect(lettersWrong('bergprken', 'bergpreken', 2)).toBe(1);
    expect(lettersWrong('berg', 'bergpreken', 2)).toBe(3);
  });

  test('å, æ and ø are letters of their own; marks are not', () => {
    expect(plainWords('Ånden, José! «Väg»')).toEqual(['ånden', 'jose', 'væg']);
  });
});

test('a query of the longest length is answered in good time', async () => {
  const unknown = Array.from({ length: 25 }, (_, i) => `qwzxk${String.fromCharCode(97 + i)}v`).join(' ').slice(0, 200);
  const began = performance.now();
  named(unknown, 'nb');
  await remember(unknown, 'nb');
  expect(performance.now() - began).toBeLessThan(8000);
});

// Last: these let go of the index the tests above use.
describe('no search waits for the index', () => {
  test('after an import the old one answers until the new one is made', async () => {
    const before = searchIndexStamp();
    clearContentCache(); // what an import does
    expect(named('fadervår', 'nb')[0]!.url).toBe('/matt/6#v9-13');
    expect(searchIndexStamp()).toBe(before);
    await makeSearchIndex('nb');
    expect(searchIndexStamp()).toBeGreaterThan(before);
    expect(named('fadervår', 'nb')[0]!.url).toBe('/matt/6#v9-13');
  });

  test('while it is made, and where it is not wanted, the search is what it was', async () => {
    useSearchIndex(true);
    expect(named('fadervår', 'nb')).toEqual([]); // begun by the asking, not waited for
    useSearchIndex(false);
    await makeSearchIndex('nb');
    expect(named('fadervår', 'nb')).toEqual([]);
    expect((await quick('fadervår')).filter((h) => h.kind !== 'theme')).toEqual([]);
    expect(await page('zakeus')).not.toContain('data-best');
    expect((await quick('nikodemus'))[0]!.kind).toBe('person');
  });
});

test('a theme is also called what people say when they look for it (#503)', () => {
  const row = { kind: 'theme' as const, id: 'loss', title: '', more: JSON.stringify({ title: 'Loss' }), line: null };
  expect(namesOf({ ...row, aliases: '["my baby died"]' })).toEqual(['Loss', 'my baby died']);
  expect(namesOf({ ...row, aliases: null })).toEqual(['Loss']);
});
