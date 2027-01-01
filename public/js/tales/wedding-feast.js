// The wedding of the king's son, Matthew 22,1–14 (docs/claude/vandring.md). By the door hangs a garment for everyone who
// comes, and one goes past it.
import { comes, each, goes, hops, leaves, lent, row, swing, thump } from '../walk-kit.js';

const [ASKED, REFUSED, CITY, ROADS, SEEN, OUT] = [0, 1, 2, 3, 4, 5];
const GUESTS = row('guest', 6);
const LOOKS = ['beggar', 'woman4', 'man5', 'oldwoman', 'child3', 'fisher2'];
const SEAT = [-132, -86, 46, 92, -40, 136];
const HALL = 'arcade garland lamps table king groom bride rack';

export const beside = { story: 'lignelsen-om-bryllupsfesten', verse: '40.22.2', sky: 'evening', land: 'city' };

export const cast = {
  arcade: { is: 'water-wine/arcade', behind: true, over: -6, sharp: 0.7, travels: 60 }, garland: { is: 'water-wine/garland', over: 1, lit: true }, lamps: { is: 'great-banquet/lamps', lit: 'flames', over: 1 }, table: { is: 'great-banquet/table', over: 6, sharp: 1.1 }, rack: { over: 3 },
  king: { is: { stands: 'king.stand', sends: 'king.point', walks: 'king.walk', sad: 'king.sad', glad: 'king.raise' }, over: 4, shadow: 32 }, groom: { is: { sits: 'groom.sit', glad: 'groom.sitraise' }, over: 5 }, bride: { is: { sits: 'bride.sit', glad: 'bride.sitraise' }, over: 5 },
  'call-1': { is: { stands: 'servant.stand', runs: 'servant.run', asks: 'servant.give', waves: 'servant.point', falls: 'servant.sad', walks: 'servant.walk' }, over: 9, shadow: 30 }, 'call-2': { is: { stands: 'servant2.stand', runs: 'servant2.run', asks: 'servant2.give', waves: 'servant2.point', falls: 'servant2.sad', walks: 'servant2.walk' }, over: 9, shadow: 30 },
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 1, sharp: 0.5 }), oxen: { is: 'plough@80,110*1.3', over: 6 }, farmer: { is: { walks: 'farmer.walk', stands: 'farmer.stand', turns: 'farmer.back' }, over: 7, shadow: 30 }, trader: { is: { stands: 'merchant.stand', hits: 'merchant.thrust', turns: 'merchant.back' }, over: 7, shadow: 30 }, scales: { is: 'scales@80,110*.9', over: 6 }, burning: { is: 'cityfire@80,110*2', over: 4, lit: true },
  ...each(GUESTS, (i) => ({ is: { walks: `${LOOKS[i]}.walk`, sits: `${LOOKS[i]}.sit:linen/saffron`, glad: `${LOOKS[i]}.sitraise:linen/saffron` }, over: 5, shadow: 28 })), one: { is: { walks: 'man9.walk', sits: 'man9.sit', stands: 'man9.stand', sad: 'man9.sad' }, over: 5, shadow: 30 }, darkdoor: { over: 2 },
};

export const first = {
  arcade: { z: 0.9 }, garland: { y: -206, z: 0.62 }, lamps: { y: -236, z: 0.5, size: 0.9 }, 'lamps/flames': { show: 1 }, table: { z: 0.22 }, rack: { dx: 124, z: 0.5, size: 0.8 }, king: { dx: -74, z: 0.4 }, groom: { dx: -22, y: -34, z: 0.34 }, bride: { dx: 12, y: -34, z: 0.335 }, 'call-1': { dx: -112, z: 0.14 }, 'call-2': { dx: 104, z: 0.14, face: -1 },
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.6 }, oxen: { dx: -76, z: 0.34 }, farmer: { dx: -112, z: 0.33 }, trader: { dx: 96, z: 0.3, face: -1 }, scales: { dx: 128, z: 0.26 }, burning: { dx: 30, z: 1.5, size: 0.9, show: 0 }, ...each(GUESTS, (i) => ({ size: i === 4 ? 0.84 : 1, z: 0.34 })), one: { z: 0.34 }, darkdoor: { dx: 30, z: 0.56, size: 1.2 }, 'darkdoor/leaf-l': { wide: 1 }, 'darkdoor/leaf-r': { wide: 1 }, world: { far: 0, bare: 1 }, sky: { is: 'evening' },
};

