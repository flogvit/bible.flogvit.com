// The foundation of the temple, Ezra 3, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a sound. The young are glad and the old weep for the house they remember, and nobody can tell one from the other.

import { DUST, puff, thump } from '../walk-kit.js';

const MIXED = 1;
const HIDDEN = ['w1', 'w2', 'w3', 'w4', 'roof', 'jachin', 'boaz', 'door', 'glow'];
const LIGHT = ['#dcb66e', '#e8cb8e', '#f3deb0', '#faeccb', '#fff8e4'];
const YOUNG = { 'young-1': ['young', 92, 0.3], 'young-2': ['girl2', 132, 0.2], 'young-3': ['man9', 56, 0.4], 'young-4': ['woman3', 118, 0.42] };
const OLD = { 'old-1': ['old', -132, 0.24], 'old-2': ['oldwoman', -92, 0.36], 'old-3': ['old3', -54, 0.44], 'old-4': ['priest3', -140, 0.46] };
const GLAD = Object.keys(YOUNG).join(' ');
const SAD = Object.keys(OLD).join(' ');
const ROPE = [1, 2, 3, 4, 5, 6];
/** The hill the house stands on: how far off, and how high. */
const HILL = { z: 0.9, y: -142 };

export const cast = {
  'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], wreck: { is: 'jerusalem-falls/wreck', behind: true, over: -4 }, mound: { behind: true, over: -6 }, tufts: { behind: true, over: 4 }, 'tufts-2': { like: 'tufts', behind: true, over: 0 }, house: { is: 'temple-dedication/house', behind: true, over: 0 }, memory: { like: 'house', tones: LIGHT, over: 1, lit: true },
  serubabel: { is: { points: 'serubabel.point', stands: 'serubabel.stand', glad: 'serubabel.raise' }, over: 5, shadow: 32 }, josva: { is: { stands: 'highpriest.stand', glad: 'highpriest.raise' }, over: 5, shadow: 32 }, 'mason-1': { is: { pulls: 'man6.pull', stands: 'man6.stand' }, over: 6, shadow: 30 }, 'mason-2': { is: { pulls: 'farmer2.pull', stands: 'farmer2.stand' }, over: 6, shadow: 30 }, 'horn-1': { is: 'priest.blow+trumpet', limbs: false, over: 7, shadow: 30 }, 'horn-2': { is: 'priest2.blow+trumpet', limbs: false, over: 7, shadow: 30 }, cymbals: { is: 'levite.one+cymbals', limbs: false, over: 7, shadow: 30 },
  ...Object.fromEntries(Object.entries(YOUNG).map(([name, [look]]) => [name, { is: `${look}.raise`, limbs: false, over: 7, shadow: 28 }])), ...Object.fromEntries(Object.entries(OLD).map(([name, [look]]) => [name, { is: { stands: `${look}.back`, weeps: `${look}.weep` }, over: 7, shadow: 28 }])),
  grandfather: { is: { looks: 'old2.back', weeps: 'old2.weep', glad: 'old2.raise' }, over: 9, shadow: 32 }, child: { is: { stands: 'child2.child', jumps: 'child2.childup' }, over: 9, shadow: 20 }, glad: { over: 14, lit: true }, sad: { over: 14, lit: true }, 'one-sound': { over: 13, lit: true },
};

export const first = {
  mound: { z: 0.92 }, wreck: { ...HILL, z: 0.94, size: 0.9, wide: 1.1 }, tufts: { ...HILL }, 'tufts-2': { dx: 60, z: 0.36 }, house: { dx: 0, ...HILL }, ...Object.fromEntries(HIDDEN.map((name) => [`house/${name}`, { show: 0 }])), memory: { dx: 0, y: HILL.y - 20, z: HILL.z, size: 1.2, show: 0 },
  serubabel: { dx: -40, z: 0.42, pose: 'stands' }, josva: { dx: 40, z: 0.42, face: -1 }, 'mason-1': { dx: -196, y: HILL.y, z: 0.89 }, 'mason-2': { dx: 196, y: HILL.y, z: 0.89, face: -1 }, 'horn-1': { dx: -140, z: 0.24 }, 'horn-2': { dx: -84, z: 0.14 }, cymbals: { dx: 70, z: 0.12, face: -1 },
  ...Object.fromEntries(Object.entries(YOUNG).map(([name, [, dx, z]]) => [name, { dx, z }])), ...Object.fromEntries(Object.entries(OLD).map(([name, [, dx, z]]) => [name, { dx, z }])), grandfather: { dx: -14, z: 0.16 }, child: { dx: 36, z: 0.12 }, glad: { dx: 0, y: -170, z: 0.3, size: 0.86 }, sad: { dx: 0, y: -170, z: 0.3, size: 0.86 }, 'one-sound': { dx: 0, y: -170, z: 0.3, size: 0.86, show: 0 }, ...Object.fromEntries(['glad', 'sad'].flatMap((name) => ROPE.map((n) => [`${name}/p${n}`, { show: 0 }]))), world: { far: 0 }, sky: { is: 'morning' },
};

