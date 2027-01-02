// Before Pilate, John 18 and Mark 15, as it is told at its stop on the walk through Holy Week (docs/claude/vandring.md).
// What goes through it is the door. He goes out to the crowd and in to the prisoner, and is afraid of both.

import { acts, row, says, swing } from '../walk-kit.js';

export const beside = { story: 'rettssaken-for-pilatus', verse: '43.18.38 41.15.14 40.27.23 42.23.22', sky: 'dawn', land: 'pavement' };
export const clears = true;

const [BROUGHT, TRUTH, TWO, SHOUT, WATER, GIVEN] = [0, 1, 2, 3, 4, 5];
const CRIES = row('cry', 5);
const AT = [[-118, -96], [-62, -150], [4, -106], [66, -156], [120, -98]];

export const cast = {
  front: { behind: true, over: 0, sharp: 0.5 }, veil: { behind: true, over: 2 }, stage: { behind: true, over: 4, sharp: 0.6 }, crowd: { over: 15, sharp: 0.8 }, basin: { over: 9, lit: true }, pour: { over: 10, lit: true }, 'chain-1': { over: 11, lit: true, sharp: 1.3 }, glow: { is: 'jesus-birth/glow', over: 5, lit: true, sharp: 0.5 },
  king: { says: '#crown', over: 18 }, other: { says: '!#crown > #rays', over: 18 }, ...Object.fromEntries(CRIES.map((name, i) => [name, i ? { like: 'cry-1', limbs: true, over: 18 } : { says: '#cross', over: 18 }])),
  pilate: acts('pontius-pilatus', 'stands walks speaks points turns=back washes=tend shows=raise waits gives', { over: 7, sharp: 1.2 }), jesus: acts('jesus', 'stands=fold walks says=stand', { over: 8, lit: true, sharp: 1.4 }), barabbas: acts('barabbas', 'stands=fold cheers wonders walks looks=back', { over: 8, sharp: 1.2 }),
  'guard-1': acts('roman', 'stands=guard+spear walks', { over: 6 }), 'guard-2': acts('roman2', 'stands=guard+spear walks', { over: 6 }), 'priest-1': acts('kaifas', 'walks stands points', { over: 9 }), 'priest-2': acts('priest2', 'walks stands points', { over: 9 }), boy: acts('servant', 'holds=hold+jar gives=give+jar', { over: 8 }),
};

/** They stand on the stage, which is this high. */
const UP = -30;

export const first = {
  front: { z: 0.9, size: 1.1 }, veil: { dx: 0, z: 0.88, size: 1.1 }, 'veil/l': { wide: 0.3 }, 'veil/r': { wide: 0.3 }, stage: { z: 0.62 }, crowd: { dx: 0, y: 56, z: 0.1, size: 0.92 }, 'crowd/arms-1': { y: 74, show: 0 }, 'crowd/arms-2': { y: 84, show: 0 }, basin: { dx: 62, y: UP, z: 0.46, show: 0 }, pour: { dx: 66, y: UP - 104, z: 0.45, show: 0, tall: 0 }, 'chain-1': { dx: -88, y: UP - 68, z: 0.42, show: 0 }, glow: { dx: 36, y: -100, z: 0.52, size: 0.3, show: 0 },
  king: { dx: -20, y: -232, z: 0.4, face: 1 }, other: { dx: -34, y: -236, z: 0.4 }, ...Object.fromEntries(CRIES.map((name, i) => [name, { dx: AT[i][0], y: AT[i][1], z: 0.08 }])), pilate: { dx: 4, y: UP, z: 0.8, pose: 'stands', show: 0, size: 0.94 }, jesus: { dx: -250, z: 0.44, pose: 'walks' }, barabbas: { dx: -250, y: UP, z: 0.46, pose: 'stands' },
  'guard-1': { dx: -290, z: 0.5, pose: 'walks' }, 'guard-2': { dx: -215, z: 0.52, pose: 'walks' }, 'priest-1': { dx: -310, z: 0.3 }, 'priest-2': { dx: -350, z: 0.24 }, boy: { dx: 250, y: UP, z: 0.5, face: -1, pose: 'holds' }, world: { far: 0 }, sky: { is: 'dawn' },
};

