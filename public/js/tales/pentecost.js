// Pentecost, Acts 2, as it is told at its stop on the walk (docs/claude/vandring.md).
// It begins behind a barred door, and ends with a light in every window. A language is a colour
// and a pattern, never a letter: what they say goes out in all the colours at once, each colour
// finds the one who is dressed in it, and all of them hear the same.

import { thump } from '../walk-kit.js';

const [PRAY, WIND, FIRE, OUT, WORDS, WINE, PETER, WATER, EVENING] = [0, 1, 2, 3, 4, 5, 6, 7, 8];
/** The twelve we see of them: who, where they sit in the room, and where they stand out on the landing. */
const THEM = {
  peter: ['peter', -52, 0.2, 0], mary: ['maria-jesu-mor', 62, 0.21, 185], john: ['johannes-apostel', 166, 0.2, -74], andrew: ['andreas', -152, 0.21, 74],
  thomas: ['tomas', -212, 0.4, -148], magdalene: ['maria-magdalena', -104, 0.41, 148], bartholomew: ['bartolomeus', 6, 0.4, -222], matthew: ['matteus', 116, 0.41, 222], matthias: ['mattias', 224, 0.4, -111],
  thaddaeus: ['taddeus', -166, 0.58, -185], philip: ['filip', 66, 0.59, 111], james: ['jakob-sebedeus', 172, 0.58, 37],
};
/** Those who stand behind the others out there, on the threshold. */
const BEHIND = ['mary', 'matthias', 'thaddaeus', 'philip', 'james'];
const T = Object.keys(THEM);
const ALL = T.join(' ');
const flame = (name) => `flame-${T.indexOf(name) + 1}`;
const FLAMES = T.map(flame).join(' ');
/** The landing outside the room: how high it is, and how far away. */
const HIGH = -300;
const AWAY = 0.785;
/** How high a head is, on one who sits and one who stands. */
const [SITS, STANDS] = [-120, -154];
/** Those who hear, from many lands: who, where they stand, and who it is that speaks to them. */
const HEAR = {
  'hears-1': ['persian2', 'purple/saffron', -156, 0.14, 'thomas'], 'hears-2': ['egyptian', 'teal/linen', -48, 0.15, 'john'], 'hears-3': ['greek2', 'red/linen', 58, 0.14, 'andrew'],
  'hears-4': ['man3', 'green/linen', 160, 0.15, 'magdalene'], 'hears-5': ['merchant', 'saffron/purple', -94, 0.36, 'bartholomew'], 'hears-6': ['greekwoman', 'blue/linen', 114, 0.36, 'matthew'],
};
const H = Object.keys(HEAR);
const word = (i) => `word-${i + 1}`;
/** Who hears the wrong one first: every colour goes to somebody else. */
const WRONG = [3, 5, 0, 4, 1, 2];
/** Three of those who were baptized, when, and the flame each of them has then. */
const THREE = [['hears-1', 1.1, 'flame-4'], ['hears-3', 3.3, 'flame-5'], ['hears-6', 5.5, 'flame-6']];
/** The town at night, from the story of the first day of the week. */
const CITY = 'street town hills';
const LIT = ['street/w0', 'street/w1', 'street/w2l street/w2r', 'street/w3l street/w3r', 'town/t1', 'town/t2l town/t2r', 'town/t3l town/t3r', 'hills/h1', 'hills/h2'];
/** Round the table in the evening: who, and where. */
const TABLE = [['hears-2', -132, 0.3], ['john', -88, 0.31], ['peter', -4, 0.3], ['hears-1', 76, 0.31], ['hears-4', 142, 0.3], ['hears-6', -38, 0.4], ['hears-3', 38, 0.41], ['hears-5', 112, 0.42]];
/** The windows their lights go to: across, up, how far away. */
const WINDOWS = [[47, -120, 0.61], [-33, -132, 0.61], [170, -132, 0.61], [99, -106, 0.61], [-198, -130, 0.61], [-225, -212, 1.29], [-123, -216, 1.29], [30, -208, 1.29]];

