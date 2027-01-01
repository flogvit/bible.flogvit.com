// The letter to Corinth, 1 Corinthians, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a body in many pieces. The pieces do not want to belong together, until there is a heart in the middle of them.
import { thump } from '../walk-kit.js';

const [PIECES, ONE, REMAINS] = [0, 1, 2];
/** Where each piece lies when they are not one: how far it is from its own place, and how it is turned. */
const LOOSE = { head: [96, 20, 30], 'arm-l': [-60, 70, -50], 'arm-r': [74, 90, 60], trunk: [-14, 60, 14], 'leg-l': [-70, -70, -70], 'leg-r': [60, 10, 50] };
const PARTS = Object.keys(LOOSE);
const each = PARTS.map((name) => `body/${name}`);

export const cast = {
  room: { is: 'last-supper/loft', behind: true, over: 0, lit: 'window' }, paul: { is: { tells: 'paulus.sittalk', sits: 'paulus.sit', thinks: 'paulus.sitsad', glad: 'paulus.sitraise' }, over: 5, sharp: 1.2, shadow: 28 }, scribe: { is: { writes: 'scribe.sit+openscroll' }, over: 5, shadow: 28 }, lamp: { is: 'resurrection/lamp', over: 8, lit: true }, sheet: { over: 3, sharp: 1.2 }, body: { over: 12, sharp: 1.3, lit: 'heart' }, eye: { over: 14, sharp: 1.3 }, ear: { over: 14, sharp: 1.3 }, glow: { is: 'jesus-birth/glow', over: 2, lit: true, sharp: 0.5 }, 'hurt-1': { over: 16, sharp: 1.3 },
  dark: { is: 'day-1/dark', over: 20 }, 'gong-1': { is: 'cymbals', over: 60, sharp: 1.2 }, mirror: { over: 60, sharp: 1.2 }, three: { over: 70, lit: true, sharp: 1.3 },
};

export const first = {
  room: { dx: 20, z: 0.72 }, paul: { dx: -96, z: 0.34 }, scribe: { dx: 104, z: 0.32, face: -1 }, lamp: { dx: 34, y: 0, z: 0.26 }, sheet: { dx: 0, y: -250, z: 0.46, size: 0.2, show: 0 }, body: { dx: 0, y: -120, z: 0.3, size: 0.86, show: 0 }, 'body/heart': { show: 0, size: 0.2 }, ...Object.fromEntries(PARTS.map((name) => [`body/${name}`, { x: 0, y: 40, size: 0.2, show: 0 }])), eye: { dx: -70, y: -340, z: 0.29, size: 0.2, show: 0 }, ear: { dx: 70, y: -330, z: 0.29, size: 0.2, show: 0 }, glow: { dx: 0, y: -240, z: 0.5, size: 0.4, show: 0 }, 'hurt-1': { dx: 26, y: -120, z: 0.28, show: 0 },
  dark: { z: 0.1, show: 0 }, 'gong-1': { dx: 0, y: -210, z: 0.3, size: 3, show: 0 }, mirror: { dx: 0, y: -60, z: 0.3, size: 1.5, show: 0 }, 'mirror/clear': { show: 0 }, three: { dx: 0, y: -150, z: 0.28, size: 1.3, show: 0 }, 'three/faith': { show: 0 }, 'three/hope': { show: 0 }, 'three/love': { show: 0, size: 0.4 }, world: { far: 0 }, sky: { is: 'evening' },
};

