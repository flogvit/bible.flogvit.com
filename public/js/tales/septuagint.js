// The Bible in Greek, as it is told at its stop on the walk (docs/claude/vandring.md). The Bible has no verse for it.
// What goes through it is one word: the first one. It is read from the right, and then from the left.

const [DESK, OUT, HOME] = [0, 1, 2];
const SIGNS = [1, 2, 3, 4, 5, 6].map((n) => `sign-${n}`);
const [OLD, NEW] = [{ y: -324, z: 0.42 }, { y: -218, z: 0.4 }];
const SCRIBES = { 'scribe-1': ['old3', -124], 'scribe-2': ['scribe', -44], 'scribe-3': ['old', 40], 'scribe-4': ['scribe2', 122] };

export const cast = {
  library: { behind: true, over: -6, sharp: 0.7, travels: 60 }, desk: { over: 6, shadow: 160 }, 'lamp-1': { is: 'lamp', over: 8, lit: true }, 'lamp-2': { like: 'lamp-1', over: 8, lit: true }, ...Object.fromEntries(Object.entries(SCRIBES).map(([name, [look]]) => [name, { is: { reads: `${look}.read+scroll`, writes: `${look}.hold+pen`, asks: `${look}.talk`, stands: `${look}.stand` }, over: 3, shadow: 30 }])), 'sheet-1': { over: 10, sharp: 1.2 }, 'sheet-2': { over: 11, sharp: 1.2 }, ...Object.fromEntries(SIGNS.map((name) => [name, { over: 14, sharp: 1.4 }])),
  harbour: { behind: true, over: 0, lit: 'light', travels: 60 }, ship: { is: 'x-sailboat', behind: true, over: 3, limbs: false }, roll: { is: 'scrollrolled', over: 6, sharp: 1.3 }, porter: { is: { gives: 'servant.give', stands: 'servant.stand' }, over: 5, shadow: 30 },
  wall: { is: 'josiah-reform/ruin', behind: true, over: -6 }, father: { is: 'man4.sit+openscroll', limbs: false, over: 6, lit: true, shadow: 40 }, mother: { is: { sits: 'greekwoman.sit', glad: 'greekwoman.sitraise' }, over: 6, lit: true, shadow: 36 }, 'child-1': { is: { sits: 'child3.child', glad: 'child3.childup' }, over: 8, lit: true, shadow: 20 }, 'child-2': { is: { sits: 'girl.child', glad: 'girl.childup' }, over: 8, lit: true, shadow: 20 }, 'lamp-3': { is: 'samuel-called/lamp-1', over: 5, lit: true },
};

export const first = {
  library: { z: 1 }, desk: { z: 0.3 }, 'lamp-1': { dx: -86, y: -58, z: 0.29 }, 'lamp-2': { dx: 82, y: -58, z: 0.29, face: -1 }, ...Object.fromEntries(Object.entries(SCRIBES).map(([name, [, dx]]) => [name, { dx, z: 0.36, face: dx > 0 ? -1 : 1, pose: 'reads' }])), 'sheet-1': { dx: 0, ...OLD, size: 1.06, show: 0 }, 'sheet-2': { dx: 0, ...NEW, size: 1.06, show: 0 },
  // The first of them stands to the right in the old alphabet, and to the left in the new one.
  ...Object.fromEntries(SIGNS.map((name, i) => [name, { dx: 112 - i * 45, ...OLD, size: 1.05, show: 0 }])), ...Object.fromEntries(SIGNS.map((name) => [`${name}/new`, { show: 0 }])),
  harbour: { dx: 60, z: 1.1, y: -20 }, ship: { dx: -90, z: 0.7, size: 2, face: 1 }, roll: { dx: -46, y: -84, z: 0.3 }, porter: { dx: -96, z: 0.32, pose: 'gives' }, wall: { z: 0.9 }, 'wall/holes': { show: 0 }, 'wall/gold': { show: 0 }, father: { dx: -56, z: 0.3 }, mother: { dx: 106, z: 0.34, face: -1 }, 'child-1': { dx: 6, z: 0.18, face: -1 }, 'child-2': { dx: 54, z: 0.14, face: -1 }, 'lamp-3': { dx: 24, z: 0.44, size: 0.9 }, world: { far: 0 }, sky: { is: 'night' },
};

