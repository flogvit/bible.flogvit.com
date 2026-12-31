// Joseph and his brothers in Egypt, Genesis 42–45, as it is told at its stop on the walk
// (docs/claude/vandring.md). What goes through it is what he once dreamt, and once wore. The sheaves bow
// to him at last. And when he cannot hold it back any longer, the colours of the coat are there again.

import { DUST, goes, puff, sound, thump, VOICE } from '../walk-kit.js';

const [BOW, CUP, JUDAH, JOSEPH] = [0, 1, 2, 3];
/** Those who sold him, as they are drawn in that story (joseph-sold.js). */
const BROTHERS = ['ruben', 'simeon-leas-sonn', 'levi-leas-sonn', 'juda', 'dan', 'naftali', 'gad-silpas-sonn', 'asjer', 'man5', 'sebulon'];
const ROW = BROTHERS.map((_, i) => [6 - i * 38, i % 2 ? 0.29 : 0.21]);
const all = BROTHERS.map((_, i) => `b${i + 1}`).join(' ');
const but = (...ns) => BROTHERS.map((_, i) => i + 1).filter((n) => !ns.includes(n)).map((n) => `b${n}`).join(' ');
const SHEAVES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `sheaf-${n}`);
const RED = ':red/wool,beard';
const LORD = 'linen/saffron,curls,royal';

export const cast = {
  'dust-1': DUST['dust-1'], ...VOICE, palace: { is: 'plague-2-frogs/palace', behind: true, over: -20 },
  joseph: { is: { sits: `josef-gt.throne:${LORD}`, grieves: `josef-gt.thronesad:${LORD}`, stands: `josef-gt.stand:${LORD}`, orders: `josef-gt.point:${LORD}`, weeps: `josef-gt.weep:${LORD}`, calls: `josef-gt.reach:${LORD}`, holds: `josef-gt.raise:${LORD}` }, over: 3, shadow: 30 }, nemes: { over: 4 }, stripes: { behind: true, over: -1, lit: true },
  ...Object.fromEntries(BROTHERS.map((who, i) => { const c = who === 'man5' ? RED : ''; return [`b${i + 1}`, { is: { walks: `${who}.walk${c}`, stands: `${who}.stand${c}`, bows: `${who}.bow${c}`, weeps: `${who}.weep${c}`, ...(i === 3 && { pleads: 'juda.plead', gives: 'juda.give', leads: 'juda.pull' }), ...(i < 3 && { reaches: `${who}.reach${c}` }) }, over: 5 + (i % 2), shadow: 30 }]; })),
  benjamin: { is: { stands: 'benjamin.stand', cries: 'benjamin.raise', runs: 'benjamin.run', holds: 'benjamin.reach', fears: 'benjamin.heart' }, over: 7, shadow: 28 },
  mine: { is: 'joseph-sold/mine', over: 8 }, ...Object.fromEntries(SHEAVES.map((name) => [name, { is: `joseph-sold/${name}`, over: 8 }])),
  'sack-1': { over: 8, shadow: 34 }, ...Object.fromEntries([2, 3, 4].map((n) => [`sack-${n}`, { like: 'sack-1', limbs: true, over: 8, shadow: 34 }])), steward: { is: { looks: 'egyptian2.bend', stands: 'egyptian2.stand', takes: 'egyptian2.pull' }, over: 9, shadow: 30 },
  'guard-1': { is: { stands: 'egyptian.guard+spear', walks: 'egyptian.walk' }, over: 2, shadow: 30 }, 'guard-2': { is: { stands: 'egyptian2.guard+spear', walks: 'egyptian2.walk' }, over: 2, shadow: 30 }, spark: { is: 'jacob-wrestling/spark-l', over: 10 },
  thought: { over: 12 }, father: { is: 'jakob-israel.sitsad', limbs: false, over: 13 }, torn: { is: 'joseph-sold/lap', over: 14 },
};

export const first = {
  palace: { z: 0.37 }, joseph: { dx: 100, z: 0.36, face: -1, pose: 'sits' }, nemes: { dx: 100, y: -118, z: 0.359 }, stripes: { dx: 60, y: 0, z: 0.42, size: 0.1, show: 0 }, ...Object.fromEntries(ROW.map(([dx, z], i) => [`b${i + 1}`, { dx: dx - 380, z, pose: 'walks' }])), benjamin: { dx: 82, z: 0.24, pose: 'stands' },
  mine: { dx: 100, y: -190, z: 0.35, size: 0.1 }, ...Object.fromEntries(SHEAVES.map((name, i) => [name, { dx: ROW[i][0], y: -96, z: ROW[i][1], size: 0.1 }])),
  'sack-1': { dx: -112, z: 0.15, size: 0.58 }, 'sack-2': { dx: -48, z: 0.15, size: 0.58 }, 'sack-3': { dx: 16, z: 0.15, size: 0.58 }, 'sack-4': { dx: 82, z: 0.15, size: 0.58 }, ...Object.fromEntries([1, 2, 3, 4].map((n) => [`sack-${n}/cup`, { y: 34, show: 0 }])), steward: { dx: -190, z: 0.18, pose: 'looks' },
  'guard-1': { dx: 146, z: 0.42, face: -1, pose: 'stands' }, 'guard-2': { dx: 40, z: 0.46, pose: 'stands' }, spark: { dx: 82, y: -74, z: 0.14, size: 0.2 }, thought: { dx: 0, y: -118, z: 0.2, size: 0.1 }, father: { dx: -6, y: -176, z: 0.2, size: 0.5 }, torn: { dx: -6, y: -178, z: 0.2, size: 0.5 }, voice: { dx: 66, y: -150, z: 0.3, face: -1 },
  world: { far: 0 }, sky: { is: 'day' },
};

