// The jar that was broken in Bethany, Mark 14, as it is told at its stop on the walk through Holy Week (docs/claude/vandring.md).
// What goes through it is the scent. It fills the house, and then it goes out of the window, to every place where it is told what she did.

import { acts, each, row, says, swing } from '../walk-kit.js';

export const beside = { story: 'jesus-salves-i-betania', verse: '41.14.8 40.26.12 43.12.7', sky: 'dusk', land: 'bethany' };
export const clears = true;

const [POURS, WASTE, GOOD, TOLD] = [0, 1, 2, 3];
/** Those at the table: who, where they sit, and which way they look. */
const GUESTS = { simon: ['old2', 92, 0.44, -1], lazarus: ['lasarus', -76, 0.5, 1], peter: ['peter', 128, 0.24, -1], andrew: ['andreas', 62, 0.56, -1] };
const NAMES = Object.keys(GUESTS);
const HOMES = row('home', 5);
/** Where the houses stand, as the scent comes to them. */
const AT = [[-106, 0.62, 1.05], [26, 0.6, 0.98], [-46, 0.94, 0.94], [-112, 0.2, 0.84], [98, 0.16, 0.86]];

export const cast = {
  loft: { is: 'last-supper/loft', behind: true, over: 0 }, table: { is: 'last-supper/table', over: 4 }, 'lamp-1': { is: 'resurrection/lamp', over: 5, lit: true }, glow: { is: 'jesus-birth/glow', over: 1, lit: true, sharp: 0.5 }, flask: { over: 13, lit: true, sharp: 1.5 }, stream: { over: 12, lit: true }, 'scent-1': { over: 14, lit: true }, 'scent-2': { over: 14, lit: true }, 'scent-3': { like: 'scent-1', over: 14, lit: true },
  asks: { says: '#coins > #bread #bread', over: 17 }, tomb: { says: '#tombclosed', over: 17 }, jesus: acts('jesus', 'sits stands shields tells=sittalk blesses', { over: 3, lit: true, sharp: 1.3 }), mary: acts('maria-betania', 'walks=carry stands holds gives=give bows=kneelsad kneels weeps wonders', { over: 7, sharp: 1.2 }), judas: acts('judas-iskariot', 'sits stands points waits', { over: 6 }),
  ...Object.fromEntries(NAMES.map((name) => [name, acts(GUESTS[name][0], 'sits tells lifts points', { over: 3 })])), ...each(HOMES, () => ({ over: 2, lit: 'lit' })),
};

export const first = {
  loft: { dx: -20, z: 0.72, size: 1.16 }, 'loft/night': { show: 1 }, table: { dx: 20, z: 0.24, size: 0.86 }, 'lamp-1': { dx: 64, y: -38, z: 0.23, size: 0.8 }, glow: { dx: 6, y: -60, z: 0.6, size: 0.7, show: 0 }, flask: { dx: -250, y: -64, z: 0.4, size: 0.96 }, stream: { dx: -8, y: -176, z: 0.38, tall: 0, show: 0 }, 'scent-1': { dx: -14, y: -150, z: 0.3, size: 0.2, show: 0 }, 'scent-2': { dx: 10, y: -150, z: 0.3, size: 0.2, show: 0, face: -1 }, 'scent-3': { dx: -260, y: -230, z: 0.3, size: 0.9, show: 0 },
  asks: { dx: 78, y: -208, z: 0.3, face: 1 }, tomb: { dx: 6, y: -214, z: 0.3 }, jesus: { dx: 4, z: 0.46, pose: 'sits' }, mary: { dx: -270, z: 0.42, pose: 'walks' }, judas: { dx: -126, z: 0.3, pose: 'sits' }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: GUESTS[name][1], z: GUESTS[name][2], face: GUESTS[name][3], pose: 'sits' }])),
  ...each(HOMES, (i) => ({ dx: AT[i][0], z: AT[i][1], size: AT[i][2] })), ...Object.fromEntries(HOMES.map((name) => [`${name}/lit`, { show: 0 }])), world: { far: 0 }, sky: { is: 'dusk' },
};

