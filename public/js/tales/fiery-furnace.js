// The three in the furnace, Daniel 3, as it is told at its stop on the walk (docs/claude/vandring.md).
// The image is so high that the picture has to be lifted to see its head. Everybody bows, as a wave
// goes through a field, and three are left standing. Seven times hotter is seven logs and seven
// lights over the door. The king has three in his thought, and counts four.

import { DUST, puff, sound, thump, VOICE } from '../walk-kit.js';
import { smooth } from '../walk-world.js';

const [HIGH, WAVE, ASKED, , INSIDE, COUNTS, OUT, SMELL] = [0, 1, 2, 3, 4, 5, 6, 7];
const THREE = { s1: 'hananja-sjadrak', s2: 'misjael', s3: 'abed-nego-asarja' };
const three = 's1 s2 s3';
/** The great of the land, in three rows: [x, how far away]. The first four are the ones who do something later. */
const CROWD = [[-124, 0.14], [36, 0.13], [122, 0.15], [-206, 0.16], [-42, 0.14], [204, 0.14], [-236, 0.42], [-150, 0.4], [148, 0.42], [232, 0.4], [-196, 0.66], [-116, 0.68], [-34, 0.66], [44, 0.68], [210, 0.68], [288, 0.66], [-290, 0.4], [-280, 0.68]];
const P = CROWD.map((_, i) => `p${i + 1}`);
const everyone = P.join(' ');
const KINDS = ['persian', 'babylonian', 'persian2', 'babylonian2'];
/** The picture is lifted by so much: what stands farther away goes just as far on the screen. */
const lifted = (z) => 440 * (1 + (z + 0.075) * 0.86);
const LIFT = { image: 0.9, plain: 1.3, city: 1.42, p1: 0.72, p2: 0.74, p3: 0.7 };
const SEVEN = [1, 2, 3, 4, 5, 6, 7];
/** The door of the furnace, and the fire in it: [to the side, how far away, size]. */
const DOOR = 24;
const FLAMES = [[-92, 0.515, 0.62], [92, 0.515, 0.66], [-46, 0.56, 0.9], [48, 0.56, 0.86], [2, 0.57, 1]];
const flames = FLAMES.map((_, i) => `flame-${i + 1}`).join(' ');
/** The fire from the inside: [x, how far away, size]. */
const BLAZE = [[-236, 0.72, 0.9], [-128, 0.8, 1.05], [-8, 0.86, 1.2], [118, 0.8, 1], [230, 0.72, 0.95], [-196, 0.02, 0.62], [196, 0.02, 0.66]];
const blazes = BLAZE.map((_, i) => `blaze-${i + 1}`).join(' ');

