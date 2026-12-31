// Noah builds the ark, Genesis 6,8–22, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is the ark itself. First it is only light above dry ground. He measures it with his
// arm, and then the light is filled with wood, plank by plank, while life goes on around him.

import { DUST, goes, puff, thump } from '../walk-kit.js';

const [VIOLENCE, DRAWN, BUILT, READY] = [0, 1, 2, 3];
const ARK = { dx: 14, z: 0.66 };
const PLANKS = [1, 2, 3, 4, 5, 6];
const CUBITS = Array.from({ length: 9 }, (_, i) => `cubit-${i + 1}`);
const LOADS = ['load-1', 'load-2', 'load-3', 'load-4'];
const PARTY = 'guest-1 guest-2 guest-3 kid';

export const cast = {
  'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], homes: { behind: true, sharp: 0.7 }, 'band-1': { is: 'cain-abel/band-1', sharp: 0.7 }, 'band-2': { like: 'band-1', limbs: true, sharp: 0.7 },
  noah: { is: { stands: 'noah.stand', walks: 'noah.walk', reaches: 'noah.reach', gives: 'noah.give+bread', looks: 'noah.backraise', measures: 'noah.bend', feels: 'noah.heart', hammers: 'noah.strike+hammer', holds: 'noah.hold', up: 'noah.up' }, over: 6, shadow: 30 },
  widow: { is: { sits: 'oldwoman.sit', kneels: 'oldwoman.kneelsad', stands: 'oldwoman.stand' }, over: 5, shadow: 30 }, thief: { is: 'man5.run', over: 5, shadow: 30 }, jar: { is: 'jarbroken', over: 4 },
  draft: { over: 2, lit: true }, light: { is: 'fall/light', over: 3, sharp: 0.7 }, hull: { behind: true, over: 1 }, stage: { behind: true, over: 2, sharp: 0.8 }, nest: { over: 3 }, bird: { is: 'day-5/bird-2', over: 3 },
  ...Object.fromEntries(CUBITS.map((name, i) => [name, { ...(i && { like: 'cubit-1' }), over: 4 }])),
  sem: { is: { carries: 'sem.carry+beam', hammers: 'sem.strike+hammer', brings: 'sem.hold+jar' }, over: 5, shadow: 30 }, ham: { is: { hammers: 'kam.strike+axe', carries: 'kam.carry+beam', brings: 'kam.carry+sack' }, over: 5, shadow: 30 }, wife: { is: { gives: 'oldwoman.give+jar', brings: 'oldwoman.hold+basket' }, over: 6, shadow: 28 },
  'guest-1': { is: { points: 'man2.point', laughs: 'man2.raise', leaves: 'man2.walk' }, over: 7, shadow: 30 }, 'guest-2': { is: { drinks: 'man3.sitraise+cup', leaves: 'man3.walk' }, over: 7, shadow: 30 }, 'guest-3': { is: { dances: 'woman2.dance', leaves: 'woman2.walk' }, over: 7, shadow: 30 }, kid: { is: { stands: 'child2.child', plays: 'child2.childrun' }, over: 8, shadow: 20 },
  ...Object.fromEntries(LOADS.map((name, i) => [name, { is: ['jar', 'basket', 'sack', 'jaroil'][i], over: 4 }])), 'thunder-1': { is: 'rainbow-covenant/thunder-1', sharp: 0.6 }, drop: { is: 'gideon/drop-1', over: 9, sharp: 1.4 },
};

