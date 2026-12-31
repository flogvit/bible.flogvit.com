// Nicodemus comes by night, John 3, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a lamp, and a wind that nobody sees where it comes from. When he goes home, he does not need the lamp.
import { goes } from '../walk-kit.js';

const [NIGHT, WIND, WORLD] = [0, 1, 2];
const LEAVES = [1, 2, 3, 4, 5].map((n) => `blown-${n}`);
const WINDOWS = ['street/w1', 'homes/t2l homes/t2r', 'hills/h1'];
const DARK = ['street/w0', 'street/w2l', 'street/w2r', 'street/w3l', 'street/w3r', 'street/open', 'homes/t1', 'homes/t3l', 'homes/t3r', 'hills/h2'];

export const cast = {
  street: { is: 'resurrection/street', behind: true, over: 1, sharp: 0.62, lit: 'w0 w1 w2l w2r w3l w3r open' }, homes: { is: 'resurrection/town', behind: true, sharp: 0.42, lit: 't1 t2l t2r t3l t3r' }, hills: { is: 'resurrection/hills', behind: true, sharp: 0.3, lit: 'h1 h2' },
  nicodemus: { is: { walks: 'nikodemus.walk+lamp', stands: 'nikodemus.stand', holds: 'nikodemus.hold+lamp', sits: 'nikodemus.sit', asks: 'nikodemus.sittalk', looks: 'nikodemus.sitback', free: 'nikodemus.walk', thinks: 'nikodemus.heart' }, over: 7, shadow: 30, lit: true }, 'by-1': { is: 'pharisee.walk', limbs: false, over: 9, shadow: 30 }, 'by-2': { is: 'pharisee2.walk', limbs: false, over: 9, shadow: 30 },
  halo: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 }, 'blown-1': { over: 12 }, ...Object.fromEntries(LEAVES.slice(1).map((name) => [name, { like: 'blown-1', over: 12 }])),
  rooftop: { behind: true, over: 2 }, wash: { behind: true, over: 3 }, jesus: { is: { sits: 'jesus.sit', tells: 'jesus.sittalk', lifts: 'jesus.sitraise' }, over: 7, lit: true, sharp: 1.3 }, clay: { is: 'resurrection/lamp', over: 8, lit: true, sharp: 1.4 }, born: { over: 14, sharp: 1.2 }, raised: { over: 14, sharp: 1.2 },
  earth: { behind: true, over: 4, lit: true, sharp: 1.1 }, gift: { is: 'burning-bush/spark', over: 15, lit: true, sharp: 1.6 }, trail: { is: 'jesus-birth/glow', behind: true, over: 3, lit: true, sharp: 0.6 },
};

export const first = {
  street: { dx: 60, z: 0.62 }, homes: { z: 1.3 }, hills: { z: 2.4, wide: 1.03 }, ...Object.fromEntries(DARK.map((name) => [name, { show: 0 }])), nicodemus: { dx: -250, z: 0.3, pose: 'walks' }, 'by-1': { dx: 290, z: 0.16, face: -1 }, 'by-2': { dx: 350, z: 0.2, face: -1 }, halo: { dx: -220, y: -90, z: 0.34, size: 0.42 },
  ...Object.fromEntries(LEAVES.map((name, i) => [name, { dx: -420, y: -60 - i * 34, z: 0.14 + i * 0.05, size: 1.1 - i * 0.08 }])), rooftop: { z: 0.5 }, wash: { dx: 60, z: 0.46, size: 1.2 }, jesus: { dx: -66, z: 0.26, pose: 'sits' }, clay: { dx: 4, z: 0.2, y: -2, size: 1.3 }, 'clay/smoke': { show: 0 }, born: { dx: 44, y: -108, z: 0.24, size: 0.1, show: 0 }, raised: { dx: -40, y: -118, z: 0.24, size: 0.1, show: 0 },
  earth: { dx: 0, y: 620, z: 0.5, size: 0.9 }, ...Object.fromEntries([1, 2, 3, 4].map((n) => [`earth/l${n}`, { show: 0 }])), gift: { dx: 20, y: -620, z: 0.3, size: 1.4, show: 0 }, trail: { dx: 20, y: -620, z: 0.52, size: 0.3, show: 0 }, world: { far: 0 }, sky: { is: 'night' },
};

