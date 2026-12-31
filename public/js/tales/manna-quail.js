// Bread from heaven, Exodus 16, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is an empty pot. In the evening the birds come, and in the morning there is
// something white on the ground. Nobody has too much, and nobody has too little.

const [EMPTY, EVENING] = [0, 1];
const QUAILS = Array.from({ length: 14 }, (_, i) => `quail-${i + 1}`);
/** Where each of them comes down. */
const LANDS = [[-40, 0.18], [66, 0.16], [120, 0.3], [-104, 0.24], [18, 0.34], [-140, 0.4], [92, 0.44], [-20, 0.13], [150, 0.18], [-74, 0.42], [40, 0.24], [-190, 0.2], [200, 0.3], [250, 0.2]];
const TENTS = [[-150, 0.86, 1.1], [30, 0.98, 1], [168, 0.84, 1.1], [-330, 0.9, 1.1], [340, 0.94, 1.1]];
const tents = TENTS.map((_, i) => `tent-${i + 1}`).join(' ');
const FOLK = [['man5', -96, 0.34], ['woman3', -58, 0.4], ['man7', 104, 0.38], ['woman6', 142, 0.32], ['young2', -146, 0.3]];
const folk = FOLK.map((_, i) => `one-${i + 1}`).join(' ');

export const cast = {
  desert: { is: 'burning-bush/desert', behind: true, over: -1, sharp: 0.7 }, ...Object.fromEntries(TENTS.map((_, i) => [`tent-${i + 1}`, i ? { like: 'tent-1', behind: true, over: 0 } : { is: 'tent', behind: true, over: 0 }])), frost: { over: 1, sharp: 0.6 }, 'pot-1': { over: 5, shadow: 40 }, 'heap-1': { over: 6 }, 'heap-2': { like: 'heap-1', over: 6 }, 'omer-1': { over: 7, shadow: 22 }, 'omer-2': { like: 'omer-1', limbs: true, over: 7, shadow: 22 }, dreams: { over: 12 },
  child: { is: { looks: 'child2.childup', sad: 'child2.child', runs: 'child2.childrun', holds: 'child2.childhold+bread' }, over: 7, shadow: 22 }, girl: { is: { stands: 'girl.stand', bends: 'girl.bend', gives: 'girl.give+bread', glad: 'girl.raise' }, over: 7, shadow: 24 }, moses: { is: { stands: 'moses.staff+staff', shows: 'moses.point', asks: 'moses.up' }, over: 6, shadow: 30 }, big: { is: { bends: 'man9.bend', stands: 'man9.stand', carries: 'man9.carry+sack', shrugs: 'man9.raise' }, over: 6, shadow: 34 },
  ...Object.fromEntries(FOLK.map(([look], i) => [`one-${i + 1}`, { is: { scolds: `${look}.point`, stands: `${look}.stand`, bends: `${look}.bend`, up: `${look}.raise` }, over: 4, shadow: 28 }])), ...Object.fromEntries(QUAILS.map((name, i) => [name, i ? { like: 'quail-1', limbs: true, over: 6 } : { over: 6 }])),
};

