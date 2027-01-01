// The king's dream, Daniel 2 (docs/claude/vandring.md). Everything in it that people have made is made of something that
// shines. What ends it is a stone nobody has cut.
import { acts, each, row, swing, thump } from '../walk-kit.js';

const PARTS = ['feet', 'legs', 'belly', 'chest', 'head'], WISE = row('wise', 3), FRIENDS = ['hananja', 'misjael', 'asarja'];

export const beside = { story: 'daniel-tyder-nebukadnesars-drom', verse: '27.2.31', sky: 'night', land: 'desert' };
export const clears = true;

export const cast = {
  hall: { is: 'belshazzar-feast/hall', behind: true, over: 0, sharp: 0.6 }, bed: { is: 'bed@80,110*1.5', over: 5 }, king: acts('nebukadnesar', 'sleeps wakes=sit strikes=point stands wonders falls=bow sits=throne', { over: 7 }), ...each(WISE, (i) => acts(['babylonian', 'scribe', 'babylonian2'][i], 'stands shields=guard kneels=plead', { over: 7 })), daniel: acts('daniel', 'kneels=plead raises=raise stands speaks points', { over: 8 }), ...each(FRIENDS, (i) => acts(['hananja-sjadrak', 'misjael', 'abed-nego-asarja'][i], 'kneels=plead raises=raise', { over: 7 })), room: { is: 'annunciation/room', behind: true, over: 0, sharp: 0.7 }, shaft: { is: 'saul-conversion/shaft', over: 3, lit: true, sharp: 0.5 },
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, sand: { is: 'pillar-cloud-fire/dunes', behind: true, over: 1, sharp: 0.5 }, earthmount: { behind: true, over: 2, sharp: 0.7 }, colossus: { over: 5, lit: 'glow', sharp: 1.3 }, cutstone: { over: 8, sharp: 1.1 }, chaff: { over: 9 }, 'chaff-2': { like: 'chaff', over: 9 }, gust: { is: 'sealed-144/gust-1', over: 10 },
};

export const first = {
  hall: { z: 0.5 }, bed: { dx: 0, z: 0.4 }, king: { dx: 2, y: -34, z: 0.38, pose: 'sleeps' }, ...each(WISE, (i) => ({ dx: [64, 106, 146][i], z: [0.32, 0.36, 0.3][i], face: -1 })), daniel: { dx: -24, z: 0.3, pose: 'kneels' }, ...each(FRIENDS, (i) => ({ dx: [40, 88, -84][i], z: [0.36, 0.33, 0.35][i], face: i < 2 ? -1 : 1, pose: 'kneels' })), room: { z: 0.54 }, shaft: { dx: -24, y: 0, z: 0.4, show: 0 },
  ridge: { z: 1.5 }, sand: { z: 1.02, wide: 1.25 }, earthmount: { z: 0.9, size: 0.04, show: 0 }, colossus: { dx: 10, z: 0.56, size: 1.06 }, ...Object.fromEntries(PARTS.map((name) => [`colossus/${name}`, { show: 0 }])), cutstone: { dx: -260, x: -60, y: -330, z: 0.5, size: 0.7 }, chaff: { dx: 10, y: -30, z: 0.46, show: 0 }, 'chaff-2': { dx: 30, y: -150, z: 0.47, show: 0 }, gust: { dx: -330, x: -60, y: -60, z: 0.4 }, world: { far: 0, bare: 1 }, sky: { is: 'night' },
};

