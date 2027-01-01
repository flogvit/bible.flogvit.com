// The faithful servant and the other one, Luke 12,42–48 and Matthew 24,45–51 (docs/claude/vandring.md). The same house,
// the same people and the same door twice.
import { comes, each, goes, hops, leaves, row, says, swing, thump } from '../walk-kit.js';

const [SET, GIVES, BLESSED, DRINKS, CAUGHT] = [0, 1, 2, 3, 4];
const FOLK = row('folk', 4);
const LOOKS = ['maid', 'child', 'old3', 'slave'];
const AT = [[-120, 0.36], [-78, 0.16], [66, 0.38], [112, 0.2]];

export const beside = { story: 'lignelsen-om-den-trofaste-og-den-onde-tjener', verse: '42.12.42 40.24.45', sky: 'morning', land: 'city' };

export const cast = {
  room: { is: 'last-supper/loft', behind: true, over: -4, sharp: 0.6, travels: 60 }, pane: { behind: true, over: -3, sharp: 0.7 }, table: { is: 'great-banquet/table', over: 4, sharp: 1.1 }, key: { says: '#key', tail: 'left', over: 30 }, late: { thinks: 'rich.walk+staff > hills@80,112*.7&#moon', tail: 'middle', over: 30 },
  master: { is: { stands: 'rich.stand', gives: 'rich.give', walks: 'rich.walk+staff', glad: 'rich.bless', points: 'rich.point', sad: 'rich.sad' }, over: 8, shadow: 32, lit: true }, good: { is: { stands: 'servant.stand', takes: 'servant.reach', gives: 'servant.give+breadbasket', walks: 'servant.walk+breadbasket', glad: 'servant.raise', kneels: 'servant.kneel' }, over: 9, shadow: 30 }, bad: { is: { stands: 'man9.stand', takes: 'man9.reach', thinks: 'man9.heart', beats: 'man9.strike+rod', drinks: 'man9.up+cup', falls: 'man9.kneelsad', sad: 'man9.sad', walks: 'man9.walk' }, over: 9, shadow: 30 },
  ...each(FOLK, (i) => ({ is: { stands: `${LOOKS[i]}.stand`, eats: `${LOOKS[i]}.hold+bread`, fears: `${LOOKS[i]}.sad`, sits: `${LOOKS[i]}.sitsad`, glad: `${LOOKS[i]}.raise` }, over: 7, shadow: 28 })), cup: { is: '#goblet', over: 12 }, 'mate-1': { is: { drinks: 'man4.sitraise', stands: 'man4.stand' }, over: 3 }, 'mate-2': { is: { drinks: 'man8.sitraise', stands: 'man8.stand' }, over: 3 },
};

export const first = {
  room: { z: 0.7 }, pane: { z: 0.7 }, table: { z: 0.24 }, 'table/food': { show: 1 }, key: { dx: 18, y: -152, z: 0.2, size: 0.1 }, late: { dx: 0, y: -158, z: 0.2, size: 0.1 }, master: { dx: 250, x: 90, z: 0.3, face: -1 }, good: { dx: -34, z: 0.24 }, bad: { dx: -34, z: 0.24 }, ...each(FOLK, (i) => ({ dx: AT[i][0], z: AT[i][1], size: i === 1 ? 0.74 : 1, face: i > 1 ? -1 : 1 })), cup: { dx: 20, y: -90, z: 0.2, size: 0.5, show: 0 }, 'mate-1': { dx: -96, y: -28, z: 0.36 }, 'mate-2': { dx: 92, y: -28, z: 0.36 }, world: { far: 0, bare: 1 }, sky: { is: 'morning' },
};

/** He is given the key of the house, and the master goes away. */
const given = (who, at) => [...comes('master', at, 1.2, 34, 'gives', 1), ...says('key', at + 1.5, 2.2), [who, at + 2.2, 0, { pose: 'takes' }], [who, at + 3.6, 0, { pose: 'stands' }], ['master', at + 3.6, 0, { pose: 'stands' }]];