export const first = {
  desert: { z: 0.9, wide: 1.14 }, ...Object.fromEntries(TENTS.map(([dx, z, size], i) => [`tent-${i + 1}`, { dx, z, size }])), frost: { z: 0.72, show: 0 }, 'pot-1': { dx: 6, z: 0.22 }, 'pot-1/fill': { show: 0, y: 16 }, 'heap-1': { dx: 78, z: 0.2, size: 0.1 }, 'heap-2': { dx: -84, z: 0.18, size: 0.1 }, 'omer-1': { dx: 40, z: 0.16 }, 'omer-2': { dx: -46, z: 0.16 }, 'omer-1/fill': { show: 0, y: 30 }, 'omer-2/fill': { show: 0, y: 30 }, dreams: { dx: -72, y: -128, z: 0.33, size: 0.1 },
  child: { dx: 70, z: 0.2, face: -1, pose: 'looks' }, girl: { dx: -62, z: 0.24, pose: 'stands' }, moses: { dx: 60, z: 0.34, face: -1, pose: 'stands' }, big: { dx: 130, z: 0.22, face: -1, pose: 'bends' }, ...Object.fromEntries(FOLK.map(([, dx, z], i) => [`one-${i + 1}`, { dx, z, face: dx > 60 ? -1 : 1, pose: 'stands' }])),
  ...Object.fromEntries(QUAILS.map((name, i) => [name, { dx: LANDS[i][0] + 330 + (i % 5) * 34, y: -260 - (i % 4) * 54, z: LANDS[i][1], face: -1, size: 0.9 }])), world: { far: 0, parted: 0 }, sky: { is: 'noon' },
};

