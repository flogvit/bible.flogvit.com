// The man among the tombs, Mark 5,1–20 and Luke 8,26–39 (docs/claude/vandring.md). Chains that nobody could make hold,
// and then a hand on his shoulder. He wants to go with them in the boat, and is sent home.
import { acts, comes, each, row, swing, thump } from '../walk-kit.js';

const [TOMBS, LANDS, LEGION, HERD, CALM, HOME] = [0, 1, 2, 3, 4, 5];
const WISPS = row('wisp', 9), PIGS = row('pig', 8), FOLK = row('folk', 4), BITS = row('link', 4);

export const beside = { story: 'den-besatte-i-gerasenerland', verse: '41.5.15 42.8.35', sky: 'night', land: 'galilee' };

export const cast = {
  hills: { is: 'storm-calmed/hills', behind: true, sharp: 0.4 }, steep: { behind: true, over: 1, sharp: 0.7, travels: 90 }, shore: { is: 'disciples-called/shore', behind: true, over: 2 }, boat: { is: 'storm-calmed/boat', behind: true, over: 5 }, jesus: acts('jesus', 'stands walks points speaks sits blesses', { over: 9, lit: true }), peter: acts('peter', 'stands shields=guard sits wonders', { over: 7 }), john: acts('johannes-apostel', 'stands shields=guard sits wonders', { over: 7 }),
  wild: acts('beggar', 'weeps cheers runs bows slumps', { over: 8 }), man: acts('beggar:linen/teal', 'sits stands begs walks wonders tells cheers', { over: 8 }), ...each(BITS, (i) => (i ? { like: 'link-1', over: 10 } : { over: 10 })), ...each(WISPS, (i) => (i ? { like: 'wisp-1', limbs: true, over: 6 } : { is: 'empty-house/vind-1', over: 6 })), ...each(PIGS, (i) => (i ? { like: 'pig-1', limbs: true, over: 4 } : { is: 'prodigal-son/pig-1', over: 4 })), ...each(row('ring', 3), (i) => (i ? { like: 'ring-1', over: 6 } : { over: 6 })),
  herder: acts('shepherd2', 'runs points tells=talk', { over: 6 }), ...each(FOLK, (i) => acts(['merchant', 'woman5', 'old3', 'man9'][i], 'walks shields=guard points stands', { over: 6 })), home: { is: 'peter-vision/house', behind: true, over: 2 }, lane: { is: 'resurrection/town', behind: true, over: 0, sharp: 0.5 }, wife: acts('woman3', 'weeps runs wonders', { over: 7 }), kid: acts('child', 'runs=childrun cheers=childup stands=child', { over: 8, shadow: 18 }),
};

export const first = {
  hills: { z: 2.2 }, 'hills/lights': { show: 0 }, steep: { z: 0.94 }, shore: { z: 0.6 }, boat: { dx: -250, x: -60, y: -6, z: 0.57, size: 0.72 }, 'boat/oar': { show: 0 }, jesus: { dx: -250, x: -60, y: -16, z: 0.575, pose: 'stands', size: 0.95 }, peter: { dx: -280, x: -60, y: -16, z: 0.58, size: 0.95 }, john: { dx: -220, x: -60, y: -16, z: 0.58, size: 0.95 },
  wild: { dx: 56, z: 0.5, pose: 'weeps' }, man: { dx: 30, z: 0.26, pose: 'sits', face: -1 }, ...each(BITS, (i) => ({ dx: 56, y: -60, z: 0.48, show: 0, size: [1, 0.8, 0.9, 0.7][i] })), ...each(WISPS, () => ({ dx: 30, y: -60, z: 0.33, size: 0.3, show: 0 })), ...each(PIGS, (i) => ({ dx: -150 + i * 30, y: -196 - (i % 3) * 7, z: 0.9 - (i % 2) * 0.02, size: 0.34 })), ...each(row('ring', 3), (i) => ({ dx: 176 + i * 16, y: -14, z: 0.8, size: 0.3, show: 0 })),
  herder: { dx: -60, y: -200, z: 0.89, size: 0.8 }, ...each(FOLK, (i) => ({ z: [0.3, 0.38, 0.26, 0.34][i] })), home: { dx: 40, z: 0.44 }, lane: { dx: -40, z: 1.3 }, wife: { dx: 76, z: 0.34, face: -1 }, kid: { dx: 116, z: 0.3, face: -1 }, world: { far: 0 }, sky: { is: 'night' },
};

const around = [[-26, -210], [30, -250], [88, -206], [-64, -150], [126, -150], [-10, -170], [62, -168], [-96, -214], [150, -220]];

