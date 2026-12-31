// The covenant with Abram, Genesis 15,1–18, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is an empty cradle. He shows it to God, and is taken out under the stars. He counts
// until they are a people. In the terror of the night God himself goes between the pieces.

import { puff } from '../walk-kit.js';

const [CRADLE, STARS, PIECES, FIRE] = [0, 1, 2, 3];
const MANY = [1, 2, 3, 4, 5, 6].map((n) => `many-${n}`);
/** The pieces lie in two rows, with a way between them. */
const ROWS = [[-104, 0.12], [-92, 0.3], [-82, 0.52], [104, 0.12], [92, 0.3], [82, 0.52]].map(([dx, z], i) => [`piece-${i + 1}`, dx, z]);
const BEASTS = { heifer: ['calf', -96, 0.5], goat: ['goat', -30, 0.3], ram: ['ram', 40, 0.32], dove: ['dove', 104, 0.3] };
const VULTURES = ['vulture-1', 'vulture-2', 'vulture-3'];

export const cast = {
  tent: { is: 'tent', behind: true, over: 1 }, lamp: { is: 'lamp', over: 3 }, 'cradle-1': { over: 5, shadow: 44 }, light: { is: 'fall/light', over: 6, sharp: 0.7 }, ...Object.fromEntries(MANY.map((name) => [name, { sharp: 0.6 }])), 'people-1': { over: 1, sharp: 0.7, travels: 120 },
  abram: { is: { sits: 'abraham.sitsad', shows: 'abraham.point', stands: 'abraham.stand', looks: 'abraham.back', counts: 'abraham.one', kneels: 'abraham.kneel', lifts: 'abraham.backraise', chases: 'abraham.strike+staff', runs: 'abraham.run', sleeps: 'abraham.sleep', holds: 'abraham.heart' }, over: 7, shadow: 30 },
  ...Object.fromEntries(Object.entries(BEASTS).map(([name, [is]]) => [name, { is, over: 4, shadow: 34 }])), ...Object.fromEntries(ROWS.map(([name], i) => [name, { ...(i && { like: 'piece-1' }), behind: true, over: 3 }])), ...Object.fromEntries(VULTURES.map((name, i) => [name, { ...(i && { like: 'vulture-1', limbs: true }), over: 8 }])),
  dark: { is: 'day-1/dark', over: 2, lit: true, sharp: 0.2, travels: 120 }, 'oven-1': { over: 6 }, 'torch-1': { over: 6 }, glow: { is: 'day-6/spark-1', over: 2, sharp: 0.6 },
};

export const first = {
  tent: { dx: -70, z: 0.5, size: 1.5 }, lamp: { dx: 112, z: 0.28 }, 'cradle-1': { dx: 44, z: 0.22 }, 'cradle-1/child': { show: 0 }, 'cradle-1/star': { show: 0, size: 0.2 }, light: { dx: 60, y: -560, z: 0.3, size: 0.5, show: 0 },
  ...Object.fromEntries(MANY.map((name, i) => [name, { dx: 0, y: [-560, -470, -640, -430, -540, -600][i], z: 1.2, size: 0.96, show: 0 }])), 'people-1': { y: 6, z: 0.92, size: 0.9, show: 0 }, abram: { dx: -34, z: 0.22, pose: 'sits' },
  ...Object.fromEntries(Object.entries(BEASTS).map(([name, [, dx, z]]) => [name, { dx: dx + 300, z, size: 0.86, face: -1 }])), ...Object.fromEntries(ROWS.map(([name, dx, z]) => [name, { dx, z, show: 0 }])), ...Object.fromEntries(VULTURES.map((name, i) => [name, { dx: [-300, 320, 90][i], y: [-420, -460, -620][i], z: 0.3, size: 0.8 }])),
  dark: { z: 0.9, y: 60, show: 0 }, 'oven-1': { dx: 6, z: 0.8, size: 0.9, show: 0 }, 'torch-1': { dx: 40, y: -30, z: 0.78, size: 0.9, show: 0 }, glow: { dx: 20, y: -60, z: 0.79, size: 3, show: 0 },
  world: { far: 0 }, sky: { is: 'night' },
};

