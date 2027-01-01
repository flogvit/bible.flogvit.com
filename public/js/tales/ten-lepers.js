// The ten lepers, Luke 17,11–19 (docs/claude/vandring.md). They go before anything has happened, and it happens on the
// way. Nine go on. One has somebody to thank.
import { acts, each, hops, lent, row, swing, VOICE } from '../walk-kit.js';

const [FAR, CLEAN, BACK, NINE] = [0, 1, 2, 3];
const ILL = row('ill', 10), WELL = row('well', 10), DOTS = row('dot', 9), WITH = row('with', 2);
/** Who they are when they have their colours. The one who turns is the fifth. */
const LOOKS = ['man4', 'old2', 'man9', 'young2', 'man8', 'farmer', 'man3', 'old', 'fisher2', 'merchant2'];

export const beside = { story: 'de-ti-spedalske', verse: '42.17.15', sky: 'day', land: 'hills' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5, travels: 260 }), house: { is: 'peter-vision/house', behind: true, over: 2 }, jesus: acts('jesus', 'walks stands points speaks reaches gives', { over: 9, lit: true }), ...each(WITH, (i) => acts(['peter', 'johannes-apostel'][i], 'walks stands shields', { over: 7 })), ...VOICE, 'voice-2': { like: 'voice', over: 3 },
  ...each(ILL, (i) => acts(i % 2 ? 'leper2' : 'leper', 'stands waits walks calls', { over: 6, shadow: 24 })), ...each(WELL, (i) => acts(LOOKS[i], i === 4 ? 'walks stands wonders runs cheers kneels bows looks=back' : 'walks wonders cheers', { over: 6, shadow: 24 })), ...each(DOTS, (i) => (i < 3 ? { is: `${LOOKS[i]}.walk`, over: 1 } : { like: `dot-${(i % 3) + 1}`, limbs: true, over: 1 })), gleam: { is: 'jesus-birth/glow', over: 4, lit: true, sharp: 0.5 },
};

/** Where they go, two and two: to the side and how far off. */
const PLACE = [[-150, 0.5], [-112, 0.34], [-84, 0.54], [-40, 0.36], [-8, 0.3], [14, 0.52], [52, 0.35], [86, 0.52], [114, 0.34], [152, 0.48]];
export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, house: { dx: -120, z: 0.56 }, jesus: { dx: -250, x: -60, z: 0.28, pose: 'walks' }, ...each(WITH, (i) => ({ dx: -250, x: -60, z: [0.36, 0.22][i], pose: 'walks' })), voice: { dx: 110, y: -90, z: 0.8, size: 0.3, show: 0 }, 'voice-2': { dx: 60, y: -90, z: 0.8, size: 0.3, show: 0 },
  ...each(ILL, (i) => ({ dx: [26, 62, 98, 134, 170, 44, 80, 116, 152, 188][i], z: i < 5 ? 0.8 : 0.9, face: -1, pose: i % 3 ? 'stands' : 'waits' })), ...each(WELL, (i) => ({ dx: PLACE[i][0], z: PLACE[i][1], show: 0, pose: 'walks' })), ...each(DOTS, (i) => ({ dx: 190 + i * 24, z: 1.3, size: 0.66, y: -26 })), gleam: { dx: -8, y: -80, z: 0.32, size: 0.2, show: 0 }, world: { far: 0 }, sky: { is: 'day' },
};
const LAND = 'ridge groves track';
/** When each of them gets his colours. */
const turns = (i) => 2.2 + [3, 7, 0, 5, 9, 1, 6, 2, 8, 4][i] * 0.55;

