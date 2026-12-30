// David and Goliath, 1 Samuel 17, as it is told at its stop on the walk, without
// words (docs/claude/vandring.md). A beat is one picture of the story: the verse it
// shows, how long it lasts in seconds, and its cues: [who, when, for how long, what
// becomes of it, how, seconds between each of them]. `x` is from the road, `y` up from
// the ground (minus), `z` how far ahead; 200 is half the picture. `dx` is an `x` that
// stays the same on a wide screen.

const ISRAEL = 'isr-1 isr-3 isr-2 isr-4 isr-5';
const PHILISTINES = 'phi-1 phi-3 phi-2 phi-4 phi-5';
const FLAGS = { left: 'ban-l2 ban-l1 ban-l3', right: 'ban-r2 ban-r1 ban-r3' };
const SHEEP = 'sheep sheep-2 sheep-3';
/** The beats, by what happens in them. */
const [VALLEY, GIANT, SHOUT, BOY, NIGHT, BROOK, MEETING, STONE, JOY] = [0, 1, 2, 3, 4, 5, 6, 7, 8];

const hill = { behind: true, own: true };
export const cast = {
  'hill-l2': hill, 'hill-r2': hill, 'hill-l1': hill, 'hill-r1': hill,
  // Seen over the crest before he is on the road, and as a shadow in the night.
  'far-goliath': { like: 'goliath', behind: true, sharp: 0.8 },
  'night-goliath': { like: 'goliath', tones: ['#0d1430', '#121a3b', '#1b2650', '#24326a', '#2f3f78'], sharp: 1.25 },
  // One among many on the hill, until all the others bend.
  'far-david': { like: 'david', pose: 'staff', on: 'hill-l1 0 0', over: 1, lit: true },
  goliath: { shadow: 78 }, bearer: { shadow: 44, over: 2 },
  david: { shadow: 34, over: 5 }, 'david-kneel': { shadow: 44, over: 4 },
  lion: { shadow: 110 }, bear: { shadow: 60 },
  sheep: { shadow: 16, over: 6 }, 'sheep-2': { like: 'sheep', shadow: 14, over: 1 }, 'sheep-3': { like: 'sheep', shadow: 14, over: 6 },
  'stone-1': { sharp: 1.5, over: 8 }, 'stone-2': { sharp: 1.5, over: 8 }, 'stone-3': { sharp: 1.5, over: 8 }, 'stone-4': { sharp: 1.5, over: 8 }, 'stone-5': { sharp: 1.5, over: 8 },
  brook: { over: 1 },
  shot: { over: 20 }, burst: { over: 19, sharp: 0.8 }, helmet: { shadow: 26, over: 9 },
  'dust-1': { over: 12 }, 'dust-2': { over: 12 }, 'dust-3': { over: 12 }, 'dust-4': { over: 12 },
  voice: { over: 3 }, beam: { over: 3 },
};

export const poses = {
  david: {
    staff: 'legs-stand body head arm-staff arm-hang',
    ready: 'legs-stand body head arm-staff arm-hang sling-held',
    speaks: 'legs-stand body head arm-point arm-hang sling-held',
    walks1: 'legs-run1 body head arm-staff arm-hang',
    walks2: 'legs-run2 body head arm-staff arm-hang',
    runs1: 'legs-run1 arm-up body head arm-back trail sling',
    runs2: 'legs-run2 arm-up body head arm-back trail sling',
    whirls: 'legs-stand arm-up body head arm-back trail sling',
    thrown: 'legs-run2 body head arm-point arm-back',
    stands: 'legs-stand body head arm-point arm-hang',
    cheers: 'legs-stand arm-up body head arm-left-up',
  },
};

/** Where he stands. */
const HERE = 72;

export const first = {
  'hill-l2': { z: 1.7 }, 'hill-r2': { z: 1.7 }, 'hill-l1': { z: 0.9 }, 'hill-r1': { z: 0.9 },
  'far-goliath': { z: 1.3, x: 196 },
  goliath: { z: 0.85, x: 12 },
  bearer: { z: 0.75, x: 80 },
  'far-david': { dx: -80, y: -70, size: 0.42 },
  david: { pose: 'staff', dx: -124, z: 0.8 },
  'david-kneel': { x: -92 },
  lion: { x: -60, dx: -160, z: 0.24 }, bear: { x: 122, z: 0.26 },
  sheep: { x: -50, z: -0.02 }, 'sheep-2': { x: 52, z: 0.08, face: -1, size: 0.9 }, 'sheep-3': { x: 74, z: -0.03, face: -1 },
  beam: { x: 4, z: 0.02 },
  'night-goliath': { x: 6, z: 0.72, size: 1.62 },
  brook: { z: 0.13 },
  sky: { is: 'noon' },
};

