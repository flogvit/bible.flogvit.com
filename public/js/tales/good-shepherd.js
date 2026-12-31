// The good shepherd, John 10, as he is told at his stop on the walk (docs/claude/vandring.md).
// What goes through it is an opening in a wall, with no door in it. At night he is the door.
import { VOICE, sound } from '../walk-kit.js';

const [CALLS, PASTURE, WOLF, GIVES, ONE] = [0, 1, 2, 3, 4];
/** The flock: where each of them stands inside, and where it goes to eat. */
const FLOCK = { 'sheep-1': [-128, -118, 0.3], 'sheep-2': [-84, -62, 0.42], 'sheep-3': [92, 96, 0.36], 'sheep-4': [140, 128, 0.22], dark: [-30, 40, 0.46], lamb: [34, -20, 0.16] };
const SHEEP = Object.keys(FLOCK);
/** Those who are not of this fold: from which side, and where they stand in the end. */
const OTHERS = { 'more-1': [-1, -150, 0.5], 'more-2': [1, 156, 0.46], 'more-3': [-1, -104, 0.58], 'more-4': [1, 110, 0.6], 'more-5': [1, 60, 0.64] };
const MORE = Object.keys(OTHERS);
const PACK = { 'wolf-1': [112, 0.16, 1.1], 'wolf-2': [160, 0.3, 0.86], 'wolf-3': [-166, 0.26, 0.9] };
const WOLVES = Object.keys(PACK);
const limbsOf = (name) => ['body', 'leg-f', 'leg-b', 'head'].map((limb) => `${name}/${limb}`).join(' ');

export const cast = {
  kve: { behind: true, over: 0 }, 'sheep-1': { is: 'a-sheep', over: 4, shadow: 30 }, 'sheep-2': { like: 'sheep-1', over: 4, shadow: 30 }, 'sheep-3': { like: 'sheep-1', over: 4, shadow: 30 }, 'sheep-4': { like: 'sheep-1', over: 4, shadow: 30 }, dark: { is: 'a-blacksheep', over: 4, shadow: 30 }, lamb: { is: 'a-lambstand', over: 5, shadow: 18 },
  ...Object.fromEntries(MORE.map((name) => [name, { like: 'sheep-1', over: 4, shadow: 30 }])), thief: { is: { calls: 'merchant2.raise', stands: 'merchant2.stand', goes: 'merchant2.walk' }, over: 7, shadow: 30 }, shepherd: { is: { stands: 'jesus.stand', calls: 'jesus.raise', walks: 'jesus.staff+staff', counts: 'jesus.point', sits: 'jesus.sit', guards: 'jesus.guard+staff', opens: 'jesus.raise' }, over: 6, lit: true, sharp: 1.3 }, ...VOICE,
  meadow: { behind: true, over: 1 }, hired: { is: { sits: 'servant2.sit', looks: 'servant2.stand', runs: 'servant2.run' }, over: 7, shadow: 28 }, fire: { is: 'campfire', over: 6, lit: true }, 'wolf-1': { over: 9, sharp: 1.2, lit: 'eye' }, 'wolf-2': { like: 'wolf-1', limbs: true, over: 9, lit: 'eye' }, 'wolf-3': { like: 'wolf-1', limbs: true, over: 9, lit: 'eye' }, staff: { is: 'staff', over: 5, lit: true },
};

export const first = {
  kve: { z: 0.5 }, meadow: { z: 0.4, show: 0 }, ...Object.fromEntries(SHEEP.map((name, i) => [name, { dx: FLOCK[name][0], z: 0.6, face: i % 2 ? -1 : 1 }])), ...Object.fromEntries(MORE.map((name) => [name, { dx: OTHERS[name][0] * 460, z: OTHERS[name][2] + 0.2, face: -OTHERS[name][0], size: 0.94 }])), thief: { dx: -250, z: 0.28, pose: 'goes' }, shepherd: { dx: 250, z: 0.26, face: -1, pose: 'walks' },
  hired: { dx: -108, z: 0.24, pose: 'sits' }, fire: { dx: -64, z: 0.18, size: 0.62 }, ...Object.fromEntries(WOLVES.map((name) => [name, { dx: PACK[name][0] + (PACK[name][0] > 0 ? 190 : -190), z: PACK[name][1], size: PACK[name][2], face: PACK[name][0] > 0 ? -1 : 1 }])), ...Object.fromEntries(WOLVES.flatMap((name) => limbsOf(name).split(' ').map((limb) => [limb, { show: 0 }]))), staff: { dx: 0, y: -2, z: 0.3, turn: 84, show: 0, size: 0.9 }, world: { far: 0 }, sky: { is: 'day' },
};

/** A wolf comes nearer, on soft feet. */
const prowls = (name, at, over, dx) => [[name, at, 0, { up: 1 }], [name, at, over, { dx }, 'even'], [limbsOf(name), at + over * 0.4, over * 0.5, { show: 1 }]];

