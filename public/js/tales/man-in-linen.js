// The man in linen, Ezekiel 9 (docs/claude/vandring.md). Before the six are let loose, one goes through the whole city
// and finds those who grieve over it. He misses nobody.
import { acts, chariotMoves, each, lent, row, swing, thump } from '../walk-kit.js';

const SIX = row('striker', 6), MARKS = row('mark', 4), SIGHS = ['mourner', 'oldman', 'girl', 'wife'], REST = ['proud', 'drinker', 'seller'], LIGHTS = ['w0', 'w1', 'w2l', 'w2r', 'w3l', 'w3r'].map((w) => `street/${w}`);

export const beside = { story: 'mannen-i-lin-og-merket-i-jerusalem', verse: '26.9.4', sky: 'dusk', land: 'city' };
export const clears = true;

export const cast = {
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, temple: { is: 'temple-dedication/house', over: 1, lit: 'glow', sharp: 1.1 }, chariot: { is: 'ezekiel-wheels/chariot', over: 2, lit: true }, bronzealtar: { over: 5, lit: 'fire' }, ...each(SIX, (i) => acts(['warrior', 'soldier3', 'warrior2'][i % 3], i % 2 ? 'stands=guard+spear walks' : 'stands=one+sword walks', { over: 7 })), scribe: acts('man:linen/linen', 'stands=hold+pen walks marks=reach+pen speaks', { over: 9, lit: true }), inkcase: { over: 10 }, seer: acts('esekiel', 'stands kneels=plead falls=bow weeps=sad', { over: 9 }),
  ...lent('resurrection', ['street'], { behind: true, over: 0, sharp: 0.55, lit: 'w0 w1 w2l w2r w3l w3r open' }), ...lent('resurrection', ['town'], { behind: true, over: 0, sharp: 0.55 }), mourner: acts('widow', 'grieves weeps=sad stands', { over: 7 }), oldman: acts('old2', 'grieves weeps=sad stands', { over: 7 }), girl: acts('girl', 'weeps=sitsad stands=child', { over: 8 }), wife: acts('woman2', 'weeps=heart stands', { over: 7 }), proud: acts('rich', 'stands cheers', { over: 6 }), drinker: acts('man9', 'stands=hold+cup cheers', { over: 6 }), seller: acts('merchant2', 'stands', { over: 6 }), ...each(MARKS, (i) => (i ? { like: 'mark-1', limbs: true, over: 12, lit: true } : { is: 'sealed-144/sealmark', over: 12, lit: true })),
};

const AT = { mourner: [-116, 0.34], oldman: [-34, 0.32], girl: [44, 0.28], wife: [118, 0.33], proud: [-76, 0.46], drinker: [6, 0.48], seller: [82, 0.47] };
export const first = {
  ridge: { z: 1.5 }, temple: { dx: 0, z: 0.9, size: 1.06 }, 'temple/glow': { show: 0 }, chariot: { dx: 0, y: -60, z: 0.84, size: 0.56, show: 0.9 }, 'chariot/bolt': { show: 0 }, bronzealtar: { dx: -6, z: 0.5, size: 0.84 }, ...each(SIX, (i) => ({ dx: 300 + (i % 3) * 40, x: 60, z: 0.34 + Math.floor(i / 3) * 0.1, face: -1, pose: 'walks' })), scribe: { dx: 300, x: 60, z: 0.28, face: -1, pose: 'walks', size: 1.04 }, inkcase: { dx: 310, x: 60, y: -56, z: 0.27, size: 0.5 }, seer: { dx: -150, z: 0.26, pose: 'stands' },
  street: { dx: 20, z: 0.8 }, town: { dx: -60, z: 1.3 }, 'street/open': { show: 0 }, ...Object.fromEntries(Object.entries(AT).map(([name, [dx, z]]) => [name, { dx, z, face: dx > 0 ? -1 : 1 }])), ...each(MARKS, (i) => { const [dx, z] = AT[SIGHS[i]]; return { dx, y: SIGHS[i] === 'girl' ? -78 : -124, z: z - 0.01, size: 0.5, show: 0 }; }), world: { far: 0 }, sky: { is: 'dusk' },
};
const TOWN = 'town street', CROWD = [...SIGHS, ...REST].join(' ');

