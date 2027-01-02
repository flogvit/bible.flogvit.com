// The first printed Bible in the west, in Mainz about 1455, as it is told on the road the book came (docs/claude/book-road.md).
// The Bible has no verse for it. What goes through it is the page: one in a day by hand, and then one for each time the bar is
// pulled. There were about 180 of the book, and there are 49 now: both can be counted in the last picture.

import { acts, each, limbs, row, swing, thump } from '../walk-kit.js';

const [BY_HAND, PRINTED, LEFT] = [0, 1, 2];
const PAGES = row('page', 6), TYPES = limbs('types/r', 6), ROWS = limbs('page-1/t', 9);
/** Where a page hangs to dry, under the ceiling. */
const DRIES = (i) => ({ dx: -150 + i * 60, y: -452 + (i % 2) * 5, z: 0.5, size: 0.56 });
const DAY = 3.6;
/** When the bar is pulled, a page more each time, and faster. */
const PULLS = [8.2, 10, 11.4, 12.5, 13.4, 14.2];

export const clears = true;
export const cast = {
  scriptorium: { is: 'monks/scriptorium', behind: true, over: 0, travels: 90 }, desk: { is: 'x-desk', over: 7, shadow: 50 }, monk: acts('man9:brown/sand,tonsure,bare', 'writes=chair+pen rests=chairsad looks=back', { over: 6 }), pile: { over: 6, shadow: 40, sharp: 1.2 }, 'page-1': { is: 'monks/leaf-1', over: 12, lit: true, sharp: 1.5 }, ...each(PAGES.slice(1), () => ({ like: 'page-1', over: 11, lit: true })),
  workshop: { behind: true, over: 0, travels: 90 }, 'press-1': { over: 5, shadow: 90 }, types: { over: 14, sharp: 1.3 }, 'ball-1': { over: 16, sharp: 1.2 }, 'ball-2': { like: 'ball-1', over: 16, sharp: 1.2 }, printer: acts('man8:rust/brown,beret,apron', 'stands inks=reach pulls wonders cheers looks=back', { over: 8 }), helper: acts('young3:green/sand,bare', 'gives=give+sheet stands lifts=raise', { over: 4 }), rope: { over: 2, sharp: 0.7 }, books: { over: 10, lit: true, sharp: 1.2 },
};

export const first = {
  scriptorium: { z: 0.82 }, desk: { dx: 70, z: 0.27 }, monk: { dx: 16, z: 0.32, pose: 'writes' }, pile: { dx: -96, z: 0.3, size: 1.1 }, ...each(limbs('pile/p', 3), () => ({ show: 0 })), 'page-1': { dx: 6, y: -282, z: 0.36, size: 1.5, show: 0 }, ...each(PAGES.slice(1), () => ({ dx: 20, y: -74, z: 0.38, size: 0.2, show: 0 })), ...each(ROWS, () => ({ show: 0 })),
  workshop: { z: 0.82 }, 'press-1': { dx: 20, z: 0.42, size: 1.1 }, types: { dx: -76, y: -282, z: 0.34, size: 1, show: 0 }, ...each(TYPES, () => ({ y: -70, show: 0 })), 'types/ink': { show: 0 }, 'ball-1': { dx: -190, y: -230, z: 0.32, size: 1, show: 0 }, 'ball-2': { dx: 60, y: -230, z: 0.32, size: 1, show: 0 }, printer: { dx: 142, z: 0.36, face: -1, pose: 'stands' }, helper: { dx: -104, z: 0.4, pose: 'stands' }, rope: { dx: 0, y: -484, z: 0.52 }, books: { dx: 0, y: -300, z: 0.5, size: 0.1, show: 0 }, world: { far: 0 }, sky: { is: 'dawn' },
};

/** A day goes by in the window, and there is one page more. */
const aDay = (at) => [['sky', at, 0.9, 'day'], ['sky', at + DAY * 0.5, 0.9, 'dusk'], ['sky', at + DAY * 0.78, 0.8, 'night'], ['world', at, 0.9, { night: 0 }], ['world', at + DAY * 0.6, 1.2, { night: 0.3 }]];
/** The bar is pulled, the plate goes down, and there is a page that was not there. */
const pulled = (i) => {
  const at = PULLS[i], page = PAGES[i], quick = i ? 0.7 : 1;
  return [
    ['printer', at, 0, { pose: 'pulls' }], ['press-1/bar', at, 0.3 * quick, { turn: -24 }], ['press-1/plate press-1/screw', at, 0.3 * quick, { y: 44 }, 'fall'], ...thump(at + 0.3 * quick, i ? 2 : 4), ['press-1/bar', at + 0.45 * quick, 0.35 * quick, { turn: 0 }], ['press-1/plate press-1/screw', at + 0.45 * quick, 0.35 * quick, { y: 0 }], ['printer', at + 0.5 * quick, 0, { pose: 'stands' }],
    [page, at + 0.5 * quick, 0, { up: 1, show: 1, dx: 20, y: -74, z: 0.38, size: 0.3, tall: 0.3 }], [page, at + 0.5 * quick, 0.7, { tall: 1, size: i ? 0.9 : 1.3, y: -250, dx: i ? 10 : -60 }, 'out'], [page, at + (i ? 1.2 : 1.6) * quick, 0.6, DRIES(i)],
  ];
};

