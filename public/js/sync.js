// Sync-klient — SERVER-FØRST husking (Vegards modell 2026-07-22): serveren
// er sannhetskilden. Ved sidelast gjøres ett kall som pusher utboksen
// (uflushede lokale endringer, typisk fra offline) OG henter full servertilstand
// (lastSyncAt=0); serveren anvender push før pull med last-write-wins per item
// (singletons: bare det leseren endret, #370),
// så en les kan aldri overskrive offline-endringer. Lokal lagring er cache +
// utboks. Endringer underveis pushes i bakgrunnen umiddelbart (250 ms
// koalesering) — UI-et oppdateres optimistisk lokalt først, så alt føles raskt.
// Samme protokoll og dataTypes som gamle syncService/changeTracker.

const DEVICE_KEY = 'bible-device-id';
const LAST_SYNC_KEY = 'bible-last-sync';
const PENDING_KEY = 'bible-sync-pending';
const SHADOW_KEY = 'bible-sync-shadow';
// Singletons er én blob hver, og en enhet som ikke HAR en
// verdi lokalt kan ikke vite om den mangler fordi brukeren slettet den, eller
// fordi enheten aldri har sett den (#132). Første synk på en ny enhet sendte
// derfor null over brukerens emner og innstillinger på ALLE enheter. To merker
// skiller tilfellene:
// - BASE: the server's version this device last saw, per type:
//   `{ updatedAt, data, unanswered }`. Sent with every push, so the server can
//   refuse null over something this device never read, and put a change made on
//   an older copy on top of its own instead of replacing it (#370).
//   `unanswered` is the updatedAt of pushes nobody answered: the server may have
//   saved one, and that version is then this device's own.
// - DELETED: singletons brukeren fjernet med vilje (removeItem utenfor
//   applying). Bare de sendes som sletting — fravær alene sier ingenting.
const BASE_KEY = 'bible-sync-base';
const DELETED_KEY = 'bible-sync-deleted';
/** The versions of the large ones the server had at the last answer: `{ type: { id: updatedAt } }`. */
const HAVE_KEY = 'bible-sync-have';

import { mergeProgress } from './reading-progress.js';
import { replayChange, same } from './replay-change.js';
import { replaySingleton } from './replay-singleton.js';
import { readStrings, intlLocale } from './locale.js';
import { hasPlus } from './fv-auth.js';
import { readJSON } from './store.js';

const t = readStrings(document.body);

// `large`: whole texts, and with a book there are many (#688). Each goes alone: one the server has in the
// same version is not sent when another is changed, and not sent back when everything is read. Every
// change of one must therefore move its `updatedAt`.
//
// `merge` settes på typer der nyeste-vinner er feil: framdrift skal aldri
// kunne slettes av en enhet som lå bakpå. Serveren bruker samme funksjon.
const MAP = {
  'bible-settings': { type: 'settings', kind: 'singleton' },
  'bible-topics': { type: 'topics', kind: 'singleton' },
  'activeReadingPlan': { type: 'activePlan', kind: 'singleton' },
  'bible-reading-position': { type: 'readingPosition', kind: 'singleton' },
  'bible-verse-versions': { type: 'verseVersions', kind: 'singleton' },
  'readingPlanProgress': { type: 'planProgress', kind: 'record' },
  'bible-reading-progress': { type: 'readingProgress', kind: 'record', merge: mergeProgress },
  'bible-favorites': { type: 'favorites', kind: 'items', id: (f) => `${f.bookId}-${f.chapter}-${f.verse}`, at: (f) => f.addedAt },
  'bible-notes': { type: 'notes', kind: 'items', id: (n) => n.id, at: (n) => n.updatedAt },
  'bible-verse-lists': { type: 'verseLists', kind: 'items', id: (l) => l.id, at: (l) => l.updatedAt },
  'bible-reading-plans': { type: 'readingPlans', kind: 'items', id: (p) => p.id, at: (p) => p.updatedAt },
  'bible-devotionals': { type: 'devotionals', kind: 'items', id: (d) => d.id, at: (d) => d.updatedAt, large: true },
  'bible-collections': { type: 'collections', kind: 'items', id: (c) => c.id, at: (c) => c.updatedAt },
};
const TYPE_TO_KEY = Object.fromEntries(Object.entries(MAP).map(([k, v]) => [v.type, k]));

