// The first day, Genesis 1,2–5, as it is told at its stop on the walk (docs/claude/vandring.md).
// It is a moment. Nothing is there but water in the dark, and the Spirit of God hovering over it.
// Then there is light, and the picture is half night and half day. That is what the first bead is,
// and there is one for each of the seven days (`days` in walk-kit.js).

import { days } from '../walk-kit.js';

const DAY = days(1);
const SEA = [[1.2, 0, 1.5], [0.7, 6, 1.25], [0.32, 14, 1], [0.04, 70, 1]];
const WAVES = SEA.map((_, i) => `wave-${i + 1}`);

export const cast = {
  ...DAY.cast,
  ...Object.fromEntries(WAVES.map((name, i) => [name, i ? { like: 'wave-1', behind: true, sharp: 0.7, over: i } : { is: 'jonah-nineveh/wave-1', behind: true, sharp: 0.7, over: i }])),
  dawn: { lit: true, over: -4, sharp: 0.5 }, dark: { over: 30, lit: true, sharp: 0.3, travels: 400 }, gloom: { like: 'dark', over: 1, lit: true, sharp: 0.3, travels: 100 }, shimmer: { over: 36, lit: true },
  halo: { is: 'jesus-birth/glow', over: 38, lit: true, sharp: 0.6 }, dove: { is: 'flood/dove', over: 40, lit: true, sharp: 1.4 },
};

export const first = {
  ...DAY.first, ...Object.fromEntries(SEA.map(([z, y, wide], i) => [WAVES[i], { y, z, wide }])),
  dawn: { dx: 30, y: -262, z: 1.6, size: 0.02 }, dark: { dx: -1300, z: 0 }, gloom: { z: 0, show: 0.8 }, shimmer: { dx: -420, y: 4, z: 0.3, show: 0.5 },
  halo: { dx: -420, y: -220, z: 0.31, size: 0.34, show: 0.5 }, dove: { dx: -420, y: -220, z: 0.3, size: 1 }, 'dove/leaf': { show: 0 },
  world: { far: 0, bare: 1, night: 0.84 }, sky: { is: 'void' },
};

export const beats = [
  // Darkness over the deep, and the Spirit of God over the water.
  { verse: '1.1.2', lasts: 5.4, cues: [
    [`${WAVES.join(' ')} gloom`, 0, 0.6, { up: 1 }], ['dove halo shimmer', 0.5, 0, { up: 1 }], ['dove halo shimmer', 0.5, 3.4, { dx: -14 }, 'out'], ['world', 0.4, 0, { at: 'dove', up: 0 }], ['world', 0.6, 4.6, { zoom: 1.14 }],
  ] },
  // «Let there be light.» And God parted the light from the dark.
  { verse: '1.1.3', lasts: 9.6, cues: [
    ['dove halo', 0.1, 0.9, { y: -262 }], ['dawn', 0.7, 0, { up: 1 }], ['dawn', 0.7, 2.2, { size: 3.4 }], ['sky', 1, 1.8, 'firstlight'], ['world', 0.9, 1.9, { night: 0, zoom: 1 }], ['gloom', 0.9, 1.7, { show: 0 }], ['dawn', 2.4, 1, { show: 0 }], ['shimmer', 1.2, 1.2, { show: 0 }], ['halo', 1.4, 1, { show: 0.2 }],
    ['dark', 2.6, 0, { up: 1 }], ['dark', 2.7, 1.3, { dx: -900 }], ['dove halo', 2.9, 1.2, { dx: 96, y: -196 }],
    // Evening, and morning.
    ['bead-1', 4.2, 0, { up: 1, dx: 0, y: -300, size: 0.1 }], ['bead-1', 4.2, 0.6, { size: 5 }, 'pop'], ['bead-1', 5.3, 2.1, { turn: 360 }], ['dark', 5.3, 0.9, { dx: 0 }], ['dark', 6.4, 1.1, { dx: 1300 }], ['dark', 7.6, 0, { up: 0 }],
    ...DAY.hangs(7.6), ['dove halo', 7.2, 2.2, { dx: 330, y: -330, z: 1.5 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, of }) {
  SEA.forEach(([, , wide], i) => {
    const one = 90 * wide;
    of(WAVES[i]).dx = ((((time * (i % 2 ? 24 : -18)) % one) + one) % one) - one / 2;
    of(WAVES[i]).y += 7 * swing(time, 1.1, i * 1.7);
  });
  // It hovers: long, slow strokes.
  const dove = of('dove');
  const rise = 7 * swing(time, 2.1);
  dove.y += rise;
  of('halo').y += rise;
  of('halo').size *= 1 + 0.05 * swing(time, 1.6);
  of('dove/wing-f').turn += 20 * swing(time, 2.1, 1.2);
  of('dove/wing-b').turn += 16 * swing(time, 2.1, 1);
  of('shimmer').wide = 1 + 0.12 * swing(time, 3);
}
