// The scroll Ezekiel was given to eat, Ezekiel 2,1–3,15 (docs/claude/vandring.md). It is full of laments, and it tastes of
// honey. Then he sits with them for seven days and says nothing.
import { acts, chariotMoves, each, row, swing } from '../walk-kit.js';

const DROPS = row('honeydrop', 3), FOLK = ['one', 'two', 'three', 'four'], DAYS = [0, 1, 2, 3, 4, 5];

export const beside = { story: 'kallet-til-esekiel', verse: '26.2.8', sky: 'gold', land: 'desert' };
export const clears = true;

export const cast = {
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, sand: { is: 'pillar-cloud-fire/dunes', behind: true, over: 1, sharp: 0.5 }, track: { is: 'prodigal-son/track', behind: true, over: 2, sharp: 0.5 }, chariot: { is: 'ezekiel-wheels/chariot', over: 4, lit: true, sharp: 1.2 }, seer: acts('esekiel', 'falls=bow stands reaches holds=hold+scroll heart=heart sits weeps=sitsad walks raises=raise', { over: 8 }), breath: { is: 'sealed-144/gust-1', over: 9, lit: true }, 'thorn-1': { over: 6 }, 'thorn-2': { over: 6 }, 'scorpion-1': { over: 9 }, ...each(FOLK, (i) => acts(['man4', 'woman2', 'old3', 'rich'][i], 'turns=back sits weeps=sitsad stands', { over: 7 })),
  godhand: { over: 10, lit: true }, wescroll: { over: 11, lit: true }, ...each(DROPS, (i) => (i ? { like: 'honeydrop-1', over: 12, lit: true } : { over: 12, lit: true })), kebar: { is: 'seven-trumpets/stream', behind: true, over: 2, sharp: 0.5 }, hut: { is: 'house@80,110*1.9', over: 3 },
};

export const first = {
  ridge: { z: 1.5 }, sand: { z: 1.02, wide: 1.25 }, track: { z: 0.66 }, chariot: { dx: 40, y: -70, z: 1, size: 1, show: 0.9 }, 'chariot/bolt': { show: 0 }, seer: { dx: -70, z: 0.3, pose: 'falls' }, breath: { dx: -330, x: -60, y: -70, z: 0.26, size: 1 }, 'thorn-1': { dx: 16, z: 0.34, size: 1.1 }, 'thorn-2': { dx: 154, z: 0.3, size: 1.2 }, 'scorpion-1': { dx: 200, z: 0.22 }, ...each(FOLK, (i) => ({ dx: [52, 90, 128, 72][i], z: [0.38, 0.35, 0.4, 0.44][i], pose: 'turns' })), godhand: { dx: 330, x: 60, y: -210, z: 0.4, size: 1, face: -1, show: 1 }, wescroll: { dx: 24, y: -218, z: 0.38, size: 0.9, show: 0 }, 'wescroll/sheet': { tall: 0.05 }, 'wescroll/foot': { y: -92 }, ...each(DROPS, (i) => ({ dx: -44 + i * 12, y: -130, z: 0.28, size: 0.8, show: 0 })), kebar: { z: 0.5 }, 'kebar/bitter': { show: 0 }, hut: { dx: 130, z: 0.9 }, world: { far: 0 }, sky: { is: 'gold' },
};

