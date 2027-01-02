// A house in Capernaum, Mark 1:29-34 and 2:1-12 (docs/claude/go-inside.md). The text gives no measures. It is drawn
// as the houses that have been dug out there: walls of basalt without mortar, rooms round a yard, steps of stone up
// to a flat roof of beams, reeds and mud.
import { box, card, clamp, every, face, front, glow, level, MAN, side, smooth } from '../inside-world.js';

const STONE = ['#625b54', '#6e665e', '#57504a', '#79716a', '#5d5750', '#837a70'];
const MUD = '#9b8a72';
const CLAY = ['#b99a70', '#ae8f66'];
/** The under side of the roof, and the top of it. */
const [CEILING, ROOF] = [6.5, 7.5];
/** The hole they made. */
const HOLE = [2.5, 6.3, 29.4, 33];

const tale = (name, pose) => ({ is: `through-the-roof/${name}`, ...(pose && { pose }) });
export const cast = {
  boat: { is: 'boatmen' }, sail: { is: 'sailboat' }, groves: { is: 'through-the-roof/groves' }, palm: { is: 'palm' }, tree: { is: 'olivetree' }, hen: { is: 'hen' }, goat: { is: 'goat' },
  'jesus-walks': { is: 'temple-cleansing/jesus' }, peter: { is: 'temple-stones/peter' }, andrew: { is: 'temple-stones/andrew' }, james: { is: 'temple-stones/james' }, john: { is: 'temple-stones/john' }, grinds: { is: 'woman3.kneel' }, bakes: { is: 'woman6.tend' },
  'sick-1': { is: 'sunset-healings/sick-1' }, 'sick-2': { is: 'sunset-healings/sick-2' }, 'sick-3': { is: 'sunset-healings/sick-3' }, 'sick-4': { is: 'sunset-healings/sick-4' }, 'sick-5': { is: 'sunset-healings/sick-5' }, 'sick-6': { is: 'sunset-healings/sick-6' }, 'lamp-1': { is: 'sunset-healings/lamp-1' }, 'lamp-2': { is: 'sunset-healings/lamp-2' }, 'lamp-3': { is: 'sunset-healings/lamp-3' }, 'jesus-blesses': { is: 'sunset-healings/jesus' },
  'jesus-reaches': { is: 'jesus.reach' }, mother: { is: 'oldwoman.sit' }, daughter: { is: 'woman2.hold+bowl' },
  'jesus-speaks': tale('jesus', 'points'), 'out-1': tale('out-1'), 'out-2': tale('out-2'), 'out-3': tale('out-3'), crowd: { is: 'people' },
  'walks-1': tale('friend-1', 'walks'), 'walks-2': tale('friend-2', 'walks'), 'walks-3': tale('friend-3', 'walks'), 'walks-4': tale('friend-4', 'walks'), 'bends-1': tale('friend-1', 'bends'), 'bends-2': tale('friend-2', 'bends'), 'points-3': tale('friend-3', 'points'), 'holds-4': tale('friend-4', 'holds'),
  lies: tale('lame', 'lies'), walks: tale('lame', 'walks'),
  'folk-1': tale('folk-1', 'sits'), 'folk-2': tale('folk-2', 'sits'), 'folk-3': tale('folk-3', 'sits'), 'folk-4': tale('folk-4', 'sits'), 'folk-5': tale('folk-5', 'sits'), 'scribe-1': tale('scribe-1', 'sits'), 'scribe-2': tale('scribe-2', 'sits'), 'up-1': tale('folk-1', 'lifts'), 'up-3': tale('folk-3', 'lifts'), 'up-4': tale('folk-4', 'lifts'), 'up-5': tale('folk-5', 'lifts'),
};

const noise = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
/**
 * A wall of rough stones in mud. `on(u, v)` puts a place on the wall in the room, `u` along it and `v` up.
 */
