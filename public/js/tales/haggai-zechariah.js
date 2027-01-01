// Haggai and Zechariah, as they are told at their stop on the walk (docs/claude/vandring.md).
// What goes through it is what fills and what runs out: a purse with a hole in it, and a lampstand nobody has to fill.

import { DUST, puff, thump } from '../walk-kit.js';

const [EMPTY, OIL] = [0, 1];
const HILL = { z: 0.9, y: -142 };
const COINS = ['purse/c1', 'purse/c2', 'purse/c3', 'purse/c4'];
/** The seven lamps, from the one in the middle and out. */
const LAMPS = [4, 3, 5, 2, 6, 1, 7].map((n) => `light-${n}`);
const FOLK = { 'folk-1': ['man3', -128], 'folk-2': ['woman', -84], 'folk-3': ['farmer', 86], 'folk-4': ['woman4', 130] };
const ALL = Object.keys(FOLK).join(' ');

export const cast = {
  ...DUST, mound: { is: 'temple-foundation/mound', behind: true, over: -6 }, wreck: { is: 'jerusalem-falls/wreck', behind: true, over: -4 }, tufts: { is: 'temple-foundation/tufts', behind: true, over: 4 }, panelled: { behind: true, over: 0, sharp: 1.1 }, owner: { is: { sits: 'rich.chair+cup', stands: 'rich.stand', carries: 'rich.carry+beam' }, over: 4, shadow: 36 }, haggai: { is: { holds: 'haggai.up', points: 'haggai.backpoint', stands: 'haggai.stand' }, over: 7, shadow: 34 }, purse: { over: 8, sharp: 1.3 }, 'worker-1': { is: 'man6.carry+beam', limbs: false, over: 6, shadow: 30 }, 'worker-2': { is: 'farmer2.carry+beam', limbs: false, over: 6, shadow: 30 },
  zechariah: { is: { sleeps: 'sakarja-profet.sleep', wakes: 'sakarja-profet.sitraise', sits: 'sakarja-profet.sit', asks: 'sakarja-profet.kneel' }, over: 7, shadow: 40, lit: true }, angel: { is: { wakes: 'angel.bend', stands: 'angel.stand', shows: 'angel.point' }, over: 6, lit: true, shadow: 30 }, candle: { over: 2, lit: true, sharp: 1.1 }, ...Object.fromEntries(LAMPS.map((name) => [name, { over: 4, lit: true }])), 'olive-l': { is: 'resurrection/olive-1', behind: true, over: 0 }, 'olive-r': { like: 'olive-l', behind: true, over: 0 }, 'oil-1': { over: 3, lit: true }, 'oil-2': { like: 'oil-1', limbs: true, over: 3, lit: true },
  mount: { behind: true, over: 2 }, serubabel: { is: { looks: 'serubabel.back', holds: 'serubabel.hold+plumb', glad: 'serubabel.raise' }, over: 8, shadow: 34 }, house: { is: 'temple-dedication/house', behind: true, over: 0, lit: 'glow' }, topstone: { is: 'temple-dedication/ashlar-1', over: 1 }, ...Object.fromEntries(Object.entries(FOLK).map(([name, [look]]) => [name, { is: { looks: `${look}.back`, glad: `${look}.raise` }, over: 7, shadow: 28 }])),
};

export const first = {
  mound: { z: 0.92 }, wreck: { ...HILL, z: 0.94, size: 0.9, wide: 1.12 }, tufts: { ...HILL, wide: 1.06 }, panelled: { dx: 116, z: 0.5, size: 1.06 }, owner: { dx: 96, z: 0.34, face: -1, pose: 'sits' }, haggai: { dx: -64, z: 0.24 }, purse: { dx: -26, y: -134, z: 0.23, size: 0.94 }, 'worker-1': { dx: 330, z: 0.3, face: -1 }, 'worker-2': { dx: 390, z: 0.26, face: -1 },
  zechariah: { dx: -56, z: 0.14, pose: 'sleeps' }, angel: { dx: 14, z: 0.18, face: -1, pose: 'wakes', show: 0 }, candle: { dx: 24, z: 0.5, size: 1.1, show: 0 }, ...Object.fromEntries(LAMPS.map((name) => { const n = Number(name.slice(6)); return [name, { dx: 24 + (n - 4) * 28 * 1.1, y: -184 * 1.1, z: 0.5, size: 1.1, show: 0 }]; })), 'olive-l': { dx: -126, z: 0.56, size: 1.25, show: 0 }, 'olive-r': { dx: 170, z: 0.56, size: 1.25, show: 0 }, 'oil-1': { dx: 24, y: -264 * 1.1, z: 0.5, size: 1.1, show: 0 }, 'oil-2': { dx: 24, y: -264 * 1.1, z: 0.5, size: 1.1, face: -1, show: 0 }, 'oil-1/flow': { show: 0 }, 'oil-2/flow': { show: 0 },
  mount: { dx: 0, z: 0.72, size: 1.2 }, serubabel: { dx: 0, z: 0.2 }, house: { dx: 0, ...HILL }, 'house/roof': { show: 0 }, topstone: { dx: 0, y: -40, z: 0.6, show: 0 }, ...Object.fromEntries(Object.entries(FOLK).map(([name, [, dx]], i) => [name, { dx, z: 0.26 + (i % 2) * 0.1 }])), world: { far: 0 }, sky: { is: 'noon' },
};

