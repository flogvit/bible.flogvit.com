// The flood, Genesis 7–8, as it is told at its stop on the walk (docs/claude/vandring.md): they come
// two by two, and the two who come last are carried in. Then the door is shut, and most of the story
// is waiting: in a small light, on a sea with no shore. It ends when the door opens. The rainbow
// belongs to the next stop.

import { aboard, puff, thump } from '../walk-kit.js';

/** The beats, by what happens in them. */
const [PAIRS, DOOR, RAIN, WITHIN, ALONE, BIRDS, LEAF, LAND] = [0, 1, 2, 3, 4, 5, 6, 7];
/** Two of each, in the order they come: how large they are by the ramp, and how they are at first. */
const PAIR = { sheep: 0.62, lion: 0.72, elephant: 0.46, zebra: 0.52, giraffe: 0.27, hippo: 0.7, ostrich: 0.72, bear: 0.7 };
const HERD = Object.keys(PAIR).flatMap((name) => [`${name}-1`, `${name}-2`]);
const [ARK, SIDE] = [{ x: 26, z: 0.82 }, 0.3];
/** The ark cut open is as wide as a phone. */
const SNUG = 0.84;
const CLOSED = [['ark/door', 0, 0, { show: 1 }], ['ark/ramp ark/dark ark/frame', 0, 0, { show: 0 }], ['ark/frame', 0, 0, { show: 1 }]];

const beast = (is) => ({ is, over: 3, shadow: 34 });
export const cast = {
  hill: { behind: true, sharp: 0.7 }, ararat: { behind: true, sharp: 0.7 }, ark: { behind: true, lit: 'light', over: 1, sharp: 1.2 }, olive: { behind: true, over: 1 }, glint: { over: 6 }, glow: { is: 'jesus-birth/glow', sharp: 0.5 },
  'water-1': { behind: true, over: 3, sharp: 0.6 }, 'water-2': { behind: true, over: 2, sharp: 0.6 }, 'water-3': { behind: true, sharp: 0.6 }, swell: { over: 9, sharp: 0.6 },
  'sheep-1': { ...beast('sheep'), over: 5 }, 'sheep-2': { like: 'sheep-1', over: 3 }, 'lion-1': beast('lion'), 'lion-2': beast('lioness'), 'elephant-1': { over: 3, shadow: 60 }, 'elephant-2': { like: 'elephant-1', limbs: true, over: 3 },
  'zebra-1': { over: 3, shadow: 40 }, 'zebra-2': { like: 'zebra-1', limbs: true, over: 3 }, 'giraffe-1': { over: 3, shadow: 40 }, 'giraffe-2': { like: 'giraffe-1', limbs: true, over: 3 },
  'hippo-1': beast('hippo'), 'hippo-2': { like: 'hippo-1', over: 3 }, 'ostrich-1': beast('ostrich'), 'ostrich-2': { like: 'ostrich-1', over: 3 }, 'bear-1': beast('bear'), 'bear-2': { like: 'bear-1', over: 3 },
  'monkey-1': { over: 10 }, 'snail-1': { over: 9, sharp: 1.4 }, 'snail-2': { over: 9, sharp: 1.4 },
  noah: { is: { stands: 'noah.stand', welcomes: 'noah.reach', feels: 'noah.up', walks: 'noah.walk', bends: 'noah.bend', holds: 'noah.hold', prays: 'noah.plead', glad: 'noah.raise', waits: 'noah.heart', sees: 'noah.back' }, over: 4, shadow: 30 },
  within: {}, side: { over: 8, sharp: 0.8 }, bridge: { over: 9 }, panel: { over: 10 }, gloom: { over: 11, sharp: 0.3 }, seam: { over: 12 },
  inside: { over: 1, sharp: 1.2 }, lamp: { over: 8 }, board: { over: 3 }, wife: { is: { sits: 'oldwoman.sit', stands: 'oldwoman.stand' }, over: 2 }, jafet: { is: { carries: 'jafet.hold+basket', walks: 'jafet.walk', stands: 'jafet.stand' }, over: 4 }, hen: { is: 'hen', over: 4 },
  'loft-back': { over: 0 }, loft: { over: 8 }, shutters: { over: 9 }, dove: { over: 9, sharp: 1.4 }, raven: { over: 9, sharp: 1.4 },
  'dust-1': { is: 'david-goliath/dust-1', over: 12 }, 'dust-2': { is: 'david-goliath/dust-2', over: 12 },
};

