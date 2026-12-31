// The spies and the forty years, Numbers 13–14, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is how big things are. The grapes take two men. The giants grow while they talk of
// them, and those who talk grow smaller, until they are grasshoppers. That costs them forty years.

import { thump } from '../walk-kit.js';

const [GRAPES, GIANTS, YEARS] = [1, 2, 4];
/** Joshua and Caleb first, then the ten. */
const TWELVE = ['josva', 'kaleb', 'man5', 'man3', 'man7', 'young2', 'man6', 'man9', 'servant2', 'man4', 'shepherd2', 'man2'];
const spies = TWELVE.map((_, i) => `spy-${i + 1}`).join(' ');
const ten = TWELVE.slice(2).map((_, i) => `spy-${i + 3}`).join(' ');
/** Where they stand when they are back: the two to the right, the ten to the left. */
const BACK = [[60, 0.24], [112, 0.27], [-26, 0.2], [-66, 0.23], [12, 0.26], [-44, 0.31], [-88, 0.33], [-6, 0.36], [-124, 0.3], [-160, 0.36], [-200, 0.3], [-240, 0.36]];
const FOLK = [['woman3', -112, 0.12], ['man8', 128, 0.12], ['woman6', -152, 0.16], ['old2', 166, 0.17], ['young3', 206, 0.13], ['woman5', -192, 0.12], ['man', 250, 0.18], ['woman2', -236, 0.18]];
const folk = FOLK.map((_, i) => `one-${i + 1}`).join(' ');
const HOPPERS = [1, 2, 3, 4, 5].map((n) => `hopper-${n}`);
/** Those who go round for forty years: the old ones, who fall away, and the children, who grow up. */
const ROUND = [['one-1', 0], ['kid-1', 1], ['one-2', 0], ['spy-1', 1], ['one-4', 0], ['kid-2', 1], ['one-3', 0], ['spy-2', 1], ['one-5', 0], ['kid-3', 1]];

export const cast = {
  desert: { is: 'burning-bush/desert', behind: true, over: -1, sharp: 0.7 }, vale: { behind: true, over: 0, sharp: 0.6, travels: 200 }, cluster: { over: 8 }, dry: { over: 8 }, 'giant-1': { over: 1, sharp: 0.6 }, 'giant-2': { like: 'giant-1', over: 1, sharp: 0.6 }, 'giant-3': { like: 'giant-1', over: 0, sharp: 0.6 }, ...Object.fromEntries(HOPPERS.map((name, i) => [name, i ? { like: 'hopper-1', limbs: true, over: 9 } : { over: 9 }])),
  ...Object.fromEntries(TWELVE.map((who, i) => [`spy-${i + 1}`, { is: { walks: `${who}.walk`, stands: `${who}.stand`, ...(i < 2 ? { shows: `${who}.point`, calms: `${who}.raise` } : i < 6 ? { tells: `${who}.up`, fears: `${who}.weep` } : { tells: `${who}.up` }), ...((i === 5 || i === 8) && { carries: `${who}.hold+fruitbasket` }) }, over: 4 + (i % 2), shadow: 28 }])),
  ...Object.fromEntries(FOLK.map(([look], i) => [`one-${i + 1}`, { is: { looks: `${look}.back`, weeps: `${look}.weep`, throws: `${look}.raise+stone`, ...(i < 5 && { walks: `${look}.walk` }) }, over: 6 + (i % 2), shadow: 28 }])), ...Object.fromEntries([['kid-1', 'child2', 'young2'], ['kid-2', 'girl2', 'woman4'], ['kid-3', 'child3', 'young3']].map(([name, small, tall]) => [name, { is: { small: small === 'girl2' ? 'girl2.walk' : `${small}.childrun`, tall: `${tall}.walk`, looks: `${tall}.back` }, over: 6, shadow: 24 }])),
  glory: { is: 'fall/light', over: 3, lit: true, sharp: 0.7 },
};