const rubble = (on, u0, u1, v0, v1, key, seed) => {
  const out = [face([on(u0 - 0.05, v1 + 0.05), on(u1 + 0.05, v1 + 0.05), on(u1 + 0.05, v0), on(u0 - 0.05, v0)], MUD, { key })];
  for (let v = v0, row = 0; v < v1 - 0.2; row++) {
    const high = Math.min(0.72 + noise(seed + row * 3.1) * 0.62, v1 - v);
    for (let u = u0 - noise(seed + row) * 1.2, i = 0; u < u1; i++) {
      const n = seed * 7 + row * 31 + i * 5.3;
      const wide = 0.8 + noise(n) * 1.5;
      const [a, b, low, top] = [Math.max(u0, u) + 0.07, Math.min(u1, u + wide) - 0.07, v + 0.06, v + high - 0.06];
      u += wide;
      if (b - a < 0.25) continue;
      const cut = (k) => Math.min(0.26, (b - a) / 3) * (0.35 + noise(n + k));
      out.push(face([[a + cut(1), top], [b - cut(2), top - 0.05 * noise(n + 8)], [b, top - cut(3)], [b - 0.03, low + cut(4)], [b - cut(5), low], [a + cut(6), low + 0.04], [a, low + cut(7)], [a, top - cut(3)]].map(([x, y]) => on(x, y)), STONE[Math.floor(noise(n + 9) * 6)], { key: key - 0.001 }));
    }
    v += high;
  }
  return out;
};
const wall = (x0, x1, y0, y1, z, seed = 1) => rubble((u, v) => [u, v, z], x0, x1, y0, y1, z, seed);
const along = (x, z0, z1, y0, y1, seed = 1) => rubble((u, v) => [x, v, u], z0, z1, y0, y1, z1, seed);

/** A house in the village: dark walls, a door, a small window high up and a flat roof of mud. */
const house = (x, z, w, d, h, n) => [
  box({ x, z, w, d, h, fill: STONE[n % 3], top: CLAY[n % 2], sides: '#46403b' }),
  front(x - w / 2 - 0.2, x + w / 2 + 0.2, h - 0.5, h + 0.1, z - 0.05, CLAY[(n + 1) % 2]),
  front(x - w * 0.18 - 1.1, x - w * 0.18 + 1.1, 0, 4.2, z - 0.06, '#2b2521'), front(x + w * 0.24 - 0.5, x + w * 0.24 + 0.5, 4, 5, z - 0.06, '#2b2521'),
  { ...front(x + w * 0.24 - 0.5, x + w * 0.24 + 0.5, 4, 5, z - 0.07, '#ffcf7a', { lit: true }), night: true },
];
/** Who is there only from some of the places: `when` says how much, from 0 to 1. */
const only = (when, parts) => parts.map((it) => ({ key: it.key, group: (eye) => { const a = clamp(when(eye)); return a < 0.03 ? [] : [{ ...it, a: (it.a ?? 1) * a }]; } }));

const village = [
  ...house(-34, 44, 18, 14, 6.8, 0), ...house(-58, 30, 20, 16, 7.2, 1), ...house(30, 48, 20, 16, 7, 2), ...house(54, 34, 18, 14, 6.6, 3), ...house(-16, 62, 20, 14, 6.9, 4), ...house(10, 66, 22, 16, 7.4, 5), ...house(-46, 78, 22, 14, 7, 6), ...house(40, 80, 24, 14, 7.2, 7), ...house(-84, 60, 22, 16, 7, 8), ...house(80, 62, 22, 16, 7, 9), ...house(-4, 92, 24, 14, 7.4, 10),
  card('palm', -25, 40, 13), card('palm', 20.5, 56, 14), card('tree', 64, 70, 10), card('tree', -70, 76, 11),
];
const beyond = [card('groves', 0, 520, { w: 2200 }), level(-900, 900, -60, 520, '#c9b98c', -0.02), ...village];

