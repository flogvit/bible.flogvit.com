// The stone that was thrown into a cave by the Dead Sea in 1947, as it is told on the road the book came
// (docs/claude/book-road.md). The Bible has no verse for it. The cave, the jars and the goat are those the reader saw when
// the scrolls were hidden, and the light is still there. At the end it lies beside a book that is a thousand years younger.

import { acts, DUST, each, goes, hops, limbs, puff, row, sound, swing, thump, toss, VOICE } from '../walk-kit.js';

const [THROWN, FOUND, SAME] = [0, 1, 2];
const JARS = ['jar-1', 'jar-2', 'jar-3', 'jar-4', 'jar-6'], FLOCK = ['goat-1', 'goat-2', 'goat-3'], LINKS = row('link', 8);
/** Where they stood when the sun went over them, and how large each of them is. */
const IN_CAVE = { 'jar-1': [18, 0.3, 1.66], 'jar-2': [-62, 0.36, 1.5], 'jar-3': [-118, 0.3, 1.56], 'jar-4': [86, 0.38, 1.46], 'jar-6': [52, 0.47, 1.4] };
const [OLD, NEW] = [-392, -238];
const from = (i) => ({ dx: (i < 4 ? 70 : -62) * 0.98, y: [-27, -9, 9, 27][i % 4] * 0.98 });

export const clears = true;
export const cast = {
  cliff: { behind: true, over: 0, travels: 90 }, moab: { is: 'into-the-cave/moab', behind: true, over: 0, sharp: 0.6 }, stray: { is: 'goat', over: 4, sharp: 1.1 }, 'goat-1': { is: 'goat', over: 5, shadow: 24 }, 'goat-2': { like: 'goat-1', over: 5, shadow: 24 }, 'goat-3': { like: 'goat-1', over: 5, shadow: 24 },
  boy: acts('young:sand/linen,kufiya', 'stands walks points picks=bend throws=up+stone reaches wonders opens=tend lifts=raise sits=sitback'), stone: { is: 'stone', over: 12, sharp: 1.2 }, ...VOICE, ...DUST,
  cave: { is: 'into-the-cave/cave', behind: true, over: 0, travels: 90 }, shaft: { is: 'into-the-cave/shaft', over: 2, lit: true }, 'jar-1': { is: 'into-the-cave/jar-1', over: 8, lit: 'gleam', shadow: 30, sharp: 1.2 }, ...each(JARS.slice(1), () => ({ like: 'jar-1', limbs: true, over: 8, shadow: 30 })), shards: { is: 'into-the-cave/shards', over: 9 }, 'shards-2': { like: 'shards', over: 9 }, rock: { is: 'into-the-cave/stone', over: 7 },
  roll: { is: 'into-the-cave/roll', over: 12, lit: true, sharp: 1.4 }, halo: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 }, 'sheet-1': { over: 13, lit: true, sharp: 1.3 }, codex: { over: 12, lit: true, sharp: 1.3 }, 'link-1': { is: 'burning-bush/spark', over: 16, lit: true, sharp: 0.6 }, ...each(LINKS.slice(1), () => ({ like: 'link-1', over: 16, lit: true, sharp: 0.6 })),
};

