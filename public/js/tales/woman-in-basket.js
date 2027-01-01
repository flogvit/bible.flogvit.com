// The woman in the basket, Zechariah 5 (docs/claude/vandring.md). Wickedness is put under a lid of lead and carried out of
// the country, and those who carry it have a stork's wings. The land is rid of it.
import { acts, each, lent, limbs, row, swing, thump } from '../walk-kit.js';

const CARRIERS = ['left', 'right'], MEASURE = 'efa-back efa-front leadlid', ALL = ['efa-back', 'efa-front', 'leadlid'], STEPS = limbs('shinar/s', 4), SWIRLS = row('swirl', 3);

export const beside = { story: 'efa-beholderen-med-ondskapen', verse: '38.5.9', sky: 'day', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), zechariah: acts('sakarja-profet', 'wonders points stands', { over: 9 }), angel: acts('angel', 'points speaks pushes=reach', { over: 9, lit: true }), 'efa-back': { over: 5 }, woman: acts('woman4:black/grey', 'sits', { over: 6 }), 'efa-front': { over: 7 }, leadlid: { over: 8 },
  storkwings: { over: 4 }, 'storkwings-r': { like: 'storkwings', limbs: true, over: 4 }, ...each(CARRIERS, (i) => acts(['woman:linen/wool', 'woman3:linen/wool'][i], 'reaches=reach', { over: 9 })), ...each(SWIRLS, (i) => (i ? { like: 'swirl-1', over: 3 } : { is: 'four-chariots/swirl-1', over: 3 })), dunes: { is: 'pillar-cloud-fire/dunes', behind: true, over: 1, sharp: 0.5 }, shinar: { over: 2, sharp: 1.1 }, plinth: { over: 4 }, builder: { is: 'babylonian.carry+stone', over: 6 }, builder2: { is: 'slave.walk+basket', over: 6 },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, dunes: { z: 1.02, wide: 1.25 }, zechariah: { dx: -122, z: 0.28 }, angel: { dx: 112, z: 0.34, face: -1 }, ...each(ALL, (i) => ({ dx: -340, x: -60, y: i === 2 ? -74 : 0, z: [0.42, 0.4, 0.398][i], size: 1.16 })), woman: { dx: 0, y: -4, z: 0.41, size: 1.06, tall: 0.5, show: 0 }, ...each(['storkwings', 'storkwings-r'], (i) => ({ dx: i ? 420 : -420, x: i ? 60 : -60, y: -330, z: 0.43, size: 1.05 })), ...each(CARRIERS, (i) => ({ dx: i ? 420 : -420, x: i ? 60 : -60, y: -330, z: 0.39, face: i ? -1 : 1 })), ...each(SWIRLS, (i) => ({ dx: -420, x: -60, y: [-330, -190, -430][i], z: 0.7, size: [1.2, 0.9, 1][i], show: 0.8 })), shinar: { dx: 10, z: 0.96, size: 1.3 }, ...each(STEPS, () => ({ show: 0, y: -60 })), 'shinar/stair': { show: 0 }, plinth: { dx: 10, z: 0.5, size: 1.2, show: 0 }, builder: { dx: -340, x: -60, z: 0.6 }, builder2: { dx: 340, x: 60, z: 0.66, face: -1 }, world: { far: 0 }, sky: { is: 'day' },
};
const [L, R] = [-96, 96];

