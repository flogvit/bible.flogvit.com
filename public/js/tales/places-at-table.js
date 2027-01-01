// The places at the table, Luke 14,7–11 (docs/claude/vandring.md). One goes up and is led down, and one goes down and is
// led up. They meet on the way.
import { comes, each, goes, lent, row, swing } from '../walk-kit.js';

const [RUSH, DOWN, UP, MEET] = [0, 1, 2, 3];
const GUESTS = row('guest', 4);
const LOOKS = ['man3', 'woman4', 'old2', 'man8'];
/** From the host to the door. */
const SEAT = [-88, -46, 0, 46, 92, 138];

export const beside = { story: 'lignelsen-om-plassene-ved-bordet', verse: '42.14.8', sky: 'evening', land: 'city' };

export const cast = {
  room: { is: 'zacchaeus/house', behind: true, over: -6, sharp: 0.6, travels: 60 }, lamps: { is: 'great-banquet/lamps', behind: true, lit: 'flames', over: 1 }, table: { is: 'great-banquet/table', over: 6, sharp: 1.1 }, host: { is: { sits: 'rich.sit', stands: 'rich.stand', asks: 'rich.talk', points: 'rich.point', walks: 'rich.walk', takes: 'rich.bless' }, over: 4, shadow: 30 },
  ...each(GUESTS, (i) => ({ is: { walks: `${LOOKS[i]}.walk`, sits: `${LOOKS[i]}.sit` }, over: 5, shadow: 28 })), proud: { is: { walks: 'merchant.walk', runs: 'merchant.run', sits: 'merchant.sit', proud: 'merchant.sitraise', stands: 'merchant.stand', ashamed: 'merchant.sad', low: 'merchant.sitsad' }, over: 5, shadow: 30 }, humble: { is: { walks: 'servant2.walk', sits: 'servant2.sit', stands: 'servant2.stand', amazed: 'servant2.heart', glad: 'servant2.raise' }, over: 5, shadow: 30 }, great: { is: { walks: 'oldking.walk', stands: 'oldking.stand', sits: 'oldking.sit' }, over: 5, shadow: 32 }, seat: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 },
};

export const first = {
  room: { z: 0.66 }, lamps: { y: -232, z: 0.5, size: 0.9 }, table: { z: 0.2 }, host: { dx: -132, y: -28, z: 0.34, pose: 'sits' }, ...each(GUESTS, () => ({ z: 0.42 })), proud: { z: 0.42 }, humble: { z: 0.42 }, great: { z: 0.42 }, seat: { dx: -88, y: -90, z: 0.4, size: 0.24, show: 0 }, world: { far: 0, bare: 1 }, sky: { is: 'evening' },
};

const sits = (who, at, n, how = 'walks', over = 1.4) => [[who, at, 0, { up: 1, show: 1, x: 90, dx: 250, y: 0, z: 0.42, face: -1, pose: how }], [who, at, over, { x: 0, dx: SEAT[n] }, 'even'], [who, at + over, 0, { pose: 'sits', face: 1, y: -28, z: 0.34 }]];


