// The birth of Jesus, Luke 2, as it is told at its stop on the walk (docs/claude/vandring.md):
// an order goes out to all the world, and everyone goes home, each to his own town. Where these two
// come there is no room. Then a light in a stable, and it ends on the map it began on: at night,
// with one lamp lit far to the east. The child is wrapped in cloths, and has a light where the face
// is, as in the pictures of the stories.

import { goes, thump } from '../walk-kit.js';

/** The beats, by what happens in them. */
const [ORDER, ROAD, ROOMS, STABLE, NIGHT, CHILD, TOWN, WORLD] = [0, 1, 2, 3, 4, 5, 6, 7];
const range = (n) => [...Array(n).keys()];
const LETTERS = range(7).map((i) => (i ? `letter-${i + 1}` : 'letter'));
const TINY = range(11).map((i) => (i ? `tiny-${i + 1}` : 'tiny'));
/** Where on the map the letters go, and where people come from and are going to, in the map's own drawing. */
const ROME = [-152, -400];
const PLACES = [[-289, -494], [-395, -302], [-93, -481], [66, -368], [167, -290], [96, -196], [-183, -297]];
const WALKS = [
  [[-289, -487], [-258, -447]], [[-387, -327], [-347, -375]], [[-193, -287], [-266, -279]], [[-99, -471], [-32, -418]], [[-18, -386], [37, -385]], [[89, -343], [150, -335]],
  [[182, -287], [186, -239]], [[88, -185], [42, -194]], [[264, -247], [210, -279]], [[-115, -367], [-167, -409]], [[112, -127], [96, -166]],
];
/** Those who live near enough to be on their way at once. */
const NEAR = [5, 6, 7, 8, 10];
const EAST = [152, -219];
const MAP = 0.34;

const night = (is, more) => ({ is, behind: true, ...more });
export const cast = {
  map: { behind: true }, pair: { behind: true, over: 3, sharp: 2 }, ...Object.fromEntries(TINY.map((name) => [name, { ...(name !== 'tiny' && { like: 'tiny' }), behind: true, over: 2, sharp: 1.4 }])),
  augustus: { is: { stands: 'augustus.stand', gives: 'augustus.give+scroll', points: 'augustus.point' }, shadow: 34, over: 4 }, ...Object.fromEntries(LETTERS.map((name) => [name, { ...(name !== 'letter' && { like: 'letter' }), over: 6, sharp: 1.6 }])),
  ridge: { behind: true, sharp: 0.7, travels: 60 }, groves: { behind: true, sharp: 0.8, travels: 160 }, track: { behind: true, over: -1, travels: 200 },
  mary: night({ rides: 'maria-jesu-mor.ride^donkey', walks: 'maria-jesu-mor.walk', sits: 'maria-jesu-mor.sit', kneels: 'maria-jesu-mor.kneel' }, { shadow: 40, over: 2 }),
  josef: night({ walks: 'josef-marias-mann.staff+staff', pulls: 'josef-marias-mann.pull', asks: 'josef-marias-mann.plead', knocks: 'josef-marias-mann.reach', stands: 'josef-marias-mann.stand', kneels: 'josef-marias-mann.kneel', sits: 'josef-marias-mann.sitsad', runs: 'josef-marias-mann.run' }, { shadow: 34, over: 3 }),
  street: { behind: true }, 'inn-1': { behind: true, lit: 'windows inside', sharp: 1.2 }, 'inn-2': { behind: true, lit: 'windows inside', sharp: 1.2 }, 'inn-3': { behind: true, lit: 'windows inside', sharp: 1.2 },
  'keeper-1': night('merchant2.cross', { over: 1, lit: true }), 'keeper-2': night('woman2.cross', { over: 1, lit: true }), 'keeper-3': night({ full: 'man5.raise', thinks: 'man5.stand', points: 'man5.point' }, { over: 1, lit: true }),
  stable: { behind: true, lit: 'halo lamp' }, ox: { behind: true }, ass: { behind: true }, 'sheep-1': { behind: true, over: 1 }, 'sheep-2': { like: 'sheep-1', limbs: true, behind: true, over: 5 }, lamb: night('lamb', { over: 6 }),
  hay: { behind: true, over: 4 }, child: { behind: true, lit: true, over: 5, sharp: 1.6 }, manger: { behind: true, over: 6 }, 
  glow: { behind: true, lit: true, over: 1, sharp: 0.4 },
  front: { behind: true, lit: 'cracks' }, spill: { behind: true, lit: true, over: 2, sharp: 0.5 },
  town: { behind: true, lit: 'open lit-1 lit-2 lit-3' }, star: { behind: true, lit: true }, east: { like: 'glow', behind: true, lit: true, over: 6, sharp: 0.5 },
};

