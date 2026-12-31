// Sent out to all, Matthew 28, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a light beside every light. They go out from one mountain, each on his road, and none of them goes alone.

const [MOUNTAIN, OUT, WORLD] = [0, 1, 2];
/** Where Jesus stands, on the top. */
const TOP = { dx: 0, y: -24, z: 0.5 };
/** The eleven: where each of them kneels, and which of the seven roads he takes. */
const ELEVEN = {
  andrew: ['andreas', -84, 14, 1, 2], matthew: ['matteus', 84, 14, 1, 5], james2: ['jakob-alfeus', -128, 14, 1, 1], thaddaeus: ['taddeus', 128, 14, 1, 6], philip: ['filip', -168, 54, 1.08, 0], simon: ['simon-seloten', 168, 54, 1.08, 6], peter: ['peter', -62, 58, 1.08, 2], john: ['johannes-apostel', 62, 58, 1.08, 4], bartholomew: ['bartolomeus', -114, 62, 1.08, 0], james: ['jakob-sebedeus', 114, 62, 1.08, 4], thomas: ['tomas', 0, 108, 1.14, 3],
};
const NAMES = Object.keys(ELEVEN);
const DOUBTS = ['thomas', 'matthew'];
const side = (name) => (ELEVEN[name][1] > 0 ? -1 : 1);
/** Where the roads end, as they are drawn. */
const ROADS = [[-560, 250], [-380, 330], [-190, 390], [-40, 410], [120, 400], [290, 350], [470, 270]];
const beside = ROADS.map((_, i) => `with-${i + 1}`);
/** When someone goes out on each road: those farthest out first, and Thomas last, down the middle. */
const LEAVES = [1.6, 2.6, 5, 8, 5.4, 2.8, 1.8];
/** Half way down a road, and its end. */
const half = (i) => ({ dx: 0.331 * ROADS[i][0] + (i - 3) * 11.5, y: 0.425 * ROADS[i][1] });
const end = (i) => ({ dx: ROADS[i][0], y: ROADS[i][1] });
const LIGHT = ['#f0c05a', '#f6d481', '#fbe4a8', '#fff2cc', '#fffbef'];

export const cast = {
  'mist-1': { is: 'transfiguration/bright', behind: true, over: 0 }, 'mist-2': { like: 'mist-1', behind: true, over: 0 }, 'mist-3': { like: 'mist-1', behind: true, over: 0 }, lake: { is: 'storm-calmed/hills', behind: true, over: 0, sharp: 0.4 }, mount: { behind: true, over: 0 }, ways: { behind: true, over: 1, sharp: 0.6 }, jesus: { is: { stands: 'jesus.stand', walks: 'jesus.walk', sends: 'jesus.preach', blesses: 'jesus.raise' }, over: 3, lit: true, sharp: 1.4, shadow: 32 }, glow: { is: 'jesus-birth/glow', behind: true, over: 2, lit: true, sharp: 0.5 },
  ...Object.fromEntries(NAMES.map((name) => { const [look] = ELEVEN[name]; return [name, { is: { climbs: `${look}.walk`, kneels: `${look}.kneel`, goes: `${look}.walk+lamp`, ...(DOUBTS.includes(name) && { doubts: `${look}.fold` }) }, over: 6, shadow: 26, lit: true }]; })),
  ...Object.fromEntries(beside.map((name) => [name, { like: 'jesus', pose: 'walks', tones: LIGHT, over: 7, lit: true, sharp: 1 }])), earth: { is: 'nicodemus/earth', behind: true, over: 4, lit: true, sharp: 1.1 }, near: { behind: true, over: 5, lit: true, sharp: 1.1 },
};

