// Psalm 23 (docs/claude/vandring.md). It is one road, and the land goes by: a staff of light goes ahead, and a lamb
// follows it. God is not drawn. He who sang it is there as a boy with his sheep, at the table, and grown old on the way home.
import { each, journey, rolls, row, swing } from '../walk-kit.js';

const [SHEPHERD, GREEN, PATHS, VALLEY, TABLE, HOME] = [0, 1, 2, 3, 4, 5];
export const clears = true;
export const beside = { psalm: 23, verse: '19.23.1', sky: 'dawn', land: 'galilee' };

/** The road, and what stands along it. */
const LEGS = [[SHEPHERD, 6.6, 3.2, 420], [GREEN, 5.2, 2.8, 540], [PATHS, 3, 6.6, 860], [VALLEY, 0, 6, 820], [VALLEY, 11.4, 3.6, 880], [TABLE, 0, 2.6, 560], [HOME, 1, 7, 1240]];
const LANDS = { 'ridge-1': 900, 'ridge-2': 1000, lea: 800, way: 800 };
const STANDS = { boy: -72, 'sheep-1': 96, 'sheep-2': -168, 'sheep-3': 190, pool: 1060, 'vale-1': 2640, 'vale-2': 2640, 'wolf-1': 2692, 'wolf-2': 2546, board: 4092, 'foe-1': 3988, 'foe-2': 4186, 'foe-3': 4244, 'foe-4': 3934, house: 5298 };
const [BLOOMS, FOES, WOLVES, MERCIES] = [row('bloom', 10), row('foe', 4), row('wolf', 2), row('mercy', 2)];
const EYES = WOLVES.map((name) => `${name}/eye`).join(' ');
const FUR = WOLVES.flatMap((name) => ['body', 'leg-f', 'leg-b', 'head'].map((limb) => `${name}/${limb}`)).join(' ');

export const cast = {
  'ridge-1': { behind: true, over: -2, sharp: 0.4, travels: 940 }, 'ridge-2': { behind: true, over: -1, sharp: 0.5, travels: 1000 }, lea: { behind: true, sharp: 0.6, travels: 800 }, way: { behind: true, over: 1, sharp: 0.7, travels: 800, lit: true },
  boy: { is: 'david.sit+harp:curls,bare', over: 4, shadow: 46 }, notes: { is: '#notes', over: 6, lit: true }, 'sheep-1': { is: 'a-sheep', over: 3, limbs: false, shadow: 32 }, 'sheep-2': { like: 'sheep-1', over: 3, shadow: 32 }, 'sheep-3': { like: 'sheep-1', over: 2, shadow: 32 },
  crook: { over: 8, lit: true, sharp: 1.2 }, lamb: { over: 9, shadow: 40, sharp: 1.3 }, pool: { behind: true, over: 2 }, 'vale-1': { behind: true, sharp: 0.35 }, 'vale-2': { behind: true, over: 1, sharp: 0.45 },
  'wolf-1': { is: 'good-shepherd/wolf-1', over: 3, lit: 'eye' }, 'wolf-2': { like: 'wolf-1', limbs: true, over: 2, lit: 'eye' }, ring: { is: 'jesus-birth/glow', over: 6, lit: true, sharp: 0.5 }, spot: { over: 3, lit: true, sharp: 0.7 },
  board: { over: 6, shadow: 104, sharp: 1.1 }, david: { is: { sits: 'david.sit:beard,bare', stands: 'david.stand:beard,bare', walks: 'david.walk:beard,bare' }, over: 5, shadow: 30 }, old: { is: 'david.walk+staff:long,bare,h5', over: 5, shadow: 30 }, foe: { is: 'soldier.guard+spear' }, ...each(FOES, () => ({ like: 'foe', tones: ['#12101a', '#1a1826', '#242133', '#2f2b41', '#3a3650'], over: 1 })),
  horn: { is: 'david-anointed/horn', over: 9, lit: true }, oil: { is: 'saul-king/oil', over: 9, lit: true }, house: { behind: true, over: 1, lit: 'rays win inside', sharp: 0.9 }, 'mercy-1': { over: 7, lit: true }, 'mercy-2': { like: 'mercy-1', limbs: true, over: 7, lit: true },
  ...each(BLOOMS, (i) => (i < 4 ? { is: `day-3/bloom-${i + 1}`, over: 3 } : { like: `bloom-${(i % 4) + 1}`, over: 3 })),
};

