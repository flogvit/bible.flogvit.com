// What the stories along the road share (docs/claude/vandring.md): cues that are written
// again and again. A cue is [who, when, for how long, what becomes of it, how, seconds
// between each of them].

/** Drawings a story borrows from another one. They stand in its cast: `{ ...DUST, … }`. */
export const lent = (story, names, more) => Object.fromEntries(names.map((name) => [name, { is: `${story}/${name}`, ...more }]));
export const DUST = lent('david-goliath', ['dust-1', 'dust-2', 'dust-3', 'dust-4'], { over: 12 });
export const VOICE = lent('david-goliath', ['voice'], { over: 3 });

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

/** Thrown from one place to another, in an arc: a seed, a coin, a net. */
export const toss = (who, at, [dx, y], [to, down], over = 0.7, high = 44) => [
  [who, at, 0, { up: 1, show: 1, dx, y }],
  [who, at, over, { dx: to }, 'even'],
  [who, at, over * 0.4, { y: Math.min(y, down) - high }, 'out'],
  [who, at + over * 0.4, over * 0.6, { y: down }, 'fall'],
];

/** A bubble opens, shows the `n` things in it one by one, and closes. It is written in the cast as `says` or `thinks`. */
export const says = (name, at, over, n = 1, gap = 0.5) => [
  [name, at, 0, { up: 1, size: 0.1, show: 1 }],
  [name, at + 0.01, 0.35, { size: 1 }, 'pop'],
  ...Array.from({ length: n }, (_, i) => `${name}/m${i + 1}`).flatMap((thing, i) => [
    [thing, at, 0, { size: 0.2, show: 0 }],
    [thing, at + 0.3 + i * gap, 0.1, { show: 1 }],
    [thing, at + 0.3 + i * gap, 0.3, { size: 1 }, 'pop'],
  ]),
  [name, at + over - 0.25, 0.25, { size: 0.1, show: 0 }],
];

/** Somebody comes in from the side, and somebody goes out of the picture: to the left (-1) or to the right (1). */
export const comes = (who, at, over, to, then = 'stands', from = -1, how = 'walks') => [
  [who, at, 0, { up: 1, show: 1, dx: from * 250, x: from * 90, pose: how, face: -from }],
  [who, at, over, { dx: to, x: 0 }, 'even'],
  [who, at + over, 0, { pose: then }],
];
export const leaves = (who, at, over, to = 1, how = 'walks') => [
  [who, at, 0, { pose: how, face: to }],
  [who, at, over, { dx: to * 260, x: to * 130 }, 'even'],
  [who, at + over, 0, { up: 0 }],
];

/** What they do, and how it is drawn in the library (`scene-parts.json`). */
const WAYS = {
  stands: 'stand', walks: 'walk', runs: 'run', speaks: 'talk', points: 'point', reaches: 'reach', blesses: 'bless', gives: 'give', holds: 'hold', carries: 'carry', bears: 'headload', pulls: 'pull', leans: 'staff',
  kneels: 'kneel', begs: 'plead', falls: 'kneelsad', bows: 'bow', tends: 'tend', bends: 'bend', weeps: 'weep', wonders: 'heart', cheers: 'raise', shields: 'guard', turns: 'back', waits: 'fold', grieves: 'sad', calls: 'preach', strikes: 'strike',
  sits: 'sit', slumps: 'sitsad', tells: 'sittalk', lifts: 'sitraise', lies: 'lie', sleeps: 'sleep',
};
/**
 * Somebody who does several things: `acts('jesus', 'walks stands reaches')`. A word can say what they have in the hand
 * (`walks+lamp`) or another way it is drawn (`looks=back`), and the name what they wear (`man7:linen/linen`).
 */
export function acts(who, ways, more) {
  const [name, wears = ''] = who.split(/(?=:)/);
  const is = ways.split(' ').map((word) => {
    const [, way, pose = WAYS[way], item = ''] = /^(\w+)(?:=(\w+))?(\+\w+)?$/.exec(word);
    return [way, `${name}.${pose}${item}${wears}`];
  });
  return { is: Object.fromEntries(is), over: 5, shadow: 28, ...more };
}

