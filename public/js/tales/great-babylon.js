// The woman on the scarlet beast, Revelation 17 (docs/claude/vandring.md). She is a city, and the angel says so. What
// carries her is also what ends her.
import { acts, each, lent, limbs, row, swing, thump } from '../walk-kit.js';


const NECKS = limbs('scarlet/h', 7), HILLS = limbs('sevenhills/m', 7), KINGS = row('king', 5), TRIBES = row('tribe', 4), HERS = 'woman cup';

export const beside = { story: 'dommen-over-babylon-den-store-skjogen', verse: '66.17.3', sky: 'dusk', land: 'desert' };
export const clears = true;

export const cast = {
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, sand: { is: 'pillar-cloud-fire/dunes', behind: true, over: 1, sharp: 0.5 }, manywaters: { behind: true, over: 6 }, scarlet: { over: 5, sharp: 1.3 }, woman: acts('queen:purple/red', 'sits=sit falls=lie raises=raise', { over: 6, lit: true, shadow: 0 }), cup: { is: 'three-angels/cup', over: 8, lit: true }, guide: acts('angel', 'points speaks', { over: 8, lit: true }), john: acts('old:linen/linen', 'walks stands wonders looks=up', { over: 9 }),
  sevenhills: { over: 2, sharp: 0.7 }, ...each(KINGS, (i) => acts(['king', 'king2', 'king3', 'king4', 'youngking'][i], 'stands strikes=one+sword kneels=plead', { over: 8 })), lamb: { is: 'lamb-scroll/lamb', over: 7, lit: true }, ...each(TRIBES, (i) => (i < 3 ? { is: `sealed-144/tribe-${i + 1}`, over: 7 } : { like: 'tribe-1', limbs: true, over: 7 })), babel: { is: 'three-angels/babel', over: 4, lit: 'glow', sharp: 1.1 }, blazing: { over: 7, lit: true },
};

export const first = {
  ridge: { z: 1.5 }, sand: { z: 1.02, wide: 1.25 }, manywaters: { z: 0.34 }, scarlet: { dx: 16, z: 0.6, size: 1.16 }, woman: { dx: -12, y: -82, z: 0.59, size: 0.77 }, cup: { dx: 17, y: -152, z: 0.58, size: 0.3 }, 'cup/flame': { show: 0 }, guide: { dx: -300, x: -60, y: -60, z: 0.36, pose: 'points' }, john: { dx: -300, x: -60, z: 0.28, pose: 'walks' }, sevenhills: { dx: 0, z: 0.96, size: 1.1 }, ...each(HILLS, () => ({ y: 150 })), ...each(KINGS, (i) => ({ dx: -150 + i * 76, z: 0.3 - (i % 2) * 0.06, face: i < 2 ? 1 : -1 })), lamb: { dx: 0, y: -330, z: 0.5, size: 1, show: 0 }, ...each(TRIBES, (i) => ({ dx: -138 + i * 92, z: 0.28, show: 0 })), ...each(TRIBES.map((name) => `${name}/marks`), () => ({ show: 0 })), babel: { dx: 6, z: 0.52, size: 1.16, show: 0 }, 'babel/dust': { show: 0 }, blazing: { dx: 6, z: 0.5, size: 0.4, show: 0 }, world: { far: 0 }, sky: { is: 'dusk' },
};