export const beats = [
  // «Nebuchadnezzar had dreams, and could not sleep. He told his wise men to tell him both the dream and what it meant. There is nobody on earth who can, they said. And the king was furious.»
  { verse: '27.2.1-13', lasts: 11, cues: [
    ['hall', 0, 0.5, { up: 1 }], ['bed king', 0.3, 0.4, { up: 1 }], ['world', 0, 0, { night: 0.3 }], ['king', 2.4, 0, { pose: 'wakes' }], ['world', 3, 0.8, { night: 0 }], [WISE.join(' '), 3.4, 0.4, { up: 1 }, 'pop', 0.14], ['bed', 4.6, 0.4, { up: 0 }], ['king', 4.6, 0, { pose: 'stands', y: 0, dx: -76, z: 0.34 }], [WISE.join(' '), 5.6, 0, { pose: 'shields' }, 'smooth', 0.16], ['king', 7, 0, { pose: 'strikes' }], ...thump(7, 5), [WISE.join(' '), 7.5, 0, { pose: 'kneels' }, 'smooth', 0.12],
  ] },
  // «Daniel told his friends, and they prayed to the God of heaven. Then the secret was shown to Daniel in a vision in the night.»
  { verse: '27.2.17-23', lasts: 9, cues: [
    [`hall king ${WISE.join(' ')}`, 0, 0.5, { up: 0 }], ['room', 0.1, 0.5, { up: 1 }], ['world', 0, 0.8, { night: 0.34 }], [`daniel ${FRIENDS.join(' ')}`, 0.4, 0.4, { up: 1 }, 'pop', 0.12], ['shaft', 3, 0, { up: 1 }], ['shaft', 3, 1.4, { show: 0.9 }], ['daniel', 4.4, 0, { pose: 'raises' }], ['world', 4, 2, { night: 0.1 }], [FRIENDS.join(' '), 5.6, 0, { pose: 'raises' }, 'smooth', 0.2],
  ] },
  // «You saw a great image. Its head was of gold, its chest and arms of silver, its belly of bronze, its legs of iron, its feet of iron and clay. A stone was cut out, not by human hands, and struck it on the feet. The wind carried it all away. But the stone became a great mountain and filled the whole earth.»
  { verse: '27.2.31-35', lasts: 22, cues: [
    [`room shaft daniel ${FRIENDS.join(' ')}`, 0, 0.6, { up: 0 }], ['world', 0, 0.8, { night: 0, bare: 0 }], ['sky', 0, 0.8, 'dawn'], ['ridge sand', 0.1, 0.5, { up: 1 }], ['colossus', 0.4, 0, { up: 1 }], ...['head', 'chest', 'belly', 'legs', 'feet'].map((name, i) => [`colossus/${name}`, 0.8 + i * 1.3, 0.8, { show: 1 }]), ['world', 1, 0, { at: 'colossus', up: 190 }], ['sky', 4, 4, 'day'], ['cutstone', 8.2, 0, { up: 1 }], ['cutstone', 8.4, 1.1, { dx: -44, x: 0, y: -6, turn: 300 }, 'fall'], ...thump(9.5, 10), ['colossus/glow', 9.5, 0.6, { show: 0 }], ['colossus/feet', 9.5, 0.4, { show: 0 }], ...['legs', 'belly', 'chest', 'head'].flatMap((name, i) => [[`colossus/${name}`, 9.6 + i * 0.2, 0.9 + i * 0.16, { y: [60, 170, 260, 370][i], turn: [6, -14, 22, -50][i] }, 'fall'], [`colossus/${name}`, 10.3 + i * 0.36, 0.3, { show: 0 }], ...thump(10.4 + i * 0.36, 7)]), ['chaff chaff-2', 10.2, 0, { up: 1 }], ['chaff chaff-2', 10.3, 0.6, { show: 1 }], ['gust', 12, 0, { up: 1 }], ['gust', 12, 2, { dx: 330, x: 60 }, 'even'], ['chaff', 12.4, 1.8, { dx: 360, x: 60, y: -140 }, 'fall'], ['chaff-2', 12.7, 1.8, { dx: 360, x: 60, y: -260 }, 'fall'], ['earthmount', 14.4, 0, { up: 1, dx: -44 }], ['earthmount', 14.4, 0.6, { show: 1 }], ['earthmount', 14.4, 5.4, { size: 1.3, dx: 0 }, 'smooth'], ['cutstone', 15, 1.4, { show: 0 }], ['sky', 15, 4, 'gold'],
  ] },
  // «The God of heaven will set up a kingdom that shall never be destroyed. And King Nebuchadnezzar fell on his face: Truly, your God is the God of gods.»
  { verse: '27.2.44-48', lasts: 11, cues: [
    ['earthmount ridge sand cutstone chaff chaff-2 gust colossus', 0, 0.6, { up: 0 }], ['world', 0, 0, { bare: 1 }], ['hall', 0.1, 0.5, { up: 1 }], ['king', 0.2, 0, { dx: 62, z: 0.34, y: 0, pose: 'sits', face: -1 }], ['daniel', 0.2, 0, { dx: -62, z: 0.3, pose: 'speaks' }], ['king daniel', 0.4, 0.4, { up: 1 }], ['daniel', 2.4, 0, { pose: 'points' }], ['king', 3.6, 0, { pose: 'wonders' }], ['king', 5.4, 0, { pose: 'falls' }], ['daniel', 6.4, 0, { pose: 'raises' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { of('colossus/glow').size = 1 + 0.02 * swing(time, 1.4); of('chaff').turn = 3 * swing(time, 3); of('chaff-2').turn = -4 * swing(time, 2.6); }
