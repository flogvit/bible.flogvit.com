// The three great Bibles that were written in the far north of England, and the one that was carried south in 716, as it is
// told on the road the book came (docs/claude/book-road.md). The Bible has no verse for it. What goes through it is the light in
// the book: it is there when he who set out with it is not.

import { acts, each, holds, journey, rolls, row, swing } from '../walk-kit.js';

const [MADE, WRITTEN, SAILS, CARRIED] = [0, 1, 2, 3];
const LANDS = { coast: 900, downs: 1000, turf: 800, way: 800 }, GROUND = Object.keys(LANDS).join(' ');
const LEAVES = row('leaf', 12), GREAT = row('great', 3);
const SHELF = (i) => ({ dx: -112 + i * 112, y: -276 });
const LEGS = [[CARRIED, 0, 7.4, 900], [CARRIED, 13.4, 3.6, 520]];
/** Where the tree stands along the way, and where the church does. */
const STANDS = { oak: 918, mark: 918, church: 1560 };
const BROTHERS = 'brown/sand,tonsure,bare';

export const clears = true;
export const cast = {
  coast: { is: 'psalm-139/coast', behind: true, over: -2, sharp: 0.3, travels: 1000 }, downs: { is: 'psalm-139/downs', behind: true, over: -1, sharp: 0.38, travels: 1040 }, turf: { is: 'psalm-139/turf', behind: true, sharp: 0.44, travels: 840 }, way: { is: 'psalm-23/way', behind: true, over: 1, sharp: 0.5, travels: 840 },
  abbey: { behind: true, lit: 'light', over: 1 }, 'frame-1': { behind: true, over: 4, shadow: 46, sharp: 1.2 }, 'frame-2': { like: 'frame-1', behind: true, over: 4, shadow: 46 }, 'calf-1': { is: 'calf', behind: true, over: 2, shadow: 24 }, 'calf-2': { like: 'calf-1', behind: true, over: 2, shadow: 24 }, 'calf-3': { like: 'calf-1', behind: true, over: 2, shadow: 24 },
  one: acts(`man9:${BROTHERS}`, 'tends walks stands writes=chair+pen lifts=raise looks=back grieves'), two: acts(`man5:${BROTHERS}`, 'holds=hold+sheet walks stands writes=chair+pen lifts=raise grieves'), abbot: acts(`old:${BROTHERS}`, 'stands points walks=walk+staff leans blesses sits'),
  scriptorium: { behind: true, over: -6, travels: 90 }, 'desk-1': { is: 'x-desk', over: 8, shadow: 46 }, 'desk-2': { like: 'desk-1', over: 8, shadow: 46 }, 'leaf-1': { over: 14, lit: true, sharp: 1.5 }, ...each(LEAVES.slice(1), () => ({ like: 'leaf-1', over: 14, lit: true })), 'great-1': { over: 12, lit: true, sharp: 1.2 }, 'great-2': { like: 'great-1', limbs: true, over: 12, lit: true }, 'great-3': { like: 'great-1', limbs: true, over: 12, lit: true }, halo: { is: 'jesus-birth/glow', over: 2, lit: true, sharp: 0.5 },
  sea: { is: 'elijah-baal/sea', behind: true, over: -1, sharp: 0.3, travels: 120 }, ship: { is: 'x-sailboat', over: 3, limbs: false, sharp: 1.2 }, donkey: { is: 'donkey', over: 5, shadow: 40 }, oak: { is: 'oak', behind: true, over: 0 }, mark: { is: 'x-cross', behind: true, over: 2 }, church: { like: 'abbey', limbs: true, behind: true, lit: 'light', over: 0 }, codex: { is: 'stone-in-the-cave/codex', over: 13, lit: true, sharp: 1.3 },
};

