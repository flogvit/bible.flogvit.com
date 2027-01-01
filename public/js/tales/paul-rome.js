// Paul in Rome, Acts 28, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a chain and an open door. He cannot go out, but everyone can come in.

const [CHAINED, YEARS, STANDS] = [0, 1, 2];
/** Those who come to him, one after another: from which side, and where they sit down. */
const GUESTS = { 'guest-1': ['pharisee', 1, 98, 0.34], 'guest-2': ['slave', -1, -118, 0.3], 'guest-3': ['greekwoman', 1, 134, 0.46], 'guest-4': ['child4', 1, 62, 0.24], 'guest-5': ['old2', -1, -148, 0.44], 'guest-6': ['merchant', 1, 116, 0.24] };
const NAMES = Object.keys(GUESTS);
/** The guards, who take turns. */
const GUARDS = { 'guard-1': 'roman', 'guard-2': 'roman2' };
const LEAVES = 'leaf-l leaf-r';
const LETTERS = ['letter-1', 'letter-2', 'letter-3'];

export const cast = {
  outside: { behind: true, over: 0, lit: 'street' }, rental: { behind: true, over: 0 }, 'leaf-l': { behind: true, over: 3 }, 'leaf-r': { behind: true, over: 3 }, paul: { is: { sits: 'paulus.sit', stands: 'paulus.stand', tells: 'paulus.sittalk', welcomes: 'paulus.sitraise', opens: 'paulus.preach' }, over: 6, sharp: 1.2, shadow: 28 }, chain: { is: 'peter-prison-escape/links-1', over: 9, sharp: 1.3 },
  ...Object.fromEntries(Object.entries(GUARDS).map(([name, look]) => [name, { is: { stands: `${look}.guard`, walks: `${look}.walk`, listens: `${look}.sit`, moved: `${look}.heart` }, over: 5, shadow: 28 }])), ...Object.fromEntries(NAMES.map((name) => { const [look] = GUESTS[name]; const small = look === 'child4'; return [name, { is: { walks: small ? `${look}.childrun` : `${look}.walk`, sits: small ? `${look}.child` : `${look}.sit`, glad: small ? `${look}.childup` : `${look}.sitraise` }, over: 7, shadow: 24 }]; })), 'letter-1': { is: 'romans-written/roll-1', over: 12, sharp: 1.2 }, 'letter-2': { like: 'letter-1', over: 12, sharp: 1.2 }, 'letter-3': { like: 'letter-1', over: 12, sharp: 1.2 }, lamp: { is: 'resurrection/lamp', over: 8, lit: true }, glow: { is: 'jesus-birth/glow', over: 2, lit: true, sharp: 0.5 },
};

export const first = {
  outside: { dx: 0, z: 0.74 }, 'outside/night': { show: 1 }, rental: { z: 0.7 }, 'leaf-l': { dx: -78, z: 0.69 }, 'leaf-r': { dx: 78, z: 0.69 }, paul: { dx: -18, z: 0.34, pose: 'sits' }, chain: { dx: 8, y: -44, z: 0.32, size: 0.8 }, 'guard-1': { dx: 86, z: 0.36, face: -1, pose: 'stands' }, 'guard-2': { dx: 0, z: 0.68, face: 1, pose: 'walks' },
  ...Object.fromEntries(NAMES.map((name) => [name, { dx: 0, z: 0.72, size: 0.9, pose: 'walks', face: GUESTS[name][1], show: 0 }])), ...Object.fromEntries(LETTERS.map((name) => [name, { dx: -10, y: -90, z: 0.3, size: 0.6, show: 0 }])), lamp: { dx: -66, y: 0, z: 0.26, show: 0 }, glow: { dx: -10, y: -70, z: 0.5, size: 0.4, show: 0 }, world: { far: 0 }, sky: { is: 'gold' },
};

/** Someone comes in through the door, and sits down with the others. */
const comes = (name, at) => { const [, , dx, z] = GUESTS[name]; return [[name, at, 0, { up: 1, steps: 1 }], [name, at, 0.3, { show: 1 }], [name, at + 0.1, 1.6, { dx, z, size: 1 }, 'even'], [name, at + 1.8, 0, { pose: 'sits', steps: 0, face: dx > 0 ? -1 : 1 }]]; };
/** And goes out again, back into the city. */
const goes = (name, at) => [[name, at, 0, { pose: 'walks', steps: 1, face: GUESTS[name][2] > 0 ? -1 : 1 }], [name, at + 0.1, 1.4, { dx: 0, z: 0.72, size: 0.9 }, 'even'], [name, at + 1.3, 0.3, { show: 0 }]];
/** A letter flies out through the door. */
const sends = (name, at) => [[name, at, 0, { up: 1, show: 1 }], [name, at, 0.5, { y: -150, size: 0.8 }, 'out'], [name, at + 0.5, 1.3, { dx: 0, y: -90, z: 0.73, size: 0.4 }], [name, at + 1.6, 0.3, { show: 0 }]];

