// KLIENT-ØYENE — det nivået `bun test` ikke så før.
//
// Koden i `public/js/` kjører bare i en nettleser, og det hullet var dyrt: to
// defekter i lesesporingen (#16) slapp gjennom 143 grønne tester og ble først
// funnet ved manuell klikking. Begge var DOM-WIRING, ikke logikk:
//
//   1. Datoen brukte nettleserens locale i stedet for sidens («7/28/2026» på en
//      norsk side).
//   2. Lesekartet hydrerte ikke fra localStorage, så et kapittel du nettopp
//      markerte var usynlig til sync hadde gått.
//
// happy-dom gir oss document/localStorage/window i bun test. IntersectionObserver
// og Page Visibility STUBBES bevisst: da kan vi drive målingen deterministisk
// framfor å vente på ekte scrolling — bedre enn en ekte nettleser til dette.
//
// Modulene i public/js kjører ved import (topp-nivå side-effekter), så DOM-en
// må bygges FØR `await import(...)`, og importen må cache-bustes per test.

import { afterEach, beforeEach, describe, expect, test, setDefaultTimeout } from 'bun:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { makeT } from '../src/lib/i18n.ts';
import { VersePanel } from '../src/views/verse-panel.tsx';

// The panel's markup comes from the page's own view, which reaches the database module.
setDefaultTimeout(DB_TEST_TIMEOUT_MS);

let bust = 0;

/** Fersk import av en øy — modulene har side-effekter og skal kjøre på nytt. */
async function loadIsland(name: string) {
  return import(`../public/js/${name}.js?t=${bust++}`);
}

/** Minimal IntersectionObserver vi styrer selv. */
class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];
  targets: Element[] = [];
  constructor(public cb: (entries: { target: Element; isIntersecting: boolean }[]) => void) {
    FakeIntersectionObserver.instances.push(this);
  }
  observe(el: Element) {
    this.targets.push(el);
  }
  disconnect() {
    this.targets = [];
  }
  /** Send inn synlighet for gitte versnumre. */
  fire(nums: number[], isIntersecting: boolean) {
    const entries = this.targets
      .filter((t) => nums.includes(Number((t as HTMLElement).dataset.verseNum)))
      .map((target) => ({ target, isIntersecting }));
    if (entries.length) this.cb(entries);
  }
}

