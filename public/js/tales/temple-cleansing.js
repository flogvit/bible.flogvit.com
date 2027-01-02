// Jesus clears the temple, Mark 11, as it is told at its stop on the walk through Holy Week (docs/claude/vandring.md).
// What goes through it is one who has come from far away to pray. There is no room for her among the tables, and then there is.

import { acts, comes, each, goes, lent, puff, row, swing } from '../walk-kit.js';

export const beside = { story: 'tempelrenselsen', verse: '41.11.17 40.21.13 42.19.46', sky: 'day', land: 'court' };

export const clears = true;

const [MARKET, TABLES, CARRY, HOUSE, LISTEN] = [0, 1, 2, 3, 4];
const DOVES = row('dove', 5);
const COINS = [1, 2, 3, 4, 5, 6, 7, 8];
/** Those from other peoples who come when there is room: who, from which side, where they kneel, and what they do there. */
const NATIONS = { 'far-1': ['persian', 1, 86, 0.3, 'kneels'], 'far-2': ['slave', -1, -92, 0.34, 'cheers'], 'far-3': ['oldwoman', 1, 132, 0.18, 'begs'], 'far-4': ['greek2', -1, -136, 0.2, 'kneels'] };
const FAR = Object.keys(NATIONS);

export const cast = {
  porch: { is: 'herod-king/porch', behind: true, over: 0 }, sunlight: { behind: true, over: 2, lit: true, sharp: 0.5 },
  'stall-1': { is: 'triumphal-entry/stall-1', over: 5, shadow: 40 }, 'stall-2': { like: 'stall-1', limbs: true, over: 5, shadow: 40 }, 'stall-3': { like: 'stall-1', limbs: true, over: 2, shadow: 40 },
  'spill-1': { is: 'triumphal-entry/spill-1', over: 8, sharp: 1.2 }, 'spill-2': { like: 'spill-1', limbs: true, over: 8, sharp: 1.2 }, 'cage-1': { is: 'triumphal-entry/cage-1', over: 6, shadow: 24 }, 'cage-2': { like: 'cage-1', limbs: true, over: 6, shadow: 24 },
  'dove-1': { is: 'day-5/bird-1', over: 13, lit: true }, ...each(DOVES.slice(1), () => ({ like: 'dove-1', limbs: true, over: 13, lit: true })),
  ox: { is: 'a-ox', over: 2, shadow: 44 }, 'sheep-1': { is: 'a-sheep', over: 7, shadow: 24 }, 'sheep-2': { like: 'sheep-1', over: 3, shadow: 24 },
  'sell-1': acts('merchant', 'gives cheers runs', { over: 4 }), 'sell-2': acts('merchant2', 'gives cheers runs', { over: 4 }), 'sell-3': acts('man5', 'stands speaks carries walks', { over: 4 }),
  porter: acts('man3', 'bears=headload+jar', { over: 11 }), load: acts('slave2', 'carries=carry+sack', { over: 3 }),
  her: acts('greekwoman', 'walks stands begs bends grieves shields sits', { over: 8, sharp: 1.2 }), kid: { is: { walks: 'child3.childrun', stands: 'child3.child', lifts: 'child3.childup' }, over: 9, shadow: 18 },
  ...Object.fromEntries(FAR.map((name) => [name, acts(NATIONS[name][0], 'walks stands kneels begs cheers sits', { over: 7 })])),
  jesus: acts('jesus', 'walks stands pushes=reach shields speaks blesses', { over: 7, lit: true, sharp: 1.3 }), 'priest-1': acts('priest2', 'walks stands points waits turns', { over: 1 }), 'priest-2': acts('scribe', 'walks stands speaks waits turns', { over: 1 }), ...lent('david-goliath', ['dust-1'], { over: 12 }),
};