export const first = {
  hill: { z: 0.95 }, ararat: { z: 0.95, y: 260 }, ark: { ...ARK }, olive: { x: 236, z: 1.1 }, glint: { z: 2.1, show: 0 }, glow: { z: 2.7, show: 0, size: 0.6 },
  'water-1': { z: 0.5, y: 260 }, 'water-2': { z: 0.72, y: 220 }, 'water-3': { z: 1.7, y: 160 }, swell: { z: 0.05, y: 60 },
  ...Object.fromEntries(HERD.map((name) => [name, { x: -400, z: 0.08 }])), 'monkey-1': { x: -400, z: 0.07 }, 'snail-1': { x: -210, z: 0.03, size: 0.9 }, 'snail-2': { x: -262, z: 0.03, size: 0.9 },
  noah: { ...ARK, dx: 44, z: 0.74, size: 0.6, pose: 'welcomes', face: -1 },
  within: { z: SIDE }, side: { z: SIDE }, bridge: { z: SIDE }, panel: { z: SIDE, y: -34 }, gloom: { z: SIDE, show: 0 }, 'gloom/door': { show: 0 }, seam: { z: SIDE, show: 0 },
  inside: { z: 0.16, y: 24, size: SNUG }, ...Object.fromEntries([1, 2, 3, 4].map((n) => [`inside/t${n}`, { show: 0 }])), lamp: { z: 0.16, size: SNUG }, board: { z: 0.16, face: -1 }, wife: { z: 0.16, size: 0.62, pose: 'sits' }, jafet: { z: 0.16, size: 0.62, pose: 'carries' }, hen: { z: 0.16, size: 0.6 },
  'loft-back': { z: 0.3, y: 100 }, loft: { z: 0.3, y: 100 }, shutters: { z: 0.3, y: 100 }, dove: { z: 0.28, show: 0, size: 0.6 }, 'dove/leaf': { show: 0 }, raven: { z: 0.28, show: 0, size: 0.62 },
  world: { far: 0, bare: 1 }, air: { rain: 0.8 },
  sky: { is: 'storm' },
};

/** From the front of the picture, along the path, up the ramp and in. */
const goesIn = (name, at, small, lead = 0) => [
  [name, at, 0, { up: 1, jumps: 3.4 }], [name, at, 1.6, { x: -92, z: 0.13 }, 'even'], [name, at + 1.6, 1.9, { x: ARK.x, dx: -168 - lead, z: 0.78, y: 34, size: small }, 'even'], [name, at + 3.5, 0.7, { dx: -92, y: -26, size: small * 0.94 }, 'even'], [name, at + 4.1, 0.12, { show: 0 }],
];
/** Where everyone is inside, in the ark's own drawing: x, y, how large, which way, and how far they slide. */
const DECKS = { 'giraffe-1': [-112, -20, 0.74, 1, 3], 'elephant-1': [82, -20, 0.57, -1, 11], 'sheep-1': [-22, -14, 0.5, 1, 14], board: [12, -158, 1, -1, 5], wife: [82, -158, 0.62, 1, 2], jafet: [40, -20, 0.62, 1, 4], hen: [-140, -158, 0.6, 1, 20], noah: [70, -288, 0.64, 1, 2], 'snail-1': [-142, -286, 0.62, 1, 0], 'snail-2': [-104, -286, 0.62, 1, 0], 'monkey-1': [-4, -288, 0.8, 1, 9] };
const CREW = Object.keys(DECKS).join(' ');

