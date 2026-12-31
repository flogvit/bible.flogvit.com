// The study panel and the sheets of the reading page (#337): book and chapter,
// edition, text. All of them are popovers the page opens by itself
// (`popovertarget`); what is here is what needs a script — the search among the
// editions, the chapters of another book, and remembering the reader's choices.
// The commentary's reading view is at the end. reading.js owns the text.

import { readStrings, localeHref } from './locale.js';
import { el, WIDE } from './dom.js';
import { showPictures } from './chapter-pictures.js';
import { markRead, whenReadChanges } from './read-chapters.js';
import { hasPlus } from './fv-auth.js';
import { readJSON, writeJSON } from './store.js';
import { markSaved } from './saved-fields.js';
import { commentaryOn } from './commentary-render.js';

const t = readStrings(document.body);

const KEYS = {
  settings: 'bible-settings',
  devotionals: 'bible-devotionals',
};

const settings = () => readJSON(KEYS.settings, {}) || {};
function saveSetting(name, value) {
  writeJSON(KEYS.settings, { ...settings(), [name]: value });
}

// ── The study panel ────────────────────────────────────────────────
const study = document.querySelector('[data-study-panel]');
if (study) {
  // A sheet that is closed opens on the list again.
  study.addEventListener('toggle', (e) => {
    if (e.target === study && e.newState === 'closed') study.querySelectorAll('.fl-drill[open]').forEach((d) => (d.open = false));
  });
  // The drawings of a list are in a large file, which is fetched when the list is opened.
  study.addEventListener('toggle', ({ target }) => {
    if (target.open) target.querySelectorAll('use[data-href]').forEach((use) => {
      use.setAttribute('href', use.dataset.href);
      delete use.dataset.href;
    });
  }, true);
  // From a narrow window to a wide one: the panel stands in the column, and is
  // no longer a sheet on top.
  window.matchMedia(WIDE).addEventListener('change', () => {
    document.querySelectorAll('[popover="auto"]:popover-open').forEach((p) => p.hidePopover());
  });

  // The reader's manuscripts on this chapter ('bible-devotionals', 'joh-3-…').
  const list = study.querySelector('[data-chapter-devotionals]');
  const prefix = list.dataset.chapterPrefix;
  const found = readJSON(KEYS.devotionals, []).filter((d) => (d.verses || []).some((v) => v.startsWith(prefix)));
  for (const d of found) {
    const li = el('li');
    const a = el('a', null, d.title || t('is.untitled'));
    a.href = localeHref(`/manuskripter/${d.slug}`);
    li.append(a);
    list.append(li);
  }
  list.closest('.fl-drill').hidden = found.length === 0 && !hasPlus();
}