export const first = {
  homes: { dx: 10, z: 1.05 }, 'band-1': { x: -420, z: 0.8 }, 'band-2': { x: 420, z: 0.8, face: -1 }, noah: { dx: 230, z: 0.18, face: -1, pose: 'walks' }, widow: { dx: -36, z: 0.2, pose: 'kneels' }, thief: { dx: -10, z: 0.16 }, jar: { dx: -88, z: 0.16, size: 0.9 },
  draft: { ...ARK }, ...Object.fromEntries(['hull', 'house', 'roof', 'door'].map((name) => [`draft/${name}`, { show: 0 }])), light: { dx: 0, y: -560, z: 0.6, show: 0, size: 0.5 },
  hull: { ...ARK }, 'hull/ribs': { show: 0 }, ...Object.fromEntries(PLANKS.map((n) => [`hull/p${n}`, { show: 0, y: -60 }])), 'hull/house': { show: 0, y: -80 }, 'hull/roof': { show: 0, y: -90 }, 'hull/door': { show: 0 }, stage: { ...ARK },
  nest: { dx: ARK.dx - 212, y: -190, z: 0.655, size: 1.1 }, 'nest/c1': { size: 0.1, show: 0 }, 'nest/c2': { size: 0.1, show: 0 }, 'nest/c3': { size: 0.1, show: 0 }, bird: { dx: -420, y: -420, z: 0.65, size: 0.8 },
  ...Object.fromEntries(CUBITS.map((name, i) => [name, { dx: -196 + i * 48, z: 0.4 }])),
  sem: { dx: -270, z: 0.58, size: 0.9, pose: 'carries' }, ham: { dx: 280, z: 0.6, size: 0.9, face: -1, pose: 'carries' }, wife: { dx: -260, z: 0.24, pose: 'gives' },
  'guest-1': { dx: 260, z: 0.16, face: -1, pose: 'leaves' }, 'guest-2': { dx: 154, z: 0.1, face: -1, pose: 'drinks' }, 'guest-3': { dx: 320, z: 0.24, face: -1, pose: 'dances' }, kid: { dx: 210, z: 0.08, face: -1, pose: 'plays' },
  ...Object.fromEntries(LOADS.map((name, i) => [name, { dx: -230 - i * 70, z: 0.4, size: 0.8 }])), 'thunder-1': { x: 420, y: -250, z: 1.7, size: 0.7 }, drop: { dx: 24, y: -460, z: 0.2 },
  world: { far: 0 }, sky: { is: 'red' },
};

const lays = (name, at) => [[`hull/${name}`, at, 0, { show: 1 }], [`hull/${name}`, at, 0.35, { y: 0 }, 'fall'], ...thump(at + 0.35, 2.4)];

