// Jesus weeps over Jerusalem, Luke 19, as it is told at its stop on the walk through Holy Week (docs/claude/vandring.md).
// What goes through it is a dove with a leaf. It flies to the city from him, and every window is closed to it.

import { acts, goes, swing } from '../walk-kit.js';

export const beside = { story: 'jesus-grater-over-jerusalem', verse: '42.19.41-42', sky: 'noon', land: 'olives' };
export const clears = true;

const [SEES, WINDOWS, RING, STANDS] = [0, 1, 2, 3];
/** Those who sing behind him, and have not seen it: who, where and how far off. */
const CROWD = { 'crowd-1': ['man4', -112, 0.54], 'crowd-2': ['woman3', -152, 0.44], 'crowd-3': ['farmer', -74, 0.62], 'crowd-4': ['old2', -186, 0.5] };
const NAMES = Object.keys(CROWD);

export const cast = {
  temple: { is: 'herod-king/temple', behind: true, over: 0 }, city: { is: 'resurrection/town', behind: true, over: 1, sharp: 0.6 }, 'smoke-1': { is: 'sodom-gomorrah/column-1', behind: true, over: 0 }, 'smoke-2': { like: 'smoke-1', limbs: true, behind: true, over: 0 }, siege: { behind: true, over: 2, sharp: 0.9 }, street: { behind: true, over: 3 },
  rides: { is: 'jesus.ride^donkey', limbs: false, over: 6, lit: true, sharp: 1.3, shadow: 40 }, donkey: { is: 'a-donkey', over: 4, shadow: 36 }, jesus: acts('jesus', 'stands walks weeps gives grieves', { over: 7, lit: true, sharp: 1.3 }),
  ...Object.fromEntries(NAMES.map((name, i) => [name, acts(CROWD[name][0], `waves=raise${i % 2 ? '' : '+palm'} stands`, { over: 3 })])), 'kid-1': { is: { runs: 'child.childrun', shouts: 'child.childup+palm' }, over: 9, shadow: 18 }, 'kid-2': { is: { runs: 'girl.childrun', shouts: 'girl.childup+palm' }, over: 9, shadow: 18 },
  dove: { is: 'a-dovebranch', over: 12, lit: true },
};

export const first = {
  temple: { dx: 64, y: 36, z: 1.9, size: 1.1 }, 'temple/glow': { show: 0 }, city: { dx: -40, y: 44, z: 1.4 }, 'smoke-1': { dx: -60, z: 1.5, show: 0 }, 'smoke-2': { dx: 110, z: 1.6, show: 0, size: 1.2 }, siege: { dx: 0, y: 30, z: 1.05, show: 0 }, street: { dx: 0, z: 0.7, size: 2.1 }, ...Object.fromEntries([1, 2, 3].flatMap((n) => [[`street/l${n}`, { wide: -0.9 }], [`street/r${n}`, { wide: -0.9 }]])), 'siege/tower': { dx: 0 }, rides: { dx: -230, z: 0.28 }, donkey: { dx: -66, z: 0.34, size: 1 }, jesus: { dx: -40, z: 0.26, pose: 'stands' },
  ...Object.fromEntries(NAMES.map((name) => [name, { dx: CROWD[name][1], z: CROWD[name][2], pose: 'waves' }])), 'kid-1': { dx: -240, z: 0.16, pose: 'runs' }, 'kid-2': { dx: -280, z: 0.1, pose: 'runs' }, dove: { dx: -10, y: -96, z: 0.24, size: 0.5, show: 0 }, world: { far: 0 }, sky: { is: 'noon' },
};

/** A window is closed: first the one shutter, then the other. */
const shuts = (n, at) => [[`street/l${n}`, at, 0.4, { wide: 1 }, 'fall'], [`street/r${n}`, at + 0.14, 0.4, { wide: 1 }, 'fall']];