// ── The width of the panel (drag; double click → half) ─────────────
const resizer = document.querySelector('[data-sidebar-resize]');
const page = document.querySelector('[data-reading-root]');
if (resizer && page) {
  const setWidth = (px) => page.style.setProperty('--rd-side', `${Math.round(Math.min(Math.max(px, 260), window.innerWidth * 0.6))}px`);
  const saved = settings().sidebarWidth;
  if (saved) setWidth(saved);
  const right = () => resizer.parentElement.getBoundingClientRect().right;
  resizer.addEventListener('pointerdown', (e) => {
    resizer.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  resizer.addEventListener('pointermove', (e) => {
    if (resizer.hasPointerCapture(e.pointerId)) setWidth(right() - e.clientX);
  });
  resizer.addEventListener('pointerup', () => {
    const width = parseInt(page.style.getPropertyValue('--rd-side'), 10);
    if (width) saveSetting('sidebarWidth', width);
  });
  resizer.addEventListener('dblclick', () => {
    page.style.removeProperty('--rd-side');
    document.dispatchEvent(new CustomEvent('bibel:layout-mode', { detail: 'panel' }));
  });
}

// ── Book and chapter: a book shows its chapters before it leads away ─
const grid = document.querySelector('[data-picker-grid]');
if (grid) {
  const { currentSlug, currentChapter } = grid.dataset;
  const books = document.querySelectorAll('[data-picker-slug]');
  // In the sheet the chapters have their pictures; in the column of a wide screen they are numbers.
  const wide = matchMedia(WIDE);
  const showRead = () => markRead(grid, Number(grid.dataset.bookId), t);
  showRead();
  whenReadChanges(showRead);
  const pictured = () => {
    showRead();
    if (!wide.matches) showPictures(grid, Number(grid.dataset.bookId));
  };
  grid.closest('[popover]').addEventListener('beforetoggle', (e) => {
    if (e.newState === 'open') pictured();
  });
  wide.addEventListener('change', () => grid.classList.toggle('with-pictures', !wide.matches && 'pictures' in grid.dataset));
  books.forEach((book) => {
    book.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      const slug = book.dataset.pickerSlug;
      document.querySelector('[data-picker-book]').textContent = book.querySelector('.rd-full').textContent;
      books.forEach((b) => (b === book ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
      grid.replaceChildren(
        ...Array.from({ length: Number(book.dataset.pickerChapters) }, (_, i) => {
          const a = el('a', 'rd-cell', String(i + 1));
          // The book's own link names the edition only when the edition has the book (#334).
          a.href = localeHref(`/${slug}/${i + 1}${book.search}`);
          if (slug === currentSlug && String(i + 1) === currentChapter) a.setAttribute('aria-current', 'page');
          return a;
        }),
      );
      grid.className = 'rd-grid';
      grid.dataset.bookId = book.dataset.bookId;
      delete grid.dataset.pictures;
      pictured();
      grid.closest('.rd-panel').scrollTop = 0;
      grid.firstElementChild.focus({ preventScroll: true });
    });
  });
}

// ── Edition: search, and other text under the verses ───────────────
const search = document.querySelector('[data-edition-search]');
if (search) {
  const sheet = search.closest('.rd-panel');
  const none = el('p', 'rd-none', t('rd.noEditions'));
  none.setAttribute('role', 'status');
  none.hidden = true;
  search.after(none);
  search.hidden = false;
  const languages = [...sheet.querySelectorAll('.rd-language')];
  const openAtFirst = languages.filter((l) => l.open);
  const groupOf = new Map(languages.map((l) => [l, l.name]));
  const input = search.querySelector('input');
  input.addEventListener('input', () => {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let hits = 0;
    sheet.querySelectorAll('[data-edition]').forEach((row) => {
      // Ours stand both first and in their language; a search shows them once.
      row.hidden = !words.every((w) => row.dataset.search.includes(w)) || (words.length > 0 && 'again' in row.dataset);
      if (!row.hidden) hits++;
    });
    // Languages open one at a time (`name`), except while searching.
    languages.forEach((l) => {
      l.name = words.length ? '' : groupOf.get(l);
      l.hidden = !l.querySelector('[data-edition]:not([hidden])');
      l.open = words.length ? !l.hidden : openAtFirst.includes(l);
    });
    none.hidden = hits > 0;
  });
}

function navigateWithParam(name, value) {
  const url = new URL(location.href);
  if (value) url.searchParams.set(name, value);
  else url.searchParams.delete(name);
  location.href = url.pathname + url.search + url.hash;
}
document.querySelectorAll('[data-secondary]').forEach((choice) => {
  choice.addEventListener('click', () => saveSetting('secondaryBible', choice.dataset.secondary));
});
const secondary = document.querySelector('[data-secondary-select]');
if (secondary) {
  secondary.hidden = false;
  secondary.addEventListener('change', () => {
    saveSetting('secondaryBible', secondary.value);
    navigateWithParam('secondary', secondary.value);
  });
}
document.querySelector('[data-mapping-select]')?.addEventListener('change', (e) => {
  saveSetting('verseMapping', e.target.value);
  navigateWithParam('mapping', e.target.value === 'osnb' ? '' : e.target.value);
});

// ── Text: size, verse numbers, running text ────────────────────────
const sizes = document.querySelectorAll('[data-font-size]');
const paintSizes = () => sizes.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fontSize === (settings().fontSize || 'medium'))));
paintSizes();
sizes.forEach((btn) => {
  btn.addEventListener('click', () => {
    saveSetting('fontSize', btn.dataset.fontSize);
    paintSizes();
    // text-size.js, on every page (#271).
    document.dispatchEvent(new CustomEvent('bibel:font-size', { detail: btn.dataset.fontSize }));
  });
});
// The class on <html> says what the page shows; VIEW_SCRIPT in reading.tsx puts
// the saved choice there before the page is drawn.
const VIEW = { showVerseNumbers: ['rd-no-numbers', false], flowingText: ['rd-flow', true] };
document.querySelectorAll('[data-text-toggle]').forEach((box) => {
  const [cls, when] = VIEW[box.dataset.textToggle];
  const view = document.documentElement.classList;
  box.checked = view.contains(cls) === when;
  markSaved([box]);
  box.addEventListener('change', () => {
    view.toggle(cls, box.checked === when);
    saveSetting(box.dataset.textToggle, box.checked);
    markSaved([box]);
  });
});

