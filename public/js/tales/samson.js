// Samson, Judges 13–16, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is his hair: seven locks that have never been cut. With them he carries off the gates of
// a city. Then they lie on a floor. The last thing that is seen is that it grows.

import { DUST, goes, puff, thump } from '../walk-kit.js';

const [LION, CORDS, LOCKS, MILL] = [0, 2, 3, 4];
/** Where his head is, in the poses that face us and in those that do not. */
const FACING = { stands: [0, -125], lifts: [0, -125], sits: [0, -94] };
const ASIDE = { walks: [9, -127], pulls: [11, -127], strikes: [10, -127], carries: [9, -124] };
const KEYS = [1, 2, 3, 4, 5, 6, 7];
const CORD = [1, 2, 3, 4, 5, 6].map((n) => `cord-${n}`);

export const cast = {
  ...DUST, samson: { is: { stands: 'samson.stand', lifts: 'samson.raise', sits: 'samson.sit', walks: 'samson.walk', pulls: 'samson.pull', strikes: 'samson.strike', carries: 'samson.bend', turns: 'samson.pull', bows: 'samson.kneelsad' }, over: 5, shadow: 32 }, mane: { over: 5 }, 'mane-side': { over: 5 }, sprout: { over: 6, sharp: 1.6 },
  father: { is: 'man8.staff+staff', limbs: false, over: 3, shadow: 28 }, mother: { is: 'woman5.walk', limbs: false, over: 3, shadow: 28 }, 'vine-1': { is: 'grapepole', behind: true, over: 0 }, 'vine-2': { like: 'vine-1', behind: true, over: 0 }, 'vine-3': { like: 'vine-1', behind: true, over: 0 }, lion: { is: 'daniel-lions/lion', over: 6 }, comb: { is: 'honeycomb', over: 6 },
  gaza: { behind: true, lit: 'hole', over: 0, sharp: 0.7 }, gates: { over: 1 }, 'guard-1': { is: { sleeps: 'philistine.sit', wakes: 'philistine.sitraise', comes: 'philistine.thrust+spear', holds: 'philistine.pull' }, over: 3, shadow: 34 }, 'guard-2': { is: { sleeps: 'philistine.sit', wakes: 'philistine.sitraise', comes: 'philistine.thrust+spear', holds: 'philistine.pull' }, over: 3, shadow: 34 }, hill: { is: 'deborah/tabor', behind: true, over: 0, sharp: 0.6 },
  room: { is: 'isaac-blessing/inside', behind: true, over: -10, sharp: 0.6, travels: 40 }, lamp: { is: 'samuel-called/lamp-1', lit: 'glow flame', over: 2 }, delilah: { is: { sits: 'dalila.sit', asks: 'dalila.sittalk', stands: 'dalila.stand', calls: 'dalila.point' }, over: 4, shadow: 36 }, lord: { is: { gives: 'philistine.give+purse', shaves: 'philistine.bend' }, over: 3, shadow: 30 }, ...Object.fromEntries(CORD.map((name, i) => [name, { ...(i && { like: 'cord-1' }), over: 8 }])),
  sleeper: { over: 6 }, ...Object.fromEntries(KEYS.map((n) => [`lock-${n}`, { ...(n > 1 && { like: 'lock-1' }), over: 9 }])), pit: { is: 'joseph-pharaoh-dreams/pit', behind: true, over: -10, sharp: 0.7 }, 'mill-1': { over: 3, shadow: 100 }, 'beam-1': { over: 4 }, light: { is: 'fall/light', over: 2, lit: true, sharp: 0.7 },
};

