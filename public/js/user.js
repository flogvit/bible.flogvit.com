// Brukersider-øy: leser/skriver localStorage med samme nøkler og JSON-former
// som gamle appen (datakompatibelt), og rendrer listene klient-side. Uten JS
// vises tom-tilstandene fra SSR.
// TODO(#12): synk mot /api/sync (push ved endring, pull ved last).
// TODO(#14): offline-nedlasting + service worker.

import { recordRead, mergeProgress, heatLevel } from './reading-progress.js';
import { readStrings, localeHref } from './locale.js';
import { el } from './dom.js';
import { parseVerseListRef, withRef } from './verse-list.js';
import { verseHash } from './verse-hash.js';
import { readJSON, writeJSON } from './store.js';
import { chooseEdition, chosenEdition } from './edition-pref.js';
import { commentaryOn } from './commentary-render.js';

const t = readStrings(document.body);

const KEYS = {
  favorites: 'bible-favorites',
  notes: 'bible-notes',
  topics: 'bible-topics',
  settings: 'bible-settings',
  verseLists: 'bible-verse-lists',
  devotionals: 'bible-devotionals',
  activePlan: 'activeReadingPlan',
  planProgress: 'readingPlanProgress',
  progress: 'bible-reading-progress',
};

function showList(root, hasItems) {
  const empty = root.querySelector('[data-empty]');
  if (empty) empty.hidden = hasItems;
}

