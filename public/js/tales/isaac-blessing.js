// Isaac blesses Jacob, Genesis 27, as it is told at its stop on the walk (docs/claude/vandring.md).
// Isaac is old and cannot see. So here it is dark, and there is light only where he smells something, or
// touches it. The voice is Jacob's, and the hands are Esau's. There is only one blessing.

import { goes, sound, thump, VOICE } from '../walk-kit.js';

const [ASKS, SKINS, FEELS, LATE, FLEES] = [0, 1, 2, 3, 4];

export const cast = {
  ...VOICE, inside: { behind: true, sharp: 0.6, travels: 60 }, open: { behind: true, lit: 'light', over: 1 }, dark: { is: 'day-1/dark', over: 20, lit: true, sharp: 0.2, travels: 120 }, feels: { over: 21, sharp: 0.7 }, 'arm-1': { over: 22 }, 'hand-1': { over: 23 }, scent: { over: 22 }, 'flow-1': { over: 24, lit: true },
  isaac: { is: { sits: 'old2.sit', reaches: 'old2.sitraise', talks: 'old2.sittalk', sad: 'old2.sitsad' }, over: 5, shadow: 40 },
  esau: { is: { stands: 'esau.stand', walks: 'esau.staff+bow', shoots: 'esau.shoot+bow', brings: 'esau.hold+bowl', falls: 'esau.kneelsad', begs: 'esau.plead', cries: 'esau.raise', runs: 'esau.run' }, over: 6, shadow: 30 },
  jacob: { is: { stands: 'young.stand', brings: 'young.hold+bowl', kneels: 'young.kneel', walks: 'young.walk', fears: 'young.heart', runs: 'young.run', looks: 'young.stand' }, over: 6, shadow: 30 },
  rebekah: { is: { listens: 'rebekka.heart', points: 'rebekka.point', gives: 'rebekka.give', waves: 'rebekka.reach', weeps: 'rebekka.weep' }, over: 5, shadow: 30 }, stew: { over: 7 }, 'goat-1': { is: 'goat', over: 5, shadow: 30 }, skins: { is: 'fleece', over: 8 },
};

export const first = {
  inside: { z: 0.9 }, open: { dx: 104, z: 0.86, size: 1.1 }, dark: { z: 0.12, y: 200, show: 0 }, feels: { dx: 0, y: -170, z: 0.11, size: 0.2, show: 0 }, 'arm-1': { dx: -210, y: -170, z: 0.1, size: 1.1 }, 'arm-1/fur': { show: 1 }, 'hand-1': { dx: 260, y: -196, z: 0.09, size: 1.1 }, scent: { dx: -30, y: -200, z: 0.1, size: 0.3, show: 0 }, 'flow-1': { dx: -30, y: -210, z: 0.2, size: 0.2, show: 0 },
  isaac: { dx: -78, z: 0.34, pose: 'sits' }, esau: { dx: 40, z: 0.3, face: -1, pose: 'stands' }, jacob: { dx: 70, z: 0.22, face: -1, pose: 'looks' }, rebekah: { dx: 156, z: 0.5, face: -1, pose: 'listens' }, stew: { dx: 20, z: 0.2, size: 0.9 }, 'goat-1': { dx: 160, z: 0.2, size: 0.9, face: -1 }, skins: { dx: 20, y: -150, z: 0.18, size: 0.7 },
  voice: { dx: 40, y: -150, z: 0.1, face: -1 }, world: { far: 0 }, sky: { is: 'dusk' },
};

