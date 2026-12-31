// Jacob at the ford, Genesis 32,7–33,4, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is holding on. Four hundred men come against him, he is alone in the dark, and
// somebody takes hold of him. When it grows light, it is he who will not let go.

import { DUST, goes, puff, thump } from '../walk-kit.js';

const [AFRAID, NIGHT, BLESS, ESAU] = [0, 1, 2, 3];
/** Those he sends over the river before him: [look, to the side, how far away, size]. */
const HIS = [['lea', -70, 0.3, 1], ['rakel', 56, 0.32, 1], ['child', -30, 0.26, 1], ['child3', 20, 0.26, 1], ['girl', -108, 0.3, 0.8], ['maid', 104, 0.36, 1], ['child2', 84, 0.27, 1]];
const his = HIS.map((_, i) => `his-${i + 1}`).join(' ');

export const cast = {
  'dust-2': DUST['dust-2'], 'dust-3': DUST['dust-3'], 'dust-4': DUST['dust-4'], 'host-1': { behind: true, over: 2, sharp: 0.9 }, 'host-2': { like: 'host-1', over: 1, sharp: 0.9 }, ford: { behind: true, sharp: 0.6, travels: 30, over: 0 },
  jacob: { is: { stands: 'jakob-israel.stand', fears: 'jakob-israel.heart', prays: 'jakob-israel.plead', sends: 'jakob-israel.point', alone: 'jakob-israel.back', kneels: 'jakob-israel.kneel', limps: 'jakob-israel.staff+staff', bows: 'jakob-israel.bow', holds: 'jakob-israel.reach', weeps: 'jakob-israel.weep' }, over: 6, shadow: 30 },
  ...Object.fromEntries(HIS.map(([look], i) => [`his-${i + 1}`, { is: { walks: look.startsWith('child') ? `${look}.childrun` : `${look}.walk`, stands: look.startsWith('child') ? `${look}.child` : `${look}.stand` }, over: 3 + (i % 2), shadow: 26 }])),
  grip: { lit: true, over: 6, shadow: 70 }, 'spark-l': { over: 9 }, esau: { is: { runs: 'esau.run', holds: 'esau.reach', stands: 'esau.stand' }, over: 7, shadow: 30 }, light: { is: 'fall/light', over: 5, sharp: 0.7 },
};

export const first = {
  'host-1': { dx: -30, z: 2.2, size: 0.9, show: 0 }, 'host-2': { dx: 60, z: 2.5, size: 0.9, show: 0, face: -1 }, ford: { z: 0.9 }, jacob: { dx: -10, z: 0.2, pose: 'stands' }, ...Object.fromEntries(HIS.map(([, dx, z, size], i) => [`his-${i + 1}`, { dx, z, size, pose: 'stands' }])),
  grip: { dx: 0, z: 0.24, pose: 'holds', show: 0 }, 'spark-l': { dx: 0, y: -60, z: 0.2, size: 0.2 }, esau: { dx: 130, z: 1.1, face: -1, pose: 'runs' }, light: { dx: 14, y: -170, z: 0.26, size: 0.3, show: 0 }, world: { far: 0 }, sky: { is: 'dusk' },
};

const spark = (at, dx, y) => [['spark-l', at, 0, { up: 1, dx, y, size: 0.2, show: 1 }], ['spark-l', at, 0.22, { size: 1.5 }, 'out'], ['spark-l', at + 0.2, 0.4, { show: 0 }]];