const inn = (n, dx) => [[`inn-${n}`, { z: 0.44, dx }], [`keeper-${n}`, { z: 0.36, show: 0, size: 1.06 }]];
export const first = {
  map: { z: MAP }, pair: { z: MAP, show: 0, size: 0.62 }, augustus: { x: -128, z: 0.12, pose: 'stands' },
  ...Object.fromEntries([...LETTERS, ...TINY].map((name) => [name, { z: MAP, show: 0 }])),
  ridge: { z: 1.15 }, groves: { z: 0.55 }, track: { z: 0.16 },
  mary: { x: -52, z: 0.14, pose: 'rides' }, josef: { x: 100, z: 0.13, pose: 'walks' },
  street: { z: 0.4 }, ...Object.fromEntries([...inn(1, 136), ...inn(2, 376), ...inn(3, 640)]),
  stable: { z: 0.6 }, 'stable/halo': { show: 0 }, ox: { x: 60, dx: 92, z: 0.34, face: -1 }, ass: { x: -72, dx: -92, z: 0.36, face: -1 }, 'sheep-1': { x: -148, z: 0.12 }, 'sheep-2': { x: -112, z: 0.06, size: 0.9, face: -1 }, lamb: { x: -270, z: 0.1 },
  hay: { x: 20, z: 0.18, size: 0 }, manger: { x: 20, z: 0.18 }, child: { x: -54, dx: 6, z: 0.18, y: -44, size: 0.74 },
  glow: { x: 0, z: 0.22, y: -60, show: 0, size: 0.2 }, front: { z: 0.3 }, 'front/cracks': { show: 0 }, spill: { z: 0.28, show: 0 },
  town: { z: 0.5 }, 'town/open': { show: 0 }, 'town/lit-1': { show: 0 }, 'town/lit-2': { show: 0 }, 'town/lit-3': { show: 0 }, star: { z: 1.4, y: -520, size: 0.9, show: 0 },
  east: { z: MAP, show: 0, size: 0.03 },
  world: { far: 0 },
  sky: { is: 'day' },
};

const BOTH = 'mary josef';
/** A door opens: it is full in there. He shakes his head, and shuts it. */
const asks = (n, at, keeps = 1.5) => [
  ['josef', at - 0.25, 0, { pose: 'knocks' }], ['josef', at - 0.2, 0.1, { turn: 4 }], ['josef', at - 0.1, 0.1, { turn: 0 }],
  [`inn-${n}/door`, at, 0.3, { wide: 0.12 }, 'pop'], [`keeper-${n}`, at + 0.05, 0, { up: 1 }], [`keeper-${n}`, at + 0.06, 0.2, { show: 1 }],
  ...[0.45, 0.65, 0.85, 1.05].map((t, i) => [`keeper-${n}`, at + t, 0.2, { turn: i % 2 ? 5 : -5 }]), [`keeper-${n}`, at + 1.25, 0.15, { turn: 0 }],
  ['josef', at + 0.5, 0, { pose: 'asks' }],
  ...(n < 3 ? [[`keeper-${n}`, at + keeps, 0.12, { show: 0 }], [`inn-${n}/door`, at + keeps + 0.05, 0.16, { wide: 1 }, 'fall'], ...thump(at + keeps + 0.2, 3), [`inn-${n}/windows`, at + keeps + 0.5, 0.3, { show: 0.35 }]] : []),
];
const onMap = ([dx, y]) => ({ x: 0, dx, y });
const STREET = 'inn-1 inn-2 inn-3';

