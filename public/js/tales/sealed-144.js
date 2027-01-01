// The four angels and the seal, Revelation 7,1–8 (docs/claude/vandring.md). Nothing moves, not a leaf, until everyone
// has been counted: twelve times twelve, and each of them is a thousand.
import { acts, each, lent, row, swing } from '../walk-kit.js';

const [STILL, EAST, SEALED] = [0, 1, 2];
const FOUR = row('angel', 4), GUSTS = row('gust', 4), TREES = row('tree', 3), TRIBES = row('tribe', 12);

export const beside = { story: 'de-fire-englene-og-seglet', verse: '66.7.3', sky: 'fog', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves'], { behind: true, over: 0, sharp: 0.5 }), sea: { is: 'withered-fig/sea', behind: true, over: 1, sharp: 0.6 }, ...each(TREES, (i) => (i ? { like: 'tree-1', limbs: true, over: 3, shadow: 40 } : { is: 'withered-fig/tree', over: 3, shadow: 40 })), ...each(FOUR, (i) => acts(['angel', 'angel2'][i % 2], 'raises=raise shields=guard stands', { over: 8, lit: true })), ...each(GUSTS, (i) => (i ? { like: 'gust-1', over: 9 } : { over: 9 })), east: acts('angel', 'stands holds points raises=raise calls', { over: 10, lit: true }), sealmark: { over: 12, lit: true }, shine: { is: 'jesus-birth/glow', over: 2, lit: true, sharp: 0.5 }, ...lent('joseph-sold', ['voice'], { over: 9, lit: true }),
  ...each(TRIBES, (i) => (i < 3 ? { over: 5, lit: 'marks' } : { like: `tribe-${(i % 3) + 1}`, limbs: true, over: 5, lit: 'marks' })),
};

const GREY = ['b1', 'b2', 'b3', 'b4', 'b5', 'grey1', 'grey2', 'grey3'];
export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, sea: { z: 0.9 }, ...each(TREES, (i) => ({ dx: [-86, 92, 6][i], z: [0.52, 0.6, 0.78][i], size: [0.8, 0.84, 0.8][i], turn: 9 })), ...each(TREES.flatMap((name) => GREY.map((limb) => `${name}/${limb}`)), () => ({ show: 0 })), ...each(FOUR, (i) => ({ dx: [-186, 186, -126, 126][i], x: [-14, 14, -14, 14][i], y: [-330, -330, 0, 0][i], z: [0.5, 0.5, 0.24, 0.24][i], face: i % 2 ? -1 : 1, size: i < 2 ? 0.9 : 1 })), ...each(GUSTS, (i) => ({ dx: [-330, 330, -260, 260][i], x: [-60, 60, -60, 60][i], y: [-400, -400, -80, -80][i], z: [0.48, 0.48, 0.22, 0.22][i], face: i % 2 ? -1 : 1 })), east: { dx: 0, y: -250, z: 0.9 }, sealmark: { dx: 18, y: -330, z: 0.88, size: 0.2, show: 0 }, shine: { dx: 0, y: -240, z: 1.3, size: 0.4, show: 0 }, voice: { dx: 0, y: -300, z: 0.86, size: 0.3, show: 0 }, ...each(TRIBES, (i) => ({ dx: -138 + (i % 4) * 92 + (Math.floor(i / 4) % 2) * 8 - 4, y: 0, z: 0.56 - Math.floor(i / 4) * 0.17 })), ...each(TRIBES.map((name) => `${name}/marks`), () => ({ show: 0 })), world: { far: 0 }, sky: { is: 'storm' },
};

