// The high priest in dirty clothes, Zechariah 3 (docs/claude/vandring.md). What the accuser says about him is not wrong.
// He gets clean clothes all the same. He does nothing himself in the whole story: it is done to him.
import { acts, each, lent, swing, thump } from '../walk-kit.js';

const LEAVES = ['l1', 'l2', 'l3', 'l4', 'l5'], GUESTS = ['man', 'woman', 'child'];

export const beside = { story: 'josva-og-satan-ved-domstolen', verse: '38.3.4', sky: 'night', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), house: { is: 'temple-dedication/house', over: 2, lit: 'glow', sharp: 1.1 }, dirty: acts('man:brown/grey,beard', 'bows=weep stands weeps=sad', { over: 7 }), smut: { over: 8 }, plain: acts('man:linen/linen,beard', 'stands wonders', { over: 7, lit: true }), joshua: acts('jesjua-josva:linen,beard', 'stands raises=raise', { over: 7, lit: true }), robed: acts('jesjua-josva', 'stands blesses sits=sit gives=give+cup', { over: 7, lit: true }), angel: acts('angel', 'stands speaks points reaches blesses', { over: 8, lit: true }), shade: { is: 'jesus-temptation/shade', over: 6 }, shaft: { is: 'saul-conversion/shaft', over: 4, lit: true, sharp: 0.5 },
  'snatch-fire': { over: 9, lit: true }, brand: { over: 10, lit: true }, godhand: { is: 'ezekiel-scroll/godhand', over: 11, lit: true }, festrobe: { over: 9, lit: true }, cleanturban: { over: 10, lit: true }, 'priest-1': { is: 'priest.stand', over: 6 }, 'priest-2': { is: 'priest2.hold+censer', over: 6 }, branch: { over: 8 }, sevenstone: { over: 6, lit: 'glow' }, arbor: { over: 4 }, fig: { is: 'figtree@80,110*1.5', over: 3 }, ...each(GUESTS, (i) => acts(['man4', 'woman3', 'child'][i], ['walks sits=sittalk', 'walks sits=sit+cup', 'runs=childrun sits=childhold'][i], { over: 8, shadow: i === 2 ? 18 : 28 })),
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, house: { dx: 0, z: 0.96, size: 1 }, 'house/glow': { show: 0.3 }, dirty: { dx: 0, z: 0.34, pose: 'bows' }, smut: { dx: 0, z: 0.339 }, plain: { dx: 0, z: 0.34, show: 0 }, joshua: { dx: 0, z: 0.34, show: 0 }, robed: { dx: 0, z: 0.34, show: 0 }, angel: { dx: 100, z: 0.42, face: -1 }, shade: { dx: -330, x: -60, z: 0.4, size: 1.16, show: 0.9 }, 'shade/arm': { turn: 30 }, shaft: { dx: 0, z: 0.5, show: 0 },
  'snatch-fire': { dx: 70, y: 0, z: 0.24, size: 0.2, show: 0 }, brand: { dx: 70, y: -8, z: 0.238, size: 1, show: 0 }, godhand: { dx: 70, y: -560, z: 0.236, size: 0.8 }, festrobe: { dx: 0, y: -560, z: 0.33, size: 1 }, cleanturban: { dx: 0, y: -520, z: 0.33, size: 1 }, 'priest-1': { dx: -118, z: 0.56, show: 0 }, 'priest-2': { dx: 124, z: 0.58, face: -1, show: 0 }, branch: { dx: -98, z: 0.3, size: 1, tall: 0.04 }, ...each(LEAVES.map((name) => `branch/${name}`), () => ({ size: 0.1 })), 'branch/bud': { size: 0.1 }, sevenstone: { dx: 78, y: 0, z: 0.44, size: 0.8, show: 0 }, 'sevenstone/eyes': { show: 0 }, 'sevenstone/glow': { show: 0 }, arbor: { dx: -36, z: 0.5, size: 1.2, show: 0 }, fig: { dx: 142, z: 0.56, size: 1.1, show: 0 }, ...each(GUESTS, (i) => ({ dx: [-340, 340, 380][i], x: i ? 60 : -60, z: [0.36, 0.34, 0.26][i], face: i ? -1 : 1 })), world: { far: 0 }, sky: { is: 'night' },
};
const LAND = 'ridge groves track house';

