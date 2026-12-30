// Elijah and the prophets of Baal, 1 Kings 18, as it is told at its stop on the walk
// (docs/claude/vandring.md): a whole day of noise and no answer, and then a few quiet words. It is
// a story about water. There has been none for three years, and he pours out twelve jars of it. What
// becomes of the prophets (18:40) and what they do to themselves (18:28) are not shown.

import { puff, thump } from '../walk-kit.js';

/** The beats, by what happens in them. */
const [CHOOSE, DANCE, MOCK, SILENCE, STONES, WATER, FIRE, RAIN] = [0, 1, 2, 3, 4, 5, 6, 7];
const PEOPLE = { 'one-1': 'man2', 'one-2': 'woman2', 'one-3': 'man5', 'one-4': 'woman5', 'one-5': 'man4' };
const CROWD = Object.keys(PEOPLE);
const BAAL = [':linen/red,tallhat', ':red/saffron,tallhat', ':saffron/red,tallhat'];
const DANCERS = { 'prophet-1': `man9|${BAAL[0]}`, 'prophet-2': `man4|${BAAL[1]}`, 'prophet-3': `man9|${BAAL[2]}`, 'prophet-4': `man2|${BAAL[0]}`, 'prophet-5': `man4|${BAAL[2]}`, 'prophet-6': `man9|${BAAL[1]}`, 'prophet-7': `man2|${BAAL[2]}` };
const RING = Object.keys(DANCERS);
const JARS = { 'jar-1': ['man2', -1, 0.24], 'jar-2': ['man', -1, 0.4], 'jar-3': ['man5', 1, 0.24], 'jar-4': ['farmer', 1, 0.4] };
const IDOLS = ['idol-1', 'idol-2', 'idol-3'];
const STREAMS = ['pour-1', 'pour-2', 'pour-3', 'pour-4'];

export const cast = {
  sea: { behind: true, sharp: 0.28 }, coast: { behind: true, sharp: 0.38 }, slope: { behind: true, sharp: 0.5 }, carmel: { behind: true, sharp: 0.66 }, hand: { behind: true, sharp: 2 }, bank: { behind: true, lit: true, sharp: 0.14, travels: 700 }, mass: { over: 1 },
  ...Object.fromEntries(CROWD.map((name) => [name, { is: { watches: `${PEOPLE[name]}.back`, bows: `${PEOPLE[name]}.bow`, glad: `${PEOPLE[name]}.raise` }, over: 6, shadow: 32 }])),
  elijah: { is: { walks: 'elia.walk', asks: 'elia.preach', sits: 'elia.sit', stands: 'elia.stand', talks: 'elia.talk', bends: 'elia.bend', lifts: 'elia.up', says: 'elia.one', prays: 'elia.raise', bows: 'elia.bow', runs: 'elia.run' }, over: 5, shadow: 30 },
  akab: { is: { stands: 'akab.stand' }, over: 3, shadow: 34 }, stool: { over: 4 }, lizard: { over: 8, sharp: 1.3 },
  baal: { over: 2 }, ...Object.fromEntries(RING.map((name) => { const [who, look] = DANCERS[name].split('|'); return [name, { is: { dances: `${who}.dance${look}`, shouts: `${who}.raise${look}`, sits: `${who}.sitsad${look}`, pleads: `${who}.plead${look}` }, over: 3, shadow: 30 }]; })),
  thought: { is: 'prodigal-son/thought', over: 9 }, 'idol-1': { over: 11 }, 'idol-2': { over: 11 }, 'idol-3': { over: 11 },
  trench: { behind: true, over: 1 }, scorch: { behind: true, over: 2 }, altar: { over: 2, sharp: 1.2 }, ...Object.fromEntries(Object.entries(JARS).map(([name, [who]]) => [name, { is: { brings: `${who}.give+jar`, waits: `${who}.hold+jar`, bows: `${who}.bow` }, over: 4, shadow: 30 }])),
  'pour-1': { over: 8 }, 'pour-2': { like: 'pour-1', limbs: true, over: 8 }, 'pour-3': { like: 'pour-1', limbs: true, over: 8 }, 'pour-4': { like: 'pour-1', limbs: true, over: 8 },
  glow: { is: 'jesus-birth/glow', over: 1, sharp: 0.5 }, fire: { over: 7, sharp: 0.8 }, steam: { over: 9 },
  servant: { is: { runs: 'servant.run', looks: 'servant.back', shrugs: 'servant.preach', points: 'servant.point' }, over: 4, shadow: 28 }, sprouts: { over: 8 }, car: { over: 6 }, king: { is: { rides: 'akab.ride' }, over: 5 },
  'dust-1': { is: 'david-goliath/dust-1', over: 12 }, 'dust-2': { is: 'david-goliath/dust-2', over: 12 },
};