function setupDom(body: string, opts: { lang?: string; plus?: boolean } = {}) {
  document.documentElement.lang = opts.lang ?? 'nb';
  document.documentElement.className = '';
  document.body.innerHTML = body;
  // What the server has about a verse is not what is tested here.
  globalThis.fetch = (() => Promise.reject(new Error('no network'))) as unknown as typeof fetch;
  localStorage.clear();
  FakeIntersectionObserver.instances = [];
  (globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = FakeIntersectionObserver;
  // fv-auth=2 er plus-signalet plus.js leser (samme cookie som i prod).
  document.cookie = `fv-auth=${opts.plus === false ? '1' : '2'}; path=/`;
  // Øyene spør window.fvPlus. Testene som laster plus.js får den EKTE porten —
  // den overskriver denne stubben — mens de øvrige slipper å dra den inn.
  (window as unknown as { fvPlus: unknown }).fvPlus = {
    has: () => opts.plus ?? true,
    gate: () => opts.plus ?? true,
    cta: () => {},
  };
}

/**
 * Laster øyene i SAMME rekkefølge som layout.tsx: plus.js FØR de andre, fordi
 * den patcher `localStorage.setItem` og dropper skriv til gatede nøkler for
 * ikke-plus. Testes sammensatt, ellers ville vi bevist noe appen ikke gjør.
 */
async function loadWithPlusGate(island: string) {
  await loadIsland('plus');
  return loadIsland(island);
}

beforeEach(() => {
  // URL må settes: på about:blank fester ikke cookies seg, og plus.js leser
  // plus-status fra fv-auth-cookien.
  GlobalRegistrator.register({ url: 'https://bible.flogvit.com/' });
});

afterEach(async () => {
  await GlobalRegistrator.unregister();
});

// ── reading.js: kapittel-ringen ─────────────────────────────────────

/** Open each verse and press «Marker som lest» in its panel. */
function markVerses(...nums: number[]) {
  for (const n of nums) {
    (document.querySelector(`.verse[data-verse-num="${n}"] .verse-text`) as HTMLElement).click();
    (document.querySelector('[data-verse-read-toggle]') as HTMLButtonElement).click();
  }
}

const CHAPTER_DOM = (verses: number) => `
  <div data-reading-root>
    <button data-chapter-read hidden aria-pressed="false"
      data-label-mark="Marker som lest" data-label-read="Lest"
      data-label-last-read="Sist lest" data-label-times="ganger">
      <span data-crr-dial></span><span data-crr-label>Marker som lest</span>
    </button>
    <div data-read-suggestion hidden>
      <button data-suggestion-yes>Ja</button><button data-suggestion-no>Nei</button>
    </div>
    <section class="verses" data-verses>
      ${Array.from({ length: verses }, (_, i) => `
        <div class="verse" data-verse-num="${i + 1}" data-verse-id="x-1-${i + 1}">
          <button class="verse-number" form="verse-details" name="vers" value="1mos-1-${i + 1}" data-verse-open aria-label="1. Mosebok 1,${i + 1}">${i + 1}</button>
          <span class="verse-text" data-verse-text><span data-verse-plain>Et vers med noen få ord i seg her.</span></span>
        </div>`).join('')}
    </section>
    <form id="verse-details" action="/nb/vers"></form>
    ${VersePanel({ t: makeT('nb'), lang: 'nb' })}
  </div>`;

function withBodyData(bookId = 1, chapter = 1, totalVerses = 10) {
  Object.assign(document.body.dataset, {
    bookId: String(bookId),
    chapter: String(chapter),
    maxChapter: '50',
    bookSlug: '1mos',
    bookName: '1. Mosebok',
    totalVerses: String(totalVerses),
  });
}

describe('reading.js — kapittel-ringen', () => {
  test('ringen vises og kan markere kapittelet som lest', async () => {
    setupDom(CHAPTER_DOM(10));
    withBodyData();
    await loadIsland('reading');

    const btn = document.querySelector('[data-chapter-read]') as HTMLButtonElement;
    expect(btn.hidden).toBe(false);

    btn.click();
    const stored = JSON.parse(localStorage.getItem('bible-reading-progress')!);
    expect(stored['1-1'].count).toBe(1);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
  });

  test('DATOEN følger sidens språk, ikke nettleserens (regresjon #16)', async () => {
    setupDom(CHAPTER_DOM(10), { lang: 'nb' });
    withBodyData();
    await loadIsland('reading');

    (document.querySelector('[data-chapter-read]') as HTMLButtonElement).click();
    const label = document.querySelector('[data-crr-label]')!.textContent!;
    // Norsk gir «28.7.2026», amerikansk «7/28/2026». Skråstrek = feil locale.
    expect(label).not.toContain('/');
    expect(label).toContain('Sist lest');
  });

  test('nytt klikk avmarkerer i stedet for å telle opp', async () => {
    setupDom(CHAPTER_DOM(10));
    withBodyData();
    await loadIsland('reading');

    const btn = document.querySelector('[data-chapter-read]') as HTMLButtonElement;
    btn.click();
    btn.click();
    expect(JSON.parse(localStorage.getItem('bible-reading-progress')!)['1-1']).toBeUndefined();
  });

  test('gratisbruker kan ikke markere et kapittel som lest', async () => {
    setupDom(CHAPTER_DOM(10), { plus: false });
    withBodyData();
    await loadWithPlusGate('reading');

    (document.querySelector('[data-chapter-read]') as HTMLButtonElement).click();
    const raw = localStorage.getItem('bible-reading-progress');
    const entry = raw ? JSON.parse(raw)['1-1'] : null;
    expect(entry?.count ?? 0).toBe(0);

    // GRENSE FOR HARNESSEN: plus.js har i tillegg en stille skrivesperre som
    // patcher `localStorage.setItem` og dropper gatede nøkler helt. happy-dom
    // lar seg ikke patche slik, så den delen kan ikke dekkes her — den ble
    // verifisert manuelt i Chrome 2026-07-28. Denne testen dekker den
    // brukersynlige porten: klikket registrerer ingen lesing.
  });
});

test('a page from before the verse numbers were buttons still opens a verse (#332)', async () => {
  // The browser keeps a page up to a day, and `verse-panel.js` is imported without a version.
  setupDom(CHAPTER_DOM(2).replace(
    /<button class="verse-number"[^>]*value="([^"]+)"([^>]*)>(\d+)<\/button>/g,
    '<a class="verse-number" href="/nb/vers/$1?bible=kjv"$2>$3</a>',
  ));
  document.querySelectorAll('.vc, .vc-hint').forEach((n) => n.remove()); // Nor the text to copy (#615).
  withBodyData();
  const asked: string[] = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (url: string) => {
    asked.push(String(url));
    return new Response('<div data-verse-rows></div>');
  }) as unknown as typeof fetch;
  try {
    await loadIsland('reading');
    (document.querySelector('.verse[data-verse-num="2"] .verse-text') as HTMLElement).click();
    expect(asked).toEqual(['https://bible.flogvit.com/nb/vers/1mos-1-2?bible=kjv']);
  } finally {
    globalThis.fetch = realFetch;
  }
});

