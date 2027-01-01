// The rich man and Lazarus, Luke 16,19–31 (docs/claude/vandring.md). There is a gate between them, and he could have
// opened it. Then there is something else between them, and nobody can.
import { comes, each, goes, leaves, lent, row, says, swing } from '../walk-kit.js';

const [FEAST, GATE, CARRIED, THIRST, FIVE] = [0, 1, 2, 3, 4];
const [DOGS, CRUMBS, ANGELS, SONS] = [row('dog', 2), row('crumb', 4), row('angel', 2), row('brother', 5)];
const HALL = 'hall lamps table';
const KIN = ['man4', 'young2', 'merchant', 'man9', 'rich'];

export const beside = { story: 'den-rike-mannen-og-lasarus', verse: '42.16.20', sky: 'day', land: 'city' };

export const cast = {
  hall: { is: 'zacchaeus/house', behind: true, over: -6, sharp: 0.6, travels: 60 }, lamps: { is: 'great-banquet/lamps', behind: true, lit: 'flames', over: 1 }, table: { is: 'great-banquet/table', over: 6, sharp: 1.1 }, rich: { is: { sits: 'rich.sitraise', eats: 'rich.sit', walks: 'rich.walk', begs: 'rich.plead', asks: 'rich.raise', sad: 'rich.weep', points: 'rich.point', lies: 'rich.lie' }, over: 4, shadow: 32 }, ...each(row('guest', 2), (i) => ({ is: `${['queen2', 'merchant2'][i]}.sit`, over: 4 })),
  street: { is: 'resurrection/street', behind: true, over: 0, sharp: 0.55 }, homes: { is: 'resurrection/town', behind: true, sharp: 0.42 }, port: { behind: true, lit: 'inside', over: 2 }, lazarus: { is: { lies: 'leper.lie', sits: 'leper.sitsad', reaches: 'leper.sitraise', rests: 'leper.sit:linen/linen', stands: 'leper.heart:linen/linen' }, over: 8, shadow: 30, lit: true }, ...each(DOGS, (i) => (i ? { like: 'dog-1', over: 9 } : { is: '#dog', over: 9 })), ...each(CRUMBS, (i) => (i ? { like: 'crumb-1', over: 10 } : { over: 10 })),
  ...each(ANGELS, (i) => ({ is: ['angel.reach', 'angel2.reach'][i], over: 7, lit: true })), shine: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 }, bier: { is: 'bier@80,110*1.5', over: 6 }, ...each(row('mourner', 2), (i) => ({ is: ['mourner.carry', 'mourner2.carry'][i], over: 7, shadow: 28 })),
  chasm: { over: 4, sharp: 0.8, travels: 100 }, abraham: { is: { sits: 'old.sit', speaks: 'old.sittalk', holds: 'old.stand', points: 'old.point' }, over: 7, shadow: 30, lit: true }, embers: { over: 6, lit: true }, 'embers-2': { like: 'embers', over: 9, lit: true }, water: { says: '#drop', tail: 'middle', over: 30 }, ...each(SONS, (i) => ({ is: { sits: `${KIN[i]}.sit`, glad: `${KIN[i]}.sitraise` }, over: 5 })), scroll: { is: '#scroll', over: 12, lit: true },
};

export const first = {
  hall: { z: 0.66 }, lamps: { y: -232, z: 0.5, size: 0.9 }, table: { z: 0.22 }, rich: { dx: 0, y: -28, z: 0.34, pose: 'sits' }, 'guest-1': { dx: -74, y: -28, z: 0.35 }, 'guest-2': { dx: 76, y: -28, z: 0.35, face: -1 }, street: { dx: 20, z: 0.8 }, homes: { dx: -60, z: 1.3 }, port: { dx: 44, z: 0.5 }, lazarus: { dx: -40, z: 0.26, pose: 'sits' }, 'dog-1': { dx: -250, x: -90, z: 0.2, size: 1.1 }, 'dog-2': { dx: -250, x: -90, z: 0.3, size: 0.9 }, ...each(CRUMBS, () => ({ z: 0.2, show: 0 })),
  ...each(ANGELS, (i) => ({ dx: i ? 30 : -110, y: -480, z: 0.27, face: i ? -1 : 1, size: 0.9 })), shine: { dx: -40, y: -70, z: 0.3, size: 0.2, show: 0 }, bier: { dx: 60, y: -56, z: 0.4 }, ...each(row('mourner', 2), (i) => ({ dx: [0, 118][i], z: 0.4, face: 1 })), chasm: { y: 0, z: 0.3, size: 1.05 }, abraham: { dx: -118, y: -86, z: 0.31 }, embers: { dx: 112, y: -76, z: 0.32, size: 0.5 }, 'embers-2': { dx: 130, y: -70, z: 0.29, size: 0.4 }, water: { dx: 78, y: -214, z: 0.2, size: 0.1 }, ...each(SONS, (i) => ({ dx: [-116, -58, 0, 58, 116][i], y: -28, z: 0.34 })), scroll: { dx: 0, y: -66, z: 0.2, size: 0.1, show: 0 }, world: { far: 0, bare: 1 }, sky: { is: 'day' },
};