export const first = {
  'mist-1': { x: -210, y: 40, z: 0.8, size: 0.5, show: 0.86 }, 'mist-2': { x: 240, y: 60, z: 0.9, size: 0.56, face: -1, show: 0.86 }, 'mist-3': { x: 20, y: 10, z: 1.5, size: 0.4, show: 0.7 }, lake: { z: 2.2 }, 'lake/lights': { show: 0 }, mount: { z: 0.52 }, ways: { dx: 0, y: -18, z: 0.515 }, ...Object.fromEntries(ROADS.map((_, i) => [`ways/w${i + 1}`, { show: 0, size: 0.1 }])), jesus: { ...TOP, pose: 'stands', size: 1.08 }, glow: { dx: 0, y: -130, z: 0.51, size: 0.3, show: 0 },
  ...Object.fromEntries(NAMES.map((name) => { const [, dx, y, size] = ELEVEN[name]; return [name, { dx: dx * 1.7, y: y + 230, z: 0.49 - y / 5000, size: size * 1.2, face: side(name), pose: 'climbs' }]; })), ...Object.fromEntries(beside.map((name, i) => [name, { dx: 0, y: 0, z: 0.495, face: ROADS[i][0] > 0 ? 1 : -1, show: 0 }])),
  earth: { dx: 0, y: 620, z: 0.5, size: 0.9 }, near: { dx: 0, y: 620, z: 0.49, size: 0.9 }, ...Object.fromEntries([1, 2, 3, 4].flatMap((n) => [[`earth/l${n}`, { show: 0 }], [`near/n${n}`, { show: 0 }]])), world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // The eleven disciples went to the mountain in Galilee. When they saw him, they worshipped him; but some doubted. Jesus came up to them.
  { verse: '40.28.16-18', lasts: 14.4, cues: [
    ['lake mount', 0, 0.5, { up: 1 }], ['mist-1 mist-2 mist-3', 0.1, 0.8, { up: 1 }], ['jesus', 0.2, 0.5, { up: 1 }], [NAMES.join(' '), 0.3, 0, { up: 1, steps: 1 }], ...NAMES.map((name, i) => { const [, dx, y, size] = ELEVEN[name]; return [name, 0.3 + i * 0.12, 3, { dx, y, size }, 'even']; }), ...NAMES.map((name, i) => [name, 3.4 + i * 0.12, 0, { steps: 0 }]), ...NAMES.filter((name) => !DOUBTS.includes(name)).map((name, i) => [name, 4.6 + i * 0.14, 0, { pose: 'kneels' }]), ...DOUBTS.map((name) => [name, 4.6, 0, { pose: 'doubts' }]),
    ['jesus', 7, 0, { pose: 'walks', face: 1 }], ['jesus', 7, 1.2, { dx: 34, y: -4 }, 'even'], ['jesus', 8.2, 0, { pose: 'stands' }], ['matthew', 8.8, 0, { pose: 'kneels' }], ['jesus', 9.4, 0, { pose: 'walks', face: -1 }], ['jesus', 9.4, 1.2, { dx: 0, y: 12 }, 'even'], ['jesus', 10.6, 0, { pose: 'stands' }], ['thomas', 11.2, 0, { pose: 'kneels' }], ['jesus', 12, 0, { pose: 'blesses' }], ['jesus', 12, 0.8, { y: -20 }], ['glow', 12, 0, { up: 1 }], ['glow', 12, 2, { size: 1.3, show: 0.8 }],
  ] },
  // «Go and make disciples of all the nations.»
  { verse: '40.28.19', lasts: 15.6, cues: [
    ['jesus', 0.2, 0, { pose: 'sends' }], ['glow', 0.6, 2, { show: 0.4 }], ['ways', 0, 0, { up: 1 }], ...[4, 3, 5, 2, 6, 1, 7].flatMap((n, i) => [[`ways/w${n}`, 0.4 + i * 0.2, 0, { show: 1 }], [`ways/w${n}`, 0.4 + i * 0.2, 1.6, { size: 1 }, 'out']]), ...NAMES.flatMap((name) => { const road = ELEVEN[name][4]; const second = NAMES.filter((it) => ELEVEN[it][4] === road).indexOf(name); const at = LEAVES[road] + second * 1; const out = ROADS[road][0] < 0 ? -1 : 1; return [[name, at, 0, { pose: 'goes', face: out }], [name, at, 3.4, { ...half(road), size: 1.24 }, 'even'], [name, at + 3.4, 4, { ...end(road), size: 1.8 }, 'even'], [name, at + 6.4, 0.8, { show: 0 }]]; }),
    ...beside.flatMap((name, i) => { const at = LEAVES[i]; const seen = Math.abs(i - 3) < 2 ? 1.4 : 3.2; const out = ROADS[i][0] < 0 ? -1 : 1; const [mid, far] = [half(i), end(i)]; return [[name, at + 1, 0, { up: 1, dx: mid.dx * 0.4 - out * 46, y: mid.y * 0.5, size: 1.08 }], [name, at + seen, 1, { show: 1 }], [name, at + 1, 2.4, { dx: mid.dx - out * 52, y: mid.y - 8, size: 1.24 }, 'even'], [name, at + 3.4, 4, { dx: far.dx - out * 78, y: far.y - 12, size: 1.8 }, 'even'], [name, at + 6.4, 0.8, { show: 0 }]]; }),
  ] },
  // «And see, I am with you all the days, until the end of the age.»
  { verse: '40.28.20', lasts: 14, cues: [
    [`${NAMES.join(' ')} ${beside.join(' ')}`, 0, 0, { up: 0 }], ['jesus mount ways glow mist-1 mist-2', 0.2, 1.6, { y: 700 }], ['mist-3 lake', 0.2, 1.6, { y: 420 }], ['earth near', 0.4, 0, { up: 1 }], ['earth near', 0.6, 1.8, { y: -96 }], ['jesus mount ways glow mist-1 mist-2 mist-3 lake', 2, 0, { up: 0 }], ['sky', 1.4, 1.4, 'dusk'], ...[1, 2, 3, 4].flatMap((n) => [[`earth/l${n}`, 2 + (n - 1) * 1.1, 0.8, { show: 1 }], [`near/n${n}`, 2.6 + (n - 1) * 1.1, 0.8, { show: 1 }]]), ['sky', 4.2, 1.6, 'starry'], ['sky', 7.4, 1.6, 'dawn'], ['sky', 9.8, 1.6, 'day'], ['earth/air', 6, 4, { size: 1.1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  for (const [i, name] of ['mist-1', 'mist-2', 'mist-3'].entries()) of(name).x += 8 * swing(time, 0.3, i * 2);
  if (beat === MOUNTAIN) of('glow').size *= 1 + 0.04 * swing(time, 1.5);
  if (beat === OUT) for (const [i, name] of beside.entries()) of(name).y += 1.6 * swing(time, 2.4, i);
  if (beat === WORLD) for (const n of [1, 2, 3, 4]) { of(`near/n${n}`).show *= 0.92 + 0.08 * swing(time, 2, n); }
}
