// David spares Saul, 1 Samuel 24, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a corner of a cloak. It is all he takes, in the dark, and it is what he holds up in the light.

import { VOICE, sound, thump } from '../walk-kit.js';

const [SEARCH, CAVE, KNIFE, HEART, LIGHT] = [0, 1, 2, 3, 4];
const MEN = ['man-1', 'man-2', 'man-3'];
const TROOP = ['spear-1', 'spear-2', 'spear-3', 'spear-4'];
/** Where a hand is, in the poses that hold the knife or the corner. */
const HANDS = { creeps: [40, -52], lifts: [36, -142], shows: [48, -92], cuts: [40, -40], back: [42, -66] };

export const cast = {
  ...VOICE, crags: { behind: true, over: 0, sharp: 0.6 }, 'ibex-1': { behind: true, over: 1, sharp: 1.2 }, 'ibex-2': { like: 'ibex-1', behind: true, over: 1 }, 'ibex-3': { like: 'ibex-1', behind: true, over: 1 },
  saul: { is: { walks: 'saul.walk+spear', stands: 'saul.stand', goes: 'saul.walk', lays: 'saul.bend:bare', sits: 'saul.sitback:bare', looks: 'saul.back', hears: 'saul.heart', holds: 'saul.reach:bare', weeps: 'saul.kneelsad' }, over: 4, shadow: 34 }, ...Object.fromEntries(TROOP.map((name, i) => [name, { is: { walks: ['soldier', 'soldier2', 'soldier3', 'warrior'][i] + '.thrust+spear', looks: ['soldier', 'soldier2', 'soldier3', 'warrior'][i] + '.guard+spear' }, over: 3, shadow: 30 }])),
  hollow: { behind: true, over: -10, sharp: 0.7, travels: 40 }, rocks: { over: 30 }, stone: { over: 2 }, cape: { over: 6 }, corner: { over: 12, sharp: 1.4 }, nip: { over: 11, sharp: 1.4 },
  david: { is: { hides: 'david.kneel:curls,bare', stands: 'david.stand:curls,bare', creeps: 'david.bend:curls,bare', lifts: 'david.up:curls,bare', cuts: 'david.kneelgive:curls,bare', back: 'david.pull:curls,bare', aches: 'david.heart:curls,bare', stops: 'david.raise:curls,bare', shows: 'david.reach:curls,bare', bows: 'david.bow:curls,bare' }, over: 8, shadow: 30 }, ...Object.fromEntries(MEN.map((name, i) => [name, { is: { hides: ['warrior2', 'man5', 'warrior'][i] + '.kneel', urges: ['warrior2', 'man5', 'warrior'][i] + '.point', rises: ['warrior2.thrust+spear', 'man5.thrust+spear', 'warrior.thrust+spear'][i], sinks: ['warrior2', 'man5', 'warrior'][i] + '.sitsad' }, over: 5, shadow: 30 }])),
  heart: { is: 'saul-king/heart', over: 14, lit: 'glow lit' },
};

export const first = {
  crags: { z: 1.02, y: 70 }, 'ibex-1': { dx: -96, y: -330, z: 1, size: 1.3 }, 'ibex-2': { dx: 120, y: -326, z: 1, size: 1.2, face: -1 }, 'ibex-3': { dx: 20, y: -346, z: 1.01, size: 1 }, saul: { dx: -240, z: 0.26, pose: 'walks' }, ...Object.fromEntries(TROOP.map((name, i) => [name, { dx: -330 - i * 74, z: 0.34 + (i % 2) * 0.12, pose: 'walks' }])),
  hollow: { dx: -70, z: 0.42 }, rocks: { dx: 10, z: 0.1, y: 6 }, stone: { dx: 26, z: 0.33 }, cape: { dx: 30, y: -40, z: 0.32, size: 0.72, show: 0 }, corner: { dx: -20, y: -34, z: 0.21, size: 0.7, show: 0 }, nip: { dx: -60, y: -60, z: 0.2, size: 0.9, show: 0 }, david: { dx: -76, z: 0.24, pose: 'hides' }, 'man-1': { dx: -128, z: 0.27 }, 'man-2': { dx: -106, z: 0.34 }, 'man-3': { dx: -164, z: 0.3 },
  heart: { dx: -76, y: -86, z: 0.2, size: 1, show: 0 }, 'heart/dim': { show: 0 }, world: { far: 0 }, sky: { is: 'noon' },
};

