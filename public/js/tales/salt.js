// The salt, Luke 14,34–35 and its others (docs/claude/vandring.md). It is a moment: two bowls that look alike.
import { comes, each, hops, leaves, row, swing, thump } from '../walk-kit.js';

const [GOOD, LOST, ROAD] = [0, 1, 2];
const FOLK = row('folk', 3);
const LOOKS = ['man3', 'child', 'oldwoman'];

export const beside = { story: 'lignelsen-om-saltet', verse: '42.14.34 40.5.13 41.9.50', sky: 'day', land: 'city' };

export const cast = {
  room: { is: 'annunciation/room', behind: true, sharp: 0.55, travels: 110 }, shelf: { is: 'table@80,110*1.1', over: 4 }, saltbowl: { over: 8, lit: true, sharp: 1.2 }, greybowl: { over: 8, sharp: 1.2 }, pinch: { over: 12, lit: true, sharp: 2 }, gryte: { over: 6, lit: 'fire' }, woman: { is: { stands: 'woman5.stand', takes: 'woman5.up', salts: 'woman5.reach', tastes: 'woman5.heart', sad: 'woman5.sad', throws: 'woman5.give', walks: 'woman5.walk', glad: 'woman5.raise' }, over: 7, shadow: 30 },
  ...each(FOLK, (i) => ({ is: { sits: `${LOOKS[i]}.sit+bowl`, glad: `${LOOKS[i]}.sitraise`, sad: `${LOOKS[i]}.sitsad` }, over: 9, shadow: 26 })), street: { is: 'resurrection/street', behind: true, over: 0, sharp: 0.55 }, homes: { is: 'resurrection/town', behind: true, sharp: 0.42 }, utkast: { over: 4 }, 'goer-1': { is: 'merchant2.walk', over: 9, shadow: 30 }, 'goer-2': { is: '#donkey', over: 8, shadow: 34 }, 'goer-3': { is: 'greek.walk', over: 9, shadow: 30 },
};

export const first = {
  room: { z: 0.56 }, shelf: { dx: -66, z: 0.34 }, saltbowl: { dx: -88, y: -62, z: 0.33, size: 0.62 }, greybowl: { dx: -40, y: -62, z: 0.33, size: 0.62 }, pinch: { z: 0.2, show: 0 }, gryte: { dx: 62, z: 0.28 }, woman: { dx: 0, z: 0.3 }, ...each(FOLK, (i) => ({ dx: [-112, -58, 112][i], z: [0.14, 0.1, 0.12][i], size: i === 1 ? 0.78 : 1, face: i === 2 ? -1 : 1 })), street: { dx: 20, z: 0.8 }, homes: { dx: -60, z: 1.4 }, utkast: { dx: 4, z: 0.16, size: 0.9, show: 0 }, 'goer-1': { dx: -250, x: -90, z: 0.17 }, 'goer-2': { dx: -250, x: -90, z: 0.16 }, 'goer-3': { dx: 250, x: 90, z: 0.17, face: -1 }, world: { far: 0, bare: 1 }, sky: { is: 'day' },
};

/** A pinch from one of the bowls goes up, and down in the pot. */
const salts = (at, from) => [['woman', at, 0, { pose: 'takes', face: -1 }], ['woman', at, 0.5, { dx: from + 36 }], ['pinch', at + 0.6, 0, { up: 1, show: 1, dx: from + 8, y: -96 }], ['pinch', at + 0.6, 0.5, { y: -150 }], ['woman', at + 1.2, 0, { face: 1 }], ['woman', at + 1.2, 0.7, { dx: 14 }], ['pinch', at + 1.2, 0.7, { dx: 60 }], ['woman', at + 1.9, 0, { pose: 'salts' }], ['pinch', at + 1.9, 0.6, { y: -74 }, 'fall'], ['pinch', at + 2.5, 0.1, { show: 0 }], ['gryte/steam', at + 2.5, 0.2, { size: 1.5 }], ['gryte/steam', at + 2.7, 0.6, { size: 1 }]];

export const beats = [
  // «Salt is good.»
  { verse: '42.14.34 40.5.13 41.9.50', lasts: 9, cues: [['room', 0, 0.5, { up: 1 }], ['shelf gryte', 0.3, 0.4, { up: 1 }], ['saltbowl', 0.5, 0.3, { up: 1 }, 'pop'], ['woman', 0.6, 0.4, { up: 1 }, 'pop'], ...salts(1.2, -88), [FOLK.join(' '), 3.9, 0.4, { up: 1 }, 'pop', 0.2], ['woman', 5, 0, { pose: 'stands' }], [FOLK.join(' '), 6, 0, { pose: 'glad' }, 'smooth', 0.2], ['woman', 6.4, 0, { pose: 'glad' }]] },
  // «But if salt loses its saltness, what will you use to make it salty again?»
  { verse: '42.14.34 40.5.13 41.9.50', lasts: 9.4, cues: [[FOLK.join(' '), 0, 0, { pose: 'sits' }], ['saltbowl', 0.2, 0.4, { show: 0 }], ['greybowl', 0.5, 0.3, { up: 1 }, 'pop'], ['woman', 0.2, 0, { pose: 'stands' }], ...salts(1, -40), ...salts(3.4, -40), [FOLK.join(' '), 6, 0, { pose: 'sad' }, 'smooth', 0.25], ['woman', 6.4, 0, { pose: 'tastes' }], ['woman', 7.6, 0, { pose: 'sad', face: -1 }]] },
  // «It is good for nothing. People throw it out.»
  { verse: '42.14.35 40.5.13', lasts: 9, cues: [
    [`room shelf gryte ${FOLK.join(' ')}`, 0, 0.4, { up: 0 }], ['homes street', 0.2, 0.5, { up: 1 }], ['woman', 0.2, 0, { dx: -60, z: 0.28, pose: 'throws', face: 1 }], ['greybowl', 0.2, 0, { dx: -24, y: -70, z: 0.2 }], ['greybowl', 1.2, 0.4, { turn: 110 }], ['greybowl/heap', 1.4, 0.3, { show: 0 }], ['utkast', 1.5, 0, { up: 1, y: -60 }], ['utkast', 1.5, 0.5, { show: 1, y: 0 }, 'fall'], ...thump(2, 2), ['greybowl', 2.4, 0.4, { show: 0 }], ...leaves('woman', 2.8, 1.5, -1),
    ...[['goer-1', 3.2, 1], ['goer-2', 4.4, 1], ['goer-3', 5.2, -1]].flatMap(([who, at, way]) => [[who, at, 0, { up: 1, x: -way * 90, dx: -way * 250 }], [who, at, 2.6, { x: way * 120, dx: way * 260 }, 'even'], ['utkast', at + 1.2, 0.3, { wide: 1.12, show: 0.7 }]]), ['utkast', 6.8, 1.6, { show: 0.25, wide: 1.3 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('gryte/fire').size = 1 + 0.06 * swing(time, 9); of('gryte/steam').y = -4 * ((time * 0.6) % 1);
  if (beat === GOOD && since > 6) hops(of, FOLK, time, 6);
  if (beat === ROAD) for (const name of ['goer-1', 'goer-2', 'goer-3']) of(name).y -= 3 * Math.abs(swing(time, 7));
}
