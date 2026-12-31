// Jacob comes to Egypt, Genesis 45,25–46,30, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is the torn coat. He has kept it for more than twenty years. He takes it with him
// on the wagon, and lets go of it when he no longer needs it.

import { goes, sound, thump, VOICE } from '../walk-kit.js';

const [NEWS, WAGONS, FEAR, MEETS] = [0, 1, 2, 3];
const SONS = ['juda', 'ruben', 'benjamin', 'dan', 'asjer'];
const sons = SONS.map((_, i) => `son-${i + 1}`).join(' ');

export const cast = {
  ...VOICE, tent: { is: 'joseph-sold/tent', behind: true, over: -4 }, 'sheep-1': { is: 'grazing', over: 1, shadow: 60 }, hills: { is: 'joseph-sold/hills', behind: true, sharp: 0.6, travels: 200 },
  jacob: { is: { sits: 'jakob-israel.sitsad', no: 'jakob-israel.sit', stands: 'jakob-israel.staff+staff', lifts: 'jakob-israel.raise', reaches: 'jakob-israel.reach', holds: 'jakob-israel.reach', weeps: 'jakob-israel.weep', prays: 'jakob-israel.plead' }, over: 5, shadow: 30 }, lap: { is: 'joseph-sold/lap', over: 6 }, torn: { is: 'joseph-sold/torn', over: 7 },
  ...Object.fromEntries(SONS.map((who, i) => [`son-${i + 1}`, { is: { runs: `${who}.run`, points: `${who}.point`, stands: `${who}.stand`, walks: `${who}.walk` }, over: 4 + (i % 2), shadow: 28 }])),
  'cart-1': { is: 'x-oxwagon', over: 3, shadow: 90 }, 'cart-2': { like: 'cart-1', over: 2, shadow: 90 }, 'kid-1': { is: 'child.childup', limbs: false, over: 2 }, 'kid-2': { is: 'girl2.raise', limbs: false, over: 2 }, light: { is: 'fall/light', over: 6, sharp: 0.7 }, pyramids: { is: 'pyramid', behind: true, over: 0 },
  car: { is: 'elijah-baal/car', over: 4 }, joseph: { is: { rides: 'josef-gt.stand:linen/saffron,curls,royal', runs: 'josef-gt.run:linen/saffron,curls,royal', holds: 'josef-gt.reach:linen/saffron,curls,royal', weeps: 'josef-gt.weep:linen/saffron,curls,royal' }, over: 6, shadow: 30 },
};

export const first = {
  tent: { dx: -20, z: 0.8, size: 1.05 }, 'tent/glow': { show: 0 }, 'sheep-1': { dx: 190, z: 0.5, size: 0.8 }, hills: { z: 1.3, dx: 200 }, jacob: { dx: -58, z: 0.26, pose: 'sits' }, lap: { dx: -58, y: -2, z: 0.255, size: 0.9 }, torn: { dx: -20, y: -6, z: 0.2, show: 0 }, ...Object.fromEntries(SONS.map((_, i) => [`son-${i + 1}`, { dx: 260 + i * 46, z: 0.2 + (i % 3) * 0.07, face: -1, pose: 'runs' }])),
  'cart-1': { dx: 420, z: 0.36, face: -1, size: 1.1 }, 'cart-2': { dx: 640, z: 0.5, face: -1 }, 'kid-1': { dx: 0, y: -62, z: 0.365 }, 'kid-2': { dx: 0, y: -62, z: 0.365 }, light: { dx: 40, y: -560, z: 0.7, size: 0.5, show: 0 }, voice: { dx: 20, y: -250, z: 0.6, face: -1 }, pyramids: { dx: 60, z: 1.28, size: 3 },
  car: { dx: 420, z: 0.34, size: 0.8, face: -1 }, joseph: { dx: 420, z: 0.34, size: 0.9, face: -1, pose: 'rides' }, world: { far: 0, bare: 1 }, sky: { is: 'fog' },
};

