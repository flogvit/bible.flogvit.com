// The two sons, Matthew 21,28–31 (docs/claude/vandring.md). One says no and goes, and one says yes and does not go.
import { comes, each, goes, leaves, lent, row, swing } from '../walk-kit.js';

const [NO, WORKS, YES, EVENING] = [0, 1, 2, 3];

export const beside = { story: 'lignelsen-om-de-to-sonnene', verse: '40.21.28', sky: 'morning', land: 'field' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves'], { behind: true, over: 1, sharp: 0.5 }), rows: { is: 'vineyard-workers/rows', behind: true, over: 2, sharp: 0.7 }, 'rows-2': { like: 'rows', behind: true, over: 2, sharp: 0.9 }, earth: { is: 'vineyard-workers/earth', behind: true, over: 3, sharp: 0.6, travels: 100 }, house: { is: 'house@80,110*2', behind: true, over: 3 }, tree: { is: 'figtree@80,110*2', behind: true, over: 4 }, ...each(row('full', 3), (i) => (i ? { like: 'full-1', over: 6 } : { is: 'vineyard-workers/full', over: 6 })),
  father: { is: { stands: 'old.stand', walks: 'old.walk', points: 'old.point', asks: 'old.talk', sad: 'old.sad', blesses: 'old.bless' }, over: 8, shadow: 30 }, field: { says: 'vine@80,112*.9', tail: 'left', over: 30 },
  first: { is: { sits: 'young.sit', stands: 'young.stand', cross: 'young.cross', back: 'young.back', walks: 'young.walk', regrets: 'young.heart', runs: 'young.run', picks: 'young.up', carries: 'young.walk+fruitbasket', glad: 'young.raise' }, over: 8, shadow: 30 }, second: { is: { stands: 'young2.stand', bows: 'young2.bow', yes: 'young2.heart', walks: 'young2.walk', sits: 'young2.sit', sleeps: 'young2.sleep' }, over: 8, shadow: 30 },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.2 }, rows: { z: 0.9 }, 'rows-2': { z: 0.6, dx: 50 }, earth: { z: 0.54 }, house: { dx: -92, z: 0.5 }, tree: { dx: 104, z: 0.44 }, ...each(row('full', 3), (i) => ({ dx: [60, 98, 24][i], z: [0.3, 0.26, 0.24][i] })), father: { dx: -250, x: -90, z: 0.26 }, field: { dx: 18, y: -154, z: 0.2, size: 0.1 }, first: { dx: 56, z: 0.22, face: -1, pose: 'sits' }, second: { dx: 250, x: 90, z: 0.22, face: -1 }, world: { far: 0 }, sky: { is: 'morning' },
};

/** «Go and work in the vineyard today.» */
const asks = (at) => [['father', at, 0, { pose: 'points' }], ['field', at + 0.3, 0, { up: 1, size: 0.1, show: 1 }], ['field', at + 0.3, 0.35, { size: 1 }, 'pop'], ['field', at + 2, 0.25, { size: 0.1, show: 0 }], ['father', at + 2.2, 0, { pose: 'stands' }]];

export const beats = [
  // «Son, go and work in the vineyard today.» «I will not.»
  { verse: '40.21.28', lasts: 9.4, cues: [
    ['ridge groves rows rows-2 earth house', 0, 0.5, { up: 1 }, 'smooth', 0.05], ['first', 0.5, 0.4, { up: 1 }, 'pop'], ...comes('father', 0.8, 1.5, -46, 'stands'), ...asks(2.6), ['first', 4.6, 0, { pose: 'stands' }], ['first', 5.4, 0, { pose: 'cross' }], ['first', 6, 0.15, { turn: -4 }], ['first', 6.15, 0.15, { turn: 4 }], ['first', 6.3, 0.2, { turn: 0 }], ['first', 7, 0, { pose: 'back', face: 1 }], ['father', 7.2, 0, { pose: 'sad' }], ...leaves('father', 8, 1.3, -1),
  ] },
  // «But afterwards he changed his mind and went.»
  { verse: '40.21.29', lasts: 9, cues: [
    ['first', 0.4, 0, { pose: 'sits' }], ['first', 2, 0, { pose: 'regrets' }], ['first', 3.4, 0, { pose: 'stands', face: -1 }], ['first', 3.9, 0, { face: 1 }], ['first', 4.4, 0, { pose: 'runs' }], ['first', 4.4, 1.2, { dx: 96, z: 0.5 }, 'even'], ['first', 5.6, 0, { pose: 'picks' }], ['first', 6.3, 0.2, { y: -8 }], ['first', 6.5, 0.2, { y: 0 }], ['full-1', 6.4, 0.4, { up: 1 }, 'pop'], ['first', 7.1, 0.2, { y: -8 }], ['first', 7.3, 0.2, { y: 0 }], ['full-2', 7.4, 0.4, { up: 1 }, 'pop'],
  ] },
  // «He went to the other and said the same. He answered: I go, sir! But he did not go.»
  { verse: '40.21.30', lasts: 12, cues: [
    ['sky', 0, 3, 'noon'], ['tree', 0.2, 0.5, { up: 1, dx: -128 }], ...comes('father', 0.2, 1.4, -60, 'stands'), ...comes('second', 0.4, 1.5, 26, 'stands', 1), ...asks(2.2), ['second', 4.5, 0, { pose: 'yes' }], ['second', 5.2, 0, { pose: 'bows' }], ['second', 6.2, 0, { pose: 'stands' }], ['father', 6, 0, { pose: 'blesses' }], ...leaves('father', 7, 1.4, -1), ['second', 7.4, 0, { pose: 'walks', face: 1 }], ['second', 7.4, 0.8, { dx: 50 }, 'even'], ['second', 8.2, 0, { pose: 'stands' }], ['second', 8.8, 0, { pose: 'walks', face: -1 }], ['second', 8.8, 1.3, { dx: -74, z: 0.3 }, 'even'], ['second', 10.1, 0, { pose: 'sits', face: 1 }], ['second', 11, 0, { pose: 'sleeps' }],
  ] },
  // «Which of the two did what his father wanted?»
  { verse: '40.21.31', lasts: 9, cues: [
    ['sky', 0, 2.4, 'dusk'], ['full-3', 0.4, 0.4, { up: 1 }, 'pop'], ['first', 0.2, 0, { pose: 'carries', face: -1 }], ['first', 0.2, 1.6, { dx: 24, z: 0.22 }, 'even'], ['first', 1.8, 0, { pose: 'stands' }], ['father', 1.6, 0, { up: 1, x: 90, dx: 250, face: -1, z: 0.2, pose: 'walks' }], ['father', 1.6, 1.4, { x: 0, dx: 92 }, 'even'], ['father', 3, 0, { pose: 'stands' }], ['father', 4.6, 0, { face: -1, pose: 'sad' }], ['father', 6, 0, { pose: 'blesses' }], ['first', 6.2, 0, { face: 1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === WORKS && since > 5.6) of('first').turn = 3 * swing(time, 5);
  if ((beat === YES && since > 11) || beat === EVENING) of('second').y += 1.5 * swing(time, 1.9);
  if (beat === NO && since < 4.6) of('first').y += 0.8 * swing(time, 1.6);
  of('tree').turn = 0.8 * swing(time, 1.1);
}
