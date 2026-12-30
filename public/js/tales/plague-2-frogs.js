// The second plague, Exodus 7–8, as it is told at its stop on the walk (docs/claude/vandring.md).
// It is a moment: one frog, and then all of them. It is allowed to be funny.

import { sound, VOICE } from '../walk-kit.js';

const FROGS = Array.from({ length: 20 }, (_, i) => `frog-${i + 1}`);

export const cast = {
  river: { is: 'david-goliath/brook', over: -1 },
  aron: { is: { stands: 'aron.walk+staff', reaches: 'aron.point' }, shadow: 32, over: 1 },
  'palm-1': { is: 'palm', behind: true, shadow: 20 }, 'palm-2': { like: 'palm-1', behind: true, shadow: 20 },
  palace: { behind: true }, bed: { over: 1 }, oven: { over: 1 }, throne: { over: 1 },
  pharaoh: { is: { sits: 'pharaoh.throne', jumps: 'pharaoh.raise' }, over: 2 },
  'frog-1': { shadow: 26, over: 6 },
  ...Object.fromEntries(FROGS.slice(1).map((name) => [name, { like: 'frog-1', limbs: true, shadow: 26, over: 5 }])),
  ...VOICE,
};

/** Where they come from in the river, and where each of them lands: [from x, to x, to z, size]. */
const OUT = [[12, -4, 0.02, 1.55], [-150, -120, 0.04, 1], [140, 112, 0.02, 1.1], [-60, -62, -0.03, 1.15], [70, 58, 0.07, 0.95], [-190, -178, 0.12, 0.9], [180, 176, 0.1, 0.95], [-30, -96, 0.14, 0.85], [40, 98, 0.16, 0.85], [-110, -20, 0.13, 0.8], [110, 24, -0.05, 1.05], [-210, -226, 0, 1.15], [215, 232, 0, 1.15], [-85, -150, -0.05, 1.2], [90, 158, -0.05, 1.2], [-15, 0, 0.2, 0.7], [150, 140, 0.2, 0.75], [-165, -140, 0.2, 0.75], [60, 60, 0.21, 0.7], [-60, -70, 0.21, 0.7]];
/**
 * Where they land indoors, and when: [when, from x, to x, y, z, size]. The first ones look into it,
 * and the third sits down on the king himself.
 */
const IN = [[3.1, 330, 62, -158, 0.03, 0.9], [1.3, -66, -66, -210, 0.33, 0.62], [2.1, -300, -132, -47, 0.13, 0.72], [2.7, 300, 128, 0, 0, 0.95], [3.7, -300, -78, -40, 0.13, 0.7], [3.9, 300, 12, 0, 0.28, 0.6], [4, -300, -24, 0, -0.02, 1.05], [4.15, 320, 92, 0, -0.04, 1.1], [4.3, -320, -112, 0, 0, 1], [4.4, 320, 32, 0, 0.05, 0.8], [4.55, -320, -58, 0, 0.07, 0.8], [4.65, 320, 146, 0, 0.1, 0.85], [4.8, -320, -146, 0, 0.06, 0.9], [4.9, 330, 190, 0, 0.02, 1.1], [5, -330, -196, 0, 0.02, 1.1], [5.1, 330, 250, 0, 0.08, 0.95], [5.2, -330, -262, 0, 0.08, 0.95], [5.3, 330, 224, 0, 0.2, 0.75], [5.35, -330, -230, 0, 0.2, 0.75], [5.45, 320, 77, -207, 0.09, 0.66]];

export const first = {
  river: { z: 0.3, size: 1.5 }, aron: { x: -150, z: 0.16, pose: 'stands' },
  'palm-1': { x: -210, z: 0.7, size: 1.5 }, 'palm-2': { x: 216, z: 0.86, size: 1.5, face: -1 },
  ...Object.fromEntries(FROGS.map((name) => [name, { pose: 'sits' }])),
  palace: { z: 0.34 }, bed: { dx: -96, z: 0.15, size: 0.66 }, oven: { dx: 10, z: 0.3, size: 0.8 }, throne: { dx: 62, z: 0.1 }, pharaoh: { dx: 62, z: 0.04 },
  sky: { is: 'day' },
};

