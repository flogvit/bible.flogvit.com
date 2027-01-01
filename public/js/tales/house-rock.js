// The house on the rock and the house on the sand, Matthew 7,24–27 and Luke 6,47–49 (docs/claude/vandring.md). One is
// finished long before the other, and they look alike.
import { comes, each, goes, hops, lent, row, swing, thump } from '../walk-kit.js';

const [ROCK, SAND, STORM, FALLS, AFTER] = [0, 1, 2, 3, 4];
const PLANKS = row('plank', 5);

export const beside = { story: 'husene-paa-klippen-og-paa-sand', verse: '40.7.25 42.6.48', sky: 'morning', land: 'hills' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 1, sharp: 0.5 }), fjell: { behind: true, over: 3, shadow: 120 }, sand: { behind: true, over: 3 }, 'house-a': { behind: true, over: 4 }, 'house-b': { behind: true, over: 4 }, flom: { behind: true, over: 7, travels: 100, sharp: 0.7 }, 'flom-2': { like: 'flom', behind: true, over: 12, sharp: 0.7 }, ...each(PLANKS, (i) => (i ? { like: 'plank-1', over: 11 } : { over: 11 })),
  wise: { is: { digs: 'man3.strike+hammer', carries: 'man3.pull', stands: 'man3.stand', looks: 'man3.heart', glad: 'man3.raise' }, over: 8, shadow: 30 }, foolish: { is: { builds: 'man8.reach', rests: 'man8.sitback', stands: 'man8.stand', points: 'man8.point', runs: 'man8.run', weeps: 'man8.weep', glad: 'man8.raise' }, over: 8, shadow: 30 }, lit: { is: 'jesus-birth/glow', over: 5, lit: true, sharp: 0.5 },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, fjell: { dx: -84, z: 0.32, size: 0.72 }, sand: { dx: 92, z: 0.3, size: 0.64 }, 'house-a': { dx: -80, y: -64, z: 0.315, size: 1, show: 0 }, 'house-b': { dx: 92, y: -12, z: 0.295, size: 0.94, show: 0 }, flom: { y: 130, z: 0.25 }, 'flom-2': { y: 160, z: 0.1, dx: 60 }, ...each(PLANKS, (i) => ({ dx: 50 + i * 22, y: -20, z: 0.2, size: 0.9, show: 0 })), wise: { dx: -126, z: 0.16 }, foolish: { dx: 26, z: 0.14 }, lit: { dx: -82, y: -110, z: 0.33, size: 0.3, show: 0 }, world: { far: 0 }, sky: { is: 'morning' },
};

const walls = ['left', 'right', 'roof'];
const rises = (house, at, gap) => walls.flatMap((part, i) => [[`${house}/${part}`, at + i * gap, 0.4, { show: 1, y: 0 }, 'pop'], ...thump(at + i * gap + 0.2, 2)]);

