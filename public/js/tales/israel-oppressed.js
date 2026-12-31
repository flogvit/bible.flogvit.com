// Israel in Egypt, Exodus 1,8–22, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a count that will not go down. Each time the whip cracks they bend, and when
// they rise there are twice as many. So Pharaoh thinks of something worse.

import { thump } from '../walk-kit.js';

const [WALL, MORE, BITTER, RIVER] = [0, 1, 2, 3];
const LOOKS = ['slave', 'woman5', 'man3', 'young2', 'slave2', 'woman3', 'man6', 'girl2'];
/** Where they stand, the first of them in the middle: [to the side, how far away]. */
const PLACES = [[-26, 0.22], [34, 0.26], [-86, 0.28], [84, 0.33], [-56, 0.38], [6, 0.38], [-126, 0.36], [58, 0.44], [-20, 0.49], [116, 0.46], [-92, 0.48], [-160, 0.46], [156, 0.4], [96, 0.54], [-52, 0.56], [30, 0.56]];
const names = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => `slave-${from + i}`).join(' ');
const COURSES = [1, 2, 3, 4, 5, 6, 7].map((n) => `wall/c${n}`);

export const cast = {
  wall: { behind: true, sharp: 0.7, over: 0 }, clay: { over: 1 }, 'stack-1': { over: 8, shadow: 60 }, ...Object.fromEntries(PLACES.map((_, i) => { const who = LOOKS[i % 8]; return [`slave-${i + 1}`, i < 8 ? { is: { carries: `${who}.carry+stone`, bends: `${who}.bend`, stands: `${who}.stand` }, over: 3 + (i % 2), shadow: 28 } : { like: `slave-${i - 7}`, limbs: true, over: 3 + (i % 2), shadow: 28 }]; })),
  driver: { is: { stands: 'egyptian.point+whip', lifts: 'egyptian.raise+whip', fears: 'egyptian.heart' }, over: 9, shadow: 30 }, many: { is: 'pentecost/many', behind: true, over: 1, sharp: 0.8 }, lash: { over: 10, sharp: 0.7 },
  old: { is: { carries: 'old3.carry+stone', falls: 'old3.kneelsad', stands: 'old3.stand' }, over: 7, shadow: 30 }, child: { is: { comes: 'child3.childrun', lifts: 'child3.childup' }, over: 8, shadow: 24 }, block: { is: 'jacob-ladder/pillow', over: 7 },
  nile: { is: 'joseph-pharaoh-dreams/nile', behind: true, over: 0, sharp: 0.7 }, ripple: { is: 'moses-birth/ripple', over: 2, sharp: 0.6, travels: 30 }, 'reed-1': { is: 'moses-birth/sedge-1', over: 9 }, ...Object.fromEntries([2, 3, 4, 5].map((n) => [`reed-${n}`, { like: 'reed-1', over: n % 2 ? 9 : 1 }])),
  mother: { is: { hides: 'jokebed.hold+baby', turns: 'jokebed.back' }, over: 5, shadow: 30 }, ...Object.fromEntries([1, 2, 3].map((n) => [`guard-${n}`, n === 1 ? { is: { walks: 'egyptian2.staff+torch', looks: 'egyptian2.raise+torch' }, over: 3, shadow: 30, lit: true } : { like: 'guard-1', limbs: true, over: 3, shadow: 30, lit: true }])), cradle: { is: 'abraham-covenant/cradle-1', over: 6 },
};

