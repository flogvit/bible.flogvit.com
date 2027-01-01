// The evening in Capernaum, Mark 1,32–35 and its two others (docs/claude/vandring.md). The whole town is at one door.
// What they came with is left in a heap, and grows through the night. In the end he carries it away.
import { acts, each, hops, leaves, lent, limbs, row, swing } from '../walk-kit.js';

const [COME, NIGHT, CARRIES, ALONE] = [0, 1, 2, 3];
const SICK = row('sick', 6), HEAP = limbs('heap/h', 6);
/** Who they are, and how they come: what they can do before and after. */
const WHO = [['man3', 'leans=staff+staff cheers stands'], ['oldwoman', 'leans=bend cheers stands'], ['man8', 'leans=sitsad cheers stands'], ['woman6', 'leans=weep cheers stands'], ['child', 'leans=childhold cheers=childup stands=child'], ['beggar', 'leans=staff+staff cheers stands']];
const STOOD = [[-132, 0.28], [-88, 0.2], [-46, 0.3], [6, 0.2], [52, 0.3], [100, 0.22]];

export const beside = { story: 'helbredelse-av-mange-syke-og-demoner', verse: '42.4.40 41.1.34 40.8.16', sky: 'dusk', land: 'city' };

export const cast = {
  ...lent('resurrection', ['street', 'town'], { behind: true, over: 0, sharp: 0.55 }), door: { is: 'ten-virgins/portal', behind: true, over: 2, lit: 'inside win-l win-r', sharp: 0.9 }, jesus: acts('jesus', 'stands blesses reaches walks bears=headload raises=raise sits', { over: 7, lit: true }), shine: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 },
  ...each(SICK, (i) => acts(WHO[i][0], WHO[i][1], { over: 6, lit: true, shadow: 24 })), ...each(row('lamp', 3), (i) => acts(['woman2', 'man5', 'young'][i], 'walks+lamp stands=hold+lamp', { over: 5, lit: true })), heap: { over: 8, lit: true, sharp: 1.2 }, load: { like: 'heap', over: 9, lit: true },
  height: { is: 'sermon-mount/slope', behind: true, over: 1, sharp: 0.7 }, turf: { is: 'prodigal-son/track', behind: true, over: 1, sharp: 0.5 }, asleep: { is: 'synagogue-capernaum/villages', behind: true, over: 0, sharp: 0.6 },
};

export const first = {
  street: { dx: 20, z: 0.8 }, town: { dx: -60, z: 1.3 }, door: { dx: 30, z: 0.5 }, 'door/leaf-l': { wide: 0.16 }, 'door/leaf-r': { wide: 0.16 }, 'door/arch': { show: 0 }, jesus: { dx: 30, z: 0.46 }, shine: { z: 0.3, size: 0.1, show: 0 }, ...each(SICK, (i) => ({ dx: i < 3 ? -250 : 250, x: i < 3 ? -90 : 90, z: STOOD[i][1], face: i < 3 ? 1 : -1, pose: 'leans' })), ...each(row('lamp', 3), (i) => ({ dx: [-250, 250, -250][i], x: [-90, 90, -90][i], z: [0.38, 0.4, 0.14][i], face: i === 1 ? -1 : 1 })),
  heap: { dx: 122, z: 0.36 }, ...each(HEAP, () => ({ show: 0 })), load: { show: 0 }, height: { y: 34, z: 0.3 }, turf: { z: 0.95 }, asleep: { y: 30, z: 1.2 }, world: { far: 0 }, sky: { is: 'gold' },
};

/** He comes to one of them, and what they came with is in the heap. */
const heals = (n, at, from) => [
  ['jesus', at, 0, { pose: 'walks', face: STOOD[n][0] > from ? 1 : -1 }], ['jesus', at, 0.9, { dx: STOOD[n][0] - (STOOD[n][0] > from ? 34 : -34), z: STOOD[n][1] + 0.03 }, 'even'], ['jesus', at + 0.9, 0, { pose: n % 2 ? 'blesses' : 'reaches' }],
  ['shine', at + 0.9, 0, { up: 1, dx: STOOD[n][0], y: -60, z: STOOD[n][1] + 0.02, size: 0.1, show: 1 }], ['shine', at + 0.9, 1, { size: 0.5, show: 0 }, 'out'], [`sick-${n + 1}`, at + 1.15, 0, { pose: 'cheers' }], [`heap/h${n + 1}`, at + 1.5, 0.3, { show: 1 }, 'pop'], [`sick-${n + 1}`, at + 1.9, 0, { pose: 'stands' }],
];

