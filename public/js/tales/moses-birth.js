// Moses in the basket, Exodus 2,1–10, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is who has him in her arms: his mother, the river, the daughter of Pharaoh, and his
// mother again. It is his sister who sees to that.

import { goes, thump } from '../walk-kit.js';

const [BASKET, RIVER, FOUND, HOME, GROWN] = [0, 1, 2, 3, 4];
const REEDS = [[-118, 0.13, 1.1], [-66, 0.3, 1], [64, 0.13, 1.05], [124, 0.24, 1.1], [20, 0.36, 0.9], [-150, 0.28, 0.95], [168, 0.14, 1], [-210, 0.16, 1.1], [230, 0.24, 1], [-280, 0.24, 1.05], [300, 0.16, 1.1]];
const reeds = REEDS.map((_, i) => `sedge-${i + 1}`).join(' ');

export const cast = {
  nile: { is: 'joseph-pharaoh-dreams/nile', behind: true, over: 0, sharp: 0.7 }, river: { over: 0, sharp: 0.6, travels: 30 }, ripple: { over: 6, sharp: 0.6, travels: 30 }, ...Object.fromEntries(REEDS.map((_, i) => [`sedge-${i + 1}`, i ? { like: 'sedge-1', over: 1 } : { over: 1 }])),
  basket: { over: 5, sharp: 1.2 }, croc: { over: 6 }, bird: { is: 'stork', over: 3 },
  mother: { is: { works: 'jokebed.tend', stands: 'jokebed.stand', holds: 'jokebed.hold+baby', sets: 'jokebed.bend', weeps: 'jokebed.weep', runs: 'jokebed.run', takes: 'jokebed.reach', leads: 'jokebed.reach', waves: 'jokebed.raise' }, over: 4, shadow: 30 },
  sister: { is: { hides: 'girl.back', peeks: 'girl.heart', looks: 'girl.stand', asks: 'girl.reach', points: 'girl.point', runs: 'girl.run' }, over: 4, shadow: 26 },
  princess: { is: { walks: 'faraos-datter.walk', points: 'faraos-datter.point', opens: 'faraos-datter.bend', moved: 'faraos-datter.heart', holds: 'faraos-datter.hold+baby', gives: 'faraos-datter.give+purse', stands: 'faraos-datter.stand', calls: 'faraos-datter.reach' }, over: 4, shadow: 30 },
  'maid-1': { is: { walks: 'egyptwoman.walk', wades: 'egyptwoman.carry', stands: 'egyptwoman.stand' }, over: 3, shadow: 30 }, palace: { is: 'plague-2-frogs/palace', behind: true, over: -20 }, boy: { is: { small: 'child.childup', walks: 'child.childrun', stands: 'child.child' }, over: 5, shadow: 22 }, moses: { is: { stands: 'youngking.stand:linen/teal,curls' }, over: 5, shadow: 28 },
};

export const first = {
  nile: { z: 1 }, river: { z: 0.7 }, ripple: { z: 0.2, y: 8 }, ...Object.fromEntries(REEDS.map(([dx, z, size], i) => [`sedge-${i + 1}`, { dx, z, size, face: i % 2 ? -1 : 1 }])),
  basket: { dx: 40, z: 0.18 }, 'basket/baby': { show: 0 }, 'basket/arms': { show: 0 }, 'basket/tar': { show: 0 }, 'basket/front': { show: 0 }, 'basket/back': { show: 0 }, 'basket/lid': { show: 0, turn: 96 }, croc: { dx: 330, z: 0.16, y: -4, size: 1.2, face: -1 }, bird: { dx: 132, z: 0.3, size: 0.8, face: -1 },
  mother: { dx: -34, z: 0.24, pose: 'holds' }, sister: { dx: 118, z: 0.3, face: -1, pose: 'peeks' }, princess: { dx: 330, z: 0.4, face: -1, pose: 'walks' }, 'maid-1': { dx: 390, z: 0.44, face: -1, pose: 'walks' }, palace: { z: 0.37 }, boy: { dx: -84, z: 0.22, size: 0.8, pose: 'small' }, moses: { dx: 60, z: 0.24, size: 0.86, show: 0 }, world: { far: 0 }, sky: { is: 'dawn' },
};

const inside = ['basket/baby', 'basket/arms'];

