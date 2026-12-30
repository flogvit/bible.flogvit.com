// Daniel and the lions, Daniel 6, as it is told at its stop on the walk (docs/claude/vandring.md):
// a window that is opened three times a day, a law without a word in it, and a night with a palace
// above and a den below. The one who is awake is the king. What is said in verse 25 is not told.

import { goes, sound, thump, VOICE } from '../walk-kit.js';

/** The beats, by what happens in them. */
const [PRAYS, LAW, FOUND, REGRET, DOWN, NIGHT, DAWN, UP, ALL] = [0, 1, 2, 3, 4, 5, 6, 7, 8];
/** The ground above the den, and the floor where the king has his bed, in the den's own drawing. */
const [TOP, FLOOR] = [-290, -364];
const DEN = 0.2;
const MEN = ['satrap-1', 'satrap-2', 'satrap-3', 'satrap-4'];
const EYES = ['eyes-1', 'eyes-2', 'eyes-3', 'eyes-4'];
const LIONS = ['lion', 'lion-2', 'lion-3'];
const RESTS = ['lion-lies', 'lies-2', 'lies-3'];
const PEOPLES = ['people-1', 'people-2', 'people-3', 'people-4', 'people-5'];

const official = (word) => ({ is: { stands: `${word}.stand`, bows: `${word}.bow`, points: `${word}.point`, cheers: `${word}.raise`, runs: `${word}.run` }, shadow: 30, over: 2 });
export const cast = {
  west: { behind: true, lit: 'glow town', sharp: 0.6 }, house: { sharp: 1.5 }, shutters: { over: 2, sharp: 1.5 }, garden: { over: 1 },
  hall: { sharp: 0.8 }, law: { over: 6, sharp: 1.4 },
  den: {}, chamber: { over: 1 }, winch: { over: 3 }, stone: { over: 6 }, glow: { over: 3 }, dark: { over: 8 }, 'spark-1': { like: 'glow', over: 10 }, 'spark-2': { like: 'glow', over: 10 },
  daniel: { is: { prays: 'daniel.kneel', stands: 'daniel.stand', hangs: 'daniel.up', sits: 'daniel.sit', sleeps: 'daniel.sleep', cheers: 'daniel.raise' }, over: 4 },
  king: { is: { rules: 'dareios-mederen.throne', walks: 'dareios-mederen.walk', stands: 'dareios-mederen.stand', weeps: 'dareios-mederen.weep', sorry: 'dareios-mederen.sitsad', lies: 'dareios-mederen.lie^bed', wakes: 'dareios-mederen.sit^bed', runs: 'dareios-mederen.run', pushes: 'dareios-mederen.thrust', kneels: 'dareios-mederen.kneel', cheers: 'dareios-mederen.raise', reads: 'dareios-mederen.read+openscroll' }, over: 3 },
  'satrap-1': official('persian'), 'satrap-2': official('babylonian'), 'satrap-3': official('persian2'), 'satrap-4': official('babylonian2'),
  'spy-1': { is: 'persian.stand' }, 'spy-2': { is: 'babylonian2.stand' },
  guard: { is: { pulls: 'soldier.pull', pushes: 'soldier.thrust' }, over: 4 }, harpist: { is: { plays: 'man9.sit+harp', walks: 'man9.walk+harp' }, over: 3 },
  'scroll-1': { is: '#scrollrolled', over: 3 }, 'scroll-2': { like: 'scroll-1', over: 3 }, 'scroll-3': { like: 'scroll-1', over: 3 }, 'scroll-4': { like: 'scroll-1', over: 3 },
  lion: { over: 5 }, 'lion-2': { like: 'lion', limbs: true, over: 5 }, 'lion-3': { like: 'lion', limbs: true, over: 2 },
  'lies-3': { like: 'lion-lies', limbs: true, over: 2 }, 'lion-lies': { over: 3 }, 'lies-2': { like: 'lion-lies', limbs: true, over: 3 }, cub: { over: 6 },
  'eyes-1': { over: 9 }, 'eyes-2': { like: 'eyes-1', over: 9 }, 'eyes-3': { like: 'eyes-1', over: 9 }, 'eyes-4': { like: 'eyes-1', over: 9 },
  angel: { is: { watches: 'angel.fold', touches: 'angel.reach' }, over: 3, sharp: 1.4 },
  'people-1': { is: 'greek3.raise', limbs: false, shadow: 30 }, 'people-2': { is: 'merchant2.raise', limbs: false, shadow: 30 }, 'people-3': { is: 'egyptian2.raise', limbs: false, shadow: 30 }, 'people-4': { is: 'woman4.raise', limbs: false, shadow: 30 }, 'people-5': { is: 'child4.child', limbs: false, shadow: 20 },
  ...VOICE,
};

