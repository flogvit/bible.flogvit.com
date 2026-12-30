// The light that stays on for a week (#523): kept on this device, and nowhere else. It is
// not among what sync.js sends, nor in the file the reader can save from the settings.
// The words of the whole week are kept with it, so the front page asks nobody for them.

import { readJSON, writeJSON } from './store.js';

const KEY = 'bible-light';
export const DAYS = 7;

/** The date where the reader is. */
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10);

/** What is kept, or null: an answer, the day the reader is on, and the words for the seven days. */
export function readLight() {
  const light = readJSON(KEY);
  return light?.week?.length === DAYS ? light : null;
}
export const lightOn = (answer, week) => writeJSON(KEY, { answer, week, day: 1, seen: today() });
export const lightOff = () => localStorage.removeItem(KEY);

/** A day is a day the reader came. Whoever stays away has not lost one. */
export function dayOf(light) {
  if (light.seen === today()) return light.day;
  const next = { ...light, day: light.day + 1, seen: today() };
  writeJSON(KEY, next);
  return next.day;
}
