// Jesus is baptised, Matthew 3, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a queue. They all go down into the same river, and what the water takes from them drifts away. He stands in the queue like the others.
import { VOICE, sound } from '../walk-kit.js';

const [QUEUE, STOPS, UNDER, HEAVEN] = [0, 1, 2, 3];
/** The queue behind the river, from the one who is next: Jesus is the third. */
const LINE = ['next-1', 'next-2', 'jesus', 'next-4', 'next-5', 'next-6'];
const REST = ['next-4', 'next-5', 'next-6'];
const [HEAD, STEP, FAR] = [-2, 60, 0.6];
const at = (i) => HEAD - i * STEP;
const one = (look) => ({ is: { stands: `${look}.stand`, walks: `${look}.walk`, bows: `${look}.kneelsad`, lifts: `${look}.raise`, looks: `${look}.point`, kneels: `${look}.kneel` }, over: 3, shadow: 26 });
/** Where those who are baptised stand, and how deep. */
const [DEEP, WAIST] = [0.24, 74];

export const cast = {
  river: { behind: true, over: 0 }, 'next-1': one('soldier2'), 'next-2': one('woman3'), 'next-4': one('merchant'), 'next-5': one('widow'), 'next-6': one('old3'),
  john: { is: { stands: 'johannes-doperen.stand', blesses: 'johannes-doperen.bless', asks: 'johannes-doperen.heart', begs: 'johannes-doperen.plead', shows: 'johannes-doperen.point' }, over: 4, lit: true }, jesus: { is: { stands: 'jesus.stand', walks: 'jesus.walk', speaks: 'jesus.talk', bows: 'jesus.fold', prays: 'jesus.raise' }, over: 5, lit: true, sharp: 1.3 },
  'murk-1': { over: 6 }, 'murk-2': { like: 'murk-1', over: 6 }, stream: { over: 8 }, ring: { is: 'storm-calmed/ring', over: 9 }, drops: { over: 11 }, reeds: { over: 12, shadow: 0 }, rift: { behind: true, lit: true, sharp: 0.7 }, dove: { over: 13, lit: true, sharp: 1.6 }, shine: { is: 'jesus-birth/glow', over: 2, lit: true, sharp: 0.5 }, ...VOICE,
};

export const first = {
  river: { z: 0.5 }, stream: { z: 0.16 }, ...Object.fromEntries(LINE.map((name, i) => [name, { dx: at(i), z: FAR, y: 0 }])), john: { dx: 62, y: WAIST, z: 0.28, face: -1 }, 'murk-1': { dx: 0, z: 0.14, y: 6, show: 0 }, 'murk-2': { dx: 0, z: 0.14, y: 6, show: 0 }, ring: { dx: 0, z: 0.13, y: 10, show: 0 }, drops: { dx: 0, z: 0.2, y: 60, show: 0 }, reeds: { x: -150, z: 0.05, size: 1.2 },
  rift: { dx: 0, y: -470, z: 0.9, size: 0.06, show: 0 }, 'rift/rays': { show: 0 }, dove: { dx: -20, y: -470, z: 0.5, size: 0.3, show: 0 }, shine: { dx: 0, y: -60, z: 0.3, size: 0.1, show: 0 }, world: { far: 0 }, sky: { is: 'morning' },
};

/** One of them goes down to John, under, and up again on the other side. */
const baptised = (name, when, murk) => [
  [name, when, 0, { pose: 'walks' }], [name, when, 1, { dx: 4, z: DEEP, y: WAIST }, 'even'], [name, when + 1, 0, { pose: 'stands' }], ['john', when + 1, 0, { pose: 'blesses' }], [name, when + 1.5, 0.35, { y: 210 }, 'fall'], ['ring', when + 1.7, 0, { up: 1, show: 0.9, size: 0.3 }], ['ring', when + 1.71, 1.3, { size: 1.5, show: 0 }, 'out'],
  [murk, when + 1.9, 0, { up: 1, dx: 4, show: 0, size: 0.6 }], [murk, when + 1.9, 0.4, { show: 0.95, size: 1.3 }], [murk, when + 2, 3.4, { dx: 250 }, 'even'], [murk, when + 4.4, 1, { show: 0 }],
  [name, when + 2.3, 0.4, { y: WAIST - 14 }, 'out'], [name, when + 2.3, 0, { pose: 'lifts' }], ['drops', when + 2.4, 0, { up: 1, show: 1, dx: 4, y: 60, size: 0.7 }], ['drops', when + 2.4, 0.7, { y: 96, size: 1.1, show: 0 }, 'fall'], [name, when + 2.7, 0.3, { y: WAIST }], ['john', when + 2.9, 0, { pose: 'stands' }], [name, when + 3.3, 0, { pose: 'walks' }], [name, when + 3.3, 1.3, { dx: 126, z: FAR - 0.1, y: 0 }, 'even'], [name, when + 4.6, 0, { pose: 'lifts' }],
];

