// Elijah is taken up, 2 Kings 2, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is the cloak. It opens a river for two, it is left lying, and it opens the river for one.

import { thump } from '../walk-kit.js';

const [RIVER, FIRE, LEFT, OVER] = [1, 2, 3, 4];
const FIFTY = { 'one-1': 'prophet2', 'one-2': 'man5', 'one-3': 'young2', 'one-4': 'old', 'one-5': 'man6' };
const ALL = Object.keys(FIFTY).join(' ');

export const cast = {
  desert: { is: 'burning-bush/desert', behind: true, over: -2, sharp: 0.7 },
  elijah: { is: { walks: 'elia.staff+staff', stops: 'elia.point', stands: 'elia.stand', rolls: 'elia.bend:bare', strikes: 'elia.strike:bare', goes: 'elia.walk:bare', rides: 'elia.raise:bare' }, over: 6, shadow: 34 }, elisha: { is: { walks: 'elisja.walk', begs: 'elisja.plead', stands: 'elisja.stand', cries: 'elisja.raise', weeps: 'elisja.kneelsad', takes: 'elisja.bend', strikes: 'elisja.strike', looks: 'elisja.back' }, over: 6, shadow: 34 },
  'home-1': { behind: true, over: 1 }, 'home-2': { like: 'home-1', behind: true, over: 1 }, bed: { is: 'jordan-crossing/bed', behind: true, over: 0, sharp: 0.7 }, flow: { is: 'jordan-crossing/flow', behind: true, over: 1, sharp: 0.7 }, rolled: { over: 9, sharp: 1.2 }, ...Object.fromEntries(Object.entries(FIFTY).map(([name, look]) => [name, { is: { stands: `${look}.stand`, bows: `${look}.bow` }, over: 3, shadow: 28 }])),
  fires: { over: 12, lit: true }, 'whirl-1': { over: 11, lit: true, sharp: 0.7 }, fallen: { is: 'elijah-horeb/fallen', over: 10 },
};

export const first = {
  desert: { z: 1.2, wide: 1.4 },
  elijah: { dx: -40, z: 0.24, pose: 'walks' }, elisha: { dx: -110, z: 0.27, pose: 'walks' }, 'home-1': { dx: 330, z: 0.7, size: 1.4 }, 'home-2': { dx: 760, z: 0.7, size: 1.4, face: -1 }, bed: { z: 0.5 }, flow: { z: 0.5 }, rolled: { dx: 0, y: -80, z: 0.2, size: 0.9, show: 0 }, ...Object.fromEntries(Object.keys(FIFTY).map((name, i) => [name, { dx: [-150, -112, -76, 128, 164][i], z: [0.9, 0.98, 0.92, 0.94, 0.98][i] }])),
  fires: { dx: -520, y: -250, z: 0.3, size: 0.8 }, 'whirl-1': { dx: 20, z: 0.28, size: 0.1, show: 0 }, fallen: { dx: 30, y: -560, z: 0.22, show: 0 }, world: { far: 0 }, sky: { is: 'morning' },
};

/** The land goes by while the two stay in the picture. */
const passes = (name, at, over) => [[name, at, 0, { up: 1 }], [name, at, over, { dx: -420 }, 'even']];

