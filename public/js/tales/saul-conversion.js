// Saul on the road to Damascus, Acts 8,3 – 9,25, as it is told at its stop on the walk
// (docs/claude/vandring.md). It is told by the lights in the windows. Where he goes, they go out;
// the voice he meets has them round him, for they are his; and in the end they are lit where he
// goes, in the same street. For three days the picture is dark, as it was for him.

import { DUST, puff, sound, thump, VOICE } from '../walk-kit.js';

const [HUNTS, ORDERS, ROAD, VOICES, LED, DARK, ANANIAS, SEES, BASKET, LIGHT] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
/** The windows in the street, which is the square from Pentecost: how far to the side, and how high. */
const WINDOWS = [[-44, -176], [28, -176], [144, -262], [198, -262], [144, -150], [-186, -220], [-186, -120], [-132, -220], [306, -140], [360, -140], [-394, -140], [-340, -140]];
const L = WINDOWS.map((_, i) => `lit-${i + 1}`);
const STREET = 1.015;
/** He goes down the street from here to there, and is at a window when he and it are in line. */
const [FROM, TO, STARTS, OVER] = [-330, 104, 0.7, 3.3];
const passes = ([x]) => STARTS + ((x * 0.7 - FROM) / (TO - FROM)) * OVER;
/** Where the lights stand round the one who speaks: they are eight, and he is in the middle. */
const ROUND = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [84 + 84 * Math.cos(((i + 0.5) * Math.PI) / 4), -92 - 118 * Math.sin(((i + 0.5) * Math.PI) / 4)]);
const HE = 'paulus';
const SCALES = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `scale-${n}`);
const ANANIAS_IS = 'ananias-damascus';
/** How high the window in the city wall is. */
const SILL = -354;

export const cast = {
  ...DUST, ...VOICE, voice: { ...VOICE.voice, over: 8 },
  square: { is: 'pentecost/square', behind: true, sharp: 0.6, travels: 120 }, ...Object.fromEntries(L.map((name, i) => [name, i ? { like: 'lit-1', over: 1, lit: true } : { over: 1, lit: true }])), beyond: { like: 'lit-1', lit: true },
  saul: { is: { hunts: `${HE}.walk:h1+torch`, points: `${HE}.point:h1`, takes: `${HE}.reach:h1`, reads: `${HE}.hold:h1+openscroll`, walks: `${HE}.walk:h1`, shades: `${HE}.up:h1`, bows: `${HE}.bow:h1`, kneels: `${HE}.kneel:h1`, sits: `${HE}.sit:h1`, sad: `${HE}.sitsad:h1`, glad: `${HE}.raise:h1`, lights: `${HE}.walk:h1+lamp`, lifts: `${HE}.one:h1+lamp`, stands: `${HE}.stand:h1` }, over: 5, shadow: 32, sharp: 1.2 },
  'with-1': { is: { hunts: 'soldier.walk+torch', walks: 'soldier.walk', shades: 'soldier.up', stands: 'soldier.stand' }, over: 3, shadow: 30 }, 'with-2': { is: { hunts: 'servant2.walk+torch', walks: 'servant2.walk', shades: 'servant2.up', stands: 'servant2.stand' }, over: 4, shadow: 30 },
  priest: { is: { gives: 'highpriest.give+scroll', points: 'highpriest.point' }, over: 4, shadow: 34 }, order: { over: 14 },
  hermon: { behind: true, sharp: 0.5, travels: 30 }, plain: { behind: true, sharp: 0.6, travels: 120 }, damascus: { behind: true }, 'bush-1': { over: 1 }, 'bush-2': { like: 'bush-1', over: 1 }, 'bush-3': { like: 'bush-1', over: 1 }, 'letter-1': { over: 6 }, 'letter-2': { like: 'letter-1', over: 6 },
  shaft: { over: 1, lit: true, sharp: 0.4 }, glare: { over: 0, lit: true, sharp: 0.2, travels: 30 }, jesus: { is: { stands: 'jesus.stand', opens: 'jesus.preach', points: 'jesus.point' }, over: 3, sharp: 1.3 }, glow: { is: 'jesus-birth/glow', over: 1, lit: true, sharp: 0.5 },
  dark: { over: 40, sharp: 0.3, travels: 300 }, wall: { behind: true, sharp: 0.7, travels: 120 }, inside: { behind: true, lit: true, sharp: 0.6 },
  chamber: { behind: true, sharp: 0.6, travels: 120 }, window: { over: 43, lit: true }, meal: { over: 7 },
  ananias: { is: { prays: `${ANANIAS_IS}.kneel`, answers: `${ANANIAS_IS}.up`, talks: `${ANANIAS_IS}.talk`, carries: `${ANANIAS_IS}.walk+lamp`, lays: `${ANANIAS_IS}.reach`, stands: `${ANANIAS_IS}.stand`, glad: `${ANANIAS_IS}.raise` }, over: 6, shadow: 32, sharp: 1.6 }, fear: { over: 14 }, sent: { over: 14 },
  black: { over: 60, sharp: 0.1, travels: 30 }, 'lid-up': { over: 62, sharp: 0.3, travels: 30 }, 'lid-down': { over: 62, sharp: 0.3, travels: 30 }, ...Object.fromEntries(SCALES.map((name, i) => [name, i < 2 ? { over: 64, lit: true } : { like: `scale-${(i % 2) + 1}`, over: 64, lit: true }])),
  rope: { over: 2 }, basket: { over: 4 }, friend: { is: 'mattias.reach', over: 0 }, 'guard-1': { is: 'soldier3.walk+torch', over: 5, shadow: 30 }, 'guard-2': { is: 'soldier2.guard+spear', over: 5, shadow: 30 },
};

