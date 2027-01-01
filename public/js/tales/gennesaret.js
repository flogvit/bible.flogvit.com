// Gennesaret, Mark 6,53–56 and Matthew 14,34–36 (docs/claude/vandring.md). One of them knows him again, and then the
// roads are full of people who carry somebody.
import { acts, each, hops, lent, row, swing } from '../walk-kit.js';

const [KNOWN, TOUCH] = [0, 1];
const CARRY = row('carry', 6), ILL = row('ill', 6), THREADS = row('thread', 5), FOLK = row('folk', 3);

export const beside = { story: 'helbredelse-ved-gennesaret', verse: '41.6.56 40.14.36', sky: 'morning', land: 'galilee' };

export const cast = {
  hills: { is: 'storm-calmed/hills', behind: true, sharp: 0.4 }, shore: { is: 'disciples-called/shore', behind: true, over: 2 }, boat: { is: 'storm-calmed/boat', behind: true, over: 4 }, jesus: acts('jesus', 'stands walks blesses', { over: 8, lit: true }), runner: acts('young2', 'stands points runs wonders', { over: 7 }), ...each(FOLK, (i) => acts(['peter', 'woman2', 'farmer'][i], 'stands walks wonders cheers', { over: 6 })),
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), ...each(CARRY, (i) => (i < 3 ? { is: ['man4.carry@44,110 man7.lie:sand/linen@80,84*.8 farmer.carry@112,110', 'woman5.carry@46,110 old3.lie@80,84*.8 young.carry@112,110', 'man9.walk@52,110 girl.ride@60,76*.8'][i], over: 5, shadow: 60 } : { like: `carry-${(i % 3) + 1}`, over: 5, shadow: 60 })),
  ...lent('resurrection', ['street', 'town'], { behind: true, over: 0, sharp: 0.55 }), ...each(ILL, (i) => acts(['man7:sand/linen', 'old3', 'woman5', 'beggar', 'young3', 'woman3'][i], 'lies sits reaches=sitraise stands cheers', { over: 6, lit: true })), ...each(THREADS, (i) => (i ? { like: 'thread-1', over: 11, lit: true } : { is: 'woman-hem/thread', over: 11, lit: true })),
};

export const first = {
  hills: { z: 2.2 }, 'hills/lights': { show: 0 }, shore: { z: 0.6 }, boat: { dx: 250, y: -6, z: 0.57 }, 'boat/oar': { show: 0 }, jesus: { dx: 60, z: 0.34, face: -1 }, runner: { dx: -70, z: 0.28 }, ...each(FOLK, (i) => ({ dx: [102, -110, -134][i], z: [0.4, 0.36, 0.44][i], face: i ? 1 : -1 })), ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, ...each(CARRY, (i) => ({ dx: [-280, 290, -300, 300, -290, 290][i], x: [-60, 60][i % 2], z: [0.34, 0.46, 0.66, 0.8, 0.95, 0.56][i], face: i % 2 ? -1 : 1 })), street: { dx: 20, z: 0.8 }, town: { dx: -60, z: 1.3 }, ...each(ILL, (i) => ({ dx: [-116, -42, 46, 126, -84, 88][i], z: [0.37, 0.35, 0.36, 0.38, 0.52, 0.53][i], face: i % 2 ? -1 : 1, pose: 'lies' })), ...each(THREADS, () => ({ show: 0, y: -20, z: 0.25 })), world: { far: 0 }, sky: { is: 'morning' },
};

export const beats = [
  // «As soon as they got out of the boat, people recognised him. They ran about that whole region and began to carry the sick.»
  { verse: '41.6.53-55 40.14.34-35', lasts: 12.6, cues: [
    ['hills shore', 0, 0.5, { up: 1 }], ['boat', 0.2, 0.3, { up: 1 }], ['boat', 0.3, 1.5, { dx: 110 }, 'out'], ['jesus', 1.2, 0.4, { up: 1 }, 'pop'], ['folk-1', 1.4, 0.4, { up: 1 }, 'pop'], ['runner folk-2 folk-3', 0.8, 0.4, { up: 1 }], ['jesus', 1.8, 0, { pose: 'walks' }], ['jesus', 1.8, 1, { dx: 28 }, 'even'], ['jesus', 2.8, 0, { pose: 'stands' }], ['runner', 2.6, 0, { pose: 'wonders' }], ['runner', 3.3, 0, { pose: 'points' }], ['folk-2', 3.6, 0, { pose: 'wonders' }], ['runner', 4.1, 0, { pose: 'runs', face: -1 }], ['runner', 4.1, 1.2, { dx: -260, x: -60 }, 'even'], ['folk-3', 4.4, 0, { pose: 'walks', face: -1 }], ['folk-3', 4.4, 1.2, { dx: -270, x: -60 }, 'even'],
    ['hills shore boat jesus folk-1 folk-2 runner folk-3', 5.6, 0.4, { up: 0 }], ['ridge groves track', 5.8, 0.4, { up: 1 }], ...CARRY.flatMap((name, i) => [[name, 5.9 + i * 0.35, 0, { up: 1 }], [name, 5.9 + i * 0.35, 4.6, { dx: [-92, 84, -130, 150, -34, 30][i], x: 0 }, 'even']]), ['sky', 6, 4, 'day'],
  ] },
  // «They begged him to let them touch even the fringe of his cloak. And all who touched it were healed.»
  { verse: '41.6.56 40.14.36', lasts: 14, cues: [
    [`ridge groves track ${CARRY.join(' ')}`, 0, 0.4, { up: 0 }], ['town street', 0.3, 0.5, { up: 1 }], [ILL.join(' '), 0.6, 0.4, { up: 1 }, 'smooth', 0.08], ['jesus', 1.4, 0, { up: 1, dx: -250, x: -60, z: 0.26, face: 1, pose: 'walks' }], ['jesus', 1.4, 2.2, { dx: -96, x: 0 }, 'even'], ['jesus', 3.6, 2.6, { dx: -6 }, 'even'], ['jesus', 6.2, 2.6, { dx: 84 }, 'even'],
    ...[[0, 3], [4, 3.9], [1, 4.8], [2, 6.4], [5, 7.3], [3, 8.2]].flatMap(([i, at], n) => [[ILL[i], at, 0, { pose: 'reaches' }], ...(n < 5 ? [[THREADS[n], at + 0.3, 0, { up: 1, dx: [-96, -74, -28, 50, 92][n], y: -30, z: 0.25, size: 0.8 }], [THREADS[n], at + 0.3, 0.3, { show: 1 }], [THREADS[n], at + 1.1, 0.5, { show: 0 }]] : []), [ILL[i], at + 1, 0, { pose: 'sits' }], [ILL[i], at + 1.8, 0, { pose: 'stands' }], [ILL[i], at + 1.8, 0.25, { size: 1.06 }, 'out'], [ILL[i], at + 2.05, 0.3, { size: 1 }], [ILL[i], at + 2.6, 0, { pose: 'cheers' }]]), ['jesus', 8.8, 0, { pose: 'blesses' }], ['sky', 7, 5, 'gold'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  CARRY.forEach((name, i) => { of(name).y -= 3 * Math.abs(swing(time, 5.2, i)); }); if (beat === KNOWN) for (const name of ['boat']) of(name).y += 2.4 * swing(time, 2);
  if (beat === TOUCH && since > 11) hops(of, ILL, time, 9);
}
