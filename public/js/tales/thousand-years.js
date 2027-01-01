// The thousand years, Revelation 20,1–6 (docs/claude/vandring.md). He who threw down a third of the stars is taken by one
// angel with a key and a chain. Then those who lost everything for what they believed are alive, and sit on thrones.
import { acts, each, lent, limbs, row, swing, thump } from '../walk-kit.js';


const WITNESSES = ['w1', 'w2', 'w3', 'w4'], SEATS = row('chairs', 5), HEADS = limbs('dragon/h', 7), SUNS = [0, 1, 2, 3];

export const beside = { story: 'satan-bundet-for-tusen-aar', verse: '66.20.2', sky: 'night', land: 'desert' };
export const clears = true;

export const cast = {
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, sand: { is: 'pillar-cloud-fire/dunes', behind: true, over: 1, sharp: 0.5 }, track: { is: 'prodigal-son/track', behind: true, over: 2, sharp: 0.5 }, jailer: acts('mikael', 'points holds=hold+chain throws=reach strikes=thrust', { over: 9, lit: true }), key: { is: '#keys@80,80*1.3', over: 11, lit: true }, chain: { over: 10, lit: true }, dragon: { is: 'woman-dragon/dragon', over: 6, sharp: 1.1 }, bond: { over: 7 }, 'deep-pit': { over: 3 }, pitlid: { over: 8 },
  ...lent('prodigal-son', ['groves'], { behind: true, over: 2, sharp: 0.5 }), ...each(SEATS, (i) => (i ? { like: 'chairs-1', over: 4 } : { over: 4 })), christ: acts('jesus', 'sits=throne stands=bless', { over: 7, lit: true }), halo: { is: 'jesus-birth/glow', over: 3, lit: true }, ...each(WITNESSES, (i) => acts(['man4:linen/linen', 'woman2:linen/linen', 'old3:linen/linen', 'young2:linen/linen'][i], 'lies stands raises=raise sits=throne', { over: 6, lit: true })), vine: { is: 'harvest-winepress/vine-1', over: 3 }, 'vine-2': { like: 'vine', limbs: true, over: 3 }, shaft: { is: 'saul-conversion/shaft', over: 2, lit: true, sharp: 0.5 },
};

export const first = {
  ridge: { z: 1.5 }, sand: { z: 1.02, wide: 1.25 }, track: { z: 0.66 }, groves: { z: 1.05 }, jailer: { dx: -40, y: -760, z: 0.42, size: 1.2, pose: 'holds' }, key: { dx: 18, y: -850, z: 0.41 }, chain: { dx: -10, y: -800, z: 0.4, size: 0.7 }, dragon: { dx: 76, z: 0.52, size: 1 }, bond: { dx: 76, y: -16, z: 0.51, size: 0.9, show: 0 }, 'deep-pit': { dx: 30, z: 0.36, size: 0.2, show: 0 }, pitlid: { dx: -230, x: -60, y: 2, z: 0.35, size: 1 }, 'pitlid/seal': { show: 0 },
  ...each(SEATS, (i) => ({ dx: (i - 2) * 70, z: 0.5 - Math.abs(i - 2) * 0.05, size: i === 2 ? 1.16 : 0.96 })), christ: { dx: 0, z: 0.46, size: 1.04, show: 0, pose: 'sits' }, halo: { dx: 0, y: -90, z: 0.56, size: 1.4, show: 0 }, ...each(WITNESSES, (i) => ({ dx: [-140, -70, 70, 140][i], z: [0.3, 0.34, 0.34, 0.3][i], face: i < 2 ? 1 : -1 })), vine: { dx: -150, z: 0.78, size: 0.2, show: 0 }, 'vine-2': { dx: 150, z: 0.78, size: 0.2, show: 0 }, shaft: { dx: 0, y: 0, z: 0.6, show: 0 }, world: { far: 0 }, sky: { is: 'night' },
};

