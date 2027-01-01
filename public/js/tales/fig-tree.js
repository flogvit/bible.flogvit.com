// The fig tree with nothing on it, Luke 13,6–9 (docs/claude/vandring.md). He who told it did not say how it went, and
// neither does this: it ends with a tree, an axe and one more year.
import { comes, each, goes, leaves, lent, row, swing, thump } from '../walk-kit.js';

const [YEARS, CUT, DIGS, WAITS] = [0, 1, 2, 3];
const DUNG = row('dung', 4);

export const beside = { story: 'lignelsen-om-det-ufruktbare-fikentreet', verse: '42.13.6', sky: 'morning', land: 'field' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves'], { behind: true, over: 1, sharp: 0.5 }), rows: { is: 'vineyard-workers/rows', behind: true, over: 2, sharp: 0.7 }, 'rows-2': { like: 'rows', behind: true, over: 2, sharp: 0.9 }, earth: { is: 'vineyard-workers/earth', behind: true, over: 3, sharp: 0.6, travels: 100 }, tree: { over: 5, shadow: 46, sharp: 1.1 }, ring: { is: 'treasure/rim', over: 6 }, ...each(DUNG, (i) => (i ? { like: 'dung-1', over: 8 } : { over: 8 })), axe: { is: '#axe', over: 7 },
  owner: { is: { walks: 'rich.walk', looks: 'rich.up', stands: 'rich.stand', points: 'rich.point', strikes: 'rich.strike+axe', waits: 'rich.heart' }, over: 9, shadow: 32 }, keeper: { is: { walks: 'farmer.walk', stops: 'farmer.guard', begs: 'farmer.plead', digs: 'farmer.strike+hoe', gives: 'farmer.kneelgive', stands: 'farmer.stand', looks: 'farmer.up' }, over: 10, shadow: 30 },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.2 }, rows: { z: 0.96 }, 'rows-2': { z: 0.66, dx: 50 }, earth: { z: 0.6 }, tree: { dx: 30, z: 0.3 }, 'tree/buds': { show: 0, size: 0.4 }, 'tree/leaves': { show: 0, size: 0.6 }, 'tree/figs': { show: 0 }, ring: { dx: 30, z: 0.24, size: 0.8, show: 0 }, ...each(DUNG, (i) => ({ dx: [-4, 20, 46, 70][i], z: 0.22 - (i % 2) * 0.03, size: 0.1 })), axe: { dx: 76, z: 0.24, size: 0.8, turn: -24, show: 0 }, owner: { dx: -250, x: -90, z: 0.22 }, keeper: { dx: 250, x: 90, z: 0.2, face: -1 }, world: { far: 0 }, sky: { is: 'morning' },
};

/** He comes, looks up in it, and goes again. And it is a new year. */
const year = (at) => [['owner', at, 0, { up: 1, x: -90, dx: -250, face: 1, pose: 'walks' }], ['owner', at, 1, { x: 0, dx: -34 }, 'even'], ['owner', at + 1, 0, { pose: 'looks' }], ['owner', at + 1.9, 0, { pose: 'walks', face: -1 }], ['owner', at + 1.9, 1, { x: -90, dx: -250 }, 'even'], ['sky', at + 2.3, 0.5, 'storm'], ['air', at + 2.3, 0.3, { rain: 0.7 }], ['air', at + 3, 0.4, { rain: 0 }], ['sky', at + 3.1, 0.6, 'morning']];

export const beats = [
  // «A man had a fig tree in his vineyard. He came looking for fruit on it and found none.»
  { verse: '42.13.6', lasts: 12.4, cues: [['ridge groves rows rows-2 earth', 0, 0.5, { up: 1 }], ['tree', 0.4, 0.5, { up: 1 }], ...year(0.9), ...year(4.7), ['owner', 8.5, 0, { up: 1, x: -90, dx: -250, face: 1, pose: 'walks' }], ['owner', 8.5, 1, { x: 0, dx: -34 }, 'even'], ['owner', 9.5, 0, { pose: 'looks' }], ['owner', 11, 0, { pose: 'stands' }]] },
  // «For three years I have come … Cut it down!» «Sir, leave it this year too.»
  { verse: '42.13.7', lasts: 10, cues: [
    ...comes('keeper', 0.2, 1.3, 86, 'stops', 1), ['owner', 1.6, 0, { pose: 'points' }], ['owner', 3, 0, { pose: 'strikes' }], ['owner', 3, 0.5, { dx: -40 }], ['owner', 3.4, 0.4, { turn: -9 }], ['keeper', 3.8, 0, { pose: 'walks' }], ['keeper', 3.8, 0.7, { dx: 8, z: 0.22 }, 'even'], ['keeper', 4.5, 0, { pose: 'stops' }], ['owner', 4.6, 0.3, { turn: 0 }], ['keeper', 5.8, 0, { pose: 'begs' }], ['owner', 7.4, 0, { pose: 'waits' }], ['axe', 7.8, 0, { up: 1 }], ['axe', 7.8, 0.4, { show: 1 }], ['keeper', 8.6, 0, { pose: 'stands' }],
  ] },
  // «… while I dig around it and put dung on it.»
  { verse: '42.13.8', lasts: 11.4, cues: [
    ...leaves('owner', 0.2, 1.6, -1), ['keeper', 1, 0, { pose: 'digs', face: 1 }], ['keeper', 1, 0.5, { dx: -16, z: 0.2 }], ['ring', 1.6, 0, { up: 1 }], ['ring', 1.6, 2, { show: 1 }], ['keeper', 3.4, 0.6, { dx: 84 }], ['keeper', 4, 0, { face: -1 }], ['keeper', 5.6, 0, { pose: 'gives' }], ...DUNG.flatMap((name, i) => [[name, 5.9 + i * 0.5, 0, { up: 1 }], [name, 5.9 + i * 0.5, 0.35, { size: 0.9 }, 'pop']]), ['sky', 7.6, 1, 'storm'], ['air', 8, 0.6, { rain: 0.9 }], ['keeper', 8.2, 0, { pose: 'stands' }], ['air', 10, 0.8, { rain: 0 }], ['sky', 10, 1.2, 'morning'],
  ] },
  // «If it bears fruit next year, good. If not, you can cut it down.»
  { verse: '42.13.9', lasts: 9, cues: [
    ['keeper', 0.3, 0, { pose: 'looks' }], ['world', 0.6, 0, { at: 'tree', up: 170 }], ['world', 0.8, 3, { zoom: 1.3 }], ['tree/buds', 2.4, 0, { show: 1, size: 0.1 }], ['tree/buds', 2.4, 1.4, { size: 1 }, 'pop'], ['world', 5.4, 1.6, { zoom: 1 }], ['owner', 5.6, 0, { up: 1, x: -90, dx: -250, face: 1, pose: 'walks', z: 0.3 }], ['owner', 5.6, 1.5, { x: 0, dx: -112 }, 'even'], ['owner', 7.1, 0, { pose: 'waits' }], ['keeper', 6.8, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('tree/bare').turn = 1 * swing(time, 1.2); of('tree/buds').turn = 1 * swing(time, 1.2);
  if (beat === DIGS && since > 1 && since < 5.6) of('keeper').turn = 7 * swing(time, 4.4);
  if (beat === CUT && since > 3.4 && since < 4.6) of('owner').turn += 1.2 * swing(time, 11);
}
