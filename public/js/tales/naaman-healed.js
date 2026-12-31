// Naaman is healed, 2 Kings 5, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is what is small: a girl, a house, a word. A great man has to bow down to it, seven times.

import { DUST, puff, thump } from '../walk-kit.js';

const [GIRL, DOOR, ANGER, SEVEN, BACK] = [0, 1, 2, 3, 4];
/** When he goes under, faster and faster, and for longer the last time. */
const DIPS = [2, 3.9, 5.6, 7.1, 8.4, 9.6, 10.9];

export const cast = {
  'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], desert: { is: 'burning-bush/desert', behind: true, over: -2, sharp: 0.7 }, palm: { is: 'palm', behind: true, over: 1, shadow: 24 },
  naaman: { is: { stands: 'naaman.stand', hides: 'naaman.cross', shows: 'naaman.heart', rages: 'naaman.raise', sulks: 'naaman.walk', listens: 'naaman.back', bare: 'naaman.stand:beard,sand/linen,bare', clean: 'naaman.raise:beard,sand/linen,bare', bows: 'naaman.kneel:beard,sand/linen,bare', gives: 'naaman.give:beard,sand/linen,bare' }, over: 6, shadow: 36 }, spots: { over: 9 }, girl: { is: { stands: 'girl.child', tells: 'girl.childhold', glad: 'girl.childup' }, over: 7, shadow: 22 }, wife: { is: 'woman4.stand', limbs: false, over: 4, shadow: 32 }, says: { over: 12 },
  cottage: { over: 1, shadow: 110, sharp: 1.1 }, 'horse-1': { is: 'a-horse', over: 4, shadow: 70 }, 'horse-2': { is: 'a-horsewhite', over: 3, shadow: 70 }, 'car-1': { is: 'x-chariotempty', over: 4, shadow: 70 }, 'man-1': { is: { stands: 'soldier.guard+spear', pleads: 'soldier.reach' }, over: 5, shadow: 30 }, 'man-2': { is: { stands: 'servant.hold+tray', pleads: 'servant.plead' }, over: 5, shadow: 30 }, servant: { is: { says: 'young2.point', stands: 'young2.stand' }, over: 5, shadow: 30 }, thought: { over: 12 },
  water: { is: 'moses-birth/river', behind: true, over: 0, sharp: 0.7 }, flow: { is: 'jordan-crossing/flow', over: 8, sharp: 0.7 }, 'ring-r': { over: 10 }, count: { over: 12 }, light: { is: 'fall/light', over: 2, lit: true, sharp: 0.7 },
  elisha: { is: { stands: 'elisja.stand', refuses: 'elisja.cross', blesses: 'elisja.raise' }, over: 5, shadow: 34 }, 'chest-1': { is: 'chestopen', over: 6, shadow: 36 }, mule: { is: 'a-donkey', over: 4, shadow: 50 }, 'earth-1': { over: 7 }, 'earth-2': { like: 'earth-1', over: 7 },
};