export const beats = [
  // «Who is the faithful and wise manager, whom his master puts in charge of his servants?»
  { verse: '42.12.42 40.24.45', lasts: 8.4, cues: [
    ['room pane', 0, 0.5, { up: 1 }], ['good', 0.4, 0.4, { up: 1 }, 'pop'], [FOLK.join(' '), 0.6, 0.4, { up: 1 }, 'pop', 0.12], ...given('good', 1), ...leaves('master', 5.6, 2, 1),
  ] },
  // «… to give them their food at the right time.»
  { verse: '42.12.42 40.24.45', lasts: 9, cues: [
    ['good', 0.2, 0, { pose: 'gives' }], ...[[-88, -1, 0], [-52, -1, 1], [34, 1, 2], [80, 1, 3]].flatMap(([dx, face, i]) => [['good', 0.6 + i * 1.7, 0, { pose: 'walks', face }], ['good', 0.6 + i * 1.7, 0.8, { dx }, 'even'], ['good', 1.4 + i * 1.7, 0, { pose: 'gives' }], [FOLK[i], 1.9 + i * 1.7, 0, { pose: 'eats' }]]), ['sky', 1, 6, 'gold'],
  ] },
  // «Happy is that servant if his master finds him doing so when he comes.»
  { verse: '42.12.43 40.24.46', lasts: 8, cues: [
    ['good', 0, 0.8, { dx: -6 }], ['good', 0, 0, { pose: 'stands' }], ...comes('master', 0.4, 1.4, 52, 'stands', 1), ['good', 1.6, 0, { face: 1 }], ['master', 2.4, 0, { pose: 'glad' }], ['good', 3.2, 0, { pose: 'kneels' }], [FOLK.join(' '), 3.6, 0, { pose: 'glad' }, 'smooth', 0.15], ['good', 5, 0, { pose: 'glad' }], ['key', 5, 0, { dx: 2, up: 1, show: 1, size: 0.1 }], ['key', 5, 0.4, { size: 1.15 }, 'pop'], ['key', 7.3, 0.3, { size: 0.1, show: 0 }],
  ] },
  // «But if that servant says in his heart: My master is long in coming, and begins to beat the others, and to eat and drink …»
  { verse: '42.12.45 40.24.49', lasts: 15, cues: [
    ['good master', 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'dusk'], [FOLK.join(' '), 0, 0, { pose: 'stands' }], ['bad', 0.4, 0.4, { up: 1 }, 'pop'], ['bad', 1, 0, { pose: 'thinks' }], ...says('late', 1.4, 3.4, 3, 0.4), ['bad', 5, 0, { pose: 'beats', face: -1 }], ['bad', 5, 0.4, { dx: -56 }], ...[5.6, 6.4].flatMap((at) => [['bad', at, 0.14, { turn: 12 }, 'fall'], ['bad', at + 0.14, 0.3, { turn: -4 }], ...thump(at + 0.14, 3)]), ['folk-1 folk-2', 5.7, 0, { pose: 'fears', face: -1 }], ['folk-3 folk-4', 6, 0, { pose: 'fears', face: 1 }], ['folk-1 folk-2', 6.6, 0, { pose: 'sits' }], ['bad', 7.2, 0, { turn: 0 }],
    ['table', 7.8, 0.4, { up: 1 }], [FOLK.join(' '), 7.6, 0.4, { show: 0 }], [FOLK.join(' '), 8.1, 0, { up: 0 }], ['bad', 8, 0, { pose: 'drinks', face: 1 }], ['bad', 7.8, 0.5, { dx: 0, z: 0.36, y: -20 }], ['mate-1 mate-2', 8.4, 0.4, { up: 1 }, 'pop', 0.2], ['mate-1 mate-2', 9, 0, { pose: 'drinks' }], ['world', 8, 5, { night: 0.25 }], ['pane', 7, 3, { show: 0 }],
  ] },
  // «… then his master will come on a day when he does not expect him, and at an hour he does not know.»
  { verse: '42.12.46 40.24.50', lasts: 11, cues: [
    ['room/door', 0.6, 0.2, { wide: 0.16 }, 'out'], ...thump(0.7, 9), ['world', 0.7, 0.4, { night: 0 }], ['master', 0.5, 0, { up: 1, x: 0, dx: 96, z: 0.52, face: -1, pose: 'stands', size: 1 }], ['master', 0.6, 0.3, { show: 1 }], ['mate-1 mate-2', 0.9, 0, { pose: 'stands', y: 0 }], ['cup', 1, 0, { up: 1 }], ['cup', 1, 0, { show: 1, dx: 22, y: -140 }], ['cup', 1, 0.7, { y: -6, dx: 40, z: 0.14, turn: 160 }, 'fall'], ...thump(1.7, 4), ['bad', 1, 0, { pose: 'sad' }], ['mate-1', 2.2, 1.2, { dx: -250, x: -90 }, 'even'], ['mate-2', 2.2, 1.2, { dx: 250, x: 120 }, 'even'], ['master', 2.6, 0, { pose: 'points' }], ['table cup', 3.2, 0.5, { up: 0 }], ['bad', 3.6, 0, { pose: 'falls', y: 0, z: 0.28, face: 1 }], [FOLK.join(' '), 4, 0, { up: 1, show: 1, pose: 'stands' }], ['folk-1 folk-2', 4, 0, { face: 1 }], ['folk-3 folk-4', 4, 0, { face: -1 }], ['folk-3', 4, 0, { dx: 130, z: 0.3 }], ['folk-4', 4, 0, { dx: 130, z: 0.14 }], ['master', 5.4, 0, { pose: 'sad' }], ['bad', 6.6, 0, { pose: 'walks', face: -1 }], ['bad', 6.6, 2.4, { dx: -260, x: -120 }, 'even'], ['bad', 9, 0, { up: 0 }], ['master', 8, 0, { pose: 'glad' }], ['master', 7.4, 1, { dx: 40, z: 0.3 }, 'even'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === BLESSED && since > 3.6) hops(of, FOLK, time, 9);
  if (beat === DRINKS && since > 8.4) hops(of, ['mate-1', 'mate-2', 'bad'], time, 7);
  if (beat === DRINKS && since > 6) FOLK.forEach((name, i) => { of(name).turn = 1.2 * swing(time, 13, i); });
  if (beat === CAUGHT && since > 3.6 && since < 6.6) of('bad').turn = 1 * swing(time, 12);
}
