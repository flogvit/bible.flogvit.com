// The throne room, Revelation 4 (docs/claude/vandring.md). A door is open, and what is inside is seen as the text says
// it. He who sits on the throne is light with the colours of two stones, and is not drawn as anybody.
import { acts, BEINGS, bowDown, each, ELDERS, lent, row, throneCast, throneFirst, throneMoves, TORCHES } from '../walk-kit.js';

const CROWNS = row('crown', 24), SONGS = row('song', 3);

export const beside = { story: 'den-himmelske-tronsalen', verse: '66.4.2', sky: 'starry', land: 'sea' };
export const clears = true;

export const cast = {
  crag: { is: 'john-patmos/crag', behind: true, over: 2, sharp: 0.8 }, john: acts('old:linen/linen', 'sits stands looks=up wonders', { over: 7 }), door: { over: 3, lit: true }, ...lent('joseph-sold', ['voice'], { over: 4, lit: true }), ...throneCast(true), ...each(SONGS, () => ({ like: 'voice', over: 3, lit: true })), ...each(CROWNS, (i) => (i ? { like: 'crown-1', over: 9, lit: true } : { over: 9, lit: true })),
};

const at = throneFirst(true);
export const first = {
  crag: { z: 0.5 }, john: { dx: -40, y: -6, z: 0.3, pose: 'sits' }, door: { dx: 46, y: -330, z: 0.9, size: 0.5, show: 0 }, 'door/glow': { show: 0 }, voice: { dx: 46, y: -300, z: 0.8, size: 0.3, show: 0 }, ...at, ...each(SONGS, () => ({ y: -110, z: 0.9, size: 0.4, show: 0 })), ...each(CROWNS, (i) => { const { dx, y, z } = at[ELDERS[i]]; return { dx, y: y - 106, z: z - 0.01, show: 0 }; }), world: { bare: 0, far: 0 }, sky: { is: 'starry' },
};

export const beats = [
  // «I looked, and there was a door, open in heaven. And the voice said: Come up here!»
  { verse: '66.4.1', lasts: 9.6, cues: [
    ['crag', 0, 0.5, { up: 1 }], ['john', 0.4, 0.4, { up: 1 }], ['door', 1.4, 0, { up: 1 }], ['door', 1.5, 1, { show: 1 }], ['door/glow', 2.4, 1, { show: 1 }], ['door/leaf', 2.8, 1.2, { wide: 0.1 }], ['john', 2, 0, { pose: 'looks' }], ['voice', 4, 0, { up: 1 }], ...[4.1, 5.1].flatMap((t) => [['voice', t, 0, { show: 0.9, size: 0.3 }], ['voice', t, 1.3, { show: 0, size: 2 }, 'out']]), ['john', 5, 0, { pose: 'stands' }], ['john', 5.8, 0, { pose: 'wonders' }], ['world', 0, 0, { at: 'door', up: 110 }], ['world', 6.2, 3, { zoom: 5 }, 'fall'], ['sky', 8.2, 1.2, 'lights'], ['john', 6.8, 1, { show: 0 }], ['crag', 7.6, 1, { show: 0 }],
  ] },
  // «A throne stood in heaven, and one sat on it. He looked like jasper and carnelian, and round the throne was a rainbow like an emerald.»
  { verse: '66.4.2-3', lasts: 10, cues: [
    ['door crag john', 0, 0, { up: 0 }], ['world', 0, 0, { zoom: 1, bare: 1 }], ['sky', 0, 0.6, 'starry'], ['glass', 0.2, 0.8, { up: 1 }], ['throne', 0.5, 0.8, { up: 1 }], ['world', 0.2, 0, { at: 'throne', up: 150 }], ['world', 0.6, 3, { zoom: 1.3 }], ['throne/light', 2, 0, { size: 0.3 }], ['throne/light', 2, 2, { show: 1, size: 1 }, 'out'], ['throne/rays', 2.6, 2, { show: 1 }], ['throne/bow', 4.4, 0, { size: 0.9 }], ['throne/bow', 4.4, 1.8, { show: 1, size: 1 }, 'out'], ['world', 7.4, 2, { zoom: 1 }],
  ] },
  // «Twenty-four elders in white, with crowns of gold. From the throne came lightning, and before it seven torches burned, and there was as it were a sea of glass.»
  { verse: '66.4.4-6', lasts: 12, cues: [
    ...ELDERS.map((name, i) => [name, 0.4 + Math.floor(i / 2) * 0.24, 0.4, { up: 1 }, 'pop']), [TORCHES.join(' '), 3.6, 0.4, { up: 1 }, 'smooth', 0.05], ...[3, 2, 4, 1, 5, 0, 6].flatMap((n, i) => [[`torch-${n + 1}/flame torch-${n + 1}/glow`, 4.4 + i * 0.45, 0.4, { show: 1 }]]), ...[[1, 8], [2, 9], [3, 10.2]].flatMap(([n, t]) => [[`throne/b${n}`, t, 0.08, { show: 1 }], [`throne/b${n}`, t + 0.3, 0.5, { show: 0 }]]),
  ] },
  // «Like a lion, like an ox, with a face like a man, like an eagle in flight. Day and night they say without rest: Holy, holy, holy.»
  { verse: '66.4.6-8', lasts: 14, cues: [
    ...BEINGS.map((name, i) => [name, 0.5 + i * 1.4, 0.6, { up: 1 }, 'pop']), [SONGS.join(' '), 6.8, 0, { up: 1 }], ...[7, 9.2, 11.4].flatMap((t, n) => [[SONGS[n], t, 0, { show: 0.9, size: 0.5 }], [SONGS[n], t, 2.2, { show: 0, size: 4.4 }, 'out'], ['throne/light', t, 0.4, { size: 1.14 }, 'out'], ['throne/light', t + 0.4, 1, { size: 1 }]]),
  ] },
  // «They fall down before him and lay their crowns before the throne: You have created all things.»
  { verse: '66.4.9-11', lasts: 12, cues: [
    [CROWNS.join(' '), 0.4, 0, { up: 1, show: 1 }], [ELDERS.map((name) => `${name}/crown`).join(' '), 0.4, 0, { show: 0 }], ...bowDown(0.8), ...CROWNS.map((name, i) => [name, 2 + Math.floor(i / 2) * 0.16, 1.3, { dx: (i % 2 ? 1 : -1) * (9 + Math.floor(i / 2) * 11), y: 0, z: 0.5 + (Math.floor(i / 2) % 3) * 0.05, size: 0.9 }, 'smooth']), ['throne/light', 5, 2.4, { size: 1.3 }], ['throne/rays', 5, 2.4, { size: 1.16 }], ['song-1', 6, 0, { show: 0.9, size: 0.5 }], ['song-1', 6, 3, { show: 0, size: 5 }, 'out'], ['throne/light', 9, 2, { size: 1 }], ['throne/rays', 9, 2, { size: 1 }],
  ] },
];

export function moves({ time, of }) { throneMoves(of, time); }
