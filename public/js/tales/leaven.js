// The leaven, Luke 13,20–21 and Matthew 13,33 (docs/claude/vandring.md). Three measures of flour are forty litres, bread
// for a hundred: the trough is as large as a boat, and what she hides in it is as large as a thumb.
import { comes, each, glows, goes, HALO, hops, row, swing } from '../walk-kit.js';

const [FLOUR, HIDES, NIGHT, BREAD] = [0, 1, 2, 3];
const [LOAVES, GUESTS] = [row('bread', 12), row('guest', 6)];
const PEOPLE = ['man', 'child', 'oldwoman', 'man4', 'girl', 'old2'];

export const beside = { story: 'lignelsen-om-surdeigen', verse: '42.13.21 40.13.33', sky: 'day', land: 'city' };

export const cast = {
  room: { is: 'annunciation/room', behind: true, sharp: 0.55, travels: 110 }, oven: { is: 'oven@80,110*1.9', behind: true, over: 2, lit: true }, trough: { over: 5, sharp: 1.2 }, dough: { over: 6, sharp: 1.2 }, front: { over: 7, sharp: 1.2 }, cloth: { over: 8, sharp: 1.2 }, pour: { over: 9 }, lump: { over: 9, sharp: 2, lit: true }, board: { over: 5 }, ...each(LOAVES, (i) => (i ? { like: 'bread-1', over: 6 + (i < 6 ? 0 : 1) } : { over: 6 })), ...HALO,
  woman: { is: { carries: 'woman3.hold+sack', stands: 'woman3.stand', shows: 'woman3.up', hides: 'woman3.reach', mixes: 'woman3.tend', walks: 'woman3.walk+lamp', amazed: 'woman3.raise', gives: 'woman3.give+bread' }, over: 4, shadow: 30, lit: true },
  ...each(GUESTS, (i) => ({ is: { walks: `${PEOPLE[i]}.walk`, has: `${PEOPLE[i]}.hold+bread`, glad: `${PEOPLE[i]}.up+bread` }, over: i % 2 ? 9 : 3, shadow: 28 })),
};

export const first = {
  room: { z: 0.5 }, oven: { dx: -112, z: 0.46 }, trough: { z: 0.18 }, 'trough/flour': { size: 0.1, show: 0 }, dough: { z: 0.18, size: 0.3, show: 0 }, front: { z: 0.18 }, cloth: { z: 0.18, y: -60, show: 0 }, pour: { dx: 20, y: -74, z: 0.19, show: 0 }, lump: { dx: 20, y: -150, z: 0.17, size: 1.5 }, halo: { z: 0.3, show: 0 }, board: { z: 0.24 }, ...each(LOAVES, (i) => ({ dx: -100 + 40 * (i % 6) + (i < 6 ? 0 : 14), y: -58, z: 0.24, size: 0.1 })),
  woman: { dx: 6, z: 0.34, pose: 'carries' }, ...each(GUESTS, (i) => ({ z: [0.42, 0.06, 0.42, 0.1, 0.04, 0.06][i], size: PEOPLE[i] === 'child' || PEOPLE[i] === 'girl' ? 0.8 : 1 })), world: { far: 0, bare: 1 }, sky: { is: 'day' },
};

/** One measure more in the trough. */
const measure = (at, size) => [['woman', at, 0, { pose: 'carries' }], ['pour', at + 0.5, 0, { up: 1 }], ['pour', at + 0.5, 0.2, { show: 1 }], ['trough/flour', at + 0.6, 0, { show: 1 }], ['trough/flour', at + 0.6, 1, { size }], ['pour', at + 1.5, 0.2, { show: 0 }], ['woman', at + 1.7, 0, { pose: 'stands' }]];

