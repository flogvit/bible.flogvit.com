// The four riders, Revelation 6,1–8 (docs/claude/vandring.md). Four seals, four horses, and the land after each of them.
import { acts, each, lent, row, swing } from '../walk-kit.js';

const BLACK = 2;
const HOMES = row('home', 4), GRAIN = row('grain', 9), RIDERS = ['white', 'red', 'black', 'pale'];

export const beside = { story: 'de-fire-rytterne', verse: '66.6.2', sky: 'dawn', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5, travels: 420 }), ...lent('lamb-scroll', ['scroll', 'lamb'], { over: 20, lit: true }), white: { is: 'king.ride:linen/linen+bow^horsewhiterun@80', over: 10, sharp: 1.3, shadow: 60 }, red: { is: 'warrior.ride+sword^horsered@80', over: 10, sharp: 1.3, shadow: 60 }, black: { is: 'man4.ride:black+balance^horseblack@80', over: 10, sharp: 1.3, shadow: 60 }, pale: { is: 'horsepale@80', over: 10, sharp: 1.3, shadow: 60 }, death: { over: 11 }, hades: { over: 9, sharp: 0.5 },
  ...each(HOMES, (i) => (i ? { like: 'home-1', limbs: true, over: 3, lit: 'lit' } : { over: 3, lit: 'lit' })), 'friend-1': acts('man5', 'reaches stands strikes=one+sword', { over: 6 }), 'friend-2': acts('man9', 'reaches stands strikes=one+sword', { over: 6 }), crack: { over: 5 }, ...each(GRAIN, (i) => (i ? { like: 'grain-1', limbs: true, over: 4 } : { over: 4 })), pan: { over: 8 }, mother: acts('woman3', 'sits grieves holds+bowl', { over: 7 }), child: acts('child2', 'stands=child holds=childhold+bread sits', { over: 7, shadow: 18 }), oil: { is: '#jaroil', over: 7 },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, scroll: { dx: 0, y: -330, z: 0.3, size: 0.9, show: 0 }, 'scroll/open': { show: 0 }, lamb: { dx: 0, y: -350, z: 0.34, size: 0.9, show: 0 }, ...each(RIDERS, () => ({ dx: -330, x: -60, z: 0.28, size: 1.24 })), death: { dx: -330, x: -60, y: -20, z: 0.275, size: 1.2 }, hades: { dx: -360, x: -80, z: 0.36 }, ...each(HOMES, (i) => ({ dx: [-128, -46, 44, 124][i], z: [0.8, 0.86, 0.82, 0.88][i] })), 'friend-1': { dx: -40, z: 0.44 }, 'friend-2': { dx: 44, z: 0.44, face: -1 }, crack: { dx: 2, y: -8, z: 0.42, show: 0, tall: 0.2 },
  ...each(GRAIN, (i) => ({ dx: -148 + i * 37, z: 0.5 - (i % 2) * 0.06, size: 0.9 })), ...each(GRAIN.map((name) => `${name}/dry`), () => ({ show: 0 })), pan: { dx: -54, z: 0.34, size: 0.8 }, mother: { dx: 66, z: 0.3, face: -1 }, child: { dx: 110, z: 0.28, face: -1 }, oil: { dx: 142, z: 0.34, size: 0.7 }, world: { far: 0 }, sky: { is: 'dawn' },
};
/** The Lamb opens one of the seals, and a horse comes. `gallop` is how long it is in the middle, with the land going by. */
const opens = (n) => [['lamb scroll', 0.1, 0, { up: 1 }], ['lamb scroll', 0.1, 0.6, { show: 1 }], [`scroll/s${n}`, 1, 0.5, { y: 70, turn: 50, show: 0 }, 'fall'], ['lamb scroll', 1.9, 0.6, { show: 0 }], ['lamb scroll', 2.5, 0, { up: 0 }]];
const gallops = (names, over = 3.4, fast = -420) => [[names, 1.9, 0, { up: 1, dx: -330, x: -60 }], [names, 2, 1.3, { dx: -14, x: 0 }, 'out'], ['track', 2, over + 2, { dx: fast }, 'even'], ['groves', 2, over + 2, { dx: fast * 0.4 }, 'even'], ['ridge', 2, over + 2, { dx: fast * 0.16 }, 'even'], [names, 3.3 + over, 1.1, { dx: 360, x: 70 }, 'fall'], [names, 4.5 + over, 0, { up: 0 }]];
/** The land is where it was, for the next one. */
const LAND = [['ridge groves track', 0, 0, { dx: 0 }]];

