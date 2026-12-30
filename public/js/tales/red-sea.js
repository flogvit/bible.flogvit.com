// The Red Sea, Exodus 14–15, as it is told at its stop on the walk (docs/claude/vandring.md):
// a camp by the water, an army on the dunes behind it, and a night with a cloud between them,
// dark on one side and light on the other. The sea opens and closes with `world.parted`. Those
// who follow leave their chariots and run, and are gone before it closes. Nobody is seen in it.

import { DUST, puff, thump } from '../walk-kit.js';

/** The beats, by what happens in them. */
const [CAMP, ARMY, CLOUD, WIND, THROUGH, WHEELS, CLOSES, SONG] = [0, 1, 2, 3, 4, 5, 6, 7];

const numbered = (name, n) => Array.from({ length: n }, (_, i) => `${name}-${i + 1}`);
const list = (names) => names.join(' ');

const CARS = ['king-chariot', ...numbered('chariot', 6)];
const CROWD = numbered('crowd', 6);
const DANCERS = numbered('dancer', 4);
const [SITTING, ANIMALS] = ['mother father grandfather', 'flock donkey'];

export const cast = {
  beach: {}, dunes: { own: true, behind: true }, ridge: { own: true, behind: true },
  pillar: { over: 1 },
  'tent-1': { is: 'tent', shadow: 80 }, 'tent-2': { like: 'tent-1', shadow: 80 }, 'tent-3': { like: 'tent-1', shadow: 80 }, fire: { is: 'campfire', over: 1 },
  chest: { is: 'coffin', shadow: 50 },

  'king-chariot': { behind: true, over: 1 }, 'chariot-1': { behind: true },
  ...Object.fromEntries(CARS.slice(2).map((name) => [name, { like: 'chariot-1', limbs: true, behind: true }])),
  'runner-1': { is: 'egyptian.run', limbs: false, shadow: 26 }, 'runner-2': { is: 'egyptian2.run', limbs: false, shadow: 26 }, 'runner-3': { is: 'pharaoh.run', limbs: false, shadow: 28 },
  'wheel-1': { is: '#wheel', over: 2 }, 'wheel-2': { like: 'wheel-1', over: 2 }, 'wheel-3': { like: 'wheel-1', over: 2 },

  moses: { is: { stands: 'moses.staff+staff', looks: 'moses.back', lifts: 'moses.backraise+staff', calms: 'moses.raise+staff' }, shadow: 32, over: 4 },
  miriam: { is: { stands: 'miriam.stand', dances: 'miriam.dance+timbrel' }, shadow: 30, over: 3 },
  mother: { is: { sits: 'woman2.sit', walks: 'woman2.hold+baby' }, shadow: 32, over: 2 }, father: { is: { sits: 'man5.sit', walks: 'man5.headload+bundle' }, shadow: 32, over: 2 }, grandfather: { is: { sits: 'old.sit', walks: 'old.staff+staff' }, shadow: 32, over: 1 },
  child: { is: { runs: 'child.childrun', stands: 'child.child', points: 'child.childup', sleeps: 'child.sleep' }, shadow: 22, over: 5 }, girl: { is: { runs: 'girl.childrun', carries: 'girl.childhold+lamb', points: 'girl.childup', sleeps: 'girl.sleep' }, shadow: 22, over: 5 },
  flock: { is: 'flock', shadow: 60 }, donkey: { is: 'donkeyload', shadow: 40 },
  'walker-1': { is: 'woman.headload+jar', limbs: false, shadow: 28 }, 'walker-2': { is: 'man3.walk', limbs: false, shadow: 28 }, 'walker-3': { is: 'woman5.walk', limbs: false, shadow: 28 }, 'walker-4': { is: 'aron.staff+staff', limbs: false, shadow: 28 }, 'walker-5': { is: 'child4.childrun', limbs: false, shadow: 20 }, 'walker-6': { is: 'goat', shadow: 24 },
  whale: { over: -30 }, crab: { over: 6 }, beam: { is: 'david-goliath/beam', over: 2 },
  'crowd-1': { is: { looks: 'man.back', shouts: 'man.backraise' }, shadow: 30, over: 6 }, 'crowd-2': { is: { looks: 'woman2.back', shouts: 'woman2.backraise' }, shadow: 30, over: 6 },
  'crowd-3': { is: { looks: 'man6.back', shouts: 'man6.backraise' }, shadow: 30, over: 6 }, 'crowd-4': { is: { looks: 'young.back', shouts: 'young.backraise' }, shadow: 30, over: 6 },
  'crowd-5': { is: { looks: 'man3.back', shouts: 'man3.backraise' }, shadow: 30, over: 6 }, 'crowd-6': { is: { looks: 'woman3.back', shouts: 'woman3.backraise' }, shadow: 30, over: 6 },
  'dancer-1': { is: 'woman3.dance+timbrel', limbs: false, shadow: 30 }, 'dancer-2': { is: 'woman.dance', limbs: false, shadow: 30 }, 'dancer-3': { is: 'woman6.dance+timbrel', limbs: false, shadow: 30 }, 'dancer-4': { is: 'woman5.dance', limbs: false, shadow: 30 },
  'splash-1': { over: 3 }, 'splash-2': { like: 'splash-1', limbs: true, over: 3 }, 'splash-3': { like: 'splash-1', limbs: true, over: 3 }, 'splash-4': { like: 'splash-1', limbs: true, over: 3 },
  ...DUST,
};

