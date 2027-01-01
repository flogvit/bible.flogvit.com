// The weeds among the wheat, Matthew 13,24–30 (docs/claude/vandring.md). They are alike until they have ears, and under
// the ground they hold on to each other: that is why nobody is to pull anything up.
import { comes, each, goes, leaves, lent, row, swing, toss } from '../walk-kit.js';

const [SOWS, NIGHT, EARS, ROOTS, HARVEST] = [0, 1, 2, 3, 4];
const [WHEAT, WEEDS, SEEDS, DARK, SHEAVES, BAD] = [row('grain', 5), row('weed', 3), row('seed', 5), row('dark', 5), row('sheaf', 3), row('bad', 3)];
const [WHEAT_AT, WEEDS_AT] = [[[-66, 0.2], [-18, 0.34], [30, 0.18], [78, 0.34], [122, 0.2]], [[-42, 0.28], [52, 0.22], [100, 0.27]]];
const ALL = [...WHEAT, ...WEEDS];
const limb = (names, name) => names.map((who) => `${who}/${name}`).join(' ');

export const beside = { story: 'ugresset-blant-hveten', verse: '40.13.25', sky: 'morning', land: 'field' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves'], { behind: true, over: 1, sharp: 0.5 }), house: { is: 'house@80,110*1.9', behind: true, over: 2 }, barn: { behind: true, lit: 'light spill', over: 2 }, soil: { is: 'growing-seed/soil', behind: true, over: 3, sharp: 0.6, travels: 100 },
  ...each(WHEAT, (i) => (i ? { like: 'grain-1', limbs: true, over: 6 } : { is: 'growing-seed/grain-1', over: 6 })), ...each(WEEDS, (i) => (i ? { like: 'weed-1', limbs: true, over: 6 } : { over: 6 })), knot: { over: 8, sharp: 1.6 }, ...each(SEEDS, () => ({ is: 'sower/seed-1', over: 9 })), ...each(DARK, (i) => (i ? { like: 'dark-1', over: 9 } : { over: 9 })),
  owner: { is: { sows: 'farmer2.reach', stands: 'farmer2.stand', walks: 'farmer2.walk', stops: 'farmer2.guard', points: 'farmer2.point', glad: 'farmer2.raise' }, over: 13, shadow: 30 }, enemy: { is: { walks: 'mourner.walk+seedbag', sows: 'mourner.reach', looks: 'mourner.back' }, over: 13, shadow: 30 },
  'man-1': { is: { sleeps: 'servant.sleep', walks: 'servant.walk', points: 'servant.point', pulls: 'servant.pull', stands: 'servant.stand', cuts: 'servant.strike+sickle', throws: 'servant.give', glad: 'servant.raise' }, over: 9, shadow: 30 }, 'man-2': { is: { sleeps: 'servant2.sleep', walks: 'servant2.walk', cuts: 'servant2.strike+sickle', carries: 'servant2.walk+sheaf', glad: 'servant2.raise' }, over: 9, shadow: 30 },
  ...each(SHEAVES, (i) => (i ? { like: 'sheaf-1', over: 7 } : { is: '#sheaf', over: 7 })), ...each(BAD, (i) => (i ? { like: 'bad-1', over: 7 } : { over: 7 })), fire: { is: 'campfire@80,110*1.5', over: 8, lit: true },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, house: { dx: -96, z: 0.8 }, barn: { dx: -40, z: 0.62, size: 1.15 }, 'barn/light': { show: 0 }, 'barn/spill': { show: 0 }, soil: { z: 0.16 }, ...each(WHEAT, (i) => ({ dx: WHEAT_AT[i][0], z: WHEAT_AT[i][1] })), ...each(WEEDS, (i) => ({ dx: WEEDS_AT[i][0], z: WEEDS_AT[i][1] })),
  ...Object.fromEntries(ALL.flatMap((name) => ['root', 'blade', 'stem', ...(name.startsWith('weed') ? ['ear'] : ['green', 'gold'])].map((part) => [`${name}/${part}`, { size: 0.05, show: 0 }]))), knot: { dx: 41, z: 0.17, show: 0 }, owner: { dx: -128, z: 0.24, pose: 'sows' }, enemy: { dx: 250, x: 90, z: 0.22 },
  'man-1': { dx: -112, z: 0.42, pose: 'sleeps' }, 'man-2': { dx: -30, z: 0.5, pose: 'sleeps' }, ...each(SHEAVES, (i) => ({ dx: [-84, -24, 34][i], z: 0.3, size: 0.5 })), ...each(BAD, (i) => ({ dx: [-50, 20, 84][i], z: 0.16, size: 0.3 })), fire: { dx: 104, z: 0.2, size: 0.2 }, world: { far: 0 }, sky: { is: 'morning' },
};

