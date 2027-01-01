// The prison in Philippi, Acts 16, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a song. It goes through the walls at midnight, and in the end the one who locked them in, sings it at his own table.
import { DUST, puff, thump } from '../walk-kit.js';

const [LOCKED, SONG, QUAKE, HERE, TABLE] = [0, 1, 2, 3, 4];
const JAIL = { dx: 0, z: 0.62 };
/** The door of each cell, and who sits in it: look, place, how far in. */
const DOORS = { 'grille-1': -209, 'grille-2': -64, 'grille-3': 82 };
const PRISONERS = { 'captive-1': ['man9', -176], 'captive-2': ['slave2', -118], 'captive-3': ['old3', 116], 'captive-4': ['man6', 172] };
const NAMES = Object.keys(PRISONERS);
const NOTES = ['note-1', 'note-2', 'note-3', 'note-4', 'note-5', 'note-6'];
/** His household. */
const HOUSE = { wife: ['woman4', 112, 0.46], son: ['child2', 78, 0.34], mother: ['oldwoman', 144, 0.36] };
const FAMILY = Object.keys(HOUSE);

export const cast = {
  jail: { behind: true, over: 0 }, ...Object.fromEntries(Object.keys(DOORS).map((name, i) => [name, i ? { like: 'grille-1', behind: true, over: 8 } : { behind: true, over: 8 }])), irons: { behind: true, over: 2 }, 'irons-2': { like: 'irons', limbs: true, behind: true, over: 2 }, 'irons-3': { like: 'irons', limbs: true, behind: true, over: 2 }, 'irons-4': { like: 'irons', limbs: true, behind: true, over: 2 }, stocks: { over: 5 },
  paul: { is: { walks: 'paulus.walk', sits: 'paulus.sit', sings: 'paulus.sitraise', stays: 'paulus.point', stands: 'paulus.stand', lifts: 'paulus.give', pours: 'paulus.bless', eats: 'paulus.sittalk' }, over: 3, sharp: 1.2 }, silas: { is: { walks: 'silas.walk', sits: 'silas.sit', sings: 'silas.sitraise', stands: 'silas.stand', eats: 'silas.sittalk' }, over: 3, sharp: 1.2 },
  ...Object.fromEntries(NAMES.map((name) => { const [look] = PRISONERS[name]; return [name, { is: { sad: `${look}.sitsad`, listens: `${look}.sit`, sings: `${look}.sittalk` }, over: 3 }]; })), jailer: { is: { pushes: 'man8.give', walks: 'man8.walk', sleeps: 'man8.sleep', starts: 'man8.weep', runs: 'man8.run+torch', bows: 'man8.bow', kneels: 'man8.kneel', washes: 'man8.tend', glad: 'man8.raise', sits: 'man8.sit', sings: 'man8.sitraise' }, over: 9, sharp: 1.2, shadow: 28 },
  'note-1': { over: 14, lit: true, sharp: 1.2 }, 'note-2': { over: 14, lit: true, sharp: 1.2 }, 'note-3': { like: 'note-1', over: 14, lit: true, sharp: 1.2 }, 'note-4': { like: 'note-2', over: 14, lit: true, sharp: 1.2 }, 'note-5': { like: 'note-1', over: 14, lit: true, sharp: 1.2 }, 'note-6': { like: 'note-2', over: 14, lit: true, sharp: 1.2 }, glow: { is: 'jesus-birth/glow', behind: true, over: 1, lit: true, sharp: 0.5 }, 'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], 'dust-3': DUST['dust-3'],
  room: { is: 'last-supper/loft', behind: true, over: 0, lit: 'window' }, basin: { is: 'foot-washing/basin', over: 8 }, drops: { is: 'jesus-baptism/drops', over: 14 }, table: { is: 'last-supper/table', over: 10 }, lamp: { is: 'resurrection/lamp', over: 11, lit: true }, ...Object.fromEntries(FAMILY.map((name) => { const [look] = HOUSE[name]; return [name, { is: { stands: name === 'son' ? `${look}.child` : `${look}.stand`, sits: name === 'son' ? `${look}.child` : `${look}.sit`, sings: name === 'son' ? `${look}.childup` : `${look}.sitraise` }, over: 5, shadow: 24 }]; })),
};

