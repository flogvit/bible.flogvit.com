// Rebekah at the well, Genesis 24, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is the jar. The servant asks for a sign: she who gives him to drink, and his camels
// too. There are ten of them, and they have crossed a desert.

import { goes } from '../walk-kit.js';

const [WELL, TEN, GOES, FIELD] = [0, 1, 2, 3];
const CAMELS = Array.from({ length: 10 }, (_, i) => `camel-${i + 1}`);
/** They stand in two rows along the trough, and the last of them are far out to the side. */
const STAND = CAMELS.map((name, i) => [name, [-96, -20, 56, 132, -172, 208, -248, 284, -324, 360][i], 0.44 + (i % 2) * 0.05]);

export const cast = {
  'well-1': { behind: true, over: 1, shadow: 60 }, 'trough-1': { behind: true, over: 4 }, ...Object.fromEntries(STAND.map(([name], i) => [name, { ...(i ? { like: 'camel-1' } : { is: 'camel' }), over: 2, shadow: 50 }])),
  servant: { is: { stands: 'servant.stand', prays: 'servant.plead', drinks: 'servant.sitraise+jar', looks: 'servant.fold', gives: 'servant.kneelgive', bows: 'servant.bow', walks: 'servant.walk', points: 'servant.point' }, over: 6, shadow: 30 },
  rebekah: { is: { walks: 'rebekka.headload+jar', gives: 'rebekka.give+jar', pours: 'rebekka.bend', runs: 'rebekka.run', carries: 'rebekka.carry+jar', stands: 'rebekka.stand', waves: 'rebekka.raise', veils: 'rebekka.heart', rides: 'rebekka.ride^camel', goes: 'rebekka.walk' }, over: 7, shadow: 30 },
  'pour-1': { over: 8 }, 'gold-1': { over: 9, sharp: 1.3 }, 'ur': { is: 'abraham-call/ur', over: 0, sharp: 0.7 }, light: { is: 'fall/light', over: 5, sharp: 0.7 },
  'field-1': { behind: true, sharp: 0.6, travels: 60 }, isaac: { is: { walks: 'isak.walk', stands: 'isak.back', looks: 'isak.stand', runs: 'isak.run', reaches: 'isak.reach' }, over: 6, shadow: 30 }, train: { is: 'magi-visit/train', over: 2, sharp: 0.9 }, tent: { is: 'joseph-sold/tent', behind: true, lit: 'glow', over: 1 },
};

export const first = {
  'well-1': { dx: 98, z: 0.3 }, 'trough-1': { dx: -30, z: 0.38, size: 0.82 }, 'trough-1/water': { wide: 0.1, show: 0 }, ...Object.fromEntries(STAND.map(([name, dx, z], i) => [name, { dx: dx - 420, z, size: 0.86, face: i % 3 === 1 ? -1 : 1 }])), servant: { dx: -420, z: 0.2, pose: 'walks' }, rebekah: { dx: 260, z: 0.24, face: -1, pose: 'walks' },
  'pour-1': { dx: 20, y: -124, z: 0.36, size: 0.9, show: 0 }, 'gold-1': { dx: -30, y: -110, z: 0.18, size: 0.1 }, ur: { dx: 40, z: 1.5, size: 0.8 }, light: { dx: 40, y: -600, z: 0.6, show: 0, size: 0.45 },
  'field-1': { z: 0.86, y: 200 }, isaac: { dx: -60, z: 0.2, pose: 'walks' }, train: { dx: 300, z: 1.5, size: 0.5, face: -1 }, tent: { dx: -52, z: 0.64, size: 0.86 }, 'tent/glow': { show: 0 },
  world: { far: 0 }, sky: { is: 'gold' },
};

/** She draws, runs, and pours. Then she runs back. */
const draws = (at, dx) => [
  ['rebekah', at, 0, { pose: 'carries', face: -1 }], ['rebekah', at, 0.42, { dx }, 'even'], ['rebekah', at + 0.42, 0, { pose: 'pours' }], ['pour-1', at + 0.44, 0, { dx: dx - 38, show: 1, up: 1 }], ['pour-1', at + 0.78, 0.1, { show: 0 }], ['rebekah', at + 0.84, 0, { pose: 'runs', face: 1 }], ['rebekah', at + 0.84, 0.42, { dx: 74 }, 'even'],
];

