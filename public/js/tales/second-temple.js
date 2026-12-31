// The second temple, Ezra 6, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is an old man on a stone. He wept when the house was begun, and he lives to see the door open.

import { DUST, puff, thump } from '../walk-kit.js';

const [RISES, FEAST] = [0, 1];
const HILL = { z: 0.74, y: -96 };
const COURSES = [['w2', 2.2], ['w3', 5], ['w4', 7], ['roof', 8.6], ['door', 9.6]];
const FOLK = { 'folk-1': ['man3', -104, 0.36], 'folk-2': ['woman2', -56, 0.42], 'folk-3': ['levite', 56, 0.42], 'folk-4': ['woman5', 104, 0.36], 'folk-5': ['girl2', -20, 0.46] };
const ALL = Object.keys(FOLK).join(' ');
const BRING = { 'bring-1': 'priest.hold+cup', 'bring-2': 'priest2.hold+bowl', 'bring-3': 'levite2.carry+jar' };

export const cast = {
  'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], mound: { is: 'temple-foundation/mound', behind: true, over: -6 }, house: { is: 'temple-dedication/house', behind: true, over: 0, lit: 'glow' }, stone: { is: 'temple-dedication/ashlar-1', over: 4, shadow: 60 }, old: { is: { sits: 'old2.chair', rises: 'old2.stand', glad: 'old2.raise' }, over: 6, shadow: 34 }, 'mason-1': { is: { lifts: 'man6.up+stone', stands: 'man6.stand' }, over: 5, shadow: 28 }, 'mason-2': { is: { lifts: 'farmer2.up+stone', stands: 'farmer2.stand' }, over: 5, shadow: 28 },
  governor: { is: { asks: 'persian2.point', writes: 'persian2.read+scroll', goes: 'persian2.walk' }, over: 8, shadow: 34 }, elder: { is: { answers: 'serubabel.talk', stands: 'serubabel.stand' }, over: 8, shadow: 32 }, ...Object.fromEntries(Object.entries(BRING).map(([name, is]) => [name, { is, limbs: false, over: 7, shadow: 30 }])), ...Object.fromEntries(Object.entries(FOLK).map(([name, [look]]) => [name, { is: { stands: `${look}.stand`, glad: `${look}.raise` }, over: 6, shadow: 28 }])), meal: { is: 'passover/meal', over: 8, shadow: 110 }, 'guest-1': { is: { waits: 'greek.stand', sits: 'greek.sit' }, over: 9, shadow: 30 }, 'guest-2': { is: { waits: 'egyptwoman.stand', sits: 'egyptwoman.sit' }, over: 9, shadow: 30 }, child: { is: { runs: 'child2.childrun', waves: 'child2.childup' }, over: 10, shadow: 20 },
};