export const beats = [
  // «If only we had died in Egypt, where we sat by the pots of meat and ate bread until we were full!»
  { verse: '2.16.3', lasts: 9.6, cues: [
    [`desert ${tents}`, 0, 0.4, { up: 1 }], ['pot-1', 0.3, 0.4, { up: 1 }, 'pop'], ['child girl', 0.5, 0.4, { up: 1 }, 'pop', 0.1], ['pot-1', 1.4, 0.4, { turn: -150, y: -58 }], ['pot-1', 1.9, 0.12, { y: -72 }], ['pot-1', 2.02, 0.12, { y: -58 }], ['pot-1', 2.2, 0.12, { y: -72 }], ['pot-1', 2.32, 0.12, { y: -58 }], ['pot-1', 2.7, 0.4, { turn: 0, y: 0 }], ['child', 3, 0, { pose: 'sad' }],
    [folk, 3.2, 0.4, { up: 1 }, 'pop', 0.08], ['moses', 3.4, 0.4, { up: 1 }], ['dreams', 4.2, 0, { up: 1 }], ['dreams', 4.2, 0.35, { size: 0.95 }, 'pop'], ['one-1 one-2 one-3 one-4 one-5', 4.8, 0, { pose: 'scolds' }], ['one-3 one-4', 4.8, 0, { face: -1 }], ['moses', 6.4, 0, { pose: 'asks', face: 1 }], ['dreams', 7.2, 0.3, { size: 0.1, up: 0 }], [folk, 7.4, 0, { pose: 'stands' }],
  ] },
  // In the evening quails came up and covered the camp.
  { verse: '2.16.13', lasts: 8.4, cues: [
    ['sky', 0, 1.2, 'dusk'], ['moses', 0.6, 0, { pose: 'shows' }], ...QUAILS.flatMap((name, i) => [[name, 0.6 + i * 0.14, 0, { up: 1 }], [name, 0.6 + i * 0.14, 1.9, { dx: LANDS[i][0] }, 'even'], [name, 0.6 + i * 0.14, 1.9, { y: 0 }, 'fall'], [name, 2.5 + i * 0.14, 0, { jumps: 3 }]]), [folk, 1.6, 0, { pose: 'up' }], ['child', 2.2, 0, { pose: 'runs', face: -1 }], ['child', 2.2, 1, { dx: -60 }, 'even'], ['child', 3.2, 0, { face: 1 }], ['child', 3.2, 1.1, { dx: 88 }, 'even'], ['child', 4.4, 0, { pose: 'looks' }], ['quail-2', 3.9, 0.4, { y: -92, dx: 88, z: 0.19 }, 'out'], ['quail-2', 4.3, 0, { jumps: 0 }], ['quail-2', 4.3, 0.2, { y: -74 }, 'fall'],
    ['girl', 3, 0, { pose: 'glad' }], ['sky', 5.4, 1.6, 'night'], ['world', 5.4, 1.6, { night: 0.35 }], [QUAILS.filter((_, i) => i !== 1).join(' '), 6, 0.6, { show: 0, jumps: 0 }], [`${folk} moses child girl quail-2`, 6.8, 0.6, { show: 0 }],
  ] },
  // When the dew had lifted, there lay something thin on the ground. They said to one another: «What is it?»
  { verse: '2.16.15', lasts: 9.6, cues: [
    ['quail-2', 0, 0, { up: 0 }], ['sky', 0, 1.2, 'fog'], ['world', 0, 1, { night: 0 }], ['frost', 0.4, 0, { up: 1 }], ['frost', 0.8, 1.6, { show: 1 }], ['sky', 1.4, 1.4, 'morning'], ['pot-1', 0, 0, { dx: -10 }], ['child', 1.6, 0, { dx: 60, pose: 'sad', face: -1 }], ['child', 1.6, 0.4, { show: 1 }], ['girl', 2, 0, { dx: -70, pose: 'bends' }], ['girl', 2, 0.4, { show: 1 }], ['child', 2.8, 0, { pose: 'holds' }], ['child', 3.4, 0, { sways: 5 }], ['child', 4.4, 0, { sways: 0, pose: 'looks' }], ['child', 4.4, 0.16, { y: -20 }, 'out'], ['child', 4.56, 0.18, { y: 0 }, 'fall'],
    [folk, 4.6, 0.4, { show: 1 }, 'smooth', 0.08], [folk, 4.6, 0, { pose: 'stands' }], [folk, 5.6, 0, { pose: 'bends' }], ['moses', 5, 0, { pose: 'shows', dx: 10, z: 0.5 }], ['moses', 5, 0.4, { show: 1 }], ['pot-1/fill', 6.2, 0, { show: 1 }], ['pot-1/fill', 6.2, 1.6, { y: 0 }], ['girl', 6, 0, { pose: 'gives' }], ['frost', 6, 3, { show: 0.55 }],
  ] },
  // He who had gathered much had nothing over, and he who had gathered little lacked nothing.
  { verse: '2.16.18', lasts: 9, cues: [
    [`${folk} moses child pot-1`, 0, 0.4, { show: 0 }], ['big', 0.2, 0.4, { up: 1 }], ['girl', 0.2, 0, { pose: 'bends', dx: -118, z: 0.22 }], ['heap-1 heap-2', 0.6, 0, { up: 1 }], ['heap-1', 0.6, 2, { size: 1.5 }], ['heap-2', 0.6, 2, { size: 0.36 }], ['big', 2.6, 0, { pose: 'stands' }], ['girl', 2.6, 0, { pose: 'stands' }], ['girl', 2.8, 0, { face: 1 }], ['omer-1 omer-2', 3, 0.4, { up: 1 }, 'pop'],
    ['omer-1/fill omer-2/fill', 3.8, 0, { show: 1 }], ['omer-1/fill omer-2/fill', 3.8, 2, { y: 0 }, 'even'], ['heap-1', 3.8, 2, { size: 0.05 }, 'even'], ['heap-2', 3.8, 2, { size: 0.05 }, 'even'], ['heap-1 heap-2', 5.8, 0, { up: 0 }], ['big', 6, 0, { face: 1 }], ['big', 6.4, 0, { face: -1 }], ['big', 6.8, 0, { pose: 'shrugs' }], ['girl', 6.6, 0, { pose: 'glad' }], ['girl', 6.6, 0.16, { y: -12 }, 'out'], ['girl', 6.76, 0.18, { y: 0 }, 'fall'], ['sky', 6, 2, 'noon'], ['frost', 6.4, 2.2, { show: 0 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  QUAILS.forEach((name, i) => {
    const flies = beat === EVENING && since < 2.5 + i * 0.14;
    of(`${name}/wing`).turn = flies ? 46 + 46 * swing(time, 26, i) : i === 1 && since > 3.9 && since < 4.4 ? 60 * swing(time, 26) : 0;
  });
  if (beat === EMPTY && since < 1.3) of('child').turn = 5 * swing(time, 4);
}
