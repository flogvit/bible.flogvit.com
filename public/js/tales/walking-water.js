// Jesus comes over the water, Matthew 14, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a light far off that comes nearer. As long as Peter looks at it, he can walk, and when he sinks, there is a hand.
import { aboard } from '../walk-kit.js';

const [ROWS, GHOST, WALKS, HAND, CALM] = [0, 1, 2, 3, 4];
/** Where they sit, in the boat's own drawing. */
const SEATS = { andrew: [-96, -88], james: [-44, -88], john: [58, -88], peter: [116, -90] };
const MEN = Object.keys(SEATS);
const BOAT = 'mast boat';
const one = (look) => ({ is: { sits: `${look}.sit`, rows: `${look}.pull`, cries: `${look}.sitraise`, stands: `${look}.stand`, asks: `${look}.plead`, kneels: `${look}.kneel` }, behind: true, over: 2 });

export const cast = {
  peak: { is: 'transfiguration/summit', behind: true, over: 0 }, prays: { is: 'jesus.kneel', limbs: false, behind: true, over: 1, lit: true }, mast: { is: 'storm-calmed/mast', behind: true, over: 1 }, boat: { is: 'storm-calmed/boat', behind: true, over: 4 }, andrew: one('andreas'), james: one('jakob-sebedeus'), john: one('johannes-apostel'),
  peter: { is: { sits: 'peter.sit', rows: 'peter.pull', cries: 'peter.sitraise', stands: 'peter.stand', climbs: 'peter.bend', walks: 'peter.walk', reaches: 'peter.reach', sinks: 'peter.raise', kneels: 'peter.kneel' }, behind: true, over: 2, sharp: 1.3 }, jesus: { is: { walks: 'jesus.walk', stands: 'jesus.stand', calms: 'jesus.talk', calls: 'jesus.give', sits: 'jesus.sit' }, behind: true, over: 3, lit: true, sharp: 1.4 },
  'wave-1': { is: 'jonah-nineveh/wave-1', behind: true, over: 5 }, 'wave-2': { like: 'wave-1', limbs: true, behind: true, over: 5 }, 'wave-3': { like: 'wave-1', limbs: true, behind: true, over: 0 }, billow: { is: 'storm-calmed/billow', behind: true, over: 2, sharp: 0.6 }, path: { behind: true, over: 6, lit: true }, ring: { is: 'storm-calmed/ring', behind: true, over: 7, lit: true }, mirror: { is: 'storm-calmed/mirror', behind: true, over: 0, lit: true, sharp: 0.4 },
  deep: { is: 'day-1/dark', over: 60 }, grip: { over: 70, lit: true, sharp: 1.8 },
};

export const first = {
  peak: { x: -150, y: -30, z: 2.2, size: 0.9 }, prays: { x: -150, y: -44, z: 2.18, size: 0.62 }, mast: { dx: 52, y: 40, z: 0.6, size: 0.62 }, 'mast/furled': { show: 1 }, 'mast/sail': { show: 0 }, boat: { dx: 52, y: 40, z: 0.59, size: 0.62 }, ...Object.fromEntries(MEN.map((name) => [name, { z: 0.6, size: 0.7, pose: 'rows' }])),
  jesus: { dx: -190, y: 26, z: 1.5, show: 0, pose: 'walks' }, 'wave-1': { z: 0.46, y: 118, wide: 1.08 }, 'wave-2': { z: 0.18, y: 172 }, 'wave-3': { z: 1.1, y: 76, wide: 1.4 }, billow: { dx: -40, y: 560, z: 0.5 }, path: { dx: -190, y: 40, z: 1.4, show: 0 }, ring: { z: 0.3, show: 0 }, mirror: { z: 0.9, y: 16, show: 0 }, deep: { z: 0.1, show: 0 }, grip: { dx: 0, y: -220, z: 0.06, size: 0.3, show: 0 }, world: { far: 0 }, sky: { is: 'night' },
};

