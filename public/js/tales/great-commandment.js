// The greatest commandment, Mark 12 and Matthew 22, as it is told at its stop on the walk through Holy Week (docs/claude/vandring.md).
// What goes through it is the rolls. He has more of them than he can carry, and at the end they all hang on two.

import { acts, comes, each, row, swing } from '../walk-kit.js';

export const beside = { story: 'det-storste-budet', verse: '41.12.31 40.22.39', sky: 'noon', land: 'court' };
export const clears = true;

const [GOD, NEIGHBOUR, HANG] = [1, 2, 3];
const ROLLS = row('roll', 9);
/** How far it lies to the side in the pile, and where it hangs at last: on the upper one, or on the lower. */
const LIES = [0, -5, 4, -2, 6, -6, 2, -3, 5];
const HANGS = [[-136, 0], [-68, 0], [0, 0], [68, 0], [136, 0], [-102, 1], [-34, 1], [34, 1], [102, 1]];
/** All of him: his heart, his soul, his mind and his strength. */
const SPARKS = { 'spark-1': [-46, -98], 'spark-2': [-46, -122], 'spark-3': [-46, -150], 'spark-4': [-70, -74] };

export const cast = {
  porch: { is: 'herod-king/porch', behind: true, over: 0 }, 'roll-1': { over: 3, sharp: 1.1 }, ...each(ROLLS.slice(1), () => ({ like: 'roll-1', limbs: true, over: 3, sharp: 1.1 })), 'cord-1': { over: 2, lit: true }, 'cord-2': { like: 'cord-1', over: 2, lit: true }, door: { behind: true, over: 3, lit: true },
  'spark-1': { over: 14, lit: true }, ...each(['spark-2', 'spark-3', 'spark-4'], () => ({ like: 'spark-1', limbs: true, over: 14, lit: true })), 'spark-5': { like: 'spark-1', limbs: true, over: 14, lit: true },
  jesus: acts('jesus', 'stands points=backpoint one=one reaches', { over: 7, lit: true, sharp: 1.3 }), scribe: acts('scribe', 'walks=carry+scroll holds=hold+openscroll speaks=one stands cheers wonders lays=reach+coat bends', { over: 8, sharp: 1.2 }), poor: acts('beggar', 'slumps sits stands=hold+coat cheers', { over: 7 }),
};

export const first = {
  porch: { z: 0.9, size: 1.4 }, ...each(ROLLS, (i) => ({ dx: -116 + LIES[i], y: -3 - i * 14, z: 0.36, tall: 0.1, size: 1.14 })), 'cord-1': { dx: 0, y: -516, z: 0.58, show: 0, wide: 0.1 }, 'cord-2': { dx: 0, y: -350, z: 0.58, show: 0, wide: 0.1 }, door: { dx: 44, z: 0.84, size: 1.1, show: 0, wide: 0.1 },
  ...Object.fromEntries(Object.entries(SPARKS).map(([name, [dx, y]]) => [name, { dx, y, z: 0.24, size: 0.2, show: 0 }])), 'spark-5': { dx: 60, y: -62, z: 0.14, size: 0.2, show: 0 }, jesus: { dx: 30, z: 0.36, face: -1, pose: 'stands' }, scribe: { dx: -280, z: 0.28, pose: 'walks' }, poor: { dx: 100, z: 0.16, face: -1, pose: 'slumps' }, world: { far: 0 }, sky: { is: 'noon' },
};

