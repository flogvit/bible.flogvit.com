// «I am coming soon», Revelation 22,12–17 (docs/claude/vandring.md). One word goes from house to house in the night. At the
// end of it there is water, and it costs nothing.
import { acts, each, lent, row, swing } from '../walk-kit.js';

const CALLS = row('call', 5), PEOPLE = ['runner', 'widow', 'boy', 'lame', 'merchant'];

export const beside = { story: 'innbydelsen-kom-og-jesu-sluttord', verse: '66.22.16', sky: 'night', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('resurrection', ['street'], { behind: true, over: 0, sharp: 0.55, lit: 'w0 w1 w2l w2r w3l w3r open' }), ...lent('resurrection', ['town'], { behind: true, over: 0, sharp: 0.55 }), morningstar: { is: 'letter-thyatira/morningstar', over: 3, lit: true }, watcher: acts('oldwoman', 'holds=hold+lamp raises=raise looks=up', { over: 7, lit: true }), dove: { is: 'jesus-baptism/dove', over: 10, lit: true }, bride: acts('bride:linen/linen', 'stands=hold calls=raise', { over: 7, lit: true }), ...each(CALLS, (i) => (i ? { like: 'call-1', over: 9, lit: true } : { is: 'joseph-sold/voice', over: 9, lit: true })),
  ...lent('prodigal-son', ['ridge', 'groves'], { behind: true, over: 0, sharp: 0.5 }), river: { is: 'seven-trumpets/stream', behind: true, over: 2, sharp: 0.5 }, lord: acts('jesus', 'blesses stands gives=give+cup', { over: 7, lit: true }), runner: acts('man4', 'walks calls=raise kneels=kneelgive+cup cheers', { over: 8 }), widow: acts('widow', 'walks calls=raise reaches holds=hold+cup', { over: 8 }), boy: acts('child3', 'walks=child calls=childup', { over: 9, shadow: 18 }), lame: acts('young2', 'walks calls=raise kneels=kneelgive+cup', { over: 8 }), merchant: acts('rich', 'walks calls=raise reaches holds=hold+cup', { over: 8 }),
};

const DOORS = { runner: [-120, 0.34], widow: [96, 0.36], boy: [-44, 0.27], lame: [140, 0.3], merchant: [34, 0.42] };
export const first = {
  street: { dx: 20, z: 0.8 }, town: { dx: -60, z: 1.3 }, ...each(['street/open', ...['w0', 'w1', 'w2l', 'w2r', 'w3l', 'w3r'].map((w) => `street/${w}`)], () => ({ show: 0 })), 'street/w1': { show: 1 }, morningstar: { dx: -40, y: -150, z: 1.6, size: 0.3, show: 0 }, watcher: { dx: 20, z: 0.34, pose: 'holds' }, dove: { dx: -240, x: -60, y: -360, z: 0.4, size: 1 }, bride: { dx: -52, z: 0.33, show: 0 }, ...each(CALLS, () => ({ y: -130, z: 0.4, size: 0.3, show: 0 })), ...Object.fromEntries(PEOPLE.map((name) => [name, { dx: DOORS[name][0], z: DOORS[name][1], face: DOORS[name][0] > 0 ? -1 : 1, pose: 'calls' }])),
  ridge: { z: 1.5 }, groves: { z: 1.05 }, river: { z: 0.66, show: 0 }, 'river/bitter': { show: 0 }, lord: { dx: 0, z: 0.44, size: 1.06, show: 0 }, world: { far: 0 }, sky: { is: 'night' },
};
/** The word goes out from somebody. */
const says = (n, t, dx) => [[CALLS[n], t, 0, { up: 1, dx, show: 0.9, size: 0.3 }], [CALLS[n], t, 1.4, { show: 0, size: 2.2 }, 'out']];

export const beats = [
  // «I am coming soon. I am the root and offspring of David, the bright morning star.»
  { verse: '66.22.12-16', lasts: 10, cues: [
    ['town street', 0, 0.5, { up: 1 }], ['watcher', 0.5, 0.4, { up: 1 }], ['morningstar', 2, 0, { up: 1 }], ['morningstar', 2, 4, { y: -470, show: 1, size: 1.2 }, 'smooth'], ['watcher', 4, 0, { pose: 'looks' }], ['sky', 5, 5, 'dawn'], ['watcher', 7.6, 0, { pose: 'raises' }],
  ] },
  // «The Spirit and the bride say: Come! And let the one who hears say: Come!»
  { verse: '66.22.17', lasts: 13, cues: [
    ['dove', 0.3, 0, { up: 1 }], ['dove', 0.4, 2, { dx: -52, x: 0, y: -240 }, 'out'], ['bride', 1, 0, { up: 1 }], ['bride', 1, 0.9, { show: 1 }], ['bride', 2.4, 0, { pose: 'calls' }], ...says(0, 2.6, -52), ['street/w0', 3.6, 0.3, { show: 1 }], ['runner', 4, 0.4, { up: 1 }, 'pop'], ...says(1, 4.4, -120), ['street/w2l', 5.2, 0.3, { show: 1 }], ['widow', 5.6, 0.4, { up: 1 }, 'pop'], ...says(2, 6, 96), ['street/w2r street/open', 6.8, 0.3, { show: 1 }], ['boy', 7.2, 0.4, { up: 1 }, 'pop'], ...says(3, 7.6, -44), ['street/w3l street/w3r', 8.2, 0.3, { show: 1 }], ['lame merchant', 8.6, 0.4, { up: 1 }, 'pop', 0.2], ...says(4, 9.2, 120), ['sky', 8, 4, 'morning'], ['dove', 10.4, 2, { dx: 250, x: 60, y: -420 }, 'fall'],
  ] },
  // «Let the one who is thirsty come. And the one who wants to, let him take the water of life for nothing.»
  { verse: '66.22.17', lasts: 14.6, cues: [
    ['town street watcher bride morningstar', 0, 0.6, { up: 0 }], ['ridge groves', 0.1, 0.5, { up: 1 }], ['river', 0.3, 0, { up: 1 }], ['river', 0.3, 1.2, { show: 1 }], ['lord', 1, 0, { up: 1 }], ['lord', 1, 1, { show: 1 }], ...PEOPLE.flatMap((name, i) => [[name, 0.3, 0, { dx: i % 2 ? 300 : -300, x: i % 2 ? 60 : -60, pose: 'walks', face: i % 2 ? -1 : 1 }], [name, 1.6 + i * 0.5, 2.6, { dx: [-118, 128, -76, 82, -152][i], x: 0, z: [0.36, 0.38, 0.28, 0.3, 0.44][i] }, 'even']]), ['lord', 4.4, 0, { pose: 'gives', face: -1 }], ['runner', 5, 0, { pose: 'kneels' }], ['widow', 5.6, 0, { pose: 'reaches' }], ['lord', 6.6, 0, { pose: 'gives', face: 1 }], ['widow', 7.4, 0, { pose: 'holds' }], ['lame', 6.8, 0, { pose: 'kneels' }], ['merchant', 7.6, 0, { pose: 'reaches' }], ['merchant', 8.8, 0, { pose: 'holds' }], ['lord', 9, 0, { pose: 'blesses' }], ['boy', 9.2, 0, { pose: 'calls' }], ['runner', 10, 0, { pose: 'cheers' }], ['sky', 6, 5, 'sunrise'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) {
  of('morningstar/star').turn = 6 * swing(time, 1.1); of('morningstar/glow').size *= 1 + 0.06 * swing(time, 2.2); of('dove').y += 6 * swing(time, 2.6); of('river').dx += 12 * swing(time, 0.8);
}
