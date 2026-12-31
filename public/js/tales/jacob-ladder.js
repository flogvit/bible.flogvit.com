// Jacob's stairway, Genesis 28,10–22, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a stone. He has run from home with nothing, and looks for one he can sleep on.
// In the morning the same stone stands on end, with oil on it.

import { DUST, goes, puff, thump } from '../walk-kit.js';

const [STONES, STAIRS, WITH, HOUSE] = [0, 1, 2, 3];
const STEPS = Array.from({ length: 18 }, (_, i) => `stairs/s${i + 1}`);
const MANY = ['many-1', 'many-2', 'many-3'];
/** Those who go up, and those who come down: [name, how far to the side at the foot]. */
const UP = [['up-1', -64], ['up-2', -40]];
const DOWN = [['down-1', 60], ['down-2', 44]];

export const cast = {
  'dust-1': DUST['dust-1'], spiky: { over: 4 }, round: { over: 4 }, pillow: { over: 4, shadow: 44 }, pillar: { over: 4, shadow: 34 },
  jacob: { is: { walks: 'young.staff+staff', looks: 'young.back', sits: 'young.sit', lies: 'young.sleep', hurts: 'young.sitraise', wakes: 'young.sitraise', kneels: 'young.kneel', lifts: 'young.pull', pours: 'young.up+jar', bows: 'young.bow', stands: 'young.stand' }, over: 6, shadow: 40 },
  stairs: { behind: true, lit: `halo ${STEPS.map((name) => name.slice(7)).join(' ')}`, over: 1, sharp: 0.8 }, light: { is: 'fall/light', over: 0, sharp: 0.7 },
  ...Object.fromEntries([...UP, ...DOWN].map(([name], i) => [name, { is: { walks: `${i % 2 ? 'angel2' : 'angel'}.walk`, turns: `${i % 2 ? 'angel2' : 'angel'}.back` }, lit: true, over: 3, sharp: 0.8 }])),
  'dust-lights': { over: 7 }, ...Object.fromEntries(MANY.map((name) => [name, { is: `abraham-covenant/${name}`, sharp: 0.6 }])),
};

export const first = {
  jacob: { dx: -330, z: 0.2, pose: 'walks' }, spiky: { dx: 34, z: 0.23 }, round: { dx: 34, z: 0.23 }, pillow: { dx: 40, z: 0.23 }, pillar: { dx: 40, z: 0.24, turn: 86 }, 'pillar/oil': { show: 0, size: 0.3 },
  stairs: { dx: 6, z: 0.62, size: 1.8 }, 'stairs/halo': { show: 0 }, ...Object.fromEntries(STEPS.map((name) => [name, { show: 0 }])), light: { dx: 0, y: -640, z: 0.64, size: 0.3, show: 0 },
  ...Object.fromEntries(UP.map(([name, dx]) => [name, { dx, z: 0.61, size: 1, pose: 'turns' }])), ...Object.fromEntries(DOWN.map(([name]) => [name, { dx: 8, y: -540, z: 0.61, size: 0.3, pose: 'walks', show: 0 }])),
  'dust-lights': { dx: -10, y: 0, z: 0.16, size: 1, show: 0 }, ...Object.fromEntries(MANY.map((name, i) => [name, { y: [-560, -470, -640][i], z: 1.2, size: 0.96, show: 0 }])), world: { far: 0 }, sky: { is: 'dusk' },
};

const lies = (at) => [['jacob', at, 0, { pose: 'lies', dx: -30 }]];
const jumps = (at) => [['jacob', at, 0, { pose: 'hurts' }], ['jacob', at, 0.14, { y: -26 }, 'out'], ['jacob', at + 0.14, 0.16, { y: 0 }, 'fall']];

