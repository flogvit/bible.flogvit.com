// The pictures of the stories, and of the days, the events, the prophecies, the parallels,
// the lives and the important words: each has a scene and the verse it shows, the page of a
// story has both in its band, and the words stay off the motif. How a scene is written: docs/claude/historiebilder.md.
// That everything in free-bible has one is asked in scripts/check-drawings.ts: what is new is
// shown without, and must not stop anything.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { getReadingTextsWithSlots, initBooks } from '../src/lib/bible.ts';
import { churchDayOn, pictureOf } from '../src/lib/church-year.ts';
import { chapterPicture, drawn, pictureSvg } from '../src/lib/chapter-pictures.ts';
import { PAGE_BOOK } from '../src/lib/covers.ts';
import { DICTIONARIES } from '../src/lib/dictionaries.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { lifePictures } from '../src/lib/life-pictures.ts';
import { scene, sceneLine, sceneLines, sceneParts, scenePicture, sceneSvg, sceneVerse, storyLines, storyPicture, type Node, type SceneKind } from '../src/lib/story-pictures.ts';
import { KNOWN_STORIES, STORY_PARTS, storyRows } from '../src/lib/study-lists.ts';
import { verseCounts } from '../src/lib/verse-counts.ts';
import { verseRefLabel } from '../src/lib/verse-ref-label.ts';
import { titleLength } from '../src/views/cover.tsx';
import { sceneBand, ScenePicture, storyBand, StoryPicture } from '../src/views/story.tsx';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer, withRootSize } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const app = createApp();
const html = async (path: string) => {
  const res = await app.request(path);
  expect(`${path} ${res.status}`).toBe(`${path} 200`);
  return res.text();
};
const slugs = Object.keys(storyLines);
const pictures = (Object.keys(sceneLines) as SceneKind[]).flatMap((kind) => Object.keys(sceneLines[kind]).map((id) => ({ kind, id, name: `${kind}/${id}` })));
/** Those with a line of their own. The others have the picture of a story, or of another of these. */
const own = pictures.filter(({ kind, id }) => !sceneLines[kind][id]!.startsWith('='));
const all = (nodes: Node[]): Node[] => nodes.flatMap((node) => [node, ...all(node.inside ?? [])]);

beforeAll(initBooks);

