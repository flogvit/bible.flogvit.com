// «Not one stone will be left on another», Mark 13, as it is told at its stop on the walk through Holy Week (docs/claude/vandring.md).
// What goes through it is how large the stones are. They reach over the picture, and then the wind has the place.

import { acts, DUST, puff, says, swing } from '../walk-kit.js';

export const beside = { story: 'jesu-tale-om-de-siste-tider', verse: '41.13.2 40.24.2 42.21.6', sky: 'gold', land: 'olives' };
export const clears = true;

const [GREAT, FALLS, WHEN] = [0, 1, 2];
/** The four who ask him alone: who, where they stand at the wall, and where they sit on the hill. */
const FOUR = { peter: ['peter', -96, 0.2, -112, 0.14], andrew: ['andreas', -40, 0.34, -66, 0.26], james: ['jakob-sebedeus', 58, 0.3, 62, 0.24], john: ['johannes-apostel', 108, 0.18, 112, 0.14] };
const NAMES = Object.keys(FOUR);
/** The stones of it from the top down, as they fall. */
const STONES = Array.from({ length: 25 }, (_, i) => 25 - i);
/** How high each of them lay, and where it lies when it has fallen. */
const high = (n) => (n <= 5 ? 18 : n <= 13 ? (n % 2 ? 129 : 67) : n <= 16 ? 174 : n <= 20 ? 208 : 240);
const fallen = (n) => [((n * 61) % 90) - 45, high(n) - 6 - ((n * 7) % 5) * 9];

export const cast = {
  wall: { behind: true, over: 1, sharp: 0.7 }, shrine: { behind: true, over: 2 }, 'left-1': { over: 4 }, bird: { is: 'day-5/bird-1', over: 6 }, temple: { is: 'herod-king/temple', behind: true, over: 0 }, city: { is: 'resurrection/town', behind: true, over: 1, sharp: 0.6, lit: 't1 t2l t2r t3l t3r' }, 'olive-1': { is: 'resurrection/olive-1', behind: true, over: 2 }, 'olive-2': { like: 'olive-1', limbs: true, behind: true, over: 2 }, lamp: { is: 'resurrection/lamp', over: 11, lit: true }, glow: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 },
  asks: { says: '#sun&#moon', over: 17 }, jesus: acts('jesus', 'walks stands speaks tells sits', { over: 7, lit: true, sharp: 1.3 }), ...Object.fromEntries(NAMES.map((name) => [name, acts(FOUR[name][0], 'walks stands reaches cheers one=one wonders grieves turns sits tells', { over: 8 })])), ...DUST,
};

export const first = {
  wall: { z: 0.66, size: 1.15 }, shrine: { dx: 0, y: -6, z: 0.66, size: 1.5 }, 'left-1': { dx: 30, z: 0.26, size: 1.2 }, 'left-1/grass': { tall: 0, show: 0 }, bird: { dx: -200, y: -380, z: 0.42, size: 0.42 }, temple: { dx: 60, y: 60, z: 2, size: 1.15 }, 'temple/glow': { show: 0 }, city: { dx: -40, y: 70, z: 1.5 }, 'olive-1': { x: -186, z: 0.6, size: 1.5 }, 'olive-2': { x: 200, z: 0.5, size: 1.6, face: -1 }, lamp: { dx: 4, z: 0.1, size: 0.9, show: 0 }, glow: { dx: 4, y: -30, z: 0.3, size: 0.6, show: 0 },
  asks: { dx: -92, y: -126, z: 0.13 }, jesus: { dx: 270, z: 0.3, face: -1, pose: 'walks' }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: FOUR[name][1] + 300, z: FOUR[name][2], face: -1, pose: 'walks' }])), world: { far: 0 }, sky: { is: 'gold' },
};

