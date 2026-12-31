// The serpent on the pole, Numbers 21,4–9, as it is told at its stop on the walk (docs/claude/vandring.md).
// Everyone looks at the ground, for that is where the snakes are. He who looks up, lives.

import { thump } from '../walk-kit.js';

const SNAKES = 0;
/** Where each snake goes: [from, to, how far away, when]. */
const PATHS = [[260, -240, 0.16, 0.4], [-280, 220, 0.3, 0.9], [320, -200, 0.4, 1.4], [-300, 260, 0.2, 2], [280, -280, 0.26, 2.6], [-320, 200, 0.46, 3], [340, -260, 0.12, 3.4]];
const snakes = PATHS.map((_, i) => `snake-${i + 1}`).join(' ');
const FOLK = [['man5', -96, 0.24], ['woman3', 78, 0.2], ['young2', -140, 0.36], ['man7', 132, 0.32], ['old2', -46, 0.34], ['woman6', 186, 0.24], ['man3', -196, 0.26]];
const folk = FOLK.map((_, i) => `one-${i + 1}`).join(' ');
const TENTS = [[-170, 0.86], [120, 0.9], [-330, 0.92], [310, 0.84]];
const tents = TENTS.map((_, i) => `tent-${i + 1}`).join(' ');

export const cast = {
  desert: { is: 'burning-bush/desert', behind: true, over: -1, sharp: 0.7 }, ...Object.fromEntries(TENTS.map((_, i) => [`tent-${i + 1}`, i ? { like: 'tent-1', behind: true, over: 0 } : { is: 'tent', behind: true, over: 0 }])), ...Object.fromEntries(PATHS.map((_, i) => [`snake-${i + 1}`, i ? { like: 'snake-1', limbs: true, over: 6 } : { over: 6 }])), 'staff-1': { over: 3, lit: 'serpent gleam' },
  ...Object.fromEntries(FOLK.map(([look], i) => [`one-${i + 1}`, { is: { fears: `${look}.weep`, lies: `${look}.sleep`, looks: `${look}.up`, stands: `${look}.raise` }, over: 4 + (i % 2), shadow: 28 }])), moses: { is: { prays: 'moses.plead', lifts: 'moses.reach', stands: 'moses.back' }, over: 5, shadow: 30 },
  child: { is: { runs: 'child2.childrun', helps: 'child2.childup' }, over: 7, shadow: 22 }, last: { is: { lies: 'man9.sleep', looks: 'man9.sitraise', stands: 'man9.raise' }, over: 6, shadow: 34 },
};

export const first = {
  desert: { z: 0.95, wide: 1.2 }, ...Object.fromEntries(TENTS.map(([dx, z], i) => [`tent-${i + 1}`, { dx, z, size: 1.1 }])), ...Object.fromEntries(PATHS.map(([from, to, z], i) => [`snake-${i + 1}`, { dx: from, z, face: to > from ? 1 : -1, pose: 'a' }])), 'staff-1': { dx: 6, z: 0.42, turn: -84, show: 0 }, 'staff-1/gleam': { show: 0, size: 0.3 },
  ...Object.fromEntries(FOLK.map(([, dx, z], i) => [`one-${i + 1}`, { dx, z, face: dx > 0 ? -1 : 1, pose: 'fears' }])), moses: { dx: 34, z: 0.44, face: -1, pose: 'prays' }, child: { dx: 260, z: 0.14, face: -1, pose: 'runs' }, last: { dx: -14, z: 0.15, pose: 'lies' }, world: { far: 0 }, sky: { is: 'dusk' },
};

export const beats = [
  // The Lord sent burning serpents among the people, and they bit them.
  { verse: '4.21.6', lasts: 7.2, cues: [
    [`desert ${tents}`, 0, 0.4, { up: 1 }], [folk, 0.2, 0.4, { up: 1 }, 'pop', 0.04], ['last', 0.4, 0, { up: 1, pose: 'stands' }], ...PATHS.flatMap(([, to, , at], i) => [[`snake-${i + 1}`, at, 0, { up: 1 }], [`snake-${i + 1}`, at, 4, { dx: to * 0.3 }, 'even']]), ['one-1', 2.6, 0, { pose: 'lies' }], ['one-4', 3.2, 0, { pose: 'lies' }], ['last', 3.8, 0, { pose: 'lies' }], ['one-5', 4.4, 0, { pose: 'lies' }], ['one-2', 5, 0, { pose: 'lies' }], ['world', 2.4, 2, { night: 0.2 }], ['moses', 4.8, 0.4, { up: 1 }],
  ] },
  // When a serpent had bitten someone, and he looked at the serpent of bronze, he lived.
  { verse: '4.21.9', lasts: 9.4, cues: [
    ['moses', 0.2, 0, { pose: 'lifts' }], ['staff-1', 0.2, 0, { up: 1, show: 1 }], ['staff-1', 0.4, 1, { turn: 0 }, 'out'], ...thump(1.4, 4), ['staff-1/gleam', 1.4, 0, { show: 1 }], ['staff-1/gleam', 1.4, 1, { size: 1.3 }, 'out'], ['moses', 1.8, 0, { pose: 'stands' }], ['moses', 1.8, 0.6, { dx: 70, z: 0.5 }], [snakes, 1.6, 0.7, { show: 0 }], ['sky', 1.6, 1.8, 'dawn'], ['world', 1.6, 1.4, { night: 0 }],
    ...[1, 5, 4, 2].flatMap((n, i) => [[`one-${n}`, 2.6 + i * 0.7, 0, { pose: 'looks' }], [`one-${n}`, 3.2 + i * 0.7, 0, { pose: 'stands' }]]), ['one-3 one-6 one-7', 2.4, 0, { pose: 'looks' }],
    // One is left, and someone small lifts his head.
    ['child', 4.6, 0, { up: 1 }], ['child', 4.6, 1.1, { dx: 58 }, 'even'], ['child', 5.7, 0, { pose: 'helps' }], ['last', 6.4, 0, { pose: 'looks' }], ['last', 7.6, 0, { pose: 'stands' }], ['last', 7.6, 0.16, { y: -12 }, 'out'], ['last', 7.76, 0.18, { y: 0 }, 'fall'], ['child', 7.8, 0, { jumps: 4 }], ['child', 9, 0.2, { jumps: 0 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  PATHS.forEach((_, i) => { of(`snake-${i + 1}`).pose = swing(time, 9, i) > 0 ? 'a' : 'b'; });
  of('staff-1/gleam').size *= 1 + 0.05 * swing(time, 2.6);
  if (beat === SNAKES) FOLK.forEach((_, i) => { of(`one-${i + 1}`).dx += 0.6 * swing(time, 22, i); });
}