// ── Bibelkommentarene (#269, #286): lesevisningen ───────────────────
// Panelet, versdetaljene og søket lenker til `#cm-<verk>-<del>`. Delen leses i
// en <dialog> så bred som hovedspalten (målt ved hver åpning — modusene endrer
// den), én del om gangen. Adressen bærer delen, så en delt lenke åpner den
// samme; åpning legger adressen i historikken, så Tilbake lukker. Et verk
// leseren har slått av, åpnes ikke.
const reader = document.querySelector('[data-cm-reader]');
if (reader instanceof HTMLDialogElement) {
  // The text is on the commentary's own page, and is fetched the first time it is asked for.
  const source = new URL(reader.dataset.src, location.href);
  let loading;
  const load = () =>
    (loading ??= fetch(source)
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error(String(res.status)))))
      .then((html) => {
        const parts = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-cm-parts]');
        // A link to a verse in this chapter is a jump on this page, whatever edition it shows.
        parts.querySelectorAll('.cm-read-label a').forEach((a) => a.setAttribute('href', new URL(a.href, source).hash));
        reader.append(parts);
      })
      .catch((err) => {
        loading = undefined;
        throw err;
      }));
  const partFor = (hash) => {
    if (!hash.startsWith('#cm-')) return null;
    const part = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!part || !reader.contains(part)) return null;
    return commentaryOn(readJSON(KEYS.settings, {}), part.dataset.commentaryWork || '') ? part : null;
  };
  const fit = () => {
    const column = document.querySelector('[data-reading-column]');
    const r = column?.getBoundingClientRect();
    // Telefon og smale vinduer: hele bredden, med sidens eget innrykk (CSS).
    if (!r || r.width < 1 || window.innerWidth < 768) {
      reader.style.removeProperty('--cm-reader-left');
      reader.style.removeProperty('--cm-reader-width');
      return;
    }
    reader.style.setProperty('--cm-reader-left', `${Math.round(r.left)}px`);
    reader.style.setProperty('--cm-reader-width', `${Math.round(r.width)}px`);
  };
  const show = async (hash) => {
    if (hash.startsWith('#cm-')) await load().catch(() => location.assign(source.href + hash));
    if (hash !== location.hash) return false;
    const part = partFor(hash);
    if (!part) {
      if (reader.open) reader.close();
      return false;
    }
    reader.querySelectorAll('.cm-read').forEach((p) => p.toggleAttribute('data-current', p === part));
    fit();
    if (!reader.open) reader.showModal();
    reader.scrollTop = 0;
    part.focus({ preventScroll: true });
    return true;
  };
  document.addEventListener('click', (e) => {
    const link = e.target instanceof Element ? e.target.closest('[data-cm-open]') : null;
    if (!link) return;
    const { hash, pathname } = new URL(link.href);
    if (![source.pathname, location.pathname].includes(pathname) || e.metaKey || e.ctrlKey) return;
    if (!commentaryOn(readJSON(KEYS.settings, {}), link.closest('[data-commentary-work]')?.dataset.commentaryWork || '')) return;
    e.preventDefault();
    // Bla innen lesevisningen erstatter adressen; å åpne den legger til én.
    if (reader.open) history.replaceState(null, '', hash);
    else history.pushState({ cmReader: true }, '', hash);
    show(hash);
  });
  const closeReader = () => {
    if (history.state?.cmReader) history.back();
    else {
      history.replaceState(null, '', location.pathname + location.search);
      reader.close();
    }
  };
  reader.querySelector('[data-cm-close]')?.addEventListener('click', closeReader);
  reader.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeReader();
  });
  // Et klikk på bakteppet (utenfor dialogens boks) lukker.
  reader.addEventListener('click', (e) => {
    if (e.target === reader) closeReader();
  });
  window.addEventListener('popstate', () => show(location.hash));
  window.addEventListener('hashchange', () => show(location.hash));
  window.addEventListener('resize', () => reader.open && fit());
  if (location.hash.startsWith('#cm-')) show(location.hash);
}
