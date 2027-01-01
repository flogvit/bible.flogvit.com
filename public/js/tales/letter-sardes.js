// The letter to Sardis, Revelation 3,1–6 (docs/claude/vandring.md). They are said to be alive. In the house the lamps have
// gone out one by one, and somebody is at the window.
import { acts, each, lent, row, swing, thump } from '../walk-kit.js';

const SLEEPERS = ['one', 'two', 'three'], LAMPS = row('lamp', 3);

export const beside = { story: 'brevet-til-menigheten-i-sardes', verse: '66.3.1', sky: 'night', land: 'hills' };
export const clears = true;

export const cast = {
  room: { is: 'friend-midnight/room', behind: true, over: 0, sharp: 0.7 }, ...each(SLEEPERS, (i) => acts(['man4', 'woman4', 'rich'][i], 'stands cheers lies sits', { over: 6 })), ...each(LAMPS, (i) => (i ? { like: 'lamp-1', limbs: true, over: 4, lit: true } : { is: 'babylon-falls/lamplight-1', over: 4, lit: true })), thief: acts('mourner:black/black', 'walks reaches bends', { over: 3 }), chest: { is: 'chestopen', over: 4 }, lord: acts('jesus', 'stands calls=raise walks points', { over: 7, lit: true }), awake: acts('woman2', 'holds=hold+lamp walks', { over: 8, lit: true }), awake2: acts('young2', 'holds=hold walks', { over: 8, lit: true }),
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), whitegirl: acts('woman2:linen/linen', 'walks stands', { over: 8, lit: true }), whiteboy: acts('young2:linen/linen', 'walks stands', { over: 8, lit: true }), lifebook: { is: 'beast-sea/lifebook', over: 5, lit: true }, names: { is: 'letter-smyrna/wealth', over: 6, lit: true }, 'host-1': { is: 'shepherds-visit/host-1', over: 1, lit: true },
};

export const first = {
  room: { z: 0.6 }, one: { dx: -84, z: 0.34 }, two: { dx: 4, z: 0.38 }, three: { dx: 84, z: 0.34, face: -1 }, ...each(LAMPS, (i) => ({ dx: [-118, -10, 108][i], y: -236, z: 0.56, size: 0.9 })), thief: { dx: 210, z: 0.5, face: -1, show: 0 }, chest: { dx: 130, z: 0.46, size: 0.7 }, lord: { dx: -60, z: 0.42, show: 0 }, awake: { dx: -140, z: 0.27 }, awake2: { dx: 124, z: 0.27, face: -1 }, ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, whitegirl: { dx: -70, z: 0.34, show: 0 }, whiteboy: { dx: 66, z: 0.32, show: 0 }, lifebook: { dx: 0, y: -320, z: 0.56, size: 1, show: 0 }, names: { dx: -40, y: -366, z: 0.55, size: 0.5, show: 0 }, 'host-1': { dx: 0, y: -470, z: 1.2, size: 1, show: 0 }, world: { far: 0 }, sky: { is: 'night' },
};

export const beats = [
  // «You are said to be alive, but you are dead. Wake up! If you do not wake up, I will come like a thief.»
  { verse: '66.3.1-3', lasts: 16, cues: [
    ['room', 0, 0.5, { up: 1 }], [LAMPS.join(' '), 0.2, 0.4, { up: 1 }], [`${SLEEPERS.join(' ')} chest`, 0.4, 0.4, { up: 1 }, 'pop', 0.12], [SLEEPERS.join(' '), 1.4, 0, { pose: 'cheers' }, 'smooth', 0.16], [SLEEPERS.join(' '), 3, 0, { pose: 'sits' }, 'smooth', 0.3], ...LAMPS.flatMap((name, i) => [[`${name}/glow`, 3.8 + i * 0.9, 0.5, { show: 0 }], [name, 3.8 + i * 0.9, 0.7, { show: 0.35 }], ['world', 3.8 + i * 0.9, 0.7, { night: 0.16 + i * 0.16 }], [SLEEPERS[i], 4.4 + i * 0.9, 0, { pose: 'lies' }]]), ['thief', 7.4, 0, { up: 1 }], ['thief', 7.4, 0.5, { show: 0.9 }], ['thief', 7.5, 1.6, { dx: 150 }, 'even'], ['thief', 9.2, 0, { pose: 'bends' }], ['lord', 9.8, 0, { up: 1 }], ['lord', 9.8, 0.8, { show: 1 }], ['lord', 10.8, 0, { pose: 'calls' }], ...thump(11, 4), ['world', 11, 1, { night: 0.1 }], ['thief', 11.1, 0, { pose: 'walks', face: 1 }], ['thief', 11.2, 1, { dx: 300, x: 60 }, 'even'], ['one', 11.8, 0, { pose: 'sits' }], ['two', 12.4, 0, { pose: 'sits' }], ['one', 13.2, 0, { pose: 'stands' }], ['lamp-1', 13.4, 0.5, { show: 1 }], ['lamp-1/glow', 13.4, 0.5, { show: 1 }], ['two', 14.2, 0, { pose: 'stands' }],
  ] },
  // «But a few have not soiled their clothes. They shall walk with me in white. And I will never blot their names out of the book of life.»
  { verse: '66.3.4-6', lasts: 14, cues: [
    [`room chest thief ${SLEEPERS.join(' ')} ${LAMPS.join(' ')}`, 0, 0.6, { up: 0 }], ['world', 0, 0.8, { night: 0 }], ['ridge groves track', 0.1, 0.5, { up: 1 }], ['sky', 0, 1.4, 'dawn'], ['lord', 0.2, 1, { dx: 0, z: 0.38 }], ['lord', 0.3, 0, { pose: 'stands' }], ['awake awake2', 0.5, 0, { dx: -76 }], ['awake2', 0.5, 0, { dx: 74 }], ['awake awake2', 0.6, 0.4, { up: 1 }, 'pop', 0.14], ['whitegirl whiteboy', 2, 0, { up: 1, dx: -76, z: 0.27 }], ['whiteboy', 2, 0, { dx: 74 }], ['whitegirl', 2.2, 1, { show: 1 }], ['awake', 2.4, 1, { show: 0 }], ['whiteboy', 2.8, 1, { show: 1 }], ['awake2', 3, 1, { show: 0 }], ['lord', 4.2, 0, { pose: 'walks' }], ['track', 4.2, 5, { dx: -300 }, 'even'], ['groves', 4.2, 5, { dx: -110 }, 'even'], ['ridge', 4.2, 5, { dx: -40 }, 'even'], ['whiteboy', 4.2, 0, { pose: 'walks' }], ['whitegirl', 4.2, 0, { pose: 'walks' }], ['sky', 4, 3, 'morning'], ['lifebook', 6.4, 0, { up: 1 }], ['lifebook', 6.4, 1.2, { show: 1 }, 'smooth'], ['names', 8, 0, { up: 1 }], ['names', 8, 0.8, { show: 1 }], ['lord', 9.2, 0, { pose: 'points' }], ['whitegirl whiteboy', 9.2, 0, { pose: 'stands' }], ['host-1', 10, 0, { up: 1 }], ['host-1', 10, 1.2, { show: 1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { LAMPS.forEach((name, i) => { of(`${name}/glow`).size = 1 + 0.08 * swing(time, 5, i); }); of('lifebook/glow').size *= 1 + 0.05 * swing(time, 1.8); of('names').turn = 8 * swing(time, 1); }
