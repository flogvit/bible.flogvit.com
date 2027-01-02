// Jerome, who made the Bible Latin in Bethlehem from 382 to 405, as it is told on the road the book came (docs/claude/book-road.md).
// The Bible has no verse for it. What goes through it is the word, which goes from one language to another as light. He tells
// himself, in a letter, that the one who taught him Hebrew came to him by night.

import { acts, each, glows, goes, HALO, holds, limbs, row, swing } from '../walk-kit.js';

const [LEARNS, YEARS, HEARD] = [0, 1, 2];
const WORDS = row('word', 9), ROWS = limbs('leaf/t', 9), FOLK = ['hears-1', 'hears-2', 'hears-3', 'hears-4'];
const [SCROLL, LEAF] = [{ dx: -84, y: -286 }, { dx: 90, y: -286 }];
const STEP = 1.36;
const red = (hair, pose) => `old.${pose}:red/linen,${hair}`;

export const clears = true;
export const cast = {
  room: { is: 'last-supper/loft', behind: true, over: 0, lit: 'night' }, desk: { is: 'x-desk', over: 7, shadow: 50 }, lamp: { is: 'x-lampstand', over: 2, lit: true }, warm: { is: 'jesus-birth/glow', over: 1, lit: true, sharp: 0.5 },
  jerome: { is: { young: red('h2', 'chair+pen'), asks: red('h2', 'chairsad'), grey: red('h4', 'chair+pen'), white: red('h5', 'chair+pen'), rests: red('h5', 'chairsad') }, over: 6, shadow: 30 }, teacher: acts('man3:black/brown,hood', 'walks points speaks stands'), lantern: { is: 'lamp', over: 9, lit: true }, ...HALO,
  scroll: { is: 'into-the-cave/sheet', over: 12, lit: true, sharp: 1.2 }, leaf: { is: 'monks/leaf-1', over: 12, lit: true, sharp: 1.5 }, 'word-1': { is: 'burning-bush/spark', over: 18, lit: true, sharp: 0.8 }, ...each(WORDS.slice(1), () => ({ like: 'word-1', over: 18, lit: true, sharp: 0.8 })), rolls: { over: 8, shadow: 70, sharp: 1.2 }, books: { over: 8, shadow: 46, sharp: 1.2 },
  nave: { behind: true, over: 0, lit: 'lamps', travels: 90 }, codex: { is: 'stone-in-the-cave/codex', over: 13, lit: true, sharp: 1.3 }, reads: acts('priest2:linen/red,bare,beard', 'speaks lifts=raise', { over: 4 }), 'hears-1': acts('man7:blue/wool', 'looks=back lifts=backraise', { over: 8 }), 'hears-2': acts('woman4:purple/wool', 'looks=back lifts=backraise', { over: 9 }), 'hears-3': acts('child2:green/red', 'looks=back lifts=backraise', { over: 9, shadow: 22 }), 'hears-4': acts('man6:teal/brown', 'looks=back lifts=backraise', { over: 8 }),
};

export const first = {
  room: { dx: 20, z: 0.72 }, desk: { dx: 74, z: 0.27 }, lamp: { dx: 128, z: 0.44, size: 1.1 }, warm: { dx: 128, y: -90, z: 0.46, size: 0.5 }, jerome: { dx: 18, z: 0.32, pose: 'young' }, teacher: { dx: -230, z: 0.3, pose: 'walks' }, lantern: { z: 0.28, size: 0.8 }, halo: { z: 0.34, size: 0.3 },
  scroll: { ...SCROLL, z: 0.38, size: 0.64, show: 0 }, leaf: { ...LEAF, z: 0.38, size: 1.26, show: 0 }, ...each(ROWS, () => ({ show: 0 })), ...each(WORDS, () => ({ z: 0.36, size: 0.36, show: 0 })), rolls: { dx: -112, z: 0.26, size: 0.96 }, books: { dx: 128, z: 0.24, size: 0.96 }, ...each(limbs('books/b', 8), () => ({ size: 0.1, show: 0 })),
  nave: { z: 0.84 }, codex: { dx: 0, y: -292, z: 0.44, size: 0.3, wide: 0.2, show: 0 }, reads: { dx: 4, y: -26, z: 0.46, pose: 'speaks' }, 'hears-1': { dx: -124, z: 0.24, pose: 'looks' }, 'hears-2': { dx: 68, z: 0.18, pose: 'looks' }, 'hears-3': { dx: -66, z: 0.14, pose: 'looks' }, 'hears-4': { dx: 130, z: 0.3, pose: 'looks' }, world: { far: 0 }, sky: { is: 'night' },
};