export const beats = [
  // When he came near and saw the city, he wept over it. Behind him they were still singing.
  { verse: '42.19.41', lasts: 11.4, cues: [
    ['temple city', 0, 0.5, { up: 1 }], [NAMES.join(' '), 0.2, 0.4, { up: 1 }, 'pop', 0.08], [NAMES.join(' '), 0.4, 0, { jumps: 5 }, 'smooth', 0.12], ['air', 0.2, 1, { petals: 0.5 }], ['rides', 0.4, 0, { up: 1, jumps: 6 }], ['rides', 0.4, 2.4, { dx: -40 }, 'even'], ['rides', 2.8, 0, { jumps: 0 }], ['temple', 0.4, 9, { z: 1.7, y: 30 }], ['city', 0.4, 9, { z: 1.26, y: 38 }],
    ['temple/glow', 2.6, 1.2, { show: 0.7 }], ['rides', 4.4, 0, { up: 0 }], ['donkey jesus', 4.4, 0, { up: 1 }], ...goes('jesus', 4.9, 1.1, { dx: 14, z: 0.24 }), ['air', 4.6, 2, { petals: 0 }], [NAMES.join(' '), 5.4, 0, { pose: 'stands', jumps: 0 }, 'smooth', 0.3], ['jesus', 7.2, 0, { pose: 'weeps' }], ['world', 0, 0, { at: 'jesus', up: 90 }], ['world', 7, 2, { zoom: 1.14 }],
  ] },
  // «If only you had known, on this day, what makes for peace! But now it is hidden from your eyes.»
  { verse: '42.19.42', lasts: 13, cues: [
    ['jesus', 0.2, 0, { pose: 'gives', face: 1 }], ['dove', 0.5, 0, { up: 1, dx: 40, y: -94 }], ['dove', 0.5, 0.4, { show: 1 }], ['world', 0.4, 1.4, { zoom: 1 }], ['dove', 1, 1.7, { dx: 96, y: -250, size: 0.34 }], ['dove', 2.6, 0.3, { show: 0 }], [`temple city donkey jesus ${NAMES.join(' ')}`, 2.6, 0.5, { up: 0 }], ['street', 2.7, 0.5, { up: 1 }],
    ['dove', 3.3, 0, { dx: -330, y: -470, z: 0.625, size: 0.9, face: 1 }], ['dove', 3.3, 0.2, { show: 1 }], ['dove', 3.3, 1.4, { dx: -196, y: -322 }], ...shuts(1, 4.8), ['dove', 5.5, 1.2, { dx: -84, y: -512 }], ...shuts(2, 6.7), ['dove', 7.5, 1.2, { dx: 62, y: -318 }], ...shuts(3, 8.7), ['dove', 9.4, 0.8, { dx: 20, y: -430 }], ['dove', 10.3, 0, { face: -1 }], ['dove', 10.3, 2, { dx: -330, y: -640 }, 'even'], ['world', 8.8, 3, { night: 0.16 }], ['dove', 12.4, 0, { show: 0 }],
  ] },
  // «Your enemies will build a rampart against you, and close you in on every side. They will not leave one stone on another.»
  { verse: '42.19.43-44', lasts: 14, cues: [
    ['street', 0, 0.5, { up: 0 }], ['temple city', 0.1, 0.5, { up: 1 }], ['jesus', 0.2, 0, { up: 1, pose: 'grieves', face: -1, dx: 14, z: 0.24 }], ['dove', 0.5, 0, { dx: 210, y: -380, z: 0.22, size: 0.36, face: -1 }], ['dove', 0.5, 0.2, { show: 1 }], ['dove', 0.5, 1.6, { dx: -18, y: -92, size: 0.5 }], ['jesus', 1.9, 0, { pose: 'gives' }], ['dove', 3.2, 0.5, { show: 0 }], ['jesus', 3.2, 0, { pose: 'grieves', face: 1 }], ['sky', 2.6, 1.8, 'storm'], ['world', 2.6, 2, { night: 0.5 }], ['siege', 3.4, 0, { up: 1 }], ['siege', 3.4, 1.8, { show: 1, y: 8 }], ['temple/glow', 3, 1, { show: 0 }],
    ['smoke-1 smoke-2', 5.2, 0, { up: 1 }], ['smoke-1 smoke-2', 5.2, 2, { show: 0.85 }], ['siege/tower', 5, 1.6, { dx: 0 }], ['world', 6.6, 0, { shake: 6 }], ['world', 6.61, 1, { shake: 0 }, 'ring'], ['temple', 6.6, 2.4, { y: 150, turn: 3 }, 'fall'], ['city', 7.2, 2.6, { y: 130 }, 'fall'], ['world', 8.2, 0, { shake: 8 }], ['world', 8.21, 1.2, { shake: 0 }, 'ring'], ['jesus', 7, 0, { pose: 'weeps' }], ['world', 8.6, 1.6, { night: 0.66 }],
  ] },
  // And it was still that day. The city stood there in the sun, and the children ran ahead.
  { verse: '42.19.44', lasts: 9, cues: [
    ['temple', 0, 0, { y: 30, turn: 0 }], ['city', 0, 0, { y: 38 }], ['siege smoke-1 smoke-2', 0.2, 1, { show: 0 }], ['siege smoke-1 smoke-2', 1.3, 0, { up: 0 }], ['sky', 0.2, 1.4, 'noon'], ['world', 0.2, 1.4, { night: 0 }], ['jesus', 1, 0, { pose: 'stands' }], [NAMES.join(' '), 0.6, 0.4, { up: 1 }, 'smooth', 0.1], ['kid-1 kid-2', 2, 0, { up: 1 }, 'smooth', 0.4], ['kid-1', 2, 2.2, { dx: 62 }, 'even'], ['kid-2', 2.4, 2.2, { dx: 102, z: 0.14 }, 'even'], ['kid-1', 4.2, 0, { pose: 'shouts', jumps: 7 }], ['kid-2', 4.6, 0, { pose: 'shouts', jumps: 7 }], ['air', 3, 1.4, { petals: 0.5 }], ['temple/glow', 2, 1.4, { show: 0.7 }], [NAMES.join(' '), 4.4, 0, { pose: 'waves', jumps: 5 }, 'smooth', 0.14],
    ['jesus', 5.4, 0, { pose: 'walks' }], ['jesus', 5.4, 2.4, { dx: 34, z: 0.5, size: 0.96 }, 'even'], ['jesus', 7.8, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('dove').y += 7 * swing(time, 5); of('dove').tall = 0.9 + 0.12 * swing(time, 14);
  if (beat === SEES) for (const [i, name] of NAMES.entries()) of(name).turn += since < 5.4 ? 3 * swing(time, 4, i) : 0;
  if (beat === WINDOWS) for (const n of [1, 2, 3]) of(`street/in${n}`).y += 1.6 * swing(time, 1.6, n);
  if (beat === RING) { for (const n of [1, 2]) of(`smoke-${n}`).wide *= 1 + 0.06 * swing(time, 1.2, n); of('siege/men').y -= 2 * Math.abs(swing(time, 2.4)); }
  if (beat === STANDS && since > 4.6) for (const [i, name] of NAMES.entries()) of(name).turn += 3 * swing(time, 4, i);
}
