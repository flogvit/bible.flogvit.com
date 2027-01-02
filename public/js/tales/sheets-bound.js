// The rolls that became one book, as it is told on the road the book came (docs/claude/book-road.md). The Bible has no verse for
// it. What goes through it is a place somebody is looking for: in a roll one must go all the way there, and a book opens at it.
// There are 27 rolls on the shelf, as many as the writings of the New Testament.

import { acts, each, goes, hops, limbs, rises, row, swing, told, toss } from '../walk-kit.js';

const [ROLLS, BOUND, OPENED] = [0, 1, 2];
const ENDS = limbs('shelf/r', 27), FALLEN = row('roll', 5), SHEETS = row('sheet', 4), WORDS = row('word', 9), FOUND = ['tree', 'manger', 'city'];
/** Where a roll lies on the shelf, in the picture. */
const SHELF = { dx: 26, z: 0.54, size: 0.92 };
const onShelf = (i) => ({ dx: SHELF.dx + (-124 + (i % 9) * 31) * SHELF.size, y: (-182 + Math.floor(i / 9) * 70) * SHELF.size });
const BOOK = { dx: -10, y: -292, z: 0.38 };

export const clears = true;
export const cast = {
  shelf: { over: 2, shadow: 150, sharp: 1.1 }, seeker: acts('woman3:teal/linen,bun,bare', 'stands reaches wonders holds=hold+scroll walks sits lifts=sitraise slumps'), long: { over: 12, lit: true, sharp: 1.2 }, 'roll-1': { is: 'scrollrolled', over: 9, sharp: 1.1 }, ...each(FALLEN.slice(1), () => ({ like: 'roll-1', over: 9 })),
  maker: acts('man3:rust/sand,beard,apron', 'stands reaches gives holds walks=walk+book sits tells=sittalk', { over: 6 }), 'sheet-1': { over: 12, lit: true, sharp: 1.2 }, ...each(SHEETS.slice(1), () => ({ like: 'sheet-1', limbs: true, over: 12, lit: true })), bound: { over: 14, lit: true, sharp: 1.3 }, shut: { over: 15, lit: true, sharp: 1.2 }, 'word-1': { is: 'burning-bush/spark', over: 18, lit: true, sharp: 0.6 }, ...each(WORDS.slice(1), () => ({ like: 'word-1', over: 18, lit: true, sharp: 0.6 })),
  shade: { is: 'olivetree', behind: true, over: 0, shadow: 70 }, 'child-1': acts('child2:green/sand', 'sits lifts', { shadow: 24 }), 'child-2': acts('girl:saffron/rose', 'sits lifts', { shadow: 24 }), tree: { is: 'fruittree' }, manger: { is: 'x-manger' }, city: { is: 'x-cityofgold' }, ...told(FOUND),
};

export const first = {
  shelf: { ...SHELF }, seeker: { dx: -116, z: 0.3, pose: 'stands' }, long: { dx: 420, y: -322, z: 0.36, size: 1, show: 0 }, ...each(FALLEN, (i) => ({ dx: [-60, -138, -22, -96, 20][i], y: -120, z: [0.22, 0.24, 0.27, 0.18, 0.2][i], size: 1.1 })),
  maker: { dx: -118, z: 0.28, pose: 'stands' }, ...each(SHEETS, () => ({ ...BOOK, show: 0 })), bound: { ...BOOK, size: 1.1, show: 0 }, 'bound/back': { show: 0 }, 'bound/flip': { show: 0 }, 'bound/thread': { tall: 0.02, show: 0 }, shut: { ...BOOK, size: 1.1, show: 0 }, ...each(WORDS, () => ({ z: 0.44, size: 0.26, show: 0 })),
  shade: { dx: 96, z: 0.5, size: 1.5 }, 'child-1': { dx: 40, z: 0.26, face: -1, pose: 'sits' }, 'child-2': { dx: 94, z: 0.34, face: -1, pose: 'sits' }, ...each(FOUND.map((name) => `${name}-told`), () => ({ z: 0.42, show: 0 })), sky: { is: 'day' },
};

/** One roll after another goes up on the shelf, and comes down in the book as light. */
const moved = (i, at) => { const word = WORDS[i % WORDS.length], from = onShelf(i); return [[ENDS[i], at, 0.16, { show: 0 }], [word, at, 0, { up: 1, ...from, show: 0, z: 0.44 }], [word, at, 0.12, { show: 1 }], [word, at, 0.6, { dx: BOOK.dx, z: 0.37 }, 'even'], [word, at, 0.6, { y: BOOK.y }, 'out'], [word, at + 0.6, 0.14, { show: 0 }]]; };
/** Leaves go over, and the book lies open somewhere else. */
const leafs = (at, n, way = 1) => Array.from({ length: n }, (_, i) => [['bound/flip', at + i * 0.3, 0, { show: 1, wide: way }], ['bound/flip', at + i * 0.3, 0.28, { wide: -way }, 'even']]).flat().concat([['bound/flip', at + n * 0.3, 0, { show: 0 }]]);

