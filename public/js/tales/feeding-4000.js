// Seven loaves, Mark 8,1–9 and Matthew 15,29–39 (docs/claude/vandring.md). The five thousand have been told of at their
// stop. Here it is the three days, and the bread that goes from hand to hand down the mountain.
import { acts, each, hops, lent, limbs, row, swing } from '../walk-kit.js';

const [HILL, DAYS, SEVEN, HANDS, HOME] = [0, 1, 2, 3, 4];
const ILL = row('ill', 4), PLOTS = row('plot', 8), LOAF = row('loaf', 7), CHAIN = row('hand', 6), BIG = row('korg', 7), BITS = row('bit', 3), GO = row('go', 5);

export const beside = { story: 'metningen-av-de-fire-tusen', verse: '41.8.6 40.15.36', sky: 'day', land: 'galilee' };

export const cast = {
  ...lent('prodigal-son', ['ridge'], { behind: true, over: 0, sharp: 0.5 }), lake: { behind: true, over: 0, sharp: 0.5 }, slope: { is: 'sermon-mount/slope', behind: true, over: 1, sharp: 0.7 }, jesus: acts('jesus', 'sits stands reaches raises=raise+bread breaks=hold gives speaks blesses', { over: 8, lit: true }), 'ill-1': acts('old3', 'lies sits cheers stands', { over: 7 }), 'ill-2': acts('man7', 'waits=backraise wonders cheers', { over: 7 }), 'ill-3': acts('woman5', 'stands speaks cheers', { over: 6 }), 'ill-4': acts('young2', 'leans sits cheers', { over: 7 }),
  ...each(PLOTS, (i) => (i ? { like: 'plot-1', limbs: true, over: 2 } : { is: 'feeding-5000/plot-1', over: 2 })), ...each(LOAF, (i) => (i ? { like: 'loaf-1', limbs: true, over: 13 } : { is: 'jesus-temptation/loaf-1', over: 13 })), cloth: { over: 10 }, 'with-1': acts('peter', 'stands bears=carry+breadbasket holds+bread gives+bread', { over: 7 }), 'with-2': acts('andreas', 'stands holds+bread gives+bread', { over: 7 }),
  ...each(CHAIN, (i) => acts(['young2', 'woman3', 'old', 'woman', 'farmer', 'child2'][i], i === 5 ? 'stands=child reaches=childup eats=childhold+bread' : 'stands reaches gives holds+bread', { over: 8 - 0, lit: false, shadow: 26 })), ...each(BITS, (i) => (i ? { like: 'bit-1', over: 14, lit: true } : { is: 'rich-man-lazarus/crumb-1', over: 14, lit: true, sharp: 1.5 })), ...each(BIG, (i) => (i ? { like: 'korg-1', limbs: true, over: 9, shadow: 40 } : { is: 'feeding-5000/korg-1', over: 9, shadow: 40, sharp: 1.5 })), child: acts('child3', 'stands=child cheers=childup runs=childrun', { over: 8, shadow: 18 }), ...each(GO, (i) => acts(['man4', 'woman2', 'old2', 'woman4', 'child4'][i], i === 4 ? 'walks=childrun' : 'walks', { over: 9 })),
};