export const beats = [
  // Esau was on his way to meet him, and four hundred men with him. Then Jacob was very much afraid.
  { verse: '1.32.8', lasts: 9.6, cues: [
    ['ford', 0, 0.4, { up: 1 }], [`${his} jacob`, 0.1, 0.4, { up: 1 }, 'pop', 0.05], ['host-1 host-2', 0.8, 0, { up: 1 }], ['host-1 host-2', 0.8, 1.2, { show: 1 }], ['host-1', 0.8, 5, { z: 1.7 }, 'even'], ['host-2', 0.8, 5, { z: 1.9 }, 'even'], ['jacob', 1.6, 0, { pose: 'alone' }], ['jacob', 2.6, 0, { pose: 'fears' }], ['jacob', 2.6, 1.2, { sways: 6 }], ['jacob', 3.8, 0, { sways: 0, pose: 'prays' }],
    // He took his wives and his children, and sent them over the river.
    ['jacob', 5, 0, { pose: 'sends' }], [his, 5.2, 0, { pose: 'walks' }], ...HIS.map(([, dx, z], i) => [`his-${i + 1}`, 5.2 + i * 0.14, 2.6, { dx: dx * 0.8, z: z + 0.86 }, 'even']), [his, 7.4, 0.6, { show: 0 }], ['host-1 host-2', 6, 1, { show: 0 }], ['sky', 5, 1.8, 'evening'], ['jacob', 7.8, 0, { pose: 'alone' }], ['sky', 7.8, 1.6, 'night'], ['world', 7.8, 1.6, { night: 0.35 }],
  ] },
  // Jacob was left alone, and a man wrestled with him until the day broke.
  { verse: '1.32.25', lasts: 11, cues: [
    ['jacob', 0.8, 0, { pose: 'stands', face: 1 }], ['grip', 1.2, 0, { up: 1, dx: 26 }], ['grip', 1.2, 0.3, { show: 1 }], ['jacob', 1.3, 0.2, { show: 0 }], ...puff(2, 1.3, 20, 0.2, 0.7), ['grip', 1.4, 0.6, { dx: -46 }], ['grip', 2.2, 0.5, { dx: 40 }], ['grip', 2.8, 0.5, { dx: -20 }], ['sky', 2.4, 1.4, 'starry'],
    ['grip', 3.6, 0, { pose: 'lifts' }], ['grip', 3.6, 0.3, { y: -10 }, 'out'], ['grip', 4.3, 0, { pose: 'holds' }], ['grip', 4.3, 0.2, { y: 0 }, 'fall'], ...thump(4.4, 5), ...puff(3, 4.4, -10, 0.2, 0.9), ['grip', 4.9, 0.6, { dx: 50 }], ['grip', 5.6, 0.2, { face: -1 }], ['grip', 5.8, 0.7, { dx: -44 }], ['sky', 5.4, 1.4, 'night'], ['grip', 6.8, 0.6, { dx: 34 }],
    ['grip', 7.6, 0, { pose: 'lifts' }], ['grip', 8.2, 0, { pose: 'holds', face: 1 }], ...thump(8.2, 4), ...puff(4, 8.2, 10, 0.2, 0.8), ['grip', 8.4, 1, { dx: -14 }], ['sky', 8.6, 1.8, 'dawn'], ['world', 8.6, 1.8, { night: 0.1 }], ['ford', 0, 0, { show: 1 }],
  ] },
  // «Let me go, for the day is breaking.» «I will not let you go unless you bless me.»
  { verse: '1.32.27', lasts: 11.4, cues: [
    ...spark(0.6, -44, -56), ['grip', 0.7, 0.14, { y: -8 }, 'out'], ['grip', 0.84, 0.16, { y: 0 }, 'fall'], ...thump(1, 6), ['grip', 1, 0, { pose: 'clings' }], ['grip', 2, 0.9, { dx: 26 }], ['grip', 3, 0.5, { dx: 14 }], ['grip', 3.6, 0.9, { dx: 46 }], ['grip', 4.6, 0.5, { dx: 34 }], ['world', 1.6, 0, { at: 'grip', up: 90 }], ['world', 1.7, 2.6, { zoom: 1.22 }], ['sky', 3, 1.6, 'sunrise'], ['world', 3, 1.4, { night: 0 }],
    // You have striven with God and with men, and have overcome.
    ...spark(6, 4, -96), ['light', 6, 0, { up: 1, dx: 4, y: -96 }], ['light', 6, 1.6, { show: 1, size: 0.9 }, 'out'], ['grip', 7.6, 0.6, { show: 0 }], ['jacob', 7.7, 0, { dx: 0, z: 0.22, pose: 'kneels', face: 1 }], ['jacob', 7.7, 0.5, { show: 1 }], ['light', 7.8, 1.4, { y: -480, show: 0 }], ['world', 8, 1.6, { zoom: 1 }], ['jacob', 10, 0, { pose: 'limps' }],
  ] },
  // He bowed himself to the ground seven times. But Esau ran to meet him, and embraced him.
  { verse: '1.33.4', lasts: 10, cues: [
    ['ford', 0, 0.6, { up: 0 }], ['sky', 0, 1.2, 'morning'], ['jacob', 0, 0, { sways: 5, dx: -100, face: 1 }], ['jacob', 0.2, 2, { dx: -40 }, 'even'], ['host-1', 0, 0, { up: 1, dx: -20, z: 1.4, show: 1, size: 1 }], ['host-2', 0, 0, { up: 1, dx: 60, z: 1.6, show: 1, size: 1 }], [his, 0.4, 0, { pose: 'stands' }], ...HIS.map((_, i) => [`his-${i + 1}`, 0.4, 0, { dx: -120 - i * 30, z: 0.42 + (i % 2) * 0.05 }]), [his, 0.4, 0.5, { show: 1 }],
    ['jacob', 2.3, 0, { pose: 'bows', sways: 0 }], ['jacob', 3, 0, { pose: 'limps' }], ['jacob', 3, 0.5, { dx: -20 }], ['jacob', 3.5, 0, { pose: 'bows' }], ['esau', 2.6, 0, { up: 1 }], ['esau', 2.6, 2, { dx: 52, z: 0.21 }, 'even'], ['jacob', 4.4, 0, { pose: 'limps' }], ['esau', 4.6, 0, { pose: 'holds' }], ['esau', 4.6, 0.3, { dx: 32 }], ['jacob', 4.7, 0, { pose: 'holds' }], ...thump(4.8, 2), ['esau jacob', 5.4, 2, { sways: 5 }],
    ...HIS.map((_, i) => [`his-${i + 1}`, 6, 1.4, { dx: [-70, -110, -84, 84, 112, 146, -140][i], z: 0.36 }, 'even']), [his, 6, 0, { pose: 'walks' }], [his, 7.4, 0, { pose: 'stands' }], ['jacob', 7.6, 0, { pose: 'weeps' }], ['esau jacob', 7.4, 0, { sways: 0 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  if (beat === NIGHT) of('grip').turn = 2.6 * swing(time, 5.2) + 1.4 * swing(time, 8.7);
  if (beat === BLESS && since < 6) of('grip').turn = 1.6 * swing(time, 3.4);
  of('light').size *= 1 + 0.06 * swing(time, 2.6);
  of('light/rays').turn = time * 12;
  for (const name of ['host-1', 'host-2']) { of(name).y -= 2 * Math.abs(swing(time, 5, name === 'host-1' ? 0 : 1)); }
}
