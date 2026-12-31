// The sixth day, Genesis 1,24–31, as it is told at its stop on the walk (docs/claude/vandring.md).
// The earth brings them forth, kind after kind. Then the light comes down and becomes two people. All of
// them get what grows to eat, the lion too, and when the day is counted it is very good.

import { CLEARED, days, DUST, living, made, puff, thump } from '../walk-kit.js';

const DAY = days(6);
const WORLD = made(false, CLEARED);
const LIFE = living(true);
const [FORTH, TWO, FOOD, GOOD] = [0, 1, 2, 3];
const [HOLE, HOLE2] = [{ dx: -134, z: 0.077, size: 0.86 }, { dx: 112, z: 0.077, size: 0.86 }];

const DAY_BIRDS = { 'bird-1': [-1, 0], 'bird-3': [1, 2.2] };

export const cast = {
  ...DAY.cast, ...WORLD.cast, ...LIFE.cast, ...DUST, mound: { behind: true, over: 7 }, 'burrow-1': { behind: true, over: 7 }, 'burrow-2': { like: 'burrow-1', behind: true, over: 7 },
  'spark-1': { over: 6 }, 'spark-2': { like: 'spark-1', limbs: true, over: 6 }, fruit: { is: 'day-3/fruit', over: 9, sharp: 1.4 }, straw: { over: 9 }, 'tuft-7': { like: 'tuft-1', behind: true, over: 8 },
  ...Object.fromEntries(Object.keys(DAY_BIRDS).map((name) => [name, { is: `day-5/${name}`, over: 9 }])),
};

export const first = {
  ...DAY.first, ...WORLD.first, ...LIFE.first, mound: { dx: 114, z: 0.29 }, 'burrow-1': HOLE, 'burrow-2': HOLE2, snail: { ...LIFE.first.snail, dx: 128, y: -30 }, giraffe: { ...LIFE.first.giraffe, y: 330, z: 0.56 },
  light: { dx: -40, y: -560, z: 0.22, show: 0, size: 0.6 }, 'spark-1': { dx: -112, y: -170, z: 0.23, show: 0 }, 'spark-2': { dx: -112, y: -170, z: 0.23, show: 0 }, adam: { ...LIFE.first.adam, show: 0 }, eve: { ...LIFE.first.eve, show: 0 },
  fruit: { dx: -50, y: -140, z: 0.2, size: 1.1 }, straw: { dx: -40, y: -34, z: 0.125, size: 0.9 }, 'tuft-7': { dx: -20, z: 0.11, size: 1.1 },
  ...Object.fromEntries(Object.keys(DAY_BIRDS).map((name) => [name, { x: 300, y: -400, z: 0.5, size: 0.8 }])),
  world: { far: 0, bare: 1 }, sky: { is: 'noon' },
};

const comes = (name, at, dust) => [[name, at, 0.5, { up: 1 }, 'pop'], ...(dust ? puff(...dust) : [])];