export const first = {
  samson: { dx: -250, z: 0.22, pose: 'walks' }, mane: { show: 0, z: 0.2 }, 'mane-side': { show: 0, z: 0.2 }, sprout: { dx: 0, y: -111, z: 0.198, size: 0.1, show: 0 }, father: { dx: -180, z: 0.36 }, mother: { dx: -130, z: 0.4 }, 'vine-1': { dx: -110, z: 0.66, size: 1.1 }, 'vine-2': { dx: 40, z: 0.7, size: 1.1 }, 'vine-3': { dx: 180, z: 0.64, size: 1.1 }, lion: { dx: 330, z: 0.21, face: -1, size: 0.86 }, comb: { dx: 66, y: -10, z: 0.18, size: 0.5 },
  gaza: { z: 0.66 }, 'gaza/hole': { show: 1 }, gates: { dx: 0, z: 0.655 }, 'guard-1': { dx: -112, z: 0.3, pose: 'sleeps' }, 'guard-2': { dx: 118, z: 0.32, face: -1, pose: 'sleeps' }, hill: { dx: 80, z: 1.1, size: 1, y: 200 },
  room: { z: 0.9 }, lamp: { dx: 126, z: 0.42, size: 0.7 }, delilah: { dx: -44, z: 0.28, pose: 'sits' }, lord: { dx: -190, z: 0.36, pose: 'gives' }, ...Object.fromEntries(CORD.map((name, i) => [name, { dx: 34 + (i % 2) * 14, y: -58 - (i % 3) * 18, z: 0.2, show: 0 }])), sleeper: { dx: 30, z: 0.22, y: -8, face: -1, size: 0.94 }, ...Object.fromEntries(KEYS.map((n) => [`lock-${n}`, { dx: -20, y: -40, z: 0.19, show: 0 }])),
  pit: { dx: 0, z: 0.86, size: 1.5 }, 'mill-1': { dx: 0, z: 0.36, size: 0.9 }, 'beam-1': { dx: 0, y: -62, z: 0.35, size: 0.86 }, light: { dx: 0, y: -520, z: 0.6, size: 0.5, show: 0 }, world: { far: 0 }, sky: { is: 'day' },
};

const snaps = (at, n) => CORD.slice(n * 3, n * 3 + 3).flatMap((name, i) => [[name, at, 0, { show: 1 }], [name, at, 0.7, { dx: 34 + [-120, 130, 60][i], turn: [-300, 260, 400][i] }, 'even'], [name, at, 0.3, { y: -150 }, 'out'], [name, at + 0.3, 0.4, { y: -4 }, 'fall'], [name, at + 1.4, 0.4, { show: 0 }]]);

