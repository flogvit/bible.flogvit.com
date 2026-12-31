// The angel and Mary, Luke 1, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a light that is handed on, from one king to the next. It comes to a cradle, and there it does not go out.

const [COMES, KINGS, COVERED, YES] = [0, 1, 2, 3];
const LINE = [1, 2, 3, 4, 5].map((n) => `line/k${n}`);
/** Where Mary works, and where the angel stands. */
const [HERS, HIS] = [-70, 74];

export const cast = {
  room: { behind: true, over: 0, lit: 'beam' }, quern: { over: 5, shadow: 44 }, mary: { is: { works: 'maria-jesu-mor.tend', kneels: 'maria-jesu-mor.kneel', stands: 'maria-jesu-mor.stand', wonders: 'maria-jesu-mor.heart', asks: 'maria-jesu-mor.talk', opens: 'maria-jesu-mor.raise' }, over: 6, shadow: 34, lit: true },
  gabriel: { is: { greets: 'gabriel.bless', stands: 'gabriel.stand', tells: 'gabriel.talk', lifts: 'gabriel.raise' }, over: 4, lit: true }, glow: { is: 'burning-bush/glow', over: 2, lit: true, sharp: 0.5 }, inner: { like: 'glow', over: 7, lit: true, sharp: 0.6 },
  line: { over: 12, lit: true }, star: { like: 'glow', over: 11, lit: true, sharp: 0.6 }, cover: { over: 1, lit: true, sharp: 0.6 }, kin: { over: 14, sharp: 1.2 },
};

export const first = {
  room: { z: 0.72, size: 1.24 }, 'room/beam': { show: 0.9 }, quern: { dx: 0, z: 0.22 }, 'quern/flour': { size: 0.5 }, mary: { dx: HERS, z: 0.26, pose: 'works' }, gabriel: { dx: HIS, z: 0.34, face: -1, show: 0 }, glow: { dx: HIS, y: -80, z: 0.36, size: 0.05, show: 0 },
  line: { dx: -40, y: -452, z: 0.5, size: 1.16 }, ...Object.fromEntries([...LINE, 'line/cradle', 'line/on'].map((name) => [name, { show: 0 }])), star: { dx: 82, y: -466, z: 0.52, size: 0.1, show: 0 }, cover: { dx: HERS, y: -260, z: 0.3, show: 0 }, kin: { dx: 60, y: -120, z: 0.3, size: 0.1, show: 0 }, inner: { dx: HERS, y: -84, z: 0.2, size: 0.05, show: 0 }, world: { far: 0 }, sky: { is: 'dawn' },
};

