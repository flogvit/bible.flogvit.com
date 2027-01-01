// The sheet from heaven, Acts 10, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a cloth. It comes down three times, and three men knock. In the end it lies on a table where all of them eat.
import { thump } from '../walk-kit.js';

const [HUNGRY, SHEET, AGAIN, KNOCK, TOGETHER] = [0, 1, 2, 3, 4];
/** The house in Joppa, and how high its roof is. */
const HOUSE = { dx: 0, z: 0.46 };
const ROOF = -200;
const LANDS = { dx: 54, y: ROOF - 4 };
const HIGH = -760;
const BEASTS = ['camel', 'bird', 'snake', 'pig', 'crab', 'lizard'].map((name) => `sheet/${name}`);
const MEN = { soldier: ['roman', 74, 0.34], 'sent-1': ['servant', 112, 0.4], 'sent-2': ['servant2', 146, 0.3] };
const SENT = Object.keys(MEN);
/** Those Cornelius had called together. */
const HIS = { 'guest-1': ['greekwoman', -128, 0.4], 'guest-2': ['roman2', -92, 0.52], 'guest-3': ['greek', 96, 0.52], 'guest-4': ['woman6', 134, 0.4] };
const GUESTS = Object.keys(HIS);

export const cast = {
  house: { behind: true, over: 0 }, 'smell-1': { over: 2 }, 'smell-2': { like: 'smell-1', over: 2 }, peter: { is: { stands: 'peter.stand', kneels: 'peter.kneel', hungry: 'peter.sad', sits: 'peter.sit', refuses: 'peter.guard', dizzy: 'peter.sitsad', points: 'peter.point', welcomes: 'peter.talk', lifts: 'peter.give', tells: 'peter.preach', eats: 'peter.sittalk' }, over: 6, sharp: 1.2, shadow: 0 }, sheet: { over: 8, lit: 'cords', sharp: 1.2 }, glow: { is: 'jesus-birth/glow', behind: true, over: 1, lit: true, sharp: 0.5 },
  ...Object.fromEntries(SENT.map((name) => { const [look] = MEN[name]; return [name, { is: { walks: `${look}.walk`, knocks: `${look}.reach`, stands: `${look}.stand` }, over: 7, shadow: 26 }]; })), 'knock-1': { is: 'peter-prison-escape/knock-1', over: 12, lit: true }, 'knock-2': { like: 'knock-1', over: 12, lit: true }, 'knock-3': { like: 'knock-1', over: 12, lit: true },
  hall: { is: 'zacchaeus/house', behind: true, over: 0 }, cornelius: { is: { bows: 'kornelius.bow', kneels: 'kornelius.kneel', stands: 'kornelius.stand', cheers: 'kornelius.raise', sits: 'kornelius.sit' }, over: 5, shadow: 28 }, ...Object.fromEntries(GUESTS.map((name) => { const [look] = HIS[name]; return [name, { is: { stands: `${look}.stand`, cheers: `${look}.raise`, sits: `${look}.sit` }, over: 4, shadow: 26 }]; })), table: { is: 'last-supper/table', over: 9 },
};

export const first = {
  house: { ...HOUSE }, 'smell-1': { dx: -72, y: -110, z: 0.45, show: 0 }, 'smell-2': { dx: -60, y: -110, z: 0.45, face: -1, show: 0 }, peter: { dx: -74, y: ROOF, z: 0.45, pose: 'stands' }, sheet: { dx: LANDS.dx, y: HIGH, z: 0.44 }, glow: { dx: 50, y: -520, z: 0.5, size: 0.4, show: 0 }, ...Object.fromEntries(SENT.map((name) => [name, { dx: MEN[name][1] + 200, z: MEN[name][2], face: -1, pose: 'walks' }])), ...Object.fromEntries([1, 2, 3].map((n) => [`knock-${n}`, { dx: 44 + n * 4, y: -60 - n * 16, z: 0.33, show: 0 }])),
  hall: { dx: 0, z: 0.72 }, cornelius: { dx: 46, z: 0.34, face: -1, pose: 'stands' }, ...Object.fromEntries(GUESTS.map((name) => [name, { dx: HIS[name][1], z: HIS[name][2], face: HIS[name][1] > 0 ? -1 : 1 }])), table: { dx: 0, z: 0.2, size: 1, show: 0 }, world: { far: 0 }, sky: { is: 'day' },
};

