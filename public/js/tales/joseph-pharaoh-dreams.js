// Joseph before Pharaoh, Genesis 41, as it is told at its stop on the walk (docs/claude/vandring.md).
// The dream is told as he told it himself: they had eaten them up, and nobody could see it on them.
// The thought of the one who had forgotten him leads down to Joseph. What he says is drawn as he
// says it: two dreams that are one, and a fifth of each good year moved over to a bad one.

/** The beats, by what happens in them. */
const [SLEEPS, COWS, EARS, WISE, PIT, ANSWERS, RIDES, FILLS, HUNGER] = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const SEVEN = [1, 2, 3, 4, 5, 6, 7];
const all = (name) => SEVEN.map((n) => `${name}-${n}`).join(' ');
/** Where they graze, and where the ones who came after them stand: [x, to the side of that, how far away, size, which way]. */
const FAT = [[0, 100, 0.2, 0.96, -1], [-176, 14, 0.44, 0.76, 1], [30, -6, 0.4, 0.76, -1], [200, -4, 0.44, 0.76, 1], [-84, 0, 0.57, 0.72, 1], [92, 0, 0.56, 0.72, -1], [270, 0, 0.58, 0.72, -1]];
const THIN = [[0, -94, 0.2, 0.96, 1], [-176, -92, 0.42, 0.76, 1], [30, 104, 0.38, 0.76, -1], [200, -104, 0.42, 0.76, 1], [-84, -102, 0.55, 0.72, 1], [92, 102, 0.54, 0.72, -1], [270, 100, 0.56, 0.72, -1]];
const BANK = 'nile field reeds-1 reeds-2 reeds-3';
const HALL = 'palace pharaoh';
/** The granaries, side by side, and one is filled each year. In the bad years they stand further to the right. */
const store = (n) => (n - 4) * 84;
const AWAY = 292;
const YEAR = 0.74;
/** Those who bow: [x, how far away, who, when]. */
const PEOPLE = { 'far-1': [-230, 0.54, 'egyptian', 4.5], 'far-2': [-116, 0.55, 'egyptwoman', 5], 'far-3': [40, 0.54, 'egyptian2', 5.6], 'far-4': [176, 0.55, 'egyptian', 6.1], 'near-1': [-168, 0.06, 'egyptian2', 3.9], 'near-2': [150, 0.05, 'egyptwoman', 4.6] };
/** Those who come when there is no bread anywhere else: where they stop, how far away, how they come and how they stand. */
const BUYERS = { 'buyer-1': [146, 0.14, 'man3.walk+sack', 'man3.reach'], 'buyer-2': [112, 0.29, 'woman5.headload+basket', 'woman5.headload+basket'], 'buyer-3': [220, 0.1, 'man5.carry+sack', 'man5.carry+sack'] };

/** One of the thin ones opens its mouth, and there is one cow less. */
function swallows(n, at) {
  const [x, dx, z, size, face] = THIN[n - 1];
  const [thin, cow] = [`thin-${n}`, `cow-${n}`];
  return [
    [`${thin}/jaw`, at, 0.16, { turn: 40, size: 1.35 }], [`${thin}/head`, at, 0.16, { turn: -24, y: -8 }],
    [cow, at + 0.18, 0.3, { x, dx: dx + face * 92 * size, y: -84 * size, z: z + 0.01, size: 0.05 }, 'fall'], [cow, at + 0.48, 0, { up: 0 }],
    [`${thin}/jaw ${thin}/head`, at + 0.48, 0.12, { turn: 0, y: 0, size: 1 }],
    [`${thin}/belly`, at + 0.5, 0.24, { size: 1.25 }, 'pop'], [thin, at + 0.5, 0.12, { y: -10 }, 'out'], [thin, at + 0.62, 0.14, { y: 0 }, 'fall'], [`${thin}/belly`, at + 1.1, 0.9, { size: 0.5 }],
  ];
}