export const beats = [
  // When we came into Rome, Paul was allowed to live by himself, with a soldier who guarded him.
  { verse: '44.28.16', lasts: 9.6, cues: [
    ['outside rental', 0, 0.4, { up: 1 }], [LEAVES, 0, 0.4, { up: 1 }], ['paul guard-1 chain', 0.2, 0.4, { up: 1 }], ['outside/night', 1, 1.6, { show: 0 }], ['paul', 3, 0, { pose: 'stands' }], ['chain', 3, 0.3, { y: -64, turn: -6 }], ['chain', 3.4, 0.4, { turn: 4 }], ['paul', 4.4, 0, { pose: 'opens' }], ['leaf-l leaf-r', 4.6, 0.9, { wide: 0.14 }], ['glow', 4.8, 0, { up: 1, dx: 0, y: -80, z: 0.66 }], ['glow', 4.8, 1.4, { show: 0.8, size: 1 }], ['paul', 8, 0, { pose: 'sits' }], ['chain', 8, 0.3, { y: -44, turn: 0 }],
  ] },
  // He stayed there two whole years in his own rented house, and welcomed everyone who came to him.
  { verse: '44.28.30', lasts: 21.6, cues: [
    ...comes('guest-1', 0.4), ...comes('guest-2', 1.4), ['paul', 2.8, 0, { pose: 'tells' }], ...comes('guest-3', 3), ...comes('guest-4', 4), ['guest-2', 5, 0, { pose: 'glad' }], ['paul', 5.6, 0, { pose: 'welcomes' }], ...sends('letter-1', 6), ['paul', 7, 0, { pose: 'tells' }], ...goes('guest-1', 7), ['outside/night', 7.6, 1, { show: 1 }], ['lamp', 7.8, 0, { up: 1 }], ['lamp', 7.8, 0.4, { show: 1 }], ['glow', 8, 1, { dx: -30, z: 0.5, size: 0.7 }], ...comes('guest-5', 8.8), ['guest-4', 9.4, 0, { pose: 'glad' }], ['outside/night', 11, 1, { show: 0 }], ['lamp', 11.2, 0.5, { show: 0 }], ['glow', 11, 1, { dx: 0, z: 0.66, size: 1 }], ['guard-2', 11.4, 0, { up: 1 }], ['guard-2', 11.4, 1.6, { dx: 60, z: 0.38 }, 'even'], ['guard-1', 12, 0, { pose: 'walks', face: -1 }], ['guard-1', 12.2, 1.5, { dx: 0, z: 0.7 }, 'even'], ['guard-1', 13.5, 0.3, { show: 0 }], ['guard-2', 13, 0.4, { dx: 86 }], ['guard-2', 13.4, 0, { pose: 'listens', face: -1 }], ...goes('guest-3', 13.4), ...sends('letter-2', 14.4),
    ...comes('guest-6', 15.4), ['outside/night', 15.6, 0.9, { show: 1 }], ['lamp', 15.8, 0.4, { show: 1 }], ['paul', 16.4, 0, { pose: 'welcomes' }], ['guard-2', 17.4, 0, { pose: 'moved' }], ['paul', 18, 0, { pose: 'tells' }], ['outside/night', 19, 0.9, { show: 0 }], ['lamp', 19.2, 0.4, { show: 0 }], ...sends('letter-3', 19.4),
  ] },
  // He proclaimed the kingdom of God, and taught about the Lord Jesus Christ quite openly, and nobody stopped him.
  { verse: '44.28.31', lasts: 12, cues: [
    ...goes('guest-2', 0.4), ...goes('guest-5', 1), ...goes('guest-4', 1.6), ...goes('guest-6', 2.2), ['paul', 3.6, 0, { pose: 'sits' }], ['guard-2', 4.4, 0, { pose: 'listens' }], ['world', 0, 0, { at: 'outside', up: 80 }], ['world', 4.6, 6, { zoom: 2.4 }], ['paul guard-2 chain', 6, 1.6, { show: 0 }], ['glow', 5.6, 2, { show: 0.16 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('lamp/flame').turn += 4 * swing(time, 6); of('chain').turn += 1.6 * swing(time, 1.6);
  if (beat === YEARS) for (const [i, name] of NAMES.entries()) if (of(name).pose !== 'walks') of(name).turn += 0.8 * swing(time, 1.2, i);
  if (beat === CHAINED || beat === STANDS) of('glow').size *= 1 + 0.04 * swing(time, 1.6);
}
