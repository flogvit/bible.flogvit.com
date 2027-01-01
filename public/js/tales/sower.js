// The sower, Mark 4,3–20, Matthew 13,3–23 and Luke 8,5–15 (docs/claude/vandring.md). What goes through it is the
// seed: it is the same four times, and the ground is cut open so that the roots are seen. The last handful is for the reader.
import { toss } from '../walk-kit.js';

const [GOES, PATH, ROCK, THORNS, DEEP, YOURS] = [0, 1, 2, 3, 4, 5];
const OWN = ['own-1', 'own-2', 'own-3'];
const SEEDS = [1, 2, 3, 4, 5, 6].map((n) => `seed-${n}`);
const many = (name, n) => Array.from({ length: n }, (_, i) => `${name}-${i + 1}`);
const [QUICK, WEAK, VINES, YIELDS, ROWS, BIRDS] = [many('quick', 3), many('weak', 3), many('bramble', 5), many('yield', 3), many('row', 4), many('bird', 3)];
const like = (names, more) => Object.fromEntries(names.map((name, i) => [name, i ? { like: names[0], limbs: true, ...more } : more]));
/** Where the seed falls in each of the grounds, and how high the ground is. */
const [SPOTS, TOP] = [[-92, 4, 86], -98];

export const beside = { story: 'lignelsen-om-samannen', verse: '41.4.8 40.13.8 42.8.8', sky: 'morning', land: 'field' };

export const cast = {
  groves: { is: 'prodigal-son/groves', behind: true, sharp: 0.5 }, furrows: { behind: true, over: 1, sharp: 0.6, travels: 90 }, tree: { is: 'olivetree@80,110*1.5', behind: true, over: 2 },
  farmer: { is: { walks: 'farmer.walk+seedbag', throws: 'farmer.reach', stands: 'farmer.stand' }, over: 2, shadow: 30 },
  path: { over: 3 }, shallow: { over: 3 }, thorny: { over: 3 }, deep: { over: 3 }, ...like(SEEDS, { over: 9 }), ...Object.fromEntries(BIRDS.map((name) => [name, { is: 'day-5/bird-1', over: 8 }])),
  ...like(QUICK, { over: 6 }), ...like(WEAK, { over: 6 }), ...like(VINES, { over: 7 }), ...Object.fromEntries(YIELDS.map((name) => [name, { over: 6 }])), sun: { is: 'joseph-sold/sun', behind: true, lit: true, sharp: 0.6 },
  ...Object.fromEntries(ROWS.map((name) => [name, { is: 'ruth/wheat', behind: true, over: 2, sharp: 0.7 }])), one: { is: { stands: 'woman.stand', takes: 'woman.hold+sheaf' }, over: 3, shadow: 30 }, two: { is: { stands: 'child.stand', glad: 'child.raise' }, over: 4, shadow: 24 }, three: { is: { stands: 'old.stand', takes: 'old.hold+sheaf' }, over: 3, shadow: 30 },
  ...Object.fromEntries(OWN.map((name) => [name, { like: 'seed-1', over: 14, sharp: 2 }])), mould: { over: 12 }, green: { like: 'quick-1', limbs: true, over: 13, sharp: 1.5 },
};

