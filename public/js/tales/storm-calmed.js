// The storm on the lake, Mark 4:35–41, as it is told at its stop on the walk (docs/claude/vandring.md):
// a man who goes to sleep in the stern, a sea that is taller than the boat, and then a lake so
// still that the stars are in it. Jesus is a man among the others, with a soft light round him: it is
// weaker when he sleeps, and when he stands up those near him get their colours back.

import { aboard } from '../walk-kit.js';

/** The beats, by what happens in them. */
const [EVENING, SLEEP, STORM, WAKE, HUSH, MIRROR, AWE] = [0, 1, 2, 3, 4, 5, 6];
const FOUR = ['peter', 'andrew', 'james', 'john'];
/** Where they sit, and where Jesus stands in the stern and where he lies, in the boat's own drawing. */
const SEATS = { peter: [78, -88], andrew: [-56, -88], james: [128, -90], john: [-8, -88] };
const [STERN, BED] = [[-150, -106], [-126, -114]];
/** Where the water meets the side of the boat. */
const WATERLINE = -30;
const BOAT = 'mast boat';
const CROWD = ['back-1', 'back-2', 'back-3', 'back-4', 'back-5'];

const one = (word) => ({ is: { sits: `${word}.sit`, asks: `${word}.plead`, cries: `${word}.sitraise`, pulls: `${word}.pull`, stands: `${word}.stand`, kneels: `${word}.kneel` }, behind: true, over: 1 });
const back = (word) => ({ is: `${word}.back`, limbs: false, behind: true, over: 2 });
export const cast = {
  hills: { behind: true, lit: 'lights', sharp: 0.5 }, mirror: { behind: true, lit: true, sharp: 0.4 },
  small: { behind: true, lit: 'lamp' }, 'small-2': { like: 'small', limbs: true, behind: true, lit: 'lamp' }, 'small-3': { like: 'small', limbs: true, behind: true, lit: 'lamp' },
  'mast-m': { like: 'mast', limbs: true, behind: true, sharp: 0.7, over: 2 }, 'boat-m': { like: 'boat', behind: true, sharp: 0.7, over: 3 }, 'jesus-m': { like: 'jesus', limbs: true, behind: true, lit: true, sharp: 0.8, over: 3 },
  shine: { behind: true, lit: true, sharp: 0.4 },
  billow: { behind: true, sharp: 0.55 },
  mast: { behind: true }, pillow: { behind: true, over: 1 }, jesus: { is: { points: 'jesus.point', walks: 'jesus.walk', stands: 'jesus.stand', sits: 'jesus.sit', sleeps: 'jesus.sleep', speaks: 'jesus.raise', asks: 'jesus.give' }, behind: true, lit: true, over: 2, sharp: 1.5 }, blanket: { behind: true, over: 3, sharp: 1.4 },
  peter: one('peter'), andrew: one('andreas'), james: one('jakob-sebedeus'), john: one('johannes-apostel'),
  boat: { behind: true, over: 4 }, jar: { is: '#jar', behind: true, over: 5 },
  'wave-1': { is: 'jonah-nineveh/wave-1', behind: true, over: 6 }, 'wave-2': { like: 'wave-1', behind: true, limbs: true, over: 6 },
  ring: { behind: true, lit: true, over: 7 }, ripple: { like: 'ring', limbs: true, behind: true, lit: true, over: 3 },
  beach: { is: 'red-sea/beach', behind: true }, 'back-1': back('man8'), 'back-2': back('woman2'), 'back-3': back('child'), 'back-4': back('man5'), 'back-5': back('woman4'),
};

