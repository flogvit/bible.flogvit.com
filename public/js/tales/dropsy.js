// The man who was swollen, Luke 14,1–6 (docs/claude/vandring.md). They keep a close eye on him, and he sees the man they
// have put before him. Then he asks about a well, and nobody has an answer.
import { acts, each, lent, row, swing } from '../walk-kit.js';

const [WATCH, ASKS, WELL, SILENT] = [0, 1, 2, 3];
const LAW = row('law', 5);

export const beside = { story: 'helbredelse-av-vatersott-pa-sabbaten', verse: '42.14.4', sky: 'day', land: 'hills' };

export const cast = {
  ...lent('great-banquet', ['room', 'lamps'], { behind: true, over: 0, sharp: 0.55, travels: 110 }), table: { is: 'great-banquet/table', over: 6 }, ...each(LAW, (i) => acts(['pharisee2', 'scribe', 'pharisee', 'scribe2', 'pharisee2'][i], 'sits grieves=sitsad stands points speaks=sittalk', { over: 5 })), jesus: acts('jesus', 'sits speaks=sittalk stands reaches asks=talk', { over: 7, lit: true }), man: acts('man3', 'stands walks bows begs cheers wonders waits', { over: 8 }),
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), well: { is: 'samaritan-woman/well-1', over: 8 }, son: acts('child', 'runs=childrun cheers=childup stands=child', { over: 7, shadow: 18 }), father: acts('pharisee', 'sits stands runs pulls bends kneels', { over: 9 }), ox: { is: 'a-ox', over: 6 }, rope: { over: 9, sharp: 1.2 }, 'splash-1': { is: 'samaritan-woman/splash', over: 9 }, quiet: { says: '!child.childup', tail: 'middle', over: 30 },
};
delete cast.ox; delete cast.quiet;

export const first = {
  room: { z: 0.62 }, lamps: { y: -232, z: 0.5 }, table: { dx: 0, z: 0.22 }, ...each(LAW, (i) => ({ dx: [-128, -84, -44, 92, 136][i], y: -28, z: 0.34 + (i % 2) * 0.03, face: i > 2 ? -1 : 1 })), jesus: { dx: 24, y: -28, z: 0.33, face: -1, pose: 'sits' }, man: { dx: 250, x: 60, z: 0.14, face: -1, pose: 'walks', wide: 1.5 },
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, well: { dx: 44, z: 0.24 }, son: { dx: -60, z: 0.26, pose: 'runs' }, father: { dx: -134, z: 0.28, pose: 'sits' }, rope: { dx: 30, y: -30, z: 0.23, show: 0, size: 0.2 }, 'splash-1': { dx: 44, y: -60, z: 0.25, size: 0.6, show: 0 }, world: { bare: 1, far: 0 }, sky: { is: 'day' },
};
/** They bend forward, and sit back. */
const heads = (at, turn, over = 0.4) => LAW.map((name, i) => [`${name}/head`, at + i * 0.06, over, { turn: i > 2 ? -turn : turn }]);
const IN = `room lamps table ${LAW.join(' ')} jesus`;

