// The reading page's island: reading mode, the reader's settings, reading
// position (IntersectionObserver → 'bible-reading-position'), reading tracking,
// copying with a reference and the jump to a verse. What opens when a verse is
// pressed is verse-panel.js; the study panel and the sheets are studium.js.

import {
  dwellFloorMs,
  dwellCapMs,
  chapterComplete,
  versesToRanges,
  rangesToVerses,
  recordRead,
  recordOpen,
  emptyProgress,
} from './reading-progress.js';
import { readStrings, intlLocale } from './locale.js';
import { parseVerseHash } from './verse-hash.js';
import { readJSON, writeJSON } from './store.js';
import { hideCommentariesTurnedOff } from './commentary-render.js';
import { hideMediaTurnedOff } from './media.js';
import './side-room.js';
import { initVersePanel } from './verse-panel.js';
import { play } from './live.js';
import './figures.js';

const t = readStrings(document.body);

const KEYS = {
  settings: 'bible-settings',
  position: 'bible-reading-position',
  progress: 'bible-reading-progress',
};

const rootPage = document.querySelector('[data-reading-root]');
if (rootPage) {
  const settings = () => readJSON(KEYS.settings, {});
  const bookId = parseInt(document.body.dataset.bookId || '0', 10);
  const chapter = parseInt(document.body.dataset.chapter || '0', 10);
  const bookSlug = document.body.dataset.bookSlug || '';
  const bookName = document.body.dataset.bookName || '';

  // ── Who is in the chapter: a face opens the card about that person ──
  for (const row of document.querySelectorAll('[data-who] .who-row')) {
    const faces = [...row.children];
    const cards = [...row.parentElement.querySelectorAll('.who-card')];
    const show = (chosen) => faces.forEach((face, i) => {
      face.setAttribute('aria-expanded', String(i === chosen));
      cards[i].hidden = i !== chosen;
    });
    faces.forEach((face, i) => {
      face.setAttribute('role', 'button');
      face.addEventListener('click', (e) => {
        // A press with ⌘ or the middle button is on its way to a new tab.
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        show(cards[i].hidden ? i : -1);
        play(cards[i].querySelector('.art'));
      });
      face.addEventListener('keydown', (e) => {
        if (e.key !== ' ') return;
        e.preventDefault();
        face.click();
      });
    });
    show(-1);
  }

  // ── Reading mode, and the text and the panel side by side (P) ─────
  // On <html>, where the page has already put the saved choice (VIEW_SCRIPT in
  // reading.tsx) before it was drawn.
  const view = document.documentElement.classList;
  function paintMode() {
    document.querySelectorAll('[data-reading-mode]').forEach((b) => b.setAttribute('aria-pressed', String(view.contains('rd-reading'))));
  }
  function setMode(mode) {
    view.toggle('rd-reading', mode === 'reading');
    view.toggle('rd-half', mode === 'panel');
    paintMode();
    const s = settings();
    s.layoutMode = mode;
    writeJSON(KEYS.settings, s);
  }
  paintMode();
  // The button is on and off: on a phone it is the only way out (#51).
  document.querySelectorAll('[data-reading-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setMode(view.contains('rd-reading') ? 'normal' : 'reading');
      btn.closest('[popover]')?.hidePopover?.();
    });
  });
  document.addEventListener('bibel:layout-mode', (e) => setMode(e.detail));

  // How far down the chapter the reader is: the line above the bottom bar.
  const progress = document.querySelector('[data-progress]');
  const verses = document.querySelector('[data-verses]');
  const paintProgress = () => {
    const end = verses.getBoundingClientRect().bottom + scrollY - innerHeight;
    progress.style.transform = `scaleX(${end > 0 ? Math.min(1, scrollY / end) : 0})`;
  };
  // A page kept from before the line was there has none.
  if (progress && verses) {
    addEventListener('scroll', paintProgress, { passive: true });
    paintProgress();
  }

  // Skriftstørrelsen gjelder hele siden og alle sider: text-size.js, lastet av
  // chrome.js (#271).

  // ── Innstillinger som standardvalg for lesesiden ─────────────────
  // bible/secondaryBible/verseMapping fra /innstillinger brukes når URL-en
  // ikke sier noe annet. Valgene på siden (utgavearket) setter
  // et sesjonsflagg så de vinner for resten av økten.
  const OVERRIDE_FLAG = 'bibel-url-override';
  const overridden = () => {
    try {
      return sessionStorage.getItem(OVERRIDE_FLAG) === '1';
    } catch {
      return false;
    }
  };
  document.querySelectorAll('[data-own-choice]').forEach((elm) => {
    elm.addEventListener(elm.tagName === 'SELECT' ? 'change' : 'click', () => {
      try {
        sessionStorage.setItem(OVERRIDE_FLAG, '1');
      } catch {}
    });
  });
  if (!overridden()) {
    const s = settings();
    const url = new URL(location.href);
    let changed = false;
    const applyParam = (name, value, def) => {
      if (url.searchParams.has(name)) return;
      if (value && value !== def) {
        url.searchParams.set(name, value);
        changed = true;
      }
    };
    // A chosen edition is the server's to show (fv-prefs, #182) — whatever the
    // interface language, with no redirect. Only an uploaded edition of the
    // reader's own lives in this browser alone, and needs the address to say so.
    if (String(s.bible || '').startsWith('user:')) applyParam('bible', s.bible, '');
    applyParam('secondary', s.secondaryBible, '');
    applyParam('mapping', s.verseMapping, 'osnb');
    if (changed) location.replace(url.pathname + url.search + url.hash);
  }

  // ── Visnings-toggles fra innstillingene ──────────────────────────
  {
    const s = settings();
    const hide = (sel) => document.querySelectorAll(sel).forEach((n) => (n.style.display = 'none'));
    if (s.showChapterInsights === false) hide('.insights-panel');
    if (s.showParallels === false) hide('[data-block-id="paralleller"]');
    if (s.showTimeline === false) hide('[data-block-id="tidslinje"]');
    if (s.showChapterSummary === false) hide('[data-block-id="sammendrag"]');
    if (s.showBookSummary === false) hide('[data-summary-kind="book"]');
    if (s.showChapterContext === false) hide('[data-block-id="kontekst"]');
    if (s.showImportantWords === false) hide('[data-block-id="viktige-ord"]');
    // Ett bryter per kommentarverk (#286): panelet, bokas innledning,
    // versets rad (verse-panel.js) og lesevisningen bærer data-commentary-work.
    hideCommentariesTurnedOff(s);
    hideMediaTurnedOff(s);
    // The book's row also has the commentaries' introductions: it goes when nothing in it is shown.
    const book = document.querySelector('[data-block-id="boka"]');
    if (book && [...book.querySelectorAll('.rd-summary')].every((n) => n.style.display === 'none')) book.style.display = 'none';
  }

  // ── Leseposisjon ({bookSlug, bookName, chapter, verse}) ──────────
  const verseEls = document.querySelectorAll('.verse[data-verse-num]');
  // The settings show this page in a frame beside the choices. Nobody is reading there.
  const shownInSettings = Boolean(window.frameElement);
  if (verseEls.length > 0 && !shownInSettings && 'IntersectionObserver' in window) {
    const visible = new Set();
    let saveTimer = null;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const n = parseInt(entry.target.dataset.verseNum, 10);
          if (entry.isIntersecting) visible.add(n);
          else visible.delete(n);
        }
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
          if (visible.size === 0) return;
          const verse = Math.min(...visible);
          writeJSON(KEYS.position, { bookSlug, bookName, chapter, verse, updatedAt: Date.now() });
        }, 800);
      },
      { rootMargin: '0px 0px -60% 0px' },
    );
    verseEls.forEach((v) => observer.observe(v));
  }

  // ── Lesesporing (#16) ────────────────────────────────────────────
  //
  // Tid måles PER VERS, ikke per side: måler man total tid og total dekning
  // hver for seg, kan begge oppfylles uten at noe er lest (parker fanen, scroll
  // så til bunns). Tid mens fanen er skjult teller ikke, og hvert vers har et
  // tak, så en side som blir stående åpen ikke bygger opp kreditt.
  //
  // `manual` skriver ingenting automatisk — verken lesing eller åpning. Det er
  // en personvern-innstilling, ikke bare en preferanse.
  const progressKeyOf = () => `${bookId}-${chapter}`;
  const readProgressAll = () => readJSON(KEYS.progress, {}) || {};
  const progressEntry = () => readProgressAll()[progressKeyOf()] || emptyProgress();

  function saveProgress(entry) {
    const all = readProgressAll();
    all[progressKeyOf()] = entry;
    writeJSON(KEYS.progress, all);
    paintChapterRead(entry);
    document.dispatchEvent(new CustomEvent('bibel:chapter-read'));
  }

  const trackingMode = () => (shownInSettings ? 'manual' : settings().readTracking || 'suggest');

  function paintChapterRead(entry) {
    const btn = document.querySelector('[data-chapter-read]');
    if (!btn) return;
    const done = (entry.count ?? 0) > 0;
    btn.setAttribute('aria-pressed', done ? 'true' : 'false');
    btn.classList.toggle('is-read', done);
    const label = btn.querySelector('[data-crr-label]');
    if (!label) return;
    if (!done) {
      label.textContent = btn.dataset.labelMark || t('rd.markRead');
      return;
    }
    // Sidens språk, ikke nettleserens: en norsk side skal ikke vise 7/28/2026.
    const when = entry.lastAt
      ? new Date(entry.lastAt).toLocaleDateString(intlLocale())
      : null;
    const times = (entry.count ?? 0) > 1 ? ` · ${entry.count} ${btn.dataset.labelTimes || ''}`.trimEnd() : '';
    // Fallbacken går gjennom ordboka, ikke til norsk: en manglende
    // data-label skal vises som en MISS (nøkkelen), ikke som norsk tekst på en
    // engelsk side — samme regel som `makeT` på serveren.
    label.textContent = when
      ? `${btn.dataset.labelLastRead || t('rd.lastRead')} ${when}${times}`
      : `${btn.dataset.labelRead || t('rd.read')}${times}`;
  }

  function markChapterRead(at) {
    if (!window.fvPlus?.gate(t('is.readTracking'))) return;
    saveProgress(recordRead(progressEntry(), at === undefined ? Date.now() : at));
  }

  function unmarkChapter() {
    const all = readProgressAll();
    delete all[progressKeyOf()];
    writeJSON(KEYS.progress, all);
    paintChapterRead(emptyProgress());
  }

  const chapterBtn = document.querySelector('[data-chapter-read]');
  if (chapterBtn && bookId && chapter) {
    chapterBtn.hidden = false;
    paintChapterRead(progressEntry());
    chapterBtn.addEventListener('click', () => {
      if ((progressEntry().count ?? 0) > 0) unmarkChapter();
      else markChapterRead();
    });
  }

  function markVersesRead(nums) {
    if (!nums.length) return;
    if (!window.fvPlus?.gate(t('is.readTracking'))) return;
    const entry = progressEntry();
    const merged = versesToRanges([...rangesToVerses(entry.verses), ...nums]);
    const total = parseInt(document.body.dataset.totalVerses || '0', 10);
    if (chapterComplete(rangesToVerses(merged).length, total)) {
      saveProgress(recordRead(entry, Date.now()));
    } else {
      saveProgress({ ...entry, verses: merged });
    }
  }

  initVersePanel({
    isRead: (n) => (progressEntry().count ?? 0) > 0 || rangesToVerses(progressEntry().verses).includes(n),
    markRead: (n) => markVersesRead([n]),
  });

  // Marker et tekstUTVALG som lest — «jeg leste Matt 5:1-20 i dag».
  const selectionBtn = document.querySelector('[data-mark-selection-read]');
  if (selectionBtn) {
    const versesRoot = document.querySelector('[data-verses]');
    document.addEventListener('selectionchange', () => {
      const sel = window.getSelection();
      const inside =
        sel && !sel.isCollapsed && versesRoot && versesRoot.contains(sel.anchorNode) && versesRoot.contains(sel.focusNode);
      selectionBtn.hidden = !inside;
      if (inside) selectionBtn.style.top = `${(document.querySelector('.site-header')?.offsetHeight ?? 0) + 8}px`;
    });
    selectionBtn.addEventListener('click', () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) return;
      const range = sel.getRangeAt(0);
      const nums = [];
      document.querySelectorAll('.verse[data-verse-num]').forEach((v) => {
        if (range.intersectsNode(v)) nums.push(parseInt(v.dataset.verseNum, 10));
      });
      markVersesRead(nums.filter(Number.isFinite));
      sel.removeAllRanges();
      selectionBtn.hidden = true;
    });
  }

  if (verseEls.length > 0 && 'IntersectionObserver' in window && trackingMode() !== 'manual') {
    // Åpning telles én gang per sidelast — ikke lesing, bare «her var jeg».
    saveProgress(recordOpen(progressEntry()));

    const dwell = new Map(); // versnummer → akkumulerte ms
    const since = new Map(); // versnummer → tidspunkt det ble synlig
    const wordCount = new Map();
    const readVerses = new Set();
    const totalVerses = parseInt(document.body.dataset.totalVerses || '0', 10) || verseEls.length;

    verseEls.forEach((v) => {
      const n = parseInt(v.dataset.verseNum, 10);
      const text = v.querySelector('[data-verse-text]')?.textContent || v.textContent || '';
      wordCount.set(n, text.trim().split(/\s+/).filter(Boolean).length);
    });

    function settle(n, now) {
      const start = since.get(n);
      if (start == null) return;
      since.delete(n);
      const words = wordCount.get(n) ?? 0;
      const added = Math.min(now - start, dwellCapMs(words));
      const total = (dwell.get(n) ?? 0) + added;
      dwell.set(n, total);
      if (total >= dwellFloorMs(words)) readVerses.add(n);
    }

    function settleAll() {
      const now = Date.now();
      for (const n of [...since.keys()]) settle(n, now);
    }

    let completed = false;
    function checkComplete() {
      if (completed || !chapterComplete(readVerses.size, totalVerses)) return;
      completed = true;
      if (trackingMode() === 'auto') markChapterRead();
      else showSuggestion();
    }

    function showSuggestion() {
      const bar = document.querySelector('[data-read-suggestion]');
      if (!bar || (progressEntry().count ?? 0) > 0) return;
      bar.hidden = false;
      bar.querySelector('[data-suggestion-yes]')?.addEventListener(
        'click',
        () => {
          markChapterRead();
          bar.hidden = true;
        },
        { once: true },
      );
      bar.querySelector('[data-suggestion-no]')?.addEventListener('click', () => { bar.hidden = true; }, { once: true });
    }

    const dwellObserver = new IntersectionObserver(
      (entries) => {
        const now = Date.now();
        for (const entry of entries) {
          const n = parseInt(entry.target.dataset.verseNum, 10);
          if (entry.isIntersecting) {
            if (!document.hidden) since.set(n, now);
          } else {
            settle(n, now);
          }
        }
        checkComplete();
      },
      { threshold: 0.6 },
    );
    verseEls.forEach((v) => dwellObserver.observe(v));

    // Bakgrunnstid teller ikke: fryser ved skjult fane, starter på nytt etterpå.
    const away = (gone) => {
      if (gone) {
        settleAll();
        checkComplete();
      } else {
        const now = Date.now();
        document.querySelectorAll('.verse[data-verse-num]').forEach((v) => {
          const rect = v.getBoundingClientRect();
          if (rect.top < window.innerHeight && rect.bottom > 0) since.set(parseInt(v.dataset.verseNum, 10), now);
        });
      }
    };
    document.addEventListener('visibilitychange', () => away(document.hidden));
    // Det samme når noe dekker hele teksten (watch-story.js).
    document.addEventListener('bibel:page-covered', (e) => away(e.detail));
    window.addEventListener('pagehide', () => {
      settleAll();
      const partial = versesToRanges([...readVerses]);
      const entry = progressEntry();
      if (partial && (entry.count ?? 0) === 0 && partial !== entry.verses) {
        saveProgress({ ...entry, verses: versesToRanges([...rangesToVerses(entry.verses), ...readVerses]) });
      }
    });
  }

  // ── Kopiering med referanse (settings.copyVerseNumbers) ──────────
  document.querySelector('[data-verses]')?.addEventListener('copy', (e) => {
    if (settings().copyVerseNumbers === false) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    const inVerses = (node) => node && (node.nodeType === 1 ? node : node.parentElement)?.closest('.verse');
    const startV = inVerses(range.startContainer);
    const endV = inVerses(range.endContainer);
    if (!startV || !endV) return;
    // «Joh 3,16–18»: the label of the first verse, with the last one's number.
    const to = endV.dataset.verseNum;
    const dash = /^n[bn]/.test(document.documentElement.lang) ? '–' : '-';
    const ref = startV.dataset.ref + (startV === endV ? '' : `${dash}${to}`);
    e.clipboardData.setData('text/plain', `${sel.toString().trim()}\n— ${ref}`);
    e.preventDefault();
  });

  // ── Hopp til vers fra hash + marker versene hoppet gjaldt (#91) ──
  //
  // Uten merket landet leseren midt i kapittelet uten spor av hvilke vers
  // referansen gjaldt: «Romerne 12:14-15» ser ut som tretti andre linjer når
  // man først står der. Rekka kommer fra ADRESSEN (`#v14-15`) — hele kjeden fra
  // etiketten til markeringen går gjennom `verse-hash.js`.
  //
  // The picture in the band leads to its verse without a new page, so this is
  // done for every new hash, and the marks of the one before are taken away.
  const jumpToHash = () => {
    document.querySelectorAll('.is-jump-target').forEach((verse) => verse.classList.remove('is-jump-target'));
    const jump = parseVerseHash(location.hash);
    const jumpTarget = jump && document.getElementById(`v${jump.start}`);
    if (!jumpTarget) return;
    for (let n = jump.start; n <= jump.end; n++) {
      document.getElementById(`v${n}`)?.classList.add('is-jump-target');
    }
    // HASHEN MÅ PEKE PÅ ET ELEMENT SOM FINNES. `#v14-15` har ingen `id` å lande
    // på, og Chrome 153 ruller da tilbake til TOPPEN når sida er ferdig lastet —
    // etter at hoppet under alt har skjedd. Leseren som fulgte «Romerne
    // 12:14-15» havnet øverst i kapittelet (#120). Et tomt anker med nøyaktig
    // den id-en i målverset gir nettleseren noe å lande på.
    const ankerId = decodeURIComponent(location.hash.slice(1));
    if (ankerId && !document.getElementById(ankerId)) {
      const anker = document.createElement('span');
      anker.id = ankerId;
      anker.className = 'jump-anker';
      jumpTarget.prepend(anker);
    }
    setTimeout(() => jumpTarget.scrollIntoView({ block: 'center' }), 50);
  };
  jumpToHash();
  window.addEventListener('hashchange', jumpToHash);
}