const day = (at) => [['sky', at, 0.7, 'dusk'], ['world', at, 0.7, { night: 0.45 }], ['sky', at + 1, 0.7, 'morning'], ['world', at + 1, 0.7, { night: 0 }]];

export const beats = [
  // «A man sowed good seed in his field.»
  { verse: '40.13.24', lasts: 6.6, cues: [
    ['ridge groves house soil', 0, 0.5, { up: 1 }, 'smooth', 0.1], ['owner', 0.4, 0.4, { up: 1 }, 'pop'], ['owner', 1, 3.4, { dx: 92 }, 'even'], ...SEEDS.flatMap((name, i) => [...toss(name, 1.2 + i * 0.62, [-76 + i * 36, -96], [-46 + i * 36, 3], 0.6, 34), [name, 2.2 + i * 0.62, 0.3, { show: 0 }]]), ...leaves('owner', 4.6, 1.8, 1),
  ] },
  // «But while everyone slept, his enemy came, sowed weeds among the wheat and went away.»
  { verse: '40.13.25', lasts: 11, cues: [
    ['sky', 0, 1.6, 'night'], ['world', 0, 1.6, { night: 0.42 }], ['man-1 man-2', 0.3, 0.4, { up: 1 }, 'smooth', 0.2], ['enemy', 1.8, 0, { up: 1, face: -1, pose: 'walks' }], ['enemy', 1.8, 1.9, { dx: 112, x: 0 }, 'even'], ['enemy', 3.7, 0, { pose: 'looks' }], ['enemy', 4.5, 0, { pose: 'sows' }], ['enemy', 4.5, 3.6, { dx: -84 }, 'even'],
    ...DARK.flatMap((name, i) => [...toss(name, 4.6 + i * 0.68, [88 - i * 40, -84], [64 - i * 36, 3], 0.6, 22), [name, 5.6 + i * 0.68, 0.3, { show: 0 }]]), ...leaves('enemy', 8.2, 2.2, -1),
  ] },
  // «When the wheat came up and had ears, the weeds were seen too.»
  { verse: '40.13.26', lasts: 12, cues: [
    ['sky', 0, 0.9, 'morning'], ['world', 0, 0.9, { night: 0 }], ['man-1 man-2', 0.2, 0.3, { up: 0 }], [ALL.join(' '), 0.2, 0, { up: 1 }], [limb(ALL, 'blade'), 0.4, 0, { show: 1 }], [limb(ALL, 'blade'), 0.4, 1.3, { size: 1 }, 'smooth', 0.06], ...day(1.8), [limb(ALL, 'stem'), 3.4, 0, { show: 1 }], [limb(ALL, 'stem'), 3.4, 1.3, { size: 1 }, 'smooth', 0.06],
    ...day(4.6), [limb(WHEAT, 'green'), 5.4, 0, { show: 1 }], [limb(WHEAT, 'green'), 5.4, 1, { size: 1 }, 'pop', 0.1], [limb(WEEDS, 'ear'), 6.4, 0, { show: 1 }], [limb(WEEDS, 'ear'), 6.4, 0.9, { size: 1 }, 'pop', 0.3], ...comes('man-1', 7.2, 1.5, -112, 'points'), ['man-1', 7.2, 0, { z: 0.14 }], ...comes('owner', 8.8, 1.4, -138, 'stands'), ['owner', 8.8, 0, { z: 0.3 }], [limb(WEEDS, 'ear'), 9.4, 0.25, { size: 1.25 }, 'smooth', 0.2], [limb(WEEDS, 'ear'), 9.7, 0.3, { size: 1 }, 'smooth', 0.2],
  ] },
  // «No, for when you gather the weeds, you could pull up the wheat with them.»
  { verse: '40.13.29', lasts: 11.4, cues: [
    ['world', 0, 0, { at: 'knot', up: 30 }], ...goes('man-1', 0.2, 1.3, { dx: -14, z: 0.12 }, 'pulls'), ['world', 0.6, 1.3, { zoom: 1.7 }], ['knot', 1.2, 0, { up: 1 }], ['knot', 1.3, 0.8, { show: 1 }], [limb(['grain-3', 'weed-2'], 'root'), 1.3, 0.8, { show: 1, size: 1 }], ...[2.6, 4].flatMap((at) => [['weed-2', at, 0.5, { turn: -13, y: -12 }, 'smooth'], ['grain-3', at + 0.15, 0.5, { turn: -11, y: -9 }, 'smooth'], ['knot', at + 0.1, 0.5, { y: -10, turn: -3 }, 'smooth'], ['weed-2 grain-3', at + 0.8, 0.4, { turn: 0, y: 0 }, 'fall'], ['knot', at + 0.8, 0.4, { y: 0, turn: 0 }, 'fall']]),
    ['world', 5.6, 1, { zoom: 1 }], ['owner', 5.4, 0, { pose: 'stops' }], ['owner', 5.4, 0.9, { dx: -74, z: 0.1 }, 'even'], ['man-1', 6.2, 0, { pose: 'stands', face: -1 }], [limb(['grain-3', 'weed-2'], 'root'), 6, 0.6, { show: 0 }], ['knot', 6, 0.6, { show: 0 }], ['man-1', 7.4, 1.4, { dx: -116, z: 0.3 }, 'even'], ['owner', 8, 0, { pose: 'points' }], ['sky', 8, 2, 'noon'],
  ] },
  // «Let both grow together until the harvest.»
  { verse: '40.13.30', lasts: 13, cues: [
    [limb(WHEAT, 'gold'), 0, 0, { size: 1 }], [limb(WHEAT, 'gold'), 0, 1.4, { show: 1 }, 'smooth', 0.1], [limb(WHEAT, 'green'), 0.8, 0.8, { show: 0 }], ['sky', 0, 2, 'day'], ...leaves('owner', 0.4, 1.6, -1), ['house', 0.6, 0.6, { up: 0 }], ['barn', 1, 0.7, { up: 1 }], ['man-1', 1.6, 0, { pose: 'cuts', face: 1 }], ['man-1', 1.6, 3.4, { dx: 46, z: 0.1 }, 'even'],
    ...WEEDS.flatMap((name, i) => [[name, 2.2 + i * 0.9, 0.35, { turn: 70 }, 'fall'], [name, 2.6 + i * 0.9, 0.2, { show: 0 }], [BAD[i], 2.6 + i * 0.9, 0, { up: 1 }], [BAD[i], 2.6 + i * 0.9, 0.35, { size: 0.9 }, 'pop']]), ['fire', 5, 0, { up: 1 }], ['fire', 5, 0.5, { size: 1 }, 'pop'], ['man-1', 5, 0, { pose: 'throws' }], ...BAD.flatMap((name, i) => [[name, 5.6 + i * 0.6, 0.55, { dx: 104, z: 0.19 }, 'even'], [name, 5.6 + i * 0.6, 0.28, { y: -70 }, 'out'], [name, 5.88 + i * 0.6, 0.27, { y: -10 }, 'fall'], [name, 6.15 + i * 0.6, 0.3, { show: 0, size: 0.4 }], ['fire', 6.2 + i * 0.6, 0.15, { size: 1.35 }], ['fire', 6.35 + i * 0.6, 0.4, { size: 1 }]]),
    ...comes('man-2', 6, 1.2, -100, 'cuts'), ['man-2', 6, 0, { z: 0.14 }], ['man-2', 7.2, 2.6, { dx: 58 }, 'even'], ['man-2', 9.9, 0, { pose: 'carries', face: -1 }], ['man-2', 10, 1.8, { dx: -30, z: 0.3 }, 'even'], ...WHEAT.flatMap((name, i) => [[name, 7.5 + i * 0.5, 0.35, { turn: 74 }, 'fall'], [name, 7.9 + i * 0.5, 0.25, { show: 0 }]]), ...SHEAVES.flatMap((name, i) => [[name, 8.4 + i * 0.7, 0, { up: 1 }], [name, 8.4 + i * 0.7, 0.35, { size: 1.5 }, 'pop'], [name, 10.4 + i * 0.5, 0.9, { dx: -40, z: 0.61, size: 1 }], [name, 11.2 + i * 0.5, 0.3, { show: 0 }]]),
  ] },
  // «Then the righteous will shine like the sun in the kingdom of their Father.»
  { verse: '40.13.43', lasts: 7, cues: [
    ['fire', 0, 1, { size: 0.2, show: 0 }], ['sky', 0, 2, 'sunrise'], ['barn/light', 0.6, 1.4, { show: 1 }], ['barn/spill', 0.9, 1.4, { show: 1 }], ['world', 0.6, 0, { at: 'barn', up: 40 }], ['world', 0.8, 4, { zoom: 1.2 }], ['owner', 0.6, 0, { up: 1, dx: -128, x: 0, z: 0.24, face: 1, pose: 'glad' }], ['man-1', 0.8, 0, { pose: 'glad' }], ['man-2', 1, 0, { pose: 'glad', face: -1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === SOWS && since < 4.4) of('owner').turn += 3 * swing(time, 5);
  if (beat === NIGHT) { of('man-1').y += 1.5 * swing(time, 1.9); of('man-2').y += 1.5 * swing(time, 1.9, 2); }
  if (beat >= EARS && beat <= ROOTS) ALL.forEach((name, i) => { of(name).turn += 1.8 * swing(time, 1.5, i * 0.5); });
  if (beat === HARVEST) { if (since > 1.6 && since < 5) of('man-1').turn += 6 * swing(time, 6.2); if (since > 7.2 && since < 9.8) of('man-2').turn += 6 * swing(time, 6.2, 1); }
}
