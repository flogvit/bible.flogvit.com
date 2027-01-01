// Alexander, as he is told at his stop on the walk (docs/claude/vandring.md). The Bible has no verse for it.
// What goes through it is one who does not stop. He is gone in a few years, and what is left is that they understand one another.

import { thump } from '../walk-kit.js';

const [RIDES, , SPEAKS] = [0, 1, 2];
const LANDS = ['chart/f1', 'chart/f2', 'chart/f3', 'chart/f4', 'chart/f5', 'chart/f6'];
const GENERALS = { 'general-1': ['greek2', -128, 0.3, 1], 'general-2': ['warrior', 126, 0.3, -1], 'general-3': ['greek3', -76, 0.16, 1], 'general-4': ['captain', 76, 0.16, -1] };
const FOLK = { 'one-1': ['egyptian', -118, 0.24, 1, 'tongue-1'], 'one-2': ['man3', 0, 0.3, 1, 'tongue-2'], 'one-3': ['persian', 118, 0.24, -1, 'tongue-3'] };

export const cast = {
  phalanx: { behind: true, over: 0 }, rider: { is: 'greek.ride:red/purple,helmet,armour+spear^horsewhite', limbs: false, over: 8, shadow: 64 }, pyramids: { is: 'pyramid', behind: true, over: -4 }, 'far-tyre': { behind: true, over: -4 }, babel: { is: 'x-babel', behind: true, over: -4, limbs: false },
  chart: { over: 2, lit: true, sharp: 1.4 }, horse: { is: 'a-horsewhite', over: 6, limbs: false, shadow: 60 }, helmet: { is: 'helmet', over: 9 }, ...Object.fromEntries(Object.entries(GENERALS).map(([name, [look]]) => [name, { is: { stands: `${look}.stand`, takes: `${look}.reach` }, over: 7, shadow: 30 }])),
  ...Object.fromEntries(Object.entries(FOLK).map(([name, [look, , , , tongue]]) => [name, { is: { talks: `${look}.talk`, stands: `${look}.stand`, glad: `${look}.give+fruit` }, over: 5, shadow: 30 }])), 'tongue-1': { over: 12, sharp: 1.2 }, 'tongue-2': { over: 12, sharp: 1.2 }, 'tongue-3': { over: 12, sharp: 1.2 }, columns: { is: 'x-columns', behind: true, over: -2, limbs: false }, stall: { is: 'queen-sheba/board', over: 6 },
};

export const first = {
  phalanx: { dx: -1160, z: 0.5 }, rider: { dx: -340, z: 0.16 }, pyramids: { dx: 760, z: 1.5, size: 5 }, 'far-tyre': { dx: 760, z: 1.4, size: 2 }, babel: { dx: 760, z: 1.5, size: 3.4 }, chart: { dx: 0, y: -210, z: 0.44, size: 0.9, show: 0 }, ...Object.fromEntries([...LANDS, 'chart/split'].map((name) => [name, { show: 0 }])), horse: { dx: 330, z: 0.2, face: -1, size: 1.2 }, helmet: { dx: -8, y: -140, z: 0.1, show: 0 },
  ...Object.fromEntries(Object.entries(GENERALS).map(([name, [, dx, z, face]]) => [name, { dx, z, face }])), ...Object.fromEntries(Object.entries(FOLK).map(([name, [, dx, z, face]]) => [name, { dx, z, face }])), 'tongue-1': { dx: -104, y: -156, z: 0.23, size: 0.1, show: 0 }, 'tongue-2': { dx: 6, y: -190, z: 0.29, size: 0.1, show: 0 }, 'tongue-3': { dx: 104, y: -156, z: 0.23, size: 0.1, show: 0 }, ...Object.fromEntries([1, 2, 3].map((n) => [`tongue-${n}/greek`, { show: 0 }])), columns: { dx: 0, z: 0.9, size: 3 }, stall: { dx: 0, z: 0.18, size: 0.8 }, world: { far: 0 }, sky: { is: 'dawn' },
};

/** A place far off that he has come to, and passed. */
const passes = (name, at) => [[name, at, 0, { up: 1 }], [name, at, 2.8, { dx: -760 }, 'even'], [name, at + 2.8, 0, { up: 0 }]];

