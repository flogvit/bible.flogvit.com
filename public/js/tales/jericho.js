// Jericho, Joshua 5–6, as it is told at its stop on the walk (docs/claude/vandring.md):
// a closed city, a people who walk round it without a word, and one house with a red
// cord that stands when the wall falls. Nobody is hurt: those on the wall are gone
// before it falls, and what falls is paper.

import { CITY, cityCast, cityFirst, cityMoves, cityRises, CRACKS, DUST, gateShuts, goes, puff, thump, WALL, WATCH } from '../walk-kit.js';

/** The beats, by what happens in them. */
const [CLOSED, LIGHT, MARCH, DAYS, NIGHT, SEVENTH, FALL, HOME] = [0, 1, 2, 3, 4, 5, 6, 7];

const numbered = (name, n) => Array.from({ length: n }, (_, i) => `${name}-${i + 1}`);
const list = (names) => names.join(' ');

/** One for each day they walk. */
const SUNS = numbered('sun', 6);

// ── The people ──

/** In the order the text has: the armed men, seven priests with horns, the ark, and the rest. Each with how far behind the first one. */
const ROW = [
  ['armed-1', 0], ['armed-2', 84], ['armed-3', 168],
  ...numbered('priest', 7).map((name, i) => [name, 272 + i * 76]),
  ['ark', 900], ['rear-1', 1078], ['rear-2', 1158], ['rear-3', 1240], ['rear-4', 1308], ['rear-5', 1380],
];
const MARCHERS = list(ROW.map(([name]) => name));
const PRIESTS = list(numbered('priest', 7));
const CROWD = numbered('crowd', 6);
const HOUSEHOLD = 'father mother brother-1 brother-2 child';

const far = { behind: true };
export const cast = {
  ...cityCast(true),
  'rubble-1': { over: 1 }, 'rubble-2': { over: 1 }, 'rubble-3': { over: 1 }, 'rubble-4': { like: 'rubble-1', over: 1 }, 'rubble-5': { like: 'rubble-3', over: 1 },
  'palm-1': { is: 'palm', shadow: 20 }, 'palm-2': { like: 'palm-1', shadow: 20 }, 'palm-3': { like: 'palm-1', shadow: 20 },
  'sun-1': far, 'sun-2': { like: 'sun-1', ...far }, 'sun-3': { like: 'sun-1', ...far }, 'sun-4': { like: 'sun-1', ...far }, 'sun-5': { like: 'sun-1', ...far }, 'sun-6': { like: 'sun-1', ...far },

  late: { is: 'man8.run', limbs: false, shadow: 26 },
  josva: { is: { stands: 'josva.stand', walks: 'josva.walk', looks: 'josva.back', bows: 'josva.bow', kneels: 'josva.kneel', sends: 'josva.one', calls: 'josva.backraise', greets: 'josva.reach' }, shadow: 32, over: 4 },
  sandals: { over: 5 },
  'light-sword': { over: 3 }, beam: { is: 'david-goliath/beam', over: 2 },

  'armed-1': { is: 'warrior.walk+spear', limbs: false, shadow: 30 }, 'armed-2': { is: 'soldier2.walk+spear', limbs: false, shadow: 30 }, 'armed-3': { is: 'warrior2.walk+spear', limbs: false, shadow: 30 },
  'priest-1': { is: 'priest.blow+shofar', limbs: false, shadow: 30 }, 'priest-2': { is: 'priest2.blow+shofar', limbs: false, shadow: 30 }, 'priest-3': { is: 'priest3.blow+shofar', limbs: false, shadow: 30 },
  'priest-4': { like: 'priest-1', shadow: 30 }, 'priest-5': { like: 'priest-2', shadow: 30 }, 'priest-6': { like: 'priest-3', shadow: 30 }, 'priest-7': { like: 'priest-1', shadow: 30 },
  ark: { is: 'arkcovenant@80,92*.8 priest2.walk@34 priest.walk@126', shadow: 110 },
  'rear-1': { is: 'man3.walk', limbs: false, shadow: 30 }, 'rear-2': { is: 'woman.walk', limbs: false, shadow: 30 }, 'rear-3': { is: 'old2.walk+staff', limbs: false, shadow: 30 }, 'rear-4': { is: 'child.childrun', limbs: false, shadow: 20 }, 'rear-5': { is: 'man6.walk', limbs: false, shadow: 30 },
  voice: { is: 'david-goliath/voice', over: 3 },

  lamplight: { over: 200, sharp: 0.6 },
  room: { over: 40 },
  rahab: { is: { stands: 'rahab.stand', looks: 'rahab.back', ties: 'rahab.reach' }, shadow: 32, over: 50 },
  father: { is: { sits: 'old.sit', stands: 'old.stand' }, over: 47 }, mother: { is: { sits: 'oldwoman.sit', stands: 'oldwoman.stand' }, over: 48 },
  'brother-1': { is: 'young2.stand', over: 45 }, 'brother-2': { is: 'man5.stand', over: 45 }, child: { is: 'girl.child', over: 52 },

  'crowd-1': { is: { looks: 'man.back', shouts: 'man.backraise' }, shadow: 30 }, 'crowd-2': { is: { looks: 'woman2.back', shouts: 'woman2.backraise' }, shadow: 30 },
  'crowd-3': { is: { looks: 'man6.back', shouts: 'man6.backraise' }, shadow: 30 }, 'crowd-4': { is: { looks: 'young.back', shouts: 'young.backraise' }, shadow: 30 },
  'crowd-5': { is: { looks: 'man3.back', shouts: 'man3.backraise' }, shadow: 30 }, 'crowd-6': { is: { looks: 'woman3.back', shouts: 'woman3.backraise' }, shadow: 30 },
  'call': { over: 8 }, 'call-2': { like: 'call', limbs: true, over: 8 }, 'call-3': { like: 'call', limbs: true, over: 8 },
  'spy-1': { is: 'man7.stand', shadow: 30 }, 'spy-2': { is: 'farmer2.stand', shadow: 30 },
  ...DUST, 'dust-5': { like: 'dust-1', over: 12 }, 'dust-6': { like: 'dust-2', over: 12 }, 'dust-7': { like: 'dust-3', over: 12 }, 'dust-8': { like: 'dust-4', over: 12 },
};

