// The new temple, Ezekiel 40–42 (docs/claude/vandring.md). The old one has been in ruins for fourteen years. He is shown
// one that is not there yet, and it is measured, room by room, as if it were.
import { acts, each, lent, swing, thump } from '../walk-kit.js';

const PARTS = ['outer', 'gate', 'inner', 'tower-l', 'tower-r', 'house'];

export const beside = { story: 'synet-om-det-nye-tempelet', verse: '26.40.2', sky: 'evening', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('haggai-zechariah', ['mound', 'wreck'], { behind: true, over: 1, sharp: 0.5 }), ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, veryhigh: { behind: true, over: 2, sharp: 0.7 }, plan: { over: 4, lit: true }, hightemple: { over: 3, sharp: 1.1 }, rod: { over: 8 }, cord: { over: 9, lit: true }, bronze: acts('man:saffron/linen', 'stands=hold points speaks', { over: 7, lit: true }), seer: acts('esekiel', 'sits weeps=sitsad stands looks=up raises=raise wonders walks', { over: 8 }), breath: { is: 'sealed-144/gust-1', over: 10, lit: true },
};

export const first = {
  ridge: { z: 1.5 }, mound: { z: 0.9 }, wreck: { z: 0.84 }, veryhigh: { y: 330, z: 0.84, size: 1 }, plan: { dx: 10, y: -26, z: 0.8, size: 1 }, hightemple: { dx: 10, y: -26, z: 0.81, size: 1 }, ...each(PARTS.flatMap((n) => [`plan/${n}`, `hightemple/${n}`]), () => ({ show: 0 })), rod: { dx: -106, z: 0.44, size: 0.9, show: 0 }, cord: { dx: -96, y: -60, z: 0.43, show: 0, wide: 0.05 }, bronze: { dx: -132, z: 0.46, size: 1.14, show: 0 }, seer: { dx: -66, z: 0.3, pose: 'sits' }, breath: { dx: -330, x: -60, y: -60, z: 0.26 }, world: { far: 0 }, sky: { is: 'evening' },
};
/** He measures a part: the lines are drawn first, and then it stands there. */
const built = (n, t, dx) => [['rod', t - 0.4, 0.6, { dx }, 'smooth'], [`plan/${n}`, t, 0.2, { show: 1 }], [`plan/${n}`, t, 0, { wide: 0.05 }], [`plan/${n}`, t, 0.7, { wide: 1 }, 'smooth'], [`hightemple/${n}`, t + 0.8, 0, { tall: 0.1 }], [`hightemple/${n}`, t + 0.8, 0.3, { show: 1 }], [`hightemple/${n}`, t + 0.8, 0.8, { tall: 1 }, 'out'], [`plan/${n}`, t + 1.5, 0.6, { show: 0 }]];

export const beats = [
  // «In the fourteenth year after the city had fallen, the hand of the Lord was on me. In visions of God he brought me to the land of Israel and set me down on a very high mountain.»
  { verse: '26.40.1-2', lasts: 11, cues: [
    ['ridge mound wreck', 0, 0.5, { up: 1 }], ['seer', 0.4, 0.4, { up: 1 }], ['seer', 1.2, 0, { pose: 'weeps' }], ['breath', 3, 0, { up: 1 }], ['breath', 3, 2.4, { dx: 330, x: 60 }, 'even'], ['seer', 4, 0, { pose: 'looks' }], ['veryhigh', 4, 0, { up: 1 }], ['mound wreck', 4.4, 1.6, { y: 260, show: 0 }, 'fall'], ['veryhigh', 4.4, 3, { y: 30 }, 'smooth'], ['seer', 4.6, 2.6, { y: -44, z: 0.5, dx: -36 }, 'smooth'], ['sky', 4.6, 3.4, 'dawn'], ['seer', 7.6, 0, { pose: 'stands' }],
  ] },
  // «There was a man who shone like bronze, with a linen cord and a measuring rod in his hand. Look with your eyes, and tell the house of Israel everything you see.»
  { verse: '26.40.3-4', lasts: 9, cues: [
    ['bronze rod cord', 0.4, 0, { up: 1, y: -30 }], ['bronze', 0.4, 0.9, { show: 1 }], ['rod', 1, 0.6, { show: 1 }], ['seer', 1.6, 0, { pose: 'wonders' }], ['bronze', 2.6, 0, { pose: 'speaks' }], ['cord', 3.4, 0.2, { show: 1 }], ['cord', 3.4, 1.8, { wide: 1.4 }, 'out'], ['sky', 2, 4, 'morning'], ['bronze', 6, 0, { pose: 'points' }], ['cord', 6.6, 0.8, { wide: 0.05 }], ['cord', 7.4, 0.2, { show: 0 }],
  ] },
  // «He measured the wall, and the gates, and the courts, and he measured the house.»
  { verse: '26.40.5-47', lasts: 17, cues: [
    ['plan hightemple', 0.2, 0, { up: 1 }], ['seer', 0.2, 1, { dx: -150, z: 0.36 }], ['bronze', 0.2, 1, { dx: -100, z: 0.5 }], ...built('outer', 1, -172), ...built('gate', 3.4, -30), ...built('inner', 5.8, -116), ...built('tower-l', 8.2, -166), ...built('tower-r', 9.4, 128), ...built('house', 11.6, -48), ...thump(13.2, 3), ['sky', 9, 5, 'day'], ['seer', 14, 0, { pose: 'raises' }],
  ] },
  // «He measured it on all four sides: five hundred rods. It had a wall all round it, between what is holy and what is not.»
  { verse: '26.42.15-20', lasts: 8, cues: [
    ['rod bronze', 0.2, 0.7, { show: 0 }], ['cord', 0.4, 0, { dx: -176, y: -30, z: 0.78, wide: 0.05 }], ['cord', 0.5, 0.2, { show: 1 }], ['cord', 0.5, 2.6, { wide: 2.1 }, 'smooth'], ['seer', 1, 1.4, { dx: -30, z: 0.3, y: -6 }], ['seer', 1, 0, { pose: 'wonders' }], ['cord', 5, 0.8, { show: 0 }], ['sky', 2, 4, 'gold'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { of('cord').tall = 1 + 0.2 * swing(time, 2.4); of('bronze').turn = 0.8 * swing(time, 1.2); }
