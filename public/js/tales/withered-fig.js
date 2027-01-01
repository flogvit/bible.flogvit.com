// The fig tree that withered, Mark 11,12–14 and 20–23, and Matthew 21,18–22 (docs/claude/vandring.md). From far off it
// has all that a tree should have. Then the grey comes up from the root.
import { acts, each, lent, puff, row, swing, thump } from '../walk-kit.js';

const [LOOKS, WITHERS, SEEN, MOUNTAIN] = [0, 1, 2, 3];
const WITH = row('with', 3), GREEN = ['tree/l1', 'tree/l2', 'tree/l3', 'tree/l4', 'tree/l5'], DRY = ['tree/b1', 'tree/b2', 'tree/b3', 'tree/b4', 'tree/b5'], FALL = row('leaf', 6);

export const beside = { story: 'forbannelsen-av-fikentreet', verse: '41.11.20 40.21.19', sky: 'dawn', land: 'hills' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), tree: { over: 4, sharp: 1.1, shadow: 60 }, ...each(FALL, (i) => ({ is: `bent-woman/leaf-${(i % 3) + 1}`, over: 10 })), jesus: acts('jesus', 'walks stands looks=up lifts=backraise speaks points', { over: 8, lit: true }), ...each(WITH, (i) => acts(['peter', 'johannes-apostel', 'andreas'][i], 'walks stands points wonders', { over: 7 })),
  sea: { behind: true, over: 1, sharp: 0.7 }, mount: { over: 3, sharp: 0.9 }, splash: { over: 12 }, ...lent('david-goliath', ['dust-1', 'dust-2'], { over: 12 }), glow: { is: 'jesus-birth/glow', over: 2, lit: true, sharp: 0.5 },
};
cast.jesus.is.lifts = 'jesus.reach';

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, tree: { dx: 56, z: 0.4, size: 1.05 }, ...each(DRY, () => ({ show: 0 })), 'tree/grey1': { show: 0 }, 'tree/grey2': { show: 0 }, 'tree/grey3': { show: 0 }, ...each(FALL, (i) => ({ dx: 20 + i * 18, y: -150 - (i % 3) * 30, z: 0.3, show: 0 })), jesus: { dx: -250, x: -60, z: 0.3, pose: 'walks' }, ...each(WITH, (i) => ({ dx: -290 - i * 36, x: -60, z: [0.36, 0.26, 0.42][i], pose: 'walks' })), sea: { z: 0.84 }, mount: { dx: 74, z: 0.5 }, splash: { dx: -96, y: -20, z: 0.55, show: 0, size: 0.3 }, glow: { dx: 74, y: -60, z: 0.6, size: 0.3, show: 0 }, world: { far: 0 }, sky: { is: 'dawn' },
};
const LAND = 'ridge groves track';