/** How far ahead of the reader they walk, and how far they walk in a second. */
const [LINE, PACE] = [0.42, 190];
/** Where the suns hang: a bow over the city, one for each day. */
const sunAt = (i) => ({ x: (i - 2.5) * 74, y: -466 + 9 * Math.abs(i - 2.5) ** 1.6 });

export const first = {
  ...cityFirst,
  ...Object.fromEntries(SUNS.map((name, i) => [name, { x: sunAt(i).x, y: -960, z: 0.05 }])),
  ...Object.fromEntries(ROW.map(([name]) => [name, { z: LINE, steps: 1 }])),
  'rubble-1': { dx: -150, z: 0.83 }, 'rubble-2': { dx: 262, z: 0.83 }, 'rubble-3': { dx: -330, z: 0.84 }, 'rubble-4': { dx: 400, z: 0.84, face: -1 }, 'rubble-5': { dx: 560, z: 0.85, face: -1 },
  'palm-1': { x: -236, z: 0.66, size: 1.5 }, 'palm-2': { x: 318, z: 0.6, size: 1.34, face: -1 }, 'palm-3': { x: -312, z: 0.5, size: 1.2, face: -1 },
  late: { x: -96, z: 0.2 },
  josva: { x: -214, z: 0.16 }, sandals: { x: -8, z: 0.1 },
  beam: { x: 66, z: 0.18, show: 0 }, 'light-sword': { x: 66, z: 0.17, show: 0, y: -18 },
  voice: { z: LINE, face: -1 },
  lamplight: { dx: WALL.house - 6, y: -246, z: CITY, size: 0.2, show: 0 },
  room: { z: 0.02 }, 'room/dawn': { show: 0 },
  rahab: { dx: 22, z: 0 }, father: { dx: -116, z: 0.01, y: -6 }, mother: { dx: -36, z: 0.01, y: -4, face: -1 },
  'brother-1': { dx: -84, z: 0.03, y: -12 }, 'brother-2': { dx: 126, z: 0.02, y: -8, face: -1 }, child: { dx: -80, z: -0.02 },
  ...Object.fromEntries([[-98, 0], [-172, 0.03], [102, 0.02], [176, 0], [-246, 0], [250, 0.03]].map(([x, z], i) => [CROWD[i], { x, z, y: 34 }])),
  call: { x: -92, z: 0.24, y: -150, size: 0.7 }, 'call-2': { x: 96, z: 0.24, y: -150, size: 0.7 }, 'call-3': { x: 0, z: 0.04, y: -160 },
  sky: { is: 'gold' },
};

// ── What happens ──