const sits = (name, seat, at, from = 1) => [[name, at, 0, { up: 1, show: 1, x: from * 90, dx: from * 250, y: 0, z: 0.42, face: -from, pose: 'walks' }], [name, at, 1.2, { x: 0, dx: seat }, 'even'], [name, at + 1.2, 0, { pose: 'sits', face: 1, y: -34, z: 0.34 }]];

export const beats = [
  // «A king gave a wedding feast for his son. He sent his servants to call those who were invited.»
  { verse: '40.22.3', lasts: 8.4, cues: [
    ['arcade', 0, 0.5, { up: 1 }], ['table', 0.3, 0.4, { up: 1 }], ['lamps garland', 0.5, 0.4, { up: 1 }], ['rack', 0.7, 0.4, { up: 1 }, 'pop'], ['groom bride', 0.9, 0.4, { up: 1 }, 'pop', 0.2], ['king', 1.3, 0.4, { up: 1 }, 'pop'], ['call-1 call-2', 1.9, 0.4, { up: 1 }, 'pop', 0.2], ['king', 3.2, 0, { pose: 'glad' }], ['king', 4.6, 0, { pose: 'sends' }], ...leaves('call-1', 5.4, 1.5, -1, 'runs'), ...leaves('call-2', 5.5, 1.5, 1, 'runs'),
  ] },
  // «But they did not care, and went away, one to his field and another to his business. Others took hold of the servants.»
  { verse: '40.22.5', lasts: 10.4, cues: [
    [HALL, 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 0 }], ['sky', 0, 0.6, 'day'], ['ridge groves track', 0.2, 0.5, { up: 1 }], ['oxen farmer trader scales', 0.5, 0.4, { up: 1 }, 'pop', 0.1], ...comes('call-1', 1, 1.1, -32, 'asks', 1), ['farmer', 2.6, 0, { pose: 'stands' }], ['farmer', 3.3, 0, { pose: 'turns' }], ['oxen farmer', 3.9, 2.6, { dx: -290, x: -110 }, 'even'], ['farmer', 3.9, 0, { pose: 'walks', face: -1 }], ['oxen', 3.8, 0, { face: -1 }], ['call-1', 3.6, 0, { pose: 'stands' }],
    ...comes('call-2', 3.4, 1.2, 34, 'asks', -1), ['trader', 5.6, 0, { pose: 'turns' }], ['trader', 6.8, 0, { pose: 'hits', face: -1 }], ['trader', 6.8, 0.2, { dx: 72 }, 'fall'], ...thump(7, 6), ['call-2', 7, 0, { pose: 'falls', face: -1 }], ['call-2', 7, 0.3, { dx: 2, turn: -12 }, 'out'], ['call-2', 7.4, 0.3, { turn: 0 }], ['call-1', 7.2, 0, { face: 1, pose: 'falls' }], ...leaves('call-1', 8.2, 1.5, -1, 'runs'), ...leaves('call-2', 8.2, 1.7, -1, 'runs'),
  ] },
  // «The king was angry. He sent his soldiers … and burned their city.»
  { verse: '40.22.7', lasts: 6, cues: [
    ['trader scales oxen farmer', 0, 0.4, { up: 0 }], ['sky', 0, 1.4, 'red'], ['world', 0.2, 1.2, { night: 0.55 }], ['burning', 0.6, 0, { up: 1 }], ['burning', 0.8, 1.2, { show: 1 }], ['king', 0.9, 0, { dx: -74, z: 0.24, pose: 'stands', face: 1 }], ['king', 0.9, 0.4, { up: 1 }], ['king', 2.6, 0, { pose: 'sad' }],
  ] },
  // «Go out to the crossroads and invite everyone you find … and the hall was filled with guests, bad and good.»
  { verse: '40.22.9', lasts: 13, cues: [
    ['burning', 0, 0.5, { show: 0 }], ['ridge groves track king burning', 0.3, 0.4, { up: 0 }], ['world', 0, 0.8, { night: 0, bare: 1 }], ['sky', 0, 0.8, 'evening'], [HALL, 0.6, 0.5, { up: 1 }], ['king', 0.5, 0, { dx: 250, x: 130, z: 0.46 }], ...comes('call-1', 1, 1.2, -128, 'waves'), ['call-1', 1, 0, { z: 0.12 }], ...GUESTS.flatMap((name, i) => [...sits(name, SEAT[i], 1.8 + i * 1.25, 1), ...(i < 3 ? [[`rack/g${3 - i}`, 2.2 + i * 1.25, 0.4, { show: 0 }], [`rack/g${3 - i}`, 3 + i * 1.25, 0.3, { show: 1 }]] : [[`rack/g${6 - i}`, 2.2 + i * 1.25, 0.4, { show: 0 }], [`rack/g${6 - i}`, 3 + i * 1.25, 0.3, { show: 1 }]])]), [GUESTS.join(' '), 10.6, 0, { pose: 'glad' }, 'smooth', 0.15], ['groom bride', 10.8, 0, { pose: 'glad' }], ...leaves('call-1', 9, 1.2, -1),
  ] },
  // «Friend, how did you come in here without wedding clothes?» But he had nothing to say.
  { verse: '40.22.12', lasts: 11, cues: [
    [GUESTS.join(' '), 0, 0, { pose: 'sits' }], ['groom bride', 0, 0, { pose: 'sits' }], ['guest-3', 0, 0.4, { dx: 64 }], ['guest-4', 0, 0.4, { dx: 138 }], ['guest-6', 0, 0.4, { dx: 182 }], ...sits('one', 100, 0.3, 1), ['one', 1.5, 0, { z: 0.33 }], ...comes('king', 2.8, 1.9, -46, 'stands'), ['king', 2.8, 0, { z: 0.14 }], ['king', 4.7, 0, { pose: 'walks' }], ['king', 4.9, 1, { dx: 20 }, 'even'], ['king', 5.9, 0, { pose: 'stands' }], ['king', 6.4, 0, { pose: 'sends' }], ['world', 6.2, 0, { at: 'one', up: 60 }], ['world', 6.4, 1.2, { zoom: 1.45 }], ['one', 7.4, 0, { pose: 'sad', y: 0, z: 0.34 }], ['world', 9.8, 1, { zoom: 1 }],
  ] },
  // «Throw him out into the darkness.»
  { verse: '40.22.13', lasts: 9, cues: [
    [`table lamps rack groom bride ${GUESTS.join(' ')}`, 0, 0.4, { up: 0 }], ['darkdoor', 0.2, 0.4, { up: 1 }], ['king', 0, 0, { z: 0.2 }], ['king', 0, 0.8, { dx: -112 }], ['king', 0.9, 0, { pose: 'sends' }], ['one', 0, 0, { z: 0.3 }], ['one', 0, 0.6, { dx: 6 }], ['darkdoor/leaf-l darkdoor/leaf-r', 1, 0.8, { wide: 0.12 }], ...comes('call-1', 0.6, 1, -34, 'walks'), ['call-1', 0.6, 0, { z: 0.26 }], ...comes('call-2', 0.6, 1, 62, 'walks', 1), ['call-2', 0.6, 0, { z: 0.26 }], ['one', 2, 0, { pose: 'walks', face: 1 }], ['one', 2, 1.3, { dx: 30, z: 0.5 }, 'even'], ['one', 3.3, 1.5, { size: 0.6, y: -16, show: 0 }, 'even'], ['call-1 call-2', 2.2, 0, { pose: 'stands' }],
    ['darkdoor/leaf-l darkdoor/leaf-r', 5, 0.35, { wide: 1 }, 'fall'], ...thump(5.35, 8), ['king', 5.6, 0, { pose: 'sad' }], ['call-1', 6, 0, { face: -1 }], ['call-2', 6, 0, { face: -1 }], ['world', 5.2, 2, { night: 0.3 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('lamps/flames').y += 0.6 * swing(time, 11); of('garland').y += 1.2 * swing(time, 1.1);
  if (beat === ROADS && since > 10.6) hops(of, GUESTS, time, 6);
  if (beat === CITY) of('burning').size *= 1 + 0.01 * swing(time, 13);
}
