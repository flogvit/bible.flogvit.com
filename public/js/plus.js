// FLOGVIT.plus-gate for «husking» (Vegards beslutning 2026-07-22): all lagring
// av brukerdata — også lokalt i nettleseren — krever plus. Innstillinger
// (bible-settings) er unntatt. Gaten er klient-side og ærlig «soft» (data bor
// i brukerens egen nettleser, og kildekoden er åpen); den reelle håndhevingen
// av skylagring skjer server-side (requirePlus).
//
// Må lastes FØR sync.js (som også patcher localStorage.setItem).

import { readStrings, localeHref } from './locale.js';
import { hasPlus, loggedIn } from './fv-auth.js';

/**
 * To follow a plan that somebody has shared is free (#570). So these three are also written
 * without a subscription, when what is written differs from what is kept only in copies of
 * shared plans (`from` in own-plans.js).
 */
const FREE_FOR_COPIES = {
  'bible-reading-plans': (plans) => plans.map((p) => [p.id, p]),
  readingPlanProgress: (progress) => Object.entries(progress),
  activeReadingPlan: (id) => (id ? [[id, true]] : []),
};
function onlyCopies(key, value) {
  const entries = FREE_FOR_COPIES[key];
  if (!entries) return false;
  try {
    const next = entries(JSON.parse(value));
    const before = new Map(entries(JSON.parse(localStorage.getItem(key)) ?? (key === 'bible-reading-plans' ? [] : key === 'readingPlanProgress' ? {} : null)));
    const plans = key === 'bible-reading-plans' ? JSON.parse(value) : JSON.parse(localStorage.getItem('bible-reading-plans')) ?? [];
    const copies = new Set(plans.filter((p) => p.from).map((p) => p.id));
    return next.every(([id, kept]) => copies.has(id) || JSON.stringify(before.get(id)) === JSON.stringify(kept));
  } catch {
    return false;
  }
}

const GATED_KEYS = [
  'bible-favorites',
  'bible-notes',
  'bible-topics',
  'bible-verse-lists',
  'bible-devotionals',
  'bible-collections',
  'bible-collection-places',
  'bible-reading-plans',
  'bible-verse-versions',
  'bible-reading-position',
  'bible-reading-progress',
  'activeReadingPlan',
  'readingPlanProgress',
];

let cta = null;

function showCta(what) {
  const t = readStrings(document.body);
  if (cta) cta.remove();
  cta = document.createElement('div');
  cta.className = 'plus-cta';
  cta.setAttribute('role', 'status');
  const text = document.createElement('span');
  text.textContent = t('plus.requires', { what });
  const link = document.createElement('a');
  link.className = 'plus-cta-link';
  link.href = localeHref('/abonnement');
  link.textContent = t('plus.readAbout');
  cta.append(text, link);
  if (!loggedIn()) {
    const login = document.createElement('a');
    login.className = 'plus-cta-link';
    // Back to this page after the login (flogvit-com-konto#62).
    login.href = `${localeHref('/logg-inn')}?return=${encodeURIComponent(location.href)}`;
    login.textContent = t('chrome.login');
    cta.append(login);
  }
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'plus-cta-close';
  close.setAttribute('aria-label', t('common.close'));
  close.textContent = '✕';
  close.addEventListener('click', () => cta.remove());
  cta.append(close);
  document.body.append(cta);
  // Above an open sheet: the sheets are popovers, in the browser's top layer.
  if (cta.showPopover) {
    cta.popover = 'manual';
    cta.showPopover();
  }
}

window.fvPlus = {
  has: hasPlus,
  cta: showCta,
  /** true = slipp gjennom; false = stoppet (CTA vist). */
  gate(what) {
    if (hasPlus()) return true;
    showCta(what);
    return false;
  },
};

// Stille lagringsgate: bakgrunnsskriv (f.eks. leseposisjon under scrolling)
// skal ikke spamme CTA — de droppes bare. Synlige handlinger gates med CTA
// ved handlingspunktene i øyene (reading.js, user.js, tagging.js m.fl.).
try {
  const orig = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function (key, value) {
    if (!hasPlus() && GATED_KEYS.includes(key) && !onlyCopies(key, value)) return;
    orig(key, value);
  };
} catch {}