export const beats = [
  // The angel came in to her and said: «Greetings, you who have found favour! The Lord is with you.»
  { verse: '42.1.28', lasts: 10.4, cues: [
    ['room', 0, 0.4, { up: 1 }], ['quern mary', 0.2, 0.4, { up: 1 }], ['air', 0, 1, { dust: 0.4 }], ['quern/flour', 0.6, 3.4, { size: 1 }], ['world', 3.4, 1.2, { night: 0.16 }], ['room/beam', 3.4, 1.2, { show: 0.3 }],
    ['glow', 3.6, 0, { up: 1 }], ['glow', 3.6, 2, { size: 1.5, show: 0.9 }], ['gabriel', 4.4, 0, { up: 1 }], ['gabriel', 4.4, 1.2, { show: 1 }], ['mary', 4.4, 0, { pose: 'kneels' }], ['mary', 5.2, 0, { pose: 'stands' }], ['mary', 5.2, 0.16, { y: -10 }, 'out'], ['mary', 5.36, 0.16, { y: 0 }, 'fall'], ['mary', 5.4, 0.7, { dx: HERS - 26 }], ['mary', 7.8, 0, { pose: 'wonders' }],
  ] },
  // «The Lord God will give him the throne of David, his father. He will be king for ever, and there will be no end to his kingdom.»
  { verse: '42.1.32-33', lasts: 13, cues: [
    ['gabriel', 0.2, 0, { pose: 'stands' }], ['gabriel', 0.8, 0, { pose: 'lifts' }], ['world', 0, 1, { night: 0.3 }], ['line', 0.4, 0, { up: 1 }], ...LINE.flatMap((name, i) => [[name, 0.8 + i * 1.05, 0, { y: 8 }], [name, 0.8 + i * 1.05, 0.5, { show: 1, y: 0 }], [name, 1.9 + i * 1.05, 0.7, { show: 0.24 }]]),
    ['line/cradle', 6.2, 0, { size: 0.4 }], ['line/cradle', 6.2, 0.6, { show: 1, size: 1 }, 'pop'], ['star', 6.4, 0, { up: 1 }], ['star', 6.4, 1.6, { size: 0.62, show: 0.95 }], ['mary', 6.8, 0, { pose: 'stands' }], ['mary', 6.8, 0.8, { dx: HERS }], ['line/on', 7.6, 0, { x: -30 }], ['line/on', 7.6, 1.2, { show: 1, x: 0 }], [LINE.join(' '), 8.2, 0.8, { show: 0.8 }, 'smooth', -0.12], ['gabriel', 8.4, 0, { pose: 'greets' }], ['mary', 10.2, 0, { pose: 'asks' }],
  ] },
  // «The Holy Spirit will come over you, and the power of the Most High will overshadow you.»
  { verse: '42.1.35', lasts: 12.4, cues: [
    ['line star', 0, 0.8, { show: 0 }], ['line star', 0.8, 0, { up: 0 }], ['gabriel', 0.4, 0, { pose: 'lifts' }], ['cover', 0.6, 0, { up: 1 }], ['cover', 0.6, 2.8, { y: 0, show: 1 }], ['world', 0.6, 2.6, { night: 0.46 }], ['mary', 1.8, 0, { pose: 'wonders' }], ['air', 0, 1, { dust: 0 }], ['cover', 4.6, 1.6, { show: 0.5 }], ['world', 4.6, 1.4, { night: 0.24 }],
    ['gabriel', 5, 0, { pose: 'tells' }], ['kin', 5.4, 0, { up: 1, show: 1 }], ['kin', 5.4, 0.5, { size: 1 }, 'pop'], ...[6.6, 7.7, 8.8].flatMap((at) => [['kin/her', at, 0.16, { y: -7 }, 'out'], ['kin/her', at + 0.16, 0.2, { y: 0 }, 'fall']]), ['mary', 7.8, 0, { pose: 'asks' }], ['kin', 10.6, 0.6, { show: 0, size: 0.6 }], ['gabriel', 10.6, 0, { pose: 'stands' }], ['mary', 11, 0, { pose: 'stands' }],
  ] },
  // Then Mary said: «I am the servant of the Lord. Let it happen to me as you have said.» And the angel left her.
  { verse: '42.1.38', lasts: 13.4, cues: [
    ['kin', 0, 0, { up: 0 }], ['mary', 1.6, 0, { pose: 'kneels' }], ['mary', 3.2, 0, { pose: 'opens' }], ['inner', 3.4, 0, { up: 1 }], ['inner', 3.4, 1.4, { size: 0.15, show: 1 }], ['cover', 3.4, 2, { size: 0.3, show: 0, y: -10 }], ['cover', 5.4, 0, { up: 0 }], ['gabriel', 5, 0, { pose: 'greets' }], ['gabriel', 6, 1.4, { show: 0 }], ['glow', 6, 1.6, { size: 0.05, show: 0 }], ['gabriel glow', 7.6, 0, { up: 0 }], ['world', 6, 1.8, { night: 0 }],
    ['room/beam', 6.6, 0, { turn: -9 }], ['room/beam', 6.6, 1.4, { show: 0.9 }], ['air', 7, 1, { dust: 0.4 }], ['mary', 7.4, 0, { pose: 'wonders' }], ['mary', 9.8, 0, { pose: 'works' }], ['inner', 9.8, 0.4, { y: -58, dx: HERS + 6 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
/** When she works, in each picture: from, and to. */
const WORKS = { [COMES]: [0, 4.4], [YES]: [9.8, 99] };

export function moves({ time, beat, since, of }) {
  const [from, to] = WORKS[beat] ?? [99, 99];
  if (since > from) {
    // The stone goes on for a little after she has let go.
    const round = (since < to ? since : to + 0.7 * (1 - Math.exp(-(since - to) * 1.4))) * 3.4;
    of('quern/handle').x += 22 * Math.cos(round); of('quern/handle').y += 5 * Math.sin(round);
    if (since < to) of('mary').turn += 2.4 * Math.cos(round);
  }
  const breath = swing(time, 1.6);
  of('glow').size *= 1 + 0.04 * breath; of('inner').size *= 1 + 0.12 * breath; of('star').size *= 1 + 0.07 * breath;
  if (beat === KINGS) of('line').y += 2.4 * swing(time, 0.9);
  if (beat === COVERED) of('cover').size *= 1 + 0.02 * breath;
  if (beat !== YES) of('gabriel').y += 2 * swing(time, 1.1);
}
