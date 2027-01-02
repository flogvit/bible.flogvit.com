// «Give the emperor what is the emperor's», Mark 12, as it is told at its stop on the walk through Holy Week (docs/claude/vandring.md).
// What goes through it is a net. They hold it up behind him while they bow, and the answer lets it fall.

import { acts, comes, goes, leaves, says, swing, toss } from '../walk-kit.js';

export const beside = { story: 'skattsporsmaalet-til-keiseren', verse: '41.12.17 40.22.21 42.20.25', sky: 'noon', land: 'court' };
export const clears = true;

const [ASK, SEES, COIN, GIVE] = [0, 1, 2, 3];
/** Two parties that do not speak to each other, and have come together: who, from which side, where they stand. */
const THEY = { 'phar-1': ['pharisee', -1, -98, 0.42], 'phar-2': ['scribe2', -1, -142, 0.5], 'her-1': ['rich', 1, 98, 0.42], 'her-2': ['young2:purple/saffron', 1, 142, 0.5] };
const NAMES = Object.keys(THEY);
/** Whose picture it is on them: where the head is of each. */
const RIMS = { 'rim-1': ['kid', -56, -74, 0.15], 'rim-2': ['old', 58, -84, 0.17], 'rim-3': ['phar-1', -98, -136, 0.41], 'rim-4': ['her-1', 98, -136, 0.41] };

export const cast = {
  porch: { is: 'herod-king/porch', behind: true, over: 0 }, net: { behind: true, over: 2, sharp: 0.8 }, coin: { over: 16, lit: true, sharp: 1.2 }, chip: { over: 15, lit: true, sharp: 1.6 }, 'rim-1': { over: 14, lit: true }, 'rim-2': { like: 'rim-1', limbs: true, over: 14, lit: true }, 'rim-3': { like: 'rim-1', limbs: true, over: 14, lit: true }, 'rim-4': { like: 'rim-1', limbs: true, over: 14, lit: true },
  asks: { says: '#coin !#coin', over: 17 }, jesus: acts('jesus', 'speaks stands points reaches holds cheers blesses', { over: 7, lit: true, sharp: 1.3 }), kid: { is: { stands: 'child.child', lifts: 'child.childup' }, over: 9, shadow: 18 }, old: acts('oldwoman', 'sits', { over: 8 }),
  ...Object.fromEntries(NAMES.map((name) => [name, acts(THEY[name][0], 'walks stands waits bows speaks gives points wonders', { over: 5 })])),
};

export const first = {
  porch: { z: 0.9, size: 1.4 }, net: { z: 0.64, size: 1.12, tall: 0.03, show: 0 }, coin: { dx: 0, y: -236, z: 0.24, size: 0.1 }, chip: { dx: 60, y: -96, z: 0.3, show: 0 }, asks: { dx: -62, y: -196, z: 0.4 }, jesus: { dx: 4, z: 0.34, pose: 'speaks', face: -1 }, kid: { dx: -56, z: 0.16 }, old: { dx: 58, z: 0.18, face: -1, pose: 'sits' },
  ...Object.fromEntries(Object.entries(RIMS).map(([name, [, dx, y, z]]) => [name, { dx, y, z, size: 1.7, show: 0 }])), ...Object.fromEntries(NAMES.map((name) => [name, { dx: THEY[name][1] * 280, z: THEY[name][3], face: -THEY[name][1], pose: 'walks' }])), world: { far: 0 }, sky: { is: 'noon' },
};

const all = NAMES.join(' ');