export const beats = [
  // «Stay here.» «As the Lord lives, and as you live, I will not leave you.» He said it three times.
  { verse: '12.2.4', lasts: 11.4, cues: [
    ['desert', 0, 0.4, { up: 1 }], ['elijah elisha', 0, 0.4, { up: 1 }], ...passes('home-1', 0.2, 7), ...passes('home-2', 0.2, 10.4), ...[1.6, 4.8, 8].flatMap((at) => [['elijah', at, 0, { pose: 'stops', face: -1 }], ['elisha', at + 0.5, 0, { pose: 'begs' }], ['elijah', at + 1.5, 0, { pose: 'walks', face: 1 }], ['elisha', at + 1.7, 0, { pose: 'walks' }]]), ['sky', 4, 1, 'noon'], ['sky', 7.4, 1, 'gold'],
  ] },
  // Elijah took his cloak, rolled it up and struck the water. The two of them went over on dry ground.
  { verse: '12.2.8', lasts: 9.6, cues: [
    ['home-1 home-2', 0, 0.3, { up: 0 }], ['bed flow', 0, 0.4, { up: 1 }], [ALL, 0.1, 0.4, { up: 1 }], ['elijah', 0, 0.8, { dx: -10, z: 0.2 }], ['elisha', 0, 0.8, { dx: 74, z: 0.18 }], ['elisha', 0.8, 0, { pose: 'stands', face: -1 }], ['elijah', 0.8, 0, { pose: 'rolls' }], ['rolled', 1.4, 0, { up: 1, show: 1, dx: 34, y: -50 }], ['elijah', 2, 0, { pose: 'strikes' }], ['rolled', 2, 0.2, { dx: 30, y: -128, turn: -30 }], ['rolled', 2.4, 0.18, { dx: 52, y: -40, turn: 110 }, 'fall'], ...thump(2.6, 5), ['flow/up', 2.7, 1.8, { x: -1960 }, 'fall'], ['flow/down', 2.7, 1.8, { x: 1960 }, 'fall'], ['elijah', 4.4, 0, { pose: 'goes' }], ['rolled', 4.4, 0.3, { dx: 0, y: -90, turn: 0, show: 0 }], ['elijah', 4.4, 2.6, { dx: -26, z: 0.6 }, 'even'], ['elisha', 4.6, 0, { pose: 'walks' }], ['elisha', 4.6, 2.6, { dx: 34, z: 0.6 }, 'even'], ['flow/up', 7, 1.2, { x: 0 }, 'fall'], ['flow/down', 7, 1.2, { x: 0 }, 'fall'], [ALL, 7, 0.6, { up: 0 }],
  ] },
  // As they walked and talked, a chariot of fire with horses of fire came between them. Elijah went up in the storm.
  { verse: '12.2.11', lasts: 12, cues: [
    ['bed flow', 0, 0.4, { up: 0 }], ['elijah', 0, 0, { dx: -40, z: 0.24, pose: 'goes', face: 1 }], ['elisha', 0, 0, { dx: 40, z: 0.24, pose: 'walks', face: -1 }], ['sky', 0.4, 1.4, 'storm'], ['world', 0.4, 1.4, { night: 0.2 }], ['fires', 1.8, 0, { up: 1 }], ['fires', 1.8, 1.5, { dx: 0, y: -40, size: 0.94 }], ['world', 2.4, 0.4, { shake: 6 }], ['elisha', 2.8, 0, { pose: 'cries' }], ['elisha', 2.8, 0.5, { dx: 120 }, 'out'], ['elijah', 3, 0, { pose: 'rides' }], ['elijah', 3, 0.6, { dx: -36, y: -46, z: 0.31 }], ['whirl-1', 3.6, 0, { up: 1, show: 1 }], ['whirl-1', 3.6, 1.4, { size: 1.6 }, 'out'], ['world', 5, 0.8, { shake: 0 }],
    ['fires', 5.2, 4, { dx: 60, y: -480, size: 0.44, turn: -16 }], ['elijah', 5.2, 4, { dx: 42, y: -486, size: 0.46 }], ['elijah fires', 8.8, 0.8, { show: 0 }], ['whirl-1', 8, 1.6, { show: 0, y: -160 }], ['sky', 8.6, 1.8, 'silent'], ['elisha', 6.4, 0, { pose: 'looks' }],
  ] },
  // Then he saw him no more. He took up Elijah's cloak, which had fallen from him.
  { verse: '12.2.13', lasts: 9, cues: [
    ['elisha', 0.6, 0, { pose: 'weeps', face: -1 }], ['fallen', 1.4, 0, { up: 1, show: 1 }], ['fallen', 1.4, 4, { y: -4 }, 'even'], ['fallen', 1.4, 1, { dx: 74 }], ['fallen', 2.4, 1, { dx: 10 }], ['fallen', 3.4, 1, { dx: 60 }], ['fallen', 4.4, 1, { dx: 40 }], ['elisha', 6, 0, { pose: 'takes' }], ['elisha', 6, 0.5, { dx: 90 }], ['fallen', 6.8, 0.6, { dx: 62, y: -70 }], ['sky', 5.6, 1.6, 'evening'], ['world', 5.6, 1.6, { night: 0.06 }], ['elisha', 7.4, 0, { pose: 'stands' }], ['fallen', 7.6, 0.4, { show: 0 }],
  ] },
  // «Where is the Lord, the God of Elijah?» He struck the water, and it parted for him too.
  { verse: '12.2.14', lasts: 10, cues: [
    ['bed flow', 0, 0.4, { up: 1, z: 0.62 }], [ALL, 0, 0.4, { up: 1 }], ['elisha', 0, 0, { face: 1 }], ['elisha', 0, 0.8, { dx: -10, z: 0.24 }], ['elisha', 1, 0, { pose: 'strikes' }], ['rolled', 1, 0, { show: 1, dx: 26, y: -128, turn: -30 }], ['rolled', 1.8, 0.18, { dx: 48, y: -40, turn: 110 }, 'fall'], ...thump(2, 5), ['flow/up', 2.4, 1.6, { x: -1960 }, 'fall'], ['flow/down', 2.4, 1.6, { x: 1960 }, 'fall'], ['sky', 2.6, 1.8, 'sunrise'], ['rolled', 3.8, 0.4, { show: 0 }], ['elisha', 4.2, 0, { pose: 'walks', face: -1 }], ['elisha', 4.2, 3, { dx: 6, z: 0.8 }, 'even'], [ALL, 6, 0, { pose: 'bows' }, 'smooth', 0.16], ['elisha', 7.2, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  if (beat === RIVER || beat === OVER) { of('flow').dx = 26 * swing(time, 1.6); of('flow').y += 3 * swing(time, 2.9); }
  if (beat === FIRE) { of('fires/wheel').turn = time * 240; of('fires/tail').wide = 1 + 0.14 * swing(time, 13); of('fires/near').turn = 3 * swing(time, 11); of('fires/far').turn = 3 * swing(time, 11, 1.4); of('whirl-1').wide = 1 + 0.12 * swing(time, 7); }
  if (beat === LEFT) of('fallen').turn = since < 5.4 ? 14 * swing(time, 2.4) : 0;
}