const inDen = (dx, more) => ({ x: 0, dx, z: DEN, ...more });
export const first = {
  west: { z: 2.2 }, 'west/glow': { show: 0.35 }, house: { x: 46, z: 0.55 }, shutters: { x: 46, z: 0.55 }, 'house/lamp': { show: 0 }, garden: { z: 0.1 },
  daniel: { x: 46, z: 0.55, y: -182, size: 0.86, face: -1, pose: 'prays', show: 0 },
  'spy-1': { x: -140, z: 0.13, y: 84, size: 0.9 }, 'spy-2': { x: -86, z: 0.13, y: 84, size: 0.9 },
  hall: { z: 0.6 }, 'hall/dusk': { show: 0 }, law: { z: 0.06, size: 0.84 }, 'law/star': { show: 0 }, 'law/yes': { size: 0 }, 'law/cross': { size: 0 }, 'law/seal': { show: 0 },
  king: { z: 0.55, y: -22, pose: 'rules' },
  'satrap-1': { x: -112, z: 0.2 }, 'satrap-2': { x: 112, z: 0.2, face: -1 }, 'satrap-3': { x: -168, z: 0.36 }, 'satrap-4': { x: 168, z: 0.36, face: -1 },
  den: { z: DEN }, chamber: { z: DEN }, winch: inDen(0, { y: TOP, size: 0.8 }), stone: inDen(260, { y: TOP, size: 0.86 }), 'stone/seal-1': { show: 0 }, 'stone/seal-2': { show: 0 },
  glow: inDen(0, { show: 0 }), dark: inDen(0, { show: 0.3 }), angel: inDen(-6, { size: 0.72, show: 0, y: -8 }),
  guard: inDen(78, { y: TOP, size: 0.66, face: -1 }), harpist: inDen(124, { y: FLOOR, size: 0.6, face: -1 }),
  lion: inDen(-116, { size: 0.68, face: -1 }), 'lion-2': inDen(118, { size: 0.68 }), 'lion-3': inDen(70, { size: 0.5, y: -48 }), cub: inDen(-150, { size: 0.6 }), 'spark-1': inDen(-62, { y: -44, size: 0.05, show: 0 }), 'spark-2': inDen(62, { y: -44, size: 0.05, show: 0 }),
  ...Object.fromEntries(LIONS.flatMap((name) => [[`${name}/mouth`, { show: 0 }], [`${name}/shut`, { show: 0 }]])),
  'lion-lies': inDen(-106, { size: 0.7, face: -1, show: 0 }), 'lies-2': inDen(122, { size: 0.7, show: 0 }), 'lies-3': inDen(70, { size: 0.5, y: -52, show: 0 }),
  ...Object.fromEntries(RESTS.map((name) => [`${name}/shut`, { show: 0 }])), 'cub/shut': { show: 0 },
  ...Object.fromEntries(EYES.map((name) => [name, { ...inDen(0), show: 0 }])),
  'people-1': { x: -160, z: 0.22 }, 'people-2': { x: 150, z: 0.24 }, 'people-3': { x: 96, z: 0.1 }, 'people-4': { x: -196, z: 0.08 }, 'people-5': { x: 44, z: 0.06 },
  world: { far: 0 },
  sky: { is: 'dawn' },
};