/** Up from the river, over the edge of the bank and to its place. */
const comes = (name, [x, dx, z, size, face], at) => [
  [name, at, 0, { up: 1, x, dx: dx * 0.8, z: 0.66, y: 84, size: size * 0.9, face }], [name, at, 0.42, { y: -14 }, 'out'],
  [name, at + 0.42, 0.7, { dx, z, y: 0, size, jumps: 5, steps: 3 }, 'even'], [name, at + 1.12, 0, { jumps: 0, steps: 0 }],
];

export const cast = {
  palace: { is: 'plague-2-frogs/palace', behind: true, over: -20 }, bed: { is: 'plague-2-frogs/bed', behind: true, over: 1 }, cover: { over: 4 },
  pharaoh: { is: { sleeps: 'pharaoh.sleep', wakes: 'pharaoh.sit', mourns: 'pharaoh.sitsad', jumps: 'pharaoh.raise', stands: 'pharaoh.stand', sits: 'pharaoh.throne', gives: 'pharaoh.give' }, over: 3 },
  nile: { sharp: 0.46, travels: 60 }, field: { sharp: 0.62, travels: 60 }, 'reeds-1': { over: -1 }, 'reeds-2': { like: 'reeds-1', limbs: true, over: -1 }, 'reeds-3': { like: 'reeds-1', limbs: true, over: -1 },
  'cow-1': { over: 1, shadow: 60 }, 'thin-1': { over: 2, shadow: 50 }, ...Object.fromEntries(SEVEN.slice(1).flatMap((n) => [[`cow-${n}`, { like: 'cow-1', limbs: true, over: 1, shadow: 60 }], [`thin-${n}`, { like: 'thin-1', limbs: true, over: 2, shadow: 50 }]])),
  full: { over: 2 }, husk: { over: 3 },
  'wise-1': { is: { reads: 'egyptian.read+scroll', bends: 'egyptian.bend', shrugs: 'egyptian.preach' }, over: 2, shadow: 30 }, 'wise-2': { is: { reads: 'egyptian2.read+openscroll', shrugs: 'egyptian2.preach' }, over: 2, shadow: 30 }, sheet: { over: 4 },
  butler: { is: { holds: 'egyptian2.hold+cup', knows: 'egyptian2.raise+cup' }, over: 2, shadow: 30 }, asks: { over: 8 }, recalls: { over: 9, sharp: 2.4 },
  pit: { sharp: 0.8 }, roof: { over: 30, sharp: 0.8 }, ladder: { over: 2, travels: 20 }, rag: { over: 5 }, 'tuft-1': { over: 5 }, 'tuft-2': { like: 'tuft-1', over: 5 }, 'tuft-3': { like: 'tuft-1', over: 5 }, 'tuft-4': { like: 'tuft-1', over: 5 },
  joseph: { is: { grieves: 'josef-gt.sitsad:wool/brown,beard', waits: 'josef-gt.sit:wool/brown,beard', climbs: 'josef-gt.up:wool/brown,beard', stands: 'josef-gt.stand:linen/teal', upward: 'josef-gt.up:linen/teal', shows: 'josef-gt.point:linen/teal', lord: 'josef-gt.stand:linen/saffron,royal', opens: 'josef-gt.point:linen/saffron,royal', walks: 'josef-gt.walk:linen/saffron,royal' }, over: 4, shadow: 30 },
  glow: { is: 'jesus-birth/glow', over: 0, sharp: 0.6 }, chart: { over: 1, sharp: 1.1 }, ring: { over: 9, sharp: 1.5 }, collar: { over: 9, sharp: 1.3 },
  car: { is: 'elijah-baal/car', over: 6 }, rider: { is: { rides: 'josef-gt.stand:linen/saffron,royal' }, over: 5 },
  ...Object.fromEntries(Object.entries(PEOPLE).map(([name, [, , who]], i) => [name, { is: { stands: `${who}.stand`, bows: `${who}.bow` }, over: i, shadow: 28 }])),
  manasseh: { is: { walks: 'child3.walk', stands: 'child3.stand' }, over: 4, shadow: 26 }, ephraim: { is: { walks: 'child4.walk', stands: 'child4.stand' }, over: 5, shadow: 26 },
  sun: { sharp: 0.5 }, wheat: { sharp: 0.62 }, heap: { over: 6 }, scribe: { is: { counts: 'egyptian2.sit+openscroll', stops: 'egyptian2.raise' }, over: 5 },
  'silo-1': { over: 1 }, ...Object.fromEntries(SEVEN.slice(1).map((n) => [`silo-${n}`, { like: 'silo-1', limbs: true, over: 1 }])), flow: { over: 3 },
  ...Object.fromEntries(Object.entries(BUYERS).map(([name, [, , walks, stands]]) => [name, { is: { walks, stands }, over: 7, shadow: 30 }])), brothers: { over: 0, sharp: 1.6 },
};

