// The drawings move once and then rest (#396, public/css/live.css). At rest they
// are the drawings as they were drawn; nothing goes in a circle, nothing lasts
// longer than WCAG 2.2.2 lets it, and a reader who wants it still has it still.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { PAGES } from './pages.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { parts } from '../src/lib/scene-parts.json' with { type: 'json' };
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const read = (path: string) => readFileSync(new URL(`../public/${path}`, import.meta.url), 'utf8');
const FILES = ['img/covers.svg', 'img/sky.svg', 'img/people.svg', 'img/things.svg', 'img/themes.svg', 'img/scenes.svg'];

let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;

/** A part of a scene has no box of its own: a place and a sky fill the picture, the others stand on the ground around 0 0. */
const partBox = (id: string) => (id.startsWith('s-') || (id.startsWith('l-') && !('moves' in (parts as Record<string, object>)[id]!)) ? '0 0 160 120' : '-80 -100 160 120');
const drawings = (svg: string): [string, string][] => [
  ...[...svg.matchAll(/<symbol\b[^>]*\bid="([\w-]+)" viewBox="([\d. -]+)"/g)].map(([, id, box]) => [id!, box!] as [string, string]),
  ...[...svg.matchAll(/^<g id="([\w-]+)"/gm)].map(([, id]) => [id!, partBox(id!)] as [string, string]),
];

/** Every drawing of a file on one page; `drawn` leaves out everything that can move it. */
function sheet(file: string, drawn: boolean, live = 0): string {
  const svg = read(file);
  // In the pictures of the people the same style also says where a thing is, and in
  // those of the themes how strong a light is, so there only the movement is taken out of it.
  const still = ['img/people.svg', 'img/themes.svg', 'img/scenes.svg'].includes(file) ? svg.replace(/var\(--\w+,0\)/g, '0') : svg.replace(/ style="[^"]*calc[^"]*"/g, '');
  const symbols = drawn ? still : svg;
  const worn: Record<string, string> = { 'img/people.svg': 'person book-1 skin-2 hair-2 robe-red cloth-blue', 'img/scenes.svg': 'scene book-1 skin-2 hair-2 robe-red cloth-blue', 'img/things.svg': 'book-1', 'img/themes.svg': 'book-1' };
  const boxes = drawings(svg).map(([id, box]) => {
    const book = /^cover-(\d+)$/.exec(id)?.[1];
    // A thing in the picture of a chapter has its own corner; the others begin at 0 0.
    const [x, y, w, h] = box.split(' ');
    const place = file === 'img/scenes.svg' ? '' : ` x="${x}" y="${y}" width="${w}" height="${h}"`;
    return `<div class="${book ? `book-${book}` : (worn[file] ?? 'sky')}" data-light="evening"><svg class="art" style="--live:${live}" viewBox="${box}"><use href="#${id}"${place}/></svg></div>`;
  });
  if (boxes.length < 10) throw new Error(`${file}: ${boxes.length} drawings`);
  return `<!doctype html><link rel="stylesheet" href="/css/covers.css"><link rel="stylesheet" href="/css/sky.css"><link rel="stylesheet" href="/css/people.css"><link rel="stylesheet" href="/css/scenes.css"><link rel="stylesheet" href="/css/live.css">
    <style>*{animation:none!important}body{margin:0;display:flex;flex-wrap:wrap}body>div{all:unset;width:120px;height:120px;overflow:hidden;background:var(--a,#888)}svg.art{display:block;position:static;width:120px;height:120px}</style>
    <body><svg width="0" height="0" style="position:absolute">${symbols.replace(/<\/?svg[^>]*>/g, '')}</svg>${boxes.join('')}`;
}

beforeAll(async () => {
  await initBooks();
  const app = createApp();
  server = startServer({
    idleTimeout: 60,
    fetch(req) {
      const url = new URL(req.url);
      if (url.pathname !== '/sheet') return app.fetch(req);
      const q = url.searchParams;
      return new Response(sheet(q.get('file')!, q.has('drawn'), Number(q.get('live') ?? 0)), { headers: { 'content-type': 'text/html' } });
    },
  });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
  await page.setViewport({ width: 390, height: 844 });
}, 60_000);

afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
}, 30_000);

const go = (path: string) => page.navigate(`${server.url.origin}${path}`);

/** What CSS has started on the page, with how long each one lasts. */
const started = (on = page) =>
  on.evaluate(() =>
    document.getAnimations().flatMap((a) => {
      const effect = a.effect as KeyframeEffect | null;
      if (!(a instanceof CSSAnimation) || !effect) return [];
      return [{ name: a.animationName, on: effect.target?.getAttribute('class') ?? '', ends: Number(effect.getComputedTiming().endTime) }];
    }),
  );

