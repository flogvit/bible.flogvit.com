// Deborah, Judges 4–5, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is iron. Nine hundred chariots of it, and they are what everyone is afraid of, until
// it rains. The last of the iron men asks a woman for water.

import { thump } from '../walk-kit.js';

const [RAIN, SONG] = [2, 4];
/** The chariots: [to the side, how far away]. */
const IRON = [[-70, 0.5], [90, 0.44], [-170, 0.6], [190, 0.62], [10, 0.72], [-290, 0.5], [320, 0.5]];
const iron = IRON.map((_, i) => `iron-${i + 1}`).join(' ');
const FOLK = [['man5', -96, 0.26], ['woman3', 104, 0.24], ['old2', 146, 0.32], ['man7', -142, 0.34], ['young2', -190, 0.26], ['woman6', 200, 0.3], ['girl2', 66, 0.36], ['man3', -58, 0.38]];
const folk = FOLK.map((_, i) => `one-${i + 1}`).join(' ');

export const cast = {
  palm: { is: 'x-palm', behind: true, over: 1, shadow: 50 }, tabor: { behind: true, over: 0, sharp: 0.6, travels: 60 }, mud: { over: 1, sharp: 0.6, travels: 30 }, 'mud-2': { like: 'mud', over: 8, sharp: 0.6, travels: 30 }, ...Object.fromEntries(IRON.map((_, i) => [`iron-${i + 1}`, i ? { like: 'iron-1', limbs: true, over: 3 } : { over: 3 }])), 'rush-1': { over: 2, sharp: 0.9 }, 'rush-2': { like: 'rush-1', over: 2, sharp: 0.9 }, 'rush-3': { like: 'rush-1', over: 2, sharp: 0.9 },
  deborah: { is: { sits: 'debora.sit', judges: 'debora.sittalk', stands: 'debora.stand', points: 'debora.point', walks: 'debora.walk', sings: 'debora.raise+timbrel' }, over: 6, shadow: 34 }, barak: { is: { fears: 'barak.heart', asks: 'barak.reach', walks: 'barak.walk', calls: 'barak.up+sword', stands: 'barak.stand', sings: 'barak.raise' }, over: 6, shadow: 30 },
  ...Object.fromEntries(FOLK.map(([look], i) => [`one-${i + 1}`, { is: { asks: `${look}.reach`, stands: `${look}.stand`, fears: `${look}.weep`, sings: i % 2 ? `${look}.dance` : `${look}.raise` }, over: 4 + (i % 2), shadow: 28 }])),
  sisera: { is: { runs: 'sisera.run', stands: 'sisera.stand', drinks: 'sisera.sit+cup', sleeps: 'sisera.sleep' }, over: 7, shadow: 30 }, jael: { is: { calls: 'jael.reach', gives: 'jael.give+jar', covers: 'jael.bend', stands: 'jael.stand', holds: 'jael.guard+hammer', points: 'jael.point' }, over: 7, shadow: 30 }, tent: { is: 'joseph-sold/tent', behind: true, lit: 'glow', over: 1 }, 'tent-in': { behind: true, over: 0, sharp: 0.6, travels: 40 }, peg: { over: 9 }, lamp: { is: 'samuel-called/lamp-1', lit: 'glow flame', over: 6 }, rug: { is: 'isaac-birth/cloth-1', over: 3 },
};

