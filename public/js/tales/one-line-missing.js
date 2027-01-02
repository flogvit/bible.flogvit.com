// The line that was left out when the great Isaiah scroll was written, and the one who wrote it in, as it is told on the road
// the book came (docs/claude/book-road.md): Isaiah 40:7–8, where two lines end with the same flower. The eye went from the first
// to the second. What goes through it is the small light: it is where the eye is.

import { acts, each, limbs, swing } from '../walk-kit.js';

const [COPIED, FOUND, SEEN] = [0, 1, 2];
/** Where the lines are, and how long: in the old one, and in the new one where it has the same. */
const AT = [-52, -31, -10, 11, 32, 53], WIDE = [128, 100, 124, 100, 118, 92], K = 0.86;
const [OLD, NEW] = [{ dx: -78, y: -276 }, { dx: 80, y: -276 }];
const spot = (sheet, x, y) => ({ dx: sheet.dx + x * K, y: sheet.y + y * K });
/** The eye follows a line from the right, goes over to the other scroll, and the pen writes it there. */
const copies = (from, to, at) => {
  const [y, there] = [AT[from], AT[to] + (to > 1 ? 6 : 0)];
  return [
    ['eye', at, 0.5, { dx: spot(OLD, 66 - WIDE[from], y).dx }, 'even'], ['eye', at + 0.5, 0.4, spot(NEW, 66, there)], [`new/l${to + 1}`, at + 0.9, 0, { show: 1 }], [`new/l${to + 1}`, at + 0.9, 0.6, { wide: 1 }, 'even'], ['eye', at + 0.9, 0.6, { dx: spot(NEW, 66 - WIDE[from], there).dx }, 'even'],
  ];
};
/** Back to the old one, to the right end of a line. */
const back = (line, at, over = 0.4) => [['eye', at, over, spot(OLD, 66, AT[line])]];
const SMALL = limbs('new/s', 8);

export const clears = true;
export const cast = {
  room: { is: 'annunciation/room', behind: true, over: 0, lit: 'beam', sharp: 0.7 }, lamp: { is: 'x-lampstand', over: 4, lit: true }, halo: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 }, desk: { is: 'x-desk', over: 7, shadow: 50 }, writer: acts('scribe:linen/sand', 'writes=chair+pen rests=chairsad', { over: 6 }), reader: acts('old3:linen/wool', 'writes=chair+pen sees=chairsad', { over: 6 }),
  old: { over: 12, lit: true, sharp: 1.3 }, new: { over: 12, lit: true, sharp: 1.3 }, eye: { is: 'burning-bush/spark', over: 20, lit: true, sharp: 0.8 }, jar: { is: 'into-the-cave/jar-1', over: 8, lit: 'gleam', shadow: 30, sharp: 1.2 }, roll: { is: 'into-the-cave/roll', over: 6, lit: true, sharp: 1.3 },
  hall: { behind: true, over: 0, travels: 90 }, case: { over: 6, lit: true }, 'guest-1': acts('man5:teal/saffron,beanie', 'looks=back points=backpoint', { over: 8 }), 'guest-2': acts('girl:rose/wool,beanie', 'looks=back', { over: 9 }), 'guest-3': acts('woman3:green/sand,bun,bare', 'looks=back', { over: 8 }),
};