/** Dust where something meets the ground: `n` is which of the four drawings. */
const puff = (n, at, x, z, size, over = 1.1) => [
  [`dust-${n}`, at, 0, { up: 1, x, z, size: size * 0.35, show: 0.95, y: 4 }],
  [`dust-${n}`, at + 0.01, over, { size, y: -14 * size }, 'out'],
  [`dust-${n}`, at + over * 0.25, over * 0.75, { show: 0 }],
];

/** The giant's steps: behind the hill first, and then down the road. */
const STEPS = { far: 0.5, near: 3, each: 0.64 };
const farSteps = [156, 112, 66, 18].map((x, i) => ['far-goliath', STEPS.far + i * STEPS.each, STEPS.each * 0.86, { x }]);
const nearSteps = [[0.56, 30], [0.33, 46], [0.14, 60], [0, HERE]].map(([z, x], i) => ['goliath', STEPS.near + i * STEPS.each, STEPS.each * 0.86, { z, x }]);

/** Five smooth stones: out of the water, into the light, and into the bag. */
const stones = [[-34, -100], [6, -144], [51, -164], [96, -144], [134, -100]].flatMap(([x, y], i) => {
  const [who, up, back] = [`stone-${i + 1}`, 1.7 + i * 0.56, 5 + i * 0.18];
  return [
    [who, up, 0, { up: 1, x: -92, dx: 46, y: -26, size: 0.3 }],
    [who, up + 0.01, 0.6, { x, dx: 0, y, size: 1.25 }, 'out'],
    [`${who}/glint`, up + 0.25, 0.3, { show: 1, size: 1 }, 'out'],
    [`${who}/glint`, up + 0.55, 0.7, { show: 0, size: 0.4 }],
    [who, back, 0.55, { x: -92, dx: -22, y: -40, size: 0.25 }],
    [who, back + 0.55, 0, { up: 0 }],
  ];
});
for (let i = 1; i <= 5; i++) first[`stone-${i}/glint`] = { show: 0, size: 0.2 };

/** When the stone leaves the sling, how long it flies, and where David stands then. It is gone in the light before it reaches anyone. */
const THROW = { from: 2.3, over: 1.2, x: -88, short: 44 };

