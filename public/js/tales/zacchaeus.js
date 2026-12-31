// Zacchaeus, Luke 19, as he is told at his stop on the walk (docs/claude/vandring.md).
// What goes through it is that he is too short. He climbs up to see, and is the one who is seen.
import { DUST, puff } from '../walk-kit.js';

const [BEHIND, CLIMBS, SEEN, HOUSE, HOME] = [0, 1, 2, 3, 4];
/** The backs he cannot see over: from the left. */
const BACKS = { 'back-1': ['man4', -132], 'back-2': ['woman2', -88], 'back-3': ['farmer', -42], 'back-4': ['old', 6], 'back-5': ['woman5', 52], 'back-6': ['man6', 98], 'back-7': ['merchant', 142] };
const NAMES = Object.keys(BACKS);
const WITH = { peter: ['peter', -70, 0.52], john: ['johannes-apostel', -112, 0.56] };
/** The branch he sits on, seen from the foot of the tree. */
const [TREE, SEAT, HIGH] = [28, 84, -166];
const SMALL = 0.72;
const POOR = { widow: ['widow', -128], beggar: ['beggar', -88], cheated: ['farmer2', -46] };
const HANDS = Object.keys(POOR);
const COINS = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `coin-${n}`);

export const cast = {
  'street-wall': { is: 'samaritan-woman/gate', behind: true, over: 0 }, ...Object.fromEntries(NAMES.map((name) => { const [look] = BACKS[name]; return [name, { is: { backs: `${look}.back`, stands: `${look}.stand`, walks: `${look}.walk`, mutters: `${look}.fold`, points: `${look}.point` }, over: 7, shadow: 28 }]; })),
  jesus: { is: { walks: 'jesus.walk', stands: 'jesus.stand', calls: 'jesus.point', gives: 'jesus.give', sits: 'jesus.sit', talks: 'jesus.sittalk' }, over: 6, lit: true, sharp: 1.3 }, ...Object.fromEntries(Object.entries(WITH).map(([name, [look]]) => [name, { is: { walks: `${look}.walk`, stands: `${look}.stand` }, over: 5, shadow: 26 }])),
  tree: { over: 3, sharp: 1, shadow: 60 }, small: { is: { stands: 'sakkeus.stand', back: 'sakkeus.back', jumps: 'sakkeus.backraise', runs: 'sakkeus.run', climbs: 'sakkeus.up', sits: 'sakkeus.sit', waves: 'sakkeus.sitraise', gives: 'sakkeus.give', cheers: 'sakkeus.raise', bends: 'sakkeus.bend', offers: 'sakkeus.point' }, over: 9, sharp: 1.3 }, leaves: { over: 11, sharp: 1.2 }, 'leaf-1': { over: 12 }, 'leaf-2': { like: 'leaf-1', over: 12 }, 'leaf-3': { like: 'leaf-1', over: 12 },
  house: { behind: true, over: 0, lit: 'out' }, table: { is: 'last-supper/table', over: 6 }, 'chest-1': { over: 8, sharp: 1.2 }, glow: { is: 'burning-bush/glow', over: 7, lit: true, sharp: 0.5 }, ...Object.fromEntries(HANDS.map((name) => { const [look] = POOR[name]; return [name, { is: { stands: `${look}.stand`, asks: `${look}.plead`, glad: `${look}.raise`, sits: `${look}.sit` }, over: 6, shadow: 26 }]; })), ...Object.fromEntries(COINS.map((name, i) => [name, i ? { like: 'coin-1', over: 12 } : { is: 'coin', over: 12 }])), 'bag-1': { is: '#sack', over: 10 }, 'bag-2': { like: 'bag-1', over: 10 }, 'bag-3': { like: 'bag-1', over: 10 }, 'bag-4': { like: 'bag-1', over: 10 }, 'dust-1': DUST['dust-1'],
};