export const beats = [
  // «In the beginning»: sign after sign goes from the one roll to the other, and they agree on each of them.
  { lasts: 16, cues: [
    ['library', 0, 0.4, { up: 1 }], ['desk lamp-1 lamp-2', 0.1, 0.4, { up: 1 }], ['world', 0, 0, { night: 0.14 }], [Object.keys(SCRIBES).join(' '), 0.1, 0.4, { up: 1 }, 'smooth', 0.06], ['sheet-1', 0.8, 0, { up: 1 }], ['sheet-1', 0.8, 0.6, { show: 1 }], [SIGNS.join(' '), 0, 0, { up: 1 }], ...SIGNS.map((name, i) => [name, 1.6 + i * 0.36, 0.26, { show: 1 }]), ['sheet-2', 4.4, 0, { up: 1 }], ['sheet-2', 4.4, 0.6, { show: 1 }], [Object.keys(SCRIBES).join(' '), 4.4, 0, { pose: 'writes' }, 'smooth', 0.2],
    ...SIGNS.flatMap((name, i) => { const at = 5.4 + i * 0.95 + (i > 2 ? 1.8 : 0); return [[name, at, 0.75, { dx: -112 + i * 45 }], [name, at, 0.75, { y: NEW.y, z: NEW.z }], [name, at, 0.36, { wide: 0.05 }], [`${name}/old`, at + 0.36, 0, { show: 0 }], [`${name}/new`, at + 0.36, 0, { show: 1 }], [name, at + 0.36, 0.36, { wide: 1 }]]; }),
    // The third of them takes some talking.
    ['sign-3', 8.4, 0.2, { turn: 12 }], ['scribe-2 scribe-3', 8.4, 0, { pose: 'asks' }], ['sign-3', 8.8, 0.2, { turn: -10 }], ['scribe-1', 9, 0, { pose: 'asks' }], ['sign-3', 9.4, 0.3, { turn: 0 }], ['scribe-1 scribe-2 scribe-3', 9.8, 0, { pose: 'writes' }], [Object.keys(SCRIBES).join(' '), 14, 0, { pose: 'stands' }, 'smooth', 0.1],
  ] },
  // It went out from Alexandria, past the lighthouse, to every harbour there was.
  { lasts: 9, cues: [
    [`library desk lamp-1 lamp-2 sheet-1 sheet-2 ${SIGNS.join(' ')} ${Object.keys(SCRIBES).join(' ')}`, 0, 0.4, { up: 0 }], ['harbour', 0, 0.4, { up: 1 }], ['ship', 0.2, 0.4, { up: 1 }], ['porter roll', 0.4, 0.4, { up: 1 }], ['roll', 1.6, 0.8, { dx: -92, z: 0.66 }], ['roll', 1.6, 0.4, { y: -170 }, 'out'], ['roll', 2, 0.4, { y: -60 }, 'fall'], ['roll', 2.4, 0.2, { show: 0 }], ['porter', 2.4, 0, { pose: 'stands' }], ['ship', 3, 5, { dx: 420, z: 1.5 }, 'even'], ['sky', 5, 2, 'dawn'],
  ] },
  // Those who no longer knew the language of their fathers heard it at home.
  { lasts: 9.6, cues: [
    ['harbour ship porter', 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'night'], ['wall', 0, 0.4, { up: 1 }], ['world', 0, 0.4, { night: 0.36 }], ['father mother child-1 child-2 lamp-3', 0.2, 0.4, { up: 1 }, 'smooth', 0.06], ['sheet-2', 1.6, 0, { up: 1, show: 0, y: -300, z: 0.4, size: 0.86 }], ['sheet-2', 1.6, 0.8, { show: 1 }], ...SIGNS.flatMap((name, i) => [[name, 1.6, 0, { up: 1, show: 0, dx: (-112 + i * 45) * 0.82, y: -300, size: 0.86 }], [name, 2.4 + i * 0.24, 0.3, { show: 1 }]]), ['child-1 child-2', 4.6, 0, { pose: 'glad' }, 'smooth', 0.3], ['child-1 child-2', 4.6, 0, { jumps: 5 }], ['mother', 5.6, 0, { pose: 'glad' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === DESK || beat === HOME) for (const name of ['sheet-1', 'sheet-2']) of(name).turn = 0.5 * swing(time, 0.9, name === 'sheet-1' ? 0 : 1);
  if (beat === OUT) { of('ship').y = 4 * swing(time, 1.6); of('ship').turn = 2 * swing(time, 1.2); of('harbour/light').size = 1 + 0.05 * swing(time, 2.6); }
}