/** The lake, the shore and the street, as far as the front of the house. */
const outside = [
  level(-900, 900, -420, -62, '#5a9aac', 0), level(-900, 900, -74, -62, '#8fc3c0', 0.01), level(-900, 900, -62.6, -61, '#e9efe2', 0.02), ...[[-4, 1, -198.6, 0.5], [3, 9, -196.6, 0.6], [-9, -2, -194, 0.8], [0, 8, -190, 1.2], [-15, -5, -186, 1.6], [7, 19, -181, 2.2], [-24, -6, -174, 3], [3, 30, -165, 4], [-46, -12, -154, 5], [18, 62, -142, 6], [-70, 4, -126, 7], [34, 120, -112, 8], [-130, -40, -98, 8]].map(([a, b, z, d]) => level(a, b, z, z + d, '#b5d9da', 0.02, { a: 0.55, grade: false })),
  level(-900, 900, -61, 0, '#d6c69c', 0), level(-14, 14, -40, 0, '#cdbb90', 0.01),
  card('boat', -7, -158, { w: 15 }, { live: [0.006, 1.1] }), card('sail', 27, -112, { w: 17 }), card('net', -15, -52, 4.2), card('net', -7.6, -50, 4.2),
  ...house(-31, -8, 20, 16, 6.8, 11), ...house(33, -4, 20, 16, 7, 12), ...house(-58, 2, 20, 16, 7, 13), ...house(60, 6, 22, 16, 6.8, 14), card('palm', -19.4, -12, 14), card('palm', 21.4, -9, 12.5), card('palm', 47, -14, 13),
  // The front of the house, with one door from the street into the yard.
  ...wall(-16, -1.7, 0, 6.6, 0, 3), ...wall(1.7, 16, 0, 6.6, 0, 5), ...wall(-1.7, 1.7, 4.8, 6.6, 0, 8), front(-2.5, 2.5, 4.6, 5.1, -0.05, '#8a5a30'), ...[-16, 16].map((x) => face([[x, 0, 0], [x, 6.6, 0], [x, 6.6, 24], [x, 0, 24]], '#46403b')), front(-16.2, 16.2, 6.5, 6.9, -0.05, CLAY[0]),
  card('plankdoor', -2.3, -0.1, { h: 4.6, w: 1.1 }), card('jars', 6.2, -1, 1.5),

  // «The whole town was gathered at the door.» It was evening.
  ...[
    glow(0, 2.8, -0.5, 7, '#ffdf9a', 0.05, 14, [0.02, 1.1]), card('jesus-blesses', 0, -0.7, 5.07), card('sick-1', -2.9, -3, 3.96), card('sick-2', 3, -3.4, 3.54, { flip: true }), card('sick-3', -5.6, -2.4, 2.85), card('sick-4', 5.6, -2.2, MAN, { flip: true }), card('sick-5', 1.5, -5.2, 2.64, { flip: true }), card('sick-6', -7.9, -4.6, 3.9), card('lies', -2.6, -6, 1.58),
    card('lamp-1', -4.9, -5.6, 3.96), card('lamp-2', 5.2, -5.8, MAN, { flip: true }), card('lamp-3', 8, -4.4, 4, { flip: true }), card('crowd', -11, -6, MAN), card('crowd', 11.6, -6.6, MAN), card('crowd', -16, -12, MAN), card('crowd', 16.6, -12.4, MAN),
  ].map((it) => ({ dim: 0.35, ...it, night: true })),
];

const cobbles = (x0, x1, z0, z1) => every(z0, z1, 1.15, (z, row) => every(x0 + (row % 2) * 0.7, x1 - 0.4, 1.55, (x, i) => {
  const n = row * 17 + i * 3.7;
  const [w, d] = [1.2 + noise(n) * 0.25, 0.9 + noise(n + 1) * 0.15];
  return [face([[x + 0.15, 0.01, z], [x + w - 0.2, 0.01, z], [x + w, 0.01, z + d * 0.5], [x + w - 0.25, 0.01, z + d], [x + 0.2, 0.01, z + d], [x, 0.01, z + d * 0.45]], ['#8f8375', '#9d9182', '#857a6d', '#a79a89'][Math.floor(noise(n + 2) * 4)])];
}));

