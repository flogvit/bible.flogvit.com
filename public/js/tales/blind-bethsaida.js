// The blind man in Bethsaida, Mark 8,22–26 (docs/claude/vandring.md). He is led by the hand out of the village. Then he
// sees people, and they look like trees that walk. It takes two times.
import { acts, each, lent, row, swing } from '../walk-kit.js';

const [LED, TREES, CLEAR, HOME] = [0, 1, 2, 3];
const TREES4 = row('tree', 4), FOLK = row('folk', 4), BLOOM = row('bloom', 4);

export const beside = { story: 'den-blinde-i-betsaida', verse: '41.8.24', sky: 'day', land: 'galilee' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), house: { is: 'peter-vision/house', behind: true, over: 2 }, man: acts('old2', 'walks=walk+staff stands waits looks=reach cheers wonders follows=walk', { over: 8 }), jesus: acts('jesus', 'walks stands reaches gives', { over: 7, lit: true }), ...each(row('with', 2), (i) => acts(['woman2', 'man9'][i], 'stands points', { over: 5 })), lids: { is: 'jerusalem-falls/lids', over: 60, sharp: 0.5, travels: 200 },
  haze: { is: 'creation/haze', over: 40 }, ...each(TREES4, (i) => (i ? { like: 'tree-1', limbs: true, over: 6 } : { over: 6 })), ...each(FOLK, (i) => acts(['man4', 'woman5', 'farmer', 'child4'][i], i === 3 ? 'walks=childrun cheers=childup' : 'walks cheers', { over: 6, shadow: 24 })), ...each(BLOOM, (i) => ({ is: `day-3/bloom-${i + 1}`, over: 4 })), fly: { is: 'day-6/spark-1', over: 9 },
};
delete cast.haze; delete cast.fly;

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, house: { dx: 96, z: 0.62 }, man: { dx: 64, z: 0.28, face: -1, pose: 'waits' }, jesus: { dx: 8, z: 0.27, pose: 'stands' }, ...each(row('with', 2), (i) => ({ dx: [112, 142][i], z: [0.38, 0.32][i], face: -1 })), lids: { z: 0.05 }, 'lids/top': { y: -700 }, 'lids/bottom': { y: 700 }, ...each(TREES4, (i) => ({ dx: [-250, -210, 250, 290][i], x: [-60, -60, 60, 60][i], z: [0.4, 0.22, 0.5, 0.3][i], size: [0.86, 0.9, 0.84, 0.56][i], face: i > 1 ? -1 : 1 })), ...each(FOLK, (i) => ({ z: [0.4, 0.22, 0.5, 0.3][i], show: 0, face: i > 1 ? -1 : 1, pose: 'walks' })), ...each(BLOOM, (i) => ({ dx: [-118, -60, 62, 116][i], z: [0.2, 0.12, 0.14, 0.22][i], size: 0.1, show: 0 })), world: { far: 0 }, sky: { is: 'day' },
};
const LAND = 'ridge groves track';

