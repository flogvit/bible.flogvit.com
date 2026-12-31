// They lay him in a tomb, John 19 and Matthew 27, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a white cloth, and two who see where it is laid.
import { DUST, puff, thump } from '../walk-kit.js';

const [DOWN, LAID, SEALED] = [0, 1, 2];
/** The mouth of the tomb, and where the stone lies when it is open. */
const [MOUTH, AWAY] = [46, 186];
const WOMEN = 'magdalene other';

export const cast = {
  golgotha: { is: 'crucifixion/golgotha', behind: true, over: 0 }, cross: { is: 'crucifixion/hung', behind: true, over: 3 }, linen: { over: 6, sharp: 1.2 }, shroud: { over: 6, lit: true, sharp: 1.2 }, joseph: { is: { holds: 'josef-arimatea.up', walks: 'josef-arimatea.walk', bears: 'josef-arimatea.give', bends: 'josef-arimatea.bend', pushes: 'josef-arimatea.pull', stands: 'josef-arimatea.back' }, over: 7, shadow: 30 }, nicodemus: { is: { bears: 'nikodemus.carry+sack', holds: 'nikodemus.up', carries: 'nikodemus.give', walks: 'nikodemus.walk', pushes: 'nikodemus.pull', stands: 'nikodemus.back' }, over: 7, shadow: 30 }, myrrh: { is: '#sack', over: 5 },
  magdalene: { is: { stands: 'maria-magdalena.stand', walks: 'maria-magdalena.walk', sits: 'maria-magdalena.sitback', weeps: 'maria-magdalena.sitsad' }, over: 9, shadow: 26 }, other: { is: { stands: 'maria-kleopas-hustru.stand', walks: 'maria-kleopas-hustru.walk', sits: 'maria-kleopas-hustru.sitback', weeps: 'maria-kleopas-hustru.sitsad' }, over: 9, shadow: 26 },
  rock: { is: 'resurrection/rock', behind: true, over: 0, sharp: 0.7 }, garden: { is: 'resurrection/garden', behind: true, over: 1, sharp: 0.6 }, 'olive-1': { is: 'resurrection/olive-1', behind: true, over: 2, sharp: 0.7 }, 'cypress-1': { is: 'resurrection/cypress-1', behind: true, over: 1, sharp: 0.7 }, stone: { is: 'resurrection/stone', behind: true, over: 4 }, seal: { behind: true, over: 5, sharp: 1.2 }, 'guard-1': { is: { walks: 'soldier.guard+spear', seals: 'soldier.reach' }, over: 6, shadow: 28 }, 'guard-2': { is: 'soldier2.guard+spear', limbs: false, over: 6, shadow: 28 }, fire: { is: 'campfire', over: 5, lit: true }, 'dust-1': DUST['dust-1'],
};

export const first = {
  golgotha: { z: 0.5 }, cross: { dx: 0, y: -50, z: 0.54, size: 0.88 }, 'cross/light': { show: 0 }, 'cross/head': { turn: 24, x: 4, y: 7 }, linen: { dx: 0, y: 20, z: 0.4, size: 0.9, show: 0 }, shroud: { dx: 0, y: -60, z: 0.33, size: 0.9, show: 0 }, joseph: { dx: -250, z: 0.36, pose: 'walks' }, nicodemus: { dx: -310, z: 0.34, pose: 'bears' }, myrrh: { dx: 104, z: 0.32, size: 1.1, show: 0 }, magdalene: { dx: -128, z: 0.24 }, other: { dx: -160, z: 0.3 },
  rock: { dx: MOUTH - 100, z: 0.74 }, garden: { dx: MOUTH - 100, z: 0.68 }, 'olive-1': { x: -190, z: 0.64, size: 1.1 }, 'cypress-1': { x: 196, z: 0.7 }, stone: { dx: AWAY, z: 0.72, turn: 200 }, seal: { dx: MOUTH, z: 0.715, show: 0 }, 'guard-1': { dx: 260, z: 0.5, face: -1 }, 'guard-2': { dx: 300, z: 0.46, face: -1 }, fire: { dx: 96, z: 0.3, size: 0.6, show: 0 }, world: { far: 0 }, sky: { is: 'deep' },
};