export const beats = [
  // The whole people were baptised.
  { verse: '40.3.5-6 41.1.5 42.3.21', lasts: 12.6, cues: [
    ['river stream reeds', 0, 0.4, { up: 1 }], ['john', 0.2, 0.4, { up: 1 }], [LINE.join(' '), 0.3, 0.4, { up: 1 }, 'pop', 0.08], ['air', 0, 1, { birds: 0.4 }], ...baptised('next-1', 1.4, 'murk-1'),
    ['next-2 jesus next-4 next-5 next-6', 3, 0, { pose: 'walks' }], ...LINE.slice(1).map((name, i) => [name, 3, 0.8, { dx: at(i) }, 'even']), ['next-2 jesus next-4 next-5 next-6', 3.8, 0, { pose: 'stands' }], ...baptised('next-2', 6, 'murk-2'),
    ['jesus next-4 next-5 next-6', 7.6, 0, { pose: 'walks' }], ...LINE.slice(2).map((name, i) => [name, 7.6, 0.8, { dx: at(i) }, 'even']), ['jesus next-4 next-5 next-6', 8.4, 0, { pose: 'stands' }], ['next-1', 9.6, 1.2, { dx: 150 }],
  ] },
  // John tried to stop him: «It is I who need to be baptised by you, and you come to me?»
  { verse: '40.3.14', lasts: 9.4, cues: [
    ['jesus', 0.3, 0, { pose: 'walks' }], ['jesus', 0.3, 1.3, { dx: -14, z: DEEP, y: WAIST }, 'even'], ['jesus', 1.6, 0, { pose: 'stands' }], ['john', 1.2, 0, { pose: 'stands' }], ['john', 2, 0.6, { dx: 90 }], ['john', 2.4, 0, { pose: 'asks' }], ['john', 3.6, 0, { pose: 'shows' }], ['john', 4.6, 0, { pose: 'begs' }], ['jesus', 5.6, 0, { pose: 'speaks' }], ['john', 6.6, 0, { pose: 'stands' }], ['john', 6.8, 0.7, { dx: 60 }], ['jesus', 7.4, 0, { pose: 'bows' }], ['john', 8, 0, { pose: 'blesses' }], [REST.join(' '), 5, 0, { pose: 'looks' }, 'smooth', 0.2],
  ] },
  // When Jesus had been baptised, the heavens opened, and he saw the Spirit of God coming down like a dove.
  { verse: '40.3.16 41.1.10 42.3.21-22', lasts: 12.4, cues: [
    ['air', 0, 0.8, { birds: 0 }], ['jesus', 0.3, 0.6, { y: 230 }], [REST.join(' '), 0.4, 0, { pose: 'stands' }], ['ring', 0.7, 0, { show: 0.9, size: 0.3, dx: -14 }], ['ring', 0.71, 2.4, { size: 2.6, show: 0 }, 'out'], ['world', 0.6, 1, { night: 0.1 }], ['world', 0, 0, { at: 'john', up: 100 }], ['world', 0.4, 1.8, { zoom: 1.2 }],
    ['jesus', 3, 0.5, { y: WAIST - 16 }, 'out'], ['jesus', 3, 0, { pose: 'stands' }], ['drops', 3.1, 0, { show: 1, dx: -14, y: 60, size: 0.8 }], ['drops', 3.1, 0.8, { y: 96, size: 1.3, show: 0 }, 'fall'], ['jesus', 3.5, 0.3, { y: WAIST }], ['world', 3, 1.4, { zoom: 1, night: 0 }], ['jesus', 4.2, 0, { pose: 'prays' }], ['john', 4, 0, { pose: 'stands' }],
    ['rift', 4.8, 0, { up: 1 }], ['rift', 4.8, 1.2, { size: 1.24, show: 1 }], ['sky', 4.8, 1.6, 'thirdday'], ['rift/rays', 5.6, 1.2, { show: 1 }], ['dove', 6.4, 0, { up: 1 }], ['dove', 6.4, 0.4, { show: 1 }], ['dove', 6.4, 3.4, { dx: -14, y: -128, z: 0.24, size: 1 }], ['shine', 7.4, 0, { up: 1, dx: -14 }], ['shine', 7.4, 2.2, { size: 0.9, show: 0.8 }], [REST.join(' '), 6.4, 0, { pose: 'looks' }, 'smooth', 0.2], ['john', 7, 0, { pose: 'shows' }],
  ] },
  // A voice from heaven said: «This is my Son, whom I love. He is my joy.»
  { verse: '40.3.17 41.1.11 42.3.22', lasts: 11, cues: [
    ...sound(0.5, { dx: -4, y: -420, z: 0.8, size: 1.3 }), ...sound(2.6, { dx: -4, y: -420, z: 0.8, size: 1.3 }), ['shine', 0.6, 2.4, { size: 1.7, show: 0.95 }], ['ring', 1.4, 0, { show: 1, size: 0.4 }], ['ring', 1.41, 3.4, { size: 5, show: 0 }, 'out'], ['world', 0.6, 2, { night: -0.12 }], ['jesus', 4.4, 0, { pose: 'stands' }], ['next-4', 2.6, 0, { pose: 'kneels' }], ['next-5', 3, 0, { pose: 'lifts' }], ['next-6', 3.4, 0, { pose: 'kneels' }], ['next-1 next-2', 2.8, 0, { pose: 'kneels', face: -1 }, 'smooth', 0.3], ['john', 3.6, 0, { pose: 'begs' }], ['air', 3, 2, { birds: 0.5 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  // The river goes to the right, and takes everything with it.
  of('river').dx = ((time * 14) % 190) - 95; of('stream').dx = ((time * 26) % 190) - 95; of('stream').y += 3 * swing(time, 1.4);
  of('reeds').turn += 3 * swing(time, 1.1);
  if (beat === UNDER || beat === HEAVEN) { of('dove').y += 5 * swing(time, 2.2); of('dove/wing-l').wide = 0.75 + 0.35 * swing(time, 6); of('dove/wing-r').wide = 0.75 + 0.35 * swing(time, 6); of('shine').size *= 1 + 0.04 * swing(time, 1.7); of('rift/rays').turn += 1.6 * swing(time, 0.6); }
  if (beat === QUEUE || beat === STOPS) for (const [i, name] of LINE.entries()) of(name).turn += 0.8 * swing(time, 1.3, i);
}