export const first = {
  palace: { z: 0.34 }, bed: { dx: -26, z: 0.16, size: 0.98 }, cover: { dx: 8, y: -54, z: 0.15 }, pharaoh: { dx: -34, y: -54, z: 0.155, face: -1, pose: 'sleeps', size: 0.98 },
  nile: { z: 1.3 }, 'nile/low': { show: 0 }, field: { z: 0.62 }, 'field/dry': { show: 0 }, 'reeds-1': { x: -190, z: 0.63, size: 0.9 }, 'reeds-2': { x: 20, z: 0.64, size: 0.8, face: -1 }, 'reeds-3': { x: 236, z: 0.63, size: 0.95 },
  ...Object.fromEntries(SEVEN.map((n) => [`thin-${n}/belly`, { size: 0.5 }])),
  full: { dx: -82, z: 0.24, size: 0.05 }, husk: { dx: 84, z: 0.24, size: 0.05 }, ...Object.fromEntries(SEVEN.flatMap((n) => [[`full/e${n}`, { size: 0.05 }], [`husk/t${n}`, { size: 0.05 }]])),
  'wise-1': { x: -110, dx: -26, z: 0.22, pose: 'reads' }, 'wise-2': { x: -56, dx: -16, z: 0.36, pose: 'reads' }, sheet: { x: -110, dx: -54, z: 0.1 }, butler: { dx: 20, z: 0.4, pose: 'holds' }, asks: { x: 70, dx: -46, z: 0.14, y: -204, size: 0.1 }, recalls: { dx: 64, z: 0.39, y: -168, size: 0.1 },
  pit: { z: 0.4 }, roof: { z: 0.4 }, ladder: { dx: 16, z: 0.27, y: -780 }, rag: { dx: 10, z: 0.22, y: -760 }, 'tuft-1': { dx: -14, z: 0.2, y: -760 }, 'tuft-2': { dx: 8, z: 0.26, y: -760, turn: 160, size: 0.9 }, 'tuft-3': { dx: -18, z: 0.27, y: -760, turn: -70, size: 0.8 }, 'tuft-4': { dx: 14, z: 0.19, y: -760, turn: 190 },
  joseph: { dx: 0, z: 0.25, pose: 'grieves' }, glow: { dx: -70, z: 0.32, y: -330, size: 0.9, show: 0 }, chart: { dx: 6, z: 0.3, y: -184, size: 0.1 }, ...Object.fromEntries(['fat', 'ear', 'lean', 'blade'].map((name) => [`chart/${name}`, { size: 0.05, show: 0 }])), 'chart/empty': { show: 0 }, ...Object.fromEntries(SEVEN.flatMap((n) => [[`chart/g${n}`, { show: 0 }], [`chart/s${n}`, { show: 0 }]])),
  ring: { z: 0.16 }, collar: { z: 0.16 }, manasseh: { z: 0.47, size: 0.34, pose: 'walks' }, ephraim: { z: 0.46, size: 0.27, pose: 'walks' }, car: { x: -470, z: 0.3, size: 0.8 }, rider: { x: -470, z: 0.3, size: 0.8, dx: -143, y: -46, pose: 'rides' }, ...Object.fromEntries(Object.entries(PEOPLE).map(([name, [x, z]]) => [name, { x, z, pose: 'stands' }])),
  sun: { z: 2.6, size: 1.5, show: 0 }, wheat: { z: 0.6 }, heap: { x: -70, dx: -30, z: 0.1, size: 0.05 }, scribe: { x: -70, dx: -38, z: 0.17, pose: 'counts' }, ...Object.fromEntries(SEVEN.flatMap((n) => [[`silo-${n}`, { x: store(n), z: 0.52, size: 0.66 }], [`silo-${n}/grain`, { size: 0.02 }]])), flow: { x: store(1) + AWAY, z: 0.51, y: -14, size: 0.56, show: 0 },
  ...Object.fromEntries(Object.entries(BUYERS).map(([name, [, z]]) => [name, { x: 420, z, pose: 'walks', face: -1 }])), brothers: { x: -190, dx: -20, z: 0.66, y: 46, size: 0.95 },
  world: { far: 0 }, air: {},
  sky: { is: 'starry' },
};

