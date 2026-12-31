// Brukersider-øy: leser/skriver localStorage med samme nøkler og JSON-former
// som gamle appen (datakompatibelt), og rendrer listene klient-side. Uten JS
// vises tom-tilstandene fra SSR.
// TODO(#12): synk mot /api/sync (push ved endring, pull ved last).
// TODO(#14): offline-nedlasting + service worker.

import { withFavorite, withoutFavorite } from './favorites.js';
import { recordRead, mergeProgress, heatLevel } from './reading-progress.js';
import { readStrings, localeHref, langParam } from './locale.js';
import { el } from './dom.js';
import { parseVerseListRef, verseListRef, withRef } from './verse-list.js';
import { collectMine, countMine, mineHtml, refsOf } from './mine.js';
import * as plan from './reading-plan.js';
import { deletePlan, ownPlan, ownPlans, placeRuns } from './own-plans.js';
import { REF_TAG, readTexts, refText, verseTexts } from './ref-text.js';
import { publishBlock, shareBlock } from './share-blocks.js';
import { hasPlus } from './fv-auth.js';
import { readJSON, writeJSON } from './store.js';
import { markSaved } from './saved-fields.js';

const t = readStrings(document.body);

const KEYS = {
  favorites: 'bible-favorites',
  notes: 'bible-notes',
  topics: 'bible-topics',
  verseLists: 'bible-verse-lists',
  devotionals: 'bible-devotionals',
  plans: 'bible-reading-plans',
  progress: 'bible-reading-progress',
};

function showList(root, hasItems) {
  const empty = root.querySelector('[data-empty]');
  if (empty) empty.hidden = hasItems;
}

// The reader's own pages say what FLOGVIT.plus gives when there is nothing kept
// to show (#351). The browser may know better than the server: the account service
// did not answer, or the plus time is over and the data is still here.
{
  const out = document.querySelector('[data-mine-out]');
  const kept = [KEYS.favorites, KEYS.notes, KEYS.topics, KEYS.verseLists, KEYS.devotionals, KEYS.plans, KEYS.progress];
  if (out && (hasPlus() || kept.some((key) => Object.keys(readJSON(key, null) ?? {}).length > 0))) {
    out.hidden = true;
    for (const mine of document.querySelectorAll('[data-mine-in]')) mine.hidden = false;
  }
}

const root = document.querySelector('[data-user-page]');
const { refBooks, placeLabel, placeHref, readRef, refLabel, refTag, textOf, fillQuotes, renderMarkdown } = refText(root);

