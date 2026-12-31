// The tent of meeting, Exodus 35–40, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is what each of them has in their hands. All of it is in the tent when it stands.

import { thump } from '../walk-kit.js';

const BUILD = 1;
/** Those who come, and what they bring: [look, what, from which side, where they stop, how far away, when]. */
const GIVERS = [['woman3', 'linen', -1, -86, 0.24, 0.6], ['man5', 'beam', 1, 92, 0.26, 1], ['rich', 'coins', -1, -52, 0.3, 1.8], ['woman6', 'jar', 1, 58, 0.3, 2.2], ['old3', 'coat', -1, -118, 0.3, 2.9], ['man7', 'wood', 1, 126, 0.3, 3.3], ['oldwoman', 'ring', -1, -30, 0.2, 4.4], ['girl', 'oilflask', 1, 40, 0.2, 5]];
const HOLDS = { linen: 'carry+linen', beam: 'carry+beam', coins: 'give+purse', jar: 'headload+jar', coat: 'carry+coat', wood: 'carry+wood', ring: 'give+ring', oilflask: 'give+jar' };
const givers = GIVERS.map((_, i) => `giver-${i + 1}`).join(' ');
const BOARDS = Array.from({ length: 10 }, (_, i) => `mishkan/b${i + 1}`);
const TENTS = [[-190, 0.9, 1], [190, 0.92, 1], [-300, 0.8, 1.1], [310, 0.82, 1.1], [-420, 0.92, 1], [430, 0.9, 1]];
const tents = TENTS.map((_, i) => `tent-${i + 1}`).join(' ');

export const cast = {
  desert: { is: 'burning-bush/desert', behind: true, over: -1, sharp: 0.7 }, horeb: { is: 'burning-bush/horeb', behind: true, over: 0, sharp: 0.7 }, gifts: { over: 5 }, mishkan: { over: 2, sharp: 0.9 }, screen: { over: 4 }, ark: { is: 'arkcovenant', over: 3, lit: true }, lamps: { is: 'lampstand', over: 3, lit: true }, table: { is: 'x-showbread', over: 3, lit: true }, fence: { over: 6, sharp: 0.8 }, altar: { is: 'x-altarbronze', over: 5, shadow: 40 },
  ...Object.fromEntries(GIVERS.map(([look, what], i) => [`giver-${i + 1}`, { is: { brings: `${look}.${HOLDS[what]}`, glad: `${look}.raise`, away: `${look}.back`, walks: `${look}.walk` }, over: 6 + (i % 2), shadow: 28 }])),
  bezalel: { is: { works: 'besalel.strike+hammer', lifts: 'besalel.raise', stands: 'besalel.stand' }, over: 7, shadow: 30 }, helper: { is: { works: 'man4.pull', lifts: 'man4.raise' }, over: 7, shadow: 30 }, moses: { is: { stands: 'moses.back', shields: 'moses.weep', points: 'moses.point', walks: 'moses.staff+staff' }, over: 8, shadow: 30 },
  pillar: { is: 'red-sea/pillar', over: 1, lit: true, sharp: 0.7 }, glory: { is: 'day-6/spark-1', over: 5, lit: true, sharp: 0.5 }, ...Object.fromEntries(TENTS.map((_, i) => [`tent-${i + 1}`, i ? { like: 'tent-1', behind: true, over: 0 } : { is: 'tent', behind: true, over: 0 }])),
};