/** So many of a kind, by name (`row('sheep', 3)` is sheep-1, sheep-2 and sheep-3), and something for each of some names. */
export const row = (name, n) => Array.from({ length: n }, (_, i) => `${name}-${i + 1}`);
/** The limbs of one drawing, by name: `limbs('heap/h', 6)` is heap/h1 to heap/h6. */
export const limbs = (name, n) => Array.from({ length: n }, (_, i) => `${name}${i + 1}`);
export const each = (names, is) => Object.fromEntries(names.map((name, i) => [name, is(i, name)]));
/** What goes back and forth all the time. */
export const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
/** They are glad, and not in step. */
export const hops = (of, names, time, high = 13) => names.forEach((name, i) => { of(name).y -= high * Math.abs(swing(time, 5.4, i * 0.8)); });
/** A drawing that somebody has with them: the light of a lamp, a sheep on the shoulders. `dx` is in front of them. */
export function holds(of, who, what, dx = 0, y = 0, z = 0.02) {
  const [it, on] = [of(what), of(who)];
  Object.assign(it, { x: on.x, dx: on.dx + dx * on.face, y: on.y + y, z: on.z + z, face: on.face });
}
/** The round light of a lamp, which stands behind the one who has it. `halo` in the cast, and `glows` in `moves`. */
export const HALO = { halo: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 } };
export function glows(of, who, time, size = 0.36, dx = 30) {
  holds(of, who, 'halo', dx, -84);
  of('halo').size = size * (1 + 0.05 * swing(time, 3.1));
}

/** What is told by a fire rises from it as light, and goes out among the stars. `told` in the cast is the same drawing in the light of the fire. */
const EMBERS = ['#a8501a', '#dd8a2e', '#ffc765', '#fff1c9'];
export const told = (names) => Object.fromEntries(names.map((name) => [`${name}-told`, { like: name, tones: EMBERS, over: 2, lit: true }]));
export const rises = (name, at, over, to = 0, high = -262, size = 1) => [
  [`${name}-told`, at, 0, { up: 1, show: 0, size: 0.2 * size, dx: to * 0.3, y: -60 }],
  [`${name}-told`, at + 0.01, over * 0.42, { show: 1, size, dx: to, y: high }, 'out'],
  [`${name}-told`, at + over * 0.66, over * 0.34, { show: 0, y: high - 90, size: size * 1.2 }],
];

/** Heaven is opened over the picture, and the angels are there. */
export const HEAVEN = {
  cast: { rift: { is: 'jesus-baptism/rift', over: 1, lit: true }, host: { is: 'shepherds-visit/host-1', over: 2, lit: true, sharp: 0.7 } },
  first: { rift: { y: -520, z: 1 }, 'rift/rays': { show: 0 }, 'rift/open': { show: 0 }, host: { y: -330, z: 1.1, show: 0 } },
  opens: (at) => [['rift host', at, 0, { up: 1 }], ['rift/rays', at + 0.2, 1.6, { show: 0.8 }], ['rift/open', at + 0.2, 1, { show: 1 }], ['host', at + 0.8, 1.6, { show: 1 }]],
  moves(of, time) {
    of('host/odd').y -= 8 * Math.abs(swing(time, 2.6));
    of('host/even').y -= 8 * Math.abs(swing(time, 2.6, 1.4));
    of('rift/rays').turn = 1.6 * swing(time, 0.8);
  },
};

/** A voice or a horn goes out in rings, to the left of where it is. */
export const sound = (at, where) => [
  ['voice', at, 0, { up: 1, ...where }],
  ...[1, 2, 3].flatMap((n) => [
    [`voice/w${n}`, at + (n - 1) * 0.28, 0, { size: 0.35, show: 0.85 }],
    [`voice/w${n}`, at + (n - 1) * 0.28 + 0.01, 1.5, { size: 2.4, show: 0 }, 'out'],
  ]),
];

// ── The seven days, which hang on one thread ──

const place = (n) => [(n - 4) * 38, -356 - (((n - 4) * 38) / 900) ** 2 * 220];
/**
 * A bead for each day there has been, half of it night and half of it day, on a thread over the world. `turns` is the
 * end of a day: its own bead goes round once, for there was evening, and there was morning. `hangs` puts it with the others.
 */
