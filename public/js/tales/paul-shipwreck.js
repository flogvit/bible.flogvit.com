// The shipwreck, Acts 27 – 28,2, as it is told at its stop on the walk (docs/claude/vandring.md).
// «We were in all two hundred and seventy-six persons on board.» The officer has a tablet with a
// mark for each of them, and there are 276 on it: the ship is lost, and not one mark is. For many
// days they saw neither sun nor stars. The sun comes when the last mark is gold, and the stars by
// the fire: fourteen of them, one for each cut in the mast.

import { thump } from '../walk-kit.js';

const [ABOARD, WARNS, STORM, DAYS, ANGEL, BREAD, AGROUND, ASHORE, FIRE] = [0, 1, 2, 3, 4, 5, 6, 7, 8];
/** Those we see of them: who, where on the deck, how far down on it, and where on the beach. */
const CREW = {
  paul: ['paulus', -72, 18, -40], julius: ['julius', -156, 4, 104], luke: ['lukas', -126, 48, -168], master: ['merchant2', 74, 8, 182], pilot: ['man9', 150, 28, -120],
  seaman: ['fisher', 112, 56, 146], mate: ['fisher2', 184, 60, -214], guard: ['roman', -196, 40, 222], friend: ['aristarkus', 28, 52, -86],
};
const C = Object.keys(CREW);
const ALL = C.join(' ');
const DECK = 0.33;
const VIEW = 'deck rail side post';
/** The sea, and how much longer the waves are there: far out they must reach across a phone on its side. */
const WAVES = ['wave-1', 'wave-2', 'wave-3'];
const LONG = [1.5, 1.4, 1.2];
const ROWS = Array.from({ length: 12 }, (_, i) => i + 1);
/** What goes over the side: what it is, who throws it, and when. */
const LOAD = [['cargo-1', 'seaman', 0.7], ['cargo-2', 'mate', 1.3], ['cargo-3', 'seaman', 2], ['cargo-4', 'mate', 2.6]];
/** Where those to the right sit while the angel stands there. */
const ROOM = { master: 148, pilot: 204, seaman: 164, mate: 244, friend: 110 };
/** Fourteen days, each of them a cut in the mast. */
const CUTS = Array.from({ length: 14 }, (_, i) => [`cut-${i + 1}`, 0.9 + i * 0.44]);
/** The stars, when they are there again: where, and how large. */
const STARS = [[-150, -486, 0.5], [84, -452, 0.62], [-62, -512, 0.42], [176, -500, 0.46], [-108, -410, 0.4], [22, -404, 0.5], [138, -386, 0.38], [-184, -356, 0.44], [-34, -346, 0.36], [98, -326, 0.42], [-122, -300, 0.34], [188, -318, 0.36], [44, -500, 0.36], [-10, -452, 0.34]];
/** Those who come ashore: who, when, on what, and where in the sea they come from. The first can swim. */
const LANDS = [['seaman', 0.5, null, 60], ['pilot', 0.9, null, -120], ['luke', 1.7, 'plank-1', -170], ['guard', 2.3, 'plank-2', 190], ['master', 3, 'plank-3', 140], ['friend', 3.7, 'plank-4', 20], ['mate', 4.3, null, -220], ['paul', 5, 'plank-1', -60]];
const ISLANDERS = { 'host-1': ['woman5', -176, 0.24], 'host-2': ['oldwoman', 178, 0.26], 'host-3': ['man3', 100, 0.42] };

const sea = (more) => ({ is: 'jonah-nineveh/wave-1', behind: true, sharp: 0.7, ...more });

