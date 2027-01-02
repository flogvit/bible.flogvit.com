// Thirty pieces of silver, Matthew 26, as it is told at its stop on the walk through Holy Week (docs/claude/vandring.md).
// What goes through it is windows. For every coin he is given, a light goes out, and then he stands outside the last one.

import { acts, swing } from '../walk-kit.js';

export const beside = { story: 'judas-forraaderen', verse: '40.26.15', sky: 'moonlit', land: 'street' };
export const clears = true;

const [COINS, WAITS] = [1, 2];
const LIGHTS = ['street/w0', 'street/w1', 'street/w2l', 'street/w2r', 'street/w3l', 'street/w3r', 'homes/t1', 'homes/t2l', 'homes/t2r', 'homes/t3l', 'homes/t3r'];
const all = Array.from({ length: 30 }, (_, i) => `thirty/c${i + 1}`);

export const cast = {
  street: { is: 'resurrection/street', behind: true, over: 1, sharp: 0.62, lit: 'w0 w1 w2l w2r w3l w3r open' }, homes: { is: 'resurrection/town', behind: true, sharp: 0.42, lit: 't1 t2l t2r t3l t3r' }, shade: { behind: true, over: 2 }, thirty: { over: 16, lit: true, sharp: 1.2 },
  judas: acts('judas-iskariot', 'walks stands gives holds=hold+purse turns', { over: 7, sharp: 1.2 }), 'priest-1': acts('kaifas', 'stands points gives', { over: 5 }), 'priest-2': acts('priest3', 'stands waits', { over: 4 }),
};

export const first = {
  street: { dx: 20, z: 0.62 }, 'street/open': { show: 0 }, homes: { dx: -60, z: 1.3 }, shade: { dx: -190, y: 6, z: 0.5, show: 0.8, tall: 0.86, wide: 0.86 }, thirty: { dx: 0, y: -290, z: 0.24, size: 1.4 }, ...Object.fromEntries(all.map((name) => [name, { show: 0 }])), judas: { dx: -260, z: 0.34, pose: 'walks' }, 'priest-1': { dx: 62, z: 0.56, face: -1, show: 0 }, 'priest-2': { dx: 104, z: 0.58, face: -1, show: 0 }, world: { far: 0 }, sky: { is: 'moonlit' },
};

export const beats = [
  // Then one of the twelve, who was called Judas Iscariot, went to the chief priests.
  { verse: '40.26.14 41.14.10 42.22.3-4', lasts: 9.6, cues: [
    ['homes street', 0, 0.5, { up: 1 }, 'smooth', 0.1], ['shade', 0.5, 0, { up: 1 }], ['shade', 0.5, 2.6, { dx: -54 }, 'even'], ['judas', 1, 0, { up: 1 }], ['judas', 1, 2.3, { dx: -56 }, 'even'], ['judas', 3.3, 0, { pose: 'stands', face: -1 }], ['judas', 4.3, 0, { face: 1 }], ['judas', 5.2, 0, { pose: 'walks' }], ['judas', 5.2, 0.9, { dx: -12, z: 0.42 }, 'even'], ['shade', 5.2, 0.9, { dx: -18 }], ['judas', 6.1, 0, { pose: 'stands' }],
    ['street/open', 6.6, 0.4, { show: 1 }], ['priest-1 priest-2', 6.8, 0, { up: 1 }], ['priest-1', 6.8, 0.6, { show: 1 }], ['priest-2', 7.2, 0.6, { show: 1 }], ['judas', 7.8, 0, { pose: 'gives' }],
  ] },
  // «What will you give me, if I hand him over to you?» They weighed out thirty pieces of silver for him.
  { verse: '40.26.15 41.14.11 42.22.5', lasts: 13, cues: [
    ['priest-1', 0.4, 0, { pose: 'points' }], ['priest-1', 1.2, 0, { pose: 'gives' }], ['thirty', 1.2, 0, { up: 1 }], ...all.flatMap((name, i) => [[name, 1.4 + i * 0.22, 0, { size: 0.3, y: 70, x: 20 }], [name, 1.4 + i * 0.22, 0.05, { show: 1 }], [name, 1.4 + i * 0.22, 0.3, { size: 1, y: 0, x: 0 }, 'pop']]), ...LIGHTS.map((name, i) => [name, 1.8 + i * 0.58, 0.4, { show: 0 }]), ['world', 1.4, 6, { night: 0.3 }], ['priest-2', 4, 0, { pose: 'waits' }],
    ['judas', 8.8, 0, { pose: 'holds' }], ...all.map((name, i) => [name, 9.2 + (i % 10) * 0.09 + Math.floor(i / 10) * 0.05, 0.7, { x: -14 + (i % 10) * -2.4 - ((i % 10) - 4.5) * 19, y: 196 - Math.floor(i / 10) * 20, size: 0.3, show: 0 }, 'fall']), ['priest-1 priest-2', 11.2, 0.6, { show: 0 }, 'smooth', 0.1], ['street/open', 11.6, 0.4, { show: 0 }],
  ] },
  // From then on he looked for an opportunity to hand him over.
  { verse: '40.26.16 41.14.11 42.22.6', lasts: 11, cues: [
    ['thirty', 0, 0, { up: 0 }], ['priest-1 priest-2', 0, 0, { up: 0 }], ['judas', 0.6, 0, { pose: 'walks', face: -1 }], ['judas', 0.6, 2.6, { dx: -92, z: 0.24 }, 'even'], ['shade', 0.6, 2.6, { dx: -84, z: 0.5, tall: 1.12, wide: 1.2 }, 'even'], ['judas', 3.2, 0, { pose: 'stands' }], ['street/w0', 3.4, 0.8, { show: 1 }], ['judas', 4.6, 0, { face: 1 }], ['judas', 5.4, 0, { pose: 'turns' }], ['world', 0, 0, { at: 'judas', up: 96 }], ['world', 5, 4, { zoom: 1.2, night: 0.36 }], ['judas', 8.4, 0, { pose: 'holds', face: -1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  of('shade').turn = 1.4 * swing(time, 1.1);
  if (beat === COINS) of('thirty').y += 3 * swing(time, 1.3);
  if (beat === WAITS) of('street/w0').show *= 0.92 + 0.08 * swing(time, 2.3);
}
