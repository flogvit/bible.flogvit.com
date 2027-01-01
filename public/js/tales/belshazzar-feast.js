// Belshazzar's feast, Daniel 5, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is the wall. It is only a wall, and then a hand writes on it, and what is written stays when the lamps go out.

import { thump } from '../walk-kit.js';

const [FEAST, HAND, READS] = [0, 1, 3];
const WALL = { dx: 0, y: -178, z: 0.8, size: 1.02 };
/** The strokes in the order they are written, from the right to the left, and where the finger starts and ends. */
const mene = (n, x) => [[`${n}1`, x + 22, -230, x + 20, -162], [`${n}2`, x - 2, -218, x - 4, -176], [`${n}3`, x - 26, -170, x - 26, -166]];
const STROKES = [...mene('a', 132), ...mene('b', 54), ['c1', 4, -228, 4, -224], ['c2', -18, -228, -18, -224], ['c3', 20, -196, -36, -188], ['c4', 10, -168, -28, -170], ['d1', -84, -230, -104, -200], ['d2', -108, -230, -128, -200], ['d3', -132, -230, -152, -200], ['d4', -92, -176, -142, -178]];
const WORDS = ['a1 a2 a3 b1 b2 b3', 'c1 c2 c3 c4', 'd1 d2 d3 d4'].map((word) => word.split(' ').map((name) => `words/${name}`).join(' '));
const GUESTS = { 'guest-1': ['babylonian', -138], 'guest-2': ['queen2', -84], 'guest-3': ['rich', 82], 'guest-4': ['woman5', 134] };
const NOTES = ['note', 'note-2', 'note-3', 'note-4'];
const WISE = ['wise-1', 'wise-2', 'wise-3'];
const SUNS = [1, 2, 3, 4, 5, 6].map((n) => `counted/u${n}`);

export const cast = {
  hall: { is: 'daniel-lions/hall', behind: true, over: -6, sharp: 0.7, travels: 60 }, plaster: { behind: true, over: 1, sharp: 1.1, lit: 'glow' }, words: { over: 2, lit: true, sharp: 1.3 }, hand: { over: 40, lit: true, sharp: 1.3 }, stand: { is: 'lampstand', behind: true, over: 2 }, 'stand-2': { like: 'stand', behind: true, over: 2 }, board: { is: 'queen-sheba/board', over: 6 },
  ...Object.fromEntries(Object.entries(GUESTS).map(([name, [look]]) => [name, { is: { sits: `${look}.hold+cup`, toasts: `${look}.up+cup`, turned: `${look}.back` }, over: 3, shadow: 30 }])), king: { is: { toasts: 'belsasar.raise+cup', stands: 'belsasar.stand', sees: 'belsasar.weep', points: 'belsasar.point' }, over: 4, shadow: 36 }, servant: { is: { brings: 'servant.give', stands: 'servant.stand', offers: 'servant.give+robe' }, over: 9, shadow: 32 }, cups: { is: 'vessels', over: 9, sharp: 1.2 }, dropped: { is: 'goblet', over: 10 },
  'god-1': { is: 'shechem-covenant/god-1', over: 13, limbs: false }, 'god-2': { is: 'shechem-covenant/god-2', over: 13, limbs: false }, 'god-3': { is: 'idol', over: 13, limbs: false }, note: { is: 'ark-jerusalem/note', over: 12 }, ...Object.fromEntries(NOTES.slice(1).map((name) => [name, { like: 'note', over: 12 }])),
  'wise-1': { is: { reads: 'scribe2.read+openscroll', turns: 'scribe2.backpoint', shrugs: 'scribe2.talk' }, over: 10, shadow: 32 }, 'wise-2': { is: { reads: 'babylonian2.read+openscroll', turns: 'babylonian2.back', shrugs: 'babylonian2.talk' }, over: 10, shadow: 32 }, 'wise-3': { is: { reads: 'old3.read+openscroll', turns: 'old3.backpoint', shrugs: 'old3.talk' }, over: 10, shadow: 32 }, queen: { is: { walks: 'queen.walk', points: 'queen.point' }, over: 11, shadow: 34 },
  daniel: { is: { walks: 'daniel.walk:long,h5', stops: 'daniel.one:long,h5', points: 'daniel.backpoint:long,h5', stands: 'daniel.stand:long,h5' }, over: 11, shadow: 34 }, robed: { is: 'daniel.stand:purple/saffron,long,h5,royal', limbs: false, over: 11, shadow: 36 }, counted: { over: 20, lit: true }, weighed: { over: 20, lit: true }, divided: { over: 20, lit: true },
  'foe-1': { is: 'persian.guard+spear', limbs: false, over: 9, shadow: 34 }, 'foe-2': { is: 'persian2.guard+spear', limbs: false, over: 9, shadow: 34 }, 'foe-3': { is: 'persian.walk+spear', limbs: false, over: 9, shadow: 34 }, crown: { is: 'crown', over: 14, sharp: 1.2 },
};

