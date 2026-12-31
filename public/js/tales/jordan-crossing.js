// Over the Jordan, Joshua 3–4, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is twelve stones. They lie at the bottom of a river in flood, and in the evening they
// stand on dry land, so that somebody small can ask about them.

import { thump } from '../walk-kit.js';

const STONES = 4;
/** Those who go over: [look, pose, to the side, when]. */
const PEOPLE = [['woman3', 'hold+baby', -96, 0.2], ['man5', 'staff+staff', 92, 0.5], ['child2', 'childrun', -56, 0.9], ['old3', 'staff+staff', -124, 1.2], ['woman6', 'headload+basket', 124, 1.5], ['girl2', 'walk', 66, 1.8], ['shepherd', 'staff+crook', -84, 2.2], ['man7', 'carry+sack', 100, 2.5]];
const people = PEOPLE.map((_, i) => `one-${i + 1}`).join(' ');
/** One man from each tribe. */
const TWELVE = ['man', 'man2', 'man3', 'man4', 'young2', 'man6', 'man8', 'man9'];
const men = Array.from({ length: 12 }, (_, i) => `man-${i + 1}`);
const PILE = Array.from({ length: 12 }, (_, i) => `stones/s${i + 1}`);

export const cast = {
  bed: { behind: true, over: 0, sharp: 0.7 }, flow: { behind: true, over: 1, sharp: 0.7 }, heap: { behind: true, over: 0, sharp: 0.7 }, ark: { is: { walks: 'arkcovenant@80,92*.8 priest2.walk@34 priest.walk@126', stands: 'arkcovenant@80,92*.8 priest2.stand@34 priest.stand@126' }, over: 5, shadow: 110 }, joshua: { is: { points: 'josva.point', looks: 'josva.back', stands: 'josva.stand', kneels: 'josva.kneel' }, over: 6, shadow: 30 },
  ...Object.fromEntries(PEOPLE.map(([look, pose], i) => [`one-${i + 1}`, { is: { waits: look === 'child2' ? 'child2.child' : `${look}.back`, walks: `${look}.${pose}`, glad: look === 'child2' ? 'child2.childup' : `${look}.raise` }, over: 4 + (i % 2), shadow: 28 }])), ...Object.fromEntries(men.map((name, i) => [name, i < 8 ? { is: { bends: `${TWELVE[i]}.bend`, carries: `${TWELVE[i]}.carry+stone` }, over: 6 + (i % 2), shadow: 28 } : { like: `man-${i - 7}`, limbs: true, over: 6 + (i % 2), shadow: 28 }])),
  stones: { over: 4, shadow: 90 }, child: { is: { asks: 'child2.childup', looks: 'child2.child' }, over: 7, shadow: 22 }, father: { is: { stands: 'man5.stand', tells: 'man5.kneel' }, over: 7, shadow: 30 }, tells: { over: 9 }, 'splash-1': { is: 'red-sea/splash-1', over: 3 },
};

export const first = {
  bed: { z: 0.86 }, flow: { z: 0.86, y: 2 }, heap: { dx: -230, z: 1.7, size: 0.1 }, ark: { dx: -330, z: 0.15, size: 0.84, pose: 'walks' }, joshua: { dx: 104, z: 0.14, face: -1, pose: 'points' }, ...Object.fromEntries(PEOPLE.map(([, , dx], i) => [`one-${i + 1}`, { dx: dx * 1.1, z: 0.1 + (i % 3) * 0.02, pose: 'waits' }])),
  ...Object.fromEntries(men.map((name, i) => [name, { dx: -165 + i * 30, z: 0.42 + (i % 3) * 0.07, size: 0.96, pose: 'bends' }])), stones: { dx: 0, z: 0.3 }, ...Object.fromEntries(PILE.map((name) => [name, { show: 0, y: -240 }])), child: { dx: 76, z: 0.17, face: -1, pose: 'looks' }, father: { dx: 122, z: 0.2, face: -1, pose: 'stands' }, tells: { dx: 60, y: -104, z: 0.18, size: 0.1 }, 'splash-1': { dx: -40, z: 0.5, size: 0.1, show: 0 }, world: { far: 0 }, sky: { is: 'morning' },
};

