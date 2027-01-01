// The talents, Matthew 25,14–30 (docs/claude/vandring.md). A talent is as much gold as a man can carry. Two of them put
// theirs to work, and one puts his where it can do nothing.
import { comes, each, goes, hops, leaves, lent, row, swing, toss } from '../walk-kit.js';

const [GIVEN, WORK, HID, BACK, DUG, DARK] = [0, 1, 2, 3, 4, 5];
const [FIVE, TWO] = [row('five', 10), row('two', 4)];
const HEAP = [[-22, 0], [0, 0], [22, 0], [-11, -24], [11, -24], [-34, 0], [34, 0], [-22, -24], [22, -24], [0, -48]];
/** Where his heap lies, as it grows. */
const at5 = (i, x = -98) => ({ dx: x + HEAP[i][0], y: HEAP[i][1] }), at2 = (i, x = 0) => ({ dx: x + [-12, 12, 0, 30][i], y: [0, 0, -24, 0][i] });
const FIELD = 'ridge groves soil';

export const beside = { story: 'lignelsen-om-talentene', verse: '40.25.15', sky: 'morning', land: 'city' };

export const cast = {
  square: { is: 'pentecost/square', behind: true, over: 0, sharp: 0.6 }, master: { is: { stands: 'rich.stand', gives: 'rich.give', walks: 'rich.walk+staff', blesses: 'rich.bless', glad: 'rich.raise', asks: 'rich.point', sad: 'rich.sad' }, over: 9, shadow: 32 },
  'man-1': { is: { stands: 'servant.stand', walks: 'servant.walk', works: 'servant.talk', shows: 'servant.give', glad: 'servant.raise' }, over: 7, shadow: 30 }, 'man-2': { is: { stands: 'servant2.stand', walks: 'servant2.walk', works: 'servant2.give', shows: 'servant2.give', glad: 'servant2.raise' }, over: 7, shadow: 30 }, 'man-3': { is: { stands: 'slave2.stand', walks: 'slave2.walk', looks: 'slave2.back', digs: 'slave2.strike+hoe', bends: 'slave2.kneelgive', shows: 'slave2.give', sad: 'slave2.sad', fears: 'slave2.cross' }, over: 9, shadow: 30 },
  ...each(FIVE, (i) => (i ? { like: 'five-1', over: 11 } : { is: 'talents/bag-1', over: 11 })), ...each(TWO, () => ({ like: 'five-1', over: 11 })), one: { like: 'five-1', over: 12 }, dirty: { over: 12 }, scales: { is: 'scales@80,110*1.1', over: 6 }, 'buyer-1': { is: { stands: 'merchant.give', goes: 'merchant.walk' }, over: 6, shadow: 30 }, 'buyer-2': { is: { stands: 'egyptian.give', goes: 'egyptian.walk' }, over: 6, shadow: 30 },
  ...lent('prodigal-son', ['ridge', 'groves'], { behind: true, over: 1, sharp: 0.5 }), soil: { is: 'growing-seed/soil', behind: true, over: 3, sharp: 0.6, travels: 100 }, ...lent('treasure', ['hole'], { over: 4 }), ...lent('treasure', ['rim'], { over: 13 }), ...lent('treasure', ['mound'], { over: 14 }), doorway: { is: 'wedding-feast/darkdoor', over: 2 },
};
delete cast['five-1'].is;
cast['bag-1'] = { over: 11 }; for (const name of [...FIVE, ...TWO, 'one']) cast[name] = { like: 'bag-1', over: 11 };

