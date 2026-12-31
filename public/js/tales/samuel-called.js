// Samuel hears his name, 1 Samuel 3, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a lamp that is not yet out. By its light a boy runs to an old man three times, and
// the fourth time he stays where he is.

import { sound, thump, VOICE } from '../walk-kit.js';

const BOY = 'linen/brown';

export const cast = {
  ...VOICE, nave: { behind: true, lit: 'day', over: -20, sharp: 0.7, travels: 60 }, ark: { is: 'arkcovenant', behind: true, over: 0 }, 'lamp-1': { over: 3, lit: 'glow flame' }, 'mat-1': { over: 2 }, 'mat-2': { like: 'mat-1', over: 2 }, light: { is: 'fall/light', over: 6, lit: true, sharp: 0.7 },
  boy: { is: { sleeps: `young2.sleep:${BOY}`, sits: `child2.child:${BOY}`, runs: `child2.childrun:${BOY}`, here: `child2.childup:${BOY}`, listens: `child2.childhold:${BOY}` }, over: 8, shadow: 26 }, eli: { is: { sleeps: 'old2.sleep', sits: 'eli.sit', points: 'eli.sittalk', sees: 'eli.sitraise' }, over: 7, shadow: 36 }, grown: { is: { stands: `young2.back:${BOY}` }, over: 6, shadow: 28 },
};

export const first = {
  nave: { dx: 0, z: 0.62 }, 'nave/day': { show: 1 }, 'nave/door-l': { wide: 1 }, 'nave/door-r': { wide: 1 }, ark: { dx: -118, z: 0.56, size: 0.8 }, 'lamp-1': { dx: -62, z: 0.44, size: 0.9 }, 'mat-1': { dx: -76, z: 0.21, size: 0.8 }, 'mat-2': { dx: 100, z: 0.24 }, light: { dx: -40, y: -560, z: 0.4, size: 0.5, show: 0 },
  boy: { dx: -78, z: 0.2, size: 0.62, pose: 'sleeps' }, eli: { dx: 100, z: 0.23, face: -1, size: 0.96, pose: 'sleeps' }, grown: { dx: 0, z: 0.5, size: 0.8, show: 0 }, voice: { dx: -78, y: -230, z: 0.3, face: 1 }, world: { far: 0, night: 0.42 }, sky: { is: 'night' },
};

/** The voice, and the boy who runs over to Eli and back again. `quick` is how much faster than the first time. */
const calls = (at, quick) => {
  const k = 1 / quick;
  return [...sound(at, { dx: -84, y: -210, z: 0.25, face: 1 }), ['lamp-1/glow', at, 0.3 * k, { size: 1.24 }], ['lamp-1/glow', at + 0.5 * k, 0.4 * k, { size: 1 }], ['boy', at + 0.7 * k, 0, { pose: 'here', size: 1 }], ['boy', at + 1.1 * k, 0, { pose: 'runs', face: 1 }], ['boy', at + 1.1 * k, 0.8 * k, { dx: 42 }, 'even'], ['boy', at + 1.9 * k, 0, { pose: 'here' }], ['eli', at + 2 * k, 0, { pose: 'sits' }], ['eli', at + 2.5 * k, 0, { pose: 'points' }],
    ['boy', at + 3.1 * k, 0, { pose: 'runs', face: -1 }], ['boy', at + 3.1 * k, 0.8 * k, { dx: -78 }, 'even'], ['boy', at + 3.95 * k, 0, { pose: 'sleeps', size: 0.62, face: 1 }], ['eli', at + 3.8 * k, 0, { pose: 'sleeps' }]];
};

export const beats = [
  // The lamp of God had not yet gone out, and Samuel lay in the temple of the Lord.
  { verse: '9.3.3', lasts: 9.6, cues: [
    ['nave ark lamp-1', 0, 0.4, { up: 1 }], ['mat-1 mat-2 boy eli', 0.2, 0.4, { up: 1 }], ...calls(3.4, 1),
  ] },
  // Samuel ran to Eli: «Here I am, for you called me.» «I did not call. Go back and lie down.»
  { verse: '9.3.6', lasts: 8.2, cues: [
    ...calls(0.4, 1.25), ...calls(4.4, 1.7), ['eli', 5.86, 0, { pose: 'sits' }], ['boy', 6.22, 0, { pose: 'here', face: 1 }], ['boy', 6.23, 0, { pose: 'here' }],
  ] },
  // «Speak, for your servant is listening.»
  { verse: '9.3.10', lasts: 12, cues: [
    ['boy', 0, 0, { pose: 'here', size: 1, dx: 42, face: 1 }], ['eli', 0.2, 0, { pose: 'sees' }], ['eli', 0.2, 0.16, { y: -8 }, 'out'], ['eli', 0.36, 0.18, { y: 0 }, 'fall'], ['eli', 1.4, 0, { pose: 'points' }], ['boy', 1.6, 0, { pose: 'listens' }], ['boy', 2.8, 0, { pose: 'runs', face: -1 }], ['boy', 2.8, 1, { dx: -78 }, 'even'], ['boy', 3.8, 0, { pose: 'sits', face: 1 }], ['eli', 3.6, 0, { pose: 'sits' }],
    // He came, and stood there.
    ['light', 4.6, 0, { up: 1 }], ['light', 4.6, 2.2, { show: 1, y: -210, size: 1 }, 'out'], ['world', 5, 1.6, { night: 0.2 }], ...sound(6.6, { dx: -60, y: -190, z: 0.3, face: -1 }), ['boy', 7.6, 0, { pose: 'listens' }], ['world', 6, 0, { at: 'boy', up: 90 }], ['world', 6.1, 3.4, { zoom: 1.3 }], ['light', 9, 1.6, { size: 1.24 }],
  ] },
  // Samuel lay until the morning. Then he opened the doors of the house of the Lord.
  { verse: '9.3.15', lasts: 7.4, cues: [
    ['light', 0, 1.2, { show: 0 }], ['world', 0, 1.2, { zoom: 1 }], ['boy', 0.8, 0, { pose: 'runs' }], ['boy', 0.8, 1.6, { dx: 0, z: 0.5, size: 0.86 }, 'even'], ['boy', 2.4, 0, { pose: 'here' }], ['nave/door-l nave/door-r', 2.6, 1.2, { wide: 0.12 }], ...thump(2.6, 2), ['world', 2.6, 1.4, { night: 0 }], ['sky', 2.4, 1.6, 'morning'], ['lamp-1/glow lamp-1/flame', 3.4, 0.8, { show: 0 }], ['eli', 3.4, 0, { pose: 'sees' }],
    // He grew, and the Lord was with him.
    ['boy', 4.8, 0.3, { show: 0 }], ['grown', 4.8, 0, { up: 1, pose: 'stands' }], ['grown', 4.8, 0.3, { show: 1 }], ['grown', 5.1, 0.7, { size: 1.05 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, of }) {
  of('lamp-1/flame').wide = 1 + 0.12 * swing(time, 7.4); of('lamp-1/flame').turn = 3 * swing(time, 3.1);
  of('lamp-1/glow').size *= 1 + 0.03 * swing(time, 5.3);
  of('light').size *= 1 + 0.05 * swing(time, 2.4); of('light/rays').turn = time * 12;
}
