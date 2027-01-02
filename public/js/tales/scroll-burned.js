// The scroll a king burned (Jeremiah 36), as it is told on the road the book came and on its own page (docs/claude/book-road.md).
// What goes through it is the words themselves: they are light when they are said, ink when they are written, sparks when the king
// has burned them, and ink once more. The second scroll is longer than the first, and that is in the text too.

import { acts, each, limbs, row, swing } from '../walk-kit.js';

const [SAID, CUT, NIGHT, AGAIN] = [0, 2, 3, 4];
const STRIPS = row('strip', 8), WORDS = row('word', 12);
const OLD = STRIPS.slice(0, 4), NEW = STRIPS.slice(4);
/** Where a strip hangs: the first one is to the right, as the language is read. */
const hung = (i) => ({ dx: 94.5 - i * 63, y: -250 }), small = (i) => ({ dx: 129.5 - i * 37, y: -250 });
const SCROLL = `${OLD.join(' ')} rod-r rod-l`, ROOM = 'room lamp halo desk jeremiah baruch', HALLWAY = 'hall brazier warm king jehudi asks-1 asks-2 knife';

export const beside = { story: 'kong-jojakim-brenner-rullen', verse: '24.36.23', sky: 'night', land: 'street' };
export const clears = true;
export const cast = {
  room: { is: 'annunciation/room', behind: true, over: 0, lit: 'beam' }, lamp: { is: 'x-lampstand', over: 4, lit: true }, halo: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 }, desk: { is: 'x-desk', over: 7, shadow: 50 },
  jeremiah: acts('jeremia', 'speaks points waits cheers'), baruch: acts('baruk', 'writes=chair looks=chairsad', { over: 6 }),
  'strip-1': { over: 12, lit: true, sharp: 1.3 }, ...each(STRIPS.slice(1), () => ({ like: 'strip-1', limbs: true, over: 12, lit: true, sharp: 1.3 })), 'rod-r': { over: 13, lit: true }, 'rod-l': { like: 'rod-r', over: 13, lit: true },
  'word-1': { is: 'burning-bush/spark', over: 16, lit: true, sharp: 0.6 }, ...each(WORDS.slice(1), () => ({ like: 'word-1', over: 16, lit: true, sharp: 0.6 })),
  hall: { is: 'davidic-covenant/cedar', behind: true, over: 0, sharp: 0.6, travels: 90 }, brazier: { over: 8, lit: true, shadow: 46 }, warm: { over: 1, lit: true, sharp: 0.5 }, knife: { over: 18, lit: true, sharp: 1.4 }, king: acts('jojakim', 'sits=chair reaches waits=chairsad', { over: 6 }), jehudi: acts('jehudi', 'reads=read+scroll waits wonders'), 'asks-1': acts('gemarja', 'waits begs'), 'asks-2': acts('delaja', 'waits begs'),
  homes: { is: 'nicodemus/homes', behind: true, over: 0, sharp: 0.6, travels: 90 }, tower: { behind: true, lit: 'light', over: 2 }, small: { behind: true, lit: 'light', over: 4 },
};

export const first = {
  room: { z: 0.72, size: 1.24 }, 'room/beam': { show: 0 }, lamp: { dx: 138, z: 0.4, size: 1.2 }, halo: { dx: 138, y: -96, z: 0.42, size: 0.5 }, desk: { dx: 76, z: 0.27 }, jeremiah: { dx: -104, z: 0.32, pose: 'waits' }, baruch: { dx: 22, z: 0.32, pose: 'writes' },
  ...each(STRIPS, (i) => ({ ...hung(i), z: 0.4, size: 0.9, show: 0 })), ...each(STRIPS.map((name) => `${name}/ink`), () => ({ wide: 0.02, show: 0 })), ...each(STRIPS.map((name) => `${name}/burnt`), () => ({ show: 0 })), 'rod-r': { dx: 132, y: -250, z: 0.398, size: 0.9, show: 0 }, 'rod-l': { dx: -132, y: -250, z: 0.398, size: 0.9, show: 0 },
  ...each(WORDS, () => ({ z: 0.3, size: 0.2, show: 0 })), hall: { z: 0.95 }, brazier: { dx: 8, z: 0.24 }, warm: { dx: 8, y: -64, z: 0.6 }, knife: { dx: 72, y: -98, z: 0.22, turn: -30 }, king: { dx: 104, z: 0.3, face: -1, pose: 'sits' }, jehudi: { dx: -108, z: 0.32, pose: 'reads' }, 'asks-1': { dx: -52, z: 0.5, pose: 'waits' }, 'asks-2': { dx: -142, z: 0.54, pose: 'waits' }, homes: { z: 0.9 }, tower: { dx: -132, z: 0.5 }, small: { dx: 62, z: 0.2 }, world: { far: 0 }, sky: { is: 'night' },
};

