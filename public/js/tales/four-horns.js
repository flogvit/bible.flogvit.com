// Four horns and four smiths, Zechariah 2 (docs/claude/vandring.md). The horns are what scattered the people. What is
// sent against them is four men with hammers.
import { acts, each, lent, row, swing, thump, toss } from '../walk-kit.js';

const HORNS = row('greathorn', 4), FOLK = ['man', 'woman', 'young', 'old'], SMITHS = ['one', 'two', 'three', 'four'];

export const beside = { story: 'de-fire-hornene-og-de-fire-smedene', verse: '38.2.3', sky: 'storm', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), ...each(HORNS, (i) => (i ? { like: 'greathorn-1', limbs: true, over: 3 } : { over: 3 })), zechariah: acts('sakarja-profet', 'wonders points', { over: 9 }), angel: acts('angel', 'speaks points', { over: 8, lit: true }), ...each(FOLK, (i) => acts(['man3', 'woman2', 'young2', 'old'][i], 'walks bows=weep stands raises=raise', { over: 8 })), ...each(SMITHS, (i) => acts(['man7:brown/linen', 'man5:grey/linen', 'man2:rust/linen', 'man8:brown/linen'][i], 'walks=carry+hammer strikes=strike+hammer stands=guard+hammer', { over: 9 })), forge: { over: 5, lit: true }, 'spark-1': { over: 12, lit: true }, 'spark-2': { like: 'spark-1', over: 12, lit: true },
};

const AT = [-136, -46, 54, 138];
export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, ...each(HORNS, (i) => ({ dx: AT[i], z: [0.72, 0.84, 0.82, 0.7][i], size: 1.16, face: i < 2 ? 1 : -1, tall: 0.04 })), zechariah: { dx: -116, z: 0.28 }, angel: { dx: 110, z: 0.34, face: -1 }, ...each(FOLK, (i) => ({ dx: [-96, -30, 36, 100][i], z: [0.42, 0.34, 0.42, 0.34][i], face: i % 2 ? -1 : 1, pose: 'stands' })), ...each(SMITHS, (i) => ({ dx: i < 2 ? -340 - i * 50 : 340 + (i - 2) * 50, x: i < 2 ? -60 : 60, z: [0.5, 0.58, 0.58, 0.5][i], face: i < 2 ? 1 : -1 })), forge: { dx: 4, z: 0.36, size: 0.9 }, 'spark-1': { size: 0.3, show: 0 }, 'spark-2': { size: 0.3, show: 0 }, world: { far: 0 }, sky: { is: 'storm' },
};
/** One smith knocks one horn down: the blow, the sparks, and the fall. */
const fells = (i, t) => [
  [SMITHS[i], t - 0.5, 0, { pose: 'strikes' }], ['spark-1', t, 0, { up: 1, dx: AT[i], y: -96, z: 0.5, size: 0.3, show: 1 }], ['spark-1', t, 0.5, { size: 1.5, show: 0 }, 'out'], ...thump(t, 7), [`${HORNS[i]}/horn`, t, 0.3, { turn: i < 2 ? 12 : -12 }, 'out'], [HORNS[i], t + 0.3, 0.8, { turn: i < 2 ? 88 : -88, y: 20 }, 'fall'], ...thump(t + 1.1, 9), [HORNS[i], t + 1.4, 0.7, { show: 0 }], [SMITHS[i], t + 1, 0, { pose: 'stands' }],
];

