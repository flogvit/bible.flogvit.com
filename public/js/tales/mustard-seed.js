// The mustard seed, Mark 4,30–32 and its two others (docs/claude/vandring.md). The seed is smaller than an ant, and the
// reader sees it beside one. The birds come from nowhere and have somewhere to live.
import { each, swing } from '../walk-kit.js';

const [SMALL, GROWS, BIRDS] = [0, 1, 2];

export const beside = { story: 'sennepsfroet', verse: '41.4.31 40.13.31 42.13.19', sky: 'morning', land: 'field' };

export const cast = {
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 1, sharp: 0.45 }, groves: { is: 'prodigal-son/groves', behind: true, over: 1, sharp: 0.5 }, fence: { is: 'prodigal-son/fence', behind: true, over: 2, sharp: 0.6 }, soil: { is: 'growing-seed/soil', over: 2, sharp: 0.6, travels: 100 },
  palm: { over: 6, sharp: 1.6, lit: true }, tiny: { over: 8, sharp: 3, lit: true }, ant: { over: 7, sharp: 1.6, lit: true }, shrub: { behind: true, over: 4 }, nest: { over: 6, sharp: 1.2 }, sitter: { over: 9 }, ...Object.fromEntries([2, 3, 4, 5].map((n) => [`sitter-${n}`, { like: 'sitter', over: 9 }])),
  man: { is: { digs: 'farmer.kneelgive', stands: 'farmer.stand', looks: 'farmer.back', points: 'farmer.point', rests: 'farmer.sitback' }, over: 7, shadow: 30 }, child: { is: { runs: 'child.childrun', looks: 'child.childup', sits: 'child.sit' }, over: 7, shadow: 24 },
  'bird-1': { is: 'day-5/bird-1', over: 9 }, 'bird-2': { is: 'day-5/bird-1', over: 9 }, 'bird-3': { is: 'day-5/bird-1', over: 9 }, 'bird-4': { is: 'day-5/bird-1', over: 9 }, 'bird-5': { is: 'day-5/bird-1', over: 9 },
};

const BIRDS_OF = ['bird-1', 'bird-2', 'bird-3', 'bird-4', 'bird-5'];
/** Where each of them comes to rest in the crown. */
const PERCH = [[-62, -214], [34, -252], [88, -182], [-20, -168], [-104, -158]];
const SITS = ['sitter', 'sitter-2', 'sitter-3', 'sitter-4', 'sitter-5'];

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, fence: { z: 0.7 }, soil: { z: 0.2 }, palm: { dx: 0, y: -170, z: 0.3, size: 0.86 }, tiny: { dx: -6, y: -168, z: 0.28, size: 1.1 }, ant: { dx: 128, y: -170, z: 0.27, size: 0.95, face: -1 }, shrub: { dx: 6, z: 0.34, size: 0.04 }, nest: { dx: -14, y: -196, z: 0.32, size: 0.1, show: 0 },
  man: { dx: -70, z: 0.22, pose: 'digs' }, child: { dx: -250, x: -40, z: 0.12, pose: 'runs' },
  ...each(BIRDS_OF, (i) => ({ dx: i % 2 ? 250 : -250, x: i % 2 ? 40 : -40, y: -360 - 20 * i, z: 0.3, size: 0.7, face: i % 2 ? -1 : 1 })), ...each(SITS, (i) => ({ dx: PERCH[i][0], y: PERCH[i][1] + 12, z: 0.3, size: 0.6, face: i % 2 ? -1 : 1 })), world: { far: 0 }, sky: { is: 'morning' },
};