const root = document.querySelector('[data-user-page]');
if (root) {
  const page = root.dataset.userPage;
  const list = root.querySelector('[data-list]');

  // ---- favoritter (henter verstekst fra /api/favorites) ----
  if (page === 'favorites' && list) {
    const renderFavorites = () => {
    const favs = readJSON(KEYS.favorites, []);
    showList(root, favs.length > 0);
    if (!favs.length) { list.textContent = ''; return; }
    {
      fetch('/api/favorites', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ favorites: favs }),
      })
        .then((r) => r.json())
        .then((verses) => {
          list.textContent = '';
          for (const v of verses) {
            const a = el('a', 'user-card');
            a.href = localeHref(`/${v.bookShortName.toLowerCase()}/${v.chapter}#v${v.verse}`);
            a.appendChild(el('span', 'user-card-ref', `${v.bookName} ${v.chapter}:${v.verse}`));
            a.appendChild(el('p', 'user-card-text', v.text));
            list.appendChild(a);
          }
        })
        .catch(() => {});
    }
    };
    renderFavorites();
    document.addEventListener('bibel:sync-rebuilt', renderFavorites);
  }

  // ---- notater ----
  if (page === 'notes' && list) {
    const renderNotes = () => {
      list.textContent = '';
      const notes = readJSON(KEYS.notes, []);
      showList(root, notes.length > 0);
      notes
        .slice()
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .forEach((n) => {
          const card = el('div', 'user-card');
          card.appendChild(el('span', 'user-card-ref', `${n.bookId}-${n.chapter}-${n.verse}`));
          card.appendChild(el('p', 'user-card-text', n.content));
          list.appendChild(card);
        });
    };
    renderNotes();
    document.addEventListener('bibel:sync-rebuilt', renderNotes);
  }

  // ---- emner ----
  if (page === 'topics' && list) {
    const renderTopics = () => {
      list.textContent = '';
      const data = readJSON(KEYS.topics, { topics: [], verseTopics: [], itemTopics: [] });
      const topics = data.topics || [];
      showList(root, topics.length > 0);
      // `topic`, ikke `t`: `t` er oversetteren, og skygget den, kastet
      // `t('is.taggedCount')` på første emne — lista ble tom for alle som hadde ett.
      topics.forEach((topic) => {
        const count =
          (data.itemTopics || []).filter((it) => it.topicId === topic.id).length +
          (data.verseTopics || []).filter((vt) => vt.topicId === topic.id).length;
        const card = el('div', 'user-card');
        card.appendChild(el('span', 'user-card-title', topic.name));
        card.appendChild(el('span', 'user-card-meta', t('is.taggedCount', { n: count })));
        list.appendChild(card);
      });
    };
    renderTopics();
    document.addEventListener('bibel:sync-rebuilt', renderTopics);
  }

  // ---- verslister ----
  if (page === 'verselists' && list) {
    const render = () => {
      list.textContent = '';
      const lists = readJSON(KEYS.verseLists, []);
      showList(root, lists.length > 0);
      lists
        .slice()
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .forEach((l) => {
          const card = el('a', 'user-card');
          card.href = localeHref(`/lister/${encodeURIComponent(l.id)}`);
          card.appendChild(el('span', 'user-card-title', l.name));
          card.appendChild(el('span', 'user-card-meta', t('is.verseCount', { n: (l.refs || []).length })));
          list.appendChild(card);
        });
    };
    render();
    document.addEventListener('bibel:sync-rebuilt', render);
    const form = root.querySelector('[data-create-list]');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input');
        const name = input.value.trim();
        if (!name) return;
        if (!window.fvPlus?.gate(t('nav.verseLists'))) return;
        const lists = readJSON(KEYS.verseLists, []);
        const now = Date.now();
        lists.push({ id: `list-${now}`, name, refs: [], createdAt: now, updatedAt: now });
        writeJSON(KEYS.verseLists, lists);
        input.value = '';
        render();
      });
    }
  }

  // ---- én verslist (#133) ----
  // Rendres fra den lokale kopien, så en liste som ikke er synket ennå også
  // vises. Finnes den ikke her, står det serveren rendret. Verstekstene hentes i
  // ett kall; boktabellen (slug → id, navn) la serveren på sida.
  if (page === 'verselist' && list) {
    const id = root.dataset.listId;
    let books = new Map();
    try {
      books = new Map(JSON.parse(root.dataset.books || '[]').map(([slug, bookId, name]) => [slug, { id: bookId, name }]));
    } catch {}
    const render = () => {
      const l = readJSON(KEYS.verseLists, []).find((x) => x.id === id);
      if (!l) return;
      const heading = document.querySelector('[data-list-name]');
      if (heading) heading.textContent = l.name;
      list.textContent = '';
      const refs = l.refs || [];
      showList(root, refs.length > 0);
      const wanted = [];
      refs.forEach((ref) => {
        const p = parseVerseListRef(ref);
        const book = p && books.get(p.slug);
        const card = el('div', 'user-card');
        const span = p && p.end > p.start ? `${p.start}-${p.end}` : p && `${p.start}`;
        if (book) {
          const a = el('a', 'user-card-ref', `${book.name} ${p.chapter}:${span}`);
          a.href = localeHref(`/${p.slug}/${p.chapter}${verseHash(p.start, p.end)}`);
          card.appendChild(a);
          const verses = [];
          for (let v = p.start; v <= p.end && verses.length < 200; v++) verses.push(v);
          wanted.push({ ref: { bookId: book.id, chapter: p.chapter, verses }, card });
        } else {
          card.appendChild(el('span', 'user-card-ref', ref));
        }
        const text = el('p', 'user-card-text');
        text.hidden = true;
        card.appendChild(text);
        const del = el('button', 'user-card-remove', t('is.delete'));
        del.type = 'button';
        del.addEventListener('click', () => {
          const all = readJSON(KEYS.verseLists, []);
          writeJSON(KEYS.verseLists, all.map((x) => (x.id === id ? withRef(x, ref, false) : x)));
          render();
        });
        card.appendChild(del);
        list.appendChild(card);
      });
      if (wanted.length === 0) return;
      fetch('/api/verses', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ refs: wanted.map((w) => w.ref) }),
      })
        .then((r) => r.json())
        .then((verses) => {
          const byKey = new Map(verses.map((v) => [`${v.verse.book_id}-${v.verse.chapter}-${v.verse.verse}`, v.verse.text]));
          for (const { ref, card } of wanted) {
            const text = ref.verses.map((v) => byKey.get(`${ref.bookId}-${ref.chapter}-${v}`)).filter(Boolean).join(' ');
            const p = card.querySelector('.user-card-text');
            p.textContent = text;
            p.hidden = text === '';
          }
        })
        .catch(() => {});
    };
    render();
    document.addEventListener('bibel:sync-rebuilt', render);
  }

  // ---- manuskripter (liste) ----
  if (page === 'devotionals' && list) {
    // Husking er plus — stopp ved inngangen, ikke etter at teksten er skrevet.
    root.querySelectorAll('a[href$="/manuskripter/ny"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        if (window.fvPlus?.has()) return;
        e.preventDefault();
        window.fvPlus?.cta(t('nav.manuscripts'));
      });
    });
    const renderDevotionals = () => {
      list.textContent = '';
      const devs = readJSON(KEYS.devotionals, []);
      showList(root, devs.length > 0);
      devs
        .slice()
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .forEach((d) => {
          const a = el('a', 'user-card');
          a.href = localeHref(`/manuskripter/${d.slug}`);
          a.appendChild(el('span', 'user-card-title', d.title || t('is.untitled')));
          a.appendChild(el('span', 'user-card-meta', d.type || ''));
          list.appendChild(a);
        });
    };
    renderDevotionals();
    document.addEventListener('bibel:sync-rebuilt', renderDevotionals);
  }

  // ---- leseplan (marker aktiv) ----
  if (page === 'readingplan') {
    const active = readJSON(KEYS.activePlan, null);
    root.querySelectorAll('.plan-card').forEach((card) => {
      const id = card.dataset.planId;
      const badge = card.querySelector('.plan-active-badge');
      const btn = card.querySelector('.plan-activate');
      if (id === active) {
        if (badge) badge.hidden = false;
        if (btn && btn.dataset.activeLabel) btn.textContent = btn.dataset.activeLabel;
      }
      if (btn) {
        btn.addEventListener('click', async () => {
          if (!window.fvPlus?.gate(btn.dataset.gateLabel || '')) return;
          // START planen, ikke bare merk den aktiv: framdriftsraden er det som
          // gir `startDate`, og uten den kan forsidens panel hverken vise «dag
          // X av Y» eller dagens lesning (#35).
          const plan = await import('./reading-plan.js');
          plan.startPlan(id);
          location.reload();
        });
      }
    });
  }

  // ---- innstillinger ----
  if (page === 'settings') {
    const s = readJSON(KEYS.settings, {});
    // data-setting støtter dot-path for nestede objekter (searchResultTypes.stories).
    const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
    const setPath = (obj, path, value) => {
      const keys = path.split('.');
      let o = obj;
      for (const k of keys.slice(0, -1)) {
        if (typeof o[k] !== 'object' || o[k] === null) o[k] = {};
        o = o[k];
      }
      o[keys[keys.length - 1]] = value;
    };
    root.querySelectorAll('[data-setting]').forEach((input) => {
      const key = input.dataset.setting;
      // The edition is the reader's choice for the whole site, read by the
      // server from `fv-prefs` (#182) — not only this browser's settings.
      if (key === 'bible') {
        input.value = chosenEdition();
        input.addEventListener('change', () => chooseEdition(input.value));
        return;
      }
      const cur = getPath(s, key);
      // Et kommentarverk (#286) følger den gamle felles bryteren til leseren velger selv.
      if (key.startsWith('commentaries.')) input.checked = commentaryOn(s, key.slice('commentaries.'.length));
      else if (input.type === 'checkbox') input.checked = cur !== false;
      else if (cur !== undefined) input.value = cur;
      input.addEventListener('change', () => {
        const next = readJSON(KEYS.settings, {});
        setPath(next, key, input.type === 'checkbox' ? input.checked : input.value);
        writeJSON(KEYS.settings, next);
        // Tekststørrelsen vises med én gang, også her (#271, text-size.js).
        if (key === 'fontSize') document.dispatchEvent(new CustomEvent('bibel:font-size', { detail: input.value }));
      });
    });

    // Egne bibler i primær/sekundær-valgene + synlighets-toggles per
    // oversettelse (settings.hiddenBibles, #14). Egne bibler bor i IndexedDB.
    (async () => {
      let userBibles = [];
      try {
        const idb = await import('./offline-db.js');
        userBibles = await idb.getUserBibles();
      } catch {}
      // Fanges FØR løkka under, som legger egne bibler inn i samme select —
      // ellers ville de talt to ganger i synlighets-togglene.
      const fromServer = [...root.querySelectorAll('[data-setting="bible"] option')]
        .map((o) => ({ value: o.value, label: o.textContent, lang: o.lang }))
        .filter((o) => o.value);
      for (const sel of ['bible', 'secondaryBible']) {
        const select = root.querySelector(`[data-setting="${sel}"]`);
        if (!select) continue;
        for (const b of userBibles) {
          const opt = el('option');
          opt.value = b.id;
          opt.textContent = b.name;
          select.append(opt);
        }
        const cur = sel === 'bible' ? chosenEdition() : getPath(s, sel);
        if (cur !== undefined) select.value = cur;
      }
      const box = root.querySelector('[data-bible-visibility]');
      if (box) {
        box.textContent = '';
        // Utgavene kommer fra bibelvelgeren serveren allerede har rendret
        // (fra bible_editions) — ikke fra en egen liste her. Den lista var
        // hardkodet til osnb/osnn, så OSEN manglet i togglene selv når den
        // sto i velgeren rett over (#28). Én kilde, ingen drift.
        const versions = [
          ...fromServer,
          ...userBibles.map((b) => ({ value: b.id, label: b.name })),
        ];
        const hidden = new Set((readJSON(KEYS.settings, {}).hiddenBibles || []));
        for (const v of versions) {
          const label = el('label');
          label.className = 'settings-toggle';
          const input = el('input');
          input.type = 'checkbox';
          input.checked = !hidden.has(v.value);
          const active = (readJSON(KEYS.settings, {}).bible || 'osnb') === v.value;
          if (active) {
            input.checked = true;
            input.disabled = true;
            input.title = t('is.activeCantHide');
          }
          input.addEventListener('change', () => {
            const next = readJSON(KEYS.settings, {});
            const set = new Set(next.hiddenBibles || []);
            if (input.checked) set.delete(v.value);
            else set.add(v.value);
            next.hiddenBibles = [...set];
            writeJSON(KEYS.settings, next);
          });
          const span = el('span');
          span.textContent = v.label;
          // The option's lang goes with its name (WCAG 3.1.2, #221): «תנ ך עברי מודרני» is Hebrew.
          if (v.lang) span.lang = v.lang;
          label.append(input, ' ', span);
          box.append(label);
        }
      }
    })();

    // Eksport/import av alle brukerdata (samme localStorage-nøkler).
    const EXPORT_KEYS = [
      'bible-favorites', 'bible-notes', 'bible-topics', 'bible-settings',
      'bible-verse-lists', 'bible-devotionals', 'bible-verse-versions',
      'bible-reading-position', 'activeReadingPlan', 'readingPlanProgress',
      'bible-reading-progress',
    ];
    const status = root.querySelector('[data-data-status]');
    root.querySelector('[data-export-data]')?.addEventListener('click', () => {
      const data = {};
      for (const key of EXPORT_KEYS) {
        const val = readJSON(key, undefined);
        if (val !== undefined) data[key] = val;
      }
      const blob = new Blob([JSON.stringify({ app: 'flogvit-bibel', version: 1, exportedAt: new Date().toISOString(), data }, null, 2)], { type: 'application/json' });
      const a = el('a');
      a.href = URL.createObjectURL(blob);
      a.download = `bibel-data-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    });
    root.querySelector('[data-import-data]')?.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        const data = parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
        let n = 0;
        for (const key of EXPORT_KEYS) {
          if (key in data) {
            writeJSON(key, data[key]);
            n++;
          }
        }
        if (status) status.textContent = n > 0 ? t('is.importedDatasets', { n }) : t('is.noKnownData');
        if (n > 0) setTimeout(() => location.reload(), 800);
      } catch {
        if (status) status.textContent = t('is.importFailed');
      }
      e.target.value = '';
    });
  }

  // ---- offline-status ----
  if (page === 'offline') {
    const box = root.querySelector('[data-offline-status]');
    if (box && navigator.storage && navigator.storage.estimate) {
      navigator.storage.estimate().then((est) => {
        const usedMb = Math.round((est.usage || 0) / 1e6);
        box.textContent = t('is.storageUsed', { mb: usedMb });
      });
    } else if (box) {
      box.textContent = t('is.storageUnavailable');
    }
  }

  // ---- oversettelser (list brukerbibler fra localStorage-cache om noen) ----
  if (page === 'translations' && list) {
    showList(root, false);
  }

  // ---- manuskript-editor ----
  if (page === 'devotional-editor') {
    const slug = root.dataset.slug || '';
    const titleEl = root.querySelector('[data-editor-title]');
    const contentEl = root.querySelector('[data-editor-content]');
    const previewEl = root.querySelector('[data-editor-preview]');
    const saveBtn = root.querySelector('[data-editor-save]');

    let current = null;
    if (slug) {
      current = readJSON(KEYS.devotionals, []).find((d) => d.slug === slug) || null;
      if (current) {
        titleEl.value = current.title || '';
        const draft = (current.versions || []).find((v) => !v.locked) || current.versions?.[0];
        contentEl.value = draft?.content || '';
      }
    }

    const renderPreview = () => {
      previewEl.innerHTML = '';
      previewEl.appendChild(renderMarkdown(contentEl.value));
    };
    contentEl.addEventListener('input', renderPreview);
    renderPreview();

    // Uten plus: si fra MED EN GANG (før noen skriver en hel andakt) og
    // deaktiver Lagre — den stille lagringsgaten ville ellers latt «Lagre»
    // se ut som den virket.
    if (!window.fvPlus?.has()) {
      window.fvPlus?.cta(t('nav.manuscripts'));
      saveBtn.disabled = true;
      saveBtn.title = t('plus.requires', { what: t('nav.manuscripts') });
    }
    saveBtn.addEventListener('click', () => {
      if (!window.fvPlus?.gate(t('nav.manuscripts'))) return;
      const devs = readJSON(KEYS.devotionals, []);
      const now = Date.now();
      const title = titleEl.value.trim() || t('is.untitledDoc');
      const content = contentEl.value;
      if (current) {
        current.title = title;
        current.updatedAt = now;
        const draft = (current.versions || []).find((v) => !v.locked);
        if (draft) draft.content = content;
        else (current.versions = current.versions || []).push({ id: `v-${now}`, name: '', content, createdAt: now, locked: false, presentations: [] });
      } else {
        const s = slugify(title) + '-' + now.toString(36);
        devs.push({
          id: `dev-${now}`,
          slug: s,
          title,
          date: new Date(now).toISOString().slice(0, 10),
          tags: [],
          verses: [],
          type: 'andakt',
          versions: [{ id: `v-${now}`, name: '', content, createdAt: now, locked: false, presentations: [] }],
          createdAt: now,
          updatedAt: now,
        });
        current = devs[devs.length - 1];
      }
      writeJSON(KEYS.devotionals, devs);
      location.href = localeHref(`/manuskripter/${current.slug}`);
    });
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
      const editLink = el('a', 'user-btn-ghost', t('common.edit'));
      editLink.href = localeHref(`/manuskripter/${slug}/rediger`);
      article.appendChild(editLink);
      root.appendChild(shareBlock(dev));
      root.appendChild(publishBlock(dev));
    }
  }
}

// ---- deling: skjult lenke (#15, del 1) ----------------------------------
//
// Lenken ER tilgangen, så UI-et må gjøre to ting tydelig: hvem som kan lese
// (alle med lenken, uten konto), og at «trekk tilbake» virker med en gang.
//
// Tokenet lages på SERVEREN (crypto) og lagres i devotional_shares — ikke i
// localStorage. En delt lenke må virke for en mottaker uten konto, altså kan
// den ikke bo hos avsenderen.
function shareBlock(dev) {
  const wrap = el('section', 'share-block');
  wrap.appendChild(el('h2', 'share-title', t('u.share')));
  wrap.appendChild(el('p', 'user-note', t('u.shareHint')));

  const status = el('p', 'share-status');
  const linkRow = el('div', 'share-row');
  const linkInput = document.createElement('input');
  linkInput.type = 'text';
  linkInput.readOnly = true;
  linkInput.className = 'user-input share-link';
  linkInput.setAttribute('aria-label', t('u.shareCopy'));

  const createBtn = el('button', 'user-btn', t('u.shareCreate'));
  createBtn.type = 'button';
  const copyBtn = el('button', 'user-btn', t('u.shareCopy'));
  copyBtn.type = 'button';
  const newBtn = el('button', 'user-btn-ghost', t('u.shareNew'));
  newBtn.type = 'button';
  const revokeBtn = el('button', 'user-btn-ghost', t('u.shareRevoke'));
  revokeBtn.type = 'button';

  const shown = (token) => {
    const has = !!token;
    linkInput.value = has ? `${location.origin}${localeHref(`/delt/${token}`)}` : '';
    linkRow.hidden = !has;
    createBtn.hidden = has;
    copyBtn.hidden = !has;
    newBtn.hidden = !has;
    revokeBtn.hidden = !has;
  };

  const api = async (method, path, body) => {
    const res = await fetch(`/api/shares${path}`, {
      method,
      headers: body ? { 'content-type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  };

  createBtn.addEventListener('click', async () => {
    if (!window.fvPlus?.gate(t('u.share'))) return;
    try {
      const { share } = await api('POST', '/', { itemId: dev.id });
      status.textContent = '';
      shown(share?.token);
    } catch {
      status.textContent = t('u.shareError');
    }
  });

  newBtn.addEventListener('click', async () => {
    try {
      const { share } = await api('POST', '/', { itemId: dev.id, regenerate: true });
      status.textContent = '';
      shown(share?.token);
    } catch {
      status.textContent = t('u.shareError');
    }
  });

  revokeBtn.addEventListener('click', async () => {
    try {
      await api('DELETE', `/${encodeURIComponent(dev.id)}`);
      shown(null);
      status.textContent = t('u.shareRevoked');
    } catch {
      status.textContent = t('u.shareError');
    }
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(linkInput.value);
      status.textContent = t('u.shareCopied');
    } catch {
      // Utklippstavlen kan være avslått. Da er markering nest beste vei —
      // lenken står synlig i feltet uansett.
      linkInput.select();
    }
  });

  linkRow.appendChild(linkInput);
  linkRow.appendChild(copyBtn);
  wrap.appendChild(createBtn);
  wrap.appendChild(linkRow);
  wrap.appendChild(newBtn);
  wrap.appendChild(revokeBtn);
  wrap.appendChild(status);
  shown(null);

  // Finnes lenken alt, skal den vises framfor «Lag lenke» — ellers ville et
  // nytt klikk sett ut som en ny lenke hver gang.
  api('GET', '/')
    .then(({ shares }) => shown((shares || []).find((x) => x.itemId === dev.id)?.token))
    .catch(() => {});

  return wrap;
}

// ---- åpen katalog (#15, del 2) ------------------------------------------
//
// Motstykket til delingsblokka over: her er alt listbart og offentlig, og
// derfor reviewet. To ting UI-et må si tydelig, fordi de overrasker ellers:
//
//   1. Teksten som publiseres er et ØYEBLIKKSBILDE. Redigerer du manuskriptet
//      etterpå, endres ikke katalogkopien — du må publisere på nytt, og da går
//      den til ny vurdering. (Uten det kunne en godkjent tekst byttes ut.)
//   2. «Trekk tilbake» virker med en gang, som for delingslenken.
function publishBlock(dev) {
  const wrap = el('section', 'share-block');
  wrap.appendChild(el('h2', 'share-title', t('pub.publish')));
  wrap.appendChild(el('p', 'user-note', t('pub.publishHint')));

  const status = el('p', 'share-status');
  const publishBtn = el('button', 'user-btn', t('pub.publish'));
  publishBtn.type = 'button';
  const republishBtn = el('button', 'user-btn-ghost', t('pub.republish'));
  republishBtn.type = 'button';
  const withdrawBtn = el('button', 'user-btn-ghost', t('pub.withdraw'));
  withdrawBtn.type = 'button';
  const link = el('a', 'user-btn-ghost', t('pub.viewInCatalog'));

  const STATUS_LABEL = {
    pending: 'pub.statusPending',
    approved: 'pub.statusApproved',
    rejected: 'pub.statusRejected',
  };

  const shown = (pub) => {
    const has = !!pub;
    publishBtn.hidden = has;
    republishBtn.hidden = !has;
    withdrawBtn.hidden = !has;
    // Lenken gir bare mening når oppføringen faktisk er ute.
    link.hidden = !pub || pub.status !== 'approved';
    if (pub) {
      link.href = localeHref(`/manuskripter/katalog/${pub.slug}`);
      const label = t(STATUS_LABEL[pub.status] || 'pub.statusPending');
      // Begrunnelsen fra reviewen er det eneste svaret forfatteren får på
      // «hvorfor kom den ikke ut», så den skal stå her når den finnes.
      status.textContent = pub.reviewNote ? `${label} — ${pub.reviewNote}` : label;
    } else {
      status.textContent = '';
    }
  };

  const api = async (method, path) => {
    const res = await fetch(`/api/publications${path}`, {
      method,
      headers: method === 'POST' ? { 'content-type': 'application/json' } : undefined,
      body: method === 'POST' ? JSON.stringify({ itemId: dev.id }) : undefined,
    });
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  };

  const submit = async () => {
    if (!window.fvPlus?.gate(t('pub.publish'))) return;
    try {
      const { publication } = await api('POST', '/');
      shown(publication);
    } catch {
      status.textContent = t('pub.error');
    }
  };

  publishBtn.addEventListener('click', submit);
  republishBtn.addEventListener('click', submit);

  withdrawBtn.addEventListener('click', async () => {
    try {
      await api('DELETE', `/${encodeURIComponent(dev.id)}`);
      shown(null);
      status.textContent = t('pub.withdrawn');
    } catch {
      status.textContent = t('pub.error');
    }
  });

  wrap.appendChild(publishBtn);
  wrap.appendChild(republishBtn);
  wrap.appendChild(withdrawBtn);
  wrap.appendChild(link);
  wrap.appendChild(status);
  shown(null);

  // Finnes oppføringen alt, skal statusen vises framfor «Publiser» — ellers
  // ser hvert besøk ut som en ny publisering.
  api('GET', '/')
    .then(({ publications }) => shown((publications || []).find((x) => x.itemId === dev.id)))
    .catch(() => {});

  return wrap;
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

// Liten, avhengighetsfri markdown → DOM. Håndterer overskrifter, fet/kursiv,
// lister, [ref:...] → lenke, og avsnitt. (Ingen innerHTML med brukertekst.)
function renderMarkdown(text) {
  const frag = document.createDocumentFragment();
  const lines = String(text || '').split('\n');
  let list = null;
  const flushList = () => {
    if (list) frag.appendChild(list);
    list = null;
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      flushList();
      const tag = 'h' + Math.min(6, h[1].length + 1);
      frag.appendChild(inlineInto(el(tag), h[2]));
      continue;
    }
    const li = line.match(/^[-*]\s+(.*)$/);
    if (li) {
      if (!list) list = el('ul');
      list.appendChild(inlineInto(el('li'), li[1]));
      continue;
    }
    flushList();
    if (line.trim() === '') continue;
    frag.appendChild(inlineInto(el('p'), line));
  }
  flushList();
  return frag;
}

// Inline-parsing: **fet**, *kursiv*, [ref:...]. Setter tekst trygt (textContent).
function inlineInto(node, text) {
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[ref:([^\]]+)\]/g;
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) node.appendChild(document.createTextNode(text.slice(last, m.index)));
    if (m[1]) node.appendChild(el('strong', null, m[1]));
    else if (m[2]) node.appendChild(el('em', null, m[2]));
    else if (m[3]) {
      const ref = m[3].split('@')[0].split('|')[0];
      const a = el('a', 'inline-ref', ref);
      a.href = localeHref(`/sok?q=${encodeURIComponent(ref)}`);
      a.dataset.ref = ref;
      node.appendChild(a);
    }
    last = re.lastIndex;
  }
  if (last < text.length) node.appendChild(document.createTextNode(text.slice(last)));
  return node;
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
  }

  /**
   * Male cellene fra lokal framdrift. SSR-en rendrer fra SERVEREN, så et
   * kapittel du nettopp markerte ville vært usynlig her til neste sidelast
   * etter at sync har gått. Hydreringen fjerner det etterslepet.
   */
  function hydrate() {
    const all = readJSON(KEYS.progress, {}) || {};
    for (const [key, entry] of Object.entries(all)) {
      const [bookId, chapter] = key.split('-');
      const cell = mapRoot.querySelector(`[data-map-book="${bookId}"] .map-cell[data-chapter="${chapter}"]`);
      if (!cell) continue;
      const level = heatLevel(entry);
      if (level > (parseFloat(cell.dataset.level) || 0)) cell.dataset.level = String(level);
    }
  }
  hydrate();

  function applyBook(bookId, at) {
    if (!window.fvPlus?.gate(t('is.readingMap'))) return;
    const section = mapRoot.querySelector(`[data-map-book="${bookId}"]`);
    if (!section) return;
    const chapters = parseInt(section.dataset.bookChapters, 10) || 0;
    const all = readJSON(KEYS.progress, {}) || {};
    for (let ch = 1; ch <= chapters; ch++) {
      const key = `${bookId}-${ch}`;
      all[key] = mergeProgress(all[key], recordRead(all[key], at));
    }
    writeJSON(KEYS.progress, all);
    hydrate();
  }

  mapRoot.querySelectorAll('[data-mark-book]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pendingBookId = btn.dataset.markBook;
      if (whenBar) whenBar.hidden = false;
      else applyBook(pendingBookId, Date.now());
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
