// The share card of the walk through time, one per language:
//
//     bun scripts/generate-walk-card.ts        # -> public/img/share/walk-red-sea-<lang>.jpg
//
// The scene is the walk itself at the Red Sea, drawn by the same code as the page, with the
// title in the sky. Run it when that scene or `walk.title` changes, and commit the pictures.
// It needs the database and Chrome, so it is not part of the deploy.

import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { LOCALES, makeT } from '../src/lib/i18n.ts';
import { walkCardPath, walkShareCard } from '../src/lib/share-card.ts';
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
try {
  // All at once: each of them only waits for its road to come to rest.
  await Promise.all(LOCALES.map(async (locale) => {
    const { width, height } = walkShareCard(locale);
    const page = await chrome.open('about:blank');
    await page.setViewport({ width, height, mobile: false });
    await page.navigate(`${server.url.origin}/${locale}/tidslinje/vandring`);
    await page.evaluate((css: string, title: string) => {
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
      location.hash = 'red-sea';
      return document.fonts.ready.then(() => undefined);
    }, CARD_CSS, makeT(locale)('walk.title'));
    // A story begins here by itself. The card is the road, so it is put away.
    await page.evaluate(async () => {
      const walk = document.querySelector('.walk')!;
      for (let i = 0; i < 60 && !walk.classList.contains('is-telling'); i++) await new Promise((r) => setTimeout(r, 100));
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    // The road comes to rest, and what moves with it.
    await Bun.sleep(6000);
    const picture = await page.screenshot({ format: 'jpeg', quality: 88 });
    await Bun.write(new URL(`../public${walkCardPath(locale)}`, import.meta.url), picture);
    console.log(`${walkCardPath(locale)} ${Math.round(picture.byteLength / 1024)} kB`);
    await page.close();
  }));
} finally {
  await chrome.close();
  await server.stop(true);
}
process.exit(0);