export const beats = [
  // «If the foot should say: Because I am not a hand, I do not belong to the body, it belongs to the body all the same.» «The eye cannot say to the hand: I have no need of you.»
  { verse: '46.12.15-21', lasts: 16.6, cues: [
    ['room', 0, 0.4, { up: 1 }], ['paul scribe lamp', 0.2, 0.4, { up: 1 }], ['paul', 1, 0, { pose: 'tells' }], ['sheet', 1.4, 0, { up: 1 }], ['sheet', 1.4, 0.9, { show: 1, size: 1.06, y: -130 }], ['body eye ear', 3, 0, { up: 1 }], ['body', 3, 0, { show: 1 }], ...PARTS.map((name, i) => [`body/${name}`, 3 + i * 0.35, 0.7, { x: LOOSE[name][0], y: LOOSE[name][1], turn: LOOSE[name][2], size: 1, show: 1 }, 'pop']), ['eye', 5, 0.6, { show: 1, size: 1.1 }, 'pop'], ['ear', 5.4, 0.6, { show: 1, size: 1.1 }, 'pop'], ['paul', 5.6, 0, { pose: 'sits' }],
    ['body/leg-l', 7, 0.5, { x: -120, y: -40, turn: -110 }], ['body/arm-r', 7.2, 0.4, { x: 36, y: 60 }], ...thump(7.6, 2), ['body/head', 7.6, 0.6, { x: 120, y: -30, turn: 60 }], ['eye', 9, 0.5, { dx: -14, y: -300 }], ['body/arm-l', 9.2, 0.4, { x: -10, y: 40, turn: -20 }], ['eye', 9.6, 0.5, { dx: -104, y: -360, turn: -20 }], ['body/arm-l', 9.6, 0.5, { x: -80, y: 90, turn: -70 }], ['ear', 11, 0.4, { dx: 30 }], ['body/leg-r', 11.2, 0.5, { x: 100, y: 40, turn: 90 }], ['ear', 11.5, 0.6, { dx: 112, turn: 24 }], ['paul', 12.6, 0, { pose: 'thinks' }], ['paul', 14.6, 0, { pose: 'tells' }],
  ] },
  // «If one part suffers, all the parts suffer with it. If one part is honoured, all are glad with it. You are the body of Christ, and each of you is a part of it.»
  { verse: '46.12.26-27', lasts: 13.4, cues: [
    ['glow', 0.4, 0, { up: 1 }], ['glow', 0.4, 2, { show: 0.8, size: 1 }], ['body/heart', 0.6, 1, { show: 1, size: 1.4 }], ...PARTS.map((name, i) => [`body/${name}`, 1.4 + i * 0.3, 0.8, { x: 0, y: 0, turn: 0 }]), ['eye ear', 3, 0.7, { dx: 0, y: -300, size: 0.3 }], ['eye ear', 3.5, 0.3, { show: 0 }], ['body', 3.4, 0.2, { size: 0.92 }], ['body', 3.6, 0.3, { size: 0.86 }], ['paul', 4, 0, { pose: 'sits' }], ['hurt-1', 5.4, 0, { up: 1, show: 1 }], ['body/leg-r', 5.4, 0.3, { turn: -14, y: -8 }], [each.join(' '), 5.8, 0.5, { show: 0.55 }], ['body/head', 5.9, 0.5, { turn: 12, y: 6 }], ['body/arm-l', 6.2, 0.7, { turn: -34 }], ['body/arm-r', 6.2, 0.7, { turn: 24 }], ['hurt-1', 7.6, 0.5, { show: 0 }], ['body/leg-r', 8, 0.5, { turn: 0, y: 0 }], [each.join(' '), 8.2, 0.7, { show: 1 }], ['body/head', 8.2, 0.5, { turn: 0, y: 0 }], ['body/arm-l', 8.8, 0.6, { turn: 128 }], ['body/arm-r', 8.8, 0.6, { turn: -128 }], ['glow', 8.6, 1.4, { size: 1.4, show: 1 }], ['paul', 9.6, 0, { pose: 'glad' }], ['body sheet', 12, 0.9, { show: 0 }],
  ] },
  // «Now we see in a mirror, dimly, but then face to face. So these three remain: faith, hope and love. But the greatest of them is love.»
  { verse: '46.13.12-13', lasts: 15, cues: [
    ['dark', 0, 0, { up: 1 }], ['dark', 0, 1, { show: 1 }], ['gong-1', 0.6, 0, { up: 1 }], ['gong-1', 0.6, 0.4, { show: 1 }], ...[1.2, 1.8, 2.4].flatMap((at) => [['gong-1', at, 0.1, { size: 3.3, turn: 5 }], ['gong-1', at + 0.1, 0.3, { size: 3, turn: -3 }], ...thump(at, 2)]), ['gong-1', 2.9, 0.5, { show: 0, y: -60 }], ['mirror', 3.4, 0, { up: 1 }], ['mirror', 3.4, 0.7, { show: 1 }], ['mirror/clear', 5.6, 1.8, { show: 1 }], ['mirror/dim', 6.6, 0.8, { show: 0 }], ['mirror', 9, 0.8, { show: 0, size: 1.8 }], ['three', 9.4, 0, { up: 1, show: 1 }], ['three/faith', 9.6, 0.7, { show: 1 }], ['three/hope', 10.2, 0.7, { show: 1 }], ['three/love', 10.8, 0.7, { show: 1, size: 1 }, 'pop'], ['three/love', 12.2, 1.6, { size: 1.5 }], ['three/faith', 12.2, 1.6, { x: -20 }], ['three/hope', 12.2, 1.6, { x: 20 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('lamp/flame').turn += 4 * swing(time, 6);
  if (beat === PIECES) for (const [i, name] of each.entries()) { of(name).y += 4 * swing(time, 1.4, i * 1.1); of(name).turn += 2.4 * swing(time, 1.1, i); }
  if (beat === ONE) { of('body').y += 3 * swing(time, 1.4); of('body/heart').size *= 1 + 0.1 * swing(time, 4.4); }
  if (beat === REMAINS) of('three/love').size *= 1 + 0.04 * swing(time, 4.4);
}