/** The yard, which the rooms stood round and the families shared. */
const yard = [
  level(-13, 13, 0, 22, '#77695a', 0, { grade: false }), ...cobbles(-13, 13, 0.3, 21.6),
  ...along(-13, 0, 22, 0, 6.5, 11), ...along(13, 0, 22, 0, 6.5, 12),
  ...wall(-14, -10.3, 0, CEILING, 22, 21), ...wall(-7.1, -1.7, 0, CEILING, 22, 22), ...wall(1.7, 14, 0, CEILING, 22, 23), ...wall(-10.3, -7.1, 4.5, CEILING, 22, 24), ...wall(-1.7, 1.7, 4.7, CEILING, 22, 25),
  front(-10.9, -6.5, 4.3, 4.75, 21.95, '#8a5a30'), front(-2.3, 2.3, 4.5, 4.95, 21.95, '#8a5a30'),
  front(-14, 14, CEILING, ROOF, 21.9, CLAY[0]), ...every(-13, 13.5, 2.1, (x) => front(x, x + 0.5, CEILING + 0.15, CEILING + 0.6, 21.85, '#643d1d')),
  card('oven', -9.8, 10.6, 2.7), card('smoke-oven', -9.8, 10.4, 5), card('mill', -5.9, 14.6, 1.35), card('grinds', -4.1, 15, 2.9, { flip: true }), card('jars', -11.2, 16.6, 1.9), card('bakes', -7.3, 10.3, 3.3, { flip: true }), card('hen', -2.2, 13.2, 1), card('hen', -0.6, 14.4, 1, { flip: true }), card('net', 6.2, 19.4, 3.5),
  // The steps to the roof.
  ...every(0, 12, 1, (i) => [front(8.6, 11.9, 0, (ROOF * (i + 1)) / 12, 10 + i, STONE[i % 2 ? 1 : 4]), front(8.6, 11.9, (ROOF * (i + 1)) / 12 - 0.14, (ROOF * (i + 1)) / 12, 9.99 + i, '#a89d90'), level(8.6, 11.9, 10 + i, 11 + i, '#9a8f82', (ROOF * (i + 1)) / 12, { grade: false })]), face([[8.6, 0, 10], [8.6, ROOF, 22], [8.6, 0, 22]], '#4d4640'),

  // «They came into the house of Simon and Andrew, with James and John.»
  ...only(({ z }) => (3.5 - z) / 3, [card('jesus-walks', -1.2, 8, 5.02), card('peter', 1.7, 8.6, MAN), card('andrew', 3.9, 9.2, MAN), card('james', -3.4, 9.4, MAN), card('john', 6, 8.2, MAN)]),
  // «So many that there was no more room, not even at the door.»
  ...only(({ x }) => x / 1.5, [card('out-1', -1.1, 21.2, 4), card('out-2', 0.9, 21, 4), card('out-3', -2.9, 20.2, 3.9), card('crowd', 0.4, 23.4, MAN), card('sick-5', 0.1, 19.4, 2.64)]),
  ...only(({ x }) => x / 1.5, [card('walks-2', 3.7, 17.4, MAN), card('walks-4', 7.5, 17.5, MAN), card('mat', 5.3, 16.9, { w: 5 }, { y: 1.9 }), card('lies', 5.3, 16.8, 1.58, { y: 2.1 }), card('walks-1', 2.9, 16.2, 4.17), card('walks-3', 6.9, 16.1, MAN)]),
];

