// The temple Solomon built, 1 Kings 6-8 and 2 Chronicles 3-4 (docs/claude/go-inside.md). The way in goes from
// the east, so the south is on the left and the north on the right. «The right side of the house» is the south.
import { box, card, clamp, every, face, front, glow, level, MAN, side, smooth } from '../inside-world.js';

const STONE = ['#e4d9c2', '#d8cbb0'];
const CEDAR = ['#a9662f', '#9b5c29'];
const GOLD = ['#dba540', '#e6b551'];
const CARVED = '#f0cd78';

export const cast = {
  man: { is: 'man4.walk' }, woman: { is: 'woman4.stand' }, mason: { is: 'man9.hold' }, priest: { is: 'priest.stand' }, priest2: { is: 'priest2.hold+bowl' }, priest3: { is: 'priest3.stand' },
  solomon: { is: 'king.stand' }, levite: { is: 'levite.stand' }, olive: { is: 'flood/olive' }, hills: { is: 'flood/ararat' },
};

/** Cherubim, palm trees and open flowers, cut into the walls all the way round: what is flat on a wall is a list of points, along it and up. */
const PALM = [[[-0.1, 0], [0.1, 0], [0.07, 2.4], [-0.07, 2.4]], [[0, 2.3], [-0.55, 2.95], [-1.15, 2.7], [-1.35, 2.1], [-0.85, 2.45]], [[0, 2.3], [0.55, 2.95], [1.15, 2.7], [1.35, 2.1], [0.85, 2.45]], [[0, 2.35], [-0.3, 3.25], [-0.8, 3.45], [-0.5, 2.9]], [[0, 2.35], [0.3, 3.25], [0.8, 3.45], [0.5, 2.9]]];
const CHERUB = [[[-0.28, 0], [0.28, 0], [0.16, 1.5], [-0.16, 1.5]], [[-0.1, 1.5], [-0.6, 2.3], [-1.6, 2.5], [-1.4, 1.9], [-1, 1.5], [-0.6, 1.1]], [[0.1, 1.5], [0.6, 2.3], [1.6, 2.5], [1.4, 1.9], [1, 1.5], [0.6, 1.1]], [[-0.2, 1.6], [0.2, 1.6], [0.26, 1.95], [0, 2.1], [-0.26, 1.95]]];
const FLOWER = [Array.from({ length: 16 }, (_, i) => [0.45 * (i % 2 ? 0.66 : 1) * Math.cos(i * 0.3927), 0.45 * (i % 2 ? 0.66 : 1) * Math.sin(i * 0.3927)])];
const cut = (shape, x, z, y, size = 1) => shape.map((points) => face(points.map(([a, b]) => [x, y + b * size, z + a * size]), CARVED, { key: z - 0.5, a: 0.9 }));
const ahead = (shape, x, y, z, size = 1) => shape.map((points) => face(points.map(([a, b]) => [x + a * size, y + b * size, z]), CARVED, { a: 0.9 }));

/** A wall of boards with gold over them, five cubits at a time. */
const gilded = (z0, z1, high, windows) => [-10, 10].flatMap((x) => every(z0, z1, 5, (z, i) => [
  side(x, z, z + 5, 0, high, GOLD[(i + (x > 0 ? 1 : 0)) % 2]), side(x, z + 4.9, z + 5, 0, high, '#9a6a22'),
  ...[1, 9, 17].filter((y) => y < high - 5).flatMap((y, n) => [...cut((i + n) % 2 ? PALM : CHERUB, x, z + 2.5, y, 1.75), ...cut(FLOWER, x, z + 2.5, y + 6.9, 1)]),
  ...(windows ? [side(x, z + 1.7, z + 3.3, 23, 27.4, '#8a5a1f'), side(x, z + 2, z + 3, 23.3, 27.1, '#fdf3cf', { lit: true })] : []),
]));

const far = { from: 40, to: 260, most: 0.45 };
/** Two doors with everything that is carved on them, each `half` the opening wide. They open as the reader comes, and until then it is dark behind them. */
const doors = (z, half, high, from = 11, to = 4) => ({
  key: z,
  group: ({ z: eye }) => {
    const open = smooth((from - (z - eye)) / (from - to));
    const wide = half * (1 - open * 0.86);
    const dark = z - eye < from ? [] : [front(-half, half, 0, high + 0.1, z + 0.05, '#2a1810')];
    return [...dark, ...[-1, 1].map((way) => ({ key: z, art: 'doorleaf', at: [way * (half - wide / 2), 0, z], w: wide, h: high, flip: way > 0 }))];
  },
});

