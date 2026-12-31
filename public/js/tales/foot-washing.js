// He washes their feet, John 13, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a basin nobody would touch. He takes it, and when he is done, they take it themselves.

const [NOBODY, WASHES, PETER, EACH] = [0, 1, 2, 3];
/** Those along the wall, on their benches: who, how far to the side, and how far off. */
const THEY = { andrew: ['andreas', -140, 0.4], james: ['jakob-sebedeus', -96, 0.46], judas: ['judas-iskariot', 98, 0.44], thomas: ['tomas', 142, 0.4], john: ['johannes-apostel', 50, 0.5], peter: ['peter', -46, 0.5] };
const NAMES = Object.keys(THEY);
const TRACKS = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `track/t${n}`);

export const cast = {
  loft: { is: 'last-supper/loft', behind: true, over: 0 }, track: { over: 1 }, glow: { is: 'jesus-birth/glow', over: 1, lit: true, sharp: 0.5 }, 'lamp-1': { is: 'resurrection/lamp', over: 2, lit: true, sharp: 1.2 },
  ...Object.fromEntries(NAMES.map((name) => { const [look] = THEY[name]; return [name, { is: { sits: `${look}.chair`, stands: `${look}.stand`, points: `${look}.point`, away: `${look}.back`, asks: `${look}.plead`, washes: `${look}.tend`, dries: `${look}.tend+cloth`, ...(name === 'peter' && { no: 'peter.guard', all: 'peter.sitraise' }), ...(name === 'judas' && { low: 'judas-iskariot.chairsad' }) }, over: 4, shadow: 26 }]; })),
  jesus: { is: { sits: 'jesus.sit', stands: 'jesus.stand', gives: 'jesus.talk' }, over: 6, lit: true, sharp: 1.3 }, serves: { is: { stands: 'jesus.stand:linen/linen', pours: 'jesus.give:linen/linen+jar', walks: 'jesus.walk:linen/linen', washes: 'jesus.tend:linen/linen', dries: 'jesus.tend:linen/linen+cloth', speaks: 'jesus.talk:linen/linen' }, over: 7, lit: true, sharp: 1.3 },
  mantle: { is: '#robe', over: 5 }, jar: { is: '#jar', over: 5, shadow: 16 }, basin: { over: 8, sharp: 1.3 }, pour: { is: 'jesus-baptism/drops', over: 9, lit: true }, towel: { over: 9, sharp: 1.3 }, deep: { is: 'day-1/dark', over: 30 }, 'feet-1': { over: 32, sharp: 1.5 }, bowl: { like: 'basin', limbs: true, over: 34, sharp: 1.5 }, wipes: { like: 'towel', over: 36, sharp: 1.5 },
};

export const first = {
  loft: { dx: -20, z: 0.72, size: 1.16 }, track: { dx: -30, z: 0.3, size: 1.1 }, ...Object.fromEntries(TRACKS.map((name) => [name, { show: 0 }])), glow: { dx: 0, y: -70, z: 0.56, size: 0.9, show: 0.7 }, 'lamp-1': { dx: 0, y: -150, z: 0.6, size: 1.2 }, 'lamp-1/smoke': { show: 0 }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: 200, z: 0.5, pose: 'stands', show: 0, face: THEY[name][1] > 0 ? -1 : 1 }])),
  jesus: { dx: 4, z: 0.46, pose: 'sits' }, serves: { dx: 4, z: 0.34, show: 0 }, mantle: { dx: 8, z: 0.45, size: 0.8, show: 0 }, jar: { dx: 104, z: 0.28, size: 0.92 }, basin: { dx: 68, z: 0.2, size: 0.62 }, 'basin/clear': { show: 0 }, 'basin/murky': { show: 0 }, pour: { dx: 40, y: 0, z: 0.19, size: 0.4, show: 0 }, towel: { dx: 34, y: -6, z: 0.22, size: 0.8 },
  deep: { z: 0.1, show: 0 }, 'feet-1': { dx: 0, y: -104, z: 0.06, size: 1.7, show: 0 }, 'feet-1/shine': { show: 0 }, bowl: { dx: 6, y: -34, z: 0.05, size: 1.8, show: 0 }, 'bowl/murky': { show: 0 }, wipes: { dx: 160, y: -130, z: 0.04, size: 1.5, show: 0 }, world: { far: 0 }, sky: { is: 'evening' },
};

/** They come in one by one, with the road on their feet. */
const comes = (name, at) => [[name, at, 0, { up: 1, dx: 128, z: 0.62 }], [name, at, 0.3, { show: 1 }], [name, at, 0, { steps: 1 }], [name, at, 1.6, { dx: THEY[name][1], z: THEY[name][2] }, 'even'], [name, at + 1.6, 0, { steps: 0 }]];