export const beats = [
  // «To what shall I compare the kingdom of God? It is like leaven …»
  { verse: '42.13.20 40.13.33', lasts: 9, cues: [
    ['room', 0, 0.5, { up: 1 }], ['oven', 0.2, 0.4, { up: 1 }], ['trough front', 0.5, 0.4, { up: 1 }], ['woman', 0.9, 0.4, { up: 1 }, 'pop'], ...measure(1.5, 0.5), ...measure(3.9, 0.78), ...measure(6.3, 1),
  ] },
  // «… that a woman took and hid in three measures of flour …»
  { verse: '42.13.21 40.13.33', lasts: 10, cues: [
    ['woman', 0.2, 0, { pose: 'shows' }], ['lump', 0.4, 0, { up: 1 }], ['lump', 0.4, 0.4, { size: 1.8 }, 'pop'], ['world', 0.2, 0, { at: 'lump', up: 0 }], ['world', 0.6, 1.2, { zoom: 1.9 }], ['world', 3, 1, { zoom: 1 }], ['woman', 3.3, 0, { pose: 'hides' }], ['lump', 3.3, 0.7, { dx: 34, y: -88, size: 1 }, 'fall'], ['lump', 4.1, 0.5, { y: -66, show: 0 }], ['woman', 4.8, 0, { pose: 'mixes' }], ['dough', 5, 0, { up: 1 }], ['dough', 5.2, 1.6, { show: 1, size: 0.52 }], ['trough/flour', 5.6, 1.4, { show: 0 }],
    ['woman', 7.6, 0, { pose: 'hides' }], ['cloth', 7.8, 0, { up: 1, y: -150 }], ['cloth', 7.8, 0.5, { show: 1, y: 2 }, 'fall'], ...goes('woman', 8.6, 1.3, { dx: 250, x: 70 }, 'stands', 'walks'),
  ] },
  // «… until all of it was leavened.»
  { verse: '42.13.21 40.13.33', lasts: 11, cues: [
    ['world', 0, 1, { night: 0.5 }], ['sky', 0, 1, 'night'], ['room/beam', 0, 1, { show: 0.12 }], ['dough', 0.8, 6, { size: 1.22 }, 'smooth'], ['cloth', 0.8, 6, { y: -92 }, 'smooth'], ['woman', 6, 0, { dx: 250, x: 70, face: -1, pose: 'walks' }], ['halo', 6, 0, { up: 1 }], ['halo', 6, 0.6, { show: 1 }], ['woman', 6, 1.9, { dx: 116, x: 0, z: 0.06 }, 'even'], ['woman', 8.2, 0, { pose: 'amazed' }], ['halo', 8.2, 0.3, { dx: 60 }], ['cloth', 8.4, 0.16, { y: -116, turn: -7 }, 'out'], ['cloth', 8.56, 0.6, { y: -200, dx: -160, turn: -40, show: 0 }], ['dough', 8.5, 0.4, { size: 1.42 }, 'pop'],
  ] },
  // And it was bread for all of them.
  { verse: '42.13.21 40.13.33', lasts: 11, cues: [
    ['world', 0, 1, { night: 0 }], ['sky', 0, 1, 'morning'], ['room/beam', 0, 1, { show: 1 }], ['halo', 0, 0.5, { show: 0 }], ['trough dough front', 0.2, 0.5, { up: 0 }], ['board', 0.7, 0.4, { up: 1 }], ['woman', 0.4, 0, { pose: 'gives', face: -1 }], ['woman', 0.1, 0.3, { show: 0 }], ['woman', 0.5, 0, { dx: 0, z: 0.36 }], ['woman', 0.5, 0.3, { show: 1 }], ...LOAVES.flatMap((name, i) => [[name, 1.2 + i * 0.16, 0, { up: 1 }], [name, 1.2 + i * 0.16, 0.35, { size: 0.72 }, 'pop']]),
    ...GUESTS.flatMap((name, i) => [...comes(name, 3.2 + i * 0.5, 1.6, [-124, -112, 72, 118, -54, 34][i], 'has', [-1, -1, 1, 1, -1, 1][i]), [LOAVES[[6, 0, 3, 11, 5, 8][i]], 4.8 + i * 0.5, 0, { up: 0 }], [name, 8.6, 0, { pose: 'glad' }]]), ['woman', 8.6, 0, { pose: 'amazed' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === FLOUR && of('woman').pose === 'carries') of('woman').turn += 3 * swing(time, 3);
  if (beat === HIDES && of('woman').pose === 'mixes') { of('woman').y += 5 * Math.abs(swing(time, 4)); of('dough').turn += 1.4 * swing(time, 4); }
  if (beat === NIGHT) { glows(of, 'woman', time, 0.42); of('dough').size *= 1 + 0.012 * swing(time, 2.3); of('cloth').turn += 1.2 * swing(time, 2.3, 1); }
  of('oven').size *= 1 + 0.006 * swing(time, 9);
  if (beat === BREAD && since > 8.6) hops(of, [...GUESTS, 'woman'], time, 9);
}
