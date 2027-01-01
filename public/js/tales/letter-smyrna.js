// The letter to Smyrna, Revelation 2,8–11 (docs/claude/vandring.md). The shortest letter, and the one with nothing against
// them. The light from the window comes and goes for ten days.
import { acts, swing } from '../walk-kit.js';

const DAYS = [0, 1, 2, 3, 4];

export const beside = { story: 'brevet-til-menigheten-i-smyrna', verse: '66.2.10', sky: 'evening', land: 'hills' };
export const clears = true;

export const cast = {
  room: { is: 'annunciation/room', behind: true, over: 0, sharp: 0.7 }, father: acts('man5', 'sits kneels=plead stands holds=hold raises=raise', { over: 6 }), mother: acts('woman2', 'sits stands', { over: 6 }), child: acts('child2', 'sits stands=child', { over: 7, shadow: 18 }), 'bare-bowl': { over: 8 }, wealth: { over: 3, lit: true }, guard: acts('soldier', 'walks points', { over: 8 }), cell: { is: 'peter-prison-escape/cell', behind: true, over: 0, lit: 'beam', sharp: 0.7 }, links: { is: 'peter-prison-escape/links-1', over: 8 }, lord: acts('jesus', 'stands kneels=tend blesses', { over: 5, lit: true }), halo: { is: 'jesus-birth/glow', over: 3, lit: true }, lifecrown: { over: 10, lit: true },
};

export const first = {
  room: { z: 0.54 }, father: { dx: -56, z: 0.32, pose: 'sits' }, mother: { dx: 52, z: 0.34, face: -1, pose: 'sits' }, child: { dx: 4, z: 0.28, pose: 'sits' }, 'bare-bowl': { dx: 2, z: 0.2, size: 0.9 }, wealth: { dx: 0, y: -96, z: 0.4, size: 0.3, show: 0 }, guard: { dx: 300, x: 60, z: 0.3, face: -1 }, cell: { z: 0.7 }, 'cell/beam': { show: 0 }, links: { dx: -40, y: -34, z: 0.3, show: 0 }, lord: { dx: 34, z: 0.38, face: -1, show: 0 }, halo: { dx: 34, y: -84, z: 0.44, size: 1.3, show: 0 }, lifecrown: { dx: -18, y: -420, z: 0.3, size: 1.1, show: 0 }, world: { bare: 1 }, sky: { is: 'evening' },
};

export const beats = [
  // «I know your distress and your poverty. But you are rich.»
  { verse: '66.2.8-9', lasts: 8.6, cues: [
    ['room', 0, 0.5, { up: 1 }], ['father mother child bare-bowl', 0.3, 0.4, { up: 1 }, 'pop', 0.14], ['wealth', 3, 0, { up: 1 }], ['wealth', 3, 1.8, { show: 1, size: 3 }, 'out'], ['guard', 6, 0, { up: 1 }], ['guard', 6, 1.4, { dx: 120, x: 0 }, 'even'], ['guard', 7.4, 0, { pose: 'points' }], ['father', 7.6, 0, { pose: 'stands' }],
  ] },
  // «Do not be afraid of what you are going to suffer. Some of you will be thrown into prison, and you will have hard times for ten days.»
  { verse: '66.2.10', lasts: 15, cues: [
    ['room mother child bare-bowl wealth guard', 0, 0.5, { up: 0 }], ['cell', 0.1, 0.5, { up: 1 }], ['world', 0, 1, { night: 0.3 }], ['father', 0.3, 0, { pose: 'sits', dx: -18 }], ['links', 0.6, 0, { up: 1 }], ['links', 0.6, 0.5, { show: 1 }], ...DAYS.flatMap((n) => [['cell/beam', 1.4 + n * 2, 0.7, { show: 1 }], ['world', 1.4 + n * 2, 0.7, { night: 0.1 }], ...(n < 4 ? [['cell/beam', 2.5 + n * 2, 0.7, { show: 0 }], ['world', 2.5 + n * 2, 0.7, { night: 0.36 }]] : [])]), ['lord halo', 4.6, 0, { up: 1 }], ['lord', 4.6, 1, { show: 1 }], ['halo', 4.6, 1.4, { show: 0.8 }], ['lord', 6.4, 0, { pose: 'kneels' }], ['father', 8, 0, { pose: 'holds' }],
  ] },
  // «Be faithful until death, and I will give you the crown of life. The one who wins will not be hurt by the second death.»
  { verse: '66.2.10-11', lasts: 9, cues: [
    ['lord', 0.3, 0, { pose: 'blesses' }], ['father', 0.8, 0, { pose: 'kneels' }], ['links', 1.2, 0.8, { y: 20, show: 0 }, 'fall'], ['cell', 1.6, 1.6, { show: 0 }], ['sky', 0, 0, 'sunrise'], ['world', 1.6, 1.6, { night: 0, bare: 0 }], ['lifecrown', 2.4, 0, { up: 1 }], ['lifecrown', 2.4, 0.6, { show: 1 }], ['lifecrown', 2.6, 2.2, { y: -112, dx: -14 }, 'smooth'], ['lifecrown/glow', 4.8, 1.2, { size: 1.3, show: 0.5 }, 'out'], ['halo', 4.8, 1.6, { size: 1.9 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { of('wealth').turn = 6 * swing(time, 0.9); of('halo').size *= 1 + 0.03 * swing(time, 1.8); of('lifecrown/glow').size *= 1 + 0.05 * swing(time, 2); }