export const beats = [
  // He got up from the meal, took off his cloak, tied a linen towel round himself and poured water into a basin.
  { verse: '43.13.4-5', lasts: 15.6, cues: [
    ['loft', 0, 0.3, { up: 1 }], ['glow lamp-1', 0.2, 0.4, { up: 1 }], ['jar basin towel', 0.4, 0.4, { up: 1 }, 'pop', 0.1], ['jesus', 0.3, 0.4, { up: 1 }], ['track', 0.6, 0, { up: 1 }], ...comes('andrew', 0.6), ...comes('james', 1.1), ...comes('peter', 1.6), ...comes('john', 2.1), ...comes('thomas', 2.6), ...comes('judas', 3), ...TRACKS.map((name, i) => [name, 1 + i * 0.3, 0.2, { show: 1 }]),
    ['thomas', 4.8, 0, { pose: 'points', face: -1 }], ['john', 5.4, 0, { pose: 'points', face: -1 }], ['thomas', 5.8, 0, { pose: 'away' }], ['peter', 6.2, 0, { pose: 'points' }], ['john', 6.4, 0, { pose: 'away' }], ['peter', 7.2, 0, { pose: 'away' }], ['andrew james', 6.8, 0, { pose: 'away' }, 'smooth', 0.2], [NAMES.join(' '), 8.4, 0, { pose: 'sits' }, 'smooth', 0.14],
    ['jesus', 9, 0, { pose: 'stands' }], ['mantle', 9.8, 0, { up: 1 }], ['mantle', 9.8, 0.4, { show: 1 }], ['serves', 9.8, 0, { up: 1, dx: 4, z: 0.45 }], ['serves', 9.8, 0.3, { show: 1 }], ['jesus', 9.9, 0.3, { show: 0 }], ['serves', 10.6, 0, { pose: 'walks' }], ['serves', 10.6, 0.9, { dx: 20, z: 0.28 }, 'even'], ['serves', 11.5, 0, { pose: 'pours' }], ['jar', 11.5, 0, { show: 0 }], ['towel', 11.5, 0.2, { show: 0 }], ['pour', 12, 0, { up: 1, dx: 68, y: -46, show: 1 }], ['pour', 12, 0.9, { y: -8, show: 0 }, 'fall'], ['basin/clear', 12.2, 0.8, { show: 1 }], ['jar', 13.6, 0, { show: 1, dx: 130 }], ['serves', 13.6, 0, { pose: 'stands' }],
  ] },
  // He began to wash the disciples' feet, and to dry them with the towel he had tied round himself.
  { verse: '43.13.5', lasts: 13.4, cues: [
    ['serves', 0.2, 0, { pose: 'walks', face: -1 }], ['serves', 0.2, 0.8, { dx: -84, z: 0.32 }, 'even'], ['basin', 0.2, 0.8, { dx: -124, z: 0.24 }], ['serves', 1, 0, { pose: 'washes' }], ['feet-1 bowl', 1.2, 0, { up: 1 }], ['feet-1 bowl', 1.2, 0.5, { show: 1 }], ['deep', 1.2, 0, { up: 1 }], ['deep', 1.2, 0.5, { show: 0.72 }], ['wipes', 1.4, 0, { up: 1 }], ...[1.8, 5.2, 8].flatMap((at, i) => [...(i ? [['feet-1', at - 0.5, 0.3, { x: -260 }], ['feet-1', at - 0.2, 0, { x: 260 }], ['feet-1/dirt', at - 0.2, 0, { show: 1 }], ['feet-1/shine', at - 0.2, 0, { show: 0 }], ['feet-1', at - 0.2, 0.4, { x: 0 }]] : []), ['wipes', at + 0.4, 0.3, { dx: 60, show: 1 }], ['wipes', at + 0.7, 1.2 - i * 0.2, { dx: -50, y: -96 }], ['feet-1/dirt', at + 0.7, 1.1 - i * 0.2, { show: 0 }], ['wipes', at + 1.9 - i * 0.2, 0.3, { dx: 160, y: -130, show: 0 }], ['feet-1/shine', at + 2 - i * 0.2, 0.3, { show: 1 }]]), ['bowl/murky', 2.6, 6, { show: 1 }], ['basin/murky', 2.6, 0, { show: 1 }],
    ['feet-1 bowl wipes', 10.8, 0.5, { show: 0 }], ['feet-1 bowl wipes', 11.4, 0, { up: 0 }], ['deep', 10.8, 0.6, { show: 0 }], ['deep', 11.4, 0, { up: 0 }], ['serves', 10.8, 0, { dx: -36, z: 0.3, pose: 'dries' }], ['basin', 10.8, 0, { dx: -78, z: 0.22 }],
  ] },
  // «Never shall you wash my feet!» «If I do not wash you, you have no part with me.» «Lord, not only my feet, but my hands and my head too!»
  { verse: '43.13.8-9', lasts: 13.4, cues: [
    ['serves', 0.3, 0, { pose: 'washes', face: -1 }], ['serves', 0.3, 0.6, { dx: 14, z: 0.32 }], ['basin', 0.3, 0.6, { dx: -26, z: 0.24 }], ['peter', 1.4, 0, { pose: 'stands' }], ['peter', 1.6, 0, { pose: 'no' }], ['peter', 1.6, 0.4, { dx: -66, y: -8 }], ['peter', 2, 0.2, { y: 0 }, 'fall'], ...[2.6, 3, 3.4].flatMap((at) => [['peter', at, 0.16, { turn: 6 }], ['peter', at + 0.18, 0.16, { turn: -6 }]]), ['peter', 3.8, 0.2, { turn: 0 }], ['serves', 4.6, 0, { pose: 'speaks' }], ['serves', 7, 0, { pose: 'washes' }], ['peter', 7.4, 0, { pose: 'stands' }], ['peter', 8, 0.5, { dx: -46, z: 0.4 }], ['peter', 8.6, 0, { pose: 'all' }], ['peter', 8.6, 0, { jumps: 6 }], ['pour', 9.4, 0, { show: 1, dx: -40, y: -150, z: 0.3, size: 0.8 }], ['pour', 9.4, 0.8, { y: -60, show: 0 }, 'fall'], ['pour', 10.4, 0, { show: 1, y: -150 }], ['pour', 10.4, 0.8, { y: -60, show: 0 }, 'fall'], ['peter', 11.2, 0, { jumps: 0, pose: 'sits' }], ['serves', 11.4, 0, { pose: 'dries' }],
  ] },
  // «If I, your Lord and Master, have washed your feet, you too must wash one another's feet.»
  { verse: '43.13.11-14', lasts: 17.4, cues: [
    ['serves', 0.4, 0, { pose: 'walks', face: 1 }], ['serves', 0.4, 0.9, { dx: 48, z: 0.34 }, 'even'], ['basin', 0.4, 0.9, { dx: 84, z: 0.24 }], ['judas', 1, 0, { pose: 'low' }], ['serves', 1.4, 0, { pose: 'washes' }], ['world', 1, 1.6, { night: 0.28 }], ['world', 0, 0, { at: 'judas', up: 60 }], ['world', 1.4, 3, { zoom: 1.4 }], ['serves', 4, 0, { pose: 'dries' }], ['world', 6, 1.6, { zoom: 1, night: 0 }], ['serves', 6.4, 0, { pose: 'stands' }],
    ['jesus', 7.2, 0, { pose: 'stands', dx: 48, z: 0.34, face: -1 }], ['jesus', 7.2, 0.4, { show: 1 }], ['serves', 7.4, 0.4, { show: 0 }], ['mantle', 7.2, 0.4, { show: 0 }], ['jesus', 8, 0.8, { dx: 0, z: 0.44 }], ['jesus', 8.8, 0, { pose: 'gives' }], ['towel', 9.4, 0, { dx: 30, y: -60, z: 0.3, size: 0.6 }], ['towel', 9.4, 0.3, { show: 1 }], ['towel', 9.8, 0.7, { dx: -24, y: -66 }], ['peter', 10, 0, { pose: 'stands' }], ['towel', 10.6, 0.2, { show: 0 }], ['peter', 10.8, 0, { pose: 'dries', face: -1 }], ['peter', 10.8, 0.7, { dx: -60, z: 0.36 }], ['basin', 10, 1, { dx: -98, z: 0.28 }], ['basin/murky', 10, 1, { show: 0 }], ['thomas', 12, 0, { pose: 'dries', face: -1 }], ['thomas', 12, 0.7, { dx: 86, z: 0.34 }], ['james', 13, 0, { pose: 'washes', face: -1 }], ['james', 13, 0.6, { dx: -104, z: 0.42 }], ['jesus', 13.4, 0, { pose: 'sits' }], ['jesus/light', 13.4, 2, { size: 1.3 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('lamp-1/flame').turn += 3 * swing(time, 6); of('glow').size *= 1 + 0.03 * swing(time, 1.7);
  if (beat === WASHES) { of('wipes').turn += 5 * swing(time, 9); of('bowl').y += 1.4 * swing(time, 2); }
  if (beat === EACH || beat === WASHES || beat === PETER) for (const name of ['serves', 'peter', 'thomas', 'james']) if (['washes', 'dries'].includes(of(name).pose)) of(name).turn += 2 * swing(time, 6);
  if (beat === NOBODY) of('jesus').turn += 0.6 * swing(time, 1.1);
}
