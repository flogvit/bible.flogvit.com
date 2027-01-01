// The rich fool, Luke 12,16–21 (docs/claude/vandring.md). The barns are larger and larger, and he counts years. Then the
// lamp by his bed goes out, and the corn is as it was.
import { comes, each, goes, leaves, lent, row, says, swing, thump, toss } from '../walk-kit.js';

const [YIELDS, THINKS, BUILDS, RESTS, TONIGHT, LEFT] = [0, 1, 2, 3, 4, 5];
const [HEAPS, HEIRS] = [row('corn', 5), row('heir', 4)];
const WHO = ['man7', 'woman5', 'young3', 'old'];
const OUT = 'ridge groves track';

export const beside = { story: 'lignelsen-om-den-rike-narren', verse: '42.12.18', sky: 'day', land: 'field' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 1, sharp: 0.5 }), wheat: { is: 'ruth/wheat', behind: true, over: 2, sharp: 0.8 }, barn: { is: 'weeds/barn', behind: true, lit: 'light spill', over: 3 }, ...each(HEAPS, (i) => (i ? { like: 'corn-1', over: 6 } : { is: 'rich-fool/corn', over: 6 })), corn: { over: 6 },
  man: { is: { stands: 'rich.stand', glad: 'rich.raise', wonders: 'rich.heart', points: 'rich.point', sits: 'rich.sit', sleeps: 'rich.lie:purple/saffron', drinks: 'rich.sitraise' }, over: 9, shadow: 32, lit: true }, 'worker-1': { is: { carries: 'servant.carry+sheaf', strikes: 'servant.strike+hammer', walks: 'servant.walk' }, over: 7, shadow: 30 }, 'worker-2': { is: { carries: 'slave.carry+sheaf', strikes: 'slave.strike+hammer', walks: 'slave.walk' }, over: 7, shadow: 30 }, full: { thinks: 'grainheap@80,110*.9 > !#barn', tail: 'middle', over: 30 }, years: { thinks: '#goblet #bread #sun&#moon', tail: 'middle', over: 30 },
  room: { is: 'last-supper/loft', behind: true, over: -4, sharp: 0.6, travels: 60 }, bed: { is: 'bed@80,110*2.2', over: 4 }, bedlamp: { over: 7, lit: true }, light: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 }, view: { is: 'weeds/barn', behind: true, over: -2, limbs: false }, ...each(HEIRS, (i) => ({ is: { walks: `${WHO[i]}.walk`, carries: `${WHO[i]}.carry+sack` }, over: 8, shadow: 28 })),
};
for (const name of HEAPS) cast[name] = { like: 'corn', over: 6 };
delete cast.view;

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, wheat: { z: 0.6 }, barn: { dx: 64, z: 0.48, size: 0.5 }, 'barn/light': { show: 0 }, 'barn/spill': { show: 0 }, corn: { show: 0 }, ...each(HEAPS, (i) => ({ dx: [-4, 34, 76, 114, 60][i], z: [0.3, 0.24, 0.3, 0.26, 0.14][i], size: 0.1 })), man: { dx: -104, z: 0.22 }, 'worker-1': { dx: -250, x: -90, z: 0.36 }, 'worker-2': { dx: -250, x: -90, z: 0.18 }, full: { dx: -70, y: -160, z: 0.2, size: 0.1 }, years: { dx: -6, y: -150, z: 0.3, size: 0.1 },
  room: { z: 0.7 }, bed: { dx: 8, z: 0.34 }, bedlamp: { dx: -116, z: 0.24 }, 'bedlamp/smoke': { show: 0, size: 0.4 }, light: { dx: -116, y: -100, z: 0.3, size: 0.8, show: 0 }, ...each(HEIRS, (i) => ({ z: [0.16, 0.3, 0.1, 0.24][i] })), world: { far: 0 }, sky: { is: 'day' },
};

const fills = (name, at, size = 0.9) => [[name, at, 0, { up: 1, show: 1 }], [name, at, 0.5, { size }, 'pop']];

