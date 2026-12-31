// The fall of Jerusalem, 2 Kings 25, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is the house on the hill. There is light in it when the bread is gone and when the king runs from it.

import { DUST, puff, thump } from '../walk-kit.js';

const FIRE = 3;
const BLOCKS = ['boulder-1', 'boulder-2', 'boulder-3', 'boulder-4', 'boulder-5'];
const MEN = ['man-1', 'man-2', 'man-3'];
const HOLE = 64;

export const cast = {
  ...DUST, bulwark: { behind: true, over: -4, sharp: 0.8, travels: 70 }, 'tower-1': { is: 'x-siegetower', behind: true, over: 0, limbs: false }, 'tower-2': { like: 'tower-1', behind: true, over: 0 }, 'tower-3': { like: 'tower-1', behind: true, over: 0 }, 'boulder-1': { over: 3 }, ...Object.fromEntries(BLOCKS.slice(1).map((name) => [name, { like: 'boulder-1', over: 3 }])),
  temple: { is: 'temple-dedication/house', behind: true, over: 0, lit: 'glow' }, mother: { is: { sits: 'woman2.sit', breaks: 'woman2.sitraise+bread', empty: 'woman2.sitsad' }, over: 6, shadow: 40 }, boy: { is: { waits: 'child3.childup', eats: 'child3.childhold+bread', stands: 'child3.child' }, over: 7, shadow: 22 }, girl: { is: { waits: 'girl.childup', eats: 'girl.childhold+bread', stands: 'girl.child' }, over: 7, shadow: 22 }, elder: { is: { sits: 'old3.sitsad', lies: 'old3.sleep' }, over: 5, shadow: 40 }, loaf: { is: 'bread', over: 9, sharp: 1.3 }, mat: { is: 'basket', over: 8, shadow: 30 },
  king: { is: { runs: 'sidkia-josias-sonn.run', stands: 'sidkia-josias-sonn.stand', falls: 'sidkia-josias-sonn.kneelsad', pleads: 'sidkia-josias-sonn.plead' }, over: 7, shadow: 34 }, 'man-1': { is: 'soldier3.run', limbs: false, over: 6, shadow: 28 }, 'man-2': { is: 'soldier.run', limbs: false, over: 6, shadow: 28 }, 'man-3': { is: 'soldier2.run', limbs: false, over: 6, shadow: 28 }, 'foe-1': { is: { runs: 'babylonian.run+torch', guards: 'babylonian.guard+spear', turned: 'babylonian.back' }, over: 6, shadow: 34 }, 'foe-2': { is: { runs: 'babylonian2.run+torch', guards: 'babylonian2.guard+spear', turned: 'babylonian2.back' }, over: 6, shadow: 34 }, ring: { is: 'israel-falls/siege', behind: true, over: 0, lit: true },
  babel: { is: { sits: 'nebukadnesar.throne', points: 'nebukadnesar.thronepoint' }, over: 3, shadow: 50 }, 'son-1': { is: 'young3.stand', limbs: false, over: 6, shadow: 24 }, 'son-2': { is: 'child2.child', limbs: false, over: 7, shadow: 20 }, lids: { over: 90, lit: true, sharp: 0.4 },
  captain: { is: { walks: 'nebusaradan.walk+torch', lights: 'nebusaradan.reach+torch', stands: 'nebusaradan.stand' }, over: 6, shadow: 36 }, quarter: { behind: true, over: 0, lit: 'fire-a fire-b fire-c' }, pyre: { over: 1, lit: true }, reek: { behind: true, over: -2, sharp: 0.7 }, 'reek-2': { like: 'reek', behind: true, over: -2, sharp: 0.7 },
  wreck: { behind: true, over: 0 }, exiles: { is: 'israel-falls/exiles', over: 5, sharp: 1.1 }, blind: { is: 'sidkia-josias-sonn.sad:rust/sand,locks,beard,bare+chain', limbs: false, over: 8, shadow: 30 }, band: { over: 9, sharp: 1.4 }, leads: { is: 'babylonian.pull+chain', limbs: false, over: 8, shadow: 34 }, left: { is: { stands: 'farmer.stand', digs: 'farmer.bend+hoe' }, over: 8, shadow: 30 }, 'left-2': { is: 'woman5.hold+basket', limbs: false, over: 7, shadow: 28 },
};