export const first = {
  'street-wall': { dx: 60, z: 1 }, ...Object.fromEntries(NAMES.map((name, i) => [name, { dx: BACKS[name][1], z: 0.3 + (i % 2) * 0.05, pose: 'backs' }])), jesus: { dx: -330, z: 0.5, pose: 'walks' }, ...Object.fromEntries(Object.entries(WITH).map(([name, [, dx, z]]) => [name, { dx: dx - 330, z, pose: 'walks' }])),
  tree: { dx: 460, z: 0.36, size: 1.12 }, small: { dx: -20, z: 0.12, size: SMALL, pose: 'back' }, leaves: { dx: 460 + SEAT, y: HIGH - 34, z: 0.33, size: 1.1 }, 'leaf-1': { dx: 100, y: -240, z: 0.3, show: 0 }, 'leaf-2': { dx: 130, y: -210, z: 0.3, show: 0 }, 'leaf-3': { dx: 80, y: -200, z: 0.3, show: 0 },
  house: { dx: -20, z: 0.6, size: 1.1 }, table: { dx: 36, z: 0.32, size: 0.62 }, 'chest-1': { dx: -30, z: 0.2, size: 0.8 }, 'chest-1/gold': { show: 0 }, glow: { dx: -30, y: -46, z: 0.24, size: 0.1, show: 0 }, ...Object.fromEntries(HANDS.map((name) => [name, { dx: -320, z: 0.3 }])), ...Object.fromEntries(COINS.map((name) => [name, { dx: -30, y: -50, z: 0.19, size: 0.5, show: 0 }])), ...Object.fromEntries([1, 2, 3, 4].map((n) => [`bag-${n}`, { dx: -20, y: -60, z: 0.18, size: 0.5, show: 0 }])), world: { far: 0 }, sky: { is: 'day' },
};

/** He jumps, and still sees nothing but backs. */
const jumps = (at, dx) => [['small', at, 0.3, { dx }], ['small', at + 0.35, 0, { pose: 'jumps' }], ...[0.35, 0.95].flatMap((t) => [['small', at + t, 0.22, { y: -44 }, 'out'], ['small', at + t + 0.22, 0.24, { y: 0 }, 'fall']]), ['small', at + 1.5, 0, { pose: 'back' }]];

