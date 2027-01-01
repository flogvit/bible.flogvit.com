// Patmos, Revelation 1, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is seven lights on the other side of the sea. He cannot come to them, but the one he hears behind him is standing among them.

import { VOICE, sound, thump } from '../walk-kit.js';

const [ALONE, BEHIND, WRITES] = [0, 1, 2];
/** The seven lampstands: from the left, how high up on the rock, how far off. */
const STANDS = { 'stand-1': [-178, -30, 0.5], 'stand-2': [-128, -26, 0.46], 'stand-3': [-80, -14, 0.42], 'stand-4': [72, -6, 0.42], 'stand-5': [118, -22, 0.46], 'stand-6': [164, -34, 0.5], 'stand-7': [212, -36, 0.54] };
const NAMES = Object.keys(STANDS);
/** The seven towns, from the left, as they stand on the coast. */
const TOWNS = [-250, -170, -96, -20, 62, 146, 236];
const LOOK = 'jesus.X:linen/saffron,bare,h5';
const OLD = 'johannes-apostel.X:h5,beard';
const as = (who, pose) => who.replace('X', pose);

export const cast = {
  ...VOICE, coast: { behind: true, over: 0, lit: 'c1 c2 c3 c4 c5 c6 c7', sharp: 0.8 }, crag: { behind: true, over: 1 }, 'wave-1': { is: 'jonah-nineveh/wave-1', over: 14 }, 'wave-2': { like: 'wave-1', limbs: true, behind: true, over: 2 }, john: { is: { looks: as(OLD, 'back'), reaches: as(OLD, 'backraise'), sits: as(OLD, 'sit'), breaks: `${as(OLD, 'sitraise')}+bread`, starts: as(OLD, 'sitraise'), falls: as(OLD, 'sleep'), wakes: as(OLD, 'kneel'), writes: `${as(OLD, 'sit')}+openscroll` }, over: 9, sharp: 1.2, shadow: 28 }, piece: { is: 'bread', over: 8, sharp: 1.2 },
  'stand-1': { over: 4, lit: 'glow flame', sharp: 1.1 }, ...Object.fromEntries(NAMES.slice(1).map((name) => [name, { like: 'stand-1', limbs: true, over: 4, lit: 'glow flame', sharp: 1.1 }])), glow: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 }, risen: { is: { stands: as(LOOK, 'stand'), holds: as(LOOK, 'raise'), tends: as(LOOK, 'tend') }, over: 7, lit: true, sharp: 1.3 }, stars: { over: 12, lit: true, sharp: 1.4 },
};

export const first = {
  coast: { z: 2.4 }, crag: { z: 0.56 }, 'wave-1': { y: 96, z: 0.12 }, 'wave-2': { y: 60, z: 0.9, size: 1.4 }, john: { dx: -40, y: 0, z: 0.44, pose: 'looks' }, piece: { dx: -36, y: -96, z: 0.42, size: 0.8, show: 0 }, ...Object.fromEntries(NAMES.map((name) => { const [dx, y, z] = STANDS[name]; return [name, { dx, y, z, size: 0.66 }]; })), glow: { dx: 0, y: -100, z: 0.5, size: 0.3, show: 0 }, risen: { dx: 0, y: 0, z: 0.44, size: 0.9, show: 0 }, stars: { dx: 48, y: -146, z: 0.4 }, ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [`stars/s${n}`, { show: 0, size: 0.3 }])), world: { far: 0 }, sky: { is: 'dawn' },
};