export const first = {
  wall: { z: 0.86 }, ...Object.fromEntries(COURSES.map((name) => [name, { show: 0, y: -26 }])), clay: { dx: -86, z: 0.17 }, 'stack-1': { dx: 104, z: 0.17, size: 0.8 }, ...Object.fromEntries(PLACES.map(([dx, z], i) => [`slave-${i + 1}`, { dx, z, face: i % 3 === 1 ? -1 : 1, pose: 'carries' }])),
  driver: { dx: 128, z: 0.13, face: -1, pose: 'stands' }, many: { z: 1.02, wide: 1.16, show: 0 }, 'many/fire-1': { show: 0 }, 'many/fire-2': { show: 0 }, 'many/fire-3': { show: 0 }, lash: { dx: 30, y: -30, z: 0.1, show: 0, size: 0.9 }, old: { dx: -140, z: 0.2, pose: 'carries' }, child: { dx: 190, z: 0.16, face: -1, pose: 'comes' }, block: { dx: 18, z: 0.18, size: 0.7, show: 0 },
  nile: { z: 1 }, ripple: { z: 0.34, y: 6 }, 'reed-1': { dx: -96, z: 0.12, size: 1.1 }, 'reed-2': { dx: 44, z: 0.26, size: 1 }, 'reed-3': { dx: 22, z: 0.12, size: 1, face: -1 }, 'reed-4': { dx: -130, z: 0.28, size: 0.9, face: -1 }, 'reed-5': { dx: 128, z: 0.13, size: 1.15 }, mother: { dx: -40, z: 0.18, pose: 'hides', y: 14 },
  ...Object.fromEntries([1, 2, 3].map((n) => [`guard-${n}`, { dx: 230 + n * 62, z: 0.52, face: -1, pose: 'walks', size: 0.96 }])), cradle: { dx: 260, z: 0.32, y: 2, size: 0.8 }, 'cradle/star': { show: 0 }, 'cradle/child': { show: 0 }, world: { far: 0 }, sky: { is: 'gold' },
};

/** The whip cracks: they bend, and when they rise there are more of them. */
const crack = (at, from, to) => [
  ['driver', at - 0.35, 0, { pose: 'lifts' }], ['driver', at, 0, { pose: 'stands' }], ...thump(at, 5), [names(1, from), at + 0.05, 0, { pose: 'bends' }], [names(1, from), at + 0.9, 0, { pose: 'stands' }], [names(from + 1, to), at + 0.9, 0, { up: 1, pose: 'stands' }], [names(from + 1, to), at + 0.9, 0.3, { size: 1 }, 'pop', 0.03],
];

