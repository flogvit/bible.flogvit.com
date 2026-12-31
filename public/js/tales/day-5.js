// The fifth day, Genesis 1,20–23, as it is told at its stop on the walk (docs/claude/vandring.md).
// It is a moment. The sea is empty, and so is the sky. First there is one fish, which looks for the others,
// and one bird. Then both are full, and in the end they meet in the middle: what swims jumps up, and what flies dives.

import { days } from '../walk-kit.js';

const DAY = days(5);
const [ONE, ALL] = [0, 1];
/** How high the surface is, and how far off the water stands. */
const TOP = -222;
const Z = 0.3;
/** The shoal: where each has its place in it. It turns as one. */
const PLACES = [[0, 0], [-30, -17], [-27, 19], [-60, -4], [-58, -34], [-56, 36], [-90, -22], [-88, 16], [-118, -2], [-116, -38], [-112, 40], [-146, 14], [-148, -20]];
const SHOAL = PLACES.map((_, i) => `sprat-${i + 1}`);
/** Birds: which colour, when they come, from where, and the way they go round: how far out, how high, how fast. */
const BIRDS = [['bird-1', 1.5, 1, 150, -446, 0.62, 0.9], ['bird-2', 2.9, -1, 130, -296, 0.7, 0.8], ['bird-3', 3.4, 1, 210, -410, 0.52, 0.9], ['bird-4', 3.8, -1, 260, -492, 0.46, 1], ['bird-5', 4.2, 1, 330, -300, 0.42, 0.85], ['bird-6', 4.5, -1, 380, -430, 0.4, 0.95]];
/** Those that jump: which, when, from where to where, and how high. */
const JUMPS = [['flier', 3.7, -150, 60, 170], ['flier-2', 4, -190, 10, 130], ['flier-3', 4.25, 210, 80, 150]];

const fish = (more) => ({ over: 6, ...more });

export const cast = {
  ...DAY.cast, sea: { behind: true, sharp: 0.6, travels: 120 }, surface: { behind: true, over: 14, sharp: 0.7, travels: 120 }, 'reef-1': { behind: true, over: 3 }, 'reef-2': { like: 'reef-1', behind: true, over: 3 },
  'fish-1': fish({ sharp: 1.3 }), 'fish-2': fish(), 'fish-3': fish(), 'fish-4': fish({ like: 'fish-1', limbs: true, sharp: 1.3 }), 'fish-5': fish({ like: 'fish-2', limbs: true }), 'fish-6': fish({ like: 'fish-3', limbs: true }), 'fish-7': fish({ like: 'fish-2', limbs: true }), 'fish-8': fish({ like: 'fish-3', limbs: true }),
  ...Object.fromEntries(SHOAL.map((name) => [name, { like: 'fish-3', over: 4 }])), turtle: { over: 7 }, whale: { is: 'red-sea/whale', over: 5, sharp: 1.6 }, spout: { over: 6 }, splash: { is: 'jonah-nineveh/splash-1', over: 13 }, 'splash-2': { like: 'splash', limbs: true, over: 13 },
  flier: { over: 16 }, 'flier-2': { like: 'flier', over: 16 }, 'flier-3': { like: 'flier', over: 16 },
  ...Object.fromEntries(BIRDS.map(([name], i) => [name, { ...(i > 3 && { like: `bird-${i - 3}`, limbs: true }), over: 18 }])),
};

const deep = (dx, y, size, face = 1) => ({ dx, y: TOP + y, z: Z, size, face });