export const beats = [
  // «Seeing in the distance a fig tree in leaf, he went to see if he could find anything on it. He found nothing but leaves.»
  { verse: '41.11.12-13 40.21.18-19', lasts: 11, cues: [
    [LAND, 0, 0.5, { up: 1 }], ['tree', 0.4, 0.5, { up: 1 }], ['jesus', 0.8, 0, { up: 1 }], [WITH.join(' '), 0.8, 0, { up: 1 }], ['jesus', 0.8, 2.8, { dx: 4, x: 0 }, 'even'], ...WITH.map((name, i) => [name, 0.9 + i * 0.1, 2.6, { dx: [-74, -112, -140][i], x: 0 }, 'even']), ['sky', 1, 4, 'morning'], [WITH.join(' '), 3.6, 0, { pose: 'stands' }], ['jesus', 3.6, 0, { pose: 'looks' }], ['world', 0, 0, { at: 'tree', up: 150 }], ['world', 3.8, 1.8, { zoom: 1.35 }], ['jesus', 5, 0, { pose: 'lifts' }], ['tree/l2', 5, 0.4, { turn: -26 }], ['tree/l2', 6.2, 0.4, { turn: 0 }], ['tree/l4', 6.6, 0.4, { turn: 24 }], ['tree/l4', 7.8, 0.4, { turn: 0 }], ['tree/l1', 7.6, 0.3, { turn: -18 }], ['tree/l1', 8.4, 0.4, { turn: 0 }], ['jesus', 8.6, 0, { pose: 'stands' }], ['world', 9, 1.6, { zoom: 1 }],
  ] },
  // «May no one ever eat fruit from you again!»
  { verse: '41.11.14 40.21.19', lasts: 11, cues: [
    ['jesus', 0.3, 0.7, { dx: -18 }], ['jesus', 0.6, 0, { pose: 'speaks' }], [WITH.join(' '), 1, 0, { pose: 'stands' }], ['world', 0, 0, { at: 'tree', up: 120 }], ['world', 1.6, 2, { zoom: 1.2 }], ['tree/grey1', 2, 1.2, { show: 1 }], ['tree/grey2', 3.2, 1.2, { show: 1 }], ['tree/grey3', 4.4, 1.2, { show: 1 }], ...GREEN.flatMap((name, i) => [[DRY[i], 5 + i * 0.35, 0.9, { show: 1 }], [name, 5.2 + i * 0.35, 0.9, { show: 0 }]]), ...FALL.flatMap((name, i) => [[name, 6.2 + i * 0.45, 0, { up: 1, show: 1 }], [name, 6.2 + i * 0.45, 1.6, { y: -6, dx: 4 + i * 20, turn: 200 - i * 60 }, 'fall']]), ...DRY.map((name, i) => [name, 7.4 + i * 0.4, 0.9, { show: 0, y: 46 }, 'fall']), ['world', 9, 1.6, { zoom: 1 }], ['sky', 3, 4, 'day'],
  ] },
  // «Rabbi, look! The fig tree you cursed has withered.»
  { verse: '41.11.20-21 40.21.20', lasts: 7, cues: [
    ['with-1', 0.4, 0, { pose: 'points' }], ['with-1', 0.4, 0.7, { dx: -58 }], [WITH.slice(1).join(' '), 1.4, 0, { pose: 'wonders' }, 'smooth', 0.3], ['tree', 2.2, 0.16, { turn: 1.4 }], ['tree', 2.36, 0.5, { turn: 0 }, 'ring'], ['jesus', 3, 0, { face: -1 }], ['with-1', 3.4, 0, { pose: 'wonders' }], ['jesus', 4.4, 0, { pose: 'speaks' }],
  ] },
  // «If anyone says to this mountain: Be lifted up and thrown into the sea, and does not doubt in his heart …»
  { verse: '41.11.22-23 40.21.21-22', lasts: 15, cues: [
    [`tree groves track ${FALL.join(' ')} jesus ${WITH.join(' ')}`, 0, 0.4, { up: 0 }], ['sea', 0.3, 0.5, { up: 1 }], ['mount', 0.4, 0.5, { up: 1 }], ['jesus', 0.8, 0, { dx: -96, z: 0.26, face: 1, pose: 'points' }], ['jesus', 0.8, 0.4, { up: 1 }], ['with-1', 0.8, 0, { dx: -140, z: 0.3, face: 1, pose: 'stands' }], ['with-1', 0.9, 0.4, { up: 1 }], ...[2.4, 3, 3.6].flatMap((at, i) => [['mount', at, 0.15, { turn: i % 2 ? 1.6 : -1.6 }], ['mount', at + 0.15, 0.25, { turn: 0 }], ...thump(at, 4 + i)]), ['glow', 3.4, 0, { up: 1 }], ['glow', 3.4, 2, { show: 0.9, size: 1.6, y: -200 }], ['mount', 4.2, 1.9, { y: -190, turn: -4 }, 'smooth'], ...puff(1, 4.3, 40, 0.48, 1.4), ...puff(2, 4.5, 110, 0.48, 1.5), ['mount', 6.3, 1, { dx: -60, y: -260, z: 0.86, size: 0.8, turn: -20 }, 'smooth'], ['glow', 6.3, 1, { dx: -60, y: -300 }], ['mount', 7.3, 0.9, { y: 130, turn: -34 }, 'fall'], ['mount', 8.1, 0.2, { show: 0 }], ...thump(7.9, 9), ['splash', 7.8, 0, { up: 1, show: 1, dx: -60, y: -30, z: 0.83 }], ['splash', 7.8, 0.6, { size: 1.5 }, 'out'], ['splash', 8.5, 0.8, { size: 1.7, y: 30, show: 0 }, 'fall'], ['glow', 8, 1.6, { show: 0 }], ['with-1', 4.6, 0, { pose: 'wonders' }], ['jesus', 9, 0, { pose: 'speaks', face: -1 }], ['sky', 8, 4, 'gold'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  GREEN.forEach((name, i) => { of(name).turn += 1.6 * swing(time, 1.4, i); }); of('sea').dx += 8 * swing(time, 0.8);
  if (beat === MOUNTAIN && since > 4.2 && since < 7.3) of('mount').y += 4 * swing(time, 2.4);
}
