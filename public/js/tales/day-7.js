// The seventh day, Genesis 2,1–3, as it is told at its stop on the walk (docs/claude/vandring.md).
// It is a moment. All is made, and all of them rest. This day the text says nothing of an evening and a
// morning, so its bead has no night in it: it comes, it blesses, and it takes its place with the others.

import { CLEARED, days, living, made } from '../walk-kit.js';

const DAY = days(7);
const WORLD = made(false, CLEARED);
const LIFE = living(false, { lion: 'lionrest', sheep: 'lamb', lamb: 'lamb' });
/** The rabbits have their own drawing here, and there are three of them. No light comes down: it is in the bead. */
const HOPS = [['rabbit-1', -122, 0.055], ['rabbit-2', 122, 0.06], ['rabbit-3', 92, 0.075]];
const without = (all) => Object.fromEntries(Object.entries(all).filter(([name]) => !name.startsWith('rabbit') && name !== 'light'));
const [REST, BLESSED] = [0, 1];
const ALL = [WORLD.all, ...LIFE.herd, ...HOPS.map(([name]) => name), 'elephant-1', 'elephant-2', 'giraffe', 'snail', 'bush', 'adam', 'eve'].join(' ');
const SIX = DAY.beads.slice(0, 6);
const RINGS = ['ring-1', 'ring-2', 'ring-3'];
/** Where the petal lies: on the lion's nose. */
const NOSE = { dx: -21, y: -28 };

export const cast = {
  ...DAY.cast, ...WORLD.cast, ...without(LIFE.cast), 'bead-7': { over: 44, lit: true, sharp: 2 }, 'ring-1': { over: 30, sharp: 0.8 }, 'ring-2': { like: 'ring-1', over: 30 }, 'ring-3': { like: 'ring-1', over: 30 },
  petal: { over: 9, sharp: 1.6 }, ...Object.fromEntries(HOPS.map(([name], i) => [name, { ...(i && { like: 'rabbit-1' }), over: 8 }])), 'spark-1': { is: 'day-6/spark-1', over: 6 }, 'spark-2': { like: 'spark-1', over: 6 }, 'bird-1': { is: 'day-5/bird-1', over: 9 }, 'bird-3': { is: 'day-5/bird-3', over: 9 },
};

export const first = {
  ...DAY.first, ...WORLD.first, ...without(LIFE.first), 'bead-7': { y: -700, size: 3.4 }, ...Object.fromEntries(RINGS.map((name) => [name, { y: -236, size: 0.3 }])),
  lion: { ...LIFE.first.lion, dx: -66, size: 0.62 }, lamb: { dx: -96, z: 0.11, size: 0.86, face: 1 }, sheep: { dx: 38, z: 0.12, size: 1.15, face: -1 },
  adam: { ...LIFE.first.adam, dx: -146, y: 4 }, eve: { ...LIFE.first.eve, dx: -82, y: 12 }, 'spark-1': { dx: -142, y: -86, z: 0.23, size: 0.36 }, 'spark-2': { dx: -86, y: -80, z: 0.23, size: 0.36 },
  'snail/body': { show: 0 }, 'snail/horns': { show: 0, size: 0.3 }, giraffe: { ...LIFE.first.giraffe, dx: -176 }, 'giraffe/neck': { turn: 19 }, ...Object.fromEntries(HOPS.map(([name, dx, z]) => [name, { dx, z, size: 0.74, face: dx < 0 ? 1 : -1 }])), petal: { dx: 10, y: -210, z: 0.12, size: 1.15 },
  'bird-1': { dx: 206, y: -160, z: 0.299, size: 0.62, face: -1 }, 'bird-3': { dx: 164, y: -166, z: 0.299, size: 0.62, face: 1 },
  world: { far: 0, bare: 1 }, sky: { is: 'gold' },
};