let applying = false;
const rawSetItem = localStorage.setItem.bind(localStorage);
const rawRemoveItem = localStorage.removeItem.bind(localStorage);
function writeRaw(key, value) {
  try {
    rawSetItem(key, JSON.stringify(value));
  } catch {}
}

// ── Endringsfangst: patch setItem, husk pending på tvers av sidelastinger ─
function markPending(key) {
  const pending = new Set(readJSON(PENDING_KEY, []));
  if (!pending.has(key)) {
    pending.add(key);
    writeRaw(PENDING_KEY, [...pending]);
  }
  scheduleSync();
}
try {
  localStorage.setItem = function (key, value) {
    rawSetItem(key, value);
    if (!applying && key in MAP) markPending(key);
  };
  // En bevisst fjerning (home.js' ×-knapp på leseposisjonen) er en endring som
  // skal synkes. Før #132 gikk den forbi fangsten, og neste fulle synk hentet
  // verdien tilbake fra serveren.
  localStorage.removeItem = function (key) {
    rawRemoveItem(key);
    if (applying || MAP[key]?.kind !== 'singleton') return;
    const deleted = new Set(readJSON(DELETED_KEY, []));
    deleted.add(key);
    writeRaw(DELETED_KEY, [...deleted]);
    markPending(key);
  };
} catch {}

function setBase(type, seen) {
  const base = readJSON(BASE_KEY, {}) || {};
  if (seen) base[type] = seen;
  else delete base[type];
  writeRaw(BASE_KEY, base);
}

/** A bare number is from the sync.js before #370: the version is known, not its content. */
function getBase(type) {
  const seen = (readJSON(BASE_KEY, {}) || {})[type];
  return typeof seen === 'number' ? { updatedAt: seen } : seen || { updatedAt: 0 };
}

/** En singleton fra serveren skrives lokalt, og versjonen huskes som basen (#132). */
function applySingleton(key, type, ch) {
  if (ch.deleted || ch.data == null) localStorage.removeItem(key);
  else writeRaw(key, ch.data);
  setBase(type, { updatedAt: ch.updatedAt, data: ch.data });
}

// ── Bygg changes fra pending nøkler ────────────────────────────────
function buildChanges(pendingKeys) {
  const changes = [];
  const shadow = readJSON(SHADOW_KEY, {});
  // Never synced, as after another account: the server may have none of it.
  const have = readJSON(LAST_SYNC_KEY, 0) ? readJSON(HAVE_KEY, {}) : {};
  const deleted = new Set(readJSON(DELETED_KEY, []));
  const now = Date.now();
  for (const key of pendingKeys) {
    const spec = MAP[key];
    if (!spec) continue;
    const data = readJSON(key, null);
    if (spec.kind === 'singleton') {
      // Fravær er ikke en sletting: en enhet som aldri har hatt verdien, har
      // ingenting å si om den — den skal HENTE, ikke skrive tomt over (#132).
      let present = false;
      try {
        present = localStorage.getItem(key) !== null;
      } catch {}
      if (!present && !deleted.has(key)) continue;
      const seen = getBase(spec.type);
      changes.push({
        dataType: spec.type,
        itemId: '_singleton',
        data,
        updatedAt: now - (now % 2), // even: the odd numbers are the server's own (#635)
        deleted: data == null,
        baseUpdatedAt: seen.updatedAt,
        base: seen.data,
        unanswered: seen.unanswered,
      });
    } else if (spec.kind === 'record') {
      for (const [id, value] of Object.entries(data || {})) {
        changes.push({ dataType: spec.type, itemId: id, data: value, updatedAt: now });
      }
    } else {
      const items = Array.isArray(data) ? data : [];
      const seen = new Set();
      for (const item of items) {
        const id = spec.id(item);
        if (id == null) continue;
        seen.add(String(id));
        if (spec.large && spec.at(item) && have[spec.type]?.[id] === spec.at(item)) continue;
        changes.push({ dataType: spec.type, itemId: String(id), data: item, updatedAt: spec.at(item) || now });
      }
      for (const oldId of shadow[spec.type] || []) {
        if (!seen.has(oldId)) {
          changes.push({ dataType: spec.type, itemId: oldId, data: null, updatedAt: now, deleted: true });
        }
      }
    }
  }
  return changes;
}