export const first = {
  porch: { z: 0.9, size: 1.4 }, sunlight: { z: 0.5, show: 0 }, 'stall-1': { dx: -86, z: 0.3 }, 'stall-2': { dx: 88, z: 0.32 }, 'stall-3': { dx: 14, z: 0.62, size: 0.9 }, 'spill-1': { dx: -86, y: -56, z: 0.24, show: 0 }, 'spill-2': { dx: 88, y: -56, z: 0.24, show: 0 }, 'cage-1': { dx: -38, z: 0.52, size: 0.9 }, 'cage-2': { dx: 134, z: 0.14, size: 0.9 },
  ...each(DOVES, (i) => ({ dx: 134, y: -20, z: 0.1, size: 0.3, show: 0, face: i % 2 ? 1 : -1 })), ox: { dx: 168, z: 0.56, face: -1, size: 0.9 }, 'sheep-1': { dx: -132, z: 0.12 }, 'sheep-2': { dx: -150, z: 0.5, size: 0.9 },
  'sell-1': { dx: -112, z: 0.42, pose: 'gives' }, 'sell-2': { dx: 112, z: 0.44, face: -1, pose: 'gives' }, 'sell-3': { dx: -70, z: 0.6, pose: 'speaks' }, porter: { dx: -280, z: 0.1, pose: 'bears' }, load: { dx: 280, z: 0.5, face: -1, pose: 'carries' }, her: { dx: -250, z: 0.2, pose: 'walks' }, kid: { dx: -290, z: 0.16, pose: 'walks' },
  jesus: { dx: 50, z: 0.76, size: 0.88, pose: 'stands', face: -1, show: 0 }, 'priest-1': { dx: 250, z: 0.7, face: -1, size: 0.94 }, 'priest-2': { dx: 290, z: 0.66, face: -1, size: 0.94 }, world: { far: 0 }, sky: { is: 'day' },
};

/** A table goes over, and the money goes everywhere. */
const over = (stall, spill, at, side) => [
  [stall, at, 0.5, { turn: side * 96, y: -18, dx: side * 96 }, 'fall'], [`${stall}/stacks`, at, 0.1, { show: 0 }], ...(spill ? [[spill, at, 0, { up: 1, show: 1 }], [spill, at + 0.05, 0.5, { y: 4 }, 'fall'], ...COINS.map((n) => [`${spill}/m${n}`, at + 0.1, 1.4, { x: (n % 2 ? 1 : -1) * (12 + n * 9), y: (n % 3) * 9 }, 'out'])] : []),
  ['world', at + 0.4, 0, { shake: 5 }], ['world', at + 0.41, 0.6, { shake: 0 }, 'ring'],
];