describe('at rest', () => {
  for (const file of FILES) {
    test(`${file}: every drawing is as it was drawn`, async () => {
      const width = 1200;
      const height = Math.ceil(drawings(read(file)).length / 10) * 120;
      const shots: string[] = [];
      for (const query of ['', '&drawn', '&live=0.13']) {
        await page.setViewport({ width, height, mobile: false });
        await go(`/sheet?file=${file}${query}`);
        shots.push(Buffer.from(await page.screenshot()).toString('base64'));
      }
      await page.setViewport({ width: 390, height: 844 });
      expect(shots[0] === shots[1]).toBe(true);
      // And the sheet does show it when something moves.
      expect(shots[0] === shots[2]).toBe(false);
    });
  }
});

describe('on the pages', () => {
  test('everything that starts ends within five seconds, and nothing goes in a circle', async () => {
    const wrong: string[] = [];
    let moving = 0;
    const left = PAGES.map((p) => p.path);
    // Four tabs at a time: one after the other the pages take half a minute.
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        const tab = await chrome.open('about:blank');
        await tab.setViewport({ width: 390, height: 844 });
        for (let path = left.shift(); path !== undefined; path = left.shift()) {
          await tab.navigate(`${server.url.origin}/nb${path === '/' ? '' : path}`);
          for (const { name, on, ends } of await started(tab)) {
            moving++;
            if (!(ends <= 5000)) wrong.push(`${path}: ${name} on «${on}» ends after ${ends} ms`);
          }
        }
        await tab.close();
      }),
    );
    expect(wrong).toEqual([]);
    expect(moving).toBeGreaterThan(PAGES.length / 2);
  }, 120_000);

  const MOVING: [path: string, name: string][] = [
    ['/nb', 'live'],
    ['/nb/jona/1', 'live'],
    ['/nb/sok?q=lys', 'rise'],
    ['/nb/profetier', 'draw'],
    ['/nb/dager', 'to-today'],
    ['/nb/tall', 'dot'],
  ];

  test('each figure moves when its page is opened', async () => {
    for (const [path, name] of MOVING) {
      await go(path);
      // On a busy machine the page can be read before its first frame.
      let names: string[] = [];
      for (let i = 0; i < 20 && !names.includes(name); i++) {
        if (i > 0) await Bun.sleep(100);
        names = (await started()).map((a) => a.name);
      }
      expect({ path, names }).toEqual({ path, names: expect.arrayContaining([name]) });
    }
  });

  test('nothing moves when it is turned off in the settings', async () => {
    await go('/nb/om');
    await page.evaluate(() => localStorage.setItem('bible-settings', JSON.stringify({ liveDrawings: false })));
    const moved: string[] = [];
    for (const [path] of MOVING) {
      await go(path);
      moved.push(...(await started()).map((a) => `${path}: ${a.name}`));
    }
    await page.evaluate(() => localStorage.removeItem('bible-settings'));
    expect(moved).toEqual([]);
  });

  test('nothing moves for a reader who has asked the device for less motion', async () => {
    await page.emulateMedia({ 'prefers-reduced-motion': 'reduce' });
    const moved: string[] = [];
    for (const [path] of MOVING) {
      await go(path);
      moved.push(...(await started()).map((a) => `${path}: ${a.name}`));
    }
    await page.emulateMedia({});
    expect(moved).toEqual([]);
  });

  test('the next chapter in the same book is reading on: the drawing stands still', async () => {
    const moves = async (path: string) => {
      await go(path);
      return (await started()).some((a) => a.on.includes('band-art'));
    };
    await go('/nb/matt/2');
    expect(await moves('/nb/joh/3')).toBe(true);
    expect(await moves('/nb/joh/4')).toBe(false);
    expect(await moves('/nb/rut/2')).toBe(true);
  });

  test('a press on the drawing plays it again', async () => {
    await go('/nb/joh/3');
    const again = await page.evaluate(() => {
      const art = document.querySelector<SVGElement>('.band-art')!;
      const clock = () => art.getAnimations()[0];
      clock()?.finish();
      const ended = clock() === undefined;
      art.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      return ended && clock()?.playState === 'running';
    });
    expect(again).toBe(true);
  });
});

test('Good Friday is still', () => {
  expect(read('css/live.css')).toContain(".sky[data-light='good-friday'] > .art { animation: none; }");
});
