// The pillar that went before them, Exodus 13,21–22, as it is told at its stop on the walk
// (docs/claude/vandring.md). They walk through a day and a night, and it is never gone.

const [DAY, NIGHT] = [0, 1];
/** Those who walk, the first of them nearest to the pillar: [look, pose, to the side, how far away, size]. */
const WALKERS = [['moses', 'staff+staff', 6, 0.26, 1], ['woman4', 'walk', -44, 0.3, 1], ['child2', 'childrun', -70, 0.22, 0.9], ['man6', 'staff+staff', -104, 0.27, 1], ['girl', 'walk', -142, 0.22, 1], ['old3', 'staff+staff', -184, 0.3, 1], ['woman2', 'hold+baby', -226, 0.25, 1], ['man4', 'carry+sack', -268, 0.3, 1], ['shepherd', 'staff+crook', -350, 0.26, 1], ['young3', 'walk', -400, 0.3, 1], ['woman6', 'headload+basket', -446, 0.24, 1]];
const walkers = WALKERS.map((_, i) => `walker-${i + 1}`).join(' ');

export const cast = {
  desert: { is: 'burning-bush/desert', behind: true, over: 0, sharp: 0.7, travels: 300 }, dunes: { is: 'red-sea/dunes', behind: true, over: 0, sharp: 0.6, travels: 200 }, pillar: { is: 'red-sea/pillar', over: 1, lit: true, sharp: 0.8 }, ...Object.fromEntries(WALKERS.map(([look, pose], i) => [`walker-${i + 1}`, { is: `${look}.${pose}`, over: 4 + (i % 2), shadow: 28 }])),
  donkey: { is: 'donkey', over: 3, shadow: 40 }, 'sheep-1': { is: 'sheep', over: 6, shadow: 28 }, 'sheep-2': { like: 'sheep-1', over: 6, shadow: 28 }, rock: { is: 'rock', over: 2 }, bush: { is: 'thornbush', over: 2 },
};

export const first = {
  desert: { z: 0.7, wide: 1.34, dx: 260 }, dunes: { z: 1.2, wide: 1.5, dx: 200 }, pillar: { dx: 96, z: 0.6, size: 1.35 }, 'pillar/fire': { show: 0 }, 'pillar/glow': { show: 0 }, ...Object.fromEntries(WALKERS.map(([, , dx, z, size], i) => [`walker-${i + 1}`, { dx: dx - 60, z, size }])), donkey: { dx: -350, z: 0.34 }, 'sheep-1': { dx: -170, z: 0.16, size: 0.7 }, 'sheep-2': { dx: -60, z: 0.17, size: 0.7 }, rock: { dx: 240, z: 0.42 }, bush: { dx: 620, z: 0.36 }, world: { far: 0, bare: 1 }, sky: { is: 'day' },
};

export const beats = [
  // The Lord went before them by day in a pillar of cloud, to show them the way.
  { verse: '2.13.21', lasts: 7, cues: [
    ['desert dunes', 0, 0.4, { up: 1 }], ['desert', 0, 7, { dx: 0 }, 'even'], ['pillar', 0.1, 0.6, { up: 1 }], [`${walkers} donkey sheep-1 sheep-2 rock bush`, 0.1, 0.4, { up: 1 }], ...WALKERS.map(([, , dx], i) => [`walker-${i + 1}`, 0, 2, { dx }, 'even']), ['dunes', 0, 7, { dx: 20 }, 'even'], ['rock', 0, 7, { dx: -420 }, 'even'], ['bush', 0, 7, { dx: -120 }, 'even'], ['sky', 4.6, 1.4, 'dusk'],
  ] },
  // And by night in a pillar of fire, to give them light. It did not leave its place before the people.
  { verse: '2.13.22', lasts: 7.6, cues: [
    ['sky', 0.2, 1.2, 'night'], ['world', 0.2, 1.4, { night: 0.45 }], ['pillar/fire pillar/glow', 0.6, 1.6, { show: 1 }], ['pillar/cloud', 1, 1.4, { show: 0 }], ['dunes', 0, 7.6, { dx: -180 }, 'even'], ['desert', 0, 7.6, { dx: -290 }, 'even'], ['bush', 0, 4, { dx: -540 }, 'even'], ['rock', 0.2, 0, { dx: 330 }], ['rock', 0.4, 7, { dx: -300 }, 'even'], ['world', 2.6, 0, { at: 'pillar', up: 120 }], ['world', 2.7, 4, { zoom: 1.12 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, of }) {
  WALKERS.forEach((_, i) => { of(`walker-${i + 1}`).y -= 3 * Math.abs(swing(time, 5.2, i * 0.8)); of(`walker-${i + 1}`).turn = 1.6 * swing(time, 5.2, i * 0.8); });
  for (const [name, from] of [['donkey', 0], ['sheep-1', 1], ['sheep-2', 2.2]]) of(name).y -= 3 * Math.abs(swing(time, 5.6, from));
  of('pillar').dx += 6 * swing(time, 0.8);
  of('pillar').wide = 1 + 0.04 * swing(time, 1.7);
  of('pillar/fire').wide = 1 + 0.07 * swing(time, 6.4);
}
