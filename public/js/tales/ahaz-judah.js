// Ahaz and the sign, Isaiah 7, as it is told at its stop on the walk (docs/claude/vandring.md).
// His heart shakes as the trees do. He is shown a child, and he sends the gold to Assyria.

const [SHAKES, SIGN, GOLD] = [0, 1, 2];
const TREES = [['tree-a', -148, 0.4, 0.9], ['tree-b', -92, 0.6, 0.95], ['tree-c', 126, 0.5, 1], ['tree-d', 66, 0.74, 0.9], ['tree-e', -190, 0.7, 1.1], ['tree-f', 214, 0.66, 1.05]];
const NAMES = TREES.map(([name]) => name).join(' ');

export const cast = {
  ...Object.fromEntries(TREES.map(([name], i) => [name, { ...(i > 1 && { like: i % 2 ? 'tree-b' : 'tree-a', limbs: true }), behind: true, over: 1, shadow: 40 }])), stumps: { over: 4, sharp: 1.2 },
  ahaz: { is: { stands: 'akas.stand', shakes: 'akas.cross', looks: 'akas.back', refuses: 'akas.raise', gives: 'akas.give', kneels: 'akas.kneelgive' }, over: 6, shadow: 36 }, isaiah: { is: { walks: 'jesaja.walk', tells: 'jesaja.talk', shows: 'jesaja.up', stands: 'jesaja.stand' }, over: 6, shadow: 34 }, boy: { is: 'child2.child', limbs: false, over: 6, shadow: 22 }, sign: { over: 3, lit: true, sharp: 0.9 },
  assyrian: { is: { stands: 'assyrian.guard+spear', takes: 'assyrian.reach' }, over: 6, shadow: 38 }, chest: { is: 'chestopen', over: 7, shadow: 36 }, house: { is: 'temple-dedication/house', behind: true, over: 0 },
};

export const first = {
  ...Object.fromEntries(TREES.map(([name, dx, z, size]) => [name, { dx, z, size }])), stumps: { dx: 104, z: 0.2, size: 0.9, show: 0 }, ahaz: { dx: 14, z: 0.26, pose: 'stands' }, isaiah: { dx: -260, z: 0.24, pose: 'walks' }, boy: { dx: -290, z: 0.18 }, sign: { dx: 0, y: -330, z: 0.7, size: 0.1, show: 0 }, assyrian: { dx: 290, z: 0.24, size: 1.16, face: -1 }, chest: { dx: 36, z: 0.18, size: 0.8 }, house: { dx: -50, z: 1, size: 0.8 }, 'house/glow': { show: 0 }, world: { far: 0 }, sky: { is: 'fog' },
};

export const beats = [
  // Two kings came up against him. His heart shook, and the heart of his people, as the trees shake in the wind.
  { verse: '23.7.2', lasts: 9.6, cues: [
    [NAMES, 0, 0.4, { up: 1 }, 'smooth', 0.04], ['ahaz', 0.2, 0.4, { up: 1 }], ['stumps', 1.2, 0, { up: 1 }], ['stumps', 1.2, 0.6, { show: 1 }], ['ahaz', 1.6, 0, { pose: 'shakes' }], ['ahaz', 1.6, 0, { sways: 5 }], ['isaiah boy', 3.6, 0, { up: 1 }], ['isaiah', 3.6, 2, { dx: -72 }, 'even'], ['boy', 3.6, 2, { dx: -122 }, 'even'], ['isaiah', 5.6, 0, { pose: 'tells' }], ['ahaz', 6, 0, { sways: 0, face: -1 }], ['stumps/smoke-a stumps/smoke-b', 6.4, 1.6, { show: 0 }], ['stumps', 7.6, 1, { show: 0 }],
  ] },
  // «The Lord himself will give you a sign. The young woman shall bear a son, and call him Immanuel.»
  { verse: '23.7.14', lasts: 11, cues: [
    ['isaiah', 0.2, 0, { pose: 'shows' }], ['sky', 0.2, 1.4, 'starry'], ['world', 0.2, 1.4, { night: 0.16 }], ['sign', 1, 0, { up: 1, show: 1 }], ['sign', 1, 1.2, { size: 1 }, 'pop'], ['ahaz', 2, 0, { pose: 'looks' }], ['sign', 3, 5, { size: 1.14 }], ['ahaz', 7.4, 0, { pose: 'refuses', face: -1 }], ['ahaz', 8.8, 0, { pose: 'stands', face: 1 }], ['isaiah', 8.2, 0, { pose: 'stands' }],
  ] },
  // He took the silver and gold in the house of the Lord, and sent it to the king of Assyria.
  { verse: '12.16.8', lasts: 9.6, cues: [
    ['sky', 0, 1.2, 'dusk'], ['world', 0, 1.2, { night: 0.06 }], ['isaiah', 0, 0, { pose: 'walks', face: -1 }], ['isaiah boy', 0, 1.6, { dx: -300 }, 'even'], ['sign', 0, 1.6, { size: 0.5, y: -420, show: 0.8 }], ['house', 0.2, 0.5, { up: 1 }], ['house/door', 1.4, 0.3, { show: 0 }], ['ahaz', 0.6, 0.8, { dx: -30, z: 0.24 }], ['chest', 1.8, 0.4, { up: 1 }, 'pop'], ['assyrian', 2, 0, { up: 1 }], ['assyrian', 2, 1.6, { dx: 108 }, 'even'], ['ahaz', 3.4, 0, { pose: 'kneels' }], ['chest', 4, 0.8, { dx: 72 }], ['assyrian', 4.4, 0, { pose: 'takes' }], ['chest', 5.4, 1.6, { dx: 280 }], ['assyrian', 5.4, 0, { pose: 'stands', face: 1 }], ['assyrian', 5.4, 1.8, { dx: 320 }, 'even'], ['assyrian chest', 7.2, 0, { up: 0 }], ['house', 6, 2, { show: 0.7 }], ['ahaz', 7.6, 0, { pose: 'shakes' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  const wind = beat === SHAKES ? 1 : beat === SIGN ? 0.35 : 0.6;
  TREES.forEach(([name], i) => { of(name).turn = wind * (6 + 5 * swing(time, 5.4, i)); if (of(`${name}/crown`)) of(`${name}/crown`).turn = wind * (4 + 6 * swing(time, 7, i * 1.3)); });
  of('sign/rays').turn = time * 7;
  if (beat === GOLD) of('sign').y += 2 * swing(time, 1.4);
}
