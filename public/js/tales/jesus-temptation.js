// Forty days in the desert, Matthew 4, as they are told at their stop on the walk (docs/claude/vandring.md).
// What goes through it is a stone for each day. When he is most hungry, a shadow falls on them, and they look like bread.
import { DUST, puff } from '../walk-kit.js';

const [DAYS, BREAD, KINGDOMS, SERVED] = [0, 1, 2, 3];
const [STONES, LOAVES] = ['s', 'b'].map((kind) => [1, 2, 3, 4, 5].map((n) => `forty/${kind}${n}`));
const REALMS = [1, 2, 3, 4, 5, 6].map((n) => `realms/r${n}`);
const angel = (look, held) => ({ is: { comes: `${look}.carry+${held}`, serves: `${look}.kneelgive+${held}` }, over: 6, lit: true });

export const cast = {
  forty: { over: 5 }, 'loaf-1': { over: 9, sharp: 1.4 }, jesus: { is: { stands: 'jesus.stand', walks: 'jesus.walk', sits: 'jesus.sitsad', lays: 'jesus.tend', reaches: 'jesus.plead', prays: 'jesus.kneel', answers: 'jesus.raise', away: 'jesus.point', eats: 'jesus.sit+bread' }, over: 6, lit: true, sharp: 1.3 },
  'shade-low': { over: 4 }, shade: { over: 3, sharp: 1 }, crown: { is: 'crown', over: 8, lit: true, sharp: 1.4 }, peak: { behind: true, over: 1 }, realms: { behind: true, over: 0, lit: true, sharp: 0.9 }, 'angel-1': angel('angel', 'bread'), 'angel-2': angel('angel2', 'jar'), glow: { is: 'burning-bush/glow', over: 2, lit: true, sharp: 0.5 },
  'dust-1': DUST['dust-1'], 'cairn-1': { is: 'x-thornbush', behind: true }, 'cairn-2': { like: 'cairn-1', behind: true },
};

export const first = {
  forty: { dx: 26, z: 0.12, size: 1.02 }, ...Object.fromEntries([...STONES, ...LOAVES].map((name) => [name, { show: 0 }])), 'loaf-1': { dx: 6, z: 0.1, show: 0 }, 'loaf-1/bread': { show: 0 }, 'loaf-1/steam': { show: 0 }, jesus: { dx: -96, z: 0.28, pose: 'stands' }, 'shade-low': { dx: 420, z: 0.16, show: 0 }, shade: { dx: 100, z: 0.3, size: 1.1, show: 0 }, 'shade/arm': { turn: -40 },
  crown: { dx: -76, y: -300, z: 0.27, size: 0.5, show: 0 }, peak: { dx: 0, y: 700, z: 0.44 }, realms: { dx: 0, y: -190, z: 1.1, size: 1, show: 0 }, ...Object.fromEntries([...REALMS, 'realms/shine'].map((name) => [name, { show: 0 }])), 'angel-1': { dx: -50, y: -520, z: 0.3, show: 0 }, 'angel-2': { dx: 90, y: -560, z: 0.32, face: -1, show: 0 }, glow: { dx: 10, y: -70, z: 0.36, size: 1.2, show: 0 },
  'cairn-1': { x: -210, z: 0.7, size: 0.8 }, 'cairn-2': { x: 226, z: 0.9, size: 0.7, face: -1 }, world: { far: 0 }, sky: { is: 'noon' },
};

/** The days: how far into the picture each one begins. A night and a day, and a row of eight stones. */
const DAY = [1.2, 3.4, 5.6, 7.8, 10];

