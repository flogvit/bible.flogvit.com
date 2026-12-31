// The river with the water of life, Revelation 22, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is water that runs from the light, past everyone who is hurt, all the way to the one who looks.

const [RUNS, HEALS, COME] = [0, 1, 2];
/** The trees of life, on both sides: from the left, how much farther on a wide screen, how far off, how large. */
const TREES = { 'life-1': [-90, -34, 0.72, 1.16], 'life-2': [90, 34, 0.72, 1.16], 'life-3': [-110, -90, 1.5, 1.1], 'life-4': [110, 90, 1.5, 1.1] };
const WOOD = Object.keys(TREES);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
/** Flowers that open where the water goes by. */
const FLOWERS = { 'bloom-1': [-70, 0.9], 'bloom-2': [66, 0.76], 'bloom-3': [-96, 0.44], 'bloom-4': [98, 0.36], 'bloom-5': [-122, 0.16], 'bloom-6': [128, 0.12], 'tuft-1': [-84, 0.6], 'tuft-2': [92, 0.54], 'tuft-3': [-140, 0.28], 'tuft-4': [146, 0.22] };
const OPENS = Object.keys(FLOWERS);
/** Those who are hurt: who, from the left, how far off. */
const HURT = { 'hurt-1': ['beggar2', -112, 0.3], 'hurt-2': ['woman5', 116, 0.34], 'foe-1': ['roman', -70, 0.46], 'foe-2': ['soldier3', 70, 0.46], 'hurt-3': ['old3', -150, 0.5], 'hurt-4': ['child3', 150, 0.24] };
const NAMES = Object.keys(HURT);
const LEAVES = NAMES.map((_, i) => `leaf-${i + 1}`);

export const cast = {
  light: { is: 'stephen-martyred/open', behind: true, over: 0, lit: true, sharp: 0.36 }, river: { behind: true, over: 0, sharp: 0.5 }, 'life-1': { is: 'fall/life', behind: true, over: 2 }, ...Object.fromEntries(WOOD.slice(1).map((name) => [name, { like: 'life-1', limbs: true, behind: true, over: 2 }])), fruits: { behind: true, over: 3, sharp: 1.1 }, 'fruits-2': { like: 'fruits', limbs: true, behind: true, over: 3, sharp: 1.1 },
  'bloom-1': { is: 'day-3/bloom-1', over: 3 }, 'bloom-2': { is: 'day-3/bloom-2', over: 3 }, 'bloom-3': { is: 'day-3/bloom-3', over: 3 }, 'bloom-4': { is: 'day-3/bloom-4', over: 3 }, 'bloom-5': { like: 'bloom-1', over: 3 }, 'bloom-6': { like: 'bloom-3', over: 3 }, 'tuft-1': { is: 'day-3/tuft-1', over: 2 }, 'tuft-2': { like: 'tuft-1', over: 2 }, 'tuft-3': { like: 'tuft-1', over: 2 }, 'tuft-4': { like: 'tuft-1', over: 2 },
  ...Object.fromEntries(NAMES.map((name) => { const [look] = HURT[name]; const foe = name.startsWith('foe'); const small = look === 'child3'; return [name, { is: small ? { hurts: 'child3.sit', well: 'child3.childup', sees: 'child3.childup' } : { hurts: foe ? `${look}.guard+sword` : `${look}.sitsad`, well: foe ? `${look}.give` : `${look}.stand`, sees: `${look}.backraise` }, over: 6, shadow: 28 }]; })), 'sword-1': { is: 'x-sword', over: 5 }, 'sword-2': { like: 'sword-1', over: 5 }, 'leaf-1': { over: 14, sharp: 1.4 }, ...Object.fromEntries(LEAVES.slice(1).map((name) => [name, { like: 'leaf-1', over: 14, sharp: 1.4 }])),
  child: { is: { runs: 'girl2.childrun', brings: 'girl2.childhold' }, over: 12, sharp: 1.4, shadow: 24 }, 'cup-1': { over: 16, lit: 'glow', sharp: 1.8 },
};

export const first = {
  light: { dx: 0, y: -60, z: 2.2, size: 1.2, show: 0 }, river: { z: 2.2, size: 0.02 }, ...Object.fromEntries(WOOD.map((name) => { const [dx, x, z, size] = TREES[name]; return [name, { dx, x, z, size }]; })), fruits: { dx: -90, x: -34, z: 0.71, size: 1.16 }, 'fruits-2': { dx: 90, x: 34, z: 0.71, size: 1.16, face: -1 }, ...Object.fromEntries(MONTHS.flatMap((n) => [[`fruits/f${n}`, { size: 0 }], [`fruits-2/f${n}`, { size: 0 }]])), ...Object.fromEntries(OPENS.map((name) => [name, { dx: FLOWERS[name][0], z: FLOWERS[name][1] }])),
  ...Object.fromEntries(NAMES.map((name) => [name, { dx: HURT[name][1], z: HURT[name][2], face: HURT[name][1] > 0 ? -1 : 1 }])), 'sword-1': { dx: -40, y: -60, z: 0.44, size: 0.7, show: 0 }, 'sword-2': { dx: 40, y: -60, z: 0.44, size: 0.7, show: 0, face: -1 }, ...Object.fromEntries(LEAVES.map((name, i) => [name, { dx: HURT[NAMES[i]][1] > 0 ? 120 : -120, y: -190, z: 0.5, size: 0.5, show: 0 }])), child: { dx: 40, z: 0.7, size: 0.9 }, 'cup-1': { dx: 8, y: -4, z: 0.5, size: 0.6, show: 0 }, 'cup-1/glow': { show: 0 }, world: { far: 0 }, sky: { is: 'city' },
};