export const first = {
  cliff: { z: 0.84 }, moab: { z: 1.9 }, stray: { dx: 62, y: 0, z: 0.5, size: 0.8 }, 'goat-1': { dx: -128, z: 0.24, size: 0.9 }, 'goat-2': { dx: 112, z: 0.3, size: 0.9, face: -1 }, 'goat-3': { dx: -96, z: 0.5, size: 0.8 }, boy: { dx: -40, z: 0.38, pose: 'stands' }, stone: { dx: -20, y: -150, z: 0.6, size: 0.9 },
  cave: { z: 0.82 }, shaft: { dx: 0, z: 0.8, show: 0.9 }, ...each(JARS, (_, name) => ({ dx: IN_CAVE[name][0], z: IN_CAVE[name][1], size: IN_CAVE[name][2] })), ...each(JARS.slice(1).map((name) => `${name}/gleam`), () => ({ show: 0 })), 'jar-1/gleam': { show: 0.5 }, shards: { dx: 134, z: 0.29, size: 1.3 }, 'shards-2': { dx: 84, z: 0.36, size: 1.3, face: -1 }, rock: { dx: 112, z: 0.29, size: 1.5, turn: 40 },
  roll: { dx: 18, y: -60, z: 0.31, size: 1.5, show: 0 }, halo: { dx: 18, y: -250, z: 0.5, size: 0.3, show: 0 }, 'sheet-1': { dx: 8, y: -286, z: 0.36, size: 1, show: 0 }, ...each(limbs('sheet-1/g', 8), () => ({ wide: 0.02, show: 0 })), codex: { dx: 0, y: NEW, z: 0.4, size: 0.98, show: 0 }, ...each(limbs('codex/g', 8), () => ({ wide: 0.02, show: 0 })), ...each(LINKS, () => ({ z: 0.38, size: 0.2, show: 0 })), world: { far: 0, bare: 1 }, sky: { is: 'day' },
};

