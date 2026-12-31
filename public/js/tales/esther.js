// Esther, as it is told at its stop on the walk (docs/claude/vandring.md). In this book nobody says
// who is behind what happens, and she keeps quiet about who she is. So it is told on a stage with
// hangings that open and close, and she has a sprig of myrtle with her: Hadassah, her other name,
// is the myrtle. She hides it at court. The hangings are drawn by others, until the time she draws
// them herself. What was built for Mordecai, and the fighting afterwards, are not told here.

import { DUST, puff, thump } from '../walk-kit.js';

const [ORPHAN, QUEEN, BOWS, LOT, ASKED, UNCALLED, TELLS, WRITES, JOY] = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const [GIRL, SHE, MO, SACK, LORD] = ['rose/wool,hair', 'teal/wool,hair', 'blue/wool,h5,beard', 'grey/brown,h5,long', 'blue/linen'];
/** Those who bow at the gate, and dance there in the end: who, where, and how far away. */
const PEOPLE = { 'one-1': ['babylonian2', -206, 0.3], 'one-2': ['woman2', -128, 0.44], 'one-3': ['persian2', -48, 0.34], 'one-4': ['servant2', 34, 0.46], 'one-5': ['merchant2', 206, 0.46] };
const P = Object.keys(PEOPLE);
/** The months on the board, and the ones the lot falls on, on its way to the twelfth. */
const month = (n) => [140 * Math.sin((n * Math.PI) / 6), -118 * Math.cos((n * Math.PI) / 6)];
const FALLS = [2, 5, 7, 10, 12];
/** Where the board hangs, and where the window of the queen is. */
const BOARD = { dx: -6, y: -306, z: 0.34 };
const WINDOW = [138, -300];
/** The pots of myrtle in the end: across, how far away, how large. */
const POTS = [[-168, 0.52, 0.9], [172, 0.5, 0.95], [-96, 0.62, 0.8], [96, 0.64, 0.8]];