export const beats = [
  // «Look up and see what this is that is coming. What is it? It is a measure, an ephah. This is their guilt in the whole land.»
  { verse: '38.5.5-6', lasts: 9, cues: [
    ['ridge groves track', 0, 0.5, { up: 1 }], ['zechariah angel', 0.3, 0.4, { up: 1 }], [MEASURE, 1, 0, { up: 1 }], [MEASURE, 1.2, 2.4, { dx: 0, x: 0 }, 'out'], ...thump(3.6, 3), ['zechariah', 5, 0, { pose: 'points' }], ['angel', 6.4, 0, { pose: 'speaks' }],
  ] },
  // «And a lid of lead was lifted, and there sat a woman inside the measure. This is wickedness, he said. And he threw her down into it, and threw the lid of lead over the opening.»
  { verse: '38.5.7-8', lasts: 13, cues: [
    ['leadlid', 0.6, 1.4, { y: -210, turn: -10 }, 'smooth'], ['woman', 1.8, 0, { up: 1 }], ['woman', 1.8, 0.2, { show: 1 }], ['woman', 2, 1.2, { y: -46, tall: 1 }, 'out'], ['world', 1.8, 1.6, { night: 0.3 }], ['zechariah', 3, 0, { pose: 'wonders' }], ['angel', 5, 1, { dx: 78 }], ['angel', 6, 0, { pose: 'pushes' }], ['woman', 6.4, 0.6, { y: -4, tall: 0.5 }, 'fall'], ['woman', 7, 0.1, { show: 0 }], ['leadlid', 7, 0.5, { y: -74, turn: 0 }, 'fall'], ...thump(7.5, 11), ['world', 7.8, 1.6, { night: 0 }], ['angel', 9, 1, { dx: 112 }], ['angel', 9, 0, { pose: 'points' }],
  ] },
  // «Then two women came, with the wind in their wings. They had wings like a stork's. They lifted the measure up between earth and heaven.»
  { verse: '38.5.9', lasts: 13, cues: [
    ['storkwings storkwings-r left right', 0.4, 0, { up: 1 }], [SWIRLS.join(' '), 0.4, 0, { up: 1 }], ...SWIRLS.map((name, i) => [name, 0.5 + i * 0.7, 3, { dx: 420, x: 60 }, 'even']), ['storkwings left', 0.6, 2.6, { dx: L, x: 0, y: -4 }, 'smooth'], ['storkwings-r right', 0.9, 2.6, { dx: R, x: 0, y: -4 }, 'smooth'], ['angel zechariah', 3, 0.8, { show: 0 }], ...SWIRLS.flatMap((name, i) => [[name, 5.4 + i * 0.6, 0, { dx: -420, x: -60 }], [name, 5.5 + i * 0.6, 3.2, { dx: 420, x: 60 }, 'even']]), [`storkwings storkwings-r left right efa-back efa-front`, 5, 4.4, { y: -260 }, 'smooth'], ['leadlid', 5, 4.4, { y: -334 }, 'smooth'], ['ridge groves track', 5, 4.4, { y: 120, show: 0.4 }, 'smooth'],
  ] },
  // «Where are they taking the measure? To build a house for it in the land of Shinar. When it is ready, it shall be set down there on its own base.»
  { verse: '38.5.10-11', lasts: 15, cues: [
    ['ridge groves track', 0, 0.8, { up: 0 }], ['dunes', 0, 0.8, { up: 1 }], ['sky', 0.2, 2, 'dusk'], ['shinar', 1, 0, { up: 1 }], ...STEPS.flatMap((name, i) => [[name, 1.4 + i * 0.8, 0.2, { show: 1 }], [name, 1.4 + i * 0.8, 0.6, { y: 0 }, 'fall'], ...thump(2 + i * 0.8, 3)]), ['shinar/stair', 4.8, 0.5, { show: 1 }], ['builder builder2', 1, 0, { up: 1 }], ['builder', 1.2, 4.6, { dx: 340, x: 60 }, 'even'], ['builder2', 1.6, 4.6, { dx: -340, x: -60 }, 'even'], ['plinth', 5.4, 0, { up: 1 }], ['plinth', 5.4, 0.5, { show: 1 }, 'pop'], ['storkwings storkwings-r left right efa-back efa-front', 6.4, 3, { y: -34 }, 'smooth'], ['leadlid', 6.4, 3, { y: -108 }, 'smooth'], ...thump(9.4, 5), ['storkwings left', 10.4, 2.8, { dx: -420, x: -60, y: -380 }, 'smooth'], ['storkwings-r right', 10.6, 2.8, { dx: 420, x: 60, y: -380 }, 'smooth'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { for (const [name, phase] of [['storkwings', 0], ['storkwings-r', 0.8]]) { of(`${name}/l`).turn = 20 * swing(time, 4.6, phase); of(`${name}/r`).turn = -20 * swing(time, 4.6, phase); } of('angel').y += 2 * swing(time, 1.8); }