export const first = {
  bulwark: { dx: HOLE, z: 0.62 }, 'bulwark/hole': { show: 0 }, 'tower-1': { dx: -196, y: 110, z: 0.84, size: 2.3, face: -1 }, 'tower-2': { dx: 240, y: 110, z: 0.9, size: 2.4 }, 'tower-3': { dx: -480, y: 110, z: 0.92, size: 2.4, face: -1 }, ...Object.fromEntries(BLOCKS.map((name) => [name, { dx: HOLE * 0.8, y: -60, z: 0.5, show: 0 }])),
  temple: { dx: 10, y: -226, z: 1.3, size: 1.15 }, mother: { dx: 6, z: 0.24 }, boy: { dx: -56, z: 0.18, pose: 'stands' }, girl: { dx: 66, z: 0.2, pose: 'stands', face: -1 }, elder: { dx: -122, z: 0.34 }, loaf: { dx: 4, y: -26, z: 0.12, size: 1.15 }, mat: { dx: 4, z: 0.13, size: 0.9 },
  king: { dx: 20, z: 0.2, face: -1, pose: 'runs' }, 'man-1': { dx: 96, z: 0.26, face: -1 }, 'man-2': { dx: 150, z: 0.18, face: -1 }, 'man-3': { dx: 200, z: 0.24, face: -1 }, 'foe-1': { dx: HOLE, z: 0.58, pose: 'runs' }, 'foe-2': { dx: HOLE, z: 0.58, pose: 'runs', face: -1 }, ring: { z: 1, wide: 1.25 },
  babel: { dx: 100, z: 0.62, size: 1.1, face: -1 }, 'son-1': { dx: -8, z: 0.34, size: 0.94 }, 'son-2': { dx: 26, z: 0.32 }, lids: { dx: 0, y: -110, z: 0.01 }, 'lids/top': { y: -680 }, 'lids/bottom': { y: 380 },
  captain: { dx: 330, z: 0.44, face: -1, pose: 'walks', size: 1.05 }, quarter: { z: 0.66 }, 'quarter/char': { show: 0 }, 'quarter/fire-a': { show: 0 }, 'quarter/fire-b': { show: 0 }, 'quarter/fire-c': { show: 0 }, pyre: { dx: 10, z: 0.8, size: 1.05 }, 'pyre/low': { show: 0 }, 'pyre/high': { show: 0 }, reek: { dx: -40, z: 1.06, size: 1.3 }, 'reek-2': { dx: 190, z: 1.2, size: 1.1 },
  wreck: { z: 0.64, size: 1.1 }, exiles: { dx: 900, z: 0.42 }, blind: { dx: 330, z: 0.2, face: -1 }, band: { dx: 330, z: 0.2, face: -1 }, leads: { dx: 250, z: 0.2, face: -1 }, left: { dx: 104, z: 0.24, face: -1 }, 'left-2': { dx: 8, z: 0.3 }, world: { far: 0 }, sky: { is: 'day' },
};

/** One stone out of the wall, and where it lands. */
const flies = (i, at) => { const [dx, z] = [[-70, 0.2], [150, 0.24], [10, 0.12], [-130, 0.34], [96, 0.14]][i]; return [[BLOCKS[i], at, 0, { up: 1, show: 1 }], [BLOCKS[i], at, 0.6, { dx, z }, 'even'], [BLOCKS[i], at, 0.24, { y: -120 }, 'out'], [BLOCKS[i], at + 0.24, 0.36, { y: 0 }, 'fall'], [BLOCKS[i], at, 0.6, { turn: i % 2 ? 150 : -170 }], ...puff((i % 4) + 1, at + 0.6, dx, z, 1)]; };
const GONE = 'mother boy girl elder loaf mat';

