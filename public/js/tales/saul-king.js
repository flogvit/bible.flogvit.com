// Saul becomes king, 1 Samuel 9–10, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is the one who is not where they look. First it is the donkeys, and then it is the king.

import { DUST, goes, puff, thump } from '../walk-kit.js';

const [DONKEYS, OIL, LOT, HIDDEN] = [0, 1, 2, 3];
const CROWD = { 'one-1': 'man2', 'one-2': 'woman3', 'one-3': 'man4', 'one-4': 'old3', 'one-5': 'young3', 'one-6': 'woman2', 'one-7': 'man9', 'one-8': 'girl2' };
const ALL = Object.keys(CROWD).join(' ');
const TRIBES = Array.from({ length: 12 }, (_, i) => `t${i + 1}`);
/** Where the lot stops: at Benjamin's banner. */
const BENJAMIN = 7;
const spot = (n) => [(-209 + n * 38) * 0.9, -30 * Math.cos(((n - 5.5) / 5.5) * 1.35) - 104];

export const cast = {
  'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], pen: { over: 1 }, 'donkey-1': { is: 'a-donkey', over: 2, shadow: 46 }, 'donkey-2': { like: 'donkey-1', over: 2, shadow: 46 }, knoll: { behind: true, over: 3, sharp: 0.7 }, 'knoll-2': { like: 'knoll', behind: true, over: 3, sharp: 0.7 }, kish: { is: { points: 'kisj.point', despairs: 'kisj.raise' }, over: 4, shadow: 32 },
  saul: { is: { stands: 'saul.stand:locks,brown/red,bare', walks: 'saul.walk:locks,brown/red,bare', kneels: 'saul.kneel:locks,brown/red,bare', sits: 'saul.sit:locks,brown/red,bare', runs: 'saul.run:locks,brown/red,bare', feels: 'saul.heart:locks,brown/red,bare', looks: 'saul.back:locks,brown/red,bare', king: 'saul.stand', lifts: 'saul.raise' }, over: 5, shadow: 32 }, servant: { is: { walks: 'servant.walk', looks: 'servant.point' }, over: 5, shadow: 30 },
  gate: { is: 'ruth/gate', behind: true, over: 0, sharp: 0.7 }, samuel: { is: { walks: 'samuel.walk', stands: 'samuel.stand', lifts: 'samuel.up+oilhorn', pours: 'samuel.pull+oilhorn', points: 'samuel.point', calls: 'samuel.raise' }, over: 6, shadow: 32 }, light: { is: 'fall/light', over: 2, sharp: 0.7 }, oil: { over: 8 }, heart: { over: 9 },
  tribes: { over: 1 }, 'lot-1': { over: 9 }, ...Object.fromEntries(Object.entries(CROWD).map(([name, look]) => [name, { is: { stands: `${look}.stand`, looks: `${look}.back`, points: `${look}.point`, cheers: `${look}.raise` }, over: 3, shadow: 28 }])), spot: { over: 2, lit: true },
  'stack-b': { over: 3, shadow: 100 }, 'stack-f': { over: 7, shadow: 110 }, toes: { over: 8 }, 'fetch-1': { is: { runs: 'young2.run', pulls: 'young2.pull' }, over: 6, shadow: 30 }, 'fetch-2': { is: { runs: 'servant2.run', pulls: 'servant2.pull' }, over: 6, shadow: 30 }, crown: { is: 'crown', over: 9 },
};

export const first = {
  pen: { dx: -60, z: 0.4 }, 'donkey-1': { dx: -90, z: 0.39, size: 0.9 }, 'donkey-2': { dx: -20, z: 0.38, size: 0.82 }, knoll: { dx: 420, z: 0.5, size: 1 }, 'knoll-2': { dx: 900, z: 0.46, size: 0.9 }, kish: { dx: -110, z: 0.28 }, saul: { dx: 60, z: 0.24, size: 1.14, face: -1 }, servant: { dx: 118, z: 0.3, face: -1 },
  gate: { z: 0.8 }, samuel: { dx: 30, z: 0.7, size: 0.98 }, light: { dx: -30, y: -470, z: 0.3, size: 0.5, show: 0 }, oil: { dx: -26, y: -150, z: 0.2, show: 0 }, 'oil/stream': { size: 0.1 }, 'oil/glow': { show: 0 }, heart: { dx: -26, y: -86, z: 0.19, size: 0.1 }, 'heart/lit': { show: 0 }, 'heart/glow': { show: 0 },
  tribes: { z: 0.56, size: 1 }, ...Object.fromEntries(TRIBES.map((name) => [`tribes/${name}`, { show: 1 }])), 'lot-1': { dx: spot(0)[0], y: -300, z: 0.5, show: 0 }, ...Object.fromEntries(Object.keys(CROWD).map((name, i) => [name, { dx: [-128, -88, -50, 52, 88, 126, -160, 164][i], z: [0.3, 0.38, 0.44, 0.44, 0.38, 0.3, 0.24, 0.24][i], face: [1, 1, 1, -1, -1, -1, 1, -1][i], size: 0.96 }])), spot: { dx: 0, z: 0.28, show: 0 },
  'stack-b': { dx: 24, z: 0.32 }, 'stack-f': { dx: 24, z: 0.2 }, toes: { dx: 126, y: -2, z: 0.18, show: 0 }, 'fetch-1': { dx: -260, z: 0.22 }, 'fetch-2': { dx: 280, z: 0.24, face: -1 }, crown: { dx: 0, y: -330, z: 0.2, size: 0.9, show: 0 }, world: { far: 0 }, sky: { is: 'morning' },
};

