// The temple is dedicated, 1 Kings 6–8, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is how still it is. No hammer is heard while it is built. Then the cloud fills it,
// and the house is small under all the stars.

import { DUST, VOICE, puff, sound } from '../walk-kit.js';

const [BUILT, ARK, CLOUD, HEAVEN] = [0, 1, 2, 3];
const STONES = ['ashlar-1', 'ashlar-2', 'ashlar-3', 'ashlar-4', 'ashlar-5', 'ashlar-6'];
const COURSES = ['floor', 'w1', 'w2', 'w3', 'w4', 'roof', 'jachin', 'boaz', 'door'];
const STARS = ['many-1', 'many-2', 'many-3'];
const PLEAS = ['plea', 'plea-2', 'plea-3', 'plea-4', 'plea-5', 'plea-6', 'plea-7', 'plea-8'];
const PEOPLE = { 'one-1': 'man3', 'one-2': 'woman2', 'one-3': 'old', 'one-4': 'woman5', 'one-5': 'young', 'one-6': 'levite' };
const ALL = Object.keys(PEOPLE).join(' ');

export const cast = {
  'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], 'dust-3': DUST['dust-3'], ...VOICE, quarry: { behind: true, over: 0, sharp: 0.7 }, 'cutter-1': { is: 'farmer.strike+hammer', limbs: false, over: 4, shadow: 30 }, 'cutter-2': { is: 'man6.strike+hammer', limbs: false, over: 4, shadow: 30 }, ...Object.fromEntries(STONES.map((name, i) => [name, { ...(i && { like: 'ashlar-1' }), over: 5, shadow: 40 }])),
  house: { over: 1, shadow: 200, sharp: 1.1 }, perch: { over: 8 }, 'perch-2': { like: 'perch', over: 8 }, 'perch-3': { like: 'perch', over: 8 }, borne: { is: 'arkcovenant@80,92*.8 priest2.walk@34 priest.walk@126', limbs: false, over: 5, shadow: 110 },
  holy: { behind: true, over: -10, sharp: 0.8, travels: 40 }, ark: { is: 'arkcovenant', over: 2, lit: true }, 'veil-l': { over: 12 }, 'veil-r': { over: 12 }, 'priest-1': { is: { walks: 'priest2.walk', stands: 'priest2.back', shields: 'priest2.weep', falls: 'priest2.bow' }, over: 6, shadow: 32 }, 'priest-2': { is: { walks: 'priest.walk', stands: 'priest.back', shields: 'priest.weep', falls: 'priest.bow' }, over: 6, shadow: 32 },
  mist: { over: 9, lit: true, sharp: 0.7 }, 'mist-2': { like: 'mist', over: 7, lit: true }, solomon: { is: { stands: 'salomo.back', lifts: 'salomo.backraise', kneels: 'salomo.kneel', prays: 'salomo.raise' }, over: 6, shadow: 36 }, ...Object.fromEntries(Object.entries(PEOPLE).map(([name, look]) => [name, { is: { stands: `${look}.back`, kneels: `${look}.kneel` }, over: 5, shadow: 30 }])),
  'altar-1': { is: 'altarsmoke', over: 3, shadow: 50 }, ...Object.fromEntries(STARS.map((name) => [name, { is: `abraham-covenant/${name}`, behind: true, lit: true }])), ...Object.fromEntries(PLEAS.map((name, i) => [name, { ...(i && { like: 'plea' }), over: 14, lit: true }])),
};