export const beats = [
  // «When someone asks you to a wedding, do not take the place of honour.»
  { verse: '42.14.8', lasts: 9, cues: [
    ['room', 0, 0.5, { up: 1 }], ['lamps table', 0.3, 0.4, { up: 1 }], ['host', 0.5, 0.4, { up: 1 }], ['seat', 1, 0, { up: 1 }], ['seat', 1, 0.6, { show: 1 }], ...sits('guest-1', 1.6, 2), ...sits('guest-2', 2.2, 3), ...sits('proud', 2, 0, 'runs', 1.5), ...sits('guest-3', 3.6, 1), ...sits('guest-4', 4, 4), ['seat', 3.6, 0.5, { show: 0 }], ['proud', 4.6, 0, { pose: 'proud' }], ['proud', 6.6, 0, { pose: 'sits' }],
  ] },
  // «He may have asked someone greater than you … and with shame you will go and take the last place.»
  { verse: '42.14.9', lasts: 11.4, cues: [
    ['great', 0.2, 0, { up: 1, x: 90, dx: 250, face: -1, pose: 'walks' }], ['great', 0.2, 2.4, { x: 0, dx: -46, z: 0.46 }, 'even'], ['great', 2.6, 0, { pose: 'stands' }], ['host', 1.6, 0, { pose: 'asks', y: 0, z: 0.4, face: 1 }], ['host', 2.8, 0, { pose: 'points' }], ['proud', 3.2, 0, { pose: 'stands', y: 0, z: 0.38 }], ['proud', 4.4, 0, { pose: 'ashamed', face: 1 }], ['proud', 5, 2.8, { dx: 138 }, 'even'], ['great', 5.2, 0, { pose: 'walks' }], ['great', 5.2, 0.9, { dx: -88 }, 'even'], ['great', 6.1, 0, { pose: 'sits', y: -28, z: 0.34, face: 1 }], ['proud', 7.8, 0, { pose: 'low', y: -28, z: 0.34, face: -1 }], ['host', 7.2, 0, { pose: 'sits', y: -28, z: 0.34 }],
  ] },
  // «Go and take the last place, so that your host will say to you: Friend, come up higher.»
  { verse: '42.14.10', lasts: 13, cues: [
    [`proud great ${GUESTS.join(' ')}`, 0, 0.4, { show: 0 }], ['proud great guest-1 guest-2 guest-3 guest-4', 0.45, 0, { up: 0 }], ...sits('guest-3', 0.6, 1, 'walks', 1.2), ...sits('guest-1', 1, 2, 'walks', 1.1), ...sits('guest-2', 1.4, 3, 'walks', 1), ...sits('guest-4', 1.8, 4, 'walks', 0.9), ['humble', 2.4, 0, { up: 1, x: 90, dx: 250, face: -1, pose: 'walks' }], ['humble', 2.4, 1.1, { x: 0, dx: 138 }, 'even'], ['humble', 3.5, 0, { pose: 'sits', y: -28, z: 0.34, face: -1 }], ['host', 4.6, 0, { pose: 'stands', y: 0, z: 0.4 }], ['host', 5.2, 0, { pose: 'walks', face: 1 }], ['host', 5.2, 2, { dx: 102 }, 'even'], ['host', 7.2, 0, { pose: 'takes' }], ['humble', 7.6, 0, { pose: 'amazed', y: 0, z: 0.36 }], ['humble', 8.8, 0, { pose: 'walks', face: -1 }], ['host', 8.8, 0, { pose: 'walks', face: -1 }], ['humble', 8.8, 2.2, { dx: -88, z: 0.42 }, 'even'], ['host', 8.9, 2.3, { dx: -132, z: 0.44 }, 'even'], ['seat', 9.6, 0.8, { show: 1, size: 0.3 }], ['humble', 11, 0, { pose: 'sits', y: -28, z: 0.34, face: 1 }], ['host', 11.2, 0, { pose: 'sits', y: -28, z: 0.34, face: 1 }],
  ] },
  // «For everyone who lifts himself up will be brought low, and whoever humbles himself will be lifted up.»
  { verse: '42.14.11', lasts: 8, cues: [
    ['humble', 0, 0.3, { show: 0 }], ['seat', 0, 0.3, { show: 0 }], ['proud', 0.35, 0, { up: 1, x: 0, dx: -88, y: -28, z: 0.34, pose: 'proud', face: 1 }], ['humble', 0.35, 0, { dx: 138, pose: 'sits', face: -1 }], ['proud humble', 0.4, 0.4, { show: 1 }], ['proud', 1.6, 0, { pose: 'ashamed', y: 0, z: 0.1, face: 1 }], ['humble', 1.6, 0, { pose: 'walks', y: 0, z: 0.44 }], ['proud', 1.6, 3.4, { dx: 138 }, 'even'], ['humble', 1.6, 3.4, { dx: -88 }, 'even'], ['proud', 5, 0, { pose: 'low', y: -28, z: 0.34, face: -1 }], ['humble', 5, 0, { pose: 'sits', y: -28, z: 0.34, face: 1 }], ['seat', 5, 0.8, { show: 1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('lamps/flames').y += 0.6 * swing(time, 11); of('seat').size *= 1 + 0.05 * swing(time, 2.4);
  if (beat === RUSH && since > 4.6 && since < 6.6) of('proud').y -= 5 * Math.abs(swing(time, 5));
}