const spot = (x, y) => ({ dx: WALL.dx + x * WALL.size, y: WALL.y + y * WALL.size });
export const first = {
  hall: { z: 1, wide: 1.14 }, 'hall/dusk': { show: 0 }, plaster: WALL, 'plaster/glow': { show: 0 }, words: WALL, ...Object.fromEntries(STROKES.map(([name]) => [`words/${name}`, { show: 0 }])), hand: { ...spot(250, -150), z: WALL.z, size: 0.9, show: 0 }, stand: { dx: -262, z: 0.8, size: 1.5, face: -1 }, 'stand-2': { dx: 262, z: 0.8, size: 1.5 }, board: { z: 0.34 },
  ...Object.fromEntries(Object.entries(GUESTS).map(([name, [, dx]]) => [name, { dx, z: 0.46, pose: 'sits' }])), king: { dx: 0, z: 0.5, size: 1.08, pose: 'stands' }, servant: { dx: -300, z: 0.16 }, cups: { dx: -240, y: -84, z: 0.15, size: 1.1 }, dropped: { dx: 44, y: -120, z: 0.3, show: 0 }, 'god-1': { dx: 74, y: -56, z: 0.27, size: 1.25 }, 'god-2': { dx: 122, y: -56, z: 0.27, size: 1.25 }, 'god-3': { dx: -112, y: -56, z: 0.27, size: 0.66 }, ...Object.fromEntries(NOTES.map((name, i) => [name, { dx: [-120, -40, 60, 130][i], y: -210 - (i % 2) * 40, z: 0.3, size: 0.9 }])),
  'wise-1': { dx: -44, z: 0.22 }, 'wise-2': { dx: 42, z: 0.16 }, 'wise-3': { dx: 126, z: 0.22, face: -1 }, queen: { dx: 330, z: 0.14, face: -1, pose: 'walks' }, daniel: { dx: 330, z: 0.16, face: -1 }, robed: { dx: -62, z: 0.16, show: 0 }, counted: { dx: 0, y: -206, z: 0.4, size: 0.1, show: 0 }, weighed: { dx: 0, y: -176, z: 0.4, size: 0.1, show: 0 }, divided: { dx: 0, y: -190, z: 0.4, size: 0.1, show: 0 },
  'foe-1': { dx: -340, z: 0.24 }, 'foe-2': { dx: 340, z: 0.24, face: -1 }, 'foe-3': { dx: 420, z: 0.3, face: -1 }, crown: { dx: 0, y: -132, z: 0.3, size: 0.9 }, world: { far: 0 }, sky: { is: 'evening' },
};

const WRITES = 2.2; const EACH = 0.43;