export const beats = [
  // «He lived among the tombs, and no one could bind him any more, not even with a chain.»
  { verse: '41.5.2-5 42.8.27', lasts: 9.6, cues: [
    ['hills steep', 0, 0.5, { up: 1 }], ['shore', 0.1, 0.5, { up: 1 }], ['world', 0, 0, { night: 0.5 }], ['wild', 0.8, 0.5, { up: 1 }], ['wisp-1 wisp-2', 1, 0, { up: 1, dx: 56, y: -110, z: 0.52 }], ['wisp-1', 1.2, 1, { show: 0.9, size: 0.8, dx: 20, y: -170 }], ['wisp-2', 1.5, 1, { show: 0.9, size: 0.7, dx: 96, y: -150 }], [BITS.join(' '), 2.6, 0, { up: 1, show: 1 }], ['wild', 4.2, 0, { pose: 'cheers' }], ...thump(4.2, 7), ...BITS.flatMap((name, i) => [[name, 4.2, 0.9, { dx: 56 + [-120, 110, -64, 60][i], turn: [200, -240, 120, -160][i] }, 'out'], [name, 4.2, 0.35, { y: -150 - i * 12 }, 'out'], [name, 4.55, 0.6, { y: 4 }, 'fall']]), ['wild', 6.4, 0, { pose: 'slumps' }], ['wild', 8, 0, { pose: 'weeps' }],
  ] },
  // «When he saw Jesus from far off, he ran and fell down before him.»
  { verse: '41.5.6-7 42.8.28', lasts: 9.4, cues: [
    ['sky', 0, 3, 'dawn'], ['world', 0, 3, { night: 0.12 }], ['boat jesus peter john', 0.2, 0, { up: 1 }], ['boat', 0.2, 2.8, { dx: -92, x: 0 }, 'even'], ['jesus', 0.2, 2.8, { dx: -84, x: 0 }, 'even'], ['peter', 0.2, 2.8, { dx: -118, x: 0 }, 'even'], ['john', 0.2, 2.8, { dx: -60, x: 0 }, 'even'], ['jesus', 3.2, 0, { pose: 'walks' }], ['jesus', 3.2, 1.3, { dx: -40, y: 0, z: 0.3, size: 1 }, 'smooth'], ['jesus', 4.5, 0, { pose: 'stands' }], ['wild', 3.8, 0, { pose: 'runs', face: -1 }], ['wild', 3.8, 1.8, { dx: 26, z: 0.27 }, 'even'], ['wisp-1 wisp-2', 3.8, 1.8, { dx: 30, z: 0.33 }, 'even'], ['peter john', 4.4, 0, { pose: 'shields' }], ['wild', 5.6, 0, { pose: 'bows' }], ...thump(5.6, 3),
  ] },
  // «What is your name?» «My name is Legion, for we are many.»
  { verse: '41.5.9 42.8.30', lasts: 9, cues: [
    ['jesus', 0.6, 0, { pose: 'speaks' }], [WISPS.join(' '), 2.2, 0, { up: 1 }], ...WISPS.flatMap((name, i) => [[name, 2.2 + i * 0.3, 0.4, { show: 0.95 }], [name, 2.2 + i * 0.3, 1.4, { dx: around[i][0], y: around[i][1], size: 0.85 + (i % 3) * 0.16 }, 'out']]), ['world', 2.4, 3, { night: 0.44 }], ['sky', 2.4, 2.6, 'storm'], ['world', 2.6, 0, { at: 'wild', up: 90 }], ['world', 2.8, 2.6, { zoom: 1.2 }], ['jesus', 5.6, 0, { pose: 'stands' }], ['world', 7.6, 1.2, { zoom: 1 }],
  ] },
  // «The unclean spirits came out and went into the pigs, and the herd rushed down the steep bank into the lake.»
  { verse: '41.5.13 42.8.33', lasts: 12.4, cues: [
    [PIGS.join(' '), 0, 0.4, { up: 1 }, 'smooth', 0.06], ['herder', 0.2, 0.4, { up: 1 }], ['jesus', 1.4, 0, { pose: 'points' }], ...WISPS.flatMap((name, i) => [[name, 1.8 + i * 0.16, 1.3, { dx: -150 + (i % 8) * 30, y: -230, z: 0.86, size: 0.5 }, 'smooth'], [name, 3.1 + i * 0.16, 0.2, { show: 0 }]]), ...PIGS.flatMap((name, i) => { const at = 4.6 + i * 0.2; return [[name, at - 0.4, 0, { steps: 1, jumps: 7 }], [name, at, 1.5 + i * 0.12, { dx: 118 }, 'even'], [name, at + 1.5 + i * 0.12, 0.7, { dx: 176 + (i % 3) * 16 }, 'even'], [name, at + 1.5 + i * 0.12, 0.7, { y: -10, turn: 70 }, 'fall'], [name, at + 2.2 + i * 0.12, 0.1, { show: 0 }]]; }), ...[0, 1, 2].flatMap((i) => [0, 1].flatMap((k) => [[`ring-${i + 1}`, 6.9 + i * 0.35 + k * 1.3, 0, { up: 1, size: 0.3, show: 0.9 }], [`ring-${i + 1}`, 6.9 + i * 0.35 + k * 1.3, 1.1, { size: 1.5, show: 0 }, 'out']])), ['herder', 5.4, 0, { pose: 'runs', face: -1 }], ['herder', 6.6, 2.4, { dx: -260, x: -60 }, 'even'], ['sky', 7.4, 3, 'morning'], ['world', 7.4, 3, { night: 0 }],
  ] },
  // «They saw the man sitting there, dressed and in his right mind, and they were afraid.»
  { verse: '41.5.15 42.8.35', lasts: 9.4, cues: [
    ['herder', 0, 0, { up: 0 }], ['wild', 0.2, 0.4, { show: 0 }], ['man', 0.2, 0, { up: 1, show: 0 }], ['man', 0.3, 0.5, { show: 1 }], ['jesus', 0.4, 0, { pose: 'sits' }], ['jesus', 0.4, 0.7, { dx: -16, z: 0.27 }], ['peter', 0.8, 0, { pose: 'stands' }], ['peter', 0.8, 0.8, { dx: -96, y: 0, z: 0.36, size: 1 }], ['john', 0.8, 0, { pose: 'stands' }], ['john', 0.8, 0.8, { dx: -66, y: 0, z: 0.42, size: 1 }], ['man', 2, 0, { pose: 'tells' }], ...FOLK.flatMap((name, i) => [...comes(name, 2.4 + i * 0.3, 1.6, [84, 104, 130, 150][i], 'shields', 1)]), ['jesus', 5.4, 0, { pose: 'blesses' }], ['man', 6, 0, { pose: 'sits' }], ['folk-1', 7, 0, { pose: 'points' }], ['man', 7.8, 0, { pose: 'wonders' }],
  ] },
  // «Go home to your own, and tell them how much the Lord has done for you.»
  { verse: '41.5.18-20 42.8.38-39', lasts: 15.6, cues: [
    [`${FOLK.join(' ')} peter john`, 0, 0.3, { up: 0 }], ['jesus', 0.2, 0, { dx: -88, y: -16, z: 0.575, pose: 'stands', size: 0.95, face: 1 }], ['man', 0.2, 0, { pose: 'begs', dx: -30, z: 0.4 }], ['jesus', 2, 0, { pose: 'points' }], ['man', 3, 0, { pose: 'stands' }], ['boat', 3.8, 3, { dx: -250, x: -80 }, 'smooth'], ['jesus', 3.8, 3, { dx: -246, x: -80 }, 'smooth'], ['man', 4.4, 0, { pose: 'walks', face: 1 }], ['man', 4.4, 2.2, { dx: 200, x: 40 }, 'even'],
    [`hills steep shore boat jesus man ${BITS.join(' ')}`, 6.8, 0.4, { up: 0 }], ['sky', 6.8, 1.2, 'dusk'], ['lane home', 7.1, 0.5, { up: 1 }], ['wife', 7.5, 0.3, { up: 1 }], ['kid', 7.6, 0, { dx: 92, pose: 'stands' }], ['kid', 7.6, 0.3, { up: 1 }], ['man', 7.4, 0, { dx: -250, x: -60, z: 0.3 }], ['man', 7.5, 0, { up: 1 }], ['man', 7.5, 2, { dx: -44, x: 0 }, 'even'], ['man', 9.5, 0, { pose: 'stands' }], ['kid', 9.8, 0, { pose: 'runs' }], ['kid', 9.8, 0.9, { dx: -14, z: 0.27 }, 'even'], ['man', 10.6, 0, { pose: 'wonders' }], ['wife', 10.4, 0, { pose: 'runs' }], ['wife', 10.4, 0.9, { dx: 6 }, 'even'], ['wife', 11.3, 0, { pose: 'wonders' }], ['kid', 10.7, 0, { pose: 'cheers' }], ['man', 12.6, 0, { pose: 'cheers' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  WISPS.forEach((name, i) => { const it = of(name); it.y += 8 * swing(time, 2.3, i); it.turn += 8 * swing(time, 1.9, i * 2); of(`${name}/tail`).turn = 16 * swing(time, 3.6, i); });
  for (const name of ['boat', 'peter', 'john', ...(beat === LANDS && since < 3.2 ? ['jesus'] : [])]) if (beat === LANDS && since < 3.2) of(name).y += 2.4 * swing(time, 2);
  if (beat === TOMBS && since > 2.6 && since < 4.2) BITS.forEach((name, i) => { Object.assign(of(name), { dx: 56 + [-26, 24, -18, 20][i], y: -44 - (i % 2) * 20 + 3 * swing(time, 14, i) }); });
  if (beat === HERD && since < 4) PIGS.forEach((name, i) => { of(`${name}/head`).turn = 10 + 10 * swing(time, 2.4, i); });
  if (beat === HOME && since > 10.7) of('kid').y -= 9 * Math.abs(swing(time, 5.4));
}
