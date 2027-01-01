// «Who will roll the stone away?», Mark 16, as it is told at its stop on the walk through Holy Week (docs/claude/vandring.md).
// What goes through it is three jars. They are carried to one who is dead, and at the end they stand in the sun where nobody needs them.

import { acts, goes, puff, says, swing } from '../walk-kit.js';

export const beside = { story: 'jesu-oppstandelse', verse: '41.16.6 40.28.6 42.24.5-6', sky: 'dawn', land: 'garden' };
export const clears = true;

const [WHO, ROLLED, UP, RISEN] = [0, 1, 2, 3];
/** The three, each with her jar: who, where they walk, and where they stand in the tomb. */
const THREE = { magdalene: ['maria-magdalena', -14, 0.3, -96, 0.3], mother: ['woman3', -62, 0.4, -140, 0.42], salome: ['salome-sebedeus-kone', -96, 0.24, -58, 0.44] };
const NAMES = Object.keys(THREE);
const all = NAMES.join(' ');

export const cast = {
  rock: { is: 'jesus-burial/rock', behind: true, over: 0, sharp: 0.7 }, garden: { is: 'jesus-burial/garden', behind: true, over: 1, sharp: 0.5 }, 'olive-1': { is: 'jesus-burial/olive-1', behind: true, over: 2 }, 'cypress-1': { is: 'jesus-burial/cypress-1', behind: true, over: 1 }, stone: { is: 'jesus-burial/stone', over: 3 }, 'dust-1': { is: 'david-goliath/dust-1', over: 12 }, 'dust-2': { is: 'david-goliath/dust-2', over: 12 },
  inside: { behind: true, over: 5, sharp: 0.45, lit: 'day' }, linen: { is: 'resurrection/linen', over: 4, lit: true }, bolt: { over: 2, lit: true, sharp: 0.4 }, jars: { over: 6, sharp: 1.3 }, glow: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 }, asks: { says: '#tombclosed', over: 17 }, goes: { says: '#hills', over: 17 },
  angel: acts('angel', 'reaches sits=sit blesses', { over: 5, lit: true, sharp: 1.2 }), youth: { is: { sits: 'young2:linen/linen.sit', points: 'young2:linen/linen.point', speaks: 'young2:linen/linen.talk' }, over: 6, lit: true }, 'guard-1': acts('soldier', 'stands=guard+spear shields lies', { over: 6 }), 'guard-2': acts('soldier2', 'stands=guard+spear shields lies', { over: 6 }),
  ...Object.fromEntries(NAMES.map((name) => [name, acts(THREE[name][0], 'walks=carry+jar holds=hold+jar lifts=raise stands wonders shields runs', { over: 8, sharp: 1.2 })])),
};

export const first = {
  rock: { dx: 0, z: 0.9 }, garden: { z: 0.62 }, 'olive-1': { x: -170, z: 0.56, size: 1.3 }, 'cypress-1': { x: 218, z: 0.72, size: 1.1 }, stone: { dx: 92, z: 0.78, size: 1 }, inside: { z: 0.86 }, 'inside/day': { show: 0 }, linen: { dx: 36, y: -62, z: 0.56, show: 0 }, bolt: { dx: 78, y: 0, z: 0.8, show: 0 }, jars: { dx: -50, z: 0.16, show: 0 }, glow: { dx: 96, y: -140, z: 0.84, size: 0.2, show: 0 },
  asks: { dx: -6, y: -192, z: 0.28, face: 1 }, goes: { dx: 20, y: -196, z: 0.4, face: 1 }, angel: { dx: 84, y: -460, z: 0.7, show: 0, face: -1 }, youth: { dx: 104, y: -46, z: 0.6, face: -1, show: 0, pose: 'sits' }, 'guard-1': { dx: 32, z: 0.62 }, 'guard-2': { dx: 138, z: 0.58, face: -1 }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: THREE[name][1] - 250, z: THREE[name][2], pose: 'walks' }])), world: { far: 0 }, sky: { is: 'deep' },
};