/** The small room, where the mother of Simon's wife lay. */
const bedroom = [
  level(-14, -4.6, 22, 32, '#8f7a5e', 0, { grade: false }), ...wall(-14, -4.6, 0, CEILING, 32, 31), ...along(-14, 22, 32, 0, CEILING, 32), ...along(-4.6, 22, 32, 0, CEILING, 33), level(-14, -4.6, 22, 32, '#7a5a3c', CEILING, { grade: false }), ...every(23, 32, 1.8, (z) => front(-14, -4.6, CEILING - 0.45, CEILING, z, '#643d1d')),
  front(-12.2, -11, 4.2, 5.4, 31.95, '#f3ead0', { lit: true }), card('niche', -5.9, 31.9, 1, { y: 3, lit: true }), glow(-5.5, 3.5, 31.8, 2, '#ffd98c', 0.14, 4, [0.05, 4]),
  card('mattress', -9.3, 29.6, { w: 5.6 }), card('jars', -12.9, 31.4, 1.7),
  ...only(({ x }) => (-3 - x) / 2, [card('mother', -9.1, 29.5, 2.95, { y: 0.45 }), card('jesus-reaches', -11.7, 28.8, MAN), glow(-11.5, 2.6, 29.1, 3.2, '#ffe9b8', 0.07, 8, [0.02, 1]), card('daughter', -6.3, 30.3, 3.5, { flip: true })]),
];

/** The large room. The light comes in where they have dug. */
const ropes = () => [[HOLE[0] + 0.5, 30.4], [HOLE[1] - 0.5, 30.4]].map(([x, z]) => face([[x - 0.05, CEILING, z], [x + 0.05, CEILING, z], [x + 0.05, 1, z], [x - 0.05, 1, z]], '#d9c9a0', { key: 30.6 }));
/** They are seen by one who is in the room, or comes down through the roof. */
const coming = ({ y }) => y > 3.62;
const there = (eye) => (coming(eye) ? 1 : (eye.z - 19) / 2);
const room = (above) => [
  level(-4, 12, 22, 38, '#8f7a5e', 0, { grade: false }), ...wall(-4, 12, 0, CEILING, 38, 41), ...along(-4, 22, 38, 0, CEILING, 42), ...along(12, 22, 38, 0, CEILING, 43),
  front(-2.6, -1.3, 4.3, 5.5, 37.95, '#f3ead0', { lit: true }), card('niche', 9.6, 37.9, 1, { y: 3, lit: true }), card('jars', 10.6, 37.3, 1.8),
  ...(above ? [] : [
    level(-4, HOLE[0], 22, 38, '#7a5a3c', CEILING, { grade: false }), level(HOLE[1], 12, 22, 38, '#7a5a3c', CEILING, { grade: false }), level(HOLE[0], HOLE[1], 22, HOLE[2], '#7a5a3c', CEILING, { grade: false }), level(HOLE[0], HOLE[1], HOLE[3], 38, '#7a5a3c', CEILING, { grade: false }),
    ...every(23, 38, 1.8, (z) => (z > HOLE[2] - 0.4 && z < HOLE[3] + 0.3 ? [front(-4, HOLE[0], CEILING - 0.45, CEILING, z, '#643d1d'), front(HOLE[1], 12, CEILING - 0.45, CEILING, z, '#643d1d')] : [front(-4, 12, CEILING - 0.45, CEILING, z, '#643d1d')])), card('reeds', (HOLE[0] + HOLE[1]) / 2, HOLE[3] + 0.1, { w: 4.6 }, { y: CEILING + 0.55, lit: true }),
  ]),
  // The light falls through the hole.
  face([[HOLE[0] + 0.2, CEILING, 32], [HOLE[1] - 0.2, CEILING, 32], [HOLE[1] + 0.9, 0, 32], [HOLE[0] - 0.9, 0, 32]], '#fff3cf', { a: 0.2, lit: true, key: 33 }), face([[HOLE[0] + 1, CEILING, 32], [HOLE[1] - 1, CEILING, 32], [HOLE[1] - 0.3, 0, 32], [HOLE[0] + 0.3, 0, 32]], '#fff3cf', { a: 0.2, lit: true, key: 33 }), level(HOLE[0] - 0.9, HOLE[1] + 0.9, 29.6, 33.4, '#e9d6a8', 0.01, { a: 0.55, lit: true }), card('dug', 6.9, 31.8, 0.7),
  ...only(there, [card('jesus-speaks', 1.2, 32.6, 5.07), card('scribe-1', 9.2, 34.6, 3.17, { flip: true }), card('scribe-2', 11, 33.8, 3.17, { flip: true }), card('folk-5', -2.6, 31, 3.17), card('folk-2', -1.6, 35.6, 3.1)]),
  // «Son, your sins are forgiven.» And he rose, took his mat and went out, for all of them to see.
  ...only((eye) => Math.min(there(eye), coming(eye) ? 1 : (25.6 - eye.z) / 1.2), [...ropes(), card('mat', 4.5, 30.7, { w: 5 }, { y: 0.7 }), card('lies', 4.5, 30.6, 1.58, { y: 0.9 }), card('folk-1', 6.4, 35.6, 2.96), card('folk-3', 3.9, 36, 2.96), card('folk-4', 8.6, 31, 3.1, { flip: true })]),
  ...only((eye) => (coming(eye) ? 0 : (eye.z - 24.6) / 1.2), [card('walks', 4.6, 31.9, 3.9, { flip: true }), card('matroll', 4.75, 31.8, { w: 2.5 }, { y: 2.2 }), card('up-1', 6.9, 35.6, 4.1), card('up-3', 3.4, 36, 4), card('up-4', 8.6, 32.4, 4.1, { flip: true })]),
];