export const first = {
  square: { z: 0.9 }, master: { dx: -4, z: 0.34 }, 'man-1': { dx: -98, z: 0.3 }, 'man-2': { dx: -250, x: -90, z: 0.3 }, 'man-3': { dx: 250, x: 90, z: 0.24, face: -1 }, ...each(FIVE, (i) => ({ dx: -4, y: -84, z: 0.18, size: 0.7 })), ...each(TWO, () => ({ dx: -4, y: -84, z: 0.18, size: 0.7 })), one: { dx: -4, y: -84, z: 0.18, size: 0.7 }, 'bag-1': { show: 0 }, dirty: { z: 0.16, size: 0.8 },
  scales: { dx: -40, z: 0.34 }, 'buyer-1': { dx: -250, x: -90, z: 0.4 }, 'buyer-2': { dx: 250, x: 90, z: 0.4, face: -1 }, ridge: { z: 1.5 }, groves: { z: 1.05 }, soil: { z: 0.16 }, hole: { dx: 46, z: 0.12, show: 0 }, 'hole/glow': { show: 0 }, rim: { dx: 46, z: 0.12, show: 0 }, mound: { dx: 46, z: 0.11, size: 0.1 }, doorway: { dx: 84, z: 0.6, size: 1.1 }, world: { far: 0 }, sky: { is: 'morning' },
};

const bag = (name, when, to, from = [-4, -84]) => toss(name, when, from, [to.dx, to.y], 0.6, 50);
const glow = (name, when) => [[name, when, 0.15, { size: 0.86 }, 'out'], [name, when + 0.15, 0.3, { size: 0.7 }]];