export const days = (day) => {
  const [own, beads] = [`bead-${day}`, Array.from({ length: day }, (_, i) => `bead-${i + 1}`)];
  const borrowed = (name) => (day > 1 ? { is: `day-1/${name}` } : {});
  return {
    place: place(day), beads,
    cast: {
      thread: { ...borrowed('thread'), over: 40, lit: true, travels: 120 },
      ...Object.fromEntries(beads.map((name, i) => [name, { ...(i ? { like: 'bead-1' } : borrowed('bead-1')), over: name === own ? 44 : 42, lit: true, ...(name === own && { sharp: 2 }) }])),
    },
    first: { thread: { y: -356, show: 0 }, ...Object.fromEntries(beads.map((name, i) => [name, { dx: place(i + 1)[0], y: place(i + 1)[1], show: name === own ? 1 : 0 }])) },
    turns: (at, sky, dark = 'void') => [
      [own, at, 0, { up: 1, dx: 0, y: -236, size: 0.1 }], [own, at, 0.5, { size: 3.6 }, 'pop'], [own, at + 0.5, 1.9, { turn: 360 }],
      ['sky', at + 0.5, 0.7, dark], ['world', at + 0.5, 0.7, { night: 0.6 }], ['sky', at + 1.5, 0.9, sky], ['world', at + 1.5, 0.9, { night: 0 }],
    ],
    hangs: (at) => [
      ['thread', at, 0, { up: 1 }], ['thread', at, 0.5, { show: 1 }], ...beads.filter((name) => name !== own).flatMap((name, i) => [[name, at, 0, { up: 1 }], [name, at + 0.1 + i * 0.05, 0.4, { show: 1 }]]),
      [own, at + 0.2, 0.7, { dx: place(day)[0], y: place(day)[1], size: 1 }], [own, at + 0.9, 0, { size: 1.5 }], [own, at + 0.91, 0.5, { size: 1 }, 'ring'],
    ],
  };
};

