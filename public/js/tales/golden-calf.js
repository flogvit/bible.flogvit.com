// The golden calf, Exodus 32–34, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is gold. It comes out of their ears, becomes a god to dance for, and ends as dust on
// the water. And in his hands he has what they were given instead.

import { goes, thump } from '../walk-kit.js';

const [DANCE, BROKEN, SHINES] = [2, 3, 4];
const FOLK = [['man5', -112, 0.3], ['woman3', -74, 0.36], ['man7', 118, 0.3], ['woman6', 84, 0.37], ['young2', -148, 0.36], ['girl2', 150, 0.36], ['man3', -196, 0.3], ['woman5', 200, 0.3], ['man6', -240, 0.36], ['young3', 244, 0.36]];
const folk = FOLK.map((_, i) => `one-${i + 1}`).join(' ');
const RINGS = Array.from({ length: 12 }, (_, i) => `gold-${i + 1}`);
const SHARDS = [1, 2, 3, 4, 5, 6].map((n) => `shards/s${n}`);

export const cast = {
  desert: { is: 'burning-bush/desert', behind: true, over: -1, sharp: 0.7 }, horeb: { is: 'burning-bush/horeb', behind: true, over: 0, sharp: 0.7 }, crown: { is: 'sinai-law/crown', over: 1, sharp: 0.7 }, pile: { over: 5 }, ...Object.fromEntries(RINGS.map((name, i) => [name, { ...(i && { like: 'gold-1' }), over: 9 }])), vat: { over: 6, lit: 'melt' }, fire: { is: 'campfire', over: 5, lit: true }, 'calf-1': { over: 3, lit: 'shine', shadow: 90 },
  aaron: { is: { stands: 'aron.stand', asks: 'aron.reach', works: 'aron.strike+hammer', shows: 'aron.point', fears: 'aron.heart' }, over: 7, shadow: 30 }, ...Object.fromEntries(FOLK.map(([look], i) => [`one-${i + 1}`, { is: { waits: `${look}.back`, gives: `${look}.reach`, dances: `${look}.dance`, bows: `${look}.bow`, still: `${look}.stand`, weeps: `${look}.weep` }, over: 4 + (i % 2), shadow: 28 }])),
  moses: { is: { walks: 'moses.carry+tablets', sees: 'moses.hold+tablets', lifts: 'moses.raise+tablets', throws: 'moses.reach', grinds: 'moses.strike+hammer', climbs: 'moses.carry+tablets', shines: 'moses.hold+tablets' }, over: 10, shadow: 30 }, joshua: { is: 'josva.staff+staff', limbs: false, over: 8, shadow: 30 }, shards: { over: 11 }, glow: { is: 'day-6/spark-1', over: 9, lit: true, sharp: 0.7 }, halo: { is: 'day-6/spark-1', over: 9, lit: true, sharp: 0.7 },
};

export const first = {
  desert: { z: 0.9, wide: 1.14 }, horeb: { dx: 20, z: 1.24, size: 1.7 }, crown: { dx: 0, y: -560, z: 1.2 }, 'crown/fire': { show: 0.5 }, 'crown/bolt-a': { show: 0 }, 'crown/bolt-b': { show: 0 }, pile: { dx: 0, z: 0.22 }, 'pile/p1': { show: 0 }, 'pile/p2': { show: 0 }, 'pile/p3': { show: 0 }, vat: { dx: 0, z: 0.24, show: 0 }, 'vat/melt': { show: 0 }, fire: { dx: 0, z: 0.23, size: 0.9 }, 'calf-1': { dx: 0, z: 0.4, size: 1.1 }, 'calf-1/calf': { size: 0.05 }, 'calf-1/shine': { show: 0 },
  aaron: { dx: 52, z: 0.24, face: -1, pose: 'stands' }, ...Object.fromEntries(FOLK.map(([, dx, z], i) => [`one-${i + 1}`, { dx: dx * 0.94, z, pose: 'waits', face: dx > 0 ? -1 : 1 }])), ...Object.fromEntries(RINGS.map((name, i) => [name, { dx: FOLK[i % 10][1], y: -120, z: 0.21 }])),
  moses: { dx: -240, z: 0.16, pose: 'walks' }, joshua: { dx: -300, z: 0.2 }, shards: { dx: -52, z: 0.13, y: -10, show: 0 }, glow: { dx: -240, y: -92, z: 0.155, size: 1.1, show: 0 }, halo: { dx: 0, y: -128, z: 0.3, size: 0.6, show: 0 }, world: { far: 0 }, sky: { is: 'day' },
};

