// The night of the passover, Exodus 12, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a door. It is marked, it is shut, something passes by outside, and in the
// morning it opens.

import { goes, thump } from '../walk-kit.js';

const [LAMB, MEAL, NIGHT, KING, OUT] = [0, 1, 2, 3, 4];
/** Those who eat standing, and go in the morning: [name, to the side, how far away]. */
const FAMILY = [['father', -52, 0.26], ['mother', 54, 0.26], ['boy', 4, 0.22], ['grandpa', -108, 0.3], ['girl', 104, 0.3]];
const family = FAMILY.map(([name]) => name).join(' ');
/** The others who come out of their houses: [look, pose, to the side, how far away]. */
const REST = [['man5', 'staff+staff', -150, 0.5], ['woman3', 'hold+baby', 150, 0.5], ['young3', 'carry+sack', -200, 0.4], ['woman6', 'headload+basket', 204, 0.42], ['old2', 'staff+staff', -96, 0.56], ['man7', 'carry+sack', 96, 0.58], ['child4', 'childrun', 132, 0.3], ['shepherd2', 'staff+crook', -256, 0.36], ['woman2', 'walk', 262, 0.36]];
const rest = REST.map((_, i) => `rest-${i + 1}`).join(' ');

export const cast = {
  desert: { is: 'burning-bush/desert', behind: true, over: -10, sharp: 0.6 }, house: { behind: true, lit: 'inside m-l m-r m-t', sharp: 0.8, over: 0 }, room: { behind: true, sharp: 0.6, over: 0, travels: 40 }, meal: { over: 2 }, 'shade-1': { over: 12, lit: true, sharp: 0.4 }, 'home-1': { behind: true, lit: 'lit', over: 1 }, 'home-2': { like: 'home-1', behind: true, lit: 'lit', limbs: true, over: 1 },
  father: { is: { leads: 'man2.reach', paints: 'man2.strike+hyssop', bowl: 'man2.hold+bowl', eats: 'man2.staff+staff', holds: 'man2.reach', walks: 'man2.staff+staff', stands: 'man2.stand' }, over: 6, shadow: 30 }, mother: { is: { eats: 'woman4.hold+bread', fears: 'woman4.heart', walks: 'woman4.carry+bundle' }, over: 6, shadow: 30 },
  boy: { is: { holds: 'child2.childhold+lamb', alone: 'child2.child', reaches: 'child2.childup', eats: 'child2.childhold+bread', runs: 'child2.childrun' }, over: 8, shadow: 22 }, grandpa: { is: { eats: 'old3.staff+staff', walks: 'old3.staff+staff', prays: 'old3.heart' }, over: 5, shadow: 30 }, girl: { is: { eats: 'girl.hold+bread', walks: 'girl.carry+bundle', fears: 'girl.heart' }, over: 5, shadow: 26 },
  lamb: { is: 'lamb', over: 7, shadow: 26 }, palace: { is: 'plague-2-frogs/palace', behind: true, over: -20 }, throne: { is: 'plague-2-frogs/throne', over: 1 }, pharaoh: { is: { sits: 'farao-exodus.sitsad', points: 'farao-exodus.point', weeps: 'farao-exodus.weep' }, over: 4, shadow: 30 }, son: { is: 'egyptian2.sleep', limbs: false, over: 5 },
  moses: { is: 'moses.staff+staff', limbs: false, over: 5, shadow: 30 }, aaron: { is: 'aron.stand', limbs: false, over: 4, shadow: 30 }, many: { is: 'pentecost/many', behind: true, over: 0, sharp: 0.8 }, ...Object.fromEntries(REST.map(([look, pose], i) => [`rest-${i + 1}`, { is: `${look}.${pose}`, over: 4 + (i % 2), shadow: 28 }])),
};

export const first = {
  desert: { z: 0.9, wide: 1.14 }, house: { z: 0.56 }, 'house/m-l': { show: 0, size: 0.1 }, 'house/m-r': { show: 0, size: 0.1 }, 'house/m-t': { show: 0, wide: 0.05 }, 'house/leaf': { wide: 0.1 }, room: { z: 0.5 }, 'room/gap': { show: 0 }, meal: { z: 0.2, dx: 0 }, 'shade-1': { dx: 420, z: 0.4, size: 0.9, show: 0 }, 'home-1': { dx: 226, z: 0.54, size: 0.9 }, 'home-2': { dx: -226, z: 0.54, size: 0.9, face: -1 },
  father: { dx: -120, z: 0.3, pose: 'stands' }, mother: { dx: 54, z: 0.26, face: -1, pose: 'eats' }, boy: { dx: 26, z: 0.22, size: 1.05, pose: 'holds' }, grandpa: { dx: -108, z: 0.3, pose: 'eats' }, girl: { dx: 104, z: 0.3, face: -1, pose: 'eats' }, lamb: { dx: 50, z: 0.21, size: 0.8, face: -1 },
  palace: { z: 0.37 }, throne: { dx: 60, z: 0.34 }, pharaoh: { dx: 20, z: 0.24, pose: 'weeps' }, son: { dx: 0, y: 0, z: 0.2, size: 0.8 }, moses: { dx: -112, z: 0.3 }, aaron: { dx: -152, z: 0.36 }, many: { z: 1.1, wide: 1.16, show: 0 }, 'many/fire-1': { show: 0 }, 'many/fire-2': { show: 0 }, 'many/fire-3': { show: 0 }, ...Object.fromEntries(REST.map(([, , dx, z], i) => [`rest-${i + 1}`, { dx, z, face: dx > 0 ? -1 : 1 }])), world: { far: 0 }, sky: { is: 'gold' },
};