export const beats = [
  // «… is like a wise man who built his house on the rock.»
  { verse: '40.7.24 42.6.48', lasts: 12, cues: [
    ['ridge groves track', 0, 0.5, { up: 1 }], ['fjell sand', 0.3, 0.4, { up: 1 }], ['wise foolish', 0.6, 0.4, { up: 1 }, 'pop', 0.2], ['wise', 1, 0, { pose: 'digs' }], ['house-a house-b', 0.1, 0, { up: 1, show: 1 }], ...['house-a', 'house-b'].flatMap((house) => walls.map((part) => [`${house}/${part}`, 0.1, 0, { show: 0, y: -40 }])),
    ['foolish', 1.4, 0, { pose: 'builds', face: 1 }], ...rises('house-b', 2, 0.9), ['foolish', 4.8, 0, { pose: 'glad' }], ['foolish', 6.2, 0, { pose: 'rests' }], ...[1.4, 2.4, 3.4, 4.4].flatMap((at) => thump(at, 1.6)), ['wise', 5.6, 0, { pose: 'carries', face: 1 }], ...rises('house-a', 6.4, 1.5), ['wise', 10.6, 0, { pose: 'stands' }], ['sky', 2, 8, 'noon'],
  ] },
  // The foolish one built his on the sand. And they are alike.
  { verse: '40.7.26 42.6.49', lasts: 6, cues: [['foolish', 0.4, 0, { pose: 'points', face: -1 }], ['wise', 1.4, 0, { pose: 'looks' }], ['foolish', 2.6, 0, { pose: 'rests', face: 1 }], ['sky', 2, 3, 'storm'], ['foolish', 4.6, 0, { pose: 'stands' }]] },
  // «The rain fell, the rivers rose, the winds blew and beat against that house. And it did not fall.»
  { verse: '40.7.25 42.6.48', lasts: 11, cues: [
    ['air', 0, 1, { rain: 1 }], ['world', 0, 2, { night: 0.3 }], ['wise', 0.6, 0.4, { show: 0 }], ['foolish', 0.9, 0, { pose: 'runs', face: 1 }], ['foolish', 0.9, 0.7, { dx: 88, y: -8, z: 0.28 }, 'even'], ['foolish', 1.6, 0.3, { show: 0 }], ['flom flom-2', 1, 0, { up: 1 }], ['flom', 1.2, 5, { y: 2 }, 'smooth'], ['flom-2', 1.8, 5, { y: 20 }, 'smooth'], ...[3, 5, 7].flatMap((at) => [['sky', at, 0.5, 'deep'], ['sky', at + 0.6, 0.8, 'storm'], ['house-a', at, 0.2, { turn: 1.4 }], ['house-a', at + 0.2, 0.5, { turn: 0 }, 'ring'], ['house-b', at, 0.2, { turn: 4 }], ['house-b', at + 0.2, 0.5, { turn: 1 }, 'ring'], ...thump(at, 4)]), ['lit', 7, 0, { up: 1 }], ['lit', 7, 1.4, { show: 0.85, size: 0.56 }],
  ] },
  // «And it fell, and great was its fall.»
  { verse: '40.7.27 42.6.49', lasts: 9, cues: [
    ['house-b', 0.4, 0.6, { turn: 9 }], ['house-b', 1.2, 0.4, { turn: -5 }], ['house-b', 1.8, 0.3, { turn: 7 }], ['house-b/left', 2.1, 0.7, { turn: -74, x: -40, y: 20 }, 'fall'], ['house-b/right', 2.2, 0.7, { turn: 66, x: 34, y: 24 }, 'fall'], ['house-b/roof', 2.1, 0.8, { y: 96, turn: 14 }, 'fall'], ...thump(2.8, 9), [PLANKS.join(' '), 2.7, 0, { up: 1 }], ...PLANKS.flatMap((name, i) => [[name, 2.7, 0.2, { show: 1 }], [name, 2.7, 0.5, { y: -80 - i * 12, turn: 120 * (i % 2 ? 1 : -1) }, 'out'], [name, 3.2, 0.6, { y: 0, turn: 200 * (i % 2 ? 1 : -1) }, 'fall'], [name, 3.8, 4.6, { dx: 190 + i * 24, x: 80 }, 'even']]), ['house-b', 3.4, 1.4, { y: 50, show: 0 }, 'smooth'], ['sky', 3.4, 0.5, 'deep'], ['sky', 4.1, 1, 'storm'],
  ] },
  // And the other one stands there.
  { verse: '40.7.25 42.6.48', lasts: 9, cues: [
    ['air', 0, 2, { rain: 0 }], ['world', 0, 2.4, { night: 0 }], ['sky', 0.4, 3, 'sunrise'], ['flom', 0.6, 4, { y: 130 }], ['flom-2', 0.4, 4, { y: 160 }], ['flom flom-2', 4.8, 0, { up: 0 }], ['wise', 2.4, 0, { pose: 'stands', dx: -130 }], ['wise', 2.4, 0.4, { show: 1 }], ['foolish', 3, 0, { dx: 66, y: 0, z: 0.18, pose: 'weeps' }], ['foolish', 3, 0.5, { show: 1 }], ['wise', 4.6, 0, { pose: 'looks', face: 1 }], ['foolish', 6.4, 0, { pose: 'stands', face: -1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === ROCK && since > 1 && since < 5.6) of('wise').turn = 7 * swing(time, 6);
  of('flom').dx += 14 * swing(time, 1.3); of('flom-2').dx += 18 * swing(time, 1.1, 1); of('flom').y += 3 * swing(time, 2.1); of('flom-2').y += 4 * swing(time, 1.9, 2);
  if (beat === FALLS) for (const [i, name] of PLANKS.entries()) of(name).y += 4 * swing(time, 2.2, i);
  of('lit').size *= 1 + 0.04 * swing(time, 2.2);
}