/** The roof, from above. */
const [hx0, hx1, hz0, hz1] = HOLE;
const roof = [
  level(-14.4, 12.4, 22, 38.4, CLAY[0], ROOF, { grade: false }), ...every(22.4, 38, 2.6, (z, i) => level(-14.2 + noise(i) * 9, 2 + noise(i + 3) * 9, z, z + 0.35, '#a6875f', ROOF + 0.01, { grade: false })), front(-14.4, 12.4, ROOF - 0.9, ROOF, 22, '#8d6a44'), ...[-14.4, 12.4].map((x) => side(x, 22, 38.4, ROOF - 0.9, ROOF, '#8d6a44')),
  level(-14.4, 12.4, 37.6, 38.4, '#c9ab80', ROOF + 0.5, { grade: false }), front(-14.4, 12.4, ROOF, ROOF + 0.5, 37.6, '#9f8057'),
  // The hole, with the beams and the reeds that were in it.
  face([[hx0 + 0.3, ROOF + 0.02, hz0], [hx1 - 0.5, ROOF + 0.02, hz0 - 0.15], [hx1 + 0.1, ROOF + 0.02, hz0 + 1.1], [hx1, ROOF + 0.02, hz1 - 0.6], [hx1 - 1.1, ROOF + 0.02, hz1], [hx0 + 0.9, ROOF + 0.02, hz1 - 0.1], [hx0, ROOF + 0.02, hz1 - 1.1], [hx0 - 0.1, ROOF + 0.02, hz0 + 1]], '#2a1d13', { key: 36 }), face([[hx0 + 0.3, ROOF - 0.9, hz1 - 0.1], [hx1 - 0.3, ROOF - 0.9, hz1 - 0.1], [hx1 - 0.6, ROOF, hz1], [hx0 + 0.6, ROOF, hz1]], '#6b4d2f', { key: 35.9 }), ...[hz0 + 1.2, hz0 + 2.5].map((z) => level(hx0 - 0.1, hx1, z, z + 0.3, '#8a5a30', ROOF - 0.3, { key: 35.8, grade: false })),
  card('reeds', (hx0 + hx1) / 2, hz1 - 0.05, { w: 4 }, { y: ROOF + 0.5 }),
  card('dug', 8.4, 30, 0.95, { y: ROOF }), card('dug', 1, 33.6, 0.8, { y: ROOF, flip: true }), card('roller', -6.4, 34.4, 1, { y: ROOF }), card('jars', -9, 36.6, 1.6, { y: ROOF }),
  card('mat', 0.5, 28, { w: 4.8 }, { y: ROOF + 0.1 }), card('lies', 0.5, 27.9, 1.58, { y: ROOF + 0.3 }),
  card('bends-1', 1.6, 31.9, 4.1, { y: ROOF }), card('bends-2', 7.4, 31.4, 4.1, { y: ROOF, flip: true }), card('holds-4', 6.5, 34, MAN, { y: ROOF, flip: true }), card('points-3', 2.1, 34.6, MAN, { y: ROOF }),
];
const edge = [front(-14.4, 12.4, CEILING, ROOF, HOLE[3], '#6b4d2f'), ...every(-14, 12, 1.1, (x, i) => front(x, x + 0.5, CEILING + 0.1, CEILING + 0.55, HOLE[3] - 0.02, i % 2 ? '#8a5a30' : '#643d1d'))];