export const beats = [
  // A goat has gone off by itself. He throws a stone into a hole, and what he hears is not stone against stone.
  { lasts: 14, cues: [
    ['moab cliff', 0, 0.4, { up: 1 }], ['boy goat-1 goat-2 goat-3 stray', 0.2, 0.4, { up: 1 }, 'pop', 0.08], ['stray', 1.2, 0.9, { dx: 104, y: -96, z: 0.8, size: 1 }, 'out'], ['stray', 2.2, 0.7, { dx: 116, y: -184 }, 'out'], ['stray', 2.9, 0, { face: -1 }], ['stray', 3, 0.8, { dx: 44, y: -216, z: 0.82 }, 'out'], ['stray', 3.8, 0.5, { dx: 0, show: 0, size: 0.7 }],
    ['boy', 2, 0, { face: 1 }], ['boy', 3.4, 0, { pose: 'points' }], ...goes('boy', 4.4, 1.5, { dx: -52, z: 0.66 }), ['boy', 6.2, 0, { pose: 'picks' }], ['boy', 7, 0, { pose: 'throws' }], ['boy', 7.9, 0, { pose: 'reaches' }], ...toss('stone', 7.9, [-34, -132], [0, -240], 0.62, 46), ['stone', 7.9, 0.62, { z: 0.82, size: 0.5 }], ['stone', 8.5, 0.1, { show: 0 }],
    ...sound(9.4, { dx: 24, y: -250, z: 0.8, size: 0.9 }), ...thump(9.4, 3), ...puff(1, 9.5, 0, 0.8, 0.5), ['dust-1', 9.5, 0, { dx: 0, y: -226 }], ['dust-1', 9.51, 1, { y: -256 }, 'out'], [FLOCK.join(' '), 9.5, 0.3, { jumps: 9 }], [FLOCK.join(' '), 10.4, 0.3, { jumps: 0 }], ['boy', 9.5, 0, { pose: 'wonders' }], ['boy', 9.5, 0.5, { dx: -74 }, 'out'],
    ['stray', 10.8, 0, { dx: -6, y: -214, size: 0.9, face: -1 }], ['stray', 10.8, 0.5, { show: 1 }], ...goes('boy', 12, 1.8, { dx: -30, y: -40, z: 0.76 }, 'points'),
  ] },
  // The lid comes off, and then the linen.
  { lasts: 12, cues: [
    ['cliff moab boy goat-1 goat-2 goat-3 stray stone', 0, 0.4, { up: 0 }], ['cave', 0, 0.4, { up: 1 }], ['shaft', 0.1, 0.4, { up: 1 }], [`${JARS.filter((name) => name !== 'jar-4').join(' ')} shards shards-2 rock`, 0.1, 0.4, { up: 1 }], ['stone', 0.4, 0, { up: 1, show: 1, dx: 66, y: 0, z: 0.34, size: 0.9 }], ['stray', 0.6, 0, { up: 1, dx: -30, y: -270, z: 0.84, size: 0.94 }], ['boy', 0.6, 0, { up: 1, dx: -170, y: 0, z: 0.28, face: 1, pose: 'walks' }], ...goes('boy', 0.6, 2.2, { dx: -52, z: 0.26 }, 'wonders'),
    ['boy', 3.6, 0, { pose: 'opens' }], ['jar-1/dust', 4.2, 0.4, { show: 0 }], ['jar-1/lid', 4.2, 0.5, { y: -34, turn: 16 }, 'out'], ['jar-1/lid', 4.7, 0.6, { x: 30, y: 62, turn: 74 }, 'fall'], ['jar-1/gleam', 4.3, 0.8, { show: 1 }], ['roll', 5, 0, { up: 1, show: 1 }], ['roll', 5, 1, { y: -236 }, 'out'], ['roll', 5.6, 0.1, { z: 0.27 }], ['boy', 5.4, 0, { pose: 'wonders' }], ['halo', 5.4, 0, { up: 1 }], ['halo', 5.4, 1.4, { show: 0.9, size: 0.62 }],
    ['roll/cloth', 6.6, 0.8, { tall: 0.02 }], ['roll/cloth', 7.4, 0, { show: 0 }], ['sheet-1', 7.5, 0, { up: 1, wide: 0.08, show: 0 }], ['sheet-1', 7.5, 0.2, { show: 1 }], ['roll', 7.6, 0.2, { show: 0 }], ['sheet-1', 7.7, 1.2, { wide: 1 }, 'out'], ['halo', 7.7, 1.2, { size: 0.9 }], ['boy', 8.6, 0, { pose: 'lifts' }],
  ] },
  // The oldest one they had until then was a book from 1008. Line after line it is the same.
  { lasts: 16, cues: [
    [`cave shaft halo ${JARS.join(' ')} shards shards-2 rock stone`, 0, 0.5, { up: 0 }], ['sky', 0, 1, 'starry'], ['moab', 0, 0.5, { up: 1 }], ['world', 0, 0.6, { night: 0.1 }], ['sheet-1', 0, 1, { dx: 0, y: OLD, z: 0.4, size: 0.98 }], ['boy', 0, 0, { dx: -36, z: 0.26, y: 0, pose: 'sits' }], ['stray', 0, 0, { dx: 38, y: 0, z: 0.24, size: 0.8, face: -1 }], ['codex', 1.2, 0, { up: 1, wide: 0.1 }], ['codex', 1.2, 0.3, { show: 1 }], ['codex', 1.3, 0.8, { wide: 1 }, 'out'],
    ...LINKS.flatMap((link, i) => { const at = 2.6 + i * 1.2, line = from(i); return [[`sheet-1/g${i + 1}`, at, 0, { show: 1 }], [`sheet-1/g${i + 1}`, at, 0.6, { wide: 1 }], [link, at + 0.3, 0, { up: 1, dx: line.dx, y: OLD + line.y }], [link, at + 0.3, 0.2, { show: 1 }], [link, at + 0.5, 0.7, { y: NEW + line.y }], [link, at + 1.2, 0.3, { show: 0, size: 0.4 }], [`codex/g${i + 1}`, at + 1.1, 0, { show: 1 }], [`codex/g${i + 1}`, at + 1.1, 0.5, { wide: 1 }]]; }),
    ['goat-1 goat-2 goat-3', 12.6, 0, { up: 0 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === THROWN) { FLOCK.forEach((name, i) => { of(name).turn = 1.6 * swing(time, 1.9, i * 2); }); if (since < 4) hops(of, ['stray'], time, 5); }
  if (beat === FOUND) { of('stray').turn = 2 * swing(time, 2.6); if (since > 8.8) of('sheet-1').y += 3 * swing(time, 1.4); }
  if (beat === SAME) { of('sheet-1').y += 2.4 * swing(time, 1.1); of('codex').y += 2.4 * swing(time, 1.1, 1.3); of('stray').turn = 1.5 * swing(time, 1.3); }
}