export const first = {
  jail: { ...JAIL }, ...Object.fromEntries(Object.entries(DOORS).map(([name, dx]) => [name, { dx, z: 0.6 }])), irons: { dx: -150, z: 0.61 }, 'irons-2': { dx: -112, z: 0.61, size: 0.94 }, 'irons-3': { dx: 118, z: 0.61 }, 'irons-4': { dx: 170, z: 0.61, size: 0.94 }, stocks: { dx: -2, y: 4, z: 0.55, size: 0.96, show: 0 }, 'stocks/up': { y: -34 }, paul: { dx: -300, z: 0.44, size: 1, pose: 'walks' }, silas: { dx: -350, z: 0.48, size: 1, pose: 'walks' },
  ...Object.fromEntries(NAMES.map((name) => [name, { dx: PRISONERS[name][1], y: 2, z: 0.608, size: 0.92, pose: 'sad' }])), jailer: { dx: -400, z: 0.42, pose: 'pushes' }, ...Object.fromEntries(NOTES.map((name) => [name, { dx: 0, y: -110, z: 0.54, size: 0.4, show: 0 }])), glow: { dx: -2, y: -60, z: 0.612, size: 0.2, show: 0 },
  room: { dx: 20, z: 0.72 }, basin: { dx: -40, y: 2, z: 0.26, size: 0.62 }, 'basin/murky': { show: 0 }, drops: { dx: 24, y: -160, z: 0.28, show: 0 }, table: { dx: 0, z: 0.18, show: 0 }, lamp: { dx: 0, y: -30, z: 0.17, size: 0.9, show: 0 }, ...Object.fromEntries(FAMILY.map((name) => [name, { dx: HOUSE[name][1], z: HOUSE[name][2], face: -1, pose: 'stands' }])), world: { far: 0 }, sky: { is: 'deep' },
};

/** A bit of the song: it rises from someone, and floats to where it is going. */
const note = (name, at, from, to, seconds = 3) => [[name, at, 0, { up: 1, dx: from, y: -96, size: 0.4, show: 0 }], [name, at, 0.5, { show: 1, size: 0.9 }], [name, at, seconds, { dx: to, y: -176 }, 'even'], [name, at + seconds - 0.6, 0.6, { show: 0 }]];

