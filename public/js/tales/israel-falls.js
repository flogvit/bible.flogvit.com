// The northern kingdom falls, 2 Kings 17, as it is told at its stop on the walk (docs/claude/vandring.md).
// Three years of fires round the city. Then a long line, and a door that no one shuts.

import { thump } from '../walk-kit.js';

const [SIEGE, AWAY] = [0, 1];

export const cast = {
  samaria: { behind: true, over: 0, lit: 'lights', sharp: 0.8 }, siege: { over: 3, lit: true, sharp: 0.8 }, 'siege-2': { like: 'siege', over: 4, lit: true, sharp: 0.8 }, exiles: { over: 6, sharp: 1.1 }, guard: { is: 'assyrian.walk+spear', limbs: false, over: 8, shadow: 34 }, 'guard-2': { like: 'guard', over: 8 }, left: { behind: true, over: 12, sharp: 0.8, travels: 30 }, cooking: { over: 16 }, doll: { over: 17, sharp: 1.3 },
};

export const first = {
  samaria: { z: 0.9 }, 'samaria/gap': { show: 0 }, siege: { z: 0.5 }, 'siege-2': { dx: 40, z: 0.24, face: -1 }, exiles: { dx: 760, z: 0.42 }, guard: { dx: 190, z: 0.26, size: 1.08 }, 'guard-2': { dx: -260, z: 0.3, size: 1.08 }, left: { z: 0.4 }, cooking: { dx: -84, z: 0.26, size: 1.1 }, doll: { dx: 62, y: 0, z: 0.16, size: 1, turn: 82 }, world: { far: 0 }, sky: { is: 'evening' },
};

export const beats = [
  // The king of Assyria marched on Samaria, and besieged it for three years.
  { verse: '12.17.5', lasts: 10, cues: [
    ['samaria', 0, 0.5, { up: 1 }], ['siege', 0.6, 0.5, { up: 1 }], ['siege-2', 1.2, 0.5, { up: 1 }], ['world', 0, 0, { night: 0.2 }], ['sky', 1.4, 0.7, 'starry'], ['world', 1.4, 0.7, { night: 0.34 }], ['sky', 2.6, 0.7, 'day'], ['world', 2.6, 0.7, { night: 0 }], ['sky', 3.8, 0.7, 'starry'], ['world', 3.8, 0.7, { night: 0.34 }], ['sky', 5, 0.7, 'gold'], ['world', 5, 0.7, { night: 0 }], ['sky', 6.2, 0.7, 'starry'], ['world', 6.2, 0.7, { night: 0.4 }], ['samaria/lights', 2, 5, { show: 0.2 }], ...thump(8, 7), ['samaria/gap', 8, 0.2, { show: 1 }], ['samaria/lights', 8, 0.3, { show: 0 }], ['sky', 8.6, 1, 'red'],
  ] },
  // He took Samaria, and carried Israel away to Assyria.
  { verse: '12.17.6', lasts: 15, cues: [
    ['siege siege-2', 0, 0.6, { show: 0 }], ['world', 0, 1, { night: 0.24 }], ['exiles', 0, 0, { up: 1 }], ['exiles', 0, 9, { dx: -480 }, 'even'], ['guard', 0.6, 0, { up: 1, face: -1 }], ['guard', 0.6, 7, { dx: -330 }, 'even'], ['guard-2', 3.4, 0, { up: 1, dx: 260, face: -1 }], ['guard-2', 3.4, 5.6, { dx: -300 }, 'even'], ['sky', 5, 1.6, 'dusk'],
    ['left', 8.4, 0, { up: 1, show: 0 }], ['left', 8.4, 1, { show: 1 }], ['samaria exiles guard guard-2', 9.4, 0, { up: 0 }], ['cooking', 8.6, 0, { up: 1, show: 0 }], ['cooking', 8.6, 0.9, { show: 1 }], ['doll', 8.6, 0, { up: 1, show: 0 }], ['doll', 8.6, 0.9, { show: 1 }], ['cooking/steam', 11, 2.6, { show: 0 }], ...thump(10.9, 2), ...thump(12.9, 2), ['world', 11, 3, { night: 0.44 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  if (beat === SIEGE) { of('siege').size = 1 + 0.004 * swing(time, 6); of('siege-2').size = 1 + 0.004 * swing(time, 6, 2); }
  if (beat === AWAY) {
    of('exiles/odd').y = -4 * Math.abs(swing(time, 3.4)); of('exiles/even').y = -4 * Math.abs(swing(time, 3.4, 1.57));
    // The door goes to and fro. It strikes the frame at 10.9 and at 12.9.
    if (since > 8.4) of('left/door').wide = 0.56 + 0.42 * Math.cos((since - 10.9) * Math.PI);
    if (since > 8.4) of('cooking/steam').y = -4 * Math.abs(swing(time, 1.2));
  }
}
