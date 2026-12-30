// Rahab and the spies, Joshua 2, as it is told at its stop on the walk (docs/claude/vandring.md):
// two men in a strange city, a woman who hides them under the flax on her roof, and a rope out
// of a window in the night. The city is the one from the story of Jericho, which is the next one.

import { CITY, cityCast, cityFirst, cityMoves, cityRises, goes, thump, WALL, WATCH } from '../walk-kit.js';

/** The beats, by what happens in them. */
const [, SEARCH, ROOF, ROPE] = [0, 1, 2, 3];
const list = (names) => names.join(' ');
const OUTSIDE = `${list(Object.keys(WALL))} ${list(Object.keys(WATCH))}`;
const PATROL = ['guard-1', 'guard-2', 'guard-3'];

export const cast = {
  ...cityCast(),
  'spy-1': { is: { walks: 'man7.walk', stands: 'man7.stand', climbs: 'man7.backraise', runs: 'man7.run', sits: 'man7.sit', swears: 'man7.sitraise' }, shadow: 28, over: 2 },
  'spy-2': { is: { walks: 'farmer2.walk', stands: 'farmer2.stand', climbs: 'farmer2.backraise', runs: 'farmer2.run', sits: 'farmer2.sit', swears: 'farmer2.sitraise' }, shadow: 28, over: 2 },
  rahab: { is: { stands: 'rahab.stand', waves: 'rahab.raise', looks: 'rahab.back', shows: 'rahab.one' }, shadow: 30, over: 3 },
  // The night falls on them and on the roof, but not on the torches.
  'guard-1': { is: 'captain.walk+torch', behind: true, lit: 'held', shadow: 28, over: 6 }, 'guard-2': { is: 'soldier.walk+spear', limbs: false, behind: true, shadow: 28, over: 5 }, 'guard-3': { is: 'soldier2.walk+torch', behind: true, lit: 'held', shadow: 28, over: 5 },
  roof: { behind: true }, 'heap-1': { over: 5 }, 'heap-2': { like: 'heap-1', limbs: true, over: 5 },
  rope: { behind: true, over: 1, sharp: 1.6, lit: true },
};

/** Her door, and the window over it. */
const [DOOR, WINDOW] = [180, 146];

export const first = {
  ...cityFirst,
  'spy-1': { x: -190, z: 0.06 }, 'spy-2': { x: -262, z: 0.1 },
  rahab: { dx: DOOR - 6, z: CITY - 0.03 },
  ...Object.fromEntries(PATROL.map((name, i) => [name, { dx: -12 - i * 4, z: CITY - 0.05 }])),
  roof: { z: 0.14 },
  'heap-1': { x: -96, z: 0.05 }, 'heap-2': { x: 66, z: 0, face: -1 },
  rope: { dx: WINDOW, y: -212, z: CITY - 0.01 }, 'rope/rope': { size: 0 },
  // The road has a wall far off here, and the city is that one.
  world: { far: 0 },
  sky: { is: 'dusk' },
};