export const first = {
  square: { z: 1.02 }, ...Object.fromEntries(WINDOWS.map(([dx, y], i) => [L[i], { dx, y, z: STREET }])), beyond: { dx: 74, y: -306, z: 2.15, size: 0.9 },
  saul: { dx: FROM, z: 0.24, pose: 'hunts' }, 'with-1': { dx: FROM - 74, z: 0.32, pose: 'hunts' }, 'with-2': { dx: FROM - 136, z: 0.22, pose: 'hunts' }, priest: { dx: 92, z: 0.3, face: -1 }, order: { dx: 4, y: -168, z: 0.2, size: 0.1 }, ...Object.fromEntries(['town', 'those', 'chain', 'seal'].map((part) => [`order/${part}`, { show: 0 }])), 'order/way': { show: 0 },
  hermon: { z: 2.2 }, plain: { z: 0.98 }, damascus: { dx: 40, z: 1.9 }, 'bush-1': { x: 420, z: 0.6 }, 'bush-2': { x: 480, z: 0.08, size: 1.3 }, 'bush-3': { x: 440, z: 0.44 }, 'letter-1': { dx: -30, y: -60, z: 0.2 }, 'letter-2': { dx: -20, y: -60, z: 0.21 },
  shaft: { dx: 0, z: 0.4, show: 0 }, glare: { z: 0.5, show: 0 }, jesus: { dx: 84, z: 0.3, show: 0 }, glow: { dx: 84, y: -70, z: 0.32, size: 0.5, show: 0 }, dark: { z: 0.3, y: -70, show: 0 },
  wall: { z: 0.74 }, inside: { z: 0.78 }, chamber: { z: 0.66 }, window: { dx: 92, y: -210, z: 0.6 }, 'window/day': { show: 0 }, 'window/sun': { show: 0 }, 'window/moon': { show: 0 }, meal: { dx: 60, z: 0.18 },
  ananias: { dx: -56, z: 0.3, pose: 'prays' }, fear: { dx: 0, y: -170, z: 0.26, size: 0.1 }, sent: { dx: 14, y: -400, z: 0.26, size: 0.1 }, ...Object.fromEntries(['him', 'king', 'folk'].map((part) => [`sent/${part}`, { show: 0, size: 0.3 }])),
  black: { z: 0.06, show: 0 }, 'lid-up': { y: -170, z: 0.05 }, 'lid-down': { y: -170, z: 0.05 }, ...Object.fromEntries(SCALES.map((name, i) => [name, { dx: (i - 3.5) * 22, y: -230, z: 0.04 }])),
  rope: { dx: 118, z: 0.732 }, basket: { dx: 118, y: SILL + 150, z: 0.73 }, friend: { dx: 122, y: SILL + 66, z: 0.76, face: -1 }, 'guard-1': { dx: -230, z: 0.56 }, 'guard-2': { dx: -58, z: 0.58 },
  world: { far: 0, bare: 1 }, air: {}, sky: { is: 'night' },
};