export const beats = [
  // When she could hide him no longer, she took a basket of reeds and covered it with pitch.
  { verse: '2.2.3', lasts: 11, cues: [
    ['nile', 0, 0.4, { up: 1 }], [reeds, 0.1, 0.4, { up: 1 }, 'pop', 0.03], ['mother', 0.2, 0.4, { up: 1 }, 'pop'], ['mother', 0.8, 1.2, { sways: 5 }], ['mother', 2, 0, { sways: 0, pose: 'works' }], ['basket', 2, 0, { up: 1 }], ['basket/back', 2.2, 0.3, { show: 1 }], ['basket/front', 2.4, 0, { show: 1, size: 0.3 }], ['basket/front', 2.4, 1.2, { size: 1 }], ['basket/tar', 4, 1.6, { show: 1 }], ['mother', 5.8, 0, { pose: 'holds' }], ['mother', 5.8, 0.4, { dx: -20 }], ['mother', 6.8, 0, { pose: 'sets' }], [inside.join(' '), 7, 0.2, { show: 1 }],
    ['basket/lid', 8.2, 0, { show: 1 }], ['basket/lid', 8.2, 0.7, { turn: 0 }], ['river ripple', 8.6, 0.8, { up: 1 }], ['mother', 9.2, 0, { pose: 'weeps' }], ['basket', 9.2, 1.4, { dx: 58, z: 0.22, size: 0.8 }], ['mother', 10.2, 0.7, { dx: -160 }],
  ] },
  // His sister stood some way off, to see what would happen to him.
  { verse: '2.2.4', lasts: 9.6, cues: [
    ['mother', 0, 0.6, { show: 0 }], ['sister', 0.4, 0.4, { up: 1 }], ['basket', 0.2, 4.6, { dx: 0 }], ['sky', 0.4, 2, 'morning'], ['bird', 0.8, 0.4, { up: 1 }, 'pop'], ['croc', 1.8, 0, { up: 1 }], ['croc', 1.8, 2.4, { dx: 150 }, 'even'], ['bird', 3, 0.5, { y: -500, dx: 230 }, 'out'], ['bird', 3.5, 0.1, { up: 0 }], ['world', 3.2, 0, { at: 'basket', up: 60 }], ['world', 3.3, 1.2, { zoom: 1.24 }], ['croc', 4.6, 1.2, { dx: 118 }], ['basket', 5.4, 0.5, { turn: -6 }], ['sister', 4.6, 0.4, { sways: 8 }],
    // It goes on.
    ['croc', 6.6, 2.9, { dx: -360 }, 'even'], ['croc', 8.4, 1, { show: 0, y: 14 }], ['sister', 7.4, 0.3, { sways: 0 }], ['basket', 6.6, 0.6, { turn: 0 }], ['world', 8, 1.2, { zoom: 1 }],
  ] },
  // Pharaoh's daughter came down to bathe. She opened it, and saw the child, and he was crying.
  { verse: '2.2.6', lasts: 11.6, cues: [
    // The reeds open for them.
    ...REEDS.map(([dx], i) => [`sedge-${i + 1}`, 0.2, 1.4, { dx: dx + (dx < 0 ? -46 : 84) }]),
    ['princess maid-1', 0.2, 0, { up: 1 }], ['princess', 0.2, 2, { dx: 104 }, 'even'], ['maid-1', 0.2, 2, { dx: 146 }, 'even'], ['sister', 0.4, 0.4, { dx: -128, z: 0.32 }], ['sister', 0.8, 0, { face: 1 }], ['princess', 2.4, 0, { pose: 'points' }], ['maid-1', 3, 0, { pose: 'wades' }], ['maid-1', 3, 1.2, { dx: 42, z: 0.24, y: 20 }, 'even'], ['maid-1 basket', 4.4, 1.2, { dx: 78 }], ['basket', 4.4, 1.2, { dx: 52, y: -10, z: 0.2, size: 1 }], ['maid-1', 5.6, 0, { pose: 'stands' }], ['maid-1', 5.6, 0.6, { dx: 150, y: 0, z: 0.36 }],
    ['princess', 5.8, 0, { pose: 'opens' }], ['basket/lid', 6.4, 0.6, { turn: 100 }], ['basket/lid', 6.8, 0.3, { show: 0 }], ['basket/arms', 6.8, 3, { sways: 14 }], ['princess', 7.4, 0, { pose: 'moved' }], ['princess', 9, 0, { pose: 'holds' }], [inside.join(' '), 9, 0, { show: 0 }], ['princess', 9.2, 1.6, { sways: 5 }], ['sky', 7, 2, 'gold'],
  ] },
  // «Shall I go and fetch a nurse for you?» So the girl went and called the child's own mother.
  { verse: '2.2.8', lasts: 11.4, cues: [
    ['sister', 0.4, 0, { pose: 'asks' }], ['sister', 0.4, 0.16, { y: -16 }, 'out'], ['sister', 0.56, 0.18, { y: 0 }, 'fall'], ['sister', 0.6, 0.7, { dx: -8, z: 0.22 }], ['sister', 1.6, 0, { pose: 'points', face: -1 }], ['sister', 2.4, 0, { pose: 'runs' }], ['sister', 2.4, 0.9, { dx: -260 }, 'even'], ['mother', 3.6, 0, { pose: 'runs', show: 1, dx: -300, z: 0.24, face: 1 }], ['mother', 3.6, 1.2, { dx: -12 }, 'even'], ['sister', 3.5, 0, { face: 1 }], ['sister', 3.7, 1.2, { dx: -76 }, 'even'], ['sister', 4.9, 0, { pose: 'looks' }],
    ['mother', 4.9, 0, { pose: 'takes' }], ['princess', 4.8, 0, { sways: 0 }], ['princess', 5, 0.5, { dx: 60 }], ['princess', 5.8, 0, { pose: 'gives' }], ['mother', 5.8, 0, { pose: 'holds' }], ['mother', 6, 0.16, { y: -12 }, 'out'], ['mother', 6.16, 0.2, { y: 0 }, 'fall'], ['mother', 6.6, 0, { face: -1 }], ['mother', 7.2, 0, { face: 1 }], ['mother', 7.8, 0, { face: -1 }], ['sister', 6.4, 0, { jumps: 4 }], ['sister', 8.4, 0.2, { jumps: 0 }], ['princess maid-1', 8.2, 0, { face: 1, pose: 'walks' }], ['princess', 8.2, 2.8, { dx: 340 }, 'even'], ['maid-1', 8.2, 2.8, { dx: 410 }, 'even'], ['princess maid-1', 10.2, 0.8, { show: 0 }], ['mother', 9, 2.2, { sways: 5 }],
  ] },
  // When the boy had grown, she brought him to Pharaoh's daughter. She called him Moses: «I drew him out of the water.»
  { verse: '2.2.10', lasts: 9.6, cues: [
    [`nile river ripple basket ${reeds}`, 0, 0.5, { up: 0 }], ['palace', 0, 0.5, { up: 1 }], ['sister', 0, 0.3, { up: 0 }], ['mother', 0.1, 0, { pose: 'leads', dx: -66, z: 0.26, face: 1, sways: 0 }], ['boy', 0.3, 0.3, { up: 1 }, 'pop'], ['boy', 0.3, 0, { dx: -26 }], ['princess', 0.3, 0, { pose: 'calls', dx: 112, z: 0.3, face: -1 }], ['princess', 0.4, 0.4, { up: 1, show: 1 }], ['boy', 1.8, 0, { pose: 'stands', face: -1 }], ['boy', 2.8, 0, { pose: 'walks', face: 1 }], ['boy', 2.8, 1.5, { dx: 66 }, 'even'], ['mother', 3, 0, { pose: 'waves' }], ['mother', 4.4, 0, { pose: 'weeps' }],
    ['boy', 4.6, 0, { pose: 'stands' }], ['boy', 5.4, 0.4, { size: 1.05 }], ['boy', 6.2, 0.2, { show: 0 }], ['moses', 6.2, 0, { up: 1 }], ['moses', 6.2, 0.2, { show: 1 }], ['moses', 6.4, 0.5, { size: 1 }], ['mother', 6.6, 1.8, { dx: -250 }, 'even'], ['mother', 7.8, 0.6, { show: 0 }], ['princess', 6.6, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  REEDS.forEach((_, i) => { of(`sedge-${i + 1}`).turn = 1.8 * swing(time, 1.1, i); });
  for (const [name, wide] of [['river', 14], ['ripple', -18]]) of(name).dx = wide * swing(time, 0.5);
  const afloat = beat === RIVER || (beat === BASKET && since > 9.4) || (beat === FOUND && since < 4.4);
  if (afloat) { of('basket').y += 3 * swing(time, 1.9); of('basket').turn += 2.4 * swing(time, 1.5); }
  if (beat === RIVER) of('croc').y += 1.6 * swing(time, 1.6);
  if (beat === FOUND && since > 6.6) of('basket/arms').turn = 12 * swing(time, 8);
}
