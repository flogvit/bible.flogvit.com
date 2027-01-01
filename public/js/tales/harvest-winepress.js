// The harvest and the winepress, Revelation 14,14–20 (docs/claude/vandring.md). Two harvests. The grain is lifted up, and
// the grapes are thrown down. What runs from the press is red, and it goes as high as the text says it does.
import { acts, each, lent, row, swing, thump } from '../walk-kit.js';

const CORN = row('corn', 12), SHEAVES = row('sheaf', 5), VINES = row('vine', 4), CLUSTERS = row('cluster', 5);

export const beside = { story: 'hoesten-og-vredens-vinpresse', verse: '66.14.14', sky: 'morning', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), whitecloud: { over: 5, lit: true }, jesus: acts('jesus', 'sits=sit reaches=sitraise', { over: 6, lit: true }), wreath: { is: 'throne-room/crown-1', over: 7, lit: true }, 'sickle-1': { over: 9, lit: true }, caller: acts('angel', 'speaks points', { over: 7, lit: true }), skytemple: { is: 'seven-trumpets/skytemple', over: 2, lit: true }, ...each(CORN, (i) => (i ? { like: 'corn-1', limbs: true, over: 4 } : { over: 4 })), ...each(SHEAVES, (i) => (i ? { like: 'sheaf-1', over: 6 } : { over: 6 })),
  reaper: acts('angel2', 'points reaches=reach', { over: 7, lit: true }), keeper: acts('angel', 'speaks', { over: 7, lit: true }), altar: { is: 'fifth-sixth-seal/altar', over: 3, lit: true }, ...each(VINES, (i) => (i ? { like: 'vine-1', limbs: true, over: 4 } : { over: 4 })), ...each(CLUSTERS, (i) => (i ? { like: 'cluster-1', over: 8 } : { is: '#grapes@80,80', over: 8 })), press: { over: 5, sharp: 1.1 }, redflow: { behind: true, over: 8, sharp: 0.6 }, redback: { like: 'redflow', behind: true, over: 1 }, horse: { is: 'horsewhite@80', over: 4, sharp: 1.1, shadow: 50 }, city: { is: 'resurrection/town', behind: true, over: 0, sharp: 0.5 },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, whitecloud: { dx: -300, x: -60, y: -330, z: 0.6, size: 1.1 }, jesus: { dx: -300, x: -60, y: -346, z: 0.58, size: 1.1 }, wreath: { dx: -300, x: -60, y: -470, z: 0.57, size: 0.9 }, 'sickle-1': { dx: -240, x: -60, y: -420, z: 0.56, size: 0.8 }, caller: { dx: 300, x: 60, y: -340, z: 0.56, size: 1, face: -1 }, skytemple: { dx: 118, y: -300, z: 1.1, size: 0.6, show: 0 }, ...each(CORN, (i) => ({ dx: -178 + (i % 6) * 68 + (i > 5 ? 30 : 0), z: i > 5 ? 0.34 : 0.52, size: 1 })), ...each(CORN.map((name) => `${name}/stub`), () => ({ show: 0 })), ...each(SHEAVES, (i) => ({ dx: -130 + i * 64, z: 0.34, show: 0 })),
  reaper: { dx: 300, x: 60, y: -290, z: 0.54, size: 1.1, face: -1 }, keeper: { dx: 120, y: -300, z: 0.8, size: 1, face: -1, show: 0 }, altar: { dx: 150, y: -290, z: 0.9, size: 0.5, show: 0 }, 'altar/under': { show: 0 }, ...each(VINES, (i) => ({ dx: -150 + i * 92, z: 0.5, size: 0.9 })), ...each(CLUSTERS, (i) => ({ dx: -120 + i * 60, y: -40, z: 0.44, size: 0.8, show: 0 })), press: { dx: -58, z: 0.4, size: 1 }, 'press/grapes': { show: 0 }, 'press/beam': { y: -26 }, 'press/spout': { show: 0 }, redflow: { y: 200, z: 0.2 }, redback: { y: 160, z: 0.66 }, horse: { dx: 88, z: 0.34, size: 1.1 }, city: { dx: 30, z: 1.4 }, world: { far: 0 }, sky: { is: 'morning' },
};
const HIM = 'whitecloud jesus wreath', FIELD = CORN.join(' ');