export const beats = [
  // «Ten men with leprosy met him. They stood some way off and shouted: Jesus, Master, have mercy on us!»
  { verse: '42.17.12-13', lasts: 10, cues: [
    [`${LAND} house`, 0, 0.5, { up: 1 }], [ILL.join(' '), 0.5, 0.4, { up: 1 }, 'smooth', 0.05], [`jesus ${WITH.join(' ')}`, 0.6, 0, { up: 1 }], ['jesus', 0.6, 2, { dx: -62, x: 0 }, 'even'], ['with-1', 0.6, 2, { dx: -112, x: 0 }, 'even'], ['with-2', 0.8, 2, { dx: -140, x: 0 }, 'even'], [`jesus ${WITH.join(' ')}`, 2.7, 0, { pose: 'stands' }], [ILL.join(' '), 3.2, 0, { pose: 'calls' }, 'smooth', 0.08], ['voice voice-2', 3.4, 0, { up: 1 }], ...[3.5, 4.8, 6.1].flatMap((at) => [['voice', at, 0, { size: 0.3, show: 0.9 }], ['voice', at, 1.2, { size: 1.4, show: 0 }, 'out'], ['voice-2', at + 0.5, 0, { size: 0.3, show: 0.9 }], ['voice-2', at + 0.5, 1.2, { size: 1.4, show: 0 }, 'out']]), ['with-1', 4, 0, { pose: 'shields' }], ['jesus', 7, 0, { pose: 'points' }], [ILL.join(' '), 7.8, 0, { pose: 'walks', face: 1 }, 'smooth', 0.06], [ILL.join(' '), 7.8, 2, { dx: 330, x: 50 }, 'even', 0.05],
  ] },
  // «Go and show yourselves to the priests.» And while they were on the way, they were made clean.
  { verse: '42.17.14', lasts: 12.4, cues: [
    [`jesus ${WITH.join(' ')} house voice voice-2`, 0, 0.4, { up: 0 }], ...ILL.map((name, i) => [name, 0, 0, { up: 0, dx: PLACE[i][0], x: 0, z: PLACE[i][1], face: 1, pose: 'walks' }]), [ILL.join(' '), 0.3, 0.4, { up: 1 }], [WELL.join(' '), 0.3, 0, { up: 1 }], ['track', 0.3, 9, { dx: -230 }, 'even'], ['groves', 0.3, 9, { dx: -110 }, 'even'], ['ridge', 0.3, 9, { dx: -50 }, 'even'], ...ILL.flatMap((name, i) => [[name, turns(i), 0.5, { show: 0 }], [WELL[i], turns(i), 0.5, { show: 1 }], [WELL[i], turns(i), 0.25, { size: 1.08 }, 'out'], [WELL[i], turns(i) + 0.25, 0.3, { size: 1 }]]), ['sky', 2, 6, 'morning'], [WELL.join(' '), 9.4, 0, { pose: 'wonders' }, 'smooth', 0.05], [WELL.filter((_, i) => i !== 4).join(' '), 10.6, 0, { pose: 'cheers' }, 'smooth', 0.06],
  ] },
  // «One of them turned back when he saw that he was healed, and praised God with a loud voice.»
  { verse: '42.17.15-16', lasts: 11, cues: [
    [ILL.join(' '), 0, 0, { up: 0 }], [WELL.filter((_, i) => i !== 4).join(' '), 0.3, 0, { pose: 'walks' }], ...WELL.map((name, i) => (i === 4 ? null : [name, 0.3 + (i % 3) * 0.1, 3, { dx: PLACE[i][0] + 330, x: 50 }, 'even'])).filter(Boolean), ['well-5', 0.6, 0, { pose: 'stands' }], ['well-5', 2, 0, { pose: 'looks' }], ['well-5', 3.2, 0, { face: -1, pose: 'cheers' }], ['well-5', 3.9, 0, { pose: 'runs' }], ['track', 3.9, 2.4, { dx: 0 }, 'even'], ['groves', 3.9, 2.4, { dx: 0 }, 'even'], ['ridge', 3.9, 2.4, { dx: 0 }, 'even'], ['jesus', 5.6, 0, { up: 1, dx: -250, x: -60, face: 1, pose: 'stands' }], [WITH.join(' '), 5.6, 0, { up: 1, face: 1, pose: 'stands' }], ['with-1', 5.6, 0, { dx: -300, x: -60 }], ['with-2', 5.6, 0, { dx: -330, x: -60 }], ['jesus', 5.6, 1, { dx: -44, x: 0 }], ['with-1', 5.6, 1, { dx: -100, x: 0 }], ['with-2', 5.6, 1, { dx: -134, x: 0 }], ['well-5', 6.4, 0.5, { dx: 20 }, 'even'], ['well-5', 6.9, 0, { pose: 'bows' }], ['gleam', 7.2, 0, { up: 1, dx: 10 }], ['gleam', 7.2, 1.6, { show: 0.8, size: 0.6 }], ['jesus', 8, 0, { pose: 'reaches' }],
  ] },
  // «Were not all ten made clean? Where are the nine?»
  { verse: '42.17.17-19', lasts: 11.4, cues: [
    [WELL.filter((_, i) => i !== 4).join(' '), 0, 0, { up: 0 }], [DOTS.join(' '), 0.2, 0.3, { up: 1 }], ...DOTS.map((name, i) => [name, 0.3, 6, { dx: 20 + i * 20, y: -40 }, 'even']), ['jesus', 1.2, 0, { pose: 'points' }], ['with-1 with-2', 2, 0, { pose: 'shields' }, 'smooth', 0.3], [DOTS.join(' '), 5.4, 1.4, { show: 0 }, 'smooth', 0.1], ['jesus', 5, 0, { pose: 'stands' }], ['jesus', 6.2, 0, { pose: 'reaches' }], ['well-5', 7.2, 0, { pose: 'stands' }], ['well-5', 7.2, 0.3, { dx: 24 }, 'pop'], ['well-5', 8.2, 0, { pose: 'cheers' }], ['well-5', 9.4, 0, { pose: 'walks', face: 1 }], ['well-5 gleam', 9.4, 2, { dx: 230, x: 40 }, 'even'], ['sky', 5, 5, 'gold'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('gleam').size *= 1 + 0.06 * swing(time, 2.2);
  if (beat === CLEAN && since > 10.8) hops(of, WELL.filter((_, i) => i !== 4), time, 9);
}
