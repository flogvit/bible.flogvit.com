// The bow in the clouds, Genesis 8,15–9,17, as it is told at its stop on the walk (docs/claude/vandring.md).
// It is a moment. They come out, and look up at the next cloud as one does who has seen a flood. Then the
// bow is set in it, one colour at a time.

const [OUT, BOW] = [0, 1];
const BANDS = [1, 2, 3, 4, 5, 6, 7].map((n) => `bow/b${n}`);
/** Those who come out: which drawing, where they go, how far off, how large, and which way they look. */
const COMES = {
  lion: ['lion', -96, 0.14, 0.6, -1], sheep: ['sheep', 58, 0.1, 0.8, 1], zebra: ['flood/zebra-1', 236, 0.32, 0.8, 1], elephant: ['flood/elephant-1', -196, 0.34, 0.8, -1], deer: ['deer', 128, 0.22, 0.9, 1], bear: ['bear', -300, 0.2, 0.8, -1], cow: ['cow', 330, 0.18, 0.8, 1], ostrich: ['ostrich', 280, 0.3, 0.8, 1], fox: ['fox', -210, 0.08, 0.7, -1],
};
const FAMILY = { noah: [-34, 0.3], wife: [10, 0.31], sem: [54, 0.36], ham: [-82, 0.37] };

export const cast = {
  ararat: { is: 'flood/ararat', behind: true, sharp: 0.7, travels: 60 }, ark: { is: 'flood/ark', behind: true, over: 1 }, bow: { sharp: 0.4 }, 'thunder-1': { over: 1, sharp: 0.7 }, 'thunder-2': { like: 'thunder-1', over: 1, sharp: 0.7 }, 'thunder-3': { like: 'thunder-1', over: 1, sharp: 0.7 },
  ...Object.fromEntries(Object.entries(COMES).map(([name, [is]]) => [name, { is, over: 4, shadow: 34 }])), snail: { is: 'flood/snail-1', over: 6, sharp: 1.3 }, dove: { is: 'day-5/bird-1', over: 5 },
  noah: { is: { stands: 'noah.stand', covers: 'noah.kneelsad', lifts: 'noah.raise' }, over: 5, shadow: 30 }, wife: { is: { stands: 'oldwoman.stand', covers: 'oldwoman.kneelsad', lifts: 'oldwoman.raise' }, over: 5, shadow: 30 }, sem: { is: { stands: 'sem.stand', covers: 'sem.kneelsad', lifts: 'sem.raise' }, over: 5, shadow: 30 }, ham: { is: { stands: 'kam.stand', covers: 'kam.kneelsad', lifts: 'kam.raise' }, over: 5, shadow: 30 },
};

export const first = {
  ararat: { z: 1 }, ark: { dx: 10, z: 0.86, size: 0.8 }, 'ark/door': { show: 0 }, bow: { dx: -130, y: 170, z: 2.2 }, 'bow/glow': { show: 0 }, ...Object.fromEntries(BANDS.map((name) => [name, { turn: -182 }])),
  'thunder-1': { x: 0, y: -330, z: 1.6, size: 0.3, show: 0 }, 'thunder-2': { x: -190, y: -380, z: 1.7, size: 0.3, show: 0 }, 'thunder-3': { x: 250, y: -400, z: 1.8, size: 0.3, show: 0 },
  ...Object.fromEntries(Object.entries(COMES).map(([name, [, , , , face]]) => [name, { dx: 10, z: 0.8, size: 0.2, face }])), snail: { dx: 26, z: 0.3, size: 0.6 }, dove: { dx: 10, y: -200, z: 0.8, size: 0.4 },
  ...Object.fromEntries(Object.keys(FAMILY).map((name) => [name, { dx: 10, z: 0.8, size: 0.6, pose: 'stands' }])),
  world: { far: 0 }, sky: { is: 'morning' },
};

export const beats = [
  // Everything that moves on the earth came out of the ark, kind by kind.
  { verse: '1.8.19', lasts: 6.6, cues: [
    ['ararat ark', 0, 0.3, { up: 1 }], ...Object.entries(COMES).flatMap(([name, [, dx, z, size]], i) => [[name, 0.3 + i * 0.22, 0, { up: 1, jumps: 5 }], [name, 0.3 + i * 0.22, 1.9, { dx, z, size }, 'out'], [name, 2.3 + i * 0.22, 0, { jumps: 0 }]]),
    ['dove', 0.6, 0, { up: 1 }], ['dove', 0.6, 2.4, { dx: -260, y: -470, z: 0.4, size: 0.8 }], ...Object.entries(FAMILY).flatMap(([name, [dx, z]], i) => [[name, 1.6 + i * 0.2, 0, { up: 1, steps: 0.4 }], [name, 1.6 + i * 0.2, 1.5, { dx, z, size: 0.92 }, 'even'], [name, 3.1 + i * 0.2, 0, { steps: 0 }]]), ['snail', 2.6, 0.4, { up: 1 }, 'pop'],
    // And then there is a cloud again.
    ['thunder-1 thunder-2 thunder-3', 3.6, 0, { up: 1 }], ['thunder-1 thunder-2 thunder-3', 3.6, 1.5, { show: 1, size: 1.1 }, 'out', 0.2], ['sky', 3.6, 1.6, 'storm'], ['world', 3.6, 1.6, { night: 0.3 }], ['noah wife sem ham', 5, 0, { pose: 'covers' }], [Object.keys(COMES).join(' '), 5, 0.2, { size: 0.5 }, 'smooth', 0.02],
  ] },
  // «I have set my bow in the clouds. It is the sign of the covenant between me and the earth.»
  { verse: '1.9.13', lasts: 9.4, cues: [
    ['bow', 0.2, 0, { up: 1 }], ...BANDS.map((name, i) => [name, 0.4 + i * 0.42, 1.7, { turn: 0 }]), ['bow/glow', 3.4, 1.2, { show: 1 }], ['sky', 1.4, 2.6, 'morning'], ['world', 1.4, 2.4, { night: 0 }], ['thunder-1', 3, 2.4, { y: -400, size: 0.9, show: 0.85 }], ['thunder-2 thunder-3', 2.6, 1.8, { show: 0 }],
    ...Object.entries(COMES).map(([name, [, , , size]], i) => [name, 2.2 + i * 0.1, 0.4, { size }, 'pop']), ['noah', 2.4, 0, { pose: 'stands' }], ['wife sem ham', 2.8, 0, { pose: 'stands' }], ['noah wife sem ham', 4, 0, { pose: 'lifts' }], [`${Object.keys(COMES).join(' ')}`, 4.4, 0, { jumps: 4.6 }], [`${Object.keys(COMES).join(' ')}`, 6.6, 0.2, { jumps: 0 }],
    ['snail', 5, 4, { dx: 0, z: 0.2 }, 'even'], ['snail/horns', 5.4, 0.3, { turn: 12 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  for (const name of ['wing-f', 'wing-b']) Object.assign(of(`dove/${name}`), { turn: 26 * swing(time, 11), size: 0.86 + 0.14 * swing(time, 11) });
  if (beat === BOW) of('dove').dx += 40 * swing(since, 0.7);
  if (beat === OUT && since > 5) for (const name of [...Object.keys(COMES), ...Object.keys(FAMILY)]) of(name).dx += 0.8 * swing(time, 26, name.length);
  of('elephant/ear').wide = 0.8 + 0.2 * swing(time, 2.1);
  of('elephant/trunk').turn += beat === BOW && since > 4.2 && since < 6 ? -70 : 4 * swing(time, 1.5);
  of('zebra/head').turn += 4 * swing(time, 1.3);
}
