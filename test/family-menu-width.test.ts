// FLOGVIT-menyens panel er ikke bredere enn telefonen — målt i en EKTE
// nettleser (#296, flogvit-com#92).
//
// `.fvmenu-panel` hadde et fast `min-width: 220px` uten tak mot viewportet, og
// radene kunne ikke bli smalere enn sitt eget innhold. Ved 150 % tekst på en
// 320 px-skjerm ble siden bredere enn skjermen. Ingen 404, ingen logglinje:
// bare den som holder telefonen ser det. SSR-tester og happy-dom har ingen
// layout-motor, så menyen åpnes og måles i Chrome.
//
// Tekstskalering er ikke sidezoom: hver elements beregnede font-size ganges opp
// mens boksene står i px. Mønster: hides/test/mobil-bredde.test.ts.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { initBooks } from '../src/lib/bible.ts';
import { href, LOCALES } from '../src/lib/i18n.ts';
import { Chrome, type Page } from './chrome-cdp.ts';
import { startServer } from './test-server.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const VIEWPORTS = [320, 390];
const SCALES = [1, 1.5];

let server: ReturnType<typeof Bun.serve>;
let chrome: Chrome;
let page: Page;

beforeAll(async () => {
  await initBooks();
  server = startServer({ fetch: createApp().fetch });
  chrome = await Chrome.launch();
  page = await chrome.open('about:blank');
}, 120_000);

afterAll(async () => {
  await page?.close();
  await chrome?.close();
  server?.stop(true);
}, 30_000);

// Sendes til nettleseren som kildetekst, så den kan ikke kalle noe utenfor seg selv.
function measure(scale: number) {
  const d = document.documentElement;
  const menu = document.querySelector('details.fvmenu') as HTMLDetailsElement | null;
  if (menu) menu.open = true;
  // Alle størrelser leses FØR noen skrives, ellers kvadreres faktoren nedover i treet.
  const els = Array.from(document.querySelectorAll('*')) as HTMLElement[];
  const original = els.map((el) => el.style.fontSize);
  if (scale !== 1) {
    const sizes = els.map((el) => parseFloat(getComputedStyle(el).fontSize));
    els.forEach((el, i) => { if (sizes[i]) el.style.fontSize = `${sizes[i]! * scale}px`; });
  }
  const panel = document.querySelector('.fvmenu-panel') as HTMLElement | null;
  const pr = panel?.getBoundingClientRect();
  const sticksOut = Array.from(panel?.querySelectorAll('*') ?? []).filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width >= 2 && r.right > (pr?.right ?? 0) + 1;
  }).slice(0, 3).map((el) => `${el.tagName.toLowerCase()}.${String((el as HTMLElement).className).split(' ')[0]}`);
  const result = {
    scrollWidth: d.scrollWidth,
    clientWidth: d.clientWidth,
    panel: !!panel,
    panelLeft: pr ? Math.round(pr.left) : 0,
    panelRight: pr ? Math.round(pr.right) : 0,
    sticksOut,
  };
  els.forEach((el, i) => (el.style.fontSize = original[i]!));
  if (menu) menu.open = false;
  return result;
}

describe('FLOGVIT-menyen åpen på telefon (#296)', () => {
  for (const width of VIEWPORTS) {
    for (const scale of SCALES) {
      test(`${width} px, ${scale * 100} % tekst, alle språk`, async () => {
        await page.setViewport({ width, height: 800 });
        const problems: string[] = [];
        for (const locale of LOCALES) {
          await page.navigate(`${server.url.origin}${href(locale, '/')}`);
          const r = await page.measure(measure, scale);
          if (!r.panel) { problems.push(`${locale}: fant ikke menypanelet`); continue; }
          if (r.scrollWidth > r.clientWidth + 1) problems.push(`${locale}: siden er ${r.scrollWidth} px på ${r.clientWidth} px`);
          if (r.panelRight > r.clientWidth + 1 || r.panelLeft < -1) problems.push(`${locale}: panelet ligger ${r.panelLeft}–${r.panelRight} px på ${r.clientWidth} px`);
          if (r.sticksOut.length) problems.push(`${locale}: stikker ut av panelet: ${r.sticksOut.join(' | ')}`);
        }
        expect(problems).toEqual([]);
      }, 120_000);
    }
  }
});