export const beats = [
  // Two armies on two hills, and the valley between them.
  { verse: '9.17.3', lasts: 5, cues: [
    ['hill-l2 hill-r2', 0.05, 1.1, { up: 1 }, 'pop', 0.12],
    ['hill-l1 hill-r1', 0.4, 1.1, { up: 1 }, 'pop', 0.12],
    ['isr-3 phi-3 isr-5 phi-5', 1.35, 0.7, { up: 1 }, 'pop', 0.13],
    ['ban-l2 ban-r2', 1.8, 0.6, { up: 1 }, 'pop', 0.13],
    ['isr-1 phi-1 isr-2 phi-2 isr-4 phi-4', 2, 0.7, { up: 1 }, 'pop', 0.14],
    ['far-david', 2.5, 0.6, { up: 1 }, 'pop'],
    ['ban-l1 ban-r1 ban-l3 ban-r3', 2.9, 0.6, { up: 1 }, 'pop', 0.13],
    ['world', 0, 4.8, { lean: 0.12 }],
  ] },
  // Something comes behind the hill, and then it is on the road.
  { verse: '9.17.4', lasts: 7.4, cues: [
    ['sky', 0.2, 5.5, 'storm'], ['air', 0.5, 0.5, { birds: 1 }], ['air', 3.4, 1.6, { birds: 0 }],
    ['far-goliath', 0.15, 0.6, { up: 1 }, 'pop'],
    ['world', 0, 0, { at: 'far-goliath', up: 130 }], ['world', 0.2, 1.3, { zoom: 1.4 }], ['world', 2.3, 1.7, { zoom: 1 }],
    ...farSteps,
    ['far-goliath', STEPS.near, 0, { up: 0 }],
    ['goliath', STEPS.near, 0, { up: 1 }],
    ...nearSteps,
    ['world', 2.6, 3.4, { lean: 0 }],
    ['bearer', 3.9, 0.5, { up: 1 }, 'pop'],
    ['bearer', 4.1, 1.9, { z: -0.03, x: 146 }],
    ...puff(1, 3.58, 30, 0.5, 0.5), ...puff(2, 4.22, 46, 0.3, 0.65), ...puff(3, 4.86, 60, 0.1, 0.8), ...puff(4, 5.5, HERE, -0.03, 0.95),
    // The spear is planted.
    ['goliath/spear goliath/arm-r', 3, 0.3, { y: -15 }],
    ['goliath/spear goliath/arm-r', 6, 0.22, { y: 0 }, 'fall'],
    ...puff(1, 6.2, 122, -0.04, 0.6),
  ] },
  // His voice goes over the valley, and Israel bends like grass. One does not.
  { verse: '9.17.10', lasts: 7, cues: [
    ['sky', 0.4, 2.6, 'red'],
    ['world', 0.3, 5, { lean: 0.13 }],
    ['goliath/spear', 0.35, 0.4, { y: -46 }, 'out'],
    ['goliath/arm-r', 0.35, 0.4, { turn: -22, y: -6 }, 'out'],
    ['voice', 0.7, 0, { up: 1, x: HERE, dx: -26, y: -236, z: 0.02 }],
    ['world', 0, 0, { at: 'goliath', up: 236 }], ['world', 0.4, 0.6, { zoom: 1.12 }, 'out'], ['world', 2.3, 1, { zoom: 1.04 }], ['world', 3.4, 0.5, { zoom: 1.2 }, 'out'], ['world', 5.2, 1.3, { zoom: 1 }],
    [ISRAEL, 1.0, 0.35, { up: 0.52 }, 'out', 0.11], [ISRAEL, 2.4, 0.8, { up: 0.8 }, 'smooth', 0.1],
    [FLAGS.left, 1.0, 0.35, { turn: -24 }, 'out', 0.12], [FLAGS.left, 2.3, 0.8, { turn: -5 }, 'smooth', 0.1],
    [ISRAEL, 3.9, 0.35, { up: 0.36 }, 'out', 0.11],
    [FLAGS.left, 3.9, 0.35, { turn: -30 }, 'out', 0.12], [FLAGS.left, 5.4, 0.9, { turn: -12 }, 'smooth', 0.1],
    ['goliath/spear', 5.7, 0.5, { y: 0 }], ['goliath/arm-r', 5.7, 0.5, { turn: 0, y: 0 }],
    ['voice', 6.4, 0, { up: 0 }],
  ] },
  // The one who stands is a boy with a staff. He comes down the hill, and the giant laughs.
  { verse: '9.17.32', lasts: 8.1, cues: [
    ['sky', 0.6, 2.4, 'storm'], ['world', 0, 2.4, { lean: 0.06 }],
    ['world', 0, 0, { at: 'far-david', up: 60 }], ['world', 0, 1.3, { zoom: 1.9 }], ['world', 2, 2.2, { zoom: 1 }],
    [ISRAEL, 1.7, 0.8, { up: 0.82 }, 'smooth', 0.14], [FLAGS.left, 1.6, 0.9, { turn: -3 }],
    ['far-david', 1.7, 1.5, { dx: -70, y: 4, size: 0.56 }, 'even'], ['far-david', 3.2, 0, { up: 0 }],
    ['david', 3.2, 0, { up: 1, pose: 'walks1' }], ['david', 3.2, 2.1, { x: -112, dx: 0, z: 0 }, 'even'], ['david', 5.3, 0, { pose: 'staff' }],
    ['goliath/head', 4.2, 0.7, { turn: -8 }],
    ['david/arm-staff', 5.6, 0.35, { y: -12 }, 'out'], ['david/arm-staff', 7.1, 0.16, { y: 0 }, 'fall'],
    ...puff(1, 7.24, -112, -0.02, 0.32),
    ['goliath/head', 7.3, 0.5, { turn: 0 }],
  ] },
  // What he remembers: the night, the sheep, the lion and the bear, and a light.
  { verse: '9.17.37', lasts: 9.4, cues: [
    ['sky', 0, 1.4, 'starry'],
    ['world', 0, 1.2, { night: 0.36, lean: 0.05 }],
    ['world', 0, 0, { at: 'david', up: 0 }], ['world', 0.5, 2, { zoom: 1.35 }], ['world', 6.3, 2, { zoom: 1 }],
    [`${ISRAEL} ${PHILISTINES}`, 0, 0.45, { up: 0 }, 'smooth', 0.05], [`${FLAGS.left} ${FLAGS.right}`, 0.05, 0.45, { up: 0, turn: 0 }, 'smooth', 0.05],
    ['goliath bearer', 0.1, 0.6, { up: 0 }, 'smooth', 0.1],
    ['david', 0.35, 0.9, { x: 4, z: 0.03 }],
    [SHEEP, 1.05, 0.5, { up: 1 }, 'pop', 0.14],
    ['lion', 2.1, 0.55, { up: 1 }, 'pop'], ['lion', 2.1, 0.7, { dx: -78 }, 'out'],
    ['bear', 3.2, 0.7, { up: 1 }, 'pop'],
    ['david', 2.4, 0.3, { face: -1 }], ['david', 3.5, 0.3, { face: 1 }],
    ['beam', 4.5, 0, { up: 1, show: 0 }], ['beam', 4.51, 1.2, { show: 1 }],
    ['david/arm-staff', 4.6, 0.45, { y: -11, turn: -9 }, 'out'],
    ['lion', 5.2, 0.3, { turn: -5 }, 'out'], ['lion', 5.4, 0.5, { up: 0 }, 'fall'],
    ['bear', 5.8, 0.3, { turn: 5 }, 'out'], ['bear', 6, 0.5, { up: 0 }, 'fall'],
    ['david/arm-staff', 6.4, 0.6, { y: 0, turn: 0 }],
    ['night-goliath', 6.7, 1.4, { up: 1 }],
  ] },
  // The brook, and five smooth stones.
  { verse: '9.17.40', lasts: 8.8, cues: [
    ['night-goliath', 0, 0.6, { up: 0 }], [SHEEP, 0.1, 0.35, { up: 0 }], ['beam', 0, 0.6, { show: 0 }], ['beam', 0.6, 0, { up: 0 }],
    ['sky', 0, 1.6, 'morning'], ['world', 0.1, 1.4, { night: 0, lean: 0.1 }],
    ['world', 0, 0, { at: 'david-kneel', up: 0 }], ['world', 0.9, 1.6, { zoom: 1.24 }], ['world', 6, 1.8, { zoom: 1 }],
    ['david', 0.3, 0.35, { up: 0 }],
    ['brook', 0.45, 0.8, { up: 1 }, 'pop'],
    ['david-kneel', 0.8, 0.55, { up: 1 }, 'pop'],
    ['air', 0.6, 1.6, { birds: 1 }],
    ...stones,
    [`${ISRAEL} ${PHILISTINES}`, 3, 0.6, { up: 1 }, 'pop', 0.12], [`${FLAGS.left} ${FLAGS.right}`, 3.8, 0.5, { up: 1 }, 'pop', 0.1],
    ['david-kneel', 6.6, 0.4, { up: 0 }],
    ['david', 6.6, 0, { pose: 'ready', x: -92, z: 0 }], ['david', 6.85, 0.5, { up: 1 }, 'pop'],
    ['brook', 7.4, 0.6, { up: 0 }],
    ['david', 7.6, 0.9, { x: -112 }],
  ] },
  // Sword and spear and javelin on one side. On the other a boy, and the light.
  { verse: '9.17.45', lasts: 8.2, cues: [
    ['air', 0, 0.6, { birds: 0 }], ['air', 0.2, 1, { dust: 1 }],
    ['sky', 0, 1.4, 'storm'],
    ['goliath', 0.25, 0.7, { up: 1 }, 'pop'], ['bearer', 0.6, 0.5, { up: 1 }, 'pop'],
    ...puff(1, 0.8, HERE - 14, -0.02, 0.8), ...puff(2, 0.85, HERE + 14, -0.02, 0.8),
    ['world', 0, 1, { lean: 0 }], ['world', 1.5, 6.5, { lean: 0.15 }],
    ['world', 0, 0, { at: 'goliath', up: 150 }], ['world', 3.6, 4.4, { zoom: 1.1 }],
    [ISRAEL, 0.8, 0.5, { up: 0.6 }, 'out', 0.1],
    ['goliath', 1.6, 1, { turn: -3 }], ['goliath/spear', 1.4, 0.5, { y: -20 }, 'out'],
    ['david', 3.5, 0, { pose: 'speaks' }],
    ['david/arm-point', 3.5, 0, { turn: 40 }], ['david/arm-point', 3.51, 0.5, { turn: 0 }, 'pop'],
    ['sky', 3.4, 2.4, 'sunrise'], ['air', 3.6, 1.4, { dust: 0 }],
    [ISRAEL, 4.4, 0.7, { up: 1 }, 'pop', 0.16], [FLAGS.left, 4.8, 0.7, { turn: 0 }, 'pop', 0.12],
    ['goliath', 4.2, 1.2, { turn: 0 }], ['goliath/spear', 4.8, 0.9, { y: 0 }],
  ] },
  // The stone. Nobody is seen hit: there is a light, and the paper falls.
  { verse: '9.17.49', lasts: 8.6, cues: [
    ['david', 0.1, 0, { pose: 'runs1' }],
    ['david', 0.1, 1.7, { x: THROW.x }, 'even'],
    ['goliath/spear', 0.5, 0.5, { y: -34 }, 'out'], ['goliath/arm-r', 0.5, 0.5, { turn: -16 }, 'out'],
    ['world', 0.2, 2, { lean: 0.2 }], ['world', 0, 0.8, { zoom: 1 }], ['world', 1, 0, { up: 230 }], ['world', 2.1, 1.3, { zoom: 1.34 }], ['world', 4.1, 0.9, { zoom: 1 }],
    ['david', THROW.from, 0, { pose: 'thrown' }],
    ['shot', THROW.from, 0, { up: 1 }],
    ['shot', THROW.from + THROW.over, 0, { up: 0 }],
    // While it flies the valley holds its breath.
    ['sky', THROW.from, 1.2, 'gold'], ['world', THROW.from, 0.8, { night: 0.26 }], ['world', 3.5, 0.5, { night: 0 }],
    ['burst', 3.2, 0, { up: 1, x: HERE, dx: -34, y: -250, size: 0.15, show: 0 }],
    ['burst', 3.21, 0.62, { size: 1, show: 1 }, 'smooth'], ['burst/star', 3.2, 1.8, { turn: 28 }, 'out'], ['burst/star', 4, 0.8, { size: 0.2, show: 0 }], ['burst', 4.1, 1.3, { size: 1.3, show: 0 }], ['burst', 5.5, 0, { up: 0 }],
    ['sky', 3.35, 0.6, 'blinding'], ['sky', 4.6, 2.4, 'day'],
    ['goliath', 4, 0.7, { turn: 2.5 }], ['goliath/head', 3.8, 0.6, { turn: 7 }], ['goliath/spear goliath/arm-r', 4, 0.9, { turn: 9 }],
    ['goliath', 4.7, 0.75, { fall: 1 }, 'fall'], ['goliath', 5.5, 0, { up: 0 }],
    ...puff(1, 5.26, HERE - 62, -0.03, 1.5, 1.9), ...puff(2, 5.28, HERE + 46, -0.03, 1.6, 2), ...puff(3, 5.3, HERE - 6, -0.04, 1.9, 2.2), ...puff(4, 5.4, HERE - 20, 0.05, 1.9, 1.9),
    ['bearer', 4.5, 0.25, { face: -1 }], ['bearer', 4.8, 1.3, { x: 330, z: 0.3 }], ['bearer', 5.9, 0.4, { up: 0 }],
    [PHILISTINES, 5.5, 0.4, { up: 0.6 }, 'out', 0.1],
    ['helmet', 5.45, 0, { up: 1, x: 66, y: -40, turn: -200 }],
    ['helmet', 5.46, 1.3, { x: -18, turn: 0 }, 'out'], ['helmet', 5.46, 0.5, { y: 0 }, 'fall'],
    ['david', 6.6, 0, { pose: 'stands' }],
  ] },
  // With a sling and a stone. The helmet lies where the stop's own picture stands up again.
  { verse: '9.17.50', lasts: 7.4, cues: [
    ['sky', 0, 1.2, 'noon'], ['air', 0.4, 1.4, { birds: 1, petals: 1 }],
    ['world', 0, 3, { lean: 0 }], ['world', 0, 0, { at: 'david', up: 0 }], ['world', 0.9, 1.4, { zoom: 1.25 }], ['world', 3, 3.6, { zoom: 1 }],
    [PHILISTINES, 0.3, 0.4, { up: 0 }, 'smooth', 0.28], [FLAGS.right, 0.5, 0.4, { up: 0 }, 'smooth', 0.3],
    ['david', 0.2, 0, { pose: 'runs1' }], ['david', 0.2, 1.1, { x: 22 }, 'even'], ['david', 1.3, 0, { pose: 'cheers' }],
    ['helmet', 0.6, 0.7, { x: -58, size: 1.35 }], ['helmet', 0.6, 0.35, { turn: -14 }], ['helmet', 0.95, 0.35, { turn: 0 }],
  ] },
];

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
/** A step: up from 0 and down again at 1. */
const hop = (t) => (t <= 0 || t >= 1 ? 0 : 4 * t * (1 - t));
/** `n` steps while `t` goes from 0 to 1. */
const steps = (t, n) => (t <= 0 || t >= 1 ? 0 : Math.abs(Math.sin(t * Math.PI * n)));
/** What the ground does after something heavy: `t` in seconds after it. */
const thump = (t, high) => (t < 0 || t > 0.6 ? 0 : high * Math.exp(-t * 7) * (0.5 + 0.5 * Math.cos(t * 34)));