if (root) {
  const page = root.dataset.userPage;
  const list = root.querySelector('[data-list]');

  // ---- my verses: favourites, notes, topics and lists (#351) ----
  if (page === 'mine') {
    const books = JSON.parse(root.dataset.books);
    const place = root.querySelector('[data-mv-list]');
    const search = root.querySelector('[data-mv-search]');
    const order = root.querySelector('[data-mv-order]');
    const count = root.querySelector('[data-mv-count]');
    const view = { show: root.dataset.show, listId: root.dataset.listId, query: '', byBible: false };
    const collect = () =>
      collectMine({
        favorites: readJSON(KEYS.favorites, []),
        notes: readJSON(KEYS.notes, []),
        topics: readJSON(KEYS.topics, null),
        verseLists: readJSON(KEYS.verseLists, []),
      }, books);
    let mine = collect();
    const chosen = root.querySelector('.fl-chip[aria-current]');
    if (chosen) chosen.parentElement.scrollLeft = chosen.offsetLeft - chosen.parentElement.offsetLeft - 90;

    const paint = () => {
      const result = mineHtml(mine, view, {
        t, books, href: localeHref, texts: verseTexts, edit: true,
        marks: JSON.parse(root.dataset.marks), itemNames: JSON.parse(root.dataset.itemNames),
      });
      place.innerHTML = result.html;
      count.textContent = result.count;
      order.textContent = view.byBible ? order.dataset.bible : order.dataset.recent;
      order.hidden = view.show === 'list' || !result.count;
      search.hidden = mine.places.length === 0;
      const counts = countMine(mine);
      for (const chip of root.querySelectorAll('[data-mv-view]')) {
        chip.querySelector('.fl-chip-count').textContent = ` ${counts[chip.dataset.mvView]}`;
      }
    };
    const load = async () => {
      mine = collect();
      const own = mine.lists.find((l) => l.id === view.listId);
      const heading = document.querySelector('[data-list-name]');
      if (own && heading) heading.textContent = own.name;
      // What the server showed stands until the text is here, and without a
      // network the list is shown without it.
      if (mine.places.length > 0) await readTexts(refsOf(mine.places)).catch(() => {});
      paint();
    };
    // The synced copy may not be in this browser yet; then the server's list stands.
    const hasOwn = () => [KEYS.favorites, KEYS.notes, KEYS.topics, KEYS.verseLists].some((key) => readJSON(key, null) !== null);
    if (hasOwn()) load();
    document.addEventListener('bibel:sync-rebuilt', load);

    search.querySelector('input').addEventListener('input', (e) => {
      view.query = e.target.value;
      paint();
    });
    order.addEventListener('click', () => {
      view.byBible = !view.byBible;
      paint();
    });

    const placeOf = (node) => mine.places.find((p) => p.key === node.closest('[data-place]').dataset.place);
    const actions = {
      // The verse stays on the page, so a press by mistake can be taken back.
      mvFavorite(button) {
        const p = placeOf(button);
        const on = button.getAttribute('aria-pressed') !== 'true';
        const all = readJSON(KEYS.favorites, []);
        writeJSON(KEYS.favorites, on ? withFavorite(all, p) : withoutFavorite(all, p));
        button.setAttribute('aria-pressed', String(on));
      },
      mvUnlist(button) {
        const { ref } = placeOf(button).lists.find((l) => l.id === view.listId);
        writeJSON(KEYS.verseLists, readJSON(KEYS.verseLists, []).map((x) => (x.id === view.listId ? withRef(x, ref, false) : x)));
        load();
      },
      mvEdit(button) {
        const box = button.closest('[data-note]');
        const note = readJSON(KEYS.notes, []).find((n) => n.id === box.dataset.note);
        if (!note) return;
        const field = el('textarea', 'mv-field');
        field.value = note.content;
        markSaved([field]);
        field.rows = Math.max(3, note.content.split('\n').length + 1);
        field.setAttribute('aria-label', t('rd.note'));
        const act = (label, cls, press) => {
          const b = el('button', cls, label);
          b.type = 'button';
          b.addEventListener('click', press);
          return b;
        };
        const save = (change) => {
          if (!window.fvPlus?.gate(t('nav.notes'))) return;
          writeJSON(KEYS.notes, change(readJSON(KEYS.notes, [])));
          load();
        };
        const row = el('div', 'mv-note-do');
        row.append(
          act(t('common.save'), 'fl-action is-main', () => {
            const content = field.value.trim();
            if (content) save((all) => all.map((n) => (n.id === note.id ? { ...n, content, updatedAt: Date.now() } : n)));
          }),
          act(t('common.cancel'), 'fl-action', paint),
          act(t('is.delete'), 'fl-action', () => save((all) => all.filter((n) => n.id !== note.id))),
        );
        box.replaceChildren(field, row);
        field.focus();
      },
    };
    place.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      for (const [name, act] of Object.entries(actions)) if (button && name in button.dataset) act(button);
    });

    const form = root.querySelector('[data-create-list]');
    if (form) {
      form.hidden = false;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input');
        const name = input.value.trim();
        if (!name) return;
        if (!window.fvPlus?.gate(t('nav.verseLists'))) return;
        const now = Date.now();
        writeJSON(KEYS.verseLists, [...readJSON(KEYS.verseLists, []), { id: `list-${now}`, name, refs: [], createdAt: now, updatedAt: now }]);
        input.value = '';
        load();
      });
    }
  }

  // ---- manuskripter (liste) ----
  if (page === 'devotionals' && list) {
    const renderDevotionals = () => {
      const devs = readJSON(KEYS.devotionals, null);
      if (!devs) return;
      showList(root, devs.length > 0);
      list.replaceChildren(
        ...devs
          .slice()
          .sort((a, b) => b.updatedAt - a.updatedAt)
          .map((d) => {
            const a = el('a', 'fl-row fl-link-row');
            a.href = localeHref(`/manuskripter/${d.slug}`);
            const text = el('span', 'fl-link-text');
            text.append(el('span', 'fl-row-name', d.title || t('is.untitled')));
            a.append(text);
            return a;
          }),
      );
    };
    renderDevotionals();
    document.addEventListener('bibel:sync-rebuilt', renderDevotionals);
  }

  // ---- reading plans (#351) ----
  // The days of ours are read from the plan's own page, so what a day is called and
  // where it leads is made in one place. The reader's own are made here (#569).
  if (page === 'readingplan') {
    const mine = root.dataset.ownPlan;
    const here = mine ?? root.dataset.planId;
    const today = root.querySelector('[data-plan-today]');

    /** A plan of the reader's own, as one of ours stands on its page. */
    const ownNode = (own) => {
      const node = el('div');
      Object.assign(node.dataset, { planId: own.id, planDays: own.readings.length, planName: own.name || t('is.untitled') });
      const days = el('ol', 'pl-days');
      days.append(...own.readings.map((day, i) => {
        const li = el('li');
        li.dataset.day = day.day;
        const places = el('span', 'pl-chapters');
        places.append(...placeRuns(day.chapters).map((run) => {
          const a = el('a', null, placeLabel(run));
          a.href = placeHref(run);
          return a;
        }));
        li.append(el('span', 'pl-nr', t('is.offlineDay', { n: i + 1 })), places);
        if (day.text?.trim()) {
          const text = el('details', 'pl-more');
          const body = el('div', 'pl-text devotional-article');
          body.append(renderMarkdown(day.text));
          text.append(el('summary', 'fl-link', t('op.text')), body);
          text.addEventListener('toggle', () => fillQuotes(body), { once: true });
          li.append(text);
        }
        return li;
      }));
      node.append(days);
      return node;
    };

    const paintOwn = () => {
      const rows = root.querySelector('[data-own-plans]');
      if (rows) {
        const all = ownPlans().sort((a, b) => b.updatedAt - a.updatedAt);
        rows.hidden = all.length === 0;
        rows.querySelector('[data-list]').replaceChildren(...all.map((p) => {
          const a = el('a', 'fl-row fl-link-row');
          a.href = localeHref(`/leseplan/egen/${p.id}`);
          const text = el('span', 'fl-link-text');
          text.append(el('span', 'fl-row-name', p.name || t('is.untitled')), el('span', 'fl-row-line', t('u.planDays', { n: p.readings.length })));
          a.append(text);
          return a;
        }));
      }
      if (!mine) return;
      const own = ownPlan(mine);
      root.hidden = !own;
      document.querySelector('[data-empty]').hidden = Boolean(own);
      if (!own) return;
      root.querySelector('[data-own-name]').textContent = own.name || t('is.untitled');
      const about = root.querySelector('[data-own-about]');
      about.textContent = own.description;
      about.hidden = !own.description;
      root.querySelector('[data-own-days]').replaceChildren(...ownNode(own).children);
    };

    const pageOf = async (id) => {
      const own = ownPlan(id);
      if (own) return ownNode(own);
      if (id === here) return root;
      const res = await fetch(localeHref(`/leseplan/${encodeURIComponent(id)}`));
      if (!res.ok) return null;
      return new DOMParser().parseFromString(await res.text(), 'text/html').querySelector('[data-plan-id]');
    };

    const paint = async () => {
      paintOwn();
      const id = plan.activePlanId();
      const progress = id && plan.planProgress(id);
      const of = progress && (await pageOf(id).catch(() => null));

      const start = root.querySelector('[data-plan-start]');
      if (start) {
        start.hidden = id === here;
        const pause = start.querySelector('[data-plan-pause]');
        pause.hidden = !of || id === here;
        if (of) pause.textContent = t('plan.pause', { name: of.dataset.planName });
      }

      const rows = of ? [...of.querySelectorAll('[data-day]')] : [];
      const days = Number(of?.dataset.planDays);
      const readings = rows.map((row) => ({ day: Number(row.dataset.day), row }));
      const next = of && plan.todaysReading({ readings }, progress);
      // On the page of another plan, that plan is what the reader looks at.
      today.hidden = !next || Boolean(here && here !== id);
      if (next) {
        const links = [...next.row.querySelectorAll('.pl-chapters a')];
        today.querySelector('[data-plan-day]').textContent = [t('is.offlineDay', { n: `${next.nr}/${days}` }), !here && of.dataset.planName].filter(Boolean).join(' · ');
        today.querySelector('[data-plan-what]').textContent = links.map((a) => a.textContent).join(' · ');
        today.querySelector('[data-plan-meter]').style.width = `${plan.completionPercentage({ readings }, progress)}%`;
        const text = today.querySelector('[data-plan-text]');
        // A day that is only some verses is read here (#582).
        const places = ownPlan(id)?.readings.find((d) => d.day === next.day)?.chapters ?? [];
        const short = places.every((p) => p.start) && places.reduce((n, p) => n + p.end - p.start + 1, 0) <= 20;
        const verses = !short ? [] : renderMarkdown(places.map((p) => refTag(refBooks.find((b) => b.id === p.bookId), p.chapter, p.start, p.end)).join('\n')).childNodes;
        text.replaceChildren(...verses, ...[...(next.row.querySelector('.pl-text')?.childNodes ?? [])].map((node) => node.cloneNode(true)));
        text.hidden = !text.hasChildNodes();
        fillQuotes(text);
        const read = today.querySelector('[data-plan-read]');
        read.hidden = links.length === 0;
        read.href = links[0]?.getAttribute('href') ?? '';
        today.querySelector('[data-plan-done]').onclick = () => {
          if (!ownPlan(id)?.from && !window.fvPlus?.gate(t('nav.readingPlan'))) return;
          plan.markDay(id, next.day);
          paint();
        };
        const all = today.querySelector('[data-plan-all]');
        all.hidden = Boolean(here);
        all.href = localeHref(`/leseplan/${ownPlan(id) ? 'egen/' : ''}${encodeURIComponent(id)}`);
      }

      if (!here) return;
      const done = new Set(plan.planProgress(here)?.completedDays ?? []);
      for (const row of root.querySelectorAll('[data-day]')) {
        const day = Number(row.dataset.day);
        row.classList.toggle('is-today', here === id && day === next?.day);
        row.classList.toggle('is-read', done.has(day));
        row.querySelector('.pl-read')?.remove();
        if (!done.has(day)) continue;
        const mark = el('span', 'pl-read', '✓');
        mark.setAttribute('role', 'img');
        mark.setAttribute('aria-label', t('rd.read'));
        row.append(mark);
      }
    };

    const sure = root.querySelector('[data-own-delete-sure]');
    root.querySelector('[data-own-delete]')?.addEventListener('click', () => {
      sure.hidden = false;
      sure.focus();
    });
    sure?.addEventListener('click', () => {
      deletePlan(mine);
      location.href = localeHref('/leseplan');
    });
    root.querySelector('[data-plan-start] button')?.addEventListener('click', () => {
      if (!ownPlan(here)?.from && !window.fvPlus?.gate(t('nav.readingPlan'))) return;
      plan.startPlan(here);
      paint();
    });
    paint();
    document.addEventListener('bibel:sync-rebuilt', paint);
    // A copy is somebody else's work: what is passed on is the link it came by.
    if (mine && ownPlan(mine) && !ownPlan(mine).from) {
      root.append(shareBlock(mine, t('op.shareHint')), publishBlock(mine, t('op.publishHint'), '/manuskripter/katalog/leseplaner'));
    }
  }

  // ---- writing a manuscript ----
  if (page === 'devotional-editor') {
    const titleEl = root.querySelector('[data-editor-title]');
    const contentEl = root.querySelector('[data-editor-content]');
    const previewEl = root.querySelector('[data-editor-preview]');
    const savedEl = root.querySelector('[data-ms-saved]');
    const slug = root.dataset.slug;
    const isNew = !slug;
    let current = (slug && readJSON(KEYS.devotionals, []).find((d) => d.slug === slug)) || null;

    if (current) {
      titleEl.value = current.title || '';
      const draft = (current.versions || []).find((v) => !v.locked) || current.versions?.[0];
      contentEl.value = draft?.content || '';
      markSaved([titleEl, contentEl]);
    } else {
      // «Write a manuscript about this» on a chapter or a verse brings the place along.
      const { vers, ref } = Object.fromEntries(new URLSearchParams(location.search));
      const p = parseVerseListRef(vers);
      const book = p && refBooks.find((b) => b.slug === p.slug);
      if (book) contentEl.value = `${refTag(book, p.chapter, p.start, p.end)}\n\n`;
      else if (ref) contentEl.value = `[ref:${ref.replace(/[[\]]/g, '')}]\n\n`;
      markSaved([contentEl]); // A reload writes it again from the address.
    }

    const paint = () => {
      previewEl.replaceChildren(renderMarkdown(contentEl.value));
      fillQuotes(previewEl);
    };

    const save = () => {
      const content = contentEl.value;
      const title = titleEl.value.trim();
      if (!window.fvPlus?.has() || (!title && !content.trim())) return;
      const now = Date.now();
      const all = readJSON(KEYS.devotionals, []);
      // Another tab, or the sync, may have changed the rest of it.
      const dev = (current && all.find((d) => d.id === current.id)) || {
        id: `dev-${now}`, date: new Date(now).toISOString().slice(0, 10), tags: [], type: 'andakt', versions: [], createdAt: now,
      };
      dev.title = title || t('is.untitledDoc');
      dev.updatedAt = now;
      dev.verses = [...new Set([...contentEl.value.matchAll(REF_TAG)].map((m) => readRef(m[1])).filter((r) => r?.start).map((r) =>
        r.end > r.start ? `${r.book.slug}-${r.chapter}-${r.start}-${r.end}` : verseListRef(r.book.slug, r.chapter, r.start)))];
      // The address follows the title until the page is left for the first time.
      if (isNew) dev.slug = `${slugify(dev.title)}-${dev.createdAt.toString(36)}`;
      const draft = (dev.versions ??= []).find((v) => !v.locked);
      if (draft) draft.content = content;
      else dev.versions.push({ id: `v-${now}`, name: '', content, createdAt: now, locked: false, presentations: [] });
      writeJSON(KEYS.devotionals, [...all.filter((d) => d.id !== dev.id), dev]);
      markSaved([titleEl, contentEl]);
      current = dev;
      if (isNew) history.replaceState(null, '', localeHref(`/manuskripter/${dev.slug}/rediger`));
      savedEl.textContent = t('ms.saved');
    };

    let waiting = 0;
    const changed = () => {
      savedEl.textContent = '';
      clearTimeout(waiting);
      waiting = setTimeout(() => {
        save();
        paint();
      }, 600);
    };
    contentEl.addEventListener('input', changed);
    titleEl.addEventListener('input', changed);
    addEventListener('pagehide', () => {
      if (savedEl.textContent === '' && waiting) save();
    });
    paint();

    // The plus time is over: what is here can be read, and nothing new is kept.
    // Said before anything is written.
    if (!window.fvPlus?.has() && document.querySelector('[data-mine-out]')?.hidden) window.fvPlus?.cta(t('nav.manuscripts'));

    root.querySelector('[data-editor-save]').addEventListener('click', () => {
      if (!window.fvPlus?.gate(t('nav.manuscripts'))) return;
      clearTimeout(waiting);
      save();
      location.href = localeHref(current ? `/manuskripter/${current.slug}` : '/manuskripter');
    });

    // One at a time on a phone; the wide screen shows both (mine.css).
    const verse = root.querySelector('[data-ms-verse]');
    const foot = root.querySelector('[data-ms-foot]');
    const openVerse = (open) => {
      verse.hidden = !open;
      foot.hidden = open;
      if (open) verse.querySelector('input').focus();
    };
    for (const tab of root.querySelectorAll('[data-ms-show]')) {
      tab.addEventListener('click', () => {
        root.dataset.show = tab.dataset.msShow;
        for (const other of root.querySelectorAll('[data-ms-show]')) other.setAttribute('aria-pressed', String(other === tab));
        openVerse(false);
        paint();
      });
    }

    // ---- put in a verse ----
    const field = root.querySelector('[data-ms-ref]');
    const found = root.querySelector('[data-ms-found]');
    const insert = (tag) => {
      const at = contentEl.selectionStart;
      const before = contentEl.value.slice(0, at).trimEnd();
      const text = `${before}${before ? '\n\n' : ''}${tag}\n\n`;
      contentEl.value = text + contentEl.value.slice(at).trimStart();
      openVerse(false);
      contentEl.focus();
      contentEl.setSelectionRange(text.length, text.length);
      field.value = '';
      found.replaceChildren();
      changed();
      paint();
    };
    let asked = 0;
    const look = async () => {
      const mine = ++asked;
      const q = field.value.trim();
      if (!q) return found.replaceChildren();
      const res = await fetch(`/api/reference?q=${encodeURIComponent(q)}&${langParam()}`);
      const answer = await res.json();
      const r = answer.reference;
      const book = r && refBooks.find((b) => b.id === r.book.id);
      if (!book || !r.verseStart) {
        if (mine === asked) found.replaceChildren(...(answer.isReference && answer.error ? [el('p', 'mv-under', answer.error)] : []));
        return;
      }
      const end = Math.max(r.verseStart, r.verseEnd || 0);
      const text = await textOf({ book, chapter: r.chapter, start: r.verseStart, end });
      if (mine !== asked) return;
      const choose = el('button', 'ms-choose');
      choose.type = 'button';
      choose.append(el('span', 'mv-ref', refLabel(book, r.chapter, r.verseStart, end)), el('span', 'mv-text', text));
      choose.addEventListener('click', () => insert(refTag(book, r.chapter, r.verseStart, end)));
      found.replaceChildren(choose);
    };
    field.addEventListener('input', () => look().catch(() => {}));
    verse.addEventListener('submit', async (e) => {
      e.preventDefault();
      await look().catch(() => {});
      found.querySelector('button')?.click();
    });
    root.querySelector('[data-ms-insert]').addEventListener('click', () => openVerse(true));
    root.querySelector('[data-ms-close]').addEventListener('click', () => openVerse(false));
  }

  // ---- manuskript-visning ----
  if (page === 'devotional-view') {
    const slug = root.dataset.slug || '';
    const article = root.querySelector('[data-article]');
    const dev = readJSON(KEYS.devotionals, []).find((d) => d.slug === slug);
    if (!dev) {
      showList(root, false);
    } else {
      showList(root, true);
      const h1 = el('h1', null, dev.title || t('is.untitled'));
      article.appendChild(h1);
      const draft = (dev.versions || []).find((v) => !v.locked) || dev.versions?.[0];
      article.appendChild(renderMarkdown(draft?.content || ''));
      fillQuotes(article);
      const editLink = el('a', 'fl-action', t('common.edit'));
      editLink.href = localeHref(`/manuskripter/${slug}/rediger`);
      article.appendChild(editLink);
      root.appendChild(shareBlock(dev.id, t('u.shareHint')));
      root.appendChild(publishBlock(dev.id, t('pub.publishHint'), '/manuskripter/katalog'));
    }
  }
}

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/[æ]/g, 'ae')
    .replace(/[ø]/g, 'o')
    .replace(/[å]/g, 'a')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

