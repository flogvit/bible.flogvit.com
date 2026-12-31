// The fourth day, Genesis 1,14–19, as it is told at its stop on the walk (docs/claude/vandring.md).
// It is a moment: day and night go round once. The bead of the day stands in the middle, and shows
// the same as the sky: its light half looks at the sun, and its dark half at the moon.

import { days, made } from '../walk-kit.js';

const DAY = days(4);
const WORLD = made();
/** When the lights are hung up, and the time they take: from the morning sun to the evening, through the night, and up again. */
const [HUNG, WAY] = [0.9, [[0, 0.24], [3.9, 1.0], [8.3, 2.0], [11.4, 2.32], [14, 2.38]]];
const STARS = [[-150, -500, 0.5], [92, -470, 0.62], [-54, -520, 0.42], [180, -505, 0.46], [-104, -424, 0.4], [30, -430, 0.5], [146, -400, 0.4], [-190, -390, 0.46], [-20, -372, 0.36], [104, -350, 0.4], [-140, -340, 0.36], [200, -340, 0.38], [-250, -470, 0.5], [270, -440, 0.5], [340, -500, 0.44], [-330, -400, 0.42], [-72, -466, 0.32], [58, -528, 0.34]];
const FLOWERS = [['flower-1', -166, 0.02, 1.02], ['flower-2', 90, 0.06, 0.86], ['flower-3', 164, 0, 1.06], ['flower-4', -98, 0.09, 0.84], ['flower-5', 262, 0.05, 1], ['flower-6', -268, 0.06, 0.96], ['flower-7', 356, 0.02, 1.05], ['flower-8', -372, 0.03, 1.05]];
const OUT = 2.6;

export const cast = {
  ...DAY.cast, ...WORLD.cast, sun: { lit: true, sharp: 1 }, moon: { lit: true, sharp: 1 },
  ...Object.fromEntries(STARS.map((_, i) => [`star-${i + 1}`, { ...(i ? { like: 'star-1' } : { is: 'joseph-sold/star-1' }), behind: true, lit: true, sharp: 0.8 }])),
  ...Object.fromEntries(FLOWERS.map(([name], i) => [name, { ...(i > 1 && { like: `flower-${(i % 2) + 1}`, limbs: true }), behind: true, over: 8 }])),
};

export const first = {
  ...DAY.first, ...WORLD.first, sun: { z: OUT, size: 0.1 }, moon: { z: OUT, size: 2.9, show: 0 }, ...Object.fromEntries(STARS.map(([x, y], i) => [`star-${i + 1}`, { x, y, z: 0.9, size: 0.05, show: 0 }])),
  ...Object.fromEntries(FLOWERS.flatMap(([name, x, z, size]) => [[name, { x, z, size }], [`${name}/open`, { size: 0.1, show: 0 }]])),
  world: { far: 0, bare: 1 }, sky: { is: 'thirdday' },
};

const opens = (at) => FLOWERS.flatMap(([name], i) => [[`${name}/shut`, at + i * 0.09, 0.15, { show: 0 }], [`${name}/open`, at + i * 0.09, 0, { show: 1 }], [`${name}/open`, at + i * 0.09, 0.5, { size: 1 }, 'pop']]);
const shuts = (at) => FLOWERS.flatMap(([name], i) => [[`${name}/open`, at + i * 0.09, 0.4, { size: 0.3 }], [`${name}/open`, at + i * 0.09 + 0.3, 0.1, { show: 0 }], [`${name}/shut`, at + i * 0.09 + 0.25, 0.15, { show: 1 }]]);

export const beats = [
  // The greater light to rule the day, and the lesser one to rule the night, and the stars.
  { verse: '1.1.16', lasts: 8.6, cues: [
    [WORLD.all, 0, 0, { up: 1 }], [FLOWERS.map(([name]) => name).join(' '), 0.1, 0.4, { up: 1 }, 'pop', 0.05],
    ['sun', HUNG, 0, { up: 1 }], ['sun', HUNG, 0.7, { size: 3.1 }, 'pop'], ...opens(HUNG + 0.3), ['bead-4', 1.3, 0, { up: 1, dx: 0, y: -236, size: 0.1 }], ['bead-4', 1.3, 0.5, { size: 3.4 }, 'pop'],
    ['sky', 4, 0.9, 'evening'], ['world', 4, 1.6, { night: 0.34 }], ['moon', 4.3, 0, { up: 1, show: 1 }], ...shuts(4.7), ['sky', 5.2, 0.9, 'starry'],
    ...STARS.flatMap(([, , size], i) => [[`star-${i + 1}`, 5.1 + i * 0.13, 0, { up: 1, show: 1 }], [`star-${i + 1}`, 5.1 + i * 0.13, 0.4, { size }, 'pop']]),
  ] },
  // There was evening, and there was morning.
  { verse: '1.1.18', lasts: 5.6, cues: [
    ['sky', 0, 0.9, 'evening'], ...STARS.map((_, i) => [`star-${i + 1}`, 0.1 + (i % 6) * 0.1, 0.5, { show: 0 }]), ['sky', 1.1, 0.9, 'thirdday'], ['world', 0.6, 1.2, { night: 0 }], ...opens(1.5), ['moon', 1, 0.4, { show: 0 }],
    ...DAY.hangs(2.9),
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
/** How far round it has come, in half turns: 0 is where the sun comes up, and 1 where it goes down. */
function turned(time) {
  const at = Math.max(0, time - HUNG);
  const i = Math.max(1, WAY.findIndex(([when]) => when > at));
  const [[t0, a0], [t1, a1]] = [WAY[i - 1], WAY[i]];
  return a0 + ((a1 - a0) * (at - t0)) / (t1 - t0);
}

export function moves({ time, beat, since, of }) {
  WORLD.moves(of, time);
  const round = turned(time) * Math.PI;
  const sun = { x: -Math.cos(round) * 640, y: -262 - Math.sin(round) * 540 };
  Object.assign(of('sun'), sun);
  Object.assign(of('moon'), { x: -sun.x, y: -524 - sun.y });
  of('sun/rays').turn = time * 14;
  // It looks at the sun until it is hung up with the others.
  if (beat === 0 || since < 3.1) of('bead-4').turn = (round * 180) / Math.PI - 180;
  else of('bead-4').turn = 360 + Math.max(0, 1 - (since - 3.1) / 0.7) * ((round * 180) / Math.PI - 540);
  const day = Math.sin(round) > 0;
  FLOWERS.forEach(([name, x], i) => { of(name).turn += (day ? Math.max(-20, Math.min(20, (sun.x * 0.4 - x) / 11)) : 0) + 2 * swing(time, 1.6, i); });
  STARS.forEach((_, i) => { of(`star-${i + 1}`).size *= 1 + 0.12 * swing(time, 2.2 + (i % 5) * 0.3, i); });
}