export const beats = [
  // Joseph of Arimathea asked for his body, and Nicodemus came with myrrh. They wrapped him in linen.
  { verse: '43.19.38-40', lasts: 14.8, cues: [
    ['sky', 0, 1, 'evening'], ['golgotha', 0, 0.4, { up: 1 }], ['cross', 0.1, 0.5, { up: 1 }], [WOMEN, 0.4, 0.4, { up: 1 }], ['joseph nicodemus', 0.8, 0, { up: 1, steps: 1 }], ['joseph', 0.8, 2.2, { dx: -62, z: 0.42 }, 'even'], ['nicodemus', 0.8, 3, { dx: 66, z: 0.4 }, 'even'], ['joseph', 3, 0, { steps: 0, pose: 'holds' }], ['myrrh', 3.9, 0, { up: 1, show: 1 }], ['nicodemus', 3.9, 0, { steps: 0, pose: 'holds', face: -1 }],
    ['linen', 4, 0, { up: 1 }], ['linen', 4, 0.6, { show: 1 }], ['linen', 4.4, 1.8, { y: -170, size: 1.2 }], ['cross/body cross/head', 6.4, 2, { y: 130 }], ['cross/body cross/head', 7.4, 0.9, { show: 0 }], ['linen', 6.6, 2, { y: -40 }], ['joseph nicodemus', 8.4, 0, { pose: 'bears' }], ['nicodemus', 8.4, 0, { pose: 'carries' }], ['shroud', 8.4, 0, { up: 1, dx: 2, y: -56 }], ['shroud', 8.4, 0.8, { show: 1 }], ['linen', 8.6, 0.7, { show: 0, wide: 0.7 }], ['joseph', 8.6, 0.6, { dx: -92, z: 0.35 }], ['nicodemus', 8.6, 0.6, { dx: 96, z: 0.35 }],
    ['joseph nicodemus magdalene other', 11, 0, { steps: 1, face: 1 }], ['joseph', 11, 3.6, { dx: 160 }, 'even'], ['shroud', 11, 3.6, { dx: 254 }, 'even'], ['nicodemus', 11, 3.6, { dx: 348 }, 'even'], [WOMEN, 11.4, 0, { pose: 'walks' }], ['magdalene', 11.4, 3.2, { dx: 60 }, 'even'], ['other', 11.4, 3.2, { dx: 10 }, 'even'],
  ] },
  // He laid him in his own new tomb and rolled a great stone in front of it. Mary Magdalene and the other Mary sat there, opposite the tomb.
  { verse: '40.27.60-61', lasts: 16.4, cues: [
    ['golgotha cross myrrh linen', 0, 0.3, { up: 0 }], ['rock garden olive-1 cypress-1 stone', 0, 0.4, { up: 1 }], ['joseph', 0, 0, { dx: -270, z: 0.36 }], ['shroud', 0, 0, { dx: -176, z: 0.34 }], ['nicodemus', 0, 0, { dx: -82, z: 0.36 }], [WOMEN, 0, 0, { dx: -330 }], ['nicodemus', 0.3, 3, { dx: 74, z: 0.66 }, 'even'], ['shroud', 0.3, 3, { dx: 6, z: 0.62, y: -50, size: 0.86 }, 'even'], ['joseph', 0.3, 3, { dx: -66, z: 0.6 }, 'even'], ['magdalene', 1, 3, { dx: -118, z: 0.22 }, 'even'], ['other', 1, 3, { dx: -74, z: 0.16 }, 'even'],
    ['shroud', 3.4, 1.4, { dx: MOUTH, z: 0.736, size: 0.4, show: 0 }], ['nicodemus', 3.4, 0.9, { dx: 104, z: 0.7 }], ['joseph', 3.4, 1, { dx: 6, z: 0.7 }], ['joseph nicodemus', 4.4, 0, { steps: 0, pose: 'stands' }], [WOMEN, 4.1, 0, { steps: 0, pose: 'stands' }], ['joseph', 6, 0, { pose: 'pushes', face: -1 }], ['joseph', 5.8, 0.4, { dx: 146, z: 0.66 }], ['nicodemus', 6, 0, { pose: 'pushes', face: -1 }], ['nicodemus', 5.8, 0.4, { dx: 200, z: 0.64 }], ['stone', 6.4, 2.4, { dx: MOUTH, turn: 0 }], ['joseph nicodemus', 6.4, 2.2, { dx: 116 }], ['nicodemus', 6.4, 2.2, { dx: 160 }], ...thump(8.8, 7), ...puff(1, 8.7, 0, 0.7, 0.9), ['dust-1', 8.7, 0, { dx: MOUTH }],
    ['joseph nicodemus', 10, 0, { pose: 'walks', steps: 1, face: 1 }], ['joseph', 10, 2.6, { dx: 330 }, 'even'], ['nicodemus', 10, 2.4, { dx: 350 }, 'even'], ['joseph nicodemus', 12, 0.6, { show: 0 }], ['joseph nicodemus', 12.7, 0, { up: 0 }], [WOMEN, 9.4, 0, { pose: 'sits' }, 'smooth', 0.5], ['sky', 10, 3, 'starry'], ['world', 10, 3, { night: 0.22 }], ['other', 13, 0, { pose: 'weeps' }],
  ] },
  // They went and made the tomb secure: they put a seal on the stone, and set the guard.
  { verse: '40.27.66', lasts: 13, cues: [
    ['shroud', 0, 0, { up: 0 }], ['sky', 0.4, 1.8, 'fog'], ['world', 0.4, 1.8, { night: 0 }], [WOMEN, 0.6, 0.8, { show: 0 }], ['guard-1 guard-2', 1.6, 0, { up: 1, steps: 1 }], ['guard-1', 1.6, 2, { dx: 100, z: 0.62 }, 'even'], ['guard-2', 1.6, 1.8, { dx: 140, z: 0.44 }, 'even'], ['guard-1 guard-2', 3.6, 0, { steps: 0 }], ['guard-1', 3.8, 0, { pose: 'seals' }], ['seal', 4.6, 0, { up: 1 }], ['seal/cord', 4.6, 0, { wide: 0.1 }], ['seal', 4.6, 0.3, { show: 1 }], ['seal/cord', 4.6, 0.8, { wide: 1 }], ['seal/wax', 5.4, 0, { size: 0.2 }], ['seal/wax', 5.4, 0.3, { size: 1 }, 'pop'], ...thump(5.5, 2), ['guard-1', 6.4, 0, { pose: 'walks', face: 1 }], ['guard-1', 6.4, 1, { dx: -44, z: 0.44 }],
    ['sky', 7, 1.8, 'deep'], ['world', 7, 1.8, { night: 0.2 }], ['fire', 7.6, 0, { up: 1 }], ['fire', 7.6, 0.8, { show: 1 }], ['world', 0, 0, { at: 'stone', up: 60 }], ['world', 8, 4, { zoom: 1.2 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('olive-1/crown').turn += 0.9 * swing(time, 0.9);
  if (beat === DOWN) of('linen').turn += 1.2 * swing(time, 1.4);
  if (beat === LAID) of('shroud').turn += 0.8 * swing(time, 2.4);
  if (beat === SEALED) { of('fire').size *= 1 + 0.05 * swing(time, 7); of('guard-1').turn += 0.5 * swing(time, 0.8); of('guard-2').turn += 0.5 * swing(time, 0.8, 2); }
}