// ── Lesekart: bulk-markering av hele bøker (#16) ────────────────────
//
// Nye .plus-brukere kommer med en leshistorikk fra før appen fantes. Uten
// bulk starter alle på null, og kartet føles feil fra dag én. Tidspunkt er
// VALGFRITT: «vet ikke» lagres som null og holdes utenfor tidslinjen.
const mapRoot = document.querySelector('[data-reading-map]');
if (mapRoot) {
  const whenBar = document.querySelector('[data-map-when]');
  const yearSelect = document.querySelector('[data-map-when-year]');
  let pendingBookId = null;

  if (yearSelect) {
    const thisYear = new Date().getFullYear();
    for (let y = thisYear; y >= thisYear - 40; y--) {
      const opt = el('option', null, String(y));
      opt.value = String(y);
      yearSelect.appendChild(opt);
    }
    markSaved([yearSelect]);
  }

  /**
   * Paint what is read from the browser's own copy. The server paints from the
   * synced one, so a book just marked would not be seen here before the next sync.
   */
  function hydrate() {
    const all = readJSON(KEYS.progress, {}) || {};
    for (const chapter of mapRoot.querySelectorAll('[data-chapter]')) {
      const bookId = chapter.closest('.rm-open').id.slice(3);
      const level = heatLevel(all[`${bookId}-${chapter.dataset.chapter}`]);
      if (level <= Number(chapter.dataset.level)) continue;
      chapter.dataset.level = String(level);
      if (level >= 1) chapter.setAttribute('aria-label', t('map.chapterRead', { chapter: chapter.getAttribute('aria-label') }));
    }
    let sum = 0;
    for (const book of mapRoot.querySelectorAll('[data-map-book]')) {
      const open = document.getElementById(`rm-${book.dataset.mapBook}`);
      const chapters = [...open.querySelectorAll('[data-chapter]')];
      const n = chapters.filter((c) => Number(c.dataset.level) >= 1).length;
      sum += n;
      book.style.setProperty('--read', `${(n / chapters.length) * 100}%`);
      book.toggleAttribute('data-whole', n === chapters.length);
      const [short, name] = [book.querySelector('.rm-book-name').textContent, open.getAttribute('aria-label')];
      book.setAttribute('aria-label', t('map.bookAria', { book: short === name ? name : `${short}, ${name}`, n, total: chapters.length }));
      open.querySelector('[data-map-count]').textContent =
        n === chapters.length ? t('map.wholeBook') : t('map.bookOf', { n, total: chapters.length });
      open.querySelector('[data-mark-book]').hidden = n === chapters.length;
    }
    document.querySelector('[data-stat-chapters]').textContent = String(sum);
    almost();
  }

  /** The books that are begun and lack the least. */
  function almost() {
    const books = [...mapRoot.querySelectorAll('.rm-open')].map((open) => {
      const chapters = [...open.querySelectorAll('[data-chapter]')];
      return { id: open.id.slice(3), name: open.getAttribute('aria-label'), total: chapters.length, left: chapters.filter((c) => Number(c.dataset.level) < 1) };
    }).filter((b) => b.left.length > 0 && b.left.length <= b.total / 2).sort((a, b) => a.left.length - b.left.length || b.total - a.total).slice(0, 3);
    const section = mapRoot.querySelector('[data-map-almost]');
    if (!section) return; // a page kept from before the section was there
    section.hidden = books.length === 0;
    section.querySelector('.fl-list').replaceChildren(...books.map((b) => {
      const row = el('a', 'fl-row fl-link-row');
      row.href = b.left[0].getAttribute('href');
      const cover = el('span', `cover cover-small book-${b.id}`);
      cover.append(mapRoot.querySelector(`[data-map-book="${b.id}"] .rm-coloured svg`).cloneNode(true));
      const text = el('span', 'fl-link-text');
      const line = b.left.length === 1 ? t('map.missingOne') : t('map.missingChapters', { n: b.left.length });
      text.append(el('span', 'fl-row-name', b.name), el('span', 'fl-row-line', line.charAt(0).toUpperCase() + line.slice(1)));
      row.append(cover, text);
      return row;
    }));
  }
  hydrate();
  document.addEventListener('bibel:sync-rebuilt', hydrate);

  // One book open at a time, where it stands. A second press closes it.
  mapRoot.classList.add('is-ready');
  const openBook = (link) => {
    for (const book of mapRoot.querySelectorAll('[data-map-book]')) {
      const on = book === link && book.getAttribute('aria-expanded') !== 'true';
      book.setAttribute('aria-expanded', String(on));
      document.getElementById(`rm-${book.dataset.mapBook}`).classList.toggle('is-open', on);
    }
    if (whenBar) whenBar.hidden = true;
  };
  for (const book of mapRoot.querySelectorAll('[data-map-book]')) {
    book.setAttribute('role', 'button');
    book.setAttribute('aria-expanded', 'false');
    book.addEventListener('click', (e) => {
      e.preventDefault();
      openBook(book);
    });
    book.addEventListener('keydown', (e) => {
      if (e.key !== ' ') return;
      e.preventDefault();
      openBook(book);
    });
  }
  const asked = location.hash.startsWith('#rm-') && mapRoot.querySelector(`[data-map-book="${CSS.escape(location.hash.slice(4))}"]`);
  if (asked) openBook(asked);

  function applyBook(bookId, at) {
    if (!window.fvPlus?.gate(t('is.readingMap'))) return;
    const all = readJSON(KEYS.progress, {}) || {};
    for (const { dataset } of document.getElementById(`rm-${bookId}`).querySelectorAll('[data-chapter]')) {
      const key = `${bookId}-${dataset.chapter}`;
      all[key] = mergeProgress(all[key], recordRead(all[key], at));
    }
    writeJSON(KEYS.progress, all);
    hydrate();
  }

  mapRoot.querySelectorAll('[data-mark-book]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pendingBookId = btn.dataset.markBook;
      btn.after(whenBar);
      whenBar.hidden = false;
    });
  });

  document.querySelector('[data-map-when-ok]')?.addEventListener('click', () => {
    if (pendingBookId == null) return;
    const year = parseInt(yearSelect?.value, 10);
    // Midt i året: vi vet bare årstallet, og skal ikke late som vi vet dagen.
    applyBook(pendingBookId, Number.isFinite(year) ? Date.UTC(year, 6, 1) : Date.now());
    pendingBookId = null;
    if (whenBar) whenBar.hidden = true;
  });

  document.querySelector('[data-map-when-unknown]')?.addEventListener('click', () => {
    if (pendingBookId == null) return;
    applyBook(pendingBookId, null);
    pendingBookId = null;
    if (whenBar) whenBar.hidden = true;
  });
}
