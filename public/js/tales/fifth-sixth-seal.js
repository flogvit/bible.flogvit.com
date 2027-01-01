// The fifth and the sixth seal, Revelation 6,9–17 (docs/claude/vandring.md). First those who ask how long, and get
// something to wear while they wait. Then everything that has always been there, is moved.
import { acts, each, lent, row, swing, thump } from '../walk-kit.js';

const SOULS = row('soul', 9), STARS = row('star', 10), FIGS = row('fig', 9);

export const beside = { story: 'det-femte-og-sjette-seglet', verse: '66.6.12', sky: 'night', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('throne-room', ['glass'], { behind: true, over: 0, lit: true, sharp: 0.5, travels: 60 }), ...lent('lamb-scroll', ['scroll', 'lamb'], { over: 20, lit: true }), altar: { over: 4, lit: true }, ...each(SOULS, (i) => (i < 3 ? { over: 6, lit: true } : { like: `soul-${(i % 3) + 1}`, limbs: true, over: 6, lit: true })), ...lent('joseph-sold', ['voice'], { over: 3, lit: true }),
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), blacksun: { over: 1, lit: true }, redmoon: { over: 1, lit: true }, ...each(STARS, (i) => (i ? { like: 'star-1', limbs: true, over: 3, lit: true } : { over: 3, lit: true })), tree: { is: 'fig-tree/tree', over: 7, shadow: 50 }, ...each(FIGS, (i) => (i ? { like: 'fig-1', over: 8 } : { over: 8 })), sheet: { over: 1, lit: true, sharp: 0.4 }, skyroll: { over: 2, lit: true, sharp: 0.5 }, 'isle-1': { is: 'withered-fig/mount', over: 4 }, 'isle-2': { like: 'isle-1', over: 4 }, sea: { is: 'withered-fig/sea', behind: true, over: 0, sharp: 0.5 },
  caves: { behind: true, over: 3, sharp: 0.6 }, king: acts('king', 'runs=run weeps=sad shields=guard kneels', { over: 8 }), chief: acts('soldier', 'runs=run shields=guard', { over: 7 }), rich: acts('rich', 'runs=run shields=guard', { over: 7 }), slave: acts('servant2', 'runs=run shields=guard', { over: 6 }), free: acts('man4', 'runs=run shields=guard', { over: 6 }),
};

export const first = {
  glass: { z: 1 }, scroll: { dx: 0, y: -330, z: 0.3, size: 0.9, show: 0 }, 'scroll/open': { show: 0 }, ...each(['scroll/s1', 'scroll/s2', 'scroll/s3', 'scroll/s4'], () => ({ show: 0 })), lamb: { dx: 0, y: -350, z: 0.34, size: 0.9, show: 0 }, altar: { z: 0.4, size: 1.16 }, ...each(SOULS, (i) => ({ dx: [-66, -42, -18, 6, 30, 54, -54, -4, 44][i], y: i > 5 ? -4 : -22, z: i > 5 ? 0.385 : 0.395, size: 0.92, show: 0 })), ...each(SOULS.map((name) => `${name}/white`), () => ({ show: 0 })), voice: { dx: 0, y: -90, z: 0.38, size: 0.3, show: 0 },
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, blacksun: { dx: -90, y: -560, z: 1.4, size: 1.1 }, 'blacksun/black': { show: 0 }, redmoon: { dx: 150, y: -440, z: 1.4, size: 1.1 }, 'redmoon/red': { show: 0 }, ...each(STARS, (i) => ({ dx: -40 + ((i * 97) % 300), y: -900, z: 1.3, size: 0.8 })), tree: { dx: -60, z: 0.28, size: 1.1 }, 'tree/bare': { show: 0 }, 'tree/buds': { show: 0 }, ...each(FIGS, (i) => ({ dx: -130 + i * 18, y: -150 - (i % 3) * 26, z: 0.27, size: 0.9 })), sheet: { x: 72, y: -40, z: 1.5, size: 1.3 }, skyroll: { x: 72, y: -40, z: 1.49, size: 1.3 }, 'isle-1': { dx: -86, z: 0.7, size: 1 }, 'isle-2': { dx: 96, z: 0.86, size: 0.9, face: -1 }, sea: { z: 0.94 },
  caves: { z: 0.66 }, king: { dx: 250, x: 60, z: 0.24, face: -1, pose: 'runs' }, chief: { dx: -250, x: -60, z: 0.3, pose: 'runs' }, rich: { dx: 290, x: 60, z: 0.34, face: -1, pose: 'runs' }, slave: { dx: -290, x: -60, z: 0.38, pose: 'runs' }, free: { dx: 330, x: 60, z: 0.4, face: -1, pose: 'runs' }, world: { bare: 1, far: 0 }, sky: { is: 'starry' },
};
const opens = (n) => [['lamb scroll', 0.1, 0, { up: 1 }], ['lamb scroll', 0.1, 0.6, { show: 1 }], [`scroll/s${n}`, 1, 0.5, { y: 70, turn: 50, show: 0 }, 'fall'], ['lamb scroll', 1.9, 0.6, { show: 0 }], ['lamb scroll', 2.5, 0, { up: 0 }]];