export const beats = [
  // The Jordan overflows all its banks at the time of harvest. The feet of the priests touched the edge of the water.
  { verse: '6.3.15', lasts: 8.8, cues: [
    ['bed flow', 0, 0.4, { up: 1 }], [people, 0.2, 0.4, { up: 1 }, 'pop', 0.04], ['joshua', 0.4, 0.4, { up: 1 }], ['world', 0.4, 1, { shake: 1.4 }], ['ark', 2, 0, { up: 1 }], ['ark', 2, 3, { dx: -6 }, 'even'], ['joshua', 3, 0, { pose: 'looks', face: 1 }], ['ark', 5, 2.4, { z: 0.25 }, 'even'], ['ark', 7.4, 0, { pose: 'stands' }],
  ] },
  // The water that came down from above stood still, and rose up like a wall, far away.
  { verse: '6.3.16', lasts: 8.4, cues: [
    ['world', 0.2, 0.3, { shake: 5 }], ['flow/up', 0.4, 2, { x: -1960 }, 'fall'], ['flow/down', 0.4, 2.4, { x: 1960 }, 'fall'], ['heap', 0.6, 0, { up: 1 }], ['heap', 0.6, 2.8, { size: 1.5 }, 'out'], ['world', 2.6, 0.8, { shake: 0 }], [people, 2.4, 0, { pose: 'glad' }], ['sky', 1.6, 2, 'gold'], ['ark', 4, 0, { pose: 'walks' }], ['ark', 4, 2.6, { z: 0.52, dx: 0 }, 'even'], ['ark', 6.6, 0, { pose: 'stands' }], [people, 6.8, 0, { pose: 'waits' }],
  ] },
  // «Take up twelve stones from the middle of the Jordan, from the place where the priests' feet stand firm.»
  { verse: '6.4.3', lasts: 11.4, cues: [
    [people, 0, 0, { pose: 'walks' }], ['joshua', 0.4, 0, { pose: 'looks' }], ...PEOPLE.flatMap(([, , dx, at], i) => [[`one-${i + 1}`, at, 3.6, { z: 0.98, dx: dx * 1.5 }, 'even'], [`one-${i + 1}`, at + 3.6, 0.3, { show: 0 }]]), ['joshua', 2.4, 3, { z: 0.96, dx: 60 }, 'even'], ['joshua', 5.4, 0.3, { show: 0 }],
    [men.join(' '), 5.2, 0.3, { up: 1 }, 'pop', 0.06], [men.join(' '), 7, 0, { pose: 'carries' }, 'smooth', 0.08], ...men.map((name, i) => [name, 7.8 + i * 0.06, 2.8, { z: 0.98, dx: (-165 + i * 30) * 1.3 }, 'even']), [men.join(' '), 10.6, 0.3, { show: 0 }],
  ] },
  // When their feet stood on dry land, the water of the Jordan came back to its place.
  { verse: '6.4.18', lasts: 5.6, cues: [
    ['ark', 0, 0, { pose: 'walks' }], ['ark', 0, 1.8, { z: 0.98, size: 0.8 }, 'even'], ['heap', 1.6, 0.8, { size: 0.1 }, 'fall'], ['flow/up', 1.8, 1.1, { x: 0 }, 'fall'], ['flow/down', 2, 0.9, { x: 0 }, 'fall'], ...thump(2.8, 8), ['splash-1', 2.7, 0, { up: 1, show: 1 }], ['splash-1', 2.7, 0.4, { size: 1.1 }, 'out'], ['splash-1', 3.2, 0.7, { show: 0 }], ['heap', 2.6, 0.2, { up: 0 }], ['sky', 3, 2, 'dusk'],
  ] },
  // «When your children ask one day: What do these stones mean?»
  { verse: '6.4.21', lasts: 10, cues: [
    ['ark', 0, 0.4, { up: 0 }], ['bed', 0, 0, { up: 0 }], ['flow', 0, 1.2, { z: 1.5, wide: 1.6 }], ['stones', 0.4, 0, { up: 1 }], ...PILE.flatMap((name, i) => [[name, 0.5 + i * 0.26, 0, { show: 1 }], [name, 0.5 + i * 0.26, 0.3, { y: 0 }, 'fall']]), ...[1, 2.1, 3.2].flatMap((at) => thump(at, 2)), ['father child', 3.8, 0.4, { up: 1 }, 'pop', 0.1], ['child', 4.6, 0, { pose: 'asks' }], ['father', 5.4, 0, { pose: 'tells' }], ['tells', 5.8, 0, { up: 1 }], ['tells', 5.8, 0.35, { size: 1 }, 'pop'], ['child', 7, 0, { pose: 'looks' }], ['sky', 6, 2, 'evening'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('flow').dx = 26 * swing(time, 1.6); of('flow').y += 3 * swing(time, 2.9);
  of('heap').wide = 1 + 0.04 * swing(time, 3); of('heap').y = 4 * swing(time, 2.1);
  if (beat === STONES) of('tells').y += 2 * swing(time, 1.7);
}
