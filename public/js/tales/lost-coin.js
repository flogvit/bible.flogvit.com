// The lost coin, Luke 15,8–10 (docs/claude/vandring.md). Ten coins on a string, and a place where one should be. The
// light is the whole story: it goes out, she lights it, and it is the coin that answers.
import { comes, each, glows, HALO, HEAVEN, hops, lent, puff, swing } from '../walk-kit.js';

const [LOSES, LIGHTS, FINDS, JOY] = [0, 1, 2, 3];
const COINS = Array.from({ length: 10 }, (_, i) => `string/c${i + 1}`);
/** Where the seventh hangs, as the string is placed. */
const PLACE = [46, -214];

export const beside = { story: 'den-tapte-mynten', verse: '42.15.8', sky: 'evening', land: 'city' };

export const cast = {
  room: { is: 'annunciation/room', behind: true, sharp: 0.55, travels: 110 }, bench: { behind: true, over: 2 }, jar: { is: '#waterjar', behind: true, over: 3 }, basket: { is: '#basket', behind: true, over: 7 }, string: { over: 9, lit: true, sharp: 1.3 }, coin: { over: 8, lit: true, sharp: 1.5 }, glint: { over: 9, lit: true }, mouse: { over: 7 }, ...lent('david-goliath', ['dust-1', 'dust-4'], { over: 12 }),
  woman: { is: { sits: 'woman.sit', stands: 'woman.stand', weeps: 'woman.weep', lamp: 'woman.walk+lamp', sweeps: 'woman.reach', kneels: 'woman.tend', finds: 'woman.up', glad: 'woman.raise' }, over: 5, shadow: 30, lit: true }, broom: { over: 6 }, ...HALO,
  'friend-1': { is: { comes: 'woman2.walk+lamp', glad: 'woman2.raise' }, over: 5, shadow: 30, lit: true }, 'friend-2': { is: { comes: 'oldwoman.walk', glad: 'oldwoman.raise' }, over: 4, shadow: 30, lit: true }, 'friend-3': { is: { comes: 'girl.walk', glad: 'girl.raise' }, over: 7, shadow: 24, lit: true },
  ...HEAVEN.cast,
};

export const first = {
  room: { z: 0.5 }, bench: { dx: 92, z: 0.3, size: 0.95 }, jar: { dx: -124, z: 0.32, size: 1.1 }, basket: { dx: -74, z: 0.12, size: 0.9 }, string: { dx: 0, y: -214, z: 0.2 }, 'string/gap': { show: 0 }, ...each(COINS, () => ({ size: 0.1, show: 0 })), coin: { dx: PLACE[0], y: PLACE[1], z: 0.2 }, glint: { dx: 104, y: -12, z: 0.26, size: 0.1, show: 0 }, mouse: { dx: 100, z: 0.28, size: 0.8 },
  woman: { dx: -10, z: 0.24, pose: 'sits' }, broom: { z: 0.2, show: 0 }, halo: { z: 0.3, show: 0 }, ...HEAVEN.first, 'room/beam': { show: 0.5 }, world: { far: 0, bare: 1 }, sky: { is: 'evening' },
};

/** She sweeps here, and looks. */
const sweeps = (at, to, long) => [['woman', at, 0, { pose: 'sweeps' }], ['woman', at, long, { dx: to }, 'even'], ...puff(1 + (Math.round(at) % 4), at + long * 0.5, to + 40, 0.2, 1, 1)];