/** What came up on the third day: which drawing, how far to the side, how far off, and how large. It spreads from the tree. */
export const GROWS = [
  ['tuft-1', -96, 0.3, 1], ['bloom-1', 44, 0.16, 1], ['bloom-2', -128, 0.12, 1.15], ['tuft-2', 78, 0.26, 1.1], ['bloom-3', 104, 0.08, 1.2], ['bloom-4', -84, 0.05, 1.1], ['tuft-3', -170, 0.2, 1.2], ['bloom-5', 128, 0.3, 0.9], ['bloom-6', -60, 0.4, 0.8],
  ['bloom-7', 176, 0.16, 1.1], ['tuft-4', 40, 0.02, 1.2], ['bloom-8', -196, 0.34, 0.9], ['bloom-9', 236, 0.24, 1], ['bloom-10', -270, 0.18, 1.1], ['tuft-5', 300, 0.3, 1.1], ['bloom-11', 360, 0.2, 1.1], ['tuft-6', -350, 0.28, 1.2], ['bloom-12', -430, 0.2, 1],
];
/** Where the seeds land, and how large the trees are that come of them. */
export const YOUNG = [[-142, 0.24, 0.72], [-92, 0.45, 0.62], [62, 0.44, 0.66], [122, 0.2, 0.78]];
export const FRUITS = [1, 2, 3, 4, 5].map((n) => `tree/fruit-${n}`);
const BAY = [['wave-1', 1.25, 4, 1.9], ['wave-2', 0.74, 8, 1.4]];
/** What is not there when the animals and the two are: they stand where it stood. */
export const CLEARED = ['bloom-1', 'bloom-2', 'bloom-3', 'bloom-4', 'bloom-6', 'tuft-1', 'tuft-2', 'tuft-4', 'young-1', 'young-2', 'young-3', 'young-4', 'fig-2'];
/** The world as the third day left it, for the days after: who is in it, where they stand, and the names to raise. `drawn` is for the story that has the drawings, and `away` is what is left out. */
export const made = (drawn = false, away = []) => {
  const borrowed = (name) => (drawn ? {} : { is: `day-3/${name}` });
  const back = { behind: true, travels: 90 };
  const cast = {
    ocean: { ...borrowed('ocean'), ...back, sharp: 0.4 }, 'wave-1': { is: 'jonah-nineveh/wave-1', ...back, sharp: 0.55 }, 'wave-2': { like: 'wave-1', ...back, sharp: 0.55, over: 1 }, land: { ...borrowed('land'), ...back, sharp: 0.8 }, ground: { ...borrowed('ground'), ...back, sharp: 0.5 },
    'cloud-1': { is: 'day-2/cloud-1', behind: true }, 'cloud-2': { is: 'day-2/cloud-2', behind: true }, tree: { ...borrowed('tree'), behind: true, over: 3, shadow: 46 },
    ...Object.fromEntries(YOUNG.map((_, i) => [`young-${i + 1}`, { ...(i ? { like: 'young-1' } : borrowed('young-1')), behind: true, over: 2, shadow: 22 }])),
    'palm-1': { is: 'palm', behind: true, over: 1, shadow: 24 }, 'palm-2': { like: 'palm-1', behind: true, over: 1, shadow: 14 }, 'fig-1': { is: 'figtree', behind: true, over: 1, shadow: 30 }, 'fig-2': { like: 'fig-1', behind: true, over: 1, shadow: 16 },
    ...Object.fromEntries(GROWS.map(([name]) => { const [kind, n] = name.split('-'); const one = kind === 'tuft' ? 'tuft-1' : `bloom-${((n - 1) % 4) + 1}`; return [name, { ...(one === name ? borrowed(name) : { like: one }), behind: true, over: 4 }]; })),
  };
  // One that others are drawn like is kept, though it is not seen itself.
  for (const name of away) if (!Object.entries(cast).some(([other, { like }]) => like === name && !away.includes(other))) delete cast[name];
  const kept = (all) => Object.fromEntries(Object.entries(all).filter(([name]) => name.split('/')[0] in cast));
  return {
    cast, all: Object.keys(cast).filter((name) => !away.includes(name)).join(' '),
    first: kept({
      ocean: { y: -261, z: 2.4 }, ...Object.fromEntries(BAY.map(([name, z, y, wide]) => [name, { y, z, wide }])), land: { dx: 24, z: 0.96, size: 1.5 }, 'land/falls': { show: 0 }, ground: { z: 0.52 }, ...(!drawn && { 'land/earth': { show: 0 }, 'ground/earth': { show: 0 } }), 'cloud-1': { x: -210, y: -420, z: 1.3, size: 0.9 }, 'cloud-2': { x: 230, y: -500, z: 1.5, size: 1.1 },
      tree: { dx: -34, z: 0.3, size: 1.2 }, 'tree/bloom': { show: 0 }, ...Object.fromEntries(YOUNG.map(([dx, z, size], i) => [`young-${i + 1}`, { dx, z, size }])),
      'palm-1': { x: 176, z: 0.46, size: 1.5 }, 'palm-2': { x: 232, z: 0.4, size: 0.7, face: -1 }, 'fig-1': { x: -262, z: 0.46, size: 1.35 }, 'fig-2': { x: -330, z: 0.4, size: 0.6 }, ...Object.fromEntries(GROWS.map(([name, x, z, size]) => [name, { x, z, size }])),
    }),
    moves: (of, time) => {
      const swing = (speed, from) => Math.sin(time * speed + from);
      BAY.forEach(([name, , , wide], i) => { const one = 90 * wide; of(name).dx = ((((time * (i ? 20 : -15)) % one) + one) % one) - one / 2; of(name).y += 5 * swing(1.2, i * 1.7); });
      of('tree/crown').turn += 1.4 * swing(1.3, 0);
      GROWS.forEach(([name], i) => { if (name in cast) of(name).turn += 4 * swing(1.7, i * 0.9); });
      ['cloud-1', 'cloud-2'].forEach((name, i) => { of(name).x += 6 * swing(0.4, i * 2); });
    },
  };
};