/** A word goes from who says it to the strip it is written on, and the ink runs out from where it lands. */
const lands = (word, strip, at, from, to, more = 1) => [
  [word, at, 0, { up: 1, ...from, show: 0, size: 0.1 }], [word, at, 0.2, { show: 1, size: 0.34 }], [word, at, 0.9, { dx: to.dx + 20, z: 0.38 }, 'even'], [word, at, 0.9, { y: to.y }, 'out'], [word, at + 0.9, 0.25, { show: 0, size: 0.4 }],
  ...(more ? [[`${strip}/ink`, at + 0.85, 0, { show: 1 }], [`${strip}/ink`, at + 0.85, 0.7, { wide: more }]] : []),
];
const MOUTH = { dx: -84, y: -134, z: 0.3 };
/** The knife goes through between two strips, and the one it has cut loose falls into the fire and comes out of it as sparks. */
const cuts = (strip, i, at) => {
  const edge = hung(i).dx - 31, [one, two] = [`word-${i * 2 + 1}`, `word-${i * 2 + 2}`];
  return [
    ['king', at - 0.5, 0, { pose: 'reaches' }], ['knife', at - 0.5, 0.45, { dx: edge, y: -268, turn: 20 }], ['knife', at, 0.14, { y: -176 }, 'fall'], ['knife', at + 0.4, 0.5, { dx: 72, y: -98, turn: -30 }], ['king', at + 0.5, 0, { pose: 'sits' }],
    [strip, at + 0.14, 0.75, { y: -74, z: 0.25, size: 0.8 }, 'fall'], [strip, at + 0.14, 0.75, { dx: 8, turn: i % 2 ? 46 : -46 }], [`${strip}/burnt`, at + 0.8, 0.25, { show: 1 }], [strip, at + 0.9, 0.9, { tall: 0.25, wide: 0.5, y: -48 }], [strip, at + 1.3, 0.5, { show: 0 }], ['brazier warm', at + 0.85, 0.16, { size: 1.24 }, 'out'], ['brazier warm', at + 1.05, 0.8, { size: 1 }, 'ring'],
    ...[[one, 1.1, -18], [two, 1.4, 26]].flatMap(([word, after, side]) => [[word, at + after, 0, { up: 1, dx: 8, y: -90, z: 0.24, show: 0, size: 0.1 }], [word, at + after, 0.9, { show: 1, size: 0.24, dx: 8 + side, y: -236 }, 'out'], [word, at + after + 0.9, 1.1, { dx: 0, y: -84, z: 1.1, size: 0.1 }], [word, at + after + 1.9, 0.2, { show: 0 }]]),
  ];
};

