// The great supper, Luke 14,16–24 (docs/claude/vandring.md). Seven plates stand on the table from the first picture, and
// nobody sits at them. Three who were asked have something else, and those nobody asked fill every place.
import { comes, each, goes, hops, leaves, lent, row, says, swing, thump } from '../walk-kit.js';

const [READY, EXCUSES, ANGRY, STREET, HEDGE, FULL] = [0, 1, 2, 3, 4, 5];
const [BUSY, GUESTS] = [row('busy', 3), row('guest', 7)];
const LOOKS = ['beggar', 'widow', 'beggar2', 'child4', 'old3', 'slave2', 'woman6'];
const SEAT = [-138, -92, -46, 0, 46, 92, 138];
const HOUSE = 'room lamps table', TOWN = 'street homes';

export const beside = { story: 'lignelsen-om-det-store-gjestbudet', verse: '42.14.16', sky: 'dusk', land: 'city' };

export const cast = {
  room: { is: 'zacchaeus/house', behind: true, over: -6, sharp: 0.6, travels: 60 }, lamps: { behind: true, lit: 'flames', over: 1 }, table: { over: 6, sharp: 1.1 }, host: { is: { stands: 'rich.stand', sends: 'rich.point', angry: 'rich.strike', sad: 'rich.sad', glad: 'rich.raise', walks: 'rich.walk', welcomes: 'rich.bless' }, over: 4, shadow: 30 },
  servant: { is: { stands: 'servant.stand', walks: 'servant.walk', runs: 'servant.run', asks: 'servant.give', tells: 'servant.sad', waves: 'servant.point', helps: 'servant.reach' }, over: 9, shadow: 30 }, street: { is: 'resurrection/street', behind: true, over: 1, sharp: 0.62 }, homes: { is: 'resurrection/town', behind: true, sharp: 0.42 },
  'busy-1': { is: { stands: 'merchant.stand', turns: 'merchant.back' }, over: 7, shadow: 30 }, 'busy-2': { is: { stands: 'farmer.stand', turns: 'farmer.back' }, over: 7, shadow: 30 }, 'busy-3': { is: { stands: 'man8.stand', turns: 'man8.back' }, over: 7, shadow: 30 }, field: { says: 'grain@80,112*1.1', tail: 'right', over: 30 }, oxen: { says: '#ox #ox', tail: 'right', over: 30 }, bride: { says: 'bride.stand', tail: 'right', over: 30 },
  ...each(GUESTS, (i) => ({ is: { walks: `${LOOKS[i]}.walk${i === 0 ? '+staff' : ''}`, waits: `${LOOKS[i]}.sitsad`, sits: `${LOOKS[i]}.sit`, glad: `${LOOKS[i]}.sitraise` }, over: 5, shadow: 28 })), crutch: { over: 9 }, ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 1, sharp: 0.5 }), hedge: { behind: true, over: 3, sharp: 0.8 },
};

export const first = {
  room: { z: 0.66 }, lamps: { dx: 0, y: -232, z: 0.5, size: 0.9 }, 'lamps/flames': { show: 0, size: 0.4 }, table: { z: 0.22 }, host: { dx: -4, z: 0.4 }, servant: { dx: 112, z: 0.16, face: -1 }, street: { dx: 20, z: 0.62 }, homes: { dx: -60, z: 1.3 }, ...each(BUSY, () => ({ dx: 52, z: 0.26, face: -1 })), ...each(['field', 'oxen', 'bride'], () => ({ dx: 50, y: -152, z: 0.26, size: 0.1 })),
  ...each(GUESTS, (i) => ({ dx: SEAT[i], z: 0.34, size: i === 3 ? 0.84 : 1, pose: 'waits' })), crutch: { z: 0.2 }, ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.6 }, hedge: { z: 0.5 }, world: { far: 0, bare: 1 }, sky: { is: 'dusk' },
};