describe('reading.js — visningsmodus (#51)', () => {
  const MODE_DOM = `
    <div data-reading-root>
      <button data-reading-mode aria-pressed="false">Lesemodus</button>
      <section class="verses" data-verses></section>
    </div>`;
  const button = () => document.querySelector('[data-reading-mode]') as HTMLButtonElement;
  const view = () => document.documentElement.classList;
  const saved = () => JSON.parse(localStorage.getItem('bible-settings')!).layoutMode;

  test('lesemodus slår seg AV igjen ved nytt klikk, og valget huskes', async () => {
    // Modusen skjuler headeren og bunnlinja, så knappen er eneste vei ut.
    setupDom(MODE_DOM);
    withBodyData();
    await loadIsland('reading');

    button().click();
    expect(view().contains('rd-reading')).toBe(true);
    expect(button().getAttribute('aria-pressed')).toBe('true');
    expect(saved()).toBe('reading');

    button().click();
    expect(view().contains('rd-reading')).toBe(false);
    expect(button().getAttribute('aria-pressed')).toBe('false');
    expect(saved()).toBe('normal');
  });

  test('tekst og panel side om side (P) og lesemodus utelukker hverandre', async () => {
    setupDom(MODE_DOM);
    withBodyData();
    await loadIsland('reading');

    document.dispatchEvent(new CustomEvent('bibel:layout-mode', { detail: 'panel' }));
    expect([view().contains('rd-half'), view().contains('rd-reading')]).toEqual([true, false]);
    button().click();
    expect([view().contains('rd-half'), view().contains('rd-reading')]).toEqual([false, true]);
  });
});

describe('reading.js — vers- og utvalgsmarkering', () => {
  test('enkeltvers samles som intervaller', async () => {
    setupDom(CHAPTER_DOM(10));
    withBodyData(1, 1, 10);
    await loadIsland('reading');

    markVerses(1, 2, 3);

    const entry = JSON.parse(localStorage.getItem('bible-reading-progress')!)['1-1'];
    expect(entry.verses).toBe('1-3');
    expect(entry.count).toBe(0);
  });

  test('90 % dekning ruller opp til fullført lesing og rydder delvis-tilstanden', async () => {
    setupDom(CHAPTER_DOM(10));
    withBodyData(1, 1, 10);
    await loadIsland('reading');

    markVerses(1, 2, 3, 4, 5, 6, 7, 8, 9);

    const entry = JSON.parse(localStorage.getItem('bible-reading-progress')!)['1-1'];
    expect(entry.count).toBe(1);
    expect(entry.verses).toBeUndefined();
  });
});

describe('reading.js — dwell-måling', () => {
  test('lyn-scroll gir INGEN lesing: versene rekker ikke sitt gulv', async () => {
    setupDom(CHAPTER_DOM(10));
    withBodyData(1, 1, 10);
    await loadIsland('reading');

    const obs = FakeIntersectionObserver.instances.at(-1)!;
    const alle = Array.from({ length: 10 }, (_, i) => i + 1);
    obs.fire(alle, true);
    obs.fire(alle, false); // ut igjen umiddelbart — ingen tid akkumulert

    const entry = JSON.parse(localStorage.getItem('bible-reading-progress')!)['1-1'];
    expect(entry.count).toBe(0);
  });

  test('åpning telles som opens, aldri som lest', async () => {
    setupDom(CHAPTER_DOM(10));
    withBodyData();
    await loadIsland('reading');

    const entry = JSON.parse(localStorage.getItem('bible-reading-progress')!)['1-1'];
    expect(entry.opens).toBe(1);
    expect(entry.count).toBe(0);
  });

  test('manuell modus måler INGENTING — heller ikke åpninger (personvern)', async () => {
    setupDom(CHAPTER_DOM(10));
    withBodyData();
    localStorage.setItem('bible-settings', JSON.stringify({ readTracking: 'manual' }));
    await loadIsland('reading');

    expect(localStorage.getItem('bible-reading-progress')).toBeNull();
  });
});

