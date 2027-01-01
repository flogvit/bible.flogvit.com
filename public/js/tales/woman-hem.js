// The woman who touched his cloak, Mark 5,25–34 and its two others (docs/claude/vandring.md). A thread of light goes from
// the hem to her hand, and holds while everyone else is pushing. He follows it back to her.
import { acts, each, lent, row, swing } from '../walk-kit.js';

const [YEARS, CROWD, TOUCH, WHO, DAUGHTER] = [0, 1, 2, 3, 4];
const FOLK = row('folk', 7), COINS = row('coin', 3), DOCTORS = row('doctor', 3);

export const beside = { story: 'kvinnen-med-blodningene', verse: '41.5.34 40.9.22 42.8.48', sky: 'day', land: 'city' };

export const cast = {
  ...lent('resurrection', ['street', 'town'], { behind: true, over: 0, sharp: 0.55 }), ill: acts('woman5:grey/wool', 'walks slumps stands gives kneels=tend begs', { over: 8, lit: true }), well: acts('woman5:rose/linen', 'stands wonders falls cheers walks', { over: 8, lit: true }), purse: { over: 11, lit: true }, ...each(COINS, (i) => (i ? { like: 'coin-1', over: 12 } : { is: 'lost-coin/coin', over: 12, lit: true })), ...each(DOCTORS, (i) => acts(['old3', 'merchant2', 'scribe2'][i], 'reaches waits', { over: 5 })),
  jesus: acts('jesus', 'walks stands turns speaks reaches blesses', { over: 7, lit: true }), peter: acts('peter', 'walks stands points', { over: 9 }), ...each(FOLK, (i) => acts(['man4', 'woman2', 'man9', 'old', 'merchant', 'woman4', 'fisher2'][i], 'walks stands shields=guard', { over: i < 3 ? 5 : 9 })), thread: { over: 10, lit: true, sharp: 1.3 }, shine: { is: 'jesus-birth/glow', over: 6, lit: true, sharp: 0.5 },
};

export const first = {
  street: { dx: 20, z: 0.8 }, town: { dx: -60, z: 1.3 }, ill: { dx: -150, z: 0.28, pose: 'walks' }, purse: { dx: -120, y: -52, z: 0.26, size: 1.3 }, ...each(COINS, () => ({ z: 0.25, size: 0.34, show: 0 })), ...each(DOCTORS, (i) => ({ dx: [-60, 40, 132][i], z: 0.5, pose: 'waits', face: -1 })), jesus: { dx: -250, x: -60, z: 0.34, pose: 'walks' }, peter: { dx: -250, x: -60, z: 0.44 }, ...each(FOLK, () => ({ dx: -250, x: -60 })), well: { dx: -52, z: 0.24, show: 0, pose: 'stands' }, thread: { dx: 0, y: -26, z: 0.23, size: 0.5, show: 0 }, shine: { dx: -52, y: -60, z: 0.26, size: 0.1, show: 0 }, world: { far: 0 }, sky: { is: 'day' },
};

/** At one more door, where she pays and is not helped. The year goes. */
const pays = (n, at) => [[`doctor-${n + 1}`, at, 0, { pose: 'reaches' }], ['ill', at, 0, { pose: 'gives' }], [COINS[n], at + 0.2, 0, { up: 1, show: 1, dx: [-96, 2, 94][n], y: -60 }], [COINS[n], at + 0.2, 0.5, { dx: [-76, 24, 116][n], y: -84 }, 'out'], [COINS[n], at + 0.7, 0.2, { show: 0 }], ['purse', at + 0.3, 0.4, { size: [1, 0.72, 0.5][n] }], [`doctor-${n + 1}`, at + 1.1, 0, { pose: 'waits' }], ['ill', at + 1.1, 0, { pose: n === 2 ? 'slumps' : 'walks' }]];
/** Where each of them is beside him. */
const BY = [[-46, 0.42], [34, 0.46], [66, 0.38], [-88, 0.3], [52, 0.26], [104, 0.3], [-112, 0.44]];
const press = (at, over, by) => [...FOLK.map((name, i) => [name, at, over, { dx: BY[i][0] + by, x: 0 }, 'even']), ['jesus', at, over, { dx: by, x: 0 }, 'even'], ['peter', at, over, { dx: 24 + by, x: 0 }, 'even']];
const ALL = `${FOLK.join(' ')} jesus peter`;

