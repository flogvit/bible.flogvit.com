// The man by the Tigris, Daniel 10 (docs/claude/vandring.md). Daniel has fasted for three weeks and has no strength left.
// He is touched three times, and each time he can do a little more.
import { acts, each, swing, thump } from '../walk-kit.js';

const MEN = ['one', 'two', 'three'], WEEKS = [0, 1, 2];

export const beside = { story: 'daniel-synet-ved-tigris', verse: '27.10.5', sky: 'evening', land: 'desert' };
export const clears = true;

export const cast = {
  room: { is: 'annunciation/room', behind: true, over: 0, sharp: 0.7 }, board: { is: 'philippi-prison/table', over: 5 }, ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, sand: { is: 'pillar-cloud-fire/dunes', behind: true, over: 1, sharp: 0.5 }, tigris: { is: 'seven-trumpets/stream', behind: true, over: 2, sharp: 0.6 }, palm: { is: 'palm', over: 3 }, shiningman: { over: 6, lit: true, sharp: 1.2 }, daniel: acts('daniel', 'sits weeps=sitsad stands shields=guard falls=bow kneels=plead heart=heart speaks raises=raise', { over: 9 }), ...each(MEN, (i) => acts(['man9', 'young2', 'servant'][i], 'stands shields=guard runs', { over: 8 })),
  persia: { is: 'persian.guard+spear@80', over: 4 }, mikael: acts('mikael', 'strikes=one+sword', { over: 5, lit: true }), lamp: { is: 'babylon-falls/lamplight-1', over: 6, lit: true },
};

export const first = {
  room: { z: 0.54 }, board: { dx: 64, z: 0.34, size: 0.9 }, ridge: { z: 1.5 }, sand: { z: 1.02, wide: 1.25 }, tigris: { z: 0.6 }, 'tigris/bitter': { show: 0 }, palm: { dx: -178, z: 0.9, size: 1.2 }, shiningman: { dx: 50, y: -24, z: 0.56, size: 1.3, show: 0 }, 'shiningman/raised': { show: 0 }, 'shiningman/face': { size: 0.4, show: 0 }, daniel: { dx: -40, z: 0.3, pose: 'sits' }, ...each(MEN, (i) => ({ dx: [-142, 92, 138][i], z: [0.34, 0.3, 0.36][i] })), persia: { dx: 320, x: 60, y: -260, z: 0.8, size: 1.3, face: -1, show: 0.5 }, mikael: { dx: -320, x: -60, y: -280, z: 0.76, size: 1.1 }, lamp: { dx: 64, y: -60, z: 0.33, size: 0.8 }, world: { far: 0, bare: 1 }, sky: { is: 'evening' },
};

export const beats = [
  // «I, Daniel, mourned for three whole weeks. I ate no good food. I was by the great river, the Tigris, and looked up, and there was a man dressed in linen, with a belt of pure gold. His face was like lightning.»
  { verse: '27.10.2-6', lasts: 15, cues: [
    ['room', 0, 0.5, { up: 1 }], ['daniel board lamp', 0.3, 0.4, { up: 1 }], ['daniel', 1.2, 0, { pose: 'weeps' }], ...WEEKS.flatMap((n) => [['world', 1.2 + n * 1.1, 0.5, { night: 0.36 }], ['world', 1.8 + n * 1.1, 0.5, { night: 0 }]]), ['room board lamp', 4.8, 0.5, { up: 0 }], ['world', 4.9, 0, { bare: 0 }], ['sky', 4.6, 0.8, 'dusk'], ['ridge sand tigris palm', 4.9, 0.5, { up: 1 }], ['daniel', 4.9, 0, { pose: 'stands', dx: -76 }], [MEN.join(' '), 5.2, 0.4, { up: 1 }, 'pop', 0.12], ['shiningman', 7, 0, { up: 1 }], ['shiningman', 7, 1.6, { show: 1 }], ['sky', 7, 3, 'starry'], ['shiningman/face', 8.8, 0.3, { show: 1, size: 1.3 }, 'pop'], ['shiningman/face', 9.2, 0.8, { size: 1 }], ...thump(8.9, 4), ['daniel', 9.6, 0, { pose: 'shields' }],
  ] },
  // «Only I saw the vision. A great terror fell on the men who were with me, and they fled and hid. I was left alone, and had no strength in me. When I heard him speak, I fell in a deep sleep with my face to the ground.»
  { verse: '27.10.7-9', lasts: 9, cues: [
    [MEN.join(' '), 0.4, 0, { pose: 'shields' }, 'smooth', 0.12], [MEN.join(' '), 1.8, 0, { pose: 'runs' }], ['one', 1.8, 0, { face: -1 }], ['one', 1.8, 1.4, { dx: -330, x: -60 }, 'even'], ['two three', 1.9, 1.6, { dx: 330, x: 60 }, 'even'], ['shiningman/glow', 4, 0.6, { size: 1.3 }], ['shiningman/glow', 4.6, 1, { size: 1 }], ['daniel', 4.6, 0, { pose: 'falls' }],
  ] },
  // «A hand touched me. Do not be afraid, Daniel! From the first day your words were heard. The prince of Persia stood against me for twenty-one days. Then Michael came to help me.»
  { verse: '27.10.10-14', lasts: 14, cues: [
    ['shiningman', 0.4, 1.4, { dx: 22, z: 0.38, y: -8, size: 1.14 }, 'smooth'], ['daniel', 2.2, 0, { pose: 'kneels' }], ['daniel', 4, 0, { pose: 'stands' }], ['persia', 5, 0, { up: 1 }], ['persia', 5, 1.4, { dx: 130, x: 0 }, 'out'], ['mikael', 7.4, 0, { up: 1 }], ['mikael', 7.4, 1.4, { dx: 10, x: 0 }, 'out'], ...[9, 9.9].flatMap((t) => [['mikael', t, 0.25, { dx: 50 }, 'out'], ['mikael', t + 0.3, 0.5, { dx: 10 }], ['persia', t + 0.15, 0.3, { dx: 158 }, 'out'], ['persia', t + 0.5, 0.4, { dx: 140 }]]), ['persia', 11, 1.4, { dx: 330, x: 60, show: 0 }], ['mikael', 11.6, 1.4, { show: 0 }], ['sky', 10, 3, 'dawn'],
  ] },
  // «He touched my lips, and I opened my mouth. And he touched me again and gave me strength. Peace be with you! Be strong, be strong!»
  { verse: '27.10.15-19', lasts: 11, cues: [
    ['persia mikael', 0, 0, { up: 0 }], ['daniel', 0.4, 0, { pose: 'weeps' }], ['shiningman', 1, 0.9, { dx: 2, z: 0.34, size: 1.06 }], ['shiningman/glow', 2, 0.8, { size: 1.14 }, 'out'], ['daniel', 2.6, 0, { pose: 'speaks' }], ['shiningman/glow', 4.6, 0.8, { size: 1.24 }, 'out'], ['daniel', 5, 0, { pose: 'heart' }], ['sky', 5, 3, 'morning'], ['daniel', 7, 0, { pose: 'raises' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { of('shiningman/face').size *= 1 + 0.05 * swing(time, 3); of('shiningman/glow').size *= 1 + 0.02 * swing(time, 1.6); of('tigris').dx += 14 * swing(time, 0.8); of('palm').turn = 1.4 * swing(time, 1.2); of('lamp/glow').size = 1 + 0.08 * swing(time, 5); }
