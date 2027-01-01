// The new patch and the new wine, Mark 2,18–22 and its two others (docs/claude/vandring.md). Somebody asks why they do not
// fast, and gets three pictures for an answer.
import { comes, each, goes, hops, leaves, lent, row, swing, thump, toss } from '../walk-kit.js';

const [WHY, TAKEN, PATCH, WINE, NEW] = [0, 1, 2, 3, 4];
const DROPS = row('sprut', 6), GUESTS = row('guest', 4);
const LOOKS = ['fisher', 'woman4', 'fisher2', 'man3'], SEAT = [-112, -62, 66, 116];

export const beside = { story: 'lignelsen-om-ny-vin-og-gamle-sekker', verse: '41.2.22 40.9.17 42.5.37', sky: 'evening', land: 'city' };

export const cast = {
  arcade: { is: 'water-wine/arcade', behind: true, over: -6, sharp: 0.7, travels: 60 }, garland: { is: 'water-wine/garland', over: 1, lit: true }, lamps: { is: 'great-banquet/lamps', lit: 'flames', over: 1 }, table: { is: 'great-banquet/table', over: 6, sharp: 1.1 }, groom: { is: { sits: 'groom.sit', glad: 'groom.sitraise', walks: 'groom.walk', stands: 'groom.stand' }, over: 5, shadow: 30 }, ...each(GUESTS, (i) => ({ is: { sits: `${LOOKS[i]}.sit`, glad: `${LOOKS[i]}.sitraise`, sad: `${LOOKS[i]}.sitsad` }, over: 5 })), ...each(row('faster', 2), (i) => ({ is: { walks: `${['mourner', 'pharisee2'][i]}.walk`, points: `${['mourner', 'pharisee2'][i]}.point`, stands: `${['mourner', 'pharisee2'][i]}.sad` }, over: 9, shadow: 30 })),
  room: { is: 'annunciation/room', behind: true, sharp: 0.55, travels: 110 }, kappe: { over: 7, sharp: 1.2 }, woman: { is: { stands: 'woman2.stand', sews: 'woman2.reach', shocked: 'woman2.weep', glad: 'woman2.raise' }, over: 5, shadow: 30 }, needle: { is: '#needle', over: 12 },
  'sekk-gammel': { over: 7, sharp: 1.2 }, 'sekk-ny': { over: 7, sharp: 1.2 }, vinflekk: { over: 5 }, ...each(DROPS, (i) => (i ? { like: 'sprut-1', over: 12 } : { over: 12 })), man: { is: { pours: 'man8.give+jar', stands: 'man8.stand', shocked: 'man8.sad', glad: 'man8.raise' }, over: 6, shadow: 30 }, stream: { is: 'leaven/pour', over: 8 },
};
delete cast.stream;

export const first = {
  arcade: { z: 0.62 }, garland: { y: -206, z: 0.62 }, lamps: { y: -236, z: 0.5, size: 0.9 }, table: { z: 0.22 }, groom: { dx: 0, y: -28, z: 0.34, pose: 'sits' }, ...each(GUESTS, (i) => ({ dx: SEAT[i], y: -28, z: 0.35, face: i > 1 ? -1 : 1 })), ...each(row('faster', 2), (i) => ({ z: [0.12, 0.1][i] })), room: { z: 0.56 }, kappe: { dx: 24, y: -8, z: 0.2, size: 1.15 }, 'kappe/patch': { show: 0, size: 0.4 }, 'kappe/tear': { show: 0, size: 0.4 }, woman: { dx: -78, z: 0.28 }, needle: { dx: 10, y: -110, z: 0.18, size: 0.4, show: 0 },
  'sekk-gammel': { dx: 30, z: 0.2, size: 1.05 }, 'sekk-gammel/crack': { show: 0 }, 'sekk-gammel/burst-l': { show: 0 }, 'sekk-gammel/burst-r': { show: 0 }, 'sekk-ny': { dx: 30, z: 0.2, size: 1.05 }, vinflekk: { dx: 30, z: 0.21, size: 0.2, show: 0 }, ...each(DROPS, () => ({ z: 0.18, size: 1.2 })), man: { dx: -62, z: 0.24 }, world: { far: 0, bare: 1 }, sky: { is: 'evening' },
};