export const beats = [
  // «Then Jeremiah called Baruch son of Neriah, and Baruch wrote on a scroll, at the dictation of Jeremiah, all the words of the Lord.»
  { verse: '24.36.4', lasts: 13.5, cues: [
    ['world', 0, 0, { night: 0.3 }], ['room', 0, 0.4, { up: 1 }], ['lamp halo desk', 0.1, 0.4, { up: 1 }], ['jeremiah baruch', 0.3, 0.4, { up: 1 }, 'pop', 0.15], [SCROLL, 1.2, 0, { up: 1 }], [SCROLL, 1.2, 0.5, { show: 1 }, 'smooth', 0.05], ['jeremiah', 2, 0, { pose: 'speaks' }],
    ...OLD.flatMap((strip, i) => [0, 1].flatMap((n) => lands(WORDS[i * 2 + n], strip, 2.2 + i * 2 + n, MOUTH, hung(i), n ? 1 : 0.5))), ['jeremiah', 10.9, 0, { pose: 'waits' }],
  ] },
  // «The king was sitting in the winter house, and there was a fire burning in the brazier in front of him.»
  { verse: '24.36.22', lasts: 4.6, cues: [
    [ROOM, 0, 0.4, { up: 0 }], ['hall', 0, 0.4, { up: 1 }], ['world', 0, 0.4, { night: 0.1 }], ['warm brazier king jehudi asks-1 asks-2', 0.1, 0.4, { up: 1 }, 'smooth', 0.06], ['jehudi', 1.6, 0, { pose: 'wonders' }], ['jehudi', 2.4, 0, { pose: 'reads' }], ['knife', 3, 0.3, { up: 1 }],
  ] },
  // «As Jehudi read three or four columns, the king would cut them off with a scribe's knife and throw them into the fire.»
  { verse: '24.36.23', lasts: 14, cues: [
    ...OLD.flatMap((strip, i) => cuts(strip, i, [0.6, 3.6, 6.2, 8.4][i])), ['asks-1', 1.8, 0, { pose: 'begs' }], ['asks-2', 2.4, 0, { pose: 'begs' }], ['rod-r', 1.1, 0.8, { y: -60, z: 0.25, dx: 8, turn: 80 }, 'fall'], ['rod-r', 1.8, 0.6, { show: 0 }], ['rod-l', 9, 0.8, { y: -60, z: 0.25, dx: 8, turn: -80 }, 'fall'], ['rod-l', 9.8, 0.6, { show: 0 }], ['jehudi', 9.2, 0, { pose: 'waits' }], ['brazier warm', 11.6, 1.6, { size: 0.86 }],
  ] },
  // «Take another scroll, and write on it all the words that were on the first one.»
  { verse: '24.36.28', lasts: 6, cues: [
    [`${HALLWAY} ${SCROLL}`, 0, 0.4, { up: 0 }], ['homes', 0, 0.4, { up: 1 }], ['tower small', 0.1, 0.4, { up: 1 }, 'smooth', 0.1], ['world', 0, 0.4, { night: 0.34 }],
    // Out of the king's window, over the roofs, and in where the two are hidden.
    ...WORDS.slice(0, 8).flatMap((word, i) => { const at = 0.5 + i * 0.28; return [[word, at, 0, { up: 1, show: 0, dx: -138, y: -214, z: 0.48, size: 0.1 }], [word, at, 0.3, { show: 1 }], [word, at, 2.8, { dx: 84, z: 0.19 }, 'even'], [word, at, 1.3, { y: -330 - (i % 3) * 24, size: 0.24 }, 'out'], [word, at + 1.3, 1.5, { y: -88, size: 0.12 }], [word, at + 2.8, 0.2, { show: 0 }], ['small/light', at + 2.8, 0.12, { size: 1.12 }], ['small/light', at + 2.92, 0.14, { size: 1 }]]; }),
  ] },
  // «Baruch wrote on it, at Jeremiah's dictation, all the words of the scroll Jehoiakim had burned. And many similar words were added to them.»
  { verse: '24.36.32', lasts: 16, cues: [
    ['homes tower small', 0, 0.4, { up: 0 }], [ROOM, 0, 0.4, { up: 1 }], ['world', 0, 0.4, { night: 0.3 }], ['jeremiah', 0, 0, { pose: 'cheers' }],
    ...OLD.flatMap((strip, i) => [[strip, 0, 0, { ...hung(i), z: 0.4, size: 0.9, turn: 0, tall: 1, wide: 1, show: 0 }], [`${strip}/ink`, 0, 0, { wide: 0.02, show: 0 }], [`${strip}/burnt`, 0, 0, { show: 0 }], [strip, 0.6, 0, { up: 1 }], [strip, 0.6 + i * 0.05, 0.5, { show: 1 }]]),
    ...['rod-r', 'rod-l'].flatMap((rod, i) => [[rod, 0, 0, { dx: i ? -132 : 132, y: -250, z: 0.398, turn: 0, show: 0 }], [rod, 0.6, 0, { up: 1 }], [rod, 0.6, 0.5, { show: 1 }]]),
    // The words come in at the window, each to the place it had.
    ...OLD.flatMap((strip, i) => [0, 1].flatMap((n) => lands(WORDS[i * 2 + n], strip, 1.4 + i * 0.9 + n * 0.45, { dx: 138, y: -262, z: 0.66 }, hung(i), n ? 1 : 0.5))), ['jeremiah', 5.6, 0, { pose: 'speaks' }],
    // And then there is room for more.
    ...STRIPS.map((strip, i) => [strip, i < 4 ? 6.4 : 0, i < 4 ? 1.2 : 0, { ...small(i), size: 0.53 }]), ['rod-r', 6.4, 1.2, { dx: 152, size: 0.53 }], ['rod-l', 6.4, 1.2, { dx: small(3).dx - 22, size: 0.53 }],
    ...NEW.flatMap((strip, i) => { const at = 7.6 + i * 1.3; return [[strip, at, 0, { up: 1, wide: 0.05, dx: small(i + 4).dx + 18 }], [strip, at, 0.5, { show: 1, wide: 1, dx: small(i + 4).dx }], ['rod-l', at, 0.5, { dx: small(i + 4).dx - 22 }], ...lands(WORDS[i + 8], strip, at + 0.1, MOUTH, small(i + 4))]; }), ['jeremiah', 13.4, 0, { pose: 'cheers' }], ['baruch', 13.6, 0, { pose: 'looks' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  of('halo').size *= 1 + 0.05 * swing(time, 3.1);
  limbs('brazier/f', 3).forEach((name, i) => { of(name).tall = 1 + 0.14 * swing(time, 8.3, i * 1.7); of(name).turn = 5 * swing(time, 5.1, i * 2.3); });
  of('warm').size *= 1 + 0.05 * swing(time, 6.1);
  if (beat !== NIGHT) STRIPS.forEach((name, i) => { if (of(name).y < -240) of(name).y += 1.6 * swing(time, 1.3, i * 0.5); });
  if (beat === CUT) of('asks-1').y -= 1.5 * Math.abs(swing(time, 2.1));
  if (beat === SAID || beat === AGAIN) of('lamp').tall = 1;
}