/** What is said flies from the landing to somebody in the square. */
const says = (n, at, from, [x, z], over = 1) => [
  [`say-${n}`, at, 0, { up: 1, show: 1, x: 0, dx: from, y: HIGH - 126, z: AWAY - 0.015, size: 0.9, turn: 0 }], [`say-${n}`, at + 0.01, over, { x, dx: 0, z: z - 0.01 }, 'even'], [`say-${n}`, at + 0.01, over, { y: -140, size: 1 }], [`say-${n}`, at + over, 0.14, { show: 0 }],
];
const at = (i) => [HEAR[H[i]][2], HEAR[H[i]][3]];
const from = (i) => THEM[HEAR[H[i]][4]][3];

export const cast = {
  room: { behind: true, sharp: 0.7, travels: 60 }, lamp: { over: 1, lit: 'glow flame' }, 'gust-1': { over: 12, lit: true }, 'gust-2': { over: 12, lit: true }, 'gust-3': { like: 'gust-1', over: 12, lit: true },
  ...Object.fromEntries(Object.entries(THEM).map(([name, [who]], i) => [name, { is: { sits: `${who}.sit`, stands: `${who}.stand`, speaks: `${who}.${['preach', 'talk', 'raise', 'one'][i % 4]}`, goes: `${who}.back`, ...(name === 'peter' && { points: 'peter.point', breaks: 'peter.hold+bread' }) }, over: BEHIND.includes(name) ? 2 : 3 + (i % 3), shadow: 30 }])),
  ...Object.fromEntries(T.map((name, i) => [flame(name), i ? { like: 'flame-1', limbs: true, over: 9, lit: true } : { over: 9, lit: true }])),
  square: { behind: true, sharp: 0.6, travels: 90 }, house: { behind: true, over: 1 }, rail: { over: 8 },
  ...Object.fromEntries(Object.entries(HEAR).map(([name, [who, cloth]], i) => [name, { is: { listens: `${who}.back:${cloth}`, hears: `${who}.hold:${cloth}`, stands: `${who}.stand:${cloth}`, glad: `${who}.raise:${cloth}` }, over: 4 + (i % 2), shadow: 30 }])),
  ...Object.fromEntries(H.flatMap((_, i) => [[word(i), { over: 14 }], [`say-${i + 1}`, { over: 13 }]])),
  'mocks-1': { is: { cheers: 'man9.one+cup', stands: 'man9.stand' }, over: 10, shadow: 32 }, 'mocks-2': { is: 'man7.raise', over: 9, shadow: 32 }, wine: { over: 14 }, sermon: { over: 14 },
  many: { behind: true, sharp: 0.7, lit: 'fire-1 fire-2 fire-3' }, pool: { behind: true, over: 1 }, 'pool-front': { over: 6 }, splash: { over: 7 },
  street: { is: 'resurrection/street', behind: true, sharp: 0.62, over: 1, lit: 'w0 w1 w2l w2r w3l w3r open' }, town: { is: 'resurrection/town', behind: true, sharp: 0.42, lit: 't1 t2l t2r t3l t3r' }, hills: { is: 'resurrection/hills', behind: true, sharp: 0.3, lit: 'h1 h2' },
  table: { is: 'prodigal-son/banquet', over: 7 }, 'kid-1': { is: 'child3.dance', limbs: false, over: 9, shadow: 24 }, 'kid-2': { is: 'girl2.dance', limbs: false, over: 9, shadow: 24 },
};