export const first = {
  desert: { z: 0.95, wide: 1.2 }, vale: { z: 0.98, dx: 200, show: 0 }, cluster: { dx: 0, y: 50, z: 0.2, show: 0 }, 'cluster/grapes': { size: 0.2 }, dry: { dx: 0, y: 50, z: 0.2, show: 0 }, 'giant-1': { dx: -60, z: 0.84, size: 0.2, show: 0 }, 'giant-2': { dx: 90, z: 0.9, size: 0.2, face: -1, show: 0 }, 'giant-3': { dx: -190, z: 0.92, size: 0.2, show: 0 }, ...Object.fromEntries(HOPPERS.map((name, i) => [name, { dx: BACK[i + 2][0], z: BACK[i + 2][1], face: i % 2 ? -1 : 1, size: 1.1, show: 0 }])),
  ...Object.fromEntries(TWELVE.map((_, i) => [`spy-${i + 1}`, { dx: 60 - i * 42 - 260, z: 0.24 + (i % 3) * 0.05, pose: 'walks' }])), ...Object.fromEntries(FOLK.map(([, dx, z], i) => [`one-${i + 1}`, { dx, z, pose: 'looks' }])), 'kid-1': { dx: 0, z: 0.3, size: 0.9, pose: 'small' }, 'kid-2': { dx: 0, z: 0.3, size: 0.9, pose: 'small' }, 'kid-3': { dx: 0, z: 0.3, size: 0.9, pose: 'small' }, glory: { dx: 30, y: -500, z: 0.8, size: 0.6, show: 0 }, world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // «See what the land is like. Is it rich or poor? Be bold, and bring some of the fruit of the land.»
  { verse: '4.13.20', lasts: 8, cues: [
    ['desert', 0, 0.4, { up: 1 }], [spies, 0, 0, { up: 1, jumps: 2 }], ...TWELVE.map((_, i) => [`spy-${i + 1}`, 0, 7.6, { dx: 170 - i * 42 }, 'even']), ['vale', 2, 0, { up: 1 }], ['vale', 2, 1.8, { show: 1 }], ['vale', 2, 6, { dx: 0 }, 'even'],
  ] },
  // They cut down a branch with one cluster of grapes, and two of them carried it on a pole.
  { verse: '4.13.23', lasts: 8.4, cues: [
    [ten, 0, 0.4, { show: 0 }], ['spy-1', 0.1, 0, { dx: 92, z: 0.21, face: -1, jumps: 0, pose: 'stands' }], ['spy-2', 0.1, 0, { dx: -96, z: 0.21, face: 1, jumps: 0, pose: 'stands' }], ['cluster', 0.8, 0, { up: 1 }], ['cluster', 0.8, 0.4, { show: 1 }], ['cluster/grapes', 1.2, 1.6, { size: 1 }, 'out'], ['cluster', 2.8, 0.12, { y: 62 }], ['cluster', 2.92, 0.2, { y: 50 }], ...thump(2.8, 3), ['spy-1 spy-2', 2.8, 0.14, { y: 8 }], ['spy-1 spy-2', 2.94, 0.24, { y: 0 }],
    ['spy-1', 4, 0, { face: 1, pose: 'walks' }], ['spy-2', 4, 0, { pose: 'walks' }], ['spy-1 spy-2 cluster', 4.2, 0, { jumps: 2.4 }], ['vale', 4.2, 4, { dx: -190 }, 'even'], ['spy-6 spy-9', 4.4, 0, { pose: 'carries', z: 0.32, jumps: 2 }], ['spy-6', 4.4, 0, { dx: 20 }], ['spy-9', 4.4, 0, { dx: -40 }], ['spy-6 spy-9', 4.4, 0.5, { show: 1 }], ['cluster', 5, 1.4, { sways: 5 }],
  ] },
  // «All the people we saw there were huge. In our own eyes we were like grasshoppers.»
  { verse: '4.13.33', lasts: 12, cues: [
    ['vale', 0, 0.8, { show: 0 }], ['spy-1 spy-2 cluster spy-6 spy-9', 0, 0, { jumps: 0 }], ...BACK.map(([dx, z], i) => [`spy-${i + 1}`, 0.1, 0, { dx, z, pose: 'stands', face: i < 2 ? -1 : 1 }]), [ten, 0.2, 0.4, { show: 1 }], ['cluster', 0.1, 0, { dx: 88, z: 0.22 }], ['cluster', 0.1, 0, { size: 0.62, y: 0 }], ['spy-1', 0.1, 0, { dx: 40 }], ['spy-2', 0.1, 0, { dx: 138 }], [folk, 0.4, 0.4, { up: 1 }, 'pop', 0.04], ['spy-3 spy-4 spy-5', 2, 0, { pose: 'tells' }], ['spy-7 spy-8 spy-9 spy-10 spy-11 spy-12 spy-6', 2.6, 0, { pose: 'tells' }],
    ['giant-1 giant-2 giant-3', 2.4, 0, { up: 1 }], ['giant-1 giant-2 giant-3', 2.4, 1, { show: 0.9 }, 'smooth', 0.4], ['giant-1', 2.4, 5, { size: 1.5 }], ['giant-2', 2.8, 5, { size: 1.35 }], ['giant-3', 3.2, 5, { size: 1.2 }], ['sky', 2.6, 2.4, 'storm'], ['world', 2.6, 3, { night: 0.34 }], [ten, 5, 2.6, { size: 0.3 }], ...thump(4.4, 3), ...thump(6, 5), ['spy-3 spy-4 spy-5 spy-6', 6.8, 0, { pose: 'fears' }], [ten, 7.8, 0.2, { show: 0 }], [HOPPERS.join(' '), 7.8, 0, { up: 1 }], [HOPPERS.join(' '), 7.8, 0.2, { show: 1 }], [folk, 8, 0, { pose: 'weeps' }],
    ...HOPPERS.flatMap((name, i) => [0, 1].flatMap((n) => { const at = 8.4 + i * 0.25 + n * 1.5; return [[name, at, 0.3, { y: -56 }, 'out'], [name, at + 0.3, 0.3, { y: 0 }, 'fall'], [name, at, 0.6, { dx: BACK[i + 2][0] + (i % 2 ? -26 : 26) * (n + 1) }, 'even']]; })),
  ] },
  // «It is a very, very good land. The Lord is with us. Do not be afraid of them!»
  { verse: '4.14.9', lasts: 9.6, cues: [
    ['spy-1 spy-2', 0.3, 0, { pose: 'calms' }], ['cluster', 0.6, 0.6, { size: 0.8 }], ['spy-1', 1.4, 0, { pose: 'shows' }], ['vale', 1.4, 0, { dx: 0 }], ['vale', 1.4, 1.6, { show: 1 }], ['sky', 1.4, 1.8, 'gold'], ['world', 1.4, 1.6, { night: 0 }], ['giant-1 giant-2 giant-3', 1.6, 1.4, { show: 0 }], ['spy-1 spy-2', 3, 0, { pose: 'calms' }],
    // But they said that they should be stoned.
    [folk, 4.4, 0, { pose: 'throws' }], ['world', 4.6, 0.4, { shake: 3 }], ['sky', 4.8, 1.2, 'red'], ['glory', 6, 0, { up: 1 }], ['glory', 6, 0.7, { show: 1, y: -330, size: 1.3 }, 'out'], ['world', 6.2, 0.5, { shake: 0 }], [folk, 6.4, 0, { pose: 'weeps' }], ['glory', 8, 1.2, { show: 0 }], [HOPPERS.join(' '), 0, 0.4, { show: 0 }],
  ] },
  // «Your children shall be shepherds in the wilderness for forty years.»
  { verse: '4.14.33', lasts: 13, cues: [
    ['vale', 0, 1, { show: 0 }], ['cluster', 0, 0.8, { show: 0 }], ['dry', 0, 0, { up: 1, dx: 88, z: 0.22, size: 0.8, y: 0 }], ['dry', 0.3, 0.6, { show: 1 }], ['dry', 1.4, 0.8, { show: 0 }], ['one-6 one-7 one-8', 0, 0.4, { show: 0 }], ['spy-1 spy-2', 0.6, 0, { pose: 'walks' }], ['one-1 one-2 one-3 one-4 one-5', 0.6, 0, { pose: 'walks' }], ['kid-1 kid-2 kid-3', 0.6, 0.4, { up: 1 }], ...[0, 1, 2, 3, 4, 5].flatMap((i) => [['sky', 0.6 + i * 1.5, 0.7, i % 2 ? 'dusk' : 'day'], ['sky', 1.35 + i * 1.5, 0.7, i % 2 ? 'starry' : 'night']]),
    ...['one-4', 'one-2', 'one-1', 'one-5', 'one-3'].map((name, i) => [name, 3 + i * 1.3, 0.9, { show: 0 }]), ['kid-1 kid-2 kid-3', 5.6, 0, { pose: 'tall', size: 0.84 }], ['kid-1 kid-2 kid-3', 5.6, 3, { size: 1 }], ['sky', 9.8, 1.6, 'sunrise'], ['vale', 10.4, 0, { dx: -40, z: 1.3, size: 0.8, wide: 1.4 }], ['vale', 10.4, 1.6, { show: 1 }], ['kid-1 kid-2 kid-3', 10.6, 0, { pose: 'looks' }], ['spy-1 spy-2', 10.6, 0, { pose: 'shows' }], ['spy-1', 10.6, 0, { face: 1 }], ['spy-2', 10.6, 0, { face: -1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
const smooth = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };

export function moves({ time, beat, since, of }) {
  HOPPERS.forEach((name) => { of(`${name}/leg`).turn = of(name).y < -4 ? -40 : 0; });
  of('glory/rays').turn = time * 12;
  if (beat === GRAPES && since > 4) of('cluster/grapes').turn = 6 * swing(time, 4);
  // Round and round in the wilderness.
  if (beat === YEARS) {
    const round = smooth((since - 0.6) / 1), stop = smooth((since - 9.6) / 1.2);
    ROUND.forEach(([name], i) => {
      const at = (i / ROUND.length) * Math.PI * 2 + Math.min(since, 10.4) * 0.92; const it = of(name); const rest = [[-96, 0.3], [-52, 0.24], [0, 0.3], [40, 0.24], [10, 0.4], [-6, 0.22], [0, 0.3], [128, 0.28], [0, 0.4], [84, 0.24]][i];
      const dx = 142 * Math.sin(at), z = 0.4 - 0.2 * Math.cos(at);
      it.dx = it.dx * (1 - round) + (dx * (1 - stop) + rest[0] * stop) * round; it.z = it.z * (1 - round) + (z * (1 - stop) + rest[1] * stop) * round; if (!stop) it.face = Math.cos(at) > 0 ? 1 : -1; it.y -= 4 * Math.abs(swing(time, 6, i)) * round * (1 - stop);
    });
  }
  if (beat === GIANTS) for (const [i, name] of ['giant-1', 'giant-2', 'giant-3'].entries()) of(name).turn = 1.4 * swing(time, 1.1, i);
}