export const first = {
  desert: { z: 0.95, wide: 1.14 }, horeb: { dx: -150, z: 1.5, size: 1.2 }, gifts: { dx: 0, z: 0.22 }, 'gifts/g1': { show: 0 }, 'gifts/g2': { show: 0 }, 'gifts/g3': { show: 0 }, 'gifts/g4': { show: 0 }, mishkan: { dx: 0, z: 0.5, size: 0.96 }, ...Object.fromEntries(BOARDS.map((name) => [name, { show: 0, y: -60 }])), 'mishkan/floor': { show: 0 }, 'mishkan/blue': { show: 0, size: 0.1 }, 'mishkan/goat': { show: 0, y: -90 }, 'mishkan/red': { show: 0, y: -120 }, screen: { dx: 0, z: 0.47, size: 0.9, show: 0 }, 'screen/l': { wide: 0.25 }, 'screen/r': { wide: 0.25 },
  ark: { dx: 0, z: 0.46, size: 0.9 }, lamps: { dx: -96, z: 0.45, size: 0.7 }, table: { dx: 96, z: 0.45, size: 0.7 }, fence: { z: 0.34, show: 0 }, altar: { dx: 88, z: 0.38, size: 0.6, show: 0 }, ...Object.fromEntries(GIVERS.map(([, , side, , z], i) => [`giver-${i + 1}`, { dx: side * 330, z, face: -side, pose: 'brings' }])),
  bezalel: { dx: -138, z: 0.3, pose: 'works' }, helper: { dx: 140, z: 0.32, face: -1, pose: 'works' }, moses: { dx: 0, z: 0.22, pose: 'stands' }, pillar: { dx: 0, y: -620, z: 0.56, size: 1.1, show: 0 }, 'pillar/fire': { show: 0 }, 'pillar/glow': { show: 0 }, glory: { dx: 0, y: -80, z: 0.46, size: 0.4, show: 0 }, ...Object.fromEntries(TENTS.map(([dx, z, size], i) => [`tent-${i + 1}`, { dx, z, size }])), world: { far: 0 }, sky: { is: 'morning' },
};