export const beats = [
  // «Or what woman, if she has ten silver coins and loses one of them …»
  { verse: '42.15.8', lasts: 9, cues: [
    ['room', 0, 0.5, { up: 1 }], ['bench jar basket', 0.3, 0.4, { up: 1 }, 'pop', 0.1], ['woman', 0.5, 0.4, { up: 1 }, 'pop'], ['string', 0.9, 0.4, { up: 1 }], [COINS.join(' '), 1.3, 0, { show: 1 }, 'smooth', 0.2], [COINS.join(' '), 1.3, 0.3, { size: 1 }, 'pop', 0.2], ['room/beam', 1, 4, { show: 0 }], ['sky', 1.4, 4, 'night'],
    ['string', 4.2, 0.2, { turn: 3 }], ['string', 4.4, 0.5, { turn: 0 }, 'ring'], ['string/c7', 4.4, 0, { show: 0 }], ['coin', 4.4, 0, { up: 1 }], ['coin', 4.4, 0.55, { y: -14 }, 'fall'], ['coin', 4.95, 0.22, { y: -52 }, 'out'], ['coin', 5.17, 0.22, { y: -14 }, 'fall'], ['coin', 4.95, 1.9, { dx: 104, z: 0.34, turn: 720 }, 'out'], ['coin', 6.9, 0.3, { show: 0 }], ['string/gap', 5.2, 0.3, { show: 1 }],
    ['woman', 5.3, 0, { pose: 'stands' }], ['woman', 6.8, 0, { pose: 'weeps' }], ['world', 6, 2, { night: 0.5 }],
  ] },
  // «… does not light a lamp, sweep the house and search carefully until she finds it?»
  { verse: '42.15.8', lasts: 14, cues: [
    ['string', 0.1, 0.5, { show: 0 }], ['woman', 0.9, 0, { pose: 'lamp' }], ['halo', 0.9, 0, { up: 1 }], ['halo', 0.9, 0.6, { show: 1 }], ['world', 0.9, 1, { night: 0.3 }], ['woman', 1.6, 1.4, { dx: -96 }, 'even'], ['woman', 1.6, 0, { face: -1 }], ['woman', 3, 0, { pose: 'kneels' }], ['jar', 3.5, 0.3, { dx: -150, turn: -6 }], ['jar', 3.9, 0.3, { turn: 0 }], ['woman', 4.3, 0, { pose: 'sweeps', face: 1 }],
    ['broom', 4.3, 0, { up: 1, show: 1 }], ...sweeps(4.4, -40, 1.8), ['basket', 5.6, 0.4, { dx: -24, y: -30 }, 'out'], ['basket', 6, 0.3, { dx: 6, y: 0 }, 'fall'], ...sweeps(6.6, 30, 1.8), ['mouse', 8.2, 0, { up: 1 }], ['mouse', 8.2, 1.1, { dx: -230, x: -60, z: 0.16 }, 'even'], ['mouse', 8.2, 0, { face: -1 }], ['woman', 8.3, 0.15, { y: -22 }, 'out'], ['woman', 8.45, 0.2, { y: 0 }, 'fall'], ['mouse', 9.4, 0, { up: 0 }],
    ['broom', 9.6, 0.5, { show: 0 }], ['woman', 9.6, 0, { pose: 'lamp' }], ['woman', 9.7, 0.8, { dx: 44 }, 'even'], ['glint', 10.7, 0, { up: 1 }], ['glint', 10.7, 0.3, { show: 1, size: 0.9 }], ['glint', 11, 0.4, { size: 0.3 }], ['glint', 11.5, 0.3, { size: 1.1 }], ['glint', 11.8, 0.4, { size: 0.5 }], ['woman', 11.3, 0, { pose: 'kneels' }], ['coin', 12, 0, { show: 1, turn: 0, dx: 104, y: -12, z: 0.24 }],
    ['world', 9.9, 0, { at: 'bench', up: 20 }], ['world', 10.4, 1.4, { zoom: 1.6 }],
  ] },
  // «And when she has found it, she calls together her friends and neighbours.»
  { verse: '42.15.9', lasts: 9.6, cues: [
    ['coin', 0.2, 0.5, { dx: 74, y: -150 }], ['glint', 0.2, 0.5, { dx: 74, y: -150, size: 1.2 }], ['woman', 0.3, 0, { pose: 'finds' }], ['world', 0.6, 1.2, { zoom: 1, night: 0 }], ['sky', 0.6, 2.4, 'dawn'], ['string', 1.6, 0.5, { show: 1 }], ['coin', 2, 0.8, { dx: PLACE[0], y: PLACE[1], z: 0.2 }], ['glint', 2, 0.8, { dx: PLACE[0], y: PLACE[1], z: 0.2, size: 1.9 }], ['string/c7', 2.8, 0, { show: 1 }], ['string/gap', 2.6, 0.2, { show: 0 }], ['coin', 2.85, 0, { show: 0 }], ['glint', 2.9, 0.5, { size: 0.1, show: 0 }], ['string', 2.8, 0.4, { size: 1.1 }, 'pop'], ['woman', 2.9, 0, { pose: 'glad' }],
    ...comes('friend-1', 3.8, 1.6, -92, 'glad', -1, 'comes'), ...comes('friend-3', 4.2, 1.7, -44, 'glad', -1, 'comes'), ...comes('friend-2', 4.4, 1.9, 106, 'glad', 1, 'comes'), ['room/beam', 4, 3, { show: 1 }], ['halo', 4, 2, { show: 0 }],
  ] },
  // «So there is joy among the angels of God.»
  { verse: '42.15.10', lasts: 7.6, cues: [
    ['room', 0.2, 1, { show: 0 }], ['room', 1.3, 0, { up: 0 }], ['bench jar basket', 0.4, 0.5, { up: 0 }], ['sky', 0.2, 2, 'sunrise'], ['string', 0.6, 1.6, { y: -330, size: 1.3 }], ...HEAVEN.opens(0.8),
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  const it = of('woman');
  glows(of, 'woman', time, 0.42, 26);
  Object.assign(of('broom'), { dx: it.dx + 46, y: 0, turn: 13 * swing(time, 6.2) });
  if (beat === LIGHTS && since > 4.3 && since < 9.6) it.turn += 2.5 * swing(time, 6.2);
  if (beat === LIGHTS) of('mouse').y = -5 * Math.abs(swing(time, 22));
  if (beat === JOY || (beat === FINDS && since > 2.9)) hops(of, ['woman', 'friend-1', 'friend-2', 'friend-3'].filter((name) => of(name).pose === 'glad'), time);
  if (beat === JOY) { COINS.forEach((name, i) => { of(name).size *= 1 + 0.16 * swing(time, 4, i); }); HEAVEN.moves(of, time); }
  if (beat === LOSES && since < 4.2) COINS.forEach((name, i) => { of(name).turn = 4 * swing(time, 2, i); });
}
