// The valley of dry bones, Ezekiel 37, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is what is missing: first the next bone, then the breath, and in the end the way home.

import { DUST, puff, thump } from '../walk-kit.js';

const [VALLEY, FIND, BREATH, HOME] = [0, 1, 3, 4];
const GREY = ['#4a4446', '#625b5c', '#7d7574', '#989090', '#b8b0ae'];
/** Those who rise: what they look like, where they lie, and which way. The first three are bones first. */
const FOLK = { 'one-1': ['man5', -4, 0.14, 1], 'one-2': ['woman3', -112, 0.3, 1], 'one-3': ['man7', 112, 0.34, -1], 'one-4': ['old2', -36, 0.46, -1], 'one-5': ['woman4', 62, 0.52, 1], 'one-6': ['soldier3', -138, 0.6, 1], 'one-7': ['man3', 146, 0.62, -1] };
const NAMES = Object.keys(FOLK);
const LIE = NAMES.map((name) => `${name}-lies`);
const LIMBS = ['skull', 'ribs', 'hip', 'arm', 'leg-f', 'leg-b'];
/** Where each bone lies before it has found the others: to the side, up and turned. */
const STREWN = { 'bones-1': [[-150, 8, -200], [96, -30, 150], [-74, 12, 90], [60, 16, -130], [150, -20, 200], [-20, -36, -110]], 'bones-2': [[90, 14, 160], [-60, 10, -120], [70, -26, -80], [-30, -30, 170], [40, 22, -200], [110, -6, 130]], 'bones-3': [[-80, 20, 220], [50, 14, 100], [-60, -24, 120], [90, 4, -150], [-110, 8, 170], [30, -34, -90]] };
const BONES = Object.keys(STREWN);

export const cast = {
  ...DUST, vale: { behind: true, over: -2, sharp: 0.7, travels: 60 }, strewn: { behind: true, over: 1, sharp: 1.1 }, 'strewn-2': { like: 'strewn', behind: true, over: 1 }, 'bones-1': { over: 3, sharp: 1.3 }, 'bones-2': { like: 'bones-1', limbs: true, over: 3 }, 'bones-3': { like: 'bones-1', limbs: true, over: 3 }, borne: { over: 5, lit: true },
  ezekiel: { is: { stands: 'esekiel.stand', looks: 'esekiel.back', speaks: 'esekiel.preach', calls: 'esekiel.raise', bends: 'esekiel.bend', walks: 'esekiel.walk', points: 'esekiel.point' }, over: 6, shadow: 34 },
  ...Object.fromEntries(NAMES.map((name) => { const [look] = FOLK[name]; return [name, { is: { lies: `${look}.sleep`, sits: `${look}.sit`, stands: `${look}.stand`, glad: `${look}.raise`, back: `${look}.back` }, over: 5, shadow: 32 }]; })),
  ...Object.fromEntries(NAMES.map((name) => [`${name}-lies`, { like: name, pose: 'lies', tones: GREY, over: 4 }])), many: { is: 'pentecost/many', behind: true, over: 0 }, 'gust-1': { is: 'pentecost/gust-1', over: 12, lit: true }, 'gust-2': { is: 'pentecost/gust-2', over: 12, lit: true }, 'gust-3': { like: 'gust-1', over: 12, lit: true }, 'gust-4': { like: 'gust-2', over: 12, lit: true },
  'tomb-1': { over: 1, lit: 'light' }, 'tomb-2': { like: 'tomb-1', limbs: true, over: 1, lit: 'light' }, 'tomb-3': { like: 'tomb-1', limbs: true, over: 1, lit: 'light' },
};

export const first = {
  vale: { z: 0.8 }, strewn: { dx: 0, z: 0.56 }, 'strewn-2': { dx: 40, z: 0.84, wide: 1.12 }, 'bones-1': { dx: -4, z: 0.14, size: 1.05 }, 'bones-2': { dx: -112, z: 0.3, size: 1.05 }, 'bones-3': { dx: 112, z: 0.34, face: -1, size: 1.05 }, ...Object.fromEntries(BONES.flatMap((set) => LIMBS.map((limb, i) => [`${set}/${limb}`, { x: STREWN[set][i][0], y: STREWN[set][i][1], turn: STREWN[set][i][2] }]))),
  borne: { dx: -20, y: -330, z: 0.24 }, ezekiel: { dx: -20, y: -330, z: 0.24 }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: FOLK[name][1], z: FOLK[name][2], face: FOLK[name][3], pose: 'lies', show: 0 }])), ...Object.fromEntries(NAMES.map((name) => [`${name}-lies`, { dx: FOLK[name][1], z: FOLK[name][2], face: FOLK[name][3], show: 0 }])),
  many: { z: 0.9, y: 90, wide: 1.2 }, ...Object.fromEntries([1, 2, 3].map((n) => [`many/fire-${n}`, { show: 0 }])), 'gust-1': { dx: -640, y: -90, z: 0.3 }, 'gust-2': { dx: 640, y: -120, z: 0.34, face: -1 }, 'gust-3': { dx: -500, y: -420, z: 0.4, turn: 38 }, 'gust-4': { dx: 500, y: -420, z: 0.4, turn: -38, face: -1 },
  'tomb-1': { dx: -96, z: 0.34 }, 'tomb-2': { dx: 8, z: 0.24 }, 'tomb-3': { dx: 108, z: 0.36 }, ...Object.fromEntries([1, 2, 3].map((n) => [`tomb-${n}/light`, { show: 0 }])), world: { far: 0 }, sky: { is: 'fog' },
};