export const beats = [
  // They were sent to trap him in what he said. «Teacher, we know that you are truthful. Is it right to pay tax to the emperor, or not?»
  { verse: '41.12.13-14 40.22.15-17 42.20.20-22', lasts: 13, cues: [
    ['porch', 0, 0.4, { up: 1 }], ['kid old', 0.2, 0.4, { up: 1 }, 'pop', 0.1], ['jesus', 0.2, 0.4, { up: 1 }], ...NAMES.flatMap((name, i) => comes(name, 0.8 + (i % 2) * 0.35, 1.9, THEY[name][2], 'stands', THEY[name][1])),
    // They see who the others are.
    ['phar-1 phar-2', 3.4, 0, { pose: 'waits', face: -1 }, 'smooth', 0.1], ['her-1 her-2', 3.6, 0, { pose: 'waits', face: 1 }, 'smooth', 0.1], ['phar-1 phar-2', 5, 0, { pose: 'bows', face: 1 }, 'smooth', 0.2], ['her-1 her-2', 5.2, 0, { pose: 'bows', face: -1 }, 'smooth', 0.2], ['jesus', 5, 0, { pose: 'stands' }],
    ['net', 5.4, 0, { up: 1 }], ['net', 5.4, 0.4, { show: 1 }], ['net', 5.4, 5, { tall: 1 }], [all, 6.8, 0, { pose: 'stands' }, 'smooth', 0.1], ['phar-1', 7.2, 0, { pose: 'speaks' }], ...says('asks', 7.3, 4.6, 2, 1), ['her-1', 9, 0, { pose: 'speaks' }], ['world', 6, 4, { night: 0.14 }], ['phar-1 her-1', 11.4, 0, { pose: 'stands' }],
  ] },
  // But he saw through them. «Why do you put me to the test? Bring me a denarius, and let me look at it.»
  { verse: '41.12.15 40.22.18-19 42.20.23-24', lasts: 7.4, cues: [
    ['asks', 0, 0, { up: 0 }], ['jesus', 0.5, 0, { face: -1 }], ['jesus', 1.5, 0, { face: 1 }], ['jesus', 2.3, 0, { pose: 'points' }], ['her-1', 3, 0, { pose: 'wonders' }], ['her-1', 3.7, 0, { pose: 'gives' }], ['her-1', 3.7, 0.7, { dx: 70, z: 0.36 }], ['chip', 3.9, 0, { up: 1, dx: 42 }], ['chip', 3.9, 0.3, { show: 1 }], ['jesus', 4.6, 0, { pose: 'reaches' }], ['chip', 5, 0.5, { dx: 34, y: -100 }], ['her-1', 5.8, 0, { pose: 'stands' }], ['her-1', 5.8, 0.7, { dx: 98, z: 0.42 }], ['jesus', 5.9, 0, { pose: 'holds' }], ['chip', 5.9, 0.3, { dx: 18, y: -104 }],
  ] },
  // «Whose picture is this, and whose name?» They said: «The emperor's.»
  { verse: '41.12.16 40.22.20-21 42.20.24', lasts: 9.6, cues: [
    ['chip', 0.2, 0.2, { show: 0 }], ['coin', 0.2, 0, { up: 1, dx: 18, y: -110, size: 0.11 }], ['coin', 0.3, 1.3, { dx: 0, y: -262, size: 1.18 }, 'pop'], ['coin', 0.4, 0.5, { wide: -1 }], ['coin', 0.9, 0.5, { wide: 1 }], ['kid', 1.2, 0, { pose: 'lifts' }], [all, 2, 0, { pose: 'wonders' }, 'smooth', 0.15], ['world', 1, 1.2, { night: 0.3 }], ['coin', 3.4, 0.45, { wide: -1 }], ['coin', 3.85, 0.45, { wide: 1 }], ['phar-1', 5, 0, { pose: 'points' }], ['her-1', 5.3, 0, { pose: 'points' }], ['phar-2 her-2', 5.8, 0, { pose: 'points' }, 'smooth', 0.2],
    ['coin', 7.9, 0.8, { dx: 18, y: -108, size: 0.11 }], ['coin', 8.7, 0, { up: 0 }], ['chip', 8.7, 0, { show: 1 }], [all, 8.2, 0, { pose: 'stands' }, 'smooth', 0.1], ['kid', 8.2, 0, { pose: 'stands' }],
  ] },
  // «Give the emperor what is the emperor's, and God what is God's.» And they were amazed, and left him.
  { verse: '41.12.17 40.22.21-22 42.20.25-26', lasts: 14.6, cues: [
    ['jesus', 0.3, 0, { pose: 'reaches', face: 1 }], ...toss('chip', 0.5, [34, -100], [84, -92], 0.8, 50), ['her-1', 1, 0, { pose: 'gives' }], ['chip', 1.4, 0.2, { show: 0 }], ['world', 1.4, 2, { night: 0 }],
    ['jesus', 2.6, 0, { pose: 'cheers' }], ['rim-1 rim-2 rim-3 rim-4', 3, 0, { up: 1 }, 'smooth', 0.9], ...Object.keys(RIMS).flatMap((name, i) => [[name, 3 + i * 0.9, 0.6, { show: 1, size: [0.9, 0.96, 0.98, 0.98][i] }, 'pop']]), ['net', 3.4, 1.4, { tall: 0.03 }, 'fall'], ['net', 4.6, 0.3, { show: 0 }], ['her-1', 5, 0, { pose: 'wonders' }], ['phar-1', 5.4, 0, { pose: 'wonders' }], ['kid', 3.4, 0, { pose: 'lifts' }], ['jesus', 7, 0, { pose: 'stands' }],
    ['rim-3 rim-4', 8.4, 0.5, { show: 0 }], ...leaves('phar-2', 8.4, 2.4, -1), ...leaves('her-2', 8.6, 2.4, 1), ...leaves('phar-1', 9.4, 2.4, -1), ...leaves('her-1', 9.7, 2.4, 1), ['jesus', 9.4, 0, { pose: 'blesses', face: -1 }], ['world', 0, 0, { at: 'jesus', up: 80 }], ['world', 10, 3, { zoom: 1.12 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('net/mesh').turn = 0.9 * swing(time, 1.4);
  if (beat === COIN) of('coin').turn = 2.5 * swing(time, 1.2);
  if (beat === GIVE) for (const name of Object.keys(RIMS)) of(`${name}/ring`).turn = time * 14;
  if (beat === ASK && since < 5) of('jesus').turn += 0.6 * swing(time, 1.3);
  if (beat === SEES) of('kid').turn += 1.2 * swing(time, 2);
}