function updateShadow() {
  const shadow = {};
  const have = {};
  for (const [key, spec] of Object.entries(MAP)) {
    if (spec.kind !== 'items') continue;
    const items = readJSON(key, []);
    shadow[spec.type] = (Array.isArray(items) ? items : []).map((i) => String(spec.id(i))).filter((x) => x !== 'undefined');
    if (spec.large && Array.isArray(items)) have[spec.type] = Object.fromEntries(items.filter(spec.at).map((i) => [spec.id(i), spec.at(i)]));
  }
  writeRaw(SHADOW_KEY, shadow);
  writeRaw(HAVE_KEY, have);
}

// ── Anvend serverendringer ─────────────────────────────────────────
function applyServerChanges(changes) {
  const byType = new Map();
  for (const ch of changes) {
    if (!byType.has(ch.dataType)) byType.set(ch.dataType, []);
    byType.get(ch.dataType).push(ch);
  }
  applying = true;
  try {
    for (const [type, list] of byType) {
      const key = TYPE_TO_KEY[type];
      const spec = key && MAP[key];
      if (!spec) continue;
      if (spec.kind === 'singleton') {
        applySingleton(key, type, list[list.length - 1]);
      } else if (spec.kind === 'record') {
        const cur = readJSON(key, {}) || {};
        for (const ch of list) {
          if (ch.deleted) delete cur[ch.itemId];
          // Framdrift flettes også lokalt: uten dette ville serversvaret
          // overskrive en lesing som skjedde mens kallet var underveis.
          else cur[ch.itemId] = spec.merge ? spec.merge(cur[ch.itemId], ch.data) : ch.data;
        }
        writeRaw(key, cur);
      } else {
        const cur = readJSON(key, []);
        const arr = Array.isArray(cur) ? cur : [];
        for (const ch of list) {
          const idx = arr.findIndex((i) => String(spec.id(i)) === ch.itemId);
          // Ikke overskriv en lokal endring som er nyere enn serverversjonen
          // (kan skje for redigeringer gjort mens et synkkall var underveis).
          if (idx >= 0 && !ch.deleted && (spec.at(arr[idx]) || 0) > ch.updatedAt) continue;
          if (ch.deleted) {
            if (idx >= 0) arr.splice(idx, 1);
          } else if (idx >= 0) arr[idx] = ch.data;
          else arr.push(ch.data);
        }
        writeRaw(key, arr);
      }
    }
  } finally {
    applying = false;
  }
}