export const beats = [
  // Two years later Pharaoh had a dream.
  { verse: '1.41.1', lasts: 5.2, cues: [
    ['world', 0, 0, { at: 'pharaoh', up: 60 }], ['world', 0.1, 0.8, { night: 0.62 }], ['palace', 0.1, 0.6, { up: 1 }], ['bed pharaoh cover', 0.4, 0.4, { up: 1 }], ['world', 0.6, 1.8, { zoom: 1.35 }],
    // And look, he was standing by the Nile.
    ['palace', 2.6, 0.5, { up: 0 }], ['world', 2.5, 1.2, { zoom: 1, night: 0 }], ['sky', 2.4, 1.6, 'dawn'], [BANK, 2.7, 0.7, { up: 1 }, 'smooth', 0.05], ['pharaoh', 3.2, 0, { pose: 'wakes' }], ['pharaoh', 3.2, 0.16, { y: -68 }, 'out'], ['pharaoh', 3.36, 0.16, { y: -54 }, 'fall'], ['pharaoh', 4, 0.3, { face: 1 }],
    ['bed cover', 4.6, 0.4, { up: 0 }], ['pharaoh', 4.6, 0, { pose: 'stands' }], ['pharaoh', 4.6, 0.6, { x: -206, dx: -4, y: 0, z: 0.58, size: 0.95 }],
  ] },
  // Seven, fine and fat. Then seven others, ugly and thin. They ate them up.
  { verse: '1.41.4', lasts: 10.6, cues: [
    ...FAT.flatMap((where, i) => comes(`cow-${i + 1}`, where, 0.1 + ((i * 3) % 7) * 0.2)),
    ...THIN.flatMap((where, i) => comes(`thin-${i + 1}`, where, 3.2 + ((i * 3) % 7) * 0.14)), ['sky', 3.1, 1.6, 'morning'],
    ['world', 0, 0, { at: 'thin-1', up: 90 }], ['world', 5.1, 0.9, { zoom: 1.3 }], ...swallows(1, 5.8), ['pharaoh', 6.3, 0, { pose: 'jumps' }], ['world', 7, 0.7, { zoom: 1 }],
    ...SEVEN.slice(1).flatMap((n, i) => swallows(n, 7.2 + i * 0.26)),
  ] },
  // And one stalk with seven ears. The thin ones swallowed the seven full ones.
  { verse: '1.41.7', lasts: 7.6, cues: [
    [all('thin'), 0, 0.35, { up: 0 }, 'smooth', 0.04], ['pharaoh', 0.2, 0, { pose: 'stands' }], ['pharaoh', 0.2, 1, { x: 0, dx: 2, z: 0.57 }],
    ['full', 0.4, 0, { up: 1 }], ['full', 0.4, 0.9, { size: 0.76 }, 'pop'], ...SEVEN.map((n) => [`full/e${n}`, 0.9 + n * 0.09, 0.4, { size: 1 }, 'pop']),
    ['air', 1.7, 0.6, { dust: 0.5 }], ['husk', 2, 0, { up: 1 }], ['husk', 2, 0.7, { size: 0.76 }, 'pop'], ...SEVEN.map((n) => [`husk/t${n}`, 2.3 + n * 0.06, 0.35, { size: 1 }, 'pop']),
    ['husk', 3.2, 0.4, { turn: -7 }], ...[7, 5, 3, 1, 2, 4, 6].flatMap((n, i) => { const at = 3.5 + i * 0.24; return [[`full/e${n}`, at, 0.3, { x: 216, y: -34, size: 0.1 }, 'fall'], [`full/e${n}`, at + 0.3, 0, { show: 0 }], [`husk/t${n}`, at + 0.28, 0.14, { size: 1.5, turn: 16 }, 'out'], [`husk/t${n}`, at + 0.44, 0.5, { size: 1, turn: 0 }]]; }),
    ['husk', 5.4, 0.4, { turn: 0 }], ['full', 5, 0.6, { turn: -12 }], ['pharaoh', 4.4, 0, { pose: 'jumps' }],
    // Then he woke, and it was a dream.
    [`${BANK} full husk`, 5.9, 0.35, { up: 0 }], ['air', 5.7, 0.4, { dust: 0 }], ['pharaoh', 5.7, 0.3, { up: 0 }], ['palace', 6, 0.5, { up: 1 }], ['pharaoh', 6.1, 0, { dx: -34, y: -54, z: 0.155, size: 0.98, pose: 'wakes' }], ['bed pharaoh', 6.2, 0.4, { up: 1 }], ['pharaoh', 6.8, 0, { pose: 'mourns' }], ['pharaoh', 6.8, 0.14, { y: -66 }, 'out'], ['pharaoh', 6.94, 0.14, { y: -54 }, 'fall'],
  ] },
  // There was nobody who could tell him what it meant.
  { verse: '1.41.8', lasts: 8.2, cues: [
    ['bed', 0, 0.3, { up: 0 }], ['pharaoh', 0.1, 0, { pose: 'sits', x: 70, dx: 40, y: 0, z: 0.16, size: 1 }], ['sky', 0, 1, 'day'], ['wise-1 wise-2 butler', 0.3, 0.45, { up: 1 }, 'pop', 0.12], ['asks', 0.9, 0, { up: 1 }], ['asks', 0.92, 0.4, { size: 0.98 }, 'pop'],
    ['sheet', 1.6, 0, { up: 1 }], ['wise-1', 2.2, 0, { pose: 'bends' }], ['wise-1 wise-2', 3.7, 0, { pose: 'shrugs' }, 'smooth', 0.2], ['wise-1 wise-2', 3.7, 0.14, { y: -9 }, 'out', 0.2], ['wise-1 wise-2', 3.85, 0.14, { y: 0 }, 'fall', 0.2],
    // Then one of them remembered.
    ['asks', 4.5, 0.25, { size: 0.1, show: 0 }], ['butler', 4.8, 0, { pose: 'knows' }], ['butler', 4.8, 0.16, { y: -16 }, 'out'], ['butler', 4.96, 0.16, { y: 0 }, 'fall'], ['recalls', 5, 0, { up: 1 }], ['recalls', 5.02, 0.45, { size: 1 }, 'pop'],
    ['world', 5, 0, { at: 'recalls', up: 92 }], ['world', 6, 2.15, { zoom: 4.4 }],
  ] },
  // They fetched him in haste out of the pit. He shaved, and changed his clothes.
  { verse: '1.41.14', lasts: 7, cues: [
    [`${HALL} wise-1 wise-2 butler sheet asks recalls`, 0, 0, { up: 0 }], ['world', 0, 0, { zoom: 1.7, at: 'joseph', up: 70 }], ['pit roof joseph', 0, 0, { up: 1 }], ['world', 0, 1.6, { zoom: 1 }, 'out'],
    ['ladder', 1, 0, { up: 1 }], ['ladder', 1, 0.8, { y: 0 }, 'fall'], ['ladder', 1.8, 0.1, { y: -8 }, 'out'], ['ladder', 1.9, 0.1, { y: 0 }, 'fall'], ['joseph', 1.5, 0, { pose: 'waits' }], ['joseph', 2.2, 0, { pose: 'climbs', dx: -18 }], ['joseph', 2.2, 0.4, { dx: -2 }],
    ['joseph', 2.6, 2.2, { y: -760, jumps: 5, steps: 2.4 }, 'even'], ['joseph', 4.8, 0, { jumps: 0, steps: 0 }],
    ['tuft-1 tuft-2 tuft-3 tuft-4', 4.7, 0, { up: 1 }], ...[1, 2, 3, 4].flatMap((n) => [[`tuft-${n}`, 4.7 + n * 0.16, 0.75, { y: -4 }, 'fall'], [`tuft-${n}`, 4.7 + n * 0.16, 0.85, { dx: [-52, 40, -80, 84][n - 1] }, 'fall'], [`tuft-${n}`, 5.45 + n * 0.16, 0.1, { y: -14 }, 'out'], [`tuft-${n}`, 5.55 + n * 0.16, 0.1, { y: -3 }, 'fall']]),
    ['rag', 5, 0, { up: 1 }], ['rag', 5.1, 1.1, { y: -26 }, 'even'], ['rag', 6.2, 0.2, { y: -10, turn: 74 }],
  ] },
  // It is not in me. God will give the answer.
  { verse: '1.41.16', lasts: 9.8, cues: [
    ['pit roof ladder rag tuft-1 tuft-2 tuft-3 tuft-4', 0, 0.2, { up: 0 }], [HALL, 0, 0.3, { up: 1 }], ['joseph', 0, 0, { up: 0, y: 0, x: -70, dx: -53, z: 0.2, pose: 'stands' }], ['joseph', 0.3, 0.45, { up: 1 }, 'pop'],
    ['joseph', 1.1, 0, { pose: 'upward' }], ['glow', 1.1, 0, { up: 1 }], ['glow', 1.1, 0.8, { show: 0.75 }], ['chart', 1.8, 0, { up: 1 }], ['chart', 1.8, 0.5, { size: 0.94 }, 'pop'], ['joseph', 2.3, 0, { pose: 'shows' }],
    // The two dreams are one. Seven good years.
    ['chart/fat chart/ear', 2.5, 0.3, { size: 1, show: 1 }, 'pop', 0.3], ...SEVEN.flatMap((n) => [[`chart/g${n}`, 3 + n * 0.11, 0, { show: 1, size: 0.05 }], [`chart/g${n}`, 3 + n * 0.11, 0.3, { size: 1 }, 'out'], [`chart/s${n}`, 3.26 + n * 0.11, 0.1, { show: 1 }]]),
    ['chart/lean chart/blade', 4.3, 0.3, { size: 1, show: 1 }, 'pop', 0.3], ['chart/empty', 4.8, 0.4, { show: 1 }], ['pharaoh', 5, 0, { pose: 'jumps' }], ['pharaoh', 5, 0.14, { y: -12 }, 'out'], ['pharaoh', 5.14, 0.14, { y: 0 }, 'fall'],
    // Take a fifth of them, and lay it up.
    ['joseph', 5.5, 0, { pose: 'upward' }], ['joseph', 6, 0, { pose: 'shows' }], ...SEVEN.map((n) => [`chart/s${n}`, 6 + n * 0.19, 0.5, { x: 144.2, y: 70 }]), ['pharaoh', 7.4, 0, { pose: 'stands' }],
    ['chart', 9.1, 0.4, { size: 0.1, show: 0 }], ['glow', 9.1, 0.6, { show: 0 }],
  ] },
  // «Bow the knee!»
  { verse: '1.41.43', lasts: 7.9, cues: [
    ['chart glow', 0, 0, { up: 0 }], ['joseph', 0, 0, { pose: 'stands' }], ['pharaoh', 0.1, 0, { pose: 'gives' }], ['pharaoh', 0.1, 0.5, { x: 20, dx: 34, z: 0.2, face: -1 }],
    ['ring', 0.6, 0, { up: 1, x: 20, dx: -18, y: -92, size: 1 }], ['ring', 0.62, 0.6, { x: -70, dx: -31, y: -66 }], ['collar', 1.3, 0, { up: 1, x: 20, dx: -18, y: -92, size: 0.9 }], ['collar', 1.32, 0.6, { x: -70, dx: -53, y: -112 }], ['ring collar', 1.95, 0, { up: 0 }], ['joseph', 1.95, 0, { pose: 'lord' }], ['joseph', 1.95, 0.16, { y: -14 }, 'out'], ['joseph', 2.11, 0.16, { y: 0 }, 'fall'], ['air', 1.9, 0.4, { petals: 0.7 }],
    [`${HALL} joseph`, 2.9, 0.3, { up: 0 }], [BANK, 2.9, 0.5, { up: 1 }], [Object.keys(PEOPLE).join(' '), 3, 0.4, { up: 1 }, 'pop', 0.05], ['car rider', 3.2, 0, { up: 1 }], ['car rider', 3.2, 4.6, { x: 440 }, 'even'],
    ...Object.entries(PEOPLE).map(([name, [, , , at]]) => [name, at, 0, { pose: 'bows', face: -1 }]),
  ] },
  // Like the sand of the sea, until he stopped counting.
  { verse: '1.41.49', lasts: 7.2, cues: [
    [`car rider ${Object.keys(PEOPLE).join(' ')}`, 0, 0.3, { up: 0 }], ['air', 0, 0.5, { petals: 0 }], ['sky', 0, 0.8, 'thirdday'], [all('silo'), 0.1, 0.4, { up: 1 }, 'pop', 0.05], ['wheat', 0.1, 0.5, { up: 1 }], ['sun', 0.4, 0, { up: 1 }],
    // He goes from one to the next, and after a while he is not alone.
    ['joseph', 0.2, 0, { pose: 'opens', x: store(1), dx: -46, z: 0.48, y: 0, face: 1, size: 0.66 }], ['joseph', 0.3, 0.3, { up: 1 }, 'pop'], ...SEVEN.slice(1).flatMap((n, i) => [['joseph', 0.62 + (i + 1) * YEAR, 0, { pose: 'walks' }], ['joseph', 0.62 + (i + 1) * YEAR, 0.3, { x: store(n) }], ['joseph', 0.92 + (i + 1) * YEAR, 0, { pose: 'opens' }]]),
    ...[['manasseh', 4, -72], ['ephraim', 6, -92]].flatMap(([name, from, dx]) => [[name, 0.62 + (from - 1) * YEAR, 0, { up: 1, x: store(from - 1), dx }], ...SEVEN.slice(from - 1).map((n) => [name, 0.7 + (n - 1) * YEAR, 0.36, { x: store(n) }])]),
    ['scribe', 0.5, 0.4, { up: 1 }, 'pop'], ['heap', 0.8, 0, { up: 1 }], ['heap', 0.8, 5, { size: 1.12 }, 'even'], ['scribe', 5.7, 0, { pose: 'stops' }], ['scribe', 5.7, 0.16, { y: -14 }, 'out'], ['scribe', 5.86, 0.16, { y: 0 }, 'fall'],
  ] },
  // And out of all the earth they came to Egypt.
  { verse: '1.41.57', lasts: 8.2, cues: [
    ['wheat heap scribe manasseh ephraim', 0, 0.4, { up: 0 }], ['sun', 0, 0, { up: 0 }], ['field/dry nile/low', 0.2, 1.4, { show: 1 }], ['reeds-1 reeds-2 reeds-3', 0.3, 0.6, { up: 0 }], ['sky', 0.2, 1.6, 'gold'], ['air', 0.4, 1, { dust: 0.6 }],
    ...SEVEN.map((n) => [`silo-${n}`, 0.3, 1.3, { x: store(n) + AWAY }]), ['joseph', 0.3, 0, { pose: 'walks', face: -1 }], ['joseph', 0.3, 1.3, { x: -16, dx: -20, z: 0.36, size: 0.92 }], ['joseph', 1.6, 0, { pose: 'lord', face: 1 }],
    [Object.keys(BUYERS).join(' '), 0.9, 0, { up: 1 }], ...Object.entries(BUYERS).flatMap(([name, [x]], i) => [[name, 0.9 + i * 0.35, 1.9, { x }, 'even'], [name, 2.8 + i * 0.35, 0, { pose: 'stands' }]]),
    ['joseph', 2.4, 0, { pose: 'opens' }], ['flow', 2.6, 0, { up: 1 }], ['flow', 2.6, 0.3, { show: 1 }],
    // Ten of them had come a long way.
    ['brothers', 4, 0, { up: 1 }], ['brothers', 4, 1.4, { x: -170, y: -18, z: 0.63 }, 'even'], ['brothers', 5.4, 2.5, { x: -142, y: 0, z: 0.55 }, 'even'], ['joseph', 5.4, 0, { pose: 'lord', face: -1 }], ['world', 4.4, 0, { at: 'brothers', up: 24 }], ['world', 4.8, 2.4, { zoom: 1.3 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  const pharaoh = of('pharaoh');
  if (pharaoh.pose === 'sleeps') pharaoh.wide *= 1 + 0.015 * swing(time, 2.2);
  if (beat === COWS || beat === EARS) SEVEN.forEach((n, i) => {
    for (const name of [`cow-${n}`, `thin-${n}`]) of(`${name}/tail`).turn += 14 * swing(time, 3, i * 1.3);
    // They graze, until somebody stands beside them.
    if (beat === COWS && since > 1.4 && since < 4.8) Object.assign(of(`cow-${n}/head`), { turn: 26 + 7 * swing(time, 5, i * 2), y: 22 });
    if (beat === COWS && since > 9.5) of(`thin-${n}/head`).turn += 5 * swing(time, 4, i);
  });
  if (beat === EARS) for (const n of SEVEN) for (const name of [`full/e${n}`, `husk/t${n}`]) of(name).turn += 3 * swing(time, 2.6, n);
  if (beat === WISE) {
    // It is a long scroll, and it does not say.
    const t = Math.min(Math.max((since - 1.6) / 1.7, 0), 1);
    const along = Math.max(0.03, 1 - (1 - t) ** 2);
    Object.assign(of('sheet/paper'), { wide: along });
    Object.assign(of('sheet/roll'), { x: 300 * along, turn: 900 * along, size: 1.5 - 0.7 * along });
    of('asks').y += 3 * swing(time, 1.8);
  }
  if (beat === PIT) {
    if (since > 5.1 && since < 6.2) Object.assign(of('rag'), { dx: 24 * Math.min(1, since - 5.1) + 26 * Math.min(1, since - 5.1) * swing(time, 5), turn: 18 * swing(time, 5, 1.4) });
  }
  if (beat === RIDES) {
    const gait = since * 10;
    for (const [leg, from] of [['near-1', 0], ['far-1', 0.7], ['near-2', Math.PI], ['far-2', Math.PI + 0.7]]) of(`car/${leg}`).turn = 26 * Math.sin(gait + from);
    of('car/wheel').turn = since * 300;
    of('car/head').turn = 3 * Math.sin(gait);
    of('car/tail').turn = 9 * Math.sin(gait * 0.5);
    for (const name of ['car', 'rider']) of(name).y -= 3 * Math.abs(Math.sin(gait * 0.5));
  }
  if (beat === FILLS || beat === HUNGER) {
    // A year is once over the sky.
    const years = beat === FILLS ? Math.min(Math.max((since - 0.6) / YEAR, 0), 7) : 7;
    const t = years % 1;
    Object.assign(of('sun'), { x: -640 + 1280 * t, y: -260 - 620 * Math.sin(t * Math.PI), show: years < 7 ? Math.min(1, 6 * Math.sin(t * Math.PI)) : 0 });
    SEVEN.forEach((n, i) => {
      // And in the bad years it is sold.
      const sold = beat === HUNGER && n < 4 ? 0.4 * Math.min(Math.max((since - 2.7) / 5, 0), 1) : 0;
      const full = Math.min(Math.max(years - i, 0.02), 1) - sold;
      Object.assign(of(`silo-${n}/grain`), { size: full, wide: 1 / full });
    });
    of('wheat').turn = 0.3 * swing(time, 2);
  }
  if (beat === HUNGER) {
    of('flow/grain').wide = 1 + 0.06 * swing(time, 17);
    of('brothers').y += 2.4 * Math.abs(swing(time, 5));
  }
}
