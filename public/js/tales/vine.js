// «I am the vine, you are the branches», John 15, as it is told at its stop on the walk through Holy Week (docs/claude/vandring.md).
// What goes through it is a light in the wood. It goes from the stem into every branch that is on it, and becomes grapes.

import { acts, goes, limbs, swing } from '../walk-kit.js';

export const beside = { story: 'vintreet-og-grenene', verse: '43.15.5', sky: 'moonlit', land: 'street' };
export const clears = true;

const [KEEPER, SAP, DRY, LOVE] = [0, 1, 2, 3];
/** Those who walk with him through the night: who, and where each stops, under his own branch. */
const THEY = { thomas: ['tomas', -132, 0.3], peter: ['peter', -88, 0.16], andrew: ['andreas', -46, 0.4], john: ['johannes-apostel', 52, 0.4], philip: ['filip', 92, 0.16], james: ['jakob-sebedeus', 134, 0.3] };
const NAMES = Object.keys(THEY);
const [BRANCHES, BUNCHES] = [limbs('vine/b', 6), limbs('vine/g', 6)];

export const cast = {
  town: { is: 'resurrection/town', behind: true, over: 0, sharp: 0.5, lit: 't1 t2l t2r t3l t3r' }, vine: { over: 2, sharp: 1.1, lit: 'sap', shadow: 30 }, 'dry-1': { over: 3 }, 'dry-2': { like: 'dry-1', over: 3 }, keeper: { is: 'jesus-birth/glow', over: 6, lit: true, sharp: 0.6 }, fire: { is: 'x-campfire', over: 5, lit: true }, glow: { is: 'jesus-birth/glow', over: 1, lit: true, sharp: 0.5 },
  'bunch-1': { is: '#grapes', over: 13 }, 'bunch-2': { like: 'bunch-1', over: 13 }, jesus: acts('jesus', 'walks stands reaches speaks cheers', { over: 7, lit: true, sharp: 1.3 }), ...Object.fromEntries(NAMES.map((name) => [name, acts(THEY[name][0], 'walks stands cheers wonders gives holds grieves', { over: 6 })])),
};

export const first = {
  town: { dx: -50, y: 24, z: 1.4 }, vine: { dx: 0, z: 0.56, size: 1.28 }, 'vine/sap': { show: 0 }, ...Object.fromEntries(BRANCHES.map((name) => [name, { size: 0.3, show: 0 }])), ...Object.fromEntries(BUNCHES.map((name) => [name, { size: 0.2, show: 0 }])), 'dry-1': { dx: -118, y: -262, z: 0.55, size: 1.2 }, 'dry-2': { dx: 150, y: -278, z: 0.55, size: 1.2, face: -1 }, keeper: { dx: -170, y: -560, z: 0.5, size: 0.34, show: 0 }, fire: { dx: 16, z: 0.1, size: 0.56, show: 0 }, glow: { dx: 0, y: -150, z: 0.62, size: 0.9, show: 0 },
  'bunch-1': { dx: -60, y: -190, z: 0.14, size: 0.5, show: 0 }, 'bunch-2': { dx: 66, y: -190, z: 0.14, size: 0.5, show: 0 }, jesus: { dx: -240, z: 0.36, pose: 'walks' }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: THEY[name][1] - 280, z: THEY[name][2], pose: 'walks' }])), world: { far: 0 }, sky: { is: 'moonlit' },
};