export const beats = [
  // «When evening came, after sunset, they brought to him all who were ill. The whole town was gathered at the door.»
  { verse: '41.1.32-33 40.8.16 42.4.40', lasts: 9.6, cues: [
    ['town street door', 0, 0.5, { up: 1 }], ['sky', 0.6, 4, 'dusk'], ['world', 0.6, 4, { night: 0.18 }], ...SICK.flatMap((name, i) => [[name, 1.6 + i * 0.35, 0, { up: 1, steps: 1, jumps: 2 }], [name, 1.6 + i * 0.35, 3.4, { dx: STOOD[i][0], x: 0 }, 'even'], [name, 5 + i * 0.35, 0, { steps: 0 }]]), ...row('lamp', 3).flatMap((name, i) => [[name, 2.4 + i * 0.6, 0, { up: 1, pose: 'walks' }], [name, 2.4 + i * 0.6, 2.6, { dx: [-116, 138, -18][i], x: 0 }, 'even'], [name, 5 + i * 0.6, 0, { pose: 'stands' }]]), ['lamp-3', 6.2, 0.8, { dx: -140, z: 0.1 }], ['jesus', 7, 0.5, { up: 1 }], ['world', 5, 3, { night: 0.34 }], ['sky', 6.6, 3, 'evening'],
  ] },
  // «He laid his hands on every one of them and healed them.»
  { verse: '41.1.34 40.8.16 42.4.40', lasts: 15.4, cues: [
    ['heap', 0, 0, { up: 1 }], ...heals(4, 0.5, 30), ...heals(5, 2.8, 20), ...heals(3, 5.1, 134), ...heals(2, 7.4, 40), ...heals(1, 9.7, -12), ...heals(0, 12, -54), ['sky', 4, 4, 'starry'], ['world', 4, 4, { night: 0.44 }],
  ] },
  // «He took our illnesses and carried our diseases.»
  { verse: '40.8.17 41.1.34 42.4.41', lasts: 9, cues: [
    ...SICK.flatMap((name, i) => leaves(name, 0.3 + i * 0.25, 1.8, i < 3 ? -1 : 1, 'stands')), ...row('lamp', 3).flatMap((name, i) => leaves(name, 0.4 + i * 0.4, 1.8, i === 1 ? 1 : -1)), ['jesus', 1.6, 0, { pose: 'walks', face: 1 }], ['jesus', 1.6, 2, { dx: 84, z: 0.34 }, 'even'], ['jesus', 3.6, 0, { pose: 'stands' }], ['heap', 4.6, 0.3, { show: 0 }], ['load', 4.6, 0, { up: 1, dx: 84, y: -148, z: 0.33, size: 0.9 }], ['load', 4.6, 0.3, { show: 1 }], ['jesus', 4.6, 0, { pose: 'bears' }], ['jesus', 5.2, 0, { face: -1 }], ['jesus', 5.4, 0, { steps: 1 }], ['jesus load', 5.4, 3.4, { dx: -260, x: -110 }, 'even'], ['door/inside door/win-l door/win-r', 6.4, 1.4, { show: 0.1 }],
  ] },
  // «Very early, while it was still night, he went out to a lonely place and prayed there.»
  { verse: '41.1.35 42.4.42', lasts: 9.4, cues: [
    ['street town door jesus load', 0, 0.4, { up: 0 }], ['asleep turf height', 0.3, 0.6, { up: 1 }], ['jesus', 0.3, 0, { dx: -24, x: 0, z: 0.26, pose: 'sits', face: 1, steps: 0 }], ['jesus', 0.5, 0.5, { up: 1 }], ['shine', 0.6, 0, { up: 1, dx: -24, y: -50, z: 0.27, size: 0.2 }], ['shine', 0.8, 1.6, { show: 0.8, size: 0.4 }], ['jesus', 3, 0, { pose: 'raises' }], ['sky', 3.4, 4, 'dawn'], ['world', 3.4, 4, { night: 0.12 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === COME) of('door/inside').size *= 1 + 0.01 * swing(time, 5);
  if (beat === NIGHT) SICK.forEach((name, i) => { if (of(name).pose === 'cheers') hops(of, [name], time + i, 12); });
  if (beat === CARRIES && since > 5.4) of('load').y -= 3 * Math.abs(swing(time, 5));
  if (beat === ALONE) of('shine').size *= 1 + 0.05 * swing(time, 2);
}
