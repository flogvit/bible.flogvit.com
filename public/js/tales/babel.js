// The tower of Babel, Genesis 11,1–9, as it is told at its stop on the walk (docs/claude/vandring.md).
// What they say is a shape in a bubble, and at first it is the same for all of them. The tower is so high
// that it goes through the clouds, and so small that the Lord has to come down to see it. Then one of them
// says something else.

import { DUST, puff, thump } from '../walk-kit.js';

const [ONE, NAME, DOWN, MIXED, SPREAD] = [0, 1, 2, 3, 4];
const TOWER = { dx: -36, z: 0.86, size: 1.22 };
/** Those who build: who, where, and the word each of them gets in the end. */
const FOLK = [['a', 'man', -138, 0.16, 2], ['b', 'woman2', -84, 0.2, 3], ['c', 'man3', -34, 0.15, 1], ['d', 'man5', 20, 0.2, 2], ['e', 'man7', 72, 0.15, 4], ['f', 'woman4', 124, 0.2, 3], ['g', 'man8', 196, 0.24, 5], ['h', 'man6', -208, 0.24, 4], ['i', 'woman5', 300, 0.3, 5], ['j', 'man9', -320, 0.3, 1]];
const NAMES = FOLK.map(([name]) => name);
/** Where those who say the same go: to the side, and how far. */
const WAYS = { 1: [-60, 1.5], 2: [-420, 0.5], 3: [-230, 1.2], 4: [250, 1.2], 5: [430, 0.5] };
const WRONG = ['goat', 'fish', 'jar', 'hen'];
const BRICKS = ['brick-1', 'brick-2', 'brick-3', 'brick-4'];
const TOP = [-96, -184, -266, -342, -408];

export const cast = {
  ...DUST, tower: { behind: true, sharp: 0.9 }, veil: { over: 1, sharp: 0.7, travels: 60 }, below: { over: 20, sharp: 0.8 }, light: { is: 'fall/light', over: 24, sharp: 0.7 }, sign: { like: 'say-1', over: 2 },
  ...Object.fromEntries(FOLK.map(([name, who]) => [name, { is: { lifts: `${who}.reach`, takes: `${who}.hold`, cheers: `${who}.raise`, asks: `${who}.talk`, points: `${who}.point`, puzzled: `${who}.fold`, leaves: `${who}.walk` }, over: 5, shadow: 30 }])),
  ...Object.fromEntries(BRICKS.map((name, i) => [name, { ...(i && { like: 'brick-1' }), over: 7 }])), ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`say-${n}`, { over: 9 }])),
  ...Object.fromEntries(NAMES.flatMap((name) => [[`${name}-one`, { like: 'say-1', over: 9 }], [`${name}-own`, { like: `say-${FOLK.find(([who]) => who === name)[4]}`, over: 10 }]])), ...Object.fromEntries(WRONG.map((name) => [name, { is: name, over: 8 }])), stork: { is: 'stork', over: 3 },
};

const over = (dx, z) => ({ dx: dx + 2, y: -128, z: z - 0.01 });

export const first = {
  tower: { ...TOWER }, ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`tower/t${n}`, { show: 0, y: -46 }])), veil: { y: -236, z: 0.84, show: 0 }, sign: { dx: -34, y: -470, z: 0.85, size: 0.1 }, below: { z: 0, y: -300 }, 'below/toy': { size: 1.5 }, light: { dx: 0, y: -560, z: 0, size: 0.6, show: 0 },
  ...Object.fromEntries(FOLK.flatMap(([name, , dx, z], i) => [[name, { dx, z, pose: 'takes', face: dx < 12 ? 1 : -1 }], [`${name}-one`, { ...over(dx, z), size: 0.1 }], [`${name}-own`, { ...over(dx, z), size: 0.1 }]])),
  ...Object.fromEntries(BRICKS.map((name) => [name, { dx: -170, y: -70, z: 0.14 }])), ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`say-${n}`, { size: 0.1, z: 0.1 }])),
  ...Object.fromEntries(WRONG.map((name, i) => [name, { dx: [-60, 46, 98, -108][i], y: -90, z: 0.13, size: 0.62 }])), stork: { dx: -300, y: -640, z: 0.84, size: 0.9 },
  world: { far: 0 }, sky: { is: 'gold' },
};