export const beats = [
  // Two by two.
  { verse: '1.7.9', lasts: 9.4, cues: [
    ['sky', 0, 1.2, 'morning'], ['air', 0, 1, { rain: 0, birds: 0.7 }], ['hill', 0, 0.6, { up: 1 }], ['ark', 0.1, 0.9, { up: 1 }, 'pop'], ['ark/door', 0, 0, { show: 0 }], ['ark/light', 0, 0, { show: 0 }], ['noah', 0.7, 0.4, { up: 1 }, 'pop'],
    ['monkey-1', 0.4 + 2 * 0.56, 0, { up: 1 }], ...Object.entries(PAIR).flatMap(([name, small], i) => [...goesIn(`${name}-1`, 0.4 + i * 0.56, small), ...goesIn(`${name}-2`, 0.68 + i * 0.56, small, 10)]),
    ['snail-1 snail-2', 6.4, 0, { up: 1 }], ['snail-1', 6.4, 3, { x: -84 }, 'even'], ['snail-2', 6.4, 3, { x: -150 }, 'even'], ['sky', 6.6, 2.4, 'fog'],
    ['world', 0, 0, { at: 'ark', up: 90 }],
  ] },
  // And the LORD shut him in.
  { verse: '1.7.16', lasts: 7.8, cues: [
    ['ark noah snail-1 snail-2', 0, 0.3, { up: 0 }], [`${HERD.join(' ')} monkey-1`, 0, 0, { up: 0, jumps: 0 }], ['side within bridge', 0.1, 0.5, { up: 1 }], ['sky', 0, 1.4, 'storm'], ['air', 0.6, 1.6, { rain: 0.3, birds: 0 }], ['gloom', 0.1, 0, { up: 1 }], ['gloom', 0.2, 1.4, { show: 1 }], ['gloom/door', 5.4, 0.7, { show: 1 }],
    ['noah', 0.35, 0, { x: 0, dx: 0, y: -36, z: 0.305, size: 1, pose: 'stands', face: 1 }], ['noah', 0.4, 0.3, { up: 1 }], ['noah', 1.1, 0, { pose: 'feels' }], ['noah', 2, 0, { pose: 'stands' }],
    ['snail-1', 0.5, 0, { x: 0, dx: 6, y: 66, z: 0.2, size: 0.8, up: 1 }], ['snail-2', 0.5, 0, { x: 0, dx: -58, y: 74, z: 0.19, size: 0.8, up: 1 }], ['snail-1 snail-2', 0.6, 2.8, { y: 48 }, 'even'], ['snail-1', 0.6, 2.8, { dx: 22 }, 'even'], ['snail-2', 0.6, 2.8, { dx: -42 }, 'even'],
    ['noah', 2.3, 0, { pose: 'walks', face: -1, z: 0.22 }], ['noah', 2.3, 0.8, { dx: 56, y: 26, z: 0.2 }, 'even'], ['noah', 3.1, 0, { pose: 'bends' }], ['snail-1 snail-2', 3.6, 0.3, { dx: 34, y: -52, size: 0.4 }],
    ['noah', 3.9, 0, { pose: 'holds' }], ['snail-1', 3.9, 0.2, { dx: 66, y: -62, z: 0.2 }], ['snail-2', 3.9, 0.2, { dx: 46, y: -62, z: 0.2 }], ['noah snail-1 snail-2', 4.2, 0.7, { z: 0.24 }], ['noah', 4.2, 0.7, { dx: 0, y: -34 }], ['snail-1', 4.2, 0.7, { dx: 12, y: -102 }], ['snail-2', 4.2, 0.7, { dx: -12, y: -102 }], ['noah', 4.9, 0, { z: 0.305 }], ['snail-1 snail-2', 4.9, 0, { z: 0.34 }],
    ['bridge', 5.1, 0.1, { show: 0 }], ['panel', 5.1, 0, { up: 1 }], ...thump(6.1, 5), ['seam', 6.1, 0, { up: 1 }], ['seam', 6.15, 0.5, { show: 1 }], ['seam', 7, 0.7, { show: 0.35 }], ['noah snail-1 snail-2 within', 6.3, 0, { up: 0 }], ['air', 5, 1.4, { rain: 1 }],
    ['world', 0, 0, { at: 'side', up: 130, zoom: 1 }], ['world', 0.6, 5, { zoom: 1.1 }],
  ] },
  // From above and from below.
  { verse: '1.7.17', lasts: 7.6, cues: [
    ['side panel seam gloom', 0, 0.35, { up: 0 }], ['world', 0, 0.5, { zoom: 1 }], ...CLOSED, ['ark', 0.05, 0.4, { up: 1 }], ['ark/light', 0, 0, { show: 1 }], ['ark', 0, 0, { x: 0 }],
    ['water-1 water-2 water-3', 0.3, 0, { up: 1 }], ['water-3', 0.4, 3.6, { y: 0 }], ['water-2', 0.8, 3.6, { y: -52 }], ['water-1', 1.4, 3.8, { y: 0 }], ['hill', 2.6, 2.6, { y: 260 }], ['hill', 5.6, 0, { up: 0 }],
    ['ark/props', 3.4, 0.3, { show: 0 }], ...thump(3.4, 5), ['ark', 3.5, 1.4, { y: -10, turn: -3 }], ['ark', 4.9, 1.2, { turn: 2 }], ['ark', 6.1, 1.4, { turn: 0 }], ['world', 0, 0, { at: 'ark', up: 90 }],
  ] },
  // A hundred and fifty days.
  { verse: '1.7.24', lasts: 11.4, cues: [
    ['ark', 0, 0.35, { up: 0 }], ['world', 0, 0.5, { zoom: 1 }], ['water-1 water-2', 0, 0.6, { y: 70 }], ['inside', 0.1, 0.6, { up: 1 }, 'pop'], ['lamp swell', 0.2, 0.4, { up: 1 }], [CREW, 0.3, 0, { show: 1, jumps: 0, up: 1, x: 0, dx: 0, y: 0, z: 0.16, face: 1, turn: 0 }], ['air', 0, 0.6, { rain: 0.22 }],
    ...Object.entries(DECKS).map(([name, [, , size, face]]) => [name, 0.3, 0, { size: size * SNUG, face }]),
    ['noah', 1.1, 0, { pose: 'feels' }], ['inside/t1', 1.5, 0.1, { show: 1 }], ['noah', 2, 0, { pose: 'stands' }], ['noah', 3.2, 0, { pose: 'feels' }], ['inside/t2', 3.6, 0.1, { show: 1 }], ['noah', 4.1, 0, { pose: 'stands' }], ['noah', 5.3, 0, { pose: 'feels' }], ['inside/t3', 5.6, 0.1, { show: 1 }], ['noah', 6.1, 0, { pose: 'stands' }], ['noah', 7.1, 0, { pose: 'feels' }], ['inside/t4', 7.4, 0.1, { show: 1 }],
    // The giraffe is one floor below. Its head is not.
    ['giraffe-1/neck', 0.3, 0, { turn: -16 }], ['giraffe-1/neck', 2.4, 0.7, { turn: 7 }], ['board/salad', 3.4, 0.12, { show: 0 }], ['giraffe-1/neck', 3.6, 0.6, { turn: -8 }], ['wife', 4, 0, { face: -1 }], ['wife', 4.3, 0, { pose: 'stands' }], ['wife', 5.6, 0, { pose: 'sits' }],
    ['air', 6.6, 1.6, { rain: 0 }], ['sky', 7, 2, 'night'], ['noah', 8.4, 0, { pose: 'prays' }], ['lamp', 8.2, 1.2, { show: 0.72 }],
    ['world', 0, 0, { at: 'inside', up: 200 }],
  ] },
  // And God remembered Noah.
  { verse: '1.8.1', lasts: 6.4, cues: [
    ['inside lamp swell', 0, 0.35, { up: 0 }], [CREW, 0, 0.25, { up: 0 }], ['world', 0, 0.4, { zoom: 1 }], ['water-1', 0, 0.6, { y: 60 }], ['water-2', 0, 0.6, { y: 40 }], ['water-3', 0, 0, { z: 2.4 }], ['water-3', 0, 0.6, { y: -16 }],
    ['ark', 0.1, 0, { x: 10, z: 2.5, y: 4, turn: 0, size: 0.5 }], ['ark', 0.2, 0.6, { up: 1 }], ['glint', 0.4, 0, { up: 1, x: 10, y: 14, size: 0.7 }], ['glint', 0.5, 1, { show: 0.9 }], ['sky', 0.2, 2.4, 'starry'],
    ['glow', 2.4, 0, { up: 1, x: 10, y: -50, size: 0.3 }], ['glow', 2.5, 2.4, { show: 0.9, size: 0.7 }], ['sky', 4.4, 2, 'dawn'],
    ['world', 0, 0, { at: 'ark', up: 60 }], ['world', 0.6, 5.6, { zoom: 1.6 }],
  ] },
  // To and fro, and back again.
  { verse: '1.8.9', lasts: 8.6, cues: [
    ['ark glint glow', 0, 0.35, { up: 0 }], ['world', 0, 0.4, { zoom: 1 }], ['sky', 0, 1.6, 'fog'], ['water-1', 0, 0, { z: 0.2 }], ['water-1', 0, 0.6, { y: 60 }], ['water-2', 0, 0.6, { y: 20, z: 1 }], ['water-3', 0, 0, { z: 1.7 }], ['water-3', 0, 0.6, { y: 0 }],
    ['loft loft-back shutters', 0.1, 0.6, { up: 1 }, 'pop'], ['shutters/left shutters/right', 0.9, 0.5, { wide: 0.14 }, 'pop', 0.08], ['noah', 0.5, 0, { up: 1, size: 1, z: 0.302, dx: 0, face: 1, pose: 'holds' }],
    ['raven', 1.4, 0, { up: 1, show: 1 }], ['noah', 1.5, 0, { pose: 'welcomes' }], ['raven', 3.9, 0.3, { show: 0 }],
    ['noah', 2.8, 0, { pose: 'holds' }], ['dove', 3.1, 0, { up: 1, show: 1 }], ['noah', 3.6, 0, { pose: 'welcomes' }], ['noah', 5, 0, { pose: 'waits' }], ['noah', 6.4, 0, { pose: 'welcomes' }], ['noah', 7.6, 0, { pose: 'holds' }], ['sky', 4, 3, 'day'],
    ['world', 0, 0, { at: 'loft', up: 60 }],
  ] },
  // Green.
  { verse: '1.8.11', lasts: 8.6, cues: [
    ['noah', 0.2, 0, { pose: 'glad' }], ['noah', 1.4, 0, { pose: 'waits' }], ['sky', 0.8, 2.4, 'gold'], ['sky', 4, 3, 'dusk'], ['water-3', 1, 4, { y: 40 }], ['olive', 2.4, 0, { up: 1, y: 120 }], ['olive', 2.5, 3, { y: 58 }],
    // Everyone waits.
    ['monkey-1', 1.6, 0, { size: 0.9, show: 1 }], ['monkey-1', 1.6, 0.4, { up: 1 }, 'pop'], ['giraffe-1', 1.9, 0, { up: 1, size: 0.9, show: 1, face: 1 }], ['giraffe-1/body giraffe-1/tail', 0, 0, { show: 0 }], ['lion-1', 2.2, 0, { up: 1, show: 1, size: 0.7, face: 1 }], ['sheep-1', 2.5, 0, { up: 1, show: 1, size: 0.8, face: -1 }],
    ['noah lion-1 sheep-1 monkey-1 giraffe-1', 3.1, 0, { face: -1 }], ['noah lion-1 sheep-1 monkey-1 giraffe-1', 3.8, 0, { face: 1 }],
    ['dove/leaf', 1.7, 0, { show: 1 }], ['noah', 5.8, 0, { pose: 'welcomes' }], ['monkey-1', 6.6, 0, { jumps: 22 }], ['lion-1 sheep-1', 6.8, 0, { jumps: 7 }],
    ['world', 5.4, 0, { at: 'loft', up: 170 }], ['world', 5.4, 2.4, { zoom: 1.4 }],
  ] },
  // Out, all of them, one after the other.
  { verse: '1.8.18', lasts: 9.2, cues: [
    ['loft loft-back shutters', 0, 0.35, { up: 0 }], ['noah dove monkey-1 giraffe-1 lion-1 sheep-1', 0, 0.2, { up: 0, jumps: 0 }], ['world', 0, 0.4, { zoom: 1 }], ['sky', 0, 1.2, 'morning'],
    ['ark', 0, 0, { x: 0, z: 0.82, y: -10, size: 1 }], ['ark', 0.1, 0.4, { up: 1 }], ['ararat', 0, 0, { up: 1 }], ['water-1', 0, 0, { z: 0.5 }], ['water-2', 0, 0, { z: 0.72, y: 0 }], ['water-1', 0, 0.4, { y: 0 }], ['olive', 0, 0, { x: 200, z: 0.64, y: 160, size: 0.8 }], ['ararat', 0.4, 1.7, { y: 0 }], ['olive', 0.6, 1.7, { y: 0 }], ['water-1', 0.4, 1.7, { y: 300 }], ['water-2', 0.4, 2, { y: 280 }], ['water-3', 0.4, 2, { y: 120 }],
    ['ark', 1.9, 0.16, { y: 0, turn: -5 }, 'fall'], ...thump(2, 7), ...puff(1, 2, -70, 0.78, 1), ...puff(2, 2.05, 90, 0.78, 1), ['ark', 2.1, 0.6, { turn: -2 }, 'ring'],
    // The door that was shut is a bridge again. Those who came last go first.
    ['ark olive', 3.3, 0.3, { up: 0 }], ['side', 3.3, 0.35, { up: 1 }], ['panel', 3.3, 0, { up: 1, show: 1 }], ['within', 3.5, 0, { up: 1 }], ['panel', 4.55, 0.1, { show: 0 }], ['bridge', 4.5, 0, { up: 1, show: 1 }], ...thump(4.55, 6), ...puff(1, 4.55, -60, 0.14, 0.8), ...puff(2, 4.6, 70, 0.14, 0.8),
    ['giraffe-1/body giraffe-1/tail', 3.5, 0, { show: 1 }], ['water-1 water-2 water-3', 3.4, 0, { up: 0 }], ['noah', 3.6, 0, { x: 0, dx: 2, y: -36, z: 0.3, size: 0.96, pose: 'stands', face: 1, up: 1 }], ['lion-1', 3.6, 0, { x: 0, dx: -58, y: -36, z: 0.3, size: 0.74, up: 1, face: 1 }], ['elephant-1', 3.6, 0, { x: 0, dx: 82, y: -36, z: 0.31, size: 0.86, up: 1, face: -1 }], ['giraffe-1', 3.6, 0, { x: 0, dx: -98, y: -36, z: 0.32, size: 0.82, up: 1, face: 1 }],
    ['snail-1', 4.7, 0, { up: 1, x: 0, dx: -14, y: -34, z: 0.24, size: 0.62, face: 1, turn: 0 }], ['snail-2', 5.1, 0, { up: 1, x: 0, dx: -52, y: -34, z: 0.245, size: 0.62, face: 1, turn: 0 }], ['snail-1', 4.8, 4.2, { dx: 96, y: 40, z: 0.2, size: 0.9 }, 'even'], ['snail-2', 5.2, 4, { dx: 12, y: 32, z: 0.21, size: 0.86 }, 'even'],
    ['noah', 6, 0, { pose: 'waits' }], ['noah', 7.4, 0, { pose: 'glad' }], ['elephant-1/trunk', 6.8, 0.5, { turn: -34 }], ['elephant-1/trunk', 7.6, 0.6, { turn: 0 }], ['air', 4.6, 1.4, { birds: 0.8, petals: 0.5 }],
    ['world', 3.3, 0, { at: 'side', up: 130 }], ['world', 5, 4, { zoom: 1.12 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
const part = (since, at, over) => Math.min(Math.max((since - at) / over, 0), 1);
const soft = (t) => t * t * (3 - 2 * t);
/** A bird along a way of points `[second, x, y, z, size]`, with its wings going. */
const flies = (it, wings, way, since, time, still = 0) => {
  let i = way.findIndex(([at]) => at > since);
  if (i < 0) i = way.length - 1;
  if (i === 0) i = 1;
  const [from, to] = [way[i - 1], way[i]];
  const t = soft(part(since, from[0], to[0] - from[0]));
  const [x, y, z, size] = [1, 2, 3, 4].map((n) => from[n] + (to[n] - from[n]) * t);
  Object.assign(it, { x: 0, dx: x, y: y + 6 * swing(time, 6) * (1 - still), z, size, face: to[1] >= from[1] ? 1 : -1, turn: (to[2] - from[2]) * -0.03 });
  const beat = still ? -0.4 : swing(time, 13);
  Object.assign(wings[0], { size: 0.72 + 0.28 * beat, turn: 26 - 34 * beat });
  Object.assign(wings[1], { size: 0.72 + 0.28 * beat, turn: 30 - 34 * beat });
};

export function moves({ time, beat, since, during, of }) {
  // The snails: long, short, long.
  for (const [i, name] of ['snail-1', 'snail-2'].entries()) {
    of(`${name}/body`).wide = 1 + 0.07 * swing(time, 5, i);
    of(`${name}/horns`).turn = 7 * swing(time, 2.1, i * 2);
  }
  for (const [name, by] of [['water-1', 26], ['water-2', 18], ['water-3', 10], ['swell', 34]]) of(name).dx = by * swing(time, 0.8, by);
  for (const [i, name] of ['elephant-1', 'elephant-2'].entries()) {
    of(`${name}/trunk`).turn += 7 * swing(time, 1.9, i);
    of(`${name}/ear`).wide = 0.92 + 0.12 * swing(time, 2.3, i);
    of(`${name}/tail`).turn = 12 * swing(time, 2.6, i);
  }
  for (const [i, name] of ['giraffe-1', 'giraffe-2'].entries()) of(`${name}/neck`).turn += 2.4 * swing(time, 1.4, i);
  if (beat === PAIRS) Object.assign(of('monkey-1'), { ...of('elephant-1'), y: of('elephant-1').y - 142 * of('elephant-1').size, dx: of('elephant-1').dx - 14 * of('elephant-1').size, z: of('elephant-1').z - 0.01, size: of('elephant-1').size * 0.9, jumps: 0 });
  if (beat === DOOR || beat === LAND) {
    // It is the bridge, standing up; and the other way.
    const up = beat === DOOR ? soft(part(since, 5.1, 1)) : 1 - part(since, 4.1, 0.45) ** 2;
    const high = Math.max(up, 0.04);
    Object.assign(of('panel/panel'), { size: high, wide: 1 / high });
  }
  if (beat === RAIN && since > 4.6) { of('ark').turn += 1.6 * swing(time, 1.6); of('ark').y += 5 * swing(time, 1.3); }
  if (beat === WITHIN) {
    const calm = 1 - 0.6 * during(WITHIN, 7, 2);
    of('inside').turn = 3.6 * swing(time, 1.25) * calm;
    of('inside').y += 6 * swing(time, 1.25, 1) * calm;
    for (const [name, [x, y, , , slides]] of Object.entries(DECKS)) aboard(of, 'inside', name, x + slides * swing(time, 1.25, -0.5) * calm + (name.startsWith('snail') ? 5.2 * since : 0), y);
    aboard(of, 'inside', 'lamp', 10, -396);
    of('lamp').turn = -7 * swing(time, 1.25, -0.6) * calm;
    // He goes from the hay to the elephant and back.
    const t = (since * 0.32) % 2;
    of('jafet').face = t < 1 ? 1 : -1;
    of('jafet').dx += -40 + 40 * (t < 1 ? t : 2 - t);
  }
  if (beat === ALONE) { of('ark').turn = 1.4 * swing(time, 1.1); of('ark').y += 3 * swing(time, 0.9); of('glint').wide = 1 + 0.12 * swing(time, 1.7); }
  if (beat === BIRDS || beat === LEAF) {
    const roll = 1.5 * swing(time, 1);
    for (const name of ['loft', 'loft-back', 'shutters']) Object.assign(of(name), { turn: roll, y: 100 + 5 * swing(time, 0.8) });
    aboard(of, 'loft', 'noah', 0, -34);
    of('noah').z = 0.302;
  }
  if (beat === BIRDS) {
    flies(of('raven'), [of('raven/wing-b'), of('raven/wing-f')], [[1.4, 40, -40, 0.28, 0.4], [2, 150, -190, 0.3, 0.8], [2.7, -170, -250, 0.4, 0.8], [3.3, 170, -290, 0.6, 0.8], [4.2, -260, -330, 0.9, 0.8]], since, time);
    flies(of('dove'), [of('dove/wing-b'), of('dove/wing-f')], [[3.1, 6, -30, 0.28, 0.42], [3.7, 8, -34, 0.28, 0.42], [4.5, 120, -200, 0.5, 0.8], [5.4, -90, -150, 1.6, 0.8], [6.1, 60, -190, 0.9, 0.8], [7.1, 66, -36, 0.28, 0.56], [7.6, 62, -34, 0.28, 0.56], [7.9, 6, -28, 0.28, 0.46]], since, time, since < 3.7 || since > 7.1 ? 1 : 0);
  }
  if (beat === LEAF) {
    flies(of('dove'), [of('dove/wing-b'), of('dove/wing-f')], [[0, 6, -28, 0.28, 0.46], [0.3, 30, -90, 0.28, 0.7], [1.4, 190, -230, 1.2, 0.8], [1.7, 300, -200, 1.8, 0.7], [4, 210, -130, 1.5, 0.7], [5, -60, -190, 0.9, 0.85], [6.4, 72, -40, 0.28, 0.72], [9, 72, -38, 0.28, 0.72]], since, time, since > 6.4 ? 1 : 0);
    aboard(of, 'loft', 'monkey-1', -96, -327);
    aboard(of, 'loft', 'giraffe-1', 34, -160); Object.assign(of('giraffe-1'), { z: 0.303 }); of('giraffe-1').y += 60 * (1 - soft(part(since, 2, 0.6)));
    aboard(of, 'loft', 'lion-1', -146 - 35 * of('lion-1').face, -74); of('lion-1').z = 0.303; of('lion-1').dx -= 60 * (1 - soft(part(since, 2.3, 0.5)));
    aboard(of, 'loft', 'sheep-1', 146 - 28 * of('sheep-1').face, -112); of('sheep-1').z = 0.303; of('sheep-1').dx += 60 * (1 - soft(part(since, 2.6, 0.5)));
  }
}