const official = (who, more) => ({ stands: `${who}.stand`, bows: `${who}.bow`, ...more });
export const cast = {
  ...DUST, ...VOICE, voice: { ...VOICE.voice, over: 4 },
  haze: { sharp: 0.3, travels: 60 }, city: { behind: true, sharp: 0.7, travels: 60 }, plain: { behind: true, sharp: 0.5, travels: 60 }, image: { behind: true, sharp: 0.9 }, 'cloud-1': { over: 2 }, 'cloud-2': { like: 'cloud-1', over: 6 }, 'cloud-3': { like: 'cloud-1', over: 2 }, bird: { over: 8, sharp: 1.4 },
  ...Object.fromEntries(P.map((name, i) => { const who = KINDS[i % 4]; return [name, { ...(i < 4 ? { is: official(who, { looks: `${who}.up`, points: `${who}.point`, bends: `${who}.bend`, raises: `${who}.raise`, runs: `${who}.run` }) } : { like: `p${(i % 4) + 1}`, limbs: true }), over: i % 3, shadow: 30 }]; })),
  'horn-1': { is: { stands: 'babylonian2.stand', plays: 'babylonian2.blow+trumpet' }, over: 5, shadow: 30 }, flute: { is: 'servant.blow+flute', over: 6, shadow: 28 }, harp: { is: 'servant2.sit+harp', over: 7, shadow: 34 }, drum: { is: 'levite.dance+timbrel', over: 5, shadow: 34 },
  ...Object.fromEntries(Object.entries(THREE).map(([name, who], i) => [name, { is: { stands: `${who}.stand`, folds: `${who}.fold`, upward: `${who}.up`, kneels: `${who}.kneel`, walks: `${who}.walk`, raises: `${who}.raise` }, over: 2 + i, shadow: 30, sharp: 1.2 }])),
  dais: { over: 0 }, king: { is: { sits: 'nebukadnesar.throne', stands: 'nebukadnesar.stand', talks: 'nebukadnesar.talk', rages: 'nebukadnesar.raise', points: 'nebukadnesar.point', shades: 'nebukadnesar.up', walks: 'nebukadnesar.walk' }, over: 5, shadow: 34 }, offer: { over: 12 }, three: { over: 12 },
  'oven-in': { lit: true, sharp: 0.8 }, oven: { behind: true, lit: SEVEN.map((n) => `v${n}`).join(' '), sharp: 1 }, 'flame-1': {}, ...Object.fromEntries(FLAMES.slice(1).map((_, i) => [`flame-${i + 2}`, { like: 'flame-1', limbs: true }])), heat: { over: 3, sharp: 0.4 }, log: { over: 9 }, 'log-2': { like: 'log', over: 9 },
  flood: { over: 40, sharp: 0.5 }, within: { sharp: 0.5, travels: 60 }, 'blaze-1': { sharp: 0.7 }, ...Object.fromEntries(BLAZE.slice(1).map((_, i) => [`blaze-${i + 2}`, { like: 'blaze-1', limbs: true, sharp: 0.7 }])),
  'rope-1': { over: 7 }, 'rope-2': { like: 'rope-1', over: 7 }, 'rope-3': { like: 'rope-1', over: 7 }, 'spark-1': { over: 9 }, 'spark-2': { like: 'spark-1', over: 9 }, 'spark-3': { like: 'spark-1', over: 9 },
  fourth: { is: { stands: 'angel.stand', walks: 'angel.walk', shelters: 'angel.raise' }, over: 1, sharp: 1.2 }, glow: { is: 'jesus-birth/glow', over: 0, sharp: 0.5 }, 'tick-1': { over: 30 }, 'tick-2': { like: 'tick-1', over: 30 }, 'tick-3': { like: 'tick-1', over: 30 }, 'tick-4': { like: 'tick-1', over: 30 },
};

export const first = {
  haze: { z: 1.5 }, city: { z: LIFT.city }, plain: { z: LIFT.plain }, image: { dx: 60, z: LIFT.image }, 'image/gleam': { x: 34, y: -1196, size: 0.05, show: 0 }, 'cloud-1': { x: -190, y: -1010, z: 0.8 }, 'cloud-2': { x: 150, y: -760, z: 0.6, size: 0.9 }, 'cloud-3': { x: 40, y: -1190, z: 1.1, size: 0.9 }, bird: { dx: 420, y: -640, z: 0.88, size: 1.1, face: -1 },
  ...Object.fromEntries(CROWD.map(([x, z], i) => [P[i], { x, z, pose: 'stands' }])), p1: { dx: 0, z: LIFT.p1, pose: 'looks' }, p2: { dx: -52, z: LIFT.p2, pose: 'looks' }, p3: { dx: 164, z: LIFT.p3, pose: 'looks', face: -1 },
  'horn-1': { x: -120, dx: -20, z: 0.02, pose: 'plays' }, flute: { x: -34, dx: -10, z: 0.03 }, harp: { x: 44, dx: 6, z: 0 }, drum: { x: 118, dx: 20, z: 0.03 },
  s1: { dx: -62, z: 0.37, pose: 'stands' }, s2: { dx: 4, z: 0.36, pose: 'stands' }, s3: { dx: 70, z: 0.37, pose: 'stands' },
  dais: { dx: 92, z: 0.44 }, king: { dx: 92, y: -32, z: 0.43, pose: 'sits' }, offer: { dx: -8, y: -196, z: 0.3, size: 0.1 }, 'offer/no': { show: 0 }, 'offer/or': { show: 0 }, three: { dx: -66, y: -200, z: 0.28, size: 0.1 }, 'three/t1': { size: 0.05, show: 0 }, 'three/t2': { size: 0.05, show: 0 }, 'three/t3': { size: 0.05, show: 0 },
  'oven-in': { dx: DOOR, z: 0.6 }, 'oven-in/hot': { show: 0.3 }, 'oven-in/white': { show: 0 }, oven: { dx: DOOR, z: 0.5 }, ...Object.fromEntries(SEVEN.map((n) => [`oven/v${n}`, { size: 0.05, show: 0 }])), ...Object.fromEntries(FLAMES.map(([dx, z], i) => [`flame-${i + 1}`, { dx: DOOR + dx, z, size: 0.2 }])), heat: { dx: DOOR, y: -90, z: 0.49, show: 0, size: 0.7 },
  log: { dx: -300, y: -60, z: 0.3 }, 'log-2': { dx: -300, y: -60, z: 0.3 }, flood: { dx: DOOR, y: -92, z: 0.2, size: 0.1 }, within: { z: 0.9 }, ...Object.fromEntries(BLAZE.map(([x, z, size], i) => [`blaze-${i + 1}`, { x, z, size }])),
  ...Object.fromEntries([1, 2, 3].flatMap((n) => [[`rope-${n}`, { y: -66, z: 0.29 }], [`spark-${n}`, { y: -66, z: 0.28, size: 0.6 }], [`tick-${n}`, { y: -134, z: 0.49, size: 0.1 }]])), 'tick-4': { y: -142, z: 0.49, size: 0.1 },
  fourth: { dx: 40, z: 0.4, show: 0, pose: 'shelters' }, glow: { dx: 40, y: -90, z: 0.41, size: 0.5, show: 0 },
  world: { far: 0, bare: 1 }, air: {}, sky: { is: 'day' },
};

