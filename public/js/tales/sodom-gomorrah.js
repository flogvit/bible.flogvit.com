// Sodom, Genesis 18,16–19,28, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is the light in the windows. Abraham pleads for the city: for fifty, for ten. There
// are never enough of them. In the end there is light in one house.

import { goes, thump } from '../walk-kit.js';

const [PLEA, DOOR, HAND, FIRE, SMOKE] = [0, 1, 2, 3, 4];
const LIGHTS = ['w1', 'w2', 'w3', 'w4', 'w5'].map((name) => `city-1/${name}`);
const BRANDS = Array.from({ length: 8 }, (_, i) => `brand-${i + 1}`);
/** Those who are led out, each by the hand: who leads whom. */
const OUT = { 'angel-1': 70, lot: 26, wife: -22, 'angel-2': -64, 'girl-1': -104, 'girl-2': -140 };

export const cast = {
  'city-1': { behind: true, lit: 'w1 w2 w3 w4 w5 lot fire', over: 1 }, light: { is: 'fall/light', over: 6, sharp: 0.7 }, plea: { over: 9 }, 'column-1': { over: 2, sharp: 0.7 },
  abraham: { is: { stands: 'abraham.back', pleads: 'abraham.plead', counts: 'abraham.one', bows: 'abraham.bow', looks: 'abraham.backraise', sad: 'abraham.weep' }, over: 7, shadow: 30 },
  'house-1': { behind: true, lit: 'inside', over: 2 }, 'mob-1': { over: 7, lit: 'fire' }, glare: { is: 'day-6/spark-1', over: 6, sharp: 0.6 },
  lot: { is: { stands: 'lot.stand', begs: 'lot.reach', walks: 'lot.walk', runs: 'lot.run', weeps: 'lot.weep' }, over: 4, shadow: 30 }, wife: { is: { walks: 'woman4.walk', runs: 'woman4.run', turns: 'woman4.back', stands: 'woman4.stand' }, over: 5, shadow: 30 }, 'girl-1': { is: { walks: 'girl.walk', runs: 'girl.run' }, over: 5, shadow: 26 }, 'girl-2': { is: { walks: 'girl2.walk', runs: 'girl2.run' }, over: 4, shadow: 26 },
  'angel-1': { is: { pulls: 'angel.pull', walks: 'angel.walk', points: 'angel.reach' }, over: 5, shadow: 30 }, 'angel-2': { is: { pulls: 'angel2.pull', walks: 'angel2.walk', points: 'angel2.reach' }, over: 5, shadow: 30 }, salt: { is: 'saltpillar', over: 5 },
  ...Object.fromEntries(BRANDS.map((name, i) => [name, { ...(i && { like: 'brand-1' }), over: 3 }])),
};

export const first = {
  'city-1': { dx: -10, z: 1.35, size: 1.05 }, 'city-1/fire': { size: 0.1, show: 0 }, light: { dx: 76, y: -210, z: 0.3, size: 0.5, show: 0 }, plea: { dx: -62, y: -128, z: 0.2, size: 0.1 }, 'column-1': { dx: 10, y: -60, z: 1.34, size: 0.1, show: 0 }, abraham: { dx: -34, z: 0.2, pose: 'stands' },
  'house-1': { dx: 0, z: 0.5 }, 'house-1/inside': { show: 1 }, 'mob-1': { dx: 0, z: 0.1, y: 260 }, glare: { dx: 0, y: -84, z: 0.48, size: 0.2, show: 0 }, lot: { dx: 0, z: 0.47, pose: 'begs' }, wife: { dx: -58, z: 0.26, pose: 'walks' }, 'girl-1': { dx: -100, z: 0.22, pose: 'walks' }, 'girl-2': { dx: -140, z: 0.3, pose: 'walks' },
  'angel-1': { dx: 12, z: 0.48, pose: 'pulls' }, 'angel-2': { dx: -20, z: 0.24, pose: 'pulls' }, salt: { dx: -70, z: 0.3, show: 0 }, ...Object.fromEntries(BRANDS.map((name) => [name, { z: 1.33, y: -640 }])),
  world: { far: 0 }, sky: { is: 'dusk' },
};

const brand = (i, at, x) => [[`brand-${i}`, at, 0, { up: 1, x, y: -660, size: 1.5, show: 1 }], [`brand-${i}`, at, 0.62, { x: x + 60, y: -40 }, 'fall'], [`brand-${i}`, at + 0.62, 0, { show: 0 }], ...thump(at + 0.62, 4)];