export const first = {
  desert: { z: 1.2, wide: 1.4 }, palm: { dx: -130, z: 0.6 }, naaman: { dx: 40, z: 0.26, size: 1.06 }, spots: { dx: 40, y: -62, z: 0.25, size: 0.84, show: 0 }, girl: { dx: -70, z: 0.2, size: 1.1 }, wife: { dx: -112, z: 0.3 }, says: { dx: -58, y: -76, z: 0.19, size: 0.1 },
  cottage: { dx: -70, z: 0.5, size: 1.05 }, 'cottage/inside': { show: 0 }, 'cottage/light': { show: 0 }, 'horse-1': { dx: 420, z: 0.4, face: -1, size: 0.9 }, 'horse-2': { dx: 440, z: 0.5, face: -1, size: 0.9 }, 'car-1': { dx: 540, z: 0.42, face: -1, size: 0.9 }, 'man-1': { dx: 620, z: 0.3, face: -1 }, 'man-2': { dx: 660, z: 0.22, face: -1 }, servant: { dx: -58, z: 0.44, show: 0, size: 0.94 }, thought: { dx: 10, y: -146, z: 0.2, size: 0.1 },
  water: { z: 0.9 }, flow: { z: 0.17, y: -44 }, 'ring-r': { dx: 0, y: -50, z: 0.165, size: 0.6, show: 0 }, count: { dx: 0, y: -240, z: 0.2, show: 0 }, ...Object.fromEntries(DIPS.map((_, i) => [`count/n${i + 1}`, { show: 0.3 }])), light: { dx: 0, y: -520, z: 0.4, size: 0.5, show: 0 },
  elisha: { dx: -60, z: 0.36, show: 0 }, 'chest-1': { dx: 0, z: 0.2, size: 0.7 }, mule: { dx: 120, z: 0.32, face: -1 }, 'earth-1': { dx: 108, y: -60, z: 0.31, size: 0.7 }, 'earth-2': { dx: 132, y: -60, z: 0.31, size: 0.7 }, world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // «If only my master could come to the prophet in Samaria! He would heal him.»
  { verse: '12.5.3', lasts: 9.6, cues: [
    ['desert palm', 0, 0.4, { up: 1 }], ['naaman girl wife', 0.1, 0.4, { up: 1 }], ['naaman', 1, 0, { pose: 'hides' }], ['spots', 2, 0, { up: 1 }], ['naaman', 2, 0, { pose: 'shows' }], ['spots', 2, 0.8, { show: 1 }], ['world', 1.8, 0, { at: 'naaman', up: 80 }], ['world', 2, 1, { zoom: 1.3 }], ['world', 3.8, 0.8, { zoom: 1 }], ['girl', 4.4, 0, { pose: 'tells' }], ['girl', 4.4, 0.4, { dx: -56 }], ['says', 4.8, 0, { up: 1 }], ['says', 4.8, 0.4, { size: 1 }, 'pop'], ['naaman', 6.4, 0, { pose: 'stands', face: -1 }], ['spots', 6.4, 0.3, { show: 0 }], ['says', 8.8, 0.4, { size: 0.1, up: 0 }],
  ] },
  // He came with horses and chariots, and stopped at the door of Elisha's house. Elisha sent out a messenger.
  { verse: '12.5.10', lasts: 11, cues: [
    ['girl wife palm', 0, 0.4, { up: 0 }], ['naaman', 0, 0, { up: 0 }], ['cottage', 0, 0.4, { up: 1 }], ['horse-1 horse-2 car-1 man-1 man-2', 0.4, 0, { up: 1 }], ['horse-1 horse-2', 0.4, 0, { jumps: 5 }], ['horse-1', 0.4, 2.6, { dx: 74 }, 'even'], ['horse-2', 0.4, 2.6, { dx: 96 }, 'even'], ['car-1', 0.4, 2.6, { dx: 176 }, 'even'], ['naaman', 0.4, 0, { up: 1, dx: 536, y: -30, z: 0.43, size: 0.94, pose: 'stands', face: -1 }], ['naaman', 0.4, 2.6, { dx: 172 }, 'even'], ['man-1', 0.4, 2.6, { dx: 236 }, 'even'], ['man-2', 0.4, 2.6, { dx: 270 }, 'even'], ...puff(1, 1.6, 150, 0.36, 1.6), ...puff(2, 2.4, 120, 0.36, 1.6), ['horse-1 horse-2', 3, 0, { jumps: 0 }], ['naaman', 3.6, 0.8, { dx: 34, y: 0, z: 0.26, size: 1.06 }],
    ['cottage/inside', 5.2, 0, { show: 1 }], ['cottage/leaf', 5.2, 0.5, { wide: 0.2 }], ['servant', 5.4, 0, { up: 1 }], ['servant', 5.4, 0.4, { show: 1 }], ['servant', 5.6, 0.8, { dx: -52, z: 0.34 }], ['servant', 6.6, 0, { pose: 'says' }], ['count', 6.8, 0, { up: 1, dx: -30, y: -200, size: 0.8 }], ['count', 6.8, 0.4, { show: 1 }], ...DIPS.map((_, i) => [`count/n${i + 1}`, 7.2 + i * 0.2, 0.15, { show: 1 }]), ['servant', 9.6, 0, { pose: 'stands' }], ['servant', 9.8, 0.6, { dx: -58, z: 0.46 }], ['servant', 10.4, 0.2, { show: 0 }], ['cottage/leaf', 10.4, 0.3, { wide: 1 }], ...thump(10.7, 3),
  ] },
  // Naaman was angry. «I thought he would come out himself, and call on his God, and wave his hand over the place.»
  { verse: '12.5.11', lasts: 11.4, cues: [
    ['count', 0, 0.3, { show: 0 }], ['naaman', 0, 0, { pose: 'rages' }], ...thump(0.1, 6), ['naaman', 0.2, 0, { jumps: 7 }], ['naaman', 1.4, 0, { jumps: 0 }], ['thought', 1.6, 0, { up: 1 }], ['thought', 1.6, 0.4, { size: 1 }, 'pop'], ['thought/flash', 2.4, 0.2, { size: 1.3 }], ['thought/flash', 2.6, 0.4, { size: 1 }], ['thought/wave', 2.4, 0, { sways: 9 }], ['thought', 4.8, 0.3, { size: 0.1, up: 0 }], ['naaman', 5, 0, { pose: 'sulks', face: 1 }], ['naaman', 5, 1.4, { dx: 110 }, 'even'], ...puff(1, 5.4, 60, 0.24, 1.2), ['cottage', 5, 1.4, { dx: -200 }],
    ['man-1', 6, 0, { dx: 210, z: 0.3 }], ['man-1', 6, 0.8, { dx: 26, z: 0.22, face: 1 }], ['man-2', 6.2, 0, { dx: 230, z: 0.2 }], ['man-2', 6.2, 0.8, { dx: 156, z: 0.18 }], ['man-1 man-2', 7, 0, { pose: 'pleads' }], ['naaman', 7.4, 0, { pose: 'listens' }], ['says', 7.8, 0, { dx: 40, y: -110, z: 0.19 }], ['says', 7.8, 0.4, { size: 0.9, up: 1 }, 'pop'], ['says/seer', 7.8, 0, { show: 0 }], ['naaman', 9.6, 0, { pose: 'stands', face: -1 }], ['says', 10.6, 0.4, { size: 0.1, up: 0 }],
  ] },
  // He went down and dipped himself seven times in the Jordan.
  { verse: '12.5.14', lasts: 15.4, cues: [
    ['cottage horse-1 horse-2 car-1 man-1 man-2 desert', 0, 0.4, { up: 0 }], ['water', 0, 0, { up: 1 }], ['flow', 0, 0.5, { up: 1 }], ['sky', 0, 0.8, 'gold'], ['naaman', 0, 0, { dx: 0, y: 0, z: 0.2, size: 1.04, pose: 'bare', face: 1 }], ['spots', 0, 0, { up: 1, show: 1, dx: 0, y: -78, z: 0.19, size: 0.72 }], ['count', 0.4, 0, { dx: 0, y: -250, size: 1 }], ['count', 0.4, 0.5, { show: 1 }], ...DIPS.map((_, i) => [`count/n${i + 1}`, 0, 0, { show: 0.3 }]), ['ring-r', 0.4, 0, { up: 1 }],
    ...DIPS.flatMap((at, i) => { const k = [1, 0.9, 0.8, 0.7, 0.62, 0.62, 1.6][i]; return [['naaman', at, 0.3 * k + 0.1, { y: 150 }, 'fall'], ['spots', at, 0.3 * k + 0.1, { y: 72 }, 'fall'], ['ring-r', at + 0.2, 0, { show: 1, size: 0.5 }], ['ring-r', at + 0.21, 1 * k, { show: 0, size: 1.7 }, 'out'], ...(i === 6 ? [['spots', at + 1, 0, { show: 0 }], ['naaman', at + 1, 0, { pose: 'clean' }]] : []), ['naaman', at + 0.6 * k + 0.2, 0.4 * k + 0.1, { y: 0 }, 'out'], ['spots', at + 0.6 * k + 0.2, 0.4 * k + 0.1, { y: -78 }, 'out'], [`count/n${i + 1}`, at + 0.7 * k + 0.3, 0.2, { show: 1 }]]; }),
    ['light', 12, 0, { up: 1 }], ['light', 12, 1.2, { show: 1, y: -400 }], ['sky', 12, 1.4, 'sunrise'],
  ] },
  // «Now I know that there is no God in all the earth but in Israel. Take a gift from your servant!»
  { verse: '12.5.15', lasts: 11, cues: [
    ['water flow count ring-r spots', 0, 0.4, { up: 0 }], ['desert', 0, 0.4, { up: 1 }], ['light', 0, 0.6, { show: 0 }], ['cottage', 0, 0, { dx: -70 }], ['cottage', 0, 0.4, { up: 1 }], ['cottage/leaf', 0, 0, { wide: 0.2 }], ['cottage/light', 0, 0, { show: 1 }], ['elisha', 0.4, 0, { up: 1 }], ['elisha', 0.4, 0.5, { show: 1 }], ['elisha', 0.8, 0.8, { dx: -72, z: 0.28 }], ['naaman', 0, 0, { y: 0, dx: 230, z: 0.26, pose: 'gives', face: -1 }], ['naaman', 0, 1.2, { dx: 58 }, 'even'], ['naaman', 1.4, 0, { pose: 'bows' }], ['chest-1', 2.4, 0.4, { up: 1 }, 'pop'], ['naaman', 2.6, 0, { pose: 'gives' }], ['elisha', 3.4, 0, { pose: 'refuses' }], ['chest-1', 4.6, 0.4, { up: 0 }],
    // He asked for as much earth as two mules can carry.
    ['mule', 5, 0, { up: 1, dx: 260 }], ['mule', 5, 1, { dx: 126 }, 'even'], ['earth-1', 6.2, 0, { up: 1, y: -160 }], ['earth-1', 6.2, 0.4, { y: -58 }, 'fall'], ['earth-2', 6.9, 0, { up: 1, y: -160 }], ['earth-2', 6.9, 0.4, { y: -58 }, 'fall'], ['mule', 6.6, 0.1, { y: 3 }], ['mule', 6.7, 0.2, { y: 0 }], ['elisha', 7.8, 0, { pose: 'blesses' }], ['girl', 8, 0, { up: 1, dx: 96, z: 0.18, pose: 'stands', face: -1 }], ['girl', 8.2, 0, { pose: 'glad' }], ['girl', 8.2, 0, { jumps: 7 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('light/rays').turn = time * 12;
  if (beat === SEVEN) { of('flow').dx = 26 * swing(time, 1.6); of('flow').y += 3 * swing(time, 2.9); }
  if (beat === ANGER) of('thought').turn = 1.6 * swing(time, 3);
  if (beat === GIRL) of('says').turn = 1.2 * swing(time, 1.8);
  if (beat === DOOR && since > 3.2) of('horse-1').turn = 1.4 * swing(time, 1.7);
  if (beat === BACK) of('cottage/light').size = 1 + 0.03 * swing(time, 2);
}