export const beats = [
  // «How long, Lord?» Each of them was given a white robe, and they were told to rest a little longer.
  { verse: '66.6.9-11', lasts: 13.6, cues: [
    ['glass altar', 0, 0.5, { up: 1 }], ...opens(5), ['world', 0, 0, { at: 'altar', up: 60 }], ['world', 2, 1.6, { zoom: 1.35 }], [SOULS.join(' '), 2, 0, { up: 1 }], ...SOULS.map((name, i) => [name, 2.4 + i * 0.14, 0.5, { show: 1 }]), ['voice', 4.2, 0, { up: 1 }], ...[4.3, 5.6].flatMap((t) => [['voice', t, 0, { show: 0.9, size: 0.3 }], ['voice', t, 1.5, { show: 0, size: 2.4 }, 'out']]), ...SOULS.flatMap((name, i) => [[`${name}/white`, 7 + i * 0.36, 0.5, { show: 1 }], [`${name}/grey`, 7.2 + i * 0.36, 0.5, { show: 0 }]]), ['altar/fire', 7, 2, { size: 1.15 }], ['world', 11, 2, { zoom: 1 }],
  ] },
  // «The sun became black as sackcloth, the whole moon became like blood, and the stars fell, as a fig tree drops its unripe figs when a strong wind shakes it.»
  { verse: '66.6.12-13', lasts: 13.6, cues: [
    [`altar glass ${SOULS.join(' ')} voice`, 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 0 }], ...opens(6), ['sky', 0, 0.8, 'fog'], ['ridge groves track', 0.2, 0.5, { up: 1 }], ['tree', 0.4, 0.5, { up: 1 }], [FIGS.join(' '), 0.6, 0.3, { up: 1 }], ['blacksun redmoon', 0.6, 0.6, { up: 1 }], ...[2.4, 3, 3.6, 4.2].flatMap((t, i) => thump(t, 6 + i)), ['blacksun/black', 3, 1.6, { show: 1 }], ['world', 3, 1.8, { night: 0.36 }], ['sky', 3.4, 1.8, 'starry'], ['redmoon/pale', 5, 1.2, { show: 0 }], ['redmoon/red', 4.8, 1.2, { show: 1 }], [STARS.join(' '), 6, 0, { up: 1 }], ...STARS.map((name, i) => [name, 6.2 + i * 0.5, 1.5, { dx: -210 + ((i * 97) % 300), y: 20 }, 'fall']), ...[6.2, 7.4, 8.6, 9.8].flatMap((t) => [['tree', t, 0.3, { turn: 4 }], ['tree', t + 0.3, 0.4, { turn: -2 }], ['tree', t + 0.7, 0.4, { turn: 0 }]]), ...FIGS.map((name, i) => [name, 6.4 + i * 0.5, 0.9, { y: -2, dx: -120 + i * 26, turn: 200 }, 'fall']),
  ] },
  // «The sky was taken away like a scroll that is rolled up, and every mountain and island was moved from its place.»
  { verse: '66.6.14', lasts: 9.6, cues: [
    [`tree blacksun redmoon ${STARS.join(' ')} ${FIGS.join(' ')}`, 0, 0.4, { up: 0 }], ['groves track', 0, 0.4, { up: 0 }], ['sheet skyroll', 0, 0, { up: 1 }], ['sea isle-1 isle-2', 0.2, 0.5, { up: 1 }], ['sky', 0.6, 0.5, 'blinding'], ['world', 0.4, 1, { night: 0.1 }], ['sheet skyroll', 1.6, 5, { x: -72 }, 'smooth'], ['sheet skyroll', 6.8, 0, { up: 0 }], ...[3, 3.8, 4.6].flatMap((t, i) => thump(t, 5 + i)), ['isle-1', 3.4, 3.6, { dx: -250, x: -60, turn: -5 }, 'smooth'], ['isle-2', 4, 3.6, { dx: 270, x: 60, turn: 5 }, 'smooth'],
  ] },
  // «The kings of the earth, the great and the rich, every slave and every free man hid in the caves. Who can stand?»
  { verse: '66.6.15-17', lasts: 10, cues: [
    ['sea isle-1 isle-2 ridge', 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 1 }], ['sky', 0, 1, 'sunrise'], ['caves', 0.2, 0.5, { up: 1 }], ['king chief rich slave free', 0.6, 0, { up: 1 }], ['chief', 0.7, 2, { dx: -84, x: 0 }, 'even'], ['slave', 0.9, 2.2, { dx: -40, x: 0 }, 'even'], ['king', 0.8, 2, { dx: 84, x: 0 }, 'even'], ['rich', 1.1, 2.2, { dx: 44, x: 0 }, 'even'], ['free', 1.5, 2.4, { dx: 2, x: 0 }, 'even'], ['slave', 3.1, 0.9, { dx: -124, z: 0.64 }], ['slave', 3.9, 0.4, { show: 0 }], ['free', 3.9, 0.9, { dx: 0, z: 0.64 }], ['free', 4.7, 0.4, { show: 0 }], ['rich', 3.3, 0.9, { dx: 126, z: 0.64 }], ['rich', 4.1, 0.4, { show: 0 }], ['chief', 2.7, 0, { pose: 'shields' }], ['king', 2.8, 0, { pose: 'shields' }], ['king', 4.4, 0, { pose: 'weeps' }], ['world', 5, 3, { night: 0 }], ['sky', 5, 3, 'blinding'], ['king', 6.4, 0, { pose: 'kneels' }], ...thump(5.6, 6),
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) {
  of('altar/fire').tall = 1 + 0.1 * swing(time, 6); of('lamb/glow').size *= 1 + 0.04 * swing(time, 2); STARS.forEach((name, i) => { of(`${name}/star`).turn = 20 * swing(time, 3, i); });
  SOULS.forEach((name, i) => { of(name).y += 1.6 * swing(time, 1.6, i); });
}