export const beats = [
  // «Perhaps there are fifty. Perhaps ten.» «For the sake of the ten I will not destroy it.»
  { verse: '1.18.32', lasts: 11, cues: [
    ['city-1 abraham', 0, 0.4, { up: 1 }], ['light', 0.4, 0, { up: 1 }], ['light', 0.4, 1, { show: 1 }], ['world', 0.4, 1.4, { night: 0.2 }], ['abraham', 1.4, 0, { pose: 'pleads', face: 1 }], ['plea', 1.8, 0, { up: 1 }], ['plea', 1.8, 0.35, { size: 0.86 }, 'pop'],
    ['light', 2.8, 0.3, { size: 0.6 }], ['light', 3.1, 0.4, { size: 0.5 }], ['sky', 2.6, 2, 'evening'], ...LIGHTS.map((name, i) => [name, 3.6 + i * 1.05, 0.5, { show: 0 }]), ['abraham', 4.3, 0, { pose: 'counts', face: -1 }], ['abraham', 5.2, 0, { pose: 'pleads', face: 1 }], ['abraham', 6.4, 0, { pose: 'bows' }], ['abraham', 7.4, 0, { pose: 'pleads' }],
    ['plea/few', 5.4, 0.3, { size: 0.8 }], ['plea', 8.2, 0.3, { size: 0.1, up: 0 }], ['light', 8.6, 1, { show: 0, y: -330 }], ['abraham', 8.8, 0, { pose: 'stands' }], ['world', 8.6, 0, { at: 'city-1', up: 20 }], ['world', 8.7, 2.1, { zoom: 1.6 }],
  ] },
  // Men from every part of the city, young and old, surrounded the house. The two reached out and pulled Lot in.
  { verse: '1.19.10', lasts: 10, cues: [
    ['abraham city-1', 0, 0.4, { up: 0 }], ['world', 0, 0.4, { zoom: 1 }], ['sky', 0, 0.9, 'night'], ['world', 0.4, 0.8, { night: 0.36 }], ['house-1', 0.1, 0.5, { up: 1 }], ['lot', 0.4, 0, { up: 1 }], ['house-1/door', 0.5, 0.4, { wide: 0.12 }],
    ['mob-1', 1.2, 0, { up: 1 }], ['mob-1', 1.2, 2.4, { y: 0 }], ['world', 1.6, 2.6, { shake: 2 }], ['lot', 2.4, 0.5, { z: 0.485 }], ['mob-1', 3.8, 1, { z: 0.24, size: 1.04 }], ['lot', 4, 0, { sways: 8 }],
    // The door opens behind him.
    ['angel-1', 4.6, 0, { up: 1, dx: -4, z: 0.49, face: 1, size: 0.94 }], ['lot', 5, 0.3, { dx: -4, z: 0.492, size: 0.8 }], ['lot angel-1', 5.3, 0.2, { show: 0 }], ['house-1/door', 5.3, 0.16, { wide: 1 }, 'fall'], ...thump(5.46, 6),
    ['glare', 5.8, 0, { up: 1 }], ['glare', 5.8, 0.6, { show: 1, size: 6 }, 'out'], ['glare', 6.8, 1.4, { show: 0 }], ['mob-1/fire', 6.1, 0.4, { show: 0 }], ['mob-1/front', 6.2, 0.4, { x: -14 }], ['mob-1/back', 6.2, 0.4, { x: 16 }], ['mob-1/front', 6.8, 0.5, { x: 20 }], ['mob-1/back', 6.8, 0.5, { x: -20 }], ['mob-1/front', 7.5, 0.5, { x: -18 }], ['mob-1/back', 7.5, 0.5, { x: 14 }], ['mob-1', 8, 1.6, { y: 260 }], ['world', 7, 0.8, { shake: 0 }],
  ] },
  // He lingered. They took him by the hand, and his wife, and his two daughters. «Do not look back.»
  { verse: '1.19.16', lasts: 7.6, cues: [
    ['mob-1 glare', 0, 0, { up: 0 }], ['sky', 0, 1, 'dawn'], ['world', 0, 0.8, { night: 0.1 }], ['house-1/door', 0.2, 0.4, { wide: 0.12 }], ...Object.entries(OUT).flatMap(([name, dx], i) => [[name, 0.6 + i * 0.3, 0, { up: 1, show: 1, dx: 0, z: 0.44, size: 0.82, pose: name.startsWith('angel') ? 'pulls' : 'walks', face: 1, sways: 0 }], [name, 0.6 + i * 0.3, 2.4, { dx: dx + 26, z: 0.2 + (i % 3) * 0.05, size: 1 }, 'even']]),
    ['house-1', 3, 0.6, { up: 0 }], ['angel-1', 3.6, 0, { pose: 'points' }], ['lot', 3.8, 0, { pose: 'stands' }], ['lot', 4.4, 0, { pose: 'walks' }], ['angel-1', 5.2, 0.8, { show: 0, y: -40 }], ['angel-2', 5.2, 0.8, { show: 0, y: -40 }], ['lot wife girl-1 girl-2', 5, 0, { pose: 'runs' }], ['lot', 5, 2.6, { dx: 150 }, 'even'], ['wife', 5, 2.6, { dx: 34 }, 'even'], ['girl-1', 5, 2.6, { dx: 104 }, 'even'], ['girl-2', 5, 2.6, { dx: 76 }, 'even'],
  ] },
  // Then the Lord let burning sulphur rain from heaven. Lot's wife looked back.
  { verse: '1.19.26', lasts: 10.4, cues: [
    ['city-1', 0, 0.3, { up: 1 }], ['city-1/lot', 0, 0, { show: 0 }], ['sky', 0.2, 1, 'red'], ['lot', 0, 0, { dx: -60, z: 0.2 }], ['girl-1', 0, 0, { dx: -100, z: 0.16 }], ['girl-2', 0, 0, { dx: -140, z: 0.24 }], ['wife', 0, 0, { dx: -196, z: 0.26 }], ['lot', 0, 3.4, { dx: 118 }, 'even'], ['girl-1', 0, 3.4, { dx: 78 }, 'even'], ['girl-2', 0, 3.4, { dx: 46 }, 'even'], ['wife', 0, 3, { dx: -44 }, 'even'],
    ...[-150, 60, -40, 150, -100, 20, 110, -10].flatMap((x, i) => brand(i + 1, 1.2 + i * 0.72, x)), ['city-1/fire', 1.9, 0.2, { show: 1 }], ['city-1/fire', 1.9, 2.4, { size: 1 }], ['column-1', 3, 0, { up: 1 }], ['column-1', 3, 1, { show: 1 }], ['column-1', 3, 5, { size: 1.1 }, 'out'],
    ['wife', 3, 0, { pose: 'stands' }], ['wife', 3.8, 0, { pose: 'turns' }], ['world', 3.6, 0, { at: 'wife', up: 90 }], ['world', 3.8, 1.8, { zoom: 1.3 }], ['salt', 4.8, 0, { up: 1, dx: -44, z: 0.259 }], ['salt', 4.8, 1.3, { show: 1 }], ['wife', 5.2, 0.9, { show: 0 }],
    // The others do not turn round, and do not know.
    ['lot girl-1 girl-2', 3.4, 5, { dx: 330 }, 'even'], ['world', 6.8, 1.6, { zoom: 1 }],
  ] },
  // Early in the morning Abraham looked down over the plain, and saw the smoke rise.
  { verse: '1.19.28', lasts: 6.6, cues: [
    ['salt lot girl-1 girl-2 wife', 0, 0.4, { up: 0 }], ['sky', 0.2, 1.4, 'fog'], ['city-1/fire', 0.2, 1.4, { size: 0.3, show: 0.5 }], ['city-1/houses', 0.4, 1.4, { size: 0.5 }], ['abraham', 0.6, 0, { dx: -200, z: 0.2, pose: 'stands', up: 1 }], ['abraham', 0.6, 0, { steps: 0.4 }], ['abraham', 0.6, 1.6, { dx: -30 }, 'even'], ['abraham', 2.2, 0, { steps: 0 }], ['abraham', 4.2, 0, { pose: 'sad' }], ['world', 0.4, 1, { night: 0 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('light').size *= 1 + 0.05 * swing(time, 2.4);
  of('light/rays').turn = time * 12;
  of('city-1/fire').wide = 1 + 0.06 * swing(time, 9);
  of('column-1').wide = 1 + 0.08 * swing(time, 1.3);
  of('mob-1/fire').y += 6 * swing(time, 5);
  if (beat === DOOR && since < 6) { of('mob-1/front').y += 7 * swing(time, 6.4); of('mob-1/back').y += 6 * swing(time, 5.2, 1); }
  if (beat === PLEA) of('plea').y += 3 * swing(time, 1.8);
}
