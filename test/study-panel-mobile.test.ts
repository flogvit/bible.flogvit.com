// HJELPEMIDLENE PÅ MOBIL (#94)
//
// Studiepanelet er en KOLONNE ved siden av teksten på desktop. Under 1100 px
// har grid-en to spor og tre barn, så panelet falt ned under teksten: på en
// 390 px-skjerm lå 792 px med oppslag, sammendrag og personer 4632 px nede,
// altså etter hele kapittelet. ▥ i bunnlinja åpnet det samme innholdet i et
// overlegg — men overlegget lå på `z-index: 80` under den KLEBENDE headeren
// (`z-index: 500`), så overleggets egen tittel og ✕ lå bak headeren. Målt:
// `elementFromPoint` på ✕-knappen ga headerens hamburgermeny. Leseren kunne
// altså åpne panelet og ikke lukke det igjen.
//
// Since #337 the panel is ONE element: a column on a wide screen, and a sheet
// (popover) the bottom bar opens under 1100 px. The guard is on the OUTCOME: the
// tools are either beside the text or one press away, the sheet can be read and
// closed by the finger that opened it, and every row in it opens.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { closeSql } from '../src/lib/db.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

/** A chapter with something in most rows. */
const CHAPTER = '/nb/joh/3';

/** Bredder der panelet IKKE er en kolonne — der må bunnlinja være veien inn. */
const NARROW = [
  { width: 320, height: 693, name: '320 px (SE / Display Zoom)' },
  { width: 390, height: 844, name: '390 px (iPhone 14/15)' },
  { width: 900, height: 844, name: '900 px (nettbrett)' },
];

/** Bredde der panelet ER en kolonne — ellers ville «slett panelet» bestått. */
const WIDE = { width: 1280, height: 900 };

let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;

beforeAll(async () => {
  await initBooks();
  server = startServer({ fetch: createApp().fetch });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 60_000);

afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
  await closeSql();
}, 30_000);

const url = () => `${server.url.origin}${CHAPTER}`;

/** Press what is at the middle of the element, as a finger does, not the node itself. */
const PRESS = `const press = (sel) => {
  const el = [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length);
  if (!el) return 'missing: ' + sel;
  const r = el.getBoundingClientRect();
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  if (!hit || !(el.contains(hit) || hit.contains(el))) return 'covered by ' + (hit && hit.className);
  hit.closest('button, a, summary').click();
  return '';
};
const settle = () => new Promise((r) => setTimeout(r, 400));`;
const run = <T>(body: string): Promise<T> =>
  page.evaluate((code: string) => new Function(`return (async () => { ${code} })()`)() as Promise<unknown>, `${PRESS}\n${body}`) as Promise<T>;

const OPEN = `const opened = press('[popovertarget="rd-study"]:not(.rd-close)'); await settle();`;

describe('the tools are never under the text', () => {
  for (const vp of NARROW) {
    test(`${vp.name}: out of the flow, and one press away`, async () => {
      await page.setViewport({ width: vp.width, height: vp.height, mobile: vp.width < 700 });
      await page.navigate(url());
      const m = await run<{ before: number; opened: string; after: number }>(`
        const height = () => document.getElementById('rd-study').getBoundingClientRect().height;
        const before = height();
        ${OPEN}
        return { before, opened, after: height() };`);
      expect(m.before).toBe(0);
      expect(m.opened).toBe('');
      expect(m.after).toBeGreaterThan(200);
    });
  }

  test('on a wide screen the panel is a column beside the text', async () => {
    await page.setViewport({ ...WIDE, mobile: false });
    await page.navigate(url());
    const m = await run<{ width: number; height: number; beside: boolean; top: number }>(`
      const p = document.getElementById('rd-study').getBoundingClientRect();
      const text = document.querySelector('[data-reading-column]').getBoundingClientRect();
      return { width: p.width, height: p.height, top: p.top, beside: p.left >= text.right - 1 };`);
    expect(m.width).toBeGreaterThan(250);
    expect(m.height).toBeGreaterThan(200);
    expect(m.top).toBeLessThan(200);
    expect(m.beside).toBe(true);
  });
});

describe('the sheet can be read and closed on a phone', () => {
  test('nothing covers its heading or ✕, it is no wider than the screen, and ✕ closes it', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await page.navigate(url());
    const m = await run<{ opened: string; left: number; right: number; top: number; closed: string; still: number }>(`
      ${OPEN}
      const sheet = document.getElementById('rd-study');
      const r = sheet.getBoundingClientRect();
      const closed = press('#rd-study .rd-close'); await settle();
      return { opened, left: r.left, right: r.right, top: r.top, closed, still: sheet.getBoundingClientRect().height };`);
    expect(m).toMatchObject({ opened: '', closed: '', still: 0 });
    expect(m.left).toBeGreaterThanOrEqual(0);
    expect(m.right).toBeLessThanOrEqual(390);
    expect(m.top).toBeGreaterThanOrEqual(0);
  });

  test('every row opens alone with its content, and its heading leads back', async () => {
    await page.setViewport({ width: 390, height: 844 });
    await page.navigate(url());
    const rows = await run<{ id: string; body: number; others: number; back: number }[]>(`
      ${OPEN}
      const sheet = document.getElementById('rd-study');
      const shown = () => [...sheet.querySelectorAll('.fl-drills > .fl-drill')].filter((d) => d.getClientRects().length);
      const all = shown().length;
      const out = [];
      for (const row of shown()) {
        row.querySelector('summary').click(); await new Promise(requestAnimationFrame);
        const body = row.querySelector('.fl-drill-body').getBoundingClientRect().height;
        const others = shown().length - 1;
        row.querySelector('summary').click(); await new Promise(requestAnimationFrame);
        out.push({ id: row.dataset.blockId, body, others, back: shown().length - all });
      }
      return out;`);
    expect(rows.length).toBeGreaterThan(5);
    expect(rows.filter((r) => r.body < 20 || r.others !== 0 || r.back !== 0)).toEqual([]);
  });
});