export const beats = [
  // Somebody comes to him when it is dark, and says what each word is.
  { lasts: 15, cues: [
    ['world', 0, 0, { night: 0.3 }], ['room', 0, 0.4, { up: 1 }], ['desk lamp warm', 0.1, 0.4, { up: 1 }], ['jerome', 0.2, 0.4, { up: 1 }, 'pop'], ['teacher lantern halo', 0.6, 0, { up: 1 }], ...goes('teacher', 0.6, 2.2, { dx: -108 }), ['scroll', 2.6, 0, { up: 1 }], ['scroll', 2.6, 0.5, { show: 1 }], ['leaf', 3, 0, { up: 1 }], ['leaf', 3, 0.5, { show: 1 }], ['teacher', 3.4, 0, { pose: 'points' }],
    ...WORDS.flatMap((word, i) => { const at = 3.8 + i * 0.92, line = -34 + (i % 6) * 14; return [[word, at, 0, { up: 1, dx: SCROLL.dx + (i < 6 ? 62 : -6), y: SCROLL.y + line * 0.64 }], [word, at, 0.2, { show: 1 }], [word, at + 0.1, 0.8, { dx: LEAF.dx - 30, y: LEAF.y + (-36 + i * 9) * 1.26 }], [word, at + 0.9, 0.5, { dx: LEAF.dx + 34 }, 'even'], [ROWS[i], at + 1, 0.3, { show: 1 }], [word, at + 1.3, 0.2, { show: 0 }]]; }),
    // One of them takes longer.
    ['jerome', 7.2, 0, { pose: 'asks' }], ['teacher', 7.5, 0, { pose: 'speaks' }], ['jerome', 8.8, 0, { pose: 'young' }], ['teacher', 9.4, 0, { pose: 'points' }], ['teacher', 12.6, 0, { face: -1 }], ...goes('teacher', 12.6, 2, { dx: -240 }),
  ] },
  // Roll after roll becomes a book, for twenty-three years. His hair turns white.
  { lasts: 13.5, cues: [
    ['teacher lantern halo', 0, 0.3, { up: 0 }], ['scroll leaf', 0, 0.4, { show: 0 }], ['scroll leaf', 0.4, 0, { up: 0 }], ['jerome', 0, 0.6, { dx: -8 }], ['desk', 0, 0.6, { dx: 46 }], ['lamp warm', 0, 0.6, { dx: 84 }], ['rolls books', 0.3, 0.5, { up: 1 }, 'pop'],
    ...Array.from({ length: 8 }, (_, k) => { const at = 1.2 + k * STEP, word = WORDS[k]; return [[`rolls/r${8 - k}`, at, 0.2, { show: 0 }], [word, at, 0, { up: 1, dx: -112, y: -60, z: 0.25, show: 0 }], [word, at, 0.2, { show: 1 }], [word, at, 0.5, { dx: 46, y: -74 }], [word, at + 0.6, 0.6, { dx: 128, y: -20 - k * 15 }], [word, at + 1.2, 0.14, { show: 0 }], [`books/b${k + 1}`, at + 1.1, 0, { show: 1 }], [`books/b${k + 1}`, at + 1.1, 0.3, { size: 1 }, 'pop'],
      // A day and a night in the window for each of them.
      ['world', at, 0.5, { night: 0 }], ['room/night', at, 0.5, { show: 0 }], ['warm', at, 0.5, { show: 0.2 }], ['world', at + 0.7, 0.5, { night: 0.3 }], ['room/night', at + 0.7, 0.5, { show: 1 }], ['warm', at + 0.7, 0.5, { show: 1 }]]; }).flat(), ['jerome', 4.4, 0, { pose: 'grey' }], ['jerome', 8.6, 0, { pose: 'white' }], ['jerome', 12.4, 0, { pose: 'rests' }],
  ] },
  // It is read in churches, in words those who come there know.
  { lasts: 14, cues: [
    ['room desk lamp warm jerome rolls books', 0, 0.4, { up: 0 }], ['nave', 0, 0.4, { up: 1 }], ['world', 0, 0.5, { night: -0.4 }], ['reads', 0.2, 0.4, { up: 1 }], [FOLK.join(' '), 0.4, 0.4, { up: 1 }, 'pop', 0.12], ['codex', 1.4, 0, { up: 1, y: -150 }], ['codex', 1.4, 0.2, { show: 1 }], ['codex', 1.4, 1.1, { y: -300, size: 0.98, wide: 1 }, 'out'], ['warm', 1.4, 0, { up: 1, dx: 0, y: -300, z: 0.52, size: 0.3, show: 0 }], ['warm', 1.6, 1.2, { show: 0.9, size: 0.86 }],
    ...limbs('codex/g', 8).map((line, i) => [line, 2.6 + i * 0.5, 0.4, { show: 1 }]), ...FOLK.flatMap((name, i) => [0, 1].flatMap((n) => { const word = WORDS[i * 2 + n], at = 3.4 + i * 0.8 + n * 1.5, to = first[name]; return [[word, at, 0, { up: 1, dx: -50 + i * 34, y: -290, z: 0.42, show: 0 }], [word, at, 0.2, { show: 1 }], [word, at, 1.2, { dx: to.dx, y: name === 'hears-3' ? -92 : -128, z: to.z - 0.02 }], [word, at + 1.2, 0.3, { show: 0 }]]; })), ['reads', 5, 0, { pose: 'lifts' }], [FOLK.join(' '), 9.2, 0, { pose: 'lifts' }, 'smooth', 0.35],
  ] },
];
for (const line of limbs('codex/g', 8)) first[line] = { show: 0 };

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  of('warm').size *= 1 + 0.05 * swing(time, 3.1);
  if (beat === LEARNS) { holds(of, 'teacher', 'lantern', 30, -66, -0.02); glows(of, 'teacher', time, 0.3, 30); of('scroll').turn = 0.5 * swing(time, 0.9); of('leaf').turn = 0.5 * swing(time, 0.9, 1.4); }
  if (beat === HEARD) of('codex').y += 2 * swing(time, 1.1);
  if (beat === YEARS) of('jerome').tall = 1 + 0.008 * swing(time, 2.2);
}