// ── user.js: deling av manuskripter (#15, del 1) ─────────────────────
//
// Hele delingsflaten bygges i nettleseren, og er derfor usynlig for
// page-contract og link-prefix (som leser SSR-HTML). Det som må holde er
// TILSTANDSMASKINEN: finnes en lenke, skal den VISES framfor «Lag lenke» —
// ellers ser hvert klikk ut som en ny lenke — og etter tilbaketrekking skal
// lenken være borte fra skjermen, ikke bare i basen.

const SHARE_DOM = `
  <div data-user-page="devotional-view" data-slug="delt-andakt-test">
    <article class="devotional-article" data-article></article>
    <p class="user-empty" data-empty hidden></p>
  </div>`;

/** Manuskriptet øya finner i localStorage (samme form som user.js skriver). */
function seedDevotional() {
  localStorage.setItem(
    'bible-devotionals',
    JSON.stringify([
      {
        id: 'dev-1',
        slug: 'delt-andakt-test',
        title: 'Om håpet',
        versions: [{ id: 'v1', content: 'Tekst', locked: false }],
        updatedAt: 1,
      },
    ]),
  );
}

/** Stub for /api/shares. Returnerer kall-loggen så testene kan se metoden. */
function stubShareApi(initial: { token: string } | null) {
  const calls: { method: string; url: string; body: unknown }[] = [];
  let token = initial?.token ?? null;
  (globalThis as unknown as { fetch: unknown }).fetch = async (url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET';
    const body = init?.body ? JSON.parse(String(init.body)) : null;
    calls.push({ method, url: String(url), body });
    if (method === 'GET') {
      return Response.json({ shares: token ? [{ token, itemId: 'dev-1', createdAt: 1 }] : [] });
    }
    if (method === 'DELETE') {
      token = null;
      return Response.json({ revoked: true });
    }
    token = body?.regenerate ? 'token-nytt' : 'token-nytt';
    return Response.json({ share: { token, itemId: 'dev-1', createdAt: 2 } });
  };
  return calls;
}

/** Ventetid for øyas GET av eksisterende lenker (mikrotask-kø). */
const settle = () => new Promise((r) => setTimeout(r, 0));

describe('user.js — deling av manuskript', () => {
  test('uten lenke vises «Lag lenke», ikke et tomt felt', async () => {
    setupDom(SHARE_DOM);
    seedDevotional();
    stubShareApi(null);
    await loadIsland('user');
    await settle();

    const create = document.querySelector('.share-block .user-btn') as HTMLElement;
    expect(create.hidden).toBe(false);
    expect((document.querySelector('.share-row') as HTMLElement).hidden).toBe(true);
  });

  test('finnes lenken alt, vises DEN — et nytt klikk skal ikke se ut som en ny lenke', async () => {
    setupDom(SHARE_DOM);
    seedDevotional();
    stubShareApi({ token: 'token-gammelt' });
    await loadIsland('user');
    await settle();

    const input = document.querySelector('.share-link') as HTMLInputElement;
    expect(input.value).toContain('/delt/token-gammelt');
    // Lokalisert lenke, som alle interne lenker i øyene (#33).
    expect(input.value).toContain('/nb/delt/');
    expect((document.querySelector('.share-row') as HTMLElement).hidden).toBe(false);
  });

  test('«Lag lenke» viser lenken uten at siden lastes på nytt', async () => {
    setupDom(SHARE_DOM);
    seedDevotional();
    const calls = stubShareApi(null);
    await loadIsland('user');
    await settle();

    (document.querySelector('.share-block .user-btn') as HTMLButtonElement).click();
    await settle();

    expect(calls.some((c) => c.method === 'POST' && (c.body as { itemId: string }).itemId === 'dev-1')).toBe(true);
    expect((document.querySelector('.share-link') as HTMLInputElement).value).toContain('/delt/token-nytt');
  });

  test('tilbaketrekking fjerner lenken fra skjermen og sier det', async () => {
    setupDom(SHARE_DOM);
    seedDevotional();
    const calls = stubShareApi({ token: 'token-gammelt' });
    await loadIsland('user');
    await settle();

    const revoke = [...document.querySelectorAll('.share-block .user-btn-ghost')].find(
      (b) => b.textContent === 'u.shareRevoke',
    ) as HTMLButtonElement;
    revoke.click();
    await settle();

    expect(calls.some((c) => c.method === 'DELETE')).toBe(true);
    expect((document.querySelector('.share-row') as HTMLElement).hidden).toBe(true);
    expect((document.querySelector('.share-status') as HTMLElement).textContent).toBe('u.shareRevoked');
  });
});

