// The workers in the vineyard, Matthew 20,1–16 (docs/claude/vandring.md). The sun goes over the sky and somebody else is
// fetched each time. In the evening everyone has the same coin, and it is the same size in every hand.
import { comes, each, goes, hops, leaves, lent, row, swing } from '../walk-kit.js';

const [DAWN, HOURS, LATE, PAID, FIRST, ALIKE] = [0, 1, 2, 3, 4, 5];
const LOOKS = ['man', 'young', 'man4', 'man3', 'old', 'man6', 'servant', 'young2', 'beggar', 'old3'];
const MEN = row('man', 10), COINS = row('denar', 10);
const BAND = [[0, 1, 2], [3, 4], [5, 6], [7], [8, 9]];
const HOLDS = MEN.map((name, i) => [name, COINS[i]]);

export const beside = { story: 'arbeiderne-i-vingarden', verse: '40.20.9', sky: 'dawn', land: 'city' };

export const cast = {
  square: { is: 'saul-conversion/square', behind: true, over: 0, sharp: 0.6 }, ...lent('prodigal-son', ['ridge', 'groves'], { behind: true, over: 1, sharp: 0.5 }), rows: { behind: true, over: 2, sharp: 0.7 }, 'rows-2': { like: 'rows', behind: true, over: 2, sharp: 0.9 }, earth: { behind: true, over: 3, sharp: 0.6, travels: 100 }, 'full-1': { is: 'vineyard-workers/full', over: 6 },
  owner: { is: { walks: 'rich.walk', stands: 'rich.stand', offers: 'rich.give', waves: 'rich.point', kind: 'rich.heart', asks: 'rich.talk' }, over: 12, shadow: 30 }, steward: { is: { stands: 'scribe2.stand', pays: 'scribe2.give' }, over: 9, shadow: 30 }, moneybag: { over: 11 }, deal: { says: '#coin', tail: 'left', over: 30 }, hope: { thinks: '#coin #coin #coin', over: 30 },
  ...each(MEN, (i) => ({ is: { stands: `${LOOKS[i]}.stand`, walks: `${LOOKS[i]}.walk`, holds: `${LOOKS[i]}.hold`, ...(i < 3 && { cross: `${LOOKS[i]}.cross`, points: `${LOOKS[i]}.point` }), ...(i > 2 && { glad: `${LOOKS[i]}.raise` }), ...(i > 7 && { sits: `${LOOKS[i]}.sitsad` }), ...(i < 6 && { picks: `${LOOKS[i]}.up` }) }, over: 7, shadow: 30 })), ...each(COINS, (i) => (i ? { like: 'denar-1', over: 20 } : { over: 20, lit: true })),
};
delete cast['full-1'].is;
cast.full = cast['full-1']; delete cast['full-1'];

export const first = {
  square: { z: 0.62 }, ridge: { z: 1.5 }, groves: { z: 1.2 }, rows: { z: 0.86 }, 'rows-2': { z: 0.56, dx: 50 }, earth: { z: 0.5 }, full: { dx: 108, z: 0.36 }, owner: { dx: 250, x: 90, z: 0.22 }, steward: { dx: 66, z: 0.2, face: -1 }, moneybag: { dx: 92, z: 0.14 }, deal: { dx: 34, y: -158, z: 0.2, size: 0.1 }, hope: { dx: -6, y: -166, z: 0.2, size: 0.1 },
  ...each(MEN, (i) => ({ dx: [-108, -66, -24, -82, -36, -74, -30, -46, -78, -32][i], z: [0.24, 0.34, 0.22, 0.24, 0.32, 0.3, 0.22, 0.26, 0.28, 0.2][i], ...(i > 7 && { pose: 'sits' }) })), ...each(COINS, () => ({ z: 0.1, size: 0.1 })), world: { far: 0 }, sky: { is: 'dawn' },
};

const names = (n) => BAND[n].map((i) => MEN[i]);
/** They come, he comes, and they go with him. */
const hired = (n, at, hour) => [['sky', at, 1, hour], [names(n).join(' '), at, 0.3, { up: 1 }, 'pop', 0.15], ...comes('owner', at + 0.1, 1.1, 44, 'waves', 1), ...names(n).flatMap((name, i) => leaves(name, at + 1.7 + i * 0.15, 1.5, 1)), ...leaves('owner', at + 2, 1.3, 1)];
const coin = (i, at) => [[COINS[i], at, 0, { up: 1 }], [COINS[i], at, 0.3, { size: 1 }, 'pop']];

