// Josiah and the book, 2 Kings 22–23, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a scroll. It lies under the dust, it is read for one, and then for all.

import { DUST, puff, thump } from '../walk-kit.js';

const [FINDS, ALL_HEAR] = [1, 3];
const FOLK = { 'one-1': 'man3', 'one-2': 'woman2', 'one-3': 'old2', 'one-4': 'girl2', 'one-5': 'woman5', 'one-6': 'farmer', 'one-7': 'child4', 'one-8': 'levite2' };
const ALL = Object.keys(FOLK).join(' ');
const IDOLS = ['idol-1', 'idol-2', 'idol-3'];

export const cast = {
  ...DUST, ruin: { behind: true, over: -4, sharp: 0.8, travels: 40 }, scaffold: { over: 2, sharp: 0.9 }, 'mason-1': { is: { hammers: 'man6.strike+hammer', stands: 'man6.stand' }, over: 4, shadow: 30 }, 'mason-2': { is: { carries: 'farmer2.carry+beam', stands: 'farmer2.stand' }, over: 5, shadow: 30 }, 'mason-3': { is: 'man9.up+hammer', limbs: false, over: 3 }, rubbish: { over: 4, shadow: 100 }, book: { over: 6, lit: 'glow', sharp: 1.4 },
  hilkiah: { is: { digs: 'highpriest.bend', stands: 'highpriest.stand', shows: 'highpriest.up', gives: 'highpriest.give' }, over: 5, shadow: 34 }, shaphan: { is: { walks: 'scribe.walk', reads: 'scribe.read+openscroll', takes: 'scribe.reach', stands: 'scribe.stand' }, over: 7, shadow: 32 },
  hall: { is: 'solomon-wisdom/hall', behind: true, over: -5, sharp: 0.7, travels: 40 }, josiah: { is: { sits: 'josjia.throne', leans: 'josjia.thronesad', tears: 'josjia.heart', weeps: 'josjia.kneelsad', stands: 'josjia.stand', reads: 'josjia.raise', points: 'josjia.point' }, over: 6, shadow: 36 }, rag: { over: 10 }, 'rag-2': { like: 'rag', over: 10 }, unrolled: { over: 9, sharp: 1.2 }, ...Object.fromEntries(Object.entries(FOLK).map(([name, look]) => [name, { is: { listens: `${look}.back`, stands: `${look}.stand`, glad: `${look}.raise` }, over: 11, shadow: 26 }])),
  'idol-1': { is: 'shechem-covenant/god-1', over: 5, shadow: 24 }, 'idol-2': { is: 'shechem-covenant/god-2', over: 5, shadow: 24 }, 'idol-3': { is: 'idol', over: 5, shadow: 30 }, meal: { is: 'passover/meal', over: 8, shadow: 110 },
};

