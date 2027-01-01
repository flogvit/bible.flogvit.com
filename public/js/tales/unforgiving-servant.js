// The servant who would not forgive, Matthew 18,23–35 (docs/claude/vandring.md). What he owes goes on out of the picture,
// and what he is owed lies in a hand. The one who kneels before him kneels just as he did.
import { comes, each, goes, leaves, lent, row, swing } from '../walk-kit.js';

const [OWES, MERCY, MEETS, JAIL, TOLD, AGAIN] = [0, 1, 2, 3, 4, 5];
const SCRAPS = row('scrap', 9);
const HALL = 'hall steps', TOWN = 'street homes';

export const beside = { story: 'den-ubarmhjertige-tjeneren', verse: '40.18.27', sky: 'day', land: 'city' };

export const cast = {
  hall: { is: 'solomon-wisdom/hall', behind: true, over: -10, sharp: 0.7, travels: 40 }, steps: { is: 'solomon-wisdom/steps', over: 1, shadow: 150 }, king: { is: { sits: 'king2.throne', points: 'king2.thronepoint', sad: 'king2.thronesad', walks: 'king2.walk', lifts: 'king2.reach', blesses: 'king2.bless', back: 'king2.back' }, over: 5, shadow: 34 }, scribe: { is: { stands: 'scribe.stand', holds: 'scribe.reach', walks: 'scribe.walk' }, over: 9, shadow: 30 }, guard: { is: { stands: 'captain.guard+spear', walks: 'captain.walk+spear' }, over: 4, shadow: 34 }, 'guard-2': { like: 'guard', limbs: true, over: 4, shadow: 34 },
  debt: { over: 2, travels: 60 }, roll: { over: 3 }, ...each(SCRAPS, (i) => (i > 2 ? { like: `scrap-${(i % 3) + 1}`, over: 12 } : { over: 12 })), slip: { over: 14, sharp: 1.4 }, 'slip-2': { like: 'slip', over: 14 },
  man: { is: { stands: 'man.stand', walks: 'man.walk', begs: 'man.plead', bows: 'man.kneelsad', thanks: 'man.kneel', glad: 'man.raise', shows: 'man.give', grips: 'man.thrust', turns: 'man.cross', points: 'man.point', sad: 'man.sad' }, over: 10, shadow: 30 }, other: { is: { stands: 'servant2.stand', walks: 'servant2.walk', begs: 'servant2.plead', bows: 'servant2.kneelsad', sad: 'servant2.sad', sits: 'servant2.sitsad' }, over: 9, shadow: 30 },
  street: { is: 'resurrection/street', behind: true, over: 1, sharp: 0.62 }, homes: { is: 'resurrection/town', behind: true, sharp: 0.42 }, jail: { is: 'jail@80,110*2', behind: true, over: 3 }, bars: { is: 'jail@80,110*2', over: 6 }, 'friend-1': { is: { walks: 'maid.walk', sad: 'maid.weep', tells: 'maid.point', stands: 'maid.stand' }, over: 7, shadow: 28 }, 'friend-2': { is: { walks: 'servant.walk', sad: 'servant.sad', tells: 'servant.talk', stands: 'servant.stand' }, over: 8, shadow: 30 }, 'friend-3': { is: { walks: 'old3.walk', sad: 'old3.sad', tells: 'old3.point', stands: 'old3.stand' }, over: 6, shadow: 30 },
};

export const first = {
  hall: { z: 1 }, steps: { z: 0.62, size: 1.1 }, king: { dx: 0, y: -97, z: 0.618, pose: 'sits' }, scribe: { dx: 112, z: 0.3, face: -1 }, guard: { dx: -128, z: 0.5 }, 'guard-2': { dx: 130, z: 0.5, face: -1 }, debt: { dx: 92, z: 0.2, face: -1 }, 'debt/paper': { wide: 0.01 }, roll: { dx: 92, z: 0.19 }, ...each(SCRAPS, (i) => ({ dx: -130 + i * 33, y: 4, z: 0.18 - (i % 2) * 0.04, size: 0.9 })), slip: { dx: 0, y: -84, z: 0.12 }, 'slip-2': { dx: 0, y: -84, z: 0.12, show: 0 },
  man: { dx: -250, x: -90, z: 0.34 }, other: { dx: 250, x: 90, z: 0.2, face: -1 }, street: { dx: 20, z: 0.62 }, homes: { dx: -60, z: 1.3 }, jail: { dx: 96, z: 0.44 }, bars: { dx: 96, z: 0.4, show: 0 }, 'friend-1': { dx: -132, z: 0.4 }, 'friend-2': { dx: -96, z: 0.46 }, 'friend-3': { dx: -142, z: 0.24 }, world: { far: 0, bare: 1 }, sky: { is: 'day' },
};

/** What he owes is rolled out, and it does not end. */
const unrolls = (at, over = 5) => [['debt roll', at, 0, { up: 1, show: 1 }], ['debt/paper', at, 0, { wide: 0.01 }], ['debt/paper', at, over, { wide: 1 }, 'even']];