export const cast = {
  quay: { is: 'jonah-nineveh/quay', behind: true, sharp: 0.7 }, crete: { behind: true, sharp: 0.5, travels: 60 }, malta: { behind: true, sharp: 0.5, travels: 30 }, ship: { sharp: 0.9 },
  'wave-1': sea({ over: 1 }), 'wave-2': { like: 'wave-1', limbs: true, over: 2, behind: true, sharp: 0.7 }, 'wave-3': { like: 'wave-1', limbs: true, over: 3, behind: true, sharp: 0.7 }, billow: { is: 'storm-calmed/billow', over: 4, sharp: 0.8 },
  deck: { behind: true, over: 1, sharp: 0.7, travels: 30 }, rail: { behind: true, over: 0, sharp: 0.7, travels: 30 }, side: { behind: true, over: 1, sharp: 0.7, travels: 30 }, post: { behind: true, over: 2 }, ...Object.fromEntries(CUTS.map(([name], i) => [name, i ? { like: 'cut-1', over: 3, lit: true } : { over: 3, lit: true }])),
  ...Object.fromEntries(Object.entries(CREW).map(([name, [who]], i) => [name, { is: {
    stands: `${who}.stand`, sad: `${who}.sitsad`, sits: `${who}.sit`, glad: `${who}.raise`,
    ...(name === 'paul' && { walks: 'paulus.walk', talks: 'paulus.talk', folds: 'paulus.fold', kneels: 'paulus.kneel', holds: 'paulus.hold', looks: 'paulus.up', reaches: 'paulus.reach' }), ...(['julius', 'pilot', 'master'].includes(name) && { points: `${who}.point` }), ...(name !== 'paul' && { walks: `${who}.walk` }), ...(['seaman', 'pilot', 'mate'].includes(name) && { swims: `${who}.reach` }),
  }, over: 5 + (i % 3), shadow: 30 }])),
  boy: { is: { walks: 'servant2.walk', stands: 'servant2.stand', glad: 'servant2.raise', sits: 'servant2.sit', swims: 'servant2.reach' }, over: 6, shadow: 28 },
  tally: { over: 30, sharp: 1.3 }, warn: { over: 26 }, mild: { over: 26 }, 'gust-1': { is: 'pentecost/gust-1', over: 24, lit: true }, 'gust-2': { is: 'pentecost/gust-2', over: 24, lit: true },
  'cargo-1': { is: 'jonah-nineveh/cargo-1', over: 12 }, 'cargo-2': { is: 'jonah-nineveh/cargo-2', over: 12 }, 'cargo-3': { like: 'cargo-1', over: 12 }, 'cargo-4': { like: 'cargo-2', over: 12 }, splash: { is: 'jonah-nineveh/splash-1', over: 0 }, 'splash-2': { like: 'splash', limbs: true, over: 5 },
  angel: { is: { talks: 'angel.talk', shows: 'angel.point' }, over: 5, lit: true, sharp: 1.2 }, glow: { is: 'jesus-birth/glow', over: -1, lit: true, sharp: 0.5 }, vision: { over: 28, lit: true, sharp: 1.4 },
  loaf: { over: 20, sharp: 1.4 }, ...Object.fromEntries(C.map((_, i) => [`bit-${i + 1}`, i ? { like: 'bit-1', over: 22 } : { over: 22 }])), 'anchor-1': { over: -1 }, 'anchor-2': { like: 'anchor-1', over: -1 },
  'plank-1': { over: 9 }, 'plank-2': { over: 9 }, 'plank-3': { like: 'plank-1', over: 9 }, 'plank-4': { like: 'plank-2', over: 9 }, beach: { is: 'red-sea/beach', behind: true, over: 4, sharp: 0.7 },
  blaze: { is: 'campfire', over: 9, lit: true }, ...Object.fromEntries(STARS.map((_, i) => [`star-${i + 1}`, { ...(i ? { like: 'star-1' } : { is: 'joseph-sold/star-1' }), behind: true, lit: true, sharp: 0.8 }])), ...Object.fromEntries(Object.entries(ISLANDERS).map(([name, [who]]) => [name, { is: { gives: `${who}.give`, stands: `${who}.stand` }, over: 5, shadow: 30 }])),
};

