// The pictures of the stories: each has a scene of its own and the verse it shows, the
// page of a story has both in its band, and the words stay off the motif. How a scene is
// written: docs/claude/historiebilder.md. That every story in free-bible has one is asked
// in scripts/check-drawings.ts: a new story is shown without, and must not stop anything.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { drawn } from '../src/lib/chapter-pictures.ts';
import { DICTIONARIES } from '../src/lib/dictionaries.ts';
import { LOCALES } from '../src/lib/i18n.ts';
import { scene, sceneParts, sceneSvg, storyLines, storyPicture, type Node } from '../src/lib/story-pictures.ts';
import { KNOWN_STORIES, STORY_PARTS, storyRows } from '../src/lib/study-lists.ts';
import { verseCounts } from '../src/lib/verse-counts.ts';
import { verseRefLabel } from '../src/lib/verse-ref-label.ts';
import { titleLength } from '../src/views/cover.tsx';
import { storyBand, StoryPicture } from '../src/views/story.tsx';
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
const all = (nodes: Node[]): Node[] => nodes.flatMap((node) => [node, ...all(node.inside ?? [])]);

beforeAll(initBooks);

describe('the pictures', () => {
  test('every line can be read, and says what is wrong when it cannot', () => {
    expect(slugs.length).toBeGreaterThan(1300);
    const wrong = slugs.flatMap((slug) => {
      try {
        return scene(storyLines[slug]!).parts.length > 1 ? [] : [`${slug}: nothing in it`];
      } catch (error) {
        return [`${slug}: ${(error as Error).message}`];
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
    const twice = slugs.flatMap((slug) => {
      const words = storyLines[slug]!.split('|')[1]!;
      const other = first.get(words);
      first.set(words, slug);
      return other ? [`${slug} is ${other}`] : [];
    });
    expect(twice).toEqual([]);
  });

  test('the verse is in the Bible', () => {
    const wrong = slugs.filter((slug) => {
      const [book, chapter, verse, end = verse] = storyPicture(slug)!.verse;
      // Susanna is not in our Bible: her picture has the colour of the book, and no verse.
      if (slug === 'susanna-frikjennes-av-daniel') return chapter !== undefined;
      return !(verse >= 1 && verse <= end && end <= (verseCounts[book]?.[chapter - 1] ?? 0));
    });
    expect(wrong).toEqual([]);
  });

  test('every part is drawn, and has only colours and a clock that the site gives', async () => {
    const parts = slugs.flatMap((slug) => all(storyPicture(slug)!.parts)).filter((node) => node.id);
    const missing = parts.filter((node) => !(node.file ? drawn().has(node.id!) : sceneParts().get(node.id!)));
    expect([...new Set(missing.map((node) => node.id))]).toEqual([]);
    const css = (await Promise.all(['covers', 'people', 'scenes', 'live'].map((name) => Bun.file(`public/css/${name}.css`).text()))).join('\n');
    const known = new Set(css.match(/--[\w-]+(?=\s*:)/g));
    // `--nt` is how dark a night is; only the gold books say it, and the drawing has the rest.
    const asked = new Set([...sceneParts().values()].flatMap((svg) => svg.match(/(?<=var\()--[\w-]+(?=\))/g) ?? []));
    expect([...asked].filter((name) => !known.has(name))).toEqual([]);
    const classes = new Set(css.match(/(?<=\.)[\w-]+/g));
    const worn = new Set(parts.concat(slugs.flatMap((slug) => all(storyPicture(slug)!.parts))).flatMap((node) => node.cls?.split(' ') ?? []));
    expect([...worn].filter((name) => !classes.has(name))).toEqual([]);
  });

  test('something moves in every one', () => {
    const still = slugs.filter((slug) => !/class="[^"]*sc-[abc]|var\(--(?:sway|lean|shake|glow2?|out|turn),0\)/.test(sceneSvg(storyPicture(slug)!.parts)));
    expect(still).toEqual([]);
  });

  test('a story that is newer than the pictures, or has a mistake in its line, takes no page down', () => {
    storyLines['with-a-mistake'] = '7.4.4|day /hills nobody.stand@80';
    try {
      for (const slug of ['not-drawn-yet', 'with-a-mistake', 'constructor']) {
        expect(storyPicture(slug), slug).toBeNull();
        expect(storyBand(slug, 7), slug).toEqual({ book: 7 });
        expect(String(StoryPicture({ slug, book: 7 })), slug).toContain('#cover-7"');
        expect(String(StoryPicture({ slug, book: 7, ids: ['debora', 'barak'] })), slug).toContain('class="person ');
      }
    } finally {
      delete storyLines['with-a-mistake'];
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
      expect(band, locale).toMatch(new RegExp(`<a href="/${locale}/[^"/]+/17#v40-49">[^<]+ 17[:,.]40.49</a>`));
      expect(band, locale).toContain(DICTIONARIES[locale]['pe.onDrawing']);
    }
    // A night in a gold book has colours of its own, and the words on it are light.
    expect(await html('/nb/historier/jesu-fodsel')).toMatch(/<header class="band[^"]* night/);
    expect(await html('/nb/historier/susanna-frikjennes-av-daniel')).not.toContain('band-drawn');
  });

  test('the files with the parts are asked for where there are many, not where there is one or the list is closed', async () => {
    const asks = (page: string) => / href="\/img\/scenes\.svg/.test(page);
    for (const path of ['/nb/historier', '/nb/historier/kategori/dommerne', '/nb/historier?q=nikodemus', '/nb/sok?q=nikodemus&slag=stories']) expect(asks(await html(path)), path).toBe(true);
    const story = await html('/nb/historier/david-og-goliat');
    expect(asks(story)).toBe(false);
    expect(story.match(/scene-frame/g)?.length, 'the one before and the one after').toBe(2);
    const chapter = await html('/nb/1mos/22');
    expect(chapter).toMatch(/ data-href="\/img\/scenes\.svg/);
    expect(asks(chapter)).toBe(false);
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
    for (const path of ['/nb/historier/kategori/jesu-lignelser', '/nb/temaer']) {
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