export const beats = [
  // «She had bled for twelve years, and had spent all she owned on doctors.»
  { verse: '41.5.25-26 40.9.20 42.8.43', lasts: 11.4, cues: [
    ['town street', 0, 0.5, { up: 1 }], [DOCTORS.join(' '), 0.4, 0.4, { up: 1 }, 'pop', 0.15], ['ill purse', 0.9, 0.4, { up: 1 }], ['ill', 1.4, 0.8, { dx: -108 }, 'even'], ...pays(0, 2.2), ['ill', 3.4, 1, { dx: -10 }, 'even'], ...pays(1, 4.6), ['ill', 5.8, 1, { dx: 82 }, 'even'], ...pays(2, 7), ...[3.4, 5.8].flatMap((at) => [['sky', at, 0.5, 'dusk'], ['world', at, 0.4, { night: 0.32 }], ['sky', at + 0.7, 0.5, 'day'], ['world', at + 0.7, 0.5, { night: 0 }]]), ['purse', 8.6, 0.3, { show: 0 }], ['sky', 8.4, 2, 'fog'],
  ] },
  // «If I can only touch his clothes, I shall be well.»
  { verse: '41.5.27-28 40.9.21 42.8.44', lasts: 11, cues: [
    [DOCTORS.join(' '), 0, 0.4, { up: 0 }], ['sky', 0, 1.4, 'day'], ['ill', 0, 0, { face: -1 }], ['ill', 0.4, 0, { pose: 'stands' }], [ALL, 0.6, 0, { up: 1, pose: 'walks' }], ...FOLK.map((name, i) => [name, 0, 0, { z: BY[i][1] }]), ...press(0.6, 4, -20), ['ill', 2.4, 0, { pose: 'walks' }], ['ill', 2.4, 1.2, { dx: 150, z: 0.2 }, 'even'], ['ill', 4.4, 0, { pose: 'kneels', dx: 34 }], ...press(4.6, 5.6, 30), [ALL, 4.6, 0, { pose: 'walks' }], ['ill', 3.6, 0, { show: 0 }], ['ill', 4.5, 0.4, { show: 1, dx: -96 }], ['ill', 5, 4.4, { dx: -44, z: 0.24 }, 'smooth'], ['ill', 4.5, 0, { face: 1 }], ['world', 0, 0, { at: 'ill', up: 40 }], ['world', 5.2, 3, { zoom: 1.7 }], ['ill', 9.4, 0, { pose: 'begs' }],
  ] },
  // «At once the bleeding stopped, and she felt in her body that she was healed.»
  { verse: '41.5.29 40.9.22 42.8.44', lasts: 7.2, cues: [
    ['thread', 0.2, 0, { up: 1, dx: -22, y: -40 }], ['thread', 0.3, 0.9, { show: 1, size: 0.8 }], ['shine', 0.9, 0, { up: 1, dx: -40 }], ['shine', 1, 1.8, { show: 1, size: 0.5 }], ['well', 1.6, 0, { up: 1, dx: -44 }], ['well', 1.8, 1.2, { show: 1 }], ['ill', 2.2, 1, { show: 0 }], ...press(0, 1.6, 44), [ALL, 1.6, 0, { pose: 'stands' }], ['world', 3.4, 1.8, { zoom: 1.15 }], ['well', 4.2, 0, { pose: 'wonders' }], ['thread', 1.6, 2.6, { size: 1.05 }], ['shine', 4.6, 1.4, { show: 0 }],
  ] },
  // «Who touched my clothes?»
  { verse: '41.5.30-32 40.9.22 42.8.45-46', lasts: 9.8, cues: [
    ['jesus', 0.5, 0, { pose: 'stands', face: -1 }], ['world', 0.6, 1, { zoom: 1 }], ['jesus', 1.6, 0, { pose: 'speaks' }], ['peter', 2.6, 0, { pose: 'points', face: -1 }], ['peter', 3.6, 0, { face: 1 }], ['peter', 4.8, 0, { pose: 'stands' }], ['well', 1, 0, { pose: 'walks', face: -1 }], ['well', 1, 1.2, { dx: -104, z: 0.34 }, 'even'], ['well', 2.2, 0, { pose: 'stands', face: 1 }], ['thread', 1, 1.2, { size: 1.6, dx: -4 }], [FOLK.join(' '), 4.4, 0, { pose: 'shields' }, 'smooth', 0.15], ...FOLK.map((name, i) => [name, 5.2, 1.4, { dx: [-140, 120, 150, -168, 128, 172, -190][i] }]), ['thread', 6, 0.5, { show: 0.5 }], ['thread', 6.5, 0.5, { show: 1 }], ['world', 6.4, 2, { night: 0.2 }],
  ] },
  // «Daughter, your faith has saved you. Go in peace.»
  { verse: '41.5.33-34 40.9.22 42.8.47-48', lasts: 10.6, cues: [
    ['well', 0.4, 0, { pose: 'walks' }], ['well', 0.4, 1, { dx: -46, z: 0.28 }, 'even'], ['thread', 0.4, 1, { size: 0.9, dx: 6 }], ['well', 1.4, 0, { pose: 'falls' }], ['jesus', 2.6, 0, { pose: 'reaches' }], ['jesus', 2.6, 0.8, { dx: 10, z: 0.3 }], ['shine', 3, 0, { up: 1, dx: -30, size: 0.2 }], ['shine', 3, 1.6, { show: 1, size: 0.7 }], ['thread', 3.4, 1.4, { show: 0 }], ['well', 4.6, 0, { pose: 'stands' }], ['world', 4, 2, { night: 0 }], ['jesus', 5, 0, { pose: 'blesses' }], ['well', 6, 0, { pose: 'wonders' }], ['well', 7.4, 0, { pose: 'cheers', face: -1 }], ['shine', 7.4, 1.6, { show: 0 }], ['sky', 5, 3, 'gold'], [FOLK.join(' '), 5.6, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('thread').turn += 1.4 * swing(time, 2.4); of('shine').size *= 1 + 0.04 * swing(time, 2.6);
  if (beat === DAUGHTER && since > 7.4) of('well').y -= 8 * Math.abs(swing(time, 5.2));
  if (beat === CROWD && since > 4.6) FOLK.forEach((name, i) => { of(name).dx += 5 * swing(time, 2.2, i * 1.7); });
}