export const first = {
  sea: { z: 4.5 }, coast: { z: 2.6 }, slope: { z: 1.35 }, carmel: { z: 0.6 }, 'carmel/green': { show: 0 }, hand: { x: 70, z: 4.4, y: -330, size: 0.2, show: 0 }, mass: { x: -128, z: 0.62 },
  ...Object.fromEntries(CROWD.map((name, i) => [name, { x: [-176, -92, -8, 76, 166][i], z: 0.04 + (i % 2) * 0.02, y: 88, pose: 'watches' }])),
  elijah: { x: 270, z: 0.36, face: -1, pose: 'walks' }, akab: { x: 24, z: 0.6 }, stool: { x: 172, z: 0.3 }, lizard: { x: 0, z: 0.4, dx: 20, y: -112, size: 1 },
  baal: { z: 0.42 }, ...Object.fromEntries(RING.map((name) => [name, { z: 0.42, pose: 'dances' }])),
  thought: { x: 126, dx: -118, z: 0.16, y: -304, size: 0.1, face: -1 }, ...Object.fromEntries(IDOLS.map((name) => [name, { x: 126, dx: -118, z: 0.16, y: -276, size: 0.1 }])),
  scorch: { z: 0.3, show: 0 }, trench: { z: 0.3, size: 0.1, show: 0 }, 'trench/water': { show: 0 }, altar: { z: 0.3, size: 0.86 }, 'altar/wood': { show: 0 }, 'altar/wet': { show: 0 },
  ...Object.fromEntries(Object.entries(JARS).map(([name, [, side, z]]) => [name, { x: 0, dx: 320 * side, z, face: -side, pose: 'waits' }])), ...Object.fromEntries(STREAMS.map((name) => [name, { z: 0.22, show: 0 }])),
  glow: { z: 0.34, y: -70, show: 0, size: 0.4 }, fire: { z: 0.29, y: -760 }, steam: { z: 0.28, show: 0 },
  servant: { x: -20, z: 0.24, pose: 'runs' }, sprouts: { z: 0.1 }, car: { x: -430, z: 0.36, size: 0.86 }, king: { x: -430, z: 0.36, size: 0.86, dx: -178, y: -58 }, bank: { z: 4.6 }, 'bank/b1': { size: 0.05, show: 0 }, 'bank/b2': { size: 0.05, show: 0 }, 'bank/b3': { size: 0.05, show: 0 },
  world: { far: 0, bare: 1 }, air: { dust: 0.3 },
  sky: { is: 'storm' },
};