export const first = {
  ...DAY.first, sea: { y: TOP, z: Z }, surface: { y: TOP, z: Z }, 'reef-1': { x: -218, y: 74, z: Z, size: 1.3 }, 'reef-2': { x: 250, y: 82, z: Z, size: 1.1, face: -1 },
  'fish-1': deep(-420, 96, 0.92), 'fish-4': deep(420, 126, 0.92, -1), 'fish-2': deep(-430, 62, 0.8), 'fish-3': deep(430, 142, 0.9, -1), 'fish-5': deep(-470, 74, 0.7), 'fish-6': deep(480, 60, 0.8, -1), 'fish-7': deep(-520, 50, 0.6), 'fish-8': deep(-460, 146, 0.86),
  ...Object.fromEntries(SHOAL.map((name) => [name, deep(500, 60, 0.42)])), turtle: deep(-460, 150, 0.95), whale: { dx: -330, y: 190, z: 0.34, size: 1.5, turn: -20 }, spout: { dx: 52, y: TOP - 132, z: 0.34, size: 0.1 }, splash: { dx: 10, y: TOP + 6, z: 0.33, size: 0.2 }, 'splash-2': { dx: 170, y: TOP + 6, z: 0.33, size: 0.2 },
  ...Object.fromEntries(JUMPS.map(([name, , dx]) => [name, { dx, y: TOP + 60, z: 0.29, size: 0.9 }])), ...Object.fromEntries(BIRDS.map(([name]) => [name, { x: 460, y: -400, z: 0.36 }])),
  world: { far: 0, bare: 1 }, sky: { is: 'day' },
};

