// The mountain, Matthew 17, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is how much light there is: more and more, until nothing can be seen. Then a hand on a shoulder, and he is alone, as he always was.

const [LIGHT, CLOUD] = [0, 1];
const THREE = { peter: ['peter', -96, 0.22], james: ['jakob-sebedeus', 92, 0.26], john: ['johannes-apostel', 40, 0.16] };
const NAMES = Object.keys(THREE);
const TOP = -8;

export const cast = {
  summit: { behind: true, over: 0 }, 'puff-1': { like: 'bright', behind: true, over: 0 }, 'puff-2': { like: 'bright', behind: true, over: 0 }, radiance: { behind: true, over: 1, lit: true, sharp: 0.6 },
  jesus: { is: { walks: 'jesus.walk', prays: 'jesus.raise', stands: 'jesus.stand', touches: 'jesus.give', bends: 'jesus.bend' }, over: 5, lit: true, sharp: 1.4 }, white: { is: { prays: 'jesus.raise:linen/linen', stands: 'jesus.stand:linen/linen', speaks: 'jesus.talk:linen/linen' }, over: 6, lit: true, sharp: 1.4 }, moses: { is: 'moses.talk', limbs: false, over: 4, lit: true }, elijah: { is: 'elia.talk', limbs: false, over: 4, lit: true },
  ...Object.fromEntries(NAMES.map((name) => { const [look] = THREE[name]; return [name, { is: { walks: `${look}.walk`, sleeps: `${look}.sitsad`, looks: `${look}.sitback`, shields: `${look}.kneelsad`, falls: `${look}.bow`, lifts: `${look}.kneel`, stands: `${look}.stand`, offers: `${look}.plead` }, over: 8, shadow: 24 }]; })),
  booths: { over: 14, sharp: 1.2 }, bright: { over: 40, lit: true, sharp: 0.8 }, 'bright-2': { like: 'bright', over: 41, lit: true, sharp: 0.8 }, pulse: { is: 'burning-bush/glow', over: 44, lit: true, sharp: 0.4 },
};

export const first = {
  summit: { y: 460, z: 0.52 }, 'puff-1': { x: -190, y: -60, z: 1.6, size: 0.8, show: 0.9 }, 'puff-2': { x: 230, y: -30, z: 1.9, size: 0.9, show: 0.8 }, radiance: { dx: 0, y: TOP, z: 0.4, size: 0.3 }, 'radiance/r1': { show: 0 }, 'radiance/r2': { show: 0 }, 'radiance/r3': { show: 0 }, 'radiance/beams': { show: 0 },
  jesus: { dx: -20, y: 0, z: 0.36, pose: 'walks' }, white: { dx: 0, y: TOP, z: 0.35, pose: 'prays', show: 0 }, moses: { dx: -62, y: TOP, z: 0.38, show: 0 }, elijah: { dx: 62, y: TOP, z: 0.38, face: -1, show: 0 }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: THREE[name][1] - 60, z: THREE[name][2], pose: 'walks' }])),
  booths: { dx: -58, y: -132, z: 0.2, size: 0.1, show: 0 }, bright: { dx: -1100, y: -30, z: 0.1, size: 2, show: 0 }, pulse: { dx: 0, y: -300, z: 0.05, show: 0 }, 'bright-2': { dx: 1100, y: -230, z: 0.08, size: 2.2, show: 0, face: -1 }, world: { far: 0 }, sky: { is: 'blinding' },
};