export const first = {
  quarry: { z: 1 }, 'cutter-1': { dx: -70, z: 0.34 }, 'cutter-2': { dx: 76, z: 0.4, face: -1 }, voice: { size: 0.6 }, ...Object.fromEntries(STONES.map((name, i) => [name, { dx: [-20, 20, -12, 14, -24, 24][i], z: 0.33, size: 1 }])), house: { z: 0.56 }, ...Object.fromEntries([...COURSES, 'glow'].map((name) => [`house/${name}`, { show: 0, y: name === 'glow' ? 0 : -70 }])),
  perch: { dx: -230, y: -330, z: 0.5, size: 1.1 }, 'perch-2': { dx: 250, y: -360, z: 0.5, size: 1.1, face: -1 }, 'perch-3': { dx: -260, y: -240, z: 0.5, size: 1.1 }, borne: { dx: -260, z: 0.3 }, holy: { z: 0.7 }, ark: { dx: 0, z: 0.5, size: 0.9, y: 0, show: 0 }, 'veil-l': { dx: -2, z: 0.4 }, 'veil-r': { dx: 2, z: 0.4 },
  'priest-1': { dx: -46, z: 0.44, pose: 'stands' }, 'priest-2': { dx: 46, z: 0.44, pose: 'stands', face: -1 }, mist: { dx: 0, y: 20, z: 0.42, size: 0.1, show: 0 }, 'mist-2': { dx: 0, y: -40, z: 0.6, size: 0.1, show: 0 }, solomon: { dx: 0, z: 0.3, pose: 'stands' }, ...Object.fromEntries(Object.keys(PEOPLE).map((name, i) => [name, { dx: [-140, -98, -62, 62, 98, 140][i], z: [0.14, 0.2, 0.12, 0.12, 0.2, 0.14][i], size: 0.94, pose: 'stands' }])),
  'altar-1': { dx: 0, z: 0.42, size: 0.8 }, ...Object.fromEntries(STARS.map((name) => [name, { y: -540, z: 1.2, size: 0.96, show: 0 }])), ...Object.fromEntries(PLEAS.map((name, i) => [name, { dx: -126 + i * 36, y: -120, z: 0.12, show: 0 }])), world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // It was built of stone that was finished at the quarry. No hammer was heard in the house while it was being built.
  { verse: '11.6.7', lasts: 14, cues: [
    ['quarry', 0, 0.4, { up: 1 }], ['cutter-1 cutter-2 ashlar-1', 0.1, 0.4, { up: 1 }], ...[0.8, 1.6, 2.4].flatMap((at, i) => [[i % 2 ? 'cutter-2' : 'cutter-1', at - 0.3, 0.2, { turn: -10 }], [i % 2 ? 'cutter-2' : 'cutter-1', at - 0.1, 0.1, { turn: 8 }, 'fall'], [i % 2 ? 'cutter-2' : 'cutter-1', at + 0.1, 0.3, { turn: 0 }], ...puff((i % 4) + 1, at, i % 2 ? 20 : -20, 0.32, 0.8), ...sound(at, { dx: i % 2 ? 30 : -30, y: -30, z: 0.3, face: i % 2 ? -1 : 1 })]),
    ['quarry cutter-1 cutter-2', 3.6, 1.4, { dx: -420 }], ['quarry cutter-1 cutter-2', 3.8, 1, { show: 0 }], ['quarry cutter-1 cutter-2', 5, 0, { up: 0 }], ['house', 4, 0, { up: 1 }], ['ashlar-1', 4, 0.6, { show: 0 }], ...COURSES.flatMap((name, i) => { const at = 4.6 + i * 0.86; return [[`house/${name}`, at, 0.35, { show: 1 }], [`house/${name}`, at, 0.85, { y: 0 }, 'out']]; }), ...STONES.slice(1).flatMap((name, i) => { const at = 5 + i * 0.86; return [[name, at, 0, { up: 1, dx: i % 2 ? 230 : -230, z: 0.42 }], [name, at, 1.5, { dx: i % 2 ? 60 : -60, y: -24 - i * 14 }], [name, at + 1.2, 0.3, { show: 0 }]]; }),
    ['sky', 5, 0.8, 'gold'], ['sky', 6.6, 0.8, 'morning'], ['sky', 8.2, 0.8, 'dusk'], ['sky', 9.8, 0.8, 'day'], ['perch', 7.4, 0, { up: 1 }], ['perch', 7.4, 1.5, { dx: -84, y: -176 }], ['perch-2', 9.4, 0, { up: 1 }], ['perch-2', 9.4, 1.5, { dx: 90, y: -192 }], ['perch-3', 11, 0, { up: 1 }], ['perch-3', 11, 1.5, { dx: 20, y: -246 }],
  ] },
  // The priests carried the ark in to its place, under the wings of the cherubim.
  { verse: '11.8.6', lasts: 12.4, cues: [
    ['borne', 0, 0, { up: 1 }], ['borne', 0, 1.8, { dx: 0, z: 0.4 }, 'even'], ['house/glow', 1, 0, { up: 1 }], ['house/door', 1.4, 0.5, { show: 0 }], ['house/glow', 1.4, 0.5, { show: 1 }], ['borne', 1.8, 0.9, { z: 0.54, size: 0.62 }, 'even'], ['borne', 2.5, 0.4, { show: 0 }], ['perch', 1.2, 1.4, { dx: -260, y: -420 }], ['perch-2', 1.4, 1.4, { dx: 270, y: -430 }],
    ['house perch perch-2 perch-3 borne', 3.2, 0.4, { up: 0 }], ['holy veil-l veil-r', 3.2, 0.3, { up: 1 }], ['world', 3.2, 0.6, { night: 0.22 }], ['ark', 3.2, 0, { up: 1, dx: 0, y: -14, z: 0.46, show: 1 }], ['priest-1 priest-2', 3.2, 0, { up: 1 }], ['veil-l', 4, 1.6, { dx: -196 }], ['veil-r', 4, 1.6, { dx: 196 }], ['ark', 5.4, 2, { z: 0.62 }, 'even'], ['priest-1 priest-2', 5.4, 2, { z: 0.58 }, 'even'], ['ark', 7.4, 0.4, { y: 0 }], ['holy/wing-l', 7.8, 1, { turn: -8 }], ['holy/wing-r', 7.8, 1, { turn: 8 }], ['holy/wing-l holy/wing-r', 7.8, 1, { size: 1.12 }], ['priest-1 priest-2', 8.4, 0, { pose: 'walks' }], ['priest-1', 8.4, 0, { face: -1 }], ['priest-2', 8.4, 0, { face: 1 }], ['priest-1', 8.4, 1.6, { dx: -190, z: 0.3 }, 'even'], ['priest-2', 8.4, 1.6, { dx: 190, z: 0.3 }, 'even'], ['veil-l', 10, 1.6, { dx: -2 }], ['veil-r', 10, 1.6, { dx: 2 }],
  ] },
  // When they came out, the cloud filled the house. The priests could not stand there, for the glory of the Lord.
  { verse: '11.8.11', lasts: 9.6, cues: [
    ['priest-1', 0, 0, { dx: -84, z: 0.28, pose: 'stands', face: 1 }], ['priest-2', 0, 0, { dx: 84, z: 0.28, pose: 'stands', face: -1 }], ['mist-2', 0.4, 0, { up: 1, show: 1 }], ['mist-2', 0.4, 2.6, { size: 1.5, y: -60 }, 'out'], ['veil-l', 1, 1.6, { dx: -44 }], ['veil-r', 1, 1.6, { dx: 44 }], ['mist', 1.4, 0, { up: 1, show: 1 }], ['mist', 1.4, 2.4, { size: 1.5 }, 'out'], ['world', 1, 2, { night: 0 }], ['sky', 4, 1, 'dusk'], ['priest-1 priest-2', 2, 0, { pose: 'shields' }], ['priest-1', 2, 1.6, { dx: -100, z: 0.2 }], ['priest-2', 2, 1.6, { dx: 100, z: 0.2 }], ['priest-1 priest-2', 3.6, 0, { pose: 'falls' }], ['mist', 4, 1.4, { size: 3, y: 60 }],
    ['holy veil-l veil-r ark priest-1 priest-2', 5.4, 0, { up: 0 }], ['house', 5.4, 0, { up: 1 }], ['house/door', 5.4, 0, { show: 0 }], ['mist', 5.4, 2.4, { size: 1.1, y: -30, z: 0.55 }], ['mist-2', 5.4, 2.4, { size: 1.5, y: -170 }], ['house/glow', 5.4, 0, { show: 1 }], [ALL, 5.4, 0.6, { up: 1 }], [ALL, 7.6, 0, { pose: 'kneels' }, 'smooth', 0.12],
  ] },
  // «Heaven and the heaven of heavens cannot hold you, how much less this house. Hear, and forgive.»
  { verse: '11.8.27', lasts: 14, cues: [
    ['mist', 0, 2.4, { show: 0 }], ['mist-2', 0, 3, { show: 0, size: 2 }], ['altar-1 solomon', 0, 0.4, { up: 1 }], ['solomon', 1, 0, { pose: 'lifts' }], ['sky', 0.6, 2, 'starry'], ['world', 0.6, 2, { night: 0.3 }], ['house', 4, 5, { z: 2.6 }], ['altar-1', 4, 1.4, { show: 0 }], ['solomon', 4, 5, { z: 0.62 }], [ALL, 4, 5, { z: 0.4 }], [STARS.join(' '), 4, 0, { up: 1 }], ['many-1', 4.4, 1.4, { show: 1 }], ['many-2', 5.8, 1.4, { show: 1 }], ['many-3', 7.2, 1.4, { show: 1 }], [PLEAS.join(' '), 5.4, 0, { up: 1 }], ...PLEAS.flatMap((name, i) => [[name, 5.6 + (i * 5 % 8) * 0.7, 0.4, { show: 1 }], [name, 5.6 + (i * 5 % 8) * 0.7, 5, { y: -330 - ((i * 3) % 8) * 26, dx: (-126 + i * 36) * 0.9 }, 'smooth'], [name, 10.8 + (i % 4) * 0.5, 1.2, { size: 0.6 }]]), ['solomon', 9.4, 0, { pose: 'kneels' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  if (beat === BUILT) ['perch', 'perch-2', 'perch-3'].forEach((name, i) => { of(name).turn = since < 8.9 + i * 2 - (i === 2 ? 0.4 : 0) ? 10 * swing(time, 12, i) : 2 * swing(time, 2, i); });
  if (beat === ARK) { of('ark').size *= 1 + 0.012 * swing(time, 2.4); }
  if (beat === CLOUD || beat === HEAVEN) { of('mist').turn = 2 * swing(time, 0.9); of('mist-2').turn = -2 * swing(time, 0.8); of('house/glow').size = 1 + 0.04 * swing(time, 2); }
  if (beat === HEAVEN) PLEAS.forEach((name, i) => { of(name).dx += 5 * swing(time, 1.6, i); });
}
