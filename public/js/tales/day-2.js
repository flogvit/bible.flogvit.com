// The second day, Genesis 1,6–8, as it is told at its stop on the walk (docs/claude/vandring.md).
// It is a moment. There is water and nothing else, until a line of light goes through the middle of
// it. What is above rises and becomes clouds, what is below becomes the sea, and between them there is air.

import { days } from '../walk-kit.js';

const DAY = days(2);
const SEA = [[1.2, 4, 1.5], [0.7, 8, 1.25], [0.32, 16, 1], [0.04, 72, 1]];
const WAVES = SEA.map((_, i) => `wave-${i + 1}`);
/** Where the two waters meet: as high as the eye, near and far. */
const EYE = -262;
/** Bubbles that rise through both, for it is one water: where, how high from, how large, and when. */
const BUBBLES = [[-96, 40, 1.1, 0], [64, 10, 0.8, 0.9], [-20, 70, 1.5, 1.7], [124, 60, 1, 2.3], [-150, -30, 0.7, 1.2], [18, -60, 0.9, 0.3], [90, -110, 1.2, 2.8], [-70, -130, 0.8, 2.1]];
/** What drips from the water above: where, and when. */
const DRIPS = [[-120, 1.3], [44, 1.5], [-36, 1.75], [132, 1.9], [84, 2.2], [-84, 2.4], [6, 2.6], [160, 2.75]];
/** The clouds it becomes: which drawing, where, how high, how far off and how large. */
const CLOUDS = [['cloud-1', -176, -398, 0.5, 0.84], ['cloud-2', 196, -462, 0.7, 1.05], ['cloud-3', 470, -392, 0.9, 1], ['cloud-4', -470, -480, 0.9, 1.15], ['cloud-5', 20, -590, 1.1, 1.05]];

export const cast = {
  ...DAY.cast,
  ...Object.fromEntries(WAVES.map((name, i) => [name, i ? { like: 'wave-1', behind: true, sharp: 0.7, over: i } : { is: 'jonah-nineveh/wave-1', behind: true, sharp: 0.7, over: i }])),
  above: { behind: true, over: 20, sharp: 0.5, travels: 120 }, below: { behind: true, over: 19, sharp: 0.5, travels: 120 }, gleam: { over: 26, lit: true, sharp: 0.6, travels: 120 }, 'gust-1': { is: 'pentecost/gust-1', over: 24, lit: true },
  ...Object.fromEntries(BUBBLES.map((_, i) => [`bubble-${i + 1}`, i ? { like: 'bubble-1', over: 22, lit: true } : { over: 22, lit: true }])),
  ...Object.fromEntries(DRIPS.map((_, i) => [`drop-${i + 1}`, i ? { like: 'drop-1', over: 18 } : { is: 'gideon/drop-1', over: 18 }])),
  ...Object.fromEntries(CLOUDS.map(([name], i) => [name, { ...(i > 1 && { like: i % 2 ? 'cloud-2' : 'cloud-1' }), behind: true, over: 2 }])),
};

export const first = {
  ...DAY.first, ...Object.fromEntries(SEA.map(([z, y, wide], i) => [WAVES[i], { y: y + 60, z, wide }])),
  above: { y: EYE, z: 0.02 }, below: { y: EYE, z: 0.02 }, 'above/edge': { show: 0 }, 'below/edge': { show: 0 }, gleam: { y: EYE, z: 0, wide: 0.02, show: 0.9 },
  ...Object.fromEntries(BUBBLES.map(([dx, y, size], i) => [`bubble-${i + 1}`, { dx, y, z: 0.01, size, show: 0 }])), ...Object.fromEntries(DRIPS.map(([dx], i) => [`drop-${i + 1}`, { dx, z: 0.2, y: -420, show: 0 }])),
  ...Object.fromEntries(CLOUDS.map(([name, x, y, z, size]) => [name, { x, y: y - 200, z, size: size * 0.4, show: 0 }])),
  'gust-1': { y: -300, z: 0.5 }, world: { far: 0, bare: 1 }, sky: { is: 'waters' },
};

export const beats = [
  // There was water, and nothing but water.
  { verse: '1.1.6', lasts: 4.6, cues: [
    ['above below', 0, 0.5, { up: 1 }], ...BUBBLES.flatMap(([, y, , at], i) => [[`bubble-${i + 1}`, at * 0.7, 0, { up: 1, show: 1 }], [`bubble-${i + 1}`, at * 0.7, 3.2, { y: y - 330 }, 'even'], [`bubble-${i + 1}`, at * 0.7 + 2.6, 0.6, { show: 0 }]]),
    ['gleam', 3.1, 0, { up: 1 }], ['gleam', 3.1, 1.3, { wide: 1 }, 'out'],
  ] },
  // A vault in the middle, to part water from water.
  { verse: '1.1.7', lasts: 10.4, cues: [
    ['above/edge below/edge', 0, 0.4, { show: 1 }], [WAVES.join(' '), 0, 0, { up: 1 }], ['above', 0.2, 2.1, { y: -470 }], ['below', 0.2, 2.1, { y: -36 }], ['gleam', 0.2, 1.3, { size: 7, show: 0 }], ['below', 2, 1, { show: 0 }], ...WAVES.map((name, i) => [name, 1.2, 1.4, { y: SEA[i][1] }]),
    ...DRIPS.flatMap(([, at], i) => [[`drop-${i + 1}`, at, 0, { up: 1, show: 1, y: -430 }], [`drop-${i + 1}`, at, 0.7, { y: -20 }, 'fall'], [`drop-${i + 1}`, at + 0.7, 0, { show: 0 }]]),
    ['above', 2.7, 1.5, { y: -900 }], ['above', 3.5, 0.7, { show: 0 }], ['gust-1', 4, 0, { up: 1, x: -520 }], ['gust-1', 4, 1.5, { x: 540 }, 'even'], ['gust-1', 5.5, 0, { up: 0 }], ...CLOUDS.flatMap(([name, , y, , size], i) => [[name, 2.9 + i * 0.2, 0, { up: 1 }], [name, 2.9 + i * 0.2, 0.6, { show: 1 }], [name, 2.9 + i * 0.2, 1.5, { y, size }, 'out']]),
    ...DAY.turns(5.6, 'waters'), ...DAY.hangs(8.5),
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, of }) {
  SEA.forEach(([, , wide], i) => {
    const one = 90 * wide;
    of(WAVES[i]).dx = ((((time * (i % 2 ? 20 : -15)) % one) + one) % one) - one / 2;
    of(WAVES[i]).y += 5 * swing(time, 1.2, i * 1.7);
  });
  // One water: both halves go the same way.
  for (const name of ['above', 'below']) of(name).dx = 14 * swing(time, 0.7);
  BUBBLES.forEach((_, i) => { of(`bubble-${i + 1}`).dx += 6 * swing(time, 2.4, i); });
  CLOUDS.forEach(([name], i) => { of(name).x += 5 * swing(time, 0.45, i * 1.3); });
}