export const beats = [
  // On the seventh day his work was done, and he rested.
  { verse: '1.2.2', lasts: 6.8, cues: [
    [ALL, 0, 0, { up: 1 }], ['bird-1 bird-3 spark-1 spark-2', 0, 0, { up: 1 }], ['thread', 0.6, 0, { up: 1 }], ['thread', 0.6, 0.9, { show: 1 }], ...SIX.flatMap((name, i) => [[name, 0.7 + i * 0.12, 0, { up: 1 }], [name, 0.7 + i * 0.12, 0.6, { show: 1 }]]),
    // A petal comes down where the lion sleeps.
    ['petal', 1.2, 0, { up: 1 }], ['petal', 1.2, 2.2, { ...NOSE }, 'even'],
  ] },
  // And God blessed the seventh day, and made it holy.
  { verse: '1.2.3', lasts: 8.2, cues: [
    ['bead-7', 0, 0, { up: 1 }], ['bead-7', 0, 1.9, { y: -236 }, 'out'], ...RINGS.flatMap((name, i) => [[name, 1.7 + i * 0.55, 0, { up: 1 }], [name, 1.7 + i * 0.55, 2.4, { size: 5.4 }, 'out'], [name, 2.3 + i * 0.55, 1.7, { show: 0 }]]), ['spark-1 spark-2', 2, 0.9, { size: 0.6 }], ['air', 1.8, 1.4, { embers: 0.5 }], ['spark-1 spark-2', 4.4, 1.2, { size: 0.36 }],
    ['bead-7', 4.5, 0.9, { dx: DAY.place[0], y: DAY.place[1], size: 1.15 }], ...DAY.beads.toReversed().flatMap((name, i) => [[name, 5.4 + i * 0.09, 0.16, { size: 1.5 }], [name, 5.56 + i * 0.09, 0.3, { size: i ? 1 : 1.15 }]]),
    // The snail has to see it too.
    ['snail/body snail/horns', 6, 0.2, { show: 1 }], ['snail/horns', 6, 0.35, { size: 1 }, 'pop'], ['snail/horns', 7.3, 0.3, { size: 0.3 }], ['snail/body snail/horns', 7.55, 0.25, { show: 0 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
/** One breath: in slowly, and out again. */
const breath = (time, from = 0) => swing(time, 1.5, from);

export function moves({ time, beat, since, of }) {
  // The sea and the leaves are nearly still.
  WORLD.moves(of, time * 0.3);
  for (const [i, name] of ['lion', 'sheep', 'lamb', ...HOPS.map(([name]) => name), 'elephant-1', 'elephant-2'].entries()) of(name).size *= 1 + 0.012 * breath(time, i * 0.8);
  of('elephant-1/ear').wide = 0.92 + 0.08 * breath(time);
  of('giraffe/neck').turn += 0.8 * breath(time, 1);
  of('adam').turn = 3 + 0.5 * breath(time);
  of('eve').turn = -4 - 0.5 * breath(time);
  // The petal falls as petals do, and then it goes up and down on his breath.
  const petal = of('petal');
  if (beat === REST && since < 3.4) Object.assign(petal, { dx: petal.dx + 16 * swing(time, 3.2) * Math.min(1, (3.4 - since) / 1.2), turn: 60 * swing(time, 3.2, 1) });
  else { const out = Math.max(0, -breath(time)); Object.assign(petal, { y: petal.y - 26 * out, dx: petal.dx + 9 * out, turn: 30 * out - 12 }); }
  of('bead-7/glow').size *= 1 + 0.07 * swing(time, 2.2);
  for (const [i, name] of ['spark-1', 'spark-2'].entries()) of(name).size *= 1 + 0.08 * breath(time, i);
  for (const name of ['bird-1', 'bird-3']) { Object.assign(of(`${name}/wing-f`), { turn: -34, size: 0.62 }); Object.assign(of(`${name}/wing-b`), { show: 0 }); of(name).y += breath(time, name === 'bird-1' ? 0 : 2); }
  if (beat === BLESSED) of('snail/horns').turn += 8 * swing(time, 3);
}