export const first = {
  coast: { z: 2.1 }, downs: { z: 1 }, turf: { z: 0.3 }, way: { y: 8, z: 0.16, show: 0 }, abbey: { dx: 62, y: -52, z: 0.98, size: 1.1 }, 'abbey/light': { show: 0 }, 'frame-1': { dx: -96, z: 0.26, size: 1.1 }, 'frame-2': { dx: 108, z: 0.3, size: 1.1 }, 'calf-1': { dx: -150, y: -30, z: 0.62 }, 'calf-2': { dx: -44, y: -36, z: 0.7, face: -1 }, 'calf-3': { dx: 166, y: -30, z: 0.6, face: -1 },
  one: { dx: -24, z: 0.24, face: -1, pose: 'tends' }, two: { dx: 52, z: 0.34, pose: 'holds' }, abbot: { dx: -2, z: 0.5, pose: 'stands' }, scriptorium: { z: 0.82 }, 'desk-1': { dx: -58, z: 0.26 }, 'desk-2': { dx: 104, z: 0.26 }, ...each(LEAVES, () => ({ z: 0.38, size: 0.4, show: 0 })), ...each(GREAT, (i) => ({ ...SHELF(i), z: 0.42, size: 0.92, show: 0, tall: 0.14 })), ...each(GREAT.map((name) => `${name}/cover`), () => ({ show: 0 })), halo: { dx: 112, y: -290, z: 0.5, size: 0.3, show: 0 },
  sea: { z: 0.9 }, ship: { dx: -70, y: 16, z: 0.52, size: 1.5 }, donkey: { dx: 62, z: 0.22 }, oak: { dx: 0, z: 0.3, size: 1.5 }, mark: { dx: 50, z: 0.24, size: 0.46 }, church: { dx: 0, y: -40, z: 0.9, size: 1.2 }, 'church/light': { show: 1 }, codex: { dx: 0, y: -270, z: 0.4, size: 1, wide: 0.1, show: 0 }, world: { far: 0, bare: 1 }, sky: { is: 'morning' },
};