export const first = {
  room: { z: 0.74 }, 'room/beams': { show: 0 }, 'room/bar': { y: -70, show: 0 }, lamp: { dx: 0, y: -620, z: 0.5 }, 'gust-1': { y: -330, z: 0.44 }, 'gust-2': { y: -220, z: 0.3 }, 'gust-3': { y: -150, z: 0.5, size: 0.8 },
  ...Object.fromEntries(Object.entries(THEM).flatMap(([name, [, x, z]], i) => [[name, { x, z, pose: 'sits', face: i % 3 === 1 ? -1 : 1 }], [flame(name), { dx: 0, y: -262, z: 0.46 - i * 0.002, size: 0.3 }], [`${flame(name)}/glow`, { show: i < 2 ? 1 : 0 }]])),
  square: { z: 1.02 }, house: { z: 0.84 }, rail: { y: HIGH + 14, z: 0.77 }, ...Object.fromEntries(H.map((name) => [name, { x: HEAR[name][2], z: HEAR[name][3], pose: 'listens' }])),
  ...Object.fromEntries(H.map((name, i) => [word(i), { x: HEAR[name][2], y: i > 3 ? -214 : i ? STANDS - 2 : -178, z: HEAR[name][3] - 0.01, size: 0.1 }])), ...Object.fromEntries(H.map((_, i) => [`say-${i + 1}`, { z: AWAY }])),
  'mocks-1': { dx: 62, z: 0.06, pose: 'cheers' }, 'mocks-2': { dx: 126, z: 0.08, face: -1 }, wine: { dx: 40, y: -166, z: 0.055, size: 0.1 }, sermon: { dx: 4, y: HIGH + 14, z: 0.76, size: 0.1 }, 'sermon/cross': { size: 0.1, show: 0 }, 'sermon/tomb': { size: 0.1, show: 0 }, 'sermon/stone': { show: 0 }, 'sermon/light': { show: 0 }, 'sermon/crown': { size: 0.1, show: 0 },
  many: { z: 0.82 }, 'many/fire-1': { show: 0 }, 'many/fire-2': { show: 0 }, 'many/fire-3': { show: 0 }, pool: { dx: 6, z: 0.5 }, 'pool-front': { dx: 6, z: 0.46 }, splash: { z: 0.455, size: 0.3 },
  street: { z: 0.62, dx: 60 }, 'street/open': { show: 0 }, town: { z: 1.3 }, hills: { z: 2.4 }, ...Object.fromEntries(LIT.join(' ').split(' ').map((name) => [name, { show: 0 }])),
  table: { dx: 6, z: 0.2, size: 0.94 }, 'kid-1': { dx: -128, z: 0.1, size: 0.8 }, 'kid-2': { dx: 142, z: 0.1, size: 0.8 },
  world: { far: 0, bare: 1, night: 0.34 }, air: {}, sky: { is: 'dawn' },
};

const hop = (name, when, high = 14) => [[name, when, 0.15, { y: -high }, 'out'], [name, when + 0.15, 0.15, { y: 0 }, 'fall']];
const put = (name, when, to) => [name, when, 0, { x: 0, dx: 0, y: 0, size: 1, face: 1, turn: 0, jumps: 0, show: 1, ...to }];