export const beats = [
  // He wanted to see who Jesus was, but he could not because of the crowd, for he was a short man.
  { verse: '42.19.3', lasts: 11.6, cues: [
    ['street-wall', 0, 0.4, { up: 1 }], [NAMES.join(' '), 0.1, 0.4, { up: 1 }, 'pop', 0.05], ['small', 0.6, 0.4, { up: 1 }, 'pop'], ['jesus peter john', 1, 0, { up: 1 }], ['jesus', 1, 9.4, { dx: 40 }, 'even'], ['peter', 1, 9.4, { dx: -20 }, 'even'], ['john', 1, 9.4, { dx: -60 }, 'even'], ...jumps(1.6, -20), ...jumps(3.6, 30), ['small', 5.6, 0.5, { dx: -64, z: 0.24 }], ['back-2', 6, 0.2, { dx: -70 }], ['back-3', 6, 0.2, { dx: -58 }], ['small', 6.3, 0.4, { z: 0.12, dx: -64 }], ...jumps(7, -100), ['small', 9.2, 0, { pose: 'stands' }], ['small', 10, 0, { face: 1 }],
  ] },
  // He ran on ahead and climbed up into a sycamore tree to see him.
  { verse: '42.19.4', lasts: 13, cues: [
    ['small', 0, 0, { pose: 'runs', face: 1 }], ['street-wall', 0, 3, { dx: -160 }, 'even'], ...NAMES.map((name) => [name, 0, 2.4, { dx: BACKS[name][1] - 420 }, 'even']), ['jesus', 0, 2.4, { dx: -380 }, 'even'], ['peter', 0, 2.4, { dx: -440 }, 'even'], ['john', 0, 2.4, { dx: -480 }, 'even'], ['tree', 0, 0, { up: 1 }], ['tree', 0.4, 2.4, { dx: TREE }, 'even'], ['leaves', 0.4, 0, { up: 1 }], ['leaves', 0.4, 2.4, { dx: TREE + SEAT }, 'even'], ['small', 0.4, 2.2, { dx: 24, z: 0.34 }, 'even'],
    ['small', 2.8, 0, { pose: 'climbs' }], ...[0, 1, 2, 3, 4].flatMap((n) => [['small', 2.9 + n * 0.42, 0.34, { y: -34 * (n + 1), turn: n % 2 ? 7 : -7 }]]), ['small', 5, 0.7, { dx: TREE + SEAT, y: HIGH, turn: 0 }], ['small', 5.6, 0, { pose: 'sits', face: -1 }], ...[5.7, 6].flatMap((at) => [['leaves/left', at, 0.14, { x: -6 }], ['leaves/right', at, 0.14, { x: 6 }], ['leaves/left leaves/right', at + 0.14, 0.2, { x: 0 }]]), ...['leaf-1', 'leaf-2'].flatMap((name, i) => [[name, 5.8 + i * 0.5, 0, { up: 1, show: 1 }], [name, 5.8 + i * 0.5, 2.4, { y: 0, dx: 60 + i * 56 }], [name, 8.2 + i * 0.5, 0.6, { show: 0 }]]),
    ['jesus', 7, 0, { dx: -260, z: 0.24, pose: 'walks', face: 1 }], ['jesus', 7, 4.6, { dx: 26 }, 'even'], ['peter', 7, 0, { dx: -330, z: 0.34 }], ['peter', 7, 4.6, { dx: -44 }, 'even'], ['john', 7, 0, { dx: -370, z: 0.42 }], ['john', 7, 4.6, { dx: -88 }, 'even'], ...['back-1', 'back-3', 'back-4'].map((name, i) => [name, 7, 0, { dx: -420 - i * 40, z: 0.3 + i * 0.08, pose: 'walks', face: 1 }]), ...['back-1', 'back-3', 'back-4'].map((name, i) => [name, 7, 4.8, { dx: -128 - i * 24 + (i === 2 ? 70 : 0) }, 'even']),
  ] },
  // Jesus looked up and said to him: «Zacchaeus, hurry and come down! Today I must be a guest at your house.»
  { verse: '42.19.5', lasts: 14, cues: [
    ['jesus peter john back-1 back-3 back-4', 0, 0, { pose: 'stands' }], ['jesus', 0.8, 0, { pose: 'calls' }], ['world', 0, 0, { at: 'tree', up: 150 }], ['world', 0.8, 1.6, { zoom: 1.2 }], ['leaves/left', 1.8, 0.6, { x: -34, y: 6 }], ['leaves/right', 1.8, 0.6, { x: 34, y: 6 }], ['leaves/low', 1.8, 0.6, { y: 26 }], ['small', 2.4, 0.12, { y: HIGH - 12 }, 'out'], ['small', 2.52, 0.14, { y: HIGH }, 'fall'], ['leaves/left leaves/right', 2.9, 0.3, { x: 0, y: 0 }], ['leaves/low', 2.9, 0.3, { y: 0 }], ['leaves/left', 4.4, 0.8, { x: -40, y: 8 }], ['leaves/right', 4.4, 0.8, { x: 40, y: 8 }], ['leaves/low', 4.4, 0.8, { y: 30 }], ['small', 5.2, 0, { pose: 'waves' }], ['jesus', 5.6, 0, { pose: 'gives' }],
    ['small', 6.6, 0, { pose: 'climbs' }], ['small', 6.6, 0.3, { dx: TREE + 44 }], ['small', 6.8, 0.8, { y: 0, dx: TREE + 58, z: 0.2 }, 'fall'], ...puff(1, 7.6, 0, 0.2, 0.7), ['dust-1', 7.6, 0, { dx: TREE + 58 }], ['small', 7.6, 0, { pose: 'cheers' }], ['leaf-3', 7.6, 0, { up: 1, show: 1, dx: TREE + 60, y: -110, z: 0.19 }], ['leaf-3', 9.6, 1.6, { y: -4, dx: TREE + 100 }], ['leaf-3', 11.4, 0.5, { show: 0 }], ['world', 7.8, 1.4, { zoom: 1 }], ['jesus', 8, 0.8, { dx: 14 }], ['jesus', 8.8, 0, { pose: 'stands' }],
    ['back-1 back-3 back-4', 9, 0, { pose: 'mutters' }, 'smooth', 0.2], ['back-1', 10, 0, { pose: 'points' }], ['back-3', 10.8, 0, { pose: 'backs' }], ['back-4', 11.2, 0, { pose: 'backs' }], ['jesus', 11.4, 0, { pose: 'walks', face: 1 }], ['small', 11.4, 0, { pose: 'runs', face: 1 }], ['small', 11.4, 1.8, { dx: 300 }, 'even'], ['jesus', 11.6, 2, { dx: 250 }, 'even'],
  ] },
  // «Look, Lord, half of what I own I give to the poor. And if I have squeezed money out of anyone, I give back four times as much.»
  { verse: '42.19.8', lasts: 16.4, cues: [
    ['street-wall tree leaves peter john back-1 back-2 back-3 back-4 back-5 back-6 back-7 leaf-1 leaf-2 leaf-3', 0, 0.3, { up: 0 }], ['house', 0, 0.4, { up: 1 }], ['table', 0.2, 0.4, { up: 1 }, 'pop'], ['jesus', 0.2, 0, { dx: 40, z: 0.42, pose: 'talks', face: -1, show: 1 }], ['small', 0.2, 0, { dx: 110, y: 0, z: 0.36, pose: 'sits', face: -1 }], ['chest-1', 0.4, 0.4, { up: 1 }], ['small', 2, 0, { pose: 'stands' }], ['small', 2.4, 0, { pose: 'runs' }], ['small', 2.4, 0.9, { dx: 14, z: 0.2 }], ['small', 3.3, 0, { pose: 'bends' }], ['jesus', 3, 0, { pose: 'sits' }],
    ['chest-1/lid', 3.7, 0.5, { turn: -64, x: -8, y: -14 }, 'out'], ['chest-1/gold', 3.8, 0.3, { show: 1 }], ['glow', 3.8, 0, { up: 1 }], ['glow', 3.8, 1, { size: 0.5, show: 0.8 }], [HANDS.join(' '), 4, 0, { up: 1 }], ...HANDS.map((name, i) => [name, 4 + i * 0.3, 1.4, { dx: POOR[name][1] - 6, z: 0.26 + i * 0.06 }]), [HANDS.join(' '), 5.4, 0, { pose: 'asks' }, 'smooth', 0.3], ['small', 5, 0, { pose: 'gives', face: -1 }], ...COINS.flatMap((name, i) => [[name, 5.4 + i * 0.4, 0, { up: 1, show: 1, dx: -30, y: -50 }], [name, 5.4 + i * 0.4, 0.4, { dx: -66, y: -118 }, 'out'], [name, 5.8 + i * 0.4, 0.4, { dx: i % 2 ? -92 : -130, y: -66 }, 'fall'], [name, 6.2 + i * 0.4, 0, { show: 0 }]]), ['widow beggar', 8.8, 0, { pose: 'glad' }, 'smooth', 0.3],
    ...[1, 2, 3, 4].flatMap((n) => [[`bag-${n}`, 9.8 + n * 0.5, 0, { up: 1, show: 1, dx: -30, y: -60 }], [`bag-${n}`, 9.8 + n * 0.5, 0.7, { dx: -44 + (n % 2 ? 8 : -8), y: -4 - Math.floor((n - 1) / 2) * 22, z: 0.16 }, 'out']]), ['small', 9.6, 0, { pose: 'offers' }], ['chest-1/gold', 11.4, 0.6, { show: 0 }], ['glow', 11.4, 1, { show: 0 }], ['cheated', 12.6, 0, { pose: 'glad' }], ['small', 12.8, 0, { pose: 'cheers' }], ['small', 12.8, 0, { jumps: 5 }], ['jesus', 11, 0, { pose: 'talks' }],
  ] },
  // «Today salvation has come to this house. For the Son of Man came to seek and to save what was lost.»
  { verse: '42.19.9-10', lasts: 10, cues: [
    ['glow', 0, 0, { up: 0 }], [COINS.join(' '), 0, 0, { up: 0 }], ['bag-1 bag-2 bag-3 bag-4 chest-1', 0.2, 0.4, { show: 0 }], ['table', 0.3, 1, { dx: 0, z: 0.26, size: 0.84 }], ['jesus', 0.3, 1, { dx: 0, z: 0.4 }], ['small', 0.3, 0, { jumps: 0 }], ['small', 0.3, 1, { dx: 58, z: 0.36 }], ['widow', 0.3, 1, { dx: -112, z: 0.3 }], ['beggar', 0.3, 1, { dx: -60, z: 0.38 }], ['cheated', 0.3, 1, { dx: 112, z: 0.28, face: -1 }], ['small', 1.4, 0, { pose: 'sits', face: -1 }], [HANDS.join(' '), 1.5, 0, { pose: 'sits' }, 'smooth', 0.2], ['jesus', 2.4, 0, { pose: 'talks' }], ['jesus', 5, 0, { pose: 'sits' }], ['jesus/light', 4, 2, { size: 1.4 }], ['small', 5.4, 0, { pose: 'waves' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('tree/crown').turn += 1.1 * swing(time, 1);
  if (beat === BEHIND) for (const [i, name] of NAMES.entries()) of(name).turn += 1 * swing(time, 1.5, i);
  if (beat === CLIMBS || beat === SEEN) { of('leaves').turn += 1.4 * swing(time, 1.6); for (const [i, name] of ['leaf-1', 'leaf-2', 'leaf-3'].entries()) of(name).turn += 40 * swing(time, 2, i); }
  if (beat === HOUSE) { of('glow').size *= 1 + 0.05 * swing(time, 2); for (const [i, name] of COINS.entries()) of(name).turn += time * 260 + i * 50; }
  if (beat === HOME) of('small').turn += 1.2 * swing(time, 2);
}