export const beats = [
  // Each man took a lamb for his house. They kept it for four days. Then some of the blood was put on the door.
  { verse: '2.12.7', lasts: 13.4, cues: [
    ['desert house', 0, 0.4, { up: 1 }], ['boy', 0.3, 0.4, { up: 1 }, 'pop'], ['boy', 0.8, 2, { sways: 7 }], ['sky', 1, 0.7, 'night'], ['sky', 1.9, 0.7, 'day'], ['sky', 2.8, 1.4, 'red'], ['boy', 3, 0, { pose: 'alone', sways: 0 }], ['lamb', 3, 0, { up: 1 }], ['lamb', 3.2, 0, { jumps: 4 }], ['lamb', 4.2, 0, { jumps: 0 }],
    // The boy has grown fond of it.
    ['father', 3.4, 0, { up: 1 }], ['father', 3.4, 1.2, { dx: -30 }], ['father', 4.6, 0, { pose: 'leads' }], ['boy', 4.8, 0, { pose: 'holds' }], ['lamb', 4.8, 0, { show: 0 }], ['boy', 6, 0, { pose: 'alone' }], ['lamb', 6, 0, { show: 1, dx: 6, face: -1 }], ['father', 6.2, 0, { pose: 'leads', face: -1 }], ['father lamb', 6.4, 1.6, { dx: -360 }, 'even'], ['father lamb', 7.6, 0.4, { show: 0 }], ['boy', 6.8, 0, { pose: 'reaches', face: -1 }], ['world', 6.6, 2, { night: 0.2 }],
    ['father', 8.4, 0, { dx: -130, z: 0.42, pose: 'bowl', face: 1 }], ['father', 8.4, 0.3, { show: 1 }], ['father', 8.4, 0.7, { dx: -96 }], ['boy', 8.6, 0, { pose: 'alone', face: 1 }], ['boy', 8.6, 0.8, { dx: 72 }], ['father', 9.2, 0, { pose: 'paints' }], ['house/m-l', 9.4, 0, { show: 1 }], ['house/m-l', 9.4, 0.6, { size: 1 }], ['father', 10.1, 0.5, { dx: -52 }], ['house/m-t', 10.4, 0, { show: 1 }], ['house/m-t', 10.4, 0.8, { wide: 1 }], ['father', 11, 0.7, { dx: 96 }], ['father', 11.7, 0, { face: -1 }], ['house/m-r', 11.8, 0, { show: 1 }], ['house/m-r', 11.8, 0.6, { size: 1 }],
  ] },
  // «You shall eat it with your belt on, your sandals on your feet, and your staff in your hand.»
  { verse: '2.12.11', lasts: 7.6, cues: [
    ['house desert', 0, 0.4, { up: 0 }], ['room', 0, 0.4, { up: 1 }], ['father', 0.1, 0, { pose: 'eats', dx: -52, z: 0.26, face: 1 }], ['boy', 0.1, 0, { pose: 'eats', dx: 4, z: 0.22 }], ['meal', 0.3, 0.4, { up: 1 }, 'pop'], ['mother grandpa girl', 0.2, 0.4, { up: 1 }, 'pop', 0.08], ['world', 0.4, 1.2, { night: 0.2 }], ['sky', 0.2, 1, 'night'], [family, 1.2, 0, { jumps: 1.6 }], [family, 5.4, 0.2, { jumps: 0 }], ['mother', 5.8, 0, { pose: 'fears', face: 1 }], ['girl', 6, 0, { pose: 'fears' }], ['father', 6.2, 0, { face: 1 }],
  ] },
  // «When I see the blood, I will pass over you.»
  { verse: '2.12.13', lasts: 14, cues: [
    [`room meal ${family}`, 0, 0.4, { up: 0 }], ['house desert', 0, 0.4, { up: 1 }], ['house/leaf', 0, 0, { wide: 1 }], ['home-1 home-2', 0.1, 0.4, { up: 1 }], ['world', 0, 0.8, { night: 0.5 }], ['shade-1', 1, 0, { up: 1 }], ['shade-1', 1, 0.8, { show: 1 }], ['shade-1', 1, 1.8, { dx: 210 }], ['home-1/lit', 2.9, 0.5, { show: 0 }], ...thump(2.9, 3), ['shade-1', 3.6, 1.8, { dx: 34 }], ['shade-1', 5.6, 0.7, { size: 1.05, y: -10 }],
    // Inside they hear it stop.
    ['room', 6.6, 0.3, { up: 1 }], ['house home-1 home-2 shade-1 desert', 6.6, 0.3, { up: 0 }], ['room/gap', 6.6, 0, { show: 1 }], ['room/gap', 6.8, 0.7, { size: 1.5 }], ['father', 6.6, 0, { up: 1, pose: 'holds', dx: -30, z: 0.24 }], ['boy', 6.6, 0, { up: 1, pose: 'alone', dx: 2 }], ['mother grandpa girl', 6.6, 0, { up: 1 }], ['grandpa', 6.6, 0, { pose: 'prays' }], ['world', 6.6, 0.8, { night: 0.62 }], ['room/gap', 9, 0.9, { show: 0 }], ['world', 9.2, 0.8, { night: 0.4 }],
    // And then it goes on.
    [`room ${family}`, 10.2, 0.3, { up: 0 }], ['house home-1 home-2 shade-1 desert', 10.2, 0.3, { up: 1 }], ['shade-1', 10.2, 0, { size: 0.9, y: 0 }], ['shade-1', 10.4, 1.4, { dx: -206 }], ['home-2/lit', 11.9, 0.5, { show: 0 }], ...thump(11.9, 3), ['shade-1', 12.4, 1.5, { dx: -460 }], ['shade-1', 13, 0.8, { show: 0 }],
  ] },
  // There was a great cry in Egypt. Pharaoh called for Moses in the night: «Go!»
  { verse: '2.12.31', lasts: 8.4, cues: [
    ['house home-1 home-2 shade-1 desert', 0, 0.4, { up: 0 }], ['palace throne', 0, 0.4, { up: 1 }], ['son pharaoh', 0.2, 0.3, { up: 1 }], ['world', 0, 0.8, { night: 0.46 }], ['pharaoh', 0.6, 2.6, { sways: 4 }], ['moses aaron', 2.6, 0.4, { up: 1 }], ['pharaoh', 3.8, 0, { sways: 0, face: -1 }], ['pharaoh', 4.4, 0, { pose: 'points' }], ...thump(4.5, 3), ['moses aaron', 5.4, 0, { face: -1 }], ['moses aaron', 5.6, 1.6, { dx: -360 }, 'even'], ['moses aaron', 6.8, 0.4, { show: 0 }], ['pharaoh', 6.6, 0, { pose: 'weeps', face: 1 }],
  ] },
  // That very day all the people went out of Egypt.
  { verse: '2.12.41', lasts: 9.6, cues: [
    ['palace throne son pharaoh moses aaron', 0, 0.4, { up: 0 }], ['house desert', 0, 0.4, { up: 1 }], ['world', 0, 1.6, { night: 0 }], ['sky', 0.1, 1.8, 'sunrise'], ['house/leaf', 1, 0.5, { wide: 0.1 }], ['father', 1.5, 0, { up: 1, pose: 'walks', dx: 0, z: 0.54, size: 0.7, face: -1 }], ['mother', 2, 0, { up: 1, pose: 'walks', dx: 0, z: 0.54, size: 0.7 }], ['boy', 2.4, 0, { up: 1, pose: 'runs', dx: 0, z: 0.54, size: 0.7 }], ['grandpa', 2.9, 0, { up: 1, pose: 'walks', dx: 0, z: 0.54, size: 0.7 }], ['girl', 3.3, 0, { up: 1, pose: 'walks', dx: 0, z: 0.54, size: 0.7 }],
    ...FAMILY.map(([name, dx, z], i) => [name, 1.5 + i * 0.45, 2, { dx, z: z - 0.05, size: 1 }, 'even']), [rest, 3.4, 0.4, { up: 1 }, 'pop', 0.12], ['many', 4.6, 0, { up: 1 }], ['many', 4.6, 1.2, { show: 1 }], [`${family} ${rest}`, 5.6, 0, { jumps: 2.2 }], ['house', 5.4, 0.8, { up: 0 }], ['boy', 6, 0, { pose: 'reaches' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('shade-1').wide = 1 + 0.08 * swing(time, 1.3); of('shade-1').turn = 2.4 * swing(time, 0.9);
  if (beat === NIGHT) for (const n of [1, 2]) of(`home-${n}/lit`).show *= 0.93 + 0.07 * swing(time, 6, n);
  if (beat === NIGHT && since > 6.8 && since < 9) for (const name of ['father', 'boy', 'mother', 'girl', 'grandpa']) of(name).dx += 0.7 * swing(time, 26, name.length);
}
