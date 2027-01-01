// The sea of glass and the seven angels, Revelation 15 (docs/claude/vandring.md). Those who came through stand by the
// water and sing the song that was sung at another sea. Then the tent is opened, and nobody can go in.
import { acts, each, row, swing } from '../walk-kit.js';

const SEVEN = row('angel', 7), BOWLS = row('bowl', 7), SAVED = row('saved', 5), SONGS = row('song', 3);

export const beside = { story: 'de-sju-englene-og-de-sju-siste-plagene', verse: '66.15.2', sky: 'starry', land: 'sea' };
export const clears = true;

export const cast = {
  glassfire: { behind: true, over: 0, sharp: 0.6, lit: true }, ...each(SEVEN, (i) => acts(['angel', 'angel2'][i % 2], 'stands holds=hold', { over: 6, lit: true })), ...each(SAVED, (i) => acts(['man4:linen/linen', 'woman2:linen/linen', 'young2:linen/linen', 'old2:linen/linen', 'woman3:linen/linen'][i], 'holds=hold+harp raises=raise', { over: 9, lit: true })), ...each(SONGS, (i) => (i ? { like: 'song-1', over: 3, lit: true } : { is: 'joseph-sold/voice', over: 3, lit: true })),
  parted: { over: 3, lit: true }, moses: acts('moses', 'raises=raise+staff', { over: 5, lit: true }), lamb: { is: 'lamb-scroll/lamb', over: 4, lit: true }, tentopen: { over: 3, lit: true, sharp: 1.1 }, human: { is: 'throne-room/human', over: 5, lit: true }, ...each(BOWLS, (i) => (i ? { like: 'bowl-1', limbs: true, over: 8, lit: true } : { is: 'lamb-scroll/bowl-1', over: 8, lit: true })), glory: { over: 7, lit: true }, seer: acts('old:linen/linen', 'walks shields=guard kneels=plead', { over: 10, lit: true }),
};

export const first = {
  glassfire: { z: 0.9 }, ...each(SEVEN, (i) => ({ dx: (i - 3) * 70, y: -420 + Math.abs(i - 3) * 20, z: 0.94, size: 0.84, face: i < 4 ? 1 : -1, show: 0 })), ...each(SAVED, (i) => ({ dx: -128 + i * 62, y: -6, z: 0.36 - (i % 2) * 0.06, face: i > 2 ? -1 : 1 })), ...each(SONGS, () => ({ dx: 0, y: -90, z: 0.6, size: 0.4, show: 0 })), parted: { dx: -104, y: -250, z: 0.84, size: 1, show: 0 }, moses: { dx: -140, y: -244, z: 0.82, size: 0.7, show: 0 }, lamb: { dx: 116, y: -246, z: 0.84, size: 1, show: 0 },
  tentopen: { dx: 0, y: -60, z: 0.9, size: 1.16, show: 0 }, human: { dx: -146, y: -210, z: 0.76, size: 0.66, show: 0 }, ...each(BOWLS, (i) => ({ dx: -146, y: -190, z: 0.5, size: 0.3, show: 0 })), ...each(BOWLS.map((name) => `${name}/smoke`), () => ({ show: 0 })), glory: { dx: 0, y: -60, z: 0.8, size: 0.2, show: 0 }, seer: { dx: -250, x: -60, y: -4, z: 0.28, pose: 'walks' }, world: { far: 0, bare: 1 }, sky: { is: 'starry' },
};
const FOLK = SAVED.join(' ');

