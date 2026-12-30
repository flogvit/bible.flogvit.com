// A man was going down from Jerusalem to Jericho, Luke 10,30–37, as it is told at its stop on the walk
// (docs/claude/vandring.md). It is told by the tracks in the road: two of them go round him, in the same
// steps, and one goes straight to him. The robbers are shadows on the rock, and so is the one who sits up with him that
// night. The last to come that way is whoever is asked to go and do likewise.

import { puff } from '../walk-kit.js';
import { sizeAt, smooth } from '../walk-world.js';

/** The beats, by what happens in them. */
const [DOWN, FALLS, PRIEST, LEVITE, SEES, CARES, CARRIES, PAYS, GO] = [0, 1, 2, 3, 4, 5, 6, 7, 8];
/** The way down, as it lies in its own drawing, to where they are waiting. */
const WAY = [[-146, -398], [124, -336], [-128, -262], [136, -186], [-136, -104], [92, -34]];
/** Where the road can be left, and the way round him: on the other side. */
const TURNS = 124;
const round = (t) => ({ dx: -TURNS + 2 * TURNS * t, z: 0.2 + 0.38 * Math.sin(Math.PI * t) });
const straight = (t) => ({ dx: -TURNS + 96 * t, z: 0.2 - 0.06 * t });
const away = (t) => ({ dx: 74 + 110 * t, z: 0.17 + 0.02 * t });
/** How a pair of tracks lies there, seen from where the reader stands. */
const along = (way, t) => {
  const [a, b] = [way(t - 0.03), way(t + 0.03)].map(({ dx, z }) => [dx * sizeAt(z), 230 * sizeAt(z)]);
  return { ...way(t), turn: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
};
const STEPS = [0.08, 0.25, 0.42, 0.59, 0.76, 0.93];
const row = (name, n) => Array.from({ length: n }, (_, i) => `${name}-${i + 1}`);
const [TRACKS, SOLES, HOOVES] = [row('step', 6), row('sole', 3), row('hoof', 4)];
const NIGHT_IN = 'inn/bed inn/sitter inn/arm';

export const cast = {
  descent: { behind: true, sharp: 0.55, travels: 70 }, tiny: { is: { walks: 'man5.walk+staff' }, on: 'descent 0 0', over: 2, sharp: 0.6 },
  wall: { behind: true, sharp: 0.62 }, bend: { behind: true, over: 1, sharp: 0.62, travels: 260 }, boulder: { over: 1 }, thorn: { over: 6 },
  'shade-man': { over: 0 }, 'shade-1': { over: 1 }, 'shade-2': { like: 'shade-1', limbs: true, over: 1 }, 'shade-3': { like: 'shade-1', limbs: true, over: 1 }, 'shade-run': { over: 1 }, 'shade-off': { like: 'shade-run', limbs: true, over: 1 },
  man: { is: { walks: 'man5.walk', stops: 'man5.stand', lies: 'man5.sleep:linen' }, over: 4, shadow: 30 }, mantle: { over: 9 }, hand: { over: 6 },
  ...Object.fromEntries([...TRACKS, ...SOLES].map((name) => [name, name === 'step-1' ? { over: 0 } : { like: 'step-1', over: 0 }])), ...Object.fromEntries(HOOVES.map((name) => [name, name === 'hoof-1' ? { over: 0 } : { like: 'hoof-1', over: 0 }])),
  priest: { is: { walks: 'priest.walk', stands: 'priest.stand', turns: 'priest.back' }, over: 2, shadow: 30 }, levite: { is: { plays: 'levite.walk+harp', stops: 'levite.hold+harp' }, over: 2, shadow: 30 }, notes: { is: '#notes', over: 9 },
  sam: { is: { stands: 'man4.stand:teal', runs: 'man4.run:teal', kneels: 'man4.kneel:teal', binds: 'man4.kneel:teal,beard', lifts: 'man4.reach:teal,beard', leads: 'man4.pull:teal,beard', gives: 'man4.give:teal,beard', rests: 'man4.stand:teal,beard' }, over: 3, shadow: 30 },
  donkey: { is: { alone: 'donkey', ridden: 'man4.ride:teal^donkey', carries: 'man5.ride:linen^donkey', homewards: 'man4.ride:teal,beard^donkey' }, over: 1, shadow: 42 },
  flask: { is: '#oilflask', over: 9 }, skin: { is: '#wineskin', over: 9 }, oil: { over: 8 }, wine: { over: 8 }, ribbon: { over: 9 }, wrap: { over: 7, sharp: 1.3 }, cape: { over: 6 },
  inn: { behind: true, sharp: 1.5, lit: 'light open guest wave' }, lamplight: { over: 1, sharp: 0.5 }, palm: { is: '#palm', behind: true, over: 1 }, host: { is: { stands: 'man.stand:saffron', gives: 'man.give:saffron' }, over: 2, shadow: 30 }, 'coin-1': { over: 9 }, 'coin-2': { like: 'coin-1', over: 9 }, promise: { over: 10 },
  woman: { is: { sits: 'oldwoman.sit', walks: 'oldwoman.walk' }, over: 3, shadow: 30 }, girl: { is: { walks: 'girl.walk', gives: 'girl.give' }, over: 4, shadow: 24 }, basket: { is: '#basket', over: 5 },
  'dust-1': { is: 'david-goliath/dust-1', over: 12 }, 'dust-2': { is: 'david-goliath/dust-2', over: 12 }, 'dust-3': { is: 'david-goliath/dust-3', over: 12 }, 'dust-4': { is: 'david-goliath/dust-4', over: 12 },
};

export const first = {
  descent: { z: 0.9, dx: 38 }, 'descent/gang': { y: 46 }, tiny: { dx: WAY[0][0], y: WAY[0][1], size: 0.13 }, wall: { z: 0.66 }, bend: { z: 0.62 }, boulder: { dx: -152, z: 0.03, size: 0.72 }, thorn: { dx: 104, z: 0.1, size: 0.9 }, 'thorn/bloom': { show: 0 },
  'shade-man': { z: 0.655, show: 0.55, size: 1.5 }, 'shade-1': { x: 260, z: 0.65, show: 0.6, size: 1.5, face: -1 }, 'shade-2': { x: -260, z: 0.65, show: 0.6, size: 1.6 }, 'shade-3': { z: 0.652, dx: 70, show: 0, size: 1.4, face: -1 }, 'shade-run': { z: 0.65, show: 0.6, size: 1.4 }, 'shade-off': { z: 0.65, show: 0.6, size: 1.5, face: -1 },
  man: { x: -240, z: 0.2, pose: 'walks' }, mantle: { z: 0.2, y: -60 }, hand: { dx: 20, z: 0.095, y: -15, turn: -97 },
  ...Object.fromEntries(TRACKS.map((name, i) => [name, { ...along(round, STEPS[i]), show: 0 }])), ...Object.fromEntries(SOLES.map((name, i) => [name, { ...along(straight, 0.12 + i * 0.27), show: 0 }])), ...Object.fromEntries(HOOVES.map((name, i) => [name, { ...along(away, 0.12 + i * 0.3), show: 0 }])),
  priest: { x: -240, z: 0.2, pose: 'walks' }, levite: { x: -240, z: 0.2, pose: 'plays' }, notes: { z: 0.26, y: -150, size: 0.7 }, sam: { z: 0.2, pose: 'stands' }, donkey: { x: -270, z: 0.24, pose: 'ridden' },
  flask: { z: 0.08, dx: -2, y: -66, size: 0.56 }, skin: { z: 0.08, dx: -6, y: -62, size: 0.56 }, oil: { z: 0.09, y: -76, dx: 26, size: 0.8 }, wine: { z: 0.09, y: -72, dx: 26, size: 0.8 }, ribbon: { z: 0.08, dx: -26, y: -112, size: 0.1 }, wrap: { z: 0.09, dx: 47, y: -22, turn: 86, size: 0.8 }, cape: { z: 0.17 },
  inn: { x: 430, z: 0.5 }, 'inn/open': { show: 0 }, 'inn/light': { show: 0 }, 'inn/bed': { show: 0 }, 'inn/sitter': { show: 0 }, 'inn/arm': { show: 0 }, 'inn/guest': { show: 0 }, 'inn/wave': { show: 0 }, lamplight: { z: 0.49, y: -113, show: 0 }, palm: { x: 430, dx: -204, z: 0.51, size: 1.5 },
  host: { dx: -58, z: 0.42 }, 'coin-1': { z: 0.3, size: 0.6 }, 'coin-2': { z: 0.3, size: 0.6 }, promise: { dx: 78, z: 0.28, y: -128, size: 0.1 },
  woman: { dx: 14, z: 0.1, pose: 'sits' }, girl: { x: -230, z: 0.2, size: 0.78, pose: 'walks' }, basket: { dx: 66, z: 0.08, size: 0.8 },
  world: { far: 0, bare: 1 }, air: {},
  sky: { is: 'noon' },
};

/** One who comes that way, sees him, and goes past on the other side. */
const passes = (who, walks, { comes, sees, goes, over, leaves }) => [
  [who, comes[0], 0, { up: 1, pose: walks }], [who, comes[0], comes[1] - comes[0], { x: 0, dx: -TURNS }, 'even'],
  ['hand', sees - 0.1, 0.7, { turn: -16 }], ['hand', goes + over * 0.62, 0.9, { turn: -97 }],
  [who, goes + over, 0, { pose: walks }], [who, goes + over, leaves, { x: 250 }, 'even'], [who, goes + over + leaves, 0, { up: 0 }],
];

export const beats = [
  // Down from Jerusalem, to Jericho.
  { verse: '42.10.30', lasts: 7.4, cues: [
    ['sky', 0, 1, 'dawn'], ['descent', 0, 0.8, { up: 1 }], ['tiny', 0.5, 0.2, { up: 1 }], ['sky', 2, 3.4, 'sunrise'], ['descent/gang', 4.5, 0.4, { y: 0 }, 'pop'],
    ['world', 0, 0, { at: 'tiny', up: 90 }], ['world', 4.8, 2.2, { zoom: 2 }],
  ] },
  // What the rock saw.
  { verse: '42.10.30', lasts: 7, cues: [
    ['world', 0, 0.3, { zoom: 1 }], ['descent', 0, 0.35, { up: 0 }], ['wall bend', 0.15, 0.5, { up: 1 }], ['boulder thorn', 0.4, 0.4, { up: 1 }, 'pop'],
    ['man shade-man', 0.5, 0, { up: 1 }], ['man', 0.5, 1.7, { x: 0, dx: -14 }, 'even'], ['shade-1 shade-2', 1.2, 0, { up: 1 }], ['shade-1', 1.2, 1.1, { x: 0, dx: 168 }, 'even'], ['shade-2', 1.4, 1, { x: 0, dx: -172 }, 'even'], ['shade-3', 1.8, 0, { up: 1, y: 90 }], ['shade-3', 1.85, 0.5, { y: 0, show: 0.6 }],
    ['man', 2.2, 0, { pose: 'stops' }], ['shade-1', 2.5, 0.7, { dx: 84 }], ['shade-2', 2.5, 0.7, { dx: -78 }], ['shade-3', 2.5, 0.7, { dx: 30 }],
    ...puff(1, 2.7, 0, 0.27, 2.6, 2.6), ...puff(2, 2.8, -40, 0.26, 2.4, 2.4), ...puff(3, 2.85, 44, 0.25, 2.4, 2.5), ...puff(4, 2.95, 4, 0.24, 2.8, 2.6), ['air', 2.7, 0.4, { dust: 1 }], ['world', 2.75, 0, { shake: 5 }], ['world', 2.8, 0.9, { shake: 0 }, 'ring'],
    ['man', 3.05, 0, { show: 0 }], ['mantle', 3.1, 0, { up: 1 }], ['mantle', 3.12, 1.1, { dx: -230, y: -190, turn: -220 }, 'out'], ['mantle', 3.9, 0.3, { show: 0 }], ['man', 3.3, 0, { pose: 'lies', dx: 0, z: 0.1, show: 1 }], ['hand', 3.3, 0, { up: 1 }],
    ['shade-man shade-1 shade-2 shade-3', 3.2, 0.3, { show: 0 }], ['shade-run shade-off', 3.4, 0, { up: 1 }], ['shade-run', 3.4, 1.4, { x: 330 }, 'even'], ['shade-off', 3.5, 1.4, { x: -330 }, 'even'], ['shade-run shade-off', 4.7, 0.2, { show: 0 }],
    ['air', 4.4, 1.6, { dust: 0.15 }], ['sky', 4.6, 2.2, 'morning'],
    ['world', 0.4, 0, { at: 'boulder', up: 90 }],
  ] },
  // By chance a priest was going down that road.
  { verse: '42.10.31', lasts: 8, cues: [
    ['sky', 0.4, 3, 'noon'], ...passes('priest', 'walks', { comes: [0.3, 2.3], sees: 2.7, goes: 3.7, over: 2.6, leaves: 1.4 }),
    ['priest', 2.3, 0, { pose: 'stands' }], ['priest', 2.7, 0.4, { turn: 7 }], ['priest', 3.4, 0.2, { turn: -3, dx: -TURNS - 8 }], ['priest', 3.6, 0.1, { turn: 0 }], [TRACKS.join(' '), 7.9, 0, { up: 1, show: 0.6 }],
  ] },
  // In the same way.
  { verse: '42.10.32', lasts: 7, cues: [
    ['sky', 0.4, 3, 'day'], ...passes('levite', 'plays', { comes: [0.2, 1.9], sees: 2.2, goes: 2.9, over: 2.5, leaves: 1.4 }), ['notes', 0.3, 0, { up: 1 }],
    ['levite', 1.9, 0, { pose: 'stops' }], ['levite', 2.2, 0.3, { turn: 6 }], ['levite', 2.7, 0.2, { turn: 0 }], ['levite', 2.9, 0, { pose: 'plays' }], [TRACKS.join(' '), 6.9, 0, { show: 1 }],
  ] },
  // But a Samaritan.
  { verse: '42.10.33', lasts: 7.2, cues: [
    ['sky', 0.2, 3, 'gold'], ['donkey', 0.2, 0, { up: 1 }], ['donkey', 0.2, 2, { x: 0, dx: -132 }, 'even'], ['donkey', 2.5, 0, { pose: 'alone' }], ['sam', 2.5, 0, { up: 1, dx: -100, z: 0.2 }], ['hand', 2.4, 0.7, { turn: -30 }],
    // Round, like the others? No.
    ['sam', 2.9, 0.4, { turn: -6 }], ['sam', 3.5, 0.3, { turn: 7 }], ['sam', 3.9, 0, { pose: 'runs', turn: 0 }], ['sam', 3.9, 0.8, { dx: -28, z: 0.14 }, 'even'], ['sam', 4.7, 0, { pose: 'kneels' }],
    ...SOLES.map((name, i) => [name, 4.05 + i * 0.22, 0, { up: 1, show: 1 }]), ['hand', 4.8, 0.6, { turn: 6 }],
    ['world', 0, 0, { at: 'man', up: -26 }], ['world', 4.4, 2.4, { zoom: 1.5 }],
  ] },
  // Oil, and wine, and what he had round his own head.
  { verse: '42.10.34', lasts: 9.3, cues: [
    ['flask', 0.2, 0, { up: 1 }], ['flask', 0.3, 0.4, { turn: 118 }], ['oil', 0.7, 0, { up: 1, wide: 0.4 }], ['oil', 0.72, 0.2, { wide: 1 }], ['oil', 1.7, 0.2, { show: 0 }], ['flask', 1.7, 0.3, { turn: 0 }], ['flask', 2, 0.2, { show: 0 }],
    ['skin', 2.1, 0, { up: 1 }], ['skin', 2.2, 0.4, { turn: 60 }], ['wine', 2.6, 0, { up: 1, wide: 0.4 }], ['wine', 2.62, 0.2, { wide: 1 }], ['wine', 3.4, 0.2, { show: 0 }], ['skin', 3.4, 0.3, { turn: 0 }], ['skin', 3.7, 0.2, { show: 0 }], ['hand', 3.4, 0.5, { turn: -97 }],
    ['sam', 3.9, 0, { pose: 'binds' }], ['ribbon', 3.9, 0, { up: 1 }], ['ribbon', 3.92, 0.6, { size: 0.62 }, 'out'], ['ribbon', 4.7, 0.5, { dx: 47, y: -24, size: 0.1 }], ['ribbon', 5.2, 0, { show: 0 }], ['wrap', 5.1, 0, { up: 1, size: 0.3 }], ['wrap', 5.12, 0.4, { size: 0.86 }, 'pop'],
    ['world', 5.4, 1, { zoom: 1 }],
    // On his own donkey.
    ['donkey', 5.3, 0.6, { dx: -40, z: 0.34 }, 'even'], ['donkey', 5.9, 0.7, { dx: 74, z: 0.19 }, 'even'], ['sam', 6.3, 0, { pose: 'lifts' }], ['hand', 6.4, 0, { up: 0 }], ['man', 6.4, 0.6, { dx: 72, y: -96, turn: -40 }], ['wrap', 6.4, 0.6, { dx: 98, y: -168, turn: 34 }], ['man', 7, 0, { up: 0 }], ['donkey', 7, 0, { pose: 'carries' }], ['donkey', 7, 0.15, { y: 4 }], ['donkey', 7.15, 0.2, { y: 0 }], ['wrap', 7, 0.15, { dx: 75, y: -167, turn: 0, z: 0.18 }],
    ['cape', 7.3, 0, { up: 1, dx: 20, y: -90, size: 0.8 }], ['cape', 7.32, 0.4, { dx: 69, y: -106, size: 1 }, 'out'],
    ['sam', 7.6, 0, { pose: 'leads' }], ['sam', 7.6, 0.6, { dx: 168, z: 0.16 }, 'even'], ['sam donkey wrap cape', 8, 1.2, { x: 170 }, 'even'], ...HOOVES.map((name, i) => [name, 8.1 + i * 0.25, 0, { up: 1, show: 1 }]),
  ] },
  // To an inn, and the light is on all night.
  { verse: '42.10.34', lasts: 8.6, cues: [
    [`wall boulder thorn ${[...TRACKS, ...SOLES, ...HOOVES].join(' ')}`, 0, 0.3, { up: 0 }], ['sky', 0, 1.2, 'dusk'], ['descent', 0, 0, { z: 2.3 }], ['descent/gang', 0, 0, { show: 0 }], ['descent', 0.1, 0.6, { up: 1 }],
    ['sam donkey wrap cape', 0, 0, { x: -34 }], ['sky', 1.4, 2.4, 'starry'], ['bend', 0, 3.4, { dx: -250 }, 'even'], ['descent', 0.7, 2.7, { dx: -60 }, 'even'], ['inn palm', 0.3, 0, { up: 1 }], ['inn palm', 0.3, 3.1, { x: 30 }, 'even'], ['lamplight', 0.4, 0, { up: 1 }], ['inn/light', 1.4, 0.5, { show: 1 }], ['lamplight', 1.4, 0.6, { show: 0.8 }],
    ['inn/door', 3.4, 0.2, { show: 0 }], ['inn/open', 3.4, 0.2, { show: 1 }], ['sam donkey wrap cape', 3.7, 0.5, { show: 0 }], ['inn/open', 4.5, 0.3, { show: 0 }], ['inn/door', 4.5, 0.2, { show: 1 }], [NIGHT_IN, 4.7, 0.4, { show: 1 }],
    ['inn/arm', 5.8, 0.6, { turn: -26 }], ['inn/arm', 6.8, 0.6, { turn: 0 }], ['inn/arm', 7.7, 0.6, { turn: -26 }],
    ['world', 0, 0, { at: 'inn', up: 113 }], ['world', 4.4, 2.4, { zoom: 2.3 }],
  ] },
  // The next day. Take care of him, and what more you spend I will repay when I come back.
  { verse: '42.10.35', lasts: 8.7, cues: [
    ['world', 0, 0.8, { zoom: 1 }], ['sky', 0, 1.4, 'dawn'], ['inn/light', 0.2, 0.6, { show: 0 }], ['lamplight', 0.2, 0.6, { show: 0 }], [NIGHT_IN, 0.2, 0.3, { show: 0 }], ['inn/guest inn/wave', 0.6, 0.4, { show: 1 }], ['host', 0.7, 0.4, { up: 1 }, 'pop'], ['sam', 0.7, 0, { up: 0 }], ['sam', 0.72, 0, { x: 0, dx: 44, z: 0.36, face: -1, pose: 'gives', show: 1 }], ['sam', 0.8, 0.4, { up: 1 }, 'pop'],
    ...[0, 1].flatMap((n) => [[`coin-${n + 1}`, 1.5 + n * 0.5, 0, { up: 1, dx: 4, y: -100 }], [`coin-${n + 1}`, 1.52 + n * 0.5, 0.45, { dx: -30 }, 'even'], [`coin-${n + 1}`, 1.52 + n * 0.5, 0.22, { y: -132 }, 'out'], [`coin-${n + 1}`, 1.75 + n * 0.5, 0.22, { y: -96 }, 'fall'], [`coin-${n + 1}`, 2 + n * 0.5, 0.1, { show: 0 }]]), ['host', 1.4, 0, { pose: 'gives' }], ['host', 2.7, 0, { pose: 'stands' }],
    ['promise', 2.8, 0, { up: 1 }], ['promise', 2.82, 0.4, { size: 0.9 }, 'pop'], ['promise/m1 promise/m2 promise/m3 promise/back promise/rider', 2.8, 0, { show: 0 }], ['promise/m1 promise/m2 promise/m3', 3.3, 0.15, { show: 1 }, 'smooth', 0.28], ['promise/back', 4.3, 0.3, { show: 1 }], ['promise/rider', 4.6, 0, { x: 26 }], ['promise/rider', 4.6, 0.8, { x: 0, show: 1 }], ['promise', 6, 0.25, { size: 0.1, show: 0 }],
    ['sky', 5, 2.4, 'morning'], ['donkey', 0.6, 0, { up: 0, show: 1, pose: 'homewards', x: 0, dx: 96, z: 0.3 }], ['sam', 6.3, 0.25, { up: 0 }], ['donkey', 6.4, 0.35, { up: 1 }, 'pop'], ['donkey', 6.8, 1.8, { x: 260 }, 'even'], ['wrap cape', 0, 0, { up: 0 }],
  ] },
  // Go and do likewise.
  { verse: '42.10.37', lasts: 8.4, cues: [
    ['inn palm host descent', 0, 0.3, { up: 0 }], ['donkey', 0, 0, { up: 0 }], ['bend', 0, 0, { dx: 0 }], ['wall', 0.1, 0.5, { up: 1 }], ['boulder thorn', 0.3, 0.4, { up: 1 }, 'pop'], ['thorn/bloom', 0.3, 0, { show: 1 }], [[...TRACKS, ...SOLES, ...HOOVES].join(' '), 0.4, 0.3, { up: 1 }], ['sky', 0, 1, 'morning'],
    ['woman basket', 0.5, 0.4, { up: 1 }, 'pop'], ['girl', 1, 0, { up: 1 }], ['girl', 1, 1.7, { x: 0, dx: -TURNS }, 'even'], ['girl', 2.8, 0.3, { turn: -6 }], ['girl', 3.5, 0.3, { turn: 6 }], ['girl', 3.9, 0, { turn: 0 }], ['girl', 3.9, 1.1, { dx: -46, z: 0.14 }, 'even'], ['girl', 5, 0, { pose: 'gives' }],
    ['woman', 5.6, 0, { pose: 'walks' }], ['basket', 5.7, 0.4, { dx: -18, y: -46, z: 0.13 }], ['girl', 6, 0, { pose: 'walks' }], ['woman girl basket', 6.1, 2.2, { x: 116 }, 'even'],
    ['world', 0, 0, { at: 'boulder', up: 90 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
const part = (since, at, over) => Math.min(Math.max((since - at) / over, 0), 1);
/** When each of them has gone round him: from, and for how long. */
const ROUND = { [PRIEST]: ['priest', 3.7, 2.6, 0.6], [LEVITE]: ['levite', 2.9, 2.5, 1] };

export function moves({ time, beat, since, of }) {
  if (beat === DOWN) {
    const on = part(since, 0.8, 5.9) * (WAY.length - 1);
    const leg = Math.min(Math.floor(on), WAY.length - 2);
    const [a, b] = [WAY[leg], WAY[leg + 1]];
    Object.assign(of('tiny'), { dx: a[0] + (b[0] - a[0]) * (on - leg), y: a[1] + (b[1] - a[1]) * (on - leg) - 1.4 * Math.abs(swing(time, 9)), size: 0.13 + 0.034 * on, face: b[0] > a[0] ? 1 : -1 });
  }
  if (beat === FALLS) {
    const man = of('man');
    if (since < 3.2) Object.assign(of('shade-man'), { x: man.x, dx: man.dx * 1.2 + 26 });
    for (const [name, from] of [['shade-1', 0], ['shade-2', 1.4], ['shade-3', 2.6]]) { of(`${name}/arm`).turn = -14 + 16 * swing(time, 7, from); of(name).y -= 5 * Math.abs(swing(time, 6, from)); }
    for (const name of ['shade-run', 'shade-off']) { of(`${name}/leg-1`).turn = 34 * swing(time, 13); of(`${name}/leg-2`).turn = -34 * swing(time, 13); of(name).y -= 9 * Math.abs(swing(time, 13)); }
  }
  if (beat >= FALLS && beat <= CARES) of('man').size *= 1 + 0.012 * swing(time, 1.9);
  if (ROUND[beat]) {
    const [who, from, over, deep] = ROUND[beat];
    const it = of(who);
    const t = part(since, from, over);
    if (since > from && t < 1) {
      Object.assign(it, round(t));
      // With his back to it. The other one puts his feet where the first one had his.
      if (who === 'priest' && t > 0.2 && t < 0.8) it.pose = 'turns';
      if (who === 'levite') it.y -= 13 * Math.abs(Math.sin(t * Math.PI * 6));
    } else if (t === 1) Object.assign(it, round(1));
    TRACKS.forEach((name, i) => { if (t > STEPS[i]) Object.assign(of(name), { up: 1, show: deep }); });
    const walks = since < 1.9 || t === 1;
    if (who === 'levite') Object.assign(of('notes'), { x: it.x, dx: it.dx + 34 + 6 * swing(time, 3), y: -150 - 34 * ((time * 0.9) % 1), show: walks ? Math.sin(((time * 0.9) % 1) * Math.PI) : 0 });
  } else of('notes').show = 0;
  if (beat === CARRIES && since < 3.5) { for (const name of ['donkey', 'wrap', 'cape']) of(name).y -= 3 * Math.abs(swing(time, 5)); of('sam').y -= 3 * Math.abs(swing(time, 5, 1)); }
  if (beat === CARRIES || beat === PAYS) {
    Object.assign(of('lamplight'), { x: of('inn').x, dx: of('inn').dx + 21 });
    of('lamplight').size = 1 + 0.03 * swing(time, 2.4);
  }
  if (beat === PAYS && since > 6.4) of('inn/wave').turn = 18 + 20 * swing(time, 8);
}