/** The wind goes through, and takes the leaves with it. */
const gust = (at) => LEAVES.flatMap((name, i) => [[name, at + i * 0.13, 0, { up: 1, dx: -420 }], [name, at + i * 0.13, 1.7, { dx: 460 }, 'even'], [name, at + i * 0.13 + 1.7, 0, { up: 0 }]]);

export const beats = [
  // He came to Jesus by night.
  { verse: '43.3.2', lasts: 11.8, cues: [
    ['street homes hills', 0, 0.5, { up: 1 }], ['world', 0, 0.6, { night: 0.2 }], ['nicodemus halo', 0.6, 0, { up: 1 }], ['nicodemus', 0.6, 2, { dx: -60 }, 'even'], ['halo', 0.6, 2, { dx: -30 }, 'even'], ...gust(1.4), ['nicodemus', 2.6, 0, { pose: 'stands' }], ['halo', 2.8, 0.5, { size: 0.12 }], ['by-1 by-2', 2.6, 0, { up: 1 }], ['by-1', 2.6, 3.2, { dx: -330 }, 'even'], ['by-2', 2.6, 3.4, { dx: -320 }, 'even'], ['nicodemus', 2.8, 0.5, { z: 0.46, dx: -76 }], ['by-1 by-2', 6, 0, { up: 0 }],
    ...goes('nicodemus', 6.2, 1.8, { dx: 70, z: 0.44 }, 'holds'), ['halo', 6.2, 0.4, { size: 0.42 }], ['halo', 6.2, 1.8, { dx: 96, z: 0.46 }, 'even'], ...gust(6.8), ['street/open', 9, 0.4, { show: 1 }], ['street/door', 9, 0.35, { show: 0 }], ['nicodemus halo', 9.8, 0.8, { show: 0 }], ['street/w2l street/w2r', 10.4, 0.3, { show: 1 }],
  ] },
  // «The wind blows where it will, and you hear the sound of it, but you do not know where it comes from or where it goes.»
  { verse: '43.3.8', lasts: 15.4, cues: [
    ['street', 0, 0.5, { y: 420 }], ['street', 0.5, 0, { up: 0 }], ['homes', 0, 0.6, { y: 70 }], ['hills', 0, 0.6, { y: 50 }], ['rooftop', 0, 0, { up: 1, y: 420 }], ['rooftop', 0, 0.6, { y: 0 }], ['wash', 0.3, 0.5, { up: 1 }], ['jesus', 0.4, 0.4, { up: 1 }], ['clay', 0.5, 0.4, { up: 1 }], ['nicodemus', 0.4, 0, { dx: 74, z: 0.28, face: -1, pose: 'sits' }], ['nicodemus', 0.5, 0.4, { show: 1 }], ['halo', 0.4, 0, { dx: 4, z: 0.49, y: -50 }], ['halo', 0.5, 0.6, { show: 1, size: 0.8 }],
    ['nicodemus', 1.8, 0, { pose: 'asks' }], ['born', 2, 0, { up: 1, show: 1 }], ['born', 2, 0.5, { size: 1 }, 'pop'], ...[3, 4.2].flatMap((at) => [['born/arrow', at, 0.2, { size: 1.25 }], ['born/arrow', at + 0.2, 0.4, { size: 1 }]]), ['born', 6.2, 0.5, { show: 0, size: 0.6 }], ['nicodemus', 6.2, 0, { pose: 'sits' }], ['jesus', 5.8, 0, { pose: 'tells' }],
    ...gust(7), ['jesus', 7.2, 0, { pose: 'lifts' }], ['nicodemus', 8.6, 0, { pose: 'looks' }], ...gust(9.8), ['nicodemus', 11.4, 0, { pose: 'sits' }], ['jesus', 11.6, 0, { pose: 'sits' }], ...gust(12.6),
  ] },
  // For God loved the world so highly that he gave his only Son, so that everyone who believes in him shall not perish but have eternal life.
  { verse: '43.3.16', lasts: 19.6, cues: [
    ['jesus', 0.2, 0, { pose: 'tells' }], ['raised', 0.5, 0, { up: 1, show: 1 }], ['raised', 0.5, 0.5, { size: 1 }, 'pop'], ['raised/pole', 1.6, 1, { y: -8 }], ['raised', 3.6, 0.6, { show: 0, size: 1.3 }], ['raised', 4.2, 0, { up: 0 }], ['rooftop jesus clay halo nicodemus wash', 4, 1.4, { y: 520 }], ['homes hills', 4, 1.4, { y: 420 }], ['sky', 4, 1.4, 'silent'], ['world', 4, 1.2, { night: 0 }], ['earth', 4.2, 0, { up: 1 }], ['earth', 4.2, 1.8, { y: -96 }], ['jesus halo clay wash homes hills', 5.6, 0, { up: 0 }], ['earth/ball', 4.2, 0, { turn: -14 }], ['earth/ball', 4.2, 10, { turn: 4 }, 'even'], ...[1, 2, 3, 4].flatMap((n) => [[`earth/l${n}`, 4.2, 0, { turn: -14 }], [`earth/l${n}`, 4.2, 10, { turn: 4 }, 'even']]),
    ['gift trail', 6, 0, { up: 1, show: 1 }], ['gift', 6, 2.8, { dx: 30, y: -262, size: 1.1 }], ['trail', 6, 2.8, { dx: 30, y: -262 }], ...[1, 2, 3, 4].map((n) => [`earth/l${n}`, 8.6 + (n - 1) * 0.8, 0.8, { show: 1 }]), ['trail', 8.8, 2.6, { size: 1.7, show: 0.9 }], ['gift', 9.6, 0.8, { show: 0 }], ['earth/air', 9, 2, { size: 1.08 }],
    ['earth trail', 13, 1.2, { y: 620 }], ['earth trail gift', 14.2, 0, { up: 0 }], ['sky', 13, 1.6, 'dawn'], ['rooftop', 13, 0, { up: 0 }], ['street homes hills', 13, 0, { up: 1, y: 420 }], ['street homes hills', 13.1, 1.2, { y: 0 }], ['street/door', 13, 0, { show: 1 }], ['street/open street/w2l street/w2r', 13, 0, { show: 0 }], [WINDOWS.join(' '), 13.6, 1, { show: 0 }], ['nicodemus', 13, 0, { y: 0, dx: 60, z: 0.4, face: -1, pose: 'free', show: 0 }], ['nicodemus', 14.4, 0.4, { show: 1 }], ['nicodemus', 14.6, 2.6, { dx: -34, z: 0.24 }, 'even'], ['nicodemus', 17.2, 0, { pose: 'thinks' }], ...gust(15.6),
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
/** When the wind goes through, in each picture. */
const GUSTS = { [NIGHT]: [1.4, 6.8], [WIND]: [7, 9.8, 12.6], [WORLD]: [15.6] };

export function moves({ time, beat, since, of }) {
  const blows = Math.max(0.12, ...GUSTS[beat].map((at) => { const t = since - at; return t > 0.2 && t < 2.6 ? Math.sin(((t - 0.2) / 2.4) * Math.PI) : 0; }));
  for (const [i, name] of ['c1', 'c2', 'c3'].entries()) of(`wash/${name}`).turn -= blows * (30 + 8 * swing(time, 7, i)) + 2 * swing(time, 1.3, i);
  of('clay/flame').turn += blows * (34 + 9 * swing(time, 9)); of('halo').size *= 1 + 0.05 * swing(time, 5 + blows * 4);
  for (const [i, name] of LEAVES.entries()) { of(name).turn += time * 300 + i * 70; of(name).y += 16 * swing(time, 4, i); }
  if (beat === WORLD) of('trail').size *= 1 + 0.06 * swing(time, 2);
}
