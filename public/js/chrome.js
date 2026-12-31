// Familie-chromen: temabryter (portal/PREFS.md), lukk <details>-menyer ved
// klikk utenfor / Escape, og plattform-riktig snarveihint. Ren progressiv
// forbedring — alt i chromen fungerer uten denne fila.

// ---- prefs (holdes i takt med PREFS.md sitt skrive-snippet, i prefs.js) ----

import { readPrefs, setPref as writePref } from './prefs.js';
import { moveSavedChoiceToCookie } from './edition-pref.js';
import { followTextSize } from './text-size.js';
import { readWriting } from './writing-now.js';
import './live.js';

// Leserens tekststørrelse på HVER side (#271); førmalingen gjør layoutens <head>.
followTextSize();

function applyPrefs(p) {
  const d = document.documentElement;
  if (p.theme === 'light' || p.theme === 'dark') d.dataset.fvTheme = p.theme;
  else delete d.dataset.fvTheme;
  reflectTheme();
}

function setPref(key, value) {
  applyPrefs(writePref(key, value));
}

// Et bibelutgavevalg lagret før #182 lå bare i localStorage, som serveren ikke
// ser — flytt det til cookien én gang.
moveSavedChoiceToCookie();

// ---- tema-UI ----

function currentTheme() {
  const t = readPrefs().theme;
  return t === 'light' || t === 'dark' ? t : 'system';
}

function reflectTheme() {
  const cur = currentTheme();
  document.querySelectorAll('#fv-theme .fvmenu-segBtn').forEach((b) => {
    const on = b.dataset.theme === cur;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
}

document.querySelectorAll('#fv-theme .fvmenu-segBtn').forEach((b) => {
  b.addEventListener('click', () => {
    setPref('theme', b.dataset.theme);
    reflectTheme();
  });
});

// Ikon-knappen veksler mellom lys/mørk med utgangspunkt i det som faktisk vises.
const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const explicit = document.documentElement.dataset.fvTheme;
    const dark = explicit
      ? explicit === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
    setPref('theme', dark ? 'light' : 'dark');
    reflectTheme();
  });
}

reflectTheme();

// ---- details-menyer: lukk ved klikk utenfor og Escape ----

// Bare chromens NEDTREKK lukkes slik. En <details> i innholdet (studieblokkene,
// originalteksten, fotnotene …) er noe leseren har åpnet med vilje: å lukke den
// på pointerdown flyttet alt under den mellom trykk og slipp, og klikket landet
// et annet sted (#286 — smakebitene i kommentarblokka). A category in the
// FLOGVIT menu is a <details> too (flogvit-com#481): opening one must not close
// the others, and closing the menu hides them anyway — Escape closes them too.
const MENUS = 'details.fvmenu[open], details.nav-dd[open], details.mobile-menu[open]';

document.addEventListener('pointerdown', (e) => {
  document.querySelectorAll(MENUS).forEach((d) => {
    if (!d.contains(e.target)) d.removeAttribute('open');
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  document.querySelectorAll(`${MENUS}, details.fvmenu details[open]`).forEach((d) => d.removeAttribute('open'));
});

// Bare ett nedtrekk åpent om gangen.
document.querySelectorAll('.nav-dd > summary').forEach((s) => {
  s.addEventListener('click', () => {
    document.querySelectorAll('.nav-dd[open]').forEach((d) => {
      if (d !== s.parentElement) d.removeAttribute('open');
    });
  });
});

// ---- snarveihint ----

const kbd = document.getElementById('cmdk-kbd');
if (kbd && /Mac|iP(hone|ad|od)/.test(navigator.platform)) {
  kbd.textContent = '⌘ K';
}

// The header's real height, for what sticks below it (felles.css). It is two
// rows on a narrow phone and grows with the reader's text size.
const siteHeader = document.querySelector('.site-header');
if (siteHeader && 'ResizeObserver' in window) {
  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--header-h', `${siteHeader.offsetHeight}px`);
  }).observe(siteHeader);
}

// A manuscript one went away from in the middle of (#581): the way back to it. The editor has none.
if (readWriting() && !document.querySelector('[data-manuscript-editor]')) import('./writing-bar.js');
