// The fall of Babylon, Revelation 18 (docs/claude/vandring.md). Those who got rich on her stand far away and weep. The end
// is a street with music and lamps and a wedding, and one after the other they are not there any more.
import { acts, each, lent, row, swing, thump } from '../walk-kit.js';

const STILL = 4;
const LAMPS = row('lamplight', 4), FAMILY = ['father', 'mother', 'child', 'old'], MOURN = ['king', 'merchant', 'sailor'];

export const beside = { story: 'babylons-fall-og-dom', verse: '66.18.2', sky: 'night', land: 'desert' };
export const clears = true;

export const cast = {
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, sand: { is: 'pillar-cloud-fire/dunes', behind: true, over: 1, sharp: 0.5 }, track: { is: 'prodigal-son/track', behind: true, over: 2, sharp: 0.5 }, babel: { is: 'three-angels/babel', over: 4, lit: 'glow', sharp: 1.1 }, blazing: { is: 'great-babylon/blazing', over: 5, lit: true }, smokepillar: { over: 3 }, herald: acts('angel', 'speaks raises=raise', { over: 8, lit: true }), shine: { is: 'jesus-birth/glow', over: 2, lit: true },
  father: acts('man4', 'walks looks=backpoint stands', { over: 9 }), mother: acts('woman2', 'walks stands', { over: 9 }), child: acts('child', 'walks=child', { over: 10, shadow: 18 }), old: acts('oldwoman', 'walks stands', { over: 9 }),
  strand: { is: 'withered-fig/sea', behind: true, over: 1, sharp: 0.5 }, king: acts('king2', 'grieves weeps=sad stands', { over: 9 }), merchant: acts('merchant', 'grieves weeps=sad stands', { over: 9 }), sailor: acts('fisher', 'grieves weeps=sad stands', { over: 9 }), 'cargo-1': { over: 8 }, 'cargo-2': { over: 8 }, 'cargo-3': { over: 8 }, 'ship-1': { is: 'ship@80', over: 3 }, 'ship-2': { like: 'ship-1', over: 3 }, thrower: acts('mikael', 'lifts raises=raise throws=reach', { over: 8, lit: true }), millstone: { over: 9, lit: true }, plume: { is: 'seven-trumpets/plume', over: 6 },
  ...lent('resurrection', ['street', 'town'], { behind: true, over: 0, sharp: 0.55 }), ...each(LAMPS, (i) => (i ? { like: 'lamplight-1', limbs: true, over: 5, lit: true } : { over: 5, lit: true })), harper: acts('young3', 'plays=sit+harp', { over: 7 }), piper: acts('man8', 'plays=hold+flute', { over: 7 }), smith: acts('man7', 'works=one+hammer', { over: 7 }), quern: { over: 8 }, miller: acts('woman5', 'works=bend', { over: 7 }), groom: acts('groom', 'stands=hold', { over: 8 }), bride: acts('bride', 'stands=hold', { over: 8 }),
};

export const first = {
  ridge: { z: 1.5 }, sand: { z: 1.02, wide: 1.25 }, track: { z: 0.66 }, babel: { dx: 10, z: 0.72, size: 1.24 }, 'babel/dust': { show: 0 }, blazing: { dx: 10, z: 0.7, size: 0.3, show: 0 }, smokepillar: { dx: 20, y: -60, z: 0.9, size: 0.2, show: 0 }, herald: { dx: -60, y: -760, z: 0.5, size: 1.2 }, shine: { dx: -110, y: -900, z: 1.45, size: 4 }, father: { dx: 10, y: 0, z: 0.66, size: 0.5, show: 0, face: -1 }, mother: { dx: 16, z: 0.67, size: 0.5, show: 0, face: -1 }, child: { dx: 12, z: 0.65, size: 0.5, show: 0, face: -1 }, old: { dx: 20, z: 0.67, size: 0.5, show: 0, face: -1 },
  strand: { z: 0.66 }, king: { dx: -112, z: 0.3, pose: 'stands' }, merchant: { dx: -20, z: 0.27, pose: 'stands' }, sailor: { dx: 96, z: 0.31, face: -1, pose: 'stands' }, 'cargo-1': { dx: -66, z: 0.22, size: 0.8 }, 'cargo-2': { dx: 38, z: 0.21, size: 0.8 }, 'cargo-3': { dx: 140, z: 0.25, size: 0.8 }, 'ship-1': { dx: -130, y: -14, z: 0.7, size: 0.54 }, 'ship-2': { dx: 150, y: -6, z: 0.66, size: 0.6, face: -1 }, thrower: { dx: -40, y: -330, z: 0.46, size: 1.2 }, millstone: { dx: 24, y: -360, z: 0.45, size: 0.9 }, plume: { dx: 40, y: -40, z: 0.68, size: 0.3, show: 0 },
  street: { dx: 20, z: 0.8 }, town: { dx: -60, z: 1.3 }, ...each(LAMPS, (i) => ({ dx: [-146, -44, 62, 158][i], y: [-206, -228, -214, -234][i], z: 0.78, size: 0.8 })), harper: { dx: -142, z: 0.3 }, piper: { dx: -96, z: 0.42 }, smith: { dx: 146, z: 0.42, face: -1 }, quern: { dx: 66, z: 0.24, size: 0.8 }, miller: { dx: 100, z: 0.28, face: -1 }, groom: { dx: -46, z: 0.26 }, bride: { dx: 0, z: 0.26, face: -1 }, world: { far: 0 }, sky: { is: 'night' },
};
const CITY = 'ridge sand babel';