export const beats = [
  // Aaron stretches out his hand. One frog. Then the rest.
  { verse: '2.8.2', lasts: 7, cues: [
    ['palm-1 palm-2', 0.1, 0.7, { up: 1 }, 'pop', 0.15], ['river', 0.3, 0.8, { up: 1 }, 'pop'], ['aron', 0.7, 0.5, { up: 1 }, 'pop'],
    ['aron', 1.4, 0, { pose: 'reaches' }], ['aron', 4.5, 0, { face: -1, pose: 'stands', steps: 1 }], ['aron', 4.5, 1.5, { x: -330 }, 'even'],
    ['frog-1', 1.9, 0, { up: 1 }], ...sound(3.1, { x: -4, dx: -34, y: -70, z: 0, size: 0.4 }),
    ['world', 0, 0, { at: 'frog-1', up: 30 }], ['world', 2.3, 1, { zoom: 1.5 }], ['world', 3.9, 1.1, { zoom: 1 }],
    [FROGS.slice(1).join(' '), 4, 0, { up: 1 }, 'smooth', 0.09],
  ] },
  // In his bed, in the ovens, and on the king himself.
  { verse: '2.7.28', lasts: 8.4, cues: [
    [FROGS.join(' '), 0, 0, { up: 0 }], ['river aron palm-1 palm-2 voice', 0, 0.35, { up: 0 }],
    ['palace', 0.05, 0.7, { up: 1 }, 'pop'], ['bed oven throne pharaoh', 0.45, 0.5, { up: 1 }, 'pop', 0.09],
    ...IN.map(([at], i) => [FROGS[i], at, 0, { up: 1 }]),
    ['pharaoh', 3.72, 0, { pose: 'jumps' }], ['pharaoh', 3.72, 0.2, { y: -14 }, 'out'], ['pharaoh', 3.92, 0.2, { y: 0 }, 'fall'],
    ['pharaoh', 6, 0, { pose: 'sits' }],
    ['world', 0, 0, { at: 'pharaoh', up: 120, zoom: 1 }], ['world', 3.2, 0.9, { zoom: 1.2 }, 'out'], ['world', 5, 0.8, { zoom: 1 }], ['world', 6.2, 1.2, { zoom: 1.35 }],
    ...sound(7, { x: 0, dx: 32, y: -216, z: 0.02, size: 0.36 }),
  ] },
];

/** So many hops on the way, and it sits a little after each of them: how far it has come, how high it is, and whether it is in the air. */
function hopping(t, hops, high) {
  const n = Math.min(Math.floor(t * hops), hops - 1);
  const air = Math.min((t * hops - n) / 0.64, 1);
  return { along: (n + air) / hops, y: -high * 4 * air * (1 - air), pose: air > 0.02 && air < 0.98 ? 'leaps' : 'sits' };
}
const between = (a, b, t) => a + (b - a) * t;
/** One who is nearer than the road begins is lower in the picture. */
const nearer = (z) => Math.max(0, -z) * 300;

export function moves({ time, beat, since, of }) {
  FROGS.forEach((name, i) => {
    const it = of(name);
    if (beat === 0) {
      const [from, to, z, size] = OUT[i];
      const t = Math.min(Math.max((since - (i ? 4 + (i - 1) * 0.09 : 1.9)) / (i ? 1.5 : 0.8), 0), 1);
      const { along, y, pose } = hopping(t, i ? 3 : 1, i ? 46 : 110);
      Object.assign(it, { x: between(from, to, along), z: between(0.3, Math.max(0, z), along), y: y + nearer(z) * along, pose, size: size * (0.6 + 0.4 * along), face: to < from ? -1 : 1 });
    } else {
      const [at, from, to, up, z, size] = IN[i];
      const t = Math.min(Math.max((since - at) / 0.62, 0), 1);
      const { along, y, pose } = hopping(t, from === to ? 1 : 2, from === to ? 20 : 70);
      Object.assign(it, { dx: between(from, to, along), z: Math.max(0, z), y: up * Math.min(1, along * 1.6) + y + nearer(z), pose, size, face: to < from ? -1 : 1 });
      // The one on the king goes where he goes.
      if (i === 0 && t === 1) it.y += of('pharaoh').y;
    }
    // They swell when they sit, each in its own time.
    of(`${name}/throat`).size = 1 + 0.32 * Math.max(0, Math.sin(time * 5.4 + i * 1.7));
    // Some of them cannot sit still.
    if (it.pose === 'sits' && i > 2 && Math.sin(time * 1.9 + i * 2.6) > 0.82) it.y -= 16 * Math.abs(Math.sin(time * 9 + i));
  });
}