export const beats = [
  // He was changed before their eyes. His face shone like the sun, and his clothes became white as light. Moses and Elijah appeared to them.
  { verse: '40.17.2-3 41.9.2-4 42.9.29-31', lasts: 17.4, cues: [
    ['sky', 0, 0.8, 'dusk'], [`jesus ${NAMES.join(' ')}`, 0, 0, { up: 1, steps: 1 }], ['summit', 0, 0, { up: 1 }], ['summit', 0, 2.6, { y: 0 }], ['puff-1 puff-2', 0.6, 1, { up: 1 }], ['jesus', 0, 2.6, { dx: 0, y: TOP }], ...NAMES.map((name) => [name, 0, 2.6, { dx: THREE[name][1], y: 2 }]), [`jesus ${NAMES.join(' ')}`, 2.6, 0, { steps: 0 }], ['jesus', 2.7, 0, { pose: 'prays' }], [NAMES.join(' '), 3, 0, { pose: 'sleeps' }, 'smooth', 0.2],
    ['world', 3.4, 1.6, { night: 0.2 }], ['white radiance', 4.6, 0, { up: 1 }], ['white', 4.6, 2, { show: 1 }], ['jesus', 6.4, 0.3, { show: 0 }], ['radiance/r1', 4.6, 1.4, { show: 1 }], ['radiance', 4.6, 4, { size: 1 }], ['radiance/r2', 5.6, 1.4, { show: 1 }], ['radiance/r3', 6.8, 1.6, { show: 1 }], ['radiance/beams', 7.2, 1.6, { show: 0.8 }], ['world', 5, 2.6, { night: -0.2 }], ['sky', 6, 2.4, 'blinding'], ['puff-1 puff-2', 6, 1.6, { show: 0 }], ['peter', 6.4, 0, { pose: 'looks' }], ['james', 6.8, 0, { pose: 'looks' }], ['john', 7, 0, { pose: 'looks' }], [NAMES.join(' '), 6.5, 0.16, { y: -8 }, 'smooth', 0.2], [NAMES.join(' '), 6.7, 0.2, { y: 2 }, 'fall', 0.2],
    ['moses', 8.6, 0, { up: 1 }], ['moses', 8.6, 1.2, { show: 1 }], ['elijah', 9.4, 0, { up: 1 }], ['elijah', 9.4, 1.2, { show: 1 }], ['white', 10, 0, { pose: 'speaks' }], ['peter', 11.4, 0, { pose: 'offers' }], ['booths', 11.8, 0, { up: 1, show: 1 }], ['booths', 11.8, 0.5, { size: 1 }, 'pop'], ...['b2', 'b1', 'b3'].flatMap((name, i) => [[`booths/${name}`, 11.8, 0, { size: 0 }], [`booths/${name}`, 12.4 + i * 0.4, 0.4, { size: 1 }, 'pop']]), ['white', 14, 0, { pose: 'stands' }],
  ] },
  // A shining cloud overshadowed them, and a voice said from the cloud: «This is my Son, whom I love. Listen to him!»
  { verse: '40.17.5 41.9.7 42.9.34-35', lasts: 8.6, cues: [
    ['booths', 0.4, 0.5, { show: 0, size: 0.6 }], ['bright bright-2', 0.6, 0, { up: 1, show: 1 }], ['bright', 0.6, 2.6, { dx: -60, size: 3.5 }], ['bright-2', 0.9, 2.6, { dx: 90, size: 3.6 }], ['peter', 1.6, 0, { pose: 'shields' }], ['booths', 1, 0, { up: 0 }], ...[3.4, 5.2].flatMap((at) => [['pulse', at, 0, { up: 1, size: 0.1, show: 0 }], ['pulse', at + 0.01, 0.5, { show: 0.6, size: 0.7 }, 'out'], ['pulse', at + 0.52, 1.3, { show: 0, size: 2 }, 'out']]), [NAMES.join(' '), 4.4, 0, { pose: 'falls' }, 'smooth', 0.2], ['moses elijah white radiance', 5, 0, { up: 0 }], ['jesus', 5, 0, { show: 1, pose: 'stands' }], ['world', 4, 1.6, { night: 0 }], ['sky', 5, 1.4, 'noon'], ['puff-1 puff-2', 5, 0, { show: 0.9 }],
  ] },
  // Jesus came and touched them and said: «Get up, and do not be afraid!» When they looked up, they saw no one but Jesus alone.
  { verse: '40.17.7-8 41.9.8 42.9.36', lasts: 14.4, cues: [
    ['pulse', 0, 0, { up: 0 }], ['bright', 0.2, 2.4, { dx: -1500 }], ['bright-2', 0.2, 2.4, { dx: 1500 }], ['bright bright-2', 2.8, 0, { up: 0 }], ['jesus', 3.4, 0, { pose: 'walks', face: -1 }], ['jesus', 3.4, 0.9, { dx: -44, z: 0.25 }, 'even'], ['jesus', 4.3, 0, { pose: 'bends' }], ['peter', 5, 0, { pose: 'lifts' }], ['jesus', 5.8, 0, { pose: 'walks', face: 1 }], ['jesus', 5.8, 0.6, { dx: -8, z: 0.24 }, 'even'], ['jesus', 6.4, 0, { pose: 'touches' }], ['john', 6.8, 0, { pose: 'lifts', face: -1 }], ['james', 7.4, 0, { pose: 'lifts', face: -1 }], ['jesus', 7.8, 0, { pose: 'stands' }], [NAMES.join(' '), 8.8, 0, { pose: 'stands' }, 'smooth', 0.24], ['air', 6, 2, { birds: 0.5 }],
    [`jesus ${NAMES.join(' ')}`, 11, 0, { pose: 'walks', face: 1, steps: 1 }], [`jesus ${NAMES.join(' ')}`, 11, 0, { face: 1 }], ['summit', 11, 3.2, { y: -90 }], ['jesus', 11, 3.2, { dx: 60, y: 20 }, 'even'], ...NAMES.map((name) => [name, 11.2, 3, { dx: THREE[name][1] * 0.6 - 30, y: 24 }, 'even']),
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('radiance/beams').turn += time * 3; of('radiance/r1').size *= 1 + 0.05 * swing(time, 2.1); of('radiance/r2').size *= 1 + 0.04 * swing(time, 1.6, 1); of('radiance/r3').size *= 1 + 0.03 * swing(time, 1.2, 2);
  of('puff-1').x += 8 * swing(time, 0.3); of('puff-2').x -= 8 * swing(time, 0.26);
  if (beat === LIGHT) { of('moses').y += 1.6 * swing(time, 1.3); of('elijah').y += 1.6 * swing(time, 1.3, 2); of('booths').y += 2.4 * swing(time, 1.4); }
  if (beat === CLOUD) { of('bright').y += 7 * swing(time, 0.8); of('bright-2').y += 7 * swing(time, 0.7, 2); }
}