/** Three times, four jars. */
const ROUNDS = [0.7, 2.9, 5.1];
const pours = (at, i) => [
  [Object.keys(JARS).join(' '), at - 0.5, 0, { up: 1 }], ...Object.entries(JARS).map(([name, [, side, z]]) => [name, at - 0.45, 0.45, { dx: (z > 0.3 ? 132 : 146) * side }, 'even']), [Object.keys(JARS).join(' '), at, 0, { pose: 'brings', turn: 0 }],
  ...Object.entries(JARS).map(([name, [, side]]) => [name, at, 0.2, { turn: -9 * side }]), [STREAMS.join(' '), at + 0.12, 0, { up: 1 }], [STREAMS.join(' '), at + 0.14, 0.16, { show: 1 }], [STREAMS.join(' '), at + 1, 0.2, { show: 0 }],
  ['altar/wet', at + 0.4, 0.6, { show: 0.4 + i * 0.3 }], ['trench/water', at + 0.6, 0.8, { show: [0.4, 0.75, 1][i] }], [Object.keys(JARS).join(' '), at + 1.1, 0.2, { turn: 0 }], [Object.keys(JARS).join(' '), at + 1.2, 0, { pose: 'waits' }],
  ...(i < 2 ? Object.entries(JARS).map(([name, [, side]]) => [name, at + 1.2, 0.5, { dx: 260 * side }, 'even']) : []), ['elijah', at + 1.3, 0, { pose: i < 2 ? 'says' : 'stands' }],
];

