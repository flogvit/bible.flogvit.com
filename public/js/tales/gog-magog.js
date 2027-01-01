// Gog and Magog, Revelation 20,7–10 (docs/claude/vandring.md). He gets out one last time, and as many as the sand come. In
// the middle are a few tents and a city that is loved, and nobody there has a weapon.
import { acts, each, limbs, row, swing, thump } from '../walk-kit.js';

const [OUT, ROUND] = [0, 1];
const HORDES = row('horde', 12), HEADS = limbs('dragon/h', 7), FEW = ['keeper', 'mother', 'child'];

export const beside = { story: 'satan-slippes-los-og-gog-og-magog', verse: '66.20.8', sky: 'dusk', land: 'desert' };
export const clears = true;

export const cast = {
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, sand: { is: 'pillar-cloud-fire/dunes', behind: true, over: 1, sharp: 0.5 }, track: { is: 'prodigal-son/track', behind: true, over: 2, sharp: 0.5 }, 'deep-pit': { is: 'thousand-years/deep-pit', over: 3 }, pitlid: { is: 'thousand-years/pitlid', over: 5 }, dragon: { is: 'woman-dragon/dragon', over: 6, sharp: 1.1 }, ...each(HORDES, (i) => (i < 2 ? { over: 7 } : { like: `horde-${(i % 2) + 1}`, over: 7 })), belovedcity: { over: 4, lit: 'glow', sharp: 1.1 }, keeper: acts('man4', 'holds=hold+lamp raises=raise', { over: 8, lit: true }), mother: acts('woman2', 'kneels=plead stands raises=raise', { over: 8 }), child: acts('child2', 'stands=child cheers=childup', { over: 9, shadow: 18 }), firerain: { over: 9, lit: true }, firelake: { is: 'white-horse/firelake', behind: true, over: 10, lit: true, sharp: 0.6 },
};

/** Round the city, near ones and far ones. */
const RING = HORDES.map((_, i) => ({ dx: [-196, 196, -130, 130, -196, 196, -60, 60, -150, 150, -210, 210][i], z: [0.5, 0.5, 0.94, 0.94, 0.72, 0.72, 1, 1, 0.3, 0.3, 0.9, 0.9][i] }));
export const first = {
  ridge: { z: 1.5 }, sand: { z: 1.02, wide: 1.25 }, track: { z: 0.66 }, 'deep-pit': { dx: 0, z: 0.44 }, pitlid: { dx: 0, y: -2, z: 0.43 }, dragon: { dx: 0, y: 30, z: 0.42, size: 0.2, show: 0 }, ...each(HORDES, (i) => ({ dx: i % 2 ? 420 : -420, x: i % 2 ? 90 : -90, z: RING[i].z })), belovedcity: { dx: 0, z: 0.72, size: 1.34 }, keeper: { dx: -62, z: 0.5 }, mother: { dx: 60, z: 0.5, face: -1 }, child: { dx: 4, z: 0.46 }, firerain: { dx: 0, z: 0.46, show: 0 }, 'firerain/all': { tall: 0.02 }, 'firerain/blaze': { show: 0, size: 0.4 }, firelake: { y: 260, z: 0.24, wide: 1.3 }, world: { far: 0 }, sky: { is: 'dusk' },
};
const ALL = HORDES.join(' ');