export const beats = [
  // «Let it be the girl who says: Drink, and I will water your camels too.»
  { verse: '1.24.14', lasts: 8.8, cues: [
    ['well-1 trough-1 ur', 0, 0.4, { up: 1 }], [CAMELS.join(' '), 0, 0, { up: 1 }], ...STAND.map(([name, dx], i) => [name, 0, 2.2, { dx }, 'even']), [CAMELS.join(' '), 0, 0, { jumps: 2.4 }], [CAMELS.join(' '), 2.2, 0, { jumps: 0 }], ['servant', 0, 0, { up: 1 }], ...goes('servant', 0, 2.4, { dx: -100 }), [CAMELS.join(' '), 2.8, 0.6, { turn: 5 }, 'smooth', 0.05],
    ['servant', 3.4, 0, { pose: 'prays', face: 1 }], ['light', 3.8, 0, { up: 1 }], ['light', 3.8, 1.2, { show: 0.9, y: -330 }, 'out'], ['light', 6, 1, { show: 0 }], ['rebekah', 4.8, 0, { up: 1 }], ['rebekah', 4.8, 2.2, { dx: 40 }, 'even'], ['servant', 6.4, 0, { pose: 'stands' }], ['rebekah', 7, 0, { pose: 'gives' }], ['rebekah', 7.1, 0.5, { dx: -30 }, 'even'], ['servant', 7.6, 0, { pose: 'drinks' }],
  ] },
  // She emptied the jar into the trough, ran back to the well, and drew water for all his camels.
  { verse: '1.24.20', lasts: 11.6, cues: [
    ['servant', 0.2, 0, { pose: 'looks', dx: -128, z: 0.16 }], ['rebekah', 0, 0, { pose: 'runs', face: 1 }], ['rebekah', 0, 0.5, { dx: 74, z: 0.3 }, 'even'], ...[-10, -60, 20, -40, 10, -66, 0, -30].flatMap((dx, i) => draws(0.6 + i * 1.26, dx)), ['trough-1/water', 1.2, 0, { show: 1 }], ...[0.45, 0.2, 0.6, 0.3, 0.8, 0.5, 0.95, 1].map((wide, i) => ['trough-1/water', 1.2 + i * 1.26, 0.8, { wide }]),
    [CAMELS.join(' '), 0.8, 0.5, { turn: 0 }], ['sky', 3, 2.4, 'dusk'], ['servant', 5, 0, { face: -1 }], ['servant', 5.5, 0, { face: 1 }], ['camel-1', 10.4, 0.16, { y: -10 }, 'out'], ['camel-1', 10.56, 0.18, { y: 0 }, 'fall'], ['camel-3', 10.8, 0.16, { y: -10 }, 'out'], ['camel-3', 10.96, 0.18, { y: 0 }, 'fall'], ['rebekah', 10.7, 0, { pose: 'stands', face: -1 }], ['rebekah', 10.7, 0.3, { dx: 30 }],
  ] },
  // They asked her: «Will you go with this man?» She said: «I will.»
  { verse: '1.24.58', lasts: 8, cues: [
    ['servant', 0.2, 0, { pose: 'gives', face: 1 }], ['servant', 0.2, 0.6, { dx: -66, z: 0.22 }], ['gold-1', 0.9, 0, { up: 1 }], ['gold-1', 0.9, 0.4, { size: 1.2 }, 'pop'], ['gold-1', 1.7, 0.6, { dx: 34, y: -84, z: 0.23, size: 0.6 }], ['sky', 1.4, 1.6, 'morning'], ['rebekah', 2.4, 0, { pose: 'veils' }], ['servant', 2.8, 0, { pose: 'points', face: -1 }], ['rebekah', 3.6, 0, { pose: 'waves' }], ['rebekah', 3.6, 0.16, { y: -14 }, 'out'], ['rebekah', 3.76, 0.16, { y: 0 }, 'fall'], ['gold-1', 3.4, 0.3, { show: 0 }],
    ['servant', 4.4, 0, { pose: 'walks' }], ['servant', 4.4, 3.2, { dx: -420 }, 'even'], ['rebekah', 4.4, 0, { pose: 'rides', face: -1, jumps: 2.6, dx: 60, z: 0.28 }], ['rebekah', 4.4, 3.5, { dx: -330 }, 'even'], [CAMELS.join(' '), 4.6, 0, { face: -1, jumps: 2.6 }], ...STAND.map(([name, dx], i) => [name, 4.6, 3.4, { dx: dx - 480 }, 'even']),
  ] },
  // Isaac had gone out into the field towards evening. He looked up, and saw camels coming.
  { verse: '1.24.63', lasts: 10.6, cues: [
    [`${CAMELS.join(' ')} servant well-1 trough-1 ur`, 0, 0, { up: 0, jumps: 0 }], ['sky', 0, 1, 'dusk'], ['field-1', 0, 0, { up: 1 }], ['field-1', 0, 0.9, { y: 0 }, 'out'], ['isaac', 0.3, 0, { up: 1 }], ['isaac', 0.3, 1.8, { dx: -20 }, 'even'], ['isaac', 2.1, 0, { pose: 'looks' }], ['train', 1.6, 0, { up: 1 }], ['train', 1.6, 2.8, { dx: 90 }, 'even'], ['isaac', 3, 0, { pose: 'stands' }], ['rebekah', 0, 0, { up: 0, jumps: 0 }],
    ['train', 4.4, 1.6, { show: 0 }], ['rebekah', 3.9, 0, { up: 1, dx: 240, z: 0.6, size: 0.9, pose: 'rides', face: -1, jumps: 2.6, show: 1 }], ['rebekah', 3.9, 1.6, { dx: 116, z: 0.3, size: 1 }, 'even'], ['rebekah', 5.5, 0, { pose: 'veils', jumps: 0, dx: 92 }], ['isaac', 5.6, 0, { pose: 'reaches', face: 1 }], ['isaac', 5.6, 0.8, { dx: 26 }], ['rebekah', 6.4, 0.6, { dx: 72 }],
    ['tent', 6.8, 0.5, { up: 1 }, 'pop'], ['sky', 7, 1.6, 'evening'], ['isaac rebekah', 7.6, 0, { face: -1 }], ['isaac', 7.6, 0, { pose: 'walks' }], ['rebekah', 7.6, 0, { pose: 'goes' }], ['isaac', 7.6, 1.6, { dx: -58, z: 0.62, size: 0.8 }, 'even'], ['rebekah', 7.6, 1.8, { dx: -48, z: 0.61, size: 0.8 }, 'even'], ['isaac rebekah', 9.3, 0.4, { show: 0 }], ['tent/glow', 9.3, 0.8, { show: 1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('light').size *= 1 + 0.05 * swing(time, 2.4);
  of('light/rays').turn = time * 12;
  of('gold-1').turn = 10 * swing(time, 2.4);
  // They drink, and drink.
  if (beat === TEN) CAMELS.forEach((name, i) => { of(name).turn += (i % 3 === 1 ? 1 : 1) * (3 + 2.4 * swing(time, 4.6, i * 1.3)); });
}
