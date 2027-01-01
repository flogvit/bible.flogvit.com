// The seed that grows by itself, Mark 4,26–29 (docs/claude/vandring.md). He sleeps and he gets up, and under the soil
// something happens that he does not see. The reader does.
import { each, row, swing, toss } from '../walk-kit.js';

const [SOWS, SLEEPS, GROWS, HARVEST] = [0, 1, 2, 3];
const ROWS = row('grain', 9);
/** Where each straw stands: three rows, and the nearest is nearest. */
const AT = (i) => ({ dx: -62 + 24 * i + (i % 2) * 5, z: 0.14 + 0.1 * (i % 3) });
const SEEDS = row('seed', 6);

export const beside = { story: 'lignelsen-om-saakornet-som-vokser', verse: '41.4.28', sky: 'morning', land: 'field' };

export const cast = {
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 1, sharp: 0.45 }, groves: { is: 'prodigal-son/groves', behind: true, over: 1, sharp: 0.5 }, house: { is: 'house@80,110*1.9', behind: true, over: 2 }, soil: { behind: true, over: 3, sharp: 0.6, travels: 100 }, ...each(SEEDS, () => ({ is: 'sower/seed-1', over: 9 })), sheaf: { is: '#sheaf', over: 7 }, 'sheaf-2': { like: 'sheaf', over: 7 }, 'sheaf-3': { like: 'sheaf', over: 7 },
  man: { is: { sows: 'farmer.reach', stands: 'farmer.stand', sleeps: 'farmer.sleep', sits: 'farmer.sit', wonders: 'farmer.heart', looks: 'farmer.bend', cuts: 'farmer.strike+sickle', carries: 'farmer.walk+sheaf', glad: 'farmer.raise' }, over: 13, shadow: 30 },
  ...each(ROWS, (i) => i ? { like: 'grain-1', limbs: true, over: i % 3 === 0 ? 8 : 5 } : { over: 8 }),
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, house: { dx: -96, z: 0.8 }, soil: { z: 0.16 }, man: { dx: -128, z: 0.24, pose: 'sows' }, ...each(ROWS, (i) => ({ ...AT(i), y: 0 })), ...Object.fromEntries(ROWS.flatMap((name) => ['root', 'blade', 'stem', 'green', 'gold'].map((limb) => [`${name}/${limb}`, { size: 0.05, show: 0 }]))),
  sheaf: { dx: -34, z: 0.2, size: 0.5 }, 'sheaf-2': { dx: 36, z: 0.24, size: 0.5 }, 'sheaf-3': { dx: 104, z: 0.2, size: 0.5 }, world: { far: 0 }, sky: { is: 'morning' },
};

const night = (at) => [['sky', at, 0.9, 'night'], ['world', at, 0.9, { night: 0.5 }], ['sky', at + 1.8, 0.9, 'morning'], ['world', at + 1.8, 0.9, { night: 0 }]];
const all = (limb) => ROWS.map((name) => `${name}/${limb}`).join(' ');