export const beats = [
  // «Six men came, each with his weapon in his hand. And among them was a man dressed in linen, with a scribe's case at his side. The glory of the God of Israel went up to the threshold of the house.»
  { verse: '26.9.1-3', lasts: 11.6, cues: [
    ['ridge temple', 0, 0.5, { up: 1 }], ['bronzealtar chariot', 0.3, 0.5, { up: 1 }], ['seer', 0.5, 0.4, { up: 1 }], [SIX.join(' '), 1.4, 0, { up: 1 }], ...SIX.map((name, i) => [name, 1.5 + i * 0.2, 2.6, { dx: [70, 110, 150, 86, 126, 166][i], x: 0 }, 'even']), ...SIX.map((name, i) => [name, 4.1 + i * 0.2, 0, { pose: 'stands' }]), ['scribe inkcase', 3, 0, { up: 1 }], ['scribe', 3.1, 2.6, { dx: 26, x: 0 }, 'even'], ['inkcase', 3.1, 2.6, { dx: 38, x: 0 }, 'even'], ['scribe', 5.7, 0, { pose: 'stands' }], ['chariot', 6.4, 2, { show: 0.5, y: -110 }], ['temple/glow', 6.4, 2, { show: 1 }], ['sky', 7, 3, 'evening'],
  ] },
  // «Go through the city, and put a mark on the foreheads of those who sigh and groan over everything that is done there.»
  { verse: '26.9.4', lasts: 15, cues: [
    [`ridge temple bronzealtar chariot seer ${SIX.join(' ')}`, 0, 0.5, { up: 0 }], [TOWN, 0.1, 0.5, { up: 1 }], ['inkcase', 0, 0, { show: 0 }], [CROWD, 0.5, 0.4, { up: 1 }, 'pop', 0.06], ['scribe', 0, 0, { dx: -250, x: -60, face: 1, pose: 'walks', z: 0.24 }], ['proud drinker', 2, 0, { pose: 'cheers' }], ...SIGHS.flatMap((name, i) => { const t = 1.2 + i * 3, [dx] = AT[name]; return [['scribe', t, 0, { pose: 'walks' }], ['scribe', t, 1.5, { dx: dx - 40, x: 0 }, 'even'], ['scribe', t + 1.5, 0, { pose: 'marks' }], [MARKS[i], t + 1.9, 0, { up: 1 }], [MARKS[i], t + 1.9, 0.5, { show: 1 }, 'pop'], [name, t + 2.3, 0, { pose: 'stands' }]]; }), ['scribe', 13.4, 0, { pose: 'walks' }], ['scribe', 13.4, 1.4, { dx: 250, x: 60 }, 'even'],
  ] },
  // «Follow him through the city. But do not touch anyone who has the mark. Begin at my sanctuary.»
  { verse: '26.9.5-7', lasts: 12, cues: [
    ['scribe', 0, 0, { up: 0 }], ['sky', 0, 1.6, 'red'], ['world', 0, 2, { night: 0.2 }], ['proud drinker', 0.4, 0, { pose: 'stands' }], ...SIX.flatMap((name, i) => [[name, 0.6, 0, { up: 1, dx: -260 - (i % 3) * 50, x: -60, face: 1, pose: 'walks', z: [0.4, 0.42, 0.44, 0.54, 0.56, 0.58][i] }], [name, 1 + i * 0.3, 6, { dx: 280, x: 60 }, 'even']]), ...REST.map((name, i) => [name, 3.4 + i * 1, 1, { show: 0 }]), ...LIGHTS.map((name, i) => [name, 3 + i * 0.8, 0.5, { show: 0 }]), ...MARKS.flatMap((name, i) => [[name, 2.6 + i * 1.2, 0.4, { size: 0.8 }, 'out'], [name, 3.2 + i * 1.2, 0.8, { size: 0.5 }]]), ...thump(4, 4), ...thump(6, 4), ['world', 4, 4, { night: 0.5 }],
  ] },
  // «I was left alone, and fell on my face and cried out: Oh, Lord God! Will you destroy all that is left of Israel? And the man in linen came back and said: I have done as you commanded me.»
  { verse: '26.9.8-11', lasts: 11, cues: [
    [`${TOWN} ${CROWD} ${MARKS.join(' ')} ${SIX.join(' ')}`, 0, 0.5, { up: 0 }], ['world', 0, 1, { night: 0.24 }], ['sky', 0, 1, 'night'], ['ridge temple chariot', 0.1, 0.5, { up: 1 }], ['seer', 0.2, 0, { dx: -46, z: 0.3, pose: 'stands' }], ['seer', 0.3, 0.4, { up: 1 }], ['seer', 1.4, 0, { pose: 'falls' }], ['seer', 3.6, 0, { pose: 'kneels' }], ['chariot', 3.6, 1.4, { show: 0.8 }], ['scribe', 5.4, 0, { up: 1, dx: 260, x: 60, face: -1, pose: 'walks', z: 0.32 }], ['scribe', 5.5, 2.4, { dx: 64, x: 0 }, 'even'], ['scribe', 7.9, 0, { pose: 'speaks' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { chariotMoves(of, time); of('bronzealtar/fire').tall = 1 + 0.12 * swing(time, 7); MARKS.forEach((name, i) => { of(`${name}/glow`).size = 1 + 0.12 * swing(time, 2.2, i); }); }