export const first = {
  room: { z: 0.72, size: 1.24 }, 'room/beam': { show: 0 }, lamp: { dx: 138, z: 0.4, size: 1.2 }, halo: { dx: 138, y: -96, z: 0.42, size: 0.5 }, desk: { dx: 50, z: 0.27 }, writer: { dx: -6, z: 0.32, pose: 'writes' }, reader: { dx: -6, z: 0.32, pose: 'sees' },
  old: { ...OLD, z: 0.38, size: 0.92, show: 0 }, new: { ...NEW, z: 0.38, size: 0.92, show: 0 }, ...each(limbs('new/l', 4), () => ({ wide: 0.02, show: 0 })), ...each(SMALL, () => ({ show: 0 })), 'new/f2': { size: 0.1, show: 0 }, 'new/gold': { show: 0 }, 'old/g3': { wide: 0.02, show: 0 }, 'old/g4': { wide: 0.02, show: 0 }, eye: { ...spot(OLD, 66, AT[0]), z: 0.36, size: 0.42, show: 0 },
  jar: { dx: 84, z: 0.28, size: 1.7 }, 'jar/lid': { y: -70, show: 0 }, 'jar/gleam': { show: 0 }, 'jar/dust': { show: 0 }, roll: { dx: 84, y: -240, z: 0.3, size: 1.5, show: 0 }, hall: { z: 0.82 }, case: { dx: 0, y: -262, z: 0.6, size: 1.12 }, 'guest-1': { dx: -88, z: 0.28, pose: 'looks' }, 'guest-2': { dx: -20, z: 0.2, pose: 'looks', size: 0.84 }, 'guest-3': { dx: 78, z: 0.3, pose: 'looks' }, world: { far: 0 }, sky: { is: 'night' },
};

