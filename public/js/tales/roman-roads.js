// The roads of Rome, about 20 BC, as they are told at their stop on the walk (docs/claude/vandring.md). The Bible has no verse for it.
// What goes through it is one stone. It is laid for soldiers, and one day somebody else will walk on it.

import { thump } from '../walk-kit.js';

const [LAID, ALL, USED] = [0, 1, 2];
const SLABS = Array.from({ length: 15 }, (_, i) => `slab-${i + 1}`);
const PLACES = [[-126, 0.36], [-42, 0.35], [42, 0.36], [126, 0.35], [-84, 0.27], [0, 0.26], [84, 0.27], [-210, 0.36], [210, 0.36], [-168, 0.26], [168, 0.26], [-294, 0.35], [294, 0.35], [-252, 0.27], [252, 0.27]];
const WAYS = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `net/r${n}`);

export const cast = {
  layers: { over: 1, sharp: 1.2 }, 'slab-1': { over: 4, sharp: 1.3 }, ...Object.fromEntries(SLABS.slice(1).map((name) => [name, { like: 'slab-1', over: 4 }])), 'worker-1': { is: { digs: 'roman.bend+hoe', lifts: 'roman.up+hammer', strikes: 'roman.strike+hammer', stands: 'roman.stand' }, over: 6, shadow: 32 }, 'worker-2': { is: { pours: 'slave.give+basket', carries: 'slave.carry+stone', stands: 'slave.stand' }, over: 6, shadow: 32 }, 'worker-3': { is: { lifts: 'slave2.up+hammer', strikes: 'slave2.strike+hammer', stands: 'slave2.stand' }, over: 6, shadow: 32 }, milestone: { over: 5, shadow: 40 }, overseer: { is: 'captain.point', limbs: false, over: 5, shadow: 34 },
  chart: { is: 'alexander-conquers/chart', over: 2, lit: true, sharp: 1.4 }, net: { over: 3, lit: true, sharp: 1.4 },
  legion: { is: 'pompey-jerusalem/legion', over: 5 }, 'aquila-1': { is: 'pompey-jerusalem/aquila', over: 5 }, rider: { is: 'messenger.ride+scroll^horse', limbs: false, over: 8, shadow: 60 }, wagon: { is: 'x-wagon', over: 7, limbs: false, shadow: 80 }, family: { is: 'man3.staff+staff', limbs: false, over: 8, shadow: 30 }, 'family-2': { is: 'woman2.hold+baby', limbs: false, over: 8, shadow: 30 }, last: { is: { walks: 'farmer2.staff:brown/sand,beard+staff', stands: 'farmer2.stand:brown/sand,beard' }, over: 8, shadow: 32 },
};

export const first = {
  layers: { dx: 0, y: -6, z: 0.36, size: 1.12 }, 'layers/sand': { show: 0, y: 14 }, 'layers/gravel': { show: 0, y: 14 }, ...Object.fromEntries(SLABS.map((name, i) => [name, { dx: PLACES[i][0], y: -230, z: PLACES[i][1], show: 0, turn: i % 2 ? 24 : -24 }])), 'worker-1': { dx: -112, z: 0.52, pose: 'digs' }, 'worker-2': { dx: 330, z: 0.5, face: -1, pose: 'pours' }, 'worker-3': { dx: 128, z: 0.54, face: -1, pose: 'stands' }, milestone: { dx: 170, z: 0.6, size: 1.1 }, overseer: { dx: -176, z: 0.62 },
  chart: { dx: 0, y: -210, z: 0.44, size: 1.08, show: 0 }, ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`chart/f${n}`, { show: 0 }])), 'chart/split': { show: 0 }, net: { dx: 0, y: -210, z: 0.44, size: 1.08 }, ...Object.fromEntries([...WAYS, 'net/rome'].map((name) => [name, { show: 0 }])),
  legion: { dx: 1240, z: 0.5, face: -1 }, 'aquila-1': { dx: 260, z: 0.44 }, rider: { dx: -340, z: 0.2 }, wagon: { dx: 340, z: 0.32, size: 1.3 }, family: { dx: -330, z: 0.24 }, 'family-2': { dx: -370, z: 0.26 }, last: { dx: 40, z: 2.2, pose: 'walks', face: 1 }, world: { far: 0 }, sky: { is: 'evening' },
};