/** The arms of the crowd, up or down. */
const arms = (at, up = true) => [['crowd/arms-1', at, 0.1, { show: up ? 1 : 0 }], ['crowd/arms-1', at, 0.5, { y: up ? 0 : 74 }, up ? 'pop' : 'smooth'], ['crowd/arms-2', at + 0.2, 0.1, { show: up ? 1 : 0 }], ['crowd/arms-2', at + 0.2, 0.5, { y: up ? 0 : 84 }, up ? 'pop' : 'smooth']];

export const beats = [
  // It was early in the morning. They did not go in themselves, so Pilate came out to them: «What charge do you bring against this man?»
  { verse: '43.18.28-29 41.15.1 40.27.2 42.23.1-2', lasts: 11, cues: [
    ['front stage veil', 0, 0.5, { up: 1 }, 'smooth', 0.06], ['guard-1 guard-2 jesus', 0.5, 0, { up: 1 }], ['guard-2', 0.5, 2.6, { dx: 88 }, 'even'], ['jesus', 0.5, 2.6, { dx: 30 }, 'even'], ['guard-1', 0.5, 2.6, { dx: -26 }, 'even'], ['guard-1 guard-2 jesus', 2.2, 0.8, { y: UP }], ['guard-2', 3.1, 0, { pose: 'stands', face: -1 }], ['guard-1', 3.1, 0, { pose: 'stands' }], ['jesus', 3.1, 0, { pose: 'stands' }], ['priest-1 priest-2', 1.6, 0, { up: 1 }], ['priest-1', 1.6, 2, { dx: -104 }, 'even'], ['priest-2', 1.6, 2, { dx: -140 }, 'even'], ['priest-1 priest-2', 3.6, 0, { pose: 'stands' }],
    ['veil/l veil/r', 4.6, 0.4, { wide: 0.2 }], ['pilate', 4.8, 0, { up: 1 }], ['pilate', 4.8, 0.4, { show: 1 }], ['pilate', 5, 0, { pose: 'walks', face: -1 }], ['pilate', 5, 1.2, { dx: -42, z: 0.48, size: 1 }, 'even'], ['guard-1', 5, 0.8, { dx: -66, z: 0.6 }], ['pilate', 6.2, 0, { pose: 'speaks' }], ['priest-1', 7.4, 0, { pose: 'points' }], ['priest-2', 7.8, 0, { pose: 'points' }], ['pilate', 8.4, 0, { pose: 'waits' }],
  ] },
  // «Are you the king of the Jews?» «My kingdom is not of this world. I came to bear witness to the truth.» Pilate said: «What is truth?»
  { verse: '43.18.33-38', lasts: 15, cues: [
    ['priest-1 priest-2', 0.2, 0.6, { show: 0 }], ['guard-1 guard-2', 0.2, 0.6, { show: 0 }], ['veil', 0.4, 0, { z: 0.6 }], ['veil/l veil/r', 0.4, 0.9, { wide: 1 }], ['veil', 0.4, 0.9, { size: 2.6, y: 0 }], ['world', 0.4, 1.4, { night: 0.16 }], ['jesus', 0.4, 0.8, { dx: 36, z: 0.4 }], ['pilate', 1.4, 0, { pose: 'walks', face: 1 }], ['pilate', 1.4, 0.8, { dx: -34, z: 0.38 }, 'even'], ['pilate', 2.2, 0, { pose: 'speaks' }], ...says('king', 2.4, 3, 1), ['world', 0, 0, { at: 'jesus', up: 100 }], ['world', 2, 2, { zoom: 1.2 }],
    ['jesus', 5.6, 0, { pose: 'says', face: -1 }], ['glow', 5.8, 0, { up: 1, dx: 36 }], ['glow', 5.8, 1.6, { show: 0.9, size: 0.9 }], ...says('other', 6, 4, 2, 0.8), ['pilate', 7, 0, { pose: 'waits' }], ['pilate', 10.4, 0, { pose: 'speaks' }], ['pilate', 11.8, 0, { pose: 'turns' }], ['pilate', 12.6, 0, { pose: 'walks', face: -1 }], ['pilate', 12.6, 1.6, { dx: -120 }, 'even'], ['world', 12, 1.6, { zoom: 1 }], ['jesus', 12, 0, { pose: 'stands' }], ['glow', 13.4, 1.4, { show: 0 }], ['pilate', 14.2, 0.4, { show: 0 }],
  ] },
  // At the festival he used to release one prisoner for them. «Do you want me to release the king of the Jews for you?» They shouted: «Not him, but Barabbas!»
  { verse: '43.18.39-40 41.15.6-11 40.27.15-21 42.23.18-19', lasts: 12.6, cues: [
    ['veil/l veil/r', 0.2, 0.8, { wide: 0.2 }], ['veil', 0.2, 0.8, { size: 1.1 }], ['veil', 1, 0, { z: 0.88 }], ['world', 0.2, 1, { night: 0 }], ['crowd', 0.4, 0.5, { up: 1 }], ['pilate', 0.6, 0, { dx: 0, z: 0.5, pose: 'stands', face: 1 }], ['pilate', 0.6, 0.4, { show: 1 }], ['jesus', 0.6, 0.8, { dx: 78, z: 0.44 }], ['barabbas', 0.8, 0, { up: 1, dx: -220 }], ['barabbas', 0.8, 1.4, { dx: -82 }, 'even'], ['chain-1', 0.8, 0, { up: 1, dx: -220 }], ['chain-1', 0.8, 0.2, { show: 1 }], ['chain-1', 0.8, 1.4, { dx: -82 }, 'even'], ['guard-1 guard-2', 1, 0, { pose: 'stands', z: 0.6 }], ['guard-1', 1, 0, { dx: -126, face: 1 }], ['guard-2', 1, 0, { dx: 124, face: -1 }], ['guard-1 guard-2', 1, 0.5, { show: 1 }],
    ['pilate', 3, 0, { pose: 'points', face: 1 }], ['pilate', 4.2, 0, { pose: 'points', face: -1 }], ['pilate', 5.2, 0, { pose: 'stands' }], ...arms(5.4), ['crowd', 5.4, 0, { jumps: 5 }], ['crowd', 5.6, 0.8, { dx: -24 }], ['barabbas', 6.8, 0, { pose: 'wonders' }], ['chain-1', 7.6, 0.5, { y: -2 }, 'fall'], ['chain-1', 9, 0.6, { show: 0 }], ['barabbas', 7.8, 0, { pose: 'cheers' }], ['barabbas', 9.4, 0, { pose: 'walks', face: -1 }], ['barabbas', 9.4, 2.2, { dx: -250, x: -60 }, 'even'], ['barabbas', 11.6, 0, { up: 0 }], ...arms(10.4, false), ['crowd', 10.4, 0, { jumps: 0 }],
  ] },
  // «Then what shall I do with the king of the Jews?» They shouted again: «Crucify him!» «Why, what evil has he done?» But they shouted still louder.
  { verse: '41.15.12-14 40.27.22-23 42.23.20-23 43.19.14-15', lasts: 9, cues: [
    ['chain-1', 0, 0, { up: 0 }], ['crowd', 0, 0.6, { dx: 0 }], ['pilate', 0.3, 0, { pose: 'points', face: 1 }], ['pilate', 2, 0, { pose: 'stands' }], ...arms(2.2), ['crowd', 2.2, 0, { jumps: 9 }], ...CRIES.flatMap((name, i) => says(name, 2.3 + [2, 0, 3, 1, 4][i] * 0.5, 5.8 - [2, 0, 3, 1, 4][i] * 0.4, 1)), ['sky', 2.4, 3, 'storm'], ['world', 2.4, 3, { night: 0.2 }], ['world', 2.6, 0, { shake: 3 }], ['world', 2.61, 0.5, { shake: 0 }, 'ring'], ['world', 4.4, 0, { shake: 5 }], ['world', 4.41, 0.5, { shake: 0 }, 'ring'], ['pilate', 4.6, 0, { pose: 'waits' }], ['world', 6.2, 0, { shake: 7 }], ['world', 6.21, 0.6, { shake: 0 }, 'ring'],
  ] },
  // He took water and washed his hands in front of the crowd: «I am innocent of this man's blood. See to it yourselves.»
  { verse: '40.27.24', lasts: 11, cues: [
    [CRIES.join(' '), 0, 0, { up: 0 }], ...arms(0.2, false), ['crowd', 0.2, 0, { jumps: 0 }], ['boy', 0.3, 0, { up: 1 }], ['boy', 0.3, 1.4, { dx: 104 }, 'even'], ['guard-2', 0.3, 0.6, { show: 0 }], ['jesus', 0.4, 0.9, { dx: -72 }], ['basin', 0.8, 0, { up: 1 }], ['basin', 0.8, 0.5, { show: 1 }], ['pilate', 1.4, 0, { pose: 'washes', face: 1 }], ['pilate', 1.4, 0.5, { dx: 22, z: 0.44 }], ['world', 0, 0, { at: 'basin', up: 70 }], ['world', 1.2, 1.6, { zoom: 1.3 }], ['boy', 2, 0, { pose: 'gives' }], ['pour', 2.3, 0, { up: 1, show: 1 }], ['pour', 2.3, 0.3, { tall: 1 }], ['pour', 5.4, 0.3, { show: 0 }], ['boy', 5.4, 0, { pose: 'holds' }], ['world', 6, 1.6, { zoom: 1 }], ['pilate', 6.4, 0, { pose: 'shows' }], ['pilate', 8.4, 0, { pose: 'turns' }], ['jesus', 7, 0, { face: 1 }], ['basin boy', 9.4, 0.8, { show: 0 }],
  ] },
  // So he released Barabbas to them, and handed Jesus over to be crucified.
  { verse: '41.15.15 40.27.26 42.23.24-25 43.19.16', lasts: 10.4, cues: [
    ['basin boy pour', 0.2, 0, { up: 0 }], ['sky', 0.2, 2, 'morning'], ['world', 0.2, 2, { night: 0 }], ['crowd', 0.2, 0.8, { y: 190 }], ['pilate', 0.6, 0, { pose: 'walks', face: 1 }], ['pilate', 0.6, 1.4, { dx: 4, z: 0.8, size: 0.94 }, 'even'], ['pilate', 2, 0.3, { show: 0 }], ['veil/l veil/r', 2.2, 0.5, { wide: 1 }], ['crowd', 1.2, 0, { up: 0 }], ['guard-1', 0.8, 0, { pose: 'walks', face: 1 }], ['guard-1', 0.8, 0.8, { dx: -108, z: 0.5 }, 'even'], ['guard-2', 0.8, 0, { dx: 250, face: -1, pose: 'walks', z: 0.4 }], ['guard-2', 0.8, 0.2, { show: 1 }], ['guard-2', 0.8, 1.4, { dx: -20 }, 'even'],
    ['barabbas', 1.4, 0, { up: 1, dx: -240, x: 0, y: 0, z: 0.2, face: 1, pose: 'walks' }], ['barabbas', 1.4, 1.6, { dx: -110 }, 'even'], ['barabbas', 3, 0, { pose: 'wonders' }], ['guard-2', 2.2, 0, { face: 1 }], ['jesus', 2.6, 0, { pose: 'stands', face: 1 }], ['jesus', 2.6, 4.4, { dx: 150, y: 0, z: 0.4 }, 'even'], ['guard-2', 2.6, 4.2, { dx: 206, y: 0 }, 'even'], ['guard-1', 2.8, 4.4, { dx: 104, y: 0 }, 'even'], ['jesus', 5, 0, { face: -1 }], ['jesus', 6.2, 0, { face: 1 }], ['guard-1 guard-2 jesus', 7, 1.6, { dx: 300 }, 'even'], ['barabbas', 6.4, 0, { pose: 'looks' }], ['barabbas', 9, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  for (const name of ['veil/l', 'veil/r']) of(name).wide *= 1 + 0.015 * swing(time, 1.3, name === 'veil/l' ? 0 : 1.6);
  if (beat === BROUGHT) for (const [i, name] of ['priest-1', 'priest-2'].entries()) of(name).turn += since > 7.4 ? 1.4 * swing(time, 3, i) : 0;
  if (beat === TRUTH) of('glow').size *= 1 + 0.04 * swing(time, 2);
  if (beat === TWO || beat === SHOUT) { of('crowd/arms-1').x += 4 * swing(time, 6); of('crowd/arms-2').x += 4 * swing(time, 5.3, 1); }
  if (beat === WATER) { of('pour').wide = 1 + 0.2 * swing(time, 14); of('basin/ring').size = 0.6 + ((time * 0.7) % 1) * 0.9; of('basin/ring').show = since > 2.3 && since < 6 ? 1 - ((time * 0.7) % 1) : 0; }
  if (beat === GIVEN && since > 2.6 && since < 8.6) of('jesus').y -= 2.4 * Math.abs(swing(time, 5));
}
