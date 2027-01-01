// The man with the measuring line, Zechariah 2 (docs/claude/vandring.md). He has come to find out where the walls should
// stand. There will be so many people that no wall is long enough, so they get another kind.
import { acts, each, goes, lent, row, swing } from '../walk-kit.js';

const HOMES = row('homes', 4), FOLK = ['mother', 'girl', 'man', 'old', 'boy'], CATTLE = ['ox', 'ewe', 'lamb'];
const FIRES = ['fire-back', 'fire-front'];

export const beside = { story: 'jerusalems-maaling-og-lofte', verse: '38.2.9', sky: 'morning', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'track'], { behind: true, over: 0, sharp: 0.5 }), ...lent('haggai-zechariah', ['mound', 'wreck'], { behind: true, over: 1, sharp: 0.5 }), zechariah: acts('sakarja-profet', 'wonders points', { over: 9 }), young: acts('young', 'walks=walk+line bends=bend stands wonders', { over: 8 }), cord: { is: 'new-temple/cord', over: 7, lit: true }, rod: { is: 'new-temple/rod', over: 7 }, angel: acts('angel', 'speaks points', { over: 8, lit: true }), runner: acts('angel2', 'runs speaks stands', { over: 8, lit: true }),
  ...each(HOMES, (i) => (i ? { like: 'homes-1', limbs: true, behind: true, over: 3, lit: 'win' } : { behind: true, over: 3, lit: 'win' })), ...each(FOLK, (i) => acts(['woman2', 'girl', 'man4', 'oldwoman', 'child2'][i], ['stands sits=sittalk', 'runs=childrun sits=childhold', 'walks sits=sit', 'stands sits=sit', 'runs=childrun sits=sleep'][i], { over: 8, shadow: i % 3 ? 20 : 28 })), ox: { is: 'ox@80,110', over: 7 }, ewe: { is: 'a-sheep', over: 7 }, lamb: { like: 'ewe', over: 8 }, 'fire-back': { behind: true, over: 2, lit: true, sharp: 0.7 }, 'fire-front': { behind: true, over: 12, lit: true, sharp: 0.7 }, 'glory-mid': { over: 4, lit: true },
};

export const first = {
  ridge: { z: 1.5 }, track: { z: 0.66 }, mound: { z: 0.9 }, wreck: { z: 0.84 }, zechariah: { dx: -130, z: 0.3 }, young: { dx: -96, z: 0.46 }, cord: { dx: -96, y: -52, z: 0.462, size: 1.3, wide: 0.02, show: 0 }, rod: { dx: -96, z: 0.47, size: 0.9 }, angel: { dx: -330, x: -60, z: 0.36 }, runner: { dx: 330, x: 60, z: 0.38, face: -1 },
  ...each(HOMES, (i) => ({ dx: [-110, 92, -196, 200][i], z: [0.72, 0.8, 1.02, 1.08][i], size: 0.2, show: 0, face: i % 2 ? -1 : 1 })), ...each(FOLK, (i) => ({ dx: [-96, 330, 380, 70, 420][i], x: [0, 60, 60, 0, 60][i], z: [0.38, 0.26, 0.42, 0.36, 0.24][i], face: i === 0 ? 1 : -1, show: i % 3 ? 1 : 0 })), ox: { dx: 340, x: 60, z: 0.5, size: 1.1 }, ewe: { dx: 380, x: 60, z: 0.44, size: 1.1 }, lamb: { dx: 410, x: 60, z: 0.4, size: 0.84 }, 'fire-back': { z: 1.16, y: -30, tall: 0.02, size: 1.3 }, 'fire-front': { z: 0.12, y: 6, tall: 0.02 }, 'glory-mid': { dx: 0, y: -60, z: 0.9, size: 1.5, show: 0 }, world: { far: 0 }, sky: { is: 'morning' },
};

