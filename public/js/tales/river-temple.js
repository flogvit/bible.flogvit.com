// The river from the temple, Ezekiel 47,1–12 (docs/claude/vandring.md). It begins as something you could step over.
// Nothing runs into it on the way, and it gets deeper and deeper.
import { acts, each, lent, row, swing } from '../walk-kit.js';

const [DEEP, SEA] = [1, 2];
const WOODS = row('lifewood', 7), FISH = row('leaper', 5), LEAVES = row('healleaf', 3);

export const beside = { story: 'den-hellige-elven-fra-tempelet', verse: '26.47.9', sky: 'morning', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), temple: { is: 'temple-dedication/house', over: 3, sharp: 1.2 }, trickle: { over: 4 }, deepwater: { behind: true, over: 9, sharp: 0.6 }, bronze: acts('man:saffron/linen', 'walks points stands=hold', { over: 7, lit: true }), cord: { is: 'new-temple/cord', over: 8, lit: true }, seer: acts('esekiel', 'stands bends walks raises=raise wonders reaches', { over: 7 }), ...each(WOODS, (i) => (i ? { like: 'lifewood-1', limbs: true, over: 4 } : { over: 4 })),
  saltsea: { behind: true, over: 5, sharp: 0.5 }, sand: { is: 'pillar-cloud-fire/dunes', behind: true, over: 1, sharp: 0.5 }, ...each(FISH, (i) => (i ? { like: 'leaper-1', over: 6 } : { over: 6 })), fisher: acts('fisher', 'pulls stands cheers', { over: 8 }), fisher2: acts('fisher2', 'pulls stands cheers', { over: 8 }), net: { is: '#net@80,80', over: 9 }, ...each(LEAVES, (i) => (i ? { like: 'healleaf-1', over: 11, lit: true } : { over: 11, lit: true })), sick: acts('beggar', 'sits stands cheers', { over: 7 }), child: acts('child2', 'stands=child eats=childhold+fruit cheers=childup', { over: 8, shadow: 18 }),
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66, wide: 1.4 }, temple: { dx: -60, z: 0.7, size: 1.1 }, trickle: { dx: -56, y: 2, z: 0.64, size: 1, wide: 0.02, show: 0 }, deepwater: { y: 120, z: 0.25 }, bronze: { dx: 92, z: 0.34, size: 1.08 }, cord: { dx: 90, y: -50, z: 0.33, wide: 0.05, show: 0 }, seer: { dx: -14, z: 0.3 }, ...each(WOODS, (i) => ({ dx: [-176, -96, -16, 62, 140, -140, 110][i], z: i < 5 ? 0.6 : 0.42, size: 0.1, show: 0 })), ...each(WOODS.map((name) => `${name}/fruit`), () => ({ show: 0 })),
  saltsea: { z: 0.6 }, 'saltsea/fresh': { show: 0 }, sand: { z: 1.02, wide: 1.25 }, ...each(FISH, (i) => ({ dx: -140 + i * 70, y: 40, z: 0.5, size: 0.9, show: 0 })), fisher: { dx: -120, z: 0.3 }, fisher2: { dx: 126, z: 0.3, face: -1 }, net: { dx: 0, y: -6, z: 0.34, size: 1.3, show: 0 }, ...each(LEAVES, (i) => ({ dx: -70 + i * 60, y: -200, z: 0.28, show: 0 })), sick: { dx: 40, z: 0.34, face: -1, pose: 'sits' }, child: { dx: -46, z: 0.28 }, world: { far: 0 }, sky: { is: 'morning' },
};
const LAND = 'ridge groves track', FOREST = WOODS.join(' ');
/** A thousand cubits on: the cord goes out, they go through it, and the water reaches higher. */
const deeper = (n, t, y) => [['cord', t, 0, { up: 1, wide: 0.05, show: 1 }], ['cord', t, 0.8, { wide: 0.6 }, 'out'], ['cord', t + 1.2, 0.5, { show: 0 }], ['seer', t + 0.6, 0, { pose: 'walks' }], ['bronze', t + 0.4, 0, { pose: 'walks' }], ['track', t + 0.6, 1.8, { dx: -n * 150 }, 'even'], ['groves', t + 0.6, 1.8, { dx: -n * 60 }, 'even'], ['ridge', t + 0.6, 1.8, { dx: -n * 24 }, 'even'], ['deepwater', t + 0.6, 1.8, { y }, 'smooth'], ['seer', t + 2.4, 0, { pose: 'stands' }], ['bronze', t + 2.4, 0, { pose: 'points' }]];