export const beats = [
  // The sun had gone down. He took one of the stones there, and put it under his head.
  { verse: '1.28.11', lasts: 10.6, cues: [
    ['jacob', 0, 0, { up: 1 }], ...goes('jacob', 0, 2.4, { dx: -40 }), ['jacob', 1, 0, { face: -1 }], ['jacob', 1.5, 0, { face: 1 }], ['jacob', 2.5, 0, { pose: 'sits' }], ['sky', 2, 1.6, 'evening'],
    ['spiky', 3, 0.3, { up: 1 }, 'pop'], ...lies(3.5), ...jumps(4.1), ['spiky', 4.7, 0.5, { dx: 220, y: -60, turn: 260 }, 'out'], ['spiky', 5.2, 0.2, { up: 0 }],
    ['round', 5.2, 0.3, { up: 1 }, 'pop'], ...lies(5.7), ['round', 6.2, 1, { dx: 250, turn: 420 }, 'even'], ['jacob', 6.3, 0.12, { turn: 5 }], ['jacob', 6.6, 0, { pose: 'sits', turn: 0 }], ['round', 7.2, 0.2, { up: 0 }],
    ['pillow', 7.4, 0.3, { up: 1 }, 'pop'], ['jacob', 7.9, 0, { pose: 'lies', dx: -30 }], ['sky', 7.8, 1.6, 'night'], ['world', 7.8, 1.6, { night: 0.35 }],
  ] },
  // A stairway stood on the earth, and its top reached to heaven. God's angels went up and down on it.
  { verse: '1.28.12', lasts: 11.6, cues: [
    ['stairs', 0, 0, { up: 1 }], [STEPS.join(' '), 0.4, 0.3, { show: 1 }, 'smooth', 0.19], ['light', 3.2, 0, { up: 1 }], ['light', 3.2, 1.2, { show: 1, size: 1 }], ['stairs/halo', 3.6, 1.2, { show: 1 }], ['world', 3.2, 1.4, { night: 0.1 }],
    ...UP.flatMap(([name], i) => [[name, 4.2 + i * 2.6, 0.4, { up: 1 }], [name, 4.5 + i * 2.6, 5, { y: -520, dx: 0, size: 0.34 }, 'even'], [name, 8.8 + i * 2.4, 0.4, { show: 0 }]]),
    ...DOWN.flatMap(([name, dx], i) => [[name, 4 + i * 2.6, 0, { up: 1 }], [name, 4 + i * 2.6, 0.4, { show: 1 }], [name, 4.1 + i * 2.6, 5, { y: 0, dx, size: 1 }, 'even']]),
  ] },
  // «Your children shall be like the dust of the earth. I am with you, and will keep you wherever you go.»
  { verse: '1.28.15', lasts: 9.4, cues: [
    [[...UP, ...DOWN].map(([name]) => name).join(' '), 1.4, 0.6, { show: 0 }], ['light', 0.4, 2, { size: 1.7 }], ['dust-lights', 1.6, 0, { up: 1, y: -10 }], ['dust-lights', 1.6, 0.8, { show: 1 }], ['dust-lights', 2, 3.4, { y: -400, size: 2.4, z: 0.4 }], ['dust-lights', 4.4, 1, { show: 0 }], [MANY.join(' '), 3.4, 0, { up: 1 }], [MANY.join(' '), 3.4, 1.2, { show: 1 }, 'smooth', 0.5],
    // It comes all the way down to where he lies.
    ['light', 5.4, 2.2, { y: -230, dx: 26, z: 0.3, size: 0.8 }], ['world', 5.6, 1.6, { night: 0 }],
  ] },
  // Early in the morning he set the stone on end. «This is the house of God, and this is the gate of heaven.»
  { verse: '1.28.18', lasts: 10.4, cues: [
    ['light', 0.2, 1.2, { show: 0 }], [MANY.join(' '), 0.2, 1, { show: 0 }], [[...STEPS].reverse().join(' '), 0.2, 0.3, { show: 0 }, 'smooth', 0.08], ['stairs/halo', 0.2, 0.8, { show: 0 }], ['sky', 0.6, 1.6, 'sunrise'], ['jacob', 1.8, 0, { pose: 'wakes' }], ['jacob', 1.8, 0.14, { y: -18 }, 'out'], ['jacob', 1.94, 0.14, { y: 0 }, 'fall'], ['jacob', 2.8, 0, { pose: 'looks', dx: -34 }], ['jacob', 3.8, 0, { pose: 'kneels' }],
    ['pillow', 5, 0, { up: 0 }], ['pillar', 5, 0, { up: 1 }], ['jacob', 5, 0, { pose: 'lifts', dx: -48, face: 1 }], ['pillar', 5, 1.1, { turn: 0 }, 'smooth'], ...thump(6.1, 4), ...puff(1, 6.1, 40, 0.22, 0.6),
    ['jacob', 6.9, 0, { pose: 'pours', dx: -28 }], ['pillar/oil', 7.3, 0, { show: 1 }], ['pillar/oil', 7.3, 1.1, { size: 1 }, 'out'], ['jacob', 9, 0, { pose: 'bows', dx: -64 }], ['sky', 7.4, 1.6, 'morning'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('light').size *= 1 + 0.05 * swing(time, 2.4);
  of('light/rays').turn = time * 12;
  if (beat === STONES && since > 8) of('jacob').wide = 1 + 0.012 * swing(time, 1.6);
  for (const [name] of [...UP, ...DOWN]) of(name).turn = 1.6 * swing(time, 4, name.length);
  MANY.forEach((name, i) => { of(name).show *= 0.84 + 0.16 * swing(time, 1.6 + i * 0.3, i); });
}