describe('the pictures', () => {
  test('every line can be read, and says what is wrong when it cannot', () => {
    expect(slugs.length).toBeGreaterThan(1300);
    expect(pictures.length - slugs.length).toBeGreaterThan(1300);
    const wrong = pictures.flatMap(({ kind, id, name }) => {
      try {
        // On the road the book came a picture can be of one thing: the scrap of John, or two scrolls of silver.
        return scene(sceneLine(kind, id)).parts.length > (kind === 'road' ? 0 : 1) ? [] : [`${name}: nothing in it`];
      } catch (error) {
        return [`${name}: ${(error as Error).message}`];
      }
    });
    expect(wrong).toEqual([]);
    for (const [line, says] of [
      ['1.1.1|day /hills nobody.stand@80', '«nobody.stand@80» is not a part, a person or a thing'],
      ['1.1.1|day /nowhere noah.stand', '«/nowhere» is not a place'],
      ['1.1.1|noah.fly@80', '«noah.fly@80» has no pose fly'],
      ['1.1.1|noah.stand+staff@80', '«noah.stand+staff@80» stand has no hand for staff'],
      ['1.1.1|noah.point+spoon@80', '«noah.point+spoon@80» has nothing to hold called spoon'],
      ['1.1.1|noah.stand:tartan@80', '«noah.stand:tartan@80» does not know tartan'],
      ['1.1.1|noah.stand@80@90', '«noah.stand@80@90» cannot be read'],
    ] as const) expect(() => scene(line), line).toThrow(says);
  });

  test('no two are the same', () => {
    const first = new Map<string, string>();
    const twice = own.flatMap(({ kind, id, name }) => {
      const words = sceneLines[kind][id]!.split('|')[1]!;
      const other = first.get(words);
      first.set(words, name);
      return other ? [`${name} is ${other}`] : [];
    });
    expect(twice).toEqual([]);
  });

  test('the verse is in the Bible', () => {
    const wrong = own.filter(({ kind, id }) => {
      const [book, chapter, verse, end = verse] = scenePicture(kind, id)!.verse;
      // Susanna is not in our Bible, and an important word is in many verses: the picture has the colour of the book, and no verse.
      // What is on the road the book came happened after the Bible, or has its verse on the stop (book-road.test.ts).
      if (kind === 'words' || kind === 'road' || id === 'susanna-frikjennes-av-daniel') return chapter !== undefined || !verseCounts[book];
      return !(verse >= 1 && verse <= end && end <= (verseCounts[book]?.[chapter - 1] ?? 0));
    });
    expect(wrong.map(({ name }) => name)).toEqual([]);
  });

  test('every part is drawn, and has only colours and a clock that the site gives', async () => {
    const nodes = own.flatMap(({ kind, id }) => all(scenePicture(kind, id)!.parts));
    const parts = nodes.filter((node) => node.id);
    const missing = parts.filter((node) => !(node.file ? drawn().has(node.id!) : sceneParts().get(node.id!)));
    expect([...new Set(missing.map((node) => node.id))]).toEqual([]);
    const css = (await Promise.all(['covers', 'people', 'scenes', 'live'].map((name) => Bun.file(`public/css/${name}.css`).text()))).join('\n');
    const known = new Set(css.match(/--[\w-]+(?=\s*:)/g));
    // `--nt` is how dark a night is; only the gold books say it, and the drawing has the rest.
    const asked = new Set([...sceneParts().values()].flatMap((svg) => svg.match(/(?<=var\()--[\w-]+(?=\))/g) ?? []));
    expect([...asked].filter((name) => !known.has(name))).toEqual([]);
    const classes = new Set(css.match(/(?<=\.)[\w-]+/g));
    const worn = new Set(nodes.flatMap((node) => node.cls?.split(' ') ?? []));
    expect([...worn].filter((name) => !classes.has(name))).toEqual([]);
  });

  test('something moves in every one', () => {
    const still = own.filter(({ kind, id }) => !/class="[^"]*sc-[abc]|var\(--(?:sway|lean|shake|glow2?|out|turn),0\)/.test(sceneSvg(scenePicture(kind, id)!.parts)));
    expect(still.map(({ name }) => name)).toEqual([]);
  });

  test('a story that is newer than the pictures, or has a mistake in its line, takes no page down', () => {
    storyLines['with-a-mistake'] = '7.4.4|day /hills nobody.stand@80';
    Object.assign(sceneLines.events, { lost: '=not-drawn-yet', astray: '=nowhere/pentecost', 'round-and-round': '=events/round-and-round' });
    try {
      for (const id of ['not-drawn-yet', 'lost', 'astray', 'round-and-round', 'constructor']) {
        expect(sceneBand('events', id, 7), id).toEqual({ book: 7 });
        expect(String(ScenePicture({ kind: 'events', id, book: 7 })), id).toContain('#cover-7"');
      }
      expect(String(ScenePicture({ kind: 'words', id: 'not-drawn-yet' }))).toContain(`#cover-${PAGE_BOOK.words}"`);
      for (const slug of ['not-drawn-yet', 'with-a-mistake', 'constructor']) {
        expect(storyPicture(slug), slug).toBeNull();
        expect(storyBand(slug, 7), slug).toEqual({ book: 7 });
        expect(String(StoryPicture({ slug, book: 7 })), slug).toContain('#cover-7"');
        expect(String(StoryPicture({ slug, book: 7, ids: ['debora', 'barak'] })), slug).toContain('class="person ');
      }
    } finally {
      delete storyLines['with-a-mistake'];
      for (const id of ['lost', 'astray', 'round-and-round']) delete sceneLines.events[id];
    }
  });
});