export const beats = [
  // «Water was coming out from under the threshold of the temple, toward the east.»
  { verse: '26.47.1-2', lasts: 9, cues: [
    [LAND, 0, 0.5, { up: 1 }], ['temple', 0.2, 0.5, { up: 1 }], ['seer bronze', 0.5, 0.4, { up: 1 }], ['trickle', 2, 0, { up: 1, show: 1 }], ['trickle', 2, 3.6, { wide: 1 }, 'even'], ['bronze', 3, 0, { pose: 'points' }], ['seer', 4, 0, { pose: 'bends' }],
  ] },
  // «He measured a thousand cubits and led me through the water: it reached my ankles. Another thousand: my knees. Another: my hips. Another: a river I could not cross, water to swim in.»
  { verse: '26.47.3-5', lasts: 15, cues: [
    ['temple', 0.6, 2, { dx: -430, x: -60 }, 'even'], ['trickle', 0.6, 2, { dx: -330, x: -60 }, 'even'], ['deepwater', 0.4, 0, { up: 1, y: 30 }], ['seer', 0.2, 0, { pose: 'stands' }], ...deeper(1, 0.4, -14), ...deeper(2, 3.6, -44), ...deeper(3, 6.8, -78), ...deeper(4, 10, -124), ['seer', 12.6, 0, { pose: 'raises' }],
  ] },
  // «Have you seen this? On the bank stood very many trees, on both sides. The water runs down to the sea, and the water there is healed. Everything lives where the river comes, and there are very many fish. Fishermen shall stand beside it.»
  { verse: '26.47.6-10', lasts: 16, cues: [
    ['seer bronze', 0, 0.6, { show: 0 }], ['deepwater', 0, 1.6, { y: 30 }], ['temple trickle', 0, 0, { up: 0 }], [FOREST, 0.6, 0, { up: 1 }], ...WOODS.flatMap((name, i) => [[name, 0.7 + i * 0.22, 0.2, { show: 1 }], [name, 0.7 + i * 0.22, 1.4, { size: 1 }, 'pop']]), [FOREST, 4.4, 0.7, { show: 0 }], ['deepwater', 4.4, 0.8, { y: 140 }], ['groves track', 4.6, 0.5, { up: 0 }], ['sand saltsea', 4.7, 0.6, { up: 1 }], ['sky', 4.4, 1, 'fog'], ['saltsea/fresh', 6, 2.4, { show: 1 }], ['sky', 6.4, 2, 'day'], [FISH.join(' '), 7.6, 0, { up: 1 }], ...FISH.flatMap((name, i) => [0, 2.6].flatMap((d) => [[name, 7.8 + i * 0.4 + d, 0, { y: 30, turn: -40, show: 1 }], [name, 7.8 + i * 0.4 + d, 0.6, { y: -80, turn: 0, dx: -124 + i * 70 }, 'out'], [name, 8.4 + i * 0.4 + d, 0.6, { y: 40, turn: 50, dx: -106 + i * 70 }, 'fall'], [name, 9 + i * 0.4 + d, 0.1, { show: 0 }]])), ['fisher fisher2', 8.6, 0.4, { up: 1 }, 'pop', 0.14], ['fisher fisher2', 9.6, 0, { pose: 'pulls' }], ['net', 10.4, 0, { up: 1 }], ['net', 10.4, 0.8, { show: 1 }], ['net', 11.4, 1.6, { y: -24, size: 1.6 }, 'pop'], ['fisher', 13.4, 0, { pose: 'cheers' }], ['fisher2', 13.8, 0, { pose: 'cheers' }],
  ] },
  // «Every month they shall bear new fruit, for the water comes from the sanctuary. The fruit shall be food, and the leaves shall heal.»
  { verse: '26.47.11-12', lasts: 12, cues: [
    [`saltsea sand fisher fisher2 net ${FISH.join(' ')}`, 0, 0.5, { up: 0 }], ['groves track', 0, 0, { dx: 0 }], ['groves track', 0.1, 0.5, { up: 1 }], [FOREST, 0.2, 0.7, { show: 1 }], ['deepwater', 0.2, 1, { y: 34 }], ['sick child', 0.6, 0.4, { up: 1 }, 'pop', 0.14], ...WOODS.map((name, i) => [`${name}/fruit`, 1.6 + i * 0.4, 0.5, { show: 1 }]), ...WOODS.flatMap((name, i) => [[`${name}/fruit`, 5 + i * 0.1, 0.5, { show: 0 }], [`${name}/fruit`, 6.4 + i * 0.3, 0.5, { show: 1 }]]), ['child', 5, 0, { pose: 'eats' }], [LEAVES.join(' '), 5.4, 0, { up: 1 }], ...LEAVES.flatMap((name, i) => [[name, 5.6 + i * 0.5, 0.3, { show: 1 }], [name, 5.6 + i * 0.5, 2.4, { dx: 30 + i * 12, y: -70 + i * 16, turn: 220 - i * 60 }, 'smooth'], [name, 9 + i * 0.1, 0.6, { show: 0 }]]), ['sick', 8.6, 0, { pose: 'stands' }], ['sick', 9.8, 0, { pose: 'cheers' }], ['child', 10.2, 0, { pose: 'cheers' }], ['sky', 7, 4, 'gold'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) { of('deepwater').dx += 24 * swing(time, 0.7); of('deepwater').y += 2 * swing(time, 1.6); WOODS.forEach((name, i) => { of(`${name}/crown`).turn = 1.4 * swing(time, 1.2, i); of(`${name}/fruit`).turn = 1.4 * swing(time, 1.2, i); }); if (beat === DEEP) of('cord').y += 2 * swing(time, 2); if (beat === SEA) of('net').turn = 2 * swing(time, 2.4); }