/** They dance round it in a ring. */
const RING = FOLK.map((_, i) => (i / FOLK.length) * Math.PI * 2);

export const beats = [
  // When the people saw that Moses was long in coming down: «Make us gods that can go before us!»
  { verse: '2.32.1', lasts: 11, cues: [
    ['desert horeb crown', 0, 0.4, { up: 1 }], [folk, 0.2, 0.4, { up: 1 }, 'pop', 0.04], ['sky', 1, 0.7, 'night'], ['sky', 1.9, 0.7, 'day'], ['sky', 2.8, 0.7, 'night'], ['sky', 3.7, 0.7, 'day'], [folk, 4, 0, { pose: 'still' }], ['aaron', 4.2, 0.4, { up: 1 }, 'pop'], [folk, 5, 0, { pose: 'gives' }], ['aaron', 5.4, 0, { pose: 'asks' }], ['pile', 6, 0, { up: 1 }],
    ...RINGS.flatMap((name, i) => [[name, 6 + i * 0.26, 0, { up: 1 }], [name, 6 + i * 0.26, 0.7, { dx: ((i % 5) - 2) * 9 }, 'even'], [name, 6 + i * 0.26, 0.3, { y: -190 }, 'out'], [name, 6.3 + i * 0.26, 0.4, { y: -14 }, 'fall'], [name, 6.7 + i * 0.26, 0, { up: 0 }]]), ['pile/p1', 6.8, 0.2, { show: 1 }], ['pile/p2', 7.8, 0.2, { show: 1 }], ['pile/p3', 9, 0.2, { show: 1 }],
  ] },
  // He made a molten calf of it, and they said: «These are your gods, Israel, who brought you up out of Egypt!»
  { verse: '2.32.4', lasts: 9.6, cues: [
    ['sky', 0, 1.4, 'dusk'], [folk, 0.2, 0, { pose: 'still' }], ['fire', 0.4, 0.4, { up: 1 }, 'pop'], ['vat', 0.6, 0, { up: 1, y: -34, z: 0.235 }], ['vat', 0.6, 0.4, { show: 1 }], ['pile', 0.8, 0.8, { y: -80, size: 0.5 }], ['pile', 1.6, 0.2, { show: 0 }], ['vat/melt', 1.6, 0.8, { show: 1 }], ['aaron', 2.4, 0, { pose: 'works' }], ['vat fire', 3.2, 0.4, { show: 0 }], ['calf-1', 3.2, 0.4, { up: 1 }], ['calf-1/calf', 3.6, 1.6, { size: 1 }, 'out'], ...thump(4, 2), ...thump(4.6, 2), ...thump(5.2, 2), ['calf-1/shine', 5.4, 0.4, { show: 1 }], ['aaron', 5.6, 0, { pose: 'shows' }], ['aaron', 5.6, 0.6, { dx: 96, z: 0.22 }], [folk, 6.8, 0, { pose: 'bows' }], ['sky', 7, 1.6, 'night'], ['world', 7, 1.4, { night: 0.2 }],
  ] },
  // The people sat down to eat and drink, and rose up to play.
  { verse: '2.32.6', lasts: 6.8, cues: [
    ['fire', 0, 0, { dx: -96, z: 0.18, show: 1 }], [folk, 0.4, 0, { pose: 'dances' }], ['aaron', 0, 0.4, { show: 0 }], ['pile', 0, 0, { up: 0 }],
  ] },
  // His anger burned. He threw the tables from his hands and broke them at the foot of the mountain.
  { verse: '2.32.19', lasts: 11, cues: [
    ['moses joshua', 0, 0, { up: 1 }], ['glow', 0, 0, { up: 1 }], ['glow', 0, 0.6, { show: 0.7 }], ['fire', 0.2, 0.5, { show: 0 }], ...goes('moses', 0.2, 2, { dx: -104 }, 'sees'), ['glow', 0.2, 2, { dx: -92 }], ['joshua', 0.4, 2.2, { dx: -176 }, 'even'], ['moses', 2.2, 0, { pose: 'sees' }], ['world', 2.6, 0, { at: 'moses', up: 80 }], ['world', 2.7, 1.4, { zoom: 1.2 }], ['moses', 4.2, 0, { pose: 'lifts' }], ['glow', 4.2, 0.2, { y: -178 }], ['moses', 5, 0, { pose: 'throws' }], ['shards', 5, 0, { up: 1, show: 1, y: -150 }], ['glow', 5, 0.35, { y: -12, dx: -52 }, 'fall'], ['shards', 5, 0.35, { y: 0 }, 'fall'], ...thump(5.35, 9), ...SHARDS.flatMap((name, i) => [[name, 5.35, 0.5, { x: [-62, -36, -12, 18, 44, 66][i], turn: [-60, 40, -20, 70, -40, 90][i] }, 'out'], [name, 5.35, 0.24, { y: -30 - (i % 3) * 12 }, 'out'], [name, 5.59, 0.26, { y: 0 }, 'fall']]),
    // What was written on them goes out.
    ['glow', 5.6, 1.4, { show: 0 }], [folk, 5.4, 0, { pose: 'still' }], [folk, 7, 0, { pose: 'weeps' }], ['calf-1/shine', 5.4, 0.3, { show: 0 }], ['world', 6.6, 1.4, { zoom: 1 }],
  ] },
  // He burnt the calf and ground it to powder. And when he came down once more, the skin of his face shone.
  { verse: '2.34.29', lasts: 12.4, cues: [
    ['moses', 0.2, 0, { pose: 'grinds' }], ['moses', 0.2, 0.7, { dx: -66, z: 0.3 }], ['fire', 0.6, 0, { dx: 0, z: 0.38, show: 1, size: 2.2 }], ...thump(1, 4), ...thump(1.7, 4), ...thump(2.4, 5), ['calf-1/calf', 1, 0.2, { size: 0.86 }], ['calf-1/calf', 1.7, 0.2, { size: 0.6 }], ['calf-1/calf', 2.4, 0.3, { size: 0.05 }], ['air', 1.4, 0.6, { dust: 1 }], ['air', 3.8, 1, { dust: 0 }], ['calf-1 fire', 3, 0.7, { show: 0 }], ['shards joshua', 3, 0.5, { show: 0 }], [folk, 3.2, 0, { pose: 'still' }],
    // Up again, with two new stones that have nothing on them.
    ['moses', 4, 0, { pose: 'climbs', face: 1 }], ['moses', 4, 1.8, { dx: 14, z: 1, size: 0.8 }, 'even'], ['moses', 5.8, 0.4, { show: 0 }], ['sky', 5, 1.6, 'dawn'], ['world', 5, 1.6, { night: 0 }], ['crown/fire', 5.6, 1, { show: 1 }], [folk, 6, 0, { pose: 'waits' }], ['moses', 8, 0, { pose: 'shines' }], ['halo', 8, 0, { up: 1, dx: 6, z: 1.02, y: -110 }], ['moses', 8, 0.3, { show: 1 }], ['halo', 8, 0.5, { show: 0.95 }], ['moses', 8, 2.6, { dx: 0, z: 0.36, size: 1 }, 'even'], ['halo', 8, 2.6, { dx: 0, z: 0.37, y: -128, size: 1 }, 'even'], ['sky', 8.4, 1.8, 'gold'], ...FOLK.map(([, dx], i) => [`one-${i + 1}`, 10, 0.8, { dx: dx * 1.1 }]),
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('crown').dx = 6 * swing(time, 0.7);
  of('calf-1/shine').size *= 1 + 0.12 * swing(time, 5);
  of('fire').wide = 1 + 0.07 * swing(time, 8);
  // Round and round, in front of it and behind it.
  const round = beat === DANCE ? Math.min(1, since / 0.8) : beat === BROKEN && since < 5.4 ? 1 : 0;
  if (round) FOLK.forEach(([, dx, z], i) => {
    const at = RING[i] + (time - 27) * 1.15; const it = of(`one-${i + 1}`);
    it.dx = it.dx * (1 - round) + 148 * Math.sin(at) * round; it.z = z * (1 - round) + (0.42 - 0.2 * Math.cos(at)) * round; it.y -= 9 * Math.abs(swing(time, 6.4, i)) * round; it.face = Math.cos(at) > 0 ? 1 : -1;
  });
  of('halo').size *= 1 + 0.05 * swing(time, 2.2);
  if (beat === SHINES && since > 8) of('moses').y -= since < 10.6 ? 3 * Math.abs(swing(time, 6)) : 0;
}
