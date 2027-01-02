// Mary Jones, who saved up for six years and walked over the hills of Wales for a Bible in 1800, as it is told on the road the
// book came (docs/claude/book-road.md). The Bible has no verse for it. What goes through it is the coin: one for each year, and
// each of them is a light in the end.

import { acts, each, holds, hops, journey, limbs, rolls, row, swing } from '../walk-kit.js';

const [SAVED, WALKED, GIVEN] = [0, 1, 2];
const LANDS = { coast: 900, downs: 1000, turf: 800, way: 800 }, GROUND = Object.keys(LANDS).join(' ');
const YEAR = 1.84, START = 0.9, SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const WORK = ['feeds', 'bears', 'tends', 'carries', 'hoes', 'bears'];
const LEGS = [[WALKED, 0, 9.6, 1500]];
/** What she comes past, and where it stands along the way. */
const STANDS = { 'sheep-1': 420, 'sheep-2': 520, oak: 760, stile: 1040, home: 1640, charles: 1584 };
const LIGHTS = [1, 2, 3, 4].map((n) => `earth/l${n}`), SENT = row('sent', 6);

export const clears = true;
export const cast = {
  coast: { is: 'psalm-139/coast', behind: true, over: -2, sharp: 0.3, travels: 1000 }, downs: { is: 'psalm-139/downs', behind: true, over: -1, sharp: 0.38, travels: 1040 }, turf: { is: 'psalm-139/turf', behind: true, sharp: 0.44, travels: 840 }, way: { is: 'psalm-23/way', behind: true, over: 1, sharp: 0.5, travels: 840 },
  cot: { behind: true, lit: 'light', over: 2, shadow: 80 }, year: { behind: true, over: 3, shadow: 50 }, savings: { over: 12, sharp: 1.4, shadow: 36 }, hens: { is: 'hen', over: 5 }, mary: acts('girl:rose/red,hair,drape', 'stands feeds=give+bowl bears=headload+basket tends carries=carry+wood hoes=bend+hoe walks=walkbare+bundle lifts=raise hugs=heart reads=sit+book gives takes=reach', { over: 8 }),
  'sheep-1': { is: 'sheep', behind: true, over: 3, shadow: 26 }, 'sheep-2': { like: 'sheep-1', behind: true, over: 3, shadow: 26 }, oak: { is: 'oak', behind: true, over: 0 }, stile: { is: 'stones', behind: true, over: 2 }, home: { like: 'cot', limbs: true, behind: true, lit: 'light', over: 2 }, charles: acts('old2:black/linen,bare', 'stands gives=give+book blesses', { over: 7 }),
  book: { is: 'sheets-bound/shut', over: 14, lit: true, sharp: 1.2 }, halo: { is: 'jesus-birth/glow', over: 1, lit: true, sharp: 0.5 }, earth: { is: 'nicodemus/earth', behind: true, over: 4, lit: true, sharp: 1.1 }, 'sent-1': { is: 'burning-bush/spark', over: 16, lit: true, sharp: 0.6 }, ...each(SENT.slice(1), () => ({ like: 'sent-1', over: 16, lit: true, sharp: 0.6 })),
};

export const first = {
  coast: { z: 2.1 }, downs: { z: 1 }, turf: { z: 0.3 }, way: { y: 8, z: 0.16, show: 0 }, cot: { dx: -104, y: -10, z: 0.56, size: 1.2 }, 'cot/light': { show: 0 }, year: { dx: 104, z: 0.42, size: 1.1 }, ...each(SEASONS.slice(1).map((name) => `year/${name}`), () => ({ show: 0 })), savings: { dx: 78, z: 0.16, size: 0.96 }, ...each(limbs('savings/c', 6), () => ({ show: 0, y: -90 })), hens: { dx: 20, z: 0.2, size: 0.52 }, mary: { dx: -34, z: 0.28, size: 0.74, pose: 'stands' },
  'sheep-1': { z: 0.5 }, 'sheep-2': { z: 0.44, face: -1 }, oak: { z: 0.6, size: 1.5 }, stile: { z: 0.3, size: 1.1 }, home: { y: -10, z: 0.5, size: 1.3 }, charles: { z: 0.3, face: -1, pose: 'stands' }, book: { dx: 30, y: -96, z: 0.26, size: 0.3, show: 0 }, halo: { dx: 0, y: -240, z: 0.5, size: 0.3, show: 0 }, earth: { dx: 0, y: 620, z: 0.5, size: 0.9 }, ...each(LIGHTS, () => ({ show: 0 })), ...each(SENT, () => ({ z: 0.24, size: 0.34, show: 0 })), world: { far: 0, bare: 1 }, sky: { is: 'morning' },
};

