// Manuscripts in chapters (#688): a book, a series of sermons, Bible studies over several days. Each
// part is an ordinary manuscript, with its own versions and its own list of when it was held. A
// collection only keeps them in order, so it is small and a part is synced alone. The apps do the same:
//
//   { id, kind: 'book' | 'series' | 'study', name, description, parts: [<id of a manuscript>], createdAt, updatedAt }
//
// A part that is not here (not synced yet, or deleted) is passed over and keeps its place in the list.

import { newManuscript, setContent, slugOf } from './manuscript-versions.js';
import { readJSON, writeJSON } from './store.js';

const KEY = 'bible-collections';
const MANUSCRIPTS = 'bible-devotionals';
const PLACES = 'bible-collection-places';
export const MOST_PARTS = 500;
export const KINDS = ['book', 'series', 'study'];

const listOf = (key) => {
  const all = readJSON(key, []);
  return Array.isArray(all) ? all : [];
};
export const collections = () => listOf(KEY);
export const findCollection = (id) => collections().find((c) => c.id === id) ?? null;

export const newCollection = (now = Date.now()) => ({
  id: `col-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`, kind: 'book', name: '', description: '', parts: [], createdAt: now,
});

/** What is kept, or null when the browser did not take it. */
export function saveCollection(collection, now = Date.now()) {
  const kept = { ...collection, updatedAt: now };
  writeJSON(KEY, [...collections().filter((c) => c.id !== kept.id), kept]);
  return findCollection(kept.id)?.updatedAt === now ? kept : null;
}

/** The manuscripts of it, in order. */
export function partsOf(collection, manuscripts = listOf(MANUSCRIPTS)) {
  const byId = new Map(manuscripts.map((dev) => [dev.id, dev]));
  return (collection.parts ?? []).flatMap((id) => byId.get(id) ?? []);
}

/** The collections that have the manuscript. */
export const collectionsWith = (id) => collections().filter((c) => c.parts?.includes(id));

/** The manuscripts that are in no collection, and the collections: what the list of them shows. */
export function shelf(manuscripts = listOf(MANUSCRIPTS), all = collections()) {
  const inside = new Set(all.flatMap((c) => c.parts ?? []));
  return { collections: all, alone: manuscripts.filter((dev) => !inside.has(dev.id)) };
}

/** Put a manuscript last in the collection, as it is now: another tab may have been there. */
export function addPart(id, manuscriptId) {
  const collection = findCollection(id);
  if (!collection || collection.parts.includes(manuscriptId) || collection.parts.length >= MOST_PARTS) return;
  saveCollection({ ...collection, parts: [...collection.parts, manuscriptId] });
}

/** New manuscripts of `parts` ({ title, content, verses }). Their ids, or null when there is no room: then nothing is kept. */
export function makeManuscripts(parts, now = Date.now()) {
  const before = listOf(MANUSCRIPTS);
  const taken = new Set(before.map((dev) => dev.id));
  let at = now;
  const made = parts.map(({ title, content, verses = [] }) => {
    while (taken.has(`dev-${at}`)) at++;
    const dev = { ...newManuscript(at), title, verses, updatedAt: now };
    taken.add(dev.id);
    dev.slug = slugOf(dev);
    setContent(dev, content, at);
    return dev;
  });
  writeJSON(MANUSCRIPTS, [...before, ...made]);
  return listOf(MANUSCRIPTS).length === before.length + made.length ? made.map((dev) => dev.id) : null;
}

/** The manuscripts stay, unless `withParts`. One that is in another collection too always stays. */
export function deleteCollection(id, withParts = false) {
  const gone = new Set(withParts ? findCollection(id)?.parts : []);
  const left = collections().filter((c) => c.id !== id);
  writeJSON(KEY, left);
  for (const part of left.flatMap((c) => c.parts ?? [])) gone.delete(part);
  if (gone.size > 0) writeJSON(MANUSCRIPTS, listOf(MANUSCRIPTS).filter((dev) => !gone.has(dev.id)));
}

// ---- where the reader is, in this browser ----

const MOST_PLACES = 50;
/** `key`: the id of a collection of one's own, or the address of one somebody has shared. */
export const placeIn = (key) => readJSON(PLACES, {})?.[key] ?? null;
export function keepPlace(key, part) {
  const { [key]: _, ...others } = readJSON(PLACES, {}) ?? {};
  writeJSON(PLACES, Object.fromEntries([...Object.entries(others), [key, part]].slice(-MOST_PLACES)));
}