export const beats = [
  // «One Sabbath he came into the house of a leading Pharisee to eat, and they kept a close eye on him.»
  { verse: '42.14.1-2', lasts: 10.4, cues: [
    ['room lamps', 0, 0.5, { up: 1 }], ['table', 0.4, 0.4, { up: 1 }], [LAW.join(' '), 0.6, 0.4, { up: 1 }, 'pop', 0.08], ['jesus', 1.1, 0.4, { up: 1 }, 'pop'], ...heads(2, 13), ['jesus', 2.8, 0, { pose: 'speaks' }], ...heads(2.9, 22, 0.2), ['jesus', 4, 0, { pose: 'sits' }], ...heads(4.3, 8), ['man', 4.6, 0, { up: 1 }], ['man', 4.6, 2.6, { dx: 62, x: 0 }, 'even'], ['man', 7.2, 0, { pose: 'waits' }], ['jesus', 7.4, 0, { face: 1 }], ...heads(7.6, 20, 0.25), ['law-4', 8.6, 0, { pose: 'points' }], ['law-4', 9.6, 0, { pose: 'sits' }],
  ] },
  // «Is it lawful to heal on the Sabbath, or not?» They said nothing. He took hold of the man and healed him.
  { verse: '42.14.3-4', lasts: 11, cues: [
    ['jesus', 0.4, 0, { pose: 'speaks', face: -1 }], ...heads(1.8, -6), [LAW.slice(0, 3).join(' '), 2, 0, { face: -1 }, 'smooth', 0.2], ['law-4 law-5', 2.3, 0, { face: 1 }, 'smooth', 0.2], ['jesus', 3.4, 0, { pose: 'sits', face: 1 }], ['jesus', 4, 0, { pose: 'reaches' }], ['jesus', 4, 0.5, { y: 0, dx: 22 }], ['man', 4.8, 2, { wide: 1 }], ['man', 5, 0, { pose: 'wonders' }], ['man', 7, 0, { pose: 'cheers' }], ['man', 7, 0.2, { y: -14 }, 'out'], ['man', 7.2, 0.25, { y: 0 }, 'fall'], ['jesus', 7.2, 0, { pose: 'stands' }], ['man', 8, 0, { pose: 'walks', face: 1 }], ['man', 8, 2, { dx: 260, x: 60 }, 'even'], [LAW.slice(0, 3).join(' '), 7.4, 0, { face: 1 }], ['law-4 law-5', 7.4, 0, { face: -1 }], ...heads(7.5, 14),
  ] },
  // «If one of you has a son who falls into a well, will he not pull him up at once, even on the Sabbath?»
  { verse: '42.14.5', lasts: 13, cues: [
    [IN, 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 0 }], ['ridge groves track', 0.2, 0.5, { up: 1 }], ['well', 0.5, 0.4, { up: 1 }], ['son father', 0.7, 0.4, { up: 1 }, 'pop', 0.1], ['son', 1.2, 1.4, { dx: 4 }, 'even'], ['son', 2.6, 0.35, { dx: 40, y: -96 }, 'out'], ['son', 2.95, 0.5, { y: 40, z: 0.25 }, 'fall'], ['son', 3.3, 0.1, { show: 0 }], ['splash-1', 3.5, 0, { up: 1, show: 1, y: -60 }], ['splash-1', 3.5, 0.5, { size: 1, y: -90 }, 'out'], ['splash-1', 4, 0.3, { show: 0 }], ['father', 3.3, 0, { pose: 'stands' }], ['father', 3.6, 0, { pose: 'runs' }], ['father', 3.6, 0.9, { dx: -18 }, 'even'], ['father', 4.5, 0, { pose: 'bends' }], ['rope', 5, 0, { up: 1, show: 1 }], ['father', 5.5, 0, { pose: 'pulls' }], ...[6, 7, 8].flatMap((at, i) => [['father', at, 0.5, { dx: -24 - i * 4 }], ['father', at + 0.5, 0.3, { dx: -18 - i * 4 }]]), ['son', 7.6, 0, { show: 1, y: 30, dx: 44, pose: 'cheers' }], ['son', 7.6, 1.2, { y: -84 }], ['rope', 8.8, 0.2, { show: 0 }], ['son', 9, 0.5, { dx: 12, y: 0, z: 0.22 }, 'fall'], ['father', 9.2, 0, { pose: 'kneels' }], ['son', 9.8, 0, { pose: 'cheers', face: -1 }], ['world', 0, 0, { at: 'well', up: 50 }], ['world', 5.4, 2, { zoom: 1.2 }], ['world', 10, 2, { zoom: 1 }],
  ] },
  // «And they could not answer this.»
  { verse: '42.14.6', lasts: 7.6, cues: [
    ['ridge groves track well son father', 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 1 }], [IN, 0.2, 0.4, { up: 1 }], ['jesus', 0.2, 0, { pose: 'sits', y: -28, dx: 24, face: -1 }], ...heads(0.2, 0), ['law-3', 1.6, 0, { pose: 'speaks' }], ['law-3', 2.6, 0, { pose: 'sits' }], ['law-3', 3.2, 0, { pose: 'grieves' }], ['law-4', 2.8, 0, { face: 1 }], ['law-1 law-2 law-5', 3.6, 0, { pose: 'grieves' }, 'smooth', 0.35], ['jesus', 4.2, 0, { face: 1 }], ['lamps', 4, 2, { y: -232 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  of('lamps').turn = 1.4 * swing(time, 1.1); if (beat === WELL) of('rope').dx += 1.2 * swing(time, 9);
}