export const beats = [
  // All of them held fast to prayer, behind a barred door.
  { verse: '44.1.14', lasts: 6.4, cues: [
    ['room', 0, 0.5, { up: 1 }], ['lamp', 0.4, 0, { up: 1 }], ['lamp', 0.4, 0.7, { y: -250 }, 'fall'], [ALL, 0.6, 0.35, { up: 1 }, 'pop', 0.06], ['world', 0.4, 0, { at: 'room', up: 90 }], ['world', 0.6, 4, { zoom: 1.12 }],
    ['room/bar', 2, 0.12, { show: 1 }], ['room/bar', 2, 0.45, { y: 0 }, 'fall'], ...thump(2.45, 3), ...T.map((name, i) => [`${name}/head`, 2.9 + (i % 4) * 0.12, 0.6, { turn: i % 2 ? 9 : -9, y: 3 }]),
  ] },
  // A sound from heaven, like a violent wind, and it filled the whole house.
  { verse: '44.2.2', lasts: 5.8, cues: [
    ['room/shut-1 room/shut-2 room/shut-3 room/shut-4', 0.3, 0.1, { wide: 0.9 }, 'smooth', 0.03], ['room/shut-1 room/shut-2 room/shut-3 room/shut-4', 0.5, 0.1, { wide: 1 }], ['sky', 0, 1, 'gold'], ['gust-1', 0.6, 0, { up: 1, x: -560 }], ['gust-1', 0.6, 1.5, { x: 560 }, 'even'],
    ['room/shut-1 room/shut-2 room/shut-3 room/shut-4', 1, 0.5, { wide: 0.16 }, 'ring', 0.06], ...thump(1, 6), ['room/beams', 1.1, 0.5, { show: 1 }], ['world', 1, 0.9, { night: 0.08, zoom: 1.04 }], ['lamp/glow lamp/flame', 1.5, 0.2, { show: 0 }],
    ...T.flatMap((name, i) => [...hop(name, 1.05 + (i % 5) * 0.05), [`${name}/head`, 1.05, 0.2, { turn: i % 2 ? -10 : 10, y: 0 }]]),
    ['gust-2', 1.4, 0, { up: 1, x: -560 }], ['gust-2', 1.4, 1.3, { x: 580 }, 'even'], ['gust-3', 2, 0, { up: 1, x: 560, face: -1 }], ['gust-3', 2, 1.5, { x: -560 }, 'even'], ['gust-1', 2.8, 0, { x: -600, y: -190, z: 0.24 }], ['gust-1', 2.8, 1.3, { x: 600 }, 'even'], ['gust-2', 3.4, 0, { x: 560, y: -350, z: 0.5, face: -1 }], ['gust-2', 3.4, 1.4, { x: -580 }, 'even'], ['gust-1 gust-2 gust-3', 5, 0, { up: 0 }],
  ] },
  // Tongues as of fire, which parted, and one rested on each of them.
  { verse: '44.2.3', lasts: 7.8, cues: [
    ['lamp', 0, 0.5, { y: -640 }], ['lamp', 0.5, 0, { up: 0 }], [FLAMES, 0.2, 0, { up: 1 }], [FLAMES, 0.2, 1.2, { size: 2.5 }], ['world', 0.2, 1, { night: 0.2, zoom: 1.12 }], ['room/beams', 0.2, 0.8, { show: 0.4 }],
    ...T.flatMap((name, i) => { const when = 2 + i * 0.17; const [, x, z] = THEM[name]; return [[flame(name), when, 1.5, { x, dx: 0, z: z - 0.004, size: 1 }], [flame(name), when, 0.5, { y: -300 }, 'out'], [flame(name), when + 0.5, 1, { y: SITS }], [`${flame(name)}/glow`, when + 0.3, 0.6, { show: 1 }], [`${name}/head`, when + 0.6, 0.4, { turn: 0, y: -2 }], [name, when + 1.5, 0.14, { size: 1.05 }], [name, when + 1.64, 0.3, { size: 1 }]]; }),
    ['world', 4.4, 1.6, { night: 0, zoom: 1 }], ['room/beams', 4.4, 1.6, { show: 1 }],
  ] },
  // They began to speak, and the door did not stay shut.
  { verse: '44.2.4', lasts: 5.8, cues: [
    ...T.flatMap((name, i) => [[name, 0.1 + i * 0.07, 0, { pose: 'speaks' }], ...hop(name, 0.1 + i * 0.07, 18)]),
    ...[0, 1, 2, 3, 4, 5].flatMap((i) => { const [, x, z] = THEM[T[(i * 5) % 9]]; return [[`say-${i + 1}`, 0.6 + i * 0.14, 0, { up: 1, show: 1, x, dx: 0, y: -140, z: z - 0.02, size: 0.8 }], [`say-${i + 1}`, 0.61 + i * 0.14, 1.3, { y: -350, dx: (i % 2 ? 40 : -40), size: 1.4 }, 'out'], [`say-${i + 1}`, 1.5 + i * 0.14, 0.4, { show: 0 }]]; }),
    ['room/bar', 1.7, 0.55, { turn: 74, y: 84 }, 'fall'], ['room/bar', 2.2, 0.1, { show: 0 }], ...thump(2.2, 4), ['room/leaf-l room/leaf-r', 1.9, 0.6, { wide: 0.14 }, 'ring'],
    [ALL, 2.2, 0, { pose: 'goes' }], ...T.map((name, i) => [name, 2.2 + (i % 4) * 0.08, 1.2, { x: THEM[name][1] * 0.24, z: 0.7 }]), ['world', 2.2, 0, { at: 'room', up: 100 }], ['world', 2.3, 1, { zoom: 3 }, 'fall'],
    // Through the door, and out over the square.
    [`${ALL} room`, 3.3, 0, { up: 0 }], ['square house rail', 3.3, 0, { up: 1 }], ['house/door-l house/door-r', 3.3, 0, { wide: 0.14 }], ['world', 3.3, 0, { at: 'house', up: 385 }], ['world', 3.32, 1.3, { zoom: 1 }, 'out'],
    ...T.flatMap((name, i) => [[name, 3.5 + i * 0.09, 0, { up: 1, x: 0, dx: 0, y: HIGH, z: AWAY + 0.005, size: 0.98, show: 0, pose: 'stands' }], [name, 3.5 + i * 0.09, 0.2, { show: 1 }], [name, 3.52 + i * 0.09, 0.7, { dx: THEM[name][3], ...(BEHIND.includes(name) ? { y: HIGH - 26, z: AWAY + 0.02 } : { z: AWAY }) }], [name, 4.3 + i * 0.07, 0, { pose: 'speaks' }]]),
  ] },
  // Each one heard them in his own language.
  { verse: '44.2.8', lasts: 13, cues: [
    ...H.flatMap((name, i) => [[name, 0.1 + i * 0.13, 0.3, { up: 1 }, 'pop']]),
    // All the colours at once, and nobody understands.
    ...WRONG.flatMap((to, i) => [...says(i + 1, 0.9 + i * 0.22, from(i), at(to), 0.9), [H[to], 1.8 + i * 0.22, 0, { face: -1 }], [`${H[to]}/head`, 1.8 + i * 0.22, 0.14, { turn: 12 }], [`${H[to]}/head`, 2 + i * 0.22, 0.2, { turn: 0 }], [H[to], 2.4 + i * 0.2, 0, { face: 1 }]]),
    ...H.flatMap((name, i) => { const when = 3.9 + i * 0.95; return [...says(i + 1, when, from(i), at(i)), [name, when + 1, 0, { pose: 'hears' }], ...hop(name, when + 1, 12), [word(i), when + 1.1, 0, { up: 1 }], [word(i), when + 1.1, 0.4, { size: i < 4 ? 0.62 : 0.72 }, 'pop']]; }),
    ...H.map((name, i) => [name, 10.6 + (i % 3) * 0.15, 0, { pose: i % 2 ? 'glad' : 'stands', face: i % 2 ? 1 : -1 }]), ...H.flatMap((name, i) => hop(name, 10.7 + (i % 3) * 0.15, 10)), ['world', 9.6, 1.6, { at: 'hears-6', up: 90, zoom: 1.06 }],
  ] },
  // «They are full of sweet wine!»
  { verse: '44.2.13', lasts: 4.6, cues: [
    ...H.flatMap((_, i) => [[word(i), 0.05 + i * 0.04, 0.2, { size: 0.1 }], [word(i), 0.25 + i * 0.04, 0, { up: 0 }]]), [H.join(' '), 0.3, 0, { pose: 'stands' }], ['world', 0, 0.5, { zoom: 1 }],
    ['mocks-1 mocks-2', 0.3, 0.35, { up: 1 }, 'pop', 0.2], ['wine', 0.9, 0, { up: 1 }], ['wine', 0.9, 0.4, { size: 0.92 }, 'pop'], ['mocks-1 mocks-2', 1.4, 0, { jumps: 9 }], ['mocks-1 mocks-2', 3, 0, { jumps: 0 }], ['peter', 1.6, 0, { pose: 'stands' }], ...[2, 2.3, 2.6].flatMap((when, i) => [['peter/head', when, 0.14, { turn: i % 2 ? 12 : -12 }]]), ['peter/head', 2.9, 0.2, { turn: 0 }],
    ['wine', 3.7, 0.2, { size: 0.1 }], ['wine', 3.9, 0, { up: 0 }], ['mocks-1 mocks-2', 4, 0.4, { y: 170 }, 'fall'], ['mocks-1 mocks-2', 4.4, 0, { up: 0 }],
  ] },
  // «God has raised this Jesus up, and we are all witnesses of it.»
  { verse: '44.2.32', lasts: 8.8, cues: [
    ['world', 0, 0, { at: 'house', up: 240 }], ['world', 0.1, 1.2, { zoom: 1.12 }], [H.join(' '), 0.2, 0, { pose: 'listens', face: 1 }], [T.slice(1).join(' '), 0.2, 0, { pose: 'stands' }], ['peter', 0.4, 0, { pose: 'speaks' }], ['peter', 0.4, 0.5, { z: AWAY - 0.005 }], ...[['peter', 0.5, 0.15, { y: HIGH - 14 }, 'out'], ['peter', 0.65, 0.15, { y: HIGH }, 'fall']],
    ['sermon', 1, 0, { up: 1 }], ['sermon', 1, 0.45, { size: 1 }, 'pop'], ['sermon/cross', 1.6, 0.1, { show: 1 }], ['sermon/cross', 1.6, 0.4, { size: 1 }, 'pop'], ['sermon/tomb sermon/stone', 2.8, 0.1, { show: 1 }], ['sermon/tomb', 2.8, 0.4, { size: 1 }, 'pop'], ['sermon/stone', 3.7, 0.9, { x: 52, turn: 200 }], ['sermon/light', 3.8, 0.7, { show: 1 }], ['sermon/crown', 5.1, 0.1, { show: 1 }], ['sermon/crown', 5.1, 0.45, { size: 1 }, 'pop'], ['peter', 3.6, 0, { pose: 'points' }], ['peter', 5, 0, { pose: 'speaks' }],
    ['sermon', 7.2, 0.2, { size: 0.1 }], ['sermon', 7.4, 0, { up: 0 }], ['world', 7.1, 1.1, { zoom: 1 }], ...H.flatMap((name, i) => [[name, 7.4 + (i % 3) * 0.12, 0, { pose: 'hears' }]]),
  ] },
  // They were baptized, and about three thousand were added that day.
  { verse: '44.2.41', lasts: 9.6, cues: [
    [`house rail ${ALL} ${H.join(' ')}`, 0, 0.3, { up: 0 }], ['world', 0, 0.6, { at: 'pool', up: 70 }], ['many', 0.1, 0.5, { up: 1 }], ['pool pool-front', 0.2, 0.5, { up: 1 }, 'smooth', 0.05], [FLAMES, 0, 0, { up: 0 }], put('peter', 0.4, { dx: -58, y: 84, z: 0.48, pose: 'stands' }), ['peter flame-1', 0.5, 0.3, { up: 1 }],
    ...THREE.flatMap(([name, when, light], i) => [
      put(name, when, { up: 1, dx: 280, y: -8, z: 0.49, pose: 'stands', face: -1 }), [name, when, 0.7, { dx: 84 }, 'even'], [name, when, 0, { jumps: 8 }], [name, when + 0.7, 0, { jumps: 0 }], [name, when + 0.7, 0.35, { dx: 36, y: 84 }], ['peter', when + 0.8, 0, { pose: 'points' }],
      [name, when + 1.1, 0.26, { y: 198 }, 'fall'], ['splash', when + 1.2, 0, { up: 1, dx: 36, y: 26, size: 0.4, show: 1 }], ['splash', when + 1.21, 0.5, { size: 1.15, y: -10 }, 'out'], ['splash', when + 1.5, 0.3, { show: 0 }], [name, when + 1.4, 0, { pose: 'glad' }], [name, when + 1.45, 0.35, { y: 76 }, 'out'],
      [light, when + 1.7, 0, { up: 1, x: 0, dx: 36, y: 76 + (i ? STANDS : -178), z: 0.47, size: 0.1 }], [light, when + 1.7, 0.4, { size: 1 }, 'pop'], [`many/fire-${3 - i}`, when + 1.7, 0.9, { show: 1 }], [name, when + 2.2, 0.8, { dx: [-168, -112, 172][i], y: -12, z: 0.58 + i * 0.03 }], ['peter', when + 2, 0, { pose: 'stands' }],
    ]),
  ] },
  // They broke bread in their homes, and every day there were more of them.
  { verse: '44.2.46', lasts: 10, cues: [
    [`pool pool-front many square peter hears-1 hears-3 hears-6 splash ${FLAMES}`, 0, 0.3, { up: 0 }], ['sky', 0, 1, 'starry'], ['world', 0, 0.8, { night: 0.2, at: 'table', up: 90 }], [CITY, 0.1, 0.5, { up: 1 }], ['table', 0.4, 0.5, { up: 1 }, 'pop'],
    ...TABLE.flatMap(([name, dx, z], i) => [put(name, 0.4, { dx, z, pose: name === 'peter' ? 'breaks' : name === 'john' ? 'speaks' : i % 2 ? 'glad' : 'stands' }), [name, 0.6 + i * 0.08, 0.35, { up: 1 }, 'pop'], [`flame-${i + 1}`, 1.3 + i * 0.08, 0, { up: 1, x: 0, dx, y: name === 'hears-1' ? -178 : STANDS, z: z - 0.004, size: 0.1 }], [`flame-${i + 1}`, 1.3 + i * 0.08, 0.35, { size: 0.8 }, 'pop']]),
    ['kid-1 kid-2', 1.4, 0.35, { up: 1 }, 'pop', 0.15], ['kid-1 kid-2', 1.9, 0, { jumps: 11 }], ['world', 1.2, 1.6, { zoom: 1.08 }],
    // The lights go home with them, and there is one in every window.
    ...WINDOWS.flatMap(([dx, y, z], i) => [[`flame-${i + 1}`, 3.4 + i * 0.22, 1.5, { dx, z, size: 0.4 }], [`flame-${i + 1}`, 3.4 + i * 0.22, 0.6, { y: -260 }, 'out'], [`flame-${i + 1}`, 4 + i * 0.22, 0.9, { y }], [`flame-${i + 1}`, 4.9 + i * 0.22, 0.4, { show: 0 }]]), ...LIT.map((names, i) => [names, 4.8 + i * 0.36, 0.5, { show: 1 }]),
    ['world', 4.2, 3, { zoom: 0.94, night: 0.3 }], ['street/door', 5.2, 0.3, { show: 0 }], ['street/open', 5.2, 0.3, { show: 1 }], ['peter', 3.2, 0, { pose: 'speaks' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  T.forEach((name, i) => {
    const [who, light] = [of(name), of(flame(name))];
    // It rests on each of them, and goes with them out.
    if ((beat === OUT || (beat >= WORDS && beat <= PETER)) && who.up) Object.assign(light, { x: who.x, dx: who.dx, y: who.y + STANDS * who.size, z: who.z - 0.002, show: who.show, size: who.size * (beat === OUT && who.z < 0.7 ? 1 : 0.8) });
    if (beat === OUT && !who.up) light.show = 0;
    if (beat === WATER && name === 'peter') Object.assign(light, { x: 0, dx: who.dx, y: who.y + STANDS, z: who.z - 0.002, size: 1 });
    of(`${flame(name)}/fire`).wide *= 1 + 0.1 * swing(time, 9, i * 2);
    of(`${flame(name)}/fire`).turn += 4 * swing(time, 6, i);
    if (beat === FIRE && since < 2) { light.dx += 16 * swing(time, 5, i * 1.7); light.y += 9 * swing(time, 6, i * 2.6); }
    if (beat === PRAY) who.turn += 1.2 * swing(time, 1.6, i);
    if (beat === WIND && since > 1) who.turn += 2.2 * swing(time, 7, i * 0.6);
  });
  THREE.forEach(([name, when, light]) => {
    if (beat === WATER && since > when + 2.1) Object.assign(of(light), { dx: of(name).dx, y: of(name).y + (name === 'hears-1' ? -178 : STANDS), z: of(name).z - 0.002 });
  });
  of('lamp').turn += (beat === WIND ? 16 : 1.4) * swing(time, beat === WIND ? 5 : 1.8);
  of('lamp/flame').wide *= 1 + 0.08 * swing(time, 9);
  if (beat === WIND && since > 0.6) of('lamp/flame').turn += 50;
  // The door that is shut.
  if (beat === WIND && since > 0.8 && since < 4.4) of('room/bar').y += 2.4 * swing(time, 38);
  H.forEach((_, i) => {
    of(word(i)).y += 2.4 * swing(time, 1.8, i);
    of(`say-${i + 1}`).turn += 12 * swing(time, 6, i);
  });
  of('sermon').turn += 0.5 * swing(time, 1.7);
  of('sermon/light').size *= 1 + 0.05 * swing(time, 3);
  of('sermon/crown').turn = 4 * swing(time, 1.4);
  of('wine').y += 2 * swing(time, 1.9);
  if (beat === WINE) for (const name of ['mocks-1', 'mocks-2']) of(name).turn += 6 * swing(time, 4.6, name.charCodeAt(6));
  if (beat === WATER) of('pool/water').y += 1.2 * swing(time, 2);
  if (beat === EVENING) {
    for (const name of ['kid-1', 'kid-2']) of(name).turn += 7 * swing(time, 4.2, name.charCodeAt(4));
    LIT.forEach((names, i) => { for (const name of names.split(' ')) of(name).show *= 0.96 + 0.04 * swing(time, 4, i * 2.3); });
  }
}
