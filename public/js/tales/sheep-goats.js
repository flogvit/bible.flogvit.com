// The sheep and the goats, Matthew 25,31–46 (docs/claude/vandring.md). Each time somebody is helped there is a light about
// them, and nobody sees it but the reader. In the end it is his.
import { comes, each, HEAVEN, leaves, row, swing } from '../walk-kit.js';

const [THRONE, PARTED, FIRST, SECOND, ME, PASSED, TWO] = [0, 1, 2, 3, 4, 5, 6];
const [HELP, NEED, OTHER] = [row('help', 6), row('need', 6), row('other', 4)];
const KIND = ['woman', 'child', 'man', 'merchant', 'woman2', 'old2'], POOR = ['beggar', 'old3', 'egyptian', 'beggar2', 'leper', 'slave'], REST = ['rich', 'man9', 'queen2', 'merchant2'];
const GIVES = ['give+bread', 'give+cup', 'bless', 'give+coat', 'tend', 'give+bread'];
const IS = { sad: ['sitsad', 'sitsad', 'walk+bundle', 'sitsad', 'lie', 'sitsad'], has: ['sit+bread', 'sit+cup', 'heart', 'sit:purple/saffron', 'lie', 'sit+bread'] };
const COURT = 'stage jesus light';

export const beside = { story: 'lignelsen-om-sauene-og-geitene', verse: '40.25.40', sky: 'city', land: 'city' };

export const cast = {
  ...HEAVEN.cast, stage: { behind: true, over: 1, shadow: 150 }, light: { is: 'jesus-birth/glow', over: 2, lit: true, sharp: 0.5 }, jesus: { is: { sits: 'jesus.throne', points: 'jesus.thronepoint', stands: 'jesus.bless', walks: 'jesus.walk', heart: 'jesus.heart' }, over: 5, lit: true },
  ...each(HELP, (i) => ({ is: { stands: `${KIND[i]}.stand`, walks: `${KIND[i]}.walk`, gives: `${KIND[i]}.${GIVES[i]}`, glad: `${KIND[i]}.raise` }, over: 7, shadow: 28 })), ...each(NEED, (i) => ({ is: { sad: `${POOR[i]}.${IS.sad[i]}`, has: `${POOR[i]}.${IS.has[i]}`, stands: `${POOR[i]}.stand` }, over: 6, shadow: 28 })), ...each(OTHER, (i) => ({ is: { stands: `${REST[i]}.stand`, walks: `${REST[i]}.walk`, turns: `${REST[i]}.cross`, sad: `${REST[i]}.sad` }, over: 7, shadow: 30 })),
  aura: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 }, home: { is: 'house@80,110*2', behind: true, over: 2 }, bed: { is: 'bed@80,110*1.5', over: 4 }, cell: { behind: true, over: 2 }, grid: { over: 8 },
  kve: { is: 'good-shepherd/kve', behind: true, over: 2, travels: 90 }, shepherd: { is: { parts: 'shepherd.point', stands: 'shepherd.staff+staff' }, over: 8, shadow: 30 }, ...each(row('sheep', 4), () => ({ is: 'good-shepherd/sheep-1', over: 6 })), ...each(row('goat', 4), (i) => (i ? { like: 'goat-1', over: 6 } : { is: '#goat', over: 6 })), portal: { is: 'ten-virgins/portal', lit: 'inside light win-l win-r', over: 2 }, darkdoor: { is: 'wedding-feast/darkdoor', over: 2 },
};

const SIDE = { help: [[-136, 0.44], [-112, 0.16], [-96, 0.42], [-62, 0.3], [-136, 0.28], [-72, 0.14]], other: [[64, 0.34], [100, 0.18], [112, 0.44], [138, 0.3]] };
const apart = (at, over = 1.4) => [...HELP.map((name, i) => [name, at, over, { x: 0, dx: SIDE.help[i][0], z: SIDE.help[i][1] }]), ...OTHER.map((name, i) => [name, at, over, { x: 0, dx: SIDE.other[i][0], z: SIDE.other[i][1] }])];