export const beats = [
  // «Another angel came down from heaven. He had great power, and the earth was lit up by his glory. ‹Fallen, fallen is Babylon the great!›»
  { verse: '66.18.1-3', lasts: 8.6, cues: [
    [CITY, 0, 0.6, { up: 1 }], ['herald shine', 0.8, 0, { up: 1 }], ['herald', 0.8, 2.2, { y: -330 }, 'out'], ['shine', 0.8, 2.2, { y: -470 }, 'out'], ['sky', 1, 2.2, 'gold'], ['shine', 2.8, 1.2, { size: 6.4 }], ['herald', 3.6, 0, { pose: 'raises' }], ['babel/glow', 3.6, 0.5, { show: 0 }], ...thump(4, 6), ['babel/t3', 4, 0.9, { turn: 5 }, 'ring'], ['babel/t5', 4.2, 0.9, { turn: 9 }, 'ring'],
  ] },
  // «And I heard another voice from heaven: Come out of her, my people.»
  { verse: '66.18.4-8', lasts: 10, cues: [
    ['herald shine', 0, 0.8, { show: 0 }], ['track', 0, 0.5, { up: 1 }], ['sky', 0, 1, 'evening'], [FAMILY.join(' '), 0.8, 0, { up: 1, pose: 'walks' }], ...FAMILY.flatMap((name, i) => [[name, 1 + i * 0.5, 0.3, { show: 1 }], [name, 1 + i * 0.5, 4, { dx: [-58, -116, -88, -10][i], z: [0.32, 0.36, 0.28, 0.38][i], size: 1 }, 'even']]), ['father', 5.2, 0, { pose: 'looks', face: 1 }], ['mother old', 5.6, 0, { pose: 'stands' }], ['father', 6.8, 0, { pose: 'walks', face: -1 }], ['mother old', 6.8, 0, { pose: 'walks' }], ...FAMILY.map((name) => [name, 6.9, 2.6, { dx: -330, x: -60 }, 'even']),
  ] },
  // «The kings of the earth shall weep when they see the smoke of her burning. And the merchants, for nobody buys their goods any more. And all who sail stood far away: In one hour she has been laid waste.»
  { verse: '66.18.9-19', lasts: 13, cues: [
    [`track ${FAMILY.join(' ')}`, 0, 0.5, { up: 0 }], ['strand', 0.1, 0.5, { up: 1 }], ['babel', 0, 0.9, { z: 1, size: 0.96 }], ['sand', 0, 0.5, { up: 0 }], [MOURN.join(' '), 0.6, 0.4, { up: 1 }, 'pop', 0.16], ['cargo-1 cargo-2 cargo-3', 0.8, 0.4, { up: 1 }, 'pop', 0.16], ['ship-1 ship-2', 0.4, 0.5, { up: 1 }], ['blazing', 1.8, 0, { up: 1, z: 0.99 }], ['blazing', 1.8, 1.6, { show: 1, size: 0.84 }, 'out'], ['smokepillar', 2.2, 0, { up: 1, z: 1.06 }], ['smokepillar', 2.2, 4, { show: 1, size: 0.96 }, 'out'], ['sky', 2, 2, 'red'], ['king', 3.6, 0, { pose: 'grieves' }], ['merchant', 4.4, 0, { pose: 'grieves' }], ['sailor', 5.2, 0, { pose: 'grieves' }], ['babel/t1', 5, 1.1, { turn: -40, y: 50, show: 0 }, 'fall'], ['babel/t4', 6, 1.1, { turn: 30, y: 60, show: 0 }, 'fall'], ['babel/t3', 7, 1.3, { y: 130, show: 0 }, 'fall'], ...thump(7.4, 5), ['babel/t2 babel/t5', 8.2, 1.2, { y: 90, show: 0 }, 'fall'], ['merchant', 9, 0, { pose: 'weeps' }], ['king', 9.6, 0, { pose: 'weeps' }], ['world', 7, 4, { night: 0.26 }], ['ship-1', 6, 6, { dx: -250 }, 'even'], ['ship-2', 6, 6, { dx: 250 }, 'even'],
  ] },
  // «A mighty angel lifted a stone as large as a millstone and threw it into the sea: So shall Babylon be thrown down, and never be found again.»
  { verse: '66.18.20-21', lasts: 8, cues: [
    [`${MOURN.join(' ')} cargo-1 cargo-2 cargo-3 ship-1 ship-2`, 0, 0.5, { up: 0 }], ['blazing', 0, 1, { show: 0 }], ['smokepillar', 0, 1.4, { show: 0.5 }], ['babel', 0, 1, { show: 0 }], ['sky', 0.2, 1, 'dusk'], ['thrower millstone', 0.5, 0, { up: 1, show: 0 }], ['thrower millstone', 0.5, 0.7, { show: 1 }], ['thrower', 1.8, 0, { pose: 'raises' }], ['millstone', 1.8, 0.7, { dx: -40, y: -520 }], ['thrower', 3.2, 0, { pose: 'throws' }], ['millstone', 3.2, 0.9, { dx: 40, y: -60, z: 0.68, size: 0.8, turn: 120 }, 'fall'], ['millstone', 4.1, 0.1, { show: 0 }], ['plume', 4.1, 0, { up: 1, show: 1 }], ['plume', 4.1, 0.5, { size: 0.9 }, 'out'], ['plume', 4.7, 1, { size: 0.6, show: 0 }], ...thump(4.1, 8), ['smokepillar', 5, 1.6, { show: 0 }], ['thrower', 6, 1, { show: 0 }],
  ] },
  // «The sound of harps and flutes shall never be heard in you again, no craft be found, no millstone heard, no lamp shine, and no voice of bridegroom and bride.»
  { verse: '66.18.22-24', lasts: 18, cues: [
    ['ridge strand thrower millstone plume smokepillar', 0, 0.5, { up: 0 }], ['town street', 0.1, 0.5, { up: 1 }], ['sky', 0, 0.8, 'evening'], [`${LAMPS.join(' ')} harper piper smith quern miller groom bride`, 0.3, 0.5, { up: 1 }], ['harper', 4, 0.9, { show: 0 }], ['piper', 5.6, 0.9, { show: 0 }], ['smith', 7.2, 0.9, { show: 0 }], ['quern miller', 8.8, 0.9, { show: 0 }], ...LAMPS.map((name, i) => [name, 10.2 + i * 0.6, 0.4, { show: 0 }]), ['world', 10.2, 2.4, { night: 0.44 }], ['sky', 10.2, 2.4, 'night'], ['groom bride', 13.4, 1.2, { show: 0 }], ['sky', 14.6, 2, 'silent'], ['world', 14.6, 2, { night: 0.6 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('blazing/all').tall = 1 + 0.1 * swing(time, 7); of('smokepillar').turn = 1.6 * swing(time, 0.8); of('shine').size *= 1 + 0.03 * swing(time, 1.8); LAMPS.forEach((name, i) => { of(`${name}/glow`).size = 1 + 0.08 * swing(time, 5, i); });
  if (beat === STILL) { of('harper').turn = 2 * swing(time, 3); of('piper').turn = 2.4 * swing(time, 3.4); of('smith').turn = since < 7.2 ? 3 * swing(time, 6) : 0; of('quern/top').dx = 2 * swing(time, 5); of('miller').dx += 2.4 * swing(time, 5); }
}
