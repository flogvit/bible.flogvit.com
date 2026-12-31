// The mountain of the law, Exodus 19–31, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is the sound of a horn that grows and grows. Everyone draws back from it, and one
// man walks towards it.

import { sound, thump, VOICE } from '../walk-kit.js';

const [HORN, FIRE] = [0, 1];
const FOLK = [['man5', -44, 0.2], ['woman3', 34, 0.19], ['man7', 88, 0.24], ['woman6', -96, 0.24], ['old2', 132, 0.3], ['young2', -140, 0.3], ['man3', -8, 0.3], ['girl', 62, 0.32], ['man6', -190, 0.24], ['woman5', 184, 0.24]];
const folk = FOLK.map((_, i) => `one-${i + 1}`).join(' ');
const LINES = Array.from({ length: 10 }, (_, i) => `tables/l${i + 1}`);

export const cast = {
  ...VOICE, desert: { is: 'burning-bush/desert', behind: true, over: -1, sharp: 0.7 }, horeb: { is: 'burning-bush/horeb', behind: true, over: 0, sharp: 0.7 }, crown: { over: 1, lit: 'fire bolt-a bolt-b', sharp: 0.7 }, smoke: { over: 0, sharp: 0.5 }, many: { is: 'pentecost/many', over: 1, sharp: 0.8 },
  ...Object.fromEntries(FOLK.map(([look], i) => [`one-${i + 1}`, { is: { looks: `${look}.back`, shakes: `${look}.weep`, falls: `${look}.kneelsad` }, over: 5, shadow: 28 }])), moses: { is: { stands: 'moses.back', climbs: 'moses.staff+staff', kneels: 'moses.kneel', takes: 'moses.hold+tablets', walks: 'moses.carry+tablets' }, over: 6, shadow: 30 },
  dark: { is: 'day-1/dark', over: 20, lit: true, sharp: 0.2, travels: 120 }, tables: { over: 60, lit: true }, light: { is: 'fall/light', over: 58, lit: true, sharp: 0.7 }, 'small-1': { is: 'moses.backraise', limbs: false, over: 3 },
};

export const first = {
  desert: { z: 0.9, wide: 1.14 }, horeb: { dx: 20, z: 1.24, size: 1.7 }, crown: { dx: 0, y: -640, z: 1.2, size: 1, show: 0 }, 'crown/fire': { show: 0, size: 0.4 }, 'crown/bolt-a': { show: 0 }, 'crown/bolt-b': { show: 0 }, smoke: { dx: 10, y: -520, z: 1.22, size: 1, show: 0 }, many: { z: 0.74, wide: 1.16 }, 'many/fire-1': { show: 0 }, 'many/fire-2': { show: 0 }, 'many/fire-3': { show: 0 }, ...Object.fromEntries(FOLK.map(([, dx, z], i) => [`one-${i + 1}`, { dx, z, pose: 'looks', face: i % 2 ? -1 : 1 }])),
  moses: { dx: 14, z: 0.5, pose: 'stands' }, dark: { z: 0.1, y: 200, show: 0 }, tables: { dx: 0, y: -150, z: 0.2, size: 0.92, show: 0 }, ...Object.fromEntries(LINES.map((name) => [name, { show: 0 }])), light: { dx: 0, y: -430, z: 0.22, size: 0.4, show: 0 }, 'small-1': { dx: 12, z: 0.9, size: 0.8 }, voice: { dx: 20, y: -200, z: 0.6, face: 1 }, world: { far: 0 }, sky: { is: 'morning' },
};

const flash = (name, at) => [[`crown/${name}`, at, 0, { show: 1 }], [`crown/${name}`, at + 0.12, 0.3, { show: 0 }]];

