// The lamp under a measure, Mark 4,21 and its others (docs/claude/vandring.md). It is a moment: dark, light, dark, light.
import { each, hops, row, swing } from '../walk-kit.js';

const [UNDER, ON] = [0, 1];
const FOLK = row('folk', 4);
const LOOKS = ['oldwoman', 'child2', 'man3', 'girl'];

export const beside = { story: 'lignelsen-om-lampen', verse: '41.4.21 42.8.16 40.5.15', sky: 'starry', land: 'city' };

export const cast = {
  room: { is: 'last-supper/loft', behind: true, over: -4, sharp: 0.6, travels: 60 }, goods: { is: 'lamp/dark-room', behind: true, over: 1 }, 'dark-room': { behind: true, over: 1 }, bed: { is: 'bed@80,110*1.5', behind: true, over: 2 }, stand: { over: 6 }, light: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 }, lykt: { is: 'ten-virgins/lykt-1', over: 8, lit: true, sharp: 1.4 }, bushel: { over: 9, lit: 'leak' },
  woman: { is: { walks: 'woman.walk', hides: 'woman.bend', stands: 'woman.stand', wonders: 'woman.heart', lifts: 'woman.up', glad: 'woman.raise' }, over: 7, shadow: 30 }, ...each(FOLK, (i) => ({ is: { sits: `${LOOKS[i]}.sit`, glad: `${LOOKS[i]}.sitraise` }, over: 5, shadow: 26 })),
};
delete cast.goods;

export const first = {
  room: { z: 0.7 }, 'dark-room': { z: 0.6 }, bed: { dx: 92, z: 0.5 }, stand: { dx: 14, z: 0.24 }, light: { dx: 0, y: -60, z: 0.3, size: 0.1, show: 0 }, lykt: { dx: 10, y: 0, z: 0.2, size: 1.2 }, 'lykt/smoke': { show: 0 }, bushel: { dx: 14, y: -150, z: 0.19, show: 0 }, 'bushel/leak': { show: 0 }, woman: { dx: -40, z: 0.24, pose: 'hides' }, ...each(FOLK, (i) => ({ dx: [-116, -78, 70, 116][i], z: [0.36, 0.14, 0.32, 0.16][i], size: i % 2 ? 0.8 : 1 })), world: { far: 0, bare: 1, night: 0.66 }, sky: { is: 'starry' },
};

export const beats = [
  // «Does anyone bring in a lamp to put it under a measure or under the bed?»
  { verse: '41.4.21 42.8.16 40.5.15', lasts: 11, cues: [
    ['room dark-room', 0, 0.4, { up: 1 }], ['bed', 0.2, 0.3, { up: 1 }], [FOLK.join(' '), 0.3, 0.3, { up: 1 }, 'pop', 0.1], ['woman lykt', 0.5, 0.3, { up: 1 }], ['lykt/flame', 0, 0, { size: 0.1, show: 0 }], ['lykt/glow', 0, 0, { show: 0 }], ['light', 0.6, 0, { up: 1 }], ['lykt/flame', 1.6, 0.4, { size: 1.2, show: 1 }, 'pop'], ['light', 1.6, 1, { size: 0.9, show: 1 }], ['world', 1.6, 1, { night: 0.1 }], ['woman', 2.8, 0, { pose: 'stands' }],
    ['bushel', 4.2, 0, { up: 1 }], ['bushel', 4.2, 0.4, { show: 1 }], ['woman', 4.2, 0, { pose: 'hides' }], ['bushel', 4.8, 0.45, { y: 0 }, 'fall'], ['light', 5.1, 0.35, { size: 0.1, show: 0 }], ['world', 5.1, 0.35, { night: 0.7 }], ['lykt/glow', 5.1, 0.2, { show: 0 }], ['bushel/leak', 5.3, 0.3, { show: 1 }], ['woman', 6, 0, { pose: 'stands' }], ['woman', 7.6, 0, { pose: 'wonders' }], ['woman', 8.6, 0, { face: -1 }], ['woman', 9.3, 0, { face: 1 }],
  ] },
  // «Is it not to put it on the lampstand?»
  { verse: '41.4.21 42.8.16 40.5.15', lasts: 9, cues: [
    ['woman', 0.3, 0, { pose: 'hides' }], ['bushel', 0.9, 0.5, { y: -120, dx: 60 }, 'out'], ['bushel', 1.5, 0.6, { y: 0, dx: 128, turn: 170, show: 1 }, 'fall'], ['bushel/leak', 0.9, 0.2, { show: 0 }], ['light', 0.9, 0.8, { size: 0.9, show: 1 }], ['world', 0.9, 0.8, { night: 0.1 }], ['stand', 2, 0.4, { up: 1 }], ['woman', 2.3, 0, { pose: 'lifts' }], ['lykt', 2.3, 1, { y: -119, z: 0.23 }], ['light', 2.3, 1.4, { y: -130, size: 1.7 }], ['world', 2.3, 1.4, { night: -0.1 }], ['lykt/flame', 3.3, 0.5, { size: 1.5 }, 'pop'], ['lykt/glow', 3.3, 0.6, { show: 1, size: 1.3 }], [FOLK.join(' '), 3.8, 0, { pose: 'glad' }, 'smooth', 0.15], ['woman', 4.4, 0, { pose: 'glad' }], ['bed', 2, 0, { up: 1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('light').size *= 1 + 0.03 * swing(time, 3.1); of('lykt/flame').size *= 1 + 0.07 * swing(time, 9); of('lykt/flame').turn = 4 * swing(time, 5);
  if (beat === ON && since > 3.8) hops(of, FOLK, time, 6);
  if (beat === UNDER) for (const [i, name] of FOLK.entries()) of(name).y += 0.8 * swing(time, 1.7, i);
}
