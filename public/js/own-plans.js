// The reader's own reading plans (#569): kept in the browser and synced like the
// manuscripts. A plan has the shape the server gives ours, so reading-plan.js follows both:
//
//   { id, name, description, days, readings: [{ day, chapters: [{ bookId, chapter, start?, end? }], text? }], from? }
//
// `day` is the name of a day and never changes; the number the reader sees is its place
// in the list. So a day that is read stays read when others are moved, added or taken out.

import { readJSON, writeJSON } from './store.js';

const KEY = 'bible-reading-plans';
export const MOST_DAYS = 1500;

export function ownPlans() {
  const all = readJSON(KEY, []);
  return Array.isArray(all) ? all : [];
}

export const ownPlan = (id) => ownPlans().find((p) => p.id === id) ?? null;

export function newPlan(now = Date.now()) {
  return { id: `own-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`, name: '', description: '', days: 0, readings: [], createdAt: now };
}

export function savePlan(plan) {
  const kept = { ...plan, days: plan.readings.length, updatedAt: Date.now() };
  // Another tab, or the sync, may have changed the others.
  writeJSON(KEY, [...ownPlans().filter((p) => p.id !== plan.id), kept]);
  return kept;
}

/** A copy of a plan somebody has shared. `from`: the link it came by, so the page of the link knows that it is taken. */
export const copyPlan = ({ name, description, readings }, from) => savePlan({ ...newPlan(), name, description, readings, from });

/** What is read of it stays: a record is never taken out by the sync, and says nothing without the plan. */
export function deletePlan(id) {
  writeJSON(KEY, ownPlans().filter((p) => p.id !== id));
  if (readJSON('activeReadingPlan', null) === id) localStorage.removeItem('activeReadingPlan');
}

/** Every chapter of the books, in the order of the Bible. `books`: `{ id, chapters }`. */
export function chaptersOf(bookIds, books) {
  const chosen = new Set(bookIds);
  return books
    .filter((b) => chosen.has(b.id))
    .flatMap((b) => Array.from({ length: b.chapters }, (_, i) => ({ bookId: b.id, chapter: i + 1 })));
}

/** The chapters over so many days, as evenly as they go, or so many a day. No day is empty. */
export function divide(chapters, { days, perDay }) {
  const n = chapters.length;
  if (perDay >= 1) {
    const size = Math.floor(perDay);
    return Array.from({ length: Math.ceil(n / size) }, (_, i) => chapters.slice(i * size, (i + 1) * size));
  }
  const count = Math.min(n, Math.max(0, Math.floor(days) || 0));
  return Array.from({ length: count }, (_, i) => chapters.slice(Math.floor((i * n) / count), Math.floor(((i + 1) * n) / count)));
}

/** Days after those that are there, with names nobody has had. `parts`: the places of each. */
export function addDays(readings, parts) {
  const last = readings.reduce((most, r) => Math.max(most, r.day), 0);
  return [...readings, ...parts.map((chapters, i) => ({ day: last + i + 1, chapters }))];
}

/** The places of a day, with chapters that follow on put together: «John 13–14», «John 3:16–21». */
export function placeRuns(places) {
  const runs = [];
  for (const p of places ?? []) {
    const last = runs.at(-1);
    if (last && !last.start && !p.start && last.bookId === p.bookId && last.to + 1 === p.chapter) last.to = p.chapter;
    else runs.push({ ...p, to: p.chapter });
  }
  return runs;
}

/** The verses of a chapter that a day has, or none when it has the whole chapter or nothing of it. */
export function versesOf(places, bookId, chapter) {
  const verses = (places ?? [])
    .filter((p) => p.bookId === bookId && p.chapter === chapter && p.start)
    .flatMap((p) => Array.from({ length: (p.end ?? p.start) - p.start + 1 }, (_, i) => p.start + i));
  return [...new Set(verses)].sort((a, b) => a - b);
}

/** A verse is pressed: one that is chosen goes out, another comes in with those between it and the nearest. */
export function pickVerse(chosen, verse) {
  if (chosen.includes(verse)) return chosen.filter((v) => v !== verse);
  const near = chosen.reduce((best, v) => (Math.abs(v - verse) < Math.abs(best - verse) ? v : best), chosen[0] ?? verse);
  const [from, to] = [Math.min(near, verse), Math.max(near, verse)];
  const between = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return [...new Set([...chosen, ...between])].sort((a, b) => a - b);
}

/** The places of a day with these verses of the chapter, or all of it when none are named. It keeps its turn. */
export function setChapter(places, bookId, chapter, verses) {
  const runs = [];
  for (const v of verses) {
    if (runs.at(-1)?.end === v - 1) runs.at(-1).end = v;
    else runs.push({ bookId, chapter, start: v, end: v });
  }
  const it = (p) => p.bookId === bookId && p.chapter === chapter;
  const all = places ?? [];
  const at = all.findIndex(it);
  const before = at < 0 ? all : all.slice(0, at);
  const after = at < 0 ? [] : all.slice(at).filter((p) => !it(p));
  return [...before, ...(runs.length ? runs : [{ bookId, chapter }]), ...after];
}