/** A year: blossom, leaves, leaves that turn, and snow. She works, and there is one coin more. */
const aYear = (n) => {
  const at = START + n * YEAR, part = YEAR / 4, coin = `savings/c${n + 1}`;
  return [
    ...SEASONS.flatMap((season, i) => (n + i ? [[`year/${season}`, at + i * part, 0.2, { show: 1 }], [`year/${SEASONS[(i + 3) % 4]}`, at + i * part, 0.3, { show: 0 }]] : [])), ['mary', at, 0, { pose: WORK[n], face: n % 2 ? -1 : 1 }], ['mary', at, YEAR, { size: 0.74 + (n + 1) * 0.045 }, 'even'], ['mary', at, 0.4, { dx: [-34, -60, -20, -56, -30, -50][n] }],
    ['air', at + part * 3, 0.3, { petals: 0 }], [coin, at + part * 2, 0, { show: 1 }], [coin, at + part * 2, 0.4, { y: 0 }, 'fall'], ['savings', at + part * 2 + 0.4, 0, { tall: 0.95 }], ['savings', at + part * 2 + 0.41, 0.3, { tall: 1 }, 'ring'],
  ];
};

export const beats = [
  // She is nine when she begins. Six winters go by before there is enough.
  { lasts: 13.4, cues: [
    ['coast downs turf', 0, 0.5, { up: 1 }], ['cot year', 0.2, 0.5, { up: 1 }, 'pop', 0.1], ['savings hens mary', 0.4, 0.4, { up: 1 }, 'pop', 0.08], ...Array.from({ length: 6 }, (_, n) => aYear(n)).flat(), ['year/spring', 12, 0.3, { show: 1 }], ['year/winter', 12, 0.3, { show: 0 }], ['mary', 12.1, 0, { pose: 'lifts', face: 1 }],
  ] },
  // Forty kilometres over the hills, without shoes.
  { lasts: 14, cues: [
    ['cot year savings hens', 0, 0.4, { up: 0 }], ['way', 0, 0.3, { up: 1 }], ['way', 0, 0.3, { show: 1 }], ['mary', 0, 0, { dx: -10, z: 0.22, size: 1, face: 1, pose: 'walks' }], [Object.keys(STANDS).join(' '), 0, 0, { up: 1 }], ['sky', 0, 1, 'morning'], ['sky', 3, 2, 'day'], ['sky', 6.6, 2.4, 'evening'], ['home/light', 8, 1, { show: 1 }], ['mary', 9.5, 0, { pose: 'stands' }],
    ['charles', 10.2, 0, { pose: 'gives' }], ['mary', 11, 0, { pose: 'takes' }], ['charles', 11.8, 0, { pose: 'blesses' }], ['mary', 11.8, 0, { pose: 'hugs' }], ['book', 11.7, 0, { up: 1 }], ['book', 11.7, 0.2, { show: 1 }], ['halo', 11.9, 0, { up: 1, dx: -10, y: -90 }], ['halo', 11.9, 1, { show: 0.9, size: 0.4 }],
  ] },
  // More of them should have one. What came of it has sent books to all the world since 1804.
  { lasts: 15, cues: [
    [`${Object.keys(STANDS).join(' ')} way`, 0, 0.4, { up: 0 }], ['sky', 0, 1.4, 'starry'], ['world', 0, 1, { night: 0.2 }], ['mary', 0, 0, { dx: 0, z: 0.2, pose: 'reads' }], ['book', 0, 0.3, { show: 0 }], ['halo', 0, 0.6, { dx: 0, y: -60, size: 0.5 }], ['earth', 1.2, 0, { up: 1, y: -700, size: 0.1, show: 0 }], ['earth', 1.2, 0, { y: -330, z: 0.8 }], ['earth', 1.3, 1.6, { show: 1, size: 0.86 }, 'out'], ['earth/ball', 1.2, 0, { turn: -14 }], ['earth/ball', 1.2, 13, { turn: 6 }, 'even'], ...LIGHTS.flatMap((light) => [[light, 1.2, 0, { turn: -14 }], [light, 1.2, 13, { turn: 6 }, 'even']]),
    ...SENT.flatMap((name, i) => { const at = 3 + i * 1.05; return [[name, at, 0, { up: 1, dx: 8, y: -60 }], [name, at, 0.2, { show: 1 }], [name, at, 1.3, { dx: [-70, 60, 20, -40, 90, -10][i], z: 0.7 }, 'even'], [name, at, 1.3, { y: [-380, -400, -330, -300, -350, -420][i] }, 'out'], [name, at + 1.3, 0.3, { show: 0, size: 0.6 }]]; }), ...LIGHTS.map((light, i) => [light, 4.3 + i * 1.7, 1, { show: 1 }]), ['mary', 11.4, 0, { pose: 'lifts' }], ['mary', 11.4, 0.3, { dx: 0 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of, during }) {
  const { far, fast } = journey(LEGS, during);
  if (beat === SAVED) { of('hens').y -= 3 * Math.abs(swing(time, 5)); of('year').turn = 0.8 * swing(time, 1.3); }
  if (beat === WALKED) {
    rolls(of, LANDS, far);
    for (const [name, at] of Object.entries(STANDS)) of(name).dx += at - far;
    of('mary').y -= 3 * Math.min(1, fast / 90) * Math.abs(swing(time, 7));
    holds(of, 'mary', 'book', 6, -62, -0.01); of('book').size = 0.34;
  }
  if (beat === GIVEN) { of('halo').size *= 1 + 0.05 * swing(time, 2.1); LIGHTS.forEach((light, i) => { of(light).show *= 0.9 + 0.1 * swing(time, 2, i); }); if (since > 11.4) hops(of, ['mary'], time, 5); }
}