export const beats = [
  // «You have given me no child.»
  { verse: '1.15.3', lasts: 7.4, cues: [
    ['tent', 0, 0.4, { up: 1 }], ['abram cradle-1 lamp', 0.2, 0.4, { up: 1 }, 'pop', 0.1], ['world', 0, 0.2, { night: 0.2 }], ['cradle-1', 1, 0.5, { turn: 7 }], ['cradle-1', 1.5, 0.6, { turn: -5 }], ['cradle-1', 2.1, 0.6, { turn: 0 }],
    ['light', 2, 0, { up: 1 }], ['light', 2, 1.5, { show: 1, y: -330 }, 'out'], ['abram', 3.4, 0, { pose: 'stands' }], ['abram', 4, 0, { pose: 'shows' }], ['cradle-1', 4.3, 0.4, { turn: 14 }], ['cradle-1', 4.9, 0.5, { turn: 0 }], ['abram', 6, 0, { pose: 'holds' }],
  ] },
  // «Look up at the sky and count the stars, if you can. So many your children will be.»
  { verse: '1.15.5', lasts: 11.4, cues: [
    ['tent lamp cradle-1', 0, 0.4, { up: 0 }], ['light', 0, 0.9, { y: -520, dx: 0, show: 0 }], ['sky', 0, 1, 'deep'], ['abram', 0.1, 0.8, { dx: 0, z: 0.2 }], ['abram', 0.9, 0, { pose: 'looks' }], [MANY.join(' '), 0, 0, { up: 1 }], ['many-1', 0.8, 1, { show: 1 }],
    ['abram', 1.8, 0, { pose: 'counts', face: 1 }], ['abram', 2.2, 0, { face: -1 }], ['abram', 2.6, 0, { face: 1 }], ['many-2', 2.4, 0.8, { show: 1 }], ['abram', 3, 0, { face: -1 }], ['many-3', 3.3, 0.8, { show: 1 }], ['abram', 3.4, 0, { face: 1 }], ['many-4 many-5 many-6', 4, 1.2, { show: 1 }, 'smooth', 0.4], ['abram', 4.6, 0, { pose: 'looks' }],
    // They come down, and are people.
    ...MANY.map((name, i) => [name, 5.6 + i * 0.16, 1.7, { y: -86, z: 1, size: 0.8 }]), ['people-1', 6.8, 0, { up: 1 }], ['people-1', 6.8, 1.2, { show: 1 }], [MANY.join(' '), 7, 0.8, { show: 0 }], ['many-1 many-2 many-3', 8.6, 0, { y: -540, z: 1.2, size: 0.96 }], ['many-1 many-2 many-3', 8.7, 1.4, { show: 1 }], ['abram', 8.4, 0, { pose: 'lifts' }], ['abram', 10.2, 0, { pose: 'kneels', face: 1 }],
  ] },
  // He laid each half against the other. The birds of prey came down, and Abram drove them away.
  { verse: '1.15.11', lasts: 10.4, cues: [
    [`people-1 ${MANY.slice(0, 3).join(' ')}`, 0, 0.6, { show: 0 }], ['sky', 0, 1, 'day'], ['abram', 0.3, 0, { pose: 'stands', face: 1 }], ['abram', 0.3, 0.6, { dx: -130, z: 0.4 }], ...Object.entries(BEASTS).flatMap(([name, [, dx]], i) => [[name, 0.3 + i * 0.15, 0, { up: 1, jumps: 5 }], [name, 0.3 + i * 0.15, 1.5, { dx }, 'even'], [name, 1.8 + i * 0.15, 0, { jumps: 0 }]]),
    // The night falls between what they were and what lies there.
    ['sky', 2.6, 1, 'dusk'], ['world', 2.6, 0.9, { night: 0.5 }], ['heifer goat ram dove', 3, 0.7, { show: 0 }], [ROWS.map(([name]) => name).join(' '), 3.1, 0, { up: 1 }], [ROWS.map(([name]) => name).join(' '), 3.1, 0.9, { show: 1 }],
    [VULTURES.join(' '), 4.2, 0, { up: 1 }], ['vulture-1', 4.2, 1.4, { dx: -86, y: -90 }], ['vulture-2', 4.4, 1.4, { dx: 96, y: -100 }], ['vulture-3', 4.7, 1.4, { dx: 20, y: -170 }], ['abram', 5, 0, { pose: 'runs', face: 1 }], ['abram', 5, 0.6, { dx: -20, z: 0.24 }, 'even'], ['abram', 5.6, 0, { pose: 'chases', face: -1 }], ['vulture-1', 5.9, 1.2, { dx: -340, y: -420 }, 'out'], ['abram', 6.4, 0, { face: 1 }], ['vulture-2', 6.6, 1.2, { dx: 360, y: -440 }, 'out'], ['vulture-3', 6.9, 1.3, { dx: 120, y: -640 }, 'out'],
    ['sky', 7, 1.4, 'void'], ['dark', 7.2, 0, { up: 1 }], ['dark', 7.2, 1.6, { show: 0.7 }], ['world', 7.2, 1.6, { night: 0.8 }], ['abram', 8, 0, { pose: 'holds' }], ['abram', 8.6, 0, { pose: 'sleeps', dx: -34, z: 0.1 }],
  ] },
  // A smoking oven and a flaming torch went between the pieces.
  { verse: '1.15.17', lasts: 10.6, cues: [
    ['oven-1 torch-1 glow', 0.8, 0, { up: 1 }], ['oven-1 torch-1', 0.8, 0.9, { show: 1 }], ['glow', 0.8, 0.9, { show: 0.5 }], ['oven-1', 1.2, 4.6, { dx: -14, z: 0.2, size: 1.05 }, 'even'], ['torch-1', 1.2, 4.6, { dx: 34, z: 0.18, size: 1.05 }, 'even'], ['glow', 1.2, 4.6, { dx: 10, z: 0.21 }, 'even'], ['world', 2, 3.6, { night: 0.5 }],
    ...ROWS.map(([name], i) => [name, 3.6 + (i % 3 === 2 ? 0 : i % 3 === 1 ? 1 : 2), 0.8, { show: 0.55 }]), ['oven-1 torch-1 glow', 6, 1, { show: 0 }], ['dark', 6.6, 1.6, { show: 0 }], ['sky', 6.8, 1.6, 'night'], ['world', 6.8, 1.6, { night: 0.1 }], [ROWS.map(([name]) => name).join(' '), 6.6, 0.8, { show: 0 }],
    // The cradle is still empty. There is a star in it.
    ['cradle-1', 7.6, 0, { dx: 58, z: 0.24 }], ['cradle-1', 7.6, 0.5, { up: 1 }, 'pop'], ['cradle-1/star', 8.4, 0.2, { show: 1 }], ['cradle-1/star', 8.4, 0.6, { size: 1.2 }, 'pop'], ['many-1 many-2 many-4', 7.4, 1.4, { show: 1 }], ['many-4', 7.3, 0, { y: -480, z: 1.2, size: 0.96 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('light').size *= 1 + 0.05 * swing(time, 2.4);
  of('light/rays').turn = time * 12;
  MANY.forEach((name, i) => { of(name).show *= 0.84 + 0.16 * swing(time, 1.6 + i * 0.3, i); });
  if (beat === STARS || beat === PIECES) { of('people-1').dx = -26 * Math.max(0, since - 6.8); of('people-1').y += 2 * Math.abs(swing(time, 5)); }
  for (const [i, name] of VULTURES.entries()) { of(`${name}/l`).turn += 20 * swing(time, 5.4, i); of(`${name}/r`).turn -= 20 * swing(time, 5.4, i); }
  of('torch-1/flame').wide = 1 + 0.14 * swing(time, 10);
  of('torch-1').y += 5 * swing(time, 2.2);
  of('oven-1/smoke').wide = 1 + 0.12 * swing(time, 1.7);
  of('cradle-1/star').size *= 1 + 0.1 * swing(time, 3);
  if (beat === FIRE && since > 8) of('cradle-1').turn = 3 * swing(time, 1.6);
}