export const beats = [
  // Everyone whose heart was stirred came, and brought what they had: gold, blue and purple wool, wood and oil.
  { verse: '2.35.21', lasts: 10, cues: [
    ['desert horeb', 0, 0.4, { up: 1 }], ['gifts', 0.4, 0, { up: 1 }], ...GIVERS.flatMap(([, , , dx, , at], i) => [[`giver-${i + 1}`, at, 0, { up: 1 }], [`giver-${i + 1}`, at, 1.5, { dx }, 'even'], [`giver-${i + 1}`, at + 2.1, 0, { pose: 'glad' }]]), ['gifts/g1', 2.4, 0.3, { show: 1 }], ['gifts/g3', 3.1, 0.3, { show: 1 }], ['gifts/g2', 3.9, 0.3, { show: 1 }], ['gifts/g4', 4.3, 0.3, { show: 1 }],
    // The old one gives the only ring she has.
    ['giver-7', 6.5, 0, { pose: 'brings' }], ['giver-7', 7.4, 0, { pose: 'glad' }], [givers, 8, 0, { jumps: 2.4 }], [givers, 9.4, 0.2, { jumps: 0 }],
  ] },
  // All who were skilled among them made the tent, and it became one.
  { verse: '2.36.8', lasts: 11.4, cues: [
    [givers, 0, 0.4, { up: 0 }], ['gifts', 0.2, 1.2, { y: -60, show: 0 }], ['mishkan', 0.4, 0, { up: 1 }], ['mishkan/floor', 0.4, 0.4, { show: 1 }], ['bezalel helper', 0.3, 0.4, { up: 1 }, 'pop', 0.1], ...BOARDS.flatMap((name, i) => [[name, 1 + i * 0.34, 0, { show: 1 }], [name, 1 + i * 0.34, 0.24, { y: 0 }, 'fall']]), ...[1.24, 2.26, 3.28, 4.3].flatMap((at) => thump(at, 2)),
    ['ark', 4.8, 0.4, { up: 1 }, 'pop'], ['table', 5.3, 0.4, { up: 1 }, 'pop'], ['lamps', 5.8, 0.4, { up: 1 }, 'pop'], ['bezalel helper', 6.4, 0, { pose: 'lifts' }], ['mishkan/blue', 6.4, 0, { show: 1 }], ['mishkan/blue', 6.4, 0.7, { size: 1 }], ['mishkan/goat', 7.4, 0.2, { show: 1 }], ['mishkan/goat', 7.4, 0.5, { y: 0 }, 'fall'], ['mishkan/red', 8.3, 0.2, { show: 1 }], ['mishkan/red', 8.3, 0.5, { y: 0 }, 'fall'], ...thump(8.8, 3), ['bezalel', 9.4, 0, { pose: 'stands' }], ['screen', 9.4, 0, { up: 1 }], ['screen', 9.4, 0.4, { show: 1 }],
  ] },
  // Then the cloud covered the tent of meeting, and the glory of the Lord filled it.
  { verse: '2.40.34', lasts: 10, cues: [
    ['bezalel helper', 0, 0.5, { show: 0 }], ['screen/l screen/r', 0.3, 1, { wide: 1 }], ['fence altar', 0.6, 0, { up: 1 }], ['fence altar', 0.6, 0.6, { show: 1 }], [tents, 0.8, 0.4, { up: 1 }, 'pop', 0.06], ['moses', 1.2, 0.4, { up: 1 }, 'pop'], ['pillar', 2, 0, { up: 1 }], ['pillar', 2, 2.6, { show: 1, y: -150 }], ['glory', 4.2, 0, { up: 1 }], ['glory', 4.2, 1.8, { show: 0.95, size: 3.4 }, 'out'], ['sky', 4, 2, 'gold'], ['moses', 5.4, 0, { pose: 'shields' }], ['moses', 5.4, 1.2, { dx: -24, z: 0.12 }], ['glory', 7.6, 1.8, { size: 2.2, show: 0.7 }],
  ] },
  // The cloud was over it by day, and there was fire in it by night, wherever they went.
  { verse: '2.40.38', lasts: 11, cues: [
    ['sky', 0.2, 1.2, 'dusk'], ['sky', 1.5, 1, 'night'], ['world', 1.2, 1.2, { night: 0.42 }], ['pillar/fire pillar/glow', 1.4, 1.4, { show: 1 }], ['pillar/cloud', 1.8, 1.2, { show: 0 }], ['moses', 0.6, 0, { pose: 'stands' }], ['sky', 4.8, 1.4, 'morning'], ['world', 4.8, 1.2, { night: 0 }], ['pillar/cloud', 4.8, 1, { show: 1 }], ['pillar/fire pillar/glow', 5, 1, { show: 0 }], ['glory', 4.8, 1, { show: 0 }],
    // It lifts, and they break camp and follow.
    ['pillar', 6.2, 1.4, { y: -300 }], ['moses', 6.6, 0, { pose: 'points' }], ['mishkan screen fence altar ark lamps table', 6.8, 0.6, { up: 0 }, 'smooth', 0.04], [tents, 7, 0.4, { up: 0 }, 'smooth', 0.06], ['pillar', 7.8, 3.2, { dx: 130, y: -60 }], ['moses', 7.8, 0, { pose: 'walks' }], ['moses', 7.8, 3, { dx: 60, z: 0.24 }, 'even'], ...GIVERS.map(([, , , dx], i) => [`giver-${i + 1}`, 7.6, 0, { dx: -170 - i * 44, face: 1, pose: 'walks', jumps: 2 }]), [givers, 7.6, 0, { up: 1 }], ...GIVERS.map((_, i) => [`giver-${i + 1}`, 7.6, 3.2, { dx: 10 - i * 44 }, 'even']),
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('pillar').wide = 1 + 0.04 * swing(time, 1.7); of('pillar/fire').wide = 1 + 0.07 * swing(time, 6.4);
  of('glory').size *= 1 + 0.05 * swing(time, 2.6);
  of('screen/l').turn = 0.8 * swing(time, 1.3); of('screen/r').turn = -0.8 * swing(time, 1.3);
  if (beat === BUILD) of('bezalel').turn = 3 * swing(time, 9);
}
