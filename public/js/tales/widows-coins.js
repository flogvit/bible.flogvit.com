// The widow's two coins, Mark 12, as it is told at its stop on the walk through Holy Week (docs/claude/vandring.md).
// What goes through it is what is left. Behind those who gave much the heaps are as high as before, and her hand is empty.

import { acts, comes, goes, leaves, row, swing } from '../walk-kit.js';

export const beside = { story: 'enken-med-skjervene', verse: '41.12.43 42.21.3', sky: 'gold', land: 'court' };
export const clears = true;

const [MUCH, TWO, MORE, LEFT] = [0, 1, 2, 3];
/** Those who give much: who, where they come from, and when. Each pours in the chest in the middle. */
const RICH = { 'rich-1': ['rich', -1, 0.8], 'rich-2': ['merchant', 1, 3.5], 'rich-3': ['rich:green/saffron', -1, 6.2] };
const NAMES = Object.keys(RICH);

export const cast = {
  porch: { is: 'herod-king/porch', behind: true, over: 0 }, 'chest-1': { over: 3, shadow: 30 }, 'chest-2': { like: 'chest-1', over: 2, shadow: 30 }, 'chest-3': { like: 'chest-1', over: 2, shadow: 30 }, pour: { over: 6, lit: true }, 'heap-1': { over: 1, sharp: 1.1 }, 'heap-2': { like: 'heap-1', over: 1, sharp: 1.1 }, 'heap-3': { like: 'heap-1', over: 1, sharp: 1.1 },
  'mite-1': { over: 12, lit: true, sharp: 2 }, 'mite-2': { like: 'mite-1', over: 12, lit: true, sharp: 2 }, 'ring-1': { over: 7, lit: true }, 'ring-2': { like: 'ring-1', over: 7, lit: true }, scales: { over: 15, lit: true, sharp: 1.1 }, light: { is: 'temple-cleansing/sunlight', behind: true, over: 2, lit: true, sharp: 0.5 },
  ...Object.fromEntries(NAMES.map((name) => [name, acts(RICH[name][0], 'walks=carry+sack gives=give+sack stands waits goes=walk', { over: 5 })])), widow: acts('widow', 'walks stands holds gives wonders', { over: 8, sharp: 1.3 }),
  jesus: acts('jesus', 'sits stands points', { over: 9, lit: true, sharp: 1.3 }), peter: acts('peter', 'sits stands wonders', { over: 9 }), john: acts('johannes-apostel', 'sits stands wonders', { over: 8 }),
};

export const first = {
  porch: { z: 0.9, size: 1.4 }, 'chest-1': { dx: 0, z: 0.5, size: 0.86 }, 'chest-2': { dx: -78, z: 0.68, size: 0.84 }, 'chest-3': { dx: 72, z: 0.68, size: 0.84 }, pour: { dx: 0, y: -98, z: 0.46, show: 0 }, light: { dx: -52, z: 0.64, show: 0 }, 'heap-1': { dx: -132, z: 0.6, show: 0 }, 'heap-2': { dx: 134, z: 0.58, show: 0 }, 'heap-3': { dx: -100, z: 0.5, show: 0 },
  'mite-1': { dx: -37, y: -77, z: 0.35, show: 0, size: 1.3 }, 'mite-2': { dx: -37, y: -77, z: 0.35, show: 0, size: 1.3 }, 'ring-1': { dx: 0, y: -96, z: 0.44, show: 0 }, 'ring-2': { dx: 0, y: -96, z: 0.44, show: 0 }, scales: { dx: 0, y: -330, z: 0.3, size: 1.3, show: 0 }, 'scales/left': { y: 0 },
  ...Object.fromEntries(NAMES.map((name) => [name, { dx: RICH[name][1] * 270, z: 0.42, face: -RICH[name][1], pose: 'walks' }])), widow: { dx: -260, z: 0.36, pose: 'walks', size: 0.96 }, jesus: { dx: 82, z: 0.14, face: -1, pose: 'sits' }, peter: { dx: 122, z: 0.24, face: -1, pose: 'sits' }, john: { dx: -104, z: 0.06, pose: 'sits' }, world: { far: 0 }, sky: { is: 'gold' },
};

/** Gold runs into the chest for a while. */
const pours = (at, over) => [['pour', at, 0, { up: 1 }], ['pour', at, 0.15, { show: 1 }], ['pour', at + over, 0.3, { show: 0 }], ['chest-1', at + 0.1, 0, { jumps: 2 }], ['chest-1', at + over, 0, { jumps: 0 }]];