export const beats = [
  // «A white cloud, and on the cloud sat one like a son of man, with a wreath of gold on his head and a sharp sickle in his hand.»
  { verse: '66.14.14-15', lasts: 9.4, cues: [
    ['ridge groves track', 0, 0.5, { up: 1 }], [FIELD, 0.2, 0.5, { up: 1 }, 'smooth', 0.03], [`${HIM} sickle-1`, 1, 0, { up: 1 }], [HIM, 1.1, 2.4, { dx: -66, x: 0 }, 'out'], ['sickle-1', 1.1, 2.4, { dx: -12, x: 0 }, 'out'], ['skytemple', 3.4, 0, { up: 1 }], ['skytemple', 3.4, 0.8, { show: 1 }], ['skytemple/doorl skytemple/doorr', 4, 0.8, { wide: 0.1 }], ['caller', 4.2, 0, { up: 1, x: 0, dx: 130, show: 0, y: -310 }], ['caller', 4.3, 0.7, { show: 1, dx: 96, y: -290 }, 'out'], ['caller', 6, 0, { pose: 'points' }], ['sky', 4, 4, 'gold'],
  ] },
  // «He swung his sickle over the earth, and the earth was harvested.»
  { verse: '66.14.16', lasts: 9.6, cues: [
    ['caller', 0.3, 0.6, { show: 0 }], ['skytemple', 0.3, 0.6, { show: 0 }], ['jesus', 0.6, 0, { pose: 'reaches' }], ['sickle-1', 0.8, 1, { dx: -190, y: -150, size: 1.6, turn: -40 }], ['sickle-1', 1.9, 1.7, { dx: 200, y: -110, turn: 50 }, 'smooth'], ...CORN.flatMap((name, i) => [[`${name}/stalk`, 2 + (i % 6) * 0.28, 0.5, { turn: 84 }, 'fall'], [`${name}/stub`, 2 + (i % 6) * 0.28, 0.1, { show: 1 }], [`${name}/stalk`, 2.5 + (i % 6) * 0.28, 0.4, { show: 0 }]]), ['sickle-1', 3.9, 1.2, { dx: -12, y: -420, size: 0.8, turn: 0 }], [SHEAVES.join(' '), 3.4, 0, { up: 1 }], ...SHEAVES.map((name, i) => [name, 3.6 + i * 0.22, 0.4, { show: 1 }, 'pop']), ...SHEAVES.flatMap((name, i) => [[name, 5.6 + i * 0.2, 2, { dx: -66 + (i - 2) * 30, y: -370, size: 0.4, z: 0.56 }, 'smooth'], [name, 7.4 + i * 0.2, 0.3, { show: 0 }]]), ['jesus', 5.6, 0, { pose: 'sits' }], ['whitecloud/glow', 7, 1.4, { size: 1.2 }],
  ] },
  // «Another angel, who also had a sharp sickle: Gather the clusters from the earth's vines, for the grapes are ripe. And he threw them into the great winepress of God's anger.»
  { verse: '66.14.17-19', lasts: 11.6, cues: [
    [`${HIM} sickle-1`, 0, 1.2, { y: -760 }, 'fall'], [FIELD, 0.2, 0.5, { show: 0 }], [HIM, 1.3, 0, { up: 0 }], ['sky', 0.4, 2, 'dusk'], [VINES.join(' '), 0.8, 0.4, { up: 1 }, 'smooth', 0.1], ['altar keeper', 1, 0, { up: 1 }], ['altar keeper', 1, 0.7, { show: 1 }], ['reaper', 1.4, 0, { up: 1 }], ['reaper', 1.5, 1.4, { dx: 40, x: 0 }, 'out'], ['sickle-1', 2.6, 0, { dx: 8, y: -330, size: 0.8, show: 0 }], ['sickle-1', 2.6, 0.4, { show: 1 }], ['reaper', 3.6, 0, { pose: 'reaches' }], ['sickle-1', 3.8, 0.8, { dx: -190, y: -130, size: 1.4, turn: -40 }], ['sickle-1', 4.7, 1.5, { dx: 190, y: -100, turn: 50 }, 'smooth'], ...VINES.map((name, i) => [`${name}/bunches`, 4.9 + i * 0.3, 0.4, { y: 50, show: 0 }, 'fall']), [CLUSTERS.join(' '), 5.2, 0, { up: 1 }], ...CLUSTERS.map((name, i) => [name, 5.2 + i * 0.22, 0.3, { show: 1 }]), [VINES.join(' '), 6.6, 0.6, { show: 0 }], ['altar keeper', 6.6, 0.6, { show: 0 }], ['press', 6.8, 0.5, { up: 1 }], ['sickle-1', 6.6, 0.6, { show: 0 }], ...CLUSTERS.flatMap((name, i) => [[name, 7.4 + i * 0.2, 0.7, { dx: -58 + (i - 2) * 22, y: -190 }, 'out'], [name, 8.1 + i * 0.2, 0.5, { y: -62 }, 'fall'], [name, 8.6 + i * 0.2, 0.1, { show: 0 }]]), ['press/grapes', 8.5, 0.8, { show: 1 }], ['reaper', 8.8, 1.4, { dx: 300, x: 60 }, 'fall'],
  ] },
  // «The winepress was trodden outside the city, and blood ran out of it, as high as the horses' bridles.»
  { verse: '66.14.20', lasts: 11, cues: [
    ['groves', 0, 0.5, { up: 0 }], ['city', 0, 0.5, { up: 1 }], ['sky', 0.2, 1.6, 'red'], ['horse', 0.6, 0.5, { up: 1 }], ...[1, 2.3, 3.6].flatMap((t, n) => [['press/beam', t, 0.4, { y: 22 + n * 5 }, 'fall'], ...thump(t + 0.4, 5), ['press/grapes', t + 0.3, 0.3, { y: 4 + n * 4, tall: 1 - n * 0.2 }], ['press/beam', t + 0.6, 0.6, { y: -18 }]]), ['press/spout', 1.5, 0.2, { show: 1 }], ['redback redflow', 2, 0, { up: 1 }], ['redback', 2.2, 6.2, { y: -66 }, 'even'], ['redflow', 2.2, 6.6, { y: -106 }, 'even'], ['world', 6, 3, { night: 0.14 }], ['press/beam', 5.4, 0.6, { y: 30 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) {
  for (const name of ['whitecloud', 'jesus', 'wreath']) of(name).y += 5 * swing(time, 1.1); of('whitecloud/glow').size *= 1 + 0.03 * swing(time, 1.6); CORN.forEach((name, i) => { of(`${name}/stalk`).turn += 3 * swing(time, 1.5, i * 0.6); }); of('caller').y += 6 * swing(time, 2.2); of('reaper').y += 6 * swing(time, 2.2);
  of('redflow').dx += 24 * swing(time, 0.7); of('redback').dx -= 18 * swing(time, 0.6); of('horse').turn = 1.2 * swing(time, 1.4);
}