export const beats = [
  // «I looked up, and there was a man with a measuring line in his hand. Where are you going? To measure Jerusalem, and see how wide and how long it is.»
  { verse: '38.2.5-6', lasts: 12, cues: [
    ['ridge track mound wreck', 0, 0.5, { up: 1 }], ['zechariah young', 0.3, 0.4, { up: 1 }], ['rod', 1, 0.4, { up: 1 }, 'pop'], ['cord', 1.4, 0, { up: 1 }], ['cord', 1.4, 0.3, { show: 1 }], ['young', 1.6, 0, { pose: 'walks' }], ['young', 1.6, 3.4, { dx: 130 }, 'even'], ['cord', 1.6, 3.4, { wide: 0.96 }, 'even'], ['young', 5, 0, { pose: 'bends' }], ['young', 7, 0, { pose: 'stands', face: -1 }], ['zechariah', 4, 0, { pose: 'points' }], ['young', 9, 0, { pose: 'bends' }],
  ] },
  // «The angel who spoke with me went out, and another angel came to meet him. Run and tell that young man: Jerusalem shall be an open city, because there will be so many people and animals in it.»
  { verse: '38.2.7-8', lasts: 16, cues: [
    ['zechariah', 0, 0.5, { show: 0 }], ['angel runner', 0.2, 0, { up: 1 }], ['angel', 0.3, 1.5, { dx: -96, x: 0 }, 'out'], ['runner', 0.4, 1.5, { dx: -14, x: 0 }, 'out'], ['angel', 1.9, 0, { pose: 'points' }], ['runner', 2.8, 0, { pose: 'runs', face: 1 }], ['runner', 2.8, 1.1, { dx: 66 }, 'even'], ['runner', 3.9, 0, { pose: 'speaks' }], ['young', 3.9, 0, { pose: 'wonders', face: -1 }], ['cord', 5, 0.9, { wide: 0.02, show: 0 }, 'fall'], ['rod', 5, 0.6, { turn: -84, show: 0 }, 'fall'], ['wreck mound', 5.2, 1.4, { show: 0 }], [HOMES.join(' '), 5.4, 0, { up: 1 }], ...HOMES.flatMap((name, i) => [[name, 5.6 + i * 0.6, 0.2, { show: 1 }], [name, 5.6 + i * 0.6, 0.8, { size: 1.1 }, 'pop']]), ['angel runner young', 8, 0.6, { show: 0 }], [`${FOLK.join(' ')} ${CATTLE.join(' ')}`, 8.2, 0, { up: 1 }], ['mother old', 8.4, 0.5, { show: 1 }], ...goes('girl', 8.4, 1.8, { dx: -28, x: 0 }, 'sits', 'runs'), ...goes('man', 8.8, 1.8, { dx: 112, x: 0 }, 'sits'), ...goes('boy', 9, 2, { dx: 20, x: 0 }, 'runs', 'runs'), ['ox', 8.6, 2.6, { dx: -150, x: 0 }, 'even'], ['ewe', 9, 2.4, { dx: 162, x: 0 }, 'even'], ['lamb', 9.4, 2.4, { dx: 122, x: 0 }, 'even'],
  ] },
  // «I myself will be a wall of fire round it, says the Lord, and I will be the glory in the middle of it.»
  { verse: '38.2.9', lasts: 13, cues: [
    ['sky', 0.2, 3, 'starry'], ['world', 0.2, 3, { night: 0.36 }], ['ox ewe lamb', 0.2, 1, { show: 0 }], [FIRES.join(' '), 1.4, 0, { up: 1 }], [FIRES.join(' '), 1.4, 2.6, { tall: 1 }, 'smooth', 0.3], [FOLK.join(' '), 3, 0, { pose: 'sits' }, 'smooth', 0.2], ['glory-mid', 4.4, 0, { up: 1 }], ['glory-mid', 4.4, 2.4, { show: 1 }, 'smooth'], ['glory-mid', 7, 2, { size: 1.8 }, 'smooth'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { of('fire-back/all').tall = 1 + 0.07 * swing(time, 4.6); of('fire-front/all').tall = 1 + 0.08 * swing(time, 5.4, 1); of('fire-back').dx += 9 * swing(time, 2.2); of('fire-front').dx += 9 * swing(time, 2.6, 2); of('glory-mid').size *= 1 + 0.03 * swing(time, 1.6); of('runner').y += 2 * swing(time, 1.8); }