/** A bone finds its place: it lifts, turns, and clicks home. */
const joins = (set, i, at) => { const limb = `${set}/${LIMBS[i]}`; return [[limb, at, 0.35, { y: STREWN[set][i][1] - 46 }, 'out'], [limb, at, 0.8, { x: 0 }], [limb, at, 0.8, { turn: 0 }], [limb, at + 0.45, 0.35, { y: 0 }, 'fall']]; };
const [ONE, TWO, THREE] = BONES;

export const beats = [
  // He set me down in the middle of the valley. It was full of bones, and they were very dry.
  { verse: '26.37.1', lasts: 11.6, cues: [
    ['vale strewn strewn-2', 0, 0.4, { up: 1 }], [BONES.join(' '), 0, 0.4, { up: 1 }], ['ezekiel borne', 0.4, 0, { up: 1 }], ['ezekiel borne', 0.4, 2.6, { y: 0 }], ['borne', 3.2, 1, { show: 0 }], ['ezekiel', 3.6, 0, { pose: 'looks' }], ['ezekiel', 4.6, 0, { pose: 'walks', face: -1 }], ['ezekiel', 4.6, 1.6, { dx: -120, z: 0.42 }, 'even'], ['ezekiel', 6.2, 0, { face: 1 }], ['ezekiel', 6.2, 2.4, { dx: 122, z: 0.46 }, 'even'], ['ezekiel', 8.6, 0, { face: -1 }], ['ezekiel', 8.6, 1.2, { dx: 58, z: 0.42 }, 'even'], ['ezekiel', 9.8, 0, { pose: 'bends' }],
  ] },
  // There was a sound, and a rattling, and the bones came together, bone to its bone.
  { verse: '26.37.7', lasts: 13.4, cues: [
    ['ezekiel', 0, 0, { pose: 'speaks' }], ['world', 1.2, 0.5, { shake: 3 }], ...BONES.flatMap((set, s) => LIMBS.map((limb, i) => [`${set}/${limb}`, 1.4 + s * 0.2 + i * 0.1, 0.16, { turn: STREWN[set][i][2] + (i % 2 ? 16 : -16) }])), ['world', 2.6, 0.5, { shake: 0 }],
    ...joins(ONE, 1, 2.8), ...thump(3.55, 1), ...joins(ONE, 2, 3.8), ...thump(4.55, 1),
    // This arm goes where a leg should be, and thinks again.
    [`${ONE}/arm`, 4.6, 0.6, { x: -62, y: 6 }], [`${ONE}/arm`, 4.6, 0.6, { turn: 180 }], [`${ONE}/arm`, 5.5, 0.12, { y: 0 }], [`${ONE}/arm`, 5.62, 0.12, { y: 6 }], [`${ONE}/arm`, 5.9, 0.3, { y: -50 }, 'out'], [`${ONE}/arm`, 5.9, 0.8, { x: 0 }], [`${ONE}/arm`, 5.9, 0.8, { turn: 0 }], [`${ONE}/arm`, 6.3, 0.4, { y: 0 }, 'fall'], ...thump(6.65, 1),
    ...joins(ONE, 4, 5), ...joins(ONE, 5, 5.4), ...joins(ONE, 0, 7), ...thump(7.75, 2),
    ...[1, 2, 5, 4, 3, 0].flatMap((i, n) => [...joins(TWO, i, 6 + n * 0.5), ...joins(THREE, i, 7 + n * 0.5)]), ['strewn', 8, 3, { y: 6 }], ['world', 8.6, 0.4, { shake: 1.4 }], ['world', 10.6, 0.6, { shake: 0 }], ['ezekiel', 11, 0, { pose: 'looks' }],
  ] },
  // Flesh came on them, and skin. But there was no breath in them.
  { verse: '26.37.8', lasts: 9, cues: [
    [LIE.join(' '), 0, 0, { up: 1 }], ...BONES.flatMap((set, i) => [[LIE[i], 0.6 + i * 0.7, 1.2, { show: 1 }], [set, 1 + i * 0.7, 1, { show: 0 }]]), [LIE.slice(3).join(' '), 2.4, 1.2, { show: 1 }, 'smooth', 0.3], ['strewn strewn-2', 2.2, 2, { show: 0 }], ['ezekiel', 3.8, 0, { pose: 'walks', face: -1 }], ['ezekiel', 3.8, 1.2, { dx: 44, z: 0.22 }, 'even'], ['ezekiel', 5, 0, { pose: 'bends' }], ['ezekiel', 7.4, 0, { pose: 'stands' }], [BONES.join(' '), 8, 0, { up: 0 }],
  ] },
  // «Come from the four winds.» They came to life and stood on their feet, a very great army.
  { verse: '26.37.10', lasts: 14, cues: [
    [NAMES.join(' '), 0, 0, { up: 1 }], ['ezekiel', 0.2, 0, { pose: 'calls' }], ['ezekiel', 0.2, 1, { dx: 78, z: 0.3 }], ['gust-1 gust-2 gust-3 gust-4', 1, 0, { up: 1 }], ['gust-1', 1, 2, { dx: 60 }, 'even'], ['gust-2', 1.3, 2, { dx: -60 }, 'even'], ['gust-3', 1.6, 2, { dx: 0, y: -60 }, 'even'], ['gust-4', 1.9, 2, { dx: 0, y: -60 }, 'even'], ['gust-1 gust-2 gust-3 gust-4', 2.8, 1.1, { show: 0 }, 'smooth', 0.2],
    ...NAMES.flatMap((name, i) => { const at = 3.4 + i * 0.4; return [[name, at, 0.9, { show: 1 }], [`${name}-lies`, at + 0.5, 0.8, { show: 0 }], [name, at + 1.6, 0, { pose: 'sits' }], [name, at + 1.6, 0.2, { size: 1.05 }], [name, at + 1.8, 0.3, { size: 1 }], [name, at + 2.8, 0, { pose: 'stands' }], ...puff((i % 4) + 1, at + 2.8, FOLK[name][1], FOLK[name][2], 0.8)]; }),
    ['sky', 4, 1.6, 'day'], ['vale', 4, 2, { dx: 0 }], ['many', 7.4, 0, { up: 1 }], ['many', 7.4, 2.6, { y: 0 }, 'out'], [NAMES.join(' '), 11, 0, { pose: 'glad' }, 'smooth', 0.12], ['many', 11.2, 0, { jumps: 5 }],
  ] },
  // «I will open your graves, my people, and bring you home to the land of Israel.»
  { verse: '26.37.12', lasts: 12, cues: [
    ['vale many', 0, 0.4, { up: 0 }], [NAMES.join(' '), 0, 0.3, { up: 0 }], [LIE.join(' '), 0, 0, { up: 0 }], ['sky', 0, 0.8, 'night'], ['ezekiel', 0, 0.4, { dx: -150, z: 0.5 }], ['ezekiel', 0.2, 0, { pose: 'points' }], ['tomb-1 tomb-2 tomb-3', 0.2, 0.4, { up: 1 }, 'smooth', 0.1], ...[2, 1, 3].flatMap((n, i) => { const at = 1.6 + i * 0.6; return [[`tomb-${n}/lid`, at, 0.9, { x: n === 1 ? -92 : 92, y: 10 }], [`tomb-${n}/light`, at + 0.2, 0.8, { show: 1 }], ...thump(at, 2)]; }),
    ...[['one-2', 1, 0], ['one-1', 2, 1], ['one-3', 3, 2]].flatMap(([name, n, i]) => { const [dx, z] = [[-96, 0.36], [8, 0.26], [108, 0.38]][n - 1]; const at = 3 + i * 0.5; return [[name, at - 0.1, 0, { up: 1, show: 0, dx, z, y: 60, pose: 'glad', face: 1 }], [name, at, 0.8, { show: 1 }], [name, at, 1.4, { y: 0 }, 'out'], [name, at + 2.6, 0, { pose: 'back', steps: 1 }], [name, at + 2.6, 5.4, { z: 1.5 + i * 0.1 }, 'even'], [name, at + 2.6, 5.4, { dx: [-30, 10, 60][i] * 0.6 }, 'even']]; }),
    ['sky', 5, 1.6, 'sunrise'], ['tomb-1/light tomb-2/light tomb-3/light', 5.6, 1.6, { show: 0 }], ['ezekiel', 7, 0, { pose: 'looks' }], ['air', 7, 1.6, { birds: 0.7 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === VALLEY) of('borne').turn = 4 * swing(time, 1.2);
  if (beat === FIND || beat === BREATH) for (const name of ['gust-1', 'gust-2']) of(name).y += 6 * swing(time, 2.2);
  if (beat === HOME) for (const n of [1, 2, 3]) of(`tomb-${n}/light`).wide = 1 + 0.05 * swing(time, 1.8, n);
}
