// The third day, Genesis 1,9–13, as it is told at its stop on the walk (docs/claude/vandring.md).
// It is a moment. The water gathers, and there is land. A tree carries fruit with its seed in it: one
// falls and opens, and where the seeds land, trees of the same kind come up. What stands here then,
// stands there on the days after (`made` in walk-kit.js).

import { days, FRUITS, GROWS, made, thump, YOUNG } from '../walk-kit.js';

const DAY = days(3);
const WORLD = made(true);
const LAND = 0;
/** The sea in front, which draws back: how far off, how low, and how long the waves are. */
const FRONT = [['wave-3', 0.34, 16], ['wave-4', 0.05, 72]];
const SEEDS = YOUNG.map((_, i) => `seed-${i + 1}`);
/** Where the fruit hangs, and falls. */
const UNDER = -13;

export const cast = {
  ...DAY.cast, ...WORLD.cast, foam: { behind: true, over: 1, sharp: 0.6, travels: 90 }, ...Object.fromEntries(FRONT.map(([name], i) => [name, { like: 'wave-1', behind: true, sharp: 0.7, over: 5 + i, travels: 90 }])),
  fruit: { over: 6, sharp: 2 }, ...Object.fromEntries(SEEDS.map((name, i) => [name, { ...(i && { like: 'seed-1' }), over: 7, sharp: 1.6 }])),
};

export const first = {
  ...DAY.first, ...WORLD.first, ...Object.fromEntries(FRONT.map(([name, z, y]) => [name, { z, y }])), 'land/falls': { show: 1 },
  land: { ...WORLD.first.land, y: 330 }, 'land/green': { size: 0.04, show: 0 }, foam: { y: 12, z: 0.95, show: 0 }, ground: { ...WORLD.first.ground, y: 210 }, 'ground/green': { y: 330 },
  'tree/trunk': { size: 0.05 }, 'tree/crown': { size: 0.05 }, 'tree/bloom': { size: 0.4, show: 0 }, ...Object.fromEntries(FRUITS.map((name) => [name, { size: 0.1, show: 0 }])),
  fruit: { dx: UNDER, y: -144, z: 0.2, size: 1.3 }, ...Object.fromEntries(SEEDS.map((name) => [name, { dx: UNDER, y: -14, z: 0.195, size: 1.5 }])),
  world: { far: 0, bare: 1 }, sky: { is: 'waters' },
};

export const beats = [
  // «Let the water gather in one place, so that the dry land is seen.»
  { verse: '1.1.9', lasts: 4.8, cues: [
    ['ocean cloud-1 cloud-2', 0, 0, { up: 1 }], ['wave-1 wave-2 wave-3 wave-4', 0, 0.5, { up: 1 }], ['sky', 0.4, 2.4, 'thirdday'],
    ['world', 0.7, 0.4, { shake: 4 }], ['land foam', 0.6, 0, { up: 1 }], ['land', 0.7, 2.4, { y: 0 }, 'out'], ['foam', 0.8, 0.5, { show: 1 }], ['world', 2.7, 0.5, { shake: 0 }], ['land/falls foam', 2.6, 1.2, { show: 0 }], ['foam', 3.9, 0, { up: 0 }],
    ['wave-3 wave-4', 2, 1.5, { y: 190 }], ['ground', 2.1, 0, { up: 1 }], ['ground', 2.1, 1.6, { y: 0 }, 'out'], ['wave-3 wave-4', 3.5, 0, { up: 0 }],
  ] },
  // Every tree with its seed in it, after its kind.
  { verse: '1.1.12', lasts: 10.2, cues: [
    ['ground/green', 0.1, 1.3, { y: 0 }, 'out'], ['land/green', 0.6, 0.2, { show: 1 }], ['land/green', 0.6, 1.5, { size: 1 }], ['ground/earth', 1.5, 0, { show: 0 }], ['land/earth', 2.2, 0, { show: 0 }],
    ['tree', 0.3, 0, { up: 1 }], ['tree/trunk', 0.3, 0.5, { size: 1 }, 'pop'], ['tree/crown', 0.6, 0.6, { size: 1 }, 'pop'], ['tree/bloom', 1.2, 0.4, { show: 1, size: 1 }, 'pop'],
    ...GROWS.map(([name], i) => [name, 0.7 + i * 0.08, 0.45, { up: 1 }, 'pop']), ['palm-1 fig-1', 1.3, 0.6, { up: 1 }, 'pop', 0.2], ['palm-2 fig-2', 1.9, 0.5, { up: 1 }, 'pop', 0.2],
    ['tree/bloom', 2, 0.4, { show: 0 }], [FRUITS.join(' '), 2, 0, { show: 1 }], ...FRUITS.map((name, i) => [name, 2 + i * 0.09, 0.4, { size: 1 }, 'pop']),
    // One falls.
    ['world', 2.3, 0, { at: 'tree', up: 30 }], ['world', 2.4, 0.8, { zoom: 1.55 }], ['tree/fruit-3', 2.9, 0, { show: 0 }], ['fruit', 2.9, 0, { up: 1 }], ['fruit', 2.9, 0.38, { y: -12 }, 'fall'], ['fruit', 3.28, 0.14, { y: -34 }, 'out'], ['fruit', 3.42, 0.14, { y: -12 }, 'fall'], ...thump(3.28, 2),
    ['fruit/whole', 3.75, 0, { show: 0 }], ['fruit/l', 3.75, 0.3, { x: -12, turn: -58 }, 'pop'], ['fruit/r', 3.75, 0.3, { x: 12, turn: 58 }, 'pop'],
    ...YOUNG.flatMap(([dx, z, size], i) => [[SEEDS[i], 3.8 + i * 0.07, 0, { up: 1 }], [SEEDS[i], 3.8 + i * 0.07, 0.7, { dx, z, turn: 300 }, 'even'], [SEEDS[i], 3.8 + i * 0.07, 0.35, { y: -130 }, 'out'], [SEEDS[i], 4.15 + i * 0.07, 0.35, { y: 0 }, 'fall'], [SEEDS[i], 4.52 + i * 0.07, 0.15, { show: 0 }],
      [`young-${i + 1}`, 4.6 + i * 0.12, 0, { up: 1, size: 0.02 }], [`young-${i + 1}`, 4.6 + i * 0.12, 0.7, { size }, 'pop']]), ['world', 4.4, 1, { zoom: 1 }],
    ...DAY.turns(5.6, 'thirdday'), ...DAY.hangs(8.4),
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  WORLD.moves(of, time);
  FRONT.forEach(([name], i) => { of(name).dx = ((((time * (i ? -15 : 20)) % 90) + 90) % 90) - 45; of(name).y += 5 * swing(time, 1.2, i); });
  of('foam').y += 3 * swing(time, 1.8);
  if (beat === LAND) of('land/falls').y += 3 * swing(time, 14);
}
