// The share cards of the two roads, one picture for each language:
//
//     bun scripts/generate-walk-card.ts [walk|week]     # -> public/img/share/<scene>-<lang>.jpg
//
// The scene is the road itself at one of its stops (`ROAD_CARDS`), drawn by the same code as the
// page, with the title in the sky. Run it when that scene or the title changes, and commit the
// pictures. It needs the database and Chrome, so it is not part of the deploy.

import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { LOCALES, makeT } from '../src/lib/i18n.ts';
import { ROAD_CARDS, roadCardPath, roadShareCard } from '../src/lib/share-card.ts';
import { Chrome } from '../test/chrome-cdp.ts';
import { startServer } from '../test/test-server.ts';

/** The page without what is there to be pressed or read, so the scene fills the picture. */
const CARD_CSS = `
  .site-header, .walk-stage > :not(canvas, .walk-stops), .walk-words, .walk-elsewhere { display: none !important; }
  :root { --header-h: 0px !important; }
  .card-words { position: fixed; inset: 0; z-index: 9999; display: flex; flex-direction: column; align-items: center; padding-top: 44px;
    background: linear-gradient(rgba(12, 14, 40, 0.62), rgba(12, 14, 40, 0) 48%); color: #fffaf0; text-align: center; }
  .card-words h1 { margin: 0; color: inherit; font: 600 92px/1.05 var(--font-serif); letter-spacing: -0.024em; white-space: nowrap; }
  .card-words p { position: absolute; right: 40px; bottom: 32px; margin: 0; padding: 10px 20px; border-radius: 30px; background: rgba(9, 11, 17, 0.62);
    font: 700 30px/1 'Schibsted Grotesk', sans-serif; letter-spacing: -0.02em; }
  .card-words small { font: 500 30px/1 'IBM Plex Mono', monospace; letter-spacing: 0; }`;

await initBooks();
const app = createApp();
const server = startServer({ fetch: (req) => app.fetch(req) });
const chrome = await Chrome.launch();
const roads = Object.keys(ROAD_CARDS) as (keyof typeof ROAD_CARDS)[];
const wanted = process.argv[2];
try {
  for (const road of roads.filter((name) => !wanted || name === wanted)) {
    const { path, stop, title } = ROAD_CARDS[road];
    const card = async (locale: (typeof LOCALES)[number]) => {
      const { width, height } = roadShareCard(road, locale);
      const page = await chrome.open('about:blank');
      await page.setViewport({ width, height, mobile: false });
      await page.navigate(`${server.url.origin}/${locale}${path}`);
      await page.evaluate((css: string, title: string, stop: string) => {
        const style = document.createElement('style');
        style.textContent = css;
        document.head.append(style);
        const words = document.createElement('div');
        words.className = 'card-words';
        words.innerHTML = '<h1></h1><p>FLOGVIT<small>.bible</small></p>';
        const h1 = words.querySelector('h1')!;
        h1.textContent = title;
        document.body.append(words);
        const room = innerWidth - 120;
        if (h1.scrollWidth > room) h1.style.fontSize = `${Math.floor((92 * room) / h1.scrollWidth)}px`;
        dispatchEvent(new Event('resize'));
        location.hash = stop;
        return document.fonts.ready.then(() => undefined);
      }, CARD_CSS, makeT(locale)(title), stop);
      // A story begins here by itself. The card is the road, so it is put away.
      await page.evaluate(async () => {
        const walk = document.querySelector('.walk')!;
        for (let i = 0; i < 90 && !walk.classList.contains('is-telling'); i++) await new Promise((r) => setTimeout(r, 100));
        document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      });
      // The road comes to rest, and what moves with it.
      await Bun.sleep(6000);
      const picture = await page.screenshot({ format: 'jpeg', quality: 88 });
      await Bun.write(new URL(`../public${roadCardPath(road, locale)}`, import.meta.url), picture);
      console.log(`${roadCardPath(road, locale)} ${Math.round(picture.byteLength / 1024)} kB`);
      await page.close();
    };
    // Two at a time: a small machine draws no more roads than that at once.
    for (let i = 0; i < LOCALES.length; i += 2) await Promise.all(LOCALES.slice(i, i + 2).map(card));
  }
} finally {
  await chrome.close();
  await server.stop(true);
}
process.exit(0);
