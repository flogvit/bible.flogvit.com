// The coin in the fish, Matthew 17,24–27 (docs/claude/vandring.md). Somebody lost it long ago, and it has been on its way
// all the time. It is exactly enough for two.
import { acts, each, lent, row, says, swing, toss } from '../walk-kit.js';

const [LOST, ASKS, SONS, HOOK, PAYS] = [0, 1, 2, 3, 4];
const BUB = row('bub', 5), TAX = row('tax', 2);

export const beside = { story: 'tempelskatten-og-stateren', verse: '40.17.27', sky: 'day', land: 'galilee' };

export const cast = {
  hills: { is: 'storm-calmed/hills', behind: true, sharp: 0.4 }, shore: { is: 'disciples-called/shore', behind: true, over: 2 }, boat: { is: 'storm-calmed/boat', behind: true, over: 5 }, trader: acts('merchant2', 'sits weeps=sad reaches', { over: 6 }), ...lent('day-5', ['sea', 'surface'], { behind: true, over: 0, sharp: 0.6, travels: 60 }), coin: { is: 'lost-coin/coin', over: 12, lit: true, sharp: 1.3 }, fish: { over: 10, sharp: 1.2 }, 'fish-2': { is: 'treasure/fish-2', over: 8 }, 'fish-3': { is: 'treasure/fish-3', over: 8 }, ...each(BUB, (i) => (i ? { like: 'bub-1', over: 11 } : { over: 11 })),
  ...lent('resurrection', ['street', 'town'], { behind: true, over: 0, sharp: 0.55 }), ...each(TAX, (i) => acts(['scribe', 'levite2'][i], 'points calls stands reaches bows', { over: 6 })), chest: { is: 'offeringchest@80,110*1.3', over: 8 }, peter: acts('peter', 'stands points waits walks pulls wonders cheers gives reaches', { over: 8 }), jesus: acts('jesus', 'stands speaks points sits', { over: 7, lit: true }),
  kings: { says: 'king.throne&child.child@126 !child.child', tail: 'left', over: 30 }, kings2: { says: 'king.throne@58&man4.give+coins@112', tail: 'left', over: 30 }, line: { over: 9, sharp: 1.2 }, 'coin-a': { like: 'coin', over: 12, lit: true }, 'coin-b': { like: 'coin', over: 12, lit: true },
};
delete cast.kings;