export const beats = [
  // They were thrown into prison. The jailer put them in the innermost cell, and locked their feet in the stocks.
  { verse: '44.16.23-24', lasts: 11.6, cues: [
    ['jail', 0, 0.4, { up: 1 }], ['grille-1 grille-2 grille-3', 0.1, 0.4, { up: 1 }], ['irons irons-2 irons-3 irons-4', 0.2, 0.3, { up: 1 }], [NAMES.join(' '), 0.2, 0.4, { up: 1 }], ['world', 0, 0.8, { night: 0.1 }], ['paul silas jailer', 0.8, 0, { up: 1, steps: 1 }], ['paul', 0.8, 2.6, { dx: 4 }, 'even'], ['silas', 0.8, 2.6, { dx: -52 }, 'even'], ['jailer', 0.8, 2.6, { dx: -108 }, 'even'], ['grille-2', 2.6, 0.5, { wide: 0.12 }], ['paul silas jailer', 3.4, 0, { steps: 0 }], ['paul', 3.8, 0.9, { dx: 26, z: 0.606, size: 0.92 }], ['silas', 4, 0.9, { dx: -32, z: 0.607, size: 0.92 }], ['paul silas', 5, 0, { pose: 'sits' }, 'smooth', 0.2], ['stocks', 5.6, 0, { up: 1 }], ['stocks', 5.6, 0.3, { show: 1 }], ['stocks/up', 6.4, 0.25, { y: 0 }, 'fall'], ...thump(6.65, 3), ['grille-2', 7.4, 0.5, { wide: 1 }], ...thump(7.9, 3), ['jailer', 8.4, 0, { pose: 'walks', face: 1 }], ['jailer', 8.4, 1.5, { dx: 104, z: 0.3 }, 'even'], ['jailer', 10, 0, { pose: 'sleeps', face: -1 }], ['world', 8, 2, { night: 0.36 }],
  ] },
  // At midnight Paul and Silas were praying and singing hymns to God, and the prisoners were listening to them.
  { verse: '44.16.25', lasts: 14.6, cues: [
    ['paul', 1, 0, { pose: 'sings' }], ['silas', 1.8, 0, { pose: 'sings' }], ['glow', 1, 0, { up: 1 }], ['glow', 1, 3, { show: 0.8, size: 0.7 }], ...note('note-1', 1.4, 20, -150), ...note('note-2', 2.4, -24, 140), ...note('note-3', 3.4, 26, 172), ...note('note-4', 4.4, -30, -190), ['captive-1', 4.2, 0, { pose: 'listens' }], ['captive-3', 5, 0, { pose: 'listens' }], ['captive-4', 6, 0, { pose: 'listens' }], ['captive-2', 7, 0, { pose: 'listens' }], ...note('note-5', 5.6, 20, 100), ...note('note-6', 6.6, -26, -110), ...note('note-1', 7.8, 24, 190), ...note('note-2', 8.8, -20, -170), ['captive-1', 9, 0, { pose: 'sings' }], ['captive-4', 9.8, 0, { pose: 'sings' }], ...note('note-3', 9.8, -170, -90, 2.8), ...note('note-4', 10.6, 172, 90, 2.8), ['captive-3', 11, 0, { pose: 'sings' }], ['captive-2', 11.4, 0, { pose: 'sings' }], ...note('note-5', 11.4, 116, 30, 2.8),
  ] },
  // Suddenly there was a great earthquake. At once all the doors flew open, and the chains fell off everyone.
  { verse: '44.16.26', lasts: 11.6, cues: [
    ['world', 0.3, 0.3, { shake: 7 }], ['world', 3, 1, { shake: 0 }], ['jail', 0.4, 0.2, { turn: 1.2 }], ['jail', 0.6, 0.2, { turn: -1.2 }], ['jail', 0.8, 0.3, { turn: 0.8 }], ['jail', 1.1, 0.4, { turn: 0 }], [NAMES.join(' '), 0.6, 0, { pose: 'listens' }], ['paul silas', 0.6, 0, { pose: 'sits' }], ['stocks/up', 1, 0.3, { y: -30, turn: 16 }], ['stocks', 1.6, 0.5, { show: 0 }], ...puff(1, 0.8, -150, 0.5, 1), ...puff(2, 1.2, 20, 0.5, 1.2), ...puff(3, 1.6, 160, 0.5, 1), ['irons/c1 irons/c2 irons-2/c1 irons-2/c2 irons-3/c1 irons-3/c2 irons-4/c1 irons-4/c2', 1.4, 0.5, { y: 96, show: 0 }, 'fall', 0.05], ['grille-1', 2, 0.4, { wide: 0.1 }], ...thump(2.3, 4), ['grille-2', 2.5, 0.4, { wide: 0.1 }], ...thump(2.8, 4), ['grille-3', 3, 0.4, { wide: 0.1 }], ...thump(3.3, 4), ['world', 3.6, 2, { night: 0.16 }], ['paul', 6, 0, { pose: 'stands' }], ['paul', 7, 0, { pose: 'stays', face: -1 }], ['paul', 8.6, 0, { face: 1 }], ['silas', 8, 0, { pose: 'stands' }],
  ] },
  // «We are all here!» The jailer called for lights, rushed in, and fell down trembling before Paul and Silas. «What must I do to be saved?»
  { verse: '44.16.28-30', lasts: 13, cues: [
    ['jailer', 0.4, 0, { pose: 'starts', face: -1 }], ['jailer', 0.4, 0.16, { y: -12 }, 'out'], ['jailer', 0.56, 0.2, { y: 0 }, 'fall'], ['paul', 1.8, 0, { pose: 'stays', face: 1 }], ['jailer', 3.4, 0, { pose: 'runs' }], ['jailer', 3.4, 1.4, { dx: 72, z: 0.52 }, 'even'], ['world', 3.6, 1.2, { night: 0 }], ['glow', 3.6, 0, { up: 1 }], ['glow', 3.6, 1.4, { show: 1, size: 1.1 }], [NAMES.join(' '), 4.4, 0, { pose: 'sings' }, 'smooth', 0.3], ['jailer', 6.2, 0, { pose: 'bows' }], ['paul', 7, 0, { pose: 'stands' }], ['paul', 9.2, 0, { pose: 'lifts' }], ['paul', 9.2, 0.6, { dx: 36, z: 0.56 }], ['jailer', 10, 0, { pose: 'kneels' }],
  ] },
  // He took them with him that same hour of the night and washed their wounds. At once he was baptized, with all his household. And he set food before them, and was filled with joy.
  { verse: '44.16.33-34', lasts: 19, cues: [
    [`jail glow ${Object.keys(DOORS).join(' ')} ${NAMES.join(' ')} irons irons-2 irons-3 irons-4`, 0, 0.3, { up: 0 }], ['room', 0, 0.4, { up: 1 }], ['paul', 0, 0, { dx: -74, z: 0.38, size: 1, face: 1, pose: 'sits' }], ['silas', 0, 0, { dx: -126, z: 0.44, size: 1, face: 1, pose: 'sits' }], ['jailer', 0, 0, { dx: -14, z: 0.3, size: 1, face: -1, pose: 'washes' }], ['basin', 0.1, 0.3, { up: 1 }], [FAMILY.join(' '), 0.3, 0.4, { up: 1 }, 'smooth', 0.1], ['basin/murky', 2, 1.6, { show: 0.7 }], ['paul', 5, 0, { pose: 'pours' }], ['paul', 5, 0.6, { dx: -40, z: 0.34 }], ['jailer', 5, 0, { pose: 'kneels' }], ['jailer', 5, 0.6, { dx: 26 }], ['basin', 5, 0.4, { show: 0 }], ['drops', 5.8, 0, { up: 1, show: 1, dx: 24, y: -190 }], ['drops', 5.8, 0.8, { y: -80 }, 'fall'], ['drops', 6.5, 0.3, { show: 0 }], ['drops', 7.2, 0, { show: 1, dx: 96, y: -190, size: 1.5 }], ['drops', 7.2, 0.8, { y: -80 }, 'fall'], ['drops', 7.9, 0.3, { show: 0 }], ['jailer', 7.6, 0, { pose: 'glad', jumps: 4 }],
    ['table lamp', 9.4, 0, { up: 1 }], ['table lamp', 9.4, 0.4, { show: 1 }], ['jailer', 9.4, 0, { pose: 'sits', jumps: 0 }], ['jailer', 9.4, 0.6, { dx: 22, z: 0.42 }], ['paul', 9.4, 0, { pose: 'eats' }], ['paul', 9.4, 0.6, { dx: -44, z: 0.44 }], ['silas', 9.6, 0, { pose: 'eats' }], ['silas', 9.6, 0.6, { dx: -104, z: 0.38 }], [FAMILY.join(' '), 9.8, 0, { pose: 'sits' }], ['glow', 10, 0, { up: 1, dx: 0, y: -90, z: 0.6, size: 0.6, show: 0 }], ['glow', 10, 1.4, { show: 0.8, size: 1.3 }], ['jailer', 12, 0, { pose: 'sings' }], [FAMILY.join(' '), 12.4, 0, { pose: 'sings' }, 'smooth', 0.3], ...note('note-1', 12, 22, -60), ...note('note-2', 12.8, 110, 150), ...note('note-3', 13.6, 80, 20), ...note('note-4', 14.4, 24, 90), ...note('note-5', 15.2, -100, -140), ...note('note-6', 15.8, 140, 60),
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  for (const [i, name] of NOTES.entries()) of(name).turn += 10 * swing(time, 3, i);
  if (beat === SONG) for (const [i, name] of ['paul', 'silas', ...NAMES].entries()) of(name).turn += 2 * swing(time, 2.6, i * 0.4);
  if (beat === TABLE) { of('lamp/flame').turn += 4 * swing(time, 6); of('glow').size *= 1 + 0.03 * swing(time, 1.8); }
  if (beat === LOCKED || beat === SONG) of('jailer').size *= 1 + 0.012 * swing(time, 1.3);
  if (beat === HERE || beat === QUAKE) of('grille-2').turn += 0.8 * swing(time, 2);
}