export const beats = [
  // «Come, I will show you. And I saw a woman sitting on a scarlet beast with seven heads and ten horns. She was dressed in purple, and had a cup of gold in her hand.»
  { verse: '66.17.1-6', lasts: 12.4, cues: [
    ['ridge sand', 0, 0.6, { up: 1 }], ['guide john', 0.3, 0, { up: 1 }], ['guide', 0.4, 2, { dx: -146, x: 0 }, 'out'], ['john', 0.4, 2, { dx: -104, x: 0 }, 'even'], ['john', 2.4, 0, { pose: 'stands' }], ['manywaters', 2.6, 0.8, { up: 1 }], ['scarlet', 3.4, 0, { up: 1, dx: 330, x: 60 }], [HERS, 3.4, 0, { up: 1, dx: 330, x: 60 }], ['scarlet', 3.5, 2.4, { dx: 24, x: 0 }, 'out'], ['woman', 3.5, 2.4, { dx: 2, x: 0 }, 'out'], ['cup', 3.5, 2.4, { dx: 31, x: 0 }, 'out'], ['cup', 7, 0.8, { y: -176, size: 0.38 }], ['john', 7.6, 0, { pose: 'wonders' }], ['cup', 9, 0.8, { y: -152, size: 0.3 }],
  ] },
  // «I will tell you the secret of the woman. The seven heads are seven hills that the woman sits on. And they are seven kings.»
  { verse: '66.17.7-11', lasts: 10, cues: [
    ['guide', 0.3, 0, { pose: 'speaks' }], ['john', 0.5, 0, { pose: 'stands' }], ['sevenhills', 1, 0, { up: 1 }], ...[3, 1, 5, 0, 6, 2, 4].flatMap((n, i) => [[NECKS[n], 1.2 + i * 0.8, 0.3, { size: 1.14 }, 'pop'], [NECKS[n], 1.6 + i * 0.8, 0.4, { size: 1 }], [HILLS[n], 1.3 + i * 0.8, 0.7, { y: 0 }, 'pop']]), ['guide', 7.6, 0, { pose: 'points' }],
  ] },
  // «The ten horns are kings. They will make war on the Lamb, and the Lamb will overcome them, for he is Lord of lords and King of kings.»
  { verse: '66.17.12-14', lasts: 10, cues: [
    ['guide john', 0, 0.6, { show: 0 }], ['scarlet', 0.2, 1, { z: 0.9, size: 1.1 }], ['woman', 0.2, 1, { z: 0.89, size: 0.72, y: -78 }], ['cup', 0.2, 1, { z: 0.88, size: 0.29, y: -144 }], [KINGS.join(' '), 0.8, 0.4, { up: 1 }, 'pop', 0.12], ['lamb', 2, 0, { up: 1 }], ['lamb', 2, 1.1, { show: 1, y: -250 }], [KINGS.join(' '), 3, 0, { pose: 'strikes' }, 'smooth', 0.12], ['sky', 2.4, 1.6, 'red'], ['lamb/glow', 4.6, 0.8, { size: 1.9 }, 'out'], ['sky', 4.8, 1, 'gold'], [KINGS.join(' '), 5.3, 0, { pose: 'kneels' }, 'smooth', 0.16], ...thump(5, 5), ['lamb/glow', 6.4, 1.2, { size: 1 }],
  ] },
  // «The waters are peoples and nations and tongues. And the beast will hate her and make her desolate. And the woman is the great city that rules over the kings of the earth.»
  { verse: '66.17.15-18', lasts: 14, cues: [
    [KINGS.join(' '), 0, 0.5, { up: 0 }], ['lamb', 0, 0.8, { show: 0 }], ['sky', 0, 1, 'dusk'], ['scarlet', 0.2, 1, { z: 0.6, size: 1.16 }], ['woman', 0.2, 1, { z: 0.59, size: 0.77, y: -82 }], ['cup', 0.2, 1, { z: 0.58, size: 0.3, y: -152 }], [TRIBES.join(' '), 1, 0, { up: 1 }], [TRIBES.join(' '), 1, 1.4, { show: 1 }, 'smooth', 0.16], ['manywaters', 1, 1.4, { show: 0 }], ['sky', 3.6, 1.4, 'red'], ...NECKS.map((name, i) => [name, 4 + i * 0.07, 0.7, { turn: -46 - i * 6 }, 'pop']), ['woman', 4.5, 0, { pose: 'raises' }], ['cup', 4.8, 0.8, { y: 0, dx: 70, turn: 100 }, 'fall'], ...thump(5, 7), ['woman', 5.3, 0.5, { y: -4, dx: -56 }, 'fall'], ['woman', 5.6, 0, { pose: 'falls' }], ['blazing', 5.8, 0, { up: 1 }], ['blazing', 5.8, 1, { show: 1, size: 1 }, 'out'], [`scarlet ${HERS}`, 6.6, 1, { show: 0 }], ['babel', 6.6, 0, { up: 1 }], ['babel', 6.6, 1.2, { show: 1 }], ['blazing/glow', 7.4, 2, { size: 1.3 }], ['world', 8, 3, { night: 0.3 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) {
  NECKS.forEach((name, i) => { of(name).turn += 5 * swing(time, 1.8, i * 1.1); }); of('scarlet/tail').turn = 8 * swing(time, 1.6); of('lamb/glow').size *= 1 + 0.04 * swing(time, 1.9); of('blazing/all').tall = 1 + 0.1 * swing(time, 7); of('blazing/glow').size *= 1 + 0.04 * swing(time, 5);
}