export const first = {
  quay: { z: 0.3, y: 6 }, crete: { dx: -40, z: 1.6 }, malta: { dx: 150, z: 2.6 }, ship: { dx: 0, y: 6, z: 1 }, 'ship/torn': { show: 0 }, 'ship/heads-1': { show: 0 }, 'ship/heads-2': { show: 0 }, 'ship/fore': { show: 0 },
  'wave-1': { y: 0, z: 1.2, wide: LONG[0] }, 'wave-2': { y: 16, z: 0.94, wide: LONG[1] }, 'wave-3': { y: 10, z: 0.62, wide: LONG[2] }, billow: { x: -460, y: 30, z: 0.8, size: 1.1 },
  deck: { z: DECK }, rail: { z: DECK + 0.01 }, side: { z: DECK }, post: { dx: 0, z: DECK }, ...Object.fromEntries(CUTS.map(([name], i) => [name, { dx: -2, y: -528 + i * 19, z: DECK }])),
  ...Object.fromEntries(Object.entries(CREW).map(([name, [, dx, y]]) => [name, { dx, y, z: 0.31, pose: 'stands' }])), boy: { dx: -250, z: 0.2, pose: 'walks' },
  tally: { dx: 58, y: -184, z: 0.18, size: 0.1 }, ...Object.fromEntries(ROWS.flatMap((n) => [[`tally/row-${n}`, { show: 0 }], [`tally/gold-${n}`, { show: 0 }]])), 'tally/last': { show: 0 }, 'tally/one': { show: 0 },
  warn: { dx: -40, y: -128, z: 0.29, size: 0.1 }, mild: { dx: 92, y: -118, z: 0.29, size: 0.1 }, 'gust-1': { y: -330, z: 0.5 }, 'gust-2': { y: -250, z: 0.4 }, ...Object.fromEntries(LOAD.map(([name]) => [name, { z: 0.3, size: 0.9 }])), splash: { z: 0.5, size: 0.3 }, 'splash-2': { z: 0.6, size: 0.4 },
  angel: { dx: 56, y: 12, z: 0.305, face: -1, show: 0, pose: 'talks' }, glow: { dx: 56, y: -60, z: 0.325, size: 0.5, show: 0 }, vision: { dx: 8, y: -286, z: 0.28, size: 0.1 }, 'vision/land': { show: 0 }, 'vision/safe': { show: 0 },
  loaf: { dx: -72, y: -60, z: 0.29, size: 0.5 }, 'loaf/glow': { show: 0 }, ...Object.fromEntries(C.map((_, i) => [`bit-${i + 1}`, { z: 0.285 }])), 'anchor-1': { dx: -178, y: 80, z: 0.99 }, 'anchor-2': { dx: -120, y: 90, z: 0.99 },
  ...Object.fromEntries([1, 2, 3, 4].map((n) => [`plank-${n}`, { z: 0.6 }])), beach: { z: 0.17 }, blaze: { dx: 0, y: 30, z: 0.13, size: 1.1 }, ...Object.fromEntries(STARS.map(([x, y], i) => [`star-${i + 1}`, { x, y, z: 0.9, size: 0.1 }])), ...Object.fromEntries(Object.entries(ISLANDERS).map(([name, [, dx, z]]) => [name, { dx: dx * 2, z, face: dx < 0 ? 1 : -1, pose: 'gives' }])),
  world: { far: 0, bare: 1 }, air: {}, sky: { is: 'morning' },
};

const hop = (name, when, high = 14, ground = 0) => [[name, when, 0.15, { y: ground - high }, 'out'], [name, when + 0.15, 0.15, { y: ground }, 'fall']];
const put = (name, when, to) => [name, when, 0, { x: 0, dx: 0, y: 0, size: 1, face: 1, turn: 0, jumps: 0, show: 1, ...to }];
const bubble = (name, from, to, size = 0.94) => [[name, from, 0, { up: 1 }], [name, from, 0.4, { size }, 'pop'], [name, to, 0.2, { size: 0.1 }], [name, to + 0.2, 0, { up: 0 }]];
/** Everyone in his place on the deck. */
const onDeck = (when, pose) => C.map((name) => put(name, when, { up: 1, dx: CREW[name][1], y: CREW[name][2], z: 0.31, pose: typeof pose === 'function' ? pose(name) : pose }));
/** Over the side, in an arc, and into the sea behind. */
const over = (name, who, when, pose = 'glad') => [
  [who, when - 0.2, 0, { pose }], put(name, when - 0.2, { up: 1, dx: CREW[who][1], y: CREW[who][2] - 140, z: 0.3, size: 0.9 }), [name, when, 0.9, { dx: CREW[who][1] + 40, z: 0.56, turn: 260 }, 'even'], [name, when, 0.4, { y: -330 }, 'out'], [name, when + 0.4, 0.5, { y: -20 }, 'fall'], [name, when + 0.9, 0, { up: 0 }],
  put('splash', when + 0.85, { up: 1, dx: CREW[who][1] + 44, y: -10, z: 0.57, size: 0.2 }), ['splash', when + 0.86, 0.5, { size: 0.55 }, 'out'], ['splash', when + 1.05, 0.35, { show: 0 }], [who, when + 0.5, 0, { pose: 'stands' }],
];