export const beats = [
  // A young lion came roaring towards him, and he had nothing in his hands.
  { verse: '7.14.6', lasts: 9.6, cues: [
    ['vine-1 vine-2 vine-3', 0, 0.4, { up: 1 }, 'pop', 0.06], ['father mother samson mane mane-side', 0, 0, { up: 1 }], ['father', 0, 3.4, { dx: 260 }, 'even'], ['mother', 0, 3.4, { dx: 320 }, 'even'], ['father mother', 3.2, 0.3, { show: 0 }], ...goes('samson', 0.6, 2, { dx: -44 }), ['lion', 2.4, 0, { up: 1 }], ['lion', 2.4, 0.9, { dx: 74 }, 'even'], ['lion', 3.3, 0.3, { turn: 14 }], ['world', 3.3, 0.3, { shake: 4 }], ['world', 4, 0.4, { shake: 0 }], ['samson', 3.4, 0, { face: 1 }],
    ['samson', 4.2, 0, { pose: 'pulls' }], ['samson lion', 4.2, 0.4, { dx: 14 }], ...puff(1, 4.5, 14, 0.18, 1.3), ...puff(2, 4.7, 40, 0.17, 1.4), ...puff(3, 5, -14, 0.17, 1.3), ['samson lion', 4.6, 1, { sways: 14 }], ['lion', 5.6, 0, { sways: 0 }], ['samson', 5.6, 0, { sways: 0, pose: 'lifts' }], ['lion', 5.6, 0.5, { y: -170, dx: 60, turn: -160 }, 'out'], ['lion', 6.1, 0.4, { y: -92, dx: 104, turn: -178 }, 'fall'], ...thump(6.5, 6), ['samson', 7.2, 0, { pose: 'stands' }],
    ['comb', 7.4, 0.4, { up: 1, dx: 92, y: -40 }, 'pop'],
  ] },
  // At midnight he took hold of the doors of the city gate, posts and bar and all, and carried them up the hill.
  { verse: '7.16.3', lasts: 11.4, cues: [
    ['vine-1 vine-2 vine-3 lion comb', 0, 0.3, { up: 0 }], ['sky', 0, 0.9, 'night'], ['world', 0, 0.8, { night: 0.3 }], ['gaza gates', 0, 0.4, { up: 1 }], ['guard-1 guard-2', 0.3, 0.4, { up: 1 }], ['samson', 0, 0, { up: 0 }], ['samson', 1.6, 0, { up: 1, dx: 0, z: 0.64, pose: 'lifts' }], ['gates', 1.8, 0.2, { turn: 2 }], ['gates', 2, 0.2, { turn: -2 }], ['gates', 2.2, 0.2, { turn: 2 }], ['world', 1.8, 0.2, { shake: 3 }], ['gates', 2.4, 0.4, { y: -30, turn: 0 }, 'out'], ...thump(2.4, 4), ['world', 3, 0.4, { shake: 0 }], ...puff(4, 2.5, 0, 0.6, 1.2),
    ['samson', 3, 1.4, { z: 0.3 }, 'even'], ['gates', 3, 1.4, { z: 0.295, y: -70 }, 'even'], ['samson', 4.4, 0, { pose: 'carries', face: 1 }], ['gates', 4.4, 0.3, { y: -84, turn: 14, size: 0.84, dx: -12 }], ['hill', 4.6, 0, { up: 1 }], ['hill', 4.6, 1, { y: 0 }, 'out'], ['samson gates', 4.8, 0, { jumps: 3 }], ['samson', 4.8, 4.4, { dx: 96, z: 1.04, y: -196, size: 0.86 }, 'even'], ['gates', 4.8, 4.4, { dx: 84, z: 1.035, y: -270, size: 0.72 }, 'even'], ['guard-1', 6.6, 0, { pose: 'wakes' }], ['guard-2', 7, 0, { pose: 'wakes' }], ['guard-1', 7.6, 0, { face: -1 }], ['guard-1', 8, 0, { face: 1 }],
    ['samson gates', 9.2, 0, { jumps: 0 }], ['samson', 9.3, 0, { pose: 'lifts' }], ['gates', 9.3, 0.3, { y: -330, turn: 0 }, 'out'],
  ] },
  // «The Philistines are upon you, Samson!» And he snapped the ropes from his arms like a thread.
  { verse: '7.16.12', lasts: 12, cues: [
    ['gaza gates hill guard-1 guard-2', 0, 0.3, { up: 0 }], ['room', 0, 0.3, { up: 1 }], ['world', 0, 0.6, { night: 0.12 }], ['samson', 0, 0, { dx: 40, z: 0.26, y: 0, size: 1, pose: 'sits', face: -1 }], ['lamp delilah', 0.2, 0.4, { up: 1 }], ['lord', 0.6, 0, { up: 1 }], ['lord', 0.6, 0.8, { dx: -96 }, 'even'], ['delilah', 1.4, 0, { face: -1 }], ['lord', 2.2, 0.8, { dx: -260 }, 'even'], ['lord', 2.8, 0.2, { show: 0 }], ['delilah', 2.6, 0, { face: 1, pose: 'asks' }], [CORD.join(' '), 3.4, 0, { up: 1 }], ['cord-1 cord-2 cord-3', 3.4, 0.3, { show: 1 }],
    ['delilah', 4.4, 0, { pose: 'calls' }], ['guard-1', 4.6, 0, { up: 1, pose: 'comes', dx: -230, z: 0.34, face: 1 }], ['guard-2', 4.6, 0, { up: 1, pose: 'comes', dx: 260, z: 0.34, face: -1 }], ['guard-1', 4.6, 0.6, { dx: -104 }, 'even'], ['guard-2', 4.6, 0.6, { dx: 132 }, 'even'], ['samson', 5.2, 0, { pose: 'lifts' }], ...snaps(5.2, 0), ...thump(5.2, 4), ['guard-1', 5.6, 0.5, { dx: -300 }, 'even'], ['guard-2', 5.6, 0.5, { dx: 330 }, 'even'], ['samson', 6.4, 0, { pose: 'sits' }], ['delilah', 6.6, 0, { pose: 'asks' }],
    ['cord-4 cord-5 cord-6', 7.2, 0.3, { show: 1 }], ['delilah', 7.9, 0, { pose: 'calls' }], ['guard-1', 8, 0.5, { dx: -104 }, 'even'], ['guard-2', 8, 0.5, { dx: 132 }, 'even'], ['samson', 8.5, 0, { pose: 'lifts' }], ...snaps(8.5, 1), ...thump(8.5, 5), ['guard-1', 8.8, 0.5, { dx: -300 }, 'even'], ['guard-2', 8.8, 0.5, { dx: 330 }, 'even'], ['guard-1 guard-2', 9.2, 0.2, { show: 0 }], ['samson', 9.8, 0, { pose: 'sits' }], ['delilah', 10, 0, { pose: 'sits' }], ['delilah', 10, 0.5, { dx: -26 }],
  ] },
  // She made him sleep on her lap, and called a man, and had the seven locks of his head shaved off.
  { verse: '7.16.19', lasts: 14, cues: [
    ['samson', 0, 0, { up: 0 }], ['delilah', 0, 0.4, { dx: -60, z: 0.25 }], ['sleeper', 0.1, 0.3, { up: 1 }], ['world', 0.4, 0, { at: 'delilah', up: 60 }], ['world', 0.5, 2.4, { zoom: 1.24, night: 0.24 }], ['lord', 1.6, 0, { pose: 'shaves', dx: -190, z: 0.3, face: 1, show: 1 }], ['lord', 1.6, 1.2, { dx: -112 }, 'even'],
    ...KEYS.flatMap((n, i) => [[`sleeper/k${n}`, 3 + i * 0.8, 0, { show: 0 }], [`lock-${n}`, 3 + i * 0.8, 0, { up: 1, show: 1, dx: -34 - (n % 3) * 7, y: -44 }], [`lock-${n}`, 3 + i * 0.8, 0.5, { y: 26, dx: -64 + i * 22, turn: 88 + (i % 2) * 24, z: 0.14 }, 'fall'], ['lamp/glow', 3 + i * 0.8, 0.5, { size: 1 - (i + 1) * 0.12 }]]), ['world', 3, 6, { night: 0.5 }],
    // «I will go out as before, and shake myself free.»
    ['world', 9, 0.8, { zoom: 1 }], ['delilah', 9, 0, { pose: 'calls' }], ['sleeper', 9.4, 0, { up: 0 }], ['samson', 9.4, 0, { up: 1, pose: 'lifts', dx: 30, z: 0.26, face: 1 }], ['lord', 9.2, 0.6, { dx: -260 }], ['lord', 9.6, 0.2, { show: 0 }], ['samson', 10.2, 0, { pose: 'stands' }], ['samson', 10.2, 0.8, { sways: 10 }], ['guard-1 guard-2', 10.4, 0, { show: 1, pose: 'comes' }], ['guard-1', 10.4, 0.7, { dx: -34 }, 'even'], ['guard-2', 10.4, 0.7, { dx: 96 }, 'even'], ['guard-1 guard-2', 11.1, 0, { pose: 'holds' }], ['samson', 11.2, 0, { pose: 'bows', sways: 0 }], ['lamp/glow lamp/flame', 12, 0.6, { show: 0 }], ['world', 12, 1.4, { night: 0.92 }],
  ] },
  // They made him grind in the prison. But the hair of his head began to grow again.
  { verse: '7.16.22', lasts: 12, cues: [
    [`room lamp delilah guard-1 guard-2 lord ${KEYS.map((n) => `lock-${n}`).join(' ')}`, 0, 0, { up: 0 }], ['pit mill-1 beam-1', 0, 0, { up: 1 }], ['samson', 0, 0, { pose: 'turns' }], ['world', 0.2, 2, { night: 0.5 }], ['light', 6, 0, { up: 1 }], ['light', 6, 3, { show: 0.8, y: -380 }], ['samson', 8.4, 0, { pose: 'sits' }], ['sprout', 8.8, 0, { up: 1 }], ['sprout', 8.8, 0.4, { show: 1 }], ['sprout', 8.8, 2.4, { size: 0.78 }, 'out'], ['world', 8.6, 0, { at: 'samson', up: 90 }], ['world', 8.7, 2.8, { zoom: 1.5, night: 0.28 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  const him = of('samson');
  // Round and round with the millstone.
  if (beat === MILL && since < 8.4) {
    const at = since * 1.05; him.dx = 150 * Math.sin(at); him.z = 0.36 - 0.17 * Math.cos(at); him.face = Math.cos(at) > 0 ? 1 : -1; him.y = -2 * Math.abs(swing(time, 6));
    Object.assign(of('beam-1'), { wide: Math.max(0.06, Math.abs(Math.sin(at))), face: Math.sin(at) > 0 ? 1 : -1, z: Math.cos(at) > 0 ? 0.35 : 0.37 });
    of('mill-1/stone').turn = 0.7 * swing(time, 12);
  } else if (beat === MILL) Object.assign(him, { dx: 0, z: 0.2, face: 1 });
  // The locks go where his head goes, until they are cut.
  const shorn = beat >= LOCKS;
  const front = FACING[him.pose], side = ASIDE[him.pose];
  for (const [name, at] of [['mane', front], ['mane-side', side]]) Object.assign(of(name), at && !shorn ? { show: him.up * him.show, dx: him.dx + at[0] * him.face * him.size, y: him.y + at[1] * him.size, z: him.z - 0.004, size: him.size, face: him.face, turn: 4 * swing(time, 4.6) } : { show: 0 });
  of('lamp/flame').wide = 1 + 0.12 * swing(time, 7.4);
  of('light/rays').turn = time * 12;
  if (beat === LION && since < 5.6) of('lion/tail').turn = 14 * swing(time, 7);
  if (beat === CORDS) CORD.forEach((name, i) => { if (of(name).y < -20) of(name).turn += 3 * swing(time, 5, i); });
}
