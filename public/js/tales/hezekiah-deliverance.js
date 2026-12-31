// Jerusalem is saved from Assyria, 2 Kings 18–19, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is the fires round the city. There are too many to count, and in one night they go out.

import { VOICE, sound, thump } from '../walk-kit.js';

const [LETTER, NIGHT] = [1, 2];
const FIRES = Array.from({ length: 11 }, (_, i) => `f${i + 1}`);
const WATCH = { 'one-1': 'man3', 'one-2': 'woman2', 'one-3': 'old', 'one-4': 'levite', 'one-5': 'woman5' };
const ALL = Object.keys(WATCH).join(' ');
const DEAD = ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6'];

export const cast = {
  ...VOICE, camp: { behind: true, over: 0, sharp: 0.8 }, fires: { over: 2, lit: true, sharp: 0.9 }, ramparts: { behind: true, over: 20, sharp: 0.9 }, ...Object.fromEntries(Object.entries(WATCH).map(([name, look]) => [name, { is: { looks: `${look}.back`, stands: `${look}.stand`, glad: `${look}.raise` }, over: 14, shadow: 0 }])), shouter: { is: { stands: 'assyrian.stand', shouts: 'assyrian.raise', points: 'assyrian.point' }, over: 5, shadow: 40 }, 'spear-1': { is: 'assyrian.guard+spear', limbs: false, over: 4, shadow: 34 }, 'spear-2': { like: 'spear-1', over: 4, shadow: 34 },
  holy: { is: 'temple-dedication/holy', behind: true, over: -4, sharp: 0.7, travels: 40 }, ark: { is: 'arkcovenant', over: 2, lit: true }, hezekiah: { is: { walks: 'hiskia.walk:oldcrown,sack', lays: 'hiskia.kneelgive:beard,sack', prays: 'hiskia.kneel:beard,sack', lifts: 'hiskia.plead:beard,sack' }, over: 6, shadow: 34 }, scroll: { over: 5, sharp: 1.3 }, light: { is: 'fall/light', over: 3, lit: true, sharp: 0.7 },
  passes: { over: 12, lit: true, sharp: 0.8 }, ...Object.fromEntries(DEAD.map((name, i) => [name, { is: ['assyrian', 'soldier', 'assyrian', 'soldier2', 'assyrian', 'soldier'][i] + '.sleep', limbs: false, over: 6 }])), gear: { over: 7 }, 'gear-2': { like: 'gear', over: 7 }, king: { is: 'assyrian.ride^horse', limbs: false, over: 8, shadow: 60 },
};

