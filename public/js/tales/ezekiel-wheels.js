// What Ezekiel saw by the river Kebar, Ezekiel 1 (docs/claude/vandring.md). He was taken far from the temple, and this
// comes to him there. It has wheels: it can go where they are.
import { acts, chariotMoves, swing, thump } from '../walk-kit.js';

const WHEELS = 2;
const PARTS = ['bow', 'glow', 'seat', 'light', 'flame', 'expanse', 'coals', 'bolt', 'w1', 'w2', 'w3', 'w4', 'n1', 'n2', 'n3', 'n4', 'u1', 'u2', 'u3', 'u4', 'b1', 'b2', 'b3', 'b4'];

export const beside = { story: 'esekiels-vision-ved-elven-kebar', verse: '26.1.4', sky: 'day', land: 'desert' };
export const clears = true;

export const cast = {
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, sand: { is: 'pillar-cloud-fire/dunes', behind: true, over: 1, sharp: 0.5 }, kebar: { is: 'seven-trumpets/stream', behind: true, over: 2, sharp: 0.5 }, palm: { is: 'palm', over: 3 }, 'palm-2': { like: 'palm', over: 3 }, exile: acts('woman2', 'sits weeps=sitsad', { over: 6 }), exile2: acts('old3', 'sits weeps=sitsad', { over: 6 }), seer: acts('esekiel', 'sits stands looks=up shields=guard falls=bow wonders', { over: 8 }), stormcloud: { over: 4, lit: 'fire', sharp: 0.9 }, chariot: { over: 5, lit: true, sharp: 1.5 },
};

export const first = {
  ridge: { z: 1.5 }, sand: { z: 1.02, wide: 1.25 }, kebar: { z: 0.46 }, 'kebar/bitter': { show: 0 }, palm: { dx: -176, z: 0.96, size: 1.2 }, 'palm-2': { dx: 196, z: 0.9, size: 1.1 }, exile: { dx: -128, z: 0.3, pose: 'sits' }, exile2: { dx: 128, z: 0.32, face: -1, pose: 'sits' }, seer: { dx: -34, z: 0.25, pose: 'sits' }, stormcloud: { dx: 30, y: -250, z: 1.9, size: 0.5 }, 'stormcloud/fire': { show: 0 }, chariot: { dx: 6, y: -56, z: 0.72, size: 1, show: 0 }, ...Object.fromEntries(PARTS.map((name) => [`chariot/${name}`, { show: 0 }])), world: { far: 0 }, sky: { is: 'day' },
};
const LAND = 'ridge sand kebar palm palm-2';
const on = (names, at, over = 0.8) => [names.map((name) => `chariot/${name}`).join(' '), at, over, { show: 1 }];