export const beats = [
  // All the world is to be counted.
  { verse: '42.2.1', lasts: 8.4, cues: [
    ['map', 0.05, 0.8, { up: 1 }, 'pop'], ['augustus', 0.7, 0.45, { up: 1 }, 'pop'],
    ['augustus', 1.6, 0, { pose: 'gives' }],
    ...LETTERS.flatMap((name, i) => [[name, 1.9 + i * 0.12, 0, { up: 1, ...onMap([-128, -130]), show: 1, size: 1.5 }], [name, 1.92 + i * 0.12, 0.5, { ...onMap(ROME), size: 1.2 }, 'out'], [name, 2.5 + i * 0.12, 1.1, { ...onMap(PLACES[i]), size: 0.9 }], [name, 3.7 + i * 0.12, 0.3, { show: 0 }]]),
    // And everyone goes home, to his own town.
    [TINY.join(' '), 3.5, 0, { up: 1 }], [TINY.join(' '), 3.6, 0.3, { show: 1 }, 'smooth', 0.1],
    ['pair', 4.2, 0, { up: 1, ...onMap([168, -240]) }], ['pair', 4.25, 0.4, { show: 1 }], ['pair', 5, 3.2, onMap([164, -222]), 'even'],
    ['world', 0, 0, { at: 'pair', up: 4 }], ['world', 5, 3.2, { zoom: 4.4 }], ['augustus', 5.2, 0.6, { show: 0 }],
  ] },
  // From Nazareth, up to the city of David.
  { verse: '42.2.4', lasts: 8.4, cues: [
    [`map pair augustus ${TINY.join(' ')} ${LETTERS.join(' ')}`, 0, 0.3, { up: 0 }], ['world', 0.35, 0, { zoom: 1 }], [TINY.join(' '), 0.3, 0, { show: 0 }], ['pair', 0.3, 0, { show: 0 }],
    ['ridge', 0, 0.5, { up: 1 }], ['groves', 0.1, 0.5, { up: 1 }], ['track', 0.2, 0.5, { up: 1 }], ['mary', 0.4, 0.4, { up: 1 }, 'pop'], ['josef', 0.5, 0.4, { up: 1 }, 'pop'],
    ['mary', 0.8, 0, { steps: 1 }], ['josef', 0.8, 0, { steps: 1 }],
    // The donkey has had enough.
    ['mary', 3.2, 0, { steps: 0 }], ['josef', 3.4, 0, { steps: 0, pose: 'pulls', face: -1 }], ...[3.6, 4, 4.4].flatMap((at) => [['josef', at, 0.16, { turn: 12, dx: 8 }, 'out'], ['josef', at + 0.2, 0.18, { turn: 0, dx: 0 }]]),
    ['josef', 4.9, 0, { pose: 'sits', face: 1 }], ['mary', 5.4, 0, { steps: 1 }], ['mary', 5.4, 0.9, { x: 20 }], ['josef', 5.9, 0, { pose: 'runs', steps: 0 }], ['josef', 5.9, 0.9, { x: 136 }], ['josef', 6.8, 0, { pose: 'walks', steps: 1 }], ['mary', 6.9, 1.4, { x: -52 }], ['josef', 6.9, 1.4, { x: 100 }],
    ['sky', 2.6, 1.8, 'evening'], ['sky', 5.2, 1.8, 'starry'], ['star', 5.6, 0, { up: 1, x: 60 }], ['star', 5.7, 1.4, { show: 1 }],
    ['world', 0.4, 0, { at: 'mary', up: 90 }],
  ] },
  // House after house, and the houses are full.
  { verse: '42.2.7', lasts: 11, cues: [
    ['ridge groves track', 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'night'], ['street', 0.05, 0.5, { up: 1 }], [STREET, 0.1, 0.6, { up: 1 }, 'pop', 0.1], ['star', 0, 0.4, { show: 0 }],
    ['mary', 0, 1, { x: -104 }], ['josef', 0, 1, { x: -2 }], [BOTH, 1, 0, { steps: 0 }],
    ...asks(1, 1.5),
    ['josef', 3.4, 0, { pose: 'walks' }], [BOTH, 3.4, 0, { steps: 1 }], ...[1, 2, 3].map((n) => [`inn-${n}`, 3.4, 1, { dx: [-166, 74, 338][n - 1] }]), [BOTH, 4.4, 0, { steps: 0 }],
    ...asks(2, 4.8),
    ['josef', 6.6, 0, { pose: 'walks' }], [BOTH, 6.6, 0, { steps: 1 }], ...[1, 2, 3].map((n) => [`inn-${n}`, 6.6, 1, { dx: [-444, -204, 60][n - 1] }]), [BOTH, 7.6, 0, { steps: 0 }],
    ...asks(3, 7.9), ['keeper-3', 9.1, 0, { pose: 'thinks' }], ['keeper-3', 9.6, 0, { pose: 'points' }], ['josef', 9.8, 0, { pose: 'walks', face: 1 }], [BOTH, 10, 0, { steps: 1 }], [BOTH, 10, 1, { x: 170 }],
    ['world', 0, 0, { at: 'josef', up: 100 }], ['world', 1.2, 1, { zoom: 1.08 }], ['world', 9.8, 1.1, { zoom: 1 }],
  ] },
  // Among the animals.
  { verse: '42.2.7', lasts: 6.6, cues: [
    [`${STREET} street keeper-3`, 0, 0.35, { up: 0 }], [BOTH, 0, 0.2, { show: 0, steps: 0 }],
    ['stable', 0.05, 0.6, { up: 1 }], ['ass ox', 0.4, 0.4, { up: 1 }, 'pop', 0.15], ['sheep-1', 0.7, 0.4, { up: 1 }, 'pop'], ['manger', 0.6, 0.4, { up: 1 }, 'pop'], ['hay', 0.6, 0, { up: 1 }],
    ['josef', 0.6, 0, { x: -190, z: 0.16, pose: 'stands' }], ['mary', 0.8, 0, { x: -210, z: 0.2, pose: 'walks' }], [BOTH, 0.9, 0.2, { show: 1 }],
    ['josef', 1, 0, { steps: 1 }], ['josef', 1, 0.9, { x: -70 }, 'even'], ['josef', 1.9, 0, { steps: 0, pose: 'knocks' }], ['stable/halo', 2.1, 0.4, { show: 1 }], ['world', 2.1, 0.6, { night: -0.22 }],
    ['mary', 1.6, 1.3, { x: -58 }, 'even'], ['mary', 2.9, 0, { pose: 'sits' }],
    ['ox/head', 2.6, 0.5, { turn: 7 }], ['ass/head', 2.9, 0.5, { turn: -6 }],
    ['josef', 3, 0, { pose: 'stands', steps: 1 }], ['josef', 3, 0.8, { x: 74 }, 'even'], ['josef', 3.8, 0, { steps: 0, pose: 'pulls', face: -1 }], ['hay', 4, 0.4, { size: 1 }, 'pop'], ['josef', 4.7, 0, { pose: 'kneels' }],
    ['world', 0, 0, { zoom: 1, at: 'manger', up: 90 }], ['world', 2.6, 2, { zoom: 1.16 }], ['world', 5, 1, { zoom: 1 }],
    // The door is shut, and we are outside.
    [BOTH, 5.6, 0.25, { show: 0 }], ['ox ass sheep-1 manger hay stable', 5.85, 0.1, { up: 0 }], ['front', 5.3, 0.5, { up: 1 }], ['world', 5.6, 0.6, { night: 0 }],
  ] },
  // Silent night.
  { verse: '42.2.7', lasts: 7.4, cues: [
    ['sky', 0, 1, 'starry'], ['star', 0, 0, { x: 0, y: -640, z: 0.9, size: 0.7 }], ['star', 0.6, 2, { show: 1 }], ['sheep-2', 0.1, 0.4, { up: 1 }, 'pop'],
    ['front/cracks', 1.8, 1.2, { show: 0.35 }], ['front/cracks', 3.2, 2, { show: 1 }], ['spill', 2.4, 0, { up: 1 }], ['spill', 3, 2.6, { show: 1 }], ['sheep-2/head', 3.4, 0.5, { turn: -12 }],
    ['world', 3, 3, { night: -0.3 }],
    ['world', 0, 0, { zoom: 1, at: 'front', up: 150 }], ['world', 2.6, 4.6, { zoom: 1.5 }],
    ['glow', 5.6, 0, { up: 1, size: 0.4 }], ['glow', 5.8, 1.5, { show: 1, size: 2.4 }],
  ] },
  // And he lies in a manger.
  { verse: '42.2.16', lasts: 11.4, cues: [
    ['stable ox ass sheep-1 manger hay', 0, 0, { up: 1 }], ['front spill', 0.02, 0.45, { show: 0 }], ['front spill', 0.5, 0, { up: 0 }], ['star', 0, 0.3, { show: 0 }], ['sheep-2', 0, 0, { up: 0 }], ['world', 0, 0.8, { night: -0.62, zoom: 1.2 }], ['world', 0, 0, { at: 'manger', up: 84 }],
    ['mary', 0, 0, { show: 1, x: -54, z: 0.2, pose: 'sits' }], ['child', 0, 0, { up: 1 }], ['glow', 0, 0, { x: -54, y: -50 }], ['glow', 0.2, 1.6, { size: 1 }],
    ['josef', 0, 0, { show: 1, x: 96, z: 0.16, pose: 'stands', face: -1 }],
    // Wrapped in cloths.
    ['mary', 2.8, 0, { pose: 'kneels', face: 1 }], ['child', 2.6, 0.3, { y: -76, dx: 34 }], ['child', 3, 0.9, { x: 20, dx: 0, y: -52, size: 1 }], ['glow', 2.9, 0.9, { x: 20 }],
    // They bow, one after the other.
    ['josef', 4.2, 0, { pose: 'kneels' }], ['ox/head', 4.7, 0.9, { turn: 26 }], ['ass/head', 5.4, 0.9, { turn: -26 }], ['sheep-1', 5.8, 0.7, { x: -134 }], ['sheep-1/head', 6.2, 0.6, { turn: 14 }],
    ['lamb', 6.2, 0, { up: 1, steps: 1 }], ['lamb', 6.2, 1.6, { x: -26 }, 'even'], ['lamb', 7.8, 0, { steps: 0 }], 
    ['world', 3, 6, { zoom: 1.42 }], ['glow', 4, 4, { size: 1.25 }],
  ] },
  // Little among the clans of Judah.
  { verse: '33.5.1', lasts: 7.6, cues: [
    ['stable ox ass sheep-1 lamb manger hay child', 0, 0.4, { up: 0 }], [BOTH, 0, 0.25, { show: 0 }], ['glow', 0, 0.4, { show: 0 }], ['glow', 0.5, 0, { up: 0 }], ['world', 0, 0.5, { night: 0, zoom: 1 }],
    ['town', 0.05, 0.7, { up: 1 }], ['sky', 0, 0.5, 'starry'], ['star', 0.3, 0, { x: 0, y: -470, z: 0.9, size: 0.8 }], ['star', 0.5, 0.8, { show: 1 }],
    ['world', 0.6, 0, { at: 'town', up: 60 }], ['town/open', 0.8, 0.8, { show: 1 }],
    ['town/lit-1', 2.2, 0.7, { show: 1 }], ['town/lit-2', 3.2, 0.8, { show: 1 }], ['town/lit-3', 4.3, 0.9, { show: 1 }],
    ['world', 0.6, 0, { zoom: 1.5 }], ['world', 1.4, 4.6, { zoom: 1 }],
  ] },
  // The true light, that gives light to everyone.
  { verse: '43.1.9', lasts: 7.6, cues: [
    ['town', 0, 0.4, { up: 0 }], ['star', 0, 0.3, { show: 0 }], ['map', 0.1, 0.7, { up: 1 }], ['world', 0, 0, { night: 0.12, zoom: 1 }],
    [TINY.join(' '), 0.5, 0, { up: 1 }], [TINY.join(' '), 0.7, 0.4, { show: 1 }],
    ['east', 0.9, 0, { up: 1, ...onMap(EAST) }], ['east', 1.2, 0.4, { show: 1, size: 0.12 }, 'pop'], ['east', 2.4, 4.4, { size: 1.7 }], ['world', 2.6, 4, { night: -0.5 }],
    // Now they know where to go.
    ['world', 0, 0, { at: 'map', up: 220 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
const between = (a, b, t) => a + (b - a) * t;

export function moves({ time, beat, since, during, of }) {
  // Everyone to his own town; and at the end, all of them to the light.
  if (beat === ORDER || beat === WORLD) {
    TINY.forEach((name, i) => {
      const [from, to] = WALKS[i];
      const t = beat === ORDER ? during(ORDER, 3.4, 5.4) : 1;
      const turns = beat === WORLD ? during(WORLD, 2.8 + (i % 4) * 0.25, 5) * (NEAR.includes(i) ? 0.62 : 0.08) : 0;
      const [x, y] = [0, 1].map((k) => between(between(from[k], to[k], t), EAST[k], turns));
      Object.assign(of(name), { dx: x, y: y - 2.4 * Math.abs(swing(time, 9, i)), face: (turns ? EAST[0] - x : to[0] - from[0]) < 0 ? -1 : 1 });
    });
    of('pair').y -= Math.abs(swing(time, 8)) * 1.6;
  }
  if (beat === ROAD) {
    // The hills go by, and stand when the donkey does.
    const gone = 78 * (during(ROAD, 0.8, 2.4) * 2.4 + during(ROAD, 6.8, 1.6) * 1.6);
    of('track').dx = 120 - gone;
    of('groves').dx = 60 - gone * 0.62;
    of('ridge').dx = 20 - gone * 0.24;
    if (since > 3.2 && since < 5.4) of('mary').turn += 1.2 * swing(time, 2.2);
  }
  if (beat === ROOMS) {
    // The one who opens stands in his door.
    [[-36, 1], [26, 2], [40, 3]].forEach(([door, n]) => { of(`keeper-${n}`).dx = of(`inn-${n}`).dx + door * 0.68; });
    of('street').dx = (((of('inn-1').dx % 92) + 92) % 92) - 46;
  }
  // The animals breathe, and the light with them.
  of('ox/body').size = 1 + 0.012 * swing(time, 1.4);
  of('ox/head').turn += 1.6 * swing(time, 1.4, 0.6);
  of('ass/head').turn += 2 * swing(time, 1.1, 2);
  of('sheep-1/head').turn += 2 * swing(time, 1.3, 1);
  if (beat >= NIGHT) {
    const breath = swing(time, 1.5);
    of('child/rays').turn += time * 5;
    of('child/rays').size = 1 + 0.07 * breath;
    of('child/halo').size = 1 + 0.06 * breath;
    of('glow').size *= 1 + 0.02 * breath;
    of('star/star').size = 1 + 0.05 * swing(time, 2.1);
    of('east').size *= 1 + 0.02 * breath;
  }
}