describe('on the pages', () => {
  const TILE = /<a href="\/nb\/historier\/([^"]+)">(.*?)<\/a>/gs;

  test('every story has its own picture in the list of its part, in the colour of the verse', async () => {
    const seen: string[] = [];
    const wrong: string[] = [];
    for (const { key } of STORY_PARTS) {
      const page = await html(`/nb/historier/kategori/${key}`);
      for (const [, slug, tile] of page.slice(page.indexOf('story-tiles')).matchAll(TILE)) {
        seen.push(slug!);
        const own = storyPicture(slug!);
        if (own && !tile!.includes(` scene-frame book-${own.verse[0]}${own.night ? ' night' : ''} `)) wrong.push(slug!);
      }
    }
    expect(wrong).toEqual([]);
    expect(seen.length).toBe((await storyRows()).length);
    expect(seen.filter((slug) => storyPicture(slug)).length).toBeGreaterThan(1300);
  });

  test('the known stories and the parts have pictures, and no two of them the same', async () => {
    const page = await html('/nb/historier');
    const shown = [...KNOWN_STORIES, ...STORY_PARTS.map((part) => part.picture)];
    expect(new Set(shown).size).toBe(shown.length);
    expect(shown.filter((slug) => !storyPicture(slug))).toEqual([]);
    expect(page.match(/scene-frame/g)?.length).toBe(shown.length);
  });

  test('the page of a story has the picture in the band, the colour of the verse and the way to it, in every language', async () => {
    const inBand = sceneSvg(storyPicture('david-og-goliat')!.parts);
    for (const locale of LOCALES) {
      const page = await html(`/${locale}/historier/david-og-goliat`);
      expect(page, locale).toMatch(/<html[^>]* book-9"/);
      const band = page.slice(page.indexOf('<header class="band'), page.indexOf('</header>', page.indexOf('<header class="band')));
      expect(band, locale).toContain(inBand);
      expect(band, locale).toMatch(new RegExp(`<a href="/${locale}/[^"/]+/17#v40-49">[^<]+\\s17[:,.]40.49</a>`));
      expect(band, locale).toContain(DICTIONARIES[locale]['pe.onDrawing']);
    }
    // A night in a gold book has colours of its own, and the words on it are light.
    expect(await html('/nb/historier/jesu-fodsel')).toMatch(/<header class="band[^"]* night/);
    expect(await html('/nb/historier/susanna-frikjennes-av-daniel')).not.toContain('band-drawn');
  });

  test('a day, an event, a prophecy and a parallel have their pictures where they are listed', async () => {
    for (const [path, row] of [['/nb/dager', 'cy-day'], ['/nb/tidslinje/exodus', 'tl-text'], ['/nb/profetier', 'pr-refs'], ['/nb/paralleller', 'pa-row']] as const) {
      const page = await html(path);
      const rows = page.split(`class="${row}"`).length - 1;
      expect(rows, path).toBeGreaterThan(40);
      expect([page.match(/ scene-frame /g)?.length, page.match(/class="person-frame (?!scene-frame)/g)], path).toEqual([rows, null]);
    }
  });

  test('the page of a day, of a Sunday without a name and of a parallel has the picture in the band', async () => {
    const readings = await getReadingTextsWithSlots('nb');
    const sundays = (await Promise.all(readings.map(async (r) => ((await churchDayOn(r.date)) ? [] : [r])))).flat();
    // Those of the years to come too: the list goes on by itself at New Year.
    expect(sundays.filter((r) => !scenePicture('readings', pictureOf({ readings: [r] }).id)).map(({ date, name }) => `${date} ${name}`)).toEqual([]);
    const sunday = sundays[0]!;
    for (const [path, kind, id] of [
      ['/nb/dager/julaften', 'days', 'julaften'],
      [`/nb/lesetekster/${sunday.date}`, pictureOf({ readings: [sunday] }).kind, pictureOf({ readings: [sunday] }).id],
      ['/nb/paralleller/last-supper', 'parallels', 'last-supper'],
    ] as const) {
      const { verse: [book], parts, night } = scenePicture(kind, id)!;
      const page = await html(path);
      const band = page.slice(page.indexOf('<header class="band'), page.indexOf('</header>', page.indexOf('<header class="band')));
      expect(page, path).toContain(`class="in-book book-${book}"`);
      expect(band, path).toContain(sceneSvg(parts));
      expect(band.includes(' night"'), path).toBe(night);
      expect(band, path).toContain('class="band-drawn"');
    }
  });

  test('the study panel of a chapter shows what happened there', async () => {
    const page = await html('/nb/matt/26');
    const list = (id: string) => {
      const from = page.indexOf(`data-block-id="${id}"`);
      return page.slice(from, page.indexOf('data-block-id="', from + 20));
    };
    for (const id of ['tidslinje', 'paralleller']) {
      const rows = list(id).match(/class="fl-item"/g)!.length;
      expect([rows > 5, list(id).match(/ scene-frame /g)?.length], id).toEqual([true, rows]);
    }
  });

  test('a life is told in pictures, each of what happened there and none of them twice', async () => {
    for (const person of ['moses', 'david', 'jesus', 'maria-magdalena']) {
      const stops = (await html(`/nb/personer/${person}`)).match(/class="dt-stop"[\s\S]*?class="dt-stop-text"/g)!;
      const scenes = stops.map((stop) => / scene-frame [\s\S]*<\/svg>/.exec(stop)?.[0]);
      expect([stops.length > 5, scenes.includes(undefined), new Set(scenes).size], person).toEqual([true, false, stops.length]);
    }
    const at = (bookId: number, chapter: number, ...verses: number[]) => ({ bookId, chapter, verses });
    const [throne, cross, nowhere, ...raised] = await lifePictures('nobody', [
      // The promise to David is also in what the angel says to Mary, and is not a picture of her.
      { verses: [at(10, 7, 12, 13, 16), at(42, 1, 32, 33)] },
      // The Gospels tell the same: this one is drawn from Matthew.
      { verses: [at(43, 19, 25, 26, 27)] },
      { verses: [at(13, 26, 11)] },
      // Two events in one story: the one it is drawn from has the picture.
      { verses: [at(43, 11, 1, 3)] },
      { verses: [at(43, 11, 39, 43, 44)] },
    ]);
    expect(sceneVerse(sceneLines[throne!.kind][throne!.id]!)[0]).toBe(10);
    expect(cross).toEqual({ kind: 'stories', id: 'korsfestelsen' });
    expect(nowhere).toBeUndefined();
    expect(raised[1]).toEqual({ kind: 'stories', id: 'oppvekkelsen-av-lasarus' });
    expect(raised[0]).not.toEqual(raised[1]);
    // Two pictures tell of the same verses: each man has the one he is in.
    const inHazor = [{ verses: [at(7, 4, 2, 3)] }];
    expect(await lifePictures('jabin', inHazor)).toEqual([{ kind: 'moments', id: 'under-king-jabin' }]);
    expect(await lifePictures('sisera', inHazor)).toEqual([{ kind: 'moments', id: 'nine-hundred-chariots' }]);
    // Where nothing is drawn: the things of the chapter, and the cover for the chapter the cover is drawn from.
    const none = (chapter: number) => String(ScenePicture({ kind: 'stories', id: '', book: 10, chapter }));
    expect(none(17)).toContain(pictureSvg(chapterPicture(10, 17)!));
    expect([chapterPicture(10, 12), none(12).includes('#cover-10"')]).toEqual([null, true]);
  });

  test('the files with the parts are asked for where there are many, not where there is one or the list is closed', async () => {
    const asks = (page: string) => / href="\/img\/scenes\.svg/.test(page);
    for (const path of ['/nb/historier', '/nb/historier/kategori/dommerne', '/nb/historier?q=nikodemus', '/nb/sok?q=nikodemus&slag=stories']) expect(asks(await html(path)), path).toBe(true);
    const story = await html('/nb/historier/david-og-goliat');
    expect(asks(story)).toBe(false);
    expect(story.match(/scene-frame/g)?.length, 'the one before and the one after').toBe(2);
    for (const path of ['/nb/1mos/22', '/nb/tidslinje']) {
      const page = await html(path);
      expect(page, path).toMatch(/ data-href="\/img\/scenes\.svg/);
      expect(asks(page), path).toBe(false);
    }
  });
});

describe('in the browser', () => {
  let server: ReturnType<typeof Bun.serve>;
  let chrome: Chrome;
  let page: Page;
  beforeAll(async () => {
    server = startServer({ idleTimeout: 60, fetch: withRootSize(app.fetch) });
    chrome = await Chrome.launch();
    page = await chrome.open('about:blank');
  }, 60_000);
  afterAll(async () => {
    await page?.close();
    await chrome?.close();
    server?.stop(true);
  }, 30_000);
  const go = (path: string) => page.navigate(`${server.url.origin}${path}`);

  test('a chapter has the pictures when the reader opens the list, and the files are not fetched before', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await go('/nb/matt/13');
    const seen = await page.evaluate(async () => {
      const fetched = () => performance.getEntriesByType('resource').some((r) => r.name.includes('/img/scenes.svg'));
      const wait = async (done: () => boolean) => { for (let i = 0; i < 100 && !done(); i++) await new Promise((r) => setTimeout(r, 50)); };
      const list = document.querySelector<HTMLDetailsElement>('[data-block-id="historier"]')!;
      const drawn = () => [...list.querySelectorAll('.scene')].filter((svg) => [...svg.querySelectorAll<SVGUseElement>('use')].every((use) => use.getBBox().width > 0)).length;
      const before = [fetched(), drawn()];
      document.querySelector<HTMLElement>('#rd-study')!.showPopover();
      list.open = true;
      const all = list.querySelectorAll('.rd-list li').length;
      await wait(() => drawn() === all);
      return { before, after: [fetched(), drawn() === all, all > 3] };
    });
    expect(seen).toEqual({ before: [false, 0], after: [true, true, true] });
  });

  test('a row that opens shows its picture large: the name stays where it is, and the words stand clear', async () => {
    for (const [width, size, path] of [[390, 16, '/nb/tidslinje/exodus'], [320, 24, '/nb/profetier'], [1280, 16, '/nb/profetier'], [1280, 16, '/nb/tidslinje/exodus']] as const) {
      await page.setViewport({ width, height: 844, mobile: width < 1000 });
      await go(`${path}?root=${size}px`);
      const seen = await page.evaluate(() => {
        const row = [...document.querySelectorAll<HTMLDetailsElement>('.fl-expand')].find((r) => r.offsetHeight > 0)!;
        const [picture, name] = ['.person-frame', '.fl-row-name'].map((s) => row.querySelector<HTMLElement>(s)!) as [HTMLElement, HTMLElement];
        const words = (el: Element) => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect(); };
        const box = () => ({ picture: picture.getBoundingClientRect(), name: words(name) });
        const apart = (a: DOMRect, b: DOMRect) => a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
        const closed = box();
        const clear = [...document.querySelectorAll('.fl-expand:not([open])')].filter((r) => (r as HTMLElement).offsetHeight > 0)
          .every((r) => { const p = r.querySelector('.person-frame')!.getBoundingClientRect(); return [...r.querySelectorAll('.fl-row-name, .fl-row-line')].every((el) => apart(p, words(el))); });
        row.open = true;
        const open = box();
        return {
          clear,
          clearWhenOpen: [...row.querySelectorAll('.fl-row-name, .fl-row-line, .fl-expand-body > *')].every((el) => apart(open.picture, words(el))),
          larger: open.picture.width / closed.picture.width > 3,
          inside: open.picture.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth,
          // The name does not go up and away from the finger that pressed it.
          down: Math.round(open.name.top - closed.name.top),
        };
      });
      expect({ ...seen, down: Math.abs(seen.down) < 100 }, `${path} ${width} px ${size} px`).toEqual({ clear: true, clearWhenOpen: true, larger: true, inside: true, down: true });
    }
  });

  test('the picture the reader has stopped at in a list plays, and only that (live.js puts the class on it)', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await go('/nb/historier/kategori/jesu-lignelser');
    const playing = await page.evaluate(() => {
      document.querySelectorAll('[data-live-list] .person-frame')[2]!.classList.add('is-near');
      return [...document.querySelectorAll('[data-live-list] .scene')].map((svg) => svg.getAnimations().length).slice(0, 5);
    });
    expect(playing).toEqual([0, 0, 1, 0, 0]);
  });

  test('each picture is a layer of its own: Safari would paint every part of it again at each step of a scroll', async () => {
    await page.setViewport({ width: 390, height: 844 });
    for (const path of ['/nb/historier/kategori/jesu-lignelser', '/nb/temaer', '/nb/dager', '/nb/profetier']) {
      await go(path);
      const layers = await page.evaluate(() => [...document.querySelectorAll('[data-live-list] .person-frame')].map((frame) => getComputedStyle(frame).willChange));
      expect(layers.length, path).toBeGreaterThan(20);
      expect(new Set(layers), path).toEqual(new Set(['transform']));
    }
  });

  /** The longest titles in each language, and those with the longest words, put in the band of one page: a page load each would say the same. */
  let titles: { lang: string; title: string; len: number; from: string }[];
  beforeAll(async () => {
    const pages = await Promise.all((['nb', 'en'] as const).map(async (lang) => {
      const page = await Promise.all(STORY_PARTS.map(async ({ key }) => (await app.request(`/${lang}/historier/kategori/${key}`)).text()));
      return page.flatMap((text) => [...text.matchAll(/<a href="\/\w+\/historier\/([^"]+)">.*?<b>([^<]+)<\/b>/gs)].map(([, slug, title]) => ({ slug: slug!, title: title!.replaceAll('&#39;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&') })));
    }));
    const longestWord = (title: string) => Math.max(...title.split(/[\s-]+/).map((word) => word.length));
    titles = LOCALES.flatMap((lang) => {
      const stories = pages[['nb', 'nn'].includes(lang) ? 0 : 1]!.filter(({ slug }) => storyPicture(slug)?.verse[1]);
      const long = [...stories].sort((a, b) => b.title.length - a.title.length).slice(0, 80);
      const wide = [...stories].sort((a, b) => longestWord(b.title) - longestWord(a.title)).slice(0, 40);
      return [...new Set([...long, ...wide])].map(({ slug, title }) => ({ lang, title, len: titleLength(title), from: `${DICTIONARIES[lang]['pe.onDrawing']} ${verseRefLabel(...storyPicture(slug)!.verse, lang)}` }));
    });
  });

  for (const [width, size] of [[320, 16], [320, 24], [390, 16], [768, 16], [1100, 16], [1440, 16], [1440, 24], [1920, 16]] as const) {
    test(`${width} px, text of ${size} px: the title stands clear of the motif and of the way to the verse`, async () => {
      expect(titles.length).toBeGreaterThan(800);
      await page.setViewport({ width, height: 844, mobile: width < 1000 });
      await go(`/nb/historier/david-og-goliat?root=${size}px`);
      const wrong = await page.evaluate((all: typeof titles) => {
        const band = document.querySelector<HTMLElement>('.band')!;
        const [h1, art, back, way] = ['h1', '.band-art', '.band-back', '.band-drawn a'].map((s) => band.querySelector<HTMLElement>(s)!) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement];
        const sub = band.querySelector<HTMLElement>('.band-in > p:not(.band-drawn)')!;
        const { paddingTop, paddingLeft } = getComputedStyle(art);
        const clear = parseFloat(getComputedStyle(art).getPropertyValue('--clear'));
        const beside = getComputedStyle(h1.parentElement!).display === 'block';
        const words = (el: HTMLElement) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          return range.getBoundingClientRect();
        };
        const out: string[] = [];
        for (const { lang, title, len, from } of all) {
          document.documentElement.lang = lang;
          band.dataset.len = String(len);
          h1.textContent = title;
          way.textContent = from;
          const [t, u, b, w, a] = [words(h1), words(sub), words(back), way.getBoundingClientRect(), art.getBoundingClientRect()];
          const say = (what: string) => out.push(`${lang} «${title}» ${what}`);
          if (document.documentElement.scrollWidth > innerWidth || t.right > innerWidth || w.right > innerWidth) say('is wider than the screen');
          // The drawing begins inside its own box: above the motif on a phone, before it on a wide screen.
          if (beside ? Math.max(t.right, u.right) > a.left + parseFloat(paddingLeft) : u.bottom > a.top + parseFloat(paddingTop)) say('is on the motif');
          // The sky is lighter than the cloth, and begins below the last line: only its descenders reach it.
          if (!beside && u.bottom - 5 > a.top + clear) say('has its reference on the sky');
          if (w.top < t.bottom && w.bottom > t.top + 4) say('is on the way to the verse');
          if (w.left < b.right && w.top < b.bottom && w.bottom > b.top) say('has the way to the verse on the way back');
        }
        return out;
      }, titles);
      expect(wrong).toEqual([]);
    });
  }
});
