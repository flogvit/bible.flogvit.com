// The Lamentations, as they are told at their stop on the walk (docs/claude/vandring.md).
// What goes through it is the city that sits alone. Those who were there go by as light. Then something grows between the stones.

const [ALONE, MORNING] = [0, 1];
/** Those who used to be there: who, from which side, when, and how long it takes them to go by. */
const WERE = { 'was-1': ['child3.childrun', -1, 2.2, 3.4], 'was-2': ['girl.childrun', -1, 2.7, 3.4], 'was-3': ['woman3.headload+jar', 1, 3.2, 5.4], 'was-4': ['merchant.carry+sack', -1, 4.4, 5.2], 'was-5': ['old.staff+staff', 1, 5.2, 5.6], 'was-6': ['bride.walk', -1, 6.4, 4.8], 'was-7': ['groom.walk', -1, 6.4, 4.8] };
const NAMES = Object.keys(WERE);
const LIGHT = ['#7f97bf', '#93abd0', '#aac0e0', '#c3d5ee', '#dfeafa'];

export const cast = {
  wreck: { is: 'jerusalem-falls/wreck', behind: true, over: 0 }, she: { is: { weeps: 'mourner.weep', sits: 'mourner.sitsad', lifts: 'mourner.sit', opens: 'mourner.sitraise' }, over: 6, shadow: 40, lit: true },
  ...Object.fromEntries(NAMES.map((name) => [`${name}-man`, { is: WERE[name][0] }])), ...Object.fromEntries(NAMES.map((name) => [name, { like: `${name}-man`, tones: LIGHT, over: 3, lit: true }])),
  shoot: { over: 8, sharp: 1.4 }, dew: { over: 7, lit: true, sharp: 1.4 },
};

export const first = {
  wreck: { z: 0.62, size: 1.1 }, she: { dx: -26, z: 0.26, pose: 'sits' }, ...Object.fromEntries(NAMES.map((name) => [`${name}-man`, { show: 0 }])), ...Object.fromEntries(NAMES.map((name, i) => [name, { dx: WERE[name][1] * 420, z: 0.4 + (i % 3) * 0.05, face: -WERE[name][1], show: 0, size: name === 'was-1' || name === 'was-2' ? 0.95 : 1 }])),
  shoot: { dx: 52, z: 0.16, size: 1.1 }, 'shoot/s1': { size: 0 }, 'shoot/s2': { size: 0 }, 'shoot/s3': { size: 0 }, dew: { z: 0.14, show: 0 }, world: { far: 0 }, sky: { is: 'night' },
};

export const beats = [
  // How she sits alone, the city that was full of people.
  { verse: '25.1.1', lasts: 12.6, cues: [
    ['wreck', 0, 0.4, { up: 1 }], ['she', 0.2, 0.6, { up: 1 }], ['world', 0, 0, { night: 0.1 }], ['shoot', 0, 0, { up: 1 }], ['dew', 0, 0, { up: 1 }], ['air', 0, 1, { manna: 0.35 }],
    ...NAMES.flatMap((name) => { const [, side, at, over] = WERE[name]; const near = name === 'was-7' ? 46 : 0; return [[name, at, 0, { up: 1 }], [name, at, 0.8, { show: 0.8 }], [name, at, over, { dx: -side * 210 - near }, 'even'], [name, at + over - 1.2, 1.2, { show: 0 }], [name, at + over, 0, { up: 0 }]]; }),
    ['was-1 was-2 was-3 was-4 was-5 was-6 was-7', 0, 0, { steps: 1 }], ['she', 5, 0, { pose: 'weeps' }], ['she', 11, 0, { pose: 'sits' }],
  ] },
  // His mercies are new every morning.
  { verse: '25.3.23', lasts: 15, cues: [
    ['air', 0, 1.4, { manna: 0 }], ['sky', 0.4, 1.4, 'dawn'], ['world', 0.4, 1.8, { night: 0 }], ['dew', 1.4, 1, { show: 1 }], ['shoot/s1', 2, 1.2, { size: 1 }, 'out'], ['sky', 3.4, 0.8, 'night'], ['world', 3.4, 0.8, { night: 0.1 }], ['dew', 3.4, 0.8, { show: 0 }], ['sky', 5, 1, 'dawn'], ['world', 5, 1, { night: 0 }], ['dew', 5.6, 0.8, { show: 1 }], ['shoot/s2', 5.8, 1.2, { size: 1 }, 'out'], ['she', 6.4, 0, { pose: 'lifts' }], ['sky', 7.4, 0.8, 'night'], ['world', 7.4, 0.8, { night: 0.1 }], ['dew', 7.4, 0.8, { show: 0 }], ['sky', 9, 1.2, 'sunrise'], ['world', 9, 1.2, { night: 0 }], ['dew', 9.6, 0.8, { show: 1 }], ['shoot/s3', 9.8, 1.4, { size: 1 }, 'out'], ['she', 11.2, 0, { pose: 'opens' }], ['air', 11, 1.6, { birds: 0.6 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === ALONE) of('she').y += 1.4 * swing(time, 1.3);
  if (beat === MORNING) for (const [i, name] of ['s1', 's2', 's3'].entries()) of(`shoot/${name}`).turn = (1.4 + i) * swing(time, 1.2, i * 0.4);
}