export const beats = [
  // «A man was brought to him who owed him ten thousand talents.»
  { verse: '40.18.24', lasts: 11, cues: [
    [HALL, 0, 0.4, { up: 1 }], ['king', 0.3, 0.4, { up: 1 }], ['guard guard-2', 0.4, 0.4, { up: 1 }], ...comes('man', 0.8, 1.8, -34, 'stands'), ['scribe', 1.4, 0.4, { up: 1 }, 'pop'], ['scribe', 2.8, 0, { pose: 'holds' }], ...unrolls(3, 6), ['man', 4.4, 0, { face: -1 }], ['man', 5.4, 0, { pose: 'sad', face: 1 }], ['king', 7.4, 0, { pose: 'points' }], ['guard', 8, 1.6, { dx: -88, z: 0.4 }, 'even'], ['guard', 8, 0, { pose: 'walks' }], ['guard', 9.6, 0, { pose: 'stands' }],
  ] },
  // «The servant fell on his knees … And his master was moved with pity, let him go and forgave him the debt.»
  { verse: '40.18.27', lasts: 14, cues: [
    ['man', 0.3, 0, { pose: 'begs', face: 1 }], ['king', 1, 0, { pose: 'sad' }], ['man', 2, 0, { pose: 'bows' }], ['king', 3.2, 0, { pose: 'walks' }], ['king', 3.2, 1.8, { dx: 22, y: 0, z: 0.36 }, 'even'], ['guard', 3.2, 0, { pose: 'walks', face: -1 }], ['guard', 3.2, 1.2, { dx: -132, z: 0.5 }, 'even'], ['guard', 4.4, 0, { pose: 'stands', face: 1 }], ['king', 5, 0, { pose: 'lifts', face: -1 }], ['man', 5.6, 0, { pose: 'thanks' }], ['man', 6.4, 0, { pose: 'stands' }],
    ['king', 7, 0, { pose: 'blesses' }], ['world', 7.6, 0, { shake: 5 }], ['world', 7.61, 0.5, { shake: 0 }, 'ring'], ['debt roll', 7.6, 0.25, { show: 0 }], ['debt roll', 7.9, 0, { up: 0 }], [SCRAPS.join(' '), 7.6, 0, { up: 1 }], ...SCRAPS.flatMap((name, i) => [[name, 7.6, 1.5, { y: -150 - (i % 4) * 44, dx: -150 + i * 38, turn: (i % 2 ? 1 : -1) * (120 + i * 30) }, 'out'], [name, 9.1, 2.6, { y: -470 - (i % 3) * 50, turn: (i % 2 ? 1 : -1) * (360 + i * 20), show: 0 }, 'even']]), ['scribe', 7.8, 0, { pose: 'stands' }], ['man', 8.2, 0, { pose: 'glad' }], ...leaves('man', 11.4, 2.2, -1),
  ] },
  // «He went out and found one of the other servants, who owed him a hundred denarii.»
  { verse: '40.18.28', lasts: 9.4, cues: [
    [`${HALL} king scribe guard guard-2 ${SCRAPS.join(' ')}`, 0, 0.4, { up: 0 }], [TOWN, 0.2, 0.5, { up: 1 }], ...comes('man', 0.6, 1.9, -36, 'stands'), ['man', 0.6, 0, { z: 0.2 }], ...comes('other', 1.2, 1.7, 46, 'stands', 1), ['man', 3.2, 0, { pose: 'shows' }], ['slip', 3.3, 0, { up: 1, dx: 4, y: -78 }], ['slip', 3.3, 0.3, { size: 1.15 }, 'pop'], ['world', 3.4, 0, { at: 'slip', up: -50 }], ['world', 3.5, 0.9, { zoom: 1.32 }], ['world', 5.4, 0.7, { zoom: 1 }], ['slip', 5.6, 0.2, { show: 0 }], ['man', 5.7, 0, { pose: 'grips' }], ['man', 5.7, 0.25, { dx: -8 }, 'fall'], ['other', 5.9, 0.2, { dx: 54, turn: 9 }, 'fall'], ['other', 5.9, 0, { pose: 'sad' }], ['world', 5.9, 0, { shake: 4 }], ['world', 5.91, 0.5, { shake: 0 }, 'ring'],
  ] },
  // «His fellow servant fell down and begged him … But he would not, and had him thrown into prison.»
  { verse: '40.18.30', lasts: 11.4, cues: [
    ['man', 0.2, 0, { pose: 'stands' }], ['man', 0.2, 0.5, { dx: -34 }], ['other', 0.3, 0.3, { turn: 0 }], ['other', 0.5, 0, { pose: 'begs' }], ['other', 2.1, 0, { pose: 'bows' }], ['man', 2.4, 0, { pose: 'turns', face: -1 }], ['man', 3.8, 0, { pose: 'points', face: 1 }], ...comes('guard', 3.4, 1.4, 92, 'stands', 1), ['guard', 3.4, 0, { z: 0.24 }], ['jail', 4.4, 0.5, { up: 1 }], ['other', 5, 0, { pose: 'walks', face: 1 }], ['other', 5, 1.7, { dx: 84, z: 0.43 }, 'even'], ['guard', 5, 0, { pose: 'walks' }], ['guard', 5.2, 1.6, { dx: 140, z: 0.34 }, 'even'], ['guard', 6.8, 0, { pose: 'stands', face: -1 }], ['other', 6.8, 0, { pose: 'sits', face: -1 }], ['bars', 7, 0, { up: 1, y: -130 }], ['bars', 7, 0.3, { show: 1, y: 0 }, 'fall'], ['world', 7.3, 0, { shake: 6 }], ['world', 7.31, 0.6, { shake: 0 }, 'ring'],
    ['friend-1 friend-2 friend-3', 6, 0.4, { up: 1 }, 'pop', 0.3], ['friend-1 friend-2 friend-3', 7.6, 0, { pose: 'sad' }, 'smooth', 0.2], ...leaves('man', 8.6, 2, -1),
  ] },
  // «When the others saw it, they were very sad, and went and told their master everything.»
  { verse: '40.18.31', lasts: 8, cues: [
    [`${TOWN} jail bars other guard`, 0, 0.4, { up: 0 }], [HALL, 0.3, 0.4, { up: 1 }], ['king', 0.4, 0, { dx: 0, y: -97, z: 0.618, pose: 'sits', face: 1 }], ['king', 0.4, 0.4, { up: 1 }], ['friend-1 friend-2 friend-3', 0.2, 0, { pose: 'walks', face: 1 }], ['friend-1', 0.2, 1.6, { dx: -52, z: 0.36 }, 'even'], ['friend-2', 0.3, 1.6, { dx: -98, z: 0.44 }, 'even'], ['friend-3', 0.2, 1.6, { dx: -100, z: 0.22 }, 'even'], ['friend-1 friend-2', 2, 0, { pose: 'tells' }], ['friend-3', 1.9, 0, { pose: 'stands' }], ['friend-3', 3.4, 0, { pose: 'tells' }], ['king', 4, 0, { pose: 'sad' }], ['king', 6, 0, { pose: 'points' }], ['guard-2', 0.4, 0, { up: 1 }], ...leaves('guard-2', 6.2, 1.5, 1),
  ] },
  // «Should you not have had mercy on him, as I had mercy on you?»
  { verse: '40.18.33', lasts: 14, cues: [
    ['friend-1', 0, 1, { dx: -118, z: 0.44 }], ['friend-2', 0, 1, { dx: -150, z: 0.5 }], ['friend-3', 0, 1, { dx: -142, z: 0.36 }], ['friend-1 friend-2 friend-3', 1, 0, { pose: 'stands' }], ['man', 0.4, 0, { up: 1, dx: 250, x: 90, z: 0.34, face: -1, pose: 'walks' }], ['man', 0.4, 1.8, { dx: 20, x: 0 }, 'even'], ['guard-2', 0.6, 0, { up: 1, pose: 'walks', face: -1, dx: 290, x: 90, z: 0.42 }], ['guard-2', 0.6, 1.8, { dx: 84, x: 0 }, 'even'], ['guard-2', 2.4, 0, { pose: 'stands' }], ['man', 2.2, 0, { pose: 'stands' }], ['man', 3, 0, { face: 1, pose: 'bows' }],
    ...SCRAPS.flatMap((name, i) => [[name, 3.4, 0, { up: 1, show: 0, y: -430, dx: -130 + i * 33, turn: 240 }], [name, 3.4 + i * 0.1, 1.4, { y: 4, show: 1, turn: 0 }, 'fall']]), ['debt roll', 5.6, 0, { up: 1 }], ['debt/paper', 5.6, 0, { wide: 1 }], ['debt', 5.6, 0.4, { show: 1 }], [SCRAPS.join(' '), 5.9, 0.3, { show: 0 }], ['slip-2', 7, 0, { up: 1, dx: -20, y: -60, z: 0.16 }], ['slip-2', 7, 0.6, { show: 1, y: -30 }], ['world', 7, 0, { at: 'slip-2', up: 30 }], ['world', 7.2, 1.4, { zoom: 1.3 }], ['world', 9.8, 1, { zoom: 1 }], ['king', 9.6, 0, { pose: 'sad' }], ['slip-2', 9.6, 0.4, { show: 0 }], ['man', 10.4, 0, { pose: 'sad', face: 1 }], ...leaves('guard-2', 10.6, 2, 1), ...goes('man', 10.8, 2.2, { dx: 260, x: 110 }, 'sad', 'walks'),
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  const [debt, roll] = [of('debt'), of('roll')];
  Object.assign(roll, { x: debt.x, dx: debt.dx - 1600 * of('debt/paper').wide, y: -3 * Math.abs(swing(time, 9)) });
  if (beat === MERCY || beat === OWES) of('king').y += 0.8 * swing(time, 1.6);
  if (beat === MEETS && since > 6) { of('man').turn = 1.6 * swing(time, 13); of('other').turn += 2.4 * swing(time, 13, 1); }
  if (beat === TOLD) for (const [i, name] of ['friend-1', 'friend-2', 'friend-3'].entries()) of(name).y += 1.2 * swing(time, 3, i);
  if (beat === JAIL || beat === AGAIN) of('other').y += 0.8 * swing(time, 1.6);
}