/** The dust is up on the hill, where the stone came down. */
const onHill = ([name, at, over, to, how]) => [name, at, over, { ...to, ...(to.y !== undefined && { y: to.y + HILL.y }) }, how];
/** A sound rises: one piece of it after the other, and each goes when the last is there. */
const rises = (name, at) => ROPE.flatMap((n) => [[`${name}/p${n}`, at + n * 0.32, 0.4, { show: 0.95 }], [`${name}/p${n}`, at + 4.6 + n * 0.3, 0.9, { show: 0 }]]);

export const beats = [
  // The builders laid the foundation, and the priests stood with trumpets and the Levites with cymbals.
  { verse: '15.3.10', lasts: 10.4, cues: [
    ['mound wreck tufts tufts-2', 0, 0.4, { up: 1 }], ['serubabel josva', 0.3, 0.4, { up: 1 }], ['serubabel', 1, 0, { pose: 'points' }], ['house', 1, 0, { up: 1 }], ['wreck/house', 1, 0.8, { show: 0 }], ['house/floor', 1, 0, { y: 30, show: 0 }], ['house/floor', 1.2, 0.8, { y: 0, show: 1 }], ['mason-1 mason-2', 1.6, 0.4, { up: 1 }], ['house/w1', 2.4, 0, { y: -210, show: 1 }], ['house/w1', 2.4, 2.4, { y: -12 }], ['house/w1', 4.8, 0.2, { y: 0 }, 'fall'], ...thump(5, 5), ...puff(1, 5, -120, 0.88, 1.4).map(onHill), ...puff(2, 5, 120, 0.88, 1.4).map(onHill), ['mason-1 mason-2', 5.2, 0, { pose: 'stands' }], ['horn-1 horn-2 cymbals', 5.6, 0.4, { up: 1 }, 'pop', 0.15], ['serubabel josva', 7, 0, { pose: 'glad' }, 'smooth', 0.2], ['horn-1 horn-2 cymbals', 6.6, 0, { jumps: 4 }],
  ] },
  // No one could tell the sound of the shouts of joy from the sound of the weeping, and it was heard far away.
  { verse: '15.3.13', lasts: 16, cues: [
    ['horn-1 horn-2 cymbals mason-1 mason-2 serubabel josva', 0, 0.4, { up: 0 }], [`${GLAD} ${SAD} grandfather child`, 0.2, 0.4, { up: 1 }, 'smooth', 0.04], [GLAD, 1, 0, { jumps: 8 }], ['child', 1, 0, { pose: 'jumps', jumps: 9 }], ['sky', 1.8, 1.2, 'evening'], ['world', 1.8, 1.2, { night: 0.3 }], ['memory', 2, 0, { up: 1 }], ['memory', 2, 1.6, { show: 0.92 }], [SAD, 4, 0, { pose: 'weeps' }, 'smooth', 0.3], ['grandfather', 4.8, 0, { pose: 'weeps' }], ['child', 5.2, 0, { pose: 'stands', jumps: 0 }], ['memory', 6.4, 1.6, { show: 0 }], ['sky', 6.6, 1.4, 'morning'], ['world', 6.6, 1.4, { night: 0 }],
    ['glad sad one-sound', 5.6, 0, { up: 1 }], ...rises('glad', 5.8), ...rises('sad', 6), ['one-sound', 8.2, 0.8, { show: 0.95 }], ['one-sound', 11.6, 1.2, { show: 0 }], ['grandfather', 9.6, 0, { pose: 'glad' }], ['child', 10, 0, { pose: 'jumps', jumps: 9 }],
    [SAD, 13, 0, { sways: 2 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === MIXED) { of('memory').y += 3 * swing(time, 0.9); of('grandfather').turn = 1.2 * swing(time, 2.2); }
}