export const beats = [
  // «Four angels stood at the four corners of the earth and held back the four winds, so that no wind should blow on the land or the sea or on any tree.»
  { verse: '66.7.1', lasts: 10, cues: [
    ['ridge groves sea', 0, 0.5, { up: 1 }], [TREES.join(' '), 0.3, 0.5, { up: 1 }], [GUSTS.join(' '), 0.6, 0, { up: 1 }], ...GUSTS.map((name, i) => [name, 0.7 + i * 0.2, 2.2, { dx: [-90, 90, -50, 50][i], x: 0 }, 'even']), [FOUR.join(' '), 2.6, 0, { up: 1, show: 0 }], ...FOUR.map((name, i) => [name, 2.7 + i * 0.3, 0.6, { show: 1 }]), [FOUR.join(' '), 4, 0, { pose: 'shields' }], ...GUSTS.map((name, i) => [name, 4.2 + i * 0.12, 1.2, { dx: [-176, 176, -118, 118][i], x: [-14, 14, -14, 14][i], size: 0.66 }, 'out']), [TREES.join(' '), 4.4, 1.4, { turn: 0 }], ['sky', 4.6, 2, 'fog'],
  ] },
  // «I saw another angel come up from the east, with the seal of the living God: Do not harm the earth or the sea or the trees!»
  { verse: '66.7.2-3', lasts: 9.6, cues: [
    ['sky', 0.4, 3, 'dawn'], ['shine', 0.4, 0, { up: 1 }], ['shine', 0.5, 3, { show: 0.9, size: 1.3 }], ['east', 1.4, 0, { up: 1, show: 0, y: -120 }], ['east', 1.5, 1.8, { show: 1, y: -270 }], ['east', 3.6, 0, { pose: 'raises' }], ['sealmark', 3.8, 0, { up: 1 }], ['sealmark', 3.8, 0.7, { show: 1, size: 0.9, y: -430 }, 'pop'], ['voice', 5, 0, { up: 1 }], ...[5.1, 6.4].flatMap((t) => [['voice', t, 0, { show: 0.9, size: 0.3 }], ['voice', t, 1.5, { show: 0, size: 2.4 }, 'out']]), [GUSTS.join(' '), 7, 1, { show: 0.3 }],
  ] },
  // «A hundred and forty-four thousand, sealed from every tribe of the children of Israel.»
  { verse: '66.7.4-8', lasts: 14, cues: [
    [TREES.join(' '), 0, 0.5, { up: 0 }], [GUSTS.join(' '), 0, 0.5, { up: 0 }], ['angel-3 angel-4', 0, 0.6, { show: 0 }], ...TRIBES.map((name, i) => [name, 0.5 + i * 0.16, 0.4, { up: 1 }, 'pop']), ['sealmark', 1.6, 1, { dx: -138, y: -260, size: 0.7 }], ...TRIBES.flatMap((name, i) => [['sealmark', 3 + i * 0.7, 0.5, { dx: [-120, -44, 44, 120][i % 4], y: -210 + Math.floor(i / 4) * 52 }], [`${name}/marks`, 3.2 + i * 0.7, 0.4, { show: 1 }], [`${name}/folk`, 3.2 + i * 0.7, 0.16, { y: -5 }, 'out'], [`${name}/folk`, 3.36 + i * 0.7, 0.24, { y: 0 }, 'fall']]), ['sky', 4, 6, 'gold'], ['sealmark', 12, 1, { dx: 18, y: -430, size: 0.9 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  const held = beat > STILL || since > 4.4; GUSTS.forEach((name, i) => { of(name).y += 7 * swing(time, held ? 1.4 : 4, i); of(name).turn = 6 * swing(time, held ? 1.1 : 3, i); });
  if (!held) TREES.forEach((name, i) => { of(name).turn += 2.4 * swing(time, 5, i); });
  of('shine').size *= 1 + 0.04 * swing(time, 1.8); of('sealmark/glow').size *= 1 + 0.1 * swing(time, 3); if (beat === SEALED) TRIBES.forEach((name, i) => { of(`${name}/marks`).show *= 0.82 + 0.18 * swing(time, 2.4, i); }); if (beat === EAST) of('east').y += 4 * swing(time, 1.5);
}