export const beats = [
  // Very early, on the first day of the week, they came with spices. They said to each other: «Who will roll the stone away for us?»
  { verse: '41.16.1-3 40.28.1 42.24.1', lasts: 11.4, cues: [
    ['garden olive-1', 0, 0.5, { up: 1 }], ['world', 0, 0.5, { night: 0.16 }], ...NAMES.flatMap((name, i) => [[name, 0.5 + i * 0.2, 0, { up: 1 }], ...goes(name, 0.5 + i * 0.2, 3, { dx: THREE[name][1] }, 'holds')]), ['sky', 1, 8, 'dawn'], ['magdalene', 4, 0, { face: -1 }], ...says('asks', 4.4, 4.4, 1), ['salome', 6, 0, { pose: 'stands' }], ['mother', 6.6, 0, { pose: 'stands' }], ['salome', 7.4, 0, { pose: 'holds' }], ['mother', 7.8, 0, { pose: 'holds' }], ['magdalene', 8.8, 0, { face: 1 }], [all, 9.4, 0, { pose: 'walks' }, 'smooth', 0.1], [all, 9.4, 2, { dx: 250 }, 'even', 0.1],
  ] },
  // There was a great earthquake. An angel of the Lord came down from heaven, rolled the stone away and sat on it. The guards shook with fear, and became like dead men.
  { verse: '40.28.2-4', lasts: 12.4, cues: [
    [all, 0, 0, { up: 0 }], ['garden olive-1', 0, 0.3, { up: 0 }], ['rock cypress-1', 0.1, 0.5, { up: 1 }], ['garden', 0.35, 0.3, { up: 1 }], ['stone', 0.2, 0.4, { up: 1 }], ['guard-1 guard-2', 0.4, 0.4, { up: 1 }, 'smooth', 0.1], ...[2.2, 2.8, 3.4].flatMap((at, i) => [['world', at, 0, { shake: 4 + i * 2 }], ['world', at + 0.01, 0.55, { shake: 0 }, 'ring']]), ['guard-1 guard-2', 2.8, 0, { pose: 'shields' }], ['bolt', 4, 0, { up: 1, show: 1 }], ['bolt', 4.2, 1, { show: 0 }], ['glow', 4, 0, { up: 1 }], ['glow', 4, 1.2, { show: 1, size: 1.1 }, 'out'], ['angel', 4, 0, { up: 1, show: 1, pose: 'blesses' }], ['angel', 4, 1.6, { y: 0 }, 'out'],
    ['angel', 5.8, 0, { pose: 'reaches', face: -1 }], ['stone', 6.1, 2, { dx: -16 }, 'even'], ['stone/stone', 6.1, 2, { turn: -100 }, 'even'], ['angel', 6.1, 2, { dx: 24 }, 'even'], ...puff(1, 6.6, 50, 0.7, 1.2), ...puff(2, 7.4, 0, 0.7, 1.2), ['guard-1', 6.2, 0, { pose: 'lies' }], ['guard-2', 6.6, 0, { pose: 'lies' }], ['guard-1', 6.2, 0.4, { dx: 96, z: 0.5 }], ['guard-2', 6.6, 0.4, { dx: 84, z: 0.34 }], ['angel', 8.4, 0, { pose: 'sits', face: 1 }], ['angel', 8.4, 0.9, { dx: -14, y: -122, z: 0.72 }, 'out'], ['glow', 7, 1.6, { dx: 0 }],
  ] },
  // When they looked up, they saw that the stone had been rolled away. It was very large. They went into the tomb.
  { verse: '41.16.4-5 42.24.2-4', lasts: 11, cues: [
    ['angel', 0, 0.8, { show: 0 }], ['glow', 0, 0.8, { show: 0.3, dx: 96 }], ['guard-1 guard-2', 0, 0.8, { show: 0 }], ['sky', 0.2, 3, 'sunrise'], ['world', 0.2, 2, { night: 0 }], ...NAMES.flatMap((name, i) => [[name, 0.6 + i * 0.2, 0, { up: 1, dx: -240, pose: 'walks', face: 1 }], ...goes(name, 0.6 + i * 0.2, 1.8, { dx: THREE[name][1] - 60 }, 'holds')]), ['salome', 3, 0, { pose: 'wonders' }], ['mother', 3.3, 0, { pose: 'wonders' }], ['magdalene', 3.6, 0, { pose: 'walks' }], [all, 4.4, 0, { pose: 'walks' }, 'smooth', 0.2], ['magdalene', 3.8, 2, { dx: 70, z: 0.72, size: 0.94 }, 'even'], ['mother', 4.6, 1.8, { dx: 58, z: 0.74, size: 0.94 }, 'even'], ['salome', 4.8, 1.8, { dx: 66, z: 0.73, size: 0.94 }, 'even'], ['magdalene', 5.8, 0.4, { show: 0 }], ['mother', 6.3, 0.4, { show: 0 }], ['salome', 6.6, 0.4, { show: 0 }],
    ['inside', 7.1, 0.5, { up: 1 }], ['linen', 7.2, 0, { up: 1, show: 1 }], ['world', 7.1, 0.6, { night: 0.3 }], ['rock garden cypress-1 stone glow', 7.7, 0, { up: 0 }], ...NAMES.map((name) => [name, 7.4, 0, { dx: THREE[name][3], z: THREE[name][4], size: 1, pose: 'holds' }]), [all, 7.8, 0.5, { show: 1 }, 'smooth', 0.15], ['youth', 8.6, 0, { up: 1 }], ['youth', 8.6, 1, { show: 1 }], [all, 9.6, 0, { pose: 'shields' }, 'smooth', 0.15],
  ] },
  // «Do not be afraid. You are looking for Jesus of Nazareth, who was crucified. He has risen, he is not here. See, there is the place where they laid him.»
  { verse: '41.16.6-7 40.28.5-7 42.24.5-7', lasts: 12.6, cues: [
    ['youth', 0.5, 0, { pose: 'speaks' }], ['world', 0.6, 2, { night: 0.1 }], ['glow', 0.6, 0, { up: 1, dx: 104, y: -140, z: 0.64, size: 0.5 }], ['glow', 0.6, 1.4, { show: 0.8 }], [all, 2, 0, { pose: 'holds' }, 'smooth', 0.2], ['youth', 3, 0, { pose: 'points' }], ['world', 0, 0, { at: 'linen', up: 40 }], ['world', 3.2, 1.6, { zoom: 1.3 }], ['inside/day', 4.4, 2.6, { show: 1 }], ['magdalene', 5.4, 0, { pose: 'wonders' }], ['salome', 6, 0, { pose: 'wonders' }], ['mother', 6.5, 0, { pose: 'lifts' }], ['world', 7, 1.4, { zoom: 1 }], ['youth', 7.6, 0, { pose: 'speaks' }], ['goes', 7.8, 0, { dx: 82, y: -240, z: 0.5 }], ...says('goes', 7.9, 3.4, 1),
  ] },
  // They went quickly out of the tomb, with fear and great joy, and ran to tell his disciples.
  { verse: '40.28.8 41.16.8 42.24.9', lasts: 10.6, cues: [
    [`inside linen youth glow ${all}`, 0, 0.4, { up: 0 }], ['rock cypress-1 garden', 0.1, 0.4, { up: 1 }], ['stone', 0.2, 0.3, { up: 1 }], ['world', 0, 0.6, { night: 0 }], ['sky', 0.4, 3, 'morning'], ...NAMES.flatMap((name, i) => [[name, 1 + i * 0.4, 0, { up: 1, dx: 70, z: 0.72, size: 0.94, pose: 'runs', face: -1, show: 0 }], [name, 1 + i * 0.4, 0.2, { show: 1 }], [name, 1 + i * 0.4, 1, { dx: -4 - i * 20, z: 0.3, size: 1 }, 'even'], [name, 2 + i * 0.4, 1.3, { dx: -300 }, 'even']]), ['jars', 1.8, 0, { up: 1, dx: -18 }], ['jars', 1.8, 0.4, { show: 1 }], ['jars', 1.8, 0.4, { y: 0 }, 'fall'], ['air', 3, 2, { petals: 0.5 }], ['air', 3, 2, { doves: 0.3 }], ['world', 0, 0, { at: 'jars', up: 60 }], ['world', 4.6, 4, { zoom: 1.34 }], [all, 5, 0, { up: 0 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('olive-1/crown').turn += 0.9 * swing(time, 0.8);
  if (beat === WHO) for (const [i, name] of NAMES.entries()) of(name).turn += 0.5 * swing(time, 1.6, i);
  if (beat === ROLLED && since > 2 && since < 6) for (const name of ['guard-1', 'guard-2']) of(name).turn += 1.6 * swing(time, 19);
  if (beat === UP || beat === RISEN) of('glow').size *= 1 + 0.04 * swing(time, 2);
  if (beat === RISEN) of('inside/day').wide = 1 + 0.02 * swing(time, 0.8);
}