export const cast = {
  ...DUST, apron: { over: -2, sharp: 0.6, travels: 30 }, 'drape-l': { over: 20, sharp: 0.6, travels: 400 }, 'drape-r': { over: 20, sharp: 0.6, travels: 400 }, rod: { over: 21, sharp: 0.4, travels: 30 },
  lane: { behind: true, sharp: 0.7, travels: 30 }, bush: { over: 2 }, 'bush-2': { like: 'bush', over: 1 }, 'bush-3': { like: 'bush', over: 1 }, 'bush-4': { like: 'bush', over: 1 }, twig: { over: 9, sharp: 1.5 }, 'twig-2': { like: 'twig', over: 26 },
  girl: { is: { stands: `ester.child:${GIRL}` }, over: 4, shadow: 26, sharp: 1.2 }, esther: { is: { young: `ester.walk:${SHE}`, waits: `ester.fold:${SHE}`, stands: 'ester.stand', back: 'ester.back', walks: 'ester.walk', holds: 'ester.hold', reaches: 'ester.reach', points: 'ester.point', kneels: 'ester.kneel', glad: 'ester.raise' }, over: 5, shadow: 32, sharp: 1.3 }, 'esther-2': { like: 'esther', limbs: true, over: 25, shadow: 32 },
  mordecai: { is: { walks: `mordekai.walk:${MO}`, kneels: `mordekai.kneel:${MO}`, stands: `mordekai.stand:${MO}`, folds: `mordekai.fold:${MO}`, mourns: `mordekai.sitsad:${SACK}`, calls: `mordekai.one:${SACK}`, lord: `mordekai.stand:${LORD}`, glad: `mordekai.raise:${LORD}` }, over: 4, shadow: 32, sharp: 1.2 },
  hall: { behind: true, sharp: 0.7, travels: 30 }, dais: { behind: true, over: 1 }, carpet: { behind: true, over: 2 }, throne: { is: 'throne', over: 1 }, king: { is: { rules: 'ahasverus.throne+sceptre', stands: 'ahasverus.stand', glad: 'ahasverus.raise', offers: 'ahasverus.reach+sceptre', asks: 'ahasverus.talk' }, over: 3, shadow: 34, sharp: 1.2 }, crown: { over: 12, sharp: 1.6 }, glow: { is: 'jesus-birth/glow', over: 0, lit: true, sharp: 0.5 },
  ...Object.fromEntries(['woman3', 'woman6', 'greekwoman'].map((who, i) => [`maid-${i + 1}`, { is: { walks: `${who}.walk`, stands: `${who}.stand` }, over: 3 + i, shadow: 30 }])),
  gate: { behind: true, sharp: 0.7, travels: 30 }, room: { behind: true, lit: true, sharp: 0.6 }, haman: { is: { walks: 'haman.walk', stands: 'haman.stand', points: 'haman.point', rages: 'haman.raise', kneels: 'haman.kneel' }, over: 6, shadow: 34, sharp: 1.2 },
  ...Object.fromEntries(Object.entries(PEOPLE).map(([name, [who]], i) => [name, { is: { stands: `${who}.stand`, bows: `${who}.bow`, glad: `${who}.raise` }, over: 1 + (i % 3), shadow: 30 }])),
  moons: { over: 3 }, 'die-1': { over: 12, sharp: 1.4 }, 'die-2': { like: 'die-1', over: 12 }, decree: { over: 30 }, ring: { over: 32, sharp: 1.4 }, 'mail-1': { over: 13 },
  'rider-1': { is: 'messenger.ride^horse', over: 24, shadow: 60 }, 'rider-2': { is: 'messenger2.ride^horse', over: 23, shadow: 60 }, 'guard-1': { is: 'persian2.guard+spear', over: 24, shadow: 32 }, 'guard-2': { is: 'babylonian2.guard+spear', over: 24, shadow: 32 },
  law: { over: 14 }, time: { over: 14 }, half: { over: 14 }, mine: { over: 14 }, table: { is: 'prodigal-son/banquet', over: 8 },
  lamps: { is: 'prodigal-son/lamps', lit: true, over: 10 }, 'kid-1': { is: 'child3.dance', limbs: false, over: 9, shadow: 24 }, 'kid-2': { is: 'girl2.dance', limbs: false, over: 9, shadow: 24 },
};

export const first = {
  apron: { y: -24, z: 0.06 }, 'drape-l': { y: -34, z: 0.1 }, 'drape-r': { y: -34, z: 0.1 }, rod: { y: -34, z: 0.1 },
  lane: { z: 0.72 }, bush: { dx: 126, z: 0.34, size: 0.86 }, 'bush-2': { z: 0.5 }, 'bush-3': { z: 0.5 }, 'bush-4': { z: 0.5 }, twig: { z: 0.2 },
  girl: { dx: 34, z: 0.3 }, 'girl/head': { turn: 12 }, esther: { dx: 260, z: 0.3, pose: 'young' }, mordecai: { dx: -230, z: 0.32, pose: 'walks' },
  hall: { z: 0.94 }, dais: { z: 0.86 }, carpet: { z: 0.84 }, throne: { y: -46, z: 0.86, size: 1.05 }, king: { y: -46, z: 0.85, pose: 'rules' }, crown: { z: 0.4 }, glow: { z: 0.5, size: 0.3, show: 0 }, ...Object.fromEntries([1, 2, 3].map((n) => [`maid-${n}`, { dx: 250, z: 0.44, face: -1, pose: 'walks' }])),
  gate: { z: 0.72 }, room: { z: 0.76 }, haman: { dx: -270, z: 0.24, pose: 'walks' }, ...Object.fromEntries(Object.entries(PEOPLE).map(([name, [, dx, z]]) => [name, { dx, z, pose: 'stands' }])),
  moons: { ...BOARD, size: 0.1 }, 'moons/last': { show: 0 }, 'die-1': { z: 0.32 }, 'die-2': { z: 0.32 }, decree: { dx: 0, y: -170, z: 0.2, size: 0.1 }, ...Object.fromEntries(['cross', 'seal', 'moon'].map((part) => [`decree/${part}`, { show: 0 }])), ring: { z: 0.18 }, 'mail-1': { z: 0.2 },
  'rider-1': { dx: -330, z: 0.03 }, 'rider-2': { dx: 330, z: 0.02, face: -1 }, 'guard-1': { dx: -96, z: 0.04 }, 'guard-2': { dx: 100, z: 0.04, face: -1 },
  law: { dx: 60, y: -420, z: 0.7, size: 0.1 }, time: { dx: -74, y: -150, z: 0.24, size: 0.1 }, half: { dx: -74, y: -180, z: 0.26, size: 0.1 }, mine: { dx: 16, y: -196, z: 0.26, size: 0.1 }, table: { dx: 52, y: 16, z: 0.2 },
  lamps: { dx: 0, y: -372, z: 0.7, size: 0.8 }, 'kid-1': { dx: -140, z: 0.14, size: 0.82 }, 'kid-2': { dx: 142, z: 0.14, size: 0.82 },
  world: { far: 0, bare: 1 }, air: {}, sky: { is: 'dusk' },
};