export const beats = [
  // They brought the gold cups from the temple in Jerusalem, and the king and his lords drank from them.
  { verse: '27.5.3', lasts: 12.4, cues: [
    ['hall plaster stand stand-2 board', 0, 0.4, { up: 1 }], ['king', 0.1, 0.4, { up: 1 }], [Object.keys(GUESTS).join(' '), 0.1, 0.4, { up: 1 }, 'smooth', 0.05], [NOTES.join(' '), 0.6, 0.4, { up: 1 }, 'pop', 0.2], ['words hand', 0, 0, { up: 1 }], ['servant cups', 1.4, 0, { up: 1 }], ['servant', 1.4, 2, { dx: -84 }, 'even'], ['cups', 1.4, 2, { dx: -24 }, 'even'], ['cups', 3.4, 0.4, { y: -58, z: 0.3, dx: -34 }, 'fall'], ['servant', 3.8, 0, { pose: 'stands' }], ['servant', 4, 0, { face: -1 }], ['servant', 4, 1.6, { dx: -330 }, 'even'], ['servant', 5.6, 0, { up: 0 }], ['king', 5, 0, { pose: 'toasts' }], [Object.keys(GUESTS).join(' '), 5.6, 0, { pose: 'toasts' }, 'smooth', 0.2], ['god-1 god-2 god-3', 7.4, 0.4, { up: 1 }, 'pop', 0.5], [Object.keys(GUESTS).join(' '), 7.4, 0, { jumps: 4 }], ['king', 9.4, 0, { pose: 'stands' }], ['king', 10, 0, { pose: 'toasts' }],
  ] },
  // The fingers of a human hand appeared and wrote on the plaster of the wall, and the king saw the hand that wrote.
  { verse: '27.5.5', lasts: 13, cues: [
    ['world', 0.4, 1.2, { night: 0.5 }], [Object.keys(GUESTS).join(' '), 0.8, 0, { jumps: 0 }], ['plaster/glow', 0.8, 1, { show: 1 }], ['hand', 1, 0.8, { show: 1 }], ['hand', 1.4, 0.7, spot(150, -232)], ...STROKES.flatMap(([name, x0, y0, x1, y1], i) => { const at = WRITES + i * EACH; return [['hand', at, 0.26, spot(x1, y1), 'even'], [`words/${name}`, at + 0.04, 0.2, { show: 1 }], ...(STROKES[i + 1] ? [['hand', at + 0.28, 0.16, spot(STROKES[i + 1][1], STROKES[i + 1][2])]] : [])]; }), ['hand', WRITES + STROKES.length * EACH, 1, { show: 0 }],
    [NOTES.join(' '), 1.8, 0.9, { y: 0 }, 'fall', 0.08], [NOTES.join(' '), 2.8, 0.4, { show: 0 }], ['guest-1 guest-2 guest-3 guest-4', 2.6, 0, { pose: 'turned' }, 'smooth', 0.3], ['king', 3, 0, { pose: 'sees' }], ['dropped', 3, 0, { up: 1, show: 1 }], ['dropped', 3, 0.5, { y: 0, dx: 60, z: 0.1 }, 'fall'], ['dropped', 3, 0.6, { turn: 100 }], ...thump(3.5, 3), ['king', 9.6, 0, { pose: 'stands' }],
  ] },
  // All the king's wise men came in, but they could not read what was written.
  { verse: '27.5.8', lasts: 10.4, cues: [
    ['board cups dropped god-1 god-2 god-3', 0, 0.4, { up: 0 }], ['king', 0, 0.5, { dx: -160, z: 0.5 }], ['guest-1 guest-2 guest-3 guest-4', 0, 0.4, { up: 0 }], [WISE.join(' '), 0.3, 0.4, { up: 1 }, 'pop', 0.15], [WISE.join(' '), 1.6, 0, { pose: 'turns' }, 'smooth', 0.4], ['wise-2', 3, 0.4, { turn: 16 }], ['wise-2', 3.8, 0.4, { turn: -16 }], ['wise-1', 3.4, 0.3, { y: -14 }], ['wise-2', 4.6, 0.3, { turn: 0 }], ['wise-1', 4.4, 0.3, { y: 0 }], [WISE.join(' '), 5, 0, { pose: 'shrugs' }, 'smooth', 0.2], ['wise-1', 5.2, 0, { face: -1 }],
    ['queen', 5.8, 0, { up: 1 }], ['queen', 5.8, 1.5, { dx: 60 }, 'even'], [WISE.join(' '), 6.4, 0.5, { up: 0 }, 'smooth', 0.1], ['queen', 7.4, 0, { pose: 'points', face: 1 }], ['king', 7.8, 0, { face: 1 }], ['daniel', 8.2, 0, { up: 1 }], ['daniel', 8.2, 1.8, { dx: 130 }, 'even'],
  ] },
  // Counted. Weighed and found too light. Divided.
  { verse: '27.5.27', lasts: 17, cues: [
    ['queen', 0, 0.4, { up: 0 }], ['daniel', 0, 1.2, { dx: -62 }, 'even'], ['servant', 0.4, 0, { up: 1, dx: 330, face: -1, pose: 'offers' }], ['servant', 0.4, 1.4, { dx: 44 }, 'even'], ['daniel', 1.2, 0, { pose: 'stops', face: 1 }], ['servant', 3, 1.2, { dx: 340 }, 'even'], ['servant', 4.2, 0, { up: 0 }], ['daniel', 3.6, 0, { pose: 'points' }],
    [WORDS[0], 4, 0.3, { size: 1.14 }], ['counted', 4.2, 0, { up: 1, show: 1 }], ['counted', 4.2, 0.6, { size: 1 }, 'pop'], ...SUNS.map((name, i) => [name, 5.2 + i * 0.36, 0.2, { show: 0 }]), ['counted', 7.8, 0.4, { show: 0 }], [WORDS[0], 7.8, 0.3, { size: 1 }],
    [WORDS[1], 8, 0.3, { size: 1.14 }], ['weighed', 8.2, 0, { up: 1, show: 1 }], ['weighed', 8.2, 0.6, { size: 1 }, 'pop'], ['weighed/beam', 9.4, 0.8, { turn: 15 }, 'ring'], ['weighed/crown-pan', 9.4, 0.8, { y: -21 }, 'ring'], ['weighed/stone-pan', 9.4, 0.8, { y: 21 }, 'ring'], ['king', 9.8, 0, { pose: 'sees' }], ['weighed', 11.4, 0.4, { show: 0 }], [WORDS[1], 11.4, 0.3, { size: 1 }],
    [WORDS[2], 11.6, 0.3, { size: 1.14 }], ['divided', 11.8, 0, { up: 1, show: 1 }], ['divided', 11.8, 0.6, { size: 1 }, 'pop'], ...thump(13, 3), ['divided/l', 13, 0.5, { x: -26, turn: -9 }, 'out'], ['divided/r', 13, 0.5, { x: 26, turn: 9 }, 'out'], ['divided', 15.4, 0.5, { show: 0 }], [WORDS[2], 15.4, 0.3, { size: 1 }], ['daniel', 15.4, 0, { pose: 'stands' }],
  ] },
  // That same night Belshazzar, king of the Chaldeans, was killed.
  { verse: '27.5.30', lasts: 9.6, cues: [
    ['daniel', 0.4, 0.6, { show: 0 }], ['robed', 0.4, 0.6, { up: 1, show: 1 }], ['king', 0, 0.8, { dx: 24, z: 0.4 }], ['king', 0.8, 0, { pose: 'stands' }], ['stand', 2, 0.4, { show: 0 }], ['world', 2, 1.4, { night: 0.72 }], ['stand-2', 3, 0.4, { show: 0 }], ['foe-1 foe-2 foe-3', 3.4, 0, { up: 1 }], ['foe-1', 3.4, 1.6, { dx: -34 }, 'even'], ['foe-2', 3.4, 1.6, { dx: 90 }, 'even'], ['foe-3', 3.4, 1.8, { dx: 146 }, 'even'], ['robed', 3.6, 1.2, { dx: -140, z: 0.34 }], ['king', 5.4, 0.5, { show: 0 }], ['crown', 5.5, 0, { up: 1 }], ['crown', 5.5, 0.5, { y: 0 }, 'fall'], ...thump(6, 5), ['crown', 6, 1.4, { dx: 70, turn: 380, z: 0.12 }, 'out'], ['foe-1 foe-2 foe-3', 7.6, 0.8, { show: 0 }], ['robed', 7.6, 0.8, { show: 0 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  if (beat === FEAST) for (const [i, name] of NOTES.entries()) { of(name).y += 14 * swing(time, 1.8, i * 1.4); of(name).turn = 10 * swing(time, 1.4, i); }
  if (beat === HAND) { of('hand').turn = 3 * swing(time, 6); if (since > 3.2) of('king').dx += 1.6 * swing(time, 26); }
  if (beat === READS) of('weighed').turn = 0.6 * swing(time, 1.6);
}
