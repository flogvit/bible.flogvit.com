// What the stories along the road share (docs/claude/vandring.md): cues that are written
// again and again. A cue is [who, when, for how long, what becomes of it, how, seconds
// between each of them].

/** Drawings a story borrows from another one. They stand in its cast: `{ ...DUST, … }`. */
const from = (story, names, more) => Object.fromEntries(names.map((name) => [name, { is: `${story}/${name}`, ...more }]));
export const DUST = from('david-goliath', ['dust-1', 'dust-2', 'dust-3', 'dust-4'], { over: 12 });
export const VOICE = from('david-goliath', ['voice'], { over: 3 });

/** Dust where something meets the ground: `n` is which of the four drawings. */
export const puff = (n, at, x, z, size, over = 1.1) => [
  [`dust-${n}`, at, 0, { up: 1, x, z, size: size * 0.35, show: 0.95, y: 4 }],
  [`dust-${n}`, at + 0.01, over, { size, y: -14 * size }, 'out'],
  [`dust-${n}`, at + over * 0.25, over * 0.75, { show: 0 }],
];

/** The ground answers someone heavy, or a wall. 3 is a step, and 9 is the most. */
export const thump = (at, high) => [
  ['world', at, 0, { shake: high }],
  ['world', at + 0.01, 0.6, { shake: 0 }, 'ring'],
];

/** Goes to a place, and stands there. Three seconds are seven steps. */
export const goes = (who, at, over, to, then = 'stands', how = 'walks') => [
  [who, at, 0, { pose: how }],
  [who, at, over, to, 'even'],
  [who, at + over, 0, { pose: then }],
];

/** Someone on board: where they stand in a ship that lies at sea, `x` and `y` in the ship's own drawing. They pitch with it. */
export function aboard(of, ship, name, x, y) {
  const [it, on] = [of(name), of(ship)];
  const turn = (on.turn * Math.PI) / 180;
  Object.assign(it, { x: on.x, dx: on.dx + (x * Math.cos(turn) - y * Math.sin(turn)) * on.size, z: on.z });
  it.y += on.y + (x * Math.sin(turn) + y * Math.cos(turn)) * on.size;
  it.turn += on.turn;
}

/** A voice or a horn goes out in rings, to the left of where it is. */
export const sound = (at, where) => [
  ['voice', at, 0, { up: 1, ...where }],
  ...[1, 2, 3].flatMap((n) => [
    [`voice/w${n}`, at + (n - 1) * 0.28, 0, { size: 0.35, show: 0.85 }],
    [`voice/w${n}`, at + (n - 1) * 0.28 + 0.01, 1.5, { size: 2.4, show: 0 }, 'out'],
  ]),
];

// ── The city of Jericho, which several stories see ──

/** How far ahead it is, and its wall in the order it is built, from the gate and out: how far each piece is to the side. */
export const CITY = 0.85;
export const WALL = { gate: 0, 'wall-1': -158, house: 152, 'tower-1': -268, 'wall-3': 274, 'wall-2': -376, 'tower-3': 384, 'wall-5': -500, 'wall-4': 490, 'tower-2': -610, 'tower-4': 598 };
/** Those who keep watch, each behind the wall where it is so high. */
export const WATCH = { 'watch-1': [-158, 330], 'watch-2': [2, 330], 'watch-3': [274, 332], 'watch-4': [-376, 322], 'watch-5': [490, 326] };
export const CRACKS = Object.keys(WALL).filter((name) => name !== 'house').map((name) => `${name}/cracks`);
const PIECES = {
  house: { sharp: 1.8, lit: 'light cord' }, gate: { over: 2 },
  'wall-1': { over: 1 }, 'wall-2': { over: 1 }, 'wall-3': { over: 1 }, 'wall-4': { over: 1 }, 'wall-5': { like: 'wall-3', limbs: true, over: 1 },
  'tower-1': { over: 3 }, 'tower-2': { over: 3 }, 'tower-3': { like: 'tower-1', limbs: true, over: 3 }, 'tower-4': { like: 'tower-2', limbs: true, over: 3 },
  city: {}, windows: { lit: true, over: 4 },
};
/** The city in a cast, borrowed unless it is `drawn` for that story: with the house where Rahab lives, and her cord. */
export const cityCast = (drawn = false) => ({
  ...Object.fromEntries(Object.entries(PIECES).map(([name, how]) => [name, { behind: true, ...how, ...(!drawn && !how.like && { is: `jericho/${name}` }) }])),
  'watch-1': { is: 'soldier.guard+spear', limbs: false, behind: true }, 'watch-2': { is: 'captain.guard+spear', limbs: false, behind: true },
  'watch-3': { like: 'watch-1', behind: true }, 'watch-4': { like: 'watch-2', behind: true }, 'watch-5': { like: 'watch-1', behind: true },
});
/** Whole, with an open gate, no cord and no light. */
export const cityFirst = {
  ...Object.fromEntries(Object.entries(WALL).map(([name, dx]) => [name, { dx, z: CITY }])),
  ...Object.fromEntries(Object.entries(WATCH).map(([name, [dx, high]]) => [name, { dx, z: CITY + 0.03, y: 82 - high }])),
  ...Object.fromEntries(CRACKS.map((name) => [name, { size: 0 }])),
  city: { z: CITY + 0.09 }, windows: { z: CITY, show: 0 },
  'gate/door-l': { wide: 0.1 }, 'gate/door-r': { wide: 0.1 },
  'house/cord': { size: 0 }, 'house/light': { show: 0 },
};
/** It rises from the gate and out. */
export const cityRises = (at) => [
  ['city', at, 1.1, { up: 1 }, 'pop'], ['windows', at + 1.15, 0, { up: 1 }],
  [Object.keys(WALL).join(' '), at + 0.3, 0.85, { up: 1 }, 'pop', 0.11],
  [Object.keys(WATCH).join(' '), at + 1.75, 0.5, { up: 1 }, 'pop', 0.13],
];
/** The gate is shut, and the ground feels it. */
export const gateShuts = (at) => [['gate/door-l gate/door-r', at, 0.55, { wide: 1 }, 'fall', 0.07], ...thump(at + 0.6, 6), ...puff(1, at + 0.56, 0, 0.8, 0.8)];
/** The banners and the cord in the wind. */
export function cityMoves(of, time) {
  ['tower-1', 'tower-2'].forEach((name, i) => {
    const cloth = of(`${name}/cloth`);
    cloth.turn += 5 * Math.sin(time * 2.4 + i * 1.4);
    cloth.wide = 0.92 + 0.08 * Math.sin(time * 3.2 + i);
  });
  of('house/cord').turn += 3 * Math.sin(time * 1.7);
}