export const first = {
  groves: { z: 1.3 }, furrows: { z: 0.5 }, tree: { dx: 92, z: 0.72 }, farmer: { dx: -250, z: 0.26, pose: 'walks' }, ...Object.fromEntries(['path', 'shallow', 'thorny', 'deep'].map((name) => [name, { dx: 380, z: 0.02 }])),
  ...Object.fromEntries(SEEDS.map((name) => [name, { z: 0.05 }])), ...Object.fromEntries(BIRDS.map((name, i) => [name, { dx: 44 + i * 38, y: -206 + (i % 2) * 24, z: 0.66, size: 0.6 }])),
  ...Object.fromEntries([...QUICK, ...WEAK].map((name, i) => [name, { dx: SPOTS[i % 3], y: TOP, z: 0.025, size: 0.1 }])), ...Object.fromEntries([...QUICK, ...WEAK].map((name) => [`${name}/dry`, { show: 0 }])),
  ...Object.fromEntries(VINES.map((name, i) => [name, { dx: [-118, -66, -20, 34, 108][i], y: TOP + 4, z: 0.024, size: 0.1, face: i % 2 ? -1 : 1 }])),
  ...Object.fromEntries(YIELDS.map((name, i) => [name, { dx: SPOTS[i], y: TOP, z: 0.025 }])), ...Object.fromEntries(YIELDS.flatMap((name) => ['root', 'stem', 'ear'].map((limb) => [`${name}/${limb}`, { size: 0.05, show: 0 }]))),
  sun: { dx: 70, y: -40, z: 2.2, size: 1.5 }, ...Object.fromEntries(ROWS.map((name, i) => [name, { z: [0.16, 0.34, 0.5, 0.78][i], dx: i * 23, size: 1.15 }])),
  one: { dx: -66, z: 0.34 }, two: { dx: -112, z: 0.16, size: 0.76 }, three: { dx: 130, z: 0.36 }, ...Object.fromEntries(OWN.map((name) => [name, { z: 0.2, size: 1 }])), mould: { z: -0.02, y: 0 }, green: { dx: -4, z: -0.03, y: -18, size: 0.1 }, 'green/dry': { show: 0 }, 'green/root': { show: 0 },
  world: { far: 0 }, air: {}, sky: { is: 'morning' },
};

/** A handful, from where he is to the three places. */
const handful = (at, from, which = [0, 1, 2], down = TOP) => which.flatMap((i) => toss(SEEDS[i], at + i * 0.12, [from + 34, -118], [SPOTS[i], down]));
/** One ground goes, and the next one comes. */
const turns = (gone, next) => [...(gone ? [[gone, 0, 0.7, { dx: -400 }], [gone, 0.72, 0, { up: 0 }]] : []), [next, 0, 0, { up: 1, dx: 400 }], [next, 0, 0.7, { dx: 0 }]];
/** He walks on behind it, and throws. */
const walks = (at, to) => [['farmer', at, 0, { pose: 'walks' }], ['farmer', at, 1.1, { dx: to }, 'even'], ['farmer', at + 1.1, 0, { pose: 'throws' }], ['farmer', at + 1.1, 0.16, { turn: 8 }], ['farmer', at + 1.3, 0.3, { turn: 0 }]];
const grows = (names, at, over = 1.1) => names.flatMap((name, i) => [[name, at + i * 0.16, 0, { up: 1 }], [name, at + i * 0.16, over, { size: 1 }, 'out'], [SEEDS[i], at + i * 0.16, 0.2, { show: 0 }]]);
/** It turns brown, and bends down. */
const dies = (names, at) => names.flatMap((name, i) => [[`${name}/stem`, at + i * 0.2, 0.9, { show: 0 }], [`${name}/dry`, at + i * 0.2, 0.9, { show: 1 }], [`${name}/stem ${name}/dry`, at + i * 0.2, 1.5, { turn: i % 2 ? 74 : -78 }]]);

