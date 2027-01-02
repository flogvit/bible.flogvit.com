// The stories before they were written, as they are told at the first stop of the road the book came (docs/claude/book-road.md).
// What goes through it is the fire, and the pictures that rise from it: those who listened tell the same ones to their own.

import { acts, each, goes, hops, rises, row, swing, told } from '../walk-kit.js';

const [NIGHT, ROAD, ALWAYS] = [0, 1, 2];
const PICTURES = ['tree', 'ark', 'bow', 'stars', 'tents', 'moses'];
/** Who tells, and who listens, one generation after another: the boy in blue is the one who tells after his grandfather, and the girl in red after him. */
const TELLERS = row('teller', 3);
const YOUNG = { 'young-1': ['child2:blue/wool', 80], 'young-2': ['girl:saffron/wool', 124], 'young-3': ['child3:red/wool', 80], 'young-4': ['child4:green/sand', 124], 'young-5': ['child:teal/wool', 80], 'young-6': ['girl2:rose/wool', 124] };
const [FIRST, SECOND, THIRD] = [['young-1', 'young-2'], ['young-3', 'young-4'], ['young-5', 'young-6']];
const BY_FIRE = ['fire', 'glow'];

export const clears = true;
export const cast = {
  camp: { is: 'joseph-sold/tent', behind: true, over: 0 }, fire: { is: 'x-campfire', over: 6, lit: true, shadow: 50, sharp: 1.3 }, glow: { is: 'jesus-birth/glow', over: 1, lit: true, sharp: 0.5 },
  'teller-1': acts('old', 'sits tells lifts walks=walk+staff stands=staff+staff', { lit: true }), 'teller-2': acts('man5:blue/wool,beard,mantle', 'sits tells lifts', { lit: true }), 'teller-3': acts('woman3:red/wool,hair', 'sits tells lifts', { lit: true }),
  ...each(Object.keys(YOUNG), (_, name) => acts(YOUNG[name][0], 'sits lifts', { lit: true, shadow: 24 })), boy: acts('child2:blue/wool', 'walks points=point stands', { shadow: 24 }),
  tree: { is: 'fruittree' }, ark: { is: 'x-noahark' }, bow: { is: 'rainbow' }, stars: { is: 'stars' }, tents: { is: 'tent' }, moses: { is: 'moses.raise+staff', limbs: false }, ...told(PICTURES),
  stones: { is: 'jordan-crossing/stones', over: 4, shadow: 60 }, tells: { says: 'arkcovenant@80*.8 > #river', over: 30 }, asks: { thinks: '#stones12', over: 30, tail: 'right' },
};

export const first = {
  camp: { dx: 150, z: 0.9, size: 1.1 }, fire: { dx: 0, z: 0.3 }, glow: { dx: 0, y: -50, z: 0.5, size: 0.62, show: 0.6 }, ...each(TELLERS, () => ({ dx: -92, z: 0.3, pose: 'sits' })), ...each(Object.keys(YOUNG), (_, name) => ({ dx: YOUNG[name][1], z: YOUNG[name][1] > 100 ? 0.36 : 0.28, face: -1, pose: 'sits' })),
  ...each(PICTURES.map((name) => `${name}-told`), () => ({ z: 0.42, show: 0 })), stones: { dx: 74, z: 0.44, size: 0.9 }, boy: { dx: -20, z: 0.3, size: 0.94 }, tells: { dx: -70, y: -158, z: 0.28 }, asks: { dx: 6, y: -104, z: 0.28, size: 0.8 }, world: { far: 1 }, sky: { is: 'starry' },
};

/** One generation by the fire: a picture of each of these, and those who listen sit up. */
const evening = (at, teller, listeners, pictures, apart = 1.5) => [
  [teller, at, 0, { pose: 'tells' }],
  ...pictures.flatMap(([name, to, high, size], i) => rises(name, at + 0.5 + i * apart, 3.4, to, high, size)),
  [listeners.join(' '), at + 1.6, 0, { pose: 'lifts' }, 'smooth', 0.4],
];