export const beats = [
  // A woman came with a jar of costly ointment of pure nard. She broke the jar, and poured it over his head.
  { verse: '41.14.3 40.26.6-7 43.12.3', lasts: 13, cues: [
    ['loft', 0, 0.5, { up: 1 }], ['table lamp-1', 0.2, 0.4, { up: 1 }], [`jesus judas ${NAMES.join(' ')}`, 0.3, 0.4, { up: 1 }, 'smooth', 0.07], ['simon', 1.2, 0, { pose: 'tells' }], ['mary', 1.2, 0, { up: 1 }], ['mary', 1.2, 2.3, { dx: -42, z: 0.5 }, 'even'], ['flask', 1.2, 0, { up: 1 }], ['flask', 1.2, 2.3, { dx: -24, z: 0.49 }, 'even'], ['mary', 3.5, 0, { pose: 'holds' }], ['flask', 3.5, 0.3, { dx: -41, y: -62 }], ['simon', 3.6, 0, { pose: 'sits' }], ['world', 0, 0, { at: 'jesus', up: 110 }], ['world', 3.4, 1.6, { zoom: 1.2 }],
    ['flask/neck', 5, 0.3, { turn: 80, x: 18, y: 10 }, 'out'], ['flask/neck', 5.3, 0.6, { y: 110 }, 'fall'], ['flask/neck', 5.7, 0.2, { show: 0 }], ['world', 5, 0, { shake: 3 }], ['world', 5.01, 0.4, { shake: 0 }, 'ring'], ['mary', 5.8, 0, { pose: 'gives' }], ['flask', 5.8, 0.7, { dx: -16, y: -168, z: 0.44 }], ['flask', 6.5, 0.5, { turn: 112 }], ['stream', 6.9, 0, { up: 1, show: 1 }], ['stream', 6.9, 0.6, { tall: 1 }], ['stream', 9.8, 0.5, { show: 0 }], ['glow', 7.2, 0, { up: 1 }], ['glow', 7.2, 2, { show: 0.8, size: 1.05 }],
    ['scent-1 scent-2', 7.8, 0, { up: 1 }, 'smooth', 0.5], ['scent-1', 7.8, 2.6, { show: 0.95, size: 0.6, y: -196 }, 'out'], ['scent-2', 8.3, 2.6, { show: 0.95, size: 0.6, y: -216 }, 'out'], ['lazarus', 9, 0, { pose: 'lifts' }], ['flask', 10, 0.5, { turn: 0, dx: -41, y: -62, z: 0.49 }], ['mary', 10, 0, { pose: 'holds' }], ['world', 10.6, 1.6, { zoom: 1 }], ['lazarus', 12, 0, { pose: 'sits' }],
  ] },
  // «Why this waste? It could have been sold for three hundred denarii, and given to the poor.» And they scolded her.
  { verse: '41.14.4-5 40.26.8-9 43.12.4-5', lasts: 9.8, cues: [
    ['scent-1 scent-2', 0.2, 2, { show: 0.35 }], ['judas', 0.4, 0, { pose: 'stands' }], ['judas', 0.9, 0, { pose: 'points' }], ['judas', 0.9, 0.5, { dx: -116, z: 0.26 }], ['asks', 1.2, 0, { dx: -74, y: -214, z: 0.25 }], ...says('asks', 1.3, 5, 3, 0.9), ['peter', 3, 0, { pose: 'points' }], ['andrew', 3.8, 0, { pose: 'points' }], ['simon', 4.2, 0, { pose: 'tells' }], ['mary', 3.4, 0, { pose: 'weeps' }], ['flask', 3.4, 0.5, { y: -4, dx: -62, z: 0.44, turn: 74 }, 'fall'], ['mary', 5.4, 0, { pose: 'bows', face: 1 }], ['mary', 5.4, 0.5, { dx: -56, z: 0.34 }], ['world', 2, 3, { night: 0.2 }], ['glow', 2, 3, { show: 0.4 }],
  ] },
  // «Leave her alone! She has done a good thing for me. She has anointed my body beforehand for its burial.»
  { verse: '41.14.6-8 40.26.10-12 43.12.7-8', lasts: 12, cues: [
    ['asks', 0, 0, { up: 0 }], ['jesus', 0.4, 0, { pose: 'shields', face: -1 }], ['jesus', 0.4, 0.5, { dx: -12 }], ['judas', 1.2, 0, { pose: 'stands' }], ['peter andrew simon', 1.4, 0, { pose: 'sits' }, 'smooth', 0.3], ['judas', 2.2, 0, { pose: 'waits', face: -1 }], ['world', 1, 2, { night: 0.06 }], ['glow', 1, 2, { show: 0.8 }], ['scent-1 scent-2', 1.2, 2, { show: 0.95 }], ['jesus', 2.8, 0, { pose: 'blesses' }], ['mary', 3.8, 0, { pose: 'kneels' }], ['mary', 5, 0, { pose: 'wonders' }],
    ['jesus', 5.6, 0, { pose: 'sits', face: 1 }], ['jesus', 5.6, 0.5, { dx: 4 }], ['tomb', 6.2, 0, { face: 1 }], ...says('tomb', 6.3, 4.2, 1), ['world', 6.4, 1.6, { night: 0.34 }], ['mary', 7.4, 0, { pose: 'weeps' }], ['world', 10.4, 1.4, { night: 0.1 }], ['mary', 10.6, 0, { pose: 'wonders' }],
  ] },
  // «Wherever in the world the gospel is proclaimed, what she has done will be told too, in memory of her.»
  { verse: '41.14.9 40.26.13', lasts: 14.6, cues: [
    ['scent-1', 0.2, 1.6, { dx: 60, y: -330, show: 0.6 }], ['scent-2', 0.2, 1.6, { dx: -70, y: -340, show: 0.6 }], [`loft table lamp-1 glow flask jesus mary judas ${NAMES.join(' ')}`, 1.4, 0.6, { up: 0 }], ['sky', 1.2, 2, 'starry'], ['world', 1.2, 2, { night: 0.16 }], [HOMES.join(' '), 1.9, 0.5, { up: 1 }, 'pop', 0.14],
    ['scent-1 scent-2', 2, 0.6, { show: 0 }], ...[['scent-3', 2.6, -330, -170], ['scent-3', 6.2, -330, -300]].flatMap(([name, at, dx, y]) => [[name, at, 0, { up: 1, dx, y, show: 0 }], [name, at, 0.5, { show: 0.95 }], [name, at, 3.3, { dx: dx + 430, y: y - 26 }, 'even'], [name, at + 2.8, 0.5, { show: 0 }]]),
    ...[[0, 3.2], [3, 4], [2, 4.9], [1, 6], [4, 7.6]].map(([i, at]) => [`${HOMES[i]}/lit`, at, 0.7, { show: 1 }]), ['world', 0.2, 0, { at: 'home-5', up: 110 }], ['world', 8.8, 4, { zoom: 1.36 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  for (const [i, name] of ['scent-1', 'scent-2', 'scent-3'].entries()) { of(name).y += 7 * swing(time, 1.3, i * 2); of(name).turn += 3 * swing(time, 0.9, i); }
  if (beat < TOLD) of('glow').size *= 1 + 0.04 * swing(time, 2.6);
  if (beat === POURS && since > 6.9) of('stream').wide = 1 + 0.16 * swing(time, 12);
  if (beat === WASTE) of('judas').turn += 1.4 * swing(time, 3);
  if (beat === GOOD) of('mary').turn += 0.7 * swing(time, 1.5);
}