export const beats = [
  // «Why do your disciples not fast?» «Can the wedding guests fast while the bridegroom is with them?»
  { verse: '41.2.19 40.9.15 42.5.34', lasts: 10, cues: [
    ['arcade', 0, 0.5, { up: 1 }], ['table garland lamps', 0.3, 0.4, { up: 1 }], ['groom', 0.5, 0.3, { up: 1 }], [GUESTS.join(' '), 0.6, 0.3, { up: 1 }, 'pop', 0.1], [GUESTS.join(' '), 1.6, 0, { pose: 'glad' }, 'smooth', 0.15], ['groom', 2, 0, { pose: 'glad' }], ...comes('faster-1', 2.4, 1.5, -78, 'stands'), ...comes('faster-2', 2.7, 1.6, -36, 'points'), ['faster-1', 5, 0, { pose: 'points' }], ['groom', 6, 0, { pose: 'sits' }], ['faster-1 faster-2', 7, 0, { pose: 'stands' }], ...leaves('faster-1', 8, 1.5, -1), ...leaves('faster-2', 8.1, 1.6, -1),
  ] },
  // «But the days will come when the bridegroom is taken from them, and then they will fast.»
  { verse: '41.2.20 40.9.15 42.5.35', lasts: 8.4, cues: [
    ['sky', 0, 3, 'deep'], ['groom', 0.8, 0, { pose: 'stands', y: 0, z: 0.38 }], ['groom', 1.8, 0, { pose: 'walks', face: 1 }], ['groom', 1.8, 2.4, { dx: 260, x: 120, z: 0.44 }, 'even'], [GUESTS.join(' '), 1.6, 0, { pose: 'sits' }], [GUESTS.join(' '), 2.4, 0, { face: 1 }], ['world', 2.4, 2.4, { night: 0.45 }], ['lamps/flames', 3, 1.4, { size: 0.3, show: 0.2 }], ['table/food', 3.6, 0.8, { show: 0 }], [GUESTS.join(' '), 4.4, 0, { pose: 'sad' }, 'smooth', 0.2], ['groom', 4.3, 0, { up: 0 }],
  ] },
  // «No one sews a patch of new cloth on an old cloak.»
  { verse: '41.2.21 40.9.16 42.5.36', lasts: 11, cues: [
    [`arcade table garland lamps ${GUESTS.join(' ')}`, 0, 0.4, { up: 0 }], ['world', 0, 0.6, { night: 0 }], ['sky', 0, 0.6, 'day'], ['room', 0.3, 0.4, { up: 1 }], ['kappe', 0.6, 0.4, { up: 1 }], ['woman', 0.8, 0.4, { up: 1 }, 'pop'], ['kappe/patch', 2, 0, { show: 1 }], ['kappe/patch', 2, 0.5, { size: 1 }, 'pop'], ['woman', 2, 0, { pose: 'sews' }], ['woman', 2, 0.5, { dx: -56 }], ['needle', 2.6, 0, { up: 1 }], ['needle', 2.6, 0.2, { show: 1 }], ...[2.8, 3.3, 3.8, 4.3].flatMap((at, i) => [['needle', at, 0.25, { dx: [-6, 44, 48, -4][i], y: [-76, -80, -30, -28][i] }]]), ['needle', 4.8, 0.2, { show: 0 }], ['woman', 4.9, 0, { pose: 'glad' }], ['kappe/patch', 6.4, 0.9, { size: 0.84 }], ['kappe', 6.6, 0.1, { turn: 1.5 }], ['kappe', 6.7, 0.3, { turn: 0 }], ['kappe/tear', 7.2, 0, { show: 1 }], ['kappe/tear', 7.2, 0.5, { size: 1.12 }, 'pop'], ...thump(7.3, 4), ['kappe/patch', 7.3, 0.6, { turn: 16, y: 8 }, 'fall'], ['woman', 7.7, 0, { pose: 'shocked' }],
  ] },
  // «And no one pours new wine into old wineskins. If he does, the wine will burst the skins.»
  { verse: '41.2.22 40.9.17 42.5.37', lasts: 11.4, cues: [
    ['kappe woman', 0, 0.4, { up: 0 }], ['sekk-gammel', 0.4, 0.4, { up: 1 }], ['man', 0.5, 0.4, { up: 1 }, 'pop'], ['man', 1.2, 0, { pose: 'pours' }], ['man', 1.2, 0.6, { dx: -26, y: 0 }], ['man', 1.8, 0.4, { turn: 7 }], ['sekk-gammel', 2, 2, { wide: 1.14 }], ['man', 4, 0, { pose: 'stands' }], ['man', 4, 0.5, { turn: 0, dx: -64 }], ...[4.6, 5.3, 5.9, 6.3].flatMap((at, i) => [['sekk-gammel', at, 0.16, { size: 1.12 + i * 0.03 }, 'out'], ['sekk-gammel', at + 0.16, 0.24, { size: 1.05 + i * 0.03 }]]), ['sekk-gammel/crack', 5.3, 0.3, { show: 1 }], ['man', 5.6, 0, { face: 1 }],
    ['sekk-gammel/all sekk-gammel/crack', 6.8, 0.06, { show: 0 }], ['sekk-gammel/burst-l sekk-gammel/burst-r', 6.8, 0, { show: 1 }], ['sekk-gammel/burst-l', 6.8, 0.5, { x: -30, turn: -58, y: 24 }, 'out'], ['sekk-gammel/burst-r', 6.8, 0.5, { x: 32, turn: 62, y: 24 }, 'out'], ...thump(6.8, 8), ...DROPS.flatMap((name, i) => [...toss(name, 6.82, [30, -50], [30 + [-90, -56, -24, 24, 58, 92][i], 2], 0.7, 60 + (i % 3) * 24), [name, 7.6, 0.3, { show: 0 }]]), ['vinflekk', 7, 0, { up: 1 }], ['vinflekk', 7, 1.2, { show: 1, size: 1.1 }, 'out'], ['man', 7.1, 0, { pose: 'shocked' }],
  ] },
  // «No, new wine is for new wineskins.»
  { verse: '41.2.22 40.9.17 42.5.38', lasts: 7.6, cues: [
    ['sekk-gammel vinflekk', 0, 0.4, { show: 0 }], ['man', 0.3, 0, { pose: 'stands' }], ['sekk-ny', 0.5, 0.5, { up: 1 }], ['man', 1.2, 0, { pose: 'pours' }], ['man', 1.2, 0.5, { dx: -26 }], ['man', 1.7, 0.4, { turn: 7 }], ['sekk-ny', 1.9, 1.6, { wide: 1.16, size: 1.12 }], ['man', 3.6, 0, { pose: 'stands' }], ['man', 3.6, 0.4, { turn: 0, dx: -58 }], ['sekk-ny', 4.2, 0.2, { size: 1.18 }, 'out'], ['sekk-ny', 4.4, 0.4, { size: 1.12 }], ['man', 4.8, 0, { pose: 'glad' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('lamps/flames').y += 0.6 * swing(time, 11); of('garland').y += 1.2 * swing(time, 1.1);
  if (beat === WHY && since > 1.6) hops(of, GUESTS, time, 6);
  if (beat === TAKEN && since > 4.4) GUESTS.forEach((name, i) => { of(name).y += 0.8 * swing(time, 1.6, i); });
  if (beat === PATCH && since > 2.6 && since < 4.8) of('woman').turn = 2 * swing(time, 12);
  if (beat === NEW && since > 4.8) of('man').y -= 10 * Math.abs(swing(time, 5.4));
  if (beat === WINE && since > 4.4 && since < 6.8) of('sekk-gammel').turn = 1.4 * swing(time, 16);
}