/** A piece of the wall falls where it stands: it leans, and folds down into its own dust. */
const falls = (name, at, high, dust, size) => [
  [name, at, 0.5, { turn: WALL[name] < 0 ? -2.5 : 2.5, y: 7 }], [name, at + 0.35, 1, { up: 0 }, 'fall'],
  ...thump(at + 1.15, high),
  ...puff(dust, at + 0.85, 0, 0.8, size, 2.3).map(([who, when, over, to, ...how]) => [who, when, over, 'x' in to ? { ...to, dx: WALL[name] } : to, ...how]),
];

/** The six days: a sun for each of them, and the light that goes and comes. */
const DAY = 1.3;
const days = SUNS.flatMap((name, i) => [
  ['sky', i * DAY + 0.05, 0.6, 'evening'], ['sky', i * DAY + 0.7, 0.6, 'morning'],
  ['windows', i * DAY + 0.1, 0.45, { show: 1 }], ['windows', i * DAY + 0.75, 0.45, { show: 0 }],
  [name, i * DAY + 0.62, 0, { up: 1 }], [name, i * DAY + 0.63, 0.75, { y: sunAt(i).y }, 'pop'],
]);

/** Out of the door and down the road, one after the other: where each of them stops, and when they set out. */
const outOfTheHouse = [
  ['spy-1', 0.9, -58, 0.24], ['rahab', 1.3, 10, 0.05], ['child', 1.6, 54, -0.01], ['mother', 1.9, -26, 0.15], ['father', 2.2, 62, 0.14], ['brother-1', 2.5, 108, 0.2], ['brother-2', 2.8, 22, 0.26], ['spy-2', 3.1, 146, 0.28],
].flatMap(([name, at, dx, z]) => [
  [name, at, 0, { up: 1, x: 0, dx: 180, y: 0, z: 0.82, face: 1, steps: 1, ...(['rahab', 'mother', 'father'].includes(name) && { pose: 'stands' }) }],
  [name, at + 0.01, 3, { dx, z }, 'even'],
  [name, at + 3.01, 0, { steps: 0 }],
]);