export const beats = [
  // It stands somewhere in one of these. She goes from one end to the other, and it was in another one.
  { lasts: 13, cues: [
    ['shelf', 0, 0.5, { up: 1 }, 'pop'], ['seeker', 0.3, 0.4, { up: 1 }, 'pop'], ['seeker', 1.2, 0, { pose: 'reaches' }], ['shelf/r10', 1.5, 0.2, { show: 0 }], ['seeker', 1.9, 0, { pose: 'holds' }], ['long', 2, 0, { up: 1 }], ['long', 2, 0.3, { show: 1 }], ['long', 2, 4.4, { dx: -400 }, 'even'], ['long', 6.4, 0.3, { show: 0 }], ['seeker', 5.8, 0, { pose: 'wonders' }],
    ['seeker', 6.8, 0, { pose: 'reaches' }], ['shelf/r1 shelf/r11 shelf/r19 shelf/r2', 6.9, 0.2, { show: 0 }, 'smooth', 0.18], ['long', 7.3, 0, { dx: 420 }], ['long', 7.3, 0.2, { show: 1 }], ['long', 7.3, 2.2, { dx: -400 }, 'even'], ['long', 9.4, 0.2, { show: 0 }], ...FALLEN.flatMap((name, i) => toss(name, 8.4 + i * 0.32, [-96, -96], [first[name].dx, 0], 0.6, 60)), ['seeker', 8.4, 0, { pose: 'wonders' }], ['seeker', 10.6, 0, { pose: 'slumps' }],
  ] },
  // Sheets are folded, laid in each other and sewn, with a board on each side. Then everything is in there.
  { lasts: 16.5, cues: [
    [`seeker ${FALLEN.join(' ')}`, 0, 0.4, { up: 0 }], ['maker', 0.2, 0.4, { up: 1 }, 'pop'], ['shelf/r1 shelf/r2 shelf/r10 shelf/r11 shelf/r19', 0, 0, { show: 1 }], ['maker', 0.8, 0, { pose: 'gives' }], ['sheet-1', 1, 0, { up: 1, show: 0, size: 0.5, y: -150, dx: -60 }], ['sheet-1', 1, 0.3, { show: 1 }], ['sheet-1', 1, 0.7, { dx: BOOK.dx, y: BOOK.y, size: 1.1 }, 'out'], ['sheet-1/left', 2, 0.5, { wide: -1 }, 'even'], ['sheet-1/left', 2.8, 0.5, { wide: 1 }, 'even'],
    ...SHEETS.slice(1).flatMap((name, i) => [[name, 3 + i * 0.5, 0, { up: 1, y: -430, size: 1.1 }], [name, 3 + i * 0.5, 0.2, { show: 1 }], [name, 3 + i * 0.5, 0.5, { y: BOOK.y - 4 - i * 4 }, 'fall']]), ['bound', 5, 0, { up: 1, show: 1 }], ['bound/thread', 5, 0, { show: 1 }], ['bound/thread', 5, 1.4, { tall: 1 }, 'even'], [SHEETS.join(' '), 5.1, 0.3, { show: 0 }], ['bound/back', 6.6, 0, { show: 1, size: 1.3 }], ['bound/back', 6.6, 0.4, { size: 1 }, 'pop'], ['maker', 6.4, 0, { pose: 'reaches' }],
    ...ENDS.flatMap((_, i) => moved(i, 7.4 + i * 0.24)), ['bound', 7.9, 6.4, { size: 1.24 }, 'even'], ['shelf', 14.6, 0.5, { fall: 1 }, 'fall'], ['shelf', 15.1, 0.3, { show: 0 }], ['maker', 14.4, 0, { pose: 'stands' }], ['bound', 15.3, 0.3, { wide: 0.5 }], ['bound', 15.6, 0, { show: 0 }], ['shut', 15.6, 0, { up: 1, show: 1, size: 1.24 }], ['shut', 15.6, 0.4, { size: 1.1 }, 'pop'],
  ] },
  // He has all of it with him, and it opens wherever he wants.
  { lasts: 16, cues: [
    ['shelf', 0, 0, { up: 0 }], ['maker', 0, 0, { dx: -230, pose: 'walks' }], ['shut', 0, 0.3, { show: 0 }], ['sky', 0, 1.6, 'evening'], ['shade', 0, 0.5, { up: 1 }, 'pop'], ['child-1 child-2', 0.4, 0.4, { up: 1 }, 'pop', 0.15], ['seeker', 0.3, 0, { dx: -126, z: 0.42, pose: 'sits' }], ['seeker', 0.3, 0.4, { up: 1 }], ...goes('maker', 0.4, 2.4, { dx: -58 }, 'sits'), ['bound/thread', 0, 0, { show: 0 }], ['bound', 3, 0, { show: 0, dx: -40, y: -90, size: 0.3, wide: 1 }], ['bound', 3, 0.3, { show: 1 }], ['bound', 3, 0.9, { dx: -6, y: -214, size: 0.86 }, 'out'], ['maker', 3.8, 0, { pose: 'tells' }],
    ...rises('tree', 4.2, 3, -20, -330, 0.9), ...leafs(6.4, 4), ...rises('manger', 7.6, 3, 0, -330, 1.3), ...leafs(9.8, 4), ['city-told', 11, 0, { up: 1, show: 0, size: 0.14, dx: -4, y: -240 }], ['city-told', 11.01, 1.4, { show: 1, size: 0.9, y: -352, dx: -6 }, 'out'], ['child-1 child-2', 7.8, 0, { pose: 'lifts' }, 'smooth', 0.4], ['seeker', 11.4, 0, { pose: 'lifts' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === ROLLS) of('long').y += 3 * swing(time, 2.2);
  if (beat === BOUND) { of('bound').y += 2 * swing(time, 1.1); of('sheet-1').y += 2 * swing(time, 1.1); }
  if (beat === OPENED) { of('bound').y += 2 * swing(time, 1.1); for (const name of FOUND) of(`${name}-told`).turn = 1.6 * swing(time, 1.1); if (since > 11.6) hops(of, ['child-1', 'child-2', 'seeker'], time, 4); }
}
