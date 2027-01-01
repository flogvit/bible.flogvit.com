// Daniel's prayer and the seventy weeks, Daniel 9 (docs/claude/vandring.md). He is still praying when the answer comes:
// it was sent when he began. What it says about the city is told here as he was told it, and not worked out.
import { acts, each, lent, row, swing, thump } from '../walk-kit.js';

const WALLS = ['w1', 'w2', 'w3', 'w4', 'roof', 'door', 'jachin', 'boaz'], WEEKS = row('week', 7);

export const beside = { story: 'gabriels-visjon-om-de-sytti-ukene', verse: '27.9.23', sky: 'evening', land: 'city' };
export const clears = true;

export const cast = {
  room: { is: 'annunciation/room', behind: true, over: 0, sharp: 0.7 }, daniel: acts('daniel', 'sits=sit holds=hold+scroll stands', { over: 8 }), praying: acts('daniel:sack', 'kneels=plead weeps=sad falls=bow raises=raise wonders', { over: 8 }), wescroll: { is: 'ezekiel-scroll/wescroll', over: 6, lit: true }, ...lent('haggai-zechariah', ['mound', 'wreck'], { behind: true, over: 1, sharp: 0.5 }), ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, gabriel: acts('gabriel', 'points speaks reaches', { over: 9, lit: true }), halo: { is: 'jesus-birth/glow', over: 5, lit: true }, smoke: { is: 'lamb-scroll/bowl-1', over: 6, lit: true },
  house: { is: 'temple-dedication/house', over: 3, lit: 'glow', sharp: 1.1 }, ...each(WEEKS, (i) => (i ? { like: 'week-1', over: 10, lit: true } : { is: 'ram-goat/thrown-1', over: 10, lit: true })), anointed: { is: 'letter-smyrna/lifecrown', over: 7, lit: true }, flood: { is: 'harvest-winepress/redflow', behind: true, over: 6, sharp: 0.5 },
};

export const first = {
  room: { z: 0.54 }, daniel: { dx: -50, z: 0.3, pose: 'stands' }, praying: { dx: -50, z: 0.3, show: 0 }, wescroll: { dx: 60, y: -250, z: 0.4, size: 1, show: 0 }, 'wescroll/sheet': { tall: 0.05 }, 'wescroll/foot': { y: -92 }, mound: { z: 0.9 }, wreck: { z: 0.84 }, ridge: { z: 1.5 }, gabriel: { dx: 330, x: 60, y: -380, z: 0.4, size: 1.1, face: -1 }, halo: { dx: 30, y: -120, z: 0.5, size: 1.6, show: 0 }, smoke: { dx: 86, z: 0.36, size: 0.9 }, 'smoke/smoke': { size: 0.5, show: 0 },
  house: { dx: 20, z: 0.8, size: 1.04 }, 'house/glow': { show: 0 }, ...Object.fromEntries(WALLS.map((name) => [`house/${name}`, { show: 0, y: -70 }])), ...each(WEEKS, (i) => ({ dx: -150 + i * 50, y: -470, z: 0.6, size: 1.3, show: 0 })), anointed: { dx: 20, y: -620, z: 0.6, size: 1.3, show: 0 }, flood: { y: 220, z: 0.5 }, world: { far: 0, bare: 1 }, sky: { is: 'evening' },
};