export const first = {
  ...HEAVEN.first, stage: { z: 0.56 }, light: { y: -130, z: 0.57, size: 0.8, show: 0 }, jesus: { y: -74, z: 0.55, pose: 'sits' }, ...each(HELP, (i) => ({ x: i % 2 ? 90 : -90, dx: i % 2 ? 250 : -250, z: [0.4, 0.16, 0.38, 0.26, 0.3, 0.12][i], size: i === 1 ? 0.76 : 1 })), ...each(OTHER, (i) => ({ x: i % 2 ? 90 : -90, dx: i % 2 ? 250 : -250, z: [0.24, 0.34, 0.42, 0.14][i] })), ...each(NEED, (i) => ({ dx: i === 5 ? 62 : 46, y: [0, 0, 0, 0, -46, -42][i], z: i === 5 ? 0.337 : 0.24, pose: 'sad', face: -1 })),
  aura: { dx: 46, y: -50, z: 0.26, size: 0.2, show: 0 }, home: { dx: 74, z: 0.5 }, bed: { dx: 50, z: 0.26 }, cell: { dx: 62, z: 0.34 }, grid: { dx: 62, z: 0.335 }, kve: { z: 0.5 }, shepherd: { dx: 0, z: 0.2 }, ...each(row('sheep', 4), (i) => ({ dx: [-70, 20, 66, -24][i], z: [0.16, 0.3, 0.12, 0.34][i], size: 0.62, face: i % 2 ? -1 : 1 })), ...each(row('goat', 4), (i) => ({ dx: [-44, 52, 2, 96][i], z: [0.28, 0.2, 0.1, 0.34][i], size: 0.74, face: i % 2 ? -1 : 1 })),
  portal: { dx: -92, z: 0.6, size: 0.68 }, 'portal/light': { show: 0 }, 'portal/leaf-l': { wide: 0.16 }, 'portal/leaf-r': { wide: 0.16 }, 'portal/arch': { show: 0 }, darkdoor: { dx: 106, z: 0.6, size: 0.86 }, 'darkdoor/leaf-l': { wide: 0.12 }, 'darkdoor/leaf-r': { wide: 0.12 }, world: { far: 0 }, sky: { is: 'city' },
};

/** Somebody is helped, and there is a light about the one who is. */
const helped = (i, at, place = '') => [
  ...(place ? [[place, at - 0.2, 0.4, { up: 1 }]] : []), [NEED[i], at, 0.3, { up: 1, show: 1 }], ...(i === 2 ? [[NEED[i], at, 0, { x: 90, dx: 250 }], [NEED[i], at, 1, { x: 0, dx: 46 }, 'even']] : []),
  [HELP[i], at + 0.1, 0, { up: 1, show: 1, x: -90, dx: -250, z: 0.22, face: 1, pose: 'walks' }], [HELP[i], at + 0.1, 1.1, { x: 0, dx: i === 4 ? -2 : -18 }, 'even'], [HELP[i], at + 1.2, 0, { pose: 'gives' }], [NEED[i], at + 1.7, 0, { pose: 'has' }],
  ['aura', at + 1.6, 0, { up: 1, show: 0, size: 0.2, y: i === 4 ? -60 : i === 5 ? -96 : -60, dx: i === 5 ? 62 : 46 }], ['aura', at + 1.7, 0.7, { show: 0.95, size: 0.5 }, 'pop'], ['aura', at + 3, 0.4, { show: 0 }], [[HELP[i], NEED[i], ...place.split(' ').filter(Boolean)].join(' '), at + 3.1, 0.3, { show: 0 }], [[HELP[i], NEED[i]].join(' '), at + 3.45, 0, { up: 0 }], ...(place ? [[place, at + 3.45, 0, { up: 0 }]] : []),
];

