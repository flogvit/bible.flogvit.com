// The letter to Rome, Romans, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a letter in a bag. A woman carries it all the way, and when it is opened, there is light in one window after another.

const [WRITTEN, CARRIED, READ] = [0, 1, 2];
const FRIENDS = { prisca: ['priskilla', -92, 0.34], aquila: ['akvilas', -136, 0.42], 'friend-1': ['slave', 104, 0.4], 'friend-2': ['rich', 140, 0.32], 'friend-3': ['soldier3', 62, 0.5] };
const NAMES = Object.keys(FRIENDS);
/** What she passes on the road. */
const PASSED = { 'milestone-1': [160, 0.5], 'cypress-1': [300, 0.7], 'milestone-2': [560, 0.5], 'cypress-2': [700, 0.62] };
const SIDE = Object.keys(PASSED);

export const cast = {
  room: { is: 'last-supper/loft', behind: true, over: 0, lit: 'window' }, paul: { is: { tells: 'paulus.talk', stands: 'paulus.stand', gives: 'paulus.give' }, over: 5, sharp: 1.2, shadow: 28 }, tertius: { is: { writes: 'tertius.sit+openscroll', sits: 'tertius.sit' }, over: 5, shadow: 28 }, sheet: { is: 'corinthians-written/sheet', over: 3, sharp: 1.2 }, 'roll-1': { over: 12, sharp: 1.4 }, satchel: { over: 9, sharp: 1.3 },
  phoebe: { is: { stands: 'fobe.stand', takes: 'fobe.give', walks: 'fobe.walk', shields: 'fobe.fold', knocks: 'fobe.reach', reads: 'fobe.hold+openscroll', sits: 'fobe.sit' }, over: 7, sharp: 1.2, shadow: 28 }, 'milestone-1': { is: 'roman-roads/milestone', behind: true, over: 2 }, 'milestone-2': { like: 'milestone-1', behind: true, over: 2 }, 'cypress-1': { is: 'resurrection/cypress-1', behind: true, over: 1 }, 'cypress-2': { like: 'cypress-1', behind: true, over: 1 }, sea: { is: 'jesus-baptism/river', behind: true, over: 2 }, ship: { is: 'paul-shipwreck/ship', behind: true, over: 5 }, wave: { is: 'jonah-nineveh/wave-1', over: 12 },
  rome: { behind: true, over: 0, lit: 'l1 l2 l3 l4', sharp: 0.7 }, ...Object.fromEntries(NAMES.map((name) => { const [look] = FRIENDS[name]; return [name, { is: { sits: `${look}.sit`, listens: `${look}.sittalk`, glad: `${look}.sitraise` }, over: 5, shadow: 24 }]; })), glow: { is: 'jesus-birth/glow', over: 2, lit: true, sharp: 0.5 },
};

export const first = {
  room: { dx: 20, z: 0.72 }, paul: { dx: -90, z: 0.36, pose: 'tells' }, tertius: { dx: 36, z: 0.34, face: -1 }, sheet: { dx: 30, y: -250, z: 0.5, size: 0.3, show: 0 }, 'roll-1': { dx: 34, y: -80, z: 0.28, show: 0 }, satchel: { dx: 118, y: -36, z: 0.36, size: 0.8, show: 0 }, phoebe: { dx: 300, z: 0.38, face: -1, pose: 'walks' },
  ...Object.fromEntries(SIDE.map((name) => [name, { dx: PASSED[name][0], z: PASSED[name][1] }])), sea: { z: 0.9 }, ship: { dx: -40, y: 8, z: 0.8, size: 0.84 }, wave: { dx: 0, y: 70, z: 0.4 }, rome: { y: 10, z: 0.96, size: 1.5 }, 'rome/l1': { show: 0 }, 'rome/l2': { show: 0 }, 'rome/l3': { show: 0 }, 'rome/l4': { show: 0 }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: FRIENDS[name][1], z: FRIENDS[name][2], face: FRIENDS[name][1] > 0 ? -1 : 1, pose: 'sits' }])), glow: { dx: 0, y: -90, z: 0.5, size: 0.3, show: 0 }, world: { far: 0 }, sky: { is: 'morning' },
};

/** The road goes by. */
const passes = (at, seconds, by) => SIDE.map((name) => [name, at, seconds, { dx: PASSED[name][0] - by }, 'even']);