/** The sheet comes down to the roof, stays, and goes up again. */
const falls = (at, over, stays, up) => [['sheet', at, 0, { up: 1 }], ['sheet', at, over, { y: LANDS.y }], ['glow', at, 0, { up: 1 }], ['glow', at, over, { show: 0.8, size: 1 }], ['sheet', at + over + stays, up, { y: HIGH }], ['glow', at + over + stays, up, { show: 0.2, size: 0.5 }]];

export const beats = [
  // Peter went up on the roof to pray. He grew hungry and wanted to eat. While they were making the food ready, he fell into a trance.
  { verse: '44.10.9-10', lasts: 11, cues: [
    ['sky', 0, 0.8, 'noon'], ['house', 0, 0.5, { up: 1 }], ['peter', 0.4, 0.4, { up: 1 }], ['peter', 1.4, 0, { pose: 'kneels' }], ...[3, 5.4, 7.6].flatMap((at) => [['smell-1', at, 0, { up: 1, y: -110, show: 0 }], ['smell-1', at, 0.6, { show: 0.8 }], ['smell-1', at, 2, { y: -200 }, 'even'], ['smell-1', at + 1.5, 0.5, { show: 0 }], ['smell-2', at + 0.6, 0, { up: 1, y: -110, show: 0 }], ['smell-2', at + 0.6, 0.6, { show: 0.8 }], ['smell-2', at + 0.6, 1.7, { y: -190 }, 'even'], ['smell-2', at + 1.9, 0.4, { show: 0 }]]), ['peter', 4.4, 0, { pose: 'hungry' }], ['peter', 7.8, 0, { pose: 'dizzy' }], ['world', 8, 2, { night: 0.12 }],
  ] },
  // He saw heaven open, and something like a great sheet let down by its four corners. In it were all kinds of animals. «Get up, Peter! Kill and eat!» «By no means, Lord!»
  { verse: '44.10.11-14', lasts: 14.4, cues: [
    ...falls(0.6, 3.4, 7, 1.8), ['smell-1 smell-2', 0.5, 0, { up: 0 }], ['peter', 2.6, 0, { pose: 'stands', face: 1 }], ...BEASTS.map((name, i) => [name, 4.2 + i * 0.35, 0.16, { y: -9 }, 'out']), ...BEASTS.map((name, i) => [name, 4.4 + i * 0.35, 0.2, { y: 0 }, 'fall']), ['peter', 7, 0, { pose: 'refuses', face: -1 }], ['peter', 7, 0.4, { dx: -96 }], ...[8, 8.8, 9.6].flatMap((at, i) => [[BEASTS[i * 2], at, 0.16, { y: -9 }, 'out'], [BEASTS[i * 2], at + 0.18, 0.2, { y: 0 }, 'fall']]), ['peter', 11.8, 0, { pose: 'stands', face: 1 }], ['peter', 11.8, 0.5, { dx: -74 }],
  ] },
  // The voice spoke a second time: «What God has made clean, you must not call unclean.» This happened three times.
  { verse: '44.10.15-16', lasts: 11, cues: [
    ...falls(0.2, 1.4, 1.6, 1.1), ['peter', 1.6, 0, { pose: 'refuses', face: -1 }], ['peter', 3, 0, { pose: 'stands', face: 1 }], ...falls(4.6, 1.4, 2, 1.4), ['peter', 7, 0, { pose: 'points' }], ['peter', 8.4, 0, { pose: 'stands' }], ['world', 9, 1, { night: 0 }], ['glow', 9.4, 0.8, { show: 0 }], ['peter', 9.8, 0, { pose: 'sits' }],
  ] },
  // While Peter was wondering what it meant, the men Cornelius had sent stood at the gate. «Three men are looking for you. Go with them without doubting.»
  { verse: '44.10.17-20', lasts: 14.6, cues: [
    ['sheet glow', 0, 0, { up: 0 }], [SENT.join(' '), 0.2, 0, { up: 1, steps: 1 }], ...SENT.map((name) => [name, 0.2, 2.2, { dx: MEN[name][1] }, 'even']), [SENT.join(' '), 2.4, 0, { steps: 0, pose: 'stands' }], ['soldier', 2.8, 0, { pose: 'knocks' }], ...[1, 2, 3].flatMap((n) => [[`knock-${n}`, 2.6 + n * 0.6, 0, { up: 1, show: 1 }], [`knock-${n}`, 2.7 + n * 0.6, 1.2, { show: 0, size: 1.4 }], ...thump(2.6 + n * 0.6, 1.5)]), ['peter', 4.8, 0, { pose: 'stands', face: 1 }], ['peter', 6.2, 0.4, { show: 0 }], ['soldier', 5.6, 0, { pose: 'stands' }], ['house/door', 7.2, 0.6, { wide: 0.12 }], ['peter', 7.3, 0, { dx: 32, y: 2, z: 0.455, face: 1, pose: 'stands' }], ['peter', 7.4, 0.3, { show: 1 }], ['peter', 8.4, 0, { pose: 'refuses', face: -1 }], ['peter', 10.4, 0, { pose: 'stands', face: 1 }], ['peter', 11.4, 0, { pose: 'welcomes' }], ['peter', 11.4, 0.5, { dx: 14, z: 0.42 }], [SENT.join(' '), 12.6, 0, { pose: 'walks' }], ['soldier', 12.6, 1.2, { dx: 38, z: 0.452, show: 0 }], ['sent-1', 12.9, 1.2, { dx: 40, z: 0.452, show: 0 }], ['sent-2', 13.1, 1.2, { dx: 44, z: 0.452, show: 0 }],
  ] },
  // «God shows no favourites, but welcomes those of every nation who fear him.» While Peter was speaking, the Holy Spirit came on all who heard the word.
  { verse: '44.10.34-35', lasts: 19, cues: [
    [`house ${SENT.join(' ')} knock-1 knock-2 knock-3`, 0, 0.3, { up: 0 }], ['hall', 0, 0.4, { up: 1 }], ['sky', 0, 0.8, 'gold'], ['peter', 0, 0, { show: 1, dx: -40, y: 0, z: 0.36, face: 1, pose: 'stands' }], [`cornelius ${GUESTS.join(' ')}`, 0.2, 0.4, { up: 1 }, 'smooth', 0.06], ['cornelius', 1.2, 0, { pose: 'bows' }], ['peter', 2.4, 0, { pose: 'lifts' }], ['peter', 2.4, 0.5, { dx: -24 }], ['cornelius', 3.2, 0, { pose: 'kneels' }], ['cornelius', 4, 0, { pose: 'stands' }], ['peter', 5, 0, { pose: 'tells' }], ['peter', 5, 0.6, { dx: 0, z: 0.4 }], ['cornelius', 5, 0.6, { dx: 62, z: 0.34 }],
    ['glow', 7, 0, { up: 1, dx: 0, y: -330, z: 0.6, size: 0.4, show: 0 }], ['glow', 7, 1.6, { show: 1, size: 1.4, y: -170 }], [`cornelius ${GUESTS.join(' ')}`, 7.8, 0, { pose: 'cheers' }, 'smooth', 0.14], ['peter', 9, 0, { pose: 'stands' }], ['table', 11, 0, { up: 1 }], ['table', 11, 0.4, { show: 1 }], ['sheet', 11.4, 0, { up: 1, dx: 0, y: -640, z: 0.19, size: 0.92 }], [BEASTS.join(' '), 11.4, 0, { show: 0 }], ['sheet', 11.4, 1.8, { y: -22, size: 0.52, wide: 1.9 }], ['sheet/cords', 12.8, 0.5, { show: 0 }], ['sheet/rear', 12.8, 0.4, { show: 0 }], ['sheet', 13.2, 0.6, { show: 0 }], [`cornelius ${GUESTS.join(' ')} peter`, 13.6, 0, { pose: 'sits' }, 'smooth', 0.12], ['cornelius', 13.6, 0.5, { dx: 60, z: 0.38 }], ['peter', 14.4, 0, { pose: 'eats' }], ['glow', 14, 1.4, { show: 0.6 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === SHEET || beat === AGAIN) { of('sheet').turn += 1.6 * swing(time, 1.3); for (const [i, name] of BEASTS.entries()) of(name).turn += 4 * swing(time, 2.2, i * 1.3); }
  if (beat === HUNGRY) { of('smell-1').x += 5 * swing(time, 2.4); of('smell-2').x += 5 * swing(time, 2.1, 1); }
  if (beat === TOGETHER) of('glow').size *= 1 + 0.04 * swing(time, 1.6);
  if (beat === KNOCK) of('peter').turn += 0.5 * swing(time, 1);
}