export const first = {
  ruin: { z: 0.9 }, 'ruin/gold': { show: 0 }, scaffold: { dx: -64, z: 0.7 }, 'mason-1': { dx: 90, z: 0.5, face: 1 }, 'mason-2': { dx: -240, z: 0.26, pose: 'carries' }, 'mason-3': { dx: -70, y: -124, z: 0.71, size: 0.9 }, rubbish: { dx: 40, z: 0.26, size: 1.1 }, book: { dx: 34, y: -6, z: 0.25, size: 0.9, show: 0 }, 'book/glow': { show: 0 }, hilkiah: { dx: -230, z: 0.24, pose: 'stands' }, shaphan: { dx: -280, z: 0.22, pose: 'walks' },
  hall: { z: 1 }, josiah: { dx: 74, z: 0.4, pose: 'sits', face: -1 }, rag: { dx: 52, y: -70, z: 0.3, size: 0.8, show: 0 }, 'rag-2': { dx: 100, y: -80, z: 0.3, size: 0.7, show: 0 }, unrolled: { dx: 0, y: -170, z: 0.44, size: 0.1 }, ...Object.fromEntries(Object.keys(FOLK).map((name, i) => [name, { dx: [-140, -98, -56, -14, 34, 76, 118, 150][i], z: [0.1, 0.16, 0.08, 0.14, 0.08, 0.16, 0.1, 0.18][i], size: [1, 1, 1, 0.76, 1, 1, 0.7, 1][i] }])),
  'idol-1': { dx: -100, z: 0.36, size: 1.7 }, 'idol-2': { dx: 14, z: 0.4, size: 1.8 }, 'idol-3': { dx: 120, z: 0.36, size: 1.2 }, meal: { dx: 0, z: 0.24 }, world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // «Give the silver to the carpenters, the builders and the masons, to put the house in order.»
  { verse: '12.22.5', lasts: 9.6, cues: [
    ['ruin', 0, 0.4, { up: 1 }], ['world', 0, 0, { night: 0.2 }], ['scaffold mason-1 mason-3', 0.2, 0.4, { up: 1 }], ...[1, 2, 3, 5.6, 6.6].flatMap((at, i) => [['mason-1', at - 0.2, 0.15, { turn: -9 }], ['mason-1', at, 0.1, { turn: 7 }, 'fall'], ['mason-1', at + 0.1, 0.3, { turn: 0 }], ...puff((i % 2) + 1, at, 122, 0.48, 0.7)]), ['mason-3', 1.6, 0.2, { turn: -8 }], ['mason-3', 1.8, 0.2, { turn: 0 }], ['mason-2', 1.4, 0, { up: 1 }], ['mason-2', 1.4, 3, { dx: 4 }, 'even'], ['mason-2', 4.4, 0, { pose: 'stands' }], ['ruin/holes', 3.4, 3.6, { show: 0 }], ['world', 4, 3, { night: 0 }], ['ruin/gold', 6.4, 1.4, { show: 1 }],
  ] },
  // «I have found the book of the law in the house of the Lord.»
  { verse: '12.22.8', lasts: 11, cues: [
    ['scaffold mason-1 mason-2 mason-3', 0, 0.4, { up: 0 }], ['rubbish book', 0, 0.4, { up: 1 }], ['world', 0, 0.8, { night: 0.16 }], ['hilkiah', 0, 0, { up: 1 }], ['hilkiah', 0, 1.2, { dx: -34 }, 'even'], ['hilkiah', 1.4, 0, { pose: 'digs' }], ...puff(1, 1.8, 20, 0.2, 1.3), ...puff(2, 2.4, 60, 0.2, 1.4), ...puff(3, 3, 0, 0.2, 1.2), ['rubbish/front', 1.8, 0.6, { y: 10, turn: 3 }], ['rubbish/front', 2.6, 0.6, { y: 18, turn: -2 }], ['book', 3.4, 0.4, { show: 1 }], ['book', 3.8, 1, { y: -96, dx: 12, size: 1.3 }, 'out'], ['hilkiah', 4.4, 0, { pose: 'shows' }], ['book/dust', 5.2, 0.7, { y: -20, show: 0 }], ...puff(4, 5.2, 12, 0.18, 1.2).map(([n, at, over, to, how]) => [n, at, over, { ...to, ...(to.y !== undefined && { y: to.y - 118 }) }, how]), ['book/glow', 5.8, 1, { show: 1 }], ['world', 5.8, 1.4, { night: 0 }], ['shaphan', 6.6, 0, { up: 1, dx: 260, face: -1 }], ['shaphan', 6.6, 1.4, { dx: 96 }, 'even'], ['shaphan', 8, 0, { pose: 'takes' }], ['hilkiah', 8.2, 0, { pose: 'gives' }], ['book', 8.4, 0.8, { dx: 56, y: -76, size: 1 }],
  ] },
  // When the king heard the words of the book, he tore his clothes.
  { verse: '12.22.11', lasts: 11.4, cues: [
    ['ruin rubbish hilkiah', 0, 0.4, { up: 0 }], ['book', 0, 0.3, { show: 0 }], ['hall', 0, 0.4, { up: 1 }], ['josiah', 0.1, 0.4, { up: 1 }], ['shaphan', 0, 0, { dx: -78, z: 0.26, pose: 'reads', face: 1 }], ['josiah', 2.6, 0, { pose: 'leans' }], ['world', 2, 3, { night: 0.36 }], ['josiah', 5.4, 0, { pose: 'tears' }], ['josiah', 5.4, 0.5, { z: 0.32 }], ['rag rag-2', 5.8, 0, { up: 1, show: 1 }], ...thump(5.8, 4), ['josiah', 5.9, 0.15, { wide: 1.12 }], ['josiah', 6.05, 0.3, { wide: 1 }], ['rag', 5.8, 0.3, { y: -110, dx: 26 }, 'out'], ['rag', 6.1, 1, { y: -4, turn: 80, dx: 10 }, 'fall'], ['rag-2', 5.8, 0.3, { y: -120, dx: 122 }, 'out'], ['rag-2', 6.1, 1.1, { y: -4, turn: -120, dx: 134 }, 'fall'], ['josiah', 7.4, 0, { pose: 'weeps' }], ['shaphan', 8, 0, { pose: 'stands' }],
  ] },
  // He read all the words of the book aloud, to everyone from the least to the greatest.
  { verse: '12.23.2', lasts: 12, cues: [
    ['hall rag rag-2 shaphan', 0, 0.4, { up: 0 }], ['ruin', 0, 0.4, { up: 1 }], ['world', 0, 0.8, { night: 0 }], ['josiah', 0, 0, { dx: 0, z: 0.5, pose: 'stands', face: 1, size: 1.04 }], [ALL, 0.4, 0.5, { up: 1 }, 'smooth', 0.08], ['josiah', 1.6, 0, { pose: 'reads' }], ['unrolled', 1.6, 0, { up: 1 }], ['unrolled', 1.6, 0.4, { size: 1 }], ['unrolled', 1.6, 0, { wide: 0.12 }], ['unrolled', 2, 2.4, { wide: 1.1 }, 'out'], ['unrolled', 4.6, 5, { y: -196 }], [ALL, 6, 0, { pose: 'stands' }, 'smooth', 0.2], [ALL, 9, 0, { pose: 'glad' }, 'smooth', 0.14],
  ] },
  // He did away with the idols. And no such Passover had been kept since the days of the judges.
  { verse: '12.23.22', lasts: 13, cues: [
    ['ruin unrolled', 0, 0.4, { up: 0 }], [ALL, 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'dusk'], ['josiah', 0, 0.6, { dx: -10, z: 0.6, size: 1 }], [IDOLS.join(' '), 0, 0.4, { up: 1 }], ['josiah', 1, 0, { pose: 'points' }], ...IDOLS.flatMap((name, i) => { const at = 1.6 + i * 0.8; return [[name, at, 0.45, { turn: i === 1 ? -92 : 92 }, 'fall'], ...thump(at + 0.4, 4), ...puff(i + 1, at + 0.4, [-60, -30, 150][i], 0.3, 1.5), [name, at + 0.9, 0.5, { show: 0 }]]; }),
    ['sky', 4.8, 1.4, 'starry'], ['world', 4.8, 1.4, { night: 0.12 }], ['meal', 5.2, 0.5, { up: 1 }, 'pop'], ['josiah', 5, 0.6, { dx: 0, z: 0.36 }], ['josiah', 5.6, 0, { pose: 'stands' }], ...Object.keys(FOLK).map((name, i) => [name, 5.4, 0, { dx: [-150, -112, -74, -46, 74, 112, 46, 150][i], z: [0.2, 0.3, 0.42, 0.16, 0.42, 0.3, 0.14, 0.2][i], pose: 'stands', face: i < 4 ? 1 : -1 }]), [ALL, 5.6, 0.5, { up: 1 }, 'pop', 0.1], [ALL, 8.4, 0, { pose: 'glad' }, 'smooth', 0.1], [ALL, 8.4, 0, { jumps: 5 }, 'smooth', 0.1], ['josiah', 9, 0, { pose: 'reads' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === FINDS) of('book/glow').size = 1 + 0.06 * swing(time, 2.4);
  if (beat === ALL_HEAR) of('unrolled').y += 3 * swing(time, 1.5);
}
