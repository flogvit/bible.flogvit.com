// The eleven weeks in the castle of Wartburg in the winter of 1521–22, as it is told on the road the book came
// (docs/claude/book-road.md). The Bible has no verse for it. What goes through it is the light: torches in the forest, one candle
// for each of the eleven weeks, and a window for each of those who could read it themselves.

import { acts, each, row, swing } from '../walk-kit.js';

const [TAKEN, WEEKS, HOME] = [0, 1, 2];
const RIDERS = ['rider-1', 'rider-2', 'rider-3'], CANDLES = row('candle', 11), LEAVES = row('leaf', 4);
const WEEK = 1.05, LIT = 1.4;
const luther = (head, pose) => `man5.${pose}:black/red,${head},bare`;
/** Who sits in which window: how far to the side, and up. The house is drawn three times as large as they are. */
const WINDOWS = [[-96, -214], [0, -214], [96, -214], [-96, -92], [0, -92], [96, -92]], HOUSE = { dx: 6, z: 0.44, size: 1.04 };
const READERS = { 'in-1': ['old3', 'read+book'], 'in-2': ['woman5', 'read+book'], 'in-3': ['man8', 'read+book'], 'in-4': ['woman', 'read+book'], 'in-5': ['girl', 'read+book'], 'in-6': ['farmer', 'read+book'] };

export const clears = true;
export const cast = {
  castle: { behind: true, lit: 'light', over: 0, sharp: 0.8 }, wagon: { is: 'x-wagon', over: 5, shadow: 70 }, horse: { is: 'horse', over: 6, shadow: 40 }, 'rider-1': { is: 'captain.ride:black/brown,cap+torch^horse', limbs: false, over: 8, shadow: 50, lit: true }, 'rider-2': { is: 'man2.ride:brown/black,cap+torch^horse', limbs: false, over: 7, shadow: 50, lit: true }, 'rider-3': { is: 'captain.ride:black/brown,cap+torch^horseblack', limbs: false, over: 4, lit: true }, 'fire-1': { is: 'jesus-birth/glow', over: -40, lit: true, sharp: 0.5 }, 'fire-2': { like: 'fire-1', over: -40, lit: true }, 'fire-3': { like: 'fire-1', over: -30, lit: true },
  monk: { is: { sits: luther('tonsure', 'sit'), stands: luther('tonsure', 'stand'), walks: luther('tonsure', 'walk') }, over: 6, lit: true, shadow: 30 }, room: { is: 'press/workshop', behind: true, over: 0, travels: 90 }, desk: { is: 'x-desk', over: 8, shadow: 50 }, writer: { is: { first: luther('tonsure', 'chair+pen'), then: luther('young', 'chair+pen'), last: luther('beard', 'chair+pen'), done: luther('beard', 'chairsad') }, over: 7, shadow: 30 }, 'candle-1': { over: 13, lit: true, sharp: 1.2 }, ...each(CANDLES.slice(1), () => ({ like: 'candle-1', limbs: true, over: 13, lit: true })),
  pages: { is: 'monks/great-1', over: 9, sharp: 1.2 }, 'leaf-1': { is: 'monks/leaf-1', over: 12, lit: true }, ...each(LEAVES.slice(1), () => ({ like: 'leaf-1', over: 12, lit: true })), house: { over: 6, shadow: 150, sharp: 1.1 }, panes: { over: -2, lit: true }, unlit: { over: -3 }, ...Object.fromEntries(Object.entries(READERS).map(([name, [who, pose]]) => [name, { is: `${who}.${pose}`, limbs: false, over: 1 }])), child: { is: 'child3.stand', limbs: false, over: 2 },
};

export const first = {
  castle: { dx: 30, y: -40, z: 1.2 }, 'castle/light': { show: 0 }, wagon: { dx: -40, z: 0.34, size: 1.1 }, horse: { dx: 70, z: 0.34, size: 1.1 }, monk: { dx: -44, y: -44, z: 0.345, pose: 'sits', size: 0.9 }, 'rider-1': { dx: 330, z: 0.2, face: -1, size: 1.1 }, 'rider-2': { dx: -330, z: 0.18, size: 1.1 }, 'rider-3': { dx: 360, z: 0.56, face: -1, size: 1 }, ...each(['fire-1', 'fire-2', 'fire-3'], () => ({ z: 0.6, size: 0.42 })),
  room: { z: 0.82 }, desk: { dx: 66, z: 0.27 }, writer: { dx: 10, z: 0.32, pose: 'first' }, ...each(CANDLES, (i) => ({ dx: -150 + i * 30, y: -236, z: 0.36, size: 0.94 })), ...each(CANDLES.map((name) => `${name}/flame`), () => ({ show: 0 })), pages: { dx: -98, z: 0.26, size: 0.8, tall: 0.06, show: 0 }, 'pages/back': { show: 0 }, 'pages/cover': { show: 0 }, ...each(LEAVES, () => ({ z: 0.26, size: 0.4, show: 0 })),
  house: { ...HOUSE }, panes: { ...HOUSE, z: 0.45 }, unlit: { ...HOUSE, z: 0.46 }, ...each(Object.keys(READERS), (i) => ({ dx: HOUSE.dx + WINDOWS[i][0] * HOUSE.size, y: (WINDOWS[i][1] + 58) * HOUSE.size, z: 0.455, size: 0.58, show: 0 })), child: { dx: HOUSE.dx - 76 * HOUSE.size, y: (-92 + 40) * HOUSE.size, z: 0.45, size: 0.46, show: 0 }, sky: { is: 'night' },
};
for (let i = 1; i <= 6; i += 1) first[`panes/w${i}`] = { show: 0 };

