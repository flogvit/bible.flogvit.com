// The lost sheep, Luke 15,4–7 and Matthew 18,12–14 (docs/claude/vandring.md). A hundred are counted in front of the
// reader, so that the one that is missing is seen before anybody says it. The last dot is lit when it comes home.
import { comes, each, glows, HALO, HEAVEN, holds, hops, lent, row, sound, swing, VOICE } from '../walk-kit.js';

const [COUNTS, SEEKS, FINDS, HOME, JOY] = [0, 1, 2, 3, 4];
const [FLOCK, INSIDE, LINES] = [row('sheep', 6), row('inside', 5), Array.from({ length: 10 }, (_, i) => `count/r${i + 1}`)];

export const beside = { story: 'den-bortkomne-sauen', verse: '42.15.4 40.18.12', sky: 'evening', land: 'hills' };

export const cast = {
  ...lent('walking-water', ['peak'], { behind: true, sharp: 0.3 }), ridge: { is: 'prodigal-son/ridge', behind: true, over: 1, sharp: 0.45 }, groves: { is: 'prodigal-son/groves', behind: true, over: 1, sharp: 0.5 }, track: { is: 'prodigal-son/track', behind: true, over: 1, sharp: 0.5, travels: 260 }, kve: { is: 'good-shepherd/kve', behind: true, over: 4, travels: 90 },
  count: { over: 1, lit: true, sharp: 1.3 }, ...each(INSIDE, (i) => ({ is: 'good-shepherd/sheep-1', behind: true, over: 2, limbs: false })), ...each(FLOCK, () => ({ is: 'good-shepherd/sheep-1', over: 6 })),
  shepherd: { is: { counts: 'shepherd.point', stands: 'shepherd.stand', looks: 'shepherd.back', seeks: 'shepherd.walk+lamp', calls: 'shepherd.raise', climbs: 'shepherd.up', tends: 'shepherd.reach', holds: 'shepherd.hold', walks: 'shepherd.walk', glad: 'shepherd.raise' }, over: 8, shadow: 30, lit: true },
  ...HALO, ...VOICE, bleat: { is: 'david-goliath/voice', over: 9 }, cliff: { behind: true, over: 2, sharp: 0.8 }, bush: { behind: true, over: 5 }, lost: { is: 'good-shepherd/lamb', over: 6, lit: true }, twigs: { over: 7 }, carried: { over: 7, lit: true }, hooves: { over: 9, lit: true },
  'friend-1': { is: { stands: 'woman.stand', glad: 'woman.raise' }, over: 6, shadow: 30 }, 'friend-2': { is: { stands: 'man.stand', glad: 'man.raise' }, over: 5, shadow: 30 }, 'friend-3': { is: { stands: 'child.stand', glad: 'child.raise' }, over: 7, shadow: 24 }, 'friend-4': { is: { stands: 'old2.stand', glad: 'old2.raise' }, over: 5, shadow: 30 },
  ...HEAVEN.cast,
};

export const first = {
  peak: { z: 2.3, size: 1.3 }, ridge: { z: 1.5 }, groves: { z: 0.95 }, track: { z: 0.66 }, kve: { z: 0.34 }, count: { dx: -14, y: -262, z: 0.3, size: 1.12 }, ...each(LINES, () => ({ show: 0 })), 'count/gap': { show: 0 }, 'count/last': { show: 0 },
  ...each(INSIDE, (i) => ({ dx: [-128, -62, 48, 118, 184][i], z: 0.74 + (i % 2) * 0.1, size: 0.72, face: i % 2 ? -1 : 1, y: 0 })), ...each(FLOCK, () => ({ dx: -250, z: 0.1, size: 0.46 })), shepherd: { dx: 84, z: 0.28, face: -1, pose: 'counts' },
  halo: { z: 0.3, show: 0 }, voice: { z: 0.3 }, bleat: { z: 0.3 }, cliff: { dx: 60, z: 0.36 }, bush: { dx: 116, y: -104, z: 0.35, size: 0.9 }, twigs: { dx: 116, y: -104, z: 0.33, size: 0.9 }, lost: { dx: 112, y: -106, z: 0.34, size: 0.42, face: -1 },
  'friend-1': { dx: -106, z: 0.3 }, 'friend-2': { dx: 112, z: 0.34, face: -1 }, 'friend-3': { dx: -58, z: 0.14, size: 0.74 }, 'friend-4': { dx: 64, z: 0.44, face: -1 }, ...HEAVEN.first,
  world: { far: 0 }, sky: { is: 'evening' },
};