const hop = (name, when, high = 14, ground = 0) => [[name, when, 0.15, { y: ground - high }, 'out'], [name, when + 0.15, 0.15, { y: ground }, 'fall']];
const put = (name, when, to) => [name, when, 0, { x: 0, dx: 0, y: 0, size: 1, face: 1, turn: 0, jumps: 0, show: 1, ...to }];
/** The hangings are drawn aside, and drawn together. On a wide screen they stand at the sides. */
const open = (when, over = 0.7) => [['drape-l', when, over, { x: -310 }], ['drape-r', when, over, { x: 310 }]];
const shut = (when, over = 0.5) => [['drape-l', when, over, { x: 0 }], ['drape-r', when, over, { x: 0 }]];
const bubble = (name, from, to, size = 0.94) => [[name, from, 0, { up: 1 }], [name, from, 0.4, { size }, 'pop'], [name, to, 0.2, { size: 0.1 }], [name, to + 0.2, 0, { up: 0 }]];
/** They ride out with it, in front of the hangings. */
const ride = (when) => [
  put('rider-1', when, { up: 1, dx: -340, y: -8, jumps: 9 }), ['rider-1', when, 1.7, { dx: 360 }, 'even'], put('rider-2', when + 0.35, { up: 1, dx: 340, y: 2, face: -1, jumps: 9 }), ['rider-2', when + 0.35, 1.7, { dx: -360 }, 'even'], ['rider-1', when + 1.7, 0, { up: 0 }], ['rider-2', when + 2.05, 0, { up: 0 }],
  ...[0.3, 0.75, 1.2].flatMap((late, i) => [...puff(i + (when > 5 ? 1 : 2), when + late, 0, 0.02, 0.5), [`dust-${i + (when > 5 ? 1 : 2)}`, when + late, 0, { dx: -240 + i * 170, y: 2 }]]),
];

