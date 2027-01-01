// The Lamb and the scroll, Revelation 5 (docs/claude/vandring.md). They are told of a lion, and what stands there is a
// lamb. Everybody there is sings, and it ends under the sea.
import { acts, bowDown, each, ELDERS, lent, row, swing, throneCast, throneFirst, throneMoves } from '../walk-kit.js';

const ALL = 4;
const HARPS = row('harp', 6), BOWLS = row('bowl', 6), HOSTS = row('host', 4), BIRDS = row('bird', 4), FISH = row('fish', 6), BEASTS = ['deer', 'bear', 'hare', 'sheep', 'goat', 'lion-2'], SONGS = row('song', 3);

export const beside = { story: 'lammet-er-verdig-til-aa-aapne-bokrullen', verse: '66.5.9', sky: 'starry', land: 'sea' };
export const clears = true;

export const cast = {
  ...throneCast(), scroll: { over: 11, lit: true, sharp: 1.2 }, lamb: { over: 10, lit: true, sharp: 1.2 }, shade: { over: 9, lit: true }, caller: acts('angel', 'calls stands points', { over: 8, lit: true }), john: acts('old:linen/linen', 'stands weeps looks=up wonders bows', { over: 12 }), one: acts('king:linen/linen', 'reaches points stands', { over: 12, lit: true }), ...lent('joseph-sold', ['voice'], { over: 4, lit: true }), ...each(SONGS, () => ({ like: 'voice', over: 3, lit: true })),
  ...each(HARPS, (i) => (i ? { like: 'harp-1', over: 12, lit: true } : { over: 12, lit: true })), ...each(BOWLS, (i) => (i ? { like: 'bowl-1', limbs: true, over: 12, lit: true } : { over: 12, lit: true })), ...each(HOSTS, (i) => (i ? { like: 'host-1', limbs: true, over: 1, lit: true, sharp: 0.5 } : { is: 'shepherds-visit/host-1', over: 1, lit: true, sharp: 0.5 })),
  ...each(BIRDS, (i) => ({ is: `day-5/bird-${(i % 3) + 1}`, over: 13, lit: true })), ...each(FISH, (i) => (i < 3 ? { is: `day-5/fish-${i + 1}`, over: 13, lit: true } : { like: `fish-${(i % 3) + 1}`, limbs: true, over: 13, lit: true })), deer: { is: '#deer', over: 13, lit: true }, bear: { is: '#bear', over: 13, lit: true }, hare: { is: 'day-6/rabbit-1', over: 14, lit: true }, sheep: { is: 'a-sheep', over: 13, lit: true }, goat: { is: 'a-goat', over: 13, lit: true }, 'lion-2': { is: 'a-lion', over: 13, lit: true },
};

const at = throneFirst();
export const first = {
  ...at, scroll: { dx: 46, y: -128, z: 0.9, size: 0.42, show: 0 }, 'scroll/open': { show: 0 }, lamb: { dx: -6, y: 0, z: 0.56, size: 0.86, show: 0 }, shade: { dx: 14, y: 0, z: 0.45, size: 1, show: 0 }, caller: { dx: 0, y: -260, z: 0.7, size: 1.1 }, john: { dx: -112, z: 0.14 }, one: { dx: -250, x: -50, z: 0.16 }, voice: { dx: 0, y: -330, z: 0.72, size: 0.4, show: 0 }, ...each(SONGS, () => ({ y: -110, z: 0.9, size: 0.4, show: 0 })), ...each(HARPS, (i) => ({ dx: [-172, -124, -76, 76, 124, 172][i], y: -40, z: 0.3, size: 0.8, show: 0 })), ...each(BOWLS, (i) => ({ dx: [-148, -100, -52, 52, 100, 148][i], y: -16, z: 0.26, size: 0.72, show: 0 })),
  ...each(HOSTS, (i) => ({ dx: [0, -120, 120, 0][i], y: [-360, -480, -600, -720][i], z: [1.2, 1.24, 1.28, 1.32][i], show: 0, size: 0.9 })), ...each(BIRDS, (i) => ({ dx: [-300, 300, -320, 320][i], x: [-60, 60][i % 2], y: [-330, -380, -270, -300][i], z: 0.4, size: 0.5, face: i % 2 ? -1 : 1 })), ...each(FISH, (i) => ({ dx: [-320, 320, -330, 330, -310, 310][i], x: [-60, 60][i % 2], y: [22, 44, 66, 82, 52, 30][i], z: 0.2, size: 0.62, face: i % 2 ? -1 : 1 })), ...each(BEASTS, (i) => ({ dx: [-300, 300, -320, 320, -340, 340][i], x: [-60, 60][i % 2], z: [0.3, 0.3, 0.16, 0.18, 0.4, 0.42][i], face: i % 2 ? -1 : 1 })), world: { bare: 1, far: 0 }, sky: { is: 'starry' },
};
const ROOM = Object.keys(throneCast()).join(' ');