export const beats = [
  // The sheep know his voice. He calls his own by name and leads them out. But they will never follow a stranger.
  { verse: '43.10.3-5', lasts: 14.4, cues: [
    ['sky', 0, 0.6, 'dawn'], ['kve', 0, 0.4, { up: 1 }], [SHEEP.join(' '), 0.2, 0.4, { up: 1 }, 'pop', 0.06], ['sky', 1, 2, 'morning'], ['thief', 0.6, 0, { up: 1 }], ['thief', 0.6, 1.4, { dx: -58 }, 'even'], ['thief', 2, 0, { pose: 'calls' }], ...SHEEP.map((name, i) => [name, 2.6 + i * 0.1, 0.4, { dx: FLOCK[name][0] + (i % 2 ? 16 : -16), z: 0.68 }]), [SHEEP.join(' '), 2.7, 0, { face: 1 }], ['thief', 4, 0, { pose: 'goes', face: -1 }], ['thief', 4, 1.4, { dx: -260 }, 'even'], ['thief', 5.4, 0, { up: 0 }],
    ['shepherd', 4.2, 0, { up: 1 }], ['shepherd', 4.2, 1.6, { dx: 66 }, 'even'], ['shepherd', 5.8, 0, { pose: 'calls' }], ...SHEEP.flatMap((name, i) => { const at = 6.2 + i * 1.15; const [, , z] = FLOCK[name]; return [...(i % 2 ? [] : sound(at - 0.2, { dx: 52, y: -110, z: 0.26, size: 0.7 })), [name, at + 0.1, 0.12, { y: -14 }, 'out'], [name, at + 0.22, 0.14, { y: 0 }, 'fall'], [name, at + 0.3, 0.5, { dx: 0, z: 0.56 }], [name, at + 0.3, 0, { jumps: 10 }], [name, at + 0.8, 0.8, { dx: 30 + i * 16, z: z - 0.02 }], [name, at + 1.6, 0, { jumps: 0 }]]; }),
  ] },
  // «I am the door. Whoever goes in through me will be saved, and will go in and out and find pasture.»
  { verse: '43.10.9', lasts: 13.4, cues: [
    ['kve', 0, 1.4, { dx: -900 }, 'even'], ['meadow', 0, 0, { up: 1 }], ['meadow', 0.4, 1, { show: 1 }], ['shepherd', 0, 0, { pose: 'walks', face: 1 }], ['shepherd', 0, 1.6, { dx: 12, z: 0.44 }, 'even'], ['shepherd', 1.6, 0, { pose: 'stands' }], [SHEEP.join(' '), 0, 0, { face: 1, jumps: 9 }], ...SHEEP.map((name) => [name, 0, 1.6, { dx: FLOCK[name][1], z: FLOCK[name][2] }, 'even']), [SHEEP.join(' '), 1.6, 0, { jumps: 0 }], ['sheep-3 sheep-4 dark', 2, 0, { face: -1 }], ['lamb', 2.4, 0, { jumps: 6 }], ['lamb', 2.4, 1.4, { dx: 44 }, 'even'], ['lamb', 3.8, 0, { face: -1 }], ['lamb', 3.8, 1.4, { dx: -26 }, 'even'], ['lamb', 5.2, 0, { jumps: 0 }], ['sky', 1, 2, 'noon'], ['air', 1, 1.4, { birds: 0.5, petals: 0.3 }],
    ['sky', 5.6, 2, 'dusk'], ['air', 5.6, 1.4, { birds: 0, petals: 0 }], ['meadow', 6, 1, { show: 0 }], ['kve', 6, 1.6, { dx: 0 }], ['shepherd', 6.4, 0, { pose: 'walks', face: -1 }], ['shepherd', 6.4, 1.4, { dx: 70, z: 0.42 }, 'even'], ['shepherd', 7.8, 0, { pose: 'counts' }], ...SHEEP.flatMap((name, i) => [[name, 7.4 + i * 0.62, 0, { jumps: 10, face: FLOCK[name][1] > 0 ? -1 : 1 }], [name, 7.4 + i * 0.62, 0.6, { dx: 0, z: 0.47 }], [name, 8 + i * 0.62, 0.5, { dx: FLOCK[name][0], z: 0.6 }], [name, 8.6 + i * 0.62, 0, { jumps: 0 }]]),
    ['shepherd', 12, 0, { pose: 'walks' }], ['shepherd', 12, 0.7, { dx: 0, z: 0.46 }], ['shepherd', 12.8, 0, { pose: 'sits' }],
  ] },
  // «The hired man sees the wolf coming, and leaves the sheep and runs away.»
  { verse: '43.10.12', lasts: 13, cues: [
    ['sky', 0, 1.2, 'night'], ['world', 0, 1.2, { night: 0.34 }], ['meadow', 0, 0, { up: 0 }], ['hired fire', 0.4, 0.4, { up: 1 }], ...prowls('wolf-1', 2.6, 3, 112), ...prowls('wolf-2', 3.4, 3, 160), ...prowls('wolf-3', 4.6, 2.6, -190), ['hired', 4.4, 0, { pose: 'looks' }], ['hired', 4.6, 0.12, { y: -9 }, 'out'], ['hired', 4.72, 0.16, { y: 0 }, 'fall'], ['hired', 6, 0, { pose: 'runs', face: -1 }], ['hired', 6, 1.2, { dx: -330 }, 'even'], ['hired', 7.2, 0, { up: 0 }], ['fire', 6.6, 1.6, { size: 0.24, show: 0.5 }],
    [SHEEP.join(' '), 5.6, 0.5, { z: 0.72 }], [SHEEP.join(' '), 5.6, 0, { jumps: 7 }], [SHEEP.join(' '), 6.6, 0, { jumps: 0 }], ['shepherd', 7.6, 0, { pose: 'stands' }], ['shepherd', 8.2, 0, { pose: 'guards', face: 1 }], ['wolf-1', 9, 1.2, { dx: 88 }], ['wolf-3', 9.4, 1.4, { dx: -110 }], ['wolf-2', 9.6, 1.4, { dx: 138 }], ['world', 0, 0, { at: 'shepherd', up: 80 }], ['world', 8.4, 3, { zoom: 1.24 }],
  ] },
  // «I am the good shepherd. The good shepherd gives his life for the sheep.»
  { verse: '43.10.11', lasts: 11, cues: [
    ['shepherd', 0.6, 0, { pose: 'opens' }], ['shepherd', 0.6, 0.6, { z: 0.38 }], ['wolf-1/body', 1.8, 0.4, { turn: 7 }], ['wolf-1', 2.3, 0.42, { dx: 30, y: -76, turn: 14 }, 'out'], ['wolf-3', 2.4, 0.42, { dx: -44, y: -40, turn: -10 }, 'out'], ['wolf-2', 2.5, 0.4, { dx: 70 }], ['sky', 2.3, 0.7, 'void'], ['world', 2.3, 0.5, { night: 0.96 }], ['shepherd', 2.5, 0.5, { show: 0 }], ['fire', 2.4, 0.4, { show: 0 }], [`${WOLVES.map((name) => `${name}/eye`).join(' ')}`, 3.2, 0.5, { show: 0 }], [WOLVES.join(' '), 3.9, 0, { up: 0 }], ['world', 3, 0, { zoom: 1 }],
    ['sky', 5, 1.6, 'silent'], ['world', 5, 1.8, { night: 0.4 }], ['staff', 5, 0, { up: 1 }], ['staff', 5, 1.6, { show: 1 }], ['shepherd fire', 5, 0, { up: 0 }], ...SHEEP.map((name, i) => [name, 5.4 + i * 0.1, 0.8, { z: 0.6 }]),
  ] },
  // «I give my life, in order to take it back. I have other sheep too. There shall be one flock and one shepherd.»
  { verse: '43.10.16-17', lasts: 13, cues: [
    ['sky', 0.2, 1.6, 'dawn'], ['world', 0.2, 1.8, { night: 0 }], ['shepherd', 1.8, 0, { up: 1, dx: 0, z: 0.42, pose: 'stands' }], ['shepherd', 1.8, 1.2, { show: 1 }], ['staff', 2.4, 0.5, { show: 0 }], ['staff', 3, 0, { up: 0 }], ['shepherd', 3.4, 0, { pose: 'calls' }], ...sound(3.6, { dx: -10, y: -120, z: 0.4, size: 0.9 }), ['sky', 4, 2, 'day'], ['shepherd', 4.6, 0.8, { dx: 0, z: 0.3 }], ...SHEEP.flatMap((name, i) => [[name, 4 + i * 0.36, 0, { jumps: 9 }], [name, 4 + i * 0.36, 0.6, { dx: 0, z: 0.52 }], [name, 4.6 + i * 0.36, 0.8, { dx: [-66, -110, 64, 112, -30, 34][i], z: [0.2, 0.34, 0.18, 0.32, 0.4, 0.12][i] }], [name, 5.6 + i * 0.36, 0, { jumps: 0 }]]),
    ...sound(6.6, { dx: -10, y: -120, z: 0.4, size: 1.2 }), [MORE.join(' '), 6.4, 0, { up: 1 }], ...MORE.map((name, i) => [name, 7 + i * 0.3, 2.6, { dx: OTHERS[name][1], z: 0.2 + (i % 3) * 0.13, size: 1 }, 'even']), [MORE.join(' '), 7, 0, { jumps: 14 }, 'smooth', 0.3], [MORE.join(' '), 9.6, 0, { jumps: 0 }, 'smooth', 0.3], ['shepherd', 8.4, 0, { pose: 'opens' }], ['shepherd', 11, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === PASTURE) for (const [i, name] of SHEEP.entries()) of(name).turn += 2 * swing(time, 1.5, i);
  if (beat === WOLF || beat === GIVES) {
    of('fire').size *= 1 + 0.05 * swing(time, 7);
    for (const [i, name] of WOLVES.entries()) { of(`${name}/leg-f`).turn += 16 * swing(time, 5, i); of(`${name}/leg-b`).turn -= 16 * swing(time, 5, i); of(`${name}/head`).turn += 4 * swing(time, 1.7, i); of(name).y += 2 * swing(time, 5, i); }
  }
  if (beat === CALLS || beat === ONE) of('shepherd').turn += 0.6 * swing(time, 1.2);
}
