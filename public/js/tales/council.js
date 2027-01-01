// Before the high priest, Mark 14, as it is told at its stop on the walk through Holy Week (docs/claude/vandring.md).
// What goes through it is what is said of him. None of it is the same, he says nothing, and then he says one thing.

import { acts, comes, each, leaves, row, says, swing } from '../walk-kit.js';

export const beside = { story: 'jesus-for-radet', verse: '41.14.62 40.26.64 42.22.69', sky: 'deep', land: 'yard' };
export const clears = true;

const [SAY, ASK, HE_IS, TORN, DARK] = [0, 1, 2, 3, 4];
/** The council, where each of them sits. */
const THEM = { 'elder-1': ['old3', -128, 0.58, 1], 'elder-2': ['priest3', -84, 0.7, 1], 'elder-3': ['scribe', 84, 0.7, -1], 'elder-4': ['priest2', 128, 0.58, -1], 'elder-5': ['pharisee2', 40, 0.78, -1] };
const ALL = Object.keys(THEM);
const LAMPS = row('lamp', 3);

export const cast = {
  chamber: { behind: true, over: 0, lit: 'fire', sharp: 0.5 }, 'lamp-1': { over: 2, lit: 'flame' }, 'lamp-2': { like: 'lamp-1', limbs: true, over: 2, lit: 'flame' }, 'lamp-3': { like: 'lamp-1', limbs: true, over: 2, lit: 'flame' }, heavens: { behind: true, over: 3, lit: true, sharp: 0.45 }, seated: { is: 'jesus.throne', limbs: false, over: 9, lit: true }, rip: { over: 9, lit: true, sharp: 1.3 }, band: { over: 12, lit: true, sharp: 1.4 },
  'word-1': { says: '!#temple', over: 17 }, 'word-2': { says: '#stones > #temple', over: 17 }, 'word-3': { says: '#swords', over: 17 }, jesus: acts('jesus', 'stands=fold says=stand', { over: 8, lit: true, sharp: 1.4 }), priest: acts('kaifas', 'sits=chair stands points tears=heart raises=raise', { over: 6, sharp: 1.2 }),
  'witness-1': acts('man6', 'walks points stands', { over: 7 }), 'witness-2': acts('man9', 'walks points stands', { over: 7 }), 'guard-1': acts('man2', 'stands strikes reaches', { over: 7 }), 'guard-2': acts('soldier2', 'stands strikes reaches', { over: 9 }),
  ...Object.fromEntries(ALL.map((name) => [name, acts(THEM[name][0], 'sits=chair stands points', { over: 4 })])),
};

export const first = {
  chamber: { z: 0.9, size: 1.16 }, ...each(LAMPS, (i) => ({ dx: [-104, 104, 4][i], z: 0.84, size: 0.96 })), heavens: { dx: 0, y: -360, z: 0.74, size: 0.3, show: 0 }, seated: { dx: -34, y: -348, z: 0.72, size: 0.9, show: 0 }, rip: { dx: 30, y: -116, z: 0.34, size: 1, show: 0, tall: 0.1 }, band: { dx: -24, y: -133, z: 0.27, show: 0 }, 'word-1': { dx: -112, y: -190, z: 0.22 }, 'word-2': { dx: 12, y: -214, z: 0.2, face: 1 }, 'word-3': { dx: -96, y: -240, z: 0.22 },
  jesus: { dx: -24, z: 0.3, pose: 'stands' }, priest: { dx: 2, z: 0.64, pose: 'sits' }, 'witness-1': { dx: -260, z: 0.24 }, 'witness-2': { dx: 260, z: 0.22, face: -1 }, 'guard-1': { dx: -74, z: 0.4, show: 0 }, 'guard-2': { dx: 42, z: 0.2, face: -1, show: 0 }, ...Object.fromEntries(ALL.map((name) => [name, { dx: THEM[name][1], z: THEM[name][2], face: THEM[name][3], pose: 'sits' }])), world: { far: 0 }, sky: { is: 'deep' },
};

