// chrome.js lukker chromens nedtrekk ved trykk utenfor og ved Escape — og
// INGENTING annet (#286). Første utgave lukket hver åpen <details> på siden på
// pointerdown, også studieblokkene over kommentaren: panelet hoppet mellom
// trykk og slipp, og et museklikk på en smakebit åpnet aldri lesevisningen.
//
// Her kjøres den ekte chrome.js i happy-dom, uten nettleser, så vakta står også
// der Chrome ikke får starte. Selve trykket i ekte Chrome (at klikket faktisk
// lander) måles i test/commentary-mobile.test.ts.

import { afterAll, beforeAll, expect, test } from 'bun:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';

beforeAll(async () => {
  GlobalRegistrator.register({ url: 'https://bible.flogvit.com/nb/1mos/1' });
  document.body.innerHTML = `
    <details class="fvmenu"><summary>FLOGVIT</summary>
      <details class="fv-kat" open><summary>Les</summary></details>
      <details class="fv-kat"><summary>Lag</summary><a id="in-kat" href="#">x</a></details>
    </details>
    <details class="nav-dd"><summary>Studier</summary></details>
    <details class="mobile-menu"><summary>Meny</summary></details>
    <aside>
      <details class="st-block" data-block-id="sammendrag"><summary>Sammendrag</summary></details>
      <details class="st-block" data-block-id="kommentar"><summary>Kommentar</summary>
        <a id="teaser" href="#cm-mhc-1-0">Vers 1–2</a>
        <details class="cm-original"><summary>Vis originalteksten</summary></details>
      </details>
    </aside>
    <p id="elsewhere">Verseteksten</p>`;
  // Malstreng, som i islands.test.ts: klientmodulene har ingen typedeklarasjon.
  const chrome = 'chrome';
  await import(`../public/js/${chrome}.js`);
});

afterAll(async () => {
  await GlobalRegistrator.unregister();
});

const MENU = ['details.fvmenu', 'details.nav-dd', 'details.mobile-menu'];
const CONTENT = ['.st-block[data-block-id="sammendrag"]', '.st-block[data-block-id="kommentar"]', 'details.cm-original'];
const q = (sel: string) => document.querySelector(sel) as HTMLDetailsElement;
const openAll = () => [...MENU, ...CONTENT].forEach((sel) => (q(sel).open = true));
const openState = (sels: string[]) => Object.fromEntries(sels.map((sel) => [sel, q(sel).open]));
const all = (sels: string[], open: boolean) => Object.fromEntries(sels.map((sel) => [sel, open]));
const press = (el: Element) => el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));

test('a press on a teaser leaves the study blocks above it and the original open', () => {
  openAll();
  press(q('#teaser'));
  expect(openState(CONTENT)).toEqual(all(CONTENT, true));
});

test('a press outside closes the header menus, and only them', () => {
  openAll();
  press(q('#elsewhere'));
  expect(openState(MENU)).toEqual(all(MENU, false));
  expect(openState(CONTENT)).toEqual(all(CONTENT, true));
});

test('a press inside a FLOGVIT menu category closes neither the menu nor the other categories', () => {
  openAll();
  q('details.fv-kat').open = true;
  press(q('#in-kat'));
  expect(q('details.fvmenu').open).toBe(true);
  expect(q('details.fv-kat').open).toBe(true);
});

test('Escape closes the menus and their categories, not the content', () => {
  openAll();
  q('details.fv-kat').open = true;
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  expect(openState(MENU)).toEqual(all(MENU, false));
  expect(q('details.fv-kat').open).toBe(false);
  expect(openState(CONTENT)).toEqual(all(CONTENT, true));
});
