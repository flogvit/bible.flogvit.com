// Five loaves and two fish, John 6, as they are told at their stop on the walk (docs/claude/vandring.md).
// What goes through it is a boy's packed lunch. It is counted when it is five, and nobody can count it after that.

const [LUNCH, BREAKS, SHARED, LEFT] = [0, 1, 2, 3];
/** The people sit in groups on the grass: how far to the side, how far off, how large. */
const PLOTS = { 'plot-1': [-128, 0.5, 1], 'plot-2': [16, 0.56, 1], 'plot-3': [156, 0.5, 1], 'plot-4': [-60, 0.82, 1], 'plot-5': [104, 0.86, 1], 'plot-6': [-214, 0.8, 1], 'plot-7': [258, 0.82, 1], 'plot-8': [-330, 0.52, 1], 'plot-9': [352, 0.5, 1], 'plot-10': [-120, 1.24, 1.1], 'plot-11': [40, 1.3, 1.1], 'plot-12': [196, 1.24, 1.1], 'plot-13': [-300, 1.26, 1.1], 'plot-14': [380, 1.28, 1.1], 'plot-15': [-520, 0.54, 1], 'plot-16': [544, 0.52, 1], 'plot-17': [-420, 0.84, 1], 'plot-18': [448, 0.86, 1], 'plot-19': [-610, 0.86, 1], 'plot-20': [640, 0.84, 1], 'plot-21': [-520, 1.28, 1.1], 'plot-22': [590, 1.24, 1.1], 'plot-23': [-740, 1.24, 1.1], 'plot-24': [800, 1.28, 1.1], 'plot-25': [-740, 0.5, 1], 'plot-26': [760, 0.54, 1], 'plot-27': [-960, 1.28, 1.1], 'plot-28': [1000, 1.24, 1.1], 'plot-29': [-840, 0.84, 1], 'plot-30': [880, 0.86, 1] };
const GROUPS = Object.keys(PLOTS);
const TWELVE = Array.from({ length: 12 }, (_, i) => `korg-${i + 1}`);
/** Where the twelve baskets stand in the end, in two rows. */
const STANDS = (i) => (i < 5 ? [-116 + i * 58, 0.34] : [-150 + (i - 5) * 50, 0.24]);
const LOAVES = Array.from({ length: 6 }, (_, i) => `loaf-${i + 1}`);
const one = (look) => ({ is: { stands: `${look}.stand`, counts: `${look}.hold+purse`, shows: `${look}.point`, shrugs: `${look}.plead`, bears: `${look}.carry+breadbasket`, bends: `${look}.give+bread`, asks: `${look}.talk` }, over: 7, shadow: 28 });

export const cast = {
  'plot-1': { over: 1 }, ...Object.fromEntries(GROUPS.slice(1).map((name) => [name, { like: 'plot-1', limbs: true, over: 1 }])), jesus: { is: { stands: 'jesus.stand', takes: 'jesus.hold+bread', thanks: 'jesus.raise+bread', breaks: 'jesus.hold', gives: 'jesus.give', asks: 'jesus.talk' }, over: 6, lit: true, sharp: 1.3, shadow: 30 },
  philip: one('filip'), andrew: one('andreas'), peter: one('peter'), boy: { is: { stands: 'child2.child', holds: 'child2.childhold+basket', runs: 'child2.childrun', cheers: 'child2.childup', eats: 'child2.childhold+bread' }, over: 9, shadow: 20 }, lunch: { over: 14, sharp: 1.6 },
  'half-l': { over: 12, sharp: 1.6 }, 'half-r': { over: 12, sharp: 1.6 }, glow: { is: 'jesus-birth/glow', over: 4, lit: true, sharp: 0.5 }, 'loaf-1': { is: 'jesus-temptation/loaf-1', over: 11 }, ...Object.fromEntries(LOAVES.slice(1).map((name) => [name, { like: 'loaf-1', limbs: true, over: 11 }])), 'korg-1': { over: 8, shadow: 30 }, ...Object.fromEntries(TWELVE.slice(1).map((name) => [name, { like: 'korg-1', limbs: true, over: 8, shadow: 30 }])),
};