export const first = {
  ridge: { z: 1.5 }, lake: { z: 1.3 }, slope: { y: 34, z: 0.3 }, jesus: { dx: 30, y: -16, z: 0.36, face: -1, pose: 'sits' }, 'ill-1': { dx: -58, z: 0.2, pose: 'lies' }, 'ill-2': { dx: -104, z: 0.34, pose: 'waits' }, 'ill-3': { dx: 104, z: 0.32, face: -1 }, 'ill-4': { dx: -18, z: 0.42, pose: 'leans' }, ...each(PLOTS, (i) => ({ dx: [-112, 112, -30, 190, -200, 60, -270, 280][i], z: [0.62, 0.6, 0.82, 0.84, 0.86, 1.06, 0.58, 0.56][i] })), ...each(PLOTS.map((name) => `${name}/bread`), () => ({ show: 0 })), ...each(LOAF, (i) => ({ dx: -66 + i * 22, y: -240, z: 0.19, size: 0.4, show: 0 })), ...each(LOAF.flatMap((name) => [`${name}/stone`, `${name}/steam`]), () => ({ show: 0 })), cloth: { dx: 0, z: 0.2 }, 'with-1': { dx: -96, z: 0.3 }, 'with-2': { dx: 96, z: 0.3, face: -1 },
  ...each(CHAIN, (i) => ({ dx: [-128, -76, -26, 26, 76, 122][i], z: [0.4, 0.36, 0.32, 0.28, 0.24, 0.2][i], face: 1 })), ...each(BITS, () => ({ dx: -128, y: -100, z: 0.19, show: 0, size: 1.1 })), ...each(BIG, (i) => ({ dx: [-158, -80, -2, 76, -122, -42, 38][i], z: [0.44, 0.45, 0.44, 0.45, 0.17, 0.16, 0.17][i], y: -50, size: 0.94 })), ...each(BIG.map((name) => `${name}/full`), () => ({ show: 0, size: 0.4 })), child: { dx: 102, z: 0.2, face: -1 }, ...each(GO, (i) => ({ dx: [-60, -10, 40, 90, 120][i], z: 0.24 + (i % 2) * 0.06 })), world: { far: 0 }, sky: { is: 'day' },
};
const GROUND = 'ridge lake slope';