export const beats = [
  // Thunder and lightning, and a thick cloud on the mountain, and a very loud blast of the horn.
  { verse: '2.19.16', lasts: 9.6, cues: [
    ['desert horeb', 0, 0.5, { up: 1 }], ['many', 0.2, 0.4, { up: 1 }], [folk, 0.3, 0.4, { up: 1 }, 'pop', 0.04], ['moses', 0.4, 0.4, { up: 1 }], ['crown', 1.4, 0, { up: 1 }], ['crown', 1.4, 1.8, { show: 1, y: -560 }], ['sky', 1.6, 1.8, 'storm'], ['world', 1.8, 1.4, { night: 0.18 }], ...flash('bolt-a', 3.4), ...thump(3.6, 3), ...flash('bolt-b', 4.8), ...thump(5, 4),
    // The horn, and then the horn louder.
    ...sound(5.6, { dx: 10, y: -250, z: 1.1, face: 1 }), ...sound(6.7, { dx: 10, y: -250, z: 0.9, face: -1 }), ...sound(7.8, { dx: 10, y: -250, z: 0.6, face: 1 }), [folk, 5.4, 0, { pose: 'shakes' }],
  ] },
  // The Lord came down on it in fire. Its smoke went up like the smoke of a furnace, and the whole mountain shook.
  { verse: '2.19.18', lasts: 9.4, cues: [
    ['crown/fire', 0.2, 0, { show: 1 }], ['crown/fire', 0.2, 1.2, { size: 1.5 }, 'out'], ['sky', 0.2, 1.4, 'red'], ['world', 0.4, 0.4, { shake: 5 }], ['world', 5, 1.6, { shake: 1.5 }], ['world', 0.2, 1, { night: 0.34 }], ['smoke', 0.8, 0, { up: 1 }], ['smoke', 0.8, 2.4, { show: 0.9, y: -620 }], ...flash('bolt-a', 1.6), ...flash('bolt-b', 2.6), ...flash('bolt-a', 4), ...sound(1.4, { dx: 10, y: -230, z: 0.5, face: -1 }), ...sound(2.8, { dx: 10, y: -200, z: 0.3, face: 1 }),
    [folk, 1, 0, { pose: 'falls' }], ...FOLK.map(([, dx, z], i) => [`one-${i + 1}`, 1.4, 1.2, { dx: dx * 1.35, z: Math.max(0.12, z - 0.1) }]), ['many', 1.4, 1.2, { z: 0.6 }],
    ['moses', 4.2, 0, { pose: 'climbs' }], ['moses', 4.2, 2.4, { dx: 20, z: 0.9, size: 0.84 }, 'even'], ['moses', 6.6, 0.1, { show: 0 }], ['small-1', 6.6, 0, { up: 1 }], ['small-1', 6.6, 2.7, { y: -170, dx: 24, z: 1.2, size: 0.7 }, 'even'],
  ] },
  // The people stood far off. But Moses went near to the thick darkness where God was.
  { verse: '2.20.21', lasts: 5.4, cues: [
    ['world', 0, 0, { at: 'horeb', up: 330 }], ['world', 0.1, 3.4, { zoom: 1.3 }], ['small-1', 0, 2.6, { y: -470, dx: 6, size: 0.4 }, 'even'], ['world', 0, 1, { shake: 0 }], ['small-1', 2.4, 0.5, { show: 0 }], ['dark', 2.6, 0, { up: 1 }], ['dark', 2.6, 1.8, { show: 1 }],
  ] },
  // He gave him the two tables of the testimony, written with the finger of God.
  { verse: '2.31.18', lasts: 13, cues: [
    [`horeb crown smoke many desert ${folk} small-1`, 0, 0, { up: 0 }], ['light', 0.3, 0, { up: 1 }], ['light', 0.3, 1.2, { show: 1, size: 0.7 }, 'out'], ['tables', 1, 0, { up: 1 }], ['tables', 1, 1.2, { show: 1 }], [LINES.join(' '), 2.4, 0.4, { show: 1 }, 'smooth', 0.46], ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((i) => [['light', 2.3 + i * 0.46, 0.4, { dx: i < 5 ? -66 : 78, y: -430 + (i % 5) * 26 }]]), ['light', 7.4, 1, { dx: 0, y: -500, size: 0.9 }],
    // He takes them down with him.
    ['tables', 8.6, 1.2, { size: 0.3, y: -92, z: 0.26 }], ['moses', 8.8, 0, { pose: 'kneels', dx: 0, z: 0.28, size: 1, face: 1 }], ['dark', 9.4, 1.6, { show: 0 }], ['desert horeb', 9.2, 0, { up: 1 }], ['world', 0.6, 0, { zoom: 1, night: 0.1 }], ['sky', 7.6, 1.6, 'gold'], ['moses', 9.4, 0.5, { show: 1 }], ['tables', 10, 0.2, { show: 0 }], ['moses', 10, 0, { pose: 'takes' }], ['light', 10, 1.6, { show: 0.4 }], ['moses', 11.4, 0, { pose: 'walks' }], ['moses', 11.4, 1.6, { dx: 60, z: 0.18 }, 'even'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('crown/fire').size *= 1 + 0.06 * swing(time, 6.2);
  of('crown').dx = 6 * swing(time, 0.7);
  of('smoke').wide = 1 + 0.08 * swing(time, 1.1);
  of('light').size *= 1 + 0.05 * swing(time, 2.4); of('light/rays').turn = time * 12;
  if (beat === HORN || beat === FIRE) FOLK.forEach((_, i) => { of(`one-${i + 1}`).dx += (beat === FIRE ? 1 : 0.5) * swing(time, 24, i); });
}