export const beats = [
  // «The kingdom of God is like this: a man scatters seed on the ground.»
  { verse: '41.4.26', lasts: 8, cues: [
    ['ridge groves house soil', 0, 0.5, { up: 1 }, 'smooth', 0.1], ['man', 0.6, 0.4, { up: 1 }, 'pop'], ['man', 1.2, 4, { dx: 92 }, 'even'], ...SEEDS.flatMap((name, i) => [...toss(name, 1.5 + i * 0.62, [-76 + i * 31, -96], [-46 + i * 31, 3], 0.6, 34), [name, 2.4 + i * 0.62, 0.3, { show: 0 }]]), ['man', 5.4, 0, { pose: 'stands', face: -1 }], ['man', 6, 1.8, { dx: -100, z: 0.4 }, 'even'],
  ] },
  // «He sleeps and gets up, night and day, and the seed sprouts and grows; he does not know how.»
  { verse: '41.4.27', lasts: 13, cues: [
    ['man', 0, 0.2, { dx: -104, z: 0.4 }], ['man', 0.3, 0, { pose: 'sleeps', face: 1 }], ...night(0.4), ['man', 2.9, 0, { pose: 'sits' }], ['man', 4, 0, { pose: 'sleeps' }], ...night(3.9), ['man', 6.4, 0, { pose: 'sits' }], ['man', 7.5, 0, { pose: 'sleeps' }], ...night(7.4),
    [ROWS.join(' '), 0.6, 0, { up: 1 }], [all('root'), 1, 0, { show: 1 }], [all('root'), 1, 1.6, { size: 0.6 }, 'smooth', 0.08], [all('blade'), 3.6, 0, { show: 1 }], [all('blade'), 3.6, 1.6, { size: 0.5 }, 'smooth', 0.08], [all('root'), 4.4, 1.4, { size: 1 }, 'smooth', 0.08], [all('blade'), 7.6, 1.6, { size: 1 }, 'smooth', 0.08],
    ['man', 9.9, 0, { pose: 'stands' }], ['man', 10.1, 1.2, { dx: -112, z: 0.16 }, 'even'], ['man', 11.3, 0, { pose: 'wonders' }],
  ] },
  // «By itself the earth gives its crop: first the blade, then the ear, then the full grain in the ear.»
  { verse: '41.4.28', lasts: 9, cues: [
    ['sky', 0, 2, 'noon'], ['world', 0.2, 0, { at: 'soil', up: 30 }], ['world', 0.4, 1.2, { zoom: 1.3 }], [all('stem'), 0.6, 0, { show: 1 }], [all('stem'), 0.6, 1.6, { size: 1 }, 'smooth', 0.1], [all('green'), 2.6, 0, { show: 1 }, 'smooth', 0.1], [all('green'), 2.6, 1, { size: 1 }, 'pop', 0.1], [all('gold'), 5, 0, { size: 1 }], [all('gold'), 5, 1.6, { show: 1 }, 'smooth', 0.12], [all('green'), 6, 1, { show: 0 }, 'smooth', 0.12], ['world', 7.4, 1.2, { zoom: 1 }],
    ['man', 1.4, 0, { pose: 'looks' }], ['man', 6.2, 0, { pose: 'stands' }], [all('root'), 0.4, 1, { show: 0 }],
  ] },
  // «When the crop is ready, he sends the sickle at once, for the harvest has come.»
  { verse: '41.4.29', lasts: 10, cues: [
    ['sky', 0, 3, 'morning'], ['man', 0.2, 0, { pose: 'cuts' }], ['man', 0.4, 5.2, { dx: 96, z: 0.1 }, 'even'], ...ROWS.flatMap((name, i) => [[name, 1 + i * 0.5, 0.35, { turn: 74, dx: AT(i).dx + 30 }, 'fall'], [name, 1.5 + i * 0.5, 0.3, { show: 0 }]]), ['sheaf', 2.8, 0.5, { up: 1, size: 1.7 }, 'pop'], ['sheaf-2', 4.4, 0.5, { up: 1, size: 1.7 }, 'pop'], ['sheaf-3', 5.9, 0.5, { up: 1, size: 1.7 }, 'pop'],
    ['man', 6.1, 0, { pose: 'carries', face: -1 }], ['man', 6.3, 2, { dx: -88, z: 0.14 }, 'even'], ['man', 8.5, 0, { pose: 'glad', face: 1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === SOWS && since < 5.4) of('man').turn += 3 * swing(time, 5);
  if (beat === SLEEPS && of('man').pose === 'sleeps') of('man').y += 1.5 * swing(time, 1.9);
  if (beat === GROWS) ROWS.forEach((name, i) => { of(name).turn = 2.4 * swing(time, 1.5, i * 0.5); });
  if (beat === HARVEST && since < 5.6) of('man').turn += 6 * swing(time, 6.2);
}