export const beats = [
  // «It is smaller than all the seeds on earth …»
  { verse: '41.4.31 40.13.31 42.13.19', lasts: 11, cues: [
    ['ridge groves fence', 0, 0.5, { up: 1 }], ['world', 0, 0, { at: 'palm', up: 4, zoom: 1.35 }], ['palm', 0.1, 0.6, { up: 1 }], ['tiny', 0.8, 0.4, { up: 1 }], ['ant', 1.6, 0, { up: 1 }], ['ant', 1.6, 2.6, { dx: 24 }, 'even'], ['world', 2.6, 1.4, { zoom: 1.8 }], ['ant', 4.7, 0, { face: 1 }], ['ant', 4.7, 1.2, { dx: 90, show: 0 }, 'even'], ['world', 5.4, 1.2, { zoom: 1 }],
    ['soil man', 5.6, 0.5, { up: 1 }], ['palm', 5.6, 0.6, { show: 0 }], ['tiny', 6, 1.1, { dx: -14, y: -58, z: 0.22, size: 0.7 }], ['tiny', 7.1, 0.6, { y: 2 }, 'fall'], ['tiny', 7.7, 0.3, { show: 0 }], ['man', 7.9, 0.2, { y: 5 }], ['man', 8.1, 0.2, { y: 0 }], ['man', 9.2, 0, { pose: 'stands' }], ['palm', 6.4, 0, { up: 0 }],
  ] },
  // «… but when it is sown, it comes up and grows larger than all the garden plants …»
  { verse: '41.4.32 40.13.32 42.13.19', lasts: 11, cues: [
    ['man', 0.2, 0, { pose: 'stands' }], ...[0.4, 2.8, 5.2].flatMap((at) => [['sky', at, 0.9, 'dusk'], ['world', at, 0.9, { night: 0.45 }], ['sky', at + 1.2, 0.9, 'morning'], ['world', at + 1.2, 0.9, { night: 0 }]]),
    ['shrub', 0.5, 0, { up: 1, dx: -14 }], ['shrub', 0.6, 1.6, { size: 0.16 }], ['shrub', 2.8, 1.8, { size: 0.42 }], ['shrub', 5.2, 2, { size: 0.8 }], ['shrub', 7.6, 1.8, { size: 1.2, dx: 4 }], ['man', 3.2, 0, { face: 1, pose: 'points' }], ['man', 5.4, 0, { pose: 'looks' }], ['man', 7.4, 1, { dx: -106 }, 'even'],
  ] },
  // «… and puts out such large branches that the birds of the sky can live in its shade.»
  { verse: '41.4.32 40.13.32 42.13.19', lasts: 13, cues: [
    ['sky', 0.2, 2, 'noon'], ...BIRDS_OF.flatMap((name, i) => [[name, 0.4 + i * 0.9, 0, { up: 1 }], [name, 0.4 + i * 0.9, 2, { dx: PERCH[i][0], x: 0, y: PERCH[i][1] }, 'smooth'], [name, 2.4 + i * 0.9, 0, { up: 0 }], [SITS[i], 2.4 + i * 0.9, 0, { up: 1 }], [SITS[i], 2.4 + i * 0.9, 0.3, { size: 0.8 }, 'pop']]), ['nest', 4.6, 0, { up: 1 }], ['nest', 4.6, 0.6, { size: 0.9, show: 1 }, 'pop'],
    ['child', 6, 0, { up: 1 }], ['child', 6, 1.6, { dx: 62, x: 0 }, 'even'], ['child', 7.7, 0, { pose: 'looks' }], ['man', 8, 0, { pose: 'rests', face: 1 }], ['child', 9.2, 0, { pose: 'sits', face: -1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === SMALL) { of('ant').y += 0.8 * swing(time, 30); if (since < 5.5) of('palm').y += 1.5 * swing(time, 1.1); }
  of('shrub').turn = (beat === GROWS ? 0.7 : 1.1) * swing(time, 1.1); of('shrub/left').turn = 1.5 * swing(time, 1.4, 1); of('shrub/right').turn = 1.5 * swing(time, 1.3, 2);
  if (beat === BIRDS) BIRDS_OF.forEach((name, i) => {
    of(`${name}/wing-f`).turn = 44 * swing(time, 15, i); of(`${name}/wing-b`).turn = -44 * swing(time, 15, i);
    of(SITS[i]).y -= 7 * Math.max(0, swing(time, 2.3, i * 1.7)) ** 8;
  });
}