export const beats = [
  // They sold and bought in the temple. She kneels where there is room, and there is none.
  { verse: '41.11.15 40.21.12 42.19.45', lasts: 13.4, cues: [
    ['porch', 0, 0.4, { up: 1 }], ['stall-1 stall-2 stall-3 cage-1 cage-2', 0.1, 0.4, { up: 1 }, 'pop', 0.08], ['ox sheep-1 sheep-2', 0.3, 0.4, { up: 1 }, 'pop', 0.1], ['sell-1 sell-2 sell-3', 0.3, 0.4, { up: 1 }, 'smooth', 0.1], ...comes('her', 0.9, 2, -4), ...comes('kid', 1.1, 2, -40), ['her', 3.3, 0, { pose: 'begs' }],
    ['porter', 3.4, 0, { up: 1 }], ['porter', 3.4, 3.2, { dx: 290 }, 'even'], ['her', 4.9, 0, { pose: 'bends' }], ['kid', 4.9, 0.2, { dx: -54 }], ['her', 5.8, 0, { pose: 'stands', face: 1 }], ...goes('her', 6.1, 0.9, { dx: 22, z: 0.4 }, 'begs'), ...goes('kid', 6.2, 0.9, { dx: -12, z: 0.38 }), ['load', 6.4, 0, { up: 1 }], ['load', 6.4, 3.4, { dx: -290 }, 'even'], ['ox', 7.2, 1.1, { dx: 92, z: 0.46 }],
    ['jesus', 7, 0, { up: 1 }], ['jesus', 7, 0.8, { show: 1 }], ['her', 8.1, 0, { pose: 'shields', face: -1 }], ['kid', 8.1, 0, { face: -1 }], ...goes('her', 8.7, 1.8, { dx: -128, z: 0.24 }, 'grieves'), ...goes('kid', 8.8, 1.8, { dx: -96, z: 0.2 }), ['ox', 9, 1.6, { dx: 40, z: 0.5 }], ['world', 0, 0, { at: 'her', up: 90 }], ['world', 10.4, 1.4, { zoom: 1.16 }],
  ] },
  // He turned over the tables of the money changers, and the seats of those who sold doves.
  { verse: '41.11.15 40.21.12 42.19.45', lasts: 12.4, cues: [
    ['world', 0.2, 1.2, { zoom: 1 }], ...goes('jesus', 0.2, 2, { dx: -24, z: 0.32, size: 1 }), ['jesus', 2.8, 0, { pose: 'pushes', face: -1 }], ['jesus', 2.8, 0.3, { dx: -38 }], ...over('stall-1', 'spill-1', 3, -1), ['sell-1', 3.1, 0, { pose: 'cheers' }], ['kid', 3.4, 0, { pose: 'lifts' }], ['sell-1', 4.4, 0, { pose: 'runs', face: -1 }], ['sell-1', 4.4, 1.3, { dx: -330 }, 'even'], ['sheep-1', 3.3, 0, { face: -1, jumps: 10 }], ['sheep-1', 3.3, 1.3, { dx: -300 }, 'even'], ['sheep-2', 3.6, 0, { face: -1, jumps: 10 }], ['sheep-2', 3.6, 1.4, { dx: -320 }, 'even'],
    ...goes('jesus', 4.6, 0.8, { dx: 34, z: 0.34 }, 'pushes'), ['jesus', 4.6, 0, { face: 1 }], ...over('stall-2', 'spill-2', 5.6, 1), ['sell-2', 5.7, 0, { pose: 'cheers' }], ['sell-2', 7, 0, { pose: 'runs', face: 1 }], ['sell-2', 7, 1.3, { dx: 330 }, 'even'], ['ox', 6, 0, { face: 1, jumps: 8 }], ['ox', 6, 2.2, { dx: 360 }, 'even'], ['jesus', 7.2, 0, { pose: 'stands' }], ['jesus', 7.4, 0.9, { dx: 6, z: 0.46 }], ['jesus', 8.4, 0, { pose: 'pushes', face: -1 }], ['stall-3', 8.6, 0.5, { turn: -94, y: -16, dx: -30 }, 'fall'], ['stall-3/stacks', 8.6, 0.1, { show: 0 }], ...puff(1, 9.05, -40, 0.5, 1.1), ['sell-3', 8.7, 0, { pose: 'stands', face: 1 }], ['kid', 9, 0, { pose: 'stands' }],
    ['jesus', 9.9, 0, { pose: 'stands' }], ['sell-1 sell-2 sheep-1 sheep-2 ox load', 10.6, 0, { up: 0 }],
  ] },
  // He did not let anyone carry goods through the temple.
  { verse: '41.11.16', lasts: 11.6, cues: [
    ['porter', 0.2, 0, { dx: -270, z: 0.3, face: 1 }], ['porter', 0.2, 2.2, { dx: -86 }, 'even'], ...goes('jesus', 0.9, 0.9, { dx: -16, z: 0.3 }, 'shields'), ['porter', 2.4, 0, { dx: -86 }], ['porter', 3.8, 0, { face: -1 }], ['porter', 3.8, 1.8, { dx: -290 }, 'even'], ['jesus', 4.6, 0, { pose: 'speaks', face: -1 }], ['sell-3', 5.2, 0, { pose: 'carries' }], ['cage-1', 5.2, 0.3, { y: -70, dx: -48 }], ['sell-3', 5.6, 1.9, { dx: 260 }, 'even'], ['cage-1', 5.6, 1.9, { dx: 282 }, 'even'],
    ['jesus', 6, 0, { face: 1, pose: 'speaks' }], ...goes('jesus', 6.3, 0.9, { dx: 74, z: 0.22 }, 'pushes'), ['cage-2', 7.4, 0.4, { turn: 84, y: -14 }, 'fall'], ['cage-2/birds', 7.5, 0.1, { show: 0 }], ...DOVES.flatMap((name, i) => [[name, 7.5 + i * 0.2, 0, { up: 1, show: 1 }], [name, 7.5 + i * 0.2, 2.8, { dx: [-60, 120, 10, 70, -120][i], y: -480 - i * 30, size: 0.62 }, 'out'], [name, 10 + i * 0.2, 0.5, { show: 0 }]]), ['jesus', 8.4, 0, { pose: 'stands' }], ['kid', 8, 0, { pose: 'lifts' }], ['air', 8.4, 1.4, { doves: 0.5 }], ['sell-3 cage-1 porter', 8.6, 0, { up: 0 }],
  ] },
  // «My house shall be called a house of prayer for all peoples.»
  { verse: '41.11.17 40.21.13 42.19.46', lasts: 14.4, cues: [
    ['cage-2 stall-3', 0, 1, { show: 0 }], ['stall-1', 0, 1, { dx: -190, show: 0 }], ['stall-2', 0, 1, { dx: 190, show: 0 }], ['spill-1 spill-2', 0.2, 1.4, { show: 0 }], ...goes('jesus', 0.4, 1.4, { dx: 28, z: 0.5 }, 'blesses'), ['jesus', 0.4, 0, { face: -1 }], ['sunlight', 0.6, 0, { up: 1 }], ['sunlight', 0.6, 2.4, { show: 1 }], ['kid', 1.2, 0, { pose: 'walks', face: 1 }], ['kid', 1.2, 1.3, { dx: -42, z: 0.14 }, 'even'], ['kid', 2.5, 0, { pose: 'stands', face: -1 }], ['her', 2.2, 0, { pose: 'stands', face: 1 }], ...goes('her', 3, 1.5, { dx: -6, z: 0.18 }, 'begs'), ['kid', 4.4, 0, { face: 1 }],
    ...FAR.flatMap((name, i) => { const [, side, dx, z, then] = NATIONS[name]; return [...comes(name, 5 + i * 0.8, 1.8, dx, then, side), [name, 5 + i * 0.8, 0, { z }]]; }), ['jesus', 7.4, 0, { pose: 'stands' }], ['kid', 9.4, 0, { pose: 'lifts' }], ['world', 8.6, 3, { zoom: 1.08 }], ['stall-1 stall-2 stall-3 cage-2', 1.2, 0, { up: 0 }], ['spill-1 spill-2', 1.8, 0, { up: 0 }], [DOVES.join(' '), 0.4, 0, { up: 0 }],
  ] },
  // The chief priests heard it, and looked for a way to kill him. But the whole crowd hung on what he said.
  { verse: '41.11.18 40.21.15 42.19.47-48', lasts: 11.4, cues: [
    ['world', 0, 1.4, { zoom: 1 }], ['sky', 0, 1.6, 'gold'], ['sunlight', 0, 2, { show: 0.5 }], ['jesus', 0.4, 0, { pose: 'speaks', face: -1 }], ['jesus', 0.4, 0.8, { dx: 20, z: 0.44 }], ['far-1 far-2 far-3 far-4', 0.6, 0, { pose: 'sits' }, 'smooth', 0.2], ['her', 1, 0, { pose: 'sits', face: 1 }], ['her', 1, 0.6, { dx: -34 }], ['kid', 1, 0.6, { dx: -76 }], ['kid', 1, 0, { pose: 'stands' }], ['priest-1', 1.6, 0, { up: 1, pose: 'walks' }], ['priest-1', 1.6, 2, { dx: 96 }, 'even'], ['priest-2', 1.8, 0, { up: 1, pose: 'walks' }], ['priest-2', 1.8, 2, { dx: 138 }, 'even'], ['priest-1', 3.7, 0, { pose: 'points' }], ['priest-2', 3.9, 0, { pose: 'speaks' }], ['world', 2, 2, { night: 0.1 }],
    ['priest-1', 5.4, 0, { pose: 'walks' }], ['priest-1', 5.4, 0.8, { dx: 66 }, 'even'], ['priest-1', 6.2, 0, { pose: 'waits' }], ['priest-2', 6.4, 0, { pose: 'waits' }], ['priest-1', 8, 0, { pose: 'turns', face: 1 }], ['priest-2', 8.2, 0, { pose: 'turns', face: 1 }], ['priest-1 priest-2', 8.8, 1.6, { show: 0 }], ['priest-1', 8.8, 1.6, { dx: 110 }], ['priest-2', 8.8, 1.6, { dx: 180 }], ['world', 8.6, 1.6, { night: 0 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === MARKET) { of('ox').turn += 0.7 * swing(time, 1.4); for (const [i, name] of ['sell-1', 'sell-2', 'sell-3'].entries()) of(name).turn += 1.4 * swing(time, 2.2, i * 2); }
  if (beat < CARRY) for (const [i, name] of ['cage-1', 'cage-2'].entries()) of(`${name}/birds`).y -= 2 * Math.abs(swing(time, 5, i));
  if (beat === CARRY) for (const [i, name] of DOVES.entries()) { of(`${name}/wing-b`).tall = 0.35 + 0.75 * swing(time, 15, i); of(`${name}/wing-f`).tall = 0.35 + 0.75 * swing(time, 15, i); }
  if (beat >= HOUSE) { of('sunlight/b1').show *= 0.9 + 0.1 * swing(time, 0.9); of('sunlight/b2').show *= 0.9 + 0.1 * swing(time, 0.7, 2); }
  if (beat === LISTEN && since > 1) of('jesus').turn += 0.7 * swing(time, 1.3);
  if (beat === TABLES && since > 3 && since < 9) of('kid').y -= 4 * Math.abs(swing(time, 6));
}