// ── Selve synken ───────────────────────────────────────────────────
let deviceId = readJSON(DEVICE_KEY, null);
if (!deviceId) {
  deviceId = `web-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  writeRaw(DEVICE_KEY, deviceId);
}

// Husk utlogget-status for økten (som chrome.js: 401 = helt normalt).
let loggedOut = false;
try {
  loggedOut = sessionStorage.getItem('bible-sync-401') === '1';
} catch {}
let syncing = false;
let timer = null;

function setStatus(text) {
  const box = document.querySelector('[data-sync-status]');
  if (box && text) box.textContent = text;
}

// Husking (sync) krever plus (fv-auth.js), så uten markøren '2' dropper
// vi API-kallet helt i stedet for å provosere 401/402 i konsollen på hver
// sidelast. Statuskode-håndteringen under står som fallback for en foreldet
// markør (utlogget/plus utløpt i en annen fane).
async function syncNow(full) {
  if (loggedOut || syncing || !hasPlus()) return;
  syncing = true;
  try {
    // Full sync (sidelast): server er sannhetskilden — les alt (lastSyncAt=0)
    // og push utboksen i SAMME kall, så offline-endringer aldri overskrives.
    const lastSyncAt = full ? 0 : readJSON(LAST_SYNC_KEY, 0);
    let pending = readJSON(PENDING_KEY, []);
    // Helt førstegangs: push alt enheten HAR lokalt. Singletons den ikke har,
    // hoppes over i buildChanges — ellers ble de null over serverens (#132).
    if (full && !readJSON(LAST_SYNC_KEY, 0)) pending = Object.keys(MAP);
    const changes = buildChanges(pending);
    const sent = localCopies();
    rememberSent(changes);
    const res = await fetch('/api/sync', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ deviceId, lastSyncAt, changes, ...(full && { have: readJSON(HAVE_KEY, {}) }) }),
    });
    if (res.status === 401 || res.status === 402) {
      loggedOut = true;
      try {
        sessionStorage.setItem('bible-sync-401', '1');
      } catch {}
      return;
    }
    if (!res.ok) return; // utboksen står — prøver igjen ved neste endring/online
    const result = await res.json();
    const meanwhile = takeOutChanges(sent);
    try {
      if (full) {
        rebuildFromServer(result.changes || [], changes);
      } else if (Array.isArray(result.changes) && result.changes.length > 0) {
        applyServerChanges(result.changes);
      }
      rememberPushed(changes, result.changes || []);
      writeRaw(LAST_SYNC_KEY, result.syncedAt || Date.now());
      writeRaw(PENDING_KEY, []);
      updateShadow();
    } finally {
      putBackChanges(meanwhile);
    }
    if (full) document.dispatchEvent(new CustomEvent('bibel:sync-rebuilt'));
    setStatus(t('is.syncedChanges', {
      when: new Date(result.syncedAt || Date.now()).toLocaleTimeString(intlLocale(), { hour: '2-digit', minute: '2-digit' }),
    }));
  } catch {
    // nettverksfeil — stille, prøver igjen senere
  } finally {
    syncing = false;
  }
}

/** Until the answer comes, nobody here knows whether the server saved these. */
function rememberSent(pushed) {
  for (const { itemId, dataType, updatedAt } of pushed) {
    if (itemId !== '_singleton') continue;
    const seen = getBase(dataType);
    setBase(dataType, { ...seen, unanswered: [...(seen.unanswered || []), updatedAt] });
  }
}

// En pushet singleton som serveren IKKE sendte tilbake, ble godtatt — den er
// nå versjonen enheten har sett. Sendte serveren sin egen, har gjenoppbyggingen
// alt satt basen til den. Slettemerkene er levert i begge tilfeller.
function rememberPushed(pushed, returned) {
  const returnedTypes = new Set(returned.filter((ch) => ch.itemId === '_singleton').map((ch) => ch.dataType));
  const delivered = new Set();
  for (const ch of pushed) {
    if (ch.itemId !== '_singleton') continue;
    delivered.add(TYPE_TO_KEY[ch.dataType]);
    if (!returnedTypes.has(ch.dataType)) setBase(ch.dataType, { updatedAt: ch.updatedAt, data: ch.data });
  }
  const deleted = readJSON(DELETED_KEY, []);
  if (deleted.some((k) => delivered.has(k))) writeRaw(DELETED_KEY, deleted.filter((k) => !delivered.has(k)));
}

// ── Changes made while a call is under way (#155) ──────────────────
// The answer describes the server before them. They are taken out, the answer is
// applied to the copy the call was made from, and they are put back on top: all
// in one go, so no island sees the steps between.
function localCopies() {
  return Object.keys(MAP).map((key) => [key, localStorage.getItem(key)]);
}

/** Puts the copies in `sent` back, and returns what was changed since. */
function takeOutChanges(sent) {
  const changed = [];
  for (const [key, raw] of sent) {
    if (localStorage.getItem(key) === raw) continue;
    const now = readJSON(key, null);
    if (raw === null) rawRemoveItem(key);
    else rawSetItem(key, raw);
    changed.push({ key, now, before: readJSON(key, null) });
  }
  return changed;
}

/** Through the patched setItem/removeItem, so the changes are in the outbox and are sent next. */
function putBackChanges(changed) {
  for (const { key, now, before } of changed) {
    const { type, kind, id, merge } = MAP[key];
    const server = readJSON(key, null);
    if (now === null) {
      // Only what the reader has seen can be removed (#132).
      if (kind === 'singleton' && same(before, server)) localStorage.removeItem(key);
      continue;
    }
    const value =
      kind === 'singleton' ? replaySingleton(type, before, now, server) : replayChange(before, now, server, id);
    if (merge) {
      // Counts and times are not replaced field by field: 5 readings elsewhere and 0 here are 5.
      for (const itemId of Object.keys(now)) {
        if (!same(before?.[itemId], now[itemId])) value[itemId] = merge(server?.[itemId], now[itemId]);
      }
    }
    localStorage.setItem(key, JSON.stringify(value));
  }
}

function scheduleSync() {
  if (loggedOut) return;
  clearTimeout(timer);
  timer = setTimeout(() => syncNow(false), 250);
}

// ── Server-tilstand → lokal kopi (full sync ved sidelast) ──────────
// Svaret inneholder alt på serveren UNNTATT det vi selv pushet i kallet
// (serveren ekskluderer dem) — de beholdes fra lokal kopi. Var serveren
// nyere enn en pushet endring, ligger serverversjonen i svaret og vinner.
function rebuildFromServer(serverChanges, pushedChanges) {
  const pushedIds = new Set(pushedChanges.map((ch) => `${ch.dataType}:${ch.itemId}`));
  const byType = new Map();
  for (const ch of serverChanges) {
    if (!byType.has(ch.dataType)) byType.set(ch.dataType, new Map());
    byType.get(ch.dataType).set(ch.itemId, ch);
  }
  applying = true;
  try {
    for (const [key, spec] of Object.entries(MAP)) {
      const serverItems = byType.get(spec.type) || new Map();
      if (spec.kind === 'singleton') {
        const ch = serverItems.get('_singleton');
        if (ch) {
          applySingleton(key, spec.type, ch);
        } else if (!pushedIds.has(`${spec.type}:_singleton`)) {
          localStorage.removeItem(key);
          setBase(spec.type, null);
        }
      } else if (spec.kind === 'record') {
        const cur = readJSON(key, {}) || {};
        const next = {};
        for (const [id, value] of Object.entries(cur)) {
          if (pushedIds.has(`${spec.type}:${id}`)) next[id] = value; // vår push beholdes
        }
        for (const [id, ch] of serverItems) {
          if (ch.deleted) delete next[id];
          else next[id] = spec.merge ? spec.merge(next[id], ch.data) : ch.data;
        }
        if (Object.keys(next).length > 0) writeRaw(key, next);
        else localStorage.removeItem(key);
      } else {
        const cur = readJSON(key, []);
        const arr = (Array.isArray(cur) ? cur : []).filter((i) => pushedIds.has(`${spec.type}:${spec.id(i)}`));
        const own = new Map((Array.isArray(cur) ? cur : []).map((i) => [String(spec.id(i)), i]));
        for (const [id, ch] of serverItems) {
          if (ch.deleted) continue;
          if (ch.same) {
            if (own.has(id) && !pushedIds.has(`${spec.type}:${id}`)) arr.push(own.get(id));
            continue;
          }
          const idx = arr.findIndex((i) => String(spec.id(i)) === id);
          if (idx >= 0) arr[idx] = ch.data;
          else arr.push(ch.data);
        }
        writeRaw(key, arr);
      }
    }
  } finally {
    applying = false;
  }
}

// ── Omdøpte bibel-ID-er (2026-07-26) ───────────────────────────────
// free-bible omdøpte osnb2→osnb og osnn1→osnn. Serveren migrerer sin kopi
// (schema.ts), men den lokale cachen leses av lesesidene FØR første sync
// svarer — uten dette ville første sidelast bedt om en bibel som ikke finnes.
// Kjøres rått (writeRaw) fordi verdien ikke er en brukerendring som skal pushes.
const LEGACY_BIBLE_IDS = { osnb2: 'osnb', osnn1: 'osnn' };
(function migrateLegacyBibleIds() {
  const settings = readJSON('bible-settings', null);
  if (!settings) return;
  let changed = false;
  for (const key of ['bible', 'secondaryBible', 'verseMapping']) {
    const next = LEGACY_BIBLE_IDS[settings[key]];
    if (next) {
      settings[key] = next;
      changed = true;
    }
  }
  if (Array.isArray(settings.hiddenBibles)) {
    const mapped = settings.hiddenBibles.map((id) => LEGACY_BIBLE_IDS[id] || id);
    if (mapped.some((id, i) => id !== settings.hiddenBibles[i])) {
      settings.hiddenBibles = mapped;
      changed = true;
    }
  }
  if (changed) writeRaw('bible-settings', settings);
})();

// Ved last: full server-først-sync (push utboks + les alt). Ved skjuling:
// flush utboksen. Når nettet kommer tilbake: flush med en gang.
setTimeout(() => syncNow(true), 300);
window.addEventListener('online', () => syncNow(false));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && readJSON(PENDING_KEY, []).length > 0) syncNow(false);
});