export const beats = [
  // He fasted for forty days and forty nights, and after that he was hungry.
  { verse: '40.4.2 42.4.2', lasts: 13.2, cues: [
    ['forty cairn-1 cairn-2', 0, 0, { up: 1 }], ['jesus', 0.1, 0.4, { up: 1 }], ...DAY.flatMap((at, i) => [[STONES[i], at, 0, { y: -16 }], [STONES[i], at, 0.35, { show: 1, y: 0 }, 'fall'], ...(i < 4 ? [['sky', at + 0.3, 0.6, 'starry'], ['world', at + 0.3, 0.6, { night: 0.3 }], ['sky', at + 1.3, 0.6, 'noon'], ['world', at + 1.3, 0.6, { night: 0 }]] : [])]),
    ['jesus', 0.6, 0, { pose: 'lays' }], ['jesus', 1.8, 0, { pose: 'prays' }], ['jesus', 3, 0, { pose: 'lays' }], ['jesus', 4, 0, { pose: 'stands' }], ['jesus', 5.2, 0, { pose: 'lays' }], ['jesus', 6.2, 0, { pose: 'prays' }], ['jesus', 7.4, 0, { pose: 'lays' }], ['jesus', 8.4, 0, { pose: 'sits' }], ['air', 7, 2, { dust: 0.6 }],
  ] },
  // «Man does not live by bread alone, but by every word that comes from the mouth of God.»
  { verse: '40.4.4 42.4.4', lasts: 15.6, cues: [
    ['air', 0, 1, { dust: 0 }], ['shade-low', 0.3, 0, { up: 1, show: 0.9 }], ['shade-low', 0.3, 1.8, { dx: 100 }], ['shade', 1.9, 0, { up: 1, wide: 0.5 }], ['shade', 1.9, 1, { show: 0.95, wide: 1 }], ['sky', 1.2, 1.6, 'gold'], ['shade/arm', 2.8, 0.8, { turn: 0 }], ['shade-low', 3.2, 1.2, { dx: 40, wide: 1.5 }], ...LOAVES.flatMap((name, i) => [[name, 3.8 + i * 0.22, 0.35, { show: 1 }], [STONES[i], 4.1 + i * 0.22, 0, { show: 0 }]]),
    ['loaf-1', 5, 0, { up: 1, size: 0.4 }], ['loaf-1', 5, 0.4, { show: 1, size: 1 }, 'pop'], ['loaf-1/stone', 5.1, 0.5, { show: 0 }], ['loaf-1/bread', 5, 0.5, { show: 1 }], ['loaf-1/steam', 5.6, 0.4, { show: 0.8 }], ['jesus', 5.4, 0, { pose: 'reaches' }], ['world', 0, 0, { at: 'loaf-1', up: 60 }], ['world', 5.2, 1.6, { zoom: 1.24 }],
    ['jesus', 8.4, 0, { pose: 'prays' }], ['jesus', 9.4, 0, { pose: 'answers' }], ['air', 9.4, 1, { manna: 1 }], ['glow', 9.2, 0, { up: 1, dx: -96 }], ['glow', 9.2, 1.6, { show: 0.7 }], ['world', 9.4, 1.4, { zoom: 1 }], ['loaf-1/steam', 9.6, 0.3, { show: 0 }], ['loaf-1/stone', 9.8, 0.3, { show: 1 }], ['loaf-1/bread', 10, 0.4, { show: 0 }], ...STONES.flatMap((name, i) => [[name, 10 + i * 0.16, 0.2, { show: 1 }], [LOAVES[i], 10.2 + i * 0.16, 0.3, { show: 0 }]]),
    ['shade/arm', 10.6, 0.6, { turn: -50 }], ['shade', 11, 1.2, { size: 0.9, dx: 124 }], ['shade-low', 11, 1.2, { dx: 124, wide: 1 }], ['air', 12.6, 1.4, { manna: 0 }], ['glow', 12.6, 1.2, { show: 0 }], ['jesus', 13, 0, { pose: 'stands' }],
  ] },
  // «Away from me, Satan! You shall worship the Lord your God, and serve him alone.»
  { verse: '40.4.8-10 42.4.5-8', lasts: 17, cues: [
    ['glow', 0, 0, { up: 0 }], ['shade', 0.3, 0.8, { size: 1.24, dx: 78, z: 0.34 }], ['shade/arm', 0.6, 0.8, { turn: 22 }], ['forty loaf-1 cairn-1 cairn-2 shade-low', 1, 1.6, { y: 620 }], ['forty loaf-1 cairn-1 cairn-2 shade-low', 2.6, 0, { up: 0 }], ['peak', 0.8, 0, { up: 1 }], ['peak', 0.8, 2, { y: -28 }], ['jesus', 1, 1.8, { dx: -62, y: -76 }], ['shade', 1, 1.8, { y: -74 }], ['sky', 1.4, 1.8, 'dusk'], ['world', 1.4, 1.6, { night: 0.2 }],
    ['realms', 2.8, 0, { up: 1, show: 1 }], ['realms/shine', 3, 1.6, { show: 1 }], ...REALMS.flatMap((name, i) => [[name, 3.2 + i * 0.5, 0, { y: 60 }], [name, 3.2 + i * 0.5, 0.6, { show: 1, y: 0 }, 'pop']]), ['shade/arm', 3, 0.6, { turn: 30 }], ['shade/arm', 6.6, 0.8, { turn: 34 }], ['crown', 7, 0, { up: 1, dx: -76, y: -300, size: 0.5 }], ['crown', 7, 0.5, { show: 1, size: 1 }, 'pop'], ['shade/arm', 8, 1, { turn: 25 }], ['crown', 8, 1, { y: -258 }],
    ['shade/arm', 9.6, 0.9, { turn: -38 }], ['crown', 9.6, 0.9, { dx: 14, y: -84 }], ['jesus', 11.4, 0, { pose: 'away' }], ['shade', 11.7, 0.4, { dx: 98 }], ['shade/arm', 11.7, 0.4, { turn: -70 }], ['crown', 11.9, 0.5, { size: 0.8, turn: 24 }], ['crown', 12.2, 0.8, { show: 0 }], ...puff(1, 12.2, 0, 0.27, 0.6), ['dust-1', 12.2, 0, { dx: 14, y: -80 }], ['dust-1', 12.21, 1.1, { y: -92 }], [REALMS.join(' '), 12, 0.5, { show: 0 }, 'smooth', 0.12], ['realms/shine', 12.2, 1, { show: 0 }], ['shade', 12.3, 1.8, { dx: 250, size: 0.5, show: 0, turn: 24 }], ['jesus', 14.6, 0, { pose: 'stands' }], ['sky', 12.6, 1.8, 'evening'], ['world', 12.6, 1.6, { night: 0.14 }],
  ] },
  // Then the devil left him, and angels came and served him.
  { verse: '40.4.11', lasts: 11.6, cues: [
    ['shade crown realms', 0, 0, { up: 0 }], ['peak', 0.2, 1.6, { y: 700 }], ['peak', 1.8, 0, { up: 0 }], ['jesus', 0.2, 1.6, { y: 0, dx: 8, z: 0.26 }], ['forty loaf-1 cairn-1 cairn-2', 0.2, 0, { up: 1 }], ['forty loaf-1 cairn-1 cairn-2', 0.2, 1.6, { y: 0 }], ['loaf-1', 0.2, 0, { show: 0 }], ['jesus', 2, 0, { pose: 'sits' }], ['sky', 1.4, 1.6, 'starry'], ['world', 1.4, 1.6, { night: 0.12 }],
    ['angel-1 angel-2', 2.6, 0, { up: 1 }], ['angel-1', 2.6, 0.7, { show: 1 }], ['angel-1', 2.6, 2.2, { dx: -66, y: 0 }], ['angel-2', 3, 0.7, { show: 1 }], ['angel-2', 3, 2.2, { dx: 84, y: 0 }], ['glow', 3.4, 0, { up: 1, dx: 8 }], ['glow', 3.4, 2, { show: 0.8 }], ['angel-1', 5, 0, { pose: 'serves' }], ['angel-2', 5.4, 0, { pose: 'serves' }], ['jesus', 6.4, 0, { pose: 'eats' }], ['air', 6, 2, { manna: 0.2 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  // A shadow does not stand still.
  of('shade').wide *= 1 + 0.05 * swing(time, 1.9); of('shade').turn += 1.8 * swing(time, 1.1); of('shade/arm').turn += 3 * swing(time, 1.4); of('shade-low').wide *= 1 + 0.06 * swing(time, 1.6);
  if (beat === BREAD) of('loaf-1/steam').y += 4 * swing(time, 2.6);
  if (beat === KINGDOMS) of('crown').turn += 4 * swing(time, 2);
  if (beat === SERVED) { of('glow').size *= 1 + 0.04 * swing(time, 1.6); of('angel-1').turn += 1.2 * swing(time, 1.4); of('angel-2').turn -= 1.2 * swing(time, 1.4); }
  if (beat === DAYS) of('jesus').turn += 0.8 * swing(time, 1.2);
}