export const beats = [
  // «I am the true vine, and my Father is the gardener. He cuts away every branch of mine that bears no fruit.»
  { verse: '43.15.1-2', lasts: 13, cues: [
    ['town', 0, 0.5, { up: 1 }], ['vine dry-1 dry-2', 0.2, 0.5, { up: 1 }], ...goes('jesus', 0.6, 2, { dx: -4 }), ['jesus', 0.6, 0, { up: 1 }], ...NAMES.flatMap((name, i) => [[name, 0.5 + i * 0.12, 0, { up: 1 }], ...goes(name, 0.5 + i * 0.12, 2.5, { dx: THEY[name][1] })]), ['john philip james', 3.4, 0, { face: -1 }, 'smooth', 0.1], ['jesus', 3, 0, { pose: 'reaches' }], ['jesus', 4, 0, { pose: 'stands' }],
    ['keeper', 4.2, 0, { up: 1 }], ['keeper', 4.2, 0.8, { show: 1 }], ['keeper', 4.4, 1.6, { dx: -118, y: -276 }], ['dry-1', 6.1, 0.3, { turn: -24 }], ['dry-1', 6.4, 0.8, { y: -4, turn: -96 }, 'fall'], ['keeper', 6.6, 1.5, { dx: 150, y: -290 }], ['dry-2', 8.3, 0.3, { turn: 24 }], ['dry-2', 8.6, 0.8, { y: -4, turn: 96 }, 'fall'], ...BRANCHES.flatMap((name, i) => [[name, 9 + Math.abs(i - 2.5) * 0.24, 0.1, { show: 1 }], [name, 9 + Math.abs(i - 2.5) * 0.24, 0.9, { size: 0.72 }, 'pop']]), ['keeper', 9, 1.6, { dx: 0, y: -330 }], ['peter', 9.6, 0, { pose: 'wonders' }], ['philip', 10.2, 0, { pose: 'wonders' }],
  ] },
  // «I am the vine, you are the branches. Whoever stays in me, and I in him, bears much fruit.»
  { verse: '43.15.5', lasts: 12.4, cues: [
    ['keeper', 0.2, 1.2, { y: -240, show: 0 }], ['world', 0.2, 1.4, { night: 0.2 }], ['jesus', 0.6, 0, { pose: 'speaks' }], ['vine/sap', 1, 1.6, { show: 1 }], ['glow', 1, 0, { up: 1 }], ['glow', 1, 2.4, { show: 0.7 }], ...BRANCHES.map((name, i) => [name, 2.4 + Math.abs(i - 2.5) * 0.5, 0.9, { size: 1.08 }, 'pop']), ...BUNCHES.flatMap((name, i) => [[name, 3.6 + Math.abs(i - 2.5) * 0.6, 0.1, { show: 1 }], [name, 3.6 + Math.abs(i - 2.5) * 0.6, 1, { size: 1.15 }, 'pop']]),
    ...NAMES.map((name, i) => [name, 4.6 + Math.abs(i - 2.5) * 0.6, 0, { pose: 'cheers' }]), ['jesus', 5, 0, { pose: 'stands' }], [NAMES.join(' '), 9.4, 0, { pose: 'stands' }, 'smooth', 0.16],
  ] },
  // «Whoever does not stay in me is thrown out like a branch, and withers. Apart from me you can do nothing.»
  { verse: '43.15.6', lasts: 8.6, cues: [
    ['vine/sap', 0.4, 1, { show: 0.5 }], ['world', 0.4, 1.6, { night: 0.36 }], ['fire', 0.6, 0, { up: 1 }], ['fire', 0.6, 0.6, { show: 1 }], ['james', 0.8, 0.8, { dx: 156, z: 0.36 }], ['james', 1.4, 0, { pose: 'grieves' }], ['dry-2', 1.6, 0, { z: 0.09 }], ['dry-2', 1.6, 0.8, { dx: 56, y: -74, size: 0.9 }, 'out'], ['dry-2', 2.4, 0.5, { dx: 22, y: -12 }, 'fall'], ['fire', 2.9, 0.3, { size: 0.74 }, 'pop'], ['dry-2', 2.9, 1.2, { show: 0 }], ['dry-1', 3.2, 0, { z: 0.09 }], ['dry-1', 3.2, 0.9, { dx: -24, y: -74, size: 0.9 }, 'out'], ['dry-1', 4.1, 0.5, { dx: 12, y: -12 }, 'fall'], ['fire', 4.6, 0.3, { size: 0.84 }, 'pop'], ['dry-1', 4.8, 1.2, { show: 0 }], ['thomas', 3.4, 0, { pose: 'grieves' }], ['fire', 6.4, 1.6, { size: 0.4, show: 0 }],
  ] },
  // «Love one another, as I have loved you. No one has greater love than this: to lay down his life for his friends.»
  { verse: '43.15.12-13', lasts: 13, cues: [
    ['fire', 0, 0, { up: 0 }], ['vine/sap', 0.2, 1.4, { show: 1 }], ['world', 0.2, 1.6, { night: 0.12 }], ['james', 0.4, 0, { pose: 'stands' }], ['james', 0.4, 0.8, { dx: 134, z: 0.3 }], ['thomas', 0.4, 0, { pose: 'stands' }], ['vine/g3 vine/g4', 1.2, 0.3, { show: 0 }], ['bunch-1', 1.2, 0, { up: 1 }], ['bunch-1', 1.2, 0.2, { show: 1 }], ['bunch-1', 1.3, 0.9, { dx: -66, y: -58 }, 'fall'], ['peter', 1.2, 0, { pose: 'gives' }], ['peter', 2.6, 0, { pose: 'gives', face: -1 }], ['bunch-1', 2.6, 0.8, { dx: -126, y: -50, z: 0.27 }], ['thomas', 3, 0, { pose: 'holds' }],
    ['bunch-2', 2, 0, { up: 1 }], ['bunch-2', 2, 0.2, { show: 1 }], ['bunch-2', 2.1, 0.9, { dx: 72, y: -58 }, 'fall'], ['philip', 2, 0, { pose: 'gives', face: -1 }], ['philip', 3.5, 0, { pose: 'gives', face: 1 }], ['bunch-2', 3.5, 0.8, { dx: 130, y: -50, z: 0.27 }], ['james', 3.9, 0, { pose: 'holds' }],
    ['jesus', 5, 0, { pose: 'cheers', face: 1 }], ['jesus', 5, 0.8, { dx: 0, z: 0.5, size: 1.08 }], ['glow', 5.2, 2, { show: 1, size: 1.1 }], ['world', 0, 0, { at: 'jesus', up: 110 }], ['world', 5.4, 4, { zoom: 1.18 }], ['andrew john', 6.4, 0, { pose: 'wonders' }, 'smooth', 0.5], ['peter', 5.2, 0, { pose: 'stands', face: 1 }], ['philip', 5.6, 0, { pose: 'stands', face: -1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  for (let i = 0; i < 6; i++) { of(BRANCHES[i]).turn += 2.4 * swing(time, 1.1, i); of(BUNCHES[i]).turn += 2 * swing(time, 1.3, i * 1.4); }
  of('vine/sap').show *= 0.88 + 0.12 * swing(time, 2);
  if (beat === KEEPER) of('keeper').size *= 1 + 0.08 * swing(time, 3);
  if (beat === DRY) { of('fire').tall = 1 + 0.06 * swing(time, 9); of('fire').wide = 1 + 0.04 * swing(time, 7); }
  if (beat === SAP || beat === LOVE) of('glow').size *= 1 + 0.03 * swing(time, 1.6);
}