export const first = {
  hills: { z: 2.44 }, 'hills/lights': { show: 0 }, mirror: { z: 2.46, show: 0 },
  mast: { x: 24, z: 0.36, size: 0.84 }, boat: { x: 24, z: 0.36, size: 0.84 }, 'mast/furled': { show: 0 }, 'boat/oar': { turn: -14 },
  ...Object.fromEntries(FOUR.map((name) => [name, { size: 0.58, pose: 'sits' }])), pillow: { size: 0.8 },
  jesus: { x: -34, z: 0.12, size: 0.94 }, blanket: { size: 0.86, show: 0 }, shine: { z: 0.4, show: 0, size: 0.4 },
  small: { x: 150, z: 0.95 }, 'small-2': { x: -150, z: 1.2, size: 1.1 }, 'small-3': { x: 96, z: 1.7, size: 1.2 }, 'small/lamp': { show: 0 }, 'small-2/lamp': { show: 0 }, 'small-3/lamp': { show: 0 },
  billow: { z: 0.5, x: -40, y: 620 }, 'wave-1': { z: 0.3, y: 96 }, 'wave-2': { z: 0.08, y: 130 },
  ring: { size: 0.1, show: 0 }, ripple: { size: 0.1, show: 0 },
  beach: { z: 0.17 }, 'back-1': { x: -128, z: 0.03, y: 44 }, 'back-2': { x: 98, z: 0.04, y: 40 }, 'back-3': { x: 54, z: 0.02, y: 42 }, 'back-4': { x: 152, z: 0.05, y: 46 }, 'back-5': { x: -84, z: 0.05, y: 38 },
  ...Object.fromEntries(['mast-m', 'boat-m'].map((name) => [name, { size: 0.84, face: -1, show: 0 }])), 'jesus-m': { show: 0 },
  world: { far: 0, bare: 1 },
  sky: { is: 'gold' },
};

/** One takes up water, and throws it out in a bow. */
const bails = (at) => [['jar', at, 0, { up: 1, show: 1 }], ['jar', at + 0.75, 0.1, { show: 0 }]];