export const beats = [
  // Sand, gravel, and stone upon stone.
  { lasts: 13.4, cues: [
    ['layers', 0, 0.4, { up: 1 }], ['sky', 0, 1, 'morning'], ['worker-1 worker-3 overseer', 0.2, 0.4, { up: 1 }, 'smooth', 0.1], ['worker-2', 1, 0, { up: 1 }], ['worker-2', 1, 1.2, { dx: 40 }, 'even'], ['layers/sand', 2.2, 0.7, { show: 1, y: 0 }], ['worker-1', 3, 0, { pose: 'lifts' }], ['layers/gravel', 3.6, 0.7, { show: 1, y: 0 }], ['worker-2', 4.6, 0, { pose: 'carries' }],
    ...SLABS.flatMap((name, i) => { const at = 4.8 + (i < 7 ? i * 0.72 : 1.1 + (i - 7) * 0.5); const falls = [[name, at, 0, { up: 1, show: 1 }], [name, at, 0.42, { y: 0 }, 'fall'], [name, at, 0.42, { turn: 0 }]]; return i > 6 ? falls : [...falls, ...thump(at + 0.42, 2.5), [i % 2 ? 'worker-3' : 'worker-1', at + 0.1, 0, { pose: 'lifts' }], [i % 2 ? 'worker-3' : 'worker-1', at + 0.42, 0, { pose: 'strikes' }]]; }), ['worker-1 worker-2 worker-3', 10.4, 0, { pose: 'stands' }], ['milestone', 10.6, 0.4, { up: 1 }, 'pop'], ...thump(10.9, 2),
  ] },
  // From Rome to every place there was.
  { lasts: 8.6, cues: [
    [`layers milestone overseer worker-1 worker-2 worker-3 ${SLABS.join(' ')}`, 0, 0.4, { up: 0 }], ['chart net', 0.1, 0, { up: 1 }], ['chart', 0.1, 0.6, { show: 1 }], ['net/rome', 0.9, 0.3, { show: 1 }], ...WAYS.map((name, i) => [name, [1.4, 1.7, 2, 2.3, 3, 3.6, 4.2, 4.8, 5.2][i], 0.5, { show: 1 }]),
  ] },
  // Soldiers went on them, and letters, and families. And one day one who had something else with him.
  { lasts: 13.6, cues: [
    ['chart net', 0, 0.5, { up: 0, show: 0 }], ['sky', 0, 0.8, 'day'], ['legion aquila-1', 0.2, 0, { up: 1 }], ['legion', 0.2, 5, { dx: -1260 }, 'even'], ['aquila-1', 0.2, 2.6, { dx: -340 }, 'even'], ['aquila-1', 2.8, 0, { up: 0 }], ['rider', 3.4, 0, { up: 1 }], ['rider', 3.4, 1.5, { dx: 380 }, 'even'], ['wagon', 4.8, 0, { up: 1 }], ['wagon', 4.8, 2.6, { dx: -380 }, 'even'], ['legion', 5.4, 0, { up: 0 }], ['family family-2', 6, 0, { up: 1 }], ['family', 6, 2.8, { dx: 340 }, 'even'], ['family-2', 6, 2.8, { dx: 300 }, 'even'], ['rider', 5, 0, { up: 0 }], ['family family-2', 8.8, 0, { up: 0 }], ['wagon', 7.6, 0, { up: 0 }], ['sky', 7.4, 1.6, 'dawn'], ['last', 8, 0, { up: 1 }], ['last', 8, 4.8, { z: 0.3, dx: 0 }, 'even'], ['last', 12.8, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  if (beat === LAID) of('worker-2').y = -2 * Math.abs(swing(time, 4));
  if (beat === ALL) of('net/rome').size = 1 + 0.16 * swing(time, 3);
  if (beat === USED) { of('legion/back').y = -4 * Math.abs(swing(time, 4)); of('legion/front').y = -4 * Math.abs(swing(time, 4, 1.57)); of('rider').y = -8 * Math.abs(swing(time, 6)); if (since < 12.8) of('last').y = -4 * Math.abs(swing(time, 4)); }
}