export const beats = [
  // By the ninth day of the month the famine was so hard in the city that there was no bread.
  { verse: '12.25.3', lasts: 11.4, cues: [
    ['temple bulwark', 0, 0.4, { up: 1 }], ['mother elder mat loaf', 0.2, 0.4, { up: 1 }], ['boy girl', 0.4, 0.4, { up: 1 }, 'pop', 0.15], ['tower-1', 1, 0, { up: 1 }], ['tower-2', 3.2, 0, { up: 1 }], ['tower-3', 5, 0, { up: 1 }], ['tower-1', 1, 1.4, { y: 0 }], ['sky', 2, 0.7, 'dusk'], ['loaf', 2, 0.6, { size: 0.8 }], ['sky', 3.2, 0.7, 'day'], ['tower-2', 3.2, 1.4, { y: 0 }], ['sky', 4.6, 0.7, 'dusk'], ['loaf', 4.6, 0.6, { size: 0.5 }], ['tower-3', 5, 1.2, { y: 0 }], ['sky', 5.8, 0.7, 'day'], ['boy girl', 6.2, 0, { pose: 'waits' }], ['loaf', 6.8, 0.3, { show: 0 }], ['mother', 6.8, 0, { pose: 'breaks' }], ['mother', 7.8, 0, { pose: 'empty' }], ['boy girl', 7.8, 0, { pose: 'eats' }], ['mat', 8.2, 0.3, { turn: 100 }, 'fall'], ['elder', 8.8, 0, { pose: 'lies' }], ['sky', 8.4, 1.4, 'evening'], ['world', 8.4, 1.6, { night: 0.2 }], ['temple/glow', 8.4, 1.4, { show: 1 }],
  ] },
  // Then the wall was broken through, and all the men of war fled in the night. His whole army was scattered from him.
  { verse: '12.25.4', lasts: 12.2, cues: [
    [GONE, 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'starry'], ['world', 0, 0.8, { night: 0.34 }], ...thump(1, 4), ...thump(1.8, 6), ['bulwark/hole', 1.8, 0, { show: 1, size: 0.3 }], ['bulwark/hole', 1.8, 0.5, { size: 1 }, 'out'], ...BLOCKS.flatMap((_, i) => flies(i, 1.8 + i * 0.12)), ['foe-1', 2.8, 0, { up: 1 }], ['foe-1', 2.8, 1, { dx: 118, z: 0.3 }, 'even'], ['foe-2', 3.3, 0, { up: 1 }], ['foe-2', 3.3, 1, { dx: -20, z: 0.36 }, 'even'],
    ['king', 3.6, 0, { up: 1 }], [MEN.join(' '), 3.6, 0, { up: 1 }], ['king', 3.6, 2, { dx: -330 }, 'even'], ['man-1', 3.6, 2, { dx: -290 }, 'even'], ['man-2', 3.6, 2.2, { dx: -300 }, 'even'], ['man-3', 3.6, 2.2, { dx: -270 }, 'even'],
    ['bulwark temple tower-1 tower-2 tower-3', 6, 0.4, { up: 0 }], [BLOCKS.join(' '), 6, 0.2, { show: 0 }], ['foe-1 foe-2', 6, 0.2, { up: 0 }], ['king', 5.9, 0, { dx: 150, z: 0.22 }], ['king', 6, 1.4, { dx: 4 }, 'even'], ['man-1 man-2 man-3', 6, 0, { face: 1, up: 1 }], ['man-1', 5.9, 0, { dx: 60, z: 0.3, face: -1 }], ['man-2', 5.9, 0, { dx: 196, z: 0.16 }], ['man-3', 5.9, 0, { dx: 230, z: 0.3 }], ['man-1', 6.2, 1.6, { dx: -330 }, 'even'], ['man-2', 6.6, 1.4, { dx: 360 }, 'even'], ['man-3', 6.2, 1.2, { dx: 380 }, 'even'], [MEN.join(' '), 8, 0.2, { show: 0 }], ['king', 7.4, 0, { pose: 'stands' }], ['king', 7.8, 0, { face: 1 }], ['ring', 8.2, 0.5, { up: 1 }], ['king', 8.8, 0, { face: -1 }], ['foe-1', 9.2, 0, { up: 1, dx: 330, z: 0.3, face: -1 }], ['foe-2', 9.2, 0, { up: 1, dx: -330, z: 0.3, face: 1 }], ['foe-1', 9.2, 1, { dx: 76 }, 'even'], ['foe-2', 9.2, 1, { dx: -72 }, 'even'], ['foe-1 foe-2', 10.2, 0, { pose: 'guards' }], ['king', 10.4, 0, { pose: 'falls' }], ...thump(10.4, 3),
  ] },
  // They took the king up to Riblah. They killed his sons before his eyes, and then they put out his eyes.
  { verse: '12.25.7', lasts: 11.6, cues: [
    ['ring', 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'dusk'], ['world', 0, 0.8, { night: 0.1 }], ['babel', 0, 0.4, { up: 1 }], ['king', 0, 0, { dx: -92, z: 0.26, pose: 'falls', face: 1 }], ['foe-1', 0, 0.3, { dx: 168, z: 0.44 }], ['foe-2', 0, 0.3, { dx: -160, z: 0.46 }], ['son-1 son-2', 0.6, 0.5, { up: 1 }, 'smooth', 0.2], ['king', 2, 0, { pose: 'pleads' }], ['son-2', 2.4, 0.6, { dx: 14 }], ['babel', 3.6, 0, { pose: 'points' }],
    ['king', 4.6, 0.5, { show: 0 }], ['world', 4.4, 0, { at: 'son-1' }], ['world', 4.4, 1.6, { zoom: 1.16 }], ['foe-1', 4.8, 1, { dx: 40, z: 0.28 }, 'even'], ['foe-2', 4.8, 1, { dx: -26, z: 0.28 }, 'even'], ['foe-1 foe-2', 5.6, 0, { pose: 'turned' }], ['sky', 5.8, 0.6, 'red'], ['son-1 son-2', 6.2, 0, { show: 0 }], ...thump(6.2, 3), ['foe-1', 6.9, 0.8, { dx: 190 }, 'even'], ['foe-2', 6.9, 0.8, { dx: -190 }, 'even'], ['babel', 7.2, 0, { pose: 'sits' }],
    ['lids', 0, 0, { up: 1 }], ['lids/top', 7.7, 0.5, { y: -120 }], ['lids/bottom', 7.7, 0.5, { y: 70 }], ['lids/top', 8.2, 0.5, { y: -260 }], ['lids/bottom', 8.2, 0.5, { y: 150 }], ['lids/top', 9, 0.8, { y: 4 }], ['lids/bottom', 9, 0.8, { y: -4 }],
  ] },
  // He burned the house of the Lord, and the king's house, and every house in Jerusalem.
  { verse: '12.25.9', lasts: 13.4, cues: [
    ['babel king foe-1 foe-2 son-1 son-2', 0, 0, { up: 0 }], ['world', 0, 0, { zoom: 1, night: 0.2 }], ['sky', 0, 0.5, 'evening'], ['temple', 0, 0, { up: 1, y: 0, dx: 10, z: 0.92, size: 1 }], ['quarter', 0, 0, { up: 1 }], ['lids', 0.4, 0.8, { show: 0 }], ['captain', 1.2, 0, { up: 1 }], ['captain', 1.2, 1.6, { dx: 64 }, 'even'], ['captain', 2.9, 0, { pose: 'lights' }], ['pyre', 0, 0, { up: 1 }], ['pyre/low', 3.4, 0, { show: 1, size: 0.2 }], ['pyre/low', 3.4, 1.4, { size: 1 }, 'out'], ['captain', 4.2, 0, { pose: 'walks', face: 1 }], ['captain', 4.2, 1.8, { dx: 340 }, 'even'], ['sky', 4, 1.2, 'red'], ['air', 4, 1, { embers: 1 }], ['quarter/fire-a', 4.6, 0.5, { show: 1 }], ['quarter/fire-b', 5.2, 0.5, { show: 1 }], ['quarter/fire-c', 5.8, 0.5, { show: 1 }], ['pyre/high', 5.4, 0, { show: 1, size: 0.3 }], ['pyre/high', 5.4, 1, { size: 1 }, 'out'], ['reek reek-2', 5.6, 0, { up: 1, show: 0 }], ['reek reek-2', 5.6, 1.6, { show: 1 }],
    ['captain', 6, 0, { up: 0 }], ['temple/jachin', 6.8, 0.8, { turn: -88 }, 'fall'], ...thump(7.5, 6), ...puff(1, 7.5, -90, 0.7, 1.6), ['temple/boaz', 7.8, 0.8, { turn: 88 }, 'fall'], ...thump(8.5, 6), ...puff(2, 8.5, 110, 0.7, 1.6), ['temple/roof', 9.2, 0.6, { y: 130, show: 0 }, 'fall'], ['pyre/high', 9.2, 0.6, { y: 120, show: 0 }], ...['w4', 'w3', 'w2', 'door', 'w1'].map((name, i) => [`temple/${name}`, 9.4 + i * 0.16, 0.5, { y: 70, show: 0 }, 'fall']), ...thump(9.8, 9), ...puff(3, 9.7, -50, 0.66, 2.4), ...puff(4, 9.9, 60, 0.66, 2.4), ['temple/glow', 9.2, 0.4, { show: 0 }], ['quarter/homes', 9.2, 1.6, { show: 0 }], ['quarter/char', 9, 1, { show: 1 }], ['pyre/low', 10.6, 2, { size: 0.5, show: 0.7 }], ['quarter/fire-a quarter/fire-b quarter/fire-c', 11, 1.8, { show: 0.5 }], ['sky', 11.2, 1.6, 'evening'], ['world', 11.2, 1.8, { night: 0.4 }],
  ] },
  // The rest of the people he carried away. Some of the poorest he left, to work the vines and the fields.
  { verse: '12.25.11', lasts: 11.6, cues: [
    ['temple quarter pyre reek reek-2', 0, 0.4, { up: 0 }], ['air', 0, 1, { embers: 0, manna: 0.5 }], ['sky', 0, 1, 'fog'], ['world', 0, 1, { night: 0 }], ['wreck', 0, 0.4, { up: 1 }], ['exiles', 0.4, 0, { up: 1 }], ['exiles', 0.4, 8, { dx: -900 }, 'even'], ['leads blind band', 1.2, 0, { up: 1 }], ['leads', 1.2, 6, { dx: -430 }, 'even'], ['blind band', 1.2, 6, { dx: -350 }, 'even'], ['leads blind band', 7.4, 0, { up: 0 }], ['left left-2', 7.6, 0.5, { up: 1 }], ['exiles', 8.6, 0, { up: 0 }], ['left', 9.4, 0, { pose: 'digs' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === FIRE) { for (const [i, name] of ['pyre/low', 'pyre/high', 'quarter/fire-a', 'quarter/fire-b', 'quarter/fire-c'].entries()) of(name).wide = 1 + 0.02 * swing(time, 7 + i, i); for (const name of ['reek/b', 'reek/c']) of(name).x = 8 * swing(time, 0.9, name === 'reek/c' ? 1 : 0); }
  if (beat === FIRE + 1) { of('exiles/odd').y = -4 * Math.abs(swing(time, 3.4)); of('exiles/even').y = -4 * Math.abs(swing(time, 3.4, 1.57)); of('band').y = -119; }
}