export const beats = [
  // Everyone who goes aboard is a mark on the tablet.
  { verse: '44.27.6', lasts: 6.8, cues: [
    ['ship', 0, 0, { up: 1 }], [WAVES.join(' '), 0, 0.5, { up: 1 }], ['quay', 0.1, 0.5, { up: 1 }], put('julius', 0.3, { dx: 124, z: 0.22, pose: 'stands' }), ['julius', 0.4, 0.35, { up: 1 }, 'pop'], ['tally', 0.8, 0, { up: 1 }], ['tally', 0.8, 0.45, { size: 0.78 }, 'pop'], ['julius', 1, 0, { pose: 'points', face: -1 }],
    ...['seaman', 'mate', 'pilot', 'master', 'guard', 'paul', 'luke', 'friend', 'boy'].flatMap((name, i) => { const when = 0.7 + i * 0.5; return [put(name, when, { up: 1, dx: -250, z: 0.2, pose: 'walks' }), [name, when, 1.5, { dx: -26, z: 0.5 }, 'even'], [name, when + 1.4, 0.15, { show: 0 }], [name, when + 1.6, 0, { up: 0 }]]; }),
    ...ROWS.map((n) => [`tally/row-${n}`, 1.2 + n * 0.34, 0.2, { show: 1 }]), ['tally/last', 5.9, 0.15, { show: 1 }], ['ship/heads-1', 2.6, 0.3, { show: 1 }], ['ship/heads-2', 4.4, 0.3, { show: 1 }], ['ship', 2, 4, { y: 16 }], ['tally', 6.3, 0.3, { size: 0.1 }], ['tally', 6.6, 0, { up: 0 }],
  ] },
  // «Men, I see that this voyage will bring disaster.»
  { verse: '44.27.10', lasts: 6.8, cues: [
    ['quay ship boy', 0, 0.3, { up: 0 }], ['julius', 0, 0.2, { up: 0 }], ['sky', 0, 0.8, 'day'], ['wave-1', 0, 0, { z: 0.9, y: 10 }], ['wave-2', 0, 0, { z: 0.66, y: 14 }], ['wave-3', 0, 0, { z: 0.06, y: 100 }], ['crete', 0.1, 0.5, { up: 1 }], ['crete', 0.2, 6.4, { dx: -260 }, 'even'], [VIEW, 0.3, 0.4, { up: 1 }],
    ...['paul', 'julius', 'master', 'pilot'].flatMap((name) => [put(name, 0.4, { up: 0, dx: CREW[name][1], y: CREW[name][2], z: 0.31, pose: 'stands' }), [name, 0.5, 0.35, { up: 1 }, 'pop']]), ['paul', 1, 0, { pose: 'talks' }], ...bubble('warn', 1.1, 3.1), ...[2.1, 2.3, 2.5].map((when, i) => ['master/head', when, 0.14, { turn: i % 2 ? 10 : -10 }]), ['master/head', 2.7, 0.14, { turn: 0 }],
    ['pilot', 3.3, 0, { pose: 'points' }], ...bubble('mild', 3.4, 5.4), ['air', 3.4, 1, { birds: 0.6 }], ['paul', 3.6, 0, { pose: 'folds' }], ['julius', 4.6, 0, { pose: 'points' }], ['julius', 5, 0.9, { dx: 26, y: 60 }, 'even'], ['master', 5.4, 0, { pose: 'glad' }], ...hop('master', 5.4, 12, 30),
  ] },
  // A violent wind came down from the island.
  { verse: '44.27.14', lasts: 7.4, cues: [
    [`${VIEW} paul julius master pilot`, 0, 0.3, { up: 0 }], ['air', 0, 0.3, { birds: 0 }], ['wave-1', 0, 0, { z: 1.2, y: 0 }], ['wave-2', 0, 0, { z: 0.94, y: 16 }], ['wave-3', 0, 0, { z: 0.62, y: 10 }], ['ship', 0, 0, { dx: -70, y: 12, z: 1 }], ['ship', 0.1, 0.3, { up: 1 }], ['crete', 0, 0, { dx: 120 }],
    ['ship', 0.3, 1.4, { dx: -30 }, 'even'], ['sky', 1.2, 0.9, 'storm'], ['world', 1.4, 1, { night: 0.14 }], ['gust-1', 1.1, 0, { up: 1, x: -560 }], ['gust-1', 1.1, 1.1, { x: 560 }, 'even'], ['gust-2', 1.6, 0, { up: 1, x: -560 }], ['gust-2', 1.6, 1, { x: 580 }, 'even'], ['air', 1.6, 1, { rain: 1 }],
    ['ship/sail', 2, 0.12, { show: 0 }], ['ship/torn', 2, 0.12, { show: 1 }], ...thump(2, 8), ['wave-1', 1.8, 1.6, { y: -56 }], ['wave-2', 1.8, 1.6, { y: -20 }], ['wave-3', 1.8, 1.6, { y: -34 }], ['ship', 2, 1.4, { y: -26 }], ['crete', 2, 2.4, { dx: -300, show: 0 }], ['crete', 4.4, 0, { up: 0 }], ['gust-1', 3, 0, { x: -580, y: -240 }], ['gust-1', 3, 1, { x: 580 }, 'even'], ['gust-2', 4.4, 0, { x: -580, y: -340 }], ['gust-2', 4.4, 1, { x: 580 }, 'even'],
    ['billow', 3.4, 0, { up: 1 }], ['billow', 3.4, 2.6, { x: 500 }, 'even'], ['billow', 3.4, 1, { y: -30 }], ['billow', 4.8, 1, { y: 60 }], ['billow', 6, 0, { up: 0 }], ['ship', 3.6, 3.4, { dx: 40, size: 0.86 }],
  ] },
  // For many days neither sun nor stars.
  { verse: '44.27.20', lasts: 9.4, cues: [
    ['ship gust-1 gust-2', 0, 0.3, { up: 0 }], ['wave-1', 0, 0, { z: 0.9, y: -44 }], ['wave-2', 0, 0, { z: 0.66, y: -30 }], ['wave-3', 0, 0, { z: 0.06, y: 86 }], [VIEW, 0.1, 0.3, { up: 1 }], ['post', 0.1, 0.3, { up: 1 }], ...onDeck(0.2, 'stands'),
    ...LOAD.flatMap(([name, who, when]) => over(name, who, when)), ...CUTS.flatMap(([name, when]) => [[name, when, 0, { up: 1, size: 2 }], [name, when, 0.2, { size: 1 }, 'fall']]), ...[1.4, 2.6, 3.8, 5, 6.2, 7.4].map((when, i) => ['sky', when, 0.7, i % 2 ? 'storm' : 'deep']),
    ...['mate', 'guard', 'seaman', 'master', 'luke', 'friend', 'pilot', 'julius', 'paul'].map((name, i) => [name, 4 + i * 0.42, 0, { pose: 'sad' }]), ['world', 4, 3, { night: 0.26 }],
  ] },
  // «Do not be afraid, Paul. God has given you all who sail with you.»
  { verse: '44.27.24', lasts: 8.8, cues: [
    ['sky', 0.2, 0.8, 'deep'], ['air', 0, 1, { rain: 0.35 }], ...Object.entries(ROOM).map(([name, dx]) => [name, 0.1, 0.9, { dx }]), ['angel glow', 1, 0, { up: 1 }], ['angel', 1, 1, { show: 1 }], ['glow', 1, 1.2, { show: 0.8, size: 0.8 }], ['paul', 1.9, 0, { pose: 'kneels' }], ['world', 1.6, 0, { at: 'post', up: 120 }], ['world', 1.7, 1.6, { zoom: 1.14 }],
    // The ship is lost, and none of them.
    ['vision', 2.5, 0, { up: 1 }], ['vision', 2.5, 0.6, { size: 1 }, 'pop'], ['angel', 2.6, 0, { pose: 'shows' }], ['vision/half-l', 4.3, 1, { x: -16, y: 12, turn: -30 }], ['vision/half-r', 4.3, 1, { x: 16, y: 14, turn: 34 }], ['vision/sail', 4.3, 0.9, { turn: 74, y: 14 }], ['vision/half-l vision/half-r vision/sail', 5.2, 0.6, { show: 0 }], ['vision/land', 4.9, 0.6, { show: 1 }], ['vision/souls', 4.4, 1, { y: 34, wide: 1.2 }], ['vision/souls', 5.2, 0.6, { show: 0 }], ['vision/safe', 5.1, 0.6, { show: 1 }], ['vision/safe', 5.8, 0.2, { size: 1.08 }, 'out'], ['vision/safe', 6, 0.4, { size: 1 }],
    ['paul', 6.4, 0, { pose: 'glad' }], ...hop('paul', 6.4, 12, 40), ['vision', 7.2, 0.35, { size: 0.1, dx: -72, y: -90 }], ['vision', 7.55, 0, { up: 0 }], ['angel', 7.4, 0.9, { show: 0 }], ['glow', 7.4, 0.9, { show: 0 }],
  ] },
  // He took bread, gave thanks to God before them all, broke it, and began to eat.
  { verse: '44.27.35', lasts: 9, cues: [
    ['angel glow', 0, 0, { up: 0 }], ['world', 0, 0.8, { zoom: 1 }], ...Object.keys(ROOM).map((name) => [name, 0, 0.9, { dx: CREW[name][1] }]), ['paul', 0.3, 0, { pose: 'holds' }], ['loaf', 0.4, 0, { up: 1 }], ['loaf', 0.4, 0.3, { size: 0.7 }, 'pop'], ['paul', 1.3, 0, { pose: 'glad' }], ['loaf', 1.3, 0.6, { y: -158, size: 1 }], ['loaf/glow', 1.5, 0.8, { show: 1 }], ['world', 1.5, 1.4, { night: 0.1 }], ['sky', 2, 2.4, 'fog'], ['air', 1, 1.4, { rain: 0 }],
    ['loaf/l', 2.8, 0.3, { x: -16, turn: -16 }], ['loaf/r', 2.8, 0.3, { x: 16, turn: 16 }], ...thump(2.8, 2),
    ...C.flatMap((name, i) => { if (!i) return []; const [, dx, y] = CREW[name]; const when = 3.2 + i * 0.2; const bit = `bit-${i + 1}`; return [put(bit, when, { up: 1, dx: -72, y: -150, z: 0.285, size: 1.3 }), [bit, when, 0.7, { dx, turn: 300 }, 'even'], [bit, when, 0.3, { y: -226 }, 'out'], [bit, when + 0.3, 0.4, { y: y - 74 }, 'fall'], [name, when + 0.65, 0, { pose: 'sits' }], [`${name}/head`, when + 0.65, 0.25, { turn: 0, y: -3 }], [bit, when + 1.3, 0.4, { size: 0.1, y: y - 92 }], [bit, when + 1.7, 0, { up: 0 }]]; }),
    ['loaf', 5.4, 0.4, { size: 0.1, y: -90 }], ['loaf', 5.8, 0, { up: 0 }], ...C.filter((name) => name !== 'paul').flatMap((name, i) => [[name, 6 + i * 0.09, 0, { pose: 'stands' }], ...hop(name, 6 + i * 0.09, 14, CREW[name][2])]), ['paul', 5.6, 0, { pose: 'stands' }], ...over('cargo-2', 'mate', 7).map(([it, ...cue]) => [it, ...cue]), ...over('cargo-4', 'seaman', 7.5),
  ] },
  // The bow stuck fast, and the stern was broken up by the waves.
  { verse: '44.27.41', lasts: 8.8, cues: [
    [`${VIEW} ${ALL} ${CUTS.map(([name]) => name).join(' ')}`, 0, 0.3, { up: 0 }], ['world', 0, 0.8, { night: 0 }], ['wave-1', 0, 0, { z: 1.2, y: -16 }], ['wave-2', 0, 0, { z: 0.94, y: 6 }], ['wave-3', 0, 0, { z: 0.62, y: 0 }], ['malta', 0.1, 0.6, { up: 1 }], ['malta', 0.4, 4.2, { z: 1.5 }], ['anchor-1 anchor-2', 0.2, 0, { up: 1 }],
    put('ship', 0.1, { dx: -130, y: 4, z: 1 }), ['ship', 0.2, 0.3, { up: 1 }], ['anchor-1', 1.3, 0.6, { y: 300 }, 'fall'], ['anchor-2', 1.6, 0.6, { y: 300 }, 'fall'], ['anchor-1 anchor-2', 2.3, 0, { up: 0 }], ['ship/fore', 1.9, 0.4, { show: 1 }], ['ship', 2.2, 2.4, { dx: 24 }, 'fall'],
    // Aground.
    ['ship', 4.6, 0.2, { turn: -9, y: -4 }, 'out'], ['ship', 4.8, 0.5, { turn: -5 }], ...thump(4.6, 9), ['ship/mast ship/torn', 4.6, 0.3, { turn: 7 }], ['ship/torn', 4.6, 0.3, { x: 34, y: 2 }], ['billow', 5, 0, { up: 1, x: -400, y: 30, z: 0.97 }], ['billow', 5, 1.1, { x: -190, y: -20 }, 'even'], ['billow', 6.1, 0.6, { y: 110, show: 0 }], ...thump(6, 8),
    ['ship/stern', 6, 0.9, { turn: -26, x: -34, y: 34 }, 'fall'], ['ship/oars', 6, 0.5, { y: 90, show: 0 }, 'fall'], ['ship/heads-1 ship/heads-2', 6, 0.3, { show: 0 }], ['ship/mast ship/torn', 6.5, 1, { turn: 54 }, 'fall'], ['ship/mast', 6.5, 1, { y: 24 }, 'fall'], ['ship/torn', 6.5, 1, { x: 228, y: 140 }, 'fall'], ['splash-2', 6, 0, { up: 1, dx: -120, y: -10, z: 0.96, size: 0.5 }], ['splash-2', 6.01, 0.6, { size: 1.1 }, 'out'], ['splash-2', 6.3, 0.5, { show: 0 }],
    ...[1, 2, 3, 4].flatMap((n) => [put(`plank-${n}`, 6.05, { up: 1, dx: -60, y: -60, z: 0.95, size: 0.8 }), [`plank-${n}`, 6.05, 1, { dx: [-170, 10, 120, -90][n - 1], turn: [340, -350, 372, -356][n - 1], y: 10 }, 'even'], [`plank-${n}`, 6.05, 0.4, { y: -240 - n * 20 }, 'out'], [`plank-${n}`, 6.45, 0.6, { y: 0 }, 'fall']]), ['ship/fore', 7.4, 0.6, { turn: 30 }],
  ] },
  // And so it was that all of them came safe to land.
  { verse: '44.27.44', lasts: 10.4, cues: [
    ['malta billow splash-2', 0, 0.3, { up: 0 }], [[1, 2, 3, 4].map((n) => `plank-${n}`).join(' '), 0, 0, { up: 0 }], ['beach', 0.1, 0.5, { up: 1 }], ['wave-1', 0, 0, { z: 1.1, y: 0 }], ['wave-2', 0, 0, { z: 0.66, y: 6 }], ['wave-3', 0, 0, { z: 0.4, y: 14 }], ['ship', 0.1, 0.8, { dx: 40, y: 44, z: 1.5 }],
    ['tally', 0.8, 0, { up: 1, dx: 0, y: -286, z: 0.2 }], ['tally', 0.8, 0.45, { size: 0.92 }, 'pop'],
    ...LANDS.flatMap(([name, when, plank, from]) => {
      const to = CREW[name][3];
      return [
        put(name, when, { up: 1, dx: from, y: 84, z: 0.7, pose: plank ? 'sits' : 'swims', face: to > from ? 1 : -1 }), [name, when, 1.3, { dx: (from + to) / 2, y: 96, z: 0.44 }, 'even'], [name, when + 1.3, 0.7, { dx: to, y: 30, z: 0.15 }, 'even'], [name, when + 1.4, 0, { pose: 'stands' }], ...hop(name, when + 2, 14, 30),
        ...(plank ? [put(plank, when, { up: 1, dx: from, y: 74, z: 0.695, size: 0.9 }), [plank, when, 1.3, { dx: (from + to) / 2, y: 80, z: 0.435 }, 'even'], [plank, when + 1.3, 0.5, { y: 120, show: 0 }], [plank, when + 1.8, 0, { up: 0 }]] : []),
      ];
    }),
    put('julius', 0.6, { up: 1, dx: 104, y: 44, z: 0.13, pose: 'points', face: -1 }), ...ROWS.map((n) => [`tally/gold-${n}`, 1.6 + n * 0.46, 0.25, { show: 1 }]),
    // One is still out there.
    put('boy', 7, { up: 1, dx: 110, y: 84, z: 0.7, pose: 'swims', face: -1 }), ['paul', 7.4, 0, { pose: 'reaches' }], ['paul', 7.4, 0.8, { dx: -34, z: 0.42, y: 62 }, 'even'], ['boy', 7, 1.3, { dx: 58, z: 0.43, y: 88 }, 'even'], ['paul', 8.3, 0.8, { dx: -28, z: 0.14, y: 30 }, 'even'], ['boy', 8.3, 0.8, { dx: 36, z: 0.14, y: 30 }, 'even'], ['paul boy', 8.9, 0, { pose: 'stands' }], ['boy', 8.3, 0, { face: 1 }],
    ['tally/one', 9, 0, { size: 3.4 }], ['tally/one', 9, 0.1, { show: 1 }], ['tally/one', 9, 0.4, { size: 1 }, 'fall'], ...thump(9.35, 3), ['sky', 8.8, 1.4, 'gold'], [`${C.filter((name) => name !== 'julius').join(' ')} boy julius`, 9.4, 0, { pose: 'glad', jumps: 10 }],
  ] },
  // They lit a fire and took us all in, for it had begun to rain, and it was cold.
  { verse: '44.28.2', lasts: 7.4, cues: [
    [`${ALL} boy`, 0, 0, { jumps: 0 }], ['tally', 0.2, 0.3, { size: 0.1 }], ['tally', 0.5, 0, { up: 0 }], ['ship', 0, 0.8, { show: 0 }], ['sky', 0.1, 1, 'evening'], ['world', 0.1, 1, { night: 0.2 }], ['air', 0.2, 0.8, { rain: 0.5 }], ['blaze', 0.9, 0, { up: 1, size: 0.1 }], ['blaze', 0.9, 0.6, { size: 1.15 }, 'pop'], put('glow', 0.9, { up: 1, dx: 0, y: -20, z: 0.37, size: 0.3, show: 0 }), ['glow', 0.9, 1, { size: 1.1, show: 0.5 }],
    ...Object.entries(ISLANDERS).flatMap(([name, [, dx]], i) => [[name, 0.3 + i * 0.2, 0, { up: 1 }], [name, 0.3 + i * 0.2, 1.1, { dx }, 'even'], [name, 2.6, 0, { pose: 'stands' }]]),
    ...[['luke', -148, 0.2], ['mate', -232, 0.24], ['guard', 226, 0.22], ['pilot', -96, 0.24], ['seaman', 66, 0.24], ['master', 128, 0.2], ['boy', -44, 0.27], ['friend', 20, 0.28]].map(([name, dx, z], i) => [name, 1.2 + i * 0.1, 0, { pose: 'sits', dx, z, y: 20, face: dx < 0 ? 1 : -1 }]), ['julius', 1.1, 0.7, { dx: -112, z: 0.42, y: 10 }], ['julius', 1.1, 0, { pose: 'stands', face: 1 }], ['paul', 1, 0, { pose: 'stands' }], ['paul', 1, 0.6, { dx: -196, z: 0.3, y: 10 }], ['paul', 1.6, 0.8, { dx: -30, z: 0.33 }],
    // And there they are again.
    ['air', 2.4, 0.8, { rain: 0 }], ['sky', 2.8, 1.4, 'starry'], ['world', 2.8, 1.4, { night: 0.08 }], ['glow', 2.8, 1, { show: 0.3 }], ...STARS.flatMap(([, , size], i) => [[`star-${i + 1}`, 3.7 + i * 0.17, 0, { up: 1 }], [`star-${i + 1}`, 3.7 + i * 0.17, 0.4, { size }, 'pop']]), ['paul', 4.2, 0, { pose: 'looks' }], ['world', 3.4, 3.6, { zoom: 1.05 }], ['world', 3.4, 0, { at: 'blaze', up: 120 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
/** How hard it blows, from 0 to 1, by what happens. */
const RAGE = { [ABOARD]: 0.1, [WARNS]: 0.2, [STORM]: 1, [DAYS]: 0.9, [ANGEL]: 0.6, [BREAD]: 0.45, [AGROUND]: 0.5, [ASHORE]: 0.3, [FIRE]: 0.12 };

/** One who swims leans the way he goes, and rises with every stroke. */
const stroke = (who, time, from) => { who.turn += who.face * (26 + 12 * swing(time, 5, from)); who.y -= 7 * swing(time, 5, from + 1); };

export function moves({ time, beat, since, of }) {
  const rage = beat === STORM ? Math.min(1, 0.15 + Math.max(0, since - 1.2) * 0.5) : RAGE[beat];
  WAVES.forEach((name, i) => {
    const one = 90 * LONG[i];
    of(name).dx = (((time * (26 + 60 * rage) * (i % 2 ? 1 : -1)) % one) + one) % one - one / 2;
    of(name).y += (5 + 17 * rage) * swing(time, 1.7, 0.9 + i * 1.7);
  });
  const ship = of('ship');
  const fast = beat > AGROUND || (beat === AGROUND && since > 4.6);
  if (!fast) {
    ship.y += (3 + 22 * rage) * swing(time, 1.7, 2.3);
    ship.turn += (1 + 9 * rage) * swing(time, 1.35, 0.6);
  }
  of('ship/torn').wide = 1 + 0.06 * swing(time, 9);
  of('ship/sail').wide = 1 + 0.02 * swing(time, 2);
  if (beat === ABOARD) for (const name of ['anchor-1', 'anchor-2']) of(name).show = 0;
  // The deck goes with the sea, and those who are on it with the deck.
  if (beat === WARNS || (beat >= DAYS && beat <= BREAD)) {
    const roll = 3.4 * rage * swing(time, 1.35);
    const lean = Math.tan((roll * Math.PI) / 180);
    for (const name of VIEW.split(' ')) of(name).turn += roll;
    CUTS.forEach(([name], i) => { const it = of(name); it.dx -= lean * (it.y - 0); it.turn += roll + (i % 2 ? 4 : -4); });
    for (const name of [...C, 'angel', 'loaf']) {
      const it = of(name);
      it.y += it.dx * lean;
      it.turn += roll * 0.8;
    }
  }
  for (const name of ['warn', 'mild']) of(name).y += 2.2 * swing(time, 1.8, name.length);
  if (beat === ANGEL) {
    of('vision').y += 4 * swing(time, 1.6);
    of('vision/souls').size *= 1 + 0.02 * swing(time, 5);
    if (since < 4.3) for (const part of ['half-l', 'half-r', 'sail', 'souls']) of(`vision/${part}`).y += 2 * swing(time, 2.4);
  }
  if (beat === ASHORE) {
    for (const [name, when, plank] of LANDS) if (since > when && since < when + 1.4) {
      if (plank) { of(name).turn += 6 * swing(time, 4, when); of(plank).turn += 5 * swing(time, 4, when); }
      else stroke(of(name), time, when);
    }
    if (since > 7 && since < 8.3) stroke(of('boy'), time, 0);
    if (since > 7.1 && since < 9) of('tally/last').size *= 1.7 + 0.4 * swing(time, 6);
  }
  if (beat === FIRE) {
    of('glow').size *= 1 + 0.03 * swing(time, 7);
    STARS.forEach((_, i) => { of(`star-${i + 1}`).size *= 1 + 0.12 * swing(time, 2.2 + (i % 5) * 0.3, i); });
  }
}