export const beats = [
  // «Who is worthy to open the scroll and break its seals?» And no one in heaven or on earth or under the earth could do it.
  { verse: '66.5.1-4', lasts: 12, cues: [
    [ROOM, 0, 0.5, { up: 1 }], ['scroll', 0.8, 0, { up: 1 }], ['scroll', 0.9, 0.8, { show: 1 }], ['world', 0, 0, { at: 'scroll', up: 0 }], ['world', 1, 2, { zoom: 1.7 }], ['john', 0.5, 0.4, { up: 1 }], ['world', 4, 1.6, { zoom: 1 }], ['caller', 3.8, 0, { up: 1, show: 0 }], ['caller', 3.9, 0.6, { show: 1 }], ['voice', 4.8, 0, { up: 1 }], ...[4.9, 6.2].flatMap((t) => [['voice', t, 0, { show: 0.9, size: 0.4 }], ['voice', t, 1.5, { show: 0, size: 3 }, 'out']]), ...ELDERS.flatMap((name, i) => [[name, 6.4 + (i % 5) * 0.12, 0, { face: i % 2 ? 1 : -1 }], [name, 7.6 + (i % 5) * 0.12, 0, { face: i % 2 ? -1 : 1 }]]), ['caller', 8, 0, { pose: 'stands' }], ['caller', 9.4, 0.6, { show: 0 }], ['john', 8.2, 0, { pose: 'weeps' }], ['throne/light', 8, 2, { size: 0.9 }],
  ] },
  // «Do not weep! The Lion of the tribe of Judah has conquered.» And I saw a Lamb standing there, as if it had been slain.
  { verse: '66.5.5-7', lasts: 14.6, cues: [
    ['one', 0.3, 0, { up: 1 }], ['one', 0.3, 1.1, { dx: -102, x: 0 }, 'even'], ['john', 0.3, 1.1, { dx: -144 }], ['one', 1.6, 0, { face: -1 }], ['john', 2.6, 0, { pose: 'looks', face: 1 }], ['one', 3, 0, { pose: 'points', face: 1 }], ['shade', 3.6, 0, { up: 1 }], ['shade', 3.7, 1, { show: 0.9 }], ['world', 0, 0, { at: 'lamb', up: 60 }], ['world', 3.6, 2, { zoom: 1.4 }], ['lamb', 3.5, 0, { up: 1 }], ['shade', 5.8, 1.4, { show: 0 }], ['lamb', 5.8, 1.4, { show: 1 }], ['john', 7, 0, { pose: 'wonders' }], ['one', 7.4, 1, { dx: -250, x: -50 }], ['world', 8.4, 1.6, { zoom: 1 }], ['lamb', 9, 2, { dx: -18, y: -6, z: 0.8 }], ['scroll', 11.2, 1.6, { dx: 20, y: -118, z: 0.79, size: 0.5 }], ['throne/light', 11.2, 1, { size: 1.2 }, 'out'], ['throne/light', 12.4, 1.4, { size: 1 }],
  ] },
  // «They fell down before the Lamb. Each had a harp, and golden bowls full of incense, which are the prayers of God's people.»
  { verse: '66.5.8-10', lasts: 11, cues: [
    ['one', 0, 0, { up: 0 }], ['lamb', 0.2, 1.6, { dx: -8, y: 0, z: 0.5, size: 1 }], ['scroll', 0.2, 1.6, { dx: 16, y: -26, z: 0.49, size: 0.5 }], ...bowDown(1), ['john', 1.6, 0, { pose: 'bows' }], [`${HARPS.join(' ')} ${BOWLS.join(' ')}`, 2, 0, { up: 1 }], ...HARPS.map((name, i) => [name, 2.2 + i * 0.16, 0.5, { show: 1, y: 0 }, 'pop']), ...BOWLS.map((name, i) => [name, 3.2 + i * 0.16, 0.5, { show: 1, y: 0 }, 'pop']), ...[5, 7.4].map((t, n) => [SONGS[n], t, 0, { up: 1, show: 0.9, size: 0.5 }]), ...[5, 7.4].map((t, n) => [SONGS[n], t, 2.2, { show: 0, size: 4.4 }, 'out']),
  ] },
  // «I heard the voice of many angels. Their number was ten thousand times ten thousand.»
  { verse: '66.5.11-12', lasts: 10, cues: [
    [`${HARPS.join(' ')} ${BOWLS.join(' ')}`, 0, 0.6, { show: 0 }], [HOSTS.join(' '), 0.3, 0, { up: 1 }], ...HOSTS.map((name, i) => [name, 0.5 + i * 0.8, 1.2, { show: 1 }]), ['sky', 1, 5, 'dawn'], ['world', 0, 0, { at: 'throne', up: 300 }], ['throne/rays', 3, 3, { size: 1.2 }], ['throne/light', 3, 3, { size: 1.2 }], ['song-3', 6, 0, { up: 1, show: 0.9, size: 0.5 }], ['song-3', 6, 2.6, { show: 0, size: 5 }, 'out'],
  ] },
  // «And every creature in heaven and on the earth and under the earth and on the sea, I heard them say …»
  { verse: '66.5.13-14', lasts: 13, cues: [
    ['throne/light throne/rays', 0, 1, { size: 1 }], [BIRDS.join(' '), 0.4, 0, { up: 1 }], ...BIRDS.map((name, i) => [name, 0.5 + i * 0.4, 3, { dx: [-120, 110, -60, 60][i], x: 0 }]), [BEASTS.join(' '), 2.4, 0, { up: 1 }], ...BEASTS.map((name, i) => [name, 2.5 + i * 0.45, 2.6, { dx: [-112, 116, -72, 62, -150, 158][i], x: 0 }]), [FISH.join(' '), 5, 0, { up: 1 }], ...FISH.map((name, i) => [name, 5.1 + i * 0.3, 3, { dx: [-120, 124, -66, 70, -20, 20][i], x: 0 }]), ['lamb/glow', 7, 2, { size: 1.2 }], ['john', 1, 0, { pose: 'looks' }], ['song-1', 8.4, 0, { up: 1, show: 0.9, size: 0.5 }], ['song-1', 8.4, 3, { show: 0, size: 6 }, 'out'], ['lion ox human eagle', 10, 0.5, { size: 0.7 }, 'pop'], ['lion ox human eagle', 11, 0.8, { size: 0.62 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  throneMoves(of, time); HOSTS.forEach((name, i) => { of(`${name}/odd`).y -= 8 * Math.abs(swing(time, 2.6, i)); of(`${name}/even`).y -= 8 * Math.abs(swing(time, 2.6, 1.4 + i)); }); BOWLS.forEach((name, i) => { of(`${name}/smoke`).tall = 1 + 0.14 * swing(time, 1.6, i); });
  BIRDS.forEach((name, i) => { const s = swing(time, 9, i); of(`${name}/wing-f`).turn = 24 * s; of(`${name}/wing-b`).turn = -24 * s; of(name).y += 6 * swing(time, 1.4, i); }); FISH.forEach((name, i) => { of(`${name}/tail`).turn = 16 * swing(time, 6, i); of(name).y += 5 * swing(time, 1.3, i); });
  if (beat === ALL) BEASTS.forEach((name, i) => { of(name).y -= 4 * Math.abs(swing(time, 3.4, i)); });
}