export const beats = [
  // «Let the earth bring forth living creatures, each after its kind.»
  { verse: '1.1.25', lasts: 11, cues: [
    [WORLD.all, 0, 0, { up: 1 }], ['bird-1 bird-3', 0, 0, { up: 1 }], ['mound', 0.2, 0.4, { up: 1 }, 'pop'], ['snail', 0.5, 0.4, { up: 1 }, 'pop'], ['snail', 1, 0.9, { dx: 114 }, 'even'], ['snail/horns', 1.9, 0.15, { turn: 18 }],
    // It was not a mound.
    ['mound', 1.75, 0.5, { sways: 14 }], ['mound', 2.2, 0.15, { show: 0 }], ...comes('elephant-1', 2.15, [1, 2.2, 96, 0.28, 0.9]), ...thump(2.4, 7), ['snail', 2.15, 0.34, { y: -186 }, 'out'], ['snail', 2.49, 0.2, { y: -161 }, 'fall'], ['snail/horns', 2.3, 0.2, { turn: -14 }], ['snail/horns', 3, 0.3, { turn: 0 }],
    ['elephant-1/trunk', 2.95, 0.35, { turn: -76 }, 'out'], ['elephant-1/trunk', 3.75, 0.45, { turn: 0 }], ...comes('elephant-2', 3.3, [2, 3.35, 104, 0.19, 0.6]), ['elephant-2/trunk', 3.95, 0.35, { turn: -76 }, 'out'], ['elephant-2/trunk', 4.7, 0.45, { turn: 0 }],
    // One of them is many.
    ['burrow-1 burrow-2', 4, 0.3, { up: 1 }, 'pop', 0.1], ...comes('rabbit-1', 4.5), ['rabbit-1', 5, 0, { face: -1 }], ['rabbit-1', 5.3, 0, { face: 1 }], ['rabbit-1', 5.6, 0.16, { up: 0 }], ...comes('rabbit-2', 5.8), ['rabbit-2', 6.2, 0, { face: 1 }], ['rabbit-2', 6.45, 0, { face: -1 }], ['rabbit-1', 6.7, 0.4, { up: 1 }, 'pop'], ['rabbit-3 rabbit-4 rabbit-5', 6.85, 0.4, { up: 1 }, 'pop', 0.12],
    // And one is long.
    ['giraffe', 6.4, 0, { up: 1 }], ['giraffe', 6.4, 0.6, { y: 236 }, 'out'], ['giraffe', 7.3, 1.7, { y: 0 }], ['giraffe', 8.6, 0.4, { z: 0.5 }],
    [LIFE.herd.join(' '), 8.4, 0.45, { up: 1 }, 'pop', 0.13], ...puff(3, 8.45, -88, 0.12, 0.6), ...puff(4, 8.62, 34, 0.11, 0.5), ...thump(8.5, 3), [`${LIFE.herd.join(' ')} ${LIFE.hops.join(' ')} elephant-2`, 9.9, 0, { jumps: 5 }], [`${LIFE.herd.join(' ')} ${LIFE.hops.join(' ')} elephant-2`, 10.8, 0.2, { jumps: 0 }],
  ] },
  // God created mankind in his image, male and female.
  { verse: '1.1.27', lasts: 8.6, cues: [
    ['burrow-1 burrow-2 rabbit-1 rabbit-3', 0, 0.3, { up: 0 }], ['light', 0.1, 0, { up: 1 }], ['light', 0.1, 0.6, { show: 1 }], ['light', 0.1, 1.5, { dx: -112, y: -170, size: 0.42 }], ['lion', 0.7, 0, { face: -1 }], ['world', 0.2, 0, { at: 'giraffe', up: -25 }], ['world', 0.3, 1.4, { zoom: 1.4 }], ['bush', 0.5, 0.6, { up: 1 }, 'pop'],
    // The light parts, and there are two.
    ['spark-1 spark-2', 1.4, 0, { up: 1, size: 0.3 }], ['spark-1 spark-2', 1.4, 0.4, { show: 1, size: 1 }], ['light', 1.6, 0.5, { show: 0 }], ['light', 2.4, 0, { ...LIFE.first.light, z: 0.9 }], ['spark-1', 1.8, 1, { dx: -140, y: -128 }], ['spark-2', 1.8, 1, { dx: -84, y: -122 }],
    ['adam eve', 2.7, 0, { up: 1 }], ['adam eve', 2.7, 0.9, { show: 1 }], ['spark-1 spark-2', 2.9, 1, { size: 0.36, y: -92 }],
    ['adam', 3.9, 0, { face: 1 }], ['eve', 4.1, 0, { face: -1 }], ['eve', 4.8, 0, { pose: 'waves' }], ['adam', 5.3, 0, { pose: 'waves' }], ['eve adam', 6.4, 0, { pose: 'stands' }], ['world', 6.7, 1.5, { zoom: 1 }],
  ] },
  // All that grows is food: for the two, and for every living creature.
  { verse: '1.1.30', lasts: 8.8, cues: [
    ['elephant-1/trunk', 0.2, 0.6, { turn: -92 }], ['tree/fruit-1', 0.95, 0, { show: 0 }], ['fruit', 0.95, 0, { up: 1 }], ['eve', 0.6, 0, { face: 1 }], ['eve', 1, 0, { pose: 'reaches' }], ['elephant-1/trunk', 1.2, 0.8, { turn: -66 }], ['elephant-1/trunk', 2.4, 0.6, { turn: 0 }],
    ['eve', 2.7, 0, { face: -1, pose: 'stands' }], ['fruit', 2.3, 0.5, { dx: -112, y: -104, z: 0.2 }], ['fruit/whole', 3, 0, { show: 0 }], ['fruit/l', 3, 0.35, { x: -24 }, 'pop'], ['fruit/r', 3, 0.35, { x: 24 }, 'pop'], ['fruit', 4.4, 0.5, { show: 0 }],
    // The lion is hungry too. The sheep has seen it.
    ['tuft-7', 0, 0, { up: 1 }], ['lion', 3.2, 0, { face: 1 }], ['lion', 3.6, 0.8, { dx: -66 }], ['sheep', 3.9, 0, { sways: 8 }], ['lamb', 3.9, 0.3, { dx: 92 }], ['lion', 4.7, 0.3, { turn: 9 }], ['tuft-7', 5, 0, { show: 0 }], ['lion', 5.1, 0.3, { turn: 0 }], ['straw', 5, 0, { up: 1 }], ['sheep', 5.4, 0.3, { sways: 0 }],
    ['sheep', 6, 0.3, { turn: -9, dx: 18 }], ['sheep', 6.5, 0.3, { turn: 0 }], ['lamb', 6.8, 0, { face: -1 }], ['lamb', 6.8, 0.6, { dx: -92, z: 0.126 }, 'even'], ['lamb', 6.8, 0.32, { y: -132 }, 'out'], ['lamb', 7.12, 0.28, { y: -56 }, 'fall'], ['lamb', 7.6, 0, { face: 1 }],
  ] },
  // «And see, it was very good.» There was evening, and there was morning.
  { verse: '1.1.31', lasts: 8.2, cues: [
    ['light', 0, 0.9, { show: 1, size: 0.72 }], ['air', 0.2, 1, { petals: 0.7 }], ['adam eve', 0.4, 0, { pose: 'waves' }], ['rabbit-1 rabbit-3', 0.2, 0.4, { up: 1 }, 'pop'], [`${LIFE.herd.filter((name) => !'lion lamb'.includes(name)).join(' ')} ${LIFE.hops.join(' ')} elephant-2`, 0.5, 0, { jumps: 5 }], [`${LIFE.herd.join(' ')} ${LIFE.hops.join(' ')} elephant-2`, 1.8, 0.2, { jumps: 0 }],
    ['elephant-1/trunk', 0.6, 0.4, { turn: -84 }, 'out'], ['elephant-1/trunk', 1.7, 0.5, { turn: 0 }], ['light', 2, 0.7, { show: 0 }], ['adam eve', 2.2, 0, { pose: 'stands' }], ...DAY.turns(2.1, 'noon', 'starry'), ...DAY.hangs(5),
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  WORLD.moves(of, time);
  for (const [i, name] of ['elephant-1', 'elephant-2'].entries()) {
    of(`${name}/ear`).wide = 0.8 + 0.2 * swing(time, 2.1, i);
    of(`${name}/tail`).turn += 14 * swing(time, 2.6, i);
    of(`${name}/trunk`).turn += 3 * swing(time, 1.5, i * 1.6);
  }
  of('giraffe/neck').turn += 2.6 * swing(time, 1.3);
  if (beat === FORTH) of('giraffe').face = since > 7 && since < 7.35 ? -1 : 1;
  HOPS_EARS(time, of);
  if (beat !== FORTH) of('snail/horns').turn += 6 * swing(time, 1.2);
  // What the trunk holds, and then the hand.
  if (beat === FOOD && since < 2.3) {
    const turn = ((-of('elephant-1/trunk').turn) * Math.PI) / 180;
    Object.assign(of('fruit'), { z: 0.29, dx: 198 - 110 - (50 * Math.cos(turn) + 93 * Math.sin(turn)), y: -108 + 93 * Math.cos(turn) - 50 * Math.sin(turn) });
  }
  // The light that made them glows in them.
  for (const [i, name] of ['spark-1', 'spark-2'].entries()) if (beat !== TWO || since > 4) of(name).size *= 1 + 0.12 * swing(time, 2.6, i * 0.7);
  if (beat >= FOOD) { of('straw').dx = of('lion').dx + 30; of('straw').turn = 10 * swing(time, 7); if (since > 5.2 && since < 8) of('lion').y -= 1.4 * Math.abs(swing(time, 7)); }
  for (const [name, [way, from]] of Object.entries(DAY_BIRDS)) {
    const on = time * 0.55 + from;
    const beatOf = swing(time, 11, from);
    Object.assign(of(name), { x: way * 250 * Math.sin(on), y: -516 + from * 18 + 14 * Math.sin(on * 2), face: way * (Math.cos(on) > 0 ? 1 : -1) });
    Object.assign(of(`${name}/wing-f`), { turn: 26 * beatOf, size: 0.86 + 0.14 * beatOf });
    Object.assign(of(`${name}/wing-b`), { turn: 24 * beatOf, size: 0.86 + 0.14 * beatOf });
  }
  if (beat === GOOD) of('lamb').y += since < 1.8 && since > 0.5 ? -14 * Math.abs(swing(time, 8)) : 0;
}

/** Their ears are never still. */
function HOPS_EARS(time, of) {
  LIFE.hops.forEach((name, i) => { if (i === 0) of(`${name}/ears`).turn += 10 * swing(time, 3.1, i) + (Math.sin(time * 1.7 + i) > 0.9 ? 14 : 0); });
}