export const beats = [
  // «The land of a rich man gave a good crop.»
  { verse: '42.12.16', lasts: 8.4, cues: [
    [OUT, 0, 0.5, { up: 1 }], ['wheat', 0.3, 0.6, { up: 1 }], ['barn', 0.6, 0.4, { up: 1 }, 'pop'], ['man', 0.9, 0.4, { up: 1 }, 'pop'], ...[0, 1, 2, 3].flatMap((i) => { const who = `worker-${(i % 2) + 1}`; const t = 1.4 + i * 1.4; return [[who, t, 0, { up: 1, show: 1, x: -90, dx: -250, face: 1, pose: 'carries' }], [who, t, 1.3, { x: 0, dx: [10, 44, 78, 108][i] }, 'even'], ...fills(HEAPS[i], t + 1.3), [who, t + 1.5, 0.3, { show: 0 }]]; }), ['man', 4.6, 0, { pose: 'glad' }],
  ] },
  // «What shall I do? I have nowhere to put my crops.»
  { verse: '42.12.17', lasts: 7.6, cues: [
    ['worker-1 worker-2', 0, 0, { up: 0 }], ['man', 0.2, 0, { pose: 'stands' }], ...fills('corn-5', 0.4, 1), ['barn', 1.2, 0.15, { size: 0.54 }], ['barn', 1.35, 0.3, { size: 0.5 }], ['man', 1.6, 0, { pose: 'wonders' }], ...says('full', 2, 3.6, 3, 0.4), ['man', 5.8, 0, { pose: 'points' }],
  ] },
  // «I will pull down my barns and build larger ones.»
  { verse: '42.12.18', lasts: 11, cues: [
    ...[0, 1].flatMap((n) => { const t = 0.2 + n * 4.2; return [['worker-1', t, 0, { up: 1, show: 1, x: 0, dx: [16, -14][n], z: 0.44, face: 1, pose: 'strikes' }], ['worker-2', t, 0, { up: 1, show: 1, x: 0, dx: [120, 134][n], z: 0.44, face: -1, pose: 'strikes' }], ['barn', t + 0.9, 0.5, { size: [0.3, 0.44][n], show: 0 }, 'fall'], ...thump(t + 1.3, 6), ['barn', t + 2, 0, { dx: [66, 56][n] }], ['barn', t + 2, 0.7, { size: [0.95, 1.5][n], show: 1 }, 'pop'], ...thump(t + 2.3, 4)]; }), ['worker-1 worker-2', 7.8, 0.3, { show: 0 }], ...HEAPS.flatMap((name, i) => [[name, 7.6 + i * 0.4, 0.5, { dx: 56, z: 0.47, size: 0.5 }], [name, 8 + i * 0.4, 0.2, { show: 0 }]]), ['man', 1, 0, { pose: 'points' }], ['man', 9.4, 0, { pose: 'glad' }], ['sky', 6, 4, 'gold'],
  ] },
  // «You have plenty laid up for many years. Rest, eat, drink and be merry.»
  { verse: '42.12.19', lasts: 9.4, cues: [
    [`${OUT} wheat barn`, 0, 0.4, { up: 0 }], ['sky', 0, 0.5, 'night'], ['world', 0, 0, { bare: 1, night: 0.3 }], ['room bed bedlamp', 0.3, 0.4, { up: 1 }], ['light', 0.4, 0, { up: 1 }], ['light', 0.4, 0.8, { show: 1 }], ['man', 0, 0.3, { show: 0 }], ['man', 0.5, 0, { dx: -18, y: -56, z: 0.33, pose: 'drinks', face: 1 }], ['man', 0.5, 0.4, { show: 1 }], ...says('years', 1.4, 5.2, 3, 0.7), ['man', 7.2, 0, { pose: 'sleeps', y: -70 }],
  ] },
  // «You fool! This very night your life is asked back from you.»
  { verse: '42.12.20', lasts: 9, cues: [
    ['world', 0, 2, { night: 0.45 }], ['bedlamp/flame', 1, 1.6, { size: 0.6 }], ['light', 1, 1.6, { size: 0.5 }], ['world', 0.6, 0, { at: 'bedlamp', up: 80 }], ['world', 0.8, 2.4, { zoom: 1.35 }], ['bedlamp/flame', 3.6, 0.5, { size: 0.1, show: 0 }], ['light', 3.6, 0.5, { size: 0.1, show: 0 }], ['world', 3.6, 0.5, { night: 0.74 }], ['bedlamp/smoke', 4, 0.3, { show: 0.8 }], ['bedlamp/smoke', 4, 3.4, { size: 1.3, y: -24 }, 'out'], ['bedlamp/smoke', 5.8, 1.6, { show: 0 }], ['man', 4, 2, { show: 0 }], ['world', 6.6, 1.6, { zoom: 1 }],
  ] },
  // «And what you have prepared, whose will it be?»
  { verse: '42.12.20', lasts: 10, cues: [
    ['room bed bedlamp light man', 0, 0.4, { up: 0 }], ['world', 0, 0.8, { bare: 0, night: 0 }], ['sky', 0, 1, 'morning'], [OUT, 0.3, 0.4, { up: 1 }], ['barn', 0.4, 0, { dx: 20 }], ['barn', 0.4, 0.5, { up: 1 }], ...HEAPS.map((name, i) => [name, 0.6, 0, { show: 1, dx: [-40, -4, 32, 68, 104][i], z: [0.34, 0.28, 0.34, 0.28, 0.34][i] }]), [HEAPS.join(' '), 0.7, 0.4, { size: 0.8 }, 'pop', 0.1], ...HEIRS.flatMap((name, i) => { const from = i % 2 ? 1 : -1; const t = 2 + i * 1.2; return [...comes(name, t, 1.3, [-60, 92, -14, 54][i], 'carries', from), [HEAPS[[0, 4, 1, 3][i]], t + 1.3, 0.4, { size: 0.1, show: 0 }], [name, t + 1.7, 0, { face: from }], [name, t + 1.7, 1.5, { dx: from * 260, x: from * 130 }, 'even'], [name, t + 3.2, 0, { up: 0 }]]; }),
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === YIELDS) of('wheat').dx += 4 * swing(time, 1.1);
  if (beat === BUILDS) for (const [i, name] of ['worker-1', 'worker-2'].entries()) of(name).turn = 7 * swing(time, 7, i * 2);
  of('bedlamp/flame').size *= 1 + 0.07 * swing(time, 8); of('light').size *= 1 + 0.03 * swing(time, 3.1);
  if ((beat === RESTS && since > 7.2) || beat === TONIGHT) of('man').y += 1.2 * swing(time, 1.8);
  if (beat === LEFT) of('wheat').dx += 3 * swing(time, 1.1);
}