export const beats = [
  // Skins in the sun outside the abbey: there are more than a thousand leaves in each of the three.
  { lasts: 8, cues: [
    ['coast downs turf', 0, 0.5, { up: 1 }], ['abbey', 0.2, 0.5, { up: 1 }], ['calf-1 calf-2 calf-3 frame-1 frame-2', 0.3, 0.4, { up: 1 }, 'pop', 0.07], ['one two', 0.5, 0.4, { up: 1 }, 'pop', 0.1], ['two', 2.4, 0, { pose: 'walks' }], ['two', 2.4, 3, { dx: 66, y: -48, z: 0.94 }, 'even'], ['two', 5.4, 0.3, { show: 0 }], ['sky', 4.4, 1.6, 'dusk'], ['world', 4.4, 1.6, { night: 0.1 }], ['abbey/light', 5.6, 0.8, { show: 1 }],
  ] },
  // Leaf upon leaf, until there are three of them.
  { lasts: 14, cues: [
    ['coast downs turf abbey calf-1 calf-2 calf-3 frame-1 frame-2', 0, 0.4, { up: 0 }], ['scriptorium', 0, 0.4, { up: 1 }], ['sky', 0, 0.8, 'day'], ['world', 0, 0.6, { night: 0 }], ['one', 0, 0, { dx: -108, z: 0.31, face: 1, pose: 'writes' }], ['two', 0, 0, { dx: 54, y: 0, z: 0.31, face: 1, pose: 'writes', show: 1 }], ['desk-1 desk-2 abbot', 0.1, 0.4, { up: 1 }, 'smooth', 0.1], [GREAT.join(' '), 0.8, 0, { up: 1 }],
    ...LEAVES.flatMap((leaf, i) => { const at = 1 + i * 0.78, side = i % 2, book = Math.floor(i / 4), to = SHELF(book); return [[leaf, at, 0, { up: 1, dx: side ? 104 : -58, y: -70, z: 0.27, size: 0.3 }], [leaf, at, 0.2, { show: 1 }], [leaf, at, 0.5, { y: -176, size: 0.62 }, 'out'], [leaf, at + 0.5, 0.6, { dx: to.dx, y: to.y - 20, z: 0.42, turn: 90, tall: 0.5 }], [leaf, at + 1.1, 0.14, { show: 0 }], [GREAT[book], at + 1.06, 0, { show: 1 }], [GREAT[book], at + 1.06, 0.3, { tall: 0.14 + ((i % 4) + 1) * 0.215 }, 'pop'], ...(i % 4 === 3 ? [[`${GREAT[book]}/cover`, at + 1.4, 0, { show: 1, y: -26 }], [`${GREAT[book]}/cover`, at + 1.4, 0.35, { y: 0 }, 'fall']] : [])]; }),
    ['abbot', 6, 0, { pose: 'points' }], ['abbot', 8, 0, { pose: 'stands' }], ['halo', 11.8, 0, { up: 1 }], ['halo', 11.8, 1.2, { show: 0.9, size: 0.56 }], ['abbot', 12, 0, { pose: 'blesses' }],
  ] },
  // One is for Rome. He is seventy-four, and goes with it himself.
  { lasts: 8, cues: [
    ['scriptorium desk-1 desk-2 great-1 great-2', 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'dawn'], ['sea turf', 0, 0.4, { up: 1 }], ['turf', 0, 0, { z: 0.1, y: 36 }], ['ship', 0.1, 0.4, { up: 1 }], ['one', 0, 0, { dx: -104, y: 22, z: 0.1, pose: 'looks' }], ['two', 0, 0, { dx: -44, y: 24, z: 0.08, pose: 'lifts', face: 1 }], ['abbot', 0, 0, { pose: 'blesses', size: 0.7, show: 1 }], ['great-3', 0, 0, { size: 0.42 }], ['ship', 1, 7, { dx: 168, y: 4, z: 0.86 }, 'even'], ['one', 3, 0, { pose: 'lifts' }],
  ] },
  // He did not come there. They went on with it.
  { lasts: 21, cues: [
    ['sea ship', 0, 0.4, { up: 0 }], [GROUND, 0, 0.4, { up: 1 }], ['turf', 0, 0, { z: 0.3, y: 0 }], ['way', 0, 0, { show: 1 }], ['sky', 0, 0.8, 'day'], ['oak church', 0, 0, { up: 1 }], ['donkey', 0.1, 0.4, { up: 1 }], ['one', 0, 0, { dx: 124, y: 0, z: 0.2, face: 1, pose: 'walks' }], ['two', 0, 0, { dx: -10, y: 0, z: 0.25, face: 1, pose: 'walks' }], ['abbot', 0, 0, { dx: -64, y: 0, z: 0.18, size: 1, face: 1, pose: 'walks' }], ['great-3', 0, 0, { size: 0.5 }], ['halo', 0, 0, { size: 0.4, show: 0.8 }],
    ['abbot', 3.6, 3.6, { dx: -100 }, 'even'], ['one two', 7.3, 0, { pose: 'stands' }], ['abbot', 7.2, 0, { pose: 'leans' }], ['abbot', 8.2, 0, { pose: 'sits' }], ['sky', 7.4, 1.8, 'dusk'], ['sky', 9.4, 1.4, 'starry'], ['world', 8, 2.4, { night: 0.3 }], ['halo', 8, 2, { show: 1, size: 0.52 }], ['abbot', 10.2, 1.2, { show: 0 }], ['mark', 10.8, 0, { up: 1, show: 0 }], ['mark', 10.8, 1, { show: 1 }], ['one two', 10.4, 0, { pose: 'grieves', face: -1 }],
    ['sky', 11.6, 1.4, 'dawn'], ['world', 11.6, 1.4, { night: 0 }], ['one two', 13.3, 0, { pose: 'walks', face: 1 }], ['sky', 14.4, 1.6, 'day'], ['one two', 17, 0, { pose: 'stands' }], ['great-3', 17.2, 0.4, { show: 0 }], ['codex', 17.2, 0, { up: 1, dx: 62, y: -110, size: 0.3 }], ['codex', 17.2, 0.3, { show: 1 }], ['codex', 17.2, 1.2, { dx: 0, y: -270, size: 1, wide: 1 }, 'out'], ['one two', 18.2, 0, { pose: 'lifts' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of, during }) {
  const { far, fast } = journey(LEGS, during);
  if (beat === CARRIED) { rolls(of, LANDS, far); for (const [name, at] of Object.entries(STANDS)) of(name).dx += at - far - (name === 'church' ? 0 : 110); }
  if (beat === MADE) ['calf-1', 'calf-2', 'calf-3'].forEach((name, i) => { of(name).turn = 1.5 * swing(time, 1.1, i * 2); });
  if (beat === SAILS) { const at = of('ship'); at.y += 3 * swing(time, 1.5); at.turn = 2 * swing(time, 1.1); Object.assign(of('abbot'), { dx: at.dx - 26 * at.size * 0.6, y: at.y - 24, z: at.z + 0.01 }); Object.assign(of('great-3'), { dx: at.dx + 16, y: at.y - 24, z: at.z + 0.01 }); Object.assign(of('halo'), { dx: at.dx + 16, y: at.y - 40, z: at.z + 0.03, size: 0.34 }); }
  if (beat === CARRIED) {
    holds(of, 'donkey', 'great-3', -4, -82, -0.01); holds(of, 'donkey', 'halo', -4, -100, 0.2);
    if (since > 17.2) { const up = Math.min(1, (since - 17.2) / 1.2); Object.assign(of('halo'), { dx: 62 * (1 - up), y: -100 - 170 * up, z: 0.44, size: 0.5 + 0.5 * up }); of('codex').y += 2 * swing(time, 1.1); }
    const gait = Math.min(1, fast / 90);
    for (const [i, name] of ['one', 'two', 'abbot', 'donkey'].entries()) of(name).y -= 3 * gait * Math.abs(swing(time, 6, i * 1.1));
  }
  if (beat === WRITTEN) GREAT.forEach((name, i) => { of(name).y += 2 * swing(time, 1, i); });
}
