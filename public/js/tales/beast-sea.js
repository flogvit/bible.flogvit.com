// The beast from the sea, Revelation 13,1–10 (docs/claude/vandring.md). Everybody looks after it. A few have their lamps,
// and a book where their names are.
import { acts, each, lent, limbs, row, swing, thump } from '../walk-kit.js';

const ALL = 2;
const HEADS = limbs('beast/h', 7), TRIBES = row('tribe', 8), LIT = row('lit', 4);

export const beside = { story: 'dyret-fra-havet', verse: '66.13.1', sky: 'storm', land: 'sea' };
export const clears = true;

export const cast = {
  surf: { behind: true, over: 8, sharp: 0.6 }, back: { like: 'surf', behind: true, over: 0 }, beast: { over: 6, sharp: 1.2, lit: false }, dragon: { is: 'woman-dragon/dragon', over: 3, sharp: 0.9 }, strand: { is: 'withered-fig/sea', behind: true, over: 0, sharp: 0.5 }, ...each(TRIBES, (i) => (i < 3 ? { is: `sealed-144/tribe-${i + 1}`, over: 9 } : { like: `tribe-${(i % 3) + 1}`, limbs: true, over: 9 })), word: { is: 'empty-house/vind-1', over: 11 }, ...each(LIT, (i) => acts(['man4', 'woman2', 'old2', 'child2'][i], i === 3 ? 'stands=childhold+lamp' : 'stands=hold+lamp', { over: 10, lit: true })), lifebook: { over: 12, lit: true },
};

export const first = {
  surf: { z: 0.36, y: 10 }, back: { z: 1 }, beast: { dx: 0, y: 330, z: 0.5, size: 1.24 }, 'beast/wound': { show: 0 }, 'beast/healed': { show: 0 }, dragon: { dx: -330, x: -60, z: 0.9, size: 1.1 }, strand: { z: 0.84 }, ...each(TRIBES, (i) => ({ dx: -138 + (i % 4) * 92, z: i < 4 ? 0.22 : 0.3 })), ...each(TRIBES.map((name) => `${name}/marks`), () => ({ show: 0 })), word: { dx: 0, y: -230, z: 0.48, size: 0.5, show: 0 }, ...each(LIT, (i) => ({ dx: [-84, 78, -22, 28][i], z: [0.3, 0.32, 0.26, 0.22][i], face: i % 2 ? -1 : 1 })), lifebook: { dx: 0, y: -250, z: 0.3, size: 0.5, show: 0 }, world: { far: 0 }, sky: { is: 'storm' },
};

export const beats = [
  // «I saw a beast coming up out of the sea, with ten horns and seven heads. The dragon gave it his power and his throne.»
  { verse: '66.13.1-2', lasts: 11, cues: [
    ['back surf', 0, 0.5, { up: 1 }], ['beast', 0.6, 0, { up: 1 }], ...thump(1.4, 4), ['beast', 1.2, 4, { y: 24 }, 'out'], ...thump(4.6, 7), ['dragon', 5.4, 0, { up: 1 }], ['dragon', 5.4, 2, { dx: -150, x: 0 }, 'out'], ['beast', 7.6, 0.6, { size: 1.36 }, 'pop'], ['dragon', 8.6, 1.8, { dx: -330, x: -60 }],
  ] },
  // «One of its heads seemed to have a deadly wound, but the wound was healed. The whole earth followed the beast in wonder.»
  { verse: '66.13.3-4', lasts: 10, cues: [
    ['dragon', 0, 0, { up: 0 }], ['beast/wound', 0.8, 0.5, { show: 1 }], ['beast/h7 beast/wound beast/healed', 1, 1, { turn: 26 }, 'fall'], ['beast/wound', 3.2, 0.9, { show: 0 }], ['beast/healed', 3.2, 0.9, { show: 1 }], ['beast/h7 beast/wound beast/healed', 3.4, 1.2, { turn: 0 }, 'pop'], [TRIBES.join(' '), 4.4, 0.5, { up: 1 }, 'smooth', 0.18], ['sky', 4, 3, 'red'],
  ] },
  // «It was given a mouth that spoke great words against God, and power over every tribe and people.»
  { verse: '66.13.5-8', lasts: 9.6, cues: [
    ...[0, 1, 2].flatMap((n) => [['word', 0.6 + n * 2, 0, { up: 1, show: 1, dx: [40, -40, 10][n], y: -230, size: 0.3 }], ['word', 0.62 + n * 2, 1.7, { dx: [190, -190, 30][n], y: -430, size: 1.1, show: 0 }, 'out']]), [TRIBES.map((name) => `${name}/folk`).join(' '), 2, 0.4, { tall: 0.72 }, 'smooth', 0.12], ['beast', 2.4, 3, { size: 1.5 }], ['world', 2, 3, { night: 0.28 }],
  ] },
  // «Here the saints must hold out and be faithful.»
  { verse: '66.13.8-10', lasts: 9.6, cues: [
    ['beast', 0.2, 2, { z: 1, y: 30, size: 1.3 }], [TRIBES.join(' '), 0.2, 0.8, { up: 0 }], ['surf', 0.2, 0.8, { up: 0 }], ['strand', 0.4, 0.8, { up: 1 }], ['sky', 0.4, 2, 'night'], ...LIT.map((name, i) => [name, 1.4 + i * 0.6, 0.5, { up: 1 }, 'pop']), ['world', 2, 2, { night: 0.2 }], ['lifebook', 4.4, 0, { up: 1 }], ['lifebook', 4.4, 1.4, { show: 1, size: 0.9, y: -290 }, 'out'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  HEADS.forEach((name, i) => { of(name).turn += 6 * swing(time, 1.7, i * 1.1); }); for (const limb of ['wound', 'healed']) of(`beast/${limb}`).turn += 6 * swing(time, 1.7, 6.6);
  of('surf').dx += 26 * swing(time, 0.8); of('back').dx -= 20 * swing(time, 0.6); of('word/tail').turn = 18 * swing(time, 4); of('lifebook/glow').size *= 1 + 0.06 * swing(time, 1.8); if (beat === ALL) of('beast').turn = 1.6 * swing(time, 2);
}