/** A leaf comes down on someone who is hurt. */
const falls = (i, at) => { const [, dx, z] = HURT[NAMES[i]]; return [[LEAVES[i], at, 0, { up: 1 }], [LEAVES[i], at, 0.3, { show: 1, size: 1 }], [LEAVES[i], at + 0.2, 1.7, { dx, y: -84, z: z - 0.03 }], [LEAVES[i], at + 1.9, 0.5, { show: 0, size: 2.2 }, 'out'], [NAMES[i], at + 2, 0, { pose: 'well' }], [NAMES[i], at + 2, 0.2, { y: -8 }, 'out'], [NAMES[i], at + 2.2, 0.25, { y: 0 }, 'fall']]; };

export const beats = [
  // He showed me a river with the water of life, clear as crystal. It ran out from the throne of God and of the Lamb.
  { verse: '66.22.1', lasts: 11, cues: [
    ['light', 0.2, 0, { up: 1 }], ['light', 0.2, 1.8, { show: 1 }], ['river', 1.6, 0, { up: 1 }], ['river', 1.6, 4.4, { size: 1 }], ...OPENS.map((name) => [name, 3.4 + (0.95 - FLOWERS[name][1]) * 4.6, 0.6, { up: 1 }, 'pop']), ['air', 6, 1.6, { petals: 0.6 }],
  ] },
  // On both sides of the river stands the tree of life, which bears twelve kinds of fruit, one for every month. And the leaves of the tree are for the healing of the peoples. They shall see his face.
  { verse: '66.22.2-4', lasts: 21, cues: [
    [WOOD.join(' '), 0.2, 1.1, { up: 1 }, 'pop', 0.25], ['fruits fruits-2', 1.6, 0, { up: 1 }], ...MONTHS.map((n) => [`fruits/f${n} fruits-2/f${n}`, 1.8 + n * 0.22, 0.4, { size: 1 }, 'pop']), [NAMES.join(' '), 2.2, 0.5, { up: 1 }, 'smooth', 0.12], ...NAMES.flatMap((_, i) => falls(i, 5 + [0, 0.8, 3.4, 3.4, 1.6, 2.4][i])),
    ['sword-1 sword-2', 10.4, 0, { up: 1, show: 1 }], ['sword-1', 10.4, 0.5, { y: -4, turn: 96 }, 'fall'], ['sword-2', 10.4, 0.5, { y: -4, turn: 96 }, 'fall'], ['foe-1', 11.4, 0.7, { dx: -56 }, 'even'], ['foe-2', 11.4, 0.7, { dx: 56 }, 'even'], ['sword-1 sword-2', 12.6, 0.8, { show: 0 }], ['light', 14, 2.4, { size: 2 }], [NAMES.join(' '), 14.4, 0, { pose: 'sees', face: 1 }, 'smooth', 0.2],
  ] },
  // The Spirit and the bride say: «Come!» Let the one who is thirsty come. Let the one who wishes take the water of life for nothing.
  { verse: '66.22.17', lasts: 13.4, cues: [
    ['child', 0.4, 0, { up: 1 }], ['child', 0.4, 1.6, { dx: 14, z: 0.42, size: 1 }, 'even'], ['child', 2, 0, { pose: 'brings', face: -1 }], ['child', 2.1, 0.5, { turn: -26 }], ['child', 3.7, 0.5, { turn: 0 }], ['cup-1', 2.4, 0, { up: 1 }], ['cup-1', 2.4, 0.4, { show: 1 }], ['cup-1', 2.8, 0.6, { y: 12 }], ['cup-1/glow', 3.4, 0.6, { show: 1 }], ['cup-1', 3.6, 0.6, { y: -24 }], ['child', 4.2, 0, { face: 1 }], ['child', 4.4, 3, { dx: 0, z: 0.02, size: 1.8 }, 'even'], ['child', 4.4, 0, { steps: 1 }], ['cup-1', 4.4, 3, { dx: 0, y: -52, z: 0.01, size: 0.7 }, 'even'], ['child', 7.4, 0, { steps: 0 }], ['cup-1', 7.8, 1.2, { y: -44, size: 0.96 }, 'pop'], ['cup-1/glow', 9, 2, { size: 1.9 }], ['child', 9.4, 0, { jumps: 5 }], ['child', 10.4, 0, { jumps: 0 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('river/glints').y += (time * 26) % 30; of('light').size *= 1 + 0.03 * swing(time, 1.4);
  if (beat === HEALS || beat === COME) for (const [i, name] of WOOD.entries()) of(`${name}/crown`).turn += 1.2 * swing(time, 1.1, i);
  if (beat === HEALS) for (const [i, name] of LEAVES.entries()) { of(name).x += 16 * swing(time, 2.2, i); of(name).turn += 24 * swing(time, 2.2, i + 1); }
  if (beat === RUNS || beat === COME) for (const [i, name] of OPENS.entries()) of(name).turn += 2.4 * swing(time, 1.3, i);
  if (beat === COME) of('cup-1').turn += 1.4 * swing(time, 1.6);
}
