// «Choose today», Joshua 24, as it is told at its stop on the walk (docs/claude/vandring.md).
// They still have small gods in their pockets. These go into the ground, and a stone is set over them. It has
// heard what was said.

import { sound, thump, VOICE } from '../walk-kit.js';

const FOLK = [['man5', -86, 0.22], ['woman3', 92, 0.22], ['man7', -124, 0.3], ['woman6', 128, 0.3], ['old2', -56, 0.36], ['young2', 60, 0.38], ['man3', -168, 0.24], ['woman5', 172, 0.24], ['man6', -206, 0.32], ['girl', 212, 0.32]];
const folk = FOLK.map((_, i) => `one-${i + 1}`).join(' ');
const GODS = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `god-${n}`);

export const cast = {
  ...VOICE, 'oak-1': { is: 'abraham-call/oak-1', behind: true, over: 0, shadow: 60 }, hole: { over: 1 }, mound: { over: 7 }, stone: { is: 'jacob-ladder/pillar', over: 5, shadow: 40 }, joshua: { is: { talks: 'josva.preach', points: 'josva.point', lifts: 'josva.pull', stands: 'josva.raise' }, over: 6, shadow: 30 },
  ...Object.fromEntries(FOLK.map(([look], i) => [`one-${i + 1}`, { is: { stands: `${look}.stand`, gives: `${look}.reach`, swears: `${look}.raise` }, over: 4 + (i % 2), shadow: 28 }])), ...Object.fromEntries(GODS.map((name, i) => [name, { ...(i > 1 && { like: GODS[i % 2] }), over: 6 }])),
};

export const first = {
  'oak-1': { dx: 0, z: 0.8, size: 1.35 }, hole: { dx: 0, z: 0.22, size: 0.1 }, mound: { dx: 0, z: 0.215, size: 0.1 }, stone: { dx: 0, z: 0.26, size: 1.1, turn: 86, show: 0 }, 'stone/oil': { show: 0 }, joshua: { dx: 14, z: 0.42, pose: 'talks' }, ...Object.fromEntries(FOLK.map(([, dx, z], i) => [`one-${i + 1}`, { dx, z, face: dx > 0 ? -1 : 1, pose: 'stands' }])),
  ...Object.fromEntries(GODS.map((name, i) => [name, { dx: FOLK[i][1] * 0.72, y: -84, z: 0.21, size: 0.9 }])), voice: { dx: -60, y: -110, z: 0.24, face: 1 }, world: { far: 0 }, sky: { is: 'gold' },
};

export const beats = [
  // «Choose today whom you will serve. But I and my house, we will serve the Lord.»
  { verse: '6.24.15', lasts: 8.8, cues: [
    ['oak-1', 0, 0.4, { up: 1 }], [folk, 0.1, 0.4, { up: 1 }, 'pop', 0.03], ['joshua', 0.3, 0.4, { up: 1 }, 'pop'], ['joshua', 2, 0, { pose: 'points' }], ['hole', 2.2, 0, { up: 1 }], ['hole', 2.2, 0.5, { size: 1 }, 'out'], [GODS.join(' '), 3, 0.3, { up: 1 }, 'pop', 0.05], [folk, 3, 0, { pose: 'gives' }],
    ...GODS.flatMap((name, i) => [[name, 4.4 + i * 0.3, 0.6, { dx: ((i % 5) - 2) * 14, turn: i % 2 ? -200 : 220 }, 'even'], [name, 4.4 + i * 0.3, 0.26, { y: -150 }, 'out'], [name, 4.66 + i * 0.3, 0.34, { y: 10 }, 'fall'], [name, 5 + i * 0.3, 0.12, { show: 0 }]]), [folk, 7.4, 0, { pose: 'stands' }], ['mound', 7.6, 0, { up: 1 }], ['mound', 7.6, 0.6, { size: 1 }, 'out'],
  ] },
  // «This stone shall be a witness, for it has heard all the words.»
  { verse: '6.24.27', lasts: 7.6, cues: [
    ['hole', 0, 0, { up: 0 }], ['joshua', 0.2, 0, { pose: 'lifts', dx: -46, z: 0.27 }], ['stone', 0.4, 0, { up: 1 }], ['stone', 0.4, 0.3, { show: 1 }], ['stone', 0.7, 1, { turn: 0 }], ...thump(1.7, 5), ['joshua', 2.4, 0, { pose: 'stands' }], ['joshua', 2.4, 0.5, { dx: -62 }], [folk, 3, 0, { pose: 'swears' }], ...sound(3.2, { dx: -54, y: -100, z: 0.24, face: 1 }), ...sound(4.4, { dx: 54, y: -100, z: 0.24, face: -1 }), ['stone', 5.4, 0.2, { turn: 3 }], ['stone', 5.6, 0.2, { turn: 0 }], ['sky', 3.4, 2, 'dusk'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, of }) {
  of('oak-1/crown').turn += 0.8 * swing(time, 1.1);
}