export const beats = [
  // «Is it a time for you to live in your panelled houses, while this house lies in ruins?»
  { verse: '37.1.4', lasts: 13, cues: [
    ['mound wreck tufts', 0, 0.4, { up: 1 }], ['panelled', 0.2, 0.4, { up: 1 }], ['owner', 0.4, 0.4, { up: 1 }], ['haggai purse', 1, 0.4, { up: 1 }, 'pop'], ...COINS.flatMap((name, i) => { const at = 2 + i * 0.8; return [[name, at, 0.45, { y: 122 }, 'fall'], [name, at + 0.45, 0.16, { y: 108 }, 'out'], [name, at + 0.61, 0.16, { y: 122 }, 'fall'], [name, at + 0.45, 0.8, { x: [-40, 34, -62, 54][i] }, 'out'], [name, at + 1.4, 0.4, { show: 0 }]]; }), ['purse/bag', 2, 3.4, { wide: 0.6 }, 'even'], ['purse', 5.8, 0.4, { show: 0 }], ['haggai', 6, 0, { pose: 'points', face: 1 }], ['owner', 7, 0, { pose: 'stands' }], ['owner', 7.8, 0, { pose: 'carries' }], ['owner', 7.8, 3.4, { dx: -300, z: 0.4 }, 'even'], ['worker-1 worker-2', 8, 0, { up: 1 }], ['worker-1', 8, 3.8, { dx: -290 }, 'even'], ['worker-2', 8, 4.2, { dx: -280 }, 'even'], ['haggai', 9, 0, { pose: 'stands' }], ['tufts', 9.6, 1.6, { show: 0 }],
  ] },
  // «Not by might, nor by power, but by my Spirit, says the Lord of hosts.»
  { verse: '38.4.6', lasts: 14.6, cues: [
    ['mound wreck panelled owner haggai purse worker-1 worker-2 tufts', 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'starry'], ['world', 0, 0.8, { night: 0.2 }], ['zechariah', 0, 0.4, { up: 1 }], ['angel', 1, 0, { up: 1 }], ['angel', 1, 0.9, { show: 1 }], ['zechariah', 2.2, 0, { pose: 'wakes' }], ['angel', 2.8, 0, { pose: 'shows', face: 1 }], ['angel', 2.8, 0.7, { dx: -124, z: 0.3 }], ['zechariah', 3, 0, { pose: 'sits' }], ['candle olive-l olive-r', 3, 0, { up: 1 }], ['candle', 3, 1.2, { show: 1 }], ['olive-l olive-r', 3.8, 1, { show: 1 }], ['oil-1 oil-2', 4.8, 0, { up: 1 }], ['oil-1 oil-2', 4.8, 0.7, { show: 1 }], ['oil-1/flow oil-2/flow', 5.6, 0.8, { show: 1 }], [LAMPS.join(' '), 0, 0, { up: 1 }], ...LAMPS.map((name, i) => [name, 6.6 + i * 0.5, 0.5, { show: 1 }]), ['world', 6.6, 3.6, { night: -0.2 }], ['zechariah', 8, 0, { pose: 'asks' }], ['angel', 10.4, 0, { pose: 'stands' }],
  ] },
  // «What are you, great mountain? Before Zerubbabel you shall become a plain.» He brings out the top stone, and they shout.
  { verse: '38.4.7', lasts: 12, cues: [
    [`zechariah angel candle olive-l olive-r oil-1 oil-2 ${LAMPS.join(' ')}`, 0, 0.5, { up: 0 }], ['sky', 0, 0.8, 'day'], ['world', 0, 0.8, { night: 0 }], ['mount', 0, 0.4, { up: 1 }], ['mound', 0, 0, { up: 1, show: 1 }], ['house', 0, 0, { up: 1 }], ['serubabel', 0.4, 0.4, { up: 1 }], ['world', 1.8, 0.4, { shake: 7 }], ['mount', 2, 2.2, { up: 0.02 }], ...puff(1, 2.4, -110, 0.5, 2), ...puff(2, 2.8, 100, 0.5, 2), ...puff(3, 3.2, -30, 0.46, 2.2), ...puff(4, 3.6, 60, 0.46, 2), ['mount', 4.1, 0.3, { show: 0 }], ['world', 4, 0.6, { shake: 0 }], [ALL, 4.6, 0.4, { up: 1 }, 'smooth', 0.1], ['serubabel', 5, 0, { pose: 'holds' }], ['topstone', 5.6, 0, { up: 1, show: 1 }], ['topstone', 5.6, 2, { y: -470, z: 0.88 }], ['topstone', 7.8, 0.5, { y: -396 }, 'fall'], ...thump(8.2, 3), ['house/roof', 8.2, 0.3, { show: 1 }], ['topstone', 8.4, 0.3, { show: 0 }], [ALL, 8.6, 0, { pose: 'glad' }, 'smooth', 0.1], [ALL, 8.6, 0, { jumps: 7 }], ['serubabel', 9, 0, { pose: 'glad' }], ['air', 8.6, 1.4, { birds: 0.7 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === EMPTY) of('purse').turn = 2 * swing(time, 2.4);
  if (beat === OIL) { for (const [i, name] of LAMPS.entries()) of(`${name}/flame`).wide = 1 + 0.1 * swing(time, 6, i); for (const name of ['oil-1/flow', 'oil-2/flow']) { of(name).x = ((time * 14) % 22) - 4; of(name).y = ((time * 14) % 22) * 0.34; } }
}