export const beats = [
  // His father's donkeys were lost. «Take one of the servants, and go and look for them.»
  { verse: '9.9.3', lasts: 11.4, cues: [
    ['pen donkey-1 donkey-2', 0, 0.4, { up: 1 }], ['donkey-1', 0.7, 0, { jumps: 6 }], ['donkey-1', 0.7, 1.7, { dx: 340 }, 'even'], ['donkey-2', 1.2, 0, { jumps: 6 }], ['donkey-2', 1.2, 1.7, { dx: 380 }, 'even'], ...puff(1, 1, -40, 0.36, 1.1), ...puff(2, 1.7, 40, 0.36, 1.1), ['donkey-1 donkey-2', 3, 0, { up: 0, jumps: 0 }],
    ['kish', 2, 0.4, { up: 1, pose: 'despairs' }], ['saul servant', 2.4, 0.4, { up: 1 }], ['kish', 3.2, 0, { pose: 'points' }], ['saul servant', 3.8, 0, { pose: 'walks', face: 1 }], ['pen', 3.8, 2.4, { dx: -620 }, 'even'], ['kish', 3.8, 2.4, { dx: -720 }, 'even'], ['pen kish', 6.2, 0, { up: 0 }], ['saul', 3.8, 1.2, { dx: -36 }], ['servant', 3.8, 1.2, { dx: 34 }],
    ['knoll', 3.8, 0, { up: 1 }], ['knoll', 3.8, 7.4, { dx: -560 }, 'even'], ['knoll-2', 3.8, 0, { up: 1 }], ['knoll-2', 3.8, 7.4, { dx: -240 }, 'even'], ['sky', 6.4, 1.4, 'noon'], ['sky', 9, 1.4, 'gold'],
    // They are just behind him, both times.
    ['donkey-1', 5.4, 0, { up: 1, dx: 180, z: 0.53, y: -20, face: -1 }], ['donkey-1', 5.4, 0.4, { y: -98 }, 'pop'], ['donkey-1', 5.4, 1.4, { dx: 90 }, 'even'], ['donkey-1', 6.6, 0.3, { y: 0 }, 'fall'], ['saul', 6.6, 0, { face: -1 }], ['saul', 7.2, 0, { face: 1 }], ['donkey-1', 6.9, 0, { up: 0 }],
    ['donkey-2', 8.2, 0, { up: 1, dx: 150, z: 0.49, y: -20 }], ['donkey-2', 8.2, 0.4, { y: -112 }, 'pop'], ['donkey-2', 8.2, 1.4, { dx: 80 }, 'even'], ['servant', 8.8, 0, { pose: 'looks', face: -1 }], ['donkey-2', 9.4, 0.3, { y: 0 }, 'fall'], ['donkey-2', 9.7, 0, { up: 0 }], ['servant', 10, 0, { pose: 'walks', face: 1 }],
  ] },
  // He found no donkeys. He found Samuel, who poured a flask of oil over his head.
  { verse: '9.10.1', lasts: 11, cues: [
    ['knoll knoll-2', 0, 0.4, { up: 0 }], ['gate', 0, 0.4, { up: 1 }], ['servant', 0, 0.8, { dx: 124, z: 0.4 }], ['servant', 0.8, 0, { pose: 'looks', face: -1 }], ['servant', 1.6, 0.5, { dx: 300 }], ['servant', 2.1, 0, { up: 0 }], ['saul', 0, 0.6, { dx: -40 }], ['saul', 0.6, 0, { pose: 'stands' }], ['samuel', 0.6, 0, { up: 1, pose: 'walks' }], ['samuel', 0.6, 2, { z: 0.27, dx: 58, size: 1 }, 'even'], ['samuel', 1.4, 0, { face: -1 }], ['samuel', 2.6, 0, { pose: 'points' }],
    ['light', 2.4, 0, { up: 1 }], ['light', 2.4, 1.4, { show: 1, y: -400 }, 'out'], ['saul', 3.6, 0, { pose: 'feels' }], ['saul', 4.4, 0, { pose: 'kneels' }], ['samuel', 4.6, 0, { pose: 'lifts' }], ['samuel', 4.6, 0.5, { dx: 44 }], ['samuel', 5.6, 0, { pose: 'pours' }], ['oil', 5.7, 0, { up: 1, show: 1 }], ['oil/stream', 5.7, 0.4, { size: 1 }, 'fall'], ['oil/glow', 6, 0.6, { show: 1 }], ['oil/stream', 7.4, 0.3, { show: 0 }], ['oil/glow', 8.2, 1.2, { show: 0 }],
    // God gave him another heart.
    ['samuel', 7.4, 0, { pose: 'stands' }], ['saul', 7.8, 0, { pose: 'stands' }], ['heart', 8, 0, { up: 1, dx: -40 }], ['heart', 8, 0.3, { size: 1 }, 'pop'], ['heart/lit heart/glow', 8.7, 0.7, { show: 1 }], ['heart/dim', 8.9, 0.4, { show: 0 }], ['heart', 10.2, 0.4, { show: 0 }], ['donkey-1', 9.2, 0, { up: 1, dx: 300, y: 0, z: 0.44, face: -1, jumps: 4 }], ['donkey-1', 9.2, 1.7, { dx: 96 }, 'even'], ['donkey-1', 10.9, 0, { jumps: 0 }],
  ] },
  // The lot fell on the tribe of Benjamin, then on his family, then on Saul. They looked for him, and did not find him.
  { verse: '9.10.21', lasts: 11.6, cues: [
    ['gate samuel donkey-1 oil heart', 0, 0.4, { up: 0 }], ['saul light', 0, 0.3, { show: 0 }], ['tribes', 0, 0.4, { up: 1 }], ['sky', 0, 0.8, 'day'], ['samuel', 0.6, 0, { up: 1, dx: 0, z: 0.44, size: 1, pose: 'calls' }],
    ['lot-1', 1.2, 0, { up: 1, show: 1 }], ['lot-1', 1.2, 0.5, { y: spot(0)[1] }, 'fall'], ...Array.from({ length: 11 }, (_, i) => [['lot-1', 1.8 + i * 0.22, 0.14, { dx: spot(i + 1)[0] }], ['lot-1', 1.8 + i * 0.22, 0.1, { y: spot(i + 1)[1] - 34 }, 'out'], ['lot-1', 1.9 + i * 0.22, 0.1, { y: spot(i + 1)[1] }, 'fall']]).flat(), ['lot-1', 4.4, 0.7, { dx: spot(BENJAMIN - 1)[0], y: spot(BENJAMIN - 1)[1] }], [TRIBES.filter((name) => name !== `t${BENJAMIN}`).map((name) => `tribes/${name}`).join(' '), 5.1, 0.5, { show: 0 }], ['samuel', 5, 0, { pose: 'points' }],
    [ALL, 5.6, 0.4, { up: 1 }, 'pop', 0.04], ['lot-1', 6.2, 0.4, { dx: -128, y: -190 }], ['lot-1', 6.6, 0.4, { dx: 88, y: -190 }], ['lot-1', 7, 0.4, { dx: -50, y: -190 }], ['lot-1', 7.4, 0.6, { dx: 0, y: -60, z: 0.28 }, 'fall'], ['spot', 7.9, 0, { up: 1 }], ['spot', 7.9, 0.4, { show: 1 }], ['lot-1', 8, 0.4, { show: 0 }],
    [ALL, 8.6, 0, { pose: 'looks' }, 'smooth', 0.1], ['samuel', 8.8, 0, { pose: 'stands' }], ['one-1 one-3 one-5 one-8', 9.8, 0, { face: -1, pose: 'points' }], ['one-2 one-4 one-6 one-7', 10.2, 0, { face: 1, pose: 'stands' }],
  ] },
  // «He has hidden himself among the baggage.»
  { verse: '9.10.22', lasts: 10, cues: [
    ['tribes samuel spot', 0, 0.4, { up: 0 }], [ALL, 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'gold'], ['stack-b stack-f', 0, 0.4, { up: 1 }, 'pop'], ['saul', 0, 0, { up: 1, show: 1, dx: 26, z: 0.27, size: 1.14, pose: 'sits', y: 0 }], ['toes', 0, 0, { up: 1 }], ['toes', 1.4, 0.3, { show: 1, y: 6 }], ['lot-1', 0.8, 0, { up: 1, show: 1, dx: -200, y: -230, z: 0.17 }], ['lot-1', 0.8, 1.2, { dx: -80, y: -100 }], ['lot-1', 2.2, 0.8, { dx: 20, y: -170 }], ['lot-1', 3.2, 0.8, { dx: 128, y: -70 }], ['toes', 3.8, 0.2, { size: 0.86 }], ['toes', 4, 0.3, { show: 0 }], ['lot-1', 4.6, 0.8, { dx: 26, y: -136 }],
    ['saul', 5.4, 0.3, { y: 26 }, 'out'], ['lot-1', 5.9, 0.4, { y: -118 }], ['saul', 6.4, 0.5, { y: 0 }], ['fetch-1', 6, 0, { up: 1 }], ['fetch-1', 6, 1.1, { dx: -76 }, 'even'], ['fetch-2', 6.2, 0, { up: 1 }], ['fetch-2', 6.2, 1.1, { dx: 118 }, 'even'], ['lot-1', 7.2, 0.4, { show: 0 }], ['fetch-1', 7.1, 0, { pose: 'pulls' }], ['fetch-2', 7.3, 0, { pose: 'pulls' }], ['fetch-1 fetch-2 saul', 7.5, 1.6, { sways: 9 }], ['stack-f', 8.4, 0.4, { y: 30, turn: 6 }], ...thump(8.6, 4), ...puff(1, 8.5, -60, 0.18, 1.4), ...puff(2, 8.6, 90, 0.18, 1.4), ['saul', 8.4, 0.5, { y: -46, pose: 'stands' }, 'pop'],
  ] },
  // When he stood among the people, he was a head taller than all of them. «Long live the king!»
  { verse: '9.10.24', lasts: 9.6, cues: [
    ['stack-b stack-f toes', 0, 0.3, { up: 0 }], ['fetch-1 fetch-2 saul', 0, 0, { sways: 0 }], ['fetch-1 fetch-2', 0.4, 0.4, { up: 0 }], ['sky', 0.4, 1.2, 'sunrise'], ['tribes', 0, 0.4, { up: 1 }], [TRIBES.map((name) => `tribes/${name}`).join(' '), 0, 0, { show: 1 }], [ALL, 0.2, 0.4, { up: 1, pose: 'stands' }, 'pop', 0.04], ['one-1 one-2 one-3 one-7', 0.2, 0, { face: 1 }], ['one-4 one-5 one-6 one-8', 0.2, 0, { face: -1 }], ['samuel', 0.6, 0.4, { up: 1, dx: -76, z: 0.28, pose: 'points', face: 1 }],
    ['saul', 0, 0.8, { dx: 0, y: 0, z: 0.26, size: 1.32 }], ['light', 1.8, 0, { up: 1, dx: 0 }], ['light', 1.8, 1.2, { show: 0.8, y: -430 }], ['crown', 2.4, 0, { up: 1 }], ['crown', 2.4, 0.3, { show: 1 }], ['crown', 2.5, 1.3, { y: -192 }], ['crown', 3.8, 0, { show: 0 }], ['saul', 3.8, 0, { pose: 'king', size: 1.3 }], ['samuel', 4, 0, { pose: 'calls' }], [ALL, 4.2, 0, { pose: 'cheers' }, 'smooth', 0.05], [ALL, 4.2, 0, { jumps: 7 }, 'smooth', 0.07], [ALL, 7, 0, { jumps: 0 }], ['saul', 6.4, 0, { pose: 'lifts' }], ['saul', 8, 0, { pose: 'king' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  TRIBES.forEach((name, i) => { of(`tribes/${name}`).turn = 1.6 * swing(time, 1.7, i * 0.8); });
  of('light/rays').turn = time * 12;
  if (beat === DONKEYS) { of('donkey-1').turn += 3 * swing(time, 8); of('donkey-2').turn += 3 * swing(time, 8, 2); }
  if (beat === OIL) of('oil/stream').wide = 1 + 0.12 * swing(time, 14);
  if (beat === OIL && since > 8.6) of('heart').size *= 1 + 0.08 * Math.max(0, swing(time, 7));
  if (beat === LOT || beat === HIDDEN) of('lot-1').size = 1 + 0.12 * swing(time, 6);
  if (beat === HIDDEN && since < 3.8) of('toes').turn = 5 * swing(time, 3);
}