/** Those the sixth day brought, where they stand in the world `made` gives: which drawing, where, how far off, how large, and which way they look. */
const HERD = {
  cow: ['cow', { x: -358 }, 0.47, 0.64, 1], bear: ['bear', { x: 352 }, 0.47, 0.9, -1], goat: ['goat', { x: 300 }, 0.12, 0.8, -1], fox: ['fox', { x: -268 }, 0.08, 0.6, 1], deer: ['deer', { x: 258 }, 0.42, 1, -1],
  lion: ['lion', { dx: -88 }, 0.13, 0.6, 1], sheep: ['sheep', { dx: 26 }, 0.12, 0.78, -1], lamb: ['lambstand', { dx: 74 }, 0.09, 0.7, -1],
};
export const HOPS = [[-134, 0.075], [112, 0.075], [-104, 0.055], [146, 0.09], [130, 0.05]].map(([dx, z], i) => [`rabbit-${i + 1}`, dx, z]);
/** The sixth day: the animals, the two, and the leaves they stand behind. `other` is another drawing for one of them. */
export const living = (drawn = false, other = {}) => {
  const borrowed = (name) => (drawn ? {} : { is: `day-6/${name}` });
  return {
    herd: Object.keys(HERD), hops: HOPS.map(([name]) => name),
    cast: {
      ...Object.fromEntries(Object.entries(HERD).map(([name, [is, , z]]) => [name, { is: other[name] ?? is, over: z > 0.3 ? 1 : 7, shadow: 34 }])),
      'elephant-1': { is: 'flood/elephant-1', over: 5, shadow: 60 }, 'elephant-2': { like: 'elephant-1', limbs: true, over: 6 }, giraffe: { is: 'flood/giraffe-1' }, snail: { is: 'flood/snail-1', over: 9, sharp: 1.2 },
      ...Object.fromEntries(HOPS.map(([name], i) => [name, { ...(i ? { like: 'rabbit-1' } : borrowed('rabbit-1')), over: 8 }])),
      bush: { ...borrowed('bush'), behind: true, over: 6 }, adam: { is: 'fall/adam', over: 4 }, eve: { is: 'fall/eve', over: 5 }, light: { is: 'fall/light', sharp: 0.7 },
    },
    first: {
      ...Object.fromEntries(Object.entries(HERD).map(([name, [, at, z, size, face]]) => [name, { ...at, z, size, face }])), ...Object.fromEntries(HOPS.map(([name, dx, z], i) => [name, { dx, z, size: 0.7, face: i % 2 ? -1 : 1 }])),
      tree: { dx: 4, z: 0.3, size: 1.2 }, 'elephant-1': { dx: 198, z: 0.3, face: -1 }, 'elephant-2': { dx: 132, z: 0.2, size: 0.46, face: -1 }, giraffe: { dx: -186, z: 0.5 }, snail: { dx: 114, y: -161, z: 0.295, size: 0.8, face: -1 },
      bush: { dx: -110, z: 0.2 }, adam: { dx: -140, y: -6, z: 0.24, pose: 'stands' }, eve: { dx: -84, y: 0, z: 0.239, pose: 'stands' }, light: { dx: -40, y: -400, z: 0.9, show: 0, size: 0.6 },
    },
  };
};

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

// ── Heaven, as Revelation has it ──

export const TORCHES = row('torch', 7), ELDERS = row('elder', 24), BEINGS = ['lion', 'ox', 'human', 'eagle'];
/** Three rows on each side of the throne, the ones at the back highest up. */
const SEATS = ELDERS.map((_, i) => { const side = i % 2 ? 1 : -1, n = Math.floor(i / 2), back = 2 - Math.floor(n / 4); return { dx: side * (106 + (n % 4) * 47), y: -back * 40, z: 0.76 + back * 0.15, face: -side }; });
/**
 * The throne and those around it. He who sits on it is light (`throne/light`), and is never drawn as anybody. `drawn` is
 * for the story that has the drawings in its own file.
 */
