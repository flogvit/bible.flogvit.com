// The letter to Laodicea, Revelation 3,14–22 (docs/claude/vandring.md). Water that is neither hot nor cold, and a man who
// needs nothing. Then somebody knocks. The handle is on the inside.
import { acts, each, lent, row, swing } from '../walk-kit.js';

const RINGS = row('ring', 3);

export const beside = { story: 'brevet-til-menigheten-i-laodikea', verse: '66.3.20', sky: 'day', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), hotspring: { over: 4, sharp: 1.1 }, coldspring: { over: 4, sharp: 1.1 }, basin: { over: 6 }, rich: acts('rich', 'stands holds=hold+cup turns=sad points=heart walks reaches', { over: 7 }),
  hall: { is: 'great-banquet/room', behind: true, over: 0, sharp: 0.7 }, mirror: { over: 4, sharp: 1.1 }, chest: { is: 'chestopen', over: 5 }, chest2: { is: 'chestopen', over: 5 }, bared: acts('beggar', 'stands weeps=sad', { over: 5 }), salve: { is: '#jaroil', over: 8 }, gold: { is: 'babylon-falls/cargo-1', over: 8 }, robe: { is: 'lamb-wedding/gown', over: 8, lit: true }, lord: acts('jesus', 'stands reaches=reach gives walks sits=sittalk blesses', { over: 7, lit: true }),
  front: { is: 'friend-midnight/portal', over: 5, lit: 'light' }, house: { is: 'friend-midnight/street', behind: true, over: 1, sharp: 0.5 }, ...each(RINGS, (i) => (i ? { like: 'ring-1', over: 9, lit: true } : { is: 'joseph-sold/voice', over: 9, lit: true })), room: { is: 'friend-midnight/room', behind: true, over: 0, sharp: 0.7 }, board: { is: 'philippi-prison/table', over: 8 }, light: { is: 'babylon-falls/lamplight-1', over: 9, lit: true }, guest: acts('man4', 'sits=sittalk stands walks reaches', { over: 6 }),
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, hotspring: { dx: -130, z: 0.5, size: 1.1 }, 'hotspring/steam': { show: 0.9 }, coldspring: { dx: 128, z: 0.5, size: 1.1 }, basin: { dx: 0, z: 0.3, size: 1 }, rich: { dx: 62, z: 0.36, face: -1, show: 1 }, mirror: { dx: -64, z: 0.44, size: 1.1 }, hall: { z: 0.66 }, chest: { dx: 130, z: 0.4 }, chest2: { dx: 92, z: 0.28, size: 0.8 }, bared: { dx: -64, z: 0.43, size: 0.66, show: 0, y: -24 }, salve: { dx: -4, y: -4, z: 0.24, size: 0.7, show: 0 }, gold: { dx: -60, z: 0.24, size: 0.7, show: 0 }, robe: { dx: 54, y: -6, z: 0.25, size: 0.62, show: 0 }, lord: { dx: -300, x: -60, z: 0.38 },
  house: { dx: 30, z: 0.9 }, front: { dx: 44, z: 0.5, size: 1.2 }, ...each(RINGS, () => ({ dx: 14, y: -96, z: 0.44, size: 0.3, show: 0 })), room: { z: 0.6 }, board: { dx: 4, z: 0.26, size: 1.16 }, light: { dx: 2, y: -62, z: 0.25, size: 0.8 }, guest: { dx: 74, z: 0.34, face: -1 }, world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // «You are neither cold nor hot. I wish you were one or the other!»
  { verse: '66.3.14-16', lasts: 9.6, cues: [
    ['ridge groves track', 0, 0.5, { up: 1 }], ['hotspring coldspring', 0.4, 0.5, { up: 1 }], ['basin', 0.8, 0.5, { up: 1 }], ['rich', 1.2, 0.4, { up: 1 }], ['rich', 1.8, 0, { pose: 'reaches' }], ['rich', 3, 0, { pose: 'holds' }], ['rich', 4.6, 0, { pose: 'turns' }], ['rich', 4.7, 0.6, { dx: 76 }], ['hotspring/steam', 5.4, 1, { size: 1.2 }], ['hotspring/steam', 6.4, 1, { size: 1 }], ['rich', 6.4, 0, { pose: 'stands' }],
  ] },
  // «You say: I am rich and need nothing. But you do not know that you are wretched and poor and blind and naked. Buy from me gold refined in fire, white clothes, and ointment for your eyes.»
  { verse: '66.3.17-19', lasts: 13, cues: [
    ['ridge groves track hotspring coldspring basin', 0, 0.5, { up: 0 }], ['world', 0, 0, { bare: 1 }], ['hall', 0.1, 0.5, { up: 1 }], ['mirror chest chest2', 0.3, 0.4, { up: 1 }, 'pop', 0.14], ['rich', 0.3, 0.8, { dx: 32, z: 0.34 }], ['rich', 1.4, 0, { pose: 'points' }], ['bared', 3, 0, { up: 1 }], ['bared', 3, 1.4, { show: 1 }], ['rich', 4.8, 0, { pose: 'turns' }], ['bared', 5, 0, { pose: 'weeps' }], ['lord', 6, 0, { up: 1 }], ['lord', 6, 1.8, { dx: -136, x: 0 }, 'out'], ['lord', 7.8, 0, { pose: 'gives' }], ['gold salve robe', 8, 0, { up: 1 }], ...['gold', 'robe', 'salve'].map((name, i) => [name, 8.1 + i * 0.6, 0.5, { show: 1 }, 'pop']), ['rich', 10.6, 0, { pose: 'reaches' }],
  ] },
  // «I stand at the door and knock. If anyone hears my voice and opens the door, I will come in and eat with him, and he with me.»
  { verse: '66.3.20-22', lasts: 19, cues: [
    ['hall mirror chest chest2 bared gold robe salve rich', 0, 0.5, { up: 0 }], ['world', 0, 0, { bare: 0 }], ['sky', 0, 0.8, 'night'], ['ridge house', 0.1, 0.5, { up: 1 }], ['front', 0.3, 0.5, { up: 1 }], ['lord', 0, 0, { dx: -250, x: -60, pose: 'walks', z: 0.4 }], ['lord', 0.6, 2, { dx: -26, x: 0 }, 'even'], ['lord', 2.6, 0, { pose: 'reaches' }], [RINGS.join(' '), 2.8, 0, { up: 1 }], ...[3, 3.6, 5.4].flatMap((t, n) => [[RINGS[n], t, 0, { show: 0.9, size: 0.3 }], [RINGS[n], t, 1, { show: 0, size: 1.5 }, 'out'], ['lord', t, 0.14, { dx: -20 }], ['lord', t + 0.14, 0.24, { dx: -26 }]]), ['lord', 6.2, 0, { pose: 'stands' }], ['front/light', 7, 0.6, { show: 1 }], ['front/leaf-l front/leaf-r', 7.8, 1, { wide: 0.16 }], ['guest', 8.2, 0, { up: 1, dx: 46, z: 0.52, pose: 'stands' }], ['lord', 9.2, 0, { pose: 'walks' }], ['lord', 9.3, 1.4, { dx: 36, z: 0.48 }, 'even'], ['ridge house front lord guest', 10.8, 0.5, { up: 0 }], ['world', 10.9, 0, { bare: 1 }], ['room', 10.9, 0.5, { up: 1 }], ['board light', 11.1, 0.4, { up: 1 }], ['lord', 11.2, 0, { dx: -66, z: 0.34, pose: 'sits' }], ['guest', 11.2, 0, { dx: 70, z: 0.34, pose: 'sits' }], ['lord guest', 11.3, 0.4, { up: 1 }], ['light/glow', 12, 2, { size: 2.2 }, 'out'], ['lord', 13.4, 0, { pose: 'blesses' }], ['guest', 14.6, 0, { pose: 'reaches' }], ['lord', 15.4, 0, { pose: 'sits' }], ['guest', 16, 0, { pose: 'sits' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { of('hotspring/steam').turn = 3 * swing(time, 1); of('light/glow').size *= 1 + 0.06 * swing(time, 4); of('light/all').tall = 1 + 0.03 * swing(time, 7); of('robe/glow').size *= 1 + 0.04 * swing(time, 2); }