export const beats = [
  // The earth is full of violence. One man does what is right.
  { verse: '1.6.11', lasts: 8.4, cues: [
    ['homes', 0, 0.5, { up: 1 }], ['band-1 band-2 widow jar', 0.2, 0.4, { up: 1 }], ['band-1', 0.3, 1.9, { x: -80 }, 'even'], ['band-2', 0.3, 1.9, { x: 80 }, 'even'], ['band-1/s1 band-1/s2 band-1/s3 band-1/s4 band-2/s1 band-2/s2 band-2/s3 band-2/s4', 1.2, 0.4, { turn: 54 }, 'pop', 0.05],
    ['band-1 band-2', 2.2, 1.6, { x: 0 }, 'even'], ...puff(1, 2.6, -20, 0.78, 1.2), ...puff(2, 3, 40, 0.78, 1), ['thief', 0.3, 0, { up: 1 }], ['thief', 0.3, 1.5, { dx: 300 }, 'even'], ['thief', 1.8, 0, { up: 0 }],
    ['noah', 2, 0, { up: 1 }], ...goes('noah', 2, 1.9, { dx: 38 }, 'reaches'), ['widow', 4.4, 0, { pose: 'stands' }], ['widow', 4.4, 0.15, { y: -10 }, 'out'], ['widow', 4.55, 0.15, { y: 0 }, 'fall'], ['noah', 5.2, 0, { pose: 'gives' }],
    ['light', 5.4, 0, { up: 1 }], ['light', 5.4, 1.4, { show: 1, y: -380, dx: 30 }, 'out'], ['world', 5.4, 1.4, { night: 0.36 }], ['noah', 6.8, 0, { pose: 'stands' }], ['band-1 band-2', 4.4, 1, { show: 0 }],
  ] },
  // «Make yourself an ark. It is to be three hundred cubits long.»
  { verse: '1.6.15', lasts: 9.6, cues: [
    ['homes widow jar band-1 band-2', 0, 0.5, { up: 0 }], ['sky', 0, 1.2, 'fog'], ['world', 0, 1, { night: 0.12 }], ['light', 0.2, 0.8, { dx: 14, y: -420, size: 0.42 }], ['noah', 0.4, 0, { pose: 'walks', face: -1 }], ['noah', 0.4, 0.9, { dx: -30, z: 0.32 }, 'even'], ['noah', 1.3, 0, { pose: 'looks', face: 1 }],
    ['draft', 0.8, 0, { up: 1 }], ...['hull', 'house', 'roof', 'door'].map((name, i) => [`draft/${name}`, 1 + i * 0.55, 0.6, { show: 1 }]), ['light', 2.8, 0.8, { show: 0 }],
    // From the elbow to the tip of the fingers, again and again.
    ['noah', 3.6, 0, { pose: 'measures' }], ['noah', 3.6, 0.4, { dx: -226, z: 0.38 }], ['noah', 4, 3, { dx: 220 }, 'even'], ['noah', 4, 0, { jumps: 3.2 }], ...CUBITS.map((name, i) => [name, 4.1 + i * 0.33, 0.2, { up: 1 }, 'pop']), ['noah', 7, 0, { dx: -300 }], ['noah', 7.2, 2, { dx: -112 }, 'even'], ['noah', 9.2, 0, { jumps: 0, pose: 'feels' }],
  ] },
  // Noah did it. All that God had told him, he did.
  { verse: '1.6.22', lasts: 13.4, cues: [
    ['sky', 0, 0.8, 'morning'], ['world', 0, 0.8, { night: 0 }], [CUBITS.join(' '), 0, 0.4, { up: 0 }], ['stage hull', 0.1, 0.5, { up: 1 }], ['hull/ribs', 0.4, 0.4, { show: 1 }], ['sem ham', 0.3, 0, { up: 1 }], ['sem', 0.3, 1.5, { dx: -188 }, 'even'], ['ham', 0.3, 1.5, { dx: 190 }, 'even'], ['noah', 0.4, 0.8, { dx: -96, z: 0.34 }], ['noah', 1.3, 0, { pose: 'hammers' }], ['sem ham', 1.9, 0, { pose: 'hammers' }],
    ...PLANKS.flatMap((n) => lays(`p${n}`, 1.5 + n * 0.95)), ['draft/hull', 6.6, 0.5, { show: 0 }], ...lays('house', 8.6), ['draft/house', 9, 0.4, { show: 0 }], ...lays('roof', 9.7), ['draft/roof draft/door', 10, 0.4, { show: 0 }], ['hull/door', 10.2, 0.3, { show: 1 }], ['draft', 10.6, 0, { up: 0 }],
    ['sky', 2.4, 1, 'noon'], ['sky', 4.6, 1, 'dusk'], ['sky', 6, 0.9, 'night'], ['sky', 7.6, 1, 'morning'], ['sky', 10, 1.2, 'gold'], ['world', 5.8, 0.8, { night: 0.3 }], ['world', 7.6, 0.8, { night: 0 }],
    // The neighbours have never seen so large a ship so far from the sea.
    [PARTY, 1.7, 0, { up: 1 }], ['guest-1', 1.7, 1.2, { dx: 104 }, 'even'], ['guest-1', 2.9, 0, { pose: 'points' }], ['guest-3', 1.9, 1.2, { dx: 262 }, 'even'], ['guest-3', 3.1, 0, { jumps: 3.4 }], ['kid', 2.1, 1, { dx: 52, z: 0.08 }, 'even'], ['kid', 3.1, 0, { pose: 'stands' }], ['guest-1', 3.8, 0, { pose: 'laughs', jumps: 3 }], ['guest-1', 5.6, 0, { pose: 'points', jumps: 0 }], ['guest-1', 7.8, 0, { pose: 'laughs', jumps: 3 }], ['guest-1', 9.4, 0, { jumps: 0, pose: 'points' }],
    ['bird', 2.6, 0, { up: 1 }], ['bird', 2.6, 1.6, { dx: ARK.dx - 206, y: -214 }, 'out'], ['nest', 4.6, 0.4, { up: 1 }, 'pop'], ['nest/c1 nest/c2 nest/c3', 8, 0, { show: 1 }], ['nest/c1 nest/c2 nest/c3', 8, 0.35, { size: 1 }, 'pop', 0.18],
    ['wife', 8.6, 0, { up: 1 }], ['wife', 8.6, 1.3, { dx: -152 }, 'even'], ['noah', 11, 0, { pose: 'holds' }], ['sem ham', 11.2, 0, { pose: 'brings' }],
  ] },
  // «Take with you every kind of food.»
  { verse: '1.6.21', lasts: 9, cues: [
    ['sem', 0.1, 0, { face: 1 }], ['sem', 0.1, 1.5, { dx: 8, z: 0.6, size: 0.8 }, 'even'], ['sem', 1.6, 0.2, { show: 0 }], ['ham', 0.5, 1.7, { dx: 20, z: 0.6, size: 0.8 }, 'even'], ['ham', 2.2, 0.2, { show: 0 }], ['wife', 0.3, 0, { pose: 'brings' }], ['wife', 0.9, 2, { dx: 10, z: 0.6, size: 0.8 }, 'even'], ['wife', 2.9, 0.2, { show: 0 }],
    ...LOADS.flatMap((name, i) => [[name, 0.4 + i * 0.6, 0, { up: 1, jumps: 5 }], [name, 0.4 + i * 0.6, 2.4, { dx: 14, z: 0.62, size: 0.42 }, 'even'], [name, 2.8 + i * 0.6, 0.15, { show: 0 }]]),
    // They have had their laugh, and go home. One of them turns round.
    ['guest-1 guest-2 guest-3', 1, 0, { pose: 'leaves', face: 1, jumps: 0 }], ['guest-1 guest-2 guest-3', 1, 2.6, { dx: 360 }, 'even', 0.3], ['kid', 1.6, 0, { pose: 'plays', face: 1 }], ['kid', 1.6, 1.2, { dx: 116 }, 'even'], ['kid', 2.8, 0, { pose: 'stands', face: -1 }], ['kid', 4.2, 0, { pose: 'plays', face: 1 }], ['kid', 4.2, 1.6, { dx: 360 }, 'even'],
    ['sky', 3.2, 2.4, 'fog'], ['thunder-1', 3.4, 0, { up: 1 }], ['thunder-1', 3.4, 5.4, { x: 90 }, 'even'], ['noah', 4.4, 0, { pose: 'walks', face: 1 }], ['noah', 4.4, 1, { dx: 6, z: 0.24 }, 'even'], ['noah', 5.4, 0, { pose: 'looks' }], ['drop', 6.3, 0, { up: 1 }], ['drop', 6.3, 0.7, { y: -186 }, 'fall'], ['drop', 7, 0, { up: 0 }], ['noah', 7, 0, { pose: 'reaches' }], ['noah', 7, 0.14, { y: -8 }, 'out'], ['noah', 7.14, 0.14, { y: 0 }, 'fall'],
    ['world', 5.6, 0, { at: 'noah', up: 110 }], ['world', 5.7, 2.6, { zoom: 1.3, night: 0.2 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('light').size *= 1 + 0.05 * swing(time, 2.4);
  of('light/rays').turn = time * 12;
  if (beat === DRAWN) for (const name of ['hull', 'house', 'roof', 'door']) of(`draft/${name}`).show *= 0.86 + 0.14 * swing(time, 3);
  if (beat === BUILT) {
    // The hammers fall one after the other.
    for (const [i, name] of ['noah', 'sem', 'ham'].entries()) if (since > 2 && since < 11) of(name).turn += 6 * Math.max(0, swing(time, 9, i * 2.1));
    of('kid').turn += since > 3.1 ? 3 * swing(time, 2) : 0;
  }
  const flies = beat === BUILT && since < 4.3;
  for (const name of ['wing-f', 'wing-b']) Object.assign(of(`bird/${name}`), flies ? { turn: 26 * swing(time, 11), size: 0.86 + 0.14 * swing(time, 11) } : { turn: -34, size: 0.6 });
  of('bird').y += flies ? 0 : 1.5 * swing(time, 2);
  for (const n of [1, 2, 3]) of(`nest/c${n}`).y += 2 * Math.abs(swing(time, 6, n));
}
