// The man who was let down through the roof, Mark 2,1–12 and its two others (docs/claude/vandring.md). The mat is carried
// in by four, and carried out by him. The four do not go home before they have seen it.
import { acts, each, hops, row, says, swing, thump, lent, limbs, toss } from '../walk-kit.js';

const [FULL, CARRIED, ROOF, SINS, RISES, HOME] = [0, 1, 2, 3, 4, 5];
const FOUR = row('friend', 4), FOLK = row('folk', 5), BITS = row('bit', 7), ROPES = row('rope', 2), OUT = row('out', 3);
const WHO = ['man4', 'fisher', 'man7', 'young3'];
/** The roof they stand on, as high as it is at .3. */
const TOP = -218;

export const beside = { story: 'den-lamme-senkes-gjennom-taket', verse: '41.2.4 40.9.2 42.5.19', sky: 'day', land: 'city' };

export const cast = {
  town: { is: 'resurrection/town', behind: true, sharp: 0.42 }, hus: { behind: true, over: 2, sharp: 1.1 }, jesus: acts('jesus', 'speaks stands points looks=backraise blesses', { over: 6, lit: true }), ...each(FOLK, (i) => acts(['old', 'woman2', 'man5', 'woman5', 'man9'][i], 'sits stands turns lifts wonders', { over: 5 })), ...each(row('scribe', 2), (i) => acts(['scribe', 'pharisee2'][i], 'sits lifts tells', { over: 5 })), ...each(OUT, (i) => acts(['man3', 'woman4', 'old2'][i], 'turns stands wonders cheers', { over: 6 })),
  ...each(FOUR, (i) => acts(WHO[i], 'walks holds=hold bends points stands cheers', { over: 8 })), mat: { over: 9 }, lame: acts('man2', 'lies sits stands cheers walks', { over: 10, shadow: 0 }), ...each(ROPES, (i) => (i ? { like: 'rope-1', over: 11 } : { over: 11 })), ...each(BITS, (i) => (i ? { like: 'bit-1', over: 12 } : { over: 12 })), rolled: { is: 'sunset-healings/heap', over: 11 }, lamb: { thinks: 'altarbronze@80,110*1.3', tail: 'left', over: 30 }, ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 1, sharp: 0.5 }),
};

export const first = {
  town: { dx: -60, z: 1.3 }, hus: { dx: 0, z: 0.34, size: 1.08 }, 'hus/sun': { show: 0 }, jesus: { dx: -44, z: 0.31, pose: 'speaks' }, ...each(FOLK, (i) => ({ dx: [-142, -104, 54, 92, 128][i], z: [0.32, 0.3, 0.33, 0.31, 0.32][i], face: i > 1 ? -1 : 1, pose: 'sits' })), ...each(row('scribe', 2), (i) => ({ dx: [14, 150][i], z: [0.33, 0.325][i], face: -1 })), ...each(OUT, (i) => ({ dx: [-196, -176, 196][i], z: [0.2, 0.26, 0.22][i], pose: 'turns' })),
  ...each(FOUR, () => ({ z: 0.18 })), mat: { z: 0.17 }, lame: { z: 0.165, pose: 'lies' }, ...each(ROPES, () => ({ z: 0.29, size: 0.3 })), ...each(BITS, () => ({ z: 0.28, size: 0.9 })), rolled: { z: 0.2 }, ...each(limbs('rolled/h', 6), () => ({ show: 0 })), 'rolled/h2': { show: 1 }, lamb: { dx: 14, y: -96, z: 0.3, size: 0.1 }, ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, world: { far: 0 }, sky: { is: 'day' },
};

/** The five go together: the mat between them, and he on it. */
const party = (at, over, dx, y = 0, how = 'even') => [[FOUR[0], at, over, { dx: dx - 78, y }, how], [FOUR[1], at, over, { dx: dx - 52, y }, how], [FOUR[2], at, over, { dx: dx + 52, y }, how], [FOUR[3], at, over, { dx: dx + 78, y }, how], ['mat', at, over, { dx, y: y - 52 }, how], ['lame', at, over, { dx, y: y - 58 }, how]];
const ALL = `${FOUR.join(' ')} mat lame`;