export const beats = [
  // «Stand up on your feet, and I will speak to you. I am sending you to a rebellious people. Do not be afraid, even if thorns are round you and you sit among scorpions.»
  { verse: '26.2.1-7', lasts: 11, cues: [
    ['ridge sand track chariot', 0, 0.5, { up: 1 }], ['seer', 0.3, 0.4, { up: 1 }], ['breath', 1, 0, { up: 1 }], ['breath', 1.1, 2.2, { dx: 330, x: 60 }, 'even'], ['seer', 2.2, 0, { pose: 'stands' }], ['chariot', 4, 1.4, { show: 0.3 }], [FOLK.join(' '), 4, 0.4, { up: 1 }, 'pop', 0.12], ['thorn-1 thorn-2', 5.6, 0.6, { up: 1 }, 'smooth', 0.2], ['scorpion-1', 6.4, 0, { up: 1 }], ['scorpion-1', 6.5, 2.4, { dx: 30 }, 'even'], ['seer', 8.4, 0, { pose: 'heart' }],
  ] },
  // «I saw a hand stretched out to me, and in it a scroll. He unrolled it before me. It was written on both sides: laments, sighing and woe.»
  { verse: '26.2.8-10', lasts: 8, cues: [
    [`${FOLK.join(' ')} thorn-1 thorn-2 scorpion-1`, 0, 0.6, { show: 0 }], ['chariot', 0, 1, { show: 0.7 }], ['seer', 0.2, 0, { pose: 'stands' }], ['godhand', 0.6, 0, { up: 1 }], ['godhand', 0.7, 2, { dx: 96, x: 0 }, 'out'], ['wescroll', 2.6, 0, { up: 1 }], ['wescroll', 2.6, 0.5, { show: 1 }], ['wescroll/sheet', 3.2, 1.6, { tall: 1 }, 'smooth'], ['wescroll/foot', 3.2, 1.6, { y: 0 }, 'smooth'], ['wescroll', 5.4, 0.5, { wide: 0.06 }, 'fall'], ['wescroll', 5.9, 0.5, { wide: 1 }, 'out'],
  ] },
  // «Eat this scroll, and go and speak to the house of Israel. So I ate it, and it was as sweet as honey in my mouth.»
  { verse: '26.3.1-3', lasts: 9, cues: [
    ['seer', 0.4, 0, { pose: 'reaches' }], ['wescroll/sheet', 0.8, 1, { tall: 0.05 }], ['wescroll/foot', 0.8, 1, { y: -92 }], ['wescroll', 1.8, 1, { dx: -34, y: -124, size: 0.5 }, 'smooth'], ['wescroll', 2.8, 0.3, { show: 0 }], ['seer', 2.8, 0, { pose: 'holds' }], ['godhand', 3, 1.4, { dx: 330, x: 60 }], ['seer', 4.4, 0, { pose: 'heart' }], [DROPS.join(' '), 4.6, 0, { up: 1 }], ...DROPS.flatMap((name, i) => [[name, 4.7 + i * 0.4, 0.3, { show: 1 }, 'pop'], [name, 4.9 + i * 0.4, 1.6, { y: -190 }, 'out'], [name, 6 + i * 0.4, 0.5, { show: 0 }]]),
  ] },
  // «The spirit lifted me up, and I went, bitter and stirred. I came to the exiles by the river Kebar, and sat there among them for seven days, stunned.»
  { verse: '26.3.10-15', lasts: 16, cues: [
    ['seer', 0.2, 0, { pose: 'raises' }], ['breath', 0, 0, { dx: -330, x: -60, y: -60 }], ['breath', 0.4, 2.2, { dx: 330, x: 60, y: -260 }, 'even'], ['seer', 0.8, 1.6, { y: -700, dx: 20 }, 'fall'], ['chariot', 0.8, 1.6, { show: 0, y: -260 }], ['track', 2.4, 0.4, { up: 0 }], ['sky', 2, 1.2, 'evening'], ['kebar hut', 2.4, 0.5, { up: 1 }], ...FOLK.map((name, i) => [name, 2.5, 0, { dx: [-128, -76, 74, 126][i], z: [0.34, 0.3, 0.3, 0.34][i], face: i < 2 ? 1 : -1, pose: 'weeps', show: 1, up: 1 }]), ['seer', 3, 0, { dx: -6, pose: 'stands' }], ['seer', 3.2, 1.4, { y: 0 }, 'out'], ['seer', 5, 0, { pose: 'sits' }], ...DAYS.flatMap((n) => [['sky', 6 + n * 1.5, 0.7, n % 2 ? 'day' : 'night'], ['world', 6 + n * 1.5, 0.7, { night: n % 2 ? 0 : 0.34 }]]), ['seer', 9, 0, { pose: 'weeps' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { chariotMoves(of, time); of('godhand').y += 4 * swing(time, 1.6); of('scorpion-1/tail').turn = 8 * swing(time, 3); of('kebar').dx += 14 * swing(time, 0.8); }
