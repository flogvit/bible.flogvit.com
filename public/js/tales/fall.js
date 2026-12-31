// The fall, Genesis 3, as it is told at its stop on the walk (docs/claude/vandring.md).
// The snake asks about every tree, and Eve knows that it is only one. God is the light that
// walked with them in the garden, and that goes looking for them afterwards. They stand behind
// leaves until he has made clothes for them.

import { DUST, puff, VOICE } from '../walk-kit.js';

const [GARDEN, SAYS, FRUIT, , WHERE, , CLOTHES, GATE] = [0, 1, 2, 3, 4, 5, 6, 7];
/** Where the two of them stand, behind the leaves. */
const [HE, SHE] = [-134, -70];
const LEAF = [1, 2, 3, 4, 5, 6, 7, 8];
/** The rings of a voice, to one side or the other of the light. */
const calls = (at, name, face) => [
  [name, at, 0, { up: 1, dx: 6 + face * 26, y: -150, z: 0.5, size: 1.5, face }],
  ...[1, 2, 3].flatMap((n) => [[`${name}/w${n}`, at + (n - 1) * 0.3, 0, { size: 0.35, show: 0.9 }], [`${name}/w${n}`, at + (n - 1) * 0.3 + 0.01, 1.7, { size: 2.6, show: 0 }, 'out']]),
];
/** Three strokes, and the ground is open. */
const strokes = [5, 5.8, 6.6];

export const cast = {
  ...DUST, ...VOICE, voice: { ...VOICE.voice, over: 2 }, 'voice-2': { like: 'voice', limbs: true, over: 2 },
  grove: { behind: true, sharp: 0.7, travels: 30 }, meadow: { behind: true, sharp: 0.6, travels: 20 }, hedge: { behind: true, over: 4, sharp: 0.7 }, life: { behind: true, lit: 'halo crown', sharp: 0.9 }, tree: { behind: true, lit: 'fruit', over: 2, sharp: 0.9 }, snake: { over: 4 }, crawl: { over: 8 },
  giraffe: { is: 'flood/giraffe-1', over: 0, shadow: 50 }, zebra: { is: 'flood/zebra-1', over: 1, shadow: 50 }, lion: { is: 'lionrest', over: 1, shadow: 60 }, lamb: { is: 'lambstand', over: 3, shadow: 26 },
  adam: { over: 2 }, eve: { over: 3 }, glint: { over: 9 }, light: { over: 0, sharp: 0.8 },
  all: { over: 12 }, one: { over: 12 }, eye: { over: 12 },
  wall: { behind: true, over: 6, sharp: 0.6 }, spray: { behind: true, over: 7, sharp: 0.8 }, 'hand-e': { over: 2 }, 'hand-a': { over: 3 }, fruit: { over: 5 }, 'thumb-e': { over: 7 }, 'thumb-a': { over: 8 },
  'leaf-1': { over: 9 }, ...Object.fromEntries(LEAF.slice(1).map((n) => [`leaf-${n}`, { like: 'leaf-1', over: 9 }])), 'apron-1': { over: 8 }, 'apron-2': { like: 'apron-1', over: 8 },
  'robe-1': { over: 9 }, 'robe-2': { over: 9 },
  man: { is: { stands: 'adam.stand', walks: 'adam.walk', looks: 'adam.back', digs: 'adam.strike+hoe', rests: 'adam.guard+hoe' }, over: 2, shadow: 30 }, woman: { is: { stands: 'eva.stand', walks: 'eva.walk', looks: 'eva.back', plants: 'eva.tend' }, over: 3, shadow: 30 },
  waste: { behind: true, sharp: 0.6, travels: 20 }, 'wall-out': { behind: true, over: 0, sharp: 0.7 }, gate: { behind: true, lit: 'light', over: 1 }, 'cherub-1': { over: 3 }, 'cherub-2': { like: 'cherub-1', limbs: true, over: 3 }, sword: { over: 5 },
  'thorn-1': { over: 1 }, 'thorn-2': { like: 'thorn-1', over: 1 }, 'thorn-3': { like: 'thorn-1', over: 1 }, 'thorn-4': { like: 'thorn-1', over: 6 }, soil: { over: 4 }, sprout: { over: 6, sharp: 1.2 },
};