export const beats = [
  // «He took the blind man by the hand and led him out of the village.»
  { verse: '41.8.22-23', lasts: 8.6, cues: [
    [LAND, 0, 0.5, { up: 1 }], ['house', 0.2, 0.5, { up: 1 }], ['with-1 with-2', 0.5, 0.4, { up: 1 }, 'pop', 0.1], ['man', 0.7, 0.4, { up: 1 }, 'pop'], ['jesus', 1, 0.4, { up: 1 }], ['with-1', 1.6, 0, { pose: 'points' }], ['jesus', 2.4, 0, { pose: 'reaches' }], ['jesus', 3.4, 0, { pose: 'walks', face: -1 }], ['man', 3.4, 0, { pose: 'walks' }], ['jesus', 3.4, 3.4, { dx: -62 }, 'even'], ['man', 3.5, 3.4, { dx: -6 }, 'even'], ['house', 3.4, 3.4, { dx: 250, x: 40 }, 'even'], ['with-1 with-2', 3.4, 3.4, { dx: 290, x: 50 }, 'even'], ['jesus', 6.8, 0, { pose: 'stands', face: 1 }], ['man', 6.9, 0, { pose: 'waits' }],
  ] },
  // «Do you see anything?» «I see people. They look like trees, and they are walking.»
  { verse: '41.8.23-24', lasts: 14, cues: [
    ['jesus', 0.3, 0, { pose: 'reaches' }], ['jesus', 0.3, 0.4, { dx: -48 }], ['world', 0, 0, { at: 'man', up: 90 }], ['world', 0.3, 1.8, { zoom: 1.5 }], ['lids', 2, 0, { up: 1 }], ['lids/top', 2.1, 0.5, { y: 0 }], ['lids/bottom', 2.1, 0.5, { y: 0 }], [`jesus man house with-1 with-2`, 2.8, 0, { up: 0 }], ['world', 2.8, 0, { zoom: 1 }], ['sky', 2.7, 0.3, 'fog'], ['lids/top', 3.6, 0.7, { y: -60 }], ['lids/bottom', 3.6, 0.7, { y: 60 }], ['lids/top', 4.5, 0.25, { y: -6 }], ['lids/bottom', 4.5, 0.25, { y: 6 }], ['lids/top', 5, 1.2, { y: -700 }], ['lids/bottom', 5, 1.2, { y: 700 }], [TREES4.join(' '), 3, 0, { up: 1, steps: 1, jumps: 4 }], ...TREES4.map((name, i) => [name, 5, 6.4, { dx: [-20, 100, -104, 44][i], x: 0 }, 'even']), [TREES4.join(' '), 11.4, 0, { steps: 0 }],
  ] },
  // «He laid his hands on his eyes again. Then he saw clearly.»
  { verse: '41.8.25', lasts: 11.4, cues: [
    ['lids/top', 0.3, 0.5, { y: 0 }], ['lids/bottom', 0.3, 0.5, { y: 0 }], ['sky', 0.9, 0.3, 'morning'], [TREES4.join(' '), 0.9, 0, { show: 0.999 }], ['lids/top', 2, 1.1, { y: -700 }], ['lids/bottom', 2, 1.1, { y: 700 }], ...FOLK.flatMap((name, i) => [[name, 0.9, 0, { up: 1, dx: [-20, 100, -104, 44][i], x: 0 }], [name, 3 + i * 0.5, 0.7, { show: 1 }], [TREES4[i], 3.1 + i * 0.5, 0.8, { show: 0 }], [name, 5.4 + i * 0.2, 2.2, { dx: [30, 128, -128, -44][i] }, 'even'], [name, 7.6 + i * 0.2, 0, { pose: 'cheers' }]]), [BLOOM.join(' '), 4.6, 0, { up: 1, show: 1 }], [BLOOM.join(' '), 4.6, 0.7, { size: 0.9 }, 'pop', 0.3],
  ] },
  // «He sent him home.»
  { verse: '41.8.26', lasts: 9, cues: [
    [FOLK.join(' '), 0, 0, { pose: 'walks' }], ...FOLK.map((name, i) => [name, 0, 2, { dx: i < 2 ? 260 : -260, x: i < 2 ? 90 : -90 }, 'even']), ['lids', 0, 0, { up: 0 }], ['jesus', 0.4, 0, { dx: -70, x: 0, z: 0.3, pose: 'gives', face: 1 }], ['jesus', 0.6, 0.4, { up: 1 }], ['man', 0.4, 0, { dx: -16, z: 0.27, face: 1, pose: 'looks' }], ['man', 0.6, 0.4, { up: 1 }], ['man', 2.6, 0, { face: -1, pose: 'wonders' }], ['man', 4.2, 0, { pose: 'follows', face: 1 }], ['man', 4.2, 2.2, { dx: 92 }, 'even'], ['man', 6.4, 0, { pose: 'cheers' }], ['sky', 2, 4, 'gold'], ['jesus', 4, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  TREES4.forEach((name, i) => { of(`${name}/crown`).turn = 5 * swing(time, 2.6, i); of(`${name}/left`).turn = 16 * swing(time, 4.6, i); of(`${name}/right`).turn = -16 * swing(time, 4.6, i); });
  if (beat === HOME && since > 6.4) of('man').y -= 9 * Math.abs(swing(time, 5.4));
  if (beat === CLEAR && since > 7.6) FOLK.forEach((name, i) => { of(name).y -= 8 * Math.abs(swing(time, 5.2, i)); });
}
