// The wisdom of Solomon, 1 Kings 3, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a hand that lets go. He lets go of gold and years to get a heart that listens,
// and it hears the one who lets go of her child.

import { thump } from '../walk-kit.js';

const [DREAM, SWAP, CLAIM, SWORD, MOTHER] = [0, 1, 2, 3, 4];
const ASKS = ['ask-gold', 'ask-years', 'ask-sword', 'ask-heart'];
const PEOPLE = { 'one-1': 'man3', 'one-2': 'old', 'one-3': 'woman5', 'one-4': 'levite' };
const ALL = Object.keys(PEOPLE).join(' ');

export const cast = {
  mat: { is: 'samuel-called/mat-1', over: 1 }, solomon: { is: { sleeps: 'salomo.sleep:locks,purple/blue,bare', sits: 'salomo.sitraise:locks,purple/blue,bare', reaches: 'salomo.reach:locks,purple/blue,bare', holds: 'salomo.heart:locks,purple/blue,bare', throne: 'salomo.throne', listens: 'salomo.thronesad', points: 'salomo.thronepoint' }, over: 5, shadow: 34 }, light: { is: 'fall/light', over: 3, lit: true, sharp: 0.7 }, ...Object.fromEntries(ASKS.map((name) => [name, { over: 9, lit: true, sharp: 1.3 }])), 'altar-1': { is: 'altarsmoke', behind: true, over: 1 },
  room: { is: 'saul-conversion/chamber', behind: true, over: -10, sharp: 0.6, travels: 40 }, window: { is: 'saul-conversion/window', behind: true, over: -9, lit: 'moon' }, 'mat-a': { is: 'samuel-called/mat-1', over: 1 }, 'mat-b': { like: 'mat-a', over: 1 },
  mother: { is: { sleeps: 'woman3.sleep', wakes: 'woman3.kneelsad', claims: 'woman3.point', begs: 'woman3.plead', runs: 'woman3.run', gives: 'woman3.kneelgive', holds: 'woman3.hold+baby', stands: 'woman3.stand' }, over: 6, shadow: 34 }, other: { is: { sleeps: 'woman6.sleep', sees: 'woman6.sitsad', creeps: 'woman6.bend', claims: 'woman6.point', stands: 'woman6.cross', walks: 'woman6.walk' }, over: 6, shadow: 34 },
  'babe-1': { over: 8, sharp: 1.3 }, 'babe-b': { like: 'babe-1', over: 8 }, 'babe-2': { over: 8, sharp: 1.3 }, hall: { behind: true, over: -10, sharp: 0.7, travels: 40 }, steps: { over: 1, shadow: 150 }, guard: { is: { stands: 'captain.guard+spear', lifts: 'captain.up' }, over: 4, shadow: 34 }, blade: { over: 9, sharp: 1.3 }, 'ring-w': { over: 10 }, 'ring-w2': { like: 'ring-w', over: 10 }, ...Object.fromEntries(Object.entries(PEOPLE).map(([name, look]) => [name, { is: { stands: `${look}.stand`, bows: `${look}.kneel` }, over: 3, shadow: 30 }])),
};

export const first = {
  mat: { dx: -40, z: 0.28, size: 1.15 }, solomon: { dx: -44, z: 0.27, pose: 'sleeps', face: -1 }, light: { dx: 0, y: -540, z: 0.4, size: 0.5, show: 0 }, ...Object.fromEntries(ASKS.map((name, i) => [name, { dx: [-112, -40, 40, 112][i], y: [-176, -226, -226, -176][i], z: 0.24, size: 0.1 }])), 'altar-1': { dx: 104, z: 0.6 },
  room: { z: 0.9 }, window: { dx: 10, y: -170, z: 0.89, size: 1.2 }, 'mat-a': { dx: -84, z: 0.34 }, 'mat-b': { dx: 84, z: 0.34, face: -1 }, mother: { dx: -78, z: 0.33, pose: 'sleeps' }, other: { dx: 78, z: 0.33, face: -1, pose: 'sleeps' }, 'babe-1': { dx: -36, y: -4, z: 0.27, size: 0.8 }, 'babe-b': { dx: 40, y: -4, z: 0.27, size: 0.8, face: -1 }, 'babe-2': { dx: 40, y: -4, z: 0.268, size: 0.8, face: -1, show: 0 },
  hall: { z: 1 }, steps: { z: 0.62, size: 1.1 }, guard: { dx: 150, z: 0.5, face: -1 }, blade: { dx: 0, y: -330, z: 0.2, size: 1, show: 0 }, 'ring-w': { dx: -118, y: -128, z: 0.21, show: 0 }, 'ring-w2': { dx: 118, y: -128, z: 0.21, show: 0, face: -1 }, ...Object.fromEntries(Object.keys(PEOPLE).map((name, i) => [name, { dx: [-168, -128, 168, 124][i], z: [0.4, 0.52, 0.36, 0.56][i], face: i < 2 ? 1 : -1 }])), world: { far: 0 }, sky: { is: 'starry' },
};