// ── Where they are ──

/** The chariots along the dune, from the king and out. */
const CAR_AT = [0, -112, 112, -224, 224, -336, 336];
/** The people with their backs to us, low in the picture, so that what they look at is seen over their heads: [x, y, z]. */
const CROWD_AT = [[-158, 34, 0.04], [152, 32, 0.05], [-92, 52, 0], [92, 54, 0], [-222, 40, 0.06], [214, 40, 0.06]];
/** Those who come through the sea, two and two: [who, when, where they come from, where they go]. It takes them so many seconds. */
const COMES = 5.6;
const ROW = [
  ['moses', -1.7, 26, 30], ['walker-4', -1.1, -22, -34], ['father', -0.2, 30, 62], ['donkey', 0.6, -20, -34], ['mother', 1.4, 24, 48], ['walker-1', 2.2, -22, -12],
  ['walker-5', 2.7, 26, 74], ['walker-2', 3.5, -18, -16], ['flock', 4.3, 24, 56], ['grandfather', 5, -22, -36], ['walker-6', 5.7, 26, 66], ['walker-3', 6.4, -20, -26],
];

export const first = {
  beach: { z: 0.17 }, dunes: { z: 1.05 }, ridge: { z: 0.52 },
  'tent-1': { x: -134, z: 0.14, size: 0.9 }, 'tent-2': { x: 172, z: 0.15, size: 0.8, face: -1 }, 'tent-3': { x: -262, z: 0.15, size: 0.8 },
  fire: { x: 14, z: 0.05 }, chest: { x: 252, z: 0.1, size: 0.7 },
  mother: { x: -64, z: 0.07, pose: 'sits' }, father: { x: 96, z: 0.07, pose: 'sits', face: -1 }, grandfather: { x: -122, z: 0.05, pose: 'sits' },
  child: { x: -10, z: 0.0, pose: 'runs' }, girl: { x: 70, z: 0.0, pose: 'runs' },
  flock: { x: -214, z: 0.06 }, donkey: { x: 214, z: 0.05, face: -1 },
  pillar: { x: 60, z: 1.7, size: 1.1 }, 'pillar/fire': { show: 0 }, 'pillar/glow': { show: 0 },
  moses: { x: 52, z: 0.17, pose: 'looks' },
  ...Object.fromEntries(CARS.map((name, i) => [name, { x: CAR_AT[i], y: 150, z: i ? 0.8 : 0.74, size: i ? 1 : 1.12 }])),
  ...Object.fromEntries(CROWD.map((name, i) => [name, { x: CROWD_AT[i][0], y: CROWD_AT[i][1], z: CROWD_AT[i][2], size: 1.04, pose: 'looks' }])),
  whale: { x: -124, dx: -560, y: -30, z: 0.42 }, crab: { x: 84, z: 0.1, size: 0.8 },
  miriam: { x: 0, y: 12, z: 0.02, pose: 'stands' },
  'splash-1': { x: 0, z: 0.3 }, 'splash-2': { x: -40, z: 0.45, size: 1.1 }, 'splash-3': { x: 46, z: 0.6, size: 1.1 }, 'splash-4': { x: 0, z: 0.75, size: 1.2 },
  // The sea is closed. It opens further on.
  world: { parted: 0, far: 0 },
  sky: { is: 'gold' },
};

