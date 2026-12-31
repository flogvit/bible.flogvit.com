// David and Jonathan, 1 Samuel 18,1–4, as it is told at its stop on the walk (docs/claude/vandring.md).
// The king's son takes off all that says he will be king, and gives it to the shepherd.

const [BOND, GIFTS] = [0, 1];
/** What goes over, in the order the text has it: when, and where on David it lands. */
const GIVEN = [['robe', 1, -86, 1], ['armor', 3, -52, 0.62], ['sword', 4.2, -30, 0.5], ['bow', 5.4, -40, 0.9], ['belt', 6.6, -58, 0.8]];

export const cast = {
  jonathan: { is: { prince: 'jonatan.stand', takes: 'jonatan.heart', gives: 'jonatan.give:curls,bare', stands: 'jonatan.stand:curls,bare', reaches: 'jonatan.reach:curls,bare' }, over: 5, shadow: 34 }, david: { is: { stands: 'david.stand:curls,bare', feels: 'david.heart:curls,bare', takes: 'david.reach:curls,bare', dressed: 'david.stand:curls,red/green,royal', reaches: 'david.reach:curls,red/green' }, over: 5, shadow: 32 },
  bond: { over: 9, lit: 'left right knot' }, robe: { over: 8 }, armor: { is: 'armor', over: 8 }, sword: { is: 'sword', over: 8 }, bow: { is: 'bow', over: 8 }, belt: { is: 'belt', over: 8 }, light: { is: 'fall/light', over: 2, sharp: 0.7 },
  'tent-1': { is: 'tent', behind: true, over: 1 }, 'tent-2': { like: 'tent-1', behind: true, over: 1 }, 'tent-3': { like: 'tent-1', behind: true, over: 1 },
};

export const first = {
  jonathan: { dx: -230, z: 0.26, pose: 'prince' }, david: { dx: 230, z: 0.26, size: 0.94, face: -1 }, bond: { dx: 0, y: -84, z: 0.2, show: 0 }, 'bond/left': { wide: 0.1 }, 'bond/right': { wide: 0.1 }, 'bond/knot': { size: 0.1, show: 0 },
  ...Object.fromEntries(GIVEN.map(([name, , , size]) => [name, { dx: -74, y: -40, z: 0.18, size, show: 0 }])), light: { dx: 0, y: -520, z: 0.4, size: 0.5, show: 0 }, 'tent-1': { dx: -130, z: 0.8, size: 1 }, 'tent-2': { dx: 40, z: 0.94, size: 0.9 }, 'tent-3': { dx: 190, z: 0.76, size: 1.05 }, world: { far: 0 }, sky: { is: 'evening' },
};

export const beats = [
  // The soul of Jonathan was bound to the soul of David.
  { verse: '9.18.1', lasts: 7.6, cues: [
    ['tent-1 tent-2 tent-3', 0, 0.5, { up: 1 }, 'pop', 0.08], ['jonathan david', 0.2, 0, { up: 1 }], ['jonathan', 0.2, 1.6, { dx: -76 }, 'even'], ['david', 0.2, 1.6, { dx: 76 }, 'even'], ['jonathan david', 0.2, 0, { jumps: 4 }], ['jonathan david', 1.8, 0, { jumps: 0 }], ['david', 2.4, 0, { pose: 'feels' }], ['bond', 2.6, 0, { up: 1, show: 1 }], ['bond/left bond/right', 2.6, 1.4, { wide: 1 }, 'out'], ['bond/knot', 3.9, 0, { show: 1 }], ['bond/knot', 3.9, 0.5, { size: 1 }, 'pop'], ['light', 3.8, 0, { up: 1 }], ['light', 3.8, 1.6, { show: 0.9, y: -420 }], ['sky', 3.8, 1.8, 'sunrise'], ['bond', 6.2, 0.9, { show: 0 }], ['david', 6.6, 0, { pose: 'stands' }],
  ] },
  // He took off the robe he was wearing and gave it to David, with his armour, his sword, his bow and his belt.
  { verse: '9.18.4', lasts: 11.4, cues: [
    ['jonathan', 0.4, 0, { pose: 'takes' }], ['jonathan', 1, 0, { pose: 'gives' }], ...GIVEN.flatMap(([name, at, y]) => [[name, at, 0, { up: 1, show: 1 }], [name, at, 0.6, { y: y - 70 }, 'out'], [name, at, 1.1, { dx: 74 }, 'even'], [name, at + 0.6, 0.5, { y }, 'fall'], [name, at + 1.1, 0.25, { show: 0 }], ['david', at + 1.1, 0.08, { wide: 1.06 }], ['david', at + 1.18, 0.2, { wide: 1 }]]), ...['armor', 'sword', 'bow', 'belt'].map((name) => ['jonathan', { armor: 2.9, sword: 4.1, bow: 5.3, belt: 6.5 }[name], 0, { pose: 'gives' }]), ['jonathan', 2.2, 0, { pose: 'stands' }], ['jonathan', 3.6, 0, { pose: 'stands' }], ['jonathan', 4.8, 0, { pose: 'stands' }], ['jonathan', 6, 0, { pose: 'stands' }], ['jonathan', 7.2, 0, { pose: 'stands' }],
    ['david', 2, 0, { pose: 'dressed' }], ['jonathan david', 8, 0.8, { z: 0.24 }], ['jonathan', 8, 0.8, { dx: -52 }], ['david', 8, 0.8, { dx: 52 }], ['jonathan david', 8.8, 0, { pose: 'reaches' }], ['bond', 9, 0, { size: 0.7 }], ['bond', 9, 0.6, { show: 1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('light/rays').turn = time * 12;
  if (beat === BOND || beat === GIFTS) { of('bond/knot').size *= 1 + 0.07 * swing(time, 3.4); of('bond/left').turn = 1.6 * swing(time, 2.1); of('bond/right').turn = -1.6 * swing(time, 2.1); }
  if (beat === GIFTS && since < 8) for (const [name, at] of GIVEN) of(name).turn = 360 * Math.min(1, Math.max(0, (since - at) / 1.1)) * (name === 'robe' ? 0 : 1);
}