export const beats = [
  // «The grass withers, the flower fades»: it stands there twice. The eye comes back to the wrong flower.
  { verse: '23.40.7', lasts: 16, cues: [
    ['world', 0, 0, { night: 0.3 }], ['room', 0, 0.4, { up: 1 }], ['lamp halo desk', 0.1, 0.4, { up: 1 }], ['writer', 0.3, 0.4, { up: 1 }, 'pop'], ['old new', 0.9, 0, { up: 1 }], ['old new', 0.9, 0.5, { show: 1 }, 'smooth', 0.3], ['eye', 1.6, 0, { up: 1 }], ['eye', 1.6, 0.3, { show: 1 }],
    ...copies(0, 0, 2), ...back(1, 3.5), ...copies(1, 1, 3.9), ['new/f2', 5.4, 0, { show: 1 }], ['new/f2', 5.4, 0.4, { size: 1 }, 'pop'], ['old/f2', 4.4, 0.2, { size: 1.6 }], ['old/f2', 4.6, 0.3, { size: 1 }],
    // Here it should have gone to the third line.
    ['eye', 6, 0.9, { dx: OLD.dx + (66 - WIDE[3] - 14) * K, y: OLD.y + AT[3] * K }], ['old/f4', 6.9, 0.2, { size: 1.9 }, 'out'], ['old/f4', 7.1, 0.6, { size: 1 }, 'ring'], ['old/f2', 6.9, 0.2, { size: 1.9 }, 'out'], ['old/f2', 7.1, 0.6, { size: 1 }, 'ring'], ['eye', 8, 0.6, spot(OLD, 66, AT[4])], ['old/l3 old/l4', 8.2, 0.8, { show: 0.3 }],
    ...copies(4, 2, 8.8), ...back(5, 10.3), ...copies(5, 3, 10.8), ['eye', 12.6, 0.4, { show: 0 }], ['writer', 12.8, 0, { pose: 'rests' }], ['halo lamp', 14, 1, { show: 0 }], ['world', 14, 1.4, { night: 0.44 }],
  ] },
  // «The grass withers, the flower fades, but the word of our God stands forever.» Somebody sees it, and writes it in where there is room.
  { verse: '23.40.8', lasts: 15, cues: [
    ['writer', 0, 0.4, { up: 0 }], ['room/beam', 0, 0, { turn: -14 }], ['world', 0.2, 1.2, { night: 0 }], ['sky', 0.2, 1, 'day'], ['room/beam', 0.4, 1, { show: 0.9 }], ['room/beam', 0.4, 13, { turn: 12 }, 'even'], ['lamp halo', 0, 0, { up: 0 }], ['reader', 0.4, 0.4, { up: 1 }, 'pop'], ['eye', 1.4, 0, { ...spot(OLD, 66, AT[1]) }], ['eye', 1.4, 0.3, { show: 1 }], ['eye', 1.8, 0.7, { dx: spot(OLD, 66 - WIDE[1] - 14, AT[1]).dx }, 'even'], ['eye', 2.5, 0.5, spot(NEW, 66 - WIDE[1] - 14, AT[1])], ['new/f2', 3, 0.2, { size: 1.5 }], ['new/f2', 3.2, 0.3, { size: 1 }], ['eye', 3.4, 0.5, spot(OLD, 66, AT[2])],
    ['old/l3 old/l4', 3.8, 0.5, { show: 1 }], ['old/g3', 3.9, 0, { show: 1 }], ['old/g3', 3.9, 0.7, { wide: 1 }, 'even'], ['eye', 3.9, 0.7, { dx: spot(OLD, 66 - WIDE[2], AT[2]).dx }, 'even'], ['eye', 4.6, 0.2, spot(OLD, 66, AT[3])], ['old/g4', 4.8, 0, { show: 1 }], ['old/g4', 4.8, 0.7, { wide: 1 }, 'even'], ['eye', 4.8, 0.7, { dx: spot(OLD, 66 - WIDE[3], AT[3]).dx }, 'even'], ['eye', 5.9, 0.7, spot(NEW, 66, -13.5)], ['reader', 6.6, 0, { pose: 'writes' }],
    // Between the lines first, and then down along the edge.
    ...SMALL.map((name, i) => [name, 6.9 + i * 0.6, 0.3, { show: 1 }]), ['eye', 6.9, 3, { dx: spot(NEW, -62, 0).dx }, 'even'], ['eye', 9.9, 1.8, { dx: spot(NEW, -73, 0).dx, y: spot(NEW, 0, 55).y }, 'even'], ['eye', 12, 0.5, { show: 0 }], ['reader', 12.4, 0, { pose: 'sees' }], ['new/gold', 12.6, 0.5, { show: 1 }], ['new/gold', 13.6, 0.8, { show: 0 }],
  ] },
  // It was put in a jar, and it can be seen there now.
  { verse: '23.40.8', lasts: 14, cues: [
    ['desk reader old', 0, 0.4, { up: 0 }], ['jar', 0.1, 0.4, { up: 1 }], ['new', 0.6, 0.8, { wide: 0.08 }], ['new', 1.4, 0.1, { show: 0 }], ['roll', 1.3, 0, { up: 1 }], ['roll', 1.3, 0.2, { show: 1 }], ['roll', 2, 0.7, { y: -22 }, 'fall'], ['roll', 2.7, 0, { up: 0 }], ['jar/gleam', 2.6, 0.4, { show: 1 }], ['jar/lid', 2.9, 0, { show: 1 }], ['jar/lid', 2.9, 0.4, { y: 0 }, 'fall'], ['sky', 3, 1, 'night'], ['room/beam', 3, 0.8, { show: 0 }], ['world', 3, 1.4, { night: 0.5 }],
    ['room jar eye', 5.2, 0.5, { up: 0 }], ['hall', 5.2, 0.5, { up: 1 }], ['world', 5.2, 0.6, { night: 0 }], ['case', 5.6, 0.5, { up: 1 }], ['new', 6, 0, { dx: 0, y: -262, z: 0.58, size: 1.12, show: 0 }], ['new', 6.2, 0.2, { show: 1 }], ['new', 6.2, 0.9, { wide: 1 }, 'out'], ['guest-1 guest-2 guest-3', 6.6, 0.4, { up: 1 }, 'pop', 0.25], ['new/gold', 8.6, 0.8, { show: 1 }], ['guest-1', 9, 0, { pose: 'points' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('halo').size *= 1 + 0.05 * swing(time, 3.1);
  of('eye').size *= 1 + 0.12 * swing(time, 5);
  if (beat !== SEEN) { of('old').turn = 0.4 * swing(time, 0.9); of('new').turn = 0.4 * swing(time, 0.9, 1.3); }
  if (beat === SEEN && since > 9.4) of('new/gold').show *= 0.84 + 0.16 * swing(time, 1.9);
}