/** At a door, and what they say there. */
const atDoor = (i, at, bubble, n) => [[BUSY[i], at, 0.3, { up: 1 }, 'pop'], ['servant', at + 0.1, 0, { pose: 'asks' }], ...says(bubble, at + 0.6, 1.9, n, 0.3), ['servant', at + 1.2, 0, { pose: 'stands' }], [BUSY[i], at + 2.4, 0, { pose: 'turns' }], ['servant', at + 2.6, 0, { pose: 'tells' }], [BUSY[i], at + 3, 0.3, { show: 0 }], [BUSY[i], at + 3.3, 0, { up: 0 }]];
/** In from the door, and down at the table. */
const sits = (i, at, from = -1) => [[GUESTS[i], at, 0, { up: 1, show: 1, x: from * 90, dx: from * 250, z: 0.42, face: -from, pose: 'walks' }], [GUESTS[i], at, 1.3, { x: 0, dx: SEAT[i] }, 'even'], [GUESTS[i], at + 1.3, 0, { pose: 'sits', face: 1, y: -28, z: 0.34 }]];

export const beats = [
  // «A man gave a great supper and invited many … ‹Come, for everything is ready now.›»
  { verse: '42.14.17', lasts: 9, cues: [
    ['room', 0, 0.5, { up: 1 }], ['table', 0.4, 0.4, { up: 1 }], ['table/food', 0.4, 0, { show: 0 }], ['table/food', 1.2, 0.8, { show: 1 }], ['host', 0.7, 0.4, { up: 1 }, 'pop'], ['lamps', 1.6, 0, { up: 1 }], ['lamps/flames', 2, 0.6, { show: 1, size: 1 }, 'pop'], ['servant', 2.4, 0.4, { up: 1 }, 'pop'], ['host', 3.6, 0, { pose: 'glad' }], ['host', 5.2, 0, { pose: 'sends' }], ...leaves('servant', 6, 1.8, 1, 'runs'),
  ] },
  // «But they all alike began to make excuses.» A field, five yoke of oxen, a wife.
  { verse: '42.14.18', lasts: 12.4, cues: [
    [`${HOUSE} host`, 0, 0.4, { up: 0 }], [TOWN, 0.2, 0.5, { up: 1 }], ...comes('servant', 0.4, 1, -34, 'stands'), ...atDoor(0, 1.3, 'field', 1), ...atDoor(1, 4.9, 'oxen', 2), ...atDoor(2, 8.5, 'bride', 1),
  ] },
  // «The servant came back and told his master. Then the master of the house was angry.»
  { verse: '42.14.21', lasts: 8.4, cues: [
    [`${TOWN} ${BUSY.join(' ')}`, 0, 0.4, { up: 0 }], [`${HOUSE} host`, 0.2, 0.4, { up: 1 }], ['host', 0.2, 0, { pose: 'stands' }], ...comes('servant', 0.4, 1.3, 104, 'tells', 1), ['host', 2.6, 0, { pose: 'sad' }], ['host', 4, 0, { pose: 'angry' }], ['host', 4, 0.2, { y: -12 }, 'out'], ['host', 4.2, 0.15, { y: 0 }, 'fall'], ...thump(4.35, 6), ['table/food', 4.35, 0.12, { y: -9 }, 'out'], ['table/food', 4.47, 0.2, { y: 0 }, 'fall'], ['host', 5.6, 0, { pose: 'sends' }], ['servant', 5.8, 0, { pose: 'stands' }], ...leaves('servant', 6.4, 1.7, 1, 'runs'),
  ] },
  // «Go out quickly … and bring in the poor, the crippled, the blind and the lame.»
  { verse: '42.14.21', lasts: 13, cues: [
    [`${HOUSE} host`, 0, 0.4, { up: 0 }], [TOWN, 0.2, 0.5, { up: 1 }], [GUESTS.slice(0, 4).join(' '), 0.1, 0, { dx: 0, z: 0.3, y: 0, show: 1 }], ...[0, 1, 2, 3].map((i) => [GUESTS[i], 0.1, 0, { dx: [-112, -62, 40, 92][i], z: [0.3, 0.42, 0.32, 0.18][i], pose: 'waits' }]), [GUESTS.slice(0, 4).join(' '), 0.4, 0.4, { up: 1 }, 'pop', 0.12], ['crutch', 0.5, 0.3, { up: 1, dx: 66, z: 0.3, turn: 64 }], ...comes('servant', 1, 1, -14, 'helps'), ['servant', 3, 0, { pose: 'waves', face: 1 }], ...[0, 1, 2, 3].flatMap((i) => [[GUESTS[i], 3.2 + i * 0.25, 0, { pose: 'walks', face: 1 }], [GUESTS[i], 3.2 + i * 0.25, 2.1, { dx: 260, x: 120 }, 'even']]), ['crutch', 3.6, 0.2, { show: 0 }], ...leaves('servant', 4.4, 1.3, 1),
    [TOWN, 6, 0.4, { up: 0 }], [`${HOUSE} host`, 6.1, 0.4, { up: 1 }], ['host', 6.1, 0, { pose: 'welcomes' }], ...[0, 1, 2, 3].flatMap((i) => sits([1, 2, 4, 3][i], 6.5 + i * 0.8, i % 2 ? 1 : -1)), ['guest-1', 6.4, 0, { up: 0 }], ...sits(0, 9.8, -1),
  ] },
  // «Go out to the roads and the hedges, and make them come in, so that my house may be full.»
  { verse: '42.14.23', lasts: 8.4, cues: [
    [`${HOUSE} host guest-1 guest-2 guest-3 guest-4 guest-5`, 0, 0.4, { up: 0 }], ['ridge groves track hedge', 0.2, 0.5, { up: 1 }], ['world', 0, 0, { bare: 0 }], ['guest-6', 0.1, 0, { dx: 40, z: 0.34, y: 0, pose: 'waits', face: -1 }], ['guest-7', 0.1, 0, { dx: 92, z: 0.3, y: 0, pose: 'waits', face: -1 }], ['guest-6 guest-7', 0.5, 0.4, { up: 1 }, 'pop', 0.2], ...comes('servant', 0.8, 1.5, -40, 'helps'), ['servant', 3, 0, { pose: 'walks' }], ['servant', 3, 0.5, { dx: -4 }, 'even'], ['servant', 3.5, 0, { pose: 'helps' }], ['guest-6 guest-7', 4.3, 0, { pose: 'walks', face: -1 }, 'smooth', 0.3], ['servant', 4.3, 0, { pose: 'walks', face: -1 }], ['servant', 4.3, 2.2, { dx: -260, x: -130 }, 'even'], ['guest-6', 4.4, 2.5, { dx: -260, x: -130 }, 'even'], ['guest-7', 4.7, 2.7, { dx: -260, x: -130 }, 'even'],
  ] },
  // … so that my house may be full.
  { verse: '42.14.23', lasts: 9, cues: [
    ['ridge groves track hedge servant guest-6 guest-7', 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 1 }], [`${HOUSE} host guest-1 guest-2 guest-3 guest-4 guest-5`, 0.2, 0.4, { up: 1 }], ['host', 0.2, 0, { pose: 'welcomes' }], ...sits(5, 0.8, 1), ...sits(6, 1.5, 1), ['host', 3.4, 0, { pose: 'glad' }], [GUESTS.join(' '), 3.6, 0, { pose: 'glad' }, 'smooth', 0.18], ['sky', 2, 3, 'night'], ['host', 3, 0.5, { y: -24 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('lamps/flames').y += 0.6 * swing(time, 11);
  if (beat === FULL && since > 3.6) hops(of, GUESTS.filter((name) => of(name).pose === 'glad'), time, 6);
  if (beat === ANGRY && since > 2.6 && since < 4) of('host').turn = 1 * swing(time, 12);
}