// ── user.js: lesekartet ─────────────────────────────────────────────

const MAP_DOM = `
  <strong data-stat-chapters>0</strong><span data-map-meter></span>
  <div data-reading-map data-total="3">
    <a data-map-book="1" href="#rm-1"><span class="rm-book-name"></span><span class="rm-book-bar"><span></span></span></a>
    <section class="rm-open" id="rm-1" aria-label="1. Mosebok">
      <span data-map-count></span>
      <a data-level="0" data-chapter="1" aria-label="1. Mosebok 1"></a>
      <a data-level="0" data-chapter="2" aria-label="1. Mosebok 2"></a>
      <a data-level="0" data-chapter="3" aria-label="1. Mosebok 3"></a>
      <button data-mark-book="1">✓</button>
    </section>
  </div>
  <div data-map-when hidden>
    <select data-map-when-year></select>
    <button data-map-when-ok>OK</button>
    <button data-map-when-unknown>Vet ikke</button>
  </div>`;

describe('user.js — lesekartet', () => {
  test('HYDRERER fra localStorage, så nymarkerte kapitler er synlige (regresjon #16)', async () => {
    setupDom(MAP_DOM);
    // SSR-en rendrer fra serveren; denne lesingen har ikke rukket å synke.
    localStorage.setItem(
      'bible-reading-progress',
      JSON.stringify({ '1-2': { firstAt: 1, lastAt: 1, count: 1, opens: 1 } }),
    );
    await loadIsland('user');

    const cell = document.querySelector('#rm-1 [data-chapter="2"]') as HTMLElement;
    expect(cell.dataset.level).toBe('1');
  });

  test('bulk-markering med «vet ikke» lagrer uten tidspunkt', async () => {
    setupDom(MAP_DOM);
    await loadIsland('user');

    (document.querySelector('[data-mark-book="1"]') as HTMLButtonElement).click();
    expect((document.querySelector('[data-map-when]') as HTMLElement).hidden).toBe(false);
    (document.querySelector('[data-map-when-unknown]') as HTMLButtonElement).click();

    const stored = JSON.parse(localStorage.getItem('bible-reading-progress')!);
    expect(Object.keys(stored).sort()).toEqual(['1-1', '1-2', '1-3']);
    expect(stored['1-1'].lastAt).toBeNull();
    expect(stored['1-1'].count).toBe(1);
  });

  test('bulk-markering med årstall setter et tidspunkt i det året', async () => {
    setupDom(MAP_DOM);
    await loadIsland('user');

    (document.querySelector('[data-mark-book="1"]') as HTMLButtonElement).click();
    const year = document.querySelector('[data-map-when-year]') as HTMLSelectElement;
    expect(year.options.length).toBeGreaterThan(10);
    year.value = '2019';
    (document.querySelector('[data-map-when-ok]') as HTMLButtonElement).click();

    const stored = JSON.parse(localStorage.getItem('bible-reading-progress')!);
    expect(new Date(stored['1-1'].lastAt).getUTCFullYear()).toBe(2019);
  });

  test('bulk-markering maler cellene umiddelbart', async () => {
    setupDom(MAP_DOM);
    await loadIsland('user');

    (document.querySelector('[data-mark-book="1"]') as HTMLButtonElement).click();
    (document.querySelector('[data-map-when-unknown]') as HTMLButtonElement).click();

    const levels = [...document.querySelectorAll('[data-chapter]')].map((c) => (c as HTMLElement).dataset.level);
    expect(levels).toEqual(['1', '1', '1']);
  });
});

// flogvit-com-konto#62: the plus prompt's «Log in» comes back to this page.
describe('plus.js — innlogging fra plus-oppfordringen', () => {
  test('utlogget sendes tilbake til siden oppfordringen sto på', async () => {
    setupDom('', { lang: 'en' });
    document.cookie = 'fv-auth=; path=/; max-age=0';
    history.replaceState(null, '', '/en/rom/8?bible=osnb');
    await loadIsland('plus');
    (window as unknown as { fvPlus: { cta: (what: string) => void } }).fvPlus.cta('notes');
    const login = [...document.querySelectorAll('.plus-cta-link')]
      .map((a) => a.getAttribute('href'))
      .find((h) => h?.includes('/logg-inn'));
    expect(login).toBe('/en/logg-inn?return=' + encodeURIComponent('https://bible.flogvit.com/en/rom/8?bible=osnb'));
  });
});
