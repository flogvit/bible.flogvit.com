// Offline-side-øy (#14): nedlasting av hele bibelen (+ støttedata) til
// IndexedDB, status, oversikt over nedlastede kapitler og sletting.
// Port av gamle OfflineDownload/CacheStatus: batch på 5, pause via
// AbortController, 404 hoppes over.

import {
  getAllChapterKeys,
  putBlob,
  putAll,
  getAll,
  setMeta,
  getMeta,
  deleteDatabase,
} from './offline-db.js';
import { readStrings, intlLocale, langParam, localeHref } from './locale.js';
import { el } from './dom.js';

const t = readStrings(document.body);

const $ = (sel) => document.querySelector(sel);
const statusBox = $('[data-offline-status]');
const contentBox = $('[data-offline-content]');
if (statusBox) init();

const fmtBytes = (n) => `${Math.round((n || 0) / 1024 / 1024)} MB`;

// ── What is downloaded ───────────────────────────────────────────────
// Shown only when something is: a row for each edition that has chapters here.
async function render() {
  const keys = (await getAllChapterKeys()).filter(([, , bible]) => !String(bible).startsWith('user:'));
  $('[data-offline-has]').hidden = keys.length === 0;
  if (keys.length === 0) return;
  const count = (list) => list.reduce((map, key) => map.set(key, (map.get(key) || 0) + 1), new Map());

  const rows = [...count(keys.map((k) => k[2]))].map(([id, n]) => {
    const row = el('p', 'set-row');
    row.append(el('span', null, document.querySelector(`[data-dl-bible="${CSS.escape(id)}"]`)?.dataset.name ?? id), el('span', 'fl-row-end', t('off.chapters', { n })));
    return row;
  });
  const facts = [];
  const downloadedAt = await getMeta('downloadedAt');
  if (downloadedAt) facts.push(t('is.lastDownloaded', { when: new Date(downloadedAt).toLocaleString(intlLocale()) }));
  if (navigator.storage?.estimate) facts.push(t('is.storageUsed', { mb: fmtBytes((await navigator.storage.estimate()).usage).replace(' MB', '') }));
  statusBox.replaceChildren(...rows, el('p', 'set-note', facts.join(' · ')));

  const perBook = count(keys.map((k) => k[0]));
  const list = el('div', 'offline-book-list');
  for (const book of await getAll('books')) {
    if (!perBook.get(book.id)) continue;
    const link = el('a', 'offline-book-link', book.name_no);
    link.href = localeHref(`/${(book.short_name || '').toLowerCase()}/1`);
    list.append(link);
  }
  contentBox.replaceChildren(list);
}

// ── Nedlasting ───────────────────────────────────────────────────────
let controller = null;

async function fetchBooks() {
  const res = await fetch(`/api/books?${langParam()}`);
  const data = await res.json();
  return (data.books || data).map((b) => ({
    id: b.id,
    name_no: b.name_no || b.name,
    short_name: b.short_name,
    chapters: b.chapters,
  }));
}

/**
 * Merket ber service workeren slippe forespørselen rett gjennom (#136). Alt
 * nedlastingen henter lagres i IndexedDB; uten merket la SW-en en kopi av hvert
 * svar i API-cachen også, og innholdet tok dobbelt så mye plass.
 */
const DIRECT = { 'x-bibel-offline': '1' };

async function downloadSupportData(signal) {
  const get = (path) => fetch(`${path}?${langParam()}`, { signal, headers: DIRECT }).then((r) => r.json());
  const [timeline, prophecies, persons, plans] = await Promise.all([
    get('/api/timeline'),
    get('/api/prophecies'),
    get('/api/persons'),
    get('/api/reading-plans'),
  ]);
  await putBlob('timeline', timeline);
  await putBlob('prophecies', prophecies);
  const personRows = persons.persons || persons;
  if (Array.isArray(personRows)) await putAll('persons', personRows);
  const planRows = plans.plans || plans;
  if (Array.isArray(planRows)) await putAll('readingPlans', planRows.filter((p) => p && p.id != null));
}