export const beats = [
  // «I studied in the books the number of years that the word of the Lord to the prophet Jeremiah had set for Jerusalem to lie in ruins: seventy years.»
  { verse: '27.9.1-3', lasts: 10, cues: [
    ['room', 0, 0.5, { up: 1 }], ['daniel', 0.3, 0.4, { up: 1 }], ['daniel', 1, 0, { pose: 'holds' }], ['wescroll', 1.8, 0, { up: 1 }], ['wescroll', 1.8, 0.5, { show: 1 }], ['wescroll/sheet', 2.2, 1.6, { tall: 1 }, 'smooth'], ['wescroll/foot', 2.2, 1.6, { y: 0 }, 'smooth'], ['ridge mound wreck', 4.6, 0, { up: 1, show: 0 }], ['room', 4.8, 1.4, { show: 0 }], ['world', 5, 0, { bare: 0 }], ['ridge mound wreck', 4.8, 1.4, { show: 1 }], ['wescroll', 6, 1, { show: 0 }], ['praying', 6.6, 0, { up: 1, pose: 'weeps' }], ['praying', 6.6, 0.8, { show: 1 }], ['daniel', 6.8, 0.8, { show: 0 }],
  ] },
  // «I turned to the Lord in prayer, in sackcloth and ashes. We have sinned. Lord, hear! Lord, forgive! For the sake of your own name, do not wait.»
  { verse: '27.9.4-19', lasts: 11, cues: [
    ['praying', 0.6, 0, { pose: 'falls' }], ['praying', 3.4, 0, { pose: 'kneels' }], ['sky', 1, 4, 'dusk'], ['praying', 6, 0, { pose: 'raises' }], ['praying', 8.6, 0, { pose: 'kneels' }],
  ] },
  // «While I was still speaking in prayer, Gabriel came to me, flying swiftly, at the time of the evening offering. When you began to pray, a word went out. You are greatly loved.»
  { verse: '27.9.20-23', lasts: 11, cues: [
    ['smoke', 0.3, 0.4, { up: 1 }], ['smoke/smoke', 0.6, 2, { show: 1, size: 1.4 }], ['gabriel', 0.6, 0, { up: 1 }], ['gabriel', 0.7, 1.6, { dx: 30, x: 0, y: -4, z: 0.36 }, 'out'], ['halo', 2, 0, { up: 1 }], ['halo', 2, 1.2, { show: 0.8 }], ['gabriel', 3, 0, { pose: 'reaches' }], ['praying', 3.8, 0, { pose: 'wonders' }], ['gabriel', 6, 0, { pose: 'speaks' }], ['sky', 4, 4, 'starry'],
  ] },
  // «Seventy weeks. Jerusalem shall be built again, in hard times. Then an anointed one shall be cut off and have nothing, and the city and the sanctuary shall be destroyed. The end comes like a flood.»
  { verse: '27.9.24-27', lasts: 17, cues: [
    ['smoke', 0, 0.5, { show: 0 }], ['halo', 0, 0.8, { show: 0 }], ['gabriel', 0.2, 1, { dx: 120, z: 0.42 }], ['praying', 0.2, 1, { dx: -124 }], ['gabriel', 0.4, 0, { pose: 'points' }], [WEEKS.join(' '), 1, 0, { up: 1 }], ...WEEKS.map((name, i) => [name, 1 + i * 0.3, 0.4, { show: 1 }, 'pop']), ['house', 2.4, 0, { up: 1 }], ['house', 2.4, 0.4, { show: 1 }], ['wreck', 2.4, 1.2, { show: 0 }], ...WALLS.flatMap((name, i) => [[`house/${name}`, 2.8 + i * 0.36, 0.2, { show: 1 }], [`house/${name}`, 2.8 + i * 0.36, 0.5, { y: 0 }, 'fall']]), ['sky', 3, 3, 'morning'], ['house/glow', 6, 0.8, { show: 1 }], ['anointed', 6.6, 0, { up: 1 }], ['anointed', 6.6, 0.8, { show: 1 }], ['anointed', 6.6, 1.8, { y: -330 }, 'smooth'], ['anointed', 9.4, 0.25, { show: 0, size: 0.7 }, 'fall'], ...thump(9.4, 5), ['sky', 9.4, 1.4, 'storm'], ['house/glow', 9.6, 0.6, { show: 0 }], ['flood', 11, 0, { up: 1 }], ['flood', 11, 3, { y: -30 }, 'smooth'], ...['roof', 'w4', 'w3', 'w2', 'jachin', 'boaz', 'door', 'w1'].map((name, i) => [`house/${name}`, 12 + i * 0.22, 1, { y: 80, turn: [6, -5, 4, -6, 10, -9, 3, -2][i], show: 0 }, 'fall']), ...thump(12.4, 6), ...thump(13.4, 5), [WEEKS.join(' '), 13, 1, { show: 0 }], ['flood', 14.6, 2, { y: 220 }], ['praying', 13, 0, { pose: 'weeps' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { of('halo').size *= 1 + 0.03 * swing(time, 1.8); of('smoke/smoke').dx += 2 * swing(time, 1.1); of('anointed/glow').size *= 1 + 0.05 * swing(time, 2); of('flood').dx += 24 * swing(time, 0.8); WEEKS.forEach((name, i) => { of(name).size *= 1 + 0.12 * swing(time, 2, i); }); of('gabriel').y += 4 * swing(time, 1.8); }