const hop = (name, when, high = 14, ground = 0) => [[name, when, 0.15, { y: ground - high }, 'out'], [name, when + 0.15, 0.15, { y: ground }, 'fall']];
const put = (name, when, to) => [name, when, 0, { x: 0, dx: 0, y: 0, size: 1, face: 1, turn: 0, jumps: 0, show: 1, ...to }];
const kick = (n, when, dx, z, size) => [...puff(n, when, 0, z, size), [`dust-${n}`, when, 0, { dx }]];
/** One day and one night in the window. */
const day = (when) => [
  ['window/day', when, 0.25, { show: 1 }], ['window/sun', when, 0, { x: -30, y: -16 }], ['window/sun', when, 0.2, { show: 1 }], ['window/sun', when, 1, { x: 30 }, 'even'], ['window/sun', when, 0.5, { y: -62 }, 'out'], ['window/sun', when + 0.5, 0.5, { y: -16 }, 'fall'], ['window/sun', when + 0.85, 0.15, { show: 0 }],
  ['window/day', when + 0.9, 0.25, { show: 0 }], ['window/moon', when + 1, 0, { x: -30, y: -30 }], ['window/moon', when + 1, 0.2, { show: 1 }], ['window/moon', when + 1, 0.8, { x: 30 }, 'even'], ['window/moon', when + 1, 0.4, { y: -58 }, 'out'], ['window/moon', when + 1.4, 0.4, { y: -30 }, 'fall'], ['window/moon', when + 1.65, 0.15, { show: 0 }],
];