export const beats = [
  // «Ask for whatever you will.» He asked for a heart that listens.
  { verse: '11.3.9', lasts: 12.6, cues: [
    ['altar-1', 0, 0.4, { up: 1 }], ['mat solomon', 0.1, 0.4, { up: 1 }], ['world', 0, 0, { night: 0.18 }], ['light', 1.2, 0, { up: 1 }], ['light', 1.2, 1.6, { show: 1, y: -400 }, 'out'], ['solomon', 2.6, 0, { pose: 'sits', face: 1 }], ['solomon', 2.6, 0.4, { dx: 0 }], ...ASKS.flatMap((name, i) => [[name, 3.2 + i * 0.7, 0, { up: 1 }], [name, 3.2 + i * 0.7, 0.4, { size: 1 }, 'pop']]), ['mat', 5.8, 0.4, { up: 0 }], ['solomon', 6.2, 0, { pose: 'reaches', face: -1 }], ['ask-gold', 6.8, 0.8, { y: -330, show: 0 }], ['ask-years', 7.4, 0.8, { y: -390, show: 0 }], ['solomon', 7.6, 0, { face: 1 }], ['ask-sword', 8.2, 0.8, { y: -390, show: 0 }], ['ask-heart', 9.2, 0.7, { dx: 40, y: -120 }], ['ask-heart', 10, 0.7, { dx: 2, y: -84, size: 0.7 }], ['solomon', 10, 0, { pose: 'holds' }], ['light', 10.2, 1.4, { size: 0.8 }],
  ] },
  // Two women lived in one house. In the night the son of the one died. She got up, and took the other's.
  { verse: '11.3.20', lasts: 12, cues: [
    ['altar-1 solomon light ask-heart', 0, 0.4, { up: 0 }], ['room window mat-a mat-b', 0, 0.4, { up: 1 }], ['mother other babe-1 babe-b', 0.1, 0.4, { up: 1 }], ['babe-2', 0.1, 0, { up: 1 }], ['world', 0, 0.8, { night: 0.36 }], ['other', 2, 1.2, { dx: 58 }], ['babe-b', 3.2, 1.6, { show: 0 }], ['babe-2', 3.2, 1.6, { show: 1 }], ['world', 3.2, 1.6, { night: 0.56 }], ['other', 5.2, 0, { pose: 'sees' }], ['other', 5.2, 0.3, { dx: 80 }], ['other', 7, 0, { pose: 'creeps' }], ['babe-2', 7.2, 1.5, { dx: -14 }], ['other', 7.2, 1.5, { dx: 26 }, 'even'], ['babe-1', 8.8, 0.3, { y: -34 }], ['babe-2', 8.8, 0.5, { dx: -40 }], ['babe-1', 9.3, 1.4, { dx: 40, y: -30 }], ['other', 9.3, 1.4, { dx: 78 }, 'even'], ['other', 9.3, 0, { face: 1 }], ['babe-1', 10.7, 0.2, { y: -4 }], ['other', 10.8, 0, { pose: 'sleeps', face: -1 }],
  ] },
  // «The living one is mine, and the dead one is yours!» «No! The dead one is yours, and mine is alive!»
  { verse: '11.3.22', lasts: 9.6, cues: [
    ['room window mat-a mat-b babe-2', 0, 0.4, { up: 0 }], ['hall steps', 0, 0.4, { up: 1 }], ['world', 0, 0.7, { night: 0 }], ['sky', 0, 0.7, 'day'], ['solomon', 0.1, 0.4, { up: 1, dx: 0, y: -97, z: 0.618, size: 1, pose: 'throne', face: 1 }], ['guard', 0.2, 0.4, { up: 1 }], ['mother', 0, 0, { dx: -106, z: 0.22, pose: 'claims', face: 1 }], ['other', 0, 0, { dx: 106, z: 0.22, pose: 'claims', face: -1 }], ['babe-1', 0, 0, { dx: 0, y: -2, z: 0.18, size: 1.1 }], [ALL, 0.6, 0.4, { up: 1 }, 'smooth', 0.1],
    ['ring-w ring-w2', 1, 0, { up: 1 }], ...[1.2, 3, 4.6, 5.8].map((at) => ['ring-w', at, 0, { show: 1, size: 0.6, dx: -78 }]), ...[1.2, 3, 4.6, 5.8].map((at) => ['ring-w', at + 0.01, 0.9, { show: 0, size: 1.2, dx: -58 }, 'out']), ...[2.1, 3.8, 5.2, 6.2].map((at) => ['ring-w2', at, 0, { show: 1, size: 0.6, dx: 78 }]), ...[2.1, 3.8, 5.2, 6.2].map((at) => ['ring-w2', at + 0.01, 0.9, { show: 0, size: 1.2, dx: 58 }, 'out']), ['babe-1', 1.4, 0, { sways: 8 }], ['solomon', 6, 0, { pose: 'listens' }],
  ] },
  // «Bring me a sword. Cut the living child in two, and give half to the one, and half to the other.»
  { verse: '11.3.25', lasts: 9.4, cues: [
    ['babe-1', 0, 0, { sways: 0 }], ['solomon', 0.2, 0, { pose: 'points' }], ...thump(0.4, 3), ['mother other', 0.6, 0, { pose: 'stands' }], ['guard', 1, 0, { pose: 'lifts' }], ['guard', 1, 1.2, { dx: 44, z: 0.26 }], ['blade', 2, 0, { up: 1, dx: 10, y: -190 }], ['blade', 2, 0.4, { show: 1 }], ['world', 2, 3, { night: 0.62 }], ['world', 1.6, 0, { at: 'babe-1', up: 90 }], ['world', 2, 5, { zoom: 1.3 }], ['blade', 3, 1, { y: -230 }], ...thump(5, 2), ...thump(6, 2), ...thump(7, 2),
  ] },
  // «My lord, give her the living child! Do not kill him!» «Give the child to her. She is his mother.»
  { verse: '11.3.26', lasts: 13, cues: [
    ['mother', 0, 0, { pose: 'runs' }], ['mother', 0, 0.5, { dx: -46, z: 0.2 }], ['mother', 0.5, 0, { pose: 'begs' }], ...thump(0.5, 3), ['world', 0.5, 1.6, { zoom: 1 }], ['blade', 0.8, 0.5, { turn: -8 }], ['mother', 2, 0, { pose: 'gives' }], ['babe-1', 2.2, 1.4, { dx: 62 }], ['other', 2.6, 0, { pose: 'stands' }], ['mother', 4, 0, { pose: 'wakes' }], ['solomon', 4.6, 0, { pose: 'points', face: -1 }], ...thump(4.6, 2), ['blade', 4.8, 0.8, { y: -420, show: 0 }], ['guard', 5, 0, { pose: 'stands' }], ['guard', 5, 1, { dx: 150, z: 0.5 }], ['world', 4.8, 1.6, { night: 0 }],
    ['babe-1', 5.8, 1.2, { dx: -30 }], ['light', 6, 0, { up: 1, dx: -50, y: -520, z: 0.3 }], ['light', 6, 1.6, { show: 1, y: -400 }, 'out'], ['mother', 7, 0, { pose: 'holds' }], ['babe-1', 7, 0, { up: 0 }], ['other', 7.4, 0, { pose: 'walks', face: 1 }], ['other', 7.4, 1.6, { dx: 280 }, 'even'], ['other', 9, 0, { up: 0 }], ['solomon', 8.4, 0, { pose: 'throne', face: 1 }], [`${ALL}`, 9, 0, { pose: 'bows' }, 'smooth', 0.2], ['mother', 9, 0, { sways: 4 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('light/rays').turn = time * 12;
  if (beat === DREAM) ASKS.forEach((name, i) => { of(name).y += 4 * swing(time, 1.8, i); });
  if (beat === SWAP) for (const name of ['babe-1', ...(since < 3.4 ? ['babe-b'] : [])]) of(name).size *= 1 + 0.03 * swing(time, 2.6);
  if (beat === CLAIM || beat === MOTHER) of('babe-1').turn += 2 * swing(time, 3);
  if (beat === SWORD) of('blade').turn += 0.8 * swing(time, 3);
}
