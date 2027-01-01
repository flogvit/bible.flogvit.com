// The Canaanite woman, Matthew 15,21–28 and Mark 7,24–30 (docs/claude/vandring.md). He says nothing, and she goes on.
// Then she asks for no more than what falls from the table, and one crumb is enough.
import { acts, each, lent, row, swing } from '../walk-kit.js';

const [HOME, SHOUTS, TABLE, WELL] = [0, 1, 2, 3];
const WITH = row('with', 3), VOICE3 = row('voice', 3), KIDS = row('kid', 4), CRUMBS = row('crumb', 4);

export const beside = { story: 'den-kanaaneiske-kvinnens-tro', verse: '40.15.28 41.7.29', sky: 'night', land: 'sea' };

export const cast = {
  room: { is: 'annunciation/room', behind: true, sharp: 0.55, travels: 110 }, bed: { is: 'peters-mother-in-law/bed', behind: true, over: 3 }, girl: acts('girl', 'lies sits cheers=childup runs=childrun stands=child', { over: 6, lit: true, shadow: 18 }), wisp: { is: 'empty-house/vind-1', over: 11 }, mother: acts('woman6', 'kneels begs weeps runs=walk calls stands bows=kneelsad reaches wonders cheers shields=guard', { over: 7 }),
  ...lent('prodigal-son', ['ridge', 'track'], { behind: true, over: 0, sharp: 0.5 }), coast: { behind: true, over: 1, sharp: 0.8 }, jesus: acts('jesus', 'walks stands speaks turns reaches blesses', { over: 8, lit: true }), ...each(WITH, (i) => acts(['peter', 'andreas', 'johannes-apostel'][i], 'walks stands points shields', { over: 6 })), 'voice-1': { is: 'joseph-sold/voice', over: 9, lit: true }, 'voice-2': { like: 'voice-1', over: 9, lit: true }, 'voice-3': { like: 'voice-1', over: 9, lit: true },
  board: { over: 6 }, ...each(KIDS, (i) => acts(['child', 'girl2', 'child2', 'child4'][i], 'stands=child eats=childhold+bread cheers=childup', { over: 5, shadow: 18 })), 'pup-1': { over: 9, shadow: 26 }, 'pup-2': { over: 8, shadow: 24 }, 'crumb-1': { is: 'rich-man-lazarus/crumb-1', over: 12, lit: true, sharp: 1.4 }, ...each(CRUMBS.slice(1), () => ({ like: 'crumb-1', over: 12, lit: true })), glow: { is: 'jesus-birth/glow', over: 10, lit: true, sharp: 0.5 }, rise: { is: 'jesus-birth/glow', over: 2, lit: true, sharp: 0.5 },
};

export const first = {
  room: { z: 0.54 }, bed: { dx: 40, z: 0.34 }, girl: { dx: 42, y: -34, z: 0.33, size: 0.84 }, wisp: { dx: 30, y: -150, z: 0.3, size: 0.9 }, mother: { dx: -44, z: 0.3, pose: 'kneels' }, ridge: { z: 1.5 }, track: { z: 0.66 }, coast: { z: 1.02 }, jesus: { dx: 40, z: 0.3, pose: 'walks' }, ...each(WITH, (i) => ({ dx: [84, 122, 4][i], z: [0.38, 0.3, 0.44][i], pose: 'walks' })), ...each(VOICE3, () => ({ dx: -70, y: -120, z: 0.29, size: 0.3, show: 0 })),
  board: { dx: 0, z: 0.24 }, ...each(KIDS, (i) => ({ dx: [-92, -32, 30, 92][i], y: -30, z: 0.34, size: 1.1, face: i > 1 ? -1 : 1 })), 'pup-1': { dx: -58, z: 0.22, size: 0.9 }, 'pup-2': { dx: 66, z: 0.235, size: 0.74, face: -1 }, ...each(CRUMBS, (i) => ({ dx: [0, -60, 24, 74][i], y: -96, z: 0.2, size: 0.8, show: 0 })), glow: { dx: 0, y: -14, z: 0.215, size: 0.1, show: 0 }, rise: { dx: 34, y: -80, z: 0.45, size: 0.2, show: 0 }, world: { bare: 1, far: 0 }, sky: { is: 'night' },
};
const ROAD = 'ridge track coast';
/** She shouts after them, and every time it is larger. */
const shout = (at, large) => VOICE3.flatMap((name, i) => [[name, at + i * 0.28, 0, { show: 0.9, size: 0.3 }], [name, at + i * 0.28, 1.2, { size: large, show: 0 }, 'out']]);