export const first = {
  ...Object.fromEntries(GROUPS.map((name) => { const [dx, z, size] = PLOTS[name]; return [name, { dx, z, size }]; })), ...Object.fromEntries(GROUPS.map((name) => [`${name}/bread`, { show: 0 }])), jesus: { dx: 40, z: 0.28, pose: 'stands', face: -1 }, philip: { dx: 112, z: 0.24, face: -1, pose: 'counts' }, andrew: { dx: -260, z: 0.26, pose: 'stands' }, peter: { dx: -112, z: 0.3, show: 0 }, boy: { dx: -300, z: 0.16, pose: 'holds' },
  lunch: { dx: -40, y: -200, z: 0.1, size: 0.2, show: 0 }, ...Object.fromEntries(['l1', 'l2', 'l3', 'l4', 'l5', 'f1', 'f2'].map((name) => [`lunch/${name}`, { show: 0 }])), 'half-l': { dx: 0, y: -96, z: 0.2, show: 0 }, 'half-r': { dx: 0, y: -96, z: 0.2, show: 0 }, glow: { dx: 0, y: -110, z: 0.36, size: 0.2, show: 0 },
  ...Object.fromEntries(LOAVES.map((name) => [name, { dx: 0, y: -96, z: 0.18, size: 0.42, show: 0 }])), ...Object.fromEntries(LOAVES.flatMap((name) => [[`${name}/stone`, { show: 0 }], [`${name}/steam`, { show: 0 }]])), ...Object.fromEntries(TWELVE.map((name, i) => [name, { dx: [-104, -52, 104][i] ?? 0, z: 0.2, size: 0.72 }])), ...Object.fromEntries(TWELVE.map((name) => [`${name}/full`, { show: 0, size: 0.4 }])), world: { far: 0 }, sky: { is: 'gold' },
};

/** When the bread comes to a group: one by one where the reader sees them, and then all the others. */
const fed = (i) => 2.8 + Math.min(i, 13) * 0.5 + Math.max(0, i - 13) * 0.14;
/** He breaks it, and there are two whole ones. `n` is which time. */
const breaks = (at, n) => [
  ['half-l half-r', at, 0, { up: 1, show: 1, dx: 0, y: -96, turn: 0 }], ['half-l', at + 0.15, 0.45, { dx: -26, turn: -14 }, 'out'], ['half-r', at + 0.15, 0.45, { dx: 26, turn: 14 }, 'out'], ['half-l half-r', at + 0.62, 0.12, { show: 0 }],
  ...[2 * n, 2 * n + 1].flatMap((i, k) => [[`loaf-${i + 1}`, at + 0.6, 0, { up: 1, show: 1, dx: k ? 26 : -26, y: -88, size: 0.4 }], [`loaf-${i + 1}`, at + 0.62, 0.2, { size: 0.54 }, 'out'], [`loaf-${i + 1}`, at + 1, 0.36, { dx: (k ? 26 : -26) + ([-104, -52, 104][n] - (k ? 26 : -26)) / 2, y: -158 }, 'out'], [`loaf-${i + 1}`, at + 1.36, 0.4, { dx: [-104, -52, 104][n], y: -30 }, 'fall'], [`loaf-${i + 1}`, at + 1.76, 0, { show: 0 }]]), [`korg-${n + 1}/full`, at + 1.7, 0.5, { show: 1, size: 1 }, 'pop'],
];