export const beats = [
  // «When the Son of Man comes in his glory, and all the angels with him, he will sit on his glorious throne.»
  { verse: '40.25.31', lasts: 9.4, cues: [
    ['stage', 0, 0.5, { up: 1 }], ['light', 0.3, 0, { up: 1 }], ['light', 0.3, 1.6, { show: 1 }], ['jesus', 0.5, 0.6, { up: 1 }], ...HEAVEN.opens(0.8), ...[...HELP, ...OTHER].flatMap((name, i) => [[name, 2.4 + i * 0.25, 0, { up: 1, pose: 'walks', face: name.startsWith('help') === (i % 2 === 0) ? 1 : -1 }], [name, 2.4 + i * 0.25, 1.8, { x: 0, dx: [-118, 120, -80, 84, -42, 46, -4, 138, 104, -134][i] }, 'even'], [name, 4.2 + i * 0.25, 0, { pose: 'stands', face: 1 }]]),
  ] },
  // «He will part them from one another, as a shepherd parts the sheep from the goats.»
  { verse: '40.25.32', lasts: 12, cues: [
    [`${COURT} rift host ${HELP.join(' ')} ${OTHER.join(' ')}`, 0, 0.5, { show: 0 }], ['sky', 0, 1, 'gold'], ['kve', 0.3, 0.5, { up: 1 }], [[...row('sheep', 4), ...row('goat', 4)].join(' '), 0.5, 0.3, { up: 1 }, 'pop', 0.08], ['shepherd', 0.8, 0.4, { up: 1 }, 'pop'], ['shepherd', 2.2, 0, { pose: 'parts', face: -1 }], ...row('sheep', 4).flatMap((name, i) => [[name, 2.4 + i * 0.25, 0, { face: -1 }], [name, 2.4 + i * 0.25, 1.3, { dx: [-128, -96, -64, -124][i] }, 'even']]), ['shepherd', 3.6, 0, { face: 1 }], ...row('goat', 4).flatMap((name, i) => [[name, 3.4 + i * 0.25, 0, { face: 1 }], [name, 3.4 + i * 0.25, 1.3, { dx: [66, 96, 126, 128][i] }, 'even']]),
    [`kve shepherd ${row('sheep', 4).join(' ')} ${row('goat', 4).join(' ')}`, 6.2, 0.5, { show: 0 }], ['sky', 6, 1, 'city'], [`${COURT} rift host ${HELP.join(' ')} ${OTHER.join(' ')}`, 6.6, 0.5, { show: 1 }], ['jesus', 7.4, 0, { pose: 'points' }], ...apart(7.8), [HELP.join(' '), 9.4, 0, { face: 1 }], [OTHER.join(' '), 9.4, 0, { face: -1 }],
  ] },
  // «I was hungry, and you gave me food; I was thirsty, and you gave me drink; I was a stranger, and you took me in.»
  { verse: '40.25.35', lasts: 11.4, cues: [[`${COURT} rift host ${HELP.join(' ')} ${OTHER.join(' ')}`, 0, 0.4, { show: 0 }], [`rift host stage ${HELP.join(' ')} ${OTHER.join(' ')}`, 0.45, 0, { up: 0 }], ['sky', 0, 1, 'day'], ...helped(0, 0.6), ...helped(1, 4.2), ...helped(2, 7.8, 'home')] },
  // «I was naked, and you clothed me; I was sick, and you looked after me; I was in prison, and you came to me.»
  { verse: '40.25.36', lasts: 11.4, cues: [['home', 0, 0, { up: 0 }], ...helped(3, 0.3), ...helped(4, 3.9, 'bed'), ...helped(5, 7.5, 'cell grid')] },
  // «What you did for one of the least of these brothers and sisters of mine, you did for me.»
  { verse: '40.25.40', lasts: 9.6, cues: [
    ['sky', 0, 2, 'gold'], ...NEED.map((name, i) => [name, 0.3, 0, { up: 1, x: 0, y: 0, dx: [-122, -78, -32, 42, 84, 128][i], z: [0.4, 0.26, 0.46, 0.46, 0.26, 0.4][i], show: 0, face: 1, pose: 'stands' }]), [NEED.join(' '), 0.4, 0.4, { show: 1 }, 'smooth', 0.12], ['aura', 1.6, 0, { up: 1, dx: 4, y: -84, z: 0.4, size: 0.3 }], ['aura', 1.8, 2, { show: 1, size: 1.2 }], ['jesus', 2.6, 0, { up: 1, show: 0, y: 0, dx: 6, z: 0.14, pose: 'heart' }], ['jesus', 2.8, 1.2, { show: 1 }], ['sky', 3, 2, 'sunrise'], ['jesus', 5.6, 0, { pose: 'stands' }],
    ['help-1', 4.4, 0, { up: 1, show: 1, x: -90, dx: -250, z: 0.1, face: 1, pose: 'walks' }], ['help-1', 4.4, 1.3, { x: 0, dx: -74 }, 'even'], ['help-1', 5.7, 0, { pose: 'stands' }],
  ] },
  // «I was hungry, and you gave me nothing …» They go past.
  { verse: '40.25.42', lasts: 11, cues: [
    [`jesus aura help-1 ${NEED.join(' ')}`, 0, 0.5, { show: 0 }], [`${NEED.join(' ')} help-1`, 0.5, 0, { up: 0 }], ['sky', 0, 1.6, 'dusk'], ...[[0, 0], [3, 1], [5, 3]].flatMap(([n, o], k) => { const t = 0.9 + k * 3.3; return [...(n === 5 ? [['cell grid', t - 0.2, 0.3, { up: 1, show: 1 }]] : []), [NEED[n], t, 0, { up: 1, x: 0, dx: n === 5 ? 62 : 46, y: n === 5 ? -42 : 0, z: n === 5 ? 0.337 : 0.24, face: -1, pose: 'sad', show: 0 }], [NEED[n], t, 0.4, { show: 1 }], ['aura', t, 0, { up: 1, dx: n === 5 ? 62 : 46, y: n === 5 ? -96 : -60, z: 0.26, size: 0.5 }], ['aura', t, 0.5, { show: 0.7 }], [OTHER[o], t + 0.3, 0, { up: 1, show: 1, x: -90, dx: -250, z: 0.14, face: 1, pose: 'walks' }], [OTHER[o], t + 0.3, 1, { x: 0, dx: -12 }, 'even'], [OTHER[o], t + 1.3, 0, { pose: 'turns' }], [OTHER[o], t + 1.8, 0, { pose: 'walks' }], [OTHER[o], t + 1.8, 1.2, { x: 120, dx: 260 }, 'even'], ['aura', t + 2, 0.7, { show: 0, size: 0.2 }], [NEED[n], t + 2.9, 0.3, { show: n === 5 ? 1 : 0 }], [OTHER[o], t + 3, 0, { up: 0 }]]; }), ['world', 7, 3, { night: 0.4 }],
  ] },
  // «And these will go away to eternal punishment, but the righteous to eternal life.»
  { verse: '40.25.46', lasts: 8.6, cues: [
    [`cell grid ${NEED.join(' ')} aura`, 0, 0.4, { up: 0 }], ['world', 0, 1, { night: 0 }], ['sky', 0, 1, 'evening'], ['portal darkdoor', 0.3, 0.5, { up: 1 }], ['jesus', 0.3, 0, { up: 1, y: 0, dx: 8, z: 0.5, pose: 'heart' }], ['jesus', 0.4, 0.6, { show: 1 }], ['light', 0.3, 0, { up: 1, dx: 8, y: -80, z: 0.52, size: 0.34 }], ['light', 0.4, 0.8, { show: 0.9 }], [[...HELP, ...OTHER].join(' '), 0.3, 0, { up: 1, show: 1 }], ...apart(0.3, 0), [HELP.join(' '), 0.4, 0, { pose: 'stands' }], [OTHER.join(' '), 0.4, 0, { pose: 'sad', face: 1 }],
    ...HELP.flatMap((name, i) => [[name, 1.8 + i * 0.3, 0, { pose: 'walks', face: SIDE.help[i][0] < -92 ? 1 : -1 }], [name, 1.8 + i * 0.3, 1.6, { dx: -92, z: 0.58, size: i === 1 ? 0.54 : 0.7 }, 'even'], [name, 3.4 + i * 0.3, 0.3, { show: 0 }]]), ...OTHER.flatMap((name, i) => [[name, 2.2 + i * 0.5, 0, { pose: 'walks', face: SIDE.other[i][0] > 106 ? -1 : 1 }], [name, 2.2 + i * 0.5, 1.8, { dx: 106, z: 0.58, size: 0.72 }, 'even'], [name, 4 + i * 0.5, 0.6, { show: 0 }]]),
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  HEAVEN.moves(of, time);
  for (const name of ['light', 'aura']) of(name).size *= 1 + 0.04 * swing(time, 2.2);
  if (beat === PARTED) for (const [i, name] of [...row('sheep', 4), ...row('goat', 4)].entries()) of(name).y -= 3 * Math.abs(swing(time, since > 2.4 && since < 5.5 ? 12 : 2, i));
}