export const beats = [
  // They set taskmasters over them, and they built store cities for Pharaoh.
  { verse: '2.1.11', lasts: 8, cues: [
    ['wall', 0, 0, { up: 1 }], ['clay stack-1', 0.2, 0.4, { up: 1 }, 'pop', 0.1], ['driver', 0.4, 0.4, { up: 1 }, 'pop'], [names(1, 2), 0.5, 0.4, { up: 1 }, 'pop', 0.2], ...COURSES.slice(0, 4).flatMap((name, i) => [[name, 1 + i * 1.5, 0, { show: 1 }], [name, 1 + i * 1.5, 0.3, { y: 0 }, 'fall'], ...thump(1.3 + i * 1.5, 2)]),
    ['slave-1', 1.6, 1.4, { dx: 40 }, 'even'], ['slave-2', 1.6, 1.4, { dx: -40 }, 'even'], ['slave-1', 3.2, 0, { face: -1 }], ['slave-2', 3.2, 0, { face: 1 }], ['slave-1', 3.2, 1.4, { dx: -26 }, 'even'], ['slave-2', 3.2, 1.4, { dx: 34 }, 'even'], ['slave-1', 4.8, 0, { face: 1 }], ['slave-2', 4.8, 0, { face: -1 }], ['slave-1', 4.8, 1.2, { dx: 10 }, 'even'], ['slave-1', 6.2, 1.2, { dx: -26 }, 'even'], ['sky', 2, 2, 'red'],
  ] },
  // But the more they were pressed down, the more they became.
  { verse: '2.1.12', lasts: 11, cues: [
    ...crack(0.8, 2, 4), ...crack(2.7, 4, 8), ...crack(4.6, 8, 16), ['driver', 6, 0, { pose: 'lifts' }], ['many', 6, 0, { up: 1 }], ['many', 6, 1.4, { show: 1 }], [names(1, 16), 6.2, 0, { pose: 'carries' }], [names(1, 16), 6.2, 0, { jumps: 2 }], ['driver', 7, 0, { face: 1 }], ['driver', 7.5, 0, { face: -1 }], ['driver', 7.9, 0, { pose: 'fears' }], ['driver', 8.2, 1.2, { dx: 150 }], ['driver', 8.2, 1.6, { sways: 7 }], [names(1, 16), 9.6, 0.3, { jumps: 0 }],
  ] },
  // They made their lives bitter with hard work in clay and brick.
  { verse: '2.1.14', lasts: 10.4, cues: [
    ['many', 0, 0.6, { show: 0 }], [names(9, 16), 0, 0.4, { up: 0 }], ['driver', 0, 0.4, { up: 0, sways: 0 }], [names(1, 4), 0.2, 0.4, { up: 0 }], ['sky', 0.2, 1.2, 'night'], ['world', 0.2, 1.2, { night: 0.3 }], ...COURSES.slice(4).flatMap((name, i) => [[name, 0.6 + i * 0.9, 0, { show: 1 }], [name, 0.6 + i * 0.9, 0.3, { y: 0 }, 'fall']]), ['old', 0.6, 0, { up: 1 }], ['old', 0.6, 2.6, { dx: -26 }, 'even'], ['old', 0.6, 2.6, { sways: 4 }],
    ['old', 3.2, 0, { pose: 'falls', sways: 0 }], ['block', 3.2, 0, { up: 1, show: 1, y: -60 }], ['block', 3.2, 0.3, { y: 0 }, 'fall'], ...thump(3.5, 4), [names(5, 8), 3.6, 0, { pose: 'stands' }], ['lash', 4, 0, { up: 1 }], ['lash', 4, 0.9, { show: 1 }], ['lash', 4.6, 1.8, { turn: -8 }], ['child', 5, 0, { up: 1 }], ['child', 5, 0.9, { dx: 58 }, 'even'], ['child', 5.9, 0, { pose: 'lifts' }], ['block', 6.4, 0.6, { y: -46 }], ['old', 6.6, 0, { pose: 'stands' }], ['block', 7, 0.5, { dx: 12, y: -64 }], ['lash', 6.8, 1.2, { show: 0 }],
    ['old child block', 7.8, 2.4, { dx: 120 }, 'even'],
  ] },
  // Then Pharaoh commanded all his people: «Every son that is born you shall throw into the Nile.»
  { verse: '2.1.22', lasts: 11.6, cues: [
    [`wall clay stack-1 old child block ${names(5, 8)}`, 0, 0.5, { up: 0 }], ['nile ripple', 0.1, 0.5, { up: 1 }], ['reed-1 reed-2 reed-3 reed-4 reed-5', 0.2, 0.5, { up: 1 }, 'pop', 0.06], ['mother', 0.4, 0.4, { up: 1 }], ['world', 0, 0.8, { night: 0.42 }], ['guard-1 guard-2 guard-3', 1, 0, { up: 1 }], ...[1, 2, 3].map((n) => [`guard-${n}`, 1, 7, { dx: -420 + n * 62 }, 'even']),
    ['guard-1 guard-2 guard-3', 7.2, 0.8, { show: 0 }, 'smooth', 0.2], ['mother', 3, 0, { pose: 'turns' }], ['mother', 3, 0.5, { y: 34 }], ['guard-2', 4.2, 0, { pose: 'looks' }], ['guard-2', 5, 0, { pose: 'walks' }], ['mother', 7.4, 0, { pose: 'hides' }], ['mother', 7.4, 0.6, { y: 14 }], ['cradle', 4.4, 0, { up: 1 }], ['cradle', 4.4, 7, { dx: -120 }, 'even'], ['world', 8.4, 0, { at: 'mother', up: 60 }], ['world', 8.5, 2.6, { zoom: 1.3 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  for (const n of [1, 2, 3, 4, 5]) of(`reed-${n}`).turn = 1.6 * swing(time, 1.1, n);
  of('cradle').turn = 4 * swing(time, 1.5); of('cradle').y += 2.4 * swing(time, 1.9);
  of('ripple').dx = 16 * swing(time, 0.5);
}
