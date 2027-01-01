// The ram and the goat, Daniel 8 (docs/claude/vandring.md). Each of them does as it likes until something stronger comes.
// It makes him ill. Then he gets up and goes to work.
import { acts, each, limbs, row, swing, thump } from '../walk-kit.js';

const [RAM, GOAT] = [0, 1];
const STARS = row('thrown', 7), HORNS = limbs('goat8/h', 4);

export const beside = { story: 'daniel-synet-om-vaeren-og-geitebukken', verse: '27.8.5', sky: 'dawn', land: 'hills' };
export const clears = true;

export const cast = {
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, groves: { is: 'prodigal-son/groves', behind: true, over: 1, sharp: 0.5 }, ulai: { is: 'seven-trumpets/stream', behind: true, over: 2, sharp: 0.5 }, castle: { is: 'three-angels/babel', over: 2, lit: 'glow' }, ram8: { over: 7, sharp: 1.3, shadow: 60 }, goat8: { over: 8, sharp: 1.3, shadow: 60 }, ...each(STARS, (i) => (i ? { like: 'thrown-1', over: 5, lit: true } : { over: 5, lit: true })), house: { is: 'temple-dedication/house', over: 3, sharp: 1.1 }, altarfire: { is: 'man-in-linen/bronzealtar', over: 5, lit: 'fire' },
  daniel: acts('daniel', 'stands shields=guard falls=bow lies sits walks holds=hold+scroll wonders', { over: 9 }), gabriel: acts('gabriel', 'speaks reaches points', { over: 8, lit: true }), hall: { is: 'daniel-lions/hall', behind: true, over: 0, sharp: 0.6 }, bed: { is: 'bed@80,110*1.5', over: 5 },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, ulai: { z: 0.56 }, 'ulai/bitter': { show: 0 }, castle: { dx: 110, z: 1.1, size: 0.8 }, 'castle/dust': { show: 0 }, ram8: { dx: 20, z: 0.38, size: 1.1, face: 1 }, 'ram8/horn-a': { size: 0.2 }, 'ram8/horn-b': { size: 0.1 }, goat8: { dx: -340, x: -70, y: -70, z: 0.4, size: 1.16 }, ...each(HORNS, () => ({ size: 0.05, show: 0 })), 'goat8/little': { tall: 0.05, show: 0 }, ...each(STARS, (i) => ({ dx: -150 + i * 52, y: -440 - (i * 67) % 130, z: 0.7, size: 1, show: 0 })), house: { dx: -110, z: 0.9, size: 0.76 }, altarfire: { dx: -98, z: 0.6, size: 0.6 },
  daniel: { dx: -120, z: 0.28 }, gabriel: { dx: 60, y: -300, z: 0.36, face: -1, show: 0 }, hall: { z: 0.5 }, bed: { dx: -10, z: 0.4 }, world: { far: 0 }, sky: { is: 'dawn' },
};
/** The ram butts to one side. */
const butts = (t, dx, face) => [['ram8', t - 0.3, 0, { face }], ['ram8', t, 0.3, { dx, y: -10 }, 'fall'], ...thump(t + 0.3, 5), ['ram8', t + 0.3, 0.3, { y: 0 }, 'fall'], ['ram8', t + 0.8, 0.5, { dx: 20 }]];

