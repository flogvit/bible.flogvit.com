// Malachi, as he is told at his stop on the walk (docs/claude/vandring.md).
// What goes through it is a night that ends. Some talk together in the dark, and somebody listens. Then the sun comes up with wings.

import { DUST, puff, thump } from '../walk-kit.js';

const [WRITTEN, SUN, TURNS] = [0, 1, 2];
const FOLK = { 'one-1': ['man3', -118, 0.34, 1], 'one-2': ['woman3', -64, 0.2, 1], 'one-3': ['old2', 62, 0.2, -1], 'one-4': ['woman4', 118, 0.34, -1] };
const NAMES = Object.keys(FOLK);
const LINES = [1, 2, 3, 4, 5, 6].map((n) => `roll/n${n}`);
const CALVES = ['calf-1', 'calf-2', 'calf-3'];

export const cast = {
  'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], 'dust-3': DUST['dust-3'], lamp: { is: 'samuel-called/lamp-1', over: 4, lit: true }, ...Object.fromEntries(NAMES.map((name) => { const [look] = FOLK[name]; return [name, { is: { sits: `${look}.sit`, talks: `${look}.sittalk`, stands: `${look}.stand` }, over: 6, shadow: 36, lit: true }]; })), roll: { over: 2, lit: true, sharp: 1.2 },
  sun: { over: -2, lit: true, sharp: 0.9 }, stall: { behind: true, over: 1, sharp: 1.1 }, herder: { is: { opens: 'shepherd.pull', stands: 'shepherd.stand', glad: 'shepherd.raise' }, over: 6, shadow: 30 }, ...Object.fromEntries(CALVES.map((name) => [name, { over: 5, shadow: 60 }])),
  father: { is: { away: 'man5.fold', turns: 'man5.stand', opens: 'man5.kneelgive', holds: 'man5.hold' }, over: 6, shadow: 34 }, son: { is: { away: 'child3.child', runs: 'child3.childrun', held: 'child3.childhold' }, over: 7, shadow: 22 }, mother: { is: { away: 'woman5.back', opens: 'woman5.reach' }, over: 5, shadow: 32 }, daughter: { is: { away: 'girl2.sad', runs: 'girl2.run' }, over: 6, shadow: 26 }, elijah: { is: { walks: 'elia.staff+staff', stands: 'elia.stand' }, over: 0, shadow: 30 },
};

export const first = {
  lamp: { dx: 0, z: 0.3, size: 0.9 }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: FOLK[name][1], z: FOLK[name][2], face: FOLK[name][3] }])), roll: { dx: 0, y: -330, z: 0.6, size: 1.1, show: 0 }, ...Object.fromEntries(LINES.map((name) => [name, { show: 0 }])),
  sun: { dx: 0, y: 160, z: 2.6, size: 1.9 }, 'sun/wing-l': { turn: -52, show: 0 }, 'sun/wing-r': { turn: 52, show: 0 }, stall: { dx: 70, z: 0.6, size: 1.05 }, herder: { dx: 24, z: 0.44, face: 1, pose: 'opens' }, ...Object.fromEntries(CALVES.map((name) => [name, { dx: 74, z: 0.56, face: -1, show: 0 }])),
  father: { dx: -46, z: 0.24, face: -1, pose: 'away' }, son: { dx: 44, z: 0.2, pose: 'away' }, mother: { dx: -118, z: 0.4 }, daughter: { dx: 124, z: 0.38, pose: 'away' }, elijah: { dx: 60, z: 2.6, face: -1 }, world: { far: 0 }, sky: { is: 'night' },
};

/** A calf let out of the stall: it runs, and leaps, and leaps. */
const leaps = (name, at, stops) => [[name, at, 0, { up: 1 }], [name, at, 0.2, { show: 1 }], ...stops.flatMap(([dx, z, high], i) => { const t = at + i * 0.72; const from = i ? stops[i - 1][0] : 74; return [[name, t, 0, { face: dx < from ? -1 : 1 }], [name, t, 0.72, { dx, z }, 'even'], [name, t, 0.36, { y: -high }, 'out'], [name, t, 0.3, { turn: dx < from ? 14 : -14 }], [name, t + 0.36, 0.36, { y: 0 }, 'fall'], [name, t + 0.4, 0.3, { turn: 0 }], ...puff((i % 3) + 1, t + 0.72, dx, z, 0.6)]; })];

