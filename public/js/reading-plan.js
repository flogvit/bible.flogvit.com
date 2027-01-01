// Leseplan-tilstand, delt mellom `/leseplan`-siden (user.js) og forsidens
// plan-panel (home.js).
//
// Lagringsformatet er DATAKOMPATIBELT med den gamle appen — `activeReadingPlan`
// (plan-id) og `readingPlanProgress` (record per plan) er de samme nøklene
// sync.js allerede fletter (#10), så en bruker som synket fra den gamle appen
// finner planen sin igjen.
//
// Regnestykkene er rene funksjoner uten lagring, slik at de kan testes uten
// nettleser.

import { readJSON, writeJSON } from './store.js';

const ACTIVE_KEY = 'activeReadingPlan';
const PROGRESS_KEY = 'readingPlanProgress';

export function activePlanId() {
  const id = readJSON(ACTIVE_KEY, null);
  return typeof id === 'string' ? id : null;
}

export function allProgress() {
  const all = readJSON(PROGRESS_KEY, {});
  return all && typeof all === 'object' ? all : {};
}

export function planProgress(planId) {
  return allProgress()[planId] ?? null;
}

/** The day it is where the reader is, as `currentDay` counts. `toISOString` has another one around midnight. */
export function today(now = new Date()) {
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

/**
 * Sett planen aktiv og opprett framdriftsraden om den mangler.
 *
 * Raden er det som gir `startDate`, og uten den kan hverken «dag X av Y» eller
 * dagens lesning regnes ut. Den gamle appen skrev begge deler ved aktivering;
 * porten skrev bare plan-id-en, så panelet hadde ingenting å vise (#35).
 */
export function startPlan(planId, pacing = 'scheduled') {
  writeJSON(ACTIVE_KEY, planId);
  const all = allProgress();
  if (!all[planId]) {
    all[planId] = { planId, startDate: today(), completedDays: [], lastReadDate: null, pacing };
    writeJSON(PROGRESS_KEY, all);
  }
  return all[planId];
}

/**
 * A day of the plan is read. There is no way back: the days of two devices are
 * put together when they sync, so a day taken out would come back.
 */
export function markDay(planId, day) {
  const all = allProgress();
  const progress = all[planId];
  if (!progress) return;
  progress.completedDays = [...new Set([...(progress.completedDays ?? []), day])].sort((a, b) => a - b);
  progress.lastReadDate = today();
  writeJSON(PROGRESS_KEY, all);
}

/** The reader comes back: the day they stopped at is today's, and no day is missed (#572). `nr`: its place. */
export function resumeAt(planId, nr) {
  const all = allProgress();
  if (!all[planId]) return;
  const start = new Date(`${today()}T00:00:00Z`);
  start.setUTCDate(start.getUTCDate() - (nr - 1));
  all[planId].startDate = start.toISOString().slice(0, 10);
  writeJSON(PROGRESS_KEY, all);
}

/** Hvilken dag i planen kalenderen står på. Dag 1 er startdatoen. */
export function currentDay(startDate, now = new Date()) {
  const start = new Date(`${startDate}T00:00:00`);
  const day = new Date(now);
  day.setHours(0, 0, 0, 0);
  start.setHours(0, 0, 0, 0);
  // Rounded: the day the clocks go forward has 23 hours.
  return Math.round((day.getTime() - start.getTime()) / 86400000) + 1;
}

/** How much of the plan is read. Days that are no longer in it do not count. */
export function completionPercentage(plan, progress) {
  if (!plan?.readings?.length) return 0;
  const done = new Set(progress?.completedDays ?? []);
  return Math.round((plan.readings.filter((r) => done.has(r.day)).length / plan.readings.length) * 100);
}

/**
 * Today's reading: the last day not read up to and with today, else the next one left.
 * `null` when the whole plan is read. `nr` is its place in the plan, which is what the
 * reader sees; `day` is its name in the progress, and differs in a plan of the reader's
 * own that is changed (own-plans.js).
 */
export function todaysReading(plan, progress) {
  const days = plan?.readings?.length;
  if (!days || !progress) return null;
  const done = new Set(progress.completedDays ?? []);
  const left = (nr) => !done.has(plan.readings[nr - 1].day);
  const found = (nr) => ({ ...plan.readings[nr - 1], nr });

  const today = progress.pacing === 'openended' ? 0 : Math.max(0, Math.min(currentDay(progress.startDate), days));
  for (let nr = today; nr >= 1; nr--) if (left(nr)) return found(nr);
  for (let nr = today + 1; nr <= days; nr++) if (left(nr)) return found(nr);
  return null;
}