async function startDownload() {
  if (!window.fvPlus?.gate(t('is.offlineDownload'))) return;
  const bibles = [...document.querySelectorAll('[data-dl-bible]:checked')].map((i) => i.dataset.dlBible);
  if (bibles.length === 0) return;
  const startBtn = $('[data-dl-start]');
  const pauseBtn = $('[data-dl-pause]');
  const progress = $('[data-dl-progress]');
  const fill = $('[data-dl-fill]');
  const text = $('[data-dl-text]');
  controller = new AbortController();
  const { signal } = controller;
  startBtn.disabled = true;
  pauseBtn.hidden = false;
  progress.hidden = false;

  try {
    const books = await fetchBooks();
    await putAll('books', books);
    const jobs = [];
    for (const bible of bibles) {
      for (const book of books) {
        for (let ch = 1; ch <= book.chapters; ch++) jobs.push({ book, ch, bible });
      }
    }
    let skipped = 0;
    // Hopp over kapitler som alt er lastet (gjenopptak).
    const existing = new Set((await getAllChapterKeys()).map((k) => k.join('|')));
    const pending = jobs.filter((j) => !existing.has(`${j.book.id}|${j.ch}|${j.bible}`));
    let done = jobs.length - pending.length;

    for (let i = 0; i < pending.length; i += 5) {
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
      const batch = pending.slice(i, i + 5);
      await Promise.all(
        batch.map(async ({ book, ch, bible }) => {
          // `lang`: sammendrag, kontekst, innsikt og kryssreferanser følger
          // sidens språk, som på lesesiden — uten den kom de på gulvet.
          const res = await fetch(`/api/chapter?book=${book.id}&chapter=${ch}&bible=${bible}&${langParam()}`, {
            signal,
            headers: DIRECT,
          });
          if (res.status === 404) {
            skipped++;
            return;
          }
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          await putAll('chapters', [{
            bookId: book.id,
            chapter: ch,
            bible,
            verses: data.verses || [],
            originalVerses: data.originalVerses || [],
            word4word: data.word4word || {},
            references: data.references || {},
            bookSummary: data.bookSummary ?? null,
            summary: data.summary ?? null,
            context: data.context ?? null,
            insight: data.insight ?? null,
            // Bibelkommentarene (#269), verk for verk med kildens avsnitt.
            commentary: data.commentary || [],
            lang: document.documentElement.lang || null,
            cachedAt: Date.now(),
          }]);
        }),
      );
      done += batch.length;
      const pct = Math.round((done / jobs.length) * 100);
      fill.style.width = `${pct}%`;
      text.textContent = t('is.downloadProgress', { done, total: jobs.length, pct }) +
      (skipped ? t('is.downloadSkipped', { n: skipped }) : '');
    }

    text.textContent = t('is.downloadingSupport');
    await downloadSupportData(signal);
    try {
      const v = await fetch('/api/version', { signal }).then((r) => r.json());
      await setMeta('syncVersion', v.version);
    } catch {}
    await setMeta('downloadedAt', Date.now());
    await cacheOfflineShell();
    if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
    text.textContent = t('is.downloadDone');
  } catch (err) {
    if (err && err.name === 'AbortError') {
      text.textContent = t('is.downloadPaused');
    } else {
      text.textContent = t('is.downloadFailed');
    }
  } finally {
    controller = null;
    startBtn.disabled = false;
    pauseBtn.hidden = true;
    render();
  }
}

/**
 * Be service workeren legge offline-skallet for dette språket klart, og vent
 * på svaret (#136). Nedlastingen er ikke ferdig før et kapittel man aldri har
 * åpnet faktisk kan vises uten nett — og det er skallet som viser det.
 */
async function cacheOfflineShell() {
  const sw = navigator.serviceWorker;
  if (!sw) return;
  // `ready` løses aldri når registreringen feilet — derfor et tak.
  const reg = await Promise.race([sw.ready, new Promise((r) => setTimeout(() => r(null), 5000))]);
  const worker = sw.controller || reg?.active;
  if (!worker) return;
  await new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(resolve, 30_000);
    channel.port1.onmessage = () => {
      clearTimeout(timer);
      resolve();
    };
    worker.postMessage({ type: 'CACHE_OFFLINE_SHELL', lang: document.documentElement.lang }, [channel.port2]);
  });
}

async function clearAll() {
  if (!confirm(t('is.deleteAllConfirm'))) return;
  navigator.serviceWorker?.controller?.postMessage({ type: 'CLEAR_CACHE' });
  await deleteDatabase();
  location.reload();
}

function init() {
  render();
  $('[data-dl-start]')?.addEventListener('click', startDownload);
  $('[data-dl-pause]')?.addEventListener('click', () => controller?.abort());
  $('[data-dl-clear]')?.addEventListener('click', clearAll);
}