export const beats = [
  // «I am eager to bring the good news to you in Rome as well.» «I, Tertius, who have written this letter, greet you.» «I commend to you our sister Phoebe.»
  { verse: '45.1.15', lasts: 14.6, cues: [
    ['sky', 0, 0.8, 'evening'], ['room', 0, 0.4, { up: 1 }], ['paul tertius', 0.2, 0.4, { up: 1 }], ['sheet', 1.2, 0, { up: 1 }], ['sheet', 1.2, 4, { show: 1, size: 0.94, y: -140 }], ['paul', 3.4, 0, { pose: 'stands' }], ['paul', 4.4, 0, { pose: 'tells' }], ['sheet', 6.4, 0.6, { size: 0.24, y: -80, show: 0 }], ['roll-1', 6.8, 0, { up: 1 }], ['roll-1', 6.8, 0.4, { show: 1 }], ['tertius', 7, 0, { pose: 'sits' }], ['phoebe', 6.4, 0, { up: 1 }], ['satchel', 6.4, 0, { up: 1, show: 1, dx: 322 }], ['phoebe', 6.4, 2, { dx: 122 }, 'even'], ['satchel', 6.4, 2, { dx: 140 }, 'even'], ['phoebe', 8.4, 0, { pose: 'takes' }], ['roll-1', 9, 0.8, { dx: 96, y: -96 }], ['roll-1', 10.4, 0.7, { dx: 140, y: -44, size: 0.6, show: 0 }], ['satchel', 11, 0.2, { size: 0.88 }], ['satchel', 11.2, 0.3, { size: 0.8 }], ['phoebe', 11.4, 0, { pose: 'stands' }], ['paul', 11.6, 0, { pose: 'stands' }],
  ] },
  // «Welcome her in the Lord. For she has been a helper to many, and to me as well.»
  { verse: '45.16.1-2', lasts: 14.4, cues: [
    ['room paul tertius sheet roll-1', 0, 0.3, { up: 0 }], ['sky', 0, 1, 'day'], [SIDE.join(' '), 0, 0.4, { up: 1 }], ['phoebe', 0, 0, { dx: 0, z: 0.34, face: 1, pose: 'walks', steps: 1 }], ['satchel', 0, 0, { dx: -20, y: -34, z: 0.33 }], ...passes(0.1, 5.4, 520), [SIDE.join(' '), 5.6, 0.3, { up: 0 }], ['sky', 4.8, 1.4, 'storm'], ['air', 5.6, 0.8, { rain: 0.8 }], ['world', 5.6, 0.8, { night: 0.14 }], ['sea ship wave', 5.6, 0.4, { up: 1 }], ['phoebe', 5.6, 0, { pose: 'shields', steps: 0, dx: -34, y: -62, z: 0.79, size: 0.62 }], ['satchel', 5.6, 0, { dx: -30, y: -84, z: 0.785, size: 0.5 }], ['sky', 9.4, 1.4, 'gold'], ['air', 9.4, 1, { rain: 0 }], ['world', 9.4, 1, { night: 0 }], ['sea ship wave', 10, 0.4, { up: 0 }], ['rome', 10, 0.5, { up: 1 }], ['phoebe', 10, 0, { pose: 'walks', dx: -190, y: 0, z: 0.4, size: 0.84, steps: 1 }], ['satchel', 10, 0, { dx: -206, y: -28, z: 0.39, size: 0.7 }], ['phoebe', 10.2, 4, { dx: 40 }, 'even'], ['satchel', 10.2, 4, { dx: 24 }, 'even'],
  ] },
  // «I am not ashamed of the gospel, for it is God's power to save everyone who believes.»
  { verse: '45.1.16', lasts: 15.6, cues: [
    ['rome', 0, 0.3, { up: 0 }], ['sky', 0, 1.4, 'evening'], ['room', 0, 0.4, { up: 1 }], [NAMES.join(' '), 0.2, 0.4, { up: 1 }, 'smooth', 0.05], ['phoebe', 0, 0, { dx: 0, z: 0.4, size: 1, steps: 0, pose: 'stands' }], ['satchel', 0, 0, { dx: -18, y: -34, z: 0.39, size: 0.8 }], ['phoebe', 1.6, 0, { pose: 'reads' }], ['satchel', 1.6, 0.4, { show: 0 }], ['glow', 2, 0, { up: 1 }], ['glow', 2, 2, { show: 1, size: 1.2 }], [NAMES.join(' '), 3.4, 0, { pose: 'listens' }, 'smooth', 0.3], [NAMES.join(' '), 5.4, 0, { pose: 'glad' }, 'smooth', 0.2],
    [`room phoebe ${NAMES.join(' ')} glow`, 7, 0.4, { up: 0 }], ['sky', 6.6, 1.2, 'starry'], ['rome', 7, 0.5, { up: 1 }], ['world', 7, 0.6, { night: 0.2 }], ['rome/l1', 8, 0.6, { show: 1 }], ['rome/l2', 9.4, 0.7, { show: 1 }], ['rome/l3', 10.8, 0.8, { show: 1 }], ['rome/l4', 12.2, 1, { show: 1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  if (beat === CARRIED && since > 5.6 && since < 10) { const roll = 5 * swing(time, 1.7); of('ship').turn += roll; of('ship').y += 9 * swing(time, 1.7, 1); for (const name of ['phoebe', 'satchel']) { of(name).turn += roll; of(name).y += 9 * swing(time, 1.7, 1); } of('wave').x += 30 * swing(time, 1.2); of('sea').x += 20 * swing(time, 1); }
  if (beat === CARRIED) of('satchel').turn += 6 * swing(time, 5);
  if (beat === READ) of('glow').size *= 1 + 0.04 * swing(time, 1.7);
  if (beat === WRITTEN) of('sheet').turn += 0.6 * swing(time, 1.3);
}