const HOUSE = 'house shutters';
/** They look over the wall, and are gone. */
const peeps = (who, at, over, x, high = 46) => [[who, at, 0, { x }], [who, at + 0.01, 0.22, { y: high }, 'out'], [who, at + over, 0.16, { y: 84 }, 'fall']];
/** Up from the bed, down again, and on the other side. */
const tosses = (at) => [['king', at, 0, { pose: 'wakes' }], ['king', at + 0.7, 0, { pose: 'lies' }]];

export const beats = [
  // In the morning, in the middle of the day and in the evening, towards Jerusalem.
  { verse: '27.6.11', lasts: 8, cues: [
    ['west', 0, 0.6, { up: 1 }], [HOUSE, 0.2, 0.8, { up: 1 }, 'pop'], ['garden', 0.4, 0.6, { up: 1 }, 'pop'], ['daniel', 1, 0, { up: 1, show: 1 }],
    ['shutters/l shutters/r', 1.2, 0.6, { wide: 0.1 }, 'pop'], ['west/glow', 1.6, 1, { show: 1 }], ['house/lamp', 5, 0.8, { show: 1 }],
    ['spy-1 spy-2', 1.1, 0, { up: 1 }],
    ...peeps('spy-1', 2.2, 0.8, -140), ...peeps('spy-2', 2.5, 0.8, -90),
    ['sky', 3, 0.9, 'noon'], ['daniel', 3.2, 0, { pose: 'stands' }], ['daniel', 3.7, 0, { pose: 'prays' }],
    ...peeps('spy-2', 4.1, 0.7, -70), ...peeps('spy-1', 4.3, 0.7, -170),
    ['sky', 5, 0.9, 'evening'], ['daniel', 5.1, 0, { pose: 'stands' }], ['daniel', 5.6, 0, { pose: 'prays' }],
    // Now they have seen enough.
    ['spy-1', 6, 0, { x: -150 }], ['spy-2', 6, 0, { x: -84 }], ['spy-1 spy-2', 6.1, 0.3, { y: 12 }, 'pop', 0.12], ['spy-1', 6.9, 0.2, { turn: 9 }], ['spy-2', 6.9, 0.2, { turn: -9 }],
    ['world', 0, 0, { at: 'house', up: 170 }], ['world', 1.6, 2, { zoom: 1.12 }], ['world', 6.4, 1.2, { zoom: 1 }],
  ] },
  // The law of the Medes and the Persians, which cannot be changed.
  { verse: '27.6.10', lasts: 7.8, cues: [
    [`${HOUSE} garden west`, 0, 0.35, { up: 0 }], ['daniel', 0, 0.2, { show: 0 }], ['spy-1 spy-2', 0, 0.2, { up: 0 }],
    ['hall', 0.1, 0.6, { up: 1 }, 'pop'], ['king', 0.4, 0.5, { up: 1 }, 'pop'], [MEN.join(' '), 0.6, 0.4, { up: 1 }, 'pop', 0.1],
    [MEN.join(' '), 1.2, 0, { pose: 'bows' }, 'smooth', 0.12], [MEN.join(' '), 2, 0, { pose: 'stands' }, 'smooth', 0.1],
    ['law', 2.3, 0.6, { up: 1 }, 'pop'], ['law/star', 3.2, 0.4, { show: 1 }], ['law/cross', 3.9, 0.35, { size: 1 }, 'pop'],
    // The seal of the king.
    ['law/seal', 5, 0, { show: 1, size: 3, y: -90 }], ['law/seal', 5.02, 0.34, { size: 1, y: 0 }, 'fall'], ...thump(5.36, 6),
    [MEN.join(' '), 5.7, 0, { pose: 'cheers', jumps: 9 }, 'smooth', 0.08],
    ['world', 0, 0, { zoom: 1, at: 'law', up: 96 }], ['world', 2.6, 1.2, { zoom: 1.42 }], ['world', 5.7, 1, { zoom: 1 }],
  ] },
  // He goes on as he did before.
  { verse: '27.6.12', lasts: 5.8, cues: [
    ['hall', 0, 0.35, { up: 0 }], [`king law ${MEN.join(' ')}`, 0, 0.25, { up: 0 }], [MEN.join(' '), 0.3, 0, { jumps: 0 }],
    ['west', 0.05, 0.4, { up: 1 }], [HOUSE, 0.1, 0.6, { up: 1 }, 'pop'], ['garden', 0.2, 0.5, { up: 1 }, 'pop'], ['daniel', 0.45, 0.2, { show: 1 }], ['sky', 0, 0.6, 'dusk'],
    ['west/glow', 1, 2, { show: 1, size: 1.5 }],
    // They come running, all four.
    ...MEN.map((name, i) => [name, 0.9, 0, { pose: 'runs', face: 1, x: -330 - 46 * i, z: [0.02, 0.05, 0, 0.04][i], up: 1 }]),
    ...MEN.map((name, i) => [name, 1 + i * 0.05, 1.7, { x: [-18, -70, -122, -176][i] }, 'even']),
    [MEN.join(' '), 2.75, 0, { pose: 'points' }, 'smooth', 0.12], ['satrap-2 satrap-4', 3.6, 0, { pose: 'cheers', jumps: 8 }],
    ['world', 0, 0, { zoom: 1, at: 'house', up: 180 }], ['world', 3.2, 2.2, { zoom: 1.24 }],
  ] },
  // The king looks for a way out until the sun is down.
  { verse: '27.6.15', lasts: 6.8, cues: [
    [`${HOUSE} garden west`, 0, 0.35, { up: 0 }], ['daniel', 0, 0.2, { show: 0 }], [MEN.join(' '), 0, 0.25, { up: 0, jumps: 0 }],
    ['hall', 0.1, 0.5, { up: 1 }, 'pop'], ['sky', 0, 0.6, 'gold'], ['hall/dusk', 1, 3, { show: 1 }],
    ['king', 0.5, 0, { pose: 'reads', x: -70, z: 0.24, y: 0, up: 1 }], ...goes('king', 1.1, 0.8, { x: 66 }, 'reads'), ['king', 2.4, 0, { face: -1 }], ...goes('king', 2.4, 0.8, { x: -52 }, 'reads'), ['king', 3.7, 0, { face: 1 }], ...goes('king', 3.7, 0.4, { x: 0 }, 'weeps'),
    ...[-84, 88, 60, -58].flatMap((x, i) => [[`scroll-${i + 1}`, 0.9 + i * 0.75, 0, { up: 1, x: x * 0.4, z: i > 1 ? 0.06 : 0.34, y: -90, size: 0.62 }], [`scroll-${i + 1}`, 0.92 + i * 0.75, 0.45, { x }], [`scroll-${i + 1}`, 0.92 + i * 0.75, 0.45, { y: 0, turn: 360 }, 'fall']]),
    // There is nothing in them. And they come with the seal.
    ['satrap-1', 3.9, 0, { x: -330, z: 0.3, pose: 'stands', face: 1, up: 1 }], ['satrap-2', 3.9, 0, { x: 330, z: 0.3, pose: 'stands', face: -1, up: 1 }], ['satrap-1', 3.9, 0.8, { x: -126, steps: 1 }, 'even'], ['satrap-2', 3.9, 0.8, { x: 126, steps: 1 }, 'even'], ['satrap-1 satrap-2', 4.7, 0, { steps: 0, pose: 'points' }],
    ['king', 5.2, 0, { pose: 'sorry' }],
    ['world', 0, 0, { zoom: 1, at: 'king', up: 90 }], ['world', 4.2, 2, { zoom: 1.24 }],
  ] },
  // Down to the lions, and a stone upon it with two seals.
  { verse: '27.6.18', lasts: 9, cues: [
    ['hall', 0, 0.35, { up: 0 }], ['king satrap-1 satrap-2 scroll-1 scroll-2 scroll-3 scroll-4', 0, 0.25, { up: 0 }],
    ['den dark', 0, 0.6, { up: 1 }], ['sky', 0, 0.8, 'dusk'], ['winch', 0.4, 0.5, { up: 1 }, 'pop'], ['winch/rope', 0, 0, { size: 0.3, wide: 3.3 }],
    ['king', 0.4, 0, { ...inDen(-104, { y: TOP, size: 0.68 }), pose: 'stands', face: 1 }], ['king', 0.5, 0.4, { up: 1 }, 'pop'],
    ...['satrap-1', 'satrap-2'].map((name, i) => [name, 0.4, 0, { ...inDen(130 + i * 38, { y: TOP, size: 0.64 }), pose: 'stands', face: -1 }]), ['satrap-1 satrap-2', 0.6, 0.4, { up: 1 }, 'pop', 0.1], ['guard', 0.7, 0.4, { up: 1 }, 'pop'],
    ['lion lion-2 lion-3 cub', 0.3, 0.01, { up: 1 }], ['lion/mouth', 2.2, 0.15, { show: 1 }], ['lion-2/mouth', 2.7, 0.15, { show: 1 }], ['lion-3/mouth', 3.1, 0.15, { show: 1 }],
    ['daniel', 0.7, 0, { ...inDen(-15, { y: -238, size: 0.8 }), pose: 'hangs', face: 1, up: 1, show: 1 }],
    ['daniel', 1.6, 2.3, { y: 0 }], ['king', 2.4, 0, { pose: 'weeps' }],
    ['daniel', 4.1, 0, { pose: 'stands' }], ['winch guard', 4.3, 0.3, { up: 0 }],
    // The stone.
    ['guard', 4.7, 0, { pose: 'pushes', dx: 330, up: 1 }], ['stone', 4.7, 0, { up: 1, dx: 250 }], ['guard', 4.72, 1.1, { dx: 88 }, 'even'], ['stone', 4.72, 1.1, { dx: 0 }, 'even'], ...thump(5.8, 4),
    ['den/beam', 5.1, 0.7, { show: 0 }], ['dark', 5.1, 0.7, { show: 0.86 }],
    ['stone/seal-1', 6.3, 0, { show: 1, size: 2.4 }], ['stone/seal-1', 6.31, 0.22, { size: 1 }, 'fall'], ['stone/seal-2', 6.9, 0, { show: 1, size: 2.4 }], ['stone/seal-2', 6.91, 0.22, { size: 1 }, 'fall'], ...thump(6.52, 3), ...thump(7.12, 3),
    // They see him.
    ...EYES.map((name, i) => [name, [6.6, 7.1, 7.6, 8.1][i], 0.12, { show: 1, up: 1 }]),
    ['king', 7.3, 0, { face: -1, pose: 'walks' }], ['king', 7.3, 1.7, { dx: -230 }, 'even'],
    ['world', 0, 0, { zoom: 1, at: 'den', up: 150 }],
  ] },
  // An angel, and a king who does not sleep.
  { verse: '27.6.23', lasts: 12, cues: [
    ['king satrap-1 satrap-2 guard', 0, 0.25, { up: 0 }], ['sky', 0, 1, 'night'], ['chamber', 0.3, 0.7, { up: 1 }, 'pop'],
    ['world', 0, 0, { at: 'daniel', up: 96 }], ['world', 0.1, 1.2, { zoom: 1.42 }], ['daniel', 0.3, 0, { pose: 'prays', face: 1 }],
    ['lion', 0.4, 1.2, { dx: -110, steps: 1 }], ['lion-2', 0.6, 1.2, { dx: 110, steps: 1 }], ['lion lion-2', 1.8, 0, { steps: 0 }],
    // Light.
    ['angel', 1.9, 0, { up: 1, pose: 'watches', face: 1, y: -58 }], ['angel', 1.92, 0.6, { show: 1 }], ['glow', 1.9, 0, { up: 1 }], ['glow', 1.92, 0.9, { show: 1 }], ['dark', 1.92, 0.9, { show: 0.06 }], [EYES.join(' '), 1.92, 0.5, { show: 0 }],
    // One mouth after the other is shut.
    ...[['lion', 'spark-1', 3.1, -1], ['lion-2', 'spark-2', 3.9, 1]].flatMap(([name, spark, at, face]) => [
      ['angel', at - 0.2, 0, { pose: 'touches', face }], [spark, at, 0, { up: 1, show: 1, size: 0.05 }], [spark, at + 0.01, 0.35, { size: 0.24 }, 'out'], [spark, at + 0.3, 0.5, { show: 0 }],
      [`${name}/mouth`, at + 0.1, 0.1, { show: 0 }], [`${name}/head ${name}/eyes`, at + 0.1, 0.12, { y: 5 }], [`${name}/head ${name}/eyes`, at + 0.24, 0.2, { y: 0 }],
    ]), ['lion-3/mouth', 4.3, 0.1, { show: 0 }],
    // They lie down like cats.
    [RESTS.join(' '), 4.5, 0, { up: 1 }], ['lion', 4.6, 0.3, { show: 0, y: 20 }], ['lion-lies', 4.6, 0.3, { show: 1 }], ['lion-2', 5, 0.3, { show: 0, y: 20 }], ['lies-2', 5, 0.3, { show: 1 }], ['lion-3', 5.2, 0.3, { show: 0 }], ['lies-3', 5.2, 0.3, { show: 1 }],
    ['angel', 4.7, 0, { pose: 'watches' }], ['angel', 5, 1.4, { y: -26 }], ['daniel', 5.1, 0, { pose: 'sits' }], ['cub', 5.4, 0.7, { dx: -34, steps: 1 }], ['cub', 6.1, 0, { steps: 0 }],
    ['lion-lies/eyes lies-2/eyes lies-3/eyes', 6, 0.2, { show: 0 }, 'smooth', 0.4], ['lion-lies/shut lies-2/shut lies-3/shut', 6, 0.2, { show: 1 }, 'smooth', 0.4],
    ['daniel', 6.3, 0, { pose: 'sleeps', dx: 20, face: -1 }], ['cub', 6.7, 0.35, { dx: 40, y: -28 }, 'out'], ['cub/eyes', 7.6, 0.2, { show: 0 }], ['cub/shut', 7.6, 0.2, { show: 1 }],
    ['angel', 7, 2, { show: 0.55 }], ['glow', 7, 2, { show: 0.6 }],
    // Above it the king has a soft bed.
    ['king', 4.4, 0, { ...inDen(-16, { y: FLOOR, size: 0.72 }), pose: 'lies', face: 1, up: 1 }], ['harpist', 4.4, 0, { up: 1 }],
    ['world', 5.9, 1.4, { zoom: 1 }],
    ...tosses(7), ['king', 8.1, 0, { face: -1 }], ...tosses(8.6), ['harpist', 8.4, 0, { pose: 'walks', face: 1 }], ['harpist', 8.4, 1.4, { dx: 172, show: 0 }, 'even'], ['king', 9.7, 0, { face: 1 }], ...tosses(10.2), ['king', 11.3, 0, { pose: 'wakes' }],
    ['chamber/moon', 5.4, 6.4, { x: 38, y: -8 }, 'even'],
  ] },
  // At the first light he runs.
  { verse: '27.6.21', lasts: 7.4, cues: [
    ['chamber harpist', 0, 0.35, { up: 0 }], ['king', 0, 0.2, { up: 0 }], ['sky', 0, 1.6, 'dawn'], ['angel', 0, 1.2, { show: 0 }], ['glow', 0.4, 1.4, { show: 0 }], ['dark', 0.4, 1.4, { show: 0.42 }],
    ['king', 0.5, 0, { pose: 'runs', face: -1, dx: 330, y: TOP, size: 0.68 }], ['king', 0.52, 0, { up: 1 }], ['king', 0.55, 1.2, { dx: 100 }, 'even'],
    // He takes the stone himself.
    ['king', 1.75, 0, { pose: 'pushes' }], ['stone/seal-1 stone/seal-2', 1.9, 0.3, { show: 0, y: 30 }], ['stone', 2.1, 1.3, { dx: -152, turn: -8 }], ['king', 2.1, 1.3, { dx: -50 }], ...thump(2.1, 3),
    ['den/beam', 2.4, 0.9, { show: 1 }], ['dark', 2.4, 0.9, { show: 0 }], ['sky', 2.4, 2, 'morning'],
    ['king', 3.5, 0, { pose: 'walks', face: 1 }], ['king', 3.5, 0.5, { dx: -80 }], ['king', 4, 0, { pose: 'kneels' }], ...sound(4.1, inDen(-34, { y: TOP - 34, size: 0.4, face: -1, turn: 52 })),
    ['lion-lies/eyes lies-2/eyes cub/eyes', 3.6, 0.15, { show: 1 }, 'smooth', 0.2], ['lion-lies/shut lies-2/shut cub/shut', 3.6, 0.15, { show: 0 }, 'smooth', 0.2],
    ['cub', 4.4, 0.3, { dx: 48, y: 0 }], ['daniel', 4.5, 0, { pose: 'sits', dx: 0, face: 1 }], ['daniel', 5, 0, { pose: 'stands' }], ['daniel', 5.4, 0, { pose: 'cheers' }], ['king', 5.7, 0, { pose: 'cheers', jumps: 9 }],
    ['world', 0, 0, { zoom: 1, at: 'den', up: 170 }], ['world', 4.2, 1.2, { zoom: 1.12 }],
  ] },
  // Not a scratch on him.
  { verse: '27.6.24', lasts: 5.8, cues: [
    ['king', 0, 0, { jumps: 0, pose: 'stands' }], ['king', 0, 0.3, { dx: -122 }], ['guard', 0, 0, { pose: 'pulls', dx: 78 }], ['winch guard', 0.1, 0.4, { up: 1 }, 'pop'],
    ['daniel', 0.5, 0, { pose: 'hangs', dx: -15 }], ['daniel', 0.8, 1.9, { y: -238 }],
    ['daniel', 2.9, 0, { pose: 'stands' }], ['daniel', 2.9, 0.4, { dx: -82, y: TOP, size: 0.68 }, 'out'],
    ['king', 3, 0, { pose: 'cheers' }], ['king', 3.3, 0, { jumps: 8 }], ['daniel', 3.6, 0, { pose: 'cheers', jumps: 5 }],
    // Someone has come with him.
    ['cub', 2.9, 0.4, { dx: -52, y: TOP, size: 0.5 }, 'out'], ['cub', 3.9, 0, { jumps: 7 }], ['lion-lies/head lion-lies/eyes lies-2/head lies-2/eyes', 2.2, 0.5, { turn: -6 }],
    ['world', 0, 0.8, { zoom: 1 }], ['world', 3.2, 1.4, { zoom: 1.3, up: 270 }],
  ] },
  // To all peoples: the same law, without the line.
  { verse: '27.6.28', lasts: 8, cues: [
    [`den dark ${RESTS.join(' ')} cub king winch guard stone`, 0, 0.35, { up: 0 }], ['daniel', 0, 0.2, { show: 0, jumps: 0 }],
    ['west', 0.05, 0.4, { up: 1 }], [HOUSE, 0.1, 0.7, { up: 1 }, 'pop'], ['garden', 0.2, 0.5, { up: 1 }, 'pop'], ['sky', 0, 0.8, 'gold'], ['west/glow', 0, 0, { size: 1 }],
    ['daniel', 0.6, 0, { x: 46, dx: 0, z: 0.55, y: -182, size: 0.86, face: -1, pose: 'prays' }], ['daniel', 0.62, 0.3, { show: 1 }],
    ['law', 0.7, 0, { x: -78, z: 0.14, size: 0.62 }], ['law', 0.72, 0.5, { up: 1 }, 'pop'], [PEOPLES.join(' '), 0.9, 0.4, { up: 1 }, 'pop', 0.12],
    ['law/cross', 2, 0.4, { size: 0 }, 'fall'], ['law/price', 2.2, 0.4, { show: 0 }], ['law/star', 2.4, 0.7, { size: 1.5 }, 'pop'], ['law/yes', 2.9, 0.4, { size: 1 }, 'pop'], [PEOPLES.join(' '), 2.5, 0, { jumps: 8 }, 'smooth', 0.1], [PEOPLES.join(' '), 5.4, 0, { jumps: 0 }],
    ['sky', 3.4, 1.1, 'evening'], ['sky', 4.7, 1.3, 'starry'], ['west/glow', 3.4, 1.6, { size: 1.5 }],
    ['world', 0, 0, { zoom: 1, at: 'house', up: 170 }], ['world', 4, 3.4, { zoom: 1.34 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  // The rope is as long as it is down to him.
  if (beat === DOWN || beat === UP) {
    const long = Math.max(of('daniel').y + 267, 24) / 80;
    const held = beat === DOWN ? since < 4.1 : since >= 0.5 && since < 2.9;
    Object.assign(of('winch/rope'), { size: held ? long : 0.4, wide: 1 / (held ? long : 0.4) });
    of('winch/wheel').turn = of('daniel').y * 2.6;
    if (held) of('daniel').turn += 2 * swing(time, 2.6);
  }
  // Eyes where the lions have theirs.
  if (beat === DOWN || beat === NIGHT) {
    [['lion', 1], ['lion-2', 1], ['lion-3', 1], ['cub', 0.5]].forEach(([name, size], i) => {
      const it = of(name);
      const [x, y] = name === 'cub' ? [0, -64] : [-82, -112];
      const wink = ((time * 0.43 + i * 0.31) % 1) > 0.95 ? 0.15 : 1;
      Object.assign(of(EYES[i]), { x: it.x, dx: it.dx + x * it.size * it.face, y: it.y + y * it.size, size: it.size * size * 1.25 });
      of(EYES[i]).show *= wink;
    });
  }
  LIONS.forEach((name, i) => {
    of(`${name}/tail`).turn += 9 * swing(time, 1.9, i * 1.7);
    const nods = 1.6 * swing(time, 1.3, i);
    for (const part of ['mane', 'head', 'mouth', 'eyes']) of(`${name}/${part}`).turn += nods;
  });
  // They sleep, all of them, and breathe.
  RESTS.forEach((name, i) => {
    of(`${name}/tail`).turn += 5 * swing(time, 1.2, i * 1.3);
    of(`${name}/body`).size = 1 + 0.02 * swing(time, 1.7, i);
    for (const part of ['mane', 'head', 'eyes', 'shut']) of(`${name}/${part}`).y += 1.6 * swing(time, 1.7, i + 0.5);
  });
  of('cub/tail').turn += 14 * swing(time, 3.1);
  if (beat === UP && since >= 0.7 && since < 2.9) {
    // By his teeth in the hem.
    const [it, up] = [of('cub'), of('daniel')];
    const holds = Math.min((since - 0.7) / 0.3, 1);
    Object.assign(it, { dx: it.dx + (up.dx + 14 - it.dx) * holds, y: it.y + (Math.min(up.y + 44, 0) - it.y) * holds, size: 0.56, turn: 9 * swing(time, 4.2) * holds });
  }
  if (beat === NIGHT) {
    of('angel').y += 3 * swing(time, 1.5);
    of('glow/glow').size = 1 + 0.03 * swing(time, 1.5);
  }
  of('west/glow').show *= 0.92 + 0.08 * swing(time, 1.3);
  of('house/lamp').size = 1 + 0.03 * swing(time, 5);
}