export const beats = [
  // «Joseph is still alive!» But his heart stood still, for he did not believe them.
  { verse: '1.45.26', lasts: 8.6, cues: [
    ['tent sheep-1 hills', 0, 0.4, { up: 1 }], ['jacob lap', 0.2, 0.4, { up: 1 }, 'pop'], [sons, 1, 0, { up: 1 }], ...SONS.map((_, i) => [`son-${i + 1}`, 1 + i * 0.1, 1.5, { dx: [22, 62, 98, 132, 170][i] }, 'even']), [sons, 2.7, 0, { pose: 'points', face: 1 }], [sons, 2.7, 0, { jumps: 3 }], ...sound(2.8, { dx: 0, y: -130, z: 0.24, face: -1 }), [sons, 4, 0.2, { jumps: 0 }],
    ['jacob', 3.6, 0, { pose: 'no' }], ['jacob', 4.4, 0, { face: -1 }], ['jacob', 4.8, 0, { face: 1 }], ['jacob', 5.2, 0, { face: -1 }], ['jacob', 5.8, 0, { pose: 'sits' }], ['world', 5.2, 1.6, { night: 0.35 }], [sons, 5.6, 0, { pose: 'stands', face: -1 }], ['world', 5.2, 0, { at: 'jacob', up: 50 }], ['world', 5.3, 2, { zoom: 1.2 }],
  ] },
  // But when he saw the wagons that Joseph had sent to carry him, their father's spirit revived.
  { verse: '1.45.27', lasts: 8.8, cues: [
    [sons, 0.2, 0, { pose: 'points', face: 1 }], ['cart-1 cart-2', 0.2, 0, { up: 1 }], ['cart-1', 0.2, 2.6, { dx: 104 }, 'even'], ['cart-2', 0.2, 3, { dx: 214 }, 'even'], [sons, 1.6, 0.7, { dx: -110 }], ['son-1', 1.6, 0.7, { dx: 6 }], ['son-2', 1.6, 0.7, { dx: -120 }], ['son-3', 1.6, 0.7, { dx: 40 }], ['jacob', 2.6, 0, { pose: 'no', face: 1 }], ['sky', 2.8, 1.8, 'morning'], ['world', 2.8, 1.6, { night: 0, zoom: 1 }],
    ['jacob', 4, 0, { pose: 'stands' }], ['lap', 4, 0, { show: 0 }], ['torn', 4, 0, { up: 1, show: 1, dx: -34, y: -40, z: 0.25, size: 0.62 }], ['jacob', 4, 0.16, { y: -10 }, 'out'], ['jacob', 4.16, 0.18, { y: 0 }, 'fall'], ['jacob', 5.2, 0, { pose: 'lifts' }], ['torn', 5.2, 0.2, { dx: -30, y: -150 }], [sons, 5.2, 0, { jumps: 4 }], [sons, 7, 0.2, { jumps: 0 }], ['air', 5, 0.8, { petals: 0.4 }],
  ] },
  // «Do not be afraid to go down to Egypt. I myself will go with you.»
  { verse: '1.46.3', lasts: 10.6, cues: [
    ['tent sheep-1', 0, 0.5, { up: 0 }], ['air', 0, 0.5, { petals: 0 }], ['cart-1', 0.4, 0, { face: 1, dx: -40, z: 0.3 }], ['cart-2', 0.4, 0, { face: 1, dx: -250, z: 0.3 }], ['jacob', 0.4, 0, { pose: 'no', dx: -76, y: -62, z: 0.305, face: 1 }], ['torn', 0.4, 0, { show: 0 }], ['lap', 0.4, 0, { up: 1, show: 1, dx: -76, y: -64, z: 0.302 }], ['kid-1', 0.4, 0, { up: 1, dx: -34, y: -62, z: 0.306 }], ['kid-2', 0.4, 0, { up: 1, dx: -118, y: -62, z: 0.306 }],
    [sons, 0.4, 0, { pose: 'walks', face: 1 }], ...SONS.map((_, i) => [`son-${i + 1}`, 0.4, 0, { dx: [138, 176, 104, -176, -210][i], z: 0.17 }]), ['hills', 0.4, 9.6, { dx: -300 }, 'even'], ['sky', 0.8, 1.6, 'dusk'], ['sky', 2.6, 1.2, 'night'], ['world', 2.6, 1, { night: 0.3 }],
    ['light', 3.4, 0, { up: 1 }], ['light', 3.4, 1.2, { show: 1, y: -350 }, 'out'], ...sound(4, { dx: 14, y: -300, z: 0.6 }), ['jacob', 4.4, 0, { pose: 'prays' }], ['light', 6.6, 1.4, { show: 0 }], ['sky', 6.8, 1.6, 'gold'], ['world', 6.8, 1.4, { night: 0 }], ['jacob', 7, 0, { pose: 'no' }], ['pyramids', 7.4, 0.7, { up: 1 }],
  ] },
  // He threw his arms round his neck, and wept there a long time.
  { verse: '1.46.29', lasts: 11, cues: [
    ['cart-1', 0, 0.8, { dx: -150 }, 'even'], ['jacob lap', 0, 0.8, { dx: -186 }, 'even'], ['kid-1', 0, 0.8, { dx: -144 }, 'even'], ['kid-2', 0, 0.8, { dx: -228 }, 'even'], ['car joseph', 0.4, 0, { up: 1 }], ['car', 0.4, 1.7, { dx: 116 }, 'even'], ['joseph', 0.4, 1.7, { dx: 138, y: -40 }, 'even'], ['jacob', 1.6, 0, { pose: 'stands', y: 0, dx: -60, z: 0.22 }], ['lap', 1.6, 0, { show: 0 }], ['torn', 1.6, 0, { show: 1, dx: -34, y: -42, z: 0.21, size: 0.62 }], [sons, 0.6, 0, { pose: 'stands' }],
    ['joseph', 2.3, 0, { pose: 'runs', y: 0, size: 1, z: 0.22 }], ['joseph', 2.3, 1, { dx: 6 }, 'even'], ['jacob', 2.7, 0, { pose: 'reaches' }], ['torn', 2.8, 0.6, { y: 0, dx: -20, turn: 60 }, 'fall'], ['joseph', 3.3, 0, { pose: 'holds', dx: -12 }], ['jacob', 3.3, 0.3, { dx: -46 }], ...thump(3.3, 2), ['jacob joseph', 3.8, 4.6, { sways: 4 }], ['world', 3.6, 0, { at: 'jacob', up: 70 }], ['world', 3.8, 3, { zoom: 1.25 }], ['torn', 5.6, 1, { show: 0 }], ['jacob', 6.4, 0, { pose: 'weeps' }], ['sky', 5.4, 2, 'dusk'], ['world', 8.8, 1.8, { zoom: 1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('light').size *= 1 + 0.05 * swing(time, 2.4);
  of('light/rays').turn = time * 12;
  if (beat === FEAR) for (const name of ['cart-1', 'cart-2', 'jacob', 'lap', 'kid-1', 'kid-2']) of(name).y -= 2.4 * Math.abs(swing(time, 5));
  if (beat === MEETS && since < 2.1) for (const name of ['car', 'joseph']) of(name).y -= 4 * Math.abs(swing(time, 9));
}