/** Water that goes up where it meets, and falls down again. */
const splash = (n, at, high) => [
  [`splash-${n}`, at, 0, { up: 1, show: 1 }],
  [`splash-${n}/foam`, at, 0, { size: 0.15, y: 30 }], [`splash-${n}/foam`, at + 0.01, 0.34, { size: high, y: 0 }, 'out'], [`splash-${n}/foam`, at + 0.36, 0.7, { size: 0.1, y: 60 }, 'fall'],
  [`splash-${n}/drops`, at, 0, { size: 0.2, y: 0 }], [`splash-${n}/drops`, at + 0.05, 0.6, { size: high, y: -24 }, 'out'], [`splash-${n}/drops`, at + 0.66, 0.6, { y: 190 }, 'fall'],
  [`splash-${n}`, at + 0.8, 0.4, { show: 0 }], [`splash-${n}`, at + 1.25, 0, { up: 0 }],
];

export const beats = [
  // They camp by the sea. The cloud that has gone before them stands there, and as it grows dark it is fire.
  { verse: '2.14.2', lasts: 7.2, cues: [
    ['beach', 0.05, 0.7, { up: 1 }, 'pop'], ['pillar', 0.3, 0.9, { up: 1 }, 'smooth'],
    ['tent-1 tent-2 tent-3', 0.6, 0.6, { up: 1 }, 'pop', 0.16], [`fire chest ${ANIMALS}`, 1, 0.45, { up: 1 }, 'pop', 0.1], [SITTING, 1.2, 0.5, { up: 1 }, 'pop', 0.14], ['moses', 1.5, 0.5, { up: 1 }, 'pop'], ['child girl', 1.7, 0.4, { up: 1 }, 'pop', 0.2],
    ['sky', 1.6, 3.6, 'dusk'],
    ['pillar/fire pillar/glow', 3.4, 1.8, { show: 1 }], ['pillar/cloud', 4, 1.6, { show: 0 }],
    ['child girl', 5, 0, { pose: 'points' }, 'smooth', 0.25],
    ['world', 3.6, 0, { at: 'fire', up: 110 }], ['world', 3.8, 3, { zoom: 1.1 }],
  ] },
  // Behind them the ground begins to shake.
  { verse: '2.14.10', lasts: 7.6, cues: [
    [`tent-1 tent-2 tent-3 fire chest ${ANIMALS} ${SITTING} child girl moses pillar beach`, 0, 0.35, { up: 0 }, 'smooth', 0.02],
    ['dunes', 0.1, 0.7, { up: 1 }, 'pop'], ['ridge', 0.25, 0.7, { up: 1 }, 'pop'],
    [list(CROWD), 0.7, 0.4, { up: 1 }, 'pop', 0.08],
    ...thump(1.5, 3), ...thump(2.1, 4), ...thump(2.7, 5), ...thump(3.3, 6),
    ['air', 1.4, 2, { dust: 0.8 }],
    [list(CARS), 1.9, 0, { up: 1 }], [list(CARS), 2, 1.5, { y: 0 }, 'out', 0.16],
    ...puff(1, 2.7, -120, 0.7, 1.6, 1.6), ...puff(2, 2.9, 130, 0.7, 1.6, 1.6), ...puff(3, 3.2, 20, 0.7, 1.4, 1.6), ...puff(4, 3.4, 250, 0.7, 1.6, 1.6),
    ['king-chariot/arm', 4.4, 0.3, { turn: -22 }, 'pop'],
    ['world', 0, 0.4, { zoom: 1 }], ['world', 0.5, 0, { at: 'king-chariot', up: 90 }], ['world', 2.6, 1.9, { zoom: 1.32 }], ['world', 5.4, 1.4, { zoom: 1 }],
    [list(CROWD), 4.3, 0, { pose: 'shouts' }, 'smooth', 0.09],
    // «Do not be afraid. Stand still.»
    ['moses', 5.2, 0, { x: 0, z: 0.16, pose: 'calms' }], ['moses', 5.2, 0.45, { up: 1 }, 'pop'], [list(CROWD), 6.2, 0, { pose: 'looks' }, 'smooth', 0.1],
  ] },
  // The cloud comes between them, dark on that side and light on this one.
  { verse: '2.14.20', lasts: 8.8, cues: [
    ['pillar', 0, 0, { x: -360, z: 0.4, size: 1.1 }], ['pillar/cloud', 0, 0, { show: 1 }], ['pillar/fire pillar/glow', 0, 0, { show: 0 }],
    ['pillar', 0.02, 0, { up: 1 }], ['pillar', 0.05, 2, { x: 0 }],
    ['moses', 0.6, 0, { pose: 'looks' }], ['moses', 0.6, 1.3, { x: -86, z: 0.2, steps: 1 }], ['moses', 1.9, 0, { steps: 0 }],
    ['sky', 0.8, 1.9, 'starry'], ['world', 0.8, 2.2, { night: 0.9 }], ['air', 0.6, 1.2, { dust: 0 }],
    ['pillar/fire pillar/glow', 2.2, 1.1, { show: 1 }], ['pillar/cloud', 2.7, 1, { show: 0 }],
    [list(CROWD), 2.6, 0.4, { up: 0 }, 'smooth', 0.06],
    ['mother', 2.8, 0, { x: -52, z: 0.03 }], ['father', 2.8, 0, { x: 66, z: 0.05 }], ['grandfather', 2.8, 0, { x: 128, z: 0.08 }], ['child', 2.8, 0, { x: -8, z: 0.0, pose: 'sleeps' }], ['girl', 2.8, 0, { x: -118, z: 0.02, pose: 'sleeps', face: -1 }], ['flock', 2.8, 0, { x: 196, z: 0.1 }],
    ['mother father grandfather child girl flock', 3, 0.45, { up: 1 }, 'pop', 0.12],
    ['world', 2, 0, { at: 'pillar', up: 60 }], ['world', 2.2, 4, { zoom: 1.14 }], ['world', 7.6, 1.1, { zoom: 1 }],
  ] },
  // He stretches out his hand, and it blows all night.
  { verse: '2.14.21', lasts: 8.8, cues: [
    [`${list(CARS)} mother father grandfather child girl flock moses`, 0, 0.35, { up: 0 }], ['ridge', 0.1, 0.5, { up: 0 }], ['dunes pillar', 0.2, 0.5, { up: 0 }],
    ['beach', 0.15, 0.7, { up: 1 }, 'pop'], ['sky', 0, 1.2, 'night'], ['world', 0, 1, { night: 0.3 }],
    ['moses', 0.6, 0, { x: -50, z: 0.15 }], ['moses', 0.62, 0.5, { up: 1 }, 'pop'],
    [list(CROWD), 0.8, 0.4, { up: 1 }, 'pop', 0.08],
    ['world', 0.4, 0, { at: 'moses', up: 110 }], ['world', 0.6, 1.8, { zoom: 1.2 }],
    ['moses', 1.9, 0, { pose: 'lifts' }], ['moses', 1.9, 0.2, { y: -7 }, 'out'], ['moses', 2.1, 0.25, { y: 0 }],
    ['air', 2, 1.2, { dust: 1 }], ['moses', 2.2, 0.8, { sways: 1.6 }],
    ['world', 2.6, 1.3, { parted: 0.22 }], ...splash(1, 3.5, 0.7), ...splash(2, 3.9, 0.8), ...splash(3, 4.2, 0.9),
    ['world', 3.9, 3, { parted: 1 }], ['world', 3.4, 2, { zoom: 1 }],
    [list(CROWD), 5.6, 0, { pose: 'shouts' }, 'smooth', 0.12],
    ['world', 6.6, 2.2, { lean: 0.22, night: 0 }], ['moses', 7.4, 0, { pose: 'looks' }], ['air', 7, 1.8, { dust: 0.2 }],
  ] },
  // And they go through, with their children and their animals.
  { verse: '2.14.22', lasts: 11, cues: [
    [`${list(CROWD)} moses`, 0, 0.35, { up: 0 }], ['beach', 0, 0.6, { up: 0 }], ['moses', 0.36, 0, { pose: 'stands' }],
    ['sky', 0.4, 4.5, 'dawn'], ['world', 0, 0.8, { lean: 0 }], ['air', 0, 1, { dust: 0 }],
    ['mother father grandfather', 0.4, 0, { pose: 'walks' }],
    ...ROW.flatMap(([name, at]) => [[name, Math.max(0.4, at), 0, { up: 1, steps: 1 }], [name, Math.min(at + COMES, 10.95), 0, { up: 0, steps: 0 }]]),
    // One of them has never seen such a window.
    ['child', 1.7, 0, { x: -20, z: 1.3, pose: 'runs', face: -1 }], ['child', 1.7, 0, { up: 1, steps: 1 }], ['child', 1.7, 2.3, { x: -84, z: 0.26 }, 'even'], ['child', 4, 0, { steps: 0, pose: 'stands' }],
    ['whale', 3.6, 0, { up: 1 }], ['whale', 3.6, 1.6, { dx: -176 }, 'out'], ['whale/eye', 5.6, 0.09, { wide: 1, size: 0.1 }], ['whale/eye', 5.72, 0.12, { size: 1 }], ['whale', 7.4, 1.7, { dx: -600, y: 10 }], ['whale', 9.2, 0, { up: 0 }],
    ['child', 4.9, 0, { pose: 'points', jumps: 9 }], ['child', 7.7, 0, { pose: 'runs', jumps: 0, steps: 1, face: 1 }], ['child', 7.7, 2.2, { x: -14, z: -0.18 }, 'even'], ['child', 9.95, 0, { up: 0, steps: 0 }],
    ['crab', 7.9, 0.3, { up: 1 }, 'pop'], ['crab', 8.6, 1.9, { x: -120 }, 'even'], ['crab', 10.6, 0, { up: 0 }],
    ['world', 3.6, 0, { at: 'child', up: 70 }], ['world', 3.8, 1.8, { zoom: 1.22 }], ['world', 7.4, 1.6, { zoom: 1 }],
  ] },
  // Those who come after them get no farther: the wheels come off.
  { verse: '2.14.25', lasts: 8.8, cues: [
    [ROW.map(([name]) => name).join(' '), 0, 0, { up: 0, steps: 0 }],
    ['beach', 0, 0.7, { up: 1 }, 'pop'], ['moses', 0.4, 0, { x: 44, z: 0.13, pose: 'looks' }], ['moses', 0.42, 0.45, { up: 1 }, 'pop'],
    [list(CROWD), 0.3, 0, { pose: 'looks' }], [list(CROWD), 0.32, 0.4, { up: 1 }, 'pop', 0.08],
    ['pillar', 0.2, 0, { x: 0, y: -262, z: 0.86, size: 0.9 }], ['pillar', 0.22, 0.8, { up: 1 }], ['pillar/cloud', 0, 0, { show: 0 }],
    ['king-chariot', 0.2, 0, { x: 0, z: 1.9, y: 0 }], ['chariot-1', 0.2, 0, { x: -62, z: 2.05, y: 0 }], ['chariot-2', 0.2, 0, { x: 64, z: 2.1, y: 0 }],
    ['king-chariot chariot-1 chariot-2', 0.5, 0.4, { up: 1 }, 'smooth', 0.12], ['king-chariot', 0.5, 2.5, { z: 0.95 }, 'even'], ['chariot-1', 0.5, 2.5, { z: 1.05 }, 'even'], ['chariot-2', 0.5, 2.5, { z: 1.1 }, 'even'],
    ...thump(1.4, 2), ...thump(2, 3), ...thump(2.6, 4),
    ['world', 0.5, 0, { at: 'king-chariot', up: 60 }], ['world', 0.8, 2.6, { zoom: 1.45 }], ['world', 6.6, 1.4, { zoom: 1 }],
    // Light falls on them from the pillar.
    ['pillar/glow', 2.9, 0.4, { size: 1.3 }, 'out'], ['pillar/glow', 3.4, 1.4, { size: 1 }], ['beam', 2.7, 0, { x: 0, z: 0.9, size: 0.9, wide: 1.5, show: 0, up: 1 }], ['beam', 2.8, 0.7, { show: 0.85 }], ['beam', 6.4, 1, { show: 0 }], ['beam', 7.5, 0, { up: 0 }],
    // One wheel, and another, and the king's.
    ...[['wheel-1', 'chariot-1', 'wheel-l', 3.4, -90, -150, -8], ['wheel-2', 'chariot-2', 'wheel-r', 3.9, 90, 158, 9], ['wheel-3', 'king-chariot', 'wheel-l', 4.4, -30, -74, -10]].flatMap(([wheel, car, off, at, x, to, tilts]) => [
      [`${car}/${off}`, at, 0, { show: 0 }], [car, at, 0.35, { turn: tilts }, 'fall'], ...thump(at + 0.3, 3),
      [wheel, at, 0, { up: 1, x, z: 0.92, size: 0.72 }], [wheel, at + 0.02, 1.5, { x: to, z: 0.34 }, 'out'], [wheel, at + 1.5, 0.35, { turn: 0, fall: 1 }, 'fall'], [wheel, at + 2.6, 0.4, { show: 0 }], [wheel, at + 3, 0, { up: 0 }],
    ]),
    // They run back the way they came.
    ['king-chariot chariot-1 chariot-2', 5.3, 0.4, { up: 0 }, 'fall', 0.14],
    ...[['runner-1', 'chariot-1', -62, -24], ['runner-2', 'chariot-2', 64, 30], ['runner-3', 'king-chariot', 0, 4]].flatMap(([name, car, x, to], i) => [
      [`${car}/driver ${car}/arm`, 5.1 + i * 0.1, 0, { show: 0 }], [name, 5.1 + i * 0.1, 0, { x, z: 1, up: 1, face: i === 1 ? 1 : -1, steps: 1 }], [name, 5.4 + i * 0.1, 2.4, { x: to, z: 2.5 }, 'even'], [name, 7.2 + i * 0.1, 0.5, { show: 0 }], [name, 7.8 + i * 0.1, 0, { up: 0 }],
    ]),
  ] },
  // At daybreak the sea goes back to its place.
  { verse: '2.14.27', lasts: 7.6, cues: [
    ['pillar', 0, 1, { show: 0 }], ['pillar', 1, 0, { up: 0 }],
     ['moses', 1.4, 0, { pose: 'lifts' }], ['moses', 1.4, 0.2, { y: -7 }, 'out'], ['moses', 1.6, 0.25, { y: 0 }],
    ['world', 1.9, 1.05, { parted: 0 }, 'fall'], ...thump(2.7, 9),
    ...splash(4, 2.62, 1.05), ...splash(3, 2.7, 1.15), ...splash(2, 2.8, 1.1), ...splash(1, 2.92, 0.9),
    [list(CROWD), 2.8, 0, { pose: 'shouts' }, 'smooth', 0.07], [list(CROWD), 4.4, 0, { pose: 'looks' }, 'smooth', 0.16], ['moses', 4.2, 0, { pose: 'looks' }],
    ['sky', 3.4, 2.8, 'sunrise'], ['air', 4.4, 1.6, { birds: 1 }],
  ] },
  // And Miriam takes a timbrel in her hand.
  { verse: '2.15.20', lasts: 9.2, cues: [
    [list(CROWD), 0, 0.35, { up: 0 }, 'smooth', 0.03], ['moses', 0, 0.35, { up: 0 }],
    ['sky', 0.6, 3, 'gold'],
    ['miriam', 0.4, 0.5, { up: 1 }, 'pop'], ['miriam', 1.3, 0, { pose: 'dances' }],
    ['miriam/held', 1.3, 0, { size: 1.14 }], ['miriam/held', 1.32, 0.5, { size: 1 }, 'ring'],
    [list(DANCERS), 1.9, 0.4, { up: 1 }, 'pop', 0.22],
    ['child', 2.8, 0, { x: -156, z: 0.0, pose: 'points', jumps: 14, face: 1 }], ['girl', 2.8, 0, { x: 156, z: 0.0, pose: 'points', jumps: 13, face: 1 }], ['child girl', 2.82, 0.4, { up: 1 }, 'pop', 0.2],
    ['moses', 3.4, 0, { x: -196, z: 0.17, pose: 'calms' }], ['moses', 3.42, 0.5, { up: 1 }, 'pop'], ['grandfather', 3.5, 0, { x: 204, z: 0.17, pose: 'walks', steps: 0, face: -1 }], ['grandfather', 3.52, 0.5, { up: 1 }, 'pop'],
    ['world', 0, 0, { at: 'miriam', up: 80 }], ['world', 0.8, 2.2, { zoom: 1.24 }], ['world', 5.6, 2.4, { zoom: 1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
const between = (a, b, t) => a + (b - a) * t;

/** Four legs, two and two, and the heads go with them. */
function gallops(of, name, time, seed, much) {
  const step = swing(time, 15, seed);
  of(`${name}/legs-a`).y -= Math.max(0, step) * 13 * much;
  of(`${name}/legs-b`).y -= Math.max(0, -step) * 13 * much;
  of(`${name}/horse-l`).y -= Math.abs(step) * 5 * much;
  of(`${name}/horse-r`).y -= Math.abs(swing(time, 15, seed + 1)) * 5 * much;
  of(`${name}/driver`).y -= Math.abs(swing(time, 15, seed + 0.6)) * 3 * much;
}

export function moves({ time, beat, since, during, of, world }) {
  // The pillar is never quite still, neither as cloud nor as fire.
  of('pillar/cloud').wide = 1 + 0.03 * swing(time, 1.1);
  of('pillar/fire').wide = 1 + 0.035 * swing(time, 5.2);
  of('pillar/glow').size *= 1 + 0.04 * swing(time, 3.1);
  of('fire').wide = 1 + 0.05 * swing(time, 7);

  if (beat === CAMP) {
    // The children run round the fire.
    for (const [name, from] of [['child', 0], ['girl', 2.4]]) {
      const round = since * 1.7 + from;
      if (since < 5 + (name === 'girl' ? 0.25 : 0)) Object.assign(of(name), { x: 14 + 62 * Math.cos(round), z: 0.05 + 0.05 * Math.sin(round), face: Math.sin(round) > 0 ? -1 : 1 });
      else Object.assign(of(name), { x: name === 'girl' ? 62 : -26, z: 0.0 });
    }
  }
  CARS.forEach((name, i) => {
    const drives = beat === ARMY ? 1 - during(ARMY, 3.5 + i * 0.16, 0.5) : beat === WHEELS ? 1 - during(WHEELS, 3 + i * 0.3, 0.4) : 0;
    if (drives > 0) gallops(of, name, time, i * 1.7, drives);
    // They paw the ground, and wait.
    else if (beat === ARMY) of(`${name}/horse-${i % 2 ? 'l' : 'r'}`).y -= 3 * Math.max(0, swing(time, 2.6, i * 2.1));
  });
  // It blows, and the water will not be still.
  if (beat === WIND) world.shake += 1.6 * during(WIND, 2.6, 1) * (1 - during(WIND, 6.4, 1));

  if (beat === THROUGH) {
    for (const [name, at, from, to] of ROW) {
      const t = Math.min(Math.max((since - at) / COMES, 0), 1);
      const it = of(name);
      Object.assign(it, { x: between(from, to, t), y: 0, z: between(1.7, -0.18, t), size: 1, face: to < 0 ? -1 : 1 });
      it.show *= Math.min(t * 9, 1);
    }
    of('crab/claw-l').turn += 16 * swing(time, 6);
    of('crab/claw-r').turn -= 16 * swing(time, 6, 1);
    of('whale').y += 5 * swing(time, 1.4);
    of('whale/tail').turn += 13 * swing(time, 2.6);
    of('whale/fin').turn += 12 * swing(time, 1.9);
  }
  // The wheels roll until they fall over.
  for (const [name, at, way] of [['wheel-1', 3.4, -1], ['wheel-2', 3.9, 1], ['wheel-3', 4.4, -1]]) if (beat === WHEELS && since < at + 1.5) of(name).turn += way * 420 * (1 - (1 - Math.min(Math.max((since - at) / 1.5, 0), 1)) ** 2);

  if (beat === SONG) {
    // Miriam first, and the others in a ring behind her.
    DANCERS.forEach((name, i) => {
      const round = since * 0.95 + (i * Math.PI * 2) / DANCERS.length;
      Object.assign(of(name), { x: 116 * Math.cos(round), z: 0.16 + 0.09 * Math.sin(round), face: Math.sin(round) > 0 ? -1 : 1 });
      of(name).y -= 11 * Math.abs(swing(time, 5.2, i * 0.8));
    });
    const dances = during(SONG, 1.3, 0.3);
    of('miriam').y -= 12 * dances * Math.abs(swing(time, 5.2));
    of('miriam').turn += 4 * dances * swing(time, 2.6);
    if (dances) of('miriam').face = swing(time, 1.3) > 0 ? 1 : -1;
  }
}