export const first = {
  hills: { z: 2.2 }, 'hills/lights': { show: 0 }, shore: { z: 0.6 }, boat: { dx: 20, y: -6, z: 0.57, size: 0.8 }, 'boat/oar': { show: 0 }, trader: { dx: 26, y: -30, z: 0.575, size: 0.9, face: -1 }, sea: { y: -420, z: 0.5 }, surface: { y: -420, z: 0.49 }, coin: { dx: -4, y: -90, z: 0.3, size: 0.9, show: 0 }, fish: { dx: 260, x: 60, y: -210, z: 0.3, face: -1 }, 'fish-2': { dx: -120, y: -300, z: 0.44, size: 0.7 }, 'fish-3': { dx: 90, y: -120, z: 0.42, size: 0.7, face: -1 }, ...each(BUB, (i) => ({ dx: -20 + i * 6, y: -200, z: 0.28, size: 0.6 + (i % 3) * 0.3, show: 0 })),
  street: { dx: 20, z: 0.8 }, town: { dx: -60, z: 1.3 }, ...each(TAX, (i) => ({ dx: [78, 118][i], z: [0.3, 0.38][i], face: -1 })), chest: { dx: 128, z: 0.24 }, peter: { dx: -8, z: 0.28 }, jesus: { dx: -60, z: 0.34 }, kings2: { dx: -34, y: -150, z: 0.28, size: 0.1 }, line: { dx: 20, y: -230, z: 0.27, size: 0.2, show: 0 }, 'coin-a': { z: 0.2, size: 0.7, show: 0 }, 'coin-b': { z: 0.2, size: 0.7, show: 0 }, world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // Long before they ask.
  { verse: '40.17.27', lasts: 11.6, cues: [
    ['hills shore', 0, 0.5, { up: 1 }], ['boat trader', 0.3, 0.5, { up: 1 }], ['coin', 1.6, 0, { up: 1, show: 1, dx: 4, y: -96 }], ['coin', 1.6, 0.5, { dx: -28, y: -120, turn: 200 }, 'out'], ['trader', 1.9, 0, { pose: 'reaches' }], ['coin', 2.1, 0.5, { dx: -52, y: -26, turn: 420 }, 'fall'], ['trader', 2.8, 0, { pose: 'weeps' }], ['coin', 2.7, 0.1, { show: 0 }],
    ['hills shore boat trader', 3.6, 0.4, { up: 0 }], ['world', 3.6, 0, { bare: 1 }], ['sea surface', 3.7, 0.5, { up: 1 }], ['fish-2 fish-3', 4, 0.4, { up: 1 }], ['coin', 4, 0, { dx: -10, y: -470, turn: 0, size: 1.2 }], ['coin', 4.2, 0.3, { show: 1 }], ['coin', 4.2, 3.6, { y: -214, turn: 300 }, 'even'], ['fish', 5, 0, { up: 1 }], [BUB.join(' '), 5, 0, { up: 1 }], ['fish', 5, 2.5, { dx: 46, x: 0 }, 'smooth'], ['fish/jaw', 7.2, 0.3, { turn: 24 }], ['fish', 7.5, 0.35, { dx: 22 }], ['coin', 7.85, 0.1, { show: 0 }], ['fish/jaw', 7.9, 0.2, { turn: 0 }], ['fish', 8.6, 0, { face: 1 }], ['fish', 8.6, 2.6, { dx: 260, x: 60, y: -260 }, 'smooth'],
  ] },
  // «Does your teacher not pay the temple tax?»
  { verse: '40.17.24-25', lasts: 7.4, cues: [
    ['sea surface fish-2 fish-3 fish', 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 0 }], ['town street', 0.3, 0.5, { up: 1 }], [TAX.join(' '), 0.6, 0.4, { up: 1 }, 'pop', 0.1], ['chest', 0.8, 0.3, { up: 1 }], ['peter', 1, 0.4, { up: 1 }, 'pop'], ['tax-1', 2.2, 0, { pose: 'points' }], ['tax-2', 3, 0, { pose: 'calls' }], ['peter', 3.4, 0, { pose: 'waits' }], ['peter', 4.8, 0, { pose: 'walks', face: -1 }], ['peter', 4.8, 1, { dx: -20 }, 'even'], ['jesus', 5, 0.4, { up: 1 }], ['peter', 5.8, 0, { pose: 'points', face: 1 }],
  ] },
  // «Whom do the kings of the earth take toll from: from their own sons, or from others?» «From others.» «Then the sons are free.»
  { verse: '40.17.25-26', lasts: 9.4, cues: [
    [`${TAX.join(' ')} chest`, 0, 0.4, { show: 0 }], ['jesus', 0.4, 0, { pose: 'speaks' }], ['peter', 0.4, 0, { pose: 'stands', face: -1 }], ['peter', 0.4, 0.6, { dx: 34 }], ...says('kings2', 1.2, 3.4, 1), ['peter', 4, 0, { pose: 'points', face: 1 }], ['jesus', 5, 0, { pose: 'points' }], ['free', 5.4, 0, { up: 1, size: 0.1, show: 1 }], ['free', 5.41, 0.35, { size: 1 }, 'pop'], ['free', 8.4, 0.25, { size: 0.1, show: 0 }], ['peter', 7.4, 0, { pose: 'waits' }],
  ] },
  // «Go to the lake and throw out a hook. Take the first fish that comes up, and open its mouth.»
  { verse: '40.17.27', lasts: 14, cues: [
    ['town street jesus', 0, 0.4, { up: 0 }], ['hills shore', 0.3, 0.5, { up: 1 }], ['peter', 0.2, 0, { dx: -250, x: -60, z: 0.44, face: 1, pose: 'walks' }], ['peter', 0.4, 1.4, { dx: -52, x: 0 }, 'even'], ['peter', 1.8, 0, { pose: 'reaches' }], ['line', 2.2, 0, { up: 1, dx: -6, y: -110, z: 0.43 }], ['line', 2.2, 0.3, { show: 1 }], ['line', 2.3, 0.7, { size: 0.5 }, 'out'], ['hills shore peter line', 3.4, 0.4, { up: 0 }], ['world', 3.4, 0, { bare: 1 }], ['sea surface', 3.6, 0.4, { up: 1 }], ['line', 3.8, 0, { up: 1, dx: 0, y: -560, z: 0.27, size: 1 }], ['line', 3.9, 1.6, { size: 3.1 }], ['fish', 4.4, 0, { up: 1, dx: 260, x: 60, y: -230, face: -1 }], ['fish', 4.4, 2, { dx: 40, x: 0, y: -250 }, 'smooth'], ['fish/jaw', 6.1, 0.3, { turn: 24 }], ['fish', 6.5, 0.3, { dx: 34 }], ['fish/jaw', 6.8, 0.15, { turn: 0 }], ['fish line', 7.1, 1, { y: -640 }, 'fall'], ['sea surface fish line', 8.1, 0.3, { up: 0 }],
    ['world', 8.1, 0, { bare: 0 }], ['hills shore peter', 8.2, 0.4, { up: 1 }], ['peter', 8.2, 0, { pose: 'cheers', dx: -52, z: 0.3 }], ['fish', 8.5, 0, { up: 1, dx: 40, y: -92, z: 0.24, face: -1, size: 0.9, show: 1, turn: 0 }], ['fish/jaw', 9.4, 0.4, { turn: 30 }], ['coin', 9.7, 0, { up: 1, show: 1, dx: 4, y: -88, z: 0.23, size: 0.3, turn: 0 }], ['coin', 9.8, 0.6, { size: 1.5, dx: 0, y: -148 }, 'pop'], ['peter', 10, 0, { pose: 'wonders' }], ['world', 0, 0, { at: 'peter', up: 90 }], ['world', 9.6, 1.6, { zoom: 1.35 }], ['world', 12.6, 1.3, { zoom: 1 }],
  ] },
  // «Give it to them, for me and for you.»
  { verse: '40.17.27', lasts: 9, cues: [
    ['hills shore fish', 0, 0.4, { up: 0 }], ['town street', 0.3, 0.5, { up: 1 }], [`${TAX.join(' ')} chest`, 0.3, 0.4, { show: 1 }], ['tax-1 tax-2', 0.3, 0, { pose: 'stands' }], ['peter', 0.3, 0, { dx: 6, z: 0.28, face: 1, pose: 'gives' }], ['jesus', 0.5, 0, { dx: -62, pose: 'stands' }], ['jesus', 0.5, 0.4, { up: 1 }], ['coin', 0.3, 0, { dx: 42, y: -100, z: 0.22, size: 0.9 }], ['coin', 2.4, 0.25, { wide: 0.1 }], ['coin', 2.65, 0, { show: 0 }], ['coin-a coin-b', 2.65, 0, { up: 1, show: 1, dx: 42, y: -100, wide: 0.1 }], ['coin-a coin-b', 2.65, 0.25, { wide: 1 }], ['coin-a', 2.8, 0.5, { dx: 26 }], ['coin-b', 2.8, 0.5, { dx: 58 }], ...toss('coin-a', 4, [26, -100], [122, -56], 0.7, 50), ...toss('coin-b', 4.5, [58, -100], [130, -56], 0.6, 50), ['coin-a', 4.7, 0.1, { show: 0 }], ['coin-b', 5.1, 0.1, { show: 0 }], ['tax-1 tax-2', 5.4, 0, { pose: 'bows' }], ['peter', 5.4, 0, { pose: 'cheers', face: -1 }],
  ] },
];
cast.free = { says: 'king.throne@56&child3.childup@116', tail: 'left', over: 30 };
first.free = { dx: -34, y: -150, z: 0.27, size: 0.1 };

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('fish/tail').turn = 14 * swing(time, 6); of('fish').y += 5 * swing(time, 1.6); of('sea').dx += 10 * swing(time, 0.7); of('surface').dx += 10 * swing(time, 0.7);
  for (const [i, name] of ['fish-2', 'fish-3'].entries()) { of(name).dx += 30 * swing(time, 0.5, i * 2); of(name).y += 6 * swing(time, 1.3, i); }
  BUB.forEach((name, i) => { const t = (time * 0.35 + i / 5) % 1, it = of(name), at = of('fish'); Object.assign(it, { up: at.up > 0 && of('sea').up > 0 ? 1 : 0, show: 0.8 * (1 - t), dx: at.dx - 40 + 8 * swing(time, 2, i), x: at.x, y: at.y - 130 * t }); });
  if (beat === LOST && since < 3.6) for (const name of ['boat', 'trader']) of(name).y += 2.4 * swing(time, 2);
}