export const beats = [
  // Many gave false evidence against him, but what they said did not agree.
  { verse: '41.14.56-59 40.26.59-61', lasts: 13.4, cues: [
    ['chamber', 0, 0.5, { up: 1 }], [LAMPS.join(' '), 0.2, 0.4, { up: 1 }, 'pop', 0.08], [`priest ${ALL.join(' ')}`, 0.3, 0.4, { up: 1 }, 'smooth', 0.06], ['jesus', 0.4, 0.4, { up: 1 }], ...comes('witness-1', 1, 1.4, -112, 'points'), ['word-1', 2.4, 0, { face: 1 }], ...says('word-1', 2.5, 3.6, 1), ['elder-2', 3.4, 0, { pose: 'points' }], ...comes('witness-2', 4, 1.4, 112, 'points', 1), ...says('word-2', 5.6, 4, 2, 0.5), ['elder-3', 6.6, 0, { pose: 'points' }], ['elder-2', 7, 0, { pose: 'sits' }], ['witness-1', 7.2, 0, { pose: 'stands' }], ['witness-1', 7.8, 0, { pose: 'points' }], ...says('word-3', 7.9, 3, 1), ['elder-3', 9.4, 0, { pose: 'sits' }], ['elder-4', 9, 0, { pose: 'points' }], ['witness-2', 10, 0, { pose: 'stands' }], ['elder-4', 11, 0, { pose: 'sits' }],
    ...leaves('witness-1', 11.2, 1.6, -1), ...leaves('witness-2', 11.4, 1.6, 1),
  ] },
  // Then the high priest stood up. «Have you no answer?» But he kept silent. «Are you the Messiah, the Son of the Blessed One?»
  { verse: '41.14.60-61 40.26.62-63', lasts: 9.6, cues: [
    ['priest', 0.6, 0, { pose: 'stands' }], ['priest', 1.2, 1.6, { dx: 34, z: 0.36 }], ['priest', 2.8, 0, { pose: 'points', face: -1 }], ['world', 0, 0, { at: 'jesus', up: 100 }], ['world', 2, 2.4, { zoom: 1.26 }], ['priest', 4.4, 0, { pose: 'stands' }], ['world', 4.4, 1.4, { night: 0.2 }], ['priest', 7.2, 0, { pose: 'points' }], ['priest', 7.2, 0.5, { dx: 24 }],
  ] },
  // Jesus said: «I am. And you will see the Son of Man seated at the right hand of the Power, and coming with the clouds of heaven.»
  { verse: '41.14.62 40.26.64 42.22.69-70', lasts: 11, cues: [
    ['jesus', 0.5, 0, { pose: 'says' }], ['priest', 1.2, 0, { pose: 'stands' }], ['priest', 1.2, 0.6, { dx: 46 }], ['world', 0.6, 2, { zoom: 1 }], ['heavens', 1.2, 0, { up: 1 }], ['heavens', 1.2, 2, { show: 1, size: 0.92 }, 'out'], ['world', 1.2, 1.6, { night: 0.44 }], ['seated', 2.6, 0, { up: 1 }], ['seated', 2.6, 1.4, { show: 1 }], ['heavens', 4.6, 4, { y: -330, size: 1.04 }], ['seated', 4.6, 4, { y: -312, size: 1.04 }], [ALL.join(' '), 3, 0, { pose: 'stands' }, 'smooth', 0.2], ['heavens seated', 9.4, 0.9, { show: 0 }], ['world', 9.4, 1, { night: 0.1 }],
  ] },
  // The high priest tore his robes. «Why do we still need witnesses?» They all condemned him.
  { verse: '41.14.63-64 40.26.65-66 42.22.71', lasts: 7.6, cues: [
    ['heavens seated', 0, 0, { up: 0 }], ['priest', 0.3, 0, { pose: 'tears' }], ['priest', 0.3, 0.3, { dx: 34, z: 0.35 }], ['rip', 0.8, 0, { up: 1, show: 1, dx: 34 }], ['rip', 0.8, 0.35, { tall: 1 }, 'out'], ['world', 0.9, 0, { shake: 4 }], ['world', 0.91, 0.5, { shake: 0 }, 'ring'], ['priest', 2, 0, { pose: 'points' }], ['rip', 2, 0.2, { dx: 32 }], [ALL.join(' '), 2.4, 0, { pose: 'points' }, 'smooth', 0.28], ['jesus', 3, 0, { pose: 'stands' }],
  ] },
  // Some began to spit at him, blindfold him and hit him. «Prophesy!» they said.
  { verse: '41.14.65 40.26.67-68 42.22.63-65', lasts: 12.4, cues: [
    ['priest', 0.3, 0, { pose: 'stands', face: 1 }], ['rip', 0.3, 0.3, { show: 0 }], ['priest', 0.5, 1.6, { dx: 150, z: 0.6, show: 0 }], ['lamp-1/flame', 0.8, 0.4, { show: 0 }], ['lamp-2/flame', 1.5, 0.4, { show: 0 }], ['lamp-3/flame', 2.2, 0.4, { show: 0 }], ['world', 0.8, 2, { night: 0.62 }], ['guard-1 guard-2', 1.6, 0, { up: 1 }], ['guard-1 guard-2', 1.6, 0.5, { show: 1 }], ['guard-1', 2.4, 0, { pose: 'reaches' }], ['band', 2.8, 0, { up: 1 }], ['band', 2.8, 0.4, { show: 1 }], ['guard-2', 3.8, 0, { pose: 'strikes' }], ['guard-1', 4.6, 0, { pose: 'strikes' }], ['world', 4, 0.2, { night: 0.86 }], ['world', 5.6, 0.6, { night: 0.6 }], [ALL.join(' '), 3.6, 0.8, { show: 0 }, 'smooth', 0.1],
    ['guard-1 guard-2', 6, 0, { pose: 'stands' }], ['guard-1 guard-2', 6.6, 0.8, { show: 0 }], ['world', 7.6, 3, { zoom: 1.3 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  for (const [i, name] of LAMPS.entries()) { of(`${name}/flame`).tall *= 1 + 0.08 * swing(time, 6, i * 2); of(`${name}/flame`).wide *= 1 + 0.05 * swing(time, 8, i); }
  of('chamber/fire').show *= 0.86 + 0.14 * swing(time, 4);
  if (beat === HE_IS) { of('heavens/clouds').y += 5 * swing(time, 0.8); of('heavens/power').size = 1 + 0.06 * swing(time, 1.6); }
  if (beat === SAY) for (const [i, name] of ALL.entries()) of(name).turn += 0.8 * swing(time, 1.7, i * 1.3);
  if (beat === ASK || beat === DARK) of('jesus').turn += 0.3 * swing(time, 1.2);
  if (beat === TORN) of('rip').turn = 1.6 * swing(time, 3);
}