export const first = {
  palm: { dx: 34, z: 0.5, size: 1.5 }, tabor: { dx: 60, z: 1.1, y: 260 }, mud: { z: 0.66, y: 110, show: 0 }, 'mud-2': { z: 0.3, y: 60, show: 0 }, ...Object.fromEntries(IRON.map(([dx, z], i) => [`iron-${i + 1}`, { dx: dx - 620, z, size: 1.04 }])), 'rush-1': { dx: 20, y: -130, z: 1.08, size: 0.7 }, 'rush-2': { dx: -70, y: -150, z: 1.09, size: 0.7, face: -1 }, 'rush-3': { dx: 110, y: -150, z: 1.09, size: 0.7 },
  deborah: { dx: 20, z: 0.3, pose: 'sits' }, barak: { dx: -200, z: 0.24, pose: 'fears' }, ...Object.fromEntries(FOLK.map(([, dx, z], i) => [`one-${i + 1}`, { dx, z, face: dx > 0 ? -1 : 1, pose: 'asks' }])), sisera: { dx: 10, z: 0.46, pose: 'runs' }, jael: { dx: 60, z: 0.34, face: -1, pose: 'calls' }, tent: { dx: 40, z: 0.72, size: 1 }, 'tent/glow': { show: 0 }, 'tent-in': { dx: 20, z: 0.6 }, peg: { dx: 92, y: -4, z: 0.2, size: 1.1, show: 0 }, lamp: { dx: -96, z: 0.4, size: 0.66 }, rug: { dx: -8, y: -30, z: 0.19, size: 0.1, show: 0 }, world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // Sisera had nine hundred chariots of iron. She sat under Deborah's palm, and they came up to her.
  { verse: '7.4.5', lasts: 8.6, cues: [
    ['palm', 0, 0.4, { up: 1 }, 'pop'], ['deborah', 0.2, 0.4, { up: 1 }], [folk, 0.4, 0.4, { up: 1 }, 'pop', 0.05], ['deborah', 1.4, 0, { pose: 'judges' }], ['deborah', 2, 0, { face: -1 }], ['deborah', 2.8, 0, { face: 1 }], ['one-1 one-4', 2.6, 0, { pose: 'stands' }], ['one-2 one-3', 3.4, 0, { pose: 'stands' }],
    // Behind them it thunders, and it is not the weather.
    [iron, 4, 0, { up: 1, z: 1.05, size: 0.8 }], ...IRON.map(([dx], i) => [`iron-${i + 1}`, 4 + i * 0.1, 3.8, { dx: dx * 1.7 + 760 }, 'even']), ['air', 4, 0.6, { dust: 0.8 }], ['world', 4.2, 0.6, { shake: 3 }], [folk, 4.8, 0, { pose: 'fears' }], ['deborah', 5, 0, { pose: 'sits' }], ['world', 7.4, 0.6, { shake: 0 }], ['air', 7.4, 0.8, { dust: 0 }],
  ] },
  // «If you will go with me, I will go. But if you will not go with me, I will not go.»
  { verse: '7.4.8', lasts: 9.4, cues: [
    [iron, 0, 0, { up: 0 }], [folk, 0.2, 0, { pose: 'stands' }], ['one-1 one-8 one-4 one-5', 0.2, 0.6, { dx: -230 }], ['barak', 0.6, 0, { up: 1 }], ['barak', 0.6, 1, { dx: -64 }, 'even'], ['deborah', 1.8, 0, { pose: 'points' }], ['deborah', 1.8, 0, { face: 1 }], ['barak', 2.6, 0, { face: 1 }], ['barak', 3.2, 0, { face: -1 }], ['barak', 3.8, 0, { face: 1, pose: 'asks' }], ['deborah', 5, 0, { pose: 'stands' }], ['deborah', 5, 0.16, { y: -10 }, 'out'], ['deborah', 5.16, 0.18, { y: 0 }, 'fall'],
    ['tabor', 5.4, 0, { up: 1 }], ['tabor', 5.4, 1.2, { y: 0 }, 'out'], ['deborah barak', 6, 0, { pose: 'walks' }], ['deborah', 6, 3.2, { dx: 70, z: 0.8, size: 0.84 }, 'even'], ['barak', 6, 3.2, { dx: 20, z: 0.78, size: 0.84 }, 'even'], ['palm', 5.6, 0.6, { up: 0 }], ['rush-1 rush-2 rush-3', 7, 0.6, { up: 1 }, 'smooth', 0.2],
  ] },
  // «Up! This is the day!» The earth shook, the clouds dropped water. Sisera got down from his chariot and fled.
  { verse: '7.4.14', lasts: 12.4, cues: [
    [folk, 0, 0.4, { up: 0 }], ['barak', 0.2, 0, { pose: 'calls', dx: 30, z: 1.04, y: -150, size: 0.8 }], ['deborah', 0.2, 0, { pose: 'points', dx: 74, z: 1.04, y: -150, size: 0.8, face: -1 }], [iron, 0.4, 0, { up: 1 }], ...IRON.map(([dx, z], i) => [`iron-${i + 1}`, 0.4, 0, { dx: dx - 560, z, size: 1.04 }]), ...IRON.map(([dx], i) => [`iron-${i + 1}`, 0.5 + i * 0.12, 2.8, { dx }, 'even']), ['world', 0.6, 0.6, { shake: 3 }], ['sky', 1.4, 1.6, 'storm'], ['air', 2.4, 1, { rain: 1 }], ['world', 2.4, 1.4, { night: 0.22 }],
    // The ground will not carry iron any more.
    ['mud mud-2', 3, 0, { up: 1 }], ['mud mud-2', 3, 1, { show: 1 }], ['mud', 3, 3, { y: -14 }], ['mud-2', 3, 3, { y: -6 }], ...IRON.map((_, i) => [`iron-${i + 1}`, 3.6 + i * 0.14, 2.6, { y: 40, turn: [-9, 12, -14, 8, -10, 11, -8][i] }]), ['rush-1', 5, 2.4, { y: 0, z: 0.8, size: 1.1 }, 'fall'], ['rush-2', 5.2, 2.4, { y: 0, z: 0.82, size: 1.1, dx: -170 }, 'fall'], ['rush-3', 5.4, 2.4, { y: 0, z: 0.82, size: 1.1, dx: 200 }, 'fall'], ['world', 7, 0.8, { shake: 1 }],
    ['sisera', 7.6, 0, { up: 1 }], ['sisera', 7.6, 0.4, { y: -20 }, 'out'], ['sisera', 8, 0.2, { y: 0, z: 0.26 }, 'fall'], ['sisera', 8.2, 2.6, { dx: 300, z: 0.2 }, 'even'], ['world', 9.6, 1, { shake: 0 }], ['air', 10, 1.6, { rain: 0.3 }],
  ] },
  // Jael went out to meet him: «Come in, my lord. Do not be afraid.» She took a tent peg, and a hammer in her hand.
  { verse: '7.4.21', lasts: 14, cues: [
    [`${iron} mud mud-2 tabor rush-1 rush-2 rush-3 barak deborah`, 0, 0.4, { up: 0 }], ['air', 0, 1, { rain: 0 }], ['sky', 0, 1, 'dusk'], ['world', 0, 0.8, { night: 0.1 }], ['tent', 0.1, 0.4, { up: 1 }], ['jael', 0.3, 0.4, { up: 1 }], ['sisera', 0.3, 0, { dx: -230, z: 0.32, face: 1 }], ['sisera', 0.5, 1.2, { dx: -10 }, 'even'], ['sisera', 1.7, 0, { pose: 'stands' }], ['jael', 2.2, 0, { face: 1 }], ['sisera', 2.4, 0.8, { dx: 30, z: 0.6, size: 0.8 }, 'even'], ['jael', 2.6, 0.8, { dx: 56, z: 0.58, size: 0.8 }, 'even'], ['sisera jael', 3.2, 0.2, { show: 0 }],
    ['tent-in', 3.6, 0.3, { up: 1 }], ['tent', 3.7, 0, { up: 0 }], ['lamp', 3.6, 0.3, { up: 1 }], ['sky', 3.8, 1, 'night'], ['world', 3.7, 0.6, { night: 0.3 }], ['sisera', 3.8, 0, { dx: 8, z: 0.26, size: 1, pose: 'drinks', face: 1 }], ['jael', 3.8, 0, { dx: 96, z: 0.26, size: 1, pose: 'gives', face: -1 }], ['sisera jael', 3.8, 0.3, { show: 1 }], ['sisera', 5.4, 0, { pose: 'sleeps', dx: 0, z: 0.2 }], ['jael', 5.6, 0, { pose: 'covers' }], ['jael', 5.6, 0.4, { dx: 60 }], ['rug', 5.8, 0, { up: 1 }], ['rug', 5.8, 0.3, { show: 1 }], ['rug', 5.8, 0.6, { size: 0.9, y: -14 }, 'out'], ['jael', 7, 0, { pose: 'stands' }], ['jael', 7, 0.6, { dx: 92, z: 0.24 }],
    // She stands in the opening, where he asked her to stand. And then the lamp goes out.
    ['jael', 8.2, 0, { pose: 'holds' }], ['peg', 8.2, 0, { up: 1, y: -66, dx: 116, z: 0.235 }], ['peg', 8.2, 0.3, { show: 1 }], ['world', 8.4, 0, { at: 'jael', up: 100 }], ['world', 8.5, 1.8, { zoom: 1.24 }], ['lamp/glow lamp/flame', 10, 0.5, { show: 0 }], ['world', 10, 0.6, { night: 0.9 }], ['jael', 10.2, 0.4, { show: 0 }], ['peg sisera rug lamp', 10.2, 0.4, { show: 0 }], ...thump(11, 7), ...thump(11.7, 7), ...thump(12.4, 9),
  ] },
  // On that day Deborah sang. And the land had rest for forty years.
  { verse: '7.5.1', lasts: 8, cues: [
    ['tent-in', 0, 0.4, { up: 0 }], ['jael sisera peg rug lamp', 0, 0, { up: 0 }], ['world', 0, 0.8, { night: 0, zoom: 1 }], ['sky', 0, 1.4, 'sunrise'], ['palm', 0.2, 0.4, { up: 1 }, 'pop'], ['deborah', 0.4, 0, { pose: 'sings', dx: 20, z: 0.24, y: 0, size: 1, face: 1 }], ['barak', 0.4, 0, { pose: 'sings', dx: -40, z: 0.26, y: 0, size: 1 }], [folk, 0.4, 0, { pose: 'sings' }], ...FOLK.map(([, dx], i) => [`one-${i + 1}`, 0.4, 0, { dx }]), [`deborah barak ${folk}`, 0.4, 0.4, { up: 1 }, 'pop', 0.04], [folk, 0.8, 0, { jumps: 3 }], [folk, 7.2, 0.3, { jumps: 0 }], ['air', 1, 1.2, { petals: 0.6 }], ['sky', 4, 2, 'day'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  IRON.forEach((_, i) => {
    const stuck = beat === RAIN && since > 3.6;
    of(`iron-${i + 1}/wheel`).turn = stuck ? 5.4 * 420 + Math.min(since - 3.6, 6) * 900 : time * 420;
    if (!stuck) { of(`iron-${i + 1}`).y -= 4 * Math.abs(swing(time, 9, i)); of(`iron-${i + 1}/horse`).turn = 3 * swing(time, 9, i); } else of(`iron-${i + 1}/horse`).turn = 8 * swing(time, 6, i) * Math.max(0, 1 - (since - 3.6) / 6);
  });
  of('lamp/flame').wide = 1 + 0.12 * swing(time, 7.4);
  if (beat === SONG) of('deborah').turn = 3 * swing(time, 4.4);
}
