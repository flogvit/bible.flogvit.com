// The wise men, Matthew 2:1–12, as it is told at its stop on the walk (docs/claude/vandring.md).
// They knew every star there was, and there was one more. Herod says that he too will come and
// bow down, and his shadow does something else. How many they were is not said, so here they are four.

const [EAST, WAY, HALL, SECRET, STAR, HOUSE, HOME] = [0, 1, 2, 3, 4, 5, 6];
const MEN = { m1: 'persian', m2: 'persian2', m3: 'merchant', m4: 'vismennene' };
const all = 'm1 m2 m3 m4';
/** Those who ride: [camel, rider, where it goes]. */
const RIDES = [['camel-1', 'rider-1', -36], ['camel-2', 'rider-2', -306], ['camel-3', 'rider-3', 236]];
/** The country they come through, and when: [drawing, from, for how long]. */
const LAND = [['pass-1', 0, 4.2], ['pass-2', 1.9, 4.6], ['pass-3', 3.6, 6.4]];
/** Where they are when they kneel, and what each has brought. */
const GIFTS = { gold: [-78, 'm1', -132], incense: [-22, 'm2', -84], myrrh: [94, 'm3', 142] };

export const cast = {
  roof: { behind: true, lit: 'lights', sharp: 0.8 }, signs: { over: 0 }, chart: { over: 6, sharp: 1.2 }, star: { is: 'jesus-birth/star', over: 3 },
  ...Object.fromEntries(Object.entries(MEN).map(([name, who], i) => [name, { is: { stands: `${who}.stand`, looks: `${who}.up`, points: `${who}.point`, walks: `${who}.walk`, bows: `${who}.bow`, kneels: `${who}.kneelgive`, ...(name === 'm4' && { reads: `${who}.read+openscroll` }), ...(i < 3 && { sleeps: `${who}.sleep` }) }, over: 3 + i, shadow: 30 }])),
  'camel-1': { is: 'joseph-sold/camel-1', over: 1, shadow: 80 }, 'camel-2': { like: 'camel-1', limbs: true, over: 1, shadow: 80 }, 'camel-3': { like: 'camel-1', limbs: true, over: 1, shadow: 80 },
  'rider-1': { is: 'persian.ride', limbs: false, over: 2 }, 'rider-2': { is: 'persian2.ride', limbs: false, over: 2 }, 'rider-3': { is: 'merchant.ride', limbs: false, over: 2 }, guide: { is: 'vismennene.walk+staff', over: 5, shadow: 30 },
  'pass-1': { behind: true, sharp: 0.6 }, 'pass-2': { behind: true, sharp: 0.6 }, 'pass-3': { behind: true, sharp: 0.6 },
  hall: { behind: true, sharp: 0.8 }, 'drape-l': { behind: true, sharp: 0.6 }, 'drape-r': { behind: true, sharp: 0.6 }, shade: { over: 1, sharp: 0.6 }, pool: { over: 0, sharp: 0.5 }, lamp: { over: 5 },
  herod: { is: { sits: 'herodes-den-store.throne', starts: 'herodes-den-store.raise', stands: 'herodes-den-store.stand', talks: 'herodes-den-store.talk', folds: 'herodes-den-store.fold', waits: 'herodes-den-store.back' }, over: 4, shadow: 34 },
  'scribe-1': { is: { reads: 'scribe.read+openscroll', points: 'scribe.point', stands: 'scribe.stand' }, over: 5, shadow: 30 }, 'scribe-2': { is: { reads: 'priest.read+openscroll', stands: 'priest.talk' }, over: 3, shadow: 30 },
  asks: { over: 9 }, answer: { over: 9 }, dream: { over: 9 },
  hills: { is: 'joseph-sold/hills', behind: true, sharp: 0.6, travels: 30 }, bethlehem: { behind: true, lit: 'lamp', sharp: 1.6 }, train: { over: 2, sharp: 1.2 },
  house: { behind: true, lit: 'room' }, front: { behind: true, lit: 'light', over: 8 }, mary: { is: 'maria-jesu-mor.sit+lightchild', over: 2, sharp: 1.3 }, glow: { is: 'jesus-birth/glow', over: 1, sharp: 0.6 },
  gold: { over: 9 }, incense: { over: 9 }, myrrh: { over: 9 }, frame: { over: 0, sharp: 0.8 },
};