export const beats = [
  // «A white horse! He who sat on it had a bow, and a crown was given to him, and he went out to conquer.»
  { verse: '66.6.1-2', lasts: 9.4, cues: [
    ['ridge groves track', 0, 0.5, { up: 1 }], ...opens(1), ...gallops('white'), ['sky', 2, 3, 'morning'],
  ] },
  // «Another horse came out, fiery red. And its rider was allowed to take peace from the earth.»
  { verse: '66.6.3-4', lasts: 12, cues: [
    ...LAND, ...opens(2), ['friend-1 friend-2', 0.6, 0.4, { up: 1 }], ['friend-1 friend-2', 1.2, 0, { pose: 'reaches' }], ['red', 1.9, 0, { up: 1, dx: -330, x: -60 }], ['sky', 2, 1.6, 'red'], ['red', 2.2, 1.7, { dx: 2, x: 0 }, 'out'], ['friend-1 friend-2', 3.6, 0, { pose: 'stands' }], ['crack', 3.9, 0, { up: 1 }], ['crack', 3.9, 0.9, { show: 1, tall: 1 }], ['friend-1', 4, 1, { dx: -88 }], ['friend-2', 4, 1, { dx: 92 }], ['friend-1 friend-2', 5.4, 0, { pose: 'strikes' }], ['world', 4, 0, { shake: 5 }], ['world', 4.01, 0.8, { shake: 0 }, 'ring'], ['red', 6.4, 1.2, { dx: 360, x: 70 }, 'fall'], ['red', 7.7, 0, { up: 0 }],
  ] },
  // «A black horse! Its rider had a pair of scales. A litre of wheat for a day's wages. But do not harm the oil and the wine!»
  { verse: '66.6.5-6', lasts: 13, cues: [
    ['friend-1 friend-2 crack', 0, 0.5, { up: 0 }], ...opens(3), ['sky', 0.4, 2, 'eclipse'], [GRAIN.join(' '), 0.4, 0.5, { up: 1 }, 'smooth', 0.05], ['black', 1.9, 0, { up: 1, dx: -330, x: -60 }], ['black', 2.1, 1.3, { dx: -14, x: 0 }, 'out'], ...GRAIN.flatMap((name, i) => [[`${name}/green`, 2.4 + i * 0.16, 0.7, { show: 0, turn: 20 }], [`${name}/dry`, 2.6 + i * 0.16, 0.7, { show: 1 }]]), ['black', 5, 1.1, { dx: 360, x: 70 }, 'fall'], ['black', 6.2, 0, { up: 0 }], ['pan', 6.4, 0.5, { up: 1 }, 'pop'], ['pan/beam', 7, 0.7, { turn: 8 }], ['pan/beam', 7.7, 0.9, { turn: 3 }, 'ring'], ['mother child oil', 6.9, 0.4, { up: 1 }, 'pop', 0.15], ['mother', 9, 0, { pose: 'grieves' }], ['mother', 10.4, 0, { pose: 'sits' }], ['child', 10.4, 0, { pose: 'holds' }],
  ] },
  // «A pale horse! And his name was Death, and Hades followed with him. They were given power over a fourth of the earth.»
  { verse: '66.6.7-8', lasts: 13.6, cues: [
    [`${GRAIN.join(' ')} pan mother child oil`, 0, 0.5, { up: 0 }], ...opens(4), ['sky', 0.4, 2, 'fog'], [HOMES.join(' '), 0.5, 0.5, { up: 1 }], ['world', 1, 2, { night: 0.3 }], ['pale death', 1.9, 0, { up: 1, dx: -330, x: -60 }], ['pale death', 2, 2.2, { dx: 0, x: 0 }, 'out'], ['hades', 2.6, 0, { up: 1 }], ['hades', 2.6, 3.4, { dx: -46, x: 0 }, 'out'], ['home-1/lit', 5.2, 0.8, { show: 0 }], ['home-1', 5.4, 1.4, { show: 0.3 }], ['pale death', 6.6, 1.6, { dx: 360, x: 70 }, 'fall'], ['hades', 7.4, 2.6, { dx: -420, x: -90 }], ['pale death', 8.3, 0, { up: 0 }], ['world', 9, 2, { night: 0.18 }], ['sky', 8.6, 3, 'dusk'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  const s = Math.abs(swing(time, 6.4)); RIDERS.forEach((name) => { of(name).y -= 12 * s; of(name).turn = 2.6 * swing(time, 6.4); }); of('death').y -= 12 * s; of('death/body').turn = 2 * swing(time, 6.4, 0.5);
  of('lamb/glow').size *= 1 + 0.04 * swing(time, 2); of('hades').y += 5 * swing(time, 1.3); HOMES.forEach((name, i) => { of(`${name}/lit`).size *= 1 + 0.05 * swing(time, 4, i); });
  if (beat === BLACK && since > 7.7) of('pan/beam').turn += 1.4 * swing(time, 1.4);
}