export const beats = [
  // She had neither father nor mother.
  { verse: '17.2.7', lasts: 7.2, cues: [
    ['apron drape-l drape-r rod lane girl bush', 0, 0, { up: 1 }], ...open(0.4, 0.9), ['mordecai', 1, 0, { up: 1 }], ['mordecai', 1, 1.5, { dx: -42 }, 'even'], ['mordecai', 2.5, 0, { pose: 'kneels' }], ['girl/head', 2.6, 0.3, { turn: 0 }], ['sky', 3, 1, 'gold'], ['girl', 2.5, 0, { face: -1 }],
    // «Hadassah», the myrtle.
    ['twig', 3, 0, { up: 1, dx: -8, y: -56, z: 0.29, size: 0.5, turn: 20 }], ['twig', 3, 0.35, { size: 1 }, 'pop'], ['twig', 3.5, 0.5, { dx: 14, y: -34, turn: 0, size: 0.8 }], ...hop('girl', 4, 20), ...hop('girl', 4.32, 14), ['mordecai', 4.5, 0, { pose: 'stands' }],
    ['girl', 4.7, 0, { face: 1 }], ['girl', 4.7, 0.7, { dx: 128, z: 0.36 }, 'even'], ['twig', 4.7, 0.7, { dx: 134, z: 0.355 }, 'even'], ['girl twig', 5.4, 0, { up: 0 }], put('esther', 5.4, { up: 1, dx: 128, z: 0.36, face: -1, pose: 'young' }), ['esther', 5.4, 0.8, { dx: 34, z: 0.29 }, 'even'], ['esther', 6.2, 0, { pose: 'waits' }], ...shut(6.6),
  ] },
  // And the king set the royal crown on her head.
  { verse: '17.2.17', lasts: 8.4, cues: [
    ['lane girl bush mordecai esther', 0.1, 0, { up: 0 }], ['hall dais carpet king throne', 0.1, 0, { up: 1 }], ['sky', 0.1, 0.5, 'day'], ...open(0.3),
    ...[1, 2, 3].flatMap((n) => [[`maid-${n}`, 0.6 + n * 0.55, 0, { up: 1 }], [`maid-${n}`, 0.6 + n * 0.55, 1.9, { dx: -270 }, 'even'], [`maid-${n}`, 2.5 + n * 0.55, 0, { up: 0 }]]), ...[1.9, 2.4, 2.9].map((when, i) => ['king/head', when, 0.2, { turn: i % 2 ? 9 : -9 }]), put('esther', 3, { up: 1, dx: 250, z: 0.44, face: -1, pose: 'young' }), ['esther', 3, 1.3, { dx: 8 }, 'even'], ['esther', 4.3, 0, { pose: 'waits', face: 1 }], ['king/head', 3.6, 0.2, { turn: 0 }],
    ['king', 4.5, 0, { pose: 'stands' }], ...hop('king', 4.5, 16, -46), ['crown', 4.9, 0, { up: 1, dx: 0, y: -180, z: 0.8 }], ['crown', 4.9, 0.9, { dx: 8, z: 0.43 }], ['crown', 4.9, 0.5, { y: -290 }, 'out'], ['crown', 5.4, 0.5, { y: -146 }, 'fall'], ['esther', 5.9, 0, { pose: 'stands' }], ['crown', 5.9, 0, { up: 0 }], ...hop('esther', 5.9, 10), ['glow', 5.8, 0, { up: 1, dx: 8, y: -90, z: 0.46 }], ['glow', 5.8, 0.5, { show: 0.8, size: 0.7 }], ['glow', 6.5, 0.6, { show: 0 }], ['king', 6, 0, { pose: 'glad' }],
    // She did not say who her people were: he had told her not to.
    ['twig', 6.4, 0, { up: 1, dx: 34, y: -66, z: 0.42, size: 0.1, turn: 10 }], ['twig', 6.4, 0.3, { size: 0.86 }, 'pop'], put('mordecai', 6.2, { up: 1, dx: -300, z: 0.07, y: 24, size: 0.96, pose: 'stands' }), ['mordecai', 6.2, 0.5, { dx: -146 }], ...[6.8, 7, 7.2].map((when, i) => ['mordecai/head', when, 0.14, { turn: i % 2 ? 10 : -10 }]), ['mordecai/head', 7.4, 0.14, { turn: 0 }], ['twig', 7.1, 0.35, { dx: 12, z: 0.47, y: -40, show: 0 }], ['mordecai', 7.4, 0.5, { dx: -320 }], ...shut(7.8),
  ] },
  // Mordecai did not bow.
  { verse: '17.3.2', lasts: 6.2, cues: [
    ['hall dais carpet king throne esther twig glow', 0.1, 0, { up: 0 }], ['gate room', 0.1, 0, { up: 1 }], [P.join(' '), 0.1, 0, { up: 1 }], put('mordecai', 0.1, { up: 1, dx: 116, z: 0.27, pose: 'stands', face: -1 }), ...open(0.3),
    ['haman', 0.9, 0, { up: 1 }], ['haman', 0.9, 2.2, { dx: 24 }, 'even'], ...P.flatMap((name) => { const when = Math.min(3, 0.9 + ((PEOPLE[name][1] + 230) / 294) * 2.2); return [[name, when, 0, { pose: 'bows' }], ...hop(name, when, 8)]; }),
    ['haman', 3.1, 0, { pose: 'points' }], ['mordecai', 3.4, 0, { pose: 'folds' }], ['haman', 4, 0, { pose: 'rages' }], ...[4, 4.4, 4.8].flatMap((when, i) => [...hop('haman', when, 26 - i * 4), ...thump(when + 0.3, 6 - i)]), ['mordecai/head', 4.2, 0.3, { turn: -6 }], ...shut(5.6),
  ] },
  // They cast the lot before Haman, from month to month, to the twelfth.
  { verse: '17.3.7', lasts: 9.8, cues: [
    [`gate room mordecai ${P.join(' ')}`, 0.1, 0, { up: 0 }], ['hall throne', 0.1, 0, { up: 1 }], put('haman', 0.1, { up: 1, dx: -112, z: 0.24, pose: 'stands' }), put('king', 0.1, { up: 1, dx: 128, z: 0.4, face: -1, pose: 'stands' }), ['throne', 0.1, 0, { dx: 128, z: 0.42, y: 0 }], ...open(0.3), ['moons', 0.7, 0, { up: 1 }], ['moons', 0.7, 0.45, { size: 0.8 }, 'pop'],
    ['haman', 1.2, 0, { pose: 'rages' }], put('die-1', 1.3, { up: 1, dx: -96, y: -176, z: 0.32 }), put('die-2', 1.3, { up: 1, dx: -80, y: -168, z: 0.31, size: 0.86 }),
    ...FALLS.flatMap((n, i) => { const when = 1.3 + i * 0.42; const [x, y] = month(n); return ['die-1', 'die-2'].flatMap((name, k) => [[name, when, 0.4, { dx: BOARD.dx + x * 0.8 + (n === 12 ? k * 84 - 42 : k * 26 - 6), turn: (i + 1) * (k ? -200 : 230) }, 'even'], [name, when, 0.2, { y: BOARD.y + y * 0.8 - 60 }, 'out'], [name, when + 0.2, 0.2, { y: BOARD.y + y * 0.8 + 12 }, 'fall']]); }), ['die-1', 3.4, 0.2, { turn: 1080 }], ['die-2', 3.4, 0.2, { turn: -1080 }],
    ['moons/last', 3.5, 0.2, { show: 1 }], ...thump(3.5, 4), ['haman', 3.6, 0, { pose: 'points' }], ['die-1 die-2', 4.2, 0, { up: 0 }], ['moons', 4.2, 0.3, { size: 0.1 }], ['moons', 4.5, 0, { up: 0 }],
    ['decree', 4.45, 0, { up: 1 }], ['decree', 4.45, 0.4, { size: 1 }, 'pop'], ['decree/moon', 4.7, 0.2, { show: 1 }], ['decree/cross', 5.1, 0, { size: 2.4 }], ['decree/cross', 5.1, 0.1, { show: 1 }], ['decree/cross', 5.1, 0.25, { size: 1 }, 'fall'], ...thump(5.35, 5),
    // The king took off his ring.
    ['king', 5.7, 0, { pose: 'asks' }], ['ring', 5.7, 0, { up: 1, dx: 96, y: -110, size: 0.4 }], ['ring', 5.7, 0.6, { dx: 48, size: 1 }], ['ring', 5.7, 0.35, { y: -270 }, 'out'], ['ring', 6.05, 0.3, { y: -186 }, 'fall'], ['decree/seal', 6.35, 0.1, { show: 1 }], ...thump(6.35, 5), ['ring', 6.6, 0.4, { y: -250, show: 0 }], ['decree', 7, 0.3, { size: 0.1 }], ['decree', 7.3, 0, { up: 0 }], ...shut(6.9), ...ride(7.6),
  ] },
  // «Who knows if it is not for a time like this?»
  { verse: '17.4.14', lasts: 9.4, cues: [
    ['hall throne haman king ring', 0.1, 0, { up: 0 }], ['gate room', 0.1, 0, { up: 1 }], ['sky', 0.1, 0.6, 'dusk'], ['world', 0.1, 0.4, { night: 0.12 }], put('mordecai', 0.1, { up: 1, dx: -52, z: 0.26, pose: 'mourns' }), put('esther', 0.1, { up: 1, dx: WINDOW[0], y: WINDOW[1] + 62, z: 0.74, pose: 'stands' }), ...open(0.3),
    put('mail-1', 1.2, { up: 1, dx: -40, y: -70, z: 0.25, size: 0.8 }), ['mail-1', 1.2, 0.8, { dx: 112, z: 0.7 }], ['mail-1', 1.2, 0.8, { y: -340, turn: 360 }, 'out'], ['mail-1', 2, 0.2, { show: 0 }], ['esther', 2.1, 0, { pose: 'holds' }],
    // Whoever goes in to the king without being called …
    ...bubble('law', 2.6, 4.6, 0.86), ['law/spears', 2.6, 0, { size: 0.2, show: 0 }], ['law/spears', 3.3, 0.1, { show: 1 }], ['law/spears', 3.3, 0.35, { size: 1 }, 'pop'], ...thump(3.5, 2),
    ['mordecai', 4.9, 0, { pose: 'calls' }], ...bubble('time', 5, 7.4), ...[['crown', 5.4], ['and', 5.9], ['myrtle', 6.2]].flatMap(([part, when]) => [[`time/${part}`, 5, 0, { size: 0.2, show: 0 }], [`time/${part}`, when, 0.1, { show: 1 }], [`time/${part}`, when, 0.35, { size: 1 }, 'pop']]),
    // She has it still.
    put('twig', 7.5, { up: 1, dx: WINDOW[0] - 18, y: WINDOW[1] - 24, z: 0.735, size: 0.2 }), ['twig', 7.5, 0.4, { size: 0.9 }, 'pop'], ...hop('twig', 8.1, 10, WINDOW[1] - 24), ...shut(8.9),
  ] },
  // On the third day she stood there, and he held out the golden sceptre.
  { verse: '17.5.2', lasts: 10.6, cues: [
    ['gate room mordecai', 0.1, 0, { up: 0 }], ['world', 0, 0.6, { night: 0.14 }], ['hall dais carpet throne', 0.1, 0, { up: 1 }], put('throne', 0.1, { y: -46, z: 1.5, size: 1.05 }), put('king', 0.1, { up: 1, y: -46, z: 1.48, pose: 'rules' }), ['hall', 0.1, 0, { z: 1.6 }], ['dais', 0.1, 0, { z: 1.5 }], ['carpet', 0.1, 0, { z: 1.46 }],
    ['esther', 0.1, 0, { up: 0 }], put('esther-2', 0.3, { up: 1, dx: 4, y: 60, z: 0.02, pose: 'back', show: 0 }), ['esther-2', 0.3, 0.3, { show: 1 }], ['esther-2', 0.3, 0.8, { y: 4 }], ['twig', 0.1, 0, { up: 0 }], ['twig-2', 0.3, 0, { up: 1, turn: 24, size: 0.8 }], ['guard-1 guard-2', 0.2, 0, { up: 1 }], ['guard-1', 1.3, 0.25, { turn: 9 }], ['guard-2', 1.3, 0.25, { turn: -9 }],
    // Nobody has called her. She draws it aside herself.
    ['drape-l', 2.5, 0.8, { x: -46 }], ['drape-r', 2.5, 0.8, { x: 46 }], ['drape-l', 3.5, 1, { x: -310 }], ['drape-r', 3.5, 1, { x: 310 }], ['world', 3.4, 1, { night: 0.3 }], ['guard-1', 3.7, 0.8, { dx: -210 }], ['guard-2', 3.7, 0.8, { dx: 214 }],
    ...[0, 1, 2].flatMap((n) => [['esther-2', 4.7 + n * 0.8, 0.55, { z: 0.22 + n * 0.28, y: 0 }]]),
    // Everything waits.
    ['king', 8, 0, { pose: 'offers' }], ['king', 8, 0.3, { dx: -46 }], ['world', 8, 0.8, { night: 0 }], put('glow', 8, { up: 1, dx: 18, y: -170, z: 1.47, size: 0.2, show: 0 }), ['glow', 8, 0.6, { show: 1, size: 0.8 }], ['esther-2', 8.5, 0.6, { dx: 92, z: 1.42, y: 0 }], ['esther-2', 9.1, 0, { pose: 'reaches', face: -1 }], ['esther-2', 9.1, 0.4, { dx: 76 }], ['world', 8, 0, { at: 'throne', up: 80 }], ['world', 8.2, 1.4, { zoom: 1.5 }], ...shut(10.1),
  ] },
  // «Let my life be given me, and my people.»
  { verse: '17.7.3', lasts: 9.8, cues: [
    ['guard-1 guard-2 dais carpet glow twig-2 esther-2', 0.1, 0, { up: 0 }], ['world', 0.1, 0, { zoom: 1 }], ['hall', 0.1, 0, { z: 0.94 }], ['throne', 0.1, 0, { up: 0 }], put('king', 0.1, { up: 1, dx: -98, z: 0.32, pose: 'stands' }), put('esther', 0.1, { up: 1, dx: 4, z: 0.33, pose: 'stands' }), put('haman', 0.1, { up: 1, dx: 104, z: 0.32, pose: 'stands' }), ['table', 0.1, 0, { up: 1 }], ...open(0.3),
    // Half the kingdom?
    ['king', 1, 0, { pose: 'asks' }], ...bubble('half', 1.1, 2.7, 0.86), ...[1.9, 2.1, 2.3].map((when, i) => ['esther/head', when, 0.14, { turn: i % 2 ? 9 : -9 }]), ['esther/head', 2.5, 0.14, { turn: 0 }],
    ['esther', 3, 0, { pose: 'holds' }], put('twig', 3, { up: 1, dx: 34, y: -74, z: 0.31, size: 0.2 }), ['twig', 3, 0.4, { size: 1 }, 'pop'], ...bubble('mine', 3.5, 5.7, 0.9), ['king', 5.2, 0, { pose: 'glad' }], ...hop('king', 5.2, 18), ...thump(5.5, 3),
    ['esther', 6.1, 0, { pose: 'points' }], ['haman', 6.4, 0, { pose: 'rages', face: -1 }], ['haman', 6.6, 0.9, { size: 0.56 }], ['haman', 7.5, 0, { pose: 'kneels' }], put('guard-1', 7.2, { up: 1, dx: 300, y: 0, z: 0.34 }), ['guard-1', 7.2, 0.7, { dx: 168 }, 'even'], ['guard-1', 8, 0, { face: 1 }], ['haman', 8, 0, { pose: 'walks', face: 1 }], ['haman guard-1', 8, 1.2, { dx: 330 }, 'even'], ['twig', 8.2, 0.3, { y: -84, turn: 8 }], ...shut(9.3),
  ] },
  // Another letter, in the king's name.
  { verse: '17.8.10', lasts: 5.4, cues: [
    ['hall table king haman guard-1 esther twig', 0.1, 0, { up: 0 }], ['decree', 0.2, 0, { up: 1, size: 0.1 }], ['decree/seal', 0.1, 0, { show: 0 }], ['decree', 0.2, 0.4, { size: 1 }, 'pop'], ['decree/cross', 0.9, 0.5, { turn: 70, size: 0.2, show: 0 }], ['decree/moon', 0.9, 0.3, { show: 0 }], ['decree/myrtle', 1.3, 0.5, { size: 1.24 }, 'pop'], put('ring', 1.5, { up: 1, dx: 52, y: -300, z: 0.18 }), ['ring', 1.5, 0.4, { y: -186 }, 'fall'], ['decree/seal', 1.9, 0.1, { show: 1 }], ...thump(1.9, 5), ['ring', 2.1, 0.3, { y: -250, show: 0 }],
    ['decree', 2.6, 0.3, { size: 0.1 }], ['decree', 2.9, 0, { up: 0 }], ...ride(2.8), ['air', 1.4, 1, { petals: 0.9 }],
  ] },
  // For them there was light and joy.
  { verse: '17.8.16', lasts: 7.6, cues: [
    ['gate room', 0.1, 0, { up: 1 }], ['ring', 0.1, 0, { up: 0 }], ['sky', 0.1, 0.6, 'starry'], ['world', 0.1, 0.4, { night: 0.16, at: 'esther', up: 90 }], [P.join(' '), 0.1, 0, { up: 1, pose: 'glad', jumps: 8 }], ...[[-196, 0.44], [-126, 0.52], [-6, 0.5], [92, 0.52], [180, 0.44]].map(([dx, z], i) => [P[i], 0.1, 0, { dx, z }]), put('mordecai', 0.1, { up: 1, dx: -52, z: 0.25, pose: 'lord' }), put('esther', 0.1, { up: 1, dx: 38, z: 0.24, pose: 'stands' }), put('twig', 0.1, { up: 1, dx: 78, y: -70, z: 0.23 }), ['lamps', 0.1, 0, { up: 1 }], ...open(0.3, 0.9),
    ...POTS.flatMap(([dx, z, size], i) => { const name = i ? `bush-${i + 1}` : 'bush'; return [[name, 1 + i * 0.3, 0, { up: 1, dx, z, size: 0.1 }], [name, 1 + i * 0.3, 0.5, { size }, 'pop']]; }), ['kid-1 kid-2', 1.4, 0.35, { up: 1 }, 'pop', 0.2], ['kid-1 kid-2', 1.8, 0, { jumps: 11 }], ['mordecai', 2, 0, { pose: 'glad' }], ['esther', 2.4, 0, { pose: 'glad' }], ...hop('mordecai', 2, 18), ...hop('esther', 2.4, 18), ['twig', 2.4, 0.3, { y: -150, dx: 76 }], ['world', 2, 2.6, { zoom: 1.1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  // The hangings are never quite still.
  for (const [name, way] of [['drape-l', 1], ['drape-r', -1]]) of(name).wide *= 1 + 0.006 * swing(time, 1.3, way);
  if (beat === LOT) of('decree').turn += 0.7 * swing(time, 1.7);
  for (const name of ['law', 'time', 'half', 'mine']) of(name).y += 2.2 * swing(time, 1.8, name.length);
  if (beat === UNCALLED) {
    const she = of('esther-2');
    // Her breath, while she stands there, and the sprig behind her back.
    if (since < 4.5) she.size *= 1 + 0.008 * swing(time, 4);
    Object.assign(of('twig-2'), { dx: she.dx + 10, y: she.y - 34 * she.size, z: she.z - 0.004, up: since < 9 ? she.up : 0, show: she.show });
    if (since > 6.9 && since < 8) she.y += 1.2 * swing(time, 30);
  }
  if (beat === TELLS && since > 6.6) of('haman').turn += 1.6 * swing(time, 26);
  if (beat === BOWS && since > 4 && since < 5.2) of('haman').turn += 3 * swing(time, 14);
  if (beat === JOY) {
    for (const name of ['kid-1', 'kid-2']) of(name).turn += 7 * swing(time, 4.2, name.charCodeAt(4));
    for (const n of [1, 2, 3, 4, 5, 6]) of(`lamps/l${n}`).turn = 6 * swing(time, 1.8, n);
  }
  if (beat === ORPHAN || beat === QUEEN || beat === ASKED || beat === WRITES || beat === JOY) of('twig').turn += 4 * swing(time, 2);
}