export const first = {
  roof: { z: 0.5 }, 'roof/lights': { show: 0.9 }, signs: { z: 0.9 }, 'signs/lines': { show: 0 }, chart: { dx: 60, y: -70, z: 0.2, size: 0.1 }, 'chart/new': { size: 0.05, show: 0 }, star: { dx: 10, y: -500, z: 1, size: 0.05 },
  m1: { dx: -66, z: 0.32, pose: 'stands' }, m2: { dx: -132, z: 0.38, pose: 'stands' }, m3: { dx: 146, z: 0.36, pose: 'stands' }, m4: { dx: 62, z: 0.3, pose: 'reads' },
  ...Object.fromEntries(RIDES.flatMap(([camel, rider, dx]) => [[camel, { dx, z: 0.34, size: 0.86 }], [`${camel}/load`, { show: 0 }], [rider, { dx: dx - 8, y: -132, z: 0.34, size: 0.86 }]])), guide: { dx: 118, z: 0.26 },
  'pass-1': { x: 1160, z: 0.72, size: 1.1 }, 'pass-2': { x: 1160, z: 0.62 }, 'pass-3': { x: 1160, z: 1.2, size: 1.15 },
  hall: { z: 0.56 }, 'hall/heads': { y: 50 }, 'drape-l': { x: -236, z: 0.42 }, 'drape-r': { x: 236, z: 0.42 }, shade: { dx: 96, z: 0.41, show: 0 }, 'shade/arm': { turn: -148 }, pool: { dx: 40, z: 0.415, show: 0 }, lamp: { dx: -6, z: 0.16 },
  herod: { dx: 92, z: 0.34, pose: 'sits' }, 'scribe-1': { x: 420, z: 0.26, face: -1, pose: 'reads' }, 'scribe-2': { x: 470, z: 0.36, face: -1, pose: 'reads' }, asks: { dx: -46, y: -168, z: 0.3, size: 0.1 }, answer: { dx: 92, y: -176, z: 0.24, size: 0.1 },
  hills: { z: 1.3 }, bethlehem: { dx: 104, y: -52, z: 1.2, size: 0.9 }, 'bethlehem/lamp': { show: 0 }, train: { dx: 30, y: -66, z: 1.2, size: 0.42 },
  house: { dx: 8, z: 0.44, size: 1.12 }, front: { dx: 8, z: 0.44, size: 1.12 }, mary: { dx: 40, z: 0.43, size: 0.94 }, glow: { dx: 40, y: -62, z: 0.43, size: 0.3, show: 0 },
  ...Object.fromEntries(Object.entries(GIFTS).map(([name, [dx]]) => [name, { dx, z: 0.3, size: 0.1 }])), 'incense/smoke': { show: 0 }, 'gold/shine': { show: 0 },
  dream: { dx: 0, y: -84, z: 0.24, size: 0.1 }, 'dream/new': { show: 0 }, 'dream/light': { size: 0.05, show: 0 }, frame: { z: 0.1 },
  world: { far: 0, bare: 1, night: 0.1 }, air: {}, sky: { is: 'starry' },
};