export const beats = [
  // He went into house after house.
  { verse: '44.8.3', lasts: 6, cues: [
    ['square', 0, 0.5, { up: 1 }], ['hermon', 0.2, 0.5, { up: 1 }], ['world', 0, 0.5, { night: 0.24 }], [L.join(' '), 0.25, 0.25, { up: 1 }, 'pop', 0.03], ['beyond', 0.3, 0.3, { up: 1 }], ['saul with-1 with-2', 0.6, 0, { up: 1 }],
    ['saul', STARTS, OVER, { dx: TO }, 'even'], ['with-1', STARTS, OVER, { dx: TO - 96 }, 'even'], ['with-2', STARTS, OVER, { dx: TO - 170 }, 'even'], ...WINDOWS.flatMap((it, i) => [[L[i], Math.min(4.3, Math.max(0.8, passes(it))), 0.2, { show: 0 }]]),
    // One is left, and it is far away.
    ['saul', 4.2, 0, { pose: 'stands' }], ['with-1 with-2', 4, 0, { pose: 'stands' }], ['saul', 4.7, 0, { pose: 'points' }], ['world', 4.4, 0, { at: 'saul', up: 200 }], ['world', 4.5, 1.4, { zoom: 1.16 }], ['beyond', 4.7, 0.25, { size: 1.5 }, 'out'], ['beyond', 4.95, 0.5, { size: 1 }],
  ] },
  // He asked for letters to Damascus.
  { verse: '44.9.2', lasts: 5.4, cues: [
    ['with-1 with-2 beyond hermon', 0, 0.3, { up: 0 }], ['sky', 0, 0.8, 'day'], ['world', 0, 0.6, { night: 0, zoom: 1 }], put('saul', 0.2, { dx: -78, z: 0.28, pose: 'takes' }), ['priest', 0.3, 0.35, { up: 1 }, 'pop'],
    ['order', 0.8, 0, { up: 1 }], ['order', 0.8, 0.45, { size: 0.94 }, 'pop'], ['order/town', 1.2, 0.3, { show: 1 }], ['order/way', 1.6, 0.3, { show: 1 }], ['order/those', 1.9, 0.3, { show: 1 }], ['order/chain', 2.4, 0, { x: -120 }], ['order/chain', 2.4, 0.15, { show: 1 }], ['order/chain', 2.4, 0.5, { x: 0 }, 'fall'], ...thump(2.9, 3),
    ['order/seal', 3.3, 0, { size: 2.6, turn: -30 }], ['order/seal', 3.3, 0.1, { show: 1 }], ['order/seal', 3.35, 0.25, { size: 1, turn: 0 }, 'fall'], ...thump(3.6, 5), ['order', 4.5, 0.35, { size: 0.2, dx: -50, y: -60 }], ['order', 4.85, 0, { up: 0 }], ['saul', 4.8, 0, { pose: 'reads' }], ['priest', 4.8, 0, { pose: 'points', face: 1 }], ...hop('saul', 4.85, 10),
  ] },
  // On the road, near Damascus, a light from heaven.
  { verse: '44.9.3', lasts: 7.6, cues: [
    ['square priest', 0, 0.3, { up: 0 }], ['hermon plain', 0.1, 0.5, { up: 1 }], ['damascus', 0.4, 0.4, { up: 1 }], ['damascus', 0.4, 4.6, { z: 1.12 }, 'even'], put('saul', 0.2, { up: 1, dx: 4, z: 0.2, pose: 'walks', jumps: 5 }), put('with-1', 0.3, { dx: -92, z: 0.3, pose: 'walks', jumps: 5 }), put('with-2', 0.3, { dx: 96, z: 0.32, pose: 'walks', jumps: 5 }), ['with-1 with-2', 0.35, 0.3, { up: 1 }],
    ...[['bush-1', 0.6, 2.6, -420], ['bush-2', 1.8, 2, -480], ['bush-3', 3, 2, -440]].flatMap(([name, when, over, x]) => [[name, when, 0, { up: 1 }], [name, when, over, { x }, 'even']]),
    ['sky', 1.2, 0.6, 'dusk'], ['sky', 1.9, 0.6, 'night'], ['world', 1.6, 0.6, { night: 0.3 }], ['sky', 2.7, 0.6, 'dawn'], ['world', 2.7, 0.8, { night: 0 }], ['sky', 3.5, 0.8, 'noon'],
    // Brighter than the sun.
    ['shaft glare', 5, 0, { up: 1 }], ['sky', 5, 0.7, 'blinding'], ['shaft', 5, 0.6, { show: 1 }], ['glare', 5.3, 0.9, { show: 0.97 }], ['saul with-1 with-2', 5.2, 0, { pose: 'shades', jumps: 0 }], ['with-1', 5.4, 0.8, { dx: -150, show: 0.4 }], ['with-2', 5.4, 0.8, { dx: 176, show: 0 }],
    ['saul', 5.9, 0.16, { y: -20 }, 'out'], ['saul', 6.06, 0, { pose: 'bows' }], ['saul', 6.06, 0.2, { y: 0, dx: -46 }, 'fall'], ...thump(6.26, 6), ...kick(2, 6.24, -86, 0.19, 0.5), ...kick(3, 6.28, 6, 0.19, 0.45), ['letter-1 letter-2', 6, 0, { up: 1 }], ['letter-1', 6, 0.7, { dx: -128, turn: 380 }, 'even'], ['letter-1', 6, 0.3, { y: -130 }, 'out'], ['letter-1', 6.3, 0.4, { y: -12 }, 'fall'], ['letter-2', 6.05, 0.7, { dx: 26, turn: -340 }, 'even'], ['letter-2', 6.05, 0.3, { y: -110 }, 'out'], ['letter-2', 6.35, 0.4, { y: -12 }, 'fall'], ['bush-1 bush-2 bush-3', 6, 0, { up: 0 }],
  ] },
  // «Saul, Saul, why do you persecute me?»
  { verse: '44.9.4', lasts: 9.2, cues: [
    ['letter-2', 0.2, 0.4, { show: 0 }], ...sound(0.4, { dx: 60, y: -170, z: 0.24, size: 1.1 }), ...sound(2.2, { dx: 60, y: -170, z: 0.24, size: 1.1 }), ['jesus glow', 0.9, 0, { up: 1 }], ['jesus', 0.9, 1.4, { show: 1 }], ['glow', 0.9, 1.6, { show: 0.8, size: 0.8 }], ['saul', 1.9, 0, { pose: 'kneels' }], ['saul', 1.9, 0.3, { dx: -62, z: 0.22 }],
    // The lights he put out. They are with him.
    ...ROUND.flatMap(([dx, y], i) => [[L[i], 2.8 + i * 0.13, 0, { up: 1, x: 0, dx: [-190, -120, -30, 60, 150, 210, -170, 190][i], y: [-120, -300, -390, -400, -380, -260, -230, -90][i], z: 0.27, size: 0.62 }], [L[i], 2.8 + i * 0.13, 0.4, { show: 1 }], [L[i], 3.6 + i * 0.13, 1.4, { dx, y }]]), ['jesus', 3.4, 0, { pose: 'opens' }],
    ['saul', 6, 0, { pose: 'sad' }], [L.slice(0, 8).join(' '), 7, 0.8, { dx: 84, y: -90, size: 0.2, show: 0 }, 'fall', 0.04], ['glow', 7.2, 0.9, { size: 1.15, show: 1 }], ['jesus', 8, 0, { pose: 'points' }], ['saul', 8.5, 0, { pose: 'stands' }], ...hop('saul', 8.5, 10),
  ] },
  // His eyes were open, and he saw nothing. They led him by the hand.
  { verse: '44.9.8', lasts: 6.8, cues: [
    [L.slice(0, 8).join(' '), 0, 0, { up: 0 }], ['jesus glow shaft', 0, 0.8, { show: 0 }], ['sky', 0, 0.8, 'gold'], ['glare', 0, 0.9, { show: 0 }], ['with-1', 0, 0.6, { show: 1, dx: -140 }], ['with-1', 0, 0, { pose: 'stands' }], put('with-2', 0.1, { dx: 150, z: 0.24, pose: 'stands', face: -1 }), ['with-2', 0.1, 0.3, { up: 1 }], ['saul', 0.8, 0, { pose: 'takes' }], ['saul', 0.8, 0.6, { dx: -30 }],
    ['dark', 0.7, 0, { up: 1 }], ['dark', 0.7, 1.2, { show: 0.97 }], ['with-2', 1.6, 0, { pose: 'walks' }], ['with-2', 1.6, 0.6, { dx: 44 }, 'even'], ['with-2', 2.2, 0, { pose: 'stands' }], ['jesus glow shaft glare', 1, 0, { up: 0 }],
    ['plain hermon damascus letter-1 with-1', 2.3, 0, { up: 0 }], ['wall', 2.3, 0, { up: 1 }], ['wall/door-l', 2.3, 0, { wide: 0.16 }], ['wall/door-r', 2.3, 0, { wide: 0.16 }], put('saul', 2.3, { dx: 138, z: 0.18, pose: 'takes', face: -1, jumps: 4 }), put('with-2', 2.3, { dx: 74, z: 0.2, pose: 'walks', face: -1, jumps: 5 }),
    ['with-2', 2.4, 3.7, { dx: -150, z: 0.725 }, 'even'], ['saul', 2.4, 3.9, { dx: -128, z: 0.7 }, 'even'], ['with-2', 6, 0.3, { show: 0 }], ['saul', 6.2, 0.3, { show: 0 }],
  ] },
  // For three days he could not see, and he neither ate nor drank.
  { verse: '44.9.9', lasts: 7, cues: [
    ['wall with-2', 0, 0, { up: 0 }], ['chamber window meal', 0, 0, { up: 1 }], ['window', 0, 0, { z: 0.16, y: -230, dx: 96 }], ['window', 0, 0, { size: 0.9 }], put('saul', 0, { dx: -48, z: 0.26, pose: 'sad', show: 0 }), ['saul', 0.1, 0.4, { show: 1 }], ['sky', 0, 0.6, 'deep'], ...day(0.3), ...day(2.1), ...day(3.9), ['saul', 2, 0, { pose: 'sits' }], ['saul/head', 2.4, 0.8, { turn: 10, y: 4 }],
    // In a vision he has seen a man come in.
    put('ananias', 5.4, { up: 1, dx: 44, z: 0.25, face: -1, pose: 'lays', show: 0 }), ['ananias', 5.4, 0.7, { show: 0.3 }], ['ananias', 6.4, 0.5, { show: 0 }],
  ] },
  // «Go! This man is an instrument I have chosen.»
  { verse: '44.9.15', lasts: 8.3, cues: [
    ['dark', 0, 0.4, { show: 0 }], ['saul meal', 0, 0.2, { up: 0 }], ['sky', 0, 0.8, 'morning'], ['window', 0.1, 0, { z: 0.6, y: -200, dx: 116, size: 1 }], ['window/day', 0, 0.2, { show: 1 }], ['window/sun', 0, 0, { x: 14, y: -52 }], ['window/sun', 0.1, 0.3, { show: 1 }], ['window/moon', 0, 0, { show: 0 }], put('ananias', 0.2, { up: 0, dx: -66, z: 0.3, pose: 'prays' }), ['ananias', 0.3, 0.35, { up: 1 }, 'pop'], ['dark', 0.5, 0, { up: 0 }],
    put('shaft', 0.9, { up: 1, dx: 20, z: 0.5, show: 0 }), ['shaft', 0.9, 0.8, { show: 0.5 }], ...sound(1, { dx: 60, y: -250, z: 0.24, size: 0.9 }), ['ananias', 1.3, 0, { pose: 'answers' }],
    ['ananias', 2.1, 0, { pose: 'talks' }], ['fear', 2.1, 0, { up: 1 }], ['fear', 2.1, 0.4, { size: 0.94 }, 'pop'], ['fear/w1', 2.8, 0.15, { show: 0 }], ['fear/w2', 3.1, 0.15, { show: 0 }], ['fear/w3', 3.4, 0.15, { show: 0 }], ['fear', 4.2, 0.2, { size: 0.1 }], ['fear', 4.4, 0, { up: 0 }],
    ['shaft', 4.4, 0.4, { show: 0.8 }], ['sent', 4.6, 0, { up: 1 }], ['sent', 4.6, 0.4, { size: 0.94 }, 'pop'], ...['him', 'king', 'folk'].flatMap((part, i) => [[`sent/${part}`, 5 + i * 0.5, 0.1, { show: 1 }], [`sent/${part}`, 5 + i * 0.5, 0.35, { size: 1 }, 'pop']]), ['sent', 7.2, 0.2, { size: 0.1 }], ['sent', 7.4, 0, { up: 0 }], ['shaft', 7, 0.6, { show: 0 }], ['ananias', 7.2, 0, { pose: 'carries' }], ['ananias', 7.2, 1.05, { dx: 280 }, 'even'],
  ] },
  // Something like scales fell from his eyes.
  { verse: '44.9.18', lasts: 8.2, cues: [
    ['shaft', 0, 0, { up: 0 }], ['dark', 0, 0, { up: 1, z: 0.26, y: -80 }], ['dark', 0, 0.3, { show: 0.97 }], ['window', 0.3, 0, { z: 0.62 }], put('saul', 0.3, { up: 1, dx: -52, z: 0.28, pose: 'sits' }), ['meal', 0.3, 0, { up: 1 }], put('ananias', 0.3, { dx: 250, z: 0.26, face: -1, pose: 'carries' }), ['ananias', 0.4, 1.5, { dx: 46 }, 'even'], ['dark', 0.6, 1.4, { dx: -6, size: 1.35 }], ['ananias', 1.9, 0, { pose: 'lays' }], ['ananias', 1.9, 0.3, { dx: 26 }],
    put('glow', 2.1, { up: 1, dx: -40, y: -96, z: 0.285, size: 0.2, show: 0 }), ['glow', 2.1, 0.8, { show: 0.9, size: 0.55 }], ['black', 2.7, 0, { up: 1 }], ['black', 2.7, 0.4, { show: 1 }], ['lid-up lid-down', 3.1, 0, { up: 1 }],
    ...SCALES.flatMap((name, i) => [[name, 3 + i * 0.09, 0, { up: 1, show: 0 }], [name, 3 + i * 0.09, 0.12, { show: 1 }], [name, 3 + i * 0.09, 1.1, { y: 60, turn: (i % 2 ? 1 : -1) * 260, dx: (i - 3.5) * 40 }, 'fall'], [name, 4 + i * 0.09, 0.15, { show: 0 }]]),
    ['dark glow', 3.7, 0, { up: 0 }], ['saul meal', 3.7, 0, { up: 0 }], ['black', 4, 0, { up: 0 }], put('ananias', 3.7, { up: 1, dx: 14, y: 96, z: 0.12, size: 2.1, pose: 'stands' }), ['lid-up', 4, 0.4, { y: -310 }], ['lid-down', 4, 0.4, { y: -30 }], ['lid-up', 4.5, 0.15, { y: -220 }], ['lid-down', 4.5, 0.15, { y: -120 }], ['lid-up', 4.7, 1, { y: -1000 }], ['lid-down', 4.7, 1, { y: 600 }], ['lid-up lid-down', 5.75, 0, { up: 0 }],
    ['ananias', 5.9, 0.5, { dx: 62, y: 0, z: 0.28, size: 1 }], put('saul', 5.9, { up: 1, dx: -58, z: 0.26, pose: 'stands', show: 0 }), ['saul', 5.9, 0.4, { show: 1 }], ['saul', 6.4, 0, { pose: 'glad' }], ['ananias', 6.5, 0, { pose: 'glad' }], ['saul ananias', 6.4, 0, { jumps: 12 }], ['saul ananias', 7.8, 0, { jumps: 0 }], ['air', 6.2, 0.8, { petals: 0.4 }],
  ] },
  // Let down through the wall in a basket.
  { verse: '44.9.25', lasts: 9.6, cues: [
    ['chamber window ananias saul', 0, 0.2, { up: 0 }], ['air', 0, 0.2, { petals: 0 }], ['sky', 0, 0.8, 'starry'], ['world', 0, 0.6, { night: 0.32 }], ['wall', 0.1, 0.5, { up: 1 }], ['wall/door-l wall/door-r', 0, 0, { wide: 1 }], ['inside friend', 0.5, 0, { up: 1 }], ['guard-1 guard-2', 0.5, 0.3, { up: 1 }],
    ['guard-1', 0.6, 2.2, { dx: -80 }, 'even'], ['guard-1', 2.8, 0, { face: -1 }], ['guard-1', 2.8, 2.2, { dx: -230 }, 'even'], ['rope basket', 0.8, 0, { up: 1 }], put('saul', 0.8, { up: 1, dx: 118, y: SILL + 110, z: 0.735, size: 0.78, pose: 'sits' }), ['basket', 1.2, 1.1, { y: SILL + 220 }], ['basket', 2.5, 0.8, { y: SILL + 268 }],
    // Not a sound.
    ['guard-2', 3.3, 0, { face: -1 }], ['guard-2', 3.5, 0, { face: 1 }], ['guard-2', 3.5, 0.2, { dx: -36 }], ['friend', 3.5, 0.15, { y: SILL + 130 }], ['guard-2', 4.7, 0, { face: -1 }], ['guard-2', 4.7, 0.3, { dx: -58 }], ['friend', 4.9, 0.3, { y: SILL + 66 }], ['basket', 5, 1.1, { y: 0 }], ...kick(1, 6.08, 84, 0.72, 0.4), ...kick(4, 6.1, 156, 0.72, 0.36),
    ['saul', 6.3, 0, { pose: 'stands', size: 1 }], ['saul', 6.3, 0.3, { dx: 176, y: 0, z: 0.7 }], ['saul', 6.8, 0, { pose: 'points', face: -1 }], ['basket', 6.9, 1.8, { y: SILL + 150 }], ['saul', 7.3, 0, { pose: 'lights', face: 1 }], ['saul', 7.3, 2.2, { dx: 330, z: 0.3 }, 'even'],
  ] },
  // «To open their eyes, so that they turn from darkness to light.»
  { verse: '44.26.18', lasts: 6.6, cues: [
    ['wall inside friend rope basket guard-1 guard-2', 0, 0.3, { up: 0 }], ['square hermon', 0.1, 0.5, { up: 1 }], ['world', 0, 0.4, { night: 0.28 }], ...WINDOWS.map(([dx, y], i) => put(L[i], 0.3, { up: 1, dx, y, z: STREET, show: 0 })), put('beyond', 0.3, { up: 1, dx: 74, y: -306, z: 2.15, size: 0.9, show: 0 }), put('saul', 0.5, { up: 1, dx: FROM, z: 0.24, pose: 'lights' }),
    ['saul', STARTS, OVER, { dx: TO - 70 }, 'even'], ...WINDOWS.flatMap((it, i) => [[L[i], Math.min(4.6, Math.max(0.8, passes(it) + 0.25)), 0.3, { show: 1 }], [L[i], Math.min(4.6, Math.max(0.8, passes(it) + 0.25)), 0.14, { size: 1.25 }, 'out'], [L[i], Math.min(4.6, Math.max(0.8, passes(it) + 0.25)) + 0.14, 0.3, { size: 1 }]]), ['saul', STARTS + OVER, 0, { pose: 'lifts' }], ...hop('saul', STARTS + OVER, 16), ['beyond', 4.5, 0.4, { show: 1 }], ['beyond', 4.5, 0.2, { size: 1.5 }, 'out'], ['beyond', 4.7, 0.4, { size: 1 }], ['sky', 4.4, 2.2, 'dawn'], ['world', 4.4, 2, { night: 0.1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  const saul = of('saul');
  // What he sees goes with him: it is dark round him.
  if (beat === LED && since > 0.6) Object.assign(of('dark'), { dx: saul.dx + (since > 2.3 ? -20 : 20) * (1 - saul.z), y: -76, z: saul.z - 0.02 });
  if (beat === DARK) Object.assign(of('dark'), { dx: saul.dx + 14, y: -56, z: 0.2, size: 1 + 0.02 * swing(time, 1.6) });
  if (beat === VOICES) {
    of('jesus/light').size = 1 + 0.05 * swing(time, 1.4);
    L.slice(0, 8).forEach((name, i) => { of(name).y += 4 * swing(time, 1.8, i); });
  }
  if (beat === HUNTS || beat === LIGHT) L.concat('beyond').forEach((name, i) => { of(name).show *= 0.95 + 0.05 * swing(time, 4, i * 1.7); });
  if (beat === ORDERS) of('order').y += 2 * swing(time, 1.8);
  if (beat === ROAD) of('shaft').wide = 1 + 0.03 * swing(time, 3);
  if (beat === ANANIAS) for (const name of ['fear', 'sent']) of(name).y += 2.4 * swing(time, 1.8);
  if (beat === SEES && since > 1.9 && since < 3.7) of('ananias').y += 1 * swing(time, 2);
  // The rope is as long as it has to be.
  const basket = of('basket');
  basket.turn += 1.6 * swing(time, 1.7);
  Object.assign(of('rope'), { y: basket.y - 148, up: basket.up && basket.y > SILL + 152 ? 1 - Math.acos(Math.min(1, (basket.y - 148 - SILL) / 268)) * (2 / Math.PI) : 0 });
  if (beat === BASKET && since < 6.3) Object.assign(saul, { y: basket.y - 34, turn: basket.turn });
}