const far = { from: 60, to: 520, most: 0.5 };
const dim = { fill: '#1d130b', from: 0, to: 30, most: 0.5 };
export const place = {
  ground: ['#d3c296', '#b7a578'],
  /** From above: the yard, the small room, the large room and the steps. */
  plan: { box: [-16, 16, -2, 40], rooms: [[-14, 14, 0, 22], [-14, -4.6, 22, 32], [-4, 12, 22, 38], [8.6, 11.9, 10, 22]] },
  rooms: ({ y, z }) => {
    if (y > ROOF) return [{ open: true, air: far, parts: [...(z < 22 ? [...yard, ...outside] : []), ...roof, ...beyond] }];
    const within = z > 21.5;
    return [
      { to: 0, open: true, air: far, parts: outside },
      { to: 22, open: true, air: { from: 30, to: 300, most: 0.3 }, parts: yard },
      { to: 32, air: dim, parts: z > -6 ? bedroom : [] },
      { to: 38, air: dim, parts: z > -6 ? [...room(y > CEILING), ...(y > CEILING ? edge : [])] : [] },
      ...(within && y < CEILING ? [] : [{ open: true, air: far, parts: beyond }]),
    ];
  },
};

export const stops = [
  { id: 'lake', level: 0.68, zoom: 1.3, at: [0, 3.9, -205], sky: 'dawn', ground: ['#5a9aac', '#39768a'], near: '#2f6577', way: [[3, 3.7, -100], [0, 3.6, -40]] },
  { id: 'at-the-door', level: 0.56, at: [0, 3.6, -15.5], sky: 'evening', near: '#4f4a45' },
  { id: 'yard', level: 0.52, at: [0, 3.6, -4.6], sky: 'day', near: '#6d6254', way: [[-1, 3.6, 4], [-7.6, 3.6, 12]] },
  { id: 'fever', level: 0.56, at: [-8.9, 3.6, 21.5], near: '#5f4d38', way: [[-5, 3.6, 14]] },
  { id: 'no-room', level: 0.56, at: [2.3, 3.6, 4.6], near: '#6d6254', way: [[8.2, 3.8, 7.4], [10.2, 7.4, 14], [9.6, ROOF + 3.9, 19.4]] },
  { id: 'roof', level: 0.36, at: [3.9, ROOF + 4.4, 20.6], near: '#8a7049', way: [[4.4, ROOF + 2.4, 28.4], [4.4, 7, 29.6], [4.2, 4.6, 28]] },
  { id: 'let-down', level: 0.6, at: [3.1, 3.6, 23.6], near: '#5f4d38' },
  { id: 'walks-home', level: 0.58, at: [3.5, 3.6, 25.9], near: '#5f4d38' },
];