export const beats = [
  // On the way out of the temple one of his disciples said: «Teacher, look what stones, and what buildings!»
  { verse: '41.13.1 40.24.1 42.21.5', lasts: 10.4, cues: [
    ['wall', 0, 0.5, { up: 1 }], ['world', 0, 0, { zoom: 1.3, at: 'andrew', up: 90 }], ['jesus', 0.4, 0, { up: 1 }], ['jesus', 0.4, 2.6, { dx: 6 }, 'even'], ...NAMES.flatMap((name, i) => [[name, 0.5 + i * 0.25, 0, { up: 1 }], [name, 0.5 + i * 0.25, 2.5, { dx: FOUR[name][1] }, 'even'], [name, 3 + i * 0.25, 0, { pose: 'stands' }]]), ['jesus', 3, 0, { pose: 'stands' }],
    ['andrew', 3.9, 0, { pose: 'reaches', face: 1 }], ['peter', 4.3, 0, { pose: 'cheers', face: 1 }], ['james', 4.8, 0, { pose: 'turns' }], ['john', 5.2, 0, { pose: 'one' }], ['world', 4.6, 3.6, { zoom: 1 }], ['andrew', 6.6, 0, { pose: 'one' }], ['peter', 7.6, 0, { pose: 'wonders' }],
  ] },
  // «Do you see these great buildings? Not one stone will be left on another here that will not be torn down.»
  { verse: '41.13.2 40.24.2 42.21.6', lasts: 16, cues: [
    ['jesus', 0.2, 0, { pose: 'speaks', face: 1 }], [NAMES.join(' '), 0.8, 0, { pose: 'stands' }, 'smooth', 0.15], ['wall', 1.4, 0.6, { up: 0 }], ['shrine', 1.5, 0.6, { up: 1 }], ['peter', 1.4, 0.8, { dx: -128 }], ['andrew', 1.4, 0.8, { dx: -92, z: 0.3 }], ['james', 1.4, 0.8, { dx: 96 }], ['john', 1.4, 0.8, { dx: 132 }], ['jesus', 1.4, 0.8, { dx: -46, z: 0.24 }], ['peter andrew', 2.2, 0, { face: 1 }],
    ['sky', 2.8, 1.8, 'storm'], ['world', 2.8, 1.8, { night: 0.2 }], ...STONES.flatMap((n, i) => { const [x, y] = fallen(n); const at = 4 + i * 0.2; return [[`shrine/s${n}`, at, 0.75, { y, x, turn: (n % 2 ? 1 : -1) * (24 + (n * 31) % 70) }, 'fall'], [`shrine/s${n}`, 10 + (n % 5) * 0.12, 0.9, { show: 0 }]]; }), ['shrine/back', 4.6, 2.6, { show: 0 }],
    ...[[1, 5.2, -50], [2, 6.2, 40], [3, 7.2, -10], [4, 8, 60], [1, 8.8, -40]].flatMap(([n, at, x]) => [...puff(n, at, x, 0.52, 1.9, 1.6), ['world', at, 0, { shake: 6 }], ['world', at + 0.01, 0.6, { shake: 0 }, 'ring']]), ['james', 5, 0, { pose: 'grieves' }], ['peter', 5.6, 0, { pose: 'grieves' }], ['andrew john', 6.4, 0, { pose: 'grieves' }, 'smooth', 0.4],
    ['left-1', 9.4, 0.5, { up: 1 }], ['shrine', 11.6, 0, { up: 0 }], ['sky', 10, 2, 'gold'], ['world', 10, 2, { night: 0 }], ['left-1/grass', 11, 0, { show: 1 }], ['left-1/grass', 11, 2, { tall: 1 }], ['bird', 11.6, 0, { up: 1 }], ['bird', 11.6, 1.8, { dx: 34, y: -32, z: 0.25 }], ['jesus', 9, 0, { pose: 'stands' }],
  ] },
  // When he sat on the Mount of Olives, opposite the temple, they asked him: «Tell us, when will this be?»
  { verse: '41.13.3-4 40.24.3 42.21.7', lasts: 13.4, cues: [
    ['left-1 bird', 0, 0.3, { up: 0 }], ['city temple olive-1 olive-2', 0.1, 0.5, { up: 1 }], ['temple/glow', 0.4, 1.6, { show: 0.8 }], ['jesus', 0.2, 0, { dx: 4, z: 0.3, pose: 'sits', face: 1 }], ...NAMES.flatMap((name) => [[name, 0.2, 0, { dx: FOUR[name][3], z: FOUR[name][4], pose: 'sits', face: FOUR[name][3] > 0 ? -1 : 1 }]]), ['peter', 2, 0, { pose: 'tells' }], ...says('asks', 2.1, 3.4, 1), ['john', 4, 0, { pose: 'tells' }], ['sky', 3.4, 4, 'dusk'], ['jesus', 6, 0, { pose: 'tells' }], ['peter john', 6, 0, { pose: 'sits' }], ['temple/glow', 5, 3, { show: 0 }],
    ['sky', 8, 3.4, 'starry'], ['lamp glow', 7.6, 0, { up: 1 }], ['lamp', 7.6, 0.5, { show: 1 }], ['glow', 7.8, 1, { show: 0.8 }], ['world', 8, 3, { night: 0.12 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  for (const name of ['olive-1', 'olive-2']) of(`${name}/crown`).turn += 0.9 * swing(time, 0.8, name === 'olive-1' ? 0 : 2);
  if (beat === FALLS) { const flies = since < 13.4; for (const wing of ['wing-b', 'wing-f']) of(`bird/${wing}`).tall = flies ? 0.35 + 0.75 * swing(time, 14) : 0.25; if (!flies) of('bird').y -= 3 * Math.abs(swing(time, 3)); }
  if (beat === GREAT) of('john').turn += 0.6 * swing(time, 1.6);
  if (beat === WHEN) of('glow').size *= 1 + 0.05 * swing(time, 3.1);
}
