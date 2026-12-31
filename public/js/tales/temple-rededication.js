// The temple is given back, 164 BC, as it is told at its stop on the walk (docs/claude/vandring.md). John 10:22 knows the feast.
// What goes through it is a lampstand. It lies in the dark behind an image, and one small jar is enough for it.

import { DUST, puff, thump } from '../walk-kit.js';

const [DARK, EIGHT] = [0, 1];
const MEN = { 'man-1': ['judas-makkabeus', -86, 0.26], 'man-2': ['soldier3', -128, 0.34], 'man-3': ['farmer', 104, 0.3] };
const NAMES = Object.keys(MEN);
const LAMPS = [4, 3, 5, 2, 6, 1, 7].map((n) => `light-${n}`);
const NIGHTS = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `eight/n${n}`);
const FOLK = { 'one-1': ['woman2', -140, 0.18], 'one-2': ['levite', 138, 0.2], 'one-3': ['girl', -92, 0.1], 'one-4': ['old2', 94, 0.1] };

export const cast = {
  'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], 'dust-3': DUST['dust-3'], ruin: { is: 'josiah-reform/ruin', behind: true, over: -4, sharp: 0.8, travels: 40 }, image: { over: 1, sharp: 1.1, shadow: 90 }, wild: { behind: true, over: 3 }, 'wild-2': { like: 'wild', behind: true, over: 3 }, candle: { is: 'haggai-zechariah/candle', over: 2, sharp: 1.1 }, ...Object.fromEntries(LAMPS.map((name) => [name, { is: `haggai-zechariah/${name}`, over: 4, lit: true }])),
  ...Object.fromEntries(NAMES.map((name) => { const [look] = MEN[name]; return [name, { is: { comes: `${look}.walk+torch`, sees: `${look}.weep`, pulls: `${look}.pull`, stands: `${look}.stand`, finds: `${look}.up` }, over: 6, shadow: 32, lit: true }]; })), jar: { over: 9, sharp: 1.4 }, eight: { over: 8, lit: true, sharp: 1.2 }, ...Object.fromEntries(Object.entries(FOLK).map(([name, [look]]) => [name, { is: look === 'girl' ? { stands: 'girl.child', glad: 'girl.childup+palm' } : { stands: `${look}.back`, glad: `${look}.raise+palm` }, over: 7, shadow: 28 }])),
};

export const first = {
  ruin: { z: 0.9 }, 'ruin/gold': { show: 0 }, image: { dx: 14, z: 0.6, size: 1.05 }, wild: { dx: 30, z: 0.56 }, 'wild-2': { dx: -70, z: 0.34, size: 1.1 }, candle: { dx: 96, y: -10, z: 0.42, size: 0.9, turn: 74 }, ...Object.fromEntries(LAMPS.map((name) => { const n = Number(name.slice(6)); return [name, { dx: (n - 4) * 28 * 1.1, y: -184 * 1.1, z: 0.5, size: 1.1, show: 0 }]; })), ...Object.fromEntries(NAMES.map((name, i) => [name, { dx: [-330, -380, 330][i], z: MEN[name][2], face: i === 2 ? -1 : 1, pose: 'comes' }])), jar: { dx: -40, y: 0, z: 0.2, show: 0 }, eight: { dx: 0, y: -4, z: 0.14, size: 0.84, show: 0 }, ...Object.fromEntries(NIGHTS.map((name) => [name, { show: 0 }])), ...Object.fromEntries(Object.entries(FOLK).map(([name, [, dx, z]]) => [name, { dx, z }])), world: { far: 0 }, sky: { is: 'night' },
};

export const beats = [
  // They found the holy place empty and overgrown, and an image where none should be.
  { lasts: 14, cues: [
    ['ruin image', 0, 0.4, { up: 1 }], ['wild wild-2 candle', 0.1, 0.4, { up: 1 }], ['world', 0, 0, { night: 0.3 }], [NAMES.join(' '), 1, 0, { up: 1 }], ...NAMES.map((name, i) => [name, 1 + i * 0.3, 1.8, { dx: MEN[name][1] }, 'even']), [NAMES.join(' '), 3.6, 0, { pose: 'sees' }, 'smooth', 0.2], [NAMES.join(' '), 5.4, 0, { pose: 'pulls' }], ['image', 5.6, 0.3, { turn: 4 }], ['image', 5.9, 0.3, { turn: 0 }], ['image', 6.3, 0.9, { turn: 94 }, 'fall'], ...thump(7.1, 8), ...puff(1, 7.1, 60, 0.5, 2), ...puff(2, 7.1, 140, 0.5, 2.2), ...puff(3, 7.2, 0, 0.48, 1.6), ['image', 7.6, 0.6, { show: 0 }], ['world', 7.2, 2, { night: 0.12 }], [NAMES.join(' '), 8, 0, { pose: 'stands' }], ['wild', 8.2, 1.4, { dx: -760, show: 0 }], ['wild-2', 8.6, 1.4, { dx: 760, show: 0 }], ['ruin/holes', 9.4, 2, { show: 0 }], ['ruin/gold', 11, 1.6, { show: 1 }], ['candle', 10.4, 1.2, { turn: 0, dx: 0, y: 0, z: 0.5, size: 1.1 }],
  ] },
  // One small jar of oil had still its seal. They lit the lamps, and sang for eight days.
  { lasts: 16, cues: [
    ['man-2 man-3', 0, 0.5, { up: 0 }], ['man-1', 0, 0.8, { dx: -72, z: 0.24 }], ['jar', 0.8, 0, { up: 1 }], ['jar', 0.8, 0.4, { show: 1 }], ['man-1', 1.4, 0, { pose: 'finds' }], ['jar', 1.4, 0.5, { y: -138, dx: -46 }, 'out'], ['jar', 3, 0.9, { dx: -4, y: -322, z: 0.48, size: 0.9 }], ['jar', 4, 0.4, { turn: 100 }], ['man-1', 4.2, 0, { pose: 'stands' }], [LAMPS.join(' '), 0, 0, { up: 1 }], ...LAMPS.map((name, i) => [name, 4.6 + i * 0.24, 0.4, { show: 1 }]), ['jar', 5, 0.4, { show: 0 }], ['world', 4.6, 1.4, { night: 0.3 }], ['candle', 0, 0, { up: 1 }], ['eight', 6.4, 0, { up: 1 }], ['eight', 6.4, 0.5, { show: 1 }], ...NIGHTS.map((name, i) => [name, 6.8 + i * 0.7, 0.3, { show: 1 }]), ...[0, 1, 2, 3, 4, 5].flatMap((i) => [['world', 7 + i * 0.95, 0.44, { night: 0.02 }], ['world', 7.48 + i * 0.95, 0.44, { night: 0.3 }]]), [Object.keys(FOLK).join(' '), 7, 0.4, { up: 1 }, 'smooth', 0.5], [Object.keys(FOLK).join(' '), 12.6, 0, { pose: 'glad', jumps: 7 }, 'smooth', 0.1], ['man-1', 12.6, 0, { pose: 'finds' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === DARK) of('image').y = 0.6 * swing(time, 1);
  if (beat === EIGHT) { for (const [i, name] of LAMPS.entries()) of(`${name}/flame`).wide = 1 + 0.12 * swing(time, 6, i); for (const [i, name] of NIGHTS.entries()) of(name).wide = 1 + 0.08 * swing(time, 5, i); }
}