export const beats = [
  // «Another sign in heaven, great and wonderful: seven angels. And what looked like a sea of glass mixed with fire, and beside it those who had won, with harps from God.»
  { verse: '66.15.1-2', lasts: 9.6, cues: [
    [SEVEN.join(' '), 0.4, 0, { up: 1 }], ...SEVEN.map((name, i) => [name, 0.6 + i * 0.28, 0.6, { show: 1 }]), ['glassfire', 2.8, 1, { up: 1 }], ['sky', 2.6, 3, 'gold'], [SEVEN.join(' '), 4.6, 1.2, { show: 0 }], ...SAVED.map((name, i) => [name, 4.6 + i * 0.5, 0.5, { up: 1 }, 'pop']),
  ] },
  // «They sing the song of Moses, the servant of God, and the song of the Lamb: Great and wonderful are your works. All nations shall come.»
  { verse: '66.15.3-4', lasts: 11.4, cues: [
    [SONGS.join(' '), 0.3, 0, { up: 1 }], ...[0.6, 2.8, 5].flatMap((t, n) => [[SONGS[n], t, 0, { show: 0.9, size: 0.4 }], [SONGS[n], t, 2, { show: 0, size: 4.4 }, 'out']]), ['parted moses', 1.4, 0, { up: 1 }], ['parted moses', 1.4, 1.2, { show: 0.92 }], ['parted/left', 1.4, 0, { dx: 40 }], ['parted/right', 1.4, 0, { dx: -40 }], ['parted/left parted/right', 2.8, 1.8, { dx: 0 }, 'smooth'], ['lamb', 4.4, 0, { up: 1 }], ['lamb', 4.4, 1.2, { show: 1 }], [FOLK, 7, 0, { pose: 'raises' }, 'smooth', 0.18], ['parted moses lamb', 9.6, 1.2, { show: 0 }],
  ] },
  // «Then the tent of witness in heaven was opened, and the seven angels came out, in clean, shining linen. One of the four living beings gave them seven bowls of gold.»
  { verse: '66.15.5-7', lasts: 12, cues: [
    [`parted moses lamb ${SONGS.join(' ')}`, 0, 0, { up: 0 }], [FOLK, 0.2, 0.7, { show: 0 }], ['tentopen', 0.6, 0, { up: 1 }], ['tentopen', 0.6, 0.9, { show: 1 }], ['tentopen/flapl tentopen/flapr', 1.9, 1.2, { wide: 0.16 }], ['human', 2, 0, { up: 1 }], ['human', 2, 0.9, { show: 1 }], ...SEVEN.flatMap((name, i) => [[name, 3 + i * 0.5, 0, { up: 1, dx: 0, y: -70, z: 0.86, size: 0.6, show: 0 }], [name, 3 + i * 0.5, 0.3, { show: 1 }], [name, 3.1 + i * 0.5, 1.5, { dx: (i - 3) * 56, y: 4, z: 0.42 - (i % 2) * 0.07, size: 0.9 }, 'smooth']]), ...BOWLS.flatMap((name, i) => [[name, 6.6 + i * 0.36, 0, { up: 1 }], [name, 6.6 + i * 0.36, 0.2, { show: 1 }], [name, 6.6 + i * 0.36, 1, { dx: (i - 3) * 56 + 14, y: -80, z: 0.41 - (i % 2) * 0.07, size: 0.46 }, 'smooth'], [SEVEN[i], 7.5 + i * 0.36, 0, { pose: 'holds' }]]),
  ] },
  // «And the temple was filled with smoke from the glory of God, and nobody could go in.»
  { verse: '66.15.8', lasts: 9, cues: [
    ['human', 0, 0.8, { show: 0 }], [[...SEVEN, ...BOWLS].join(' '), 0.2, 1, { show: 0 }], ['glory', 1, 0, { up: 1 }], ['glory', 1, 3.4, { show: 1, size: 1.24 }, 'out'], ['tentopen/glow', 1.4, 3, { size: 1.4 }], ['seer', 2.2, 0, { up: 1 }], ['seer', 2.2, 2, { dx: -96, x: 0 }, 'even'], ['seer', 4.2, 0, { pose: 'shields' }], ['seer', 5.2, 0.7, { dx: -124 }], ['seer', 6, 0, { pose: 'kneels' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) {
  of('glassfire/flames').tall = 1 + 0.1 * swing(time, 5); of('glassfire/flames').dx = 5 * swing(time, 1.3); of('lamb/glow').size *= 1 + 0.04 * swing(time, 1.9); of('tentopen/glow').size *= 1 + 0.02 * swing(time, 1.6); of('glory').turn = 1.6 * swing(time, 0.8); SAVED.forEach((name, i) => { of(name).turn = 1.4 * swing(time, 2.2, i); });
  const s = swing(time, 1.7); of('human').y += 5 * s; for (const [limb, turn] of [['up-l', 5], ['up-r', -5], ['out-l', 9], ['out-r', -9], ['down-l', -3], ['down-r', 3]]) of(`human/${limb}`).turn = turn * s;
}