export const beats = [
  // «Let the water be full of life, and let birds fly over the earth.»
  { verse: '1.1.20', lasts: 5.8, cues: [
    ['sea surface', 0, 0.4, { up: 1 }], ['reef-1 reef-2', 0.2, 0.5, { up: 1 }, 'pop', 0.1], ['fish-1', 0.4, 0, { up: 1 }], ['fish-1', 0.4, 1, { dx: -26 }, 'out'], ['fish-1', 1.6, 0, { face: -1 }], ['fish-1', 2, 0, { face: 1 }],
    ['fish-4', 2, 0, { up: 1 }], ['fish-4', 2, 0.8, { dx: 58, y: TOP + 100 }, 'out'], ['fish-1', 2.7, 0.15, { y: TOP + 84 }, 'out'], ['fish-1', 2.85, 0.15, { y: TOP + 96 }, 'fall'],
    ['fish-2 fish-5 fish-7', 3, 0, { up: 1 }], ['fish-2', 3, 1.5, { dx: -118 }, 'out'], ['fish-5', 3.1, 1.5, { dx: -64, y: TOP + 40 }, 'out'], ['fish-7', 3.2, 1.6, { dx: -172 }, 'out'], ['fish-3 fish-6 fish-8', 3.2, 0, { up: 1 }], ['fish-3', 3.2, 1.5, { dx: 128 }, 'out'], ['fish-6', 3.3, 1.5, { dx: 128 }, 'out'], ['fish-8', 3.4, 1.8, { dx: -78 }, 'out'],
    [SHOAL.join(' '), 3.1, 0, { up: 1 }], ['turtle', 3.5, 0, { up: 1 }], ['turtle', 3.5, 9, { dx: 420 }, 'even'], ...BIRDS.map(([name, at]) => [name, at, 0, { up: 1 }]), ['air', 3.4, 1.6, { birds: 1 }],
  ] },
  // The great creatures of the sea, and every bird with wings.
  { verse: '1.1.21', lasts: 9.2, cues: [
    ['whale', 0, 0, { up: 1 }], ['whale', 0.1, 2.1, { dx: 6, y: TOP + 34, turn: -4, size: 1.9 }], ['splash', 1.9, 0, { up: 1 }], ['splash', 1.9, 0.5, { size: 0.55 }, 'out'], ['splash', 2.15, 0.5, { show: 0 }],
    ['spout', 2.2, 0, { up: 1 }], ['spout', 2.2, 0.45, { size: 1.1 }, 'pop'], ['spout', 3, 0.4, { size: 0.5, show: 0 }], ['whale', 3, 2.4, { dx: 420, y: TOP + 210, turn: 24 }], ['whale', 5.4, 0, { up: 0 }],
    ...JUMPS.flatMap(([name, at, from, to, high]) => [[name, at, 0, { up: 1, face: to > from ? 1 : -1 }], [name, at, 0.95, { dx: to }, 'even'], [name, at, 0.46, { y: TOP - high }, 'out'], [name, at + 0.46, 0.49, { y: TOP + 60 }, 'fall'], [name, at + 0.95, 0, { up: 0 }]]),
    ['splash-2', 4.5, 0, { up: 1, dx: 60 }], ['splash-2', 4.5, 0.4, { size: 0.45 }, 'out'], ['splash-2', 4.7, 0.4, { show: 0 }],
    ...DAY.turns(4.9, 'day', 'starry'), ...DAY.hangs(7.7),
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
const mix = (from, to, t) => from + (to - from) * Math.max(0, Math.min(1, t));

export function moves({ time, beat, since, of }) {
  of('surface').dx = 12 * swing(time, 0.7);
  of('sea').dx = 12 * swing(time, 0.7);
  for (const name of ['sea', 'surface']) of(name).y += 3 * swing(time, 1.1);
  ['fish-1', 'fish-2', 'fish-3', 'fish-4', 'fish-5', 'fish-6', 'fish-7', 'fish-8'].forEach((name, i) => {
    of(`${name}/tail`).wide = 0.72 + 0.28 * swing(time, 9, i);
    of(name).y += 5 * swing(time, 1.6, i * 1.4);
    of(name).turn += 4 * swing(time, 1.3, i);
    // They swim to and fro after they have come.
    if (beat === ALL) of(name).dx += 16 * swing(time, 0.8, i * 2);
  });
  // It comes from the right, and then goes to and fro under the others.
  const round = Math.max(0, time - 3) * 0.75;
  const lead = { x: 560 * Math.max(0, 1 - (time - 3) / 1.7) ** 2 + 96 * Math.sin(round * 1.6), way: Math.cos(round * 1.6) > 0 && time > 4.7 ? 1 : -1 };
  PLACES.forEach(([back, y], i) => {
    of(SHOAL[i]).dx = lead.x + lead.way * (back + 74) + 5 * swing(time, 2.6, i * 2.1);
    Object.assign(of(SHOAL[i]), { y: TOP + 206 + y * 0.8 + 4 * swing(time, 3, i), face: lead.way });
  });
  of('turtle/front').turn += 26 * swing(time, 2.4);
  of('turtle/back').turn += 14 * swing(time, 2.4, 1.4);
  of('turtle').y += 5 * swing(time, 2.4, 0.6);
  of('whale/tail').turn += 9 * swing(time, 2);
  of('whale/fin').turn += 10 * swing(time, 1.7, 1);
  BIRDS.forEach(([name, at, side, wide, high, fast, size], i) => {
    if (time < at) return;
    const on = (time - at) * fast * 2 - Math.PI / 2;
    const come = Math.max(0, 1 - (time - at) / 1.4) ** 2;
    const bird = of(name);
    Object.assign(bird, { x: side * (wide * Math.sin(on + Math.PI / 2) + come * 420), y: high + 15 * Math.sin(on * 2) + 6 * swing(time, 5, i), size: size * 0.86, face: side * (Math.cos(on + Math.PI / 2) > 0 ? 1 : -1) * (come > 0.05 ? -1 : 1) });
    // The first one dives, as those that swim jump.
    if (i === 0 && beat === ALL && since > 3.5 && since < 5) { const t = (since - 3.5) / 1.5; Object.assign(bird, { x: mix(170, -190, t), y: mix(high, high, t) + 200 * Math.sin(Math.PI * t), face: -1, turn: 40 * Math.cos(Math.PI * t) * -1 }); }
    const beatOf = swing(time, 11, i * 1.7);
    Object.assign(of(`${name}/wing-f`), { turn: 26 * beatOf, size: 0.86 + 0.14 * beatOf });
    Object.assign(of(`${name}/wing-b`), { turn: 24 * beatOf, size: 0.86 + 0.14 * beatOf });
  });
}