export const first = {
  'ridge-1': { z: 2.3 }, 'ridge-2': { z: 1 }, lea: { z: 0.3 }, way: { z: 0.14, show: 0 }, boy: { z: 0.36 }, notes: { dx: -50, y: -130, z: 0.33, size: 0.4, show: 0 }, 'sheep-1': { z: 0.5, face: -1 }, 'sheep-2': { z: 0.5 }, 'sheep-3': { z: 0.62, face: -1 },
  crook: { dx: 104, z: 0.2, show: 0 }, lamb: { dx: 42, z: 0.12, pose: 'stands' }, 'lamb/head': { turn: 64 }, pool: { y: -6, z: 0.02 }, 'pool/ring-1': { size: 0.1, show: 0 }, 'pool/ring-2': { size: 0.1, show: 0 }, 'pool/ring-3': { size: 0.1, show: 0 },
  'vale-1': { y: 60, z: 1.7 }, 'vale-2': { y: 50, z: 0.74 }, 'wolf-1': { y: -148, z: 0.73, face: -1, size: 1.1 }, 'wolf-2': { y: -152, z: 0.735, size: 0.94 }, ...each(FUR.split(' '), () => ({ show: 0 })), ...each(EYES.split(' '), () => ({ show: 0 })), ring: { dx: 70, z: 0.25, size: 0.1, show: 0 }, spot: { dx: 40, y: 4, z: 0.16, show: 0 }, 'spot/ripple': { show: 0 },
  board: { z: 0.26 }, david: { dx: 4, y: -12, z: 0.36, pose: 'sits' }, old: { dx: -6, z: 0.3, show: 0 }, ...each(FOES, (i) => ({ z: [0.5, 0.52, 0.72, 0.74][i], face: [1, -1, -1, 1][i] })), horn: { dx: -50, y: -236, z: 0.3, size: 0.9, face: -1, show: 0 }, oil: { dx: 6, y: -150, z: 0.3, show: 0 }, 'oil/stream': { size: 0.1 }, 'oil/glow': { show: 0 }, 'board/halo': { show: 0 }, 'board/flow': { tall: 0.02, show: 0 },
  house: { z: 0.66, size: 1.1 }, 'house/rays': { show: 0 }, 'house/win': { show: 0 }, 'mercy-1': { dx: -60, y: -92, z: 0.28, show: 0 }, 'mercy-2': { dx: -104, y: -128, z: 0.34, show: 0, size: 0.86 }, ...each(BLOOMS, (i) => ({ z: 0.1 + ((i * 7) % 5) * 0.07, size: 0.01 })),
  world: { far: 0, up: 90, zoom: 1.2 }, sky: { is: 'dawn' },
};