export const beats = [
  // I, John, your brother, who share with you in the trouble and the kingdom, was on the island called Patmos.
  { verse: '66.1.9', lasts: 13, cues: [
    ['coast crag', 0, 0.5, { up: 1 }], ['wave-1 wave-2', 0.2, 0.6, { up: 1 }], ['john', 0.4, 0.4, { up: 1 }], ['john', 2, 0, { pose: 'reaches' }], ...TOWNS.flatMap((_, i) => [[`coast/c${i + 1}`, 2 + i * 0.34, 0.24, { size: 1.9 }], [`coast/c${i + 1}`, 2.3 + i * 0.34, 0.6, { size: 1 }]]), ['john', 5.2, 0, { pose: 'looks' }], ['john', 6, 0, { pose: 'sits' }], ['john', 7, 0, { pose: 'breaks' }], ['john', 9, 0, { pose: 'sits' }], ['piece', 9, 0, { up: 1, show: 1 }], ['piece', 9.1, 0.9, { dx: 50, y: -8 }], ['world', 0, 0, { at: 'john', up: 50 }], ['world', 8, 3, { zoom: 1.16 }],
  ] },
  // I heard behind me a loud voice, like the sound of a trumpet. I turned, and saw seven lampstands of gold, and among them one like a son of man. In his right hand he held seven stars, and his face was like the sun.
  { verse: '66.1.10-16', lasts: 19.4, cues: [
    ['world', 0, 1, { zoom: 1 }], ...sound(0.6, { dx: 0, y: -120, z: 0.7, size: 2 }), ...thump(0.6, 3), ['john', 0.9, 0, { pose: 'starts' }], ...sound(1.9, { dx: 0, y: -120, z: 0.7, size: 2.4 }), ['sky', 1.8, 1.4, 'starry'], ['world', 1.8, 1.4, { night: 0.2 }], ['piece', 2.6, 0.4, { show: 0 }], ['john', 2.8, 0, { pose: 'looks' }], ['john', 2.8, 0.6, { dx: -66, y: 14, z: 0.36 }], ...NAMES.map((name, i) => [name, 3.4 + [3, 1, 0, 0.5, 1.5, 2.5, 3.5][i] * 0.42, 0.5, { up: 1 }, 'pop']),
    ['glow', 5.6, 0, { up: 1 }], ['glow', 5.6, 2, { show: 1, size: 1.3 }], ['risen', 6.2, 0, { up: 1 }], ['risen', 6.2, 1.4, { show: 1, size: 1.14 }], ['wave-2', 8, 1.8, { y: -150 }, 'out'], ['wave-1', 8.2, 1.4, { y: 24 }, 'out'], ...thump(8.4, 3), ...sound(8.4, { dx: 0, y: -130, z: 0.42, size: 1.8 }), ...thump(9.6, 3), ['wave-2', 10.6, 1.6, { y: 60 }], ['wave-1', 10.6, 1.6, { y: 96 }], ['risen', 11.4, 0, { pose: 'holds' }], ['stars', 11.4, 0, { up: 1 }], ...[1, 2, 3, 4, 5, 6, 7].map((n) => [`stars/s${n}`, 11.6 + n * 0.22, 0.4, { show: 1, size: 1 }, 'pop']), ['sky', 14, 1.4, 'blinding'], ['world', 14, 1.2, { night: 0 }], ['glow', 14, 1.6, { size: 2.6 }], ['john', 16, 0, { pose: 'falls' }], ...thump(16.2, 3),
  ] },
  // I fell at his feet as though dead. He laid his right hand on me and said: «Do not be afraid! I am the living one. Write what you have seen.»
  { verse: '66.1.17-19', lasts: 15.6, cues: [
    ['sky', 0.6, 1.6, 'dawn'], ['glow', 0.6, 1.6, { size: 1.3, show: 0.8 }], ['stars', 1, 1, { dx: 34, y: -126 }], ['risen', 1.4, 0, { pose: 'tends', face: -1 }], ['risen', 1.4, 0.8, { dx: 16, y: 8, z: 0.38 }], ['stars', 1.4, 0.6, { dx: 60, y: -84, z: 0.36 }], ['john', 4.2, 0, { pose: 'wakes' }], ['risen', 5.8, 0, { pose: 'stands', face: 1 }], ['risen', 5.8, 0.7, { dx: 24, y: 0, z: 0.44 }], ['stars', 5.8, 0.7, { dx: 66, y: -100, z: 0.4 }], ['john', 6.4, 0, { pose: 'writes' }], ['john', 6.4, 0.4, { dx: -58 }],
    ...TOWNS.flatMap((x, i) => [[`stars/s${i + 1}`, 8 + i * 0.42, 1.5, { x: x * 0.45 - 66, y: -92, size: 0.7 }], [`stars/s${i + 1}`, 9.4 + i * 0.42, 0.3, { show: 0 }], [`coast/c${i + 1}`, 9.4 + i * 0.42, 0.5, { size: 2.1 }, 'pop']]),
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('wave-1').x += 34 * swing(time, 0.7); of('wave-1').y += 6 * swing(time, 1.4); of('wave-2').x += 28 * swing(time, 0.6, 2);
  for (const [i, name] of NAMES.entries()) { of(`${name}/flame`).turn += 5 * swing(time, 6, i); of(`${name}/glow`).size *= 1 + 0.06 * swing(time, 2.4, i * 1.3); }
  if (beat === BEHIND || beat === WRITES) { of('stars').turn += 4 * swing(time, 1.2); of('glow').size *= 1 + 0.03 * swing(time, 1.6); }
  if (beat === ALONE) of('john').turn += 0.6 * swing(time, 1.2);
}