export const beats = [
  // Two men come to the city as it grows dark, and she lets them in.
  { verse: '6.2.1', lasts: 7.4, cues: [
    ...cityRises(0.05),
    ['spy-1 spy-2', 1.3, 0.5, { up: 1 }, 'pop', 0.25],
    ...goes('spy-1', 1.8, 1.3, { x: -66, z: 0.2 }), ...goes('spy-2', 2, 1.3, { x: -132, z: 0.25 }),
    // They look about them: is anyone watching?
    ['spy-1', 3.4, 0, { face: -1 }], ['spy-2', 3.7, 0, { face: -1 }], ['spy-1', 4, 0, { face: 1 }], ['spy-2', 4.2, 0, { face: 1 }],
    ['house/door', 3.2, 0.4, { wide: 0.12 }, 'out'], ['rahab', 3.4, 0.4, { up: 1, pose: 'stands' }, 'pop'], ['rahab', 4, 0, { pose: 'waves' }], ['rahab', 5, 0, { pose: 'stands' }],
    ['spy-1', 4.4, 0, { pose: 'runs' }], ['spy-1', 4.4, 1.4, { x: 0, dx: DOOR - 4, z: CITY - 0.02 }, 'even'], ['spy-1', 5.8, 0.15, { show: 0 }], ['spy-1', 6, 0, { up: 0 }],
    ['spy-2', 4.6, 0, { pose: 'runs' }], ['spy-2', 4.6, 1.5, { x: 0, dx: DOOR - 4, z: CITY - 0.02 }, 'even'], ['spy-2', 6.1, 0.15, { show: 0 }], ['spy-2', 6.3, 0, { up: 0 }],
    ['rahab', 6.3, 0.15, { show: 0 }], ['rahab', 6.5, 0, { up: 0 }], ['house/door', 6.5, 0.35, { wide: 1 }, 'fall'],
    ['world', 0, 0, { at: 'house', up: 60 }], ['world', 3.2, 2.2, { zoom: 1.35 }], ['world', 6.7, 1, { zoom: 1 }],
  ] },
  // Somebody has seen them. The king's men come with torches, and knock at her door.
  { verse: '6.2.3', lasts: 5.8, cues: [
    ['sky', 0, 1.6, 'night'], ['world', 0, 1.6, { night: 0.12 }], ['windows', 0.3, 0.6, { show: 1 }], ['house/light', 0.8, 0.5, { show: 1 }],
    [list(PATROL), 0.2, 0.2, { up: 1 }, 'smooth', 0.4],
    ...PATROL.flatMap((name, i) => [[name, 0.3 + i * 0.4, 0, { steps: 1 }], [name, 0.3 + i * 0.4, 0.7, { dx: -26 - i * 10, z: 0.6 }, 'even'], [name, 1 + i * 0.4, 1.5, { dx: 128 - i * 62, z: 0.66 }, 'even'], [name, 2.5 + i * 0.4, 0, { steps: 0 }]]),
    ['world', 0.4, 0, { at: 'house', up: 70 }], ['world', 0.6, 2.2, { zoom: 1.55 }],
    // Three knocks.
    ...[3.1, 3.5, 3.9].flatMap((at) => [['guard-1/arm', at, 0.1, { turn: -34 }, 'out'], ['guard-1/arm', at + 0.12, 0.12, { turn: 0 }, 'fall'], ...thump(at + 0.24, 2.4), ['house/door', at + 0.24, 0, { wide: 0.93 }], ['house/door', at + 0.25, 0.14, { wide: 1 }]]),
    ['house/light', 4.6, 0.3, { show: 0 }],
  ] },
  // On the roof the flax lies out to dry. Nobody is there. Nobody at all.
  { verse: '6.2.6', lasts: 9.4, cues: [
    [`${OUTSIDE} windows ${list(PATROL)}`, 0, 0.3, { up: 0 }], ['sky', 0, 0.9, 'starry'], ['world', 0, 0.8, { zoom: 1, night: 0.2 }],
    ['city', 0.1, 0.8, { y: -34 }],
    ['roof', 0.15, 0.7, { up: 1 }, 'pop'], ['heap-1 heap-2', 0.6, 0.5, { up: 1 }, 'pop', 0.15],
    ['rahab', 0.9, 0, { show: 1, pose: 'looks', dx: 0, x: 4, z: 0.12 }], ['rahab', 0.95, 0.4, { up: 1 }, 'pop'],
    // The torches go by, behind her on the wall.
    ...PATROL.flatMap((name, i) => [[name, 1, 0, { up: 1, x: -330 - i * 60, dx: 0, y: -90, z: 0.2, steps: 1 }], [name, 1.01, 3.5, { x: 390 - i * 60 }, 'even'], [name, 4.52, 0, { up: 0, y: 0 }]]),
    ['heap-1/feet', 1.7, 0.18, { x: -46 }, 'out'], ['heap-2/feet', 2.1, 0.18, { x: -46 }, 'out'],
    // They are gone, and the flax sits up.
    ['rahab', 4.6, 0, { pose: 'stands' }],
    ['spy-1', 4.9, 0, { show: 1, pose: 'sits', x: -96, dx: 0, z: 0.07, face: 1 }], ['spy-2', 5.3, 0, { show: 1, pose: 'sits', x: 66, dx: 0, z: 0.02, face: -1 }],
    ['heap-1', 4.9, 0.4, { size: 0.72, y: 6 }, 'pop'], ['spy-1', 4.92, 0.5, { up: 1 }, 'pop'], ['heap-2', 5.3, 0.4, { size: 0.72, y: 6 }, 'pop'], ['spy-2', 5.32, 0.5, { up: 1 }, 'pop'],
    // She says who is God in heaven above, and they swear.
    ['rahab', 6.2, 0, { pose: 'shows' }], ['spy-1', 7.3, 0, { pose: 'swears' }], ['spy-2', 7.5, 0, { pose: 'swears' }], ['rahab', 8.4, 0, { pose: 'stands' }],
    ['world', 4.4, 0, { at: 'rahab', up: 60 }], ['world', 4.6, 2.6, { zoom: 1.22 }], ['world', 8.6, 0.8, { zoom: 1 }],
  ] },
  // Down the rope, for her house is in the wall.
  { verse: '6.2.15', lasts: 7.6, cues: [
    ['spy-1 spy-2 rahab', 0, 0.3, { up: 0 }], ['heap-1 heap-2', 0.1, 0.3, { up: 0 }], ['roof', 0.2, 0.6, { up: 0 }],
    ['city', 0.2, 0.6, { y: 0 }], [OUTSIDE, 0.2, 0.7, { up: 1 }, 'pop', 0.03], ['gate/door-l gate/door-r', 0, 0, { wide: 1 }],
    ['sky', 0, 1.2, 'night'], ['world', 0, 1, { night: 0.16 }], ['house/light', 0.7, 0.4, { show: 1 }],
    ['world', 1, 0, { at: 'house', up: 120 }], ['world', 1.1, 1.6, { zoom: 1.7 }],
    ['rope', 1.2, 0, { up: 1 }], ['rope/rope', 1.3, 0.8, { size: 1 }, 'pop'],
    ['spy-1', 2.1, 0, { up: 1, pose: 'climbs', face: 1, x: 0, dx: WINDOW, y: -196, z: CITY - 0.04, size: 0.8, show: 0 }], ['spy-1', 2.11, 0.3, { show: 1 }], ['spy-1', 2.4, 1.6, { y: 0 }, 'even'], ['spy-1', 4, 0, { pose: 'runs', face: -1 }], ['spy-1', 4.1, 2, { dx: -330, z: 0.7 }, 'even'], ['spy-1', 6.1, 0, { up: 0 }],
    ['spy-2', 3.4, 0, { up: 1, pose: 'climbs', face: 1, x: 0, dx: WINDOW, y: -196, z: CITY - 0.05, size: 0.8, show: 0 }], ['spy-2', 3.41, 0.3, { show: 1 }], ['spy-2', 3.7, 1.6, { y: 0 }, 'even'], ['spy-2', 5.3, 0, { pose: 'runs', face: -1 }], ['spy-2', 5.4, 2, { dx: -330, z: 0.68 }, 'even'], ['spy-2', 7.4, 0, { up: 0 }],
    ['rope/rope', 5.8, 0.7, { size: 0 }], ['rope', 6.6, 0, { up: 0 }],
    ['world', 5, 2, { zoom: 1.2 }],
  ] },
  // The sign that they gave her their word.
  { verse: '6.2.21', lasts: 5.4, cues: [
    ['sky', 0.2, 2.6, 'dusk'], ['world', 0.2, 2, { night: 0 }],
    ['world', 0, 0, { at: 'house', up: 170 }], ['world', 0.2, 1.8, { zoom: 1.75 }], ['world', 3.6, 1.6, { zoom: 1 }],
    ['house/cord', 1.4, 1, { size: 1 }, 'pop'], ['house/light', 3.4, 1, { show: 0 }],
  ] },
];

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, during, of }) {
  cityMoves(of, time);
  // Those who climb go down by jerks, and the rope with them.
  for (const [name, at] of [['spy-1', 2.4], ['spy-2', 3.7]]) {
    const down = during(ROPE, at, 1.6);
    if (beat !== ROPE || down <= 0 || down >= 1) continue;
    of(name).turn += 5 * swing(since, 11);
    of('rope/rope').turn += 2 * swing(since, 5.5);
  }
  // The flax breathes, and holds its breath while they go by.
  if (beat === ROOF) {
    ['heap-1', 'heap-2'].forEach((name, i) => { of(`${name}/flax`).size = 1 + (since > 1.5 && since < 4.5 ? 0 : 0.022 * swing(time, 3.4, i * 2)); });
    of('heap-1/feet').turn += since < 1.7 ? 9 * swing(since, 7) : 0;
  }
  // The torches.
  if (beat === SEARCH || beat === ROOF) of('guard-1').turn += 0.8 * swing(time, 3);
}