export const beats = [
  // «Repeat them to your children, and speak of them when you sit in your house and when you walk along the road, when you lie down and when you rise.»
  { verse: '5.6.7', lasts: 13, cues: [
    ['camp', 0, 0.5, { up: 1 }], [BY_FIRE.join(' '), 0.1, 0.5, { up: 1 }], ['air', 0, 1, { embers: 0.5 }], ['world', 0, 0.6, { night: 0.2 }], [`teller-1 ${FIRST.join(' ')}`, 0.3, 0.5, { up: 1 }, 'pop', 0.15],
    ...evening(1.4, 'teller-1', FIRST, [['tree', -54, -214, 1.15], ['ark', 34, -214, 0.66], ['bow', 34, -262, 1.02], ['stars', -30, -326, 1.7], ['tents', -40, -206, 1], ['moses', 36, -208, 1.1]], 1.55), ['teller-1', 11.6, 0, { pose: 'sits' }],
  ] },
  // «When your children one day ask: What do these stones mean to you? you shall tell them that the waters of the Jordan were cut off.»
  { verse: '6.4.6-7', lasts: 11, cues: [
    [`camp ${BY_FIRE.join(' ')} ${FIRST.join(' ')}`, 0, 0.4, { up: 0 }], ['sky', 0, 1.2, 'morning'], ['air', 0, 0.5, { embers: 0 }], ['world', 0, 0.8, { night: 0 }], ['stones', 0.3, 0.5, { up: 1 }, 'pop'],
    ['teller-1', 0, 0, { dx: -250, z: 0.32 }], ['boy', 0, 0, { up: 1, dx: -200 }], ...goes('teller-1', 0.3, 2.6, { dx: -76 }), ...goes('boy', 0.3, 2.4, { dx: -6 }, 'points'),
    ['asks', 3.2, 0, { up: 1, size: 0.1, show: 1 }], ['asks', 3.21, 0.35, { size: 0.8 }, 'pop'], ['asks', 5, 0.25, { size: 0.1, show: 0 }], ['boy', 5, 0, { pose: 'stands' }],
    ['tells', 5.3, 0, { up: 1, size: 0.1, show: 1 }], ['tells', 5.31, 0.35, { size: 0.84 }, 'pop'], ...[1, 2, 3].flatMap((n) => [[`tells/m${n}`, 5.3, 0, { show: 0, size: 0.2 }], [`tells/m${n}`, 5.5 + n * 0.6, 0.1, { show: 1 }], [`tells/m${n}`, 5.5 + n * 0.6, 0.3, { size: 1 }, 'pop']]), ['tells', 10.2, 0.25, { size: 0.1, show: 0 }],
  ] },
  // «So that the generation to come might know them, the children yet to be born, and rise up and tell them to their own children.»
  { verse: '19.78.6', lasts: 18, cues: [
    ['stones boy asks tells', 0, 0.4, { up: 0 }], ['sky', 0, 1, 'starry'], ['world', 0, 0.8, { night: 0.2 }], ['air', 0.4, 1, { embers: 0.5 }], [`camp ${BY_FIRE.join(' ')} ${FIRST.join(' ')}`, 0.2, 0.4, { up: 1 }], ['teller-1', 0, 0, { dx: -92, z: 0.3, pose: 'sits' }], [FIRST.join(' '), 0, 0, { pose: 'sits' }],
    ...evening(0.6, 'teller-1', FIRST, [['ark', 0, -214, 0.66]]),
    // The night goes, and another one comes: he who listened tells.
    [`teller-1 ${FIRST.join(' ')}`, 4.6, 0.5, { up: 0 }], ['sky', 4.4, 0.9, 'dawn'], ['sky', 5.4, 0.9, 'starry'], [`teller-2 ${SECOND.join(' ')}`, 5.6, 0.5, { up: 1 }, 'pop', 0.12], ...evening(6.2, 'teller-2', SECOND, [['ark', 0, -214, 0.66]]),
    [`teller-2 ${SECOND.join(' ')}`, 10.2, 0.5, { up: 0 }], ['sky', 10, 0.9, 'dawn'], ['sky', 11, 0.9, 'starry'], [`teller-3 ${THIRD.join(' ')}`, 11.2, 0.5, { up: 1 }, 'pop', 0.12], ...evening(11.8, 'teller-3', THIRD, [['ark', -20, -214, 0.66], ['bow', -20, -262, 1.02], ['stars', 20, -350, 1.7]], 0.9),
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat !== ROAD) {
    of('fire').tall = 1 + 0.05 * swing(time, 9) + 0.04 * swing(time, 13.7, 1);
    of('glow').size *= 1 + 0.05 * swing(time, 7.3);
  }
  for (const [i, name] of PICTURES.entries()) of(`${name}-told`).turn = 2.4 * swing(time, 1.1, i);
  if (beat === NIGHT && since > 4) hops(of, FIRST, time, 3);
  if (beat === ALWAYS && since > 14) hops(of, THIRD, time, 4);
}