export const beats = [
  // «There is a boy here who has five barley loaves and two fish. But what are they among so many?»
  { verse: '43.6.9', lasts: 14.6, cues: [
    [GROUPS.join(' '), 0, 0.5, { up: 1 }, 'smooth', 0.03], ['jesus philip', 0.4, 0.4, { up: 1 }], ['jesus', 1, 0, { pose: 'asks' }], ['philip', 2.2, 0, { pose: 'shrugs' }], ['jesus', 2.4, 0, { pose: 'stands' }], ['andrew boy', 2, 0, { up: 1 }], ['andrew', 2, 2.2, { dx: -112 }, 'even'], ['boy', 2.2, 2.3, { dx: -48 }, 'even'], ['philip', 4, 0, { pose: 'counts' }], ['andrew', 4.4, 0, { pose: 'shows' }],
    ['lunch', 5, 0, { up: 1, show: 1 }], ['lunch', 5, 0.6, { size: 1.5, y: -190 }, 'pop'], ...['l1', 'l2', 'l3', 'l4', 'l5', 'f1', 'f2'].flatMap((name, i) => [[`lunch/${name}`, 5.8 + i * 0.5, 0, { y: -26 }], [`lunch/${name}`, 5.8 + i * 0.5, 0.3, { show: 1, y: 0 }, 'fall']]), ['andrew', 10, 0, { pose: 'shrugs' }], ['philip', 10.6, 0, { pose: 'shows' }], ['boy', 11.4, 0, { pose: 'cheers' }], ['boy', 11.4, 0.2, { y: -10 }, 'out'], ['boy', 11.6, 0.2, { y: 0 }, 'fall'], ['lunch', 12.4, 1.4, { dx: 30, y: -84, size: 0.5 }], ['jesus', 12.8, 0, { pose: 'gives' }], ['lunch', 13.8, 0.3, { show: 0 }],
  ] },
  // Jesus took the loaves, gave thanks, and shared them out among those who sat there.
  { verse: '43.6.11 40.14.19 41.6.41 42.9.16', lasts: 14.4, cues: [
    ['lunch', 0, 0, { up: 0 }], ['philip', 0, 0.8, { dx: 150, z: 0.4 }], ['philip andrew', 0, 0, { pose: 'stands' }], ['andrew', 0, 0.8, { dx: -150, z: 0.4 }], ['boy', 0, 0, { pose: 'stands' }], ['jesus', 0.2, 0, { pose: 'takes', face: 1 }], ['jesus', 0.2, 0.8, { dx: 0 }], ['boy', 0.2, 0.8, { dx: 52, z: 0.12 }], ['korg-1 korg-2 korg-3', 0.8, 0.4, { up: 1 }, 'pop', 0.12], ['world', 0, 0, { at: 'jesus', up: 90 }], ['world', 0.6, 1.6, { zoom: 1.24 }],
    ['jesus', 1.8, 0, { pose: 'thanks' }], ['glow', 1.8, 0, { up: 1 }], ['glow', 1.8, 1.6, { size: 0.9, show: 0.9 }], ['jesus', 4, 0, { pose: 'breaks' }], ...breaks(4.4, 0), ...breaks(6.6, 1), ...breaks(8.8, 2), ['boy', 6, 0, { pose: 'cheers' }], ...[6, 8.2, 10.4].flatMap((at) => [['boy', at, 0.2, { y: -12 }, 'out'], ['boy', at + 0.2, 0.2, { y: 0 }, 'fall']]), ['glow', 11, 1.4, { show: 0.4 }], ['world', 11.4, 1.6, { zoom: 1 }],
  ] },
  // Everybody got as much as they wanted.
  { verse: '43.6.11 40.14.20 41.6.42 42.9.17', lasts: 13.6, cues: [
    ['glow', 0, 0.6, { show: 0 }], ['korg-1 korg-2 korg-3', 0.4, 0.3, { show: 0 }], ['peter', 0.4, 0, { up: 1, dx: -104, z: 0.22, show: 1 }], ['peter philip andrew', 0.4, 0, { pose: 'bears' }], ['philip', 0.4, 0, { dx: 104, z: 0.22, face: 1 }], ['andrew', 0.4, 0, { dx: -52, z: 0.24 }], ['peter', 0.8, 2, { dx: -150, z: 0.44 }, 'even'], ['andrew', 0.8, 2.4, { dx: -20, z: 0.68 }, 'even'], ['philip', 0.8, 2, { dx: 110, z: 0.42 }, 'even'], ['jesus', 0.6, 0, { pose: 'stands' }], ['boy', 1.4, 0, { pose: 'runs' }], ['boy', 1.4, 2.2, { dx: 96, z: 0.3 }, 'even'], ['boy', 3.6, 0, { pose: 'eats' }],
    ...['plot-1', 'plot-3', 'plot-2', 'plot-8', 'plot-9', 'plot-4', 'plot-5', 'plot-6', 'plot-7', 'plot-10', 'plot-12', 'plot-11', 'plot-13', 'plot-14', ...GROUPS.slice(14)].flatMap((name, i) => [[`${name}/bread`, fed(i), 0, { size: 0.4 }], [`${name}/bread`, fed(i), 0.4, { show: 1, size: 1 }, 'pop'], [`${name}/folk`, fed(i), 0.18, { y: -5 }, 'out'], [`${name}/folk`, fed(i) + 0.18, 0.22, { y: 0 }, 'fall']]), ['peter', 3.2, 2.2, { dx: -214, z: 0.7 }, 'even'], ['philip', 3.2, 2.4, { dx: 216, z: 0.72 }, 'even'], ['andrew', 3.6, 2.4, { dx: 40, z: 1.1 }, 'even'], ['peter philip andrew', 7.6, 2.6, { z: 0.44 }, 'even'], ['peter', 7.6, 2.6, { dx: -130 }, 'even'], ['philip', 7.6, 2.6, { dx: 134 }, 'even'], ['andrew', 7.6, 2.6, { dx: -40 }, 'even'], ['sky', 8, 3, 'dusk'],
  ] },
  // They gathered them up, and filled twelve baskets with what was left of the five barley loaves.
  { verse: '43.6.13 40.14.20 41.6.43 42.9.17', lasts: 13, cues: [
    ['peter philip andrew', 0.2, 0, { pose: 'stands' }], ['peter philip andrew', 0.2, 0.8, { z: 0.5 }], ['jesus', 0.2, 1, { dx: 46, z: 0.42 }], ['boy', 0.2, 0, { pose: 'runs', face: -1 }], ['boy', 0.2, 1.2, { dx: -6, z: 0.1 }, 'even'], ['boy', 1.4, 0, { pose: 'eats', face: 1 }], ...TWELVE.flatMap((name, i) => { const [dx, z] = STANDS(i); const at = 1.4 + i * 0.52; return [[name, at, 0, { up: 1, show: 1, dx, z, y: -46, size: 0.8 }], [`${name}/full`, at, 0, { show: 1, size: 1 }], [name, at, 0.32, { y: 0 }, 'fall'], [name, at + 0.33, 0.3, { size: 0.74 }, 'ring']]; }), ['boy', 8.4, 0, { pose: 'cheers' }], ['boy', 8.4, 0, { jumps: 5 }], ['boy', 10.4, 0, { jumps: 0, pose: 'eats' }], ['jesus', 9.2, 0, { pose: 'asks', face: -1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  for (const [i, name] of GROUPS.entries()) of(name).turn += 0.5 * swing(time, 1.1, i * 1.3);
  if (beat === LUNCH) of('lunch').y += 3 * swing(time, 1.6);
  if (beat === BREAKS) of('glow').size *= 1 + 0.05 * swing(time, 1.8);
  if (beat === SHARED) for (const [i, name] of ['peter', 'philip', 'andrew'].entries()) of(name).turn += 1.6 * swing(time, 6, i);
  if (beat === LEFT) of('boy').turn += 1.4 * swing(time, 2);
}