export const beats = [
  // He sat down opposite the chests, and watched how people put money in. Many rich people put in much.
  { verse: '41.12.41 42.21.1', lasts: 10.6, cues: [
    ['porch', 0, 0.4, { up: 1 }], ['chest-1 chest-2 chest-3', 0.1, 0.4, { up: 1 }, 'pop', 0.1], ['jesus peter john', 0.3, 0.4, { up: 1 }, 'smooth', 0.1],
    ...NAMES.flatMap((name) => { const [, side, at] = RICH[name]; return [...comes(name, at, 1.2, side * 34, 'gives', side), ...pours(at + 1.3, 1.1), ...leaves(name, at + 2.7, 1.5, -side, 'goes')]; }), ['peter', 4.4, 0, { pose: 'wonders' }], ['john', 7, 0, { pose: 'wonders' }],
  ] },
  // Then a poor widow came, and put in two small coins.
  { verse: '41.12.42 42.21.2', lasts: 11.4, cues: [
    ['peter john', 0.2, 0, { pose: 'sits' }, 'smooth', 0.3], ...comes('widow', 0.4, 2.6, -40, 'stands'), ['world', 0, 0, { at: 'widow', up: 84 }], ['world', 2.4, 1.8, { zoom: 1.5 }], ['widow', 3.6, 0, { pose: 'holds' }], ['mite-1 mite-2', 3.8, 0, { up: 1 }], ['mite-1', 3.8, 0.3, { show: 1 }], ['mite-2', 3.8, 0.3, { show: 1, dx: -28, y: -75 }],
    ['widow', 5.3, 0, { pose: 'gives' }], ['mite-1', 5.3, 0.3, { dx: 3, y: -122 }], ['mite-2', 5.3, 0.3, { dx: -8, y: -120 }], ['mite-1', 6, 0.36, { y: -96 }, 'fall'], ['mite-1', 6.36, 0.05, { show: 0 }], ['ring-1', 6.36, 0, { up: 1, show: 0.9, size: 0.5 }], ['ring-1', 6.37, 1.2, { size: 2.2, show: 0 }, 'out'], ['mite-2', 7.3, 0.36, { y: -96, dx: 0 }, 'fall'], ['mite-2', 7.66, 0.05, { show: 0 }], ['ring-2', 7.66, 0, { up: 1, show: 0.9, size: 0.5 }], ['ring-2', 7.67, 1.2, { size: 2.2, show: 0 }, 'out'],
    ['widow', 8.8, 0, { pose: 'wonders' }], ['world', 9.6, 1.4, { zoom: 1 }], ['jesus', 10, 0, { pose: 'points' }],
  ] },
  // He called his disciples to him. «This poor widow has given more than all the others.»
  { verse: '41.12.43 42.21.3', lasts: 9.8, cues: [
    ['mite-1 mite-2 ring-1 ring-2', 0, 0, { up: 0 }], ['peter', 0.4, 0, { pose: 'stands' }], ['john', 0.7, 0, { pose: 'stands' }], ['world', 0.6, 1.4, { night: 0.28 }], ['scales', 1, 0, { up: 1 }], ['scales', 1, 0.8, { show: 1 }], ['scales/beam', 1, 0, { turn: 0 }], ['scales/beam', 2, 0.8, { turn: -9 }], ['scales/left', 2, 0.8, { y: 17 }], ['scales/right', 2, 0.8, { y: -17 }],
    ['scales/beam', 4, 1.3, { turn: 13 }], ['scales/left', 4, 1.3, { y: -24 }], ['scales/right', 4, 1.3, { y: 24 }], ['peter', 4.8, 0, { pose: 'wonders' }], ['john', 5.3, 0, { pose: 'wonders' }], ['scales', 8.6, 0.8, { show: 0 }], ['world', 8.4, 1.2, { night: 0 }],
  ] },
  // «They all gave of their plenty. She gave all that she had to live on.»
  { verse: '41.12.44 42.21.4', lasts: 12.4, cues: [
    ['scales', 0, 0, { up: 0 }], ['peter john', 0.2, 0, { pose: 'stands' }, 'smooth', 0.2], ...comes('rich-1', 0.3, 1.2, -126, 'waits'), ...comes('rich-2', 0.5, 1.2, 126, 'waits', 1), ['rich-1', 0.3, 0, { z: 0.72 }], ['rich-2', 0.5, 0, { z: 0.72 }], ['heap-1 heap-2 heap-3', 1.4, 0, { up: 1, size: 0.3 }, 'smooth', 0.2], ['heap-1 heap-2 heap-3', 1.4, 0.7, { show: 1, size: 1.25 }, 'pop', 0.2],
    ['widow', 3.6, 0, { pose: 'stands', face: 1 }], ['widow', 4.4, 0, { pose: 'gives', face: -1 }], ['world', 0, 0, { at: 'widow', up: 84 }], ['world', 3.4, 1.6, { zoom: 1.2 }], ['widow', 6.4, 0, { pose: 'walks', face: -1 }], ['widow', 6.4, 5, { dx: -56, z: 0.6 }, 'even'], ['jesus', 5.6, 0, { pose: 'stands', face: -1 }], ['world', 6.4, 2, { zoom: 1, night: 0 }], ['rich-1 rich-2 heap-1 heap-2 heap-3', 6, 1.2, { show: 0 }], ['light', 6.4, 0, { up: 1 }], ['light', 6.4, 2, { show: 1 }], ['peter john', 7, 0, { pose: 'wonders' }, 'smooth', 0.4], ['john', 7.4, 0, { face: -1 }], ['jesus', 8.2, 0, { pose: 'points' }], ['jesus', 10, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  if (beat === MUCH) { of('pour').y += 5 * swing(time, 17); of('pour').turn = 3 * swing(time, 11); }
  if (beat === TWO) for (const n of [1, 2]) of(`mite-${n}`).turn = 8 * swing(time, 5, n);
  if (beat === MORE) of('scales').turn = 0.8 * swing(time, 1.4);
  if (beat === LEFT) for (const name of row('heap', 3)) of(name).tall = 1 + 0.01 * swing(time, 1.3);
}