export const beats = [
  // The gate is shut, and nobody goes out or in. In the wall there is a house with a red cord.
  { verse: '6.6.1', lasts: 6.6, cues: [
    ...cityRises(0.05), ['palm-1 palm-2 palm-3', 1.3, 0.6, { up: 1 }, 'pop', 0.14],
    // The last one gets in.
    ['late', 1.7, 0.3, { up: 1 }, 'pop'], ['late', 1.9, 1.7, { x: 2, z: 0.82 }, 'even'], ['late', 3.45, 0.2, { show: 0 }], ['late', 3.8, 0, { up: 0 }],
    ...gateShuts(3.3),
    ['sky', 1, 4.4, 'dusk'],
    ['world', 0, 0, { at: 'gate', up: 90 }], ['world', 1.5, 2, { zoom: 1.4 }], ['world', 4.4, 1.2, { zoom: 1 }],
    ['house/cord', 4.8, 0.9, { size: 1 }, 'pop'],
  ] },
  // Joshua alone before the wall. Someone is there with a drawn sword: a light, and he falls on his face.
  { verse: '6.5.14', lasts: 7.6, cues: [
    ['josva', 0.1, 0.4, { up: 1 }, 'pop'], ...goes('josva', 0.1, 1.9, { x: -58 }, 'looks'),
    ['world', 0, 0, { at: 'josva', up: 120 }], ['world', 2.4, 2.4, { zoom: 1.24 }],
    ['sky', 2, 1.8, 'evening'], ['world', 2.2, 1.4, { night: 0.24 }],
    ['beam light-sword', 2.7, 0, { up: 1 }], ['beam light-sword', 2.71, 1.3, { show: 1 }], ['light-sword', 2.71, 1.5, { y: -34 }, 'out'],
    ['josva', 3.5, 0, { pose: 'stands' }], ['josva', 4.4, 0, { pose: 'bows' }], ['josva', 4.4, 0.01, { y: -10 }], ['josva', 4.41, 0.3, { y: 0 }, 'fall'],
    ['josva', 6.1, 0, { pose: 'kneels' }], ['sandals', 6.2, 0.4, { up: 1 }, 'pop'],
  ] },
  // They walk: the armed men, seven priests with seven horns, the ark, and the rest.
  { verse: '6.6.8', lasts: 8.2, cues: [
    ['beam light-sword', 0, 0.8, { show: 0 }], ['beam light-sword', 0.8, 0, { up: 0 }], ['sandals', 0.1, 0.4, { up: 0 }],
    ['sky', 0, 1.8, 'morning'], ['world', 0, 1.4, { night: 0, zoom: 1 }], ['air', 0.4, 1.4, { dust: 0.5 }],
    ['josva', 0.3, 0, { pose: 'stands' }], ['josva', 0.4, 0.8, { x: -128, z: 0.06 }], ['josva', 1, 0, { pose: 'sends' }], ['josva', 2.4, 0, { pose: 'stands' }],
    [MARCHERS, 0.6, 0, { up: 1 }],
    ['voice', 2, 0, { up: 1 }],
    ['world', 3, 0, { at: 'gate', up: -10 }], ['world', 3.4, 3.6, { zoom: 1.16 }],
  ] },
  // Six days, once round each day, without a word.
  { verse: '6.6.14', lasts: 8.7, cues: [
    ['josva', 0.2, 0.5, { up: 0 }], ['voice', 0, 0.4, { show: 0 }], ['voice', 0.4, 0, { up: 0 }],
    ['world', 0, 1.6, { zoom: 1 }],
    ...days,
    ['sky', 7.85, 0.8, 'evening'], ['windows', 7.85, 0.6, { show: 1 }], ['air', 6.4, 1.6, { dust: 0 }],
  ] },
  // The last night. One window is lit, and behind it is everyone who belongs to her.
  { verse: '6.2.18', lasts: 9, cues: [
    ['sky', 0, 1.1, 'starry'], ['world', 0, 1.2, { night: 0.3 }],
    [MARCHERS, 0, 0.5, { up: 0 }, 'smooth', 0.03],
    ['house/light', 0.3, 0.6, { show: 1 }], ['windows', 0.4, 0.8, { show: 0 }],
    ['world', 0, 0, { at: 'house', up: 246 }], ['world', 0.3, 1.8, { zoom: 2.6 }],
    ['lamplight', 1.3, 0, { up: 1 }], ['lamplight', 1.31, 0.4, { show: 1 }], ['lamplight', 1.31, 0.95, { size: 34 }, 'fall'], ['lamplight', 2.3, 0.6, { show: 0 }], ['lamplight', 2.95, 0, { up: 0 }],
    ['world', 2.24, 0, { zoom: 1, at: 'room', up: 200, night: 0 }],
    ['room', 2.24, 0, { up: 1 }], ['father mother brother-1 brother-2 rahab', 2.26, 0, { up: 1 }], ['child', 2.26, 0, { up: 1 }],
    ['world', 2.6, 5.6, { zoom: 1.12 }],
    // The cord hangs where she tied it. She feels that it holds.
    ['rahab', 2.26, 0, { pose: 'looks' }], ['rahab', 3.4, 0, { pose: 'ties' }],
    ['room/cord', 3.8, 0.2, { size: 1.05, turn: 2 }, 'out'], ['room/cord', 4, 1.1, { size: 1, turn: 0 }, 'ring'],
    ['rahab', 5.1, 0, { pose: 'stands' }],
    // They come close together.
    ...goes('child', 5.1, 0.9, { dx: 58 }, undefined).filter(([, , , to]) => !('pose' in to)), ['child', 5.1, 0, { steps: 1.4 }], ['child', 6, 0, { steps: 0 }],
    ['brother-2', 5.2, 0.8, { dx: 112 }], ['mother', 5.4, 0.8, { dx: -24 }], ['father', 5.5, 0.8, { dx: -104 }],
    ['room/dawn', 6.4, 1.8, { show: 1 }], ['father/head mother/head', 7.2, 0.6, { turn: 9 }], ['mother/head', 7.2, 0.6, { turn: -9 }],
  ] },
  // The seventh day. The horns, and then the shout they have kept for so long.
  { verse: '6.6.16', lasts: 9.2, cues: [
    ['sky', 0, 0, 'dawn'], ['house/light', 0, 0, { show: 0 }],
    [`rahab ${HOUSEHOLD}`, 0, 0.35, { up: 0 }, 'smooth', 0.03], ['world', 0, 0.7, { zoom: 1 }],
    ['room', 0.25, 0.8, { up: 0 }],
    [MARCHERS, 0, 0, { steps: 0 }],
    ['josva', 0, 0, { up: 1, pose: 'looks', x: -34, z: 0.1 }], [`${list(CROWD)} ${PRIESTS} ark`, 0, 0, { up: 1 }],
    ['sky', 0.8, 3, 'sunrise'],
    ['josva', 2.5, 0, { pose: 'calls' }], ['josva', 2.5, 0.2, { y: -8 }, 'out'], ['josva', 2.7, 0.25, { y: 0 }],
    [PRIESTS, 3, 0.25, { turn: -7 }, 'out', 0.04],
    ['call call-2', 3.1, 0, { up: 1 }], ['call-3', 4.6, 0, { up: 1 }],
    [list(CROWD), 4.5, 0, { pose: 'shouts', jumps: 9 }, 'smooth', 0.07], ['josva', 4.5, 0, { jumps: 6 }],
    ['world', 4.4, 0, { at: 'gate', up: 150 }], ['world', 4.5, 4.4, { zoom: 1.16 }],
    [list(Object.keys(WATCH)), 4.9, 0.35, { up: 0 }, 'smooth', 0.1],
    [list(CRACKS), 5.4, 1.5, { size: 1 }, 'out', 0.2],
    [list(SUNS), 7, 0.9, { y: -960 }, 'fall', 0.09],
    ['sky', 7.4, 1.6, 'storm'],
  ] },
  // The wall falls where it stands. One house does not.
  { verse: '6.6.20', lasts: 8.4, cues: [
    [`${list(CROWD)} josva`, 0, 0, { jumps: 0, pose: 'looks' }], [list(CROWD), 0.1, 0.4, { y: 74 }, 'out', 0.04], [PRIESTS, 0.1, 0.4, { up: 0.6 }, 'out', 0.04],
    ['call call-2 call-3', 0, 0, { up: 0 }],
    ...falls('gate', 0.1, 9, 1, 2.4),
    ...falls('wall-1', 0.75, 6, 2, 1.9), ...falls('wall-3', 1.1, 7, 3, 2.1), ...falls('tower-1', 1.5, 8, 4, 2.3), ...falls('tower-3', 1.85, 7, 5, 2.1),
    ...falls('wall-2', 2.2, 5, 6, 2), ...falls('wall-4', 2.45, 5, 7, 2), ...falls('wall-5', 2.7, 5, 8, 2), ...falls('tower-2', 3, 6, 2, 2.2), ...falls('tower-4', 3.25, 6, 3, 2.2),
    ['rubble-1 rubble-2 rubble-3 rubble-4 rubble-5', 1.7, 0.5, { up: 1 }, 'pop', 0.4],
    [PRIESTS, 0.3, 0.3, { turn: 0 }],
    ['sky', 3.4, 2.6, 'gold'], ['air', 0.4, 0.6, { dust: 1 }], ['air', 4, 2.4, { dust: 0 }],
    ['world', 0, 0, { at: 'house', up: 150 }], ['world', 0, 0.4, { zoom: 1.08 }], ['world', 3.6, 2.4, { zoom: 1.5 }], ['world', 7.2, 1.2, { zoom: 1 }],
    [list(CROWD), 4.8, 0.8, { y: 34 }, 'smooth', 0.08], [PRIESTS, 4.8, 0.6, { up: 1 }, 'pop', 0.08],
  ] },
  // They bring out Rahab, and everyone who belongs to her.
  { verse: '6.6.23', lasts: 8.8, cues: [
    ['sky', 0.4, 2.4, 'day'], ['air', 1, 1.6, { birds: 1 }],
    [list(CROWD), 0, 0, { pose: 'looks' }],
    ['crowd-1 crowd-2 crowd-5', 0.1, 1.3, { x: -330 }], ['crowd-1', 0.1, 1.3, { x: -214 }], ['crowd-3 crowd-4 crowd-6', 0.1, 1.3, { x: 330 }], ['crowd-3', 0.1, 1.3, { x: 224 }],
    [`${PRIESTS} ark`, 0.1, 0.4, { up: 0 }, 'smooth', 0.05],
    ['josva', 0.3, 0, { pose: 'walks', face: -1 }], ['josva', 0.3, 1.1, { x: -118, z: 0.04 }, 'even'], ['josva', 1.4, 0, { pose: 'stands', face: 1 }], ['josva', 4.2, 0, { pose: 'greets' }],
    ['house/door', 0.6, 0.5, { wide: 0.12 }, 'out'],
    ...outOfTheHouse,
    ['child', 5.2, 0, { jumps: 10 }],
    ['world', 0, 0, { at: 'rahab', up: 90 }], ['world', 2.4, 2.4, { zoom: 1.22 }], ['world', 6, 2.2, { zoom: 1 }],
    [list(CROWD), 4.6, 0, { pose: 'shouts', jumps: 12 }, 'smooth', 0.1],
    ['sky', 6, 2.4, 'gold'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
/** When the first of them begins to walk. */
const SET_OUT = 0.6;

/** Where one is who has walked this far. On a wide screen they turn at the corner of the city and go behind it. */
function round(walked, wide) {
  const [half, corner] = wide ? [760, 420] : [745, 0];
  const whole = 2 * (half + corner);
  let s = walked;
  if (s > half + corner) s = ((s + half + corner) % whole) - half - corner;
  const past = Math.max(0, Math.abs(s) - half);
  if (!corner) return { dx: s, z: LINE, show: Math.abs(s) >= half ? 0 : 1 };
  // Out and back along the side of the city, and then in behind its tower.
  const side = Math.min(past / 260, 1);
  const behind = Math.max(0, (past - 260) / 160);
  return { dx: Math.sign(s) * (Math.min(Math.abs(s), half) + 100 * Math.sin((side * Math.PI) / 2) - 190 * behind), z: LINE + 0.66 * side ** 1.2, show: 1 - Math.max(0, behind * 6 - 5), face: behind > 0 ? -1 : 1 };
}

export function moves({ time, beat, since, during, spread, of, world }) {
  // The banners, the palms and the cord in the wind.
  cityMoves(of, time);
  ['palm-1', 'palm-2', 'palm-3'].forEach((name, i) => { of(name).turn += 1.1 * swing(time, 1.1, i * 1.9); });
  of('house/cord').turn += 9 * swing(time, 6) * (during(SEVENTH, 5.6, 1) - during(FALL, 4, 2));
  SUNS.forEach((name, i) => { of(name).turn += 1.6 * swing(time, 1.3, i * 0.9) + 3.4 * swing(time, 5.5, i) * during(SEVENTH, 4.6, 1.2); });

  // Round the city, one after the other.
  const walked = beat === MARCH ? since - SET_OUT : beat === DAYS || (beat === NIGHT && since < 1.5) ? since + (beat === NIGHT ? 8.7 : 0) + 8.2 - SET_OUT : -1;
  if (walked >= 0) {
    const wide = spread >= 1.75;
    for (const [name, back] of ROW) {
      const { show, ...at } = round(walked * PACE - back - (wide ? 420 : 300), wide);
      const it = of(name);
      Object.assign(it, at);
      it.show *= show;
    }
    // The horns: a ring from the first of the priests, and it goes with him.
    const horn = of('priest-1');
    Object.assign(of('voice'), { dx: horn.dx + 34, y: -118, size: 0.62 });
    ['w1', 'w2', 'w3'].forEach((ring, i) => {
      const out = (walked * 0.62 + i / 3) % 1;
      Object.assign(of(`voice/${ring}`), { size: 0.35 + 1.5 * out, show: Math.min(out * 8, 1) * 0.8 * (1 - out) });
    });
  }
  if (beat >= SEVENTH) {
    // Four priests to the left and three to the right, and the ark between them.
    ROW.filter(([name]) => name.startsWith('priest')).forEach(([name], i) => {
      const left = i < 4;
      Object.assign(of(name), { x: left ? -92 - i * 56 : 100 + (i - 4) * 60, dx: 0, z: 0.3 + (i % 2) * 0.03, face: left ? 1 : -1 });
    });
    Object.assign(of('ark'), { x: 30, dx: 0, z: 0.52 });
  }

  // The lamp, and those who sit around it.
  of('room/flame').size = 1 + 0.07 * swing(time, 9) + 0.05 * swing(time, 13, 1);
  of('room/cord').turn += 2 * swing(time, 1.3);

  // The horns and the shout, up and over the wall, and the ground answers more and more.
  const rings = (name, from, speed, most) => ['w1', 'w2', 'w3'].forEach((ring, i) => {
    const out = beat === SEVENTH && since > from + (i / 3) * speed ? ((since - from) / speed - i / 3) % 1 : 0;
    Object.assign(of(`${name}/${ring}`), { size: 0.4 + most * out, show: Math.min(out * 8, 1) * 0.9 * (1 - out) });
  });
  rings('call', 3.1, 1.5, 2.2);
  rings('call-2', 3.3, 1.5, 2.2);
  rings('call-3', 4.6, 1.2, 4.4);
  if (beat === SEVENTH) world.shake += (1 + swing(time, 38)) * (0.5 * during(SEVENTH, 3.1, 0.6) + 2.4 * during(SEVENTH, 4.6, 3.6));
  if (beat === FALL) world.shake += (1 + swing(time, 38)) * 2.9 * (1 - during(FALL, 0, 3.6));
}