export const beats = [
  // One of the scribes came to him. «Which commandment is the first of them all?»
  { verse: '41.12.28 40.22.35-36', lasts: 9.4, cues: [
    ['porch', 0, 0.4, { up: 1 }], ['jesus poor', 0.2, 0.4, { up: 1 }, 'smooth', 0.1], ...comes('scribe', 0.5, 2, -46, 'holds'), [ROLLS.join(' '), 2.4, 0.3, { up: 1 }, 'pop', 0.24], ['scribe', 2.6, 0, { face: -1 }], ['scribe', 5, 0, { face: 1 }], ['scribe', 5.6, 0, { pose: 'speaks' }], ['jesus', 7, 0, { pose: 'one' }],
  ] },
  // «You shall love the Lord your God with all your heart and all your soul, with all your mind and all your strength.»
  { verse: '41.12.29-30 40.22.37-38', lasts: 11, cues: [
    ['world', 0, 0, { at: 'scribe', up: 90 }], ['world', 0.4, 1.8, { zoom: 1.26, night: 0.24 }], ['scribe', 0.6, 0, { pose: 'stands' }], ['jesus', 2, 0, { pose: 'points' }],
    ...Object.keys(SPARKS).flatMap((name, i) => [[name, 1.8 + i * 1.5, 0, { up: 1 }], [name, 1.8 + i * 1.5, 0.5, { show: 1, size: 1 }, 'pop']]), ['scribe', 6.4, 0, { pose: 'cheers' }], ['spark-4', 6.9, 0.2, { dx: -78, y: -168 }], ['world', 8.6, 1.6, { zoom: 1 }], ['jesus', 8.8, 0, { pose: 'stands' }],
  ] },
  // «The second is this: You shall love your neighbour as yourself.»
  { verse: '41.12.31 40.22.39', lasts: 11.8, cues: [
    ['world', 0.2, 1.4, { night: 0.1 }], ['jesus', 0.4, 0, { pose: 'points', face: 1 }], ['scribe', 0.8, 0, { pose: 'stands', face: 1 }], ['spark-4', 0.8, 0.4, { dx: -46, y: -74 }], ['scribe', 2, 0, { pose: 'gives' }], ['scribe', 2, 0, { pose: 'stands' }],
    ['scribe', 2.4, 0, { pose: 'lays' }], ['scribe', 2.4, 1.7, { dx: 50, z: 0.2 }, 'even'], ...Object.entries(SPARKS).map(([name, [dx, y]]) => [name, 2.4, 1.7, { dx: dx + 96, y, z: 0.17 }, 'even']), ['jesus', 2.6, 1.2, { dx: -40, z: 0.5 }], ['poor', 4.4, 0, { pose: 'sits' }], ['scribe', 5, 0, { pose: 'bends' }], ['spark-5', 5.4, 0, { up: 1, dx: 64, y: -92 }], ['spark-5', 5.4, 0.3, { show: 1, size: 0.8 }], ['spark-5', 5.6, 0.7, { dx: 98, y: -76 }], ['spark-5', 6.3, 0.5, { size: 1.1 }, 'pop'], ['poor', 6.6, 0, { pose: 'stands' }], ['spark-5', 6.6, 0.4, { y: -100 }], ['scribe', 6.8, 0, { pose: 'stands' }], ['jesus', 5.6, 0, { pose: 'stands' }], ['poor', 8, 0, { pose: 'cheers' }], ['scribe', 9, 0, { pose: 'wonders' }], ['poor', 10.4, 0, { pose: 'stands' }],
  ] },
  // «On these two commandments hang all the law and the prophets.» And Jesus said to him: «You are not far from the kingdom of God.»
  { verse: '41.12.34 40.22.40', lasts: 13, cues: [
    ['spark-1 spark-2 spark-3 spark-4 spark-5', 0.4, 0.8, { show: 0 }, 'smooth', 0.06], ['cord-1', 0.6, 0, { up: 1 }], ['cord-1', 0.6, 0.3, { show: 1 }], ['cord-1', 0.6, 1.2, { wide: 1 }, 'out'], ['cord-2', 1.4, 0, { up: 1 }], ['cord-2', 1.4, 0.3, { show: 1 }], ['cord-2', 1.4, 1.2, { wide: 1 }, 'out'], ['world', 0.6, 2, { night: 0.2 }], ['jesus', 1, 0.8, { dx: -66, z: 0.4 }], ['scribe', 1.2, 0, { pose: 'stands', face: -1 }], ['scribe', 1.2, 0.9, { dx: 4, z: 0.24 }], ['poor', 1.2, 0.9, { dx: 92 }],
    ...ROLLS.flatMap((name, i) => [[name, 2.4 + i * 0.3, 1.3, { dx: HANGS[i][0], y: (HANGS[i][1] ? -348 : -514) + 12 - Math.abs(HANGS[i][0]) * 0.05, z: 0.57 }], [name, 3.5 + i * 0.3, 0.8, { tall: 1 }, 'pop']]), ['scribe', 4.6, 0, { pose: 'cheers' }], ['poor', 5, 0, { pose: 'cheers' }], ['door', 7.4, 0, { up: 1 }], ['door', 7.4, 0.3, { show: 1 }], ['door', 7.4, 1.4, { wide: 1 }], ['jesus', 7.6, 0, { pose: 'reaches', face: 1 }], ['scribe', 8.6, 0, { pose: 'stands', face: 1 }], ['scribe', 9.6, 0, { pose: 'wonders' }], ['poor', 8.8, 0, { pose: 'stands', face: 1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  for (const [i, name] of ['spark-1', 'spark-2', 'spark-3', 'spark-4', 'spark-5'].entries()) of(`${name}/glow`).size = 1 + 0.12 * swing(time, 2.4, i);
  if (beat === HANG) for (const [i, name] of ROLLS.entries()) if (since > 3.6 + i * 0.3) of(name).turn = 2.6 * swing(time, 1.3, i * 0.7);
  if (beat === GOD) of('scribe').turn += 0.6 * swing(time, 1.4);
  if (beat === NEIGHBOUR && since > 8) of('poor').turn += 2 * swing(time, 3);
}