export const beats = [
  // «He gave five talents to one, two to another and one to a third, to each according to his ability.»
  { verse: '40.25.15', lasts: 12, cues: [
    ['square', 0, 0.5, { up: 1 }], ['master', 0.3, 0.4, { up: 1 }, 'pop'], ['man-1', 0.5, 0.4, { up: 1 }, 'pop'], ...comes('man-2', 0.4, 1.3, -48, 'stands'), ['man-2', 0.4, 0, { z: 0.44 }], ...comes('man-3', 0.5, 1.3, 96, 'stands', 1), ['master', 1.9, 0, { pose: 'gives', face: -1 }], ...[0, 1, 2, 3, 4].flatMap((i) => bag(FIVE[i], 2.1 + i * 0.4, at5(i))), ['man-1', 4.2, 0, { pose: 'glad' }], ['man-1', 5, 0, { pose: 'stands' }], ['man-2', 4.4, 0.6, { dx: -6, z: 0.26 }], ['master', 4.3, 0.6, { dx: 46 }], ...[0, 1].flatMap((i) => bag(TWO[i], 5.1 + i * 0.4, at2(i, -2), [40, -84])), ['master', 6.6, 0, { face: 1 }], ...bag('one', 6.9, { dx: 98, y: 0 }, [60, -84]), ['master', 8.2, 0, { pose: 'walks', face: 1 }], ['master', 8.2, 2.8, { dx: 260, x: 130, z: 0.5 }, 'even'], ['master', 11, 0, { up: 0 }],
  ] },
  // «He who had received five went at once and traded with them, and made five more. In the same way he who had two.»
  { verse: '40.25.16', lasts: 11.4, cues: [
    ['man-3', 0.2, 1.4, { dx: 260, x: 130 }, 'even'], ['man-3', 0.2, 0, { pose: 'walks', face: 1 }], ['one', 0.2, 1.4, { dx: 262, x: 130, y: -40 }, 'even'], ['man-3 one', 1.7, 0, { up: 0 }], ['scales', 0.6, 0.4, { up: 1 }, 'pop'], ['man-1', 0.6, 0, { pose: 'works' }], ['man-2', 0.4, 0.8, { dx: 60, z: 0.3 }], [TWO.slice(0, 2).join(' '), 0.4, 0.8, { dx: 74 }], ['two-1', 0.4, 0.8, { dx: 50 }], ['man-2', 1.3, 0, { pose: 'works' }],
    ...[0, 1, 2, 3, 4].flatMap((n) => { const from = n % 2; const buyer = from ? 'buyer-2' : 'buyer-1'; const t = 1.4 + n * 1.5; return [[buyer, t, 0, { up: 1, x: from ? 90 : -90, dx: from ? 250 : -250, face: from ? -1 : 1, pose: 'goes' }], [buyer, t, 0.9, { x: 0, dx: from ? 112 : -132 }, 'even'], [buyer, t + 0.9, 0, { pose: 'stands' }], ...bag(FIVE[5 + n], t + 1, at5(5 + n), [from ? 100 : -130, -90]), ...glow(FIVE[5 + n], t + 1.6), ...(from ? [] : []), [buyer, t + 1.7, 0, { pose: 'goes', face: from ? 1 : -1 }], [buyer, t + 1.7, 0.9, { x: from ? 90 : -90, dx: from ? 250 : -250 }, 'even']]; }),
    ...[2, 3].flatMap((i, n) => [...bag(TWO[i], 4 + n * 3, { dx: [62, 96][n], y: [-24, 0][n] }, [100, -90]), ...glow(TWO[i], 4.6 + n * 3)]), ['man-1', 9.6, 0, { pose: 'glad' }], ['man-2', 9.8, 0, { pose: 'glad' }],
  ] },
  // «But he who had received one went and dug in the ground and hid his master’s money.»
  { verse: '40.25.18', lasts: 10, cues: [
    [`square man-1 man-2 scales buyer-1 buyer-2 ${FIVE.join(' ')} ${TWO.join(' ')}`, 0, 0.4, { up: 0 }], ['sky', 0, 1, 'night'], ['world', 0, 1, { night: 0.45 }], [FIELD, 0.2, 0.5, { up: 1 }], ...comes('man-3', 0.6, 1.2, -18, 'looks'), ['man-3', 0.6, 0, { z: 0.13 }], ['one', 0.6, 0, { up: 1, x: -90, dx: -226, y: -56, z: 0.12 }], ['one', 0.6, 1.2, { x: 0, dx: 4 }, 'even'], ['one', 1.9, 0.3, { dx: 100, y: 4 }, 'fall'], ['man-3', 2.8, 0, { pose: 'digs', face: 1 }], ['hole rim', 3.4, 0, { up: 1 }], ['hole rim', 3.4, 1.4, { show: 1 }], ['man-3', 5.4, 0, { pose: 'bends' }], ['one', 5.7, 0.5, { dx: 46, y: -24 }], ['one', 6.2, 0.4, { y: 16 }, 'fall'], ['one', 6.6, 0.3, { show: 0 }], ['mound', 7, 0, { up: 1 }], ['mound', 7, 0.7, { size: 1.1 }, 'pop'], ['hole rim', 7.4, 0.2, { show: 0 }], ['man-3', 8.2, 0, { pose: 'looks', face: -1 }],
  ] },
  // «After a long time the master came back. ‹Well done, good and faithful servant … Enter into the joy of your master.›»
  { verse: '40.25.21', lasts: 12, cues: [
    [`${FIELD} man-3 mound hole rim one`, 0, 0.4, { up: 0 }], ['sky', 0, 1, 'sunrise'], ['world', 0, 1, { night: 0 }], ['square', 0.2, 0.5, { up: 1 }], ['man-1', 0.3, 0, { dx: -46, z: 0.34, pose: 'stands' }], ['man-2', 0.3, 0, { dx: 74, z: 0.34, pose: 'stands' }], [FIVE.join(' '), 0.3, 0, { size: 0.7 }], ...FIVE.map((name, i) => [name, 0.3, 0, { ...at5(i, -104), up: 1 }]), ...TWO.map((name, i) => [name, 0.3, 0, { ...at2(i, 112), up: 1 }]), ['man-1 man-2', 0.3, 0.4, { up: 1 }], ...comes('master', 0.8, 2, 14, 'stands', 1), ['master', 0.8, 0, { z: 0.22 }], ['master', 3, 0, { face: -1 }], ['man-1', 3, 0, { pose: 'shows' }], ...FIVE.flatMap((name, i) => glow(name, 3.2 + i * 0.12)), ['master', 4.8, 0, { pose: 'glad' }], ['master', 6, 0, { pose: 'blesses' }], ['man-1', 6.4, 0, { pose: 'glad' }],
    ['master', 7.6, 0, { pose: 'stands', face: 1 }], ['man-2', 7.8, 0, { pose: 'shows', face: 1 }], ...TWO.flatMap((name, i) => glow(name, 8 + i * 0.12)), ['master', 9, 0, { pose: 'blesses' }], ['man-2', 9.6, 0, { pose: 'glad' }],
  ] },
  // «Lord, I knew you to be a hard man … I was afraid, and hid your talent in the ground. Here you have what is yours.»
  { verse: '40.25.25', lasts: 12, cues: [
    ['man-1', 0, 0, { pose: 'stands' }], ['man-2', 0, 0, { pose: 'stands' }], [['man-2', ...TWO].join(' '), 0.2, 1, { dx: 250, x: 90 }], ['master', 0.2, 1, { dx: -4, z: 0.24 }], ['master', 0.4, 0, { pose: 'stands' }], ...comes('man-3', 1, 1.6, 82, 'shows', 1), ['man-3', 1, 0, { z: 0.22 }], ['dirty', 1, 0, { up: 1, x: 90, dx: 226, y: -66, z: 0.15 }], ['dirty', 1, 1.6, { x: 0, dx: 52 }, 'even'], ['dirty', 3, 0.15, { turn: -14 }], ['dirty', 3.15, 0.3, { turn: 0 }], ['man-3', 4.4, 0, { pose: 'fears' }], ['dirty', 4.4, 0.35, { y: 0 }, 'fall'], ['master', 5, 0, { pose: 'sad' }], ['master', 7, 0, { pose: 'asks', face: -1 }], ...toss('dirty', 7.4, [52, 0], [-104, -72], 0.9, 90), ['man-3', 7.6, 0, { pose: 'sad' }], ['man-1', 8.6, 0, { pose: 'shows' }],
  ] },
  // «Throw the worthless servant out into the darkness.»
  { verse: '40.25.30', lasts: 7.4, cues: [
    [`${FIVE.join(' ')} man-1 dirty`, 0.2, 0.5, { up: 0 }], ['doorway', 0.2, 0.5, { up: 1 }], ['doorway/leaf-l doorway/leaf-r', 0.8, 0.8, { wide: 0.12 }], ['sky', 0, 2, 'dusk'], ['master', 0.4, 0, { pose: 'asks', face: 1 }], ['master', 0.4, 0.8, { dx: -66 }], ['man-3', 1.4, 0, { pose: 'walks', face: 1 }], ['man-3', 1.4, 1.4, { dx: 84, z: 0.54 }, 'even'], ['man-3', 2.8, 1.8, { size: 0.6, y: -14, show: 0 }, 'even'], ['doorway/leaf-l doorway/leaf-r', 5, 0.35, { wide: 1 }, 'fall'], ['world', 5.35, 0, { shake: 7 }], ['world', 5.36, 0.6, { shake: 0 }, 'ring'], ['master', 5.6, 0, { pose: 'sad' }], ['world', 3, 3, { night: 0.35 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === WORK && since > 1 && since < 9.4) { of('man-1').y += 1.4 * swing(time, 4); of('man-2').y += 1.4 * swing(time, 4, 2); of('scales').turn = 2 * swing(time, 2.4); }
  if (beat === HID && since > 2.8 && since < 5.4) of('man-3').turn = 8 * swing(time, 4.4);
  if (beat === BACK) hops(of, ['man-1', 'man-2', 'master'].filter((name) => of(name).pose === 'glad'), time, 10);
  if (beat === DUG && since > 2.6 && since < 7) of('man-3').turn = 1 * swing(time, 12);
}