export const beats = [
  // «I am old. Hunt game for me, and make me food, so that I may bless you before I die.»
  { verse: '1.27.4', lasts: 8.4, cues: [
    ['inside open', 0, 0.4, { up: 1 }], ['isaac esau', 0.2, 0.4, { up: 1 }, 'pop', 0.15], ['isaac', 1.2, 0, { pose: 'reaches', face: 1 }], ['isaac', 2, 0, { face: -1 }], ['isaac', 2.6, 0, { face: 1 }], ['esau', 2.8, 0, { pose: 'begs' }], ['isaac', 3.2, 0, { pose: 'talks' }], ['rebekah', 3.6, 0.5, { up: 1 }],
    ['esau', 4.6, 0, { pose: 'walks', face: 1 }], ['esau', 4.6, 1.8, { dx: 104, z: 0.84, size: 0.8 }, 'even'], ['esau', 6.4, 0.4, { show: 0 }], ['isaac', 5, 0, { pose: 'sits' }], ['rebekah', 6.6, 0.8, { dx: 110, z: 0.3 }],
  ] },
  // She put the skins of the kids on his hands and on his smooth neck.
  { verse: '1.27.16', lasts: 8.2, cues: [
    ['isaac', 0, 0.4, { up: 0 }], ['jacob', 0.2, 0.4, { up: 1, dx: -20 }, 'pop'], ['rebekah', 0.4, 0, { pose: 'points' }], ['jacob', 1, 0, { pose: 'fears' }], ['goat-1', 1.4, 0.4, { up: 1 }], ['goat-1', 2.6, 0.4, { up: 0 }], ['stew', 2.8, 0.4, { up: 1 }, 'pop'], ['rebekah', 3.2, 0, { pose: 'gives' }], ['skins', 3.4, 0, { up: 1, dx: 70 }], ['skins', 3.4, 0.9, { dx: -16, y: -96 }], ['skins', 4.4, 0.4, { size: 0.36, show: 0 }], ['jacob', 4.4, 0.16, { y: -8 }, 'out'], ['jacob', 4.56, 0.16, { y: 0 }, 'fall'],
    ['jacob', 5.4, 0, { pose: 'brings' }], ['stew', 5.4, 0.2, { up: 0 }], ['jacob', 6.2, 0, { face: -1 }], ['jacob', 6.4, 1.4, { dx: -100, z: 0.36 }, 'even'], ['dark', 6.6, 0, { up: 1 }], ['dark', 6.6, 1.5, { show: 1 }],
  ] },
  // «The voice is Jacob's voice, but the hands are Esau's hands.»
  { verse: '1.27.22', lasts: 12.4, cues: [
    ['jacob rebekah open', 0.2, 0, { up: 0 }], ['scent', 0.3, 0, { up: 1 }], ['scent', 0.3, 1, { show: 0.9, size: 1.5 }, 'out'], ['scent', 1.9, 0.8, { show: 0 }], ...sound(2.2, { dx: 70, y: -170, z: 0.1, face: -1 }),
    ['feels arm-1 hand-1', 3, 0, { up: 1 }], ['hand-1', 3.2, 1.4, { dx: 40 }], ['arm-1', 3, 1.2, { dx: -40 }], ['feels', 4.1, 1, { show: 1, size: 1 }], ['hand-1', 5, 0.7, { dx: 74 }], ['hand-1', 5.8, 0.7, { dx: 20 }], ['hand-1', 6.6, 0.7, { dx: 60 }], ...sound(6.2, { dx: 70, y: -230, z: 0.1, face: -1 }), ['hand-1', 7.4, 0.5, { turn: -5 }], ['hand-1', 8, 0.5, { turn: 0 }],
    ['hand-1', 8.8, 0.9, { dx: 260 }], ['arm-1', 8.8, 0.9, { dx: -330 }], ['arm-1 hand-1', 9.8, 0, { up: 0 }], ['feels', 8.8, 0.9, { show: 0 }], ['dark', 9, 1, { show: 0.35 }], ['isaac jacob', 9, 0, { up: 1 }], ['jacob', 9, 0, { dx: -14, z: 0.3, face: -1, pose: 'kneels' }], ['isaac', 9, 0, { pose: 'reaches', dx: -86, face: 1 }], ['flow-1', 9.8, 0, { up: 1, dx: -18, y: -262, z: 0.24 }], ['flow-1', 9.8, 1.1, { size: 1.05, show: 1 }, 'out'],
  ] },
  // «Have you only one blessing, father?» And Esau wept aloud.
  { verse: '1.27.38', lasts: 10, cues: [
    ['flow-1', 0, 0.6, { show: 0 }], ['dark', 0, 0.8, { show: 0 }], ['dark', 0.8, 0, { up: 0 }], ['jacob', 0.4, 0, { pose: 'walks', face: 1 }], ['jacob', 0.4, 1, { dx: 150, z: 0.4 }, 'even'], ['jacob', 1.4, 0.3, { show: 0 }], ['open', 0, 0.4, { up: 1 }], ['isaac', 0.8, 0, { pose: 'sits' }], ['esau', 1.4, 0, { up: 1, show: 1, dx: 104, z: 0.7, size: 0.86, face: -1, pose: 'brings' }], ['esau', 1.4, 1.4, { dx: 6, z: 0.3, size: 1 }, 'even'],
    ['isaac', 3, 0, { pose: 'reaches' }], ['isaac', 3.2, 1.4, { sways: 9 }], ['esau', 3.8, 0, { pose: 'stands' }], ['stew', 3.8, 0, { up: 1, dx: 4, y: -90, z: 0.29 }], ['stew', 3.8, 0.35, { y: 0 }, 'fall'], ['stew', 4.15, 0.3, { turn: 96, dx: 30 }], ...thump(4.15, 5), ['isaac', 4.6, 0, { sways: 0, pose: 'sad' }], ['esau', 5, 0, { pose: 'falls' }], ['esau', 6, 0, { pose: 'begs' }], ['isaac', 6.4, 0, { pose: 'reaches' }], ['isaac', 7.4, 0, { pose: 'sad' }], ['esau', 7.6, 0, { pose: 'cries' }], ['world', 7.6, 0.2, { shake: 4 }], ['world', 8.6, 0.6, { shake: 0 }], ['world', 5, 2, { night: 0.35 }],
  ] },
  // Esau hated Jacob. «Flee to my brother Laban.»
  { verse: '1.27.43', lasts: 7.6, cues: [
    ['inside open isaac stew', 0, 0.5, { up: 0 }], ['sky', 0, 0.9, 'evening'], ['world', 0, 0.8, { night: 0.2 }], ['esau', 0.2, 0, { pose: 'shoots', dx: -128, z: 0.36, face: 1, size: 1 }], ['jacob', 0.4, 0, { up: 1, show: 1, dx: 0, z: 0.2, face: 1, pose: 'fears' }], ['rebekah', 0.4, 0, { up: 1, dx: -58, z: 0.22, face: 1, pose: 'points' }], ['jacob', 2, 0, { pose: 'runs' }], ['jacob', 2, 5, { dx: 260, z: 1.6 }, 'even'], ['rebekah', 2.6, 0, { pose: 'waves' }], ['rebekah', 4.4, 0, { pose: 'weeps' }], ['sky', 4, 1.6, 'night'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('scent').wide = 1 + 0.16 * swing(time, 2.2);
  of('feels').size *= 1 + 0.03 * swing(time, 2);
  of('flow-1/stars').y = 9 * swing(time, 1.9);
  of('flow-1/glow').wide = 1 + 0.08 * swing(time, 3);
  if (beat === FEELS && since > 3 && since < 9) of('arm-1').y += 1.2 * swing(time, 17);
  if (beat === FLEES && since < 5) of('esau').turn = 1.4 * swing(time, 5);
}
