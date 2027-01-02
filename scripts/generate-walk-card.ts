// The share cards of the three roads and of Jerusalem through the ages, one picture for each language, and
// of the places one walks into, which have no words in the picture:
//
//     bun scripts/generate-walk-card.ts [walk|week|book|jerusalem|<place>]     # -> public/img/share/
//
// The scene is the road itself at one of its stops (`ROAD_CARDS`, or the stop a place is known by),
// drawn by the same code as the page, with the title in the sky. Run it when that scene or the title
// changes, and commit the pictures. It needs the database and Chrome, so it is not part of the deploy.

import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { INSIDE_PATH } from '../src/lib/inside-path.ts';
import { INSIDE_PLACES } from '../src/lib/inside.ts';
import { LOCALES, makeT } from '../src/lib/i18n.ts';
import { insideCardPath, ROAD_CARDS, roadCardPath, SHARE_CARD_HEIGHT, SHARE_CARD_WIDTH } from '../src/lib/share-card.ts';
import { Chrome } from '../test/chrome-cdp.ts';
import { startServer } from '../test/test-server.ts';

/** The page without what is there to be pressed or read, so the scene fills the picture. */
const CARD_CSS = `
  .site-header, .walk-stage > :not(canvas, .walk-stops, .walk-tale), .walk-words, .walk-story, .walk-elsewhere, .walk-thread, .jeru-stage > :not(canvas) { display: none !important; }
  :root { --header-h: 0px !important; }
  .card-words { position: fixed; inset: 0; z-index: 9999; display: flex; flex-direction: column; align-items: center; padding-top: 44px; color: #fffaf0; text-align: center; }
  .card-words.is-titled { background: linear-gradient(rgba(12, 14, 40, 0.62), rgba(12, 14, 40, 0) 48%); }
  .card-words h1 { margin: 0; color: inherit; font: 600 92px/1.05 var(--font-serif); letter-spacing: -0.024em; white-space: nowrap; }
  .card-words p { position: absolute; right: 40px; bottom: 32px; margin: 0; padding: 10px 20px; border-radius: 30px; background: rgba(9, 11, 17, 0.62);
    font: 700 30px/1 'Schibsted Grotesk', sans-serif; letter-spacing: -0.02em; }
  .card-words:not(.is-titled) p { top: 32px; bottom: auto; }
  .card-words small { font: 500 30px/1 'IBM Plex Mono', monospace; letter-spacing: 0; }`;

await initBooks();
const app = createApp();
const server = startServer({ fetch: (req) => app.fetch(req) });
const chrome = await Chrome.launch();

/** A scene, and where its picture goes. */
interface Card { name: string; address: string; stop: string; title?: string; file: string; at?: number }
const cards: Card[] = [
  ...(Object.keys(ROAD_CARDS) as (keyof typeof ROAD_CARDS)[]).flatMap((name) => LOCALES.map((locale) => {
    const card = ROAD_CARDS[name];
    return { name, address: `/${locale}${card.path}`, stop: card.stop, title: makeT(locale)(card.title), file: roadCardPath(name, locale), ...('at' in card && { at: card.at }) };
  })),
  ...INSIDE_PLACES.map(({ id, slug, picture }) => ({ name: id, address: `/en${INSIDE_PATH}/${slug}`, stop: picture, file: insideCardPath(slug) })),
];

async function make({ address, stop, title, file, at }: Card) {
  const page = await chrome.open('about:blank');
  await page.setViewport({ width: SHARE_CARD_WIDTH, height: SHARE_CARD_HEIGHT, mobile: false });
  await page.navigate(`${server.url.origin}${address}`);
  await page.evaluate((css: string, title: string, stop: string) => {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.append(style);
    const words = document.createElement('div');
    words.className = title ? 'card-words is-titled' : 'card-words';
    words.innerHTML = '<h1></h1><p>FLOGVIT<small>.bible</small></p>';
    const h1 = words.querySelector('h1')!;
    h1.textContent = title;
    document.body.append(words);
    const room = innerWidth - 120;
    if (h1.scrollWidth > room) h1.style.fontSize = `${Math.floor((92 * room) / h1.scrollWidth)}px`;
    dispatchEvent(new Event('resize'));
    location.hash = stop;
    return document.fonts.ready.then(() => undefined);
  }, CARD_CSS, title ?? '', stop);
  // On a road a story begins here by itself. The card is the road, so it is put away, or a moment of the story that stands still.
  if (title) await page.evaluate(async (stop: string, at: number) => {
    const walk = document.querySelector('.walk') as (Element & { tellAt(stop: string, at: number): void }) | null;
    if (!walk) return;
    for (let i = 0; i < 90 && !walk.classList.contains('is-telling'); i++) await new Promise((r) => setTimeout(r, 100));
    if (at) walk.tellAt(stop, at);
    else document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  }, stop, at ?? 0);
  // The road comes to rest, and what moves with it.
  await Bun.sleep(6000);
  if (at) await page.evaluate((stop: string, at: number) => (document.querySelector('.walk') as unknown as { tellAt(stop: string, at: number): Promise<unknown> }).tellAt(stop, at).then(() => undefined), stop, at).then(() => Bun.sleep(600));
  const picture = await page.screenshot({ format: 'jpeg', quality: 88 });
  await Bun.write(new URL(`../public${file}`, import.meta.url), picture);
  console.log(`${file} ${Math.round(picture.byteLength / 1024)} kB`);
  await page.close();
}

const wanted = process.argv[2];
const todo = cards.filter(({ name }) => !wanted || name === wanted);
try {
  // Two at a time: a small machine draws no more roads than that at once.
  for (let i = 0; i < todo.length; i += 2) await Promise.all(todo.slice(i, i + 2).map(make));
} finally {
  await chrome.close();
  await server.stop(true);
}
process.exit(0);