const lays = (n, at) => [[`tower/t${n}`, at, 0, { show: 1 }], [`tower/t${n}`, at, 0.45, { y: 0 }, 'fall'], ...thump(at + 0.45, 3), ...puff(((n - 1) % 4) + 1, at + 0.45, 6, 0.85, 1.2)];
const says = (name, at, long = 1.1) => [[name, at, 0, { up: 1 }], [name, at, 0.3, { size: 0.72 }, 'pop'], [name, at + long, 0.2, { size: 0.1, up: 0 }]];

export const beats = [
  // «Come, let us make bricks.» And all the earth has one language.
  { verse: '1.11.3', lasts: 8.6, cues: [
    [BRICKS.join(' '), 0.9, 0, { up: 1 }],
    ['tower', 0, 0, { up: 1 }], [NAMES.join(' '), 0.1, 0.4, { up: 1 }, 'pop', 0.05], ...NAMES.flatMap((name, i) => says(`${name}-one`, 0.8 + (i % 6) * 0.12)), ...lays(1, 2), ...lays(2, 4.4), ...NAMES.flatMap((name, i) => says(`${name}-one`, 5 + (i % 6) * 0.12)), ...lays(3, 6.8),
  ] },
  // «A tower with its top in heaven, so that we make a name for ourselves.»
  { verse: '1.11.4', lasts: 8, cues: [
    ['veil', 0, 0, { up: 1 }], ['veil', 0, 1, { show: 1 }], ...lays(4, 0.9), [NAMES.join(' '), 2, 0, { pose: 'cheers' }], [NAMES.join(' '), 2, 0, { jumps: 4 }], ['sign', 2.4, 0, { up: 1 }], ['sign', 2.4, 0.6, { size: 1.9 }, 'pop'], ...NAMES.flatMap((name, i) => says(`${name}-one`, 2.8 + (i % 5) * 0.1, 1.6)), [NAMES.join(' '), 5, 0.2, { jumps: 0 }], [NAMES.join(' '), 5.2, 0, { pose: 'takes' }],
    ['world', 5, 0, { at: 'tower', up: 380 }], ['world', 5.2, 2.6, { zoom: 1.6 }],
  ] },
  // And the Lord came down to see it. It was a long way down.
  { verse: '1.11.5', lasts: 7.4, cues: [
    [BRICKS.join(' '), 0, 0, { up: 0 }],
    ['below', 0, 0, { up: 1, show: 0 }], ['below', 0, 0.5, { show: 1 }], ['world', 0.5, 0, { zoom: 1 }], ['sign', 0.5, 0, { up: 0 }], ['below/left', 0.3, 0, { x: 260 }], ['below/right', 0.3, 0, { x: -260 }], ['below/left', 0.8, 1.7, { x: 60 }], ['below/right', 0.8, 1.7, { x: -60 }],
    ['light', 1.2, 0, { up: 1 }], ['light', 1.2, 0.8, { show: 1, y: -430 }, 'out'], ['light', 2.9, 0.3, { dx: 26 }], ['light', 3.3, 0.3, { dx: -20 }], ['light', 3.8, 2.4, { dx: 0, y: -322, size: 0.07 }], ['world', 4, 0, { at: 'below', up: 0 }], ['world', 4, 2.8, { zoom: 2.4 }], ['below/left', 4, 2.6, { x: -200 }], ['below/right', 4, 2.6, { x: 200 }],
  ] },
  // «Let us go down and confuse their language.»
  { verse: '1.11.7', lasts: 11.4, cues: [
    ['below light', 0, 0.5, { show: 0 }], ['below light', 0.5, 0, { up: 0 }], ['world', 0.1, 0.4, { zoom: 1 }], ['c d', 0.6, 0, { pose: 'asks' }], ...says('c-one', 0.9, 1.3), ['d', 2.3, 0, { face: -1 }], ...says('d-own', 2.4, 1.5), ['c', 2.7, 0, { pose: 'puzzled', face: 1 }],
    // He asked for a brick.
    ...WRONG.flatMap((name, i) => [[name, 3.6 + i * 0.9, 0.35, { up: 1 }, 'pop'], [name, 4.7 + i * 0.9, 0.4, { y: 0 }, 'fall'], [name, 5.6 + i * 0.9, 0.3, { up: 0 }]]), ['c a e b', 3.7, 0, { pose: 'lifts' }, 'smooth', 0.9], ['c a e b', 4.6, 0, { pose: 'puzzled' }, 'smooth', 0.9],
    ...['f', 'a', 'e', 'b', 'g', 'h', 'i', 'j', 'd'].flatMap((name, i) => [[name, 4 + i * 0.32, 0, { pose: 'asks' }], ...says(`${name}-own`, 4 + i * 0.32, 1.4)]), ...lays(5, 5.4).slice(0, 2), ['tower/t5', 6.2, 0.5, { turn: 9 }], ['tower/t5', 7.6, 0.9, { turn: 74, x: 210, y: 330 }, 'fall'], ['tower/t5', 8.5, 0, { show: 0 }], ...thump(8.5, 9), ...puff(1, 8.5, 130, 0.8, 1.6), ...puff(2, 8.6, 190, 0.8, 1.3),
    [NAMES.join(' '), 7.9, 0, { pose: 'points' }], ...NAMES.flatMap((name, i) => says(`${name}-own`, 8.6 + ((i * 7) % 10) * 0.13, 1.4)), ['a c e g i', 9, 0, { face: -1 }], ['b d f h j', 9.4, 0, { face: 1 }],
  ] },
  // From there the Lord scattered them over all the earth, and they stopped building.
  { verse: '1.11.8', lasts: 9.6, cues: [
    ...FOLK.flatMap(([name, , , , word], i) => {
      const [dx, z] = WAYS[word];
      const near = dx * 0.32 + ((i % 2) * 2 - 1) * 24;
      return [[name, 0.1, 0, { pose: 'leaves', face: near > 0 === dx > 0 ? Math.sign(dx) : -Math.sign(dx) }], [name, 0.1, 1.5, { dx: near, z: 0.16 + (i % 2) * 0.03 }], [`${name}-own`, 1, 0, { up: 1 }], [`${name}-own`, 1, 0.3, { size: 0.62 }, 'pop'], [name, 1.8, 0, { pose: 'cheers' }], [name, 1.8, 0.16, { y: -14 }, 'out'], [name, 1.96, 0.16, { y: 0 }, 'fall'],
        [name, 2.8 + word * 0.22, 0, { pose: 'leaves', face: Math.sign(dx) }], [name, 2.8 + word * 0.22, 4.4, { dx: dx + ((i % 2) * 2 - 1) * 24, z }, 'even'], [name, 6 + word * 0.22, 1.2, { show: 0 }], [`${name}-own`, 6 + word * 0.22, 0.8, { show: 0 }]];
    }),
    ['sky', 3, 2.4, 'dusk'], ['sky', 7, 1.6, 'gold'], ['veil', 3, 2, { show: 0 }], ['stork', 5.4, 0, { up: 1 }], ['stork', 5.4, 1.7, { dx: -36, y: TOP[3] * 1.22 - 8 }, 'out'], ['air', 4, 2, { dust: 0.5 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  // The bricks go from hand to hand, and nobody has to ask.
  const works = beat === ONE || (beat === NAME && since < 1.8);
  BRICKS.forEach((name, i) => {
    const at = (((time * 0.42 + i / 4) % 1) + 1) % 1;
    const way = at * 6;
    Object.assign(of(name), works ? { dx: -150 + at * 300, y: -66 - 26 * Math.abs(Math.sin(way * Math.PI)), turn: 12 * Math.sin(way * Math.PI * 2), show: Math.min(1, at * 12, (1 - at) * 12) } : { show: 0 });
  });
  if (works && since > 1) NAMES.forEach((name, i) => { of(name).pose = swing(time, 5.3, i * 1.05) > 0 ? 'lifts' : 'takes'; });
  // What someone says is above him, wherever he goes.
  for (const name of NAMES) for (const word of [`${name}-one`, `${name}-own`]) Object.assign(of(word), { dx: of(name).dx + 2, z: of(name).z - 0.01, y: of(name).y - 124 + 2 * swing(time, 4, name.charCodeAt(0)) });
  of('veil').dx = 14 * swing(time, 0.4);
  of('light/rays').turn = time * 12;
  of('sign').turn = 4 * swing(time, 1.6);
  if (beat === MIXED && since > 6.7 && since < 7.6) of('tower/t5').turn += 4 * swing(time, 16);
  if (beat === SPREAD) of('stork').y += 2 * swing(time, 3);
  if (beat === DOWN) of('below/toy').size *= 1 + 0.03 * swing(time, 3);
}
