// Elijah at Horeb, 1 Kings 19, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is what is loud. The wind, the earthquake and the fire come one after the other, and then
// it is so still that a straw can be seen to move.

import { DUST, puff } from '../walk-kit.js';

const [ANGEL, LOUD, STILL, SEVEN] = [0, 2, 3, 4];
const SLABS = ['slab-1', 'slab-2', 'slab-3', 'slab-4', 'slab-5', 'slab-6'];
const KNEES = ['knees-4', 'knees-3', 'knees-2', 'knees-1'];

export const cast = {
  'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], 'dust-3': DUST['dust-3'], desert: { is: 'burning-bush/desert', behind: true, over: -1, sharp: 0.7 }, broom: { is: 'x-broom', behind: true, over: 2, shadow: 60 }, elijah: { is: { sleeps: 'elia.sleep', wakes: 'elia.sitraise', eats: 'elia.sit+bread', sits: 'elia.sit', walks: 'elia.staff+staff', stands: 'elia.stand', hides: 'elia.weep', looks: 'elia.back', kneels: 'elia.kneel', gives: 'elia.give' }, over: 6, shadow: 34 }, angel: { is: { bends: 'angel.reach', stands: 'angel.stand' }, over: 5, lit: true, shadow: 30 },
  loaf: { is: 'elijah-drought/cake', over: 7 }, cruse: { is: 'elijah-drought/cruse', over: 7 }, embers: { is: 'campfire', over: 4 }, horeb: { is: 'burning-bush/horeb', behind: true, over: -2, sharp: 0.7 }, crags: { is: 'david-spares-saul-1/crags', behind: true, over: 0, sharp: 0.7 }, gash: { behind: true, over: 1 }, ...Object.fromEntries(SLABS.map((name, i) => [name, { ...(i && { like: 'slab-1' }), over: 10 }])),
  'gust-1': { is: 'pentecost/gust-1', over: 12, lit: true }, 'gust-2': { is: 'pentecost/gust-2', over: 12, lit: true }, 'gust-3': { like: 'gust-1', over: 12, lit: true }, wildfire: { over: 11, lit: true, sharp: 0.7 }, hush: { over: 12, lit: true }, straw: { over: 8, sharp: 1.6 }, light: { is: 'fall/light', over: 3, lit: true, sharp: 0.7 },
  ...Object.fromEntries(KNEES.map((name) => [name, { behind: true, lit: true, over: 1 }])), oxen: { is: 'a-oxen', over: 4, shadow: 90 }, plough: { is: 'x-plough', over: 4 }, elisha: { is: { ploughs: 'elisja.pull', stands: 'elisja.stand', feels: 'elisja.heart' }, over: 5, shadow: 32 }, fallen: { over: 9 },
};

export const first = {
  desert: { z: 0.9, wide: 1.14 }, broom: { dx: 60, z: 0.36, size: 1.3 }, elijah: { dx: -8, z: 0.28, pose: 'sleeps', face: -1 }, angel: { dx: -150, z: 0.34, show: 0 }, loaf: { dx: 34, y: -6, z: 0.24, size: 0.8, show: 0 }, cruse: { dx: 74, z: 0.24, size: 0.8, show: 0 }, embers: { dx: 34, z: 0.26, size: 0.5, show: 0 }, horeb: { dx: 10, z: 2.6, size: 0.8, show: 0 }, crags: { z: 0.9, y: 40 }, gash: { dx: -86, y: 10, z: 0.88, wide: 0.06, show: 0 },
  ...Object.fromEntries(SLABS.map((name, i) => [name, { dx: [-120, 80, -40, 130, 20, -150][i], y: -520, z: 0.3 + (i % 3) * 0.12, size: [1, 0.8, 0.7, 1.1, 0.9, 0.8][i] }])), 'gust-1': { y: -300, z: 0.3 }, 'gust-2': { y: -190, z: 0.24 }, 'gust-3': { y: -120, z: 0.4, size: 0.9 }, wildfire: { z: 0.5, y: 260 },
  hush: { dx: -330, y: -96, z: 0.2, show: 0 }, straw: { dx: 78, z: 0.12, size: 1 }, light: { dx: 0, y: -480, z: 0.5, size: 0.5, show: 0 }, ...Object.fromEntries(KNEES.map((name, i) => [name, { z: 2.3 - i * 0.5, y: 0, show: 0 }])), oxen: { dx: 250, z: 0.4, face: -1 }, plough: { dx: 330, z: 0.39, size: 0.8, face: -1 }, elisha: { dx: 390, z: 0.4, face: -1, pose: 'ploughs' }, fallen: { dx: -20, y: -130, z: 0.3, show: 0 }, world: { far: 0 }, sky: { is: 'evening' },
};