export const beats = [
  // There was one more than on the chart.
  { verse: '40.2.2', lasts: 7.6, cues: [
    ['roof', 0, 0.6, { up: 1 }], ['signs', 0.2, 0.6, { up: 1 }], ['m4 m1 m2 m3', 0.4, 0.4, { up: 1 }, 'pop', 0.12], ['m1', 1, 0, { pose: 'points' }], ['signs/lines', 1.1, 1, { show: 1 }], ['world', 0, 0, { at: 'm1', up: 190 }],
    ['chart', 1.5, 0, { up: 1 }], ['chart', 1.5, 0.45, { size: 0.62 }, 'pop'],
    ['star', 3, 0, { up: 1 }], ['star', 3, 1.5, { size: 0.92 }, 'pop'], ['m1', 3.7, 0, { pose: 'looks' }], ['m1', 3.7, 0.16, { y: -16 }, 'out'], ['m1', 3.86, 0.16, { y: 0 }, 'fall'], ['m2 m3', 4, 0, { pose: 'looks' }, 'smooth', 0.25], ['m2 m3', 4, 0.14, { y: -10 }, 'out', 0.25], ['m2 m3', 4.14, 0.14, { y: 0 }, 'fall', 0.25],
    ['m4', 4.7, 0, { pose: 'stands' }], ['chart/new', 5, 0, { show: 1 }], ['chart/new', 5, 0.4, { size: 1 }, 'pop'], ['signs/lines', 4.4, 0.8, { show: 0.25 }], ['m4', 5.6, 0, { pose: 'looks' }], ['chart', 6.2, 0.3, { size: 0.1, up: 0 }],
  ] },
  // They came from the East.
  { verse: '40.2.1', lasts: 9, cues: [
    [`roof ${all} signs chart`, 0, 0.3, { up: 0 }], ['camel-1 camel-2 camel-3 rider-1 rider-2 rider-3 guide', 0.2, 0.4, { up: 1 }], ['star', 0, 0.8, { dx: 150, y: -470, size: 0.6 }],
    ...LAND.flatMap(([name, at, over]) => [[name, at, 0, { up: 1 }], [name, at, over, { x: -1160 }, 'even']]),
    // Days, and nights.
    ...[['morning', 1.5], ['starry', 3.2], ['day', 5], ['starry', 6.8]].flatMap(([sky, at], i) => [['sky', at, 0.7, sky], ['star', at, 0.6, { show: i % 2 }]]),
  ] },
  // King Herod was troubled, and all Jerusalem with him.
  { verse: '40.2.3', lasts: 9.2, cues: [
    ['camel-1 camel-2 camel-3 rider-1 rider-2 rider-3 guide star pass-3', 0, 0.3, { up: 0 }], ['sky', 0, 0.6, 'day'], ['world', 0, 0.4, { night: 0 }], ['hall drape-l drape-r', 0.1, 0.5, { up: 1 }], ['herod', 0.3, 0.4, { up: 1 }, 'pop'], ['hall/heads', 0.5, 0.6, { y: 0 }, 'pop'],
    ...Object.keys(MEN).flatMap((name, i) => [[name, 0.3, 0, { up: 1, x: -60, dx: -300 - i * 44, y: 0, z: [0.26, 0.38, 0.3, 0.42][i], pose: 'walks' }], [name, 0.3, 1.3, { x: 0, dx: [-34, -78, -124, -166][i] }, 'even'], [name, 1.6, 0, { pose: 'stands' }]]),
    ['asks', 1.9, 0, { up: 1 }], ['asks', 1.9, 0.4, { size: 0.9 }, 'pop'], ['m1', 1.9, 0, { pose: 'points' }], ['world', 0, 0, { at: 'herod', up: 90 }],
    ['herod', 3, 0, { pose: 'starts' }], ['herod', 3, 0.18, { y: -22 }, 'out'], ['herod', 3.18, 0.18, { y: 0 }, 'fall'], ['world', 2.9, 0.4, { zoom: 1.2 }], ['hall/heads', 3.2, 0.2, { y: -14 }, 'out'], ['hall/heads', 3.4, 0.2, { y: 0 }, 'fall'], ['hall/heads', 3.8, 0.2, { y: -10 }, 'out'], ['hall/heads', 4, 0.2, { y: 0 }, 'fall'], ['world', 4.1, 0.5, { zoom: 1 }],
    ['asks', 4.2, 0.25, { size: 0.1, up: 0 }], ['m1', 4.2, 0, { pose: 'stands' }], ['herod', 4.2, 0, { pose: 'talks' }], ['scribe-1 scribe-2', 4.2, 0, { up: 1 }], ['scribe-1', 4.2, 1, { x: 0, dx: 140 }, 'even'], ['scribe-2', 4.2, 1.1, { x: 0, dx: 196 }, 'even'], ['herod', 4.4, 0.6, { dx: 44 }],
    // In Bethlehem.
    ['scribe-1', 6.2, 0, { pose: 'points' }], ['answer', 6.2, 0, { up: 1 }], ['answer', 6.2, 0.45, { size: 1 }, 'pop'], ['herod', 6.6, 0, { pose: 'stands' }], ['herod', 7.6, 0, { pose: 'folds' }], ['answer', 8.6, 0.3, { size: 0.1, up: 0 }],
  ] },
  // «So that I too may come and bow down.»
  { verse: '40.2.8', lasts: 7.8, cues: [
    ['scribe-1 scribe-2', 0, 0.5, { x: 420 }], ['scribe-1 scribe-2', 0.5, 0, { up: 0 }], ['drape-l drape-r', 0.2, 0.9, { x: 0 }], ['world', 0.3, 1, { night: 0.62, zoom: 1.12 }], ['sky', 0.2, 1, 'night'], ['herod', 0.4, 0.8, { dx: 58, z: 0.26, face: -1 }], ['herod', 1.2, 0, { pose: 'talks' }], ['hall', 1.2, 0, { up: 0 }],
    ['m1 m2 m3 m4', 0.4, 0.8, { z: 0.3 }], ['shade', 0.6, 0, { up: 1 }], ['shade', 1, 0.8, { show: 0.8 }], ['pool lamp', 0.6, 0, { up: 1 }], ['pool', 0.8, 0.9, { show: 1 }], ['asks', 1.4, 0, { up: 1, dx: -56, y: -226, z: 0.24, face: -1 }], ['asks/crown', 1.4, 0, { show: 0 }], ['asks/star', 1.4, 0, { x: 38, size: 1.15 }], ['asks', 1.4, 0.4, { size: 0.84 }, 'pop'],
    ['herod', 2.6, 0, { pose: 'folds' }], ['herod', 2.6, 0.5, { turn: -7 }], ['shade/arm', 2.9, 1.6, { turn: -12 }], ['shade/arm', 4.5, 0.25, { turn: -32 }, 'fall'], ['asks/star', 4.7, 0.3, { size: 0.1, show: 0 }], ['asks', 5.1, 0.25, { size: 0.1, up: 0 }],
    ['m1 m2 m3 m4', 5.2, 0, { pose: 'walks', face: -1 }, 'smooth', 0.12], ['m1 m2 m3 m4', 5.2, 1.5, { dx: -420 }, 'even', 0.12], ['herod', 5.4, 0, { pose: 'talks' }], ['herod', 5.4, 0.3, { turn: 0 }], ['herod', 6.7, 0, { pose: 'stands' }],
  ] },
  // When they saw the star, they were filled with a very great joy.
  { verse: '40.2.10', lasts: 8.4, cues: [
    ['herod shade pool lamp drape-l drape-r', 0, 0.3, { up: 0 }], ['sky', 0, 0.8, 'deep'], ['world', 0, 0.4, { zoom: 1, night: 0.3 }], ['hills', 0.1, 0.5, { up: 1 }],
    ...Object.keys(MEN).flatMap((name, i) => [[name, 0.3, 0, { up: 1, face: 1, x: 0, dx: -380 - i * 50, z: [0.24, 0.36, 0.2, 0.34][i], pose: 'walks' }], [name, 0.3, 1.4, { dx: [36, -14, -62, 86][i] }, 'even'], [name, 1.7, 0, { pose: 'stands' }]]), ['camel-1', 0.3, 0, { up: 1, dx: -520, z: 0.44 }], ['camel-1', 0.3, 1.5, { dx: -120 }, 'even'],
    ['m1', 1.9, 0, { face: -1 }], ['m4', 2.1, 0, { face: -1 }],
    ['sky', 2.5, 1, 'starry'], ['star', 2.7, 0, { up: 1, show: 1, dx: 0, y: -520, z: 1, size: 0.05 }], ['star', 2.7, 0.9, { size: 1.3 }, 'pop'], [all, 3.1, 0, { pose: 'looks', face: 1 }, 'smooth', 0.1], [all, 3.2, 0, { jumps: 24 }, 'smooth', 0.08], ['camel-1', 3.4, 0, { jumps: 14 }], ['camel-1/neck', 3.3, 0.4, { turn: -16 }], [all, 4.9, 0, { jumps: 0 }], ['camel-1', 4.9, 0, { jumps: 0 }], ['camel-1/neck', 5, 0.4, { turn: 0 }],
    // It went before them, and stood over the place.
    ['bethlehem', 4.4, 0.5, { up: 1 }], ['star', 4.9, 1.6, { dx: 108, y: -330, z: 1.15, size: 0.9 }], [all, 5, 0, { pose: 'walks' }], ...Object.keys(MEN).map((name, i) => [name, 5, 2.6, { dx: 74 - i * 13, z: 1.12, y: -30, size: 0.62 }, 'even']), ['camel-1', 5, 2.6, { dx: 6, z: 1.14, y: -30, size: 0.5 }, 'even'], ['bethlehem/lamp', 6.4, 0.5, { show: 1 }], ['world', 6.6, 0, { at: 'bethlehem', up: 24 }], ['world', 6.7, 1.7, { zoom: 3.4 }, 'fall'],
  ] },
  // They went in, and saw the child with Mary, his mother.
  { verse: '40.2.11', lasts: 11.4, cues: [
    [`${all} bethlehem camel-1`, 0, 0, { up: 0 }], ['world', 0, 0, { zoom: 1, at: 'mary', up: 60 }], ['house front', 0, 0.4, { up: 1 }], ['star', 0, 0, { dx: 10, y: -388, z: 0.6, size: 0.8 }],
    ...Object.keys(MEN).flatMap((name, i) => [[name, 0.1, 0, { up: 1, x: 0, y: 0, size: 1, dx: [-60, -108, -340, -400][i], z: [0.24, 0.32, 0.28, 0.2][i], pose: 'walks' }], [name, 0.1, 1.2, { dx: [-52, -104, -160, -204][i] }, 'even'], [name, 1.3, 0, { pose: 'stands' }]]),
    ['front/door', 1.7, 0.5, { wide: 0.1 }], ['mary glow', 1.6, 0, { up: 1 }], ['glow', 1.8, 1.6, { show: 0.9, size: 0.5 }], ['front/light front/door', 2.6, 0.4, { show: 0 }], ['front/wall', 2.5, 0.7, { wide: 0.05 }], ['front', 3.2, 0.3, { show: 0 }], ['world', 2.6, 1.2, { zoom: 1.24 }],
    // They fell down before him.
    ...Object.keys(MEN).flatMap((name, i) => [[name, 3.2 + i * 0.2, 0, { pose: 'walks' }], [name, 3.2 + i * 0.2, 0.8, { dx: [GIFTS.gold[2], GIFTS.incense[2], GIFTS.myrrh[2], 196][i], z: [0.3, 0.4, 0.34, 0.46][i] }, 'even'], [name, 4 + i * 0.2, 0, { pose: 'bows', face: i > 1 ? -1 : 1 }]]),
    ...Object.entries(GIFTS).flatMap(([gift, [, man]], i) => [[man, 5.9 + i * 0.5, 0, { pose: 'kneels' }], [gift, 5.9 + i * 0.5, 0, { up: 1 }], [gift, 5.9 + i * 0.5, 0.4, { size: 0.95 }, 'pop']]), ['m4', 6.6, 0, { pose: 'kneels' }],
    ['gold/lid', 6.4, 0.5, { turn: -104 }, 'pop'], ['gold/shine', 6.6, 0.6, { show: 1 }], ['incense/smoke', 6.9, 0.8, { show: 1 }], ['glow', 7.4, 1.6, { size: 0.62 }], ['world', 8.2, 2, { zoom: 1.5 }],
  ] },
  // They went home another way.
  { verse: '40.2.12', lasts: 11.6, cues: [
    [`house front mary glow gold incense myrrh star ${all}`, 0, 0.3, { up: 0 }], ['world', 0, 0.4, { zoom: 1, night: 0.4 }], ['world', 0.9, 0, { at: 'dream', up: 90 }], ['sky', 0, 0.6, 'night'],
    ['camel-1', 0.2, 0, { x: 0, y: 0, dx: 84, z: 0.6, size: 0.86 }], ['camel-1', 0.3, 0.4, { up: 1 }], ...['m1', 'm2', 'm3'].map((name, i) => [name, 0.35, 0, { x: 0, dx: [-104, 86, -6][i], z: [0.3, 0.34, 0.2][i], pose: 'sleeps', face: [1, -1, 1][i] }]), ['m1 m2 m3', 0.4, 0.35, { up: 1 }],
    ['dream', 0.9, 0, { up: 1 }], ['dream', 0.9, 0.5, { size: 1.05 }, 'pop'], ['dream/light', 2, 0, { show: 1 }], ['dream/light', 2, 0.5, { size: 1 }, 'pop'], ['dream/new', 2.3, 0.6, { show: 1 }], ['dream/old dream/palace', 2.6, 0.7, { show: 0.22 }], ['dream', 3.9, 0.25, { size: 0.1, up: 0 }],
    ['m1 m2 m3', 3.9, 0, { pose: 'looks' }, 'smooth', 0.16], ['m1 m2 m3', 3.9, 0.16, { y: -16 }, 'out', 0.16], ['m1 m2 m3', 4.06, 0.16, { y: 0 }, 'fall', 0.16],
    // And one stood at his window.
    ['m1 m2 m3 camel-1', 4.9, 0.25, { up: 0 }], ['frame', 4.9, 0.4, { up: 1 }], ['herod', 5, 0, { x: 0, dx: -92, z: 0.05, pose: 'waits', face: 1, size: 1.1 }], ['herod', 5.1, 0.4, { up: 1 }], ['hills', 4.8, 0, { up: 1 }], ['bethlehem', 5, 0, { up: 1, dx: -46, y: -84, z: 1.25, size: 0.62 }], ['bethlehem/lamp', 5, 0, { show: 1 }],
    ['world', 4.9, 0.5, { night: 0.25 }], ['train', 5.6, 0, { up: 1, dx: 60, y: -70, z: 1.2, size: 0.4 }], ['train', 5.6, 5.8, { dx: 262, y: -92, size: 0.34 }, 'even'], ['sky', 6.4, 1.6, 'dawn'], ['sky', 8.6, 1.8, 'sunrise'], ['world', 7, 2.4, { night: 0 }], ['herod', 7.6, 0.5, { turn: 3 }], ['herod', 9, 0.5, { turn: -3 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  const star = of('star');
  star.size *= 1 + 0.035 * swing(time, 2.6);
  of('star/star').turn += 3 * swing(time, 1.1);
  const goes = { 'camel-1': beat === WAY || (beat === STAR && (since < 1.8 || since > 5)), 'camel-2': beat === WAY, 'camel-3': beat === WAY };
  RIDES.forEach(([camel, rider], n) => {
    const gait = time * 5 + n;
    // Both legs on one side, and then both on the other.
    for (const [leg, from] of [['near-1', 0], ['near-2', 0.35], ['far-1', Math.PI], ['far-2', Math.PI + 0.35]]) of(`${camel}/${leg}`).turn = goes[camel] ? 16 * Math.sin(gait + from) : 0;
    of(`${camel}/neck`).turn += (goes[camel] ? 4 : 1.6) * swing(time, goes[camel] ? 5 : 1.4, n);
    of(`${camel}/tail`).turn = 9 * swing(time, 2.6, n);
    if (goes[camel]) {
      of(camel).y -= 3 * Math.abs(Math.sin(gait));
      of(rider).y -= 3 * Math.abs(Math.sin(gait));
      of(rider).turn = 2.4 * Math.sin(gait);
    }
  });
  if (beat === EAST) of('signs').show = 0.86 + 0.14 * swing(time, 1.9);
  if (beat === HALL || beat === SECRET) of('asks/star').turn += 10 * swing(time, 1.8);
  if (beat === SECRET) of('shade').x += 2 * swing(time, 2.2);
  if (beat === HOUSE) Object.assign(of('incense/smoke'), { turn: 3 * swing(time, 1.6), wide: 1 + 0.14 * swing(time, 2.3) });
  if (beat === HOME) {
    of('frame/flame').turn += 5 * swing(time, 6.3);
    of('frame/flame').size *= Math.max(0.35, 1 - Math.max(0, since - 5) * 0.1);
    of('train').y -= 1.4 * Math.abs(swing(time, 6));
  }
}