export const beats = [
  // «Listen! A sower went out to sow.»
  { verse: '41.4.3 40.13.3 42.8.5', lasts: 7, cues: [
    ['groves furrows', 0, 0.5, { up: 1 }], ['tree', 0.2, 0.45, { up: 1 }, 'pop'], [BIRDS.join(' '), 0.7, 0.3, { up: 1 }, 'pop', 0.12], ['farmer', 0.4, 0, { up: 1 }],
    ['farmer', 0.4, 1.7, { dx: -90 }, 'even'], ['farmer', 2.1, 0, { pose: 'throws' }], ...[0, 1, 2].flatMap((i) => toss(SEEDS[i], 2.15 + i * 0.1, [-58, -84], [-30 + i * 34, 2 - i * 6])), ...walks(3, -10), ...[3, 4, 5].flatMap((i) => toss(SEEDS[i], 4.15 + (i - 3) * 0.1, [24, -84], [44 + (i - 3) * 32, 2 - (i - 3) * 6])), ['farmer', 5, 0, { pose: 'walks' }], ['farmer', 5, 1.9, { dx: 240, x: 60 }, 'even'],
    [SEEDS.join(' '), 6.2, 0.4, { show: 0 }],
  ] },
  // Some fell along the road, and the birds came and ate it up.
  { verse: '41.4.4 40.13.4 42.8.5', lasts: 7.4, cues: [
    ...turns(null, 'path'), ['farmer', 0, 0, { dx: -230, x: 0 }], ...walks(0.3, -96), ...handful(1.5, -96), ...SEEDS.slice(0, 3).flatMap((name, i) => [[name, 2.3 + i * 0.12, 0.12, { y: TOP - 12 }, 'out'], [name, 2.42 + i * 0.12, 0.14, { y: TOP }, 'fall']]), ['farmer', 2.6, 0, { pose: 'walks' }], ['farmer', 2.6, 2.8, { dx: 240, x: 150 }, 'even'],
    ...BIRDS.flatMap((name, i) => [[name, 2.9 + i * 0.3, 1, { dx: SPOTS[2 - i] - 10, y: TOP - 2, z: 0.05, size: 0.9 }], [SEEDS[2 - i], 4.3 + i * 0.3, 0, { show: 0 }], [name, 4.6 + i * 0.25, 1.5, { dx: 250 - i * 190, y: -470, z: 0.3 }], [name, 6.3 + i * 0.2, 0, { up: 0 }]]),
  ] },
  // Some fell on rocky ground. When the sun rose it was scorched, and since it had no root it withered.
  { verse: '41.4.6 40.13.6 42.8.6', lasts: 9.2, cues: [
    ...turns('path', 'shallow'), ['farmer', 0, 0, { dx: -230, x: 0 }], ...walks(0.3, -96), ...handful(1.5, -96), ['farmer', 2.6, 0, { pose: 'walks' }], ['farmer', 2.6, 2.8, { dx: 240, x: 150 }, 'even'], ...grows(QUICK, 2.5, 1),
    ['sun', 3.6, 0, { up: 1, y: 30 }], ['sun', 3.6, 2.4, { y: -300, size: 3 }], ['sky', 3.2, 1.8, 'thirdday'], ...dies(QUICK, 6), ['world', 5.4, 0, { at: 'quick-2', up: 30 }], ['world', 5.4, 1.6, { zoom: 1.25 }], ['world', 8.3, 0.8, { zoom: 1 }],
  ] },
  // Some fell among thorns, and the thorns grew up and choked it.
  { verse: '41.4.7 40.13.7 42.8.7', lasts: 8.4, cues: [
    ...turns('shallow', 'thorny'), [QUICK.join(' '), 0, 0.7, { dx: -420 }], [QUICK.join(' '), 0.72, 0, { up: 0 }], ['sun', 0.2, 1, { y: 40 }], ['sun', 1.3, 0, { up: 0 }], ['sky', 0.2, 1.6, 'day'], ['farmer', 0, 0, { dx: -230, x: 0 }], ...walks(0.3, -96), ...handful(1.5, -96), ['farmer', 2.6, 0, { pose: 'walks' }], ['farmer', 2.6, 2.8, { dx: 240, x: 150 }, 'even'], ...grows(WEAK, 2.5),
    ...VINES.flatMap((name, i) => [[name, 3 + i * 0.2, 0, { up: 1 }], [name, 3 + i * 0.2, 3, { size: 1.02 + (i % 2) * 0.16 }]]), ['sky', 3.6, 2, 'fog'], ...dies(WEAK, 5.4), [WEAK.join(' '), 5.4, 1.6, { size: 0.72 }], ...VINES.map((name, i) => [name, 5, 1.6, { dx: [-100, -76, -8, 16, 92][i] }]),
  ] },
  // And other seed fell into good soil and gave a crop: thirty, sixty and a hundred times as much.
  { verse: '41.4.8 40.13.8 42.8.8', lasts: 11, cues: [
    ...turns('thorny', 'deep'), [[...WEAK, ...VINES].join(' '), 0, 0.7, { dx: -420 }], [[...WEAK, ...VINES].join(' '), 0.72, 0, { up: 0 }], ['farmer', 0, 0, { dx: -230, x: 0 }], ...walks(0.3, -96), ...handful(1.5, -96), ...SEEDS.slice(0, 3).flatMap((name, i) => [[name, 2.3 + i * 0.12, 0.5, { y: TOP + 26 }], [name, 2.7 + i * 0.12, 0.3, { show: 0 }]]), ['farmer', 2.6, 0, { pose: 'walks' }], ['farmer', 2.6, 2.8, { dx: 240, x: 150 }, 'even'],
    ['sky', 2.4, 1, 'storm'], ['air', 2.6, 0.6, { rain: 0.75 }], ['air', 4.4, 0.8, { rain: 0 }], ['sky', 4.5, 1.8, 'gold'], ...YIELDS.flatMap((name, i) => [[name, 2.8, 0, { up: 1 }], [`${name}/root`, 2.9 + i * 0.2, 0, { show: 1 }], [`${name}/root`, 2.9 + i * 0.2, 2, { size: 1 }], [`${name}/stem`, 4.4 + i * 0.3, 0, { show: 1 }], [`${name}/stem`, 4.4 + i * 0.3, 1.7, { size: 1 }, 'out'], [`${name}/ear`, 5.9 + i * 0.5, 0, { show: 1 }], [`${name}/ear`, 5.9 + i * 0.5, 0.7, { size: 1 }, 'pop']]),
    [ROWS.toReversed().join(' '), 7.8, 0.7, { up: 1 }, 'pop', 0.25],
  ] },
  // They hear the word and receive it. And then a handful for the one who listens.
  { verse: '41.4.20 40.13.23 42.8.15', lasts: 11, cues: [
    ['deep', 0.1, 0.8, { y: 130 }], [YIELDS.join(' '), 0.1, 0.8, { y: TOP + 130 }], [['deep', ...YIELDS].join(' '), 0.9, 0, { up: 0 }], ['one', 0.8, 0.4, { up: 1 }, 'pop'], ['three', 1.1, 0.4, { up: 1 }, 'pop'], ['two', 1.4, 0.4, { up: 1 }, 'pop'], ['one', 2.2, 0, { pose: 'takes' }], ['three', 2.6, 0, { pose: 'takes' }], ['two', 3, 0, { pose: 'glad' }], ['two', 3, 0.2, { y: -14 }, 'out'], ['two', 3.2, 0.2, { y: 0 }, 'fall'], ['sky', 0.4, 2, 'sunrise'],
    ['farmer', 0, 0, { dx: 250, x: 60, face: -1, z: 0.28 }], ['farmer', 2.6, 0, { pose: 'walks' }], ['farmer', 2.6, 1.9, { dx: 70, x: 0 }, 'even'], ['farmer', 4.5, 0, { pose: 'stands' }], ['mould', 4.4, 0.5, { up: 1 }], ['two', 4.6, 0, { pose: 'stands' }], ['farmer', 5.6, 0, { pose: 'throws' }],
    ...OWN.flatMap((name, i) => [[name, 5.7 + i * 0.1, 0, { up: 1, dx: 40, y: -96 }], [name, 5.7 + i * 0.1, 1, { dx: [-96, -4, 96][i], z: -0.03, size: 2.3 }, 'even'], [name, 5.7 + i * 0.1, 0.4, { y: -150 }, 'out'], [name, 6.1 + i * 0.1, 0.6, { y: -6 }, 'fall'], [name, 7.1 + i * 0.1, 0.6, { y: 12, show: 0 }]]),
    ['farmer', 6.9, 0, { pose: 'stands' }], ['green', 8, 0, { up: 1 }], ['green', 8, 1.6, { size: 1.7 }, 'out'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  for (const [i, name] of BIRDS.entries()) {
    const flies = beat === PATH && since > 2.9 + i * 0.3 && !(since > 3.95 + i * 0.3 && since < 4.6 + i * 0.25);
    for (const limb of ['wing-b', 'wing-f']) of(`${name}/${limb}`).turn += flies ? 34 * swing(time, 17, i) : 0;
    if (beat === PATH && since > 3.95 + i * 0.3 && since < 4.6 + i * 0.25) of(name).turn += 16 * Math.abs(swing(time, 9, i));
  }
  for (const [i, name] of ROWS.entries()) of(name).turn += 0.5 * swing(time, 1.1, i);
  if (beat >= DEEP) for (const [i, name] of YIELDS.entries()) { of(`${name}/stem`).turn += 2 * swing(time, 1.3, i); of(`${name}/ear`).turn += 4 * swing(time, 1.3, i); }
  if (beat === ROCK && since > 2.5) for (const [i, name] of QUICK.entries()) of(name).turn += 2 * swing(time, 2, i);
  if (beat === YOURS) of('green').turn += 3 * swing(time, 1.6);
  if (beat === GOES || beat === THORNS) of('tree').turn += 0.6 * swing(time, 1);
}
