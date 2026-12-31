// Water from the rock, Exodus 17,1–7, as it is told at its stop on the walk (docs/claude/vandring.md).
// It begins with an empty jar and stones in their hands, and ends with all of them on their knees.

import { DUST, puff, thump } from '../walk-kit.js';

const [THIRST, ROCK] = [0, 1];
const FOLK = [['man5', -108, 0.24], ['man7', -64, 0.32], ['young2', -148, 0.32], ['woman3', 128, 0.22], ['old2', 158, 0.34], ['man3', -196, 0.26], ['woman6', 204, 0.26], ['man6', -240, 0.34]];
const folk = FOLK.map((_, i) => `one-${i + 1}`).join(' ');

export const cast = {
  'dust-3': DUST['dust-3'], desert: { is: 'burning-bush/desert', behind: true, over: -1, sharp: 0.7 }, 'rock-1': { behind: true, over: 0 }, stream: { over: 1, sharp: 0.8 }, moses: { is: { asks: 'moses.up+staff', stands: 'moses.staff+staff', strikes: 'moses.strike+staff', looks: 'moses.raise' }, over: 6, shadow: 30 },
  child: { is: { sits: 'child2.child', runs: 'child2.childrun', glad: 'child2.childup' }, over: 7, shadow: 22 }, mother: { is: { sits: 'woman4.sitsad', drinks: 'woman4.kneel', gives: 'woman4.give+bowl' }, over: 5, shadow: 30 }, jar: { is: 'waterjar', over: 7 }, ...Object.fromEntries(FOLK.map(([look], i) => [`one-${i + 1}`, { is: { throws: `${look}.raise+stone`, stands: `${look}.stand`, kneels: `${look}.kneel`, glad: `${look}.raise` }, over: 4 + (i % 2), shadow: 28 }])),
  'splash-1': { is: 'red-sea/splash-1', over: 3 },
};

export const first = {
  desert: { z: 0.9, wide: 1.14 }, 'rock-1': { dx: 40, z: 0.62, size: 1.15 }, 'rock-1/water': { show: 0, size: 0.1 }, stream: { dx: 40, z: 0.6, size: 0.2, show: 0 }, moses: { dx: -18, z: 0.34, pose: 'stands' }, child: { dx: 74, z: 0.2, face: -1, pose: 'sits' }, mother: { dx: 34, z: 0.26, pose: 'sits' }, jar: { dx: 104, z: 0.17, size: 0.6, turn: 92 },
  ...Object.fromEntries(FOLK.map(([, dx, z], i) => [`one-${i + 1}`, { dx, z, face: dx > 0 ? -1 : 1, pose: 'stands' }])), 'splash-1': { dx: 40, z: 0.55, size: 0.1, show: 0 }, world: { far: 0 }, sky: { is: 'noon' },
};

export const beats = [
  // The people thirsted there. «What shall I do with them? They are almost ready to stone me!»
  { verse: '2.17.4', lasts: 7, cues: [
    ['desert rock-1', 0, 0.4, { up: 1 }], ['mother child jar moses', 0.2, 0.4, { up: 1 }, 'pop', 0.05], [folk, 0.8, 0.4, { up: 1 }, 'pop', 0.05], ['jar', 1.4, 0.7, { turn: 128, dx: 116 }], [folk, 3, 0, { pose: 'throws' }], ['one-1', 3.2, 1.4, { dx: -84 }], ['one-2', 3.2, 1.4, { dx: -52 }], ['moses', 3.4, 0, { face: -1 }], ['moses', 4.4, 0, { pose: 'asks', face: 1 }], ['world', 2.8, 0.3, { shake: 1.5 }], ['world', 5.6, 0.6, { shake: 0 }],
  ] },
  // «Strike the rock, and water shall come out of it.»
  { verse: '2.17.6', lasts: 8.6, cues: [
    ['moses', 0.2, 0, { pose: 'stands' }], ['moses', 0.2, 0.7, { dx: -8, z: 0.48 }], ['mother child jar', 0.2, 0.7, { dx: 128 }], ['moses', 1.2, 0, { pose: 'asks' }], ['moses', 1.7, 0, { pose: 'strikes' }], ...thump(1.8, 8), ...puff(3, 1.8, 40, 0.5, 1), ['rock-1/left', 1.9, 0.5, { x: -20 }, 'out'], ['rock-1/right', 1.9, 0.5, { x: 20 }, 'out'], ['rock-1/water', 2, 0, { show: 1 }], ['rock-1/water', 2, 0.5, { size: 1 }, 'out'], ['splash-1', 2.4, 0, { up: 1, show: 1 }], ['splash-1', 2.4, 0.5, { size: 0.5 }, 'out'], ['splash-1', 3, 0.5, { show: 0 }],
    ['stream', 2.4, 0, { up: 1, show: 1 }], ['stream', 2.4, 1.6, { size: 1.5 }, 'out'], ['moses', 2.6, 0, { pose: 'looks' }], ['moses', 2.6, 0.6, { dx: -56 }], [folk, 3, 0, { pose: 'glad' }], ['child', 3, 0, { pose: 'runs' }], ['child', 3, 0.8, { dx: 40, z: 0.22 }, 'even'], ['child', 3.8, 0, { pose: 'glad', jumps: 4 }], ...FOLK.map(([, dx], i) => [`one-${i + 1}`, 4, 1, { dx: dx > 0 ? dx - 22 : dx + 26 }]), [folk, 5, 0, { pose: 'kneels' }], ['mother', 5, 0, { pose: 'drinks', dx: 84 }], ['jar', 5.2, 0.5, { turn: 0, dx: 98 }], ['child', 8, 0.2, { jumps: 0 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('rock-1/water').wide = 1 + 0.06 * swing(time, 7);
  of('stream').wide = 1 + 0.03 * swing(time, 2.4);
  if (beat === THIRST && since < 3) FOLK.forEach((_, i) => { of(`one-${i + 1}`).turn = 2.4 * swing(time, 1.3, i); });
}