const at = (n, dx, z) => [`b${n}`, 0, 0, { dx, z }];
const pops = (name, when, size) => [[name, when, 0, { up: 1 }], [name, when, 0.35, { size }, 'pop']];

export const beats = [
  // His brothers came and bowed to him with their faces to the ground. He knew them, but they did not know him.
  { verse: '1.42.6', lasts: 9.2, cues: [
    ['palace', 0, 0.5, { up: 1 }], ['guard-1 guard-2', 0.2, 0.4, { up: 1 }, 'pop', 0.1], ['joseph nemes', 0.3, 0.4, { up: 1 }, 'pop'], [all, 0.6, 0, { up: 1 }], ...ROW.map(([dx], i) => [`b${i + 1}`, 0.6, 2.2, { dx }, 'even']), [all, 2.8, 0, { pose: 'stands' }], [all, 3.4, 0, { pose: 'bows' }], ...thump(3.5, 3), ['world', 3.6, 0, { at: 'joseph', up: 80 }], ['world', 3.7, 1.4, { zoom: 1.12 }],
    // So it was with the sheaves in the dream.
    ...pops('mine', 4.6, 0.62), [SHEAVES.join(' '), 5, 0, { up: 1 }], [SHEAVES.join(' '), 5, 0.35, { size: 0.62 }, 'pop', 0.06], [SHEAVES.join(' '), 6, 0.6, { turn: 40 }], ['mine', 6.2, 0.16, { y: -204 }, 'out'], ['mine', 6.36, 0.16, { y: -190 }, 'fall'], [`${SHEAVES.join(' ')} mine`, 7.8, 0.4, { show: 0 }], ['joseph', 7, 0, { pose: 'grieves' }], ['nemes', 7, 0.2, { y: -108 }], ['world', 7.6, 1, { zoom: 1 }],
  ] },
  // He began with the eldest and ended with the youngest, and the cup was found in Benjamin's sack.
  { verse: '1.44.12', lasts: 10.4, cues: [
    ['palace guard-1 guard-2 joseph nemes', 0, 0.4, { up: 0 }], [all, 0.2, 0, { pose: 'stands' }], at(1, -112, 0.26), at(2, -48, 0.26), at(4, 16, 0.26), ...[3, 5, 6, 7, 8, 9, 10].map((n, i) => at(n, -176 - i * 44, 0.3 + (i % 2) * 0.06)), ['benjamin', 0.2, 0.4, { up: 1 }, 'pop'], ['sack-1 sack-2 sack-3 sack-4', 0.4, 0.35, { up: 1 }, 'pop', 0.1], ['steward', 0.8, 0, { up: 1 }], ['steward', 0.8, 0.6, { dx: -150 }, 'even'],
    ...[-86, -22, 42].flatMap((dx, i) => [['steward', 1.6 + i * 1.3, 0, { pose: 'looks' }], [`sack-${i + 1}/front`, 1.7 + i * 1.3, 0.3, { turn: 5 }], [`sack-${i + 1}/front`, 2 + i * 1.3, 0.3, { turn: 0 }], ['steward', 2.4 + i * 1.3, 0.5, { dx }, 'even']]), ['steward', 5.5, 0, { pose: 'looks' }],
    ['sack-4/cup', 6, 0, { show: 1 }], ['sack-4/cup', 6, 0.7, { y: -26 }, 'out'], ['spark', 6.5, 0, { up: 1 }], ['spark', 6.5, 0.3, { size: 1.1 }, 'out'], ['spark', 6.9, 0.4, { show: 0 }], ['benjamin', 6.9, 0, { pose: 'cries' }], [all, 7.2, 0, { pose: 'weeps' }], ['world', 6.9, 0.3, { shake: 2 }], ['world', 7.6, 0.4, { shake: 0 }], ['steward', 8, 0, { pose: 'takes' }], ['benjamin', 8.3, 0, { pose: 'fears' }], ['benjamin steward', 8.4, 1.6, { dx: 250 }, 'even'],
  ] },
  // «Let your servant stay as a slave in the boy's place. How can I go up to my father without him?»
  { verse: '1.44.33', lasts: 10.6, cues: [
    ['sack-1 sack-2 sack-3 sack-4 steward', 0, 0.3, { up: 0 }], ['palace', 0, 0.4, { up: 1 }], ['joseph nemes', 0.1, 0, { up: 1, show: 1 }], ['joseph', 0.1, 0, { pose: 'sits' }], ['nemes', 0.1, 0, { y: -118 }], ['guard-1 guard-2', 0.1, 0.3, { up: 1 }], ...ROW.map(([dx, z], i) => [`b${i + 1}`, 0.1, 0, { dx: dx - 66, z, pose: 'bows' }]), ['benjamin', 0.1, 0, { dx: 42, z: 0.26, pose: 'fears', face: 1 }],
    // The one who once said: let us sell him.
    ['b4', 1.6, 0, { pose: 'stands' }], ['b4', 2, 0, { pose: 'leads', z: 0.19 }], ['b4', 2, 1.1, { dx: 12 }, 'even'], ['benjamin', 3, 0.7, { dx: -48, z: 0.3 }], ['b4', 3.1, 0.5, { dx: 34 }], ['b4', 3.8, 0, { pose: 'pleads' }],
    ...pops('thought', 4.4, 1), ['father torn', 4.7, 0, { up: 1 }], ['father torn', 4.7, 0.3, { show: 1 }], ['father', 5, 0, { sways: 4 }], ['joseph', 6, 0, { pose: 'grieves' }], ['nemes', 6, 0.2, { y: -108 }], ['thought father torn', 7.4, 0.3, { show: 0 }], ['b4', 7.8, 0, { pose: 'gives' }],
  ] },
  // «I am Joseph! Is my father still alive?»
  { verse: '1.45.3', lasts: 13.4, cues: [
    ['joseph', 0.2, 0, { pose: 'orders', dx: 84, z: 0.34, face: 1 }], ['nemes', 0.2, 0, { show: 1, dx: 84, y: -132, z: 0.339 }], ...sound(0.4, { dx: 110, y: -140, z: 0.3, face: 1 }), ['guard-1 guard-2', 0.7, 0, { pose: 'walks', face: 1 }], ['guard-1', 0.7, 2.4, { dx: 620 }, 'even'], ['guard-2', 0.7, 2.6, { dx: 560 }, 'even'], ['guard-1 guard-2', 2.2, 0.9, { show: 0 }], [all, 1, 0, { pose: 'stands' }], ['b4', 1, 0.8, { dx: -44 }],
    ['joseph', 2.4, 0, { pose: 'stands', face: -1 }], ['joseph', 2.8, 0, { pose: 'holds' }], ['nemes', 2.9, 0.3, { y: -168 }, 'out'], ['nemes', 3.2, 0.5, { dx: 130, y: -8, turn: 70, z: 0.2 }, 'fall'], ...puff(1, 3.7, 130, 0.2, 0.4), ['nemes', 5, 0.4, { show: 0 }],
    ['stripes', 3.8, 0, { up: 1, dx: 84 }], ['stripes', 3.8, 1.1, { show: 1, size: 1.5 }, 'out'], ...sound(4, { dx: 50, y: -150, z: 0.3 }), [all, 4.4, 0.16, { y: -12 }, 'out'], [all, 4.56, 0.2, { y: 0 }, 'fall'], ...BROTHERS.map((_, i) => [`b${i + 1}`, 4.4, 0.4, { dx: (i === 3 ? -44 : ROW[i][0] - 66) - 26 }]), [all, 5, 0, { pose: 'bows' }],
    // «Come closer.»
    ['joseph', 6.2, 0, { pose: 'calls' }], ['joseph', 6.4, 0.9, { dx: 40, z: 0.27 }], ['stripes', 6.4, 0.9, { dx: 40 }], ['benjamin', 7, 0, { pose: 'runs' }], ['benjamin', 7, 0.8, { dx: -2, z: 0.26 }, 'even'], ['benjamin', 7.8, 0, { pose: 'holds' }], ...thump(7.8, 2), ['joseph benjamin', 8.2, 2.4, { sways: 5 }],
    ['b1 b2 b3', 9.4, 0, { pose: 'reaches' }], [but(1, 2, 3), 9.4, 0, { pose: 'weeps' }], ...[[1, -50, 0.31], [2, 92, 0.31], [3, -86, 0.26], [4, 78, 0.22]].map(([n, dx, z]) => [`b${n}`, 9.4, 1, { dx, z }]), ['b2', 9.4, 0, { face: -1 }], ['b4', 9.4, 0, { face: -1 }], ['joseph', 11.4, 0, { pose: 'weeps', sways: 0 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('stripes').wide = 1 + 0.05 * swing(time, 1.3);
  if (beat === BOW) SHEAVES.forEach((name, i) => { of(name).turn += 1.6 * swing(time, 2.2, i); });
  of('thought').y += 2 * swing(time, 1.7); of('father').y += 2 * swing(time, 1.7); of('torn').y += 2 * swing(time, 1.7);
}