export const beats = [
  // He came from the west, and did not stop: Tyre, Egypt, Babylon, and on.
  { lasts: 12.4, cues: [
    ['phalanx', 0, 0, { up: 1 }], ['phalanx', 0, 3.4, { dx: 0 }, 'even'], ['phalanx', 3.4, 7.6, { dx: 120 }, 'even'], ['rider', 1, 0, { up: 1 }], ['rider', 1, 1.8, { dx: 6 }, 'out'], ...passes('far-tyre', 2.6), ...passes('pyramids', 5), ...passes('babel', 7.4), ['sky', 2.6, 0.8, 'day'], ['sky', 4.8, 0.8, 'dusk'], ['sky', 6.2, 0.8, 'day'], ['sky', 8, 0.8, 'dusk'], ['sky', 9.4, 0.8, 'day'], ['rider', 10.4, 1.2, { dx: 420 }, 'even'], ['phalanx', 11, 1, { dx: 460, show: 0 }, 'even'],
  ] },
  // In thirteen years he had all of it. Then the horse came back alone, and four of his generals tore it apart.
  { lasts: 12.6, cues: [
    ['rider phalanx', 0, 0, { up: 0 }], ['sky', 0, 0.8, 'evening'], ['chart', 0.2, 0, { up: 1 }], ['chart', 0.2, 0.6, { show: 1 }], ...LANDS.map((name, i) => [name, 1 + i * 0.5, 0.4, { show: 1 }]), ['horse', 4.2, 0, { up: 1 }], ['horse', 4.2, 1.8, { dx: 8 }, 'even'], ['helmet', 5.8, 0, { up: 1, show: 1 }], ['helmet', 5.8, 0.4, { y: 0 }, 'fall'], ...thump(6.2, 3), ['helmet', 6.2, 0.8, { dx: -44, turn: -110 }, 'out'], ['horse', 7.4, 0, { face: 1 }], ['horse', 7.4, 1.4, { dx: 340 }, 'even'], ['world', 5.8, 1, { night: 0.2 }], [Object.keys(GENERALS).join(' '), 7.4, 0.4, { up: 1 }, 'smooth', 0.12], [Object.keys(GENERALS).join(' '), 8.6, 0, { pose: 'takes' }], ['chart/split', 9.2, 0.12, { show: 1 }], ...thump(9.2, 5), ['chart/f1', 9.2, 0.5, { x: -9, y: -4 }, 'out'], ['chart/f2', 9.2, 0.5, { y: -9 }, 'out'], ['chart/f4', 9.2, 0.5, { y: 9 }, 'out'], ['chart/f5 chart/f6', 9.2, 0.5, { x: 9 }, 'out'], [Object.keys(GENERALS).join(' '), 10.6, 0, { pose: 'stands' }],
  ] },
  // Greek was left. From Egypt to Persia they could buy, ask and answer in one language.
  { lasts: 11, cues: [
    [`chart helmet horse ${Object.keys(GENERALS).join(' ')}`, 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'morning'], ['world', 0, 0.8, { night: 0 }], ['columns', 0.1, 0.4, { up: 1 }], [Object.keys(FOLK).join(' '), 0.3, 0.4, { up: 1 }, 'smooth', 0.1], ['stall', 0.5, 0.4, { up: 1 }], ...[1, 2, 3].flatMap((n, i) => [[`tongue-${n}`, 1.4 + i * 0.5, 0, { up: 1, show: 1 }], [`tongue-${n}`, 1.4 + i * 0.5, 0.4, { size: 0.8 }, 'pop']]), ['one-1 one-3', 3.4, 0, { pose: 'stands' }], ['one-2', 3.4, 0.2, { turn: 5 }], ['one-2', 3.8, 0.3, { turn: 0 }], ...[2, 1, 3].flatMap((n, i) => [[`tongue-${n}/greek`, 4.6 + i * 0.5, 0.5, { show: 1 }], [`tongue-${n}`, 4.6 + i * 0.5, 0.2, { size: 0.9 }], [`tongue-${n}`, 4.8 + i * 0.5, 0.2, { size: 0.8 }]]), ['one-1 one-2 one-3', 6.6, 0, { pose: 'glad' }, 'smooth', 0.3], ['one-1 one-3', 6.8, 0, { jumps: 4 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === RIDES) { of('rider').y = -9 * Math.abs(swing(time, 5.4)); of('rider').turn = 2.5 * swing(time, 5.4); of('phalanx/back').y = -4 * Math.abs(swing(time, 4)); of('phalanx/front').y = -4 * Math.abs(swing(time, 4, 1.57)); }
  if (beat === SPEAKS) for (const n of [1, 2, 3]) of(`tongue-${n}`).y += 3 * swing(time, 1.5, n);
}