export const beats = [
  // «I was by the river Ulai. A ram stood there. It had two horns, and the higher one came up last. It butted to the west, to the north and to the south, and no animal could stand up to it.»
  { verse: '27.8.2-4', lasts: 12, cues: [
    ['ridge groves ulai', 0, 0.5, { up: 1 }], ['castle', 0.2, 0.5, { up: 1 }], ['daniel', 0.4, 0.4, { up: 1 }], ['ram8', 1, 0.5, { up: 1 }], ['ram8/horn-a', 2, 1, { size: 1 }, 'pop'], ['ram8/horn-b', 3.2, 1.4, { size: 1 }, 'pop'], ...butts(5.6, -46, -1), ...butts(7.4, 84, 1), ...butts(9.2, -40, -1), ['sky', 3, 4, 'day'],
  ] },
  // «A goat came from the west over the whole earth, without touching the ground. It had a great horn between its eyes. It charged at the ram and broke both its horns.»
  { verse: '27.8.5-7', lasts: 11, cues: [
    ['ram8', 0.3, 0, { face: -1 }], ['ram8', 0.3, 1, { dx: 74 }], ['daniel', 0.6, 0, { pose: 'wonders' }], ['goat8', 1.2, 0, { up: 1 }], ['goat8', 1.3, 2.4, { dx: -70, x: 0, y: -50 }, 'out'], ['goat8', 4.2, 0.5, { dx: -24, y: -6 }, 'fall'], ...thump(4.7, 10), ['ram8', 4.7, 0.5, { dx: 104, turn: 10 }, 'out'], ['ram8/horn-b', 4.7, 0.9, { dx: 90, y: -130, turn: 200, show: 0 }, 'out'], ['goat8', 5.2, 0.6, { dx: -80 }], ['goat8', 6.2, 0.4, { dx: 4, y: -6 }, 'fall'], ...thump(6.6, 11), ['ram8/horn-a', 6.6, 0.9, { dx: 70, y: -150, turn: -200, show: 0 }, 'out'], ['ram8', 6.6, 0.8, { turn: -84, dx: 118, y: -14 }, 'fall'], ['sky', 4, 2, 'dusk'], ['goat8', 8, 0.8, { dx: 0, y: 0 }], ['ram8', 8.6, 1.2, { show: 0 }], ['daniel', 6.8, 0, { pose: 'shields' }],
  ] },
  // «When it was at its strongest, the great horn was broken. Four others came up. Out of one of them grew a little horn that reached as high as the army of heaven, and threw some of the stars to the ground. The daily offering was taken away.»
  { verse: '27.8.8-12', lasts: 15, cues: [
    ['daniel castle', 0, 0.6, { show: 0 }], ['goat8', 0.4, 1, { dx: 30, z: 0.42 }], ['goat8/horn', 1.6, 0.9, { dx: -50, y: -110, turn: -150, show: 0 }, 'out'], ...thump(1.6, 6), ...[0, 1, 2, 3].flatMap((i) => [[HORNS[i], 2.8 + i * 0.3, 0.1, { show: 1 }], [HORNS[i], 2.8 + i * 0.3, 0.9, { size: 1 }, 'pop']]), ['house altarfire', 4, 0.6, { up: 1 }], ['sky', 4, 1.6, 'starry'], [STARS.join(' '), 5, 0, { up: 1 }], [STARS.join(' '), 5, 0.9, { show: 1 }], ['goat8/little', 6, 0.2, { show: 1 }], ['goat8/little', 6, 3, { tall: 1.16 }, 'smooth'], ...[3, 5, 4].flatMap((i, n) => [[STARS[i], 9 + n * 0.5, 1.2, { y: -6, dx: -60 + n * 90, turn: 200 }, 'fall'], [STARS[i], 10.3 + n * 0.5, 0.4, { show: 0 }]]), ['altarfire/fire', 11, 1, { size: 0.1, show: 0 }], ['goat8', 11.6, 1, { dx: -14 }], ...thump(12.4, 8), ['house', 12.4, 1.2, { turn: -3, y: 16 }, 'fall'], ['world', 11, 3, { night: 0.3 }],
  ] },
  // «How long? Two thousand three hundred evenings and mornings. Gabriel came to me, and I fell on my face. He touched me and set me on my feet.»
  { verse: '27.8.13-18', lasts: 12, cues: [
    [`goat8 house altarfire ${STARS.join(' ')}`, 0, 0.6, { up: 0 }], ['world', 0, 1, { night: 0 }], ['daniel', 0.2, 0, { dx: -50, z: 0.3, pose: 'stands' }], ['daniel', 0.3, 0.5, { show: 1 }], ...[0, 1, 2].flatMap((i) => [['sky', 0.4 + i * 1.2, 0.6, 'evening'], ['sky', 1 + i * 1.2, 0.6, 'morning']]), ['gabriel', 4, 0, { up: 1 }], ['gabriel', 4, 1.4, { show: 1, y: -4 }, 'out'], ['daniel', 5, 0, { pose: 'falls' }], ['gabriel', 7, 0, { pose: 'reaches' }], ['daniel', 8, 0, { pose: 'stands' }], ['gabriel', 9, 0, { pose: 'speaks' }],
  ] },
  // «He shall be broken, and not by human hands. I, Daniel, was worn out and lay ill for days. Then I got up and did my work for the king. I was appalled by the vision, and nobody understood it.»
  { verse: '27.8.25-27', lasts: 11, cues: [
    ['ridge groves ulai gabriel', 0, 0.5, { up: 0 }], ['world', 0, 0, { bare: 1 }], ['hall', 0.1, 0.5, { up: 1 }], ['bed', 0.3, 0.4, { up: 1 }], ['daniel', 0.2, 0, { dx: -8, y: -34, z: 0.38, pose: 'lies' }], ['world', 0.4, 1, { night: 0.34 }], ...[1.8, 3.4].flatMap((t) => [['world', t, 0.7, { night: 0.04 }], ['world', t + 0.8, 0.7, { night: 0.34 }]]), ['world', 5, 0.8, { night: 0 }], ['daniel', 5.6, 0, { pose: 'sits' }], ['daniel', 6.8, 0, { pose: 'stands', y: 0, z: 0.3, dx: 40 }], ['daniel', 7.6, 0, { pose: 'holds' }], ['daniel', 8.6, 0, { pose: 'walks' }], ['daniel', 8.6, 2.2, { dx: 130 }, 'even'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('ulai').dx += 14 * swing(time, 0.8); if (beat === GOAT && since < 4.2) { of('goat8').y += 9 * swing(time, 4.4); of('goat8/legs').turn = 9 * swing(time, 8); } if (beat === RAM) of('ram8/head').turn = 2 * swing(time, 1.6); STARS.forEach((name, i) => { of(name).size *= 1 + 0.14 * swing(time, 2, i); }); of('altarfire/fire').tall = 1 + 0.12 * swing(time, 7); of('gabriel').y += 2 * swing(time, 1.8);
}