export const first = {
  camp: { z: 1.02 }, fires: { z: 0.98 }, ramparts: { z: 0.1 }, ...Object.fromEntries(Object.keys(WATCH).map((name, i) => [name, { dx: -128 + i * 64, y: -10, z: 0.13, size: 0.9 }])), shouter: { dx: 0, z: 0.6, size: 1.2 }, 'spear-1': { dx: -72, z: 0.66, size: 1.1 }, 'spear-2': { dx: 72, z: 0.66, size: 1.1, face: -1 },
  holy: { z: 0.9 }, ark: { dx: 0, z: 0.82, size: 0.9 }, hezekiah: { dx: -230, z: 0.24, pose: 'walks' }, scroll: { dx: 6, y: 0, z: 0.2, size: 0.1 }, 'scroll/glow': { show: 0 }, light: { dx: 0, y: -520, z: 0.8, size: 0.6, show: 0 }, passes: { dx: -560, y: -60, z: 0.8, show: 0, size: 1.1 },
  ...Object.fromEntries(DEAD.map((name, i) => [name, { dx: [-120, 30, 132, -40, 96, -150][i], z: [0.3, 0.44, 0.32, 0.6, 0.62, 0.66][i], face: i % 2 ? 1 : -1 }])), gear: { dx: 6, z: 0.24, size: 0.9 }, 'gear-2': { dx: -70, z: 0.52, size: 0.8, face: -1 }, king: { dx: 90, z: 0.5, size: 0.9 }, world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // «Do not let Hezekiah deceive you!» But the people were silent, and did not answer him a word.
  { verse: '12.18.28', lasts: 10, cues: [
    ['camp', 0, 0.5, { up: 1 }], ['ramparts', 0, 0.4, { up: 1 }], [ALL, 0.1, 0.4, { up: 1 }, 'smooth', 0.05], ['shouter spear-1 spear-2', 0.4, 0.4, { up: 1 }], ...[1.6, 4, 6.2].flatMap((at) => [['shouter', at, 0, { pose: at === 4 ? 'points' : 'shouts' }], ['shouter', at, 0.2, { size: 1.26 }], ...sound(at, { dx: -30, y: -150, z: 0.58, face: 1 }), ...thump(at, 3), ['shouter', at + 1.2, 0, { pose: 'stands' }], ['shouter', at + 1.2, 0.3, { size: 1.2 }]]), ['sky', 5, 1.6, 'red'],
  ] },
  // Hezekiah took the letter, went up to the house of the Lord, and spread it out before him.
  { verse: '12.19.14', lasts: 13, cues: [
    [`camp ramparts shouter spear-1 spear-2 ${ALL}`, 0, 0.4, { up: 0 }], ['holy ark', 0, 0.4, { up: 1 }], ['world', 0, 0.8, { night: 0.4 }], ['sky', 0, 0.8, 'evening'], ['hezekiah', 0.2, 0, { up: 1 }], ['hezekiah', 0.2, 1.8, { dx: -72 }, 'even'], ['hezekiah', 2, 0, { pose: 'lays' }], ['scroll', 2.4, 0, { up: 1 }], ['scroll', 2.4, 0.9, { size: 1.15 }, 'out'], ['hezekiah', 4, 0, { pose: 'lifts' }], ['light', 5, 0, { up: 1 }], ['light', 5, 1.8, { show: 1, y: -330 }, 'out'], ['scroll/glow', 6, 1.2, { show: 1 }], ['world', 5.4, 2, { night: 0.1 }], ['hezekiah', 8, 0, { pose: 'prays' }], ['scroll/sheet', 9, 1.6, { show: 0.5 }],
  ] },
  // That night the angel of the Lord went out, and passed through the camp of the Assyrians.
  { verse: '12.19.35', lasts: 13.4, cues: [
    ['holy ark hezekiah scroll light', 0, 0.4, { up: 0 }], ['camp fires', 0, 0.4, { up: 1 }], ['ramparts', 0, 0.4, { up: 1 }], ['sky', 0, 0.8, 'starry'], ['world', 0, 0.8, { night: 0.44 }], ['passes', 1.6, 0, { up: 1 }], ['passes', 1.6, 1.4, { show: 0.9 }], ['passes', 1.6, 9.4, { dx: 560 }, 'even'], ['passes', 9.6, 1.4, { show: 0 }], ...FIRES.map((name, i) => [`fires/${name}`, 2.9 + i * 0.62, 0.5, { show: 0 }]), ['world', 4, 6, { night: 0.72 }], ['sky', 10, 2, 'silent'],
  ] },
  // When they got up in the morning, there they all lay dead. And Sennacherib broke camp and went home.
  { verse: '12.19.36', lasts: 14, cues: [
    ['sky', 0, 2, 'dawn'], ['world', 0, 2.4, { night: 0.2 }], ['ramparts', 0, 0.8, { up: 0 }], [`${DEAD.join(' ')} gear gear-2`, 0, 0.8, { up: 1 }], ['fires passes', 0, 0, { up: 0 }], ['world', 4, 1.6, { night: 0 }], ['sky', 4, 1.8, 'morning'], ['king', 4.4, 0, { up: 1, dx: 60, z: 0.74, face: 1 }], ['king', 4.4, 5, { dx: 330, z: 0.9 }, 'even'], ['king', 5, 0, { jumps: 2 }], ['king', 9.4, 0, { up: 0 }],
    [`${DEAD.join(' ')} gear gear-2`, 7.6, 1, { show: 0 }], ['ramparts', 8, 0.5, { up: 1 }], [ALL, 8, 0.5, { up: 1 }], [ALL, 8, 0, { pose: 'looks' }], [ALL, 10, 0, { pose: 'stands' }, 'smooth', 0.16], [ALL, 11, 0, { pose: 'glad' }, 'smooth', 0.12], [ALL, 11, 0, { jumps: 5 }, 'smooth', 0.12], ['sky', 10, 1.8, 'sunrise'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('light/rays').turn = time * 12;
  if (beat === NIGHT) { of('passes/wing-l').turn = 7 * swing(time, 1.7); of('passes/wing-r').turn = -7 * swing(time, 1.7); of('passes').y += 8 * swing(time, 1.7); FIRES.forEach((name, i) => { of(`fires/${name}`).size = 1 + 0.07 * swing(time, 7, i); }); }
  if (beat === LETTER) of('scroll/glow').size = 1 + 0.05 * swing(time, 2);
}