export const beats = [
  // «He showed me Joshua, the high priest, standing before the angel of the Lord. And Satan stood at his right side to accuse him.»
  { verse: '38.3.1', lasts: 10, cues: [
    [LAND, 0, 0.5, { up: 1 }], ['dirty smut angel', 0.4, 0.4, { up: 1 }], ['shade', 1.6, 0, { up: 1 }], ['shade', 1.7, 2, { dx: -94, x: 0 }, 'out'], ['world', 2, 2, { night: 0.24 }], ['shade/arm', 4, 0.5, { turn: -46 }, 'out'], ['dirty', 4.6, 0, { pose: 'weeps' }], ['shade/arm', 5.6, 0.4, { turn: -20 }], ['shade/arm', 6.2, 0.4, { turn: -50 }, 'out'], ['dirty', 6.8, 0, { pose: 'bows' }],
  ] },
  // «The Lord rebuke you, Satan! Is not this man a stick snatched out of the fire?»
  { verse: '38.3.2', lasts: 13, cues: [
    ['shaft', 0.4, 0, { up: 1 }], ['shaft', 0.4, 0.9, { show: 0.8 }], ['world', 0.4, 1, { night: 0 }], ...thump(0.8, 7), ['shade/arm', 0.8, 0.6, { turn: 40 }], ['shade', 1, 2, { dx: -330, x: -60, show: 0 }], ['snatch-fire brand', 3, 0, { up: 1 }], ['snatch-fire', 3, 0.7, { size: 1, show: 1 }, 'pop'], ['brand', 3.2, 0.5, { show: 1 }], ['godhand', 4.6, 0, { up: 1 }], ['godhand', 4.6, 1.6, { y: -96 }, 'smooth'], ['godhand', 6.6, 1.6, { y: -250 }, 'smooth'], ['brand', 6.6, 1.6, { y: -162 }, 'smooth'], ['brand/flame', 8.2, 0.9, { size: 0.1, show: 0 }], ['snatch-fire', 8.4, 1, { size: 0.2, show: 0 }], ['godhand', 9.8, 1.4, { y: -560, show: 0 }], ['brand', 9.8, 1.4, { y: -470, show: 0 }], ['dirty', 9, 0, { pose: 'stands' }], ['sky', 8, 3, 'dawn'],
  ] },
  // «Joshua was dressed in filthy clothes. Take the filthy clothes off him! See, I have taken your guilt away from you, and I will dress you in festive robes.»
  { verse: '38.3.3-4', lasts: 12, cues: [
    ['angel', 0.4, 0, { pose: 'points' }], ['smut', 1.6, 1.4, { y: 60, show: 0 }, 'fall'], ['plain', 2, 0, { up: 1 }], ['plain', 2, 1, { show: 1 }], ['dirty', 2.4, 0.8, { show: 0 }], ['angel', 3.4, 0, { pose: 'speaks' }], ['festrobe', 3.8, 0, { up: 1 }], ['festrobe', 3.8, 2.6, { y: 0 }, 'smooth'], ['plain', 4.6, 0, { pose: 'wonders' }], ['plain', 6, 0, { pose: 'stands' }], ['joshua', 6.3, 0, { up: 1 }], ['joshua', 6.3, 0.4, { show: 1 }], ['plain', 6.6, 0.3, { show: 0 }], ['festrobe', 6.6, 0.9, { show: 0, size: 1.14 }], ['joshua', 8, 0, { pose: 'raises' }], ['sky', 7, 3, 'morning'],
  ] },
  // «Put a clean turban on his head! And they did, and dressed him, while the angel of the Lord stood there. If you walk in my ways, you shall rule my house and look after my courts.»
  { verse: '38.3.5-7', lasts: 12, cues: [
    ['priest-1 priest-2', 0.2, 0, { up: 1 }], ['priest-1 priest-2', 0.2, 0.7, { show: 1 }], ['joshua', 0.4, 0, { pose: 'stands' }], ['cleanturban', 0.8, 0, { up: 1 }], ['cleanturban', 0.8, 2.2, { y: -136 }, 'smooth'], ['robed', 3, 0, { up: 1 }], ['robed', 3, 0.5, { show: 1 }], ['joshua cleanturban', 3.3, 0.5, { show: 0 }], ['angel', 4, 0, { pose: 'blesses' }], ['house/glow', 5, 1.2, { show: 1 }], ['shaft', 6, 1.4, { show: 0 }], ['angel', 7.4, 0, { pose: 'points' }], ['robed', 8, 0, { pose: 'blesses' }],
  ] },
  // «I will bring my servant, the Branch. Here is the stone, with seven eyes on it. I will take away the guilt of this land in one day. On that day you shall ask each other to come and sit under the vine and the fig tree.»
  { verse: '38.3.8-10', lasts: 18, cues: [
    ['priest-1 priest-2 angel', 0, 0.6, { show: 0 }], ['robed', 0.4, 0, { pose: 'stands' }], ['branch', 0.8, 0, { up: 1 }], ['branch', 0.8, 1.8, { tall: 1 }, 'out'], ...LEAVES.map((name, i) => [`branch/${name}`, 1.5 + i * 0.3, 0.6, { size: 1 }, 'pop']), ['branch/bud', 3, 0.7, { size: 1 }, 'pop'], ['sevenstone', 3.8, 0, { up: 1 }], ['sevenstone', 3.8, 0.5, { show: 1 }, 'pop'], ['sevenstone/eyes', 4.8, 0.8, { show: 1 }], ['sevenstone/glow', 5.4, 1, { show: 1 }], ['sky', 6, 2, 'day'], ['house', 7, 1.2, { show: 0 }], ['branch sevenstone', 7.6, 0.8, { show: 0 }], ['arbor fig', 8, 0, { up: 1 }], ['arbor', 8, 0.8, { show: 1 }], ['fig', 8.4, 0.8, { show: 1 }], ['robed', 8.8, 0, { dx: -30, z: 0.38, pose: 'sits' }], [GUESTS.join(' '), 9.4, 0, { up: 1 }], ['man', 9.6, 2, { dx: -110, x: 0 }, 'even'], ['woman', 9.8, 2.2, { dx: 62, x: 0 }, 'even'], ['child', 10.4, 2.2, { dx: 16, x: 0 }, 'even'], ['man', 11.6, 0, { pose: 'sits' }], ['woman', 12, 0, { pose: 'sits' }], ['child', 12.6, 0, { pose: 'sits' }], ['robed', 13.4, 0, { pose: 'gives' }], ['sky', 12, 4, 'gold'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { of('snatch-fire/fire').tall = 1 + 0.12 * swing(time, 7); of('snatch-fire/glow').size = 1 + 0.05 * swing(time, 4); of('brand/flame').tall = 1 + 0.12 * swing(time, 8); of('shade').dx += 3 * swing(time, 1.4); of('branch').turn = 1.6 * swing(time, 1.2); of('sevenstone/glow').size *= 1 + 0.04 * swing(time, 1.8); of('arbor/grapes').turn = 0.8 * swing(time, 1.1); of('angel').y += 2 * swing(time, 1.8); }
