// The second deportation, 2 Kings 24, as it is told at its stop on the walk (docs/claude/vandring.md).
// The gold Solomon made is cut in pieces. Then those who could make such things go away. One is left, with a sprig.

import { DUST, puff, thump } from '../walk-kit.js';

const ROAD = 1;
const PIECES = Array.from({ length: 6 }, (_, i) => `p${i + 1}`);

export const cast = {
  'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], 'dust-3': DUST['dust-3'], holy: { is: 'josiah-reform/ruin', behind: true, over: -4, sharp: 0.7, travels: 40 }, shelf: { over: 3, sharp: 1.2 }, bits: { over: 6, sharp: 1.2 }, breaker: { is: { stands: 'babylonian2.stand', strikes: 'babylonian2.strike+hammer', lifts: 'babylonian2.up+hammer' }, over: 5, shadow: 36 }, sack: { is: 'sack', over: 6 },
  house: { is: 'temple-dedication/house', behind: true, over: 0 }, exiles: { is: 'israel-falls/exiles', over: 5, sharp: 1.1 }, king: { is: 'youngking.walk', limbs: false, over: 7, shadow: 34 }, mother: { is: 'oldwoman.walk', limbs: false, over: 7, shadow: 32 }, nebuchadnezzar: { is: 'nebukadnesar.point', limbs: false, over: 6, shadow: 38 }, guard: { is: 'babylonian.guard+spear', limbs: false, over: 6, shadow: 36 }, poor: { is: { looks: 'widow.back', kneels: 'widow.kneelgive' }, over: 8, shadow: 30 }, sprig: { over: 9, sharp: 1.3 },
};

export const first = {
  holy: { z: 0.8 }, 'holy/holes': { show: 0 }, shelf: { dx: -10, y: -60, z: 0.44, size: 0.9 }, bits: { dx: -10, y: -52, z: 0.3, show: 0 }, breaker: { dx: 260, z: 0.3, size: 1.06, face: -1 }, sack: { dx: 104, z: 0.24, size: 0.9 }, house: { dx: -20, z: 0.96, size: 0.95 }, 'house/door': { show: 0 }, exiles: { dx: 860, z: 0.44 }, king: { dx: 90, z: 0.6, face: -1, size: 0.94 }, mother: { dx: 140, z: 0.62, face: -1, size: 0.94 }, nebuchadnezzar: { dx: 116, z: 0.72, size: 1.1, face: -1 }, guard: { dx: -132, z: 0.7, size: 1.06 }, poor: { dx: -30, z: 0.18 }, sprig: { dx: 26, z: 0.16, size: 0.1 }, world: { far: 0 }, sky: { is: 'evening' },
};

/** Which vessel is struck when, and where it stands. */
const STRUCK = [['v4', 2.6, 84], ['v3', 4, 18], ['v2', 5.2, -52], ['v1', 6.3, -118]];

export const beats = [
  // He cut in pieces all the vessels of gold that Solomon had made for the temple of the Lord.
  { verse: '12.24.13', lasts: 10, cues: [
    ['holy shelf', 0, 0.4, { up: 1 }], ['world', 0, 0, { night: 0.2 }], ['breaker', 0.6, 0, { up: 1 }], ['breaker', 0.6, 1.2, { dx: 126 }, 'even'], ['bits', 0, 0, { up: 1, show: 1 }], ...PIECES.map((name) => [`bits/${name}`, 0, 0, { show: 0 }]),
    ...STRUCK.flatMap(([name, at, dx], i) => [['breaker', at - 0.6, 0.3, { dx: dx + 66 }], ['breaker', at - 0.5, 0, { pose: 'lifts' }], ['breaker', at, 0, { pose: 'strikes' }], ...thump(at, 5), ...puff((i % 3) + 1, at, dx - 10, 0.28, 0.9).map(([n, a, over, to, how]) => [n, a, over, { ...to, ...(to.y !== undefined && { y: to.y - 60 }) }, how]), [`shelf/${name}`, at, 0.1, { show: 0 }], ...[i, i + 2].map((k) => [`bits/${PIECES[k % 6]}`, at, 0, { show: 1, x: dx - [-90, -56, -20, 18, 54, 92][k % 6], y: -30 }]), ...[i, i + 2].map((k, j) => [`bits/${PIECES[k % 6]}`, at, 0.4, { y: 50, x: dx - [-90, -56, -20, 18, 54, 92][k % 6] + (j ? 24 : -22) }, 'fall'])]),
    ['breaker', 7, 0, { pose: 'stands' }], ['sack', 7, 0.4, { up: 1 }], [PIECES.map((name) => `bits/${name}`).join(' '), 7.8, 0.8, { show: 0 }], ['sack', 8, 0.2, { size: 1.06 }], ['sack', 8.2, 0.3, { size: 0.9 }], ['world', 8, 1.8, { night: 0.5 }],
  ] },
  // He carried away all Jerusalem, every craftsman and smith. No one was left but the poorest of the land.
  { verse: '12.24.14', lasts: 14, cues: [
    ['holy shelf bits breaker sack', 0, 0.4, { up: 0 }], ['house', 0, 0.4, { up: 1 }], ['world', 0, 0.8, { night: 0.12 }], ['sky', 0, 0.8, 'dusk'], ['nebuchadnezzar guard', 0.2, 0.4, { up: 1 }], ['exiles', 0.4, 0, { up: 1 }], ['exiles', 0.4, 10.4, { dx: -900 }, 'even'], ['king mother', 0.6, 0, { up: 1 }], ['king', 0.6, 5, { dx: -330, z: 0.3 }, 'even'], ['mother', 0.6, 5.2, { dx: -290, z: 0.32 }, 'even'], ['king mother', 5.8, 0, { up: 0 }], ['nebuchadnezzar guard', 7, 1, { show: 0 }], ['poor', 8, 0.5, { up: 1 }], ['sky', 9, 1.6, 'evening'], ['exiles', 10.8, 0, { up: 0 }], ['poor', 10.4, 0, { pose: 'kneels' }], ['sprig', 10.8, 0, { up: 1 }], ['sprig', 10.8, 1.2, { size: 1 }, 'out'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === ROAD) { of('exiles/odd').y = -4 * Math.abs(swing(time, 3.4)); of('exiles/even').y = -4 * Math.abs(swing(time, 3.4, 1.57)); of('sprig').turn = 3 * swing(time, 1.6); }
}