/** Before the story: two steps, far away. */
export const before = (rested) => thump(rested - 1.1, 2.2) + thump(rested - 1.72, 3.6);

/** What goes on all the time, and what is too quick for a list: breath, wind, steps, the sling. */
export function moves({ time, beat, during, since, spread, of, world }) {
  const shakes = (n, at, high) => { if (beat === n) world.shake += thump(since - at, high); };

  // The banners in the wind, and the armies that are never quite still.
  ['ban-l1', 'ban-l2', 'ban-l3', 'ban-r1', 'ban-r2', 'ban-r3'].forEach((name, i) => {
    const cloth = of(`${name}/cloth`);
    cloth.turn += 5 * swing(time, 2.3, i * 1.3);
    cloth.wide = 1 - 0.09 * (1 + swing(time, 3.1, i * 2.1));
  });
  const laughs = hop(during(BOY, 5.3, 1.9));
  const cheers = Math.max(during(GIANT, 5.2, 0.4) - during(GIANT, 6.9, 0.4), during(SHOUT, 0.9, 0.3) - during(SHOUT, 5.4, 0.6), laughs);
  PHILISTINES.split(' ').forEach((name, i) => { of(name).y -= cheers * 9 * Math.abs(swing(time, 5, i * 1.1)); });
  if (beat === JOY) ISRAEL.split(' ').forEach((name, i) => { of(name).y -= 13 * Math.abs(swing(time, 5.4, i * 0.9)); });

  // Goliath: he walks from side to side like something that is carried, and the ground answers.
  const far = of('far-goliath');
  const giant = of('goliath');
  for (let i = 0; i < 4; i++) {
    const a = during(GIANT, STEPS.far + i * STEPS.each, STEPS.each * 0.9);
    const b = during(GIANT, STEPS.near + i * STEPS.each, STEPS.each * 0.9);
    const side = i % 2 ? 1 : -1;
    far.y -= 16 * hop(a);
    far.turn += side * 4 * hop(a);
    giant.y -= 12 * hop(b);
    giant.turn += side * 3.4 * hop(b);
    const leg = of(`goliath/${side < 0 ? 'leg-l' : 'leg-r'}`);
    leg.y -= 20 * hop(b);
    leg.turn += side * 6 * hop(b);
    of('goliath/cloak').turn -= side * 2.5 * hop(b);
    shakes(GIANT, STEPS.far + (i + 0.86) * STEPS.each, 1 + i * 0.5);
    shakes(GIANT, STEPS.near + (i + 0.86) * STEPS.each, 3.2 + i * 0.8);
  }
  shakes(GIANT, 6.2, 5);
  shakes(BOY, 7.24, 1.4);
  shakes(MEETING, 0.85, 6);
  shakes(STONE, 5.38, 9);
  const shouts = hop(during(SHOUT, 0.8, 1.2)) + hop(during(SHOUT, 3.7, 1.4));
  world.shake += 1.6 * shouts * (1 + swing(time, 46));
  of('goliath/head').turn += 1.4 * swing(time, 1.3) - 6 * shouts + 7 * laughs * swing(time, 17);
  of('goliath/arm-l').turn += 2 * swing(time, 1.1, 1);
  of('goliath/cloak').turn += 1.2 * swing(time, 0.9);
  giant.y -= 5 * laughs * Math.abs(swing(time, 8.5));
  // What he shouts goes out in rings, one after the other.
  ['w1', 'w2', 'w3'].forEach((ring, i) => {
    const out = Math.max(during(SHOUT, 0.72 + i * 0.3, 1.5) % 1, during(SHOUT, 3.62 + i * 0.3, 1.7) % 1);
    Object.assign(of(`voice/${ring}`), { size: 0.35 + 2 * out, show: Math.min(out * 9, 1) * 0.85 * (1 - out) });
  });

  of('bearer').y -= 9 * steps(during(GIANT, 4.1, 1.9), 5) + 12 * steps(during(STONE, 4.8, 1.3), 5) + 5 * laughs * Math.abs(swing(time, 9.5, 1));
  of('bearer/shield').turn += 7 * swing(time, 11) * hop(during(SHOUT, 1.6, 2)) + 1.5 * swing(time, 1.7);

  // The night: they breathe, and look.
  of('lion/tail').turn += 9 * swing(time, 2.2);
  of('lion/head').turn += 5 * swing(time, 1.6);
  of('lion/paw').turn += 9 * swing(time, 2.6, 1);
  of('bear/head').turn += 5 * swing(time, 1.4, 2);
  of('bear/arm-l').turn += 11 * swing(time, 2.1);
  of('bear/arm-r').turn += 11 * swing(time, 2.1, 2.4);
  SHEEP.split(' ').forEach((name, i) => { of(name).y -= 3 * Math.abs(swing(time, 1.9, i * 1.4)); });
  of('beam/narrow').show = 0.86 + 0.14 * swing(time, 1.1);

  // The brook.
  of('brook/glints').x += 16 * swing(time, 1.2);
  of('david-kneel/arm').turn += 26 * steps(during(BROOK, 1.4, 2.8), 5) - 8;
  for (let i = 1; i <= 5; i++) {
    of(`stone-${i}`).y += 4 * swing(time, 1.7, i);
    of(`stone-${i}/glint`).turn = 40 * swing(time, 0.9, i);
  }

  // David comes down the hill, and later he runs, and the sling goes round, faster and faster.
  const [little, david] = [of('far-david'), of('david')];
  little.y -= 7 * hop(during(BOY, 1.2, 0.4)) + 6 * steps(during(BOY, 1.7, 1.5), 5);
  little.turn += 3 * swing(time, 7) * hop(during(BOY, 1.7, 1.5));
  const walks = during(BOY, 3.2, 2.1);
  david.y -= 8 * steps(walks, 6);
  if (david.pose === 'walks1' && Math.floor(walks * 6) % 2) david.pose = 'walks2';
  if (david.pose === 'runs1') {
    const stride = time * 7;
    if (Math.floor(stride) % 2) david.pose = 'runs2';
    david.y -= 9 * Math.abs(Math.sin(stride * Math.PI));
    if (beat === STONE && since > 1.8) david.pose = 'whirls';
  }
  const round = during(STONE, 0.1, THROW.from - 0.1);
  of('david/sling').turn = -90 + 360 * 4.4 * round ** 1.5;
  of('david/trail').turn = of('david/sling').turn;
  of('david/trail').show = beat === STONE ? round : 0;
  if (beat === JOY && since > 1.3) david.y -= 17 * Math.abs(swing(since - 1.3, 4.6)) * Math.max(0, 1 - (since - 1.3) / 4.5);
  of('david/head').turn += 2 * swing(time, 1.2);

  // The stone, slower than a stone: from the sling to the light, in a bend. Where they stand close it goes out and in again.
  const flown = during(STONE, THROW.from, THROW.over);
  const [from, to] = [[THROW.x * spread + 58, -112], [HERE * spread - THROW.short, -250]];
  const bend = [Math.min(from[0] + (to[0] - from[0]) * 0.25, to[0] - 78), to[1] - 22];
  const at = (s) => [0, 1].map((i) => (1 - s) ** 2 * from[i] + 2 * s * (1 - s) * bend[i] + s ** 2 * to[i]);
  const [[x, y], [nx, ny]] = [at(flown), at(flown + 0.02)];
  Object.assign(of('shot'), { x: 0, dx: x, y, turn: (Math.atan2(ny - y, nx - x) * 180) / Math.PI, size: 1.1 - 0.35 * flown });
}