/** The candle of a week is lit, burns down, and goes out. */
const week = (i) => { const name = CANDLES[i], at = LIT + i * WEEK; return [[`${name}/flame`, at, 0.15, { show: 1 }], [`${name}/wax`, at, WEEK, { tall: 0.12 }, 'even'], [`${name}/flame`, at + 0.16, WEEK - 0.16, { y: 65 }, 'even'], [`${name}/flame`, at + WEEK, 0.12, { show: 0 }], ['pages', at + WEEK, 0.2, { tall: 0.06 + (i + 1) * 0.085 }], ...(i % 3 ? [] : [[LEAVES[i / 3], at + 0.3, 0, { up: 1, dx: 62, y: -70, turn: 0, tall: 1 }], [LEAVES[i / 3], at + 0.3, 0.2, { show: 1 }], [LEAVES[i / 3], at + 0.4, 0.3, { y: -150 }, 'out'], [LEAVES[i / 3], at + 0.65, 0.4, { dx: -98, y: -26, turn: 90, tall: 0.5 }], [LEAVES[i / 3], at + WEEK, 0.1, { show: 0 }]])]; };

export const beats = [
  // Riders come out of the forest and take him from the wagon. They are on his side: nobody is to know where he is.
  { lasts: 13, cues: [
    ['castle', 0, 0.5, { up: 1 }], ['world', 0, 0, { night: 0.1 }], ['wagon horse monk', 0.2, 0.4, { up: 1 }, 'smooth', 0.08], ['rider-1 rider-2 rider-3 fire-1 fire-2 fire-3', 1.4, 0, { up: 1 }], ['rider-1', 1.6, 1.5, { dx: 128 }, 'out'], ['rider-2', 1.9, 1.5, { dx: -124 }, 'out'], ['rider-3', 2.2, 1.6, { dx: 60 }, 'out'], ['horse', 2.6, 0.4, { turn: -5 }], ['horse', 3, 0.5, { turn: 0 }], ['monk', 4.4, 0, { pose: 'stands' }], ['monk', 5, 0.5, { dx: -12, y: 0, z: 0.26, size: 1 }, 'fall'], ['monk', 5.6, 0, { pose: 'walks' }], ['monk', 5.6, 1, { dx: 34 }, 'even'],
    ['rider-1', 6.6, 0, { face: 1 }], ['rider-3', 6.4, 0, { face: 1 }], ['monk', 6.6, 2.6, { dx: 56, z: 0.9, y: -30 }, 'even'], ['rider-1', 6.6, 2.6, { dx: 96, z: 0.86, y: -28 }, 'even'], ['rider-3', 6.6, 2.4, { dx: 20, z: 1, y: -34 }, 'even'], ['rider-2', 6.8, 2.8, { dx: 0, z: 0.8, y: -24 }, 'even'], ['wagon horse', 7, 2, { dx: -330 }, 'even'], ['monk rider-1 rider-2 rider-3 fire-1 fire-2 fire-3', 9.3, 0.9, { show: 0 }], ['castle/light', 10.6, 0.8, { show: 1 }], ['world', 9.6, 2.6, { zoom: 1.4, at: 'castle', up: 180 }],
  ] },
  // Eleven weeks, and all of the New Testament. Nobody knows him any more.
  { lasts: 15, cues: [
    ['castle wagon horse monk rider-1 rider-2 rider-3 fire-1 fire-2 fire-3', 0, 0.4, { up: 0 }], ['world', 0, 0, { zoom: 1, night: 0.24 }], ['room', 0, 0.4, { up: 1 }], ['desk writer', 0.2, 0.4, { up: 1 }, 'smooth', 0.1], [CANDLES.join(' '), 0.5, 0.3, { up: 1 }, 'pop', 0.05], ['pages', 0.4, 0, { up: 1, show: 1 }], ...CANDLES.flatMap((_, i) => week(i)), ['writer', LIT + WEEK * 3.5, 0, { pose: 'then' }], ['writer', LIT + WEEK * 7.5, 0, { pose: 'last' }], ['sky', 12.6, 1.6, 'dawn'], ['world', 12.6, 1.6, { night: 0 }], ['writer', 13.2, 0, { pose: 'done' }],
  ] },
  // In September it is printed, and somebody reads it at home.
  { lasts: 14, cues: [
    [`room desk writer pages ${CANDLES.join(' ')} ${LEAVES.join(' ')}`, 0, 0.4, { up: 0 }], ['sky', 0, 1, 'evening'], ['house panes unlit', 0, 0.5, { up: 1 }, 'pop'], [`${Object.keys(READERS).join(' ')} child`, 0.5, 0, { up: 1 }], ['sky', 2, 3, 'starry'], ['world', 2, 3, { night: 0.24 }],
    ...[3, 4, 1, 5, 0, 2].flatMap((w, i) => { const at = 1.6 + i * 1.3; return [[`panes/w${w + 1}`, at, 0.5, { show: 1 }], [`in-${w + 1}`, at, 0.4, { show: 1 }], ...(w === 3 ? [['child', at + 0.2, 0.4, { show: 1 }]] : [])]; }),
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === TAKEN) RIDERS.forEach((name, i) => { const it = of(name), fire = of(`fire-${i + 1}`); it.y -= 4 * Math.abs(swing(time, since > 6.4 || since < 3.8 ? 7 : 1.2, i)); Object.assign(fire, { dx: it.dx + 30 * it.face, y: it.y - 130, z: it.z + 0.06 }); fire.size *= 1 + 0.08 * swing(time, 6, i * 2); });
  if (beat === WEEKS) for (const [i, name] of CANDLES.entries()) of(`${name}/flame`).tall = 1 + 0.14 * swing(time, 8.3, i * 1.7);
  if (beat === HOME) Object.keys(READERS).forEach((name, i) => { of(name).turn = 1.4 * swing(time, 1.3, i * 1.9); });
}