export const beats = [
  // «Among the exiles by the river Kebar. I looked, and a storm wind came from the north, a great cloud with fire flashing in it.»
  { verse: '26.1.1-4', lasts: 10.6, cues: [
    [LAND, 0, 0.5, { up: 1 }], ['exile exile2 seer', 0.4, 0.4, { up: 1 }, 'pop', 0.14], ['exile', 1.4, 0, { pose: 'weeps' }], ['stormcloud', 1.8, 0, { up: 1 }], ['stormcloud', 1.8, 6, { z: 0.8, y: -170, size: 1.24, dx: 6 }, 'smooth'], ['sky', 2.6, 2.6, 'storm'], ['stormcloud/fire', 4, 1.4, { show: 1 }], ['seer', 3.4, 0, { pose: 'looks' }], ['exile exile2', 4.4, 0, { pose: 'sits' }], ['seer', 6, 0, { pose: 'stands' }], ['stormcloud/fire', 6.4, 0.3, { size: 1.3 }], ['stormcloud/fire', 6.7, 0.9, { size: 1 }], ...thump(6.4, 5), ['stormcloud/fire', 8.6, 0.3, { size: 1.5 }], ['stormcloud/fire', 8.9, 0.9, { size: 1.1 }], ...thump(8.6, 6),
  ] },
  // «In it was what looked like four living beings. Each had four faces and four wings. They looked like burning coals, and the fire moved among them, and lightning went out of it.»
  { verse: '26.1.5-14', lasts: 14, cues: [
    ['exile exile2', 0, 0.6, { show: 0 }], ['seer', 0.2, 0, { pose: 'shields' }], ['chariot', 0, 0, { up: 1, show: 1 }], ['stormcloud/all', 0.6, 2.4, { show: 0, size: 1.3 }], ['stormcloud/fire', 1, 2.4, { show: 0, size: 1.6 }], ['sky', 0.6, 2.6, 'starry'], ...[1, 4, 2, 3].flatMap((n, i) => [on([`b${n}`], 1 + i * 1, 0.6), on([`u${n}`], 1.4 + i * 1, 0.6), [`chariot/u${n}`, 1.4 + i, 0, { tall: 0.2 }], [`chariot/u${n}`, 1.4 + i, 0.8, { tall: 1 }, 'pop']]), on(['coals'], 5.4, 0.8), ['seer', 6, 0, { pose: 'wonders' }], ...[7, 9, 11].flatMap((t) => [['chariot/bolt', t, 0.08, { show: 1 }], ['chariot/bolt', t + 0.3, 0.4, { show: 0 }]]), ['chariot', 7.4, 0.5, { dx: -40 }, 'out'], ['chariot', 8, 0.5, { dx: 46 }, 'out'], ['chariot', 8.6, 0.7, { dx: 6 }, 'out'], ['world', 2, 0, { at: 'chariot', up: 70 }], ['world', 9.4, 3, { zoom: 1.16 }],
  ] },
  // «A wheel on the ground beside each of them, like a wheel inside a wheel, and the rims were full of eyes all round. When the beings rose from the earth, the wheels rose with them.»
  { verse: '26.1.15-21', lasts: 13, cues: [
    ['world', 0, 1.4, { zoom: 1 }], ...[1, 4, 2, 3].flatMap((n, i) => [on([`w${n}`], 0.6 + i * 0.6, 0.5), [`chariot/w${n}`, 0.6 + i * 0.6, 0, { size: 0.4 }], [`chariot/w${n}`, 0.6 + i * 0.6, 0.7, { size: 1 }, 'pop'], on([`n${n}`], 1.1 + i * 0.6, 0.5)]), ['chariot', 5, 1.6, { y: -190 }, 'smooth'], ['chariot', 6.8, 1.2, { dx: -44 }, 'smooth'], ['chariot', 8.2, 1.5, { dx: 50 }, 'smooth'], ['chariot', 9.8, 1, { dx: 6 }, 'smooth'], ['chariot', 10.8, 1.3, { y: -50 }, 'smooth'], ['seer', 5.4, 0, { pose: 'looks' }], ['seer', 11, 0, { pose: 'wonders' }],
  ] },
  // «Over their heads was something like a dome, shining like ice, and over it what looked like a throne of sapphire. Round about was brightness like the rainbow on a rainy day. I fell on my face.»
  { verse: '26.1.22-28', lasts: 14, cues: [
    on(['expanse'], 0.6, 1.2), ['chariot/expanse', 0.6, 0, { wide: 0.3 }], ['chariot/expanse', 0.6, 1.4, { wide: 1 }, 'out'], on(['seat'], 2.6, 1.2), on(['light', 'flame', 'glow'], 4.4, 1.6), ['chariot/light', 4.4, 0, { size: 0.3 }], ['chariot/light', 4.4, 2, { size: 1 }, 'out'], ['chariot/bow', 6.4, 0, { size: 0.7 }], on(['bow'], 6.4, 1.6), ['chariot/bow', 6.4, 2, { size: 1 }, 'out'], ['sky', 5, 4, 'gold'], ['seer', 5, 0, { pose: 'shields' }], ['seer', 8.6, 0, { pose: 'falls' }], ['chariot/glow', 8.6, 2, { size: 1.2 }, 'out'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  chariotMoves(of, time, 'chariot', beat === WHEELS ? 1.6 : 1); of('chariot').y += 5 * swing(time, 1.1); of('stormcloud').turn = 1.2 * swing(time, 0.9); of('kebar').dx += 14 * swing(time, 0.8); of('palm').turn = 1.4 * swing(time, 1.2); of('palm-2').turn = 1.4 * swing(time, 1.1, 1);
}