export const beats = [
  // Let us go across to the other side.
  { verse: '41.4.35 40.8.23 42.8.22', lasts: 8.4, cues: [
    ['hills', 0, 0.6, { up: 1 }], ['beach', 0.1, 0.6, { up: 1 }, 'pop'], [BOAT, 0.3, 0.7, { up: 1 }, 'pop'], ['small small-2', 0.5, 0.5, { up: 1 }, 'pop', 0.15], [CROWD.join(' '), 0.6, 0.4, { up: 1 }, 'pop', 0.08],
    ['jesus', 1, 0.6, { up: 1 }, 'pop'], ['shine', 1, 0, { up: 1, x: -34, y: -80 }], ['shine', 1.1, 0.8, { show: 0.8 }],
    [FOUR.join(' '), 1.6, 0.3, { up: 1 }, 'pop', 0.12], ['pillow', 0.9, 0, { up: 1 }],
    // Aboard, as he was.
    ['jesus', 2.6, 0, { pose: 'walks' }], ['jesus', 2.8, 0.7, { size: 0.6 }], ['jesus', 3.5, 0, { pose: 'stands' }], ['jesus', 5, 0, { pose: 'sits' }], ['shine', 2.8, 0.7, { size: 0.3 }],
    ['sky', 3.2, 2.2, 'dusk'], ['hills/lights', 5, 1.4, { show: 1 }],
    [BOAT, 4.4, 3.9, { z: 1.15, x: 8 }], ['small', 4.6, 3.6, { z: 1.7, x: 120 }], ['small-2', 4.8, 3.4, { z: 1.9, x: -110 }],
    [CROWD.join(' '), 6.4, 0.5, { up: 0 }, 'smooth', 0.08], ['beach', 7, 0.8, { up: 0 }],
  ] },
  // While they sailed, he fell asleep.
  { verse: '41.4.38 40.8.24 42.8.23', lasts: 7.2, cues: [
    ['sky', 0, 1.6, 'starry'], ['beach', 0, 0.1, { show: 0 }], [`${BOAT} ${FOUR.join(' ')} jesus pillow shine`, 0, 0.3, { show: 0 }], [BOAT, 0.32, 0, { x: 24, z: 0.36 }], [`${BOAT} ${FOUR.join(' ')} jesus pillow`, 0.34, 0.5, { show: 1 }], ['shine', 0.34, 0.5, { show: 0.6 }],
    ['small', 0.32, 0, { x: 150, z: 1 }], ['small-2', 0.32, 0, { x: -160, z: 1.3 }], ['small-3', 0.32, 0, { up: 1 }], ['small/lamp small-2/lamp small-3/lamp', 0.6, 1, { show: 1 }],
    ['world', 0, 0, { at: 'jesus', up: 60 }], ['wave-1 wave-2', 5.6, 1.2, { up: 1 }],
    // On a pillow, in the stern.
    ['jesus', 1.9, 0, { pose: 'sleeps', face: -1 }], ['jesus/light', 1.9, 1.2, { show: 0.6 }], ['shine', 1.8, 1.4, { show: 0.3, size: 0.2 }],
    ['john', 2.6, 0, { pose: 'kneels', face: -1 }], ['blanket', 3, 0, { up: 1, y: -26 }], ['blanket', 3, 0.5, { show: 1, y: 0 }], ['john', 4, 0, { pose: 'sits', face: 1 }],
    [BOAT, 1.2, 2.4, { x: 96 }], ['world', 1.2, 2.4, { zoom: 1.7 }], ['world', 5, 1.8, { zoom: 1 }], [BOAT, 5, 1.8, { x: 24 }],
  ] },
  // The waves are higher than the boat.
  { verse: '41.4.37 40.8.24 42.8.23', lasts: 8.8, cues: [
    ['sky', 0, 1.6, 'storm'], ['world', 0.4, 1.4, { night: 0.12 }], ['hills', 0.3, 1.2, { show: 0 }], ['air', 0.8, 1, { rain: 1 }], ['world', 0, 0, { at: 'boat', up: 120 }],
    ['wave-1', 0.4, 2, { y: 6 }], ['wave-2', 0.4, 2.4, { y: 52 }], ['small small-2 small-3', 1.2, 1.4, { y: 260 }, 'fall', 0.3], ['small small-2 small-3', 3, 0, { show: 0 }],
    ['mast/sail', 2, 0.25, { size: 0 }], ['mast/furled', 2.05, 0.2, { show: 1 }], ['james', 1.6, 0, { pose: 'pulls' }], ['james', 2.4, 0, { pose: 'cries' }],
    ['billow', 1.4, 0, { up: 1, x: -160 }], ['billow', 1.6, 1.7, { y: 40 }], ['billow', 1.6, 4.2, { x: 120 }], ['billow', 4.2, 1.4, { y: 620 }, 'fall'],
    ['andrew', 3, 0, { pose: 'pulls', face: -1 }], ...bails(3.2), ...bails(4.3), ...bails(5.4), ...bails(6.5), ['peter', 3.6, 0, { pose: 'cries' }],
    // And another from the other side.
    ['billow', 5.8, 0, { face: -1, x: 200 }], ['billow', 5.9, 1.6, { y: 0 }], ['billow', 5.9, 2.8, { x: -60 }],
    ['john', 6.4, 0, { pose: 'cries' }], ['world', 6.6, 2, { zoom: 1.24 }],
  ] },
  // Teacher, do you not care?
  { verse: '41.4.38 40.8.25 42.8.24', lasts: 6.4, cues: [
    ['billow', 0, 1.2, { y: 620 }, 'fall'], ['world', 0, 0, { at: 'jesus', up: 40 }], ['world', 0.1, 1.2, { zoom: 2.1 }], [BOAT, 0.1, 1.2, { x: 96 }],
    ['john', 1.2, 0, { pose: 'asks', face: -1 }], ['andrew', 1.8, 0, { pose: 'asks', face: -1 }], ...[2.2, 2.6, 3].flatMap((at) => [['jesus blanket', at, 0.12, { x: 5 }], ['jesus blanket', at + 0.16, 0.14, { x: 0 }]]),
    ['john', 3.4, 0, { pose: 'cries' }],
    // The greatest of them all.
    ['billow', 2.4, 0, { face: 1, x: -170, size: 1.3 }], ['billow', 2.6, 2.6, { y: 70, x: -92 }], ['world', 3.6, 1.6, { zoom: 1 }], [BOAT, 3.6, 1.6, { x: 24 }], ['peter james andrew', 4.6, 0, { pose: 'cries' }, 'smooth', 0.15],
  ] },
  // Peace! Be still!
  { verse: '41.4.39 40.8.26 42.8.24', lasts: 7.2, cues: [
    ['blanket', 0.5, 0.4, { show: 0, y: 30 }], ['jesus', 0.5, 0, { pose: 'sits', face: 1 }], ['jesus', 0.9, 0, { pose: 'stands' }], ['jesus', 1.35, 0, { pose: 'speaks' }], ['jesus', 0.9, 0.8, { size: 0.68 }], ['jesus/light', 0.8, 0.6, { show: 1 }], ['jesus', 4.6, 0, { pose: 'stands' }], ['shine', 0.8, 1, { show: 1, size: 0.7 }], ['world', 0.8, 1.2, { night: -0.5 }],
    ...[1.5, 1.8, 2.1].flatMap((at, i) => [[`ring/r${i + 1}`, at, 0, { size: 0.2, show: 1 }], [`ring/r${i + 1}`, at + 0.01, 2, { size: 9, show: 0 }, 'out']]), ['ring', 1.4, 0, { up: 1, show: 1, size: 1 }],
    // It hangs in the air, and lies down.
    ['air', 1.6, 0.5, { rain: 0 }], ['billow', 2.4, 1.9, { y: 700 }], ['billow/foam billow/drops', 2.1, 1, { show: 0 }], ['wave-1', 2.2, 2, { y: 120 }], ['wave-2', 2.2, 2, { y: 160 }],
    ['sky', 2, 2.4, 'starry'], ['hills', 2.8, 1.4, { show: 1 }], [FOUR.join(' '), 2.6, 0, { pose: 'sits' }, 'smooth', 0.2],
    ['world', 2, 2.4, { zoom: 1.1 }], ['mirror', 3.4, 0, { up: 1 }], ['mirror', 3.6, 1.8, { show: 1 }], ['wave-1 wave-2', 3.6, 1.4, { show: 0 }],
    ['mast-m boat-m jesus-m', 3.4, 0, { up: 1 }], ['mast-m boat-m', 4, 1.6, { show: 0.34 }], ['jesus-m', 4, 1.6, { show: 0.34 }],
  ] },
  // A great calm.
  { verse: '41.4.39 40.8.26 42.8.24', lasts: 8.6, cues: [
    // The lake is so large, and they are so small.
    ['world', 0, 1.4, { zoom: 1 }], [BOAT, 0.2, 5, { z: 1.12, x: 4 }], ['shine', 0.2, 5, { size: 1 }], ['world', 0.4, 2, { night: -0.24 }], ['billow wave-1 wave-2', 0, 0, { up: 0 }],
    ['ripple', 1.4, 0, { up: 1, show: 1, size: 1 }], ...[1.6, 4.4].flatMap((at) => [1, 2, 3].flatMap((n) => [[`ripple/r${n}`, at + n * 0.3, 0, { size: 0.03, show: 1 }], [`ripple/r${n}`, at + n * 0.3 + 0.01, 2.4, { size: 0.7, show: 0 }, 'out']])),
    ['small small-2 small-3', 3.4, 0, { y: 0 }], ['small', 3.4, 0, { x: 156, z: 1.5 }], ['small-2', 3.4, 0, { x: -160, z: 1.7 }], ['small small-2 small-3', 3.6, 1.6, { show: 1 }], ['mast/furled', 6.4, 0.3, { show: 0 }], ['mast/sail', 6.45, 0.7, { size: 1 }, 'pop'],
  ] },
  // Who then is this?
  { verse: '41.4.41 40.8.27 42.8.25', lasts: 7.4, cues: [
    ['john', 0.8, 0, { pose: 'kneels', face: -1 }], ['andrew', 1.5, 0, { pose: 'kneels', face: -1 }], ['peter', 2.2, 0, { pose: 'kneels', face: -1 }], ['james', 2.9, 0, { pose: 'kneels', face: -1 }],
    ['jesus', 0.5, 0, { pose: 'asks' }], ['small', 0.4, 6, { x: 134, z: 1.15 }], ['small-2', 0.4, 6, { x: -132, z: 1.35 }],
    [BOAT, 0.4, 5.6, { z: 0.56, x: 16 }], ['shine', 1, 3, { size: 0.85 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
const between = (a, b, t) => a + (b - a) * t;

export function moves({ time, beat, since, during, of }) {
  // The storm grows, stands still, and is gone.
  const still = during(HUSH, 1.4, 0.9);
  const rages = beat < STORM ? 0 : during(STORM, 0.4, 2.2) * (1 - still);
  const heaves = (0.1 + 0.9 * rages) * (1 - 0.96 * still);
  for (const part of ['mast', 'boat']) {
    of(part).y += 52 * heaves * swing(time, 1.75);
    of(part).turn += 12 * heaves * swing(time, 1.35, 0.8);
  }
  of('mast/sail').wide = 1 + (0.03 + 0.06 * rages) * swing(time, 3 + 3 * rages);
  of('mast/furled').turn += 3 * rages * swing(time, 7);
  of('mast/flag').turn += (5 + 14 * rages) * (1 - still) * swing(time, 4 + 6 * rages);
  of('boat/oar').turn += beat <= SLEEP || beat === AWE ? 9 * swing(time, 1.5) : 0;
  ['wave-1', 'wave-2'].forEach((name, i) => {
    of(name).dx = (((time * (24 + 74 * rages) * (i ? 1 : -1)) % 90) + 90) % 90 - 45;
    of(name).y += (5 + 24 * rages) * swing(time, 1.75, 0.9 + i * 1.6);
  });
  of('billow').turn += 1.5 * rages * swing(time, 2.3);
  of('billow/drops').y += 14 * rages * Math.abs(swing(time, 3));

  // Those in the boat.
  for (const name of FOUR) if (beat > EVENING || since > 1.5) aboard(of, 'boat', name, ...SEATS[name]);
  aboard(of, 'boat', 'pillow', -160, -111);
  const jesus = of('jesus');
  const lies = jesus.pose === 'sleeps' ? 1 : 0;
  const aboards = beat === EVENING ? during(EVENING, 2.8, 0.8) : 1;
  if (aboards > 0) {
    const from = { x: jesus.x, dx: jesus.dx, y: jesus.y, z: jesus.z };
    const shaken = beat === WAKE ? jesus.x : 0;
    Object.assign(jesus, { y: aboards < 1 ? 0 : jesus.y });
    aboard(of, 'boat', 'jesus', between(STERN[0], BED[0], lies) + shaken, between(STERN[1], BED[1], lies));
    if (aboards < 1) {
      for (const key of ['x', 'dx', 'y', 'z']) jesus[key] = between(from[key], jesus[key], aboards);
      jesus.y -= 150 * aboards * (1 - aboards);
    }
  }
  // The light is where his head is.
  const [side, high] = lies ? [-56 * jesus.size, 24 * jesus.size] : [0, (jesus.pose === 'sits' ? 92 : 122) * jesus.size];
  Object.assign(of('shine'), { x: jesus.x, dx: jesus.dx + side, y: jesus.y - high, z: jesus.z + 0.02 });
  Object.assign(of('ring'), { x: jesus.x, dx: jesus.dx, y: jesus.y - high, z: jesus.z });
  const { y: falls } = of('blanket');
  Object.assign(of('blanket'), { y: 0, x: 0 });
  aboard(of, 'boat', 'blanket', -106, -107 + falls);

  // It breathes with him, asleep and awake.
  const breath = swing(time, lies ? 1.7 : 1.4);
  of('jesus/light').size = 1 + 0.05 * breath;
  of('shine').size *= 1 + 0.03 * breath;

  // What they throw out of the boat.
  if (beat === STORM) {
    const t = ((since - 3.2) % 1.1) / 0.75;
    aboard(of, 'boat', 'jar', between(-84, -250, t), between(-150, -40, t) - 190 * t * (1 - t));
    Object.assign(of('jar'), { size: 0.5, turn: -140 * t });
  }
  // The lake is a mirror: the same boat, upside down.
  if (beat >= HUSH) {
    [['mast', 'mast-m'], ['boat', 'boat-m'], ['jesus', 'jesus-m']].forEach(([name, below]) => {
      const it = of(name);
      Object.assign(of(below), { x: it.x, dx: it.dx, z: it.z, size: it.size, pose: it.pose, face: -it.face, turn: 180 - it.turn, y: 2 * WATERLINE * 0.84 - it.y });
    });
    Object.assign(of('mast-m/sail'), { wide: of('mast/sail').wide, size: of('mast/sail').size });
    of('mast-m/furled').show = of('mast/furled').show;
    of('mirror/stars-1').show *= 0.75 + 0.25 * swing(time, 1.1);
    of('mirror/stars-2').show *= 0.75 - 0.25 * swing(time, 1.1);
    Object.assign(of('ripple'), { x: of('boat').x, dx: 84, y: 8, z: of('boat').z - 0.03 });
    for (const n of [1, 2, 3]) of(`ripple/r${n}`).wide = 3.4;
  }
  ['small', 'small-2', 'small-3'].forEach((name, i) => {
    of(name).y += (4 + 10 * rages) * (1 - 0.9 * still) * swing(time, 1.6, i * 2);
    of(name).turn += (2 + 8 * rages) * (1 - 0.9 * still) * swing(time, 1.3, i);
  });
}