export const beats = [
  // Those who feared the Lord talked with one another. He listened and heard, and a book was written about them.
  { verse: '39.3.16', lasts: 12, cues: [
    ['lamp', 0, 0.4, { up: 1 }], [NAMES.join(' '), 0.1, 0.4, { up: 1 }, 'smooth', 0.06], ['world', 0, 0, { night: 0.2 }], ['one-1', 1.2, 0, { pose: 'talks' }], ['one-3', 2.4, 0, { pose: 'talks' }], ['one-1', 2.8, 0, { pose: 'sits' }], ['roll', 2.6, 0, { up: 1 }], ['roll', 2.6, 1.2, { show: 1 }], ...LINES.map((name, i) => [name, 4 + i * 0.9, 0, { show: 1, wide: 0.1 }]), ...LINES.map((name, i) => [name, 4 + i * 0.9, 0.7, { wide: 1 }]), ['one-2', 4.4, 0, { pose: 'talks' }], ['one-3', 5, 0, { pose: 'sits' }], ['one-4', 6.2, 0, { pose: 'talks' }], ['one-2', 6.8, 0, { pose: 'sits' }], ['one-1', 8, 0, { pose: 'talks' }], ['one-4', 8.8, 0, { pose: 'sits' }], ['roll', 10.6, 1, { y: -400, show: 0 }],
  ] },
  // «The sun of righteousness shall rise with healing in its wings, and you shall go out leaping like calves from the stall.»
  { verse: '39.3.20', lasts: 13.4, cues: [
    [`lamp roll ${NAMES.join(' ')}`, 0, 0.5, { up: 0 }], ['sky', 0.4, 1.4, 'evening'], ['world', 0.4, 1.6, { night: 0 }], ['stall herder', 0.2, 0.4, { up: 1 }], ['sun', 0.6, 0, { up: 1 }], ['sun', 0.6, 3.2, { y: -560 }, 'out'], ['sun/wing-l sun/wing-r', 2, 0.6, { show: 1 }], ['sun/wing-l', 2, 2, { turn: 0 }, 'out'], ['sun/wing-r', 2, 2, { turn: 0 }, 'out'], ['sky', 1.9, 0.9, 'firstlight'], ['sky', 3.4, 1.4, 'blinding'], ['stall/door', 4.2, 0.9, { wide: 0.12 }], ['herder', 5, 0, { pose: 'stands' }], ['herder', 5, 0.6, { dx: -20, z: 0.5 }], ...leaps('calf-1', 5.2, [[0, 0.36, 60], [-90, 0.24, 80], [-20, 0.14, 70], [80, 0.2, 90], [130, 0.3, 60], [40, 0.24, 80], [-60, 0.2, 70], [-120, 0.3, 60]]), ...leaps('calf-2', 6, [[20, 0.3, 70], [110, 0.2, 90], [30, 0.12, 60], [-80, 0.18, 90], [-130, 0.32, 70], [-50, 0.34, 80], [20, 0.3, 60]]), ...leaps('calf-3', 6.9, [[40, 0.44, 50], [-40, 0.42, 90], [-130, 0.4, 60], [-60, 0.34, 90], [30, 0.36, 60], [110, 0.34, 80]]), ['herder', 7.4, 0, { pose: 'glad' }], ...thump(6, 1),
  ] },
  // «I will send you Elijah. He shall turn the hearts of the fathers to the children, and the hearts of the children to their fathers.»
  { verse: '39.3.24', lasts: 11.4, cues: [
    [`stall herder ${CALVES.join(' ')}`, 0, 0.4, { up: 0 }], ['sky', 0, 1, 'sunrise'], ['sun', 0, 0.8, { show: 0 }], ['father son mother daughter', 0.1, 0.4, { up: 1 }], ['elijah', 1.4, 0, { up: 1 }], ['elijah', 1.4, 5, { z: 1.7, dx: 30 }, 'even'], ['father', 4, 0, { pose: 'turns', face: 1 }], ['son', 4.8, 0, { face: -1 }], ['father', 5.4, 0, { pose: 'opens' }], ['son', 5.8, 0, { pose: 'runs' }], ['son', 5.8, 0.8, { dx: -6 }, 'even'], ['son', 6.6, 0, { pose: 'held' }], ['mother', 6.2, 0, { pose: 'opens' }], ['daughter', 6.6, 0, { pose: 'runs', face: -1 }], ['daughter', 6.6, 1.5, { dx: -72, z: 0.42 }, 'even'], ['elijah', 6.4, 0, { pose: 'stands' }], ['air', 6, 1.4, { birds: 0.7 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  if (beat === WRITTEN) of('roll').y += 4 * swing(time, 0.9);
  if (beat === SUN) { of('sun/rays').turn = time * 3; if (since > 4) { of('sun/wing-l').turn = 4 * swing(time, 1.3); of('sun/wing-r').turn = -4 * swing(time, 1.3); } }
  if (beat === TURNS && since < 6.4) of('elijah').y = -3 * Math.abs(swing(time, 3));
}