export const first = {
  grove: { z: 1.35 }, meadow: { z: 0.68 }, hedge: { z: 0.22 }, life: { x: -40, dx: -84, z: 0.98, size: 0.06 }, tree: { dx: 130, z: 0.46, size: 0.06 }, snake: { dx: 130, z: 0.455 }, 'snake/neck': { size: 0.05 }, 'snake/head': { size: 0.05 }, 'snake/tongue': { size: 0.05 }, crawl: { z: 0.14, pose: 'lies' },
  giraffe: { x: 0, dx: 150, z: 0.9, size: 1.5, face: -1 }, zebra: { x: 246, z: 0.72, face: -1 }, lion: { x: 20, dx: 6, z: 0.56 }, lamb: { x: -10, dx: -44, z: 0.52, size: 1.2 },
  adam: { dx: HE, y: 90, z: 0.31, pose: 'stands' }, eve: { dx: SHE, y: 90, z: 0.3, pose: 'stands' }, glint: { dx: 2, y: -160, z: 0.45, size: 0.1 }, light: { x: -330, y: -156, z: 0.62, size: 0.62 },
  all: { dx: -78, y: -176, z: 0.3, size: 0.1 }, one: { dx: -14, y: -176, z: 0.3, size: 0.1 }, eye: { dx: -78, y: -176, z: 0.3, size: 0.1 }, ...Object.fromEntries([1, 2, 3, 4].map((n) => [`all/x${n}`, { size: 0.05, show: 0 }])), 'one/x2': { size: 0.05, show: 0 },
  wall: { z: 0.2 }, spray: { z: 0.18 }, fruit: { dx: 30, y: -234, z: 0.1, pose: 'whole' }, 'hand-e': { dx: -330, y: 60, z: 0.1 }, 'thumb-e': { dx: -330, y: 60, z: 0.1 }, 'hand-a': { dx: 330, y: 60, z: 0.1 }, 'thumb-a': { dx: 330, y: 60, z: 0.1 },
  ...Object.fromEntries(LEAF.map((n) => [`leaf-${n}`, { dx: 150 + (n % 3) * 22, y: -90 - (n % 4) * 26, z: 0.28, size: 0.2 }])), 'apron-1': { dx: HE, y: -150, z: 0.29, size: 0.2 }, 'apron-2': { dx: SHE, y: -150, z: 0.28, size: 0.2 },
  'robe-1': { dx: -30, y: -150, z: 0.27, size: 0.1 }, 'robe-2': { dx: -30, y: -150, z: 0.27, size: 0.1 }, man: { dx: HE, z: 0.31, pose: 'stands' }, woman: { dx: SHE, z: 0.3, pose: 'stands' },
  waste: { z: 0.72 }, 'wall-out': { z: 0.9 }, gate: { z: 0.9 }, 'gate/door-l': { wide: 0.04 }, 'gate/door-r': { wide: 0.04 }, 'cherub-1': { dx: -158, z: 0.84, size: 0.9 }, 'cherub-2': { dx: 158, z: 0.84, size: 0.9, face: -1 }, sword: { dx: 0, y: -134, z: 0.8, size: 0.2 },
  'thorn-1': { x: -170, z: 0.5, size: 0.9 }, 'thorn-2': { x: 176, z: 0.44 }, 'thorn-3': { x: 118, z: 0.62, size: 0.8, face: -1 }, 'thorn-4': { x: -196, z: 0.12, size: 1.1, face: -1 }, soil: { dx: 34, z: 0.16, size: 0.1 }, sprout: { dx: 34, y: -12, z: 0.15, size: 0.1 }, 'sprout/leaf-l': { size: 0.05 }, 'sprout/leaf-r': { size: 0.05 },
  world: { far: 0, bare: 1 }, air: {}, sky: { is: 'gold' },
};