export const beats = [
  // «When the thousand years are over, Satan will be let loose from his prison. He will go out to lead the nations astray at the four corners of the earth, and gather them for war, as many as the sand of the sea.»
  { verse: '66.20.7-8', lasts: 12, cues: [
    ['ridge sand track', 0, 0.6, { up: 1 }], ['deep-pit pitlid', 0.3, 0.5, { up: 1 }], ...thump(1.2, 5), ['pitlid/seal', 1.6, 0.6, { show: 0, size: 1.6 }], ...thump(2, 7), ['pitlid', 2, 1.1, { y: -130, dx: 130, turn: 46, show: 0 }, 'out'], ['dragon', 2.6, 0, { up: 1 }], ['dragon', 2.6, 0.2, { show: 1 }], ['dragon', 2.6, 1.6, { y: -10, size: 1.1, dx: 6 }, 'pop'], ['sky', 2.6, 2, 'red'], [ALL, 5, 0, { up: 1 }], ...HORDES.map((name, i) => [name, 5.2 + i * 0.3, 2.6, { dx: RING[i].dx, x: 0 }, 'even']), ['deep-pit', 5.4, 0.8, { show: 0 }], ['dragon', 8.6, 1.4, { z: 1.1, dx: 130, size: 1, y: 0 }],
  ] },
  // «They surrounded the camp of the saints and the city he loves. But fire came down from heaven and consumed them.»
  { verse: '66.20.9', lasts: 12.6, cues: [
    ['belovedcity', 0.2, 0.6, { up: 1 }], [FEW.join(' '), 0.6, 0.4, { up: 1 }, 'pop', 0.14], ['sky', 0, 1.6, 'night'], ['world', 0, 1.6, { night: 0.16 }], ...HORDES.map((name, i) => [name, 1.2 + (i % 4) * 0.1, 3, { dx: RING[i].dx * (i > 7 ? 0.86 : 0.82) }, 'even']), ['belovedcity/glow', 3.4, 1.4, { size: 1.24 }], ['firerain', 5.6, 0, { up: 1, show: 1 }], ['firerain/all', 5.6, 0.6, { tall: 1 }, 'fall'], ['firerain/blaze', 6.2, 0.5, { show: 1, size: 1.1 }, 'pop'], ...thump(6.2, 9), ['sky', 5.8, 0.9, 'red'], ['world', 5.8, 0.9, { night: 0 }], [ALL, 6.5, 1.1, { show: 0 }, 'smooth', 0.05], ['firerain/all', 7.4, 0.8, { show: 0 }], ['firerain/blaze', 8.6, 1.2, { size: 0.5, show: 0 }], ['sky', 9, 2, 'dawn'], ['mother', 9.4, 0, { pose: 'raises' }], ['keeper', 9.8, 0, { pose: 'raises' }], ['child', 10.1, 0, { pose: 'cheers' }],
  ] },
  // «And the devil, who had led them astray, was thrown into the lake of fire and sulphur, where the beast and the false prophet are.»
  { verse: '66.20.10', lasts: 8.4, cues: [
    [`belovedcity firerain ${FEW.join(' ')}`, 0, 0.6, { up: 0 }], ['sky', 0.2, 1, 'silent'], ['firelake', 0.4, 0, { up: 1 }], ['firelake', 0.4, 1.4, { y: 0 }, 'out'], ['dragon', 0.2, 0, { z: 0.5, dx: 70, size: 1, y: -760, turn: 30 }], ['dragon', 1.4, 1.7, { y: -60, dx: 10, turn: 160 }, 'fall'], ['dragon', 3.1, 1.3, { y: 220, turn: 210 }, 'fall'], ...thump(3.1, 10), ['firelake/back firelake/front', 3.1, 0.4, { tall: 1.6 }, 'out'], ['firelake/back firelake/front', 3.6, 1.4, { tall: 1 }], ['dragon', 4.4, 0.2, { show: 0 }], ['firelake', 5.6, 2, { y: 40 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  HEADS.forEach((name, i) => { of(name).turn += 7 * swing(time, 2, i * 1.1); }); of('dragon/tail').turn += 5 * swing(time, 1.3); HORDES.forEach((name, i) => { of(name).y -= (beat === OUT && since > 5) || (beat === ROUND && since < 4.4) ? 3 * Math.abs(swing(time, 5, i)) : 0; });
  of('belovedcity/glow').size *= 1 + 0.02 * swing(time, 1.6); of('firelake/back').tall = 1 + 0.14 * swing(time, 6); of('firelake/front').tall = 1 + 0.14 * swing(time, 7, 1); of('firerain/blaze').tall = 1 + 0.14 * swing(time, 8);
}