export const beats = [
  // «Which of you, if he has a hundred sheep and loses one of them …»
  { verse: '42.15.4 40.18.12', lasts: 9, cues: [
    ['ridge groves track', 0, 0.5, { up: 1 }], ['kve', 0.2, 0.5, { up: 1 }], ['shepherd', 0.4, 0.4, { up: 1 }, 'pop'], [FLOCK.join(' '), 0.6, 0, { up: 1 }], ['count', 0.8, 0, { up: 1 }], [LINES.join(' '), 1.2, 0.3, { show: 1 }, 'smooth', 0.4], [INSIDE.join(' '), 2, 0.4, { up: 1 }, 'pop', 0.7], [FLOCK.join(' '), 5.4, 0.3, { show: 0 }],
    ['count/gap', 5.5, 0.3, { show: 1 }], ['shepherd', 5.9, 0, { pose: 'stands' }], ...[6, 6.9].flatMap((at) => [['count/gap', at, 0.25, { size: 1.9 }], ['count/gap', at + 0.25, 0.4, { size: 1 }]]), ['shepherd', 7.4, 0, { pose: 'looks' }], ['sky', 2, 4, 'night'],
    ['world', 5.4, 0, { at: 'count', up: -6 }], ['world', 5.4, 1.2, { zoom: 1.5 }], ['world', 7.6, 1.2, { zoom: 1 }],
  ] },
  // «… does he not leave the ninety-nine and go after the lost one until he finds it?»
  { verse: '42.15.4 40.18.12', lasts: 14, cues: [
    ['count', 0.1, 0.5, { show: 0 }], ['shepherd', 0.2, 0, { pose: 'seeks', face: 1 }], ['halo', 0.2, 0, { up: 1 }], ['halo', 0.3, 0.6, { show: 1 }], ['shepherd', 0.3, 2, { dx: 250, x: 40 }, 'even'], ['shepherd', 2.4, 0, { dx: -250, x: -40, z: 0.3 }], [`kve ${INSIDE.join(' ')}`, 2.2, 1, { dx: -620 }], [`kve ${INSIDE.join(' ')}`, 3.2, 0, { up: 0 }], ['peak', 2.3, 0.7, { up: 1 }], ['world', 2.6, 1, { night: 0.2 }],
    ['shepherd', 2.5, 2.2, { dx: -30, x: 0 }, 'even'], ['peak', 3.2, 9, { dx: -130 }, 'even'], ['ridge', 3.2, 9, { dx: -240 }, 'even'], ['groves', 3.2, 9, { dx: -420 }, 'even'], ['track', 3.2, 9, { dx: -560 }, 'even'],
    ['shepherd', 5, 0, { pose: 'calls' }], ...sound(5.1, { dx: 20, y: -150 }), ['shepherd', 6.4, 0, { pose: 'seeks' }], ['shepherd', 8, 0, { pose: 'calls', face: -1 }], ...sound(8.1, { dx: -70, y: -150 }), ['shepherd', 9.6, 0, { pose: 'looks' }],
    ['bleat', 11, 0, { up: 1, dx: 150, y: -210 }], ...[1, 2, 3].flatMap((n) => [[`bleat/w${n}`, 11 + n * 0.22, 0, { size: 0.15, show: 0.9 }], [`bleat/w${n}`, 11.02 + n * 0.22, 1, { size: 0.9, show: 0 }, 'out']]), ['shepherd', 11.9, 0, { pose: 'seeks', face: 1 }], ['shepherd', 12, 1.9, { dx: 250, x: 40 }, 'even'],
  ] },
  // «And when he has found it, he is glad and lays it on his shoulders.»
  { verse: '42.15.5 40.18.13', lasts: 11, cues: [
    ['groves', 0, 0.6, { up: 0 }], ['cliff', 0, 0.7, { up: 1 }], ['bush twigs', 0.4, 0.4, { up: 1 }], ['lost', 0.5, 0.3, { up: 1 }], ...comes('shepherd', 0.5, 1.6, -84, 'looks', -1, 'seeks'), ['halo', 0.5, 0, { up: 1 }], ['shepherd', 2.8, 0, { pose: 'climbs' }], ['shepherd', 2.9, 0.8, { dx: -44, y: -46, z: 0.33 }], ['shepherd', 3.9, 0.8, { dx: 26, y: -96, z: 0.33 }], ['shepherd', 4.8, 0, { pose: 'tends' }],
    ['twigs/front', 5, 0.3, { turn: -16 }], ['twigs/front', 5.4, 0.3, { turn: 12 }], ['twigs', 5.8, 0.4, { dx: 190, y: -40, turn: 60, show: 0 }], ['lost', 6.3, 0.5, { dx: 44, y: -196 }, 'out'], ['lost', 6.9, 0, { show: 0 }], ['carried hooves', 6.9, 0, { up: 1 }], ['shepherd', 6.9, 0, { pose: 'holds', face: -1 }], ['shepherd', 6.9, 0.16, { y: -90 }], ['shepherd', 7.06, 0.3, { y: -96 }, 'pop'],
    ['world', 1.6, 0, { at: 'lost', up: 20 }], ['world', 3.6, 1.6, { zoom: 1.35 }], ['world', 7.8, 1, { zoom: 1 }], ['shepherd', 8.2, 0, { pose: 'walks' }], ['shepherd', 8.2, 1, { dx: -60, y: -40 }, 'even'], ['shepherd', 9.2, 1.7, { dx: -250, x: -60, y: 0 }, 'even'],
  ] },
  // «And when he comes home, he calls together his friends and neighbours.»
  { verse: '42.15.6 40.18.13', lasts: 10, cues: [
    ['cliff bush peak', 0, 0.6, { up: 0 }], ['world', 0, 1.2, { night: 0 }], ['sky', 0, 3, 'dawn'], ['ridge groves track', 0, 0, { dx: 0 }], ['groves', 0.1, 0.5, { up: 1 }], ['kve', 0.3, 0, { dx: 0 }], ['kve', 0.3, 0.5, { up: 1 }], ...each2(INSIDE), ['halo', 0, 0.4, { show: 0 }],
    ['carried hooves', 0.6, 0, { up: 1 }], ['shepherd', 0.6, 0, { dx: 250, x: 50, z: 0.9, face: -1, y: 0, pose: 'walks' }], ['shepherd', 0.6, 3, { dx: 60, x: 0, z: 0.86 }, 'even'], ['shepherd', 3.6, 1.6, { dx: 20, z: 0.3 }, 'even'], ['count', 5.2, 0, { show: 0 }], ['count', 5.3, 0.5, { show: 1 }], ['shepherd', 6.4, 0, { pose: 'counts', face: 1 }], ['carried hooves', 6.4, 0, { up: 0 }], ['lost', 6.4, 0, { up: 1, show: 1, dx: 34, y: -100, z: 0.36, size: 0.42, face: 1 }], ['lost', 6.5, 0.6, { dx: 52, y: -44, z: 0.5 }, 'fall'],
    ['count/last', 7.2, 0, { show: 1, size: 0.1 }], ['count/last', 7.2, 0.5, { size: 1.9 }, 'pop'], ['count/last', 7.8, 0.4, { size: 1 }], ['count/gap', 7.2, 0.6, { size: 2.4, show: 0 }],
  ] },
  // «There will be joy in heaven.»
  { verse: '42.15.7 40.18.14', lasts: 9.4, cues: [
    ['count', 0.1, 0.5, { show: 0 }], ['count', 0.7, 0, { up: 0 }], ['sky', 0.4, 2.4, 'sunrise'], ['shepherd', 0.2, 0, { pose: 'glad' }], ['friend-1', 0.3, 0.4, { up: 1 }, 'pop'], ['friend-2', 0.6, 0.4, { up: 1 }, 'pop'], ['friend-3', 0.9, 0.4, { up: 1 }, 'pop'], ['friend-4', 1.2, 0.4, { up: 1 }, 'pop'], ['friend-1 friend-2 friend-3 friend-4', 1.8, 0, { pose: 'glad' }, 'smooth', 0.2],
    ...HEAVEN.opens(2.6),
  ] },
];
/** Those who were left stand in the fold as they did. */
function each2(names) { return names.flatMap((name, i) => [[name, 0.5, 0, { dx: [-128, -62, 48, 118, 184][i] }], [name, 0.5 + i * 0.1, 0.4, { up: 1 }, 'pop']]); }

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === COUNTS) FLOCK.forEach((name, i) => {
    const u = ((since - 0.6) * 0.5 + i / FLOCK.length) % 1;
    Object.assign(of(name), { dx: -230 + 238 * u, z: 0.06 + 0.4 * u * u, y: -9 * Math.abs(Math.sin(u * 22)), show: of(name).show * (u > 0.94 ? (1 - u) / 0.06 : 1) });
  });
  glows(of, 'shepherd', time);
  for (const name of ['carried', 'hooves']) holds(of, 'shepherd', name, 0, 0, 0);
  if (beat === FINDS && since < 6.3) { of('lost').dx += 1.6 * swing(time, 19); of('twigs').turn += 1.5 * swing(time, 9); }
  INSIDE.forEach((name, i) => { of(name).y -= (beat === JOY ? 12 : beat === HOME && since > 6.4 ? 9 : 2.5) * Math.abs(swing(time, beat === JOY ? 6 : 1.7, i)); });
  if (beat === JOY && since > 1.8) hops(of, ['friend-1', 'friend-2', 'friend-3', 'friend-4', 'shepherd'], time);
  if (beat === JOY) HEAVEN.moves(of, time);
}