const put = (name, at, to) => [name, at, 0, { x: 0, dx: 0, y: 0, size: 1, face: 1, turn: 0, jumps: 0, steps: 0, ...to }];
/** The four in the fire, seen through the door: where they walk is in moves(). */
const small = { size: 0.76, z: 0.535, y: 0 };

export const beats = [
  // Sixty cubits high, and six wide.
  { verse: '27.3.1', lasts: 7.6, cues: [
    ['haze', 0, 0, { up: 1 }], ['plain city', 0, 0.5, { up: 1 }], ['p1 p2 p3', 0.3, 0.4, { up: 1 }, 'pop', 0.1], ['image', 0.6, 0.8, { up: 1 }, 'pop'], ...thump(1.1, 8), ...puff(1, 1.05, -40, 0.85, 1.4), ...puff(2, 1.1, 110, 0.85, 1.3),
    // The picture is lifted, and lifted.
    ['cloud-1 cloud-2 cloud-3', 1.4, 0, { up: 1 }], ...Object.entries(LIFT).map(([name, z]) => [name, 1.9, 2.5, { y: lifted(z) }]), ...[['cloud-1', 0.8, -1010], ['cloud-2', 0.6, -760], ['cloud-3', 1.1, -1190]].map(([name, z, y]) => [name, 1.9, 2.5, { y: y + lifted(z) }]),
    ['image/gleam', 4.4, 0, { show: 1 }], ['image/gleam', 4.4, 0.35, { size: 1 }, 'out'], ['image/gleam', 4.75, 0.35, { size: 0.05, show: 0 }], ['bird', 4.2, 0, { up: 1 }], ['bird', 4.2, 1.1, { dx: 66, y: -1240 + lifted(0.9) }, 'out'], ['bird', 5.4, 0.12, { y: -1252 + lifted(0.9) }, 'out'], ['bird', 5.52, 0.12, { y: -1240 + lifted(0.9) }, 'fall'],
    ...Object.keys(LIFT).map((name) => [name, 6.1, 1, { y: 0 }]), ['bird', 6.1, 1, { y: -1240 }], ...[['cloud-1', -1010], ['cloud-2', -760], ['cloud-3', -1190]].map(([name, y]) => [name, 6.1, 1, { y }]), ['cloud-1 cloud-2 cloud-3', 7.2, 0, { up: 0 }],
  ] },
  // When they heard the horn and the flute and the harp, all of them fell down.
  { verse: '27.3.7', lasts: 8.8, cues: [
    ['p1 p2 p3', 0, 0.2, { up: 0 }], ['haze', 0, 0, { up: 0 }], ...CROWD.slice(0, 3).map(([x, z], i) => put(P[i], 0.22, { x, z, pose: 'stands' })), [everyone, 0.25, 0.4, { up: 1 }, 'pop', 0.02], [three, 0.4, 0.4, { up: 1 }, 'pop'],
    ['horn-1 flute harp drum', 0.1, 0.4, { up: 1 }, 'pop', 0.08], ['horn-1 flute drum', 0.8, 0, { jumps: 7 }], ...sound(1, { x: -120, dx: 60, y: -150, z: 0, face: -1, size: 0.9 }), ['horn-1 flute harp drum', 2.4, 0.3, { up: 0 }, 'smooth', 0.05],
    ...CROWD.map(([x, z], i) => [P[i], 2.7 + (300 - x) / 460 + z * 0.3, 0, { pose: 'bows' }]), ...CROWD.map(([x, z], i) => [P[i], 2.7 + (300 - x) / 460 + z * 0.3, 0.16, { y: -9 }, 'out']), ...CROWD.map(([x, z], i) => [P[i], 2.86 + (300 - x) / 460 + z * 0.3, 0.14, { y: 0 }, 'fall']), ...thump(4.3, 3),
    // And three did not.
    ['world', 4.4, 0, { at: 's2', up: 70 }], ['world', 4.6, 1.2, { zoom: 1.35 }], ['p3', 6.4, 0, { pose: 'stands', face: -1 }], ['p3', 6.9, 0, { pose: 'points' }], ['p1', 7, 0, { pose: 'stands' }], ['p1', 7.4, 0, { pose: 'points' }], ['world', 7.2, 0.8, { zoom: 1 }],
  ] },
  // «We will not worship the golden image.»
  { verse: '27.3.18', lasts: 8.6, cues: [
    [everyone, 0, 0.3, { up: 0 }], ['sky', 0, 1, 'gold'], ['dais king', 0.2, 0.45, { up: 1 }, 'pop'], ['s1', 0.2, 0.7, { dx: -148, z: 0.27 }], ['s2', 0.2, 0.7, { dx: -92, z: 0.25 }], ['s3', 0.2, 0.7, { dx: -36, z: 0.28 }],
    ['king', 1, 0, { pose: 'talks', y: 0, dx: 84, z: 0.36, face: -1 }], ['offer', 1.1, 0, { up: 1 }], ['offer', 1.1, 0.4, { size: 0.84 }, 'pop'], ['offer/or offer/no', 2.3, 0.4, { show: 1 }], ['offer', 4.3, 0.25, { size: 0.1, up: 0 }],
    // They shake their heads, and one points to where help comes from.
    ['s1 s2 s3', 4.4, 0, { pose: 'folds' }, 'smooth', 0.1], ['s2', 6, 0, { pose: 'upward' }], ['s1 s3', 6.3, 0, { pose: 'upward' }, 'smooth', 0.2],
    ['king', 7.1, 0, { pose: 'rages' }], ['king', 7.1, 0.18, { y: -26 }, 'out'], ['king', 7.28, 0.16, { y: 0 }, 'fall'], ...thump(7.44, 7), ['king', 7.8, 0.16, { y: -20 }, 'out'], ['king', 7.96, 0.16, { y: 0 }, 'fall'], ...thump(8.12, 5), ['sky', 7.2, 1, 'dusk'],
  ] },
  // Seven times hotter than usual.
  { verse: '27.3.19', lasts: 7.2, cues: [
    [`dais image city bird ${three}`, 0, 0.3, { up: 0 }], ['oven-in oven', 0.1, 0.6, { up: 1 }], [flames, 0.5, 0.3, { up: 1 }], ['king', 0, 0.6, { dx: -136, z: 0.26, face: 1 }], ['king', 0.6, 0, { pose: 'points' }], ['world', 0, 0, { at: 'oven', up: 120 }],
    ...SEVEN.flatMap((n, i) => {
      const at = 1.1 + i * 0.6;
      const log = i % 2 ? 'log-2' : 'log';
      return [[log, at, 0, { up: 1, dx: -300, y: -40, z: 0.3, turn: 0, size: 1, show: 1 }], [log, at, 0.42, { dx: DOOR, turn: 340, z: 0.52, size: 0.8 }, 'even'], [log, at, 0.2, { y: -170 }, 'out'], [log, at + 0.2, 0.22, { y: -30 }, 'fall'], [log, at + 0.44, 0, { up: 0 }],
        [`oven/v${n}`, at + 0.46, 0, { show: 1 }], [`oven/v${n}`, at + 0.46, 0.3, { size: 1 }, 'pop'], [flames, at + 0.46, 0.25, { size: 0.3 + n * 0.11 }, 'pop'], ['heat', at + 0.46, 0.3, { show: n / 7, size: 0.7 + n * 0.07 }], ['oven-in/hot', at + 0.46, 0.3, { show: 0.3 + n * 0.1 }], ...(i % 2 ? [['king', at + 0.1, 0.12, { y: -12 }, 'out'], ['king', at + 0.22, 0.12, { y: 0 }, 'fall']] : [])];
    }),
    ['sky', 3, 1.4, 'red'], ['air', 2, 3, { embers: 1 }], ['oven-in/white', 5.3, 0.7, { show: 0.85 }],
  ] },
  // They fell bound into the fire.
  { verse: '27.3.23', lasts: 8.2, cues: [
    ...[['s1', -44], ['s2', 24], ['s3', 92]].flatMap(([name, dx], i) => [put(name, 0.1, { dx, z: 0.3, pose: 'stands' }), [name, 0.2 + i * 0.1, 0.4, { up: 1 }, 'pop'], put(`rope-${i + 1}`, 0.1, { dx, y: -66, z: 0.29 }), [`rope-${i + 1}`, 0.35 + i * 0.1, 0, { up: 1 }]]), ['king', 0.4, 0.5, { dx: -210 }],
    ['flood', 1.2, 0, { up: 1 }], ['flood', 1.2, 1.5, { size: 9 }, 'fall'], ['king oven oven-in heat', 2.7, 0, { up: 0 }], [flames, 2.7, 0, { up: 0 }], [`within ${blazes}`, 2.6, 0, { up: 1 }], ['world', 2.7, 0, { at: 's2', up: 60 }],
    ...[['s1', -108], ['s2', -36], ['s3', 108]].flatMap(([name, dx], i) => [[name, 2.7, 0, { dx, z: 0.36, pose: 'kneels' }], [`rope-${i + 1}`, 2.7, 0, { dx, y: -46, z: 0.35 }]]), ['flood', 2.8, 0.9, { show: 0 }], ['flood', 3.7, 0, { up: 0 }],
    // Only the ropes burn.
    ...[1, 2, 3].flatMap((n) => { const at = 3.9 + n * 0.28; const dx = [-108, -36, 108][n - 1]; return [[`rope-${n}`, at, 0.25, { size: 1.4, show: 0 }], put(`spark-${n}`, at, { dx, y: -46, z: 0.34, size: 0.6 }), [`spark-${n}`, at, 0, { up: 1 }], [`spark-${n}`, at, 0.7, { size: 2, y: -90, show: 0 }, 'out'], [`s${n}`, at + 0.4, 0, { pose: 'raises' }], [`s${n}`, at + 0.4, 0.16, { y: -16 }, 'out'], [`s${n}`, at + 0.56, 0.16, { y: 0 }, 'fall']]; }),
    // And someone is there.
    ['fourth', 5.6, 0, { up: 1, dx: 36, z: 0.34 }], ['glow', 5.4, 0, { up: 1, dx: 36 }], ['fourth', 5.6, 1, { show: 1 }], ['glow', 5.4, 1.2, { show: 1, size: 0.75 }], [blazes, 5.7, 0.9, { size: 0.55 }], [three, 6.5, 0, { pose: 'folds' }],
  ] },
  // «But I see four.»
  { verse: '27.3.25', lasts: 9.4, cues: [
    [`within ${blazes} glow spark-1 spark-2 spark-3 rope-1 rope-2 rope-3`, 0, 0, { up: 0 }], ['oven oven-in heat dais king', 0, 0, { up: 1 }], [flames, 0, 0, { up: 1, size: 0.86 }], ['flame-1 flame-2', 0, 0, { size: 0.42 }], ['heat', 0, 0, { show: 0.3 }], ['oven-in/white', 0, 0, { show: 0.55 }], ['dais', 0, 0, { dx: -140, z: 0.29, size: 0.8 }], ['king', 0, 0, { dx: -140, y: -26, z: 0.28, pose: 'sits', face: 1 }], ['world', 0, 0, { at: 'oven', up: 90 }],
    [three, 0, 0, { ...small, pose: 'walks' }], ['fourth', 0, 0, { ...small, pose: 'walks', show: 1 }],
    ['king', 1.3, 0, { pose: 'rages' }], ['king', 1.3, 0.2, { y: -52, dx: -118 }, 'out'], ['king', 1.5, 0.18, { y: 0, dx: -104, z: 0.24 }, 'fall'], ...thump(1.7, 5), ...[[3, -128], [4, -82]].flatMap(([n, dx]) => [...puff(n, 1.68, 0, 0.235, 0.5), [`dust-${n}`, 1.68, 0, { dx }]]), ['three', 2.1, 0, { up: 1 }], ['three', 2.1, 0.4, { size: 0.9 }, 'pop'], ['king', 2.2, 0, { pose: 'points' }],
    ...[1, 2, 3].flatMap((n) => [[`tick-${n}`, 2.6 + n * 0.55, 0, { up: 1 }], [`tick-${n}`, 2.6 + n * 0.55, 0.3, { size: 0.9 }, 'pop'], [`three/t${n}`, 2.6 + n * 0.55, 0, { show: 1 }], [`three/t${n}`, 2.6 + n * 0.55, 0.3, { size: 1 }, 'pop']]),
    ['tick-4', 5.4, 0, { up: 1 }], ['tick-4', 5.4, 0.5, { size: 1.35 }, 'pop'], ['world', 5.2, 1.4, { zoom: 1.5 }], ['king', 5.8, 0, { pose: 'rages' }], ['three', 6.4, 0.25, { size: 0.1, up: 0 }], ['world', 7.6, 1, { zoom: 1 }], ['tick-1 tick-2 tick-3 tick-4', 8.6, 0.3, { size: 0.1, up: 0 }],
  ] },
  // «Come out, and come here!»
  { verse: '27.3.26', lasts: 5, cues: [
    ['king', 0, 0, { pose: 'shades' }], ['king', 0, 0.8, { dx: -124, z: 0.3 }], ...sound(0.8, { dx: -60, y: -128, z: 0.28, face: -1, size: 0.8 }), ['dais', 0, 0.3, { up: 0 }],
    ...[['s1', -22], ['s2', 34], ['s3', 90]].flatMap(([name, dx], i) => [[name, 1.5 + i * 0.25, 1.4, { z: 0.27, size: 1, dx }, 'even'], [name, 2.9 + i * 0.25, 0, { pose: 'stands' }]]), ['fourth', 1.6, 0.6, { dx: DOOR }], ['fourth', 2.2, 0, { pose: 'shelters' }], ['fourth', 3.4, 1.2, { show: 0 }], ['king', 2.4, 0, { pose: 'rages' }], ['king', 2.4, 0.7, { dx: -160 }],
  ] },
  // Not even the smell of fire.
  { verse: '27.3.27', lasts: 9.6, cues: [
    ['fourth', 0, 0, { up: 0 }], ...[['p1', -78, 1, 0.2], ['p2', 146, -1, 0.22], ['p3', -34, 1, 0.38], ['p4', 96, -1, 0.4]].flatMap(([name, dx, face, z], i) => [put(name, 0, { dx: dx - face * 330, z, face, pose: 'runs', up: 1 }), [name, 0.1 + i * 0.12, 1.1, { dx }, 'even'], [name, 1.2 + i * 0.12, 0, { pose: 'bends' }]]),
    ...[0, 1, 2].flatMap((n) => [['p1 p2', 1.8 + n * 0.62, 0.2, { size: 1.03 }], ['p1 p2', 2 + n * 0.62, 0.2, { size: 1 }]]), ['s2', 2.6, 0, { pose: 'raises' }],
    ['p1 p2 p3 p4', 4.1, 0, { pose: 'raises' }, 'smooth', 0.15], ['p1 p2 p3 p4', 4.1, 0.16, { y: -14 }, 'out', 0.15], ['p1 p2 p3 p4', 4.26, 0.16, { y: 0 }, 'fall', 0.15],
    // The fire goes out, one light at a time.
    ...SEVEN.flatMap((n, i) => [[`oven/v${8 - n}`, 4.2 + i * 0.2, 0.25, { size: 0.05, show: 0 }]]), [flames, 4.2, 1.5, { size: 0.12 }], ['heat', 4.2, 1.5, { show: 0 }], ['oven-in/hot oven-in/white', 4.2, 1.5, { show: 0 }], ['air', 4.2, 1.6, { embers: 0 }], ['sky', 4.4, 1.6, 'evening'], [`oven oven-in ${flames}`, 6, 0.5, { up: 0 }],
    // Far away it stands, and nobody looks at it.
    ['city', 5.9, 0.6, { up: 1 }], ['image', 5.9, 0, { dx: 84, z: 1.38, size: 0.52 }], ['bird', 5.9, 0, { dx: 86, y: -645, z: 1.37, size: 1.3 }], ['image', 6, 0.7, { up: 1 }], ['bird', 6.7, 0.2, { up: 1 }], ['king', 6.2, 0, { pose: 'stands' }], ['king', 6.2, 0.6, { dx: -148, z: 0.24 }], ['king', 7, 0, { pose: 'rages' }], ['bird', 8, 0.12, { y: -664 }, 'out'], ['bird', 8.12, 0.12, { y: -645 }, 'fall'], ['bird', 8.5, 0.12, { y: -664 }, 'out'], ['bird', 8.62, 0.12, { y: -645 }, 'fall'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  for (const [name, many] of [['flame', FLAMES.length], ['blaze', BLAZE.length]]) for (let i = 1; i <= many; i += 1) {
    // A fire never stands still, and inside it leans away from those who walk there.
    const away = name === 'blaze' && beat === INSIDE && since > 5.4 ? Math.sign(BLAZE[i - 1][0] || 1) * 9 * Math.min(1, since - 5.4) : 0;
    Object.assign(of(`${name}-${i}/outer`), { size: 1 + 0.07 * swing(time, 7.1, i * 1.9), turn: 4 * swing(time, 4.3, i) + away });
    Object.assign(of(`${name}-${i}/mid`), { size: 1 + 0.1 * swing(time, 9.3, i * 2.3), turn: 5 * swing(time, 5.1, i * 1.4) + away });
    Object.assign(of(`${name}-${i}/inner`), { size: 1 + 0.13 * swing(time, 11.7, i), turn: 6 * swing(time, 6.2, i * 0.7) + away });
  }
  of('heat').size *= 1 + 0.03 * swing(time, 3.1);
  if (beat === HIGH) of('bird/wing').turn = since < 5.3 ? 46 * swing(time, 21) : 0;
  if (beat === WAVE && since < 2.6) of('drum').turn = 5 * swing(time, 8);
  if (beat === ASKED && since > 4.5 && since < 5.9) for (const name of ['s1', 's2', 's3']) of(`${name}/head`).turn = 13 * swing(time, 9);
  if (beat === COUNTS || (beat === OUT && since < 1.5)) {
    // To and fro in the fire, as others walk in a garden.
    // While he counts, they keep a little apart.
    const apart = beat === COUNTS ? smooth((since - 1.4) / 1.2) - smooth((since - 7.6) / 1.4) : 0;
    ['s1', 's2', 's3', 'fourth'].forEach((name, i) => {
      const at = time * 0.55 + i * 1.62;
      const it = of(name);
      const own = [-84, -30, 28, 82][i] + 12 * Math.sin(at * 2);
      it.dx = DOOR + 82 * Math.sin(at) * (1 - apart) + own * apart;
      it.face = (apart > 0.5 ? Math.cos(at * 2) : Math.cos(at)) > 0 ? 1 : -1;
      it.z += 0.02 * Math.cos(at);
      if (beat === COUNTS) of(`tick-${i + 1}`).dx = it.dx;
    });
    of('three').y += 2 * swing(time, 2);
  }
  if (beat === SMELL && since > 1.4 && since < 4) for (const name of ['p1', 'p2', 'p3', 'p4']) of(`${name}/head`).turn += 5 * swing(time, 10, name.charCodeAt(1));
}
