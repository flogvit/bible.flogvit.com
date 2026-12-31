// Jeremiah is called, Jeremiah 1, as it is told at its stop on the walk (docs/claude/vandring.md).
// A boy says he is too young. He is given words, a branch in blossom, and a pot that boils over.

import { thump } from '../walk-kit.js';

const [CALL, SEES] = [0, 1];
const BUDS = Array.from({ length: 8 }, (_, i) => `b${i + 1}`);

export const cast = {
  jeremiah: { is: { sits: 'jeremia.sit:young,h1,bare', looks: 'jeremia.sitback:young,h1,bare', no: 'jeremia.sitsad:young,h1,bare', kneels: 'jeremia.kneel:young,h1,bare', stands: 'jeremia.stand:young,h1,bare', sees: 'jeremia.up:young,h1,bare' }, over: 6, shadow: 32 }, light: { is: 'fall/light', over: 3, lit: true, sharp: 0.7 }, touch: { over: 8, lit: true, sharp: 0.7 }, almond: { over: 9, sharp: 1.2 }, cauldron: { behind: true, lit: 'spill', over: 2, sharp: 0.9 }, spill: { is: 'elijah-horeb/wildfire', behind: true, over: 1, lit: true, sharp: 0.6 },
};

export const first = {
  jeremiah: { dx: -6, z: 0.26, size: 0.86, pose: 'sits' }, light: { dx: 8, y: -540, z: 0.5, size: 0.5, show: 0 }, touch: { dx: 6, y: -72, z: 0.24, size: 1, show: 0 }, almond: { dx: -88, y: -220, z: 0.2, size: 0.9, show: 0 }, ...Object.fromEntries(BUDS.map((name) => [`almond/${name}`, { size: 0.1, show: 0 }])), cauldron: { dx: 230, y: -10, z: 2, size: 2.2, show: 0 }, 'cauldron/spill': { show: 0, size: 0.1 }, spill: { z: 2.1, y: 130, size: 0.6, show: 0 }, world: { far: 0 }, sky: { is: 'starry' },
};

export const beats = [
  // «Before you came out of the womb I set you apart.» «I cannot speak, for I am only a boy.» He touched my mouth.
  { verse: '24.1.9', lasts: 12.6, cues: [
    ['jeremiah', 0, 0.4, { up: 1 }], ['world', 0, 0, { night: 0.18 }], ['light', 0.8, 0, { up: 1 }], ['light', 0.8, 1.6, { show: 1, y: -400 }, 'out'], ['jeremiah', 2.2, 0, { pose: 'looks' }], ['jeremiah', 4, 0, { pose: 'no' }], ['jeremiah', 4, 0, { sways: 5 }], ['jeremiah', 6, 0, { sways: 0, pose: 'kneels' }], ['jeremiah', 6, 0.3, { dx: -10 }], ['touch', 6.8, 0, { up: 1 }], ['touch', 6.8, 1, { show: 1 }], ...thump(7.8, 2), ['world', 7, 1.6, { night: 0 }], ['touch', 9.6, 1.2, { show: 0 }], ['jeremiah', 10.4, 0, { pose: 'stands' }], ['jeremiah', 10.4, 0.5, { size: 0.98 }], ['light', 10.6, 1.4, { show: 0 }],
  ] },
  // «What do you see, Jeremiah?» «I see an almond branch.» «You have seen rightly. I watch over my word.»
  { verse: '24.1.12', lasts: 13, cues: [
    ['sky', 0, 1.2, 'morning'], ['jeremiah', 0.6, 0, { pose: 'sees' }], ['jeremiah', 0, 0.8, { dx: -60 }], ['almond', 0.4, 0, { up: 1 }], ['almond', 0.4, 0.8, { show: 1 }], ...BUDS.flatMap((name, i) => [[`almond/${name}`, 1.6 + i * 0.42, 0, { show: 1 }], [`almond/${name}`, 1.6 + i * 0.42, 0.5, { size: 1 }, 'pop']]),
    // The other thing he sees: a pot, tipping from the north.
    ['cauldron', 6.4, 0, { up: 1 }], ['cauldron', 6.4, 0.8, { show: 1 }], ['jeremiah', 6.8, 0, { pose: 'stands', face: 1 }], ['cauldron', 7.4, 1.4, { turn: -24 }], ['cauldron/spill', 8.2, 0, { show: 1 }], ['cauldron/spill', 8.2, 0.8, { size: 1 }, 'fall'], ['sky', 7.6, 1.4, 'red'], ['spill', 8.8, 0, { up: 1, show: 1 }], ['spill', 8.8, 2.6, { y: 30 }, 'out'], ['world', 8.4, 0.5, { shake: 3 }], ['world', 10, 1, { shake: 0 }], ['world', 9, 2, { night: 0.2 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('light/rays').turn = time * 12;
  if (beat === CALL) of('touch').wide = 1 + 0.08 * swing(time, 4);
  if (beat === SEES) { of('almond').turn = 1.4 * swing(time, 1.3); of('cauldron/steam').y = -4 * Math.abs(swing(time, 2)); if (since > 8.8) { of('spill/back').x = 26 * swing(time, 3); of('spill/front').x = -30 * swing(time, 3.7); } }
}