export const beats = [
  // «The Lord is my shepherd; I lack nothing.»
  { verse: '19.23.1', lasts: 10, cues: [
    ['ridge-1 ridge-2 lea', 0, 0.5, { up: 1 }], ['boy', 0.3, 0.4, { up: 1 }, 'pop'], ['sheep-1 sheep-2 sheep-3', 0.5, 0.4, { up: 1 }, 'pop', 0.12], ['lamb', 0.8, 0.4, { up: 1 }, 'pop'], ['notes', 0, 0, { up: 1 }], ['sky', 1.6, 5, 'morning'],
    ['crook', 3.4, 0, { up: 1 }], ['crook', 3.5, 1.8, { show: 1 }], ['lamb/head', 4, 0.6, { turn: -6 }], ['lamb', 5.2, 1.2, { dx: 24 }], ['crook', 6, 1.6, { dx: 52 }], ['lamb', 6.6, 2.4, { dx: -38 }], ['notes', 7, 0, { up: 0 }], ['world', 4, 3, { zoom: 1.3 }],
  ] },
  // «He makes me lie down in green pastures, he leads me beside still waters.»
  { verse: '19.23.2', lasts: 12, cues: [
    ['sky', 0, 3, 'day'], ['lamb', 0.6, 0, { pose: 'lies' }], ['lamb', 0.6, 0.5, { y: 16 }], ['lamb/head', 1, 0.7, { turn: 10 }], ['air', 0, 1.5, { petals: 0.35, birds: 0.3 }], ['lamb', 4.5, 0.4, { y: 0 }], ['lamb', 4.6, 0, { pose: 'stands' }], ['lamb/head', 4.5, 0.5, { turn: -6 }], ['crook', 4.8, 1, { dx: 60 }], ['crook', 7, 1.4, { dx: 56 }], ['pool', 0, 0, { up: 1 }],
    ['lamb', 7.8, 0.8, { dx: -64, z: 0.07 }], ['lamb/head', 8.5, 0.7, { turn: 66 }], ...[1, 2, 3].flatMap((n) => [['pool/ring-' + n, 9 + n * 0.55, 0, { size: 0.3, show: 0.9 }], ['pool/ring-' + n, 9.01 + n * 0.55, 1.9, { size: 1.9, show: 0 }, 'out']]),
  ] },
  // «He restores my soul. He leads me in paths of righteousness for his name's sake.»
  { verse: '19.23.3', lasts: 10, cues: [
    ['lamb/head', 0.2, 0.6, { turn: -12 }], ['ring', 0.5, 0, { up: 1, dx: -52, y: -46, size: 0.3 }], ['ring', 0.6, 1.4, { show: 0.55, size: 0.8 }], ['ring', 2.2, 1, { show: 0 }], ['lamb', 1.2, 0, { jumps: 20 }], ['lamb', 2.6, 0, { jumps: 0 }], ['lamb', 2.6, 0.9, { dx: -38, z: 0.12 }], ['crook', 2.6, 1.4, { dx: 52 }], ['way', 2.4, 0, { up: 1 }], ['way', 2.8, 1.8, { show: 1 }], ['lamb/head', 3, 0.6, { turn: -4 }], ['sky', 3, 5, 'gold'], ['air', 6, 2, { petals: 0, birds: 0 }], ['pool', 8, 0, { up: 0 }], ['vale-1 vale-2', 3, 0, { up: 1 }],
  ] },
  // «Though I walk through the valley of the shadow of death, I fear no evil, for you are with me. Your rod and your staff, they comfort me.»
  { verse: '19.23.4', lasts: 15, cues: [
    ['sky', 0, 3, 'evening'], ['sky', 3.2, 2.6, 'deep'], ['world', 1, 4, { night: 0.34 }], ['spot', 1, 0, { up: 1 }], ['spot', 2, 2.4, { show: 1 }], ['crook/glow', 2, 3, { size: 1.25 }], ['world', 3, 4, { zoom: 1.45 }], ['wolf-1 wolf-2', 2, 0, { up: 1 }], [EYES, 5, 0.5, { show: 1 }, 'smooth', 0.7], [FUR, 7, 1.2, { show: 1 }], ['lamb/head', 6.4, 0.5, { turn: 12 }], ['lamb', 7.2, 0.8, { dx: -4 }],
    ['crook', 9.2, 0.4, { y: -26 }], ['crook', 9.7, 0.16, { y: 0 }, 'fall'], ['spot/ripple', 9.84, 0, { size: 0.5, show: 1 }], ['spot/ripple', 9.86, 1.6, { size: 3.4 }, 'out'], ['spot/ripple', 10, 1.3, { show: 0 }], ['crook/glow', 9.84, 0.7, { size: 1.7 }, 'out'], ['crook/glow', 11, 2, { size: 1 }], ['spot', 9.86, 0.6, { size: 1.5 }, 'out'], [WOLVES.join(' '), 10.2, 0, { face: 1 }], [WOLVES.join(' '), 10.2, 1.5, { dx: 110 }], [`${FUR} ${EYES}`, 10.6, 0.8, { show: 0 }], ['lamb/head', 10.4, 0.6, { turn: -8 }], ['wolf-1 wolf-2', 11.6, 0, { up: 0 }], ['lamb', 11.4, 1.6, { dx: -38 }], ['world', 11.4, 3, { zoom: 1.2 }], ['sky', 11.4, 3, 'dusk'], ['world', 11.6, 3, { night: 0 }], ['spot', 12.6, 1.6, { show: 0 }], ['spot', 14.4, 0, { up: 0 }],
  ] },
  // «You prepare a table before me in the presence of my enemies. You anoint my head with oil; my cup overflows.»
  { verse: '19.23.5', lasts: 13, cues: [
    [`board david ${FOES.join(' ')}`, 0, 0, { up: 1 }], ['vale-1 vale-2', 2.4, 0, { up: 0 }], ['way', 0.4, 1.6, { show: 0 }], ['sky', 0.4, 2.4, 'evening'], ['world', 0.4, 2, { night: 0.1 }], ['crook', 0.6, 1.8, { dx: 92, z: 0.4 }], ['lamb', 1, 1.6, { dx: -100, z: 0.1, size: 0.9 }], ['lamb', 2.8, 0, { pose: 'lies' }], ['lamb', 2.8, 0.5, { y: 15 }],
    ['horn', 5.8, 0, { up: 1 }], ['horn', 5.8, 0.8, { show: 1 }], ['horn', 6.8, 0.5, { turn: -118 }], ['oil', 7.2, 0, { up: 1, show: 1 }], ['oil/stream', 7.2, 0.4, { size: 1 }, 'fall'], ['oil/glow', 7.5, 0.9, { show: 1 }], ['oil/stream', 9, 0.4, { show: 0 }], ['horn', 9, 0.4, { turn: 0 }], ['horn', 9.4, 0.6, { show: 0 }], [FOES.join(' '), 7.6, 1.6, { z: 1 }], [FOES.join(' '), 7.6, 1.6, { show: 0.5 }],
    ['board/halo', 9.4, 0.8, { show: 1 }], ['board/flow', 9.5, 0, { show: 1 }], ['board/flow', 9.5, 1.6, { tall: 1 }, 'even'], ['oil/glow', 11.6, 1, { show: 0 }],
  ] },
  // «Surely goodness and mercy shall follow me all the days of my life, and I shall dwell in the house of the Lord.»
  { verse: '19.23.6', lasts: 15, cues: [
    ['horn oil', 0, 0, { up: 0 }], [FOES.join(' '), 0, 0.8, { show: 0 }], [FOES.join(' '), 1, 0, { up: 0 }], ['david', 0.1, 0, { pose: 'stands' }], ['david', 0.2, 0.8, { y: 0, dx: -6, z: 0.3 }], ['david', 1, 0, { pose: 'walks' }], ['lamb', 0.2, 0.4, { y: 0 }], ['lamb', 0.3, 0, { pose: 'stands' }], ['lamb', 1, 2, { dx: -84 }], ['crook', 0.8, 1.6, { dx: 58, z: 0.3 }], ['way', 0.8, 1.6, { show: 1 }], ['world', 10, 6, { zoom: 1.36, up: 120 }], ['sky', 0.6, 2.2, 'gold'], ['mercy-1 mercy-2', 0.8, 0, { up: 1 }], ['mercy-1 mercy-2', 1, 1.2, { show: 1 }], [BLOOMS.join(' '), 0, 0, { up: 1 }], ['house', 1, 0, { up: 1 }], ['board', 4, 0, { up: 0 }],
    ['old', 3.6, 0, { up: 1 }], ['old', 3.6, 0.7, { show: 1 }], ['david', 4, 0.7, { show: 0 }], ['david', 5.4, 0, { up: 0 }], ['sky', 4.4, 2.4, 'dusk'], ['sky', 7.4, 2.6, 'starry'], ['house/win', 6.6, 1.2, { show: 1 }],
    ['house/door-l house/door-r', 8, 1.6, { wide: 0.14 }], ['house/rays', 8.3, 1.8, { show: 1 }], ['crook', 8, 1.6, { dx: 62, z: 0.56 }], ['old', 9, 3.4, { dx: 0, z: 0.62 }, 'even'], ['lamb', 9.4, 3.4, { dx: -8, z: 0.6, size: 0.9 }, 'even'], ['old', 12.6, 0.8, { show: 0 }], ['lamb', 13, 0.8, { show: 0 }], ['mercy-1', 9, 3, { dx: -74, y: -196, z: 0.6 }], ['mercy-2', 9, 3, { dx: 74, y: -196, z: 0.6, face: -1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of, during }) {
  const { far, fast } = journey(LEGS, during);
  rolls(of, LANDS, far);
  for (const [name, at] of Object.entries(STANDS)) of(name).dx += at - far;
  if (beat < HOME) of('david').dx += STANDS.board - far;
  // The lamb goes as far as its steps, and the staff touches the ground each time.
  const [goes, step] = [Math.min(1, fast / 90), far / 15];
  for (const [i, leg] of ['leg-1', 'leg-4', 'leg-2', 'leg-3'].entries()) of(`lamb/${leg}`).turn = 30 * goes * Math.sin(step + (i > 1 ? Math.PI : 0));
  of('lamb').y -= 4 * goes * Math.abs(Math.sin(step));
  of('lamb/head').turn += 3 * goes * Math.sin(step * 2) + 1.6 * swing(time, 1.1);
  of('lamb/tail').turn = 9 * swing(time, 3.4);
  of('crook').y -= 5 * goes * Math.abs(Math.sin(step / 2));
  of('crook').turn += 3 * goes * Math.sin(step / 2);
  of('crook/glow').size = 1 + 0.06 * swing(time, 1.7);
  if (beat === SHEPHERD) { const u = (time * 0.42) % 1; Object.assign(of('notes'), { y: -128 - 62 * u, dx: -32 + 14 * Math.sin(time * 1.4) - far, show: Math.sin(u * Math.PI) }); ['sheep-1', 'sheep-2', 'sheep-3'].forEach((name, i) => { of(name).turn += 1.4 * swing(time, 1.3, i * 2); }); }
  of('pool/glints').show = 0.6 + 0.4 * swing(time, 1.3); of('pool/reeds').turn = 1.6 * swing(time, 1.1);
  if (beat === VALLEY) WOLVES.forEach((name, i) => { of(`${name}/leg-f`).turn += 14 * swing(time, 5, i); of(`${name}/leg-b`).turn -= 14 * swing(time, 5, i); of(`${name}/head`).turn += 4 * swing(time, 1.7, i); });
  FOES.forEach((name, i) => { of(name).turn += 1.3 * swing(time, 1.5, i * 1.3); of(name).y -= 3 * Math.abs(swing(time, 2.1, i)); });
  of('board/flow').show *= 0.86 + 0.14 * swing(time, 7); of('board/halo').size = 1 + 0.07 * swing(time, 2.2);
  if (beat !== HOME) return;
  // They follow him, and it blooms where he has been.
  const walks = Math.min(1, fast / 90) + (since > 9 && since < 12.6 ? 0.8 : 0);
  for (const name of ['david', 'old']) { of(name).y -= 4 * walks * Math.abs(swing(time, 5)); of(name).turn += 1.2 * walks * swing(time, 5); }
  MERCIES.forEach((name, i) => { of(name).y += 9 * swing(time, 2.1, i * 1.9); of(name).dx += 6 * swing(time, 1.3, i); of(`${name}/glow`).size = 1 + 0.12 * swing(time, 3, i); of(`${name}/tail`).show = walks; });
  BLOOMS.forEach((name, i) => { const at = 4150 + i * 132; const up = Math.min(Math.max((far - at + 40) / 70, 0), 1); Object.assign(of(name), { dx: at - far, size: 0.01 + 0.84 * (1 + 0.3 * Math.sin(up * Math.PI)) * up }); of(name).turn += 4 * swing(time, 1.7, i); });
}