export const beats = [
  // «They had with them the lame, the blind, the mute … and laid them at his feet, and he healed them.»
  { verse: '40.15.30-31', lasts: 10.6, cues: [
    [GROUND, 0, 0.5, { up: 1 }], ['jesus', 0.5, 0.4, { up: 1 }], [PLOTS.slice(0, 3).join(' '), 0.6, 0.4, { up: 1 }, 'smooth', 0.1], [ILL.join(' '), 0.9, 0.4, { up: 1 }, 'pop', 0.15], ['jesus', 2, 0, { pose: 'reaches' }], ['ill-1', 3, 0, { pose: 'sits' }], ['ill-1', 3.9, 0, { pose: 'cheers' }], ['ill-1', 3.9, 0.3, { dx: -62 }, 'pop'], ['ill-2', 4.8, 0, { pose: 'wonders' }], ['ill-2', 6, 0, { pose: 'cheers' }], ['ill-3', 5.8, 0, { pose: 'speaks' }], ['ill-3', 7.2, 0, { pose: 'cheers' }], ['ill-4', 6.8, 0, { pose: 'sits' }], ['ill-4', 7.4, 0, { pose: 'cheers' }], ['jesus', 5, 0, { pose: 'blesses' }], ['jesus', 8, 0, { pose: 'sits' }],
  ] },
  // «They have been with me for three days already, and have nothing to eat.»
  { verse: '41.8.1-3 40.15.32', lasts: 9.6, cues: [
    [ILL.join(' '), 0, 0.5, { up: 0 }], [PLOTS.slice(3).join(' '), 0.2, 0.5, { up: 1 }, 'smooth', 0.1], ['jesus', 0.2, 0, { pose: 'speaks' }], ...['dusk', 'starry', 'dawn', 'day', 'dusk', 'starry', 'dawn', 'day'].map((sky, i) => ['sky', 0.5 + i * 0.85, 0.7, sky]), ['world', 1.2, 0.6, { night: 0.3 }], ['world', 2.4, 0.6, { night: 0 }], ['world', 4.6, 0.6, { night: 0.3 }], ['world', 5.8, 0.6, { night: 0 }], ['jesus', 3, 0, { pose: 'blesses' }], ['jesus', 7.2, 0, { pose: 'speaks' }], ['with-1 with-2', 7, 0.4, { up: 1 }],
  ] },
  // «How many loaves do you have?» «Seven.»
  { verse: '41.8.5-6 40.15.34-36', lasts: 11.6, cues: [
    ['jesus', 0.2, 0, { pose: 'stands', face: 1 }], ['jesus', 0.2, 0.6, { dx: 0, y: 0, z: 0.32 }], ['cloth', 0.4, 0.4, { up: 1 }, 'pop'], ...LOAF.flatMap((name, i) => [[name, 1 + i * 0.5, 0, { up: 1, show: 1 }], [name, 1 + i * 0.5, 0.32, { y: i % 2 ? -18 : -8 }, 'fall'], [name, 1.33 + i * 0.5, 0.25, { size: 0.46 }, 'ring']]), ['world', 0, 0, { at: 'cloth', up: 50 }], ['world', 0.6, 1.6, { zoom: 1.3 }], ['loaf-4', 5.2, 0.5, { y: -96, show: 0 }], ['jesus', 5.6, 0, { pose: 'raises' }], ['jesus', 7.6, 0, { pose: 'breaks' }], ['world', 7.4, 1.6, { zoom: 1 }], ['with-1', 8.6, 0, { pose: 'gives' }], ['with-2', 9, 0, { pose: 'gives' }], ['jesus', 9, 0, { pose: 'gives' }], [LOAF.join(' '), 9, 0.5, { show: 0 }, 'smooth', 0.08], ['jesus', 10.2, 0, { face: -1 }],
  ] },
  // «He gave them to his disciples to hand out, and they handed them out to the crowd.»
  { verse: '41.8.6-8 40.15.36-37', lasts: 13, cues: [
    ['cloth with-1 with-2', 0, 0.4, { up: 0 }], ['jesus', 0.2, 0, { face: 1, pose: 'gives' }], ['jesus', 0.2, 0.7, { dx: -160, x: -20, z: 0.48 }], [CHAIN.join(' '), 0.5, 0.4, { up: 1 }, 'pop', 0.08], ...CHAIN.flatMap((name, i) => [0, 1, 2].flatMap((n) => { const at = 1.6 + n * 2.2 + i * 0.5; return [[name, at, 0, { pose: 'reaches', face: i === 5 ? -1 : 1 }], ...(i < 5 ? [[name, at + 0.5, 0, { pose: n === 2 ? 'holds' : 'stands' }]] : [[name, at + 0.5, 0, { pose: 'eats' }]])]; })), ...BITS.flatMap((name, n) => [[name, 1.5 + n * 2.2, 0, { up: 1, show: 1, dx: -138, y: -112 }], ...[0, 1, 2, 3, 4].map((i) => [name, 1.6 + n * 2.2 + i * 0.5, 0.45, { dx: [-94, -42, 10, 62, 112][i], y: [-100, -104, -100, -94, -74][i] }]), [name, 4.2 + n * 2.2, 0.2, { show: 0 }]]), ...PLOTS.flatMap((name, i) => [[`${name}/bread`, 3 + i * 0.75, 0, { size: 0.4 }], [`${name}/bread`, 3 + i * 0.75, 0.4, { show: 1, size: 1 }, 'pop']]), ['sky', 7, 4, 'gold'],
  ] },
  // «They ate and were filled, and they gathered up seven baskets of pieces that were left over.»
  { verse: '41.8.8-9 40.15.37-39', lasts: 13, cues: [
    [CHAIN.join(' '), 0, 0.4, { up: 0 }], ['jesus', 0.2, 0, { pose: 'stands' }], ['jesus', 0.2, 0.9, { dx: -20, x: 0, z: 0.46 }], ...BIG.flatMap((name, i) => [[name, 0.8 + i * 0.5, 0, { up: 1 }], [name, 0.8 + i * 0.5, 0.34, { y: 0 }, 'fall'], [`${name}/full`, 1.2 + i * 0.5, 0.4, { show: 1, size: 1 }, 'pop']]), ['child', 4.6, 0.4, { up: 1 }, 'pop'], ['child', 5.2, 0, { pose: 'runs' }], ['child', 5.2, 1, { dx: 66 }, 'even'], ['child', 6.2, 0, { pose: 'cheers' }], ['child', 6.2, 0.3, { y: -74, z: 0.34, size: 0.9 }, 'out'], ['jesus', 6.6, 0, { pose: 'blesses' }], [GO.join(' '), 7.2, 0.4, { up: 1 }, 'smooth', 0.1], ...GO.map((name, i) => [name, 7.4 + i * 0.1, 4, { dx: 300 + i * 30, x: 90 }, 'even']), ['sky', 6, 4, 'dusk'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === HILL && since > 7.4) hops(of, ILL, time, 9);
  if (beat === HOME && since > 6.5) of('child').y -= 6 * Math.abs(swing(time, 5.2));
}