export const beats = [
  // He was there alone. The boat was already far from land, and hard pressed by the waves, for the wind was against them.
  { verse: '40.14.23-24 41.6.46-48', lasts: 11, cues: [
    ['peak prays', 0, 0.5, { up: 1 }], ['wave-3 wave-1 wave-2', 0, 0.4, { up: 1 }], [`${BOAT} ${MEN.join(' ')}`, 0.2, 0.5, { up: 1 }], ['sky', 1, 1.6, 'storm'], ['world', 1, 1.6, { night: 0.32 }], ...[1.6, 3.6, 5.6, 7.6].flatMap((at) => [['boat mast', at, 0.9, { dx: 78 }, 'out'], ['boat mast', at + 0.9, 1.1, { dx: 52 }]]), ['peak', 7.6, 2.4, { y: 30, show: 0.4 }], ['prays', 7.6, 1.6, { show: 0 }], ['peak prays', 10.4, 0, { up: 0 }],
  ] },
  // They cried out in fear. But at once he said to them: «Take heart! It is I. Do not be afraid!»
  { verse: '40.14.26-27 41.6.49-50', lasts: 12.4, cues: [
    ['jesus path', 0.2, 0, { up: 1 }], ['jesus', 0.2, 1, { show: 1 }], ['path', 0.2, 1, { show: 0.8 }], ['jesus', 0.2, 5.6, { dx: -128, z: 0.66, y: 30 }, 'even'], ['path', 0.2, 5.6, { dx: -128, z: 0.62, y: 34 }, 'even'], ['boat mast', 0.4, 2, { dx: 78 }], ['john', 2, 0, { pose: 'sits' }], ['james', 2.6, 0, { pose: 'cries' }], ['andrew', 2.9, 0, { pose: 'cries' }], ['john', 3.1, 0, { pose: 'asks' }], ['peter', 3.3, 0, { pose: 'cries' }], ['world', 0, 0, { at: 'boat', up: 110 }], ['world', 2, 4, { zoom: 1.2 }], ['jesus', 5.8, 0, { pose: 'stands' }], ['jesus', 6.4, 0, { pose: 'calms' }], ['world', 6, 1.6, { night: 0.2 }], ['james andrew', 8, 0, { pose: 'sits' }, 'smooth', 0.3], ['john', 8.6, 0, { pose: 'sits' }], ['peter', 9, 0, { pose: 'stands' }], ['world', 9.4, 1.6, { zoom: 1 }],
  ] },
  // Peter climbed out of the boat and walked on the water towards Jesus. But when he saw the wind, he was afraid, and began to sink.
  { verse: '40.14.29-30', lasts: 15.6, cues: [
    ['jesus', 0.3, 0, { pose: 'calls' }], ['jesus', 0.2, 1, { dx: -122, z: 0.46, y: 34 }], ['path', 0.2, 1, { dx: -122, z: 0.42, y: 38 }], ['peter', 1, 0, { pose: 'climbs', face: -1 }], ['peter', 1.6, 0.9, { dx: 58, y: 34, z: 0.42, size: 1 }], ['ring', 2.4, 0, { up: 1, dx: 58, y: 36, z: 0.43, show: 0.9, size: 0.2 }], ['ring', 2.41, 1, { size: 1, show: 0 }, 'out'], ['peter', 2.6, 0, { pose: 'walks' }], ['peter', 2.8, 3.6, { dx: -26 }, 'even'], ...[3.6, 4.6, 5.6].flatMap((at, i) => [['ring', at, 0, { dx: 38 - i * 24, show: 0.9, size: 0.2 }], ['ring', at + 0.01, 0.9, { size: 1, show: 0 }, 'out']]), ['james john andrew', 3, 0, { pose: 'stands' }, 'smooth', 0.2], ['world', 0, 0, { at: 'peter', up: 100 }], ['world', 2.4, 3, { zoom: 1.24 }],
    ['billow', 6, 0, { up: 1, face: -1, dx: 210 }], ['billow', 6.2, 2.4, { y: 60, dx: 150 }], ['world', 6.4, 1.6, { night: 0.4 }], ['air', 6.2, 1, { rain: 0.7 }], ['peter', 7.4, 0, { pose: 'reaches', face: 1 }], ['peter', 8.8, 0, { pose: 'sinks' }], ['peter', 8.8, 2, { y: 128 }], ['jesus', 9.4, 0, { pose: 'walks' }], ['jesus', 9.4, 1.4, { dx: -88 }], ['peter', 11, 1.6, { y: 236 }], ['billow', 10.6, 1.8, { y: 380, dx: 60 }, 'fall'], ['deep', 11.4, 0, { up: 1 }], ['deep', 11.4, 1.5, { show: 1 }], ['world', 11.6, 1.4, { zoom: 1.5 }],
  ] },
  // At once Jesus stretched out his hand and took hold of him.
  { verse: '40.14.31', lasts: 8.6, cues: [
    ['world', 0, 0, { zoom: 1 }], ['grip', 1, 0, { up: 1, y: -160 }], ['grip', 1, 0.7, { show: 1 }], ['grip', 1, 1.6, { size: 1.24, y: -250 }], ['air', 0, 0.8, { rain: 0 }], ['grip', 3.6, 3, { y: -330 }], ['grip', 6.8, 0.8, { show: 0 }], ['billow', 0, 0, { up: 0 }], ['deep', 7.2, 1.2, { show: 0 }], ['peter', 6, 0, { dx: -34, y: 34, pose: 'stands', face: -1 }], ['jesus', 6, 0, { dx: -88, pose: 'stands' }],
  ] },
  // When they had climbed into the boat, the wind died down. Those in the boat fell down before him.
  { verse: '40.14.32-33 41.6.51', lasts: 13.4, cues: [
    ['deep grip', 0, 0, { up: 0 }], ['jesus peter', 0.2, 0, { pose: 'walks', face: 1 }], ['jesus', 0.2, 1.8, { dx: 6, z: 0.46 }, 'even'], ['peter', 0.2, 1.8, { dx: 58, z: 0.46 }, 'even'], ['path', 0.4, 1.6, { show: 0 }], ['jesus peter', 2, 1, { y: -30, z: 0.605, size: 0.76 }], ['peter', 2, 1, { dx: 112 }], ['jesus', 2, 1, { dx: 50 }], ['jesus', 3, 0, { pose: 'stands' }], ['peter', 3, 0, { pose: 'sits', face: -1 }], ['wave-1', 1.4, 3, { y: 240 }], ['wave-2', 1.4, 3, { y: 330 }], ['wave-3', 1.4, 3, { y: 210 }], ['mirror', 1.6, 0, { up: 1 }], ['mirror', 1.6, 2.4, { show: 1 }], ['sky', 1.6, 2.2, 'starry'], ['world', 1.6, 2, { night: 0.1 }], ['james john andrew peter', 5.6, 0, { pose: 'kneels' }, 'smooth', 0.36], ['world', 0, 0, { at: 'boat', up: 90 }], ['world', 6, 4, { zoom: 1.24 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  // The sea is high until the wind lies down.
  const high = beat === CALM ? Math.max(0, 1 - since / 3) : 1;
  const [boat, mast] = [of('boat'), of('mast')];
  for (const it of [boat, mast]) { it.y += high * 11 * swing(time, 1.5) + (1 - high) * 1.5 * swing(time, 0.8); it.turn += high * 6 * swing(time, 1.5, 1) + (1 - high) * 0.6 * swing(time, 0.8); }
  for (const [i, name] of ['wave-1', 'wave-2', 'wave-3'].entries()) { of(name).dx = ((time * (34 + i * 20)) % 90) - 45; of(name).y += high * 9 * swing(time, 1.5, i * 1.6); }
  for (const name of MEN) {
    // Peter is not in the boat while he walks.
    if (name === 'peter' && ((beat === WALKS && since > 1.6) || beat === HAND || (beat === CALM && since < 3))) continue;
    const [pose, size] = [of(name).pose, of(name).size]; const at = { ...of(name) };
    if (beat === CALM && name === 'peter') Object.assign(of(name), { dx: 0, y: 0 });
    aboard(of, 'boat', name, ...SEATS[name]);
    of(name).z = 0.605; of(name).pose = pose; of(name).size = size; if (at.face) of(name).face = at.face;
    if (beat === ROWS) of(name).turn += 7 * swing(time, 3.1);
  }
  if (beat === GHOST || beat === WALKS) { of('path').wide *= 1 + 0.1 * swing(time, 2.4); of('path').y += 3 * swing(time, 1.5); of('jesus').y += 3 * swing(time, 1.5); }
  if (beat === CALM && since >= 3) { of('jesus').y = boat.y - 70; of('jesus').turn += boat.turn; }
  if (beat === HAND) of('grip').turn += 1.6 * swing(time, 1.2);
}