export const beats = [
  // One page in a day. The sun has gone over before it is done.
  { lasts: 11, cues: [
    ['scriptorium', 0, 0.4, { up: 1 }], ['desk monk', 0.1, 0.4, { up: 1 }, 'smooth', 0.1], ['pile', 0.1, 0, { up: 1 }], ...[0, 1].flatMap((n) => { const at = 0.8 + n * (DAY + 1.2); return [...aDay(at), ['page-1', at, 0, { up: 1, dx: 6, y: -282, z: 0.36, size: 1.5, turn: 0, tall: 1 }], [ROWS.join(' '), at, 0, { show: 0 }], ['page-1', at, 0.4, { show: 1 }], [ROWS.join(' '), at + 0.5, 0.16, { show: 1 }, 'smooth', (DAY - 0.9) / 9], ['page-1', at + DAY, 0.7, { dx: -96, y: -8, z: 0.3, size: 0.86, tall: 0.1 }, 'fall'], ['page-1', at + DAY + 0.7, 0, { show: 0 }], [`pile/p${n + 1}`, at + DAY + 0.7, 0, { show: 1 }], ['pile', at + DAY + 0.7, 0, { tall: 0.8 }], ['pile', at + DAY + 0.71, 0.3, { tall: 1 }, 'pop']]; }),
    ['monk', 10, 0, { pose: 'rests' }],
  ] },
  // Letters of metal, ink, and a bar to pull. What was a day's work is there at once, and then it is there again.
  { lasts: 17, cues: [
    ['scriptorium desk monk pile page-1', 0, 0.4, { up: 0 }], ['workshop', 0, 0.4, { up: 1 }], ['sky', 0, 0.8, 'day'], ['world', 0, 0.6, { night: 0 }], ['press-1 printer helper rope', 0.1, 0.4, { up: 1 }, 'smooth', 0.08], ['types', 1, 0, { up: 1 }], ['types', 1, 0.4, { show: 1 }], ...TYPES.flatMap((name, i) => [[name, 1.5 + i * 0.42, 0, { show: 1 }], [name, 1.5 + i * 0.42, 0.34, { y: 0 }, 'fall']]),
    ['ball-1 ball-2', 4.3, 0, { up: 1 }], ['ball-1 ball-2', 4.3, 0.3, { show: 1 }], ...[4.6, 5.3].flatMap((at, n) => [['ball-1', at, 0.24, { dx: -104 + n * 24, y: -236 }, 'fall'], ['ball-1', at + 0.24, 0.3, { y: -290 }, 'out'], ['ball-2', at + 0.34, 0.24, { dx: -48 - n * 24, y: -236 }, 'fall'], ['ball-2', at + 0.58, 0.3, { y: -290 }, 'out']]), ['types/ink', 4.9, 0.9, { show: 1 }], ['ball-1 ball-2', 6.2, 0.3, { show: 0 }], ['printer', 4.3, 0, { pose: 'inks' }],
    ['types', 6.6, 0.9, { dx: 20, y: -68, z: 0.415, size: 0.42, tall: 0.24 }], ['types', 7.6, 0, { show: 0 }], ['helper', 6.9, 0, { pose: 'gives' }], ['helper', 7.8, 0, { pose: 'stands' }], ['page-1', 7.2, 0, { up: 1, show: 0, turn: 0 }], [ROWS.join(' '), 7.2, 0, { show: 1 }], ...PULLS.flatMap((_, i) => pulled(i)), ['helper', 9.4, 0, { pose: 'lifts' }], ['printer', 15.6, 0, { pose: 'wonders' }],
  ] },
  // About 180 of them, and all of them were sold before they were done. 49 are left.
  { lasts: 15, cues: [
    [`workshop press-1 types ball-1 ball-2 helper rope ${PAGES.join(' ')}`, 0, 0.4, { up: 0 }], ['printer', 0, 0, { dx: 42, z: 0.24, face: 1, pose: 'looks' }], ['monk', 0, 0, { dx: -42, z: 0.24, face: 1, pose: 'looks' }], ['monk', 0.2, 0.4, { up: 1 }], ['sky', 0, 1, 'dusk'], ['books', 0.8, 0, { up: 1 }], ['books', 0.8, 0.3, { show: 1 }], ['books', 0.8, 0.7, { size: 1 }, 'pop'],
    ['sky', 4.4, 2, 'starry'], ['world', 4.4, 2, { night: 0.24 }], ['books/lit', 5.4, 5, { show: 0 }, 'even'], ['books/left', 11, 0.3, { size: 1.03 }, 'out'], ['books/left', 11.3, 0.5, { size: 1 }, 'ring'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === BY_HAND) of('page-1').y += 2 * swing(time, 1.2);
  if (beat === PRINTED) PAGES.slice(0, PULLS.length).forEach((name, i) => { if (since > PULLS[i] + 2.3) of(name).turn = 3 * swing(time, 1.3, i); });
  if (beat === LEFT) of('books').y += 2 * swing(time, 0.9);
}