export const beats = [
  // «An angel came down from heaven with the key to the abyss and a great chain in his hand. He seized the dragon, the old serpent, and bound him for a thousand years. He threw him into the abyss, and locked it, and put a seal on it.»
  { verse: '66.20.1-3', lasts: 17, cues: [
    ['ridge sand track', 0, 0.6, { up: 1 }], ['dragon', 0.4, 0.5, { up: 1 }], ['jailer key chain', 1, 0, { up: 1 }], ['jailer', 1, 2, { y: -230 }, 'out'], ['key', 1, 2, { y: -320 }, 'out'], ['chain', 1, 2, { y: -270 }, 'out'], [HEADS.join(' '), 3.2, 0.5, { turn: -12 }], ['jailer', 4, 0, { pose: 'throws' }], ['chain', 4, 1, { dx: 76, y: -60, z: 0.5, size: 1, turn: 360 }, 'fall'], ['chain', 5, 0.2, { show: 0 }], ['bond', 5, 0, { up: 1 }], ['bond', 5, 0.3, { show: 1 }, 'pop'], ...thump(5, 7), ...HEADS.map((name, i) => [name, 5.1, 0.7, { turn: [-20, 20, -16, 16, -10, 10, 0][i], size: 0.86 }, 'fall']), ['dragon/wing', 5.1, 0.6, { wide: 0.5 }], ['jailer', 5.6, 0, { pose: 'points' }], ['deep-pit', 6.2, 0, { up: 1 }], ['key', 6, 0.7, { dx: 30, y: -30 }, 'fall'], ['key', 6.8, 0.3, { show: 0 }], ['deep-pit', 6.8, 0.8, { show: 1, size: 1 }, 'pop'], ['dragon bond', 7.8, 0.8, { dx: 30, y: -160, z: 0.37 }, 'out'], ['dragon bond', 8.7, 0.9, { y: 30, size: 0.24, turn: 120 }, 'fall'], ['dragon bond', 9.5, 0.2, { show: 0 }], ...thump(9.6, 9),
    ['jailer', 9.6, 0, { pose: 'strikes' }], ['pitlid', 9.9, 0, { up: 1 }], ['pitlid', 10, 1.5, { dx: 30, x: 0, y: -2 }, 'smooth'], ...thump(11.5, 6), ['key', 11.8, 0, { dx: -20, y: -200 }], ['key', 11.8, 0.3, { show: 1 }], ['key', 12.1, 0.7, { dx: 30, y: -40 }], ['key', 12.9, 0.5, { turn: 90 }], ['key', 13.5, 0.4, { show: 0 }], ['pitlid/seal', 13.6, 0, { size: 2.4 }], ['pitlid/seal', 13.6, 0.5, { show: 1, size: 1 }, 'fall'], ...thump(14.1, 4), ['sky', 13, 3, 'dawn'], ['jailer', 14.8, 1.4, { y: -760 }, 'fall'],
  ] },
  // «I saw thrones. And those who had been killed for the witness of Jesus and had not worshipped the beast came to life and reigned with Christ for a thousand years. This is the first resurrection.»
  { verse: '66.20.4-6', lasts: 17.4, cues: [
    ['deep-pit pitlid jailer key chain', 0, 0.6, { up: 0 }], ['sand', 0.1, 0.5, { up: 0 }], ['groves', 0.1, 0.5, { up: 1 }], [SEATS.join(' '), 0.5, 0.5, { up: 1 }, 'smooth', 0.1], [WITNESSES.join(' '), 0.5, 0.4, { up: 1 }], ['halo christ', 1.6, 0, { up: 1 }], ['halo', 1.6, 1, { show: 0.9 }], ['christ', 1.8, 0.8, { show: 1 }], ['shaft', 2.6, 0, { up: 1 }], ['shaft', 2.6, 1, { show: 0.6 }], ...WITNESSES.flatMap((name, i) => [[name, 3.8 + i * 0.5, 0, { pose: 'stands' }], [name, 4.8 + i * 0.5, 0, { pose: 'raises' }]]), ['sky', 3, 3, 'morning'], ['shaft', 7, 1, { show: 0 }], ...WITNESSES.flatMap((name, i) => [[name, 7.4 + i * 0.2, 1, { dx: [-140, -70, 70, 140][i], z: [0.38, 0.43, 0.43, 0.38][i] }], [name, 8.4 + i * 0.2, 0, { pose: 'sits' }]]), ['vine vine-2', 8.6, 0, { up: 1, show: 1 }], ['vine vine-2', 8.8, 6, { size: 1 }, 'smooth'], ...SUNS.flatMap((i) => [['sky', 9.2 + i * 1.8, 0.8, i % 2 ? 'gold' : 'dusk'], ['sky', 10.1 + i * 1.8, 0.8, i % 2 ? 'day' : 'morning']]),
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  HEADS.forEach((name, i) => { of(name).turn += (beat ? 0 : since > 5 ? 3 : 7) * swing(time, since > 5 ? 3.4 : 1.9, i * 1.1); }); of('dragon/tail').turn += 5 * swing(time, 1.3); of('halo').size *= 1 + 0.03 * swing(time, 1.8); of('pitlid/seal').size *= 1 + 0.03 * swing(time, 2);
}