export const beats = [
  // How long will you limp between the two?
  { verse: '11.18.21', lasts: 8.2, cues: [
    ['sky', 0, 1.2, 'noon'], ['sea coast slope', 0, 0.6, { up: 1 }], ['carmel', 0.1, 0.6, { up: 1 }], ['mass', 0.7, 0.6, { up: 1 }, 'pop'], ['akab', 1, 0.4, { up: 1 }, 'pop'], [CROWD.join(' '), 1.2, 0.4, { up: 1 }, 'pop', 0.09],
    ['elijah', 2.2, 0, { up: 1 }], ['elijah', 2.2, 1.4, { x: 138 }, 'even'], ['elijah', 3.6, 0, { pose: 'stands' }], ['elijah', 4.2, 0, { pose: 'asks' }],
    ['world', 0, 0, { at: 'elijah', up: 100 }],
  ] },
  // From morning until noon.
  { verse: '11.18.26', lasts: 8.2, cues: [
    [`${CROWD.join(' ')} akab elijah`, 0, 0.3, { up: 0 }], ['mass', 0, 0.35, { up: 0 }], ['sky', 0, 0.9, 'dawn'], ['sky', 1.8, 2, 'morning'], ['sky', 4.8, 2, 'noon'],
    ['baal', 0.2, 0.6, { up: 1 }, 'pop'], [RING.join(' '), 0.5, 0.4, { up: 1 }, 'pop', 0.1], ['stool', 0.6, 0.4, { up: 1 }, 'pop'], ['elijah', 0.7, 0, { x: 172, z: 0.29, y: -36, pose: 'sits' }], ['elijah', 0.8, 0.3, { up: 1 }],
    // No one answers. A lizard has found a good place.
    ['lizard', 3.4, 0, { up: 1, show: 0, size: 0.4 }], ['lizard', 3.45, 0.4, { show: 1, size: 1 }], ['lizard', 5.4, 0.3, { turn: -10 }], ['lizard', 6.4, 0.3, { turn: 0 }],
    ['world', 0, 0, { at: 'baal', up: 70 }],
  ] },
  // Shout louder! Perhaps he is thinking, or away, or asleep.
  { verse: '11.18.27', lasts: 8.6, cues: [
    ['lizard', 0, 0.25, { up: 0 }], ['stool', 0, 0.3, { up: 0 }], ['baal', 0, 0.8, { x: -76, z: 0.9 }], ['elijah', 0.2, 0, { x: 126, z: 0.16, y: 0, pose: 'talks', face: -1 }],
    ['thought', 0.7, 0, { up: 1 }], ['thought', 0.72, 0.5, { size: 0.84 }, 'pop'],
    ['idol-1', 1, 0, { up: 1 }], ['idol-1', 1.02, 0.4, { size: 0.92 }, 'pop'], ['idol-1/d1 idol-1/d2 idol-1/d3', 1, 0, { show: 0 }], ['idol-1/d1 idol-1/d2 idol-1/d3', 1.6, 0.2, { show: 1 }, 'smooth', 0.35], ['idol-1', 3.1, 0.25, { size: 0.1, show: 0 }],
    ['elijah', 3.2, 0, { pose: 'asks' }], ['idol-2', 3.3, 0, { up: 1 }], ['idol-2', 3.32, 0.4, { size: 0.92 }, 'pop'], ['idol-2', 3.4, 1.9, { dx: -72 }, 'even'], ['idol-2', 5.2, 0.25, { size: 0.1, show: 0 }],
    ['elijah', 5.3, 0, { pose: 'talks' }], ['idol-3', 5.4, 0, { up: 1, y: -300 }], ['idol-3', 5.42, 0.4, { size: 0.96 }, 'pop'],
    ['world', 0, 0, { at: 'elijah', up: 160 }],
  ] },
  // There was no sound.
  { verse: '11.18.29', lasts: 6.6, cues: [
    [`thought ${IDOLS.join(' ')} elijah`, 0, 0.25, { up: 0 }], ['baal', 0, 0.6, { x: 0, z: 0.42 }], ['sky', 0, 1.6, 'gold'], ['sky', 2.6, 2.6, 'dusk'],
    [RING.join(' '), 0.1, 0, { pose: 'shouts' }], ...RING.map((name, i) => [name, 1.2 + i * 0.34, 0, { pose: 'sits' }]), ['lizard', 0.2, 0, { up: 1 }], ['lizard', 4.6, 1.6, { dx: -60 }, 'even'], ['air', 3, 1.2, { dust: 0.7 }],
    ['world', 0, 0, { at: 'baal', up: 70 }], ['world', 2, 4.4, { zoom: 1.14 }],
  ] },
  // Twelve stones, one for each tribe.
  { verse: '11.18.31', lasts: 8.6, cues: [
    [`${RING.join(' ')} lizard`, 0, 0.25, { up: 0 }], ['world', 0, 0.5, { zoom: 1 }], ['air', 0, 0.8, { dust: 0.2 }], ['baal', 0, 0.8, { x: -170, z: 1 }], ['mass', 0.2, 0, { x: -210, z: 1.25 }], ['mass', 0.3, 0.5, { up: 1 }, 'pop'], [CROWD.join(' '), 0, 0, { y: 128 }],
    ['altar', 0.1, 0, { up: 1 }], ['elijah', 0.3, 0, { x: 0, dx: 118, z: 0.28, y: 0, face: -1, pose: 'asks', up: 1 }], [CROWD.join(' '), 0.6, 0.5, { up: 1 }, 'pop', 0.1],
    ...Array.from({ length: 6 }, (_, i) => [['elijah', 1.1 + i * 0.72, 0, { pose: 'bends' }], ['elijah', 1.46 + i * 0.72, 0, { pose: 'lifts' }]]).flat(), ['elijah', 5.5, 0, { pose: 'bends' }],
    ['trench', 5.6, 0, { up: 1, show: 1 }], ['trench', 5.62, 0.7, { size: 1 }, 'pop'], ...puff(1, 5.7, -60, 0.2, 0.9), ...puff(2, 5.8, 70, 0.2, 0.9), ['altar/wood', 6.7, 0, { show: 1, y: -70 }], ['altar/wood', 6.72, 0.36, { y: 0 }, 'fall'], ['elijah', 6.6, 0, { pose: 'stands' }],
    ['world', 0, 0, { at: 'altar', up: 80 }], ['world', 0.8, 3, { zoom: 1.1 }],
  ] },
  // Again! And a third time.
  { verse: '11.18.34', lasts: 7.8, cues: [
    ['elijah', 0.1, 0, { pose: 'says' }], ['elijah', 0.1, 0.5, { dx: 0, z: 0.9, y: 0 }], ...ROUNDS.flatMap(pours),
    ['lizard', 6, 0, { up: 1, show: 1, x: 0, dx: 270, y: 0, z: 0.2, face: -1, size: 1 }], ['lizard', 6.05, 0.9, { dx: 172 }, 'even'], ['lizard/head', 7.1, 0.3, { turn: 20 }],
    [Object.keys(JARS).join(' '), 6.5, 0.8, { dx: 0 }, 'even'], ...Object.entries(JARS).map(([name, [, side, z]]) => [name, 6.5, 0.8, { dx: (z > 0.3 ? 196 : 236) * side }, 'even']),
  ] },
  // Answer me, LORD, answer me.
  { verse: '11.18.38', lasts: 10.4, cues: [
    ['elijah', 0.2, 0, { pose: 'walks', face: 1 }], ['elijah', 0.2, 0.9, { dx: 156, z: 0.24 }, 'even'], ['elijah', 1.1, 0, { pose: 'prays', face: -1 }], ['sky', 0, 2, 'evening'], ['lizard', 2.6, 0, { face: 1 }], ['lizard/head', 2.6, 0, { turn: 0 }], ['lizard', 2.6, 0.5, { dx: 330 }, 'even'], ['world', 0.4, 2, { zoom: 1 }], ['mass baal', 0.4, 0.5, { up: 0 }],
    ['glow', 2.4, 0, { up: 1 }], ['fire', 3.1, 0, { up: 1 }], ['fire', 3.12, 0.5, { y: -84, wide: 0.86 }, 'fall'], ['glow', 3.4, 0.8, { show: 1, size: 1.1 }], ...thump(3.6, 6), ['air', 3.6, 1, { embers: 0.9, dust: 0 }], ['sky', 3.4, 2, 'night'],
    // All of them, on their faces.
    ...CROWD.map((name, i) => [name, 4 + i * 0.13, 0, { pose: 'bows', y: 58, z: 0.12, face: i < 2 ? 1 : i > 2 ? -1 : 1 }]), ...Object.entries(JARS).map(([name, [, side]], i) => [name, 4.1 + i * 0.14, 0, { pose: 'bows', face: -side }]),
    // It takes the wood, and the stones, and the dust, and the water in the trench.
    ['altar/wood', 4.4, 0.5, { show: 0 }], ['altar/wet', 4.4, 0.5, { show: 0 }], ['fire', 4.7, 1.5, { y: 4 }, 'even'], ...Array.from({ length: 12 }, (_, i) => [`altar/s${12 - i}`, 4.75 + i * 0.12, 0.25, { show: 0 }]), ['fire', 6.2, 0.4, { wide: 1.2 }], ['trench/water', 6.2, 0.9, { show: 0 }],
    ['steam', 6.2, 0, { up: 1 }], ['steam', 6.2, 0.4, { show: 0.8 }], ['steam', 7.4, 1.2, { show: 0 }], ['scorch', 5.4, 0, { up: 1 }], ['scorch', 6.2, 0.8, { show: 1 }],
    ['fire', 7.2, 0.9, { y: -900 }], ['glow', 7, 1.4, { show: 0.35, size: 0.7 }], ['air', 7.4, 1.6, { embers: 0.3 }], ['elijah', 8.2, 0, { pose: 'stands' }],
    ['world', 2.6, 2, { zoom: 1.08 }], ['world', 7, 2.4, { zoom: 1 }],
  ] },
  // As small as a hand.
  { verse: '11.18.44', lasts: 12.2, cues: [
    [`altar trench scorch glow lizard ${CROWD.join(' ')} ${Object.keys(JARS).join(' ')}`, 0, 0.35, { up: 0 }], ['elijah', 0, 0.2, { up: 0 }], ['air', 0, 0.6, { embers: 0, dust: 0.2 }], ['sky', 0, 1.2, 'day'],
    ['elijah', 0.3, 0, { x: -96, dx: 0, z: 0.2, y: 0, face: 1, pose: 'bows' }], ['elijah', 0.35, 0.3, { up: 1 }], ['stool', 0.2, 0, { x: 108, z: 0.3 }], ['stool', 0.3, 0.4, { up: 1 }, 'pop'], ['servant', 0.4, 0.3, { up: 1 }],
    // Six times nothing.
    ['hand', 4.6, 0, { up: 1, show: 1 }], ['hand', 4.65, 1.4, { size: 1, y: -366 }], ['servant', 5.9, 0, { pose: 'points', x: 60, z: 0.22, y: 0, face: 1 }], ['elijah', 6.3, 0, { pose: 'prays', z: 0.24 }],
    ['world', 4.4, 0, { at: 'hand', up: 0 }], ['world', 4.5, 1.2, { zoom: 1.5 }], ['world', 6, 1, { zoom: 1 }],
    ['sky', 6.6, 1.6, 'storm'], ['bank', 6.2, 0, { up: 1 }], ['bank/b3', 6.2, 0.3, { show: 1 }], ['bank/b3', 6.2, 1.5, { size: 1 }, 'out'], ['bank/b2', 6.6, 0.3, { show: 1 }], ['bank/b2', 6.6, 1.5, { size: 1 }, 'out'], ['bank/b1', 7, 0.3, { show: 1 }], ['bank/b1', 7, 1.4, { size: 1 }, 'out'], ['hand', 6.3, 1, { size: 2.6, show: 0 }],
    ['air', 7, 1.2, { rain: 1, dust: 0 }], ['servant', 7.3, 0, { pose: 'shrugs' }], ['carmel/green', 7.6, 2.6, { show: 1 }], ['sprouts', 7.6, 0, { up: 1 }], ...[1, 2, 3, 4, 5].flatMap((n) => [[`sprouts/g${n}`, 7.6, 0, { size: 0 }], [`sprouts/g${n}`, 7.8 + n * 0.16, 0.6, { size: 1 }, 'pop']]),
    // And he ran ahead of the king, all the way.
    ['servant', 8.1, 0.3, { up: 0 }], ['elijah', 8.1, 0, { pose: 'runs', x: -96, z: 0.3 }], ['elijah', 8.1, 2.1, { x: 470 }, 'even'], ['car king', 8, 0, { up: 1 }], ['car king', 8, 2.9, { x: 560 }, 'even'],
    ['lizard', 10.2, 0, { up: 1, x: 108, dx: 170, z: 0.28, y: 0, face: -1 }], ['lizard', 10.25, 0.9, { dx: 6, y: -34 }, 'even'], ['lizard/head', 11.2, 0.3, { turn: -30 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
const part = (since, at, over) => Math.min(Math.max((since - at) / over, 0), 1);
const soft = (t) => t * t * (3 - 2 * t);
/** Where the twelve stones lie before he takes them up, from where each of them is to be. */
const RUIN = [[-96, 22], [60, 30], [-120, 6], [84, 12], [-60, 52], [136, 44], [-150, 40], [40, 66], [-30, 92], [112, 74], [-110, 100], [74, 104]];

export function moves({ time, beat, since, of }) {
  if (beat === CHOOSE && since > 4.6 && since < 7.6) {
    // Together: to this side, and to that.
    const lean = 9 * Math.sin(((since - 4.6) / 0.75) * Math.PI) * Math.min(1, (7.6 - since) * 2);
    for (const name of CROWD) { of(name).turn += lean; of(name).dx += lean * 1.6; }
  }
  if (beat === DANCE || beat === MOCK || beat === SILENCE) {
    // Round and round it. In the evening they are where they fell.
    RING.forEach((name, i) => {
      const at = (beat === SILENCE ? 7.9 : since * 0.95) + (i * Math.PI * 2) / 7;
      const it = of(name);
      Object.assign(it, { x: of('baal').x, dx: 142 * Math.cos(at), z: of('baal').z - 0.18 * Math.sin(at), face: Math.sin(at) > 0 ? -1 : 1 });
      if (beat !== SILENCE) it.y -= 11 * Math.abs(swing(time, 7.4, i));
    });
  }
  if (beat === MOCK) {
    for (const name of ['thought', ...IDOLS]) of(name).y += 4 * swing(time, 1.6);
    of('idol-1').turn += 2 * swing(time, 1.8);
    of('idol-2').turn += 5 * swing(time, 7.4);
    of('idol-2/bundle').turn = 9 * swing(time, 7.4, 1);
    const breath = 1 + 0.12 * swing(time, 2.6);
    Object.assign(of('idol-3/cover'), { size: breath, wide: 1 / breath });
  }
  if (beat === STONES) {
    RUIN.forEach(([x, y], i) => {
      const t = soft(part(since, 1.1 + i * 0.36, 0.44));
      Object.assign(of(`altar/s${i + 1}`), { x: x * (1 - t), y: y * (1 - t) - 190 * t * (1 - t), turn: ((i % 2 ? 40 : -34) + i * 6) * (1 - t) });
    });
  }
  if (beat === WATER) Object.entries(JARS).forEach(([name, [, side, z]], i) => Object.assign(of(STREAMS[i]), { x: 0, dx: of(name).dx - 66 * side, y: -112 + (z > 0.3 ? 8 : 0), z: z - 0.02, face: -side, wide: 1 + 0.12 * swing(time, 17, i) }));
  if (beat === FIRE) {
    ['outer', 'mid', 'inner', 'core'].forEach((name, i) => Object.assign(of(`fire/${name}`), { wide: 1 + 0.09 * swing(time, 8 + i * 1.7, i), turn: 0.9 * swing(time, 5 + i, i * 2) }));
    ['m1', 'm2', 'm3'].forEach((name, i) => Object.assign(of(`steam/${name}`), { y: -26 * Math.max(since - 6.2, 0) * (1 + i * 0.2), size: 1 + 0.2 * Math.max(since - 6.2, 0) }));
    of('glow').size *= 1 + 0.03 * swing(time, 4);
  }
  if (beat === RAIN && since > 7.9) {
    const gait = since * 15;
    for (const [leg, from] of [['near-1', 0], ['far-1', 0.7], ['near-2', Math.PI], ['far-2', Math.PI + 0.7]]) of(`car/${leg}`).turn = 34 * Math.sin(gait + from);
    of('car/wheel').turn = since * 420;
    of('car/head').turn = 3 * Math.sin(gait);
    of('car/tail').turn = 9 * Math.sin(gait * 0.5);
    for (const name of ['car', 'king']) of(name).y -= 4 * Math.abs(Math.sin(gait * 0.5));
    if (since > 11.5) of('lizard/head').turn += 3 * swing(time, 6);
  }
  if (beat === RAIN && since < 5.9) {
    // Up to look, and back to say it: nothing. The seventh time he stays there.
    const trips = [0.5, 1.6, 2.4, 3, 3.5, 3.95, 4.35];
    const i = Math.max(trips.findLastIndex((at) => since >= at), 0);
    const over = i < 6 ? trips[i + 1] - trips[i] : 0.6;
    const t = part(since, trips[i], over);
    const there = i < 6 ? (t < 0.5 ? t * 2 : 2 - t * 2) : t;
    const up = there > 0.86;
    Object.assign(of('servant'), { x: -40 + 148 * soft(there), z: 0.24 + 0.05 * there, y: -42 * soft(part(there, 0.8, 0.2)), face: i < 6 && t > 0.5 ? -1 : 1, pose: up || i > 5 ? 'looks' : 'runs' });
  }
}