export const beats = [
  // Saul took three thousand men, and went to look for David at the cliffs of the wild goats.
  { verse: '9.24.3', lasts: 8.6, cues: [
    ['crags', 0, 0.4, { up: 1 }], ['ibex-1 ibex-2 ibex-3', 0.4, 0.3, { up: 1 }, 'pop', 0.2], [`saul ${TROOP.join(' ')}`, 0.6, 0, { up: 1 }], ['saul', 0.6, 3, { dx: -20 }, 'even'], ...TROOP.map((name, i) => [name, 0.6, 3.2, { dx: -116 + i * 78 }, 'even']), ['saul', 3.6, 0, { pose: 'stands' }], [TROOP.join(' '), 3.9, 0, { pose: 'looks' }], ['ibex-1', 2.6, 0.5, { dx: -60, y: -346 }, 'pop'], ['ibex-2', 3.2, 0.5, { dx: 88, y: -322 }, 'pop'],
    ['spear-1 spear-2', 4.6, 0, { pose: 'walks', face: -1 }], ['spear-1 spear-2', 4.6, 2.4, { dx: -330 }, 'even'], ['spear-3 spear-4', 4.9, 0, { pose: 'walks', face: 1 }], ['spear-3 spear-4', 4.9, 2.4, { dx: 340 }, 'even'], ['saul', 5.6, 0, { pose: 'looks' }], ['saul', 6.2, 2.2, { dx: 0, z: 0.9 }, 'even'], ['ibex-3', 6.4, 0.5, { y: -360 }, 'pop'], [TROOP.join(' '), 7.4, 0, { show: 0 }],
  ] },
  // He went into a cave, alone. David and his men were sitting at the back of that cave.
  { verse: '9.24.4', lasts: 9.4, cues: [
    ['hollow', 0, 0.4, { up: 1 }], ['crags ibex-1 ibex-2 ibex-3', 0.4, 0, { up: 0 }], ['rocks', 0, 0.4, { up: 1 }], ['stone', 0, 0, { up: 1 }], [`david ${MEN.join(' ')}`, 0, 0, { up: 1 }], ['world', 0, 0.8, { night: 0.3 }], ['saul', 0, 0, { dx: 116, z: 0.46, pose: 'stands', show: 0 }], ['saul', 0.8, 0.6, { show: 1 }], ['saul', 1.8, 0, { pose: 'goes', face: -1 }], ['saul', 1.8, 1.6, { dx: 84, z: 0.34 }, 'even'],
    ['saul', 3.4, 0, { pose: 'lays' }], ['cape', 3.6, 0, { up: 1, y: -100, dx: 54 }], ['cape', 3.6, 0.2, { show: 1 }], ['cape', 3.8, 0.5, { y: -44, dx: 30 }, 'fall'], ['saul', 4.6, 0, { pose: 'sits', face: 1 }], ['saul', 4.6, 0.5, { dx: 108, z: 0.38 }], ['man-1', 5.6, 0, { pose: 'urges' }], ['david', 6, 0, { face: -1 }], ['man-1', 6.8, 0, { pose: 'hides' }], ['man-2', 7, 0, { pose: 'urges' }], ['david', 8, 0, { face: 1 }], ['man-2', 8.4, 0, { pose: 'hides' }],
  ] },
  // «This is the day. I give your enemy into your hand.» David rose, and cut off a corner of the cloak.
  { verse: '9.24.5', lasts: 12, cues: [
    ['nip', 0.2, 0, { up: 1, show: 1 }], ['david', 0.2, 0, { pose: 'creeps' }], ['david', 0.6, 2.4, { dx: 8, z: 0.28 }, 'even'], ['world', 0.6, 2.4, { night: 0.5 }], ['world', 0.4, 0, { at: 'cape', up: 60 }], ['world', 0.6, 3, { zoom: 1.35 }], ['david', 3, 0, { pose: 'lifts' }], ['david', 3, 0.5, { dx: 40 }], ...thump(4, 2), ...thump(5, 2), ...thump(6, 2),
    ['david', 6.8, 0, { pose: 'cuts' }], ['david', 6.8, 0.4, { dx: -38 }], ['nip', 7.4, 0.2, { turn: 30 }], ['nip', 7.6, 0.2, { turn: -20 }], ['cape/corner', 7.8, 0, { show: 0 }], ['corner', 7.8, 0, { up: 1, show: 1 }], ['nip', 8, 0.2, { show: 0 }], ['david', 8.6, 0, { pose: 'back', face: -1 }], ['david', 8.8, 2, { dx: -70, z: 0.24 }, 'even'], ['world', 8.8, 2, { zoom: 1, night: 0.34 }],
  ] },
  // But afterwards his heart struck him. And he did not let his men rise against Saul.
  { verse: '9.24.7', lasts: 11.4, cues: [
    ['david', 0, 0, { pose: 'aches', face: 1 }], ['corner', 0, 0.2, { show: 0 }], ['heart', 0.3, 0, { up: 1 }], ['heart', 0.3, 0.3, { show: 1 }], ...[0.8, 1.7, 2.6].flatMap((at) => [['heart', at, 0.12, { size: 1.5 }], ['heart', at + 0.12, 0.4, { size: 1 }], ...thump(at, 3)]), ['heart', 3.4, 0.4, { show: 0 }], [MEN.join(' '), 3, 0, { pose: 'rises' }, 'smooth', 0.2], [MEN.join(' '), 3.4, 0.6, { dx: -84 }, 'smooth', 0.1], ['david', 4, 0, { pose: 'stops', face: -1 }], ['david', 4, 0.4, { dx: -26, z: 0.22 }], ['man-1', 4, 0, { dx: -128 }], [MEN.join(' '), 4.6, 0, { sways: 5 }],
    ['man-1', 5.6, 0, { pose: 'sinks', sways: 0 }], ['man-2', 6, 0, { pose: 'sinks', sways: 0 }], ['man-3', 6.4, 0, { pose: 'sinks', sways: 0 }], ['man-1', 5.6, 0.4, { dx: -128 }], ['man-2', 6, 0.4, { dx: -106 }], ['man-3', 6.4, 0.4, { dx: -164 }], ['saul', 7, 0, { pose: 'lays', face: -1 }], ['saul', 7, 0.4, { dx: 80 }], ['cape', 7.4, 0.3, { show: 0 }], ['saul', 7.7, 0, { pose: 'stands' }], ['david', 7.2, 0, { pose: 'hides', face: 1 }], ['david', 7.2, 0.3, { dx: -76, z: 0.24 }], ['saul', 8.4, 0, { pose: 'goes', face: 1 }], ['saul', 8.4, 2, { dx: 124, z: 0.5 }, 'even'], ['saul', 10, 0.6, { show: 0 }],
  ] },
  // «My father, look! See the corner of your cloak in my hand.» And Saul wept aloud.
  { verse: '9.24.12', lasts: 14, cues: [
    ['crags', 0, 0, { up: 1, z: 0.9 }], [`hollow rocks stone cape ${MEN.join(' ')}`, 0, 0.4, { up: 0 }], ['world', 0, 0.8, { night: 0 }], ['sky', 0, 0.8, 'gold'], ['ibex-2 ibex-3', 0.2, 0.3, { up: 1, z: 0.88 }], ['david', 0, 0, { show: 0, dx: -10, z: 0.86, pose: 'stands' }], ['saul', 0.3, 0, { show: 1, dx: 40, z: 0.3, pose: 'goes', face: 1 }], ['saul', 0.3, 2.4, { dx: 96 }, 'even'], ['david', 1.4, 0.4, { show: 1 }], ['david', 1.8, 1.6, { dx: -84, z: 0.34 }, 'even'], ['david', 3.4, 0, { pose: 'stops' }], ...sound(3.6, { dx: -84, y: -120, z: 0.33, face: -1 }), ['saul', 4.2, 0, { pose: 'hears', face: -1 }], ['david', 5, 0, { pose: 'bows' }], ['david', 6, 0, { pose: 'shows' }],
    ['corner', 6, 0, { up: 1, show: 1 }], ['corner', 6.2, 0.4, { size: 1 }, 'pop'], ['saul', 7, 0, { pose: 'holds' }], ['cape', 7, 0, { up: 1, dx: 34, y: -52, z: 0.29, size: 0.6, show: 1 }], ['cape/corner', 7, 0, { show: 0 }], ['corner', 8.2, 1, { dx: 6, y: -56 }], ['corner', 8.2, 1, { size: 0.6 }], ['cape', 9.4, 0.2, { size: 0.66 }], ['cape', 9.6, 0.3, { size: 0.6 }], ['cape corner', 10.4, 0.4, { show: 0 }], ['saul', 10.4, 0, { pose: 'weeps' }], ['david', 9.4, 0, { pose: 'stands' }], ['david', 11.4, 0, { pose: 'aches' }], ['ibex-2', 11, 0.5, { dx: 150, y: -330 }, 'pop'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  const david = of('david'), at = HANDS[david.pose];
  const holds = (name, dy = 0) => { if (at) Object.assign(of(name), { dx: david.dx + at[0] * david.face, y: at[1] + dy, z: david.z - 0.01 }); };
  if (beat === KNIFE) { holds('nip'); if (since > 7.8) holds('corner', 14); if (david.pose === 'lifts') of('nip').turn += 4 * swing(time, 9); }
  if (beat === HEART) of('heart').y += swing(time, 2);
  if (beat === LIGHT && since < 8.2) holds('corner', 10);
  if (beat === LIGHT) of('corner').turn = 6 * swing(time, 4);
  if (beat === SEARCH || beat === LIGHT) [1, 2, 3].forEach((n) => { of(`ibex-${n}`).turn += 2 * swing(time, 1.6, n); });
  if (beat === CAVE) MEN.forEach((name, i) => { of(name).y += 1.4 * swing(time, 2.2, i); });
}