export const beats = [
  // «So many had gathered that there was no longer room, not even at the door.»
  { verse: '41.2.2 40.9.2 42.5.17', lasts: 7, cues: [
    ['town', 0, 0.5, { up: 1 }], ['hus', 0.2, 0.5, { up: 1 }], ['jesus', 0.6, 0.4, { up: 1 }], [`${FOLK.join(' ')} scribe-1 scribe-2`, 0.7, 0.4, { up: 1 }, 'pop', 0.08], [OUT.join(' '), 1.6, 0.4, { up: 1 }, 'pop', 0.15], ['jesus', 3, 0, { pose: 'blesses' }], ['jesus', 5, 0, { pose: 'speaks' }], ['folk-2 folk-4', 4, 0, { pose: 'wonders' }],
  ] },
  // «Some came to him with a lame man, carried by four. But they could not get him in because of the crowd.»
  { verse: '41.2.3-4 40.9.2 42.5.18', lasts: 10.6, cues: [
    ...party(0, 0, -330), [ALL, 0.2, 0, { up: 1 }], [FOUR.join(' '), 0.2, 0, { pose: 'walks' }], ...party(0.3, 2.3, -92), [FOUR.join(' '), 2.6, 0, { pose: 'holds' }], ['friend-4', 3.2, 0, { pose: 'points' }], ['out-1', 3.6, 0.5, { dx: -184 }], ['out-2', 3.8, 0.5, { dx: -160 }], ['friend-4', 4.6, 0, { pose: 'holds' }], ['friend-3', 5, 0, { pose: 'points', turn: -6 }], ['friend-3', 6.2, 0, { pose: 'holds', turn: 0 }], [FOUR.join(' '), 6.4, 0, { pose: 'walks', face: 1 }], ...party(6.4, 1.2, 250), [ALL, 7.6, 0, { z: 0.29 }], [FOUR.join(' '), 7.6, 0, { face: -1 }], ...party(7.7, 1.5, 128, TOP), ...party(9.2, 0.9, 62, TOP), [FOUR.join(' '), 10.1, 0, { pose: 'holds' }],
  ] },
  // «So they opened the roof above him, and through the hole they let down the mat he was lying on.»
  { verse: '41.2.4 40.9.2 42.5.19', lasts: 15, cues: [
    ['mat lame', 0.2, 0.5, { y: TOP - 2, dx: 92 }], ['friend-1', 0.3, 0.6, { dx: -66 }], ['friend-2', 0.3, 0.6, { dx: -34 }], ['friend-3', 0.3, 0.6, { dx: 42 }], ['friend-4', 0.3, 0.6, { dx: 72 }], [FOUR.join(' '), 1, 0, { pose: 'bends' }], ['friend-1 friend-2', 1, 0, { face: 1 }],
    ...[1, 2, 3, 4].flatMap((n, i) => [[`hus/r${n}`, 1.9 + i * 0.75, 0.2, { y: -12, turn: i % 2 ? 10 : -10 }], [`hus/r${n}`, 2.1 + i * 0.75, 0.2, { show: 0 }], ...thump(1.9 + i * 0.75, 3), ...[0, 1].flatMap((k) => (BITS[i * 2 + k] ? [...toss(BITS[i * 2 + k], 2 + i * 0.75, [-40 + i * 26 + k * 12, -190], [-46 + i * 26 + k * 30, -2], 0.8, 14), [BITS[i * 2 + k], 4.6 + i * 0.5, 0.4, { show: 0 }]] : []))]), ['hus/sun', 2.4, 2.6, { show: 1 }],
    ['jesus', 2.6, 0, { pose: 'stands' }], ['folk-3 scribe-1', 2.8, 0, { pose: 'lifts' }], ['folk-3 scribe-1', 2.8, 0.7, { dx: 84 }], ['folk-4 folk-2 folk-5', 3.2, 0, { pose: 'wonders' }], ['scribe-1', 4.2, 0, { pose: 'tells' }], ['jesus', 4.4, 0, { pose: 'looks' }], ['folk-4', 4, 0.6, { dx: 112 }],
    ['mat lame', 5.6, 0.6, { dx: 0, y: TOP - 22 }], ['friend-1 friend-4', 5.6, 0, { pose: 'holds' }], ['friend-2 friend-3', 5.8, 0, { pose: 'holds' }], [ROPES.join(' '), 6.1, 0, { up: 1, y: TOP - 54 }], ['rope-1', 6.1, 0, { dx: -48 }], ['rope-2', 6.1, 0, { dx: 48 }], [ROPES.join(' '), 6.2, 0.3, { size: 0.42 }], ...[0, 1, 2, 3].flatMap((k) => [['mat', 6.8 + k * 1.2, 0.95, { y: TOP - 22 + (k + 1) * 58 }], ['lame', 6.8 + k * 1.2, 0.95, { y: TOP - 28 + (k + 1) * 58 }], [ROPES.join(' '), 6.8 + k * 1.2, 0.95, { size: 0.42 + (k + 1) * 0.58 }]]), ['jesus', 9, 0, { pose: 'stands', face: 1 }], ['jesus', 9, 0.8, { dx: -84 }], ['friend-1 friend-4', 11.8, 0, { pose: 'bends' }], [ROPES.join(' '), 12.4, 0.4, { show: 0 }],
  ] },
  // «When Jesus saw their faith, he said: Son, your sins are forgiven.»
  { verse: '41.2.5-7 40.9.2-3 42.5.20-21', lasts: 10, cues: [
    ['jesus', 0.4, 0, { pose: 'looks' }], ['friend-2 friend-3', 0.9, 0, { pose: 'points' }], ['jesus', 2.2, 0, { pose: 'blesses' }], ['hus/sun', 2.4, 0.8, { wide: 1.5 }], ['lame', 3.4, 0, { pose: 'sits' }], ['lame', 3.4, 0.3, { y: 2 }], ['hus/sun', 3.6, 1, { wide: 1 }], ['scribe-1 scribe-2', 4.6, 0, { pose: 'tells' }], ['scribe-2', 4.6, 0, { face: -1 }], ['scribe-1', 4.6, 0, { face: 1 }], ['lamb', 0, 0, { dx: 84 }], ...says('lamb', 5, 3.4, 1), ['jesus', 7.4, 0, { pose: 'stands' }],
  ] },
  // «Get up, take your mat and go home!»
  { verse: '41.2.9-12 40.9.6-7 42.5.24-25', lasts: 10.4, cues: [
    ['jesus', 0.5, 0, { pose: 'points' }], ['lame', 1.6, 0, { pose: 'stands' }], ['lame', 1.6, 0.4, { y: 0 }, 'pop'], [FOUR.join(' '), 2, 0, { pose: 'cheers' }], [FOLK.join(' '), 2.2, 0, { pose: 'wonders' }, 'smooth', 0.1], ['scribe-1 scribe-2', 2.2, 0, { pose: 'lifts' }], ['mat', 3.2, 0.4, { wide: 0.3, show: 0 }], ['rolled', 3.4, 0, { up: 1, dx: 4, y: -106, z: 0.15, size: 0.86 }], ['lame', 3.5, 0, { pose: 'walks', face: -1 }], ['folk-1', 4, 0.7, { dx: -128, z: 0.36 }], ['folk-2', 4, 0.7, { dx: -92, z: 0.37 }], [OUT.join(' '), 4.2, 0, { pose: 'wonders' }], ['out-1', 4.2, 0.7, { dx: -226 }], ['out-2', 4.2, 0.7, { dx: -214, z: 0.3 }], ['lame', 4.6, 0, { z: 0.14 }], ['lame rolled', 4.8, 3.6, { dx: -250, x: -30 }, 'even'], ['jesus', 4.8, 0, { pose: 'stands', face: -1 }], [OUT.slice(0, 2).join(' '), 7, 0, { pose: 'cheers' }],
  ] },
  // «All were amazed and praised God: We have never seen anything like this!»
  { verse: '41.2.12 40.9.8 42.5.26', lasts: 7, cues: [
    [`town hus jesus scribe-1 scribe-2 ${FOLK.join(' ')} ${OUT.join(' ')} ${ALL} rolled`, 0, 0.4, { up: 0 }], ['ridge groves track', 0.3, 0.5, { up: 1 }], ['sky', 0, 1, 'gold'], ...FOUR.map((name, i) => [name, 0.3, 0, { dx: [-250, -290, -330, -210][i], x: -60, y: 0, z: [0.34, 0.22, 0.36, 0.2][i], pose: 'cheers', face: 1 }]), ['lame', 0.3, 0, { dx: -240, x: -60, y: 0, z: 0.27, pose: 'walks', face: 1 }], ['rolled', 0.3, 0, { dx: -236, x: -60, y: -106, z: 0.26 }], [`${FOUR.join(' ')} lame rolled`, 0.5, 0, { up: 1 }], ...[...FOUR, 'lame', 'rolled'].map((name, i) => [name, 0.5, 4.6, { dx: [-58, 62, 96, -100, 8, 12][i], x: 0 }, 'even']),
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === ROOF && since > 6.2) { const s = 2 * swing(time, 2); of('mat').turn += s * 0.5; of('lame').turn += s * 0.5; }
  if (beat === ROOF && since > 1.6 && since < 5.4) FOUR.forEach((name, i) => { of(name).y -= 5 * Math.abs(swing(time, 8, i)); });
  if (beat === CARRIED && (since < 2.6 || since > 6.4)) for (const name of ['mat', 'lame']) of(name).y -= 2 * Math.abs(swing(time, 9));
  if (beat === RISES && since > 2) hops(of, FOUR, time, 10);
  if (beat === HOME) { hops(of, FOUR, time, 13); const up = 3 * Math.abs(swing(time, 9)); of('rolled').y -= up; }
  if (beat === RISES && since > 4.8) of('rolled').y -= 3 * Math.abs(swing(time, 9));
}