export const beats = [
  // Every kind of tree, and two in the middle of the garden.
  { verse: '1.2.9', lasts: 7.6, cues: [
    ['meadow', 0, 0.5, { up: 1 }], ['grove', 0.1, 0.6, { up: 1 }], ['life', 0.6, 0, { up: 1 }], ['life', 0.6, 0.9, { size: 1.05 }, 'pop'], ['tree', 1, 0, { up: 1 }], ['tree', 1, 0.9, { size: 1 }, 'pop'], ['hedge', 1.4, 0.5, { up: 1 }],
    ['giraffe zebra lion lamb', 1.6, 0.4, { up: 1 }, 'pop', 0.14], ['air', 1.4, 1, { birds: 0.7 }], ['adam eve', 2, 0, { up: 1 }, 'smooth', 0.15], ['adam eve', 2, 0.4, { y: 0 }, 'out', 0.15],
    // He walked in the garden, and they knew him.
    ['light', 2.8, 0.6, { up: 1 }], ['light', 2.8, 4.4, { x: 330, y: -168 }, 'even'], ['adam eve', 3.6, 0, { pose: 'waves' }, 'smooth', 0.2], ['adam eve', 3.6, 0.16, { y: -14 }, 'out', 0.2], ['adam eve', 3.76, 0.16, { y: 0 }, 'fall', 0.2], ['adam eve', 6.4, 0, { pose: 'stands' }, 'smooth', 0.2], ['light', 6.8, 0.5, { show: 0 }],
  ] },
  // «Not of any tree?» Only one. «Your eyes will be opened.»
  { verse: '1.3.1', lasts: 10.8, cues: [
    ['light', 0, 0, { up: 0 }], ['sky', 0, 0.8, 'day'], ['world', 0, 0, { at: 'eve', up: 120 }], ['snake', 0.2, 0.4, { up: 1 }], ['snake/neck', 0.7, 0.6, { size: 1 }, 'out'], ['snake/head', 1.1, 0.35, { size: 1 }, 'pop'], ['snake/tongue', 1.4, 0.2, { size: 1 }], ['world', 0.6, 1, { zoom: 1.12 }],
    ['all', 1.7, 0, { up: 1 }], ['all', 1.7, 0.4, { size: 0.92 }, 'pop'], ...[1, 2, 3, 4].flatMap((n) => [[`all/x${n}`, 2.1 + n * 0.22, 0, { show: 1 }], [`all/x${n}`, 2.1 + n * 0.22, 0.25, { size: 1 }, 'pop']]), ['all', 3.9, 0.25, { size: 0.1, up: 0 }],
    ['eve', 4, 0, { pose: 'reaches' }], ['one', 4.1, 0, { up: 1 }], ['one', 4.1, 0.4, { size: 0.92 }, 'pop'], ['one/x2', 4.8, 0, { show: 1 }], ['one/x2', 4.8, 0.3, { size: 1 }, 'pop'], ['one', 6.3, 0.25, { size: 0.1, up: 0 }], ['eve', 6.2, 0, { pose: 'stands' }],
    ['eye', 6.6, 0, { up: 1 }], ['eye', 6.6, 0.4, { size: 0.92 }, 'pop'], ['eye/lid', 7.2, 0.7, { y: -22, size: 0.98 }], ['eye/lid', 7.3, 0.5, { show: 0 }], ['eye', 8.9, 0.25, { size: 0.1, up: 0 }],
    ['glint', 9, 0, { up: 1 }], ['glint', 9, 0.5, { size: 1.2 }, 'pop'], ['world', 9.1, 0, { at: 'glint', up: 0 }], ['world', 9.2, 1.6, { zoom: 5 }, 'fall'],
  ] },
  // She took, and gave to him.
  { verse: '1.3.6', lasts: 8.8, cues: [
    ['adam eve snake glint', 0, 0, { up: 0 }], ['wall spray fruit', 0, 0, { up: 1 }], ['world', 0, 0, { zoom: 1.4, at: 'fruit', up: 0 }], ['world', 0, 0.9, { zoom: 1 }, 'out'], ['air', 0, 0, { birds: 0 }],
    ['hand-e thumb-e', 0.3, 0, { up: 1 }], ['hand-e thumb-e', 0.4, 1.1, { dx: 24, y: -226 }], ['hand-e thumb-e fruit', 1.9, 0.35, { dx: -6, y: -196 }], ['spray', 1.95, 0.7, { turn: -5 }, 'ring'],
    ['hand-e thumb-e fruit', 2.5, 0.7, { dx: -330, y: 40 }], ['fruit', 3.3, 0, { pose: 'once' }], ['hand-e thumb-e fruit', 3.6, 0.7, { dx: -30, y: -190 }], ['hand-a thumb-a', 3.6, 0, { up: 1 }], ['hand-a thumb-a', 3.8, 0.8, { dx: -18, y: -186 }],
    ['fruit', 4.7, 0.3, { dx: -18, y: -186 }], ['hand-e thumb-e', 4.9, 0.7, { dx: -360, y: 80 }], ['hand-a thumb-a fruit', 5.2, 0.7, { dx: 330, y: 40 }], ['fruit', 6, 0, { pose: 'twice' }], ['hand-a thumb-a fruit', 6.2, 0.7, { dx: 10, y: -190 }],
    // And then it was very quiet.
    ['world', 6.9, 1.2, { night: 0.55 }], ['sky', 6.9, 1.2, 'fog'], ['hand-a', 7.5, 0.2, { turn: 16 }], ['thumb-a', 7.5, 0.2, { turn: 34 }], ['fruit', 7.55, 0.7, { y: 330, turn: 130 }, 'fall'],
  ] },
  // Their eyes were opened.
  { verse: '1.3.7', lasts: 4.8, cues: [
    ['wall spray fruit hand-e thumb-e hand-a thumb-a', 0, 0.25, { up: 0 }], ['world', 0, 0.4, { night: 0.12, at: 'eve', up: 100 }], ['sky', 0, 0.6, 'gold'], ['adam eve', 0.1, 0, { up: 1, pose: 'stands' }], ['adam eve', 0.8, 0, { pose: 'covers' }], ['adam eve', 0.8, 0.14, { y: -18 }, 'out'], ['adam eve', 0.94, 0.14, { y: 0 }, 'fall'],
    ['lion zebra giraffe lamb', 0.9, 0, { face: 1 }], ['lion', 1, 0.3, { up: 0 }], ['giraffe', 0.9, 0, { face: 1 }], ['zebra giraffe', 1, 2, { x: 520, jumps: 10 }, 'even'], ['lamb', 1, 2, { x: 420, jumps: 14 }, 'even'], ['zebra giraffe lamb', 3, 0, { up: 0 }],
    ...LEAF.flatMap((n, i) => [[`leaf-${n}`, 1.3 + i * 0.1, 0, { up: 1 }], [`leaf-${n}`, 1.3 + i * 0.1, 0.8, { dx: n % 2 ? HE + ((n >> 1) - 2) * 22 : SHE + ((n >> 1) - 2) * 22, y: -160, size: 0.8, turn: 180 * (n % 2 ? 1 : -1) }], [`leaf-${n}`, 2.75, 0, { up: 0 }]]),
    ['apron-1 apron-2', 2.7, 0, { up: 1 }], ['apron-1 apron-2', 2.7, 0.35, { size: 0.86 }, 'pop'], ['apron-1 apron-2', 3.4, 0.5, { y: -58, size: 0.72 }], ['apron-1 apron-2', 3.95, 0, { up: 0 }],
  ] },
  // «Where are you?»
  { verse: '1.3.9', lasts: 7.8, cues: [
    ['sky', 0, 1.2, 'dusk'], ['world', 0, 1.6, { night: 0.4, at: 'light', up: 0 }], ['air', 0.2, 1, { petals: 0.5 }], ['light', 0.3, 0, { up: 0, x: 0, dx: 330, y: -140, z: 0.82, size: 0.9, show: 1 }], ['light', 0.4, 0.5, { up: 1 }], ['light', 0.4, 2.6, { dx: 6, y: -150 }, 'out'],
    ['adam eve', 1, 0, { pose: 'waves' }], ['adam eve', 1.1, 0.35, { y: 84 }, 'fall', 0.12], ['adam eve', 1.5, 0, { pose: 'covers' }], ['sky', 2.4, 1.2, 'evening'],
    ...calls(3.1, 'voice', 1), ...calls(3.2, 'voice-2', -1), ...calls(5.1, 'voice', 1), ...calls(5.2, 'voice-2', -1),
    // First his hair, and then the rest of him.
    ['adam', 5.6, 0.5, { y: 46 }], ['eve', 6, 0.5, { y: 50 }], ['adam eve', 6.9, 0.5, { y: 0 }, 'out', 0.2], ['air', 6, 1, { petals: 0 }],
  ] },
  // The man said: she. The woman said: the snake.
  { verse: '1.3.13', lasts: 5.8, cues: [
    ['voice voice-2', 0, 0, { up: 0 }], ['world', 0, 0.8, { night: 0.2, at: 'eve', up: 110, zoom: 1.1 }], ['snake', 0, 0.4, { up: 1 }], ['snake/tongue', 0, 0, { size: 0.05 }], ['light', 0.1, 1, { dx: 52, y: -214, z: 0.6, size: 0.7 }],
    ['adam', 0.7, 0, { pose: 'points' }], ['adam', 0.7, 0.14, { y: -10 }, 'out'], ['adam', 0.84, 0.14, { y: 0 }, 'fall'], ['eve', 1.7, 0, { pose: 'points' }], ['eve', 1.7, 0.14, { y: -10 }, 'out'], ['eve', 1.84, 0.14, { y: 0 }, 'fall'],
    // And it has nobody to point to.
    ['snake/head', 2.5, 0.25, { turn: -34 }], ['snake/head', 3, 0.25, { turn: 26 }], ['snake/head', 3.4, 0.2, { turn: 0 }], ['snake', 3.7, 0.3, { y: 150, show: 0 }, 'fall'], ['crawl', 3.95, 0, { up: 1, dx: 26 }], ...puff(4, 3.95, 20, 0.12, 0.8), ['crawl', 4.2, 0, { pose: 'crawls', steps: 0.3 }], ['crawl', 4.2, 1.6, { dx: -470 }, 'even'], ...puff(2, 4.6, -90, 0.12, 0.45), ...puff(3, 5, -180, 0.12, 0.4),
    ['adam eve', 3.9, 0, { pose: 'covers' }],
  ] },
  // He made clothes for them.
  { verse: '1.3.21', lasts: 6.8, cues: [
    ['crawl', 0, 0, { up: 0 }], ['light', 0, 1, { dx: -10, y: -196, z: 0.34, size: 0.74 }], ['world', 0, 1, { night: 0.1, zoom: 1.16 }], ['light/rays', 0.6, 1.4, { turn: 70 }],
    ['robe-1', 1.3, 0, { up: 1, dx: -10, y: -240 }], ['robe-1', 1.3, 0.6, { size: 1 }, 'pop'], ['robe-1', 2.2, 0.8, { dx: HE, y: -4 }], ['robe-2', 2.1, 0, { up: 1, dx: -10, y: -240 }], ['robe-2', 2.1, 0.6, { size: 1 }, 'pop'], ['robe-2', 3, 0.8, { dx: SHE, y: -4 }],
    ['adam', 3, 0, { up: 0 }], ['robe-1', 3, 0, { up: 0 }], ['man', 3, 0, { up: 1 }], ['eve', 3.8, 0, { up: 0 }], ['robe-2', 3.8, 0, { up: 0 }], ['woman', 3.8, 0, { up: 1 }], ['man', 3, 0.14, { y: -10 }, 'out'], ['man', 3.14, 0.14, { y: 0 }, 'fall'], ['woman', 3.8, 0.14, { y: -10 }, 'out'], ['woman', 3.94, 0.14, { y: 0 }, 'fall'],
    ['hedge', 4.4, 0.6, { up: 0 }], ['light', 4.6, 1.4, { dx: -100, y: -224, size: 0.9 }],
  ] },
  // They went out, and the way to the tree of life was guarded.
  { verse: '1.3.24', lasts: 11, cues: [
    ['grove meadow life tree man woman', 0, 0.3, { up: 0 }], ['light', 0, 0.5, { show: 0 }], ['light', 0.5, 0, { up: 0 }], ['world', 0, 0.5, { zoom: 1, night: 0.15, at: 'man', up: 60 }], ['sky', 0, 1, 'dusk'], ['waste', 0.1, 0.5, { up: 1 }], ['wall-out gate', 0.2, 0.6, { up: 1 }],
    ['man', 0.8, 0, { up: 1, dx: -14, z: 0.86, pose: 'walks' }], ['woman', 0.9, 0, { up: 1, dx: 16, z: 0.87, pose: 'walks' }], ['man', 0.8, 2, { dx: -86, z: 0.3 }, 'even'], ['woman', 0.9, 2, { dx: -30, z: 0.28 }, 'even'], ['cherub-1 cherub-2', 1.6, 0.5, { up: 1 }, 'pop', 0.15], ['sword', 2.2, 0, { up: 1 }], ['sword', 2.2, 0.6, { size: 1 }, 'pop'], ['gate/door-l gate/door-r', 2.4, 1.2, { wide: 1 }],
    ['thorn-1 thorn-2 thorn-3 thorn-4', 2.6, 0.4, { up: 1 }, 'pop', 0.18], ['man woman', 3, 0, { pose: 'looks' }], ['sky', 3.4, 1.4, 'evening'], ['man woman', 4.4, 0, { pose: 'stands' }],
    // And the ground he had been taken from.
    ['soil', 5.1, 0, { up: 1 }], ...strokes.flatMap((at, i) => [['man', at - 0.15, 0, { pose: 'digs' }], ['man', at - 0.15, 0.3, { turn: -8, y: -8 }], ['man', at + 0.15, 0.14, { turn: 12, y: 0 }, 'fall'], ['soil', at + 0.28, 0.2, { size: 0.45 + i * 0.28 }], ...puff(i + 1, at + 0.26, 34, 0.14, 0.4)]), ['man', 7.4, 0, { pose: 'rests', turn: 0 }],
    ['woman', 7.3, 0, { pose: 'plants' }], ['sprout', 8.2, 0, { up: 1 }], ['sprout', 8.2, 0.7, { size: 1.15 }, 'pop'], ['sprout/leaf-l sprout/leaf-r', 8.7, 0.6, { size: 1 }, 'pop', 0.2], ['sky', 7.6, 2, 'starry'], ['world', 8.4, 2.4, { zoom: 1.2 }], ['world', 8.4, 0, { at: 'sprout', up: 30 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  const light = of('light');
  light.size *= 1 + 0.04 * swing(time, 2.1);
  of('light/rays').turn += time * 7;
  // What grows leans towards him as he passes, and in the evening there is a wind.
  const near = (x) => Math.exp(-(((light.x + light.dx - x) / 120) ** 2));
  const wind = beat === WHERE ? 1 : 0.3;
  of('tree/crown').turn += 1.4 * wind * swing(time, 1.5) + (beat === GARDEN ? 3 * near(130) * Math.sign(light.x - 130) : 0);
  of('tree/bough').turn += 2 * wind * swing(time, 1.7, 1);
  of('tree/fruit').turn += 6 * swing(time, 1.9);
  of('life/crown').turn += 1.2 * wind * swing(time, 1.3, 2);
  of('life/halo').size *= 1 + 0.05 * swing(time, 1.2);
  of('snake/tongue').show = swing(time, 9) > -0.2 ? 1 : 0;
  of('snake/neck').turn += 2.4 * swing(time, 1.6);
  if (beat === SAYS && since > 1.6) of('snake/head').turn += 5 * swing(time, 2.4);
  if (beat === FRUIT && since < 1.8) of('fruit').turn = 4 * swing(time, 2);
  // Someone is shaking behind the leaves.
  if (beat === WHERE && since > 1.6 && since < 6.6) for (const name of ['adam', 'eve']) of(name).x += 1.6 * swing(time, 23, name.length);
  if (beat === CLOTHES) for (const name of ['robe-1', 'robe-2']) of(name).turn += 6 * swing(time, 3, name === 'robe-1' ? 0 : 1);
  if (beat === GATE) {
    of('sword').turn = time * 150;
    for (const [name, from] of [['cherub-1', 0], ['cherub-2', 1]]) {
      of(`${name}/back`).size = 1 + 0.03 * swing(time, 1.7, from);
      of(name).y -= 4 + 4 * swing(time, 1.3, from);
    }
  }
}