export const beats = [
  // «My daughter is badly tormented by an evil spirit.»
  { verse: '40.15.22 41.7.25', lasts: 8.4, cues: [
    ['room bed', 0, 0.5, { up: 1 }], ['girl mother', 0.3, 0.4, { up: 1 }], ['wisp', 0.5, 0.5, { up: 1 }], ...[1.6, 2.3, 3].flatMap((at) => [['girl', at, 0.16, { turn: -5 }], ['girl', at + 0.16, 0.2, { turn: 0 }]]), ['mother', 1.8, 0, { pose: 'weeps' }], ['mother', 3.4, 0, { pose: 'shields' }], ['mother', 3.4, 0.4, { dx: -26 }], ['mother', 5.4, 0, { pose: 'runs', face: -1 }], ['mother', 5.4, 2.6, { dx: -260, x: -80 }, 'even'], ['sky', 5, 2, 'dawn'],
  ] },
  // «She shouted: Have mercy on me, Lord! But he did not answer her a word.»
  { verse: '40.15.22-24 41.7.24-26', lasts: 13, cues: [
    ['room bed girl wisp', 0, 0.3, { up: 0 }], ['world', 0, 0, { bare: 0 }], ['sky', 0, 1, 'day'], [ROAD, 0.2, 0.5, { up: 1 }], [`jesus ${WITH.join(' ')}`, 0.6, 0.4, { up: 1 }, 'smooth', 0.06], ['mother', 0.8, 0, { up: 1, pose: 'runs', face: 1, dx: -260, x: -80, z: 0.27 }], ['mother', 1, 1.6, { dx: -96, x: 0 }, 'even'], [VOICE3.join(' '), 2.4, 0, { up: 1 }], ['mother', 2.6, 0, { pose: 'calls' }], ...shout(2.7, 1.8), ['jesus', 3.2, 0, { pose: 'stands' }], [WITH.join(' '), 3.3, 0, { pose: 'stands' }], ['with-1 with-2', 3.8, 0, { face: -1 }, 'smooth', 0.2], ...shout(5, 2.6), ['with-3', 5.6, 0, { pose: 'points', face: 1 }], ['with-1', 6.4, 0, { pose: 'points' }], ['with-2', 7, 0, { pose: 'shields' }], ['mother', 7.6, 0, { pose: 'runs' }], ['mother', 7.6, 1.3, { dx: -34 }, 'even'], ['mother', 8.9, 0, { pose: 'bows' }], ['mother', 8.9, 0.3, { dx: -28 }], ['jesus', 9.6, 0, { face: -1 }], ['jesus', 10.4, 0, { pose: 'speaks' }], ['with-1', 10, 0, { pose: 'stands' }], ['mother', 11.2, 0, { pose: 'begs' }],
  ] },
  // «It is not right to take the children's bread and throw it to the small dogs.» «That is true, Lord, but even the small dogs eat the crumbs.»
  { verse: '40.15.25-27 41.7.27-28', lasts: 12.6, cues: [
    [`${ROAD} jesus mother ${WITH.join(' ')} ${VOICE3.join(' ')}`, 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 1 }], ['room', 0.3, 0.4, { up: 1 }], ['board', 0.5, 0.4, { up: 1 }], [KIDS.join(' '), 0.7, 0.4, { up: 1 }, 'pop', 0.1], [KIDS.join(' '), 2, 0, { pose: 'eats' }, 'smooth', 0.2], ['pup-1 pup-2', 2.2, 0.4, { up: 1 }, 'pop', 0.4], ['pup-1/head pup-2/head', 3, 0.3, { turn: -16 }], ['pup-1', 3.6, 0, { jumps: 2 }], ['pup-1', 5.4, 0, { jumps: 0 }], ...[['crumb-2', 4.2, -60], ['crumb-3', 5.2, 24], ['crumb-4', 5.9, 74]].flatMap(([name, at, dx]) => [[name, at, 0, { up: 1, show: 1, dx, y: -98 }], [name, at, 0.55, { y: -8 }, 'fall'], [name, at + 1, 0.2, { show: 0 }]]), ['pup-1/head', 4.7, 0.3, { turn: 26 }], ['pup-1/head', 5.6, 0.4, { turn: 0 }], ['pup-2/head', 6.3, 0.3, { turn: 26 }], ['pup-2/head', 7.2, 0.4, { turn: 0 }],
    ['crumb-1', 7.4, 0, { up: 1, show: 1, size: 1 }], ['world', 0, 0, { at: 'crumb-1', up: 20 }], ['world', 7.2, 1.6, { zoom: 1.5 }], ['crumb-1', 7.5, 0.7, { y: -6 }, 'fall'], ['glow', 8.3, 0, { up: 1 }], ['glow', 8.4, 1.8, { size: 0.26, show: 0.95 }, 'out'], ['room', 8.4, 1, { show: 1 }], ['world', 8.4, 1.2, { night: 0.2 }],
  ] },
  // «Woman, your faith is great!» And her daughter was healed from that hour.
  { verse: '40.15.28 41.7.29-30', lasts: 16, cues: [
    ['world', 0, 0.6, { zoom: 1, night: 0 }], [`room board ${KIDS.join(' ')} pup-1 pup-2 crumb-2 crumb-3 crumb-4`, 0, 0.4, { up: 0 }], ['world', 0.2, 0, { bare: 0 }], [ROAD, 0.3, 0.5, { up: 1 }], ['jesus', 0.4, 0, { up: 1, dx: 30, z: 0.3, pose: 'reaches', face: -1 }], [WITH.join(' '), 0.4, 0, { up: 1, pose: 'stands', face: -1 }], ['with-1', 0.4, 0, { dx: 96 }], ['with-2', 0.4, 0, { dx: 134 }], ['with-3', 0.4, 0, { dx: 66 }], ['mother', 0.4, 0, { up: 1, dx: -26, pose: 'begs', face: 1 }], ['glow crumb-1', 0.4, 0.8, { dx: 2, y: -96 }], ['glow', 0.4, 0.6, { size: 0.3 }], ['mother', 2.2, 0, { pose: 'wonders' }], ['jesus', 2.6, 0, { pose: 'blesses' }], ['glow crumb-1', 3.4, 1.7, { dx: -230, x: -90, y: -260 }, 'fall'], ['mother', 4.2, 0, { face: -1, pose: 'runs' }], ['mother', 4.2, 2, { dx: -260, x: -80 }, 'even'],
    [`${ROAD} jesus ${WITH.join(' ')} mother`, 6.3, 0.4, { up: 0 }], ['world', 6.3, 0, { bare: 1 }], ['sky', 6.3, 1, 'morning'], ['room bed girl wisp', 6.5, 0.4, { up: 1 }], ['wisp', 6.5, 0, { dx: 30, y: -150, show: 1 }], ['glow crumb-1', 6.8, 0, { dx: 230, x: 90, y: -250 }], ['glow crumb-1', 6.9, 1, { dx: 36, x: 0, y: -84 }, 'out'], ['wisp', 7.9, 1, { dx: -240, x: -90, y: -420, turn: 220 }, 'fall'], ['glow', 7.9, 0.5, { show: 0, size: 0.6 }], ['rise', 7.9, 0, { up: 1 }], ['rise', 7.9, 1.6, { size: 1, show: 0.7 }, 'out'], ['crumb-1', 8.1, 0.3, { show: 0 }], ['girl', 9, 0, { pose: 'sits' }], ['girl', 10, 0, { pose: 'cheers' }], ['girl', 10, 0.3, { dx: 30, y: 0, z: 0.28, size: 1 }, 'pop'], ['mother', 10.6, 0, { up: 1, dx: -240, x: -60, face: 1, pose: 'runs', z: 0.27 }], ['mother', 10.6, 1.6, { dx: -62, x: 0 }, 'even'], ['girl', 11.6, 0, { pose: 'runs', face: -1 }], ['girl', 11.6, 0.9, { dx: -20 }, 'even'], ['mother', 12.2, 0, { pose: 'kneels' }], ['mother', 12.2, 0.4, { dx: -46 }], ['girl', 12.6, 0, { pose: 'cheers' }], ['rise', 12, 2, { show: 0.9, dx: -30, size: 1.3 }], ['sky', 11, 3, 'gold'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  const it = of('wisp'); it.y += 7 * swing(time, 2.6); it.turn += 10 * swing(time, 2.1); of('wisp/tail').turn = 18 * swing(time, 4);
  of('glow').size *= 1 + 0.06 * swing(time, 2.4); of('rise').size *= 1 + 0.05 * swing(time, 2); of('pup-1/tail').turn = 22 * swing(time, 13); of('pup-2/tail').turn = 22 * swing(time, 15, 1);
  if (beat === WELL && since > 12.6) of('girl').y -= 8 * Math.abs(swing(time, 5.4));
}