export const beats = [
  // «There was a rich man who dressed in purple and fine linen and feasted in splendour every day.»
  { verse: '42.16.19', lasts: 7.6, cues: [['hall', 0, 0.5, { up: 1 }], ['lamps table', 0.3, 0.4, { up: 1 }], ['rich', 0.5, 0.4, { up: 1 }, 'pop'], ['guest-1 guest-2', 0.9, 0.4, { up: 1 }, 'pop', 0.2], ...[2.4, 4.4].flatMap((at) => [['sky', at, 0.5, 'night'], ['world', at, 0.5, { night: 0.3 }], ['table/food', at, 0.3, { show: 0 }], ['sky', at + 0.8, 0.5, 'day'], ['world', at + 0.8, 0.5, { night: 0 }], ['table/food', at + 0.9, 0.4, { show: 1 }], ['rich', at, 0, { pose: 'eats' }], ['rich', at + 1, 0, { pose: 'sits' }]])] },
  // «At his gate lay a poor man called Lazarus … who longed to fill himself with what fell from the rich man’s table. Even the dogs came.»
  { verse: '42.16.20', lasts: 13, cues: [
    [`${HALL} guest-1 guest-2 rich`, 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 0 }], ['homes street port', 0.3, 0.5, { up: 1 }], ['lazarus', 0.6, 0.4, { up: 1 }, 'pop'], ['rich', 1.6, 0, { dx: 250, x: 90, y: 0, z: 0.2, pose: 'walks', face: -1 }], ['rich', 1.6, 0, { up: 1 }], ['lazarus', 2.6, 0, { pose: 'reaches' }], ['rich', 1.7, 3.6, { dx: -260, x: -120 }, 'even'], ['rich', 5.4, 0, { up: 0 }], ['lazarus', 5, 0, { pose: 'sits' }], [CRUMBS.join(' '), 5.8, 0, { up: 1 }], ...CRUMBS.flatMap((name, i) => [[name, 5.8 + i * 0.2, 0, { show: 1, dx: 34 + i * 7, y: -60 }], [name, 5.8 + i * 0.2, 0.5, { y: 0, dx: 24 + i * 10 }, 'fall']]), ['lazarus', 6.8, 0, { pose: 'reaches', face: 1 }], ['lazarus', 8, 0, { pose: 'lies' }], [DOGS.join(' '), 7.4, 0, { up: 1 }], ['dog-1', 7.4, 1.6, { x: 0, dx: -92 }, 'even'], ['dog-2', 7.8, 1.6, { x: 0, dx: -112 }, 'even'], ...[9.4, 10.2, 11].flatMap((at) => [['dog-1', at, 0.2, { turn: 9 }], ['dog-1', at + 0.2, 0.3, { turn: 0 }]]),
  ] },
  // «The poor man died, and was carried by the angels to Abraham’s side. The rich man died too, and was buried.»
  { verse: '42.16.22', lasts: 11.4, cues: [
    ['sky', 0, 1, 'starry'], ['world', 0, 1, { night: 0.46 }], [DOGS.join(' '), 0.6, 1.6, { x: -90, dx: -250 }, 'even'], [DOGS.join(' '), 0.6, 0, { face: -1 }], [DOGS.join(' '), 2.2, 0.3, { show: 0 }], [ANGELS.join(' '), 1, 0, { up: 1 }], ['angel-1', 1, 1.6, { y: -20, dx: -98 }, 'out'], ['angel-2', 1, 1.6, { y: -20, dx: 18 }, 'out'], ['shine', 1.4, 0, { up: 1 }], ['shine', 1.6, 1.2, { show: 1, size: 0.6 }], ['lazarus', 3, 0, { pose: 'rests' }], [`lazarus ${ANGELS.join(' ')} shine`, 3.6, 2.8, { y: -560 }, 'smooth'], [`lazarus ${ANGELS.join(' ')} shine`, 6.5, 0, { up: 0 }], [CRUMBS.join(' '), 5, 0.4, { show: 0 }],
    ['sky', 6.4, 1, 'dusk'], ['world', 6.4, 1, { night: 0.1 }], ['bier mourner-1 mourner-2', 6.8, 0, { up: 1 }], ['rich', 6.8, 0, { up: 1, x: 0, dx: 60, y: -84, z: 0.395, pose: 'lies', face: 1 }], ['bier mourner-1 mourner-2 rich', 7.4, 3.6, { x: -120, dx: -260 }, 'even'], ['mourner-1 mourner-2', 7, 0, { face: -1 }], ['bier mourner-1 mourner-2 rich', 11.05, 0, { up: 0 }],
  ] },
  // «Father Abraham, have mercy on me. Send Lazarus to dip the tip of his finger in water.» «Between us and you there is a great chasm.»
  { verse: '42.16.24', lasts: 15, cues: [
    ['homes street port bier mourner-1 mourner-2 rich', 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 1, night: 0 }], ['sky', 0, 1, 'red'], ['chasm', 0.3, 0.6, { up: 1 }], ['embers embers-2', 0.8, 0.4, { up: 1 }], ['shine', 0.6, 0, { up: 1, dx: -110, y: -170, z: 0.33, size: 0.5 }], ['abraham', 0.8, 0.4, { up: 1 }], ['lazarus', 0.8, 0, { dx: -76, y: -86, z: 0.3, pose: 'rests', face: -1, size: 1 }], ['lazarus', 0.9, 0.4, { up: 1 }], ['rich', 1.2, 0, { dx: 92, x: 0, y: -84, z: 0.3, pose: 'sad', face: -1 }], ['rich', 1.3, 0.4, { up: 1 }], ['rich', 3, 0, { pose: 'asks' }], ...says('water', 3.6, 3, 1), ['rich', 5, 0, { pose: 'begs' }], ['abraham', 6.8, 0, { pose: 'speaks' }], ['lazarus', 8, 0, { pose: 'stands', face: 1 }], ['world', 8, 0, { at: 'chasm', up: -20 }], ['world', 8.2, 2, { zoom: 1.45 }], ['world', 11.6, 1.2, { zoom: 1 }], ['rich', 11, 0, { pose: 'sad' }],
  ] },
  // «I have five brothers. Let him warn them.» «They have Moses and the prophets. Let them listen to them.»
  { verse: '42.16.28', lasts: 13.4, cues: [
    ['rich', 0.2, 0, { pose: 'points' }], ['chasm embers embers-2 abraham lazarus shine rich', 1.4, 0.4, { up: 0 }], ['sky', 1.2, 0.8, 'night'], [HALL, 1.7, 0.5, { up: 1 }], [SONS.join(' '), 2, 0.3, { up: 1 }, 'pop', 0.1], [SONS.join(' '), 2.8, 0, { pose: 'glad' }, 'smooth', 0.2], ['scroll', 4.6, 0, { up: 1 }], ['scroll', 4.6, 0.6, { show: 1, size: 0.62, y: -76 }, 'pop'], ['shine', 5, 0, { up: 1, dx: 0, y: -80, z: 0.21, size: 0.2, show: 0 }], ['shine', 5, 1.4, { show: 0.9, size: 0.44 }], ['world', 5, 0, { at: 'scroll', up: 20 }], ['world', 5.4, 2.4, { zoom: 1.4 }], ['brother-2 brother-4', 8, 0, { pose: 'sits' }], ['brother-3', 8.6, 0, { pose: 'sits' }], ['brother-1 brother-5', 9.4, 0, { pose: 'sits' }], ['world', 10, 1.6, { zoom: 1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('lamps/flames').y += 0.6 * swing(time, 11); of('shine').size *= 1 + 0.04 * swing(time, 2.2);
  if (beat === CARRIED && since > 1) ANGELS.forEach((name, i) => { of(name).y += 3 * swing(time, 2.4, i); });
  if (beat === CARRIED && since > 7.4) for (const name of ['bier', 'mourner-1', 'mourner-2', 'rich']) of(name).y -= 2 * Math.abs(swing(time, 5));
  if (beat === THIRST) { of('embers').size *= 1 + 0.08 * swing(time, 7); of('embers-2').size *= 1 + 0.08 * swing(time, 6, 2); }
  if (beat === FIVE && since > 2.8) SONS.forEach((name, i) => { if (of(name).pose === 'glad') of(name).y -= 6 * Math.abs(swing(time, 5, i)); });
  if (beat === GATE || beat === FEAST) of('lazarus').y += 0.8 * swing(time, 1.6);
}