export const first = {
  mound: { z: 0.76, y: 44 }, house: { dx: 0, ...HILL }, ...Object.fromEntries(['w2', 'w3', 'w4', 'roof', 'door', 'jachin', 'boaz', 'glow'].map((name) => [`house/${name}`, { show: 0 }])), stone: { dx: -112, z: 0.22, size: 0.8 }, old: { dx: -112, y: -14, z: 0.22 }, 'mason-1': { dx: -132, y: -96, z: 0.72 }, 'mason-2': { dx: 132, y: -96, z: 0.72, face: -1 }, governor: { dx: 330, z: 0.24, face: -1, pose: 'goes' }, elder: { dx: 18, z: 0.3 },
  ...Object.fromEntries(Object.keys(BRING).map((name, i) => [name, { dx: 330 + i * 56, z: 0.4, face: -1 }])), ...Object.fromEntries(Object.entries(FOLK).map(([name, [, dx, z]]) => [name, { dx, z }])), meal: { dx: 6, z: 0.2 }, 'guest-1': { dx: 330, z: 0.16, face: -1 }, 'guest-2': { dx: 390, z: 0.2, face: -1 }, child: { dx: 30, z: 0.12, pose: 'waves' }, world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // The elders went on building, and the work went well. They finished it.
  { verse: '15.6.14', lasts: 12, cues: [
    ['mound house', 0, 0.4, { up: 1 }], ['stone old', 0.2, 0.4, { up: 1 }], ['mason-1 mason-2', 0.3, 0.4, { up: 1 }], ['house/w1', 0, 0, { show: 1 }], ...COURSES.flatMap(([name, at]) => [[`house/${name}`, at, 0, { y: -120, show: 0 }], [`house/${name}`, at, 0.7, { y: 0, show: 1 }], ...thump(at + 0.6, 2), ['mason-1 mason-2', at - 0.5, 0, { pose: 'lifts' }], ['mason-1 mason-2', at + 0.5, 0, { pose: 'stands' }]]), ...puff(1, 2.8, -110, 0.6, 0.8), ...puff(2, 5.6, 110, 0.6, 0.8),
    // «Who told you that you could build this house?» They do not stop to answer.
    ['elder', 2.6, 0.4, { up: 1 }], ['governor', 2.6, 0, { up: 1 }], ['governor', 2.6, 1, { dx: 92 }, 'even'], ['governor', 3.6, 0, { pose: 'asks' }], ['elder', 4.4, 0, { pose: 'answers' }], ['governor', 5.2, 0, { pose: 'writes' }], ['governor', 6.8, 0, { pose: 'goes', face: 1 }], ['governor', 6.8, 1.2, { dx: 340 }, 'even'], ['governor', 8, 0, { up: 0 }], ['elder', 7, 0, { pose: 'stands' }], ['elder', 9, 0.4, { up: 0 }], ['sky', 3.4, 0.8, 'dusk'], ['sky', 4.8, 0.8, 'day'], ['sky', 7.4, 0.8, 'dusk'], ['sky', 8.8, 0.8, 'day'],
  ] },
  // They celebrated the dedication of this house of God with joy, and with them everyone who had joined them.
  { verse: '15.6.16', lasts: 15, cues: [
    ['mason-1 mason-2', 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'gold'], [Object.keys(BRING).join(' '), 0.2, 0, { up: 1 }], ...Object.keys(BRING).flatMap((name, i) => [[name, 0.4 + i * 0.5, 2.2, { dx: 0 }, 'even'], [name, 2.6 + i * 0.5, 1.2, { y: -96, z: 0.72 }, 'even'], [name, 3.7 + i * 0.5, 0.3, { show: 0 }]]), ['house/door', 2.2, 0.6, { show: 0 }], ['house/glow', 2.2, 0.8, { show: 1 }], ['old', 3, 0, { pose: 'rises' }], ['old', 3, 0, { y: 0, dx: -96 }], [ALL, 5, 0.4, { up: 1 }, 'pop', 0.1], ['old', 5.4, 0, { pose: 'glad' }], [ALL, 5.8, 0, { pose: 'glad', jumps: 6 }],
    ['meal', 7.6, 0.4, { up: 1 }, 'pop'], [ALL, 7.6, 0, { jumps: 0, pose: 'stands' }], ['guest-1 guest-2', 7.8, 0, { up: 1 }], ['guest-1', 7.8, 1.2, { dx: 150 }, 'even'], ['guest-2', 7.8, 1.4, { dx: 196 }, 'even'], ['child', 8.8, 0.3, { up: 1 }, 'pop'], ['child', 9.6, 0, { pose: 'runs' }], ['child', 9.6, 0.7, { dx: 104 }, 'even'], ['child', 10.4, 0, { pose: 'waves' }], ['guest-1', 10.8, 1, { dx: 62, z: 0.12 }, 'even'], ['guest-2', 10.9, 1.1, { dx: 122, z: 0.14 }, 'even'], ['guest-1 guest-2', 12, 0, { pose: 'sits' }], [ALL, 12.4, 0, { pose: 'glad' }, 'smooth', 0.1],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === FEAST) of('house/glow').size = 1 + 0.05 * swing(time, 1.8);
  if (beat === RISES) of('old').turn = 1.5 * swing(time, 1.1);
}