export const beats = [
  // «… a landowner who went out early in the morning to hire workers for his vineyard.»
  { verse: '40.20.1', lasts: 9, cues: [
    ['square', 0, 0.5, { up: 1 }], [names(0).join(' '), 0.3, 0.4, { up: 1 }, 'pop', 0.15], ...comes('owner', 0.8, 1.5, 36, 'offers', 1), ['deal', 2.5, 0, { up: 1 }], ['deal', 2.5, 0.35, { size: 1 }, 'pop'], [names(0).join(' '), 3.6, 0.14, { y: -9 }, 'out', 0.1], [names(0).join(' '), 3.76, 0.2, { y: 0 }, 'fall', 0.1], ['deal', 5.2, 0.25, { size: 0.1, show: 0 }], ['owner', 5.3, 0, { pose: 'waves' }], ...names(0).flatMap((name, i) => leaves(name, 5.6 + i * 0.2, 2, 1)), ...leaves('owner', 6, 1.8, 1), ['sky', 4, 4, 'morning'],
  ] },
  // «He went out again at the third hour … at the sixth hour and at the ninth, and did the same.»
  { verse: '40.20.5', lasts: 11.4, cues: [...hired(1, 0.1, 'day'), ...hired(2, 3.7, 'noon'), ...hired(3, 7.4, 'gold')] },
  // «At the eleventh hour he found others. ‹Why do you stand here all day with nothing to do?›»
  { verse: '40.20.6', lasts: 9, cues: [
    ['sky', 0, 1.6, 'dusk'], ['man-9 man-10', 0.2, 0.4, { up: 1 }, 'pop', 0.2], ...comes('owner', 1.4, 1.5, 46, 'asks', 1), ['man-9 man-10', 3.6, 0, { pose: 'stands' }, 'smooth', 0.4], ['owner', 4.6, 0, { pose: 'kind' }], ['owner', 5.8, 0, { pose: 'waves' }], ['man-9 man-10', 6, 0.14, { y: -14 }, 'out'], ['man-9 man-10', 6.14, 0.2, { y: 0 }, 'fall'], ...leaves('man-9', 6.5, 1.6, 1), ...leaves('man-10', 6.3, 1.6, 1), ...leaves('owner', 7, 1.6, 1),
  ] },
  // «Call the workers and pay them their wages, beginning with the last.»
  { verse: '40.20.8', lasts: 12.6, cues: [
    ['square', 0, 0.5, { up: 0 }], ['ridge groves rows rows-2 earth', 0.2, 0.5, { up: 1 }], ['full', 0.5, 0.4, { up: 1 }, 'pop'], ['steward moneybag', 0.8, 0.4, { up: 1 }, 'pop'], ['owner', 0.8, 0, { up: 1, x: 0, dx: 118, z: 0.34, face: -1, pose: 'stands' }],
    ...[8, 9].flatMap((i, n) => [...comes(MEN[i], 1 + n * 0.5, 1.5, 16 - n * 44, 'stands'), [MEN[i], 1 + n * 0.5, 0, { z: 0.2 }], ['steward', 3 + n * 1.5, 0, { pose: 'pays' }], [MEN[i], 3.2 + n * 1.5, 0, { pose: 'holds' }], ...coin(i, 3.3 + n * 1.5), ['steward', 3.9 + n * 1.5, 0, { pose: 'stands' }], [MEN[i], 3.9 + n * 1.5, 0, { pose: 'glad' }], [MEN[i], 4.6 + n * 1.5, 0, { pose: 'walks', face: -1 }], [MEN[i], 4.6 + n * 1.5, 1, { dx: -96 + n * 44, z: 0.44 }, 'even'], [MEN[i], 5.6 + n * 1.5, 0, { pose: 'holds', face: 1 }], ...(n ? [] : [[MEN[9], 4.6, 0.6, { dx: 16 }, 'even']])]),
    ...[3, 4, 5, 6, 7].flatMap((i, n) => [[MEN[i], 6.6 + n * 0.9, 0, { up: 1, x: -90, dx: -250, z: 0.2, face: 1, pose: 'walks' }], [MEN[i], 6.6 + n * 0.9, 1, { dx: 16, x: 0 }, 'even'], [MEN[i], 7.6 + n * 0.9, 0, { pose: 'holds' }], ...coin(i, 7.7 + n * 0.9), ['steward', 7.5 + n * 0.9, 0, { pose: 'pays' }], ['steward', 8 + n * 0.9, 0, { pose: 'stands' }], [MEN[i], 8.1 + n * 0.9, 0.8, { dx: -128 + n * 38, z: 0.56 }], [MEN[i], 8.1 + n * 0.9, 0, { face: 1 }]]),
  ] },
  // «When the first came, they thought they would receive more. But they also received a denarius each.»
  { verse: '40.20.10', lasts: 9, cues: [
    ['sky', 0, 3, 'evening'], ...names(0).flatMap((name, i) => [[name, 0.1 + i * 0.2, 0, { up: 1, x: -90, dx: -250, z: [0.2, 0.28, 0.18][i], face: 1, pose: 'walks' }], [name, 0.1 + i * 0.2, 1.6, { x: 0, dx: [18, -28, -66][i] }, 'even'], [name, 1.7 + i * 0.2, 0, { pose: 'stands' }]]), ['hope', 2.3, 0, { up: 1 }], ['hope', 2.3, 0.35, { size: 1 }, 'pop'], ['hope', 4.8, 0.2, { turn: 8 }], ['hope', 5, 0.25, { size: 0.1, show: 0 }],
    ['steward', 4.5, 0, { pose: 'pays' }], ['man-1', 4.7, 0, { pose: 'holds' }], ...coin(0, 4.8), ...coin(1, 5.8), ...coin(2, 6.4), ['man-2', 5.8, 0, { pose: 'holds' }], ['man-3', 6.4, 0, { pose: 'holds' }], ['steward', 7, 0, { pose: 'stands' }], ['man-1', 7.2, 0, { pose: 'cross' }], ['man-2', 7.6, 0, { pose: 'points' }], ['man-3', 8, 0, { pose: 'cross' }],
  ] },
  // «Am I not free to do as I like with what is mine? Or do you look with envy because I am good?»
  { verse: '40.20.15', lasts: 11, cues: [
    ['owner', 0.3, 0, { pose: 'walks' }], ['owner', 0.3, 1.2, { dx: 88, z: 0.12 }, 'even'], ['steward', 0.6, 1, { dx: 122, z: 0.4 }], ['moneybag', 0.5, 0.4, { show: 0 }], ['owner', 1.5, 0, { pose: 'asks' }], ['owner', 3.4, 0, { pose: 'kind' }], ['man-1 man-2 man-3', 4.4, 0, { pose: 'holds', face: 1 }, 'smooth', 0.3],
    ...MEN.flatMap((name, i) => [[name, 4.6, 1.2, { dx: [28, -18, -64, -126, -76, -26, 24, 74, -112, -140][i], z: [0.14, 0.18, 0.14, 0.58, 0.58, 0.58, 0.58, 0.58, 0.2, 0.4][i] }]]), [COINS.join(' '), 6.2, 0.3, { size: 1.7 }, 'pop', 0.14], [COINS.join(' '), 6.7, 0.4, { size: 1.25 }, 'smooth', 0.14], ['man-4 man-5 man-6 man-7 man-8 man-9 man-10', 7.2, 0, { pose: 'glad' }, 'smooth', 0.12],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  // The coin is where the hands are, or over the one who holds it up.
  for (const [man, denar] of HOLDS) { const [it, on] = [of(denar), of(man)]; const up = on.pose === 'glad'; Object.assign(it, { x: on.x, dx: on.dx + (up ? 0 : 2) * on.face, y: on.y - (up ? 152 : beat === ALIKE && since > 6 ? 78 : 76), z: on.z - 0.01 }); }
  if (beat === PAID) hops(of, MEN.filter((name) => of(name).pose === 'glad'), time, 9);
  if (beat === ALIKE && since > 7.2) hops(of, MEN.slice(3), time, 6);
  if (beat === FIRST && since > 7.2) for (const i of [0, 1, 2]) of(MEN[i]).turn = 1.2 * swing(time, 9, i);
}