export const beats = [
  // «I looked up, and there were four horns.»
  { verse: '38.2.1', lasts: 9, cues: [
    ['ridge groves track', 0, 0.5, { up: 1 }], ['zechariah', 0.3, 0.4, { up: 1 }], [HORNS.join(' '), 1, 0, { up: 1 }], ...HORNS.flatMap((name, i) => [[name, 1.2 + i * 0.9, 1, { tall: 1 }, 'pop'], ...thump(1.3 + i * 0.9, 6)]), ['angel', 5.6, 0.5, { up: 1 }], ['angel', 6.6, 0, { pose: 'points' }],
  ] },
  // «These are the horns that scattered Judah, Israel and Jerusalem. They scattered Judah, so that nobody could lift his head.»
  { verse: '38.2.2', lasts: 11, cues: [
    ['zechariah angel', 0, 0.5, { show: 0 }], [FOLK.join(' '), 0.4, 0.4, { up: 1 }, 'pop', 0.1], ...[0, 3, 2].flatMap((n, k) => { const t = 2.4 + k * 1.3, out = n < 2 ? -360 : 360; return [[`${HORNS[n]}/horn`, t - 0.4, 0.35, { turn: n < 2 ? 14 : -14 }], [`${HORNS[n]}/horn`, t, 0.25, { turn: n < 2 ? -22 : 22 }, 'fall'], [`${HORNS[n]}/horn`, t + 0.6, 0.6, { turn: 0 }], ...thump(t, 8), ...toss(FOLK[n], t, [[-96, 0, 36, 100][n], 0], [out, -40], 1.5, 150), [FOLK[n], t, 1.5, { turn: n < 2 ? -260 : 260 }, 'even'], [FOLK[n], t + 1.5, 0, { show: 0 }]]; }), ['woman', 3.2, 0, { pose: 'bows' }], ['world', 5, 2, { night: 0.28 }],
  ] },
  // «Then the Lord showed me four smiths.»
  { verse: '38.2.3', lasts: 9, cues: [
    ['woman', 0.2, 0.8, { show: 0 }], ['forge', 0.6, 0.5, { up: 1 }, 'pop'], ['sky', 0.5, 2, 'dusk'], ['world', 0.5, 2, { night: 0 }], [SMITHS.join(' '), 1, 0, { up: 1 }], ...SMITHS.map((name, i) => [name, 1.2 + (i % 2) * 0.5, 2.4, { dx: [-118, -58, 60, 122][i], x: 0 }, 'even']), ...SMITHS.map((name, i) => [name, 3.7 + (i % 2) * 0.5, 0, { pose: 'stands' }]), ...[5, 6, 7].flatMap((t, k) => [[SMITHS[k ? 2 : 1], t - 0.3, 0, { pose: 'strikes' }], ['spark-2', t, 0, { up: 1, dx: 4, y: -50, z: 0.34, size: 0.3, show: 1 }], ['spark-2', t, 0.45, { size: 1, show: 0 }, 'out'], ...thump(t, 3), [SMITHS[k ? 2 : 1], t + 0.5, 0, { pose: 'stands' }]]),
  ] },
  // «These have come to frighten them, and to strike down the horns of the nations that lifted their horns against the land of Judah to scatter it.»
  { verse: '38.2.4', lasts: 15, cues: [
    ['forge', 0, 0.6, { show: 0 }], ...fells(1, 1.4), ...fells(3, 3.1), ...fells(0, 4.8), ...fells(2, 6.5), ['sky', 6, 3, 'morning'], ...FOLK.flatMap((name, i) => [[name, 8.6, 0, { dx: i < 2 ? -350 : 350, x: i < 2 ? -60 : 60, y: 0, turn: 0, z: 0.3 + (i % 2) * 0.04, show: 1, pose: 'walks', face: i < 2 ? 1 : -1 }], [name, 8.7 + i * 0.2, 2.2, { dx: [-82, -26, 30, 88][i], x: 0 }, 'even'], [name, 11 + i * 0.2, 0, { pose: 'bows' }], [name, 12 + i * 0.3, 0, { pose: 'raises' }]]),
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { of('forge/fire').tall = 1 + 0.12 * swing(time, 7); of('forge/fire').wide = 1 + 0.05 * swing(time, 5); of('forge/glow').size = 1 + 0.05 * swing(time, 4); of('angel').y += 2 * swing(time, 1.8); }