export const throneCast = (drawn = false) => {
  const own = (name, more) => ({ ...(drawn ? {} : { is: `throne-room/${name}` }), lit: true, ...more });
  return {
    glass: own('glass', { behind: true, over: 0, sharp: 0.55, travels: 60 }), throne: own('throne', { over: 2, sharp: 1.1 }), ...each(TORCHES, (i) => (i ? { like: 'torch-1', limbs: true, over: 4, lit: true } : own('torch-1', { over: 4 }))), ...each(ELDERS, (i, name) => (i < 3 ? own(name, { over: 5 }) : { like: `elder-${(i % 3) + 1}`, limbs: true, over: 5, lit: true })), ...each(BEINGS, (_, name) => own(name, { over: 6 })),
  };
};
/** `dark` is before anything there has been lit. */
export const throneFirst = (dark = false) => ({
  glass: { z: 1 }, throne: { y: 10, z: 0.96, size: 1.06 }, ...each(['throne/b1', 'throne/b2', 'throne/b3'], () => ({ show: 0 })), ...each(TORCHES, (i) => ({ dx: (i - 3) * 33, y: 4, z: 0.66 - Math.abs(i - 3) * 0.02, size: 0.66 })), ...each(ELDERS, (i) => SEATS[i]), ...each(ELDERS.map((name) => `${name}/bow`), () => ({ show: 0 })),
  lion: { dx: -106, z: 0.46, size: 0.6 }, ox: { dx: 106, z: 0.46, size: 0.6 }, human: { dx: -158, y: -270, z: 0.86, size: 0.66 }, eagle: { dx: 158, y: -280, z: 0.86, size: 0.66 }, ...(dark ? each(['throne/rays', 'throne/bow', 'throne/light', ...TORCHES.flatMap((name) => [`${name}/flame`, `${name}/glow`])], () => ({ show: 0 })) : {}),
});
export const HALL = `glass throne ${TORCHES.join(' ')} ${ELDERS.join(' ')}`;
/** They fall down, or get up again. */
export const bowDown = (at, down = true) => ELDERS.flatMap((name, i) => { const t = at + Math.floor(i / 2) * 0.1; return [[`${name}/sit ${name}/crown`, t, 0.3, { show: down ? 0 : 1 }], [`${name}/bow`, t, 0.3, { show: down ? 1 : 0 }]]; });
/** The flames, the wings and the light. */
export function throneMoves(of, time) {
  of('throne/rays').turn += 1.4 * swing(time, 0.5); of('throne/light').size *= 1 + 0.03 * swing(time, 1.8); of('throne/bow').show *= 0.92 + 0.08 * swing(time, 1.2); of('glass/glints').show = 0.7 + 0.3 * swing(time, 0.9);
  TORCHES.forEach((name, i) => { of(`${name}/flame`).tall = 1 + 0.12 * swing(time, 7, i * 1.3); of(`${name}/flame`).turn = 4 * swing(time, 4.6, i); });
  BEINGS.forEach((name, i) => { const s = swing(time, 1.7, i * 1.5); of(name).y += 5 * swing(time, 1.1, i); for (const [limb, turn] of [['up-l', 5], ['up-r', -5], ['out-l', 9], ['out-r', -9], ['down-l', -3], ['down-r', 3]]) of(`${name}/${limb}`).turn = turn * s; });
}

/**
 * What Ezekiel saw by the river and in the temple (`ezekiel-wheels/chariot`): the wheels turn, the wheels inside them turn
 * the other way, the wings lift, and the fire goes between them.
 */
export function chariotMoves(of, time, name = 'chariot', fast = 1) {
  for (let i = 1; i <= 4; i += 1) { of(`${name}/u${i}`).tall = 1 + 0.07 * swing(time, 2.2 * fast, i * 0.8); of(`${name}/w${i}`).turn += (time * 34 * fast) % 360; of(`${name}/n${i}`).wide = Math.cos(time * 1.5 * fast + i); }
  of(`${name}/coals`).tall = 1 + 0.12 * swing(time, 6); of(`${name}/flame`).tall = 1 + 0.1 * swing(time, 5); of(`${name}/light`).size *= 1 + 0.04 * swing(time, 2); of(`${name}/bow`).show *= 0.92 + 0.08 * swing(time, 1.2);
}

/** A horse of `myrtle-horses` or `four-chariots` that trots; `reach` is 0 when it stands still. */
export function trots(of, time, name, reach = 20, rate = 9) {
  ['la', 'lb', 'lc', 'ld'].forEach((leg, i) => { of(`${name}/${leg}`).turn = reach * swing(time, rate, i % 3 ? Math.PI : 0); });
  of(`${name}/tail`).turn = (reach ? 10 : 5) * swing(time, reach ? 4 : 1.6); of(`${name}/head`).turn += (reach ? 3 : 1.4) * swing(time, reach ? rate : 1.1);
}

/** The same beat, told faster: for a story with much in it that would last more than 75 seconds. */
export const brisk = (by, beat) => ({ ...beat, lasts: Math.round(beat.lasts * by * 100) / 100, cues: beat.cues.map(([who, at, over, ...rest]) => [who, at * by, over * by, ...rest]) });

// ── The psalms ──

/**
 * A psalm is one long road, and the land goes by while somebody walks: `legs` are [beat, at, over, how far]. Back comes how `far` they
 * have come and how `fast` they go now, to put in `moves`: what stands at 900 along the road has `dx: 900 - far`, and the distance
 * makes that go slower the further off it is. Steps that follow `far` and not the time never slide.
 */
export function journey(legs, during) {
  let [far, fast] = [0, 0];
  for (const [beat, at, over, on] of legs) {
    const t = during(beat, at, over);
    far += on * t * t * (3 - 2 * t);
    fast += (6 * t * (1 - t) * on) / over;
  }
  return { far, fast };
}
/** A land that is the same again for every so many points: it rolls by as long as the road is. */
export const rolls = (of, lands, far) => { for (const [name, again] of Object.entries(lands)) of(name).dx -= far % again; };