export const beats = [
  // He slept under a broom tree. An angel touched him. «Rise and eat, or the way will be too long for you.»
  { verse: '11.19.7', lasts: 9.6, cues: [
    ['desert broom elijah', 0, 0.5, { up: 1 }], ['world', 0, 0, { night: 0.14 }], ['angel', 1, 0, { up: 1 }], ['angel', 1, 0.8, { show: 1, dx: -84 }], ['angel', 1.8, 0, { pose: 'bends' }], ['embers', 2, 0, { up: 1 }], ['embers', 2, 0.4, { show: 1 }], ['loaf cruse', 2.4, 0, { up: 1 }], ['loaf cruse', 2.4, 0.4, { show: 1 }], ['elijah', 3.2, 0, { pose: 'wakes' }], ['elijah', 4, 0, { pose: 'eats' }], ['loaf', 4, 0.2, { show: 0 }], ['angel', 4.6, 0, { pose: 'stands' }], ['sky', 5, 1, 'starry'], ['elijah', 7, 0, { pose: 'stands', face: 1 }], ['angel', 7.4, 0.8, { show: 0 }], ['elijah', 8, 0, { pose: 'walks' }], ['elijah', 8, 1.6, { dx: 60 }, 'even'],
  ] },
  // He walked for forty days and forty nights, until he came to Horeb, the mountain of God.
  { verse: '11.19.8', lasts: 8.4, cues: [
    ['broom embers cruse', 0, 0, { up: 0 }], ['elijah', 0, 0.6, { dx: -20 }], ['horeb', 0, 0, { up: 1 }], ['horeb', 0, 0.8, { show: 1 }], ['horeb', 0, 7.6, { z: 1.14, size: 1.05 }, 'even'], ['sky', 0.2, 0.7, 'morning'], ['world', 0.2, 0.7, { night: 0 }], ['sky', 1.4, 0.7, 'noon'], ['sky', 2.6, 0.7, 'starry'], ['world', 2.6, 0.7, { night: 0.2 }], ['sky', 3.8, 0.7, 'day'], ['world', 3.8, 0.7, { night: 0 }], ['sky', 5, 0.7, 'dusk'], ['sky', 6.2, 0.8, 'night'], ['world', 6.2, 0.8, { night: 0.26 }], ['elijah', 6.8, 0, { pose: 'looks' }],
  ] },
  // A great wind split the mountains, and the Lord was not in the wind. Then an earthquake. Then a fire.
  { verse: '11.19.11', lasts: 16.4, cues: [
    ['horeb', 0, 0.5, { up: 0 }], ['crags', 0, 0.5, { up: 1 }], ['elijah', 0, 0, { dx: 2, y: 40, z: 0.89, size: 0.74, pose: 'stands', face: 1 }], ['sky', 0, 0.8, 'fog'],
    ['gust-1', 1, 0, { up: 1, x: -560 }], ['gust-1', 1, 1.2, { x: 560 }, 'even'], ['gust-2', 1.4, 0, { up: 1, x: -560 }], ['gust-2', 1.4, 1, { x: 580 }, 'even'], ['gust-3', 1.8, 0, { up: 1, x: -560 }], ['gust-3', 1.8, 1.1, { x: 560 }, 'even'], ['gust-1', 2.6, 0, { x: -560, y: -160 }], ['gust-1', 2.6, 1, { x: 580 }, 'even'], ['gust-2', 3, 0, { x: -560, y: -340 }], ['gust-2', 3, 1, { x: 580 }, 'even'], ['world', 1.2, 0.4, { shake: 3 }], ['elijah', 1.4, 0, { pose: 'hides' }], ['gash', 2.4, 0, { up: 1, show: 1 }], ['gash', 2.4, 0.5, { wide: 1 }, 'fall'], ...SLABS.slice(0, 3).flatMap((name, i) => { const at = 2.5 + i * 0.35; return [[name, at, 0, { up: 1 }], [name, at, 0.55, { y: -20 }, 'fall'], [name, at, 0.55, { turn: 160 }], ...puff(i + 1, at + 0.5, [-120, 80, -40][i], 0.28, 1.2), [name, at + 1.8, 0.5, { show: 0 }]]; }), ['world', 4.2, 0.6, { shake: 0 }], ['elijah', 5, 0, { pose: 'stands' }],
    ['world', 6, 0.3, { shake: 9 }], ['elijah', 6.2, 0, { pose: 'hides' }], ...SLABS.slice(3).flatMap((name, i) => { const at = 6.4 + i * 0.5; return [[name, at, 0, { up: 1 }], [name, at, 0.55, { y: -20 }, 'fall'], [name, at, 0.55, { turn: -140 }], ...puff(i + 1, at + 0.5, [130, 20, -150][i], 0.28, 1.4), [name, at + 1.8, 0.5, { show: 0 }]]; }), ['crags', 6.2, 0.2, { turn: 1 }], ['crags', 6.6, 0.2, { turn: -1 }], ['crags', 7, 0.2, { turn: 0.8 }], ['crags', 7.6, 0.5, { turn: 0 }], ['world', 8.4, 0.8, { shake: 0 }], ['elijah', 9.4, 0, { pose: 'stands' }],
    ['sky', 10.2, 0.8, 'red'], ['wildfire', 10.4, 0, { up: 1 }], ['wildfire', 10.4, 1.4, { y: 10 }, 'out'], ['wildfire', 12, 0.8, { y: -6, z: 0.36 }], ['elijah', 10.8, 0, { pose: 'hides' }], ['wildfire', 13, 1.3, { y: 300 }], ['wildfire', 14, 0.3, { show: 0 }], ['sky', 13.6, 1.4, 'silent'], ['world', 13.6, 1.4, { night: 0.5 }], ['elijah', 15, 0, { pose: 'stands' }],
  ] },
  // And after the fire, a still, faint whisper. When Elijah heard it, he covered his face with his cloak.
  { verse: '11.19.13', lasts: 13, cues: [
    ['world', 0, 0, { at: 'elijah', up: 60 }], ['world', 0.4, 4, { zoom: 1.6 }], ['straw', 0, 0.8, { up: 1 }], ['hush', 2, 0, { up: 1 }], ['hush', 2, 1, { show: 0.8 }], ['hush', 2, 6, { dx: 250 }, 'even'], ['hush', 6.6, 1.4, { show: 0 }], ['elijah', 6, 0, { pose: 'hides' }], ['elijah', 7, 2, { y: 40, z: 0.72, size: 0.8 }, 'even'], ['light', 6.4, 0, { up: 1, dx: 0, y: -330, z: 0.9, size: 0.7 }], ['light', 6.4, 3, { show: 1 }], ['world', 6.4, 3, { night: 0.2 }], ['elijah', 10.4, 0, { pose: 'kneels' }], ['world', 10, 2, { zoom: 1 }],
  ] },
  // «I will leave seven thousand in Israel: every knee that has not bowed to Baal.» He was not alone.
  { verse: '11.19.18', lasts: 14.6, cues: [
    ['crags gash light straw', 0.2, 1, { show: 0 }], ['sky', 0, 1.2, 'starry'], ['elijah', 0, 1, { dx: -70, y: 0, z: 0.24, size: 1 }], ['elijah', 1, 0, { pose: 'looks', face: 1 }], ['desert', 0, 0.8, { up: 0 }], ...KNEES.slice().reverse().flatMap((name, i) => [[name, 1.4 + i * 1.1, 0, { up: 1 }], [name, 1.4 + i * 1.1, 0.9, { show: 1 }]]),
    ['sky', 7, 1.6, 'sunrise'], ['world', 7, 1.6, { night: 0 }], [KNEES.join(' '), 7.2, 1.2, { show: 0 }], ['elijah', 7.4, 0, { pose: 'walks' }], ['elijah', 7.4, 1.4, { dx: -40 }, 'even'], ['oxen plough elisha', 7.6, 0, { up: 1 }], ['oxen', 7.6, 2.6, { dx: 60 }, 'even'], ['plough', 7.6, 2.6, { dx: 136 }, 'even'], ['elisha', 7.6, 2.6, { dx: 190 }, 'even'], ['oxen plough', 10.2, 1.6, { dx: -300 }, 'even'], ['elisha', 10.2, 0, { pose: 'stands' }], ['elisha', 10.2, 0.8, { dx: 66 }], ['elijah', 10.8, 0, { pose: 'gives' }], ['fallen', 10.9, 0, { up: 1, show: 1 }], ['fallen', 10.9, 0.5, { dx: 26, y: -190 }, 'out'], ['fallen', 11.4, 0.4, { dx: 66, y: -86 }, 'fall'], ['elisha', 11.8, 0, { pose: 'feels' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('light/rays').turn = time * 12;
  if (beat === ANGEL) of('angel').y += 3 * swing(time, 2);
  if (beat === LOUD) { of('wildfire/back').x = 26 * swing(time, 3); of('wildfire/front').x = -30 * swing(time, 3.7); of('wildfire/front').y = 8 * swing(time, 7); if (since > 1 && since < 4.4) of('elijah').turn = 5 + 3 * swing(time, 9); }
  if (beat === STILL) { of('straw').turn = since > 3.4 && since < 7 ? 14 * Math.sin((since - 3.4) * 1.75) : 0; of('hush').y += 2 * swing(time, 1.2); }
  if (beat === SEVEN) KNEES.forEach((name, i) => { of(name).size *= 1 + 0.01 * swing(time, 2, i); });
}