export const place = {
  ground: ['#dccdaa', '#b3a07a'],
  /** From above: the court, the porch, the hall and the innermost room. */
  plan: { box: [-45, 45, -110, 80], rooms: [[-45, 45, -110, 80], [-10, 10, 0, 10], [-10, 10, 10, 50], [-10, 10, 50, 70]] },
  rooms: [
    {
      to: 10, open: true, air: far,
      parts: [
        card('hills', 0, 1000, { w: 3600 }),
        // The wall of the inner court: three courses of hewn stone and one of cedar beams (6:36), with a way in.
        card('courtwall', -28.5, -110, 5.85), card('courtwall', 28.5, -110, 5.85), front(-4.6, -3, 0, 7.2, -110.1, '#cbbb9a'), front(3, 4.6, 0, 7.2, -110.1, '#cbbb9a'), front(-5.2, 5.2, 7.2, 8, -110.1, '#8f5a30'),
        card('mason', -7.5, -118, MAN), card('man', 6, -124, MAN), card('woman', 8.2, -123.5, 3.6),
        // The altar of bronze stood before the house, and the sea to the south east (7:39; 2 Chronicles 4:1, 10).
        card('bronzealtar', 0, -70, { w: 20 }), card('altarfire', 0, -64, 5.4, { y: 9.8, lit: true, live: [0.035, 6] }), card('smoke', 1, -63, 26, { y: 14, live: [0.015, 1] }),
        card('priest2', -12.6, -71, MAN), card('rod-10', 11.6, -70.6, 10),
        card('sea', -16, -30, 7.74), card('priest', -7.6, -31, MAN), card('rod-5', -9.6, -30.6, 5), card('rod-2', -9.6, -30.6, 2, { y: 5 }),
        ...[[-27, 6], [-27, 18], [-27, 30], [27, 6], [27, 18], [27, 30]].map(([x, z]) => card('stand', x, z, 5.9)),
        // The rooms along the sides of the house are five cubits high, three on top of each other (6:5-10).
        ...[-1, 1].flatMap((way) => [0, 5, 10].map((y, i) => front(...(way < 0 ? [-20, -12] : [12, 20]), y, y + 5, 10.2, STONE[i % 2])), ), front(-20, -12, 4.9, 5.1, 10.1, '#b8a888'), front(12, 20, 4.9, 5.1, 10.1, '#b8a888'),
        ...[-18, -14, 14, 18].flatMap((x) => [2, 7, 12].map((y) => front(x - 0.5, x + 0.5, y, y + 1.6, 10.05, '#4a3a2c'))),
        // The porch is as wide as the house and ten cubits deep.
        ...every(0, 30, 2.5, (y, i) => [front(-12, -7.6, y, y + 2.5, 0, STONE[i % 2]), front(7.6, 12, y, y + 2.5, 0, STONE[(i + 1) % 2])]), ...every(23, 30, 2.5, (y, i) => front(-7.6, 7.6, y, Math.min(y + 2.5, 30), 0, STONE[i % 2])),
        front(-12.6, 12.6, 30, 31.2, -0.1, '#8f5a30'), ...every(-12, 12, 2, (x) => front(x + 0.3, x + 1.7, 31.2, 32.2, -0.1, '#cbbb9a')),
        level(-13, 13, -3, 10, '#cfc0a2', 0.05),
        card('pillar', -5, -1.5, 23.2), card('pillar', 5, -1.5, 23.2), card('levite', -8.6, -2.4, MAN), card('solomon', 8.3, -2.6, 4.1),
        ...[-5, 5].map((x) => side(x * 2, 0, 10, 0, 30, '#c9b489')), level(-10, 10, 0, 10, '#9c5f2c', 30, { grade: false }),
        ...every(0, 20, 2.5, (y, i) => [front(-10, -5, y, y + 2.5, 10, CEDAR[i % 2]), front(5, 10, y, y + 2.5, 10, CEDAR[(i + 1) % 2])]), ...every(15, 30, 2.5, (y, i) => front(-10, 10, y, y + 2.5, 10, CEDAR[i % 2])),
        front(-5.5, -5, 0, 15.5, 9.95, '#b8842f'), front(5, 5.5, 0, 15.5, 9.95, '#b8842f'), front(-5.5, 5.5, 15, 15.8, 9.95, '#b8842f'),
        doors(9.9, 5, 15),
        ...[[-46, -60, 10], [52, -40, 11], [-58, 10, 11], [60, 30, 12], [-70, 60, 12], [78, 80, 12]].map(([x, z, h]) => card('olive', x, z, h)),
      ],
    },
    {
      door: 10, shut: 11, to: 50,
      air: { fill: '#2b1508', from: 2, to: 60, most: 0.6 },
      parts: [
        ...every(10, 50, 5, (z, i) => level(-10, 10, z, z + 5, ['#b9863a', '#ad7b32'][i % 2], 0, { grade: false })), ...every(10, 50, 5, (z, i) => [level(-10, 10, z, z + 5, ['#7c4a22', '#70421d'][i % 2], 30, { grade: false }), front(-10, 10, 28.6, 30, z + 4.9, '#5f3716')]),
        ...gilded(10, 50, 30, true),
        // The wall before the innermost room, with the doors of olive wood and the chains of gold (6:21, 31).
        ...every(-10, -4, 2, (x, i) => front(x, x + 2, 0, 30, 50, GOLD[i % 2])), ...every(4, 10, 2, (x, i) => front(x, x + 2, 0, 30, 50, GOLD[(i + 1) % 2])), front(-4, 4, 14, 30, 50, GOLD[0]),
        ...[-7, 7].flatMap((x) => [...ahead(PALM, x, 1, 49.9, 2), ...ahead(CHERUB, x, 9.5, 49.9, 1.9), ...ahead(FLOWER, x, 16.4, 49.9, 1.3), ...ahead(PALM, x, 18.4, 49.9, 2)]), ...ahead(CHERUB, 0, 17, 49.9, 2.4), ...[-3, 3].flatMap((x) => ahead(FLOWER, x, 26, 49.9, 1.2)),
        front(-4.5, -4, 0, 14.4, 49.85, '#b8842f'), front(4, 4.5, 0, 14.4, 49.85, '#b8842f'), front(-4.5, 4.5, 14, 14.7, 49.85, '#b8842f'), doors(49.9, 4, 14, 12, 4.5), { ...card('chains', 0, 48.9, { w: 9 }), at: [0, 0.6, 48.9] },
        // Ten lampstands, five on each side.
        ...[17, 24, 31, 38, 45].flatMap((z) => [glow(-7.4, 3, z + 0.4, 3.4, '#ffd98c', 0.1, 3, [0.02, 3]), card('lampstand', -7.4, z, 3.6, { lit: true }), glow(7.4, 3, z + 0.4, 3.4, '#ffd98c', 0.1, 3, [0.02, 3]), card('lampstand', 7.4, z, 3.6, { lit: true })]),
        // Chronicles has ten tables too, five on each side (2 Chronicles 4:8).
        ...[20.5, 27.5, 34.5, 41.5, 48].flatMap((z) => [card('table', -7.6, z, 2.2), card('table', 7.6, z, 2.2)]), card('priest3', -3.6, 27, MAN), card('incense', 0, 46, 2.22), card('smoke', 0.05, 45.9, 3.4, { y: 2.1, live: [0.03, 1.4] }),
      ],
    },
    {
      door: 50, shut: 12,
      air: { fill: '#150c1d', from: -2, to: 26, most: 0.78 },
      parts: [
        ...every(50, 70, 5, (z, i) => [level(-10, 10, z, z + 5, ['#b9863a', '#ad7b32'][i % 2], 0, { grade: false }), level(-10, 10, z, z + 5, GOLD[i % 2], 20, { grade: false })]),
        ...gilded(50, 70, 20, false),
        ...every(-10, 10, 2.5, (x, i) => front(x, x + 2.5, 0, 20, 70, GOLD[i % 2])), ...[-7.5, -2.5, 2.5, 7.5].flatMap((x, i) => ahead(i % 2 ? PALM : CHERUB, x, 12.4, 69.9, 2)),
        glow(0, 6, 66, 11, '#ffe9b0', 0.05, 14, [0.015, 1.2]),
        card('cherub', -5, 63, { w: 10 }, { dim: 0.35 }), card('cherub', 5, 63, { w: 10 }, { dim: 0.35, flip: true }),
        card('ark', 0, 62, { w: 3.52, lit: true }), card('rod-10', 9.3, 62.4, 10, { dim: 0.5 }),
        // «The cloud filled the house»: it is there when the reader has come all the way in.
        { key: 61, group: ({ z }) => [0, 1, 2].map((i) => card('cloud', [-3, 3, 0][i], 61.5 - i * 0.7, { w: [17, 15, 20][i] }, { a: [0.85, 0.8, 0.55][i] * clamp(smooth((z - 51.5) / 4)), y: [-1, 1.5, -2.4][i], flip: i === 1, lit: true })) },
      ],
    },
  ],
};

export const stops = [
  { id: 'house', level: 0.72, at: [0, 3.6, -190], sky: 'dawn', near: '#8a7a55' },
  { id: 'stones', level: 0.62, at: [0, 3.6, -131], sky: 'morning' },
  { id: 'bronze-altar', level: 0.64, at: [0, 3.6, -99], way: [[17, 3.6, -76], [17, 3.6, -56]] },
  { id: 'sea', level: 0.6, at: [-10, 3.6, -50], look: -2.2, way: [[0, 3.6, -40]] },
  { id: 'pillars', level: 0.76, at: [0, 3.6, -29] },
  { id: 'doors', level: 0.72, at: [0, 3.6, -8], near: '#8a5a2c' },
  { id: 'hall', level: 0.58, at: [0, 3.6, 13], near: '#8f6236', way: [[-2, 3.6, 40], [-1.9, 3.6, 46]] },
  { id: 'cherubim', level: 0.62, at: [0, 3.6, 48.8], near: '#6b4a3a' },
  { id: 'cloud', level: 0.6, at: [0, 3.6, 55.6], near: '#4c3550' },
];
