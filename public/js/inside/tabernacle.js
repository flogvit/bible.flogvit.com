// The tabernacle, Exodus 25-40 (docs/claude/go-inside.md). Every measure is the text's own, in cubits.
// The way in goes from the east: south is on the left and north on the right.
import { box, card, drape, every, face, front, glow, level, MAN, side } from '../inside-world.js';

const LINEN = ['#f3ebda', '#e6dbc4'];
const GOLD = ['#dba540', '#e6b551'];
const SILVER = '#cfd6da';
const CLOTH = ['#2f5f9e', '#6b3f86', '#b5322f', '#efe6d2'];

export const cast = {
  man: { is: 'man5.stand' }, woman: { is: 'woman.stand' }, boy: { is: 'child.stand' },
  priest: { is: 'priest.hold+bowl' }, washing: { is: 'priest2.stand' }, lamps: { is: 'priest.stand' }, bread: { is: 'priest3.stand' },
  levite: { is: 'levite.stand' }, censer: { is: 'highpriest.stand' }, linen: { is: 'priest3.kneel:linen/linen,turban' },
  sinai: { is: 'tabernacle/horeb' }, cloud: { is: 'tabernacle/pillar.cloud' }, fire: { is: 'tabernacle/pillar.fire' },
};

/** The cloth round the court, five cubits from pillar to pillar. The pillars have feet of bronze and bands of silver. */
const fenceAhead = (x0, x1, z) => [
  ...every(x0, x1, 1.25, (x, i) => front(x, x + 1.25, 0.1, 5, z, LINEN[i % 2])),
  ...every(x0, x1 + 1, 5, (x) => [front(x - 0.16, x + 0.16, 0, 5.15, z, '#9a6a3f'), front(x - 0.2, x + 0.2, 4.7, 4.9, z, SILVER), front(x - 0.28, x + 0.28, 0, 0.35, z, '#8a552d')]),
];
const fenceAlong = (x, z0, z1) => every(z0, z1, 5, (z) => [
  ...every(z, z + 5, 1.25, (a, i) => side(x, a, a + 1.25, 0.1, 5, LINEN[i % 2])),
  front(x - 0.14, x + 0.14, 0, 5.15, z, '#9a6a3f'), front(x - 0.18, x + 0.18, 4.7, 4.9, z, SILVER), front(x - 0.24, x + 0.24, 0, 0.35, z, '#8a552d'),
]);

/** Twenty boards on each side, each a cubit and a half wide, on two feet of silver. */
const boards = (z0, z1) => [-5, 5].flatMap((x) => every(z0, z1, 1.5, (z, i) => {
  const end = Math.min(z + 1.5, z1);
  return [side(x, z, end, 0.4, 10, GOLD[(i + (x > 0 ? 1 : 0)) % 2]), side(x, end - 0.08, end, 0.4, 10, '#a87424'), side(x, z + 0.12, z + 0.68, 0, 0.4, SILVER), side(x, z + 0.8, end - 0.1, 0, 0.4, '#b8c1c7')];
}));
/** The curtains over the boards, seen from below: each is four cubits wide, with cherubim woven into it. */
const WING = [[0.1, 0], [0.5, 0.42], [1.25, 0.62], [1.05, 0.3], [0.8, 0.02], [0.45, -0.2]];
const roof = (z0, z1, from = 0) => every(z0, z1, 4, (z, i) => {
  const end = Math.min(z + 4, z1);
  const middle = (z + end) / 2;
  return [
    level(-5, 5, z, end, CLOTH[(i + from) % 3], 10, { grade: false }),
    level(-5, 5, end - 0.16, end, '#e9c56c', 10, { grade: false }),
    ...[-3.4, 0, 3.4].flatMap((x) => [-1, 1].map((way) => face(WING.map(([u, v]) => [x + way * u, 9.99, middle - v * 1.5]), '#eac468', { a: 0.85, key: z }))),
  ];
});
const ground = (x, z0, z1) => level(-x, x, z0, z1, '#b98d5b', 0);

/** Outside the light is that of the sky. */
const outside = { from: 20, to: 170, most: 0.42 };

export const place = {
  ground: ['#dcbf8c', '#b98a55'],
  /** From above: the court, the Holy Place and the Most Holy. */
  plan: { box: [-25, 25, 0, 100], rooms: [[-25, 25, 0, 100], [-5, 5, 50, 70], [-5, 5, 70, 80]] },
  rooms: [
    {
      to: 0, open: true, air: outside,
      parts: [
        ...fenceAhead(-25, -10, 0), ...fenceAhead(10, 25, 0),
        drape({ x0: -10, x1: 10, y0: 0.15, y1: 5, z: 0.1, colors: CLOTH, fold: 0.62, hem: '#e9c56c', from: 13, to: 4, closed: 0.1 }),
        ...[-10, -3.33, 3.33, 10].map((x) => front(x - 0.18, x + 0.18, 0, 5.2, 0, '#9a6a3f', { key: 0.05 })),
        // The tribes camp round it, and not close by (Numbers 2:2).
        ...[[-13, -50], [13.5, -53], [-21, -40], [23, -43], [-34, -46], [37, -38], [-50, -52], [54, -56], [-58, -34], [66, -40], [-78, -48], [84, -50]].map(([x, z], i) => card(i % 3 === 1 ? 'tent-1' : 'tent-2', x, z, { w: 11 + (i % 4) })),
        card('man', -5.2, -70, MAN), card('woman', -3.4, -69.4, 3.55), card('boy', -2.1, -70.6, 2.5), card('levite', -6.2, -1.4, MAN), card('rod-5', -4.5, -1.2, 5),
      ],
    },
    {
      to: 50, open: true, air: outside,
      parts: [
        card('sinai', 60, 900, { h: 260 }), card('sinai', -2000, 905, { h: 190, flip: true }), card('sinai', 2120, 905, { h: 190, flip: true }),
        ...fenceAhead(-25, 25, 100), ...fenceAlong(-25, 0, 100), ...fenceAlong(25, 0, 100),
        // The cloud was over it by day, and fire was in it by night (Exodus 40:38).
        { ...glow(0, 34, 74.2, 46, '#ffb45e', 0.07), night: true }, card('fire', 0, 74.1, 70, { y: 10.6, lit: true, night: true }), card('cloud', 0, 74, 70, { y: 10.6, day: true }),
        card('tentfront', 0, 50, { w: 14.6 }),
        drape({ x0: -5, x1: 5, y0: 0.1, y1: 9.8, z: 50.1, colors: CLOTH, fold: 0.42, hem: '#e9c56c', from: 7, to: 2.4, closed: 0.12 }),
        ...[-4.75, -2.3, 0, 2.3, 4.75].map((x) => card('post', x, 50, 9.8)),
        box({ x: 0, z: 14, w: 5, d: 5, h: 3, fill: '#b06f3c', top: '#5f3518', sides: '#854d26' }),
        card('altar', 0, 13.98, { w: 5.12 }), card('altarfire', 0, 16, 2.9, { y: 2.9, lit: true, live: [0.035, 6] }),
        card('priest', -4.3, 13, MAN), card('rod-3', 3.3, 13.4, 3),
        card('basin', -2.3, 29.5, 1.9), card('washing', -0.7, 30.2, MAN),
        card('rod-10', 7.9, 49.4, 10), card('lamps', 9.1, 49, MAN),
      ],
    },
    {
      door: 50, shut: 7, to: 70,
      air: { fill: '#2b1410', from: 2, to: 30, most: 0.62 },
      parts: [
        ground(5, 50, 70), ...roof(50, 70), ...boards(50, 70),
        drape({ x0: -5, x1: 5, y0: 0.1, y1: 9.9, z: 70, colors: CLOTH, fold: 0.42, from: 4.2, to: 1.4, closed: 0.12, motif: { art: 'woven', w: 3.9, ys: [1.2, 4.3, 7.4] } }),
        ...[-4.6, -1.55, 1.55, 4.6].map((x) => card('veilpost', x, 69.9, 9.8)),
        glow(-3.1, 2.8, 60.9, 4.6, '#ffd98c', 0.13, 4, [0.02, 3]), card('lampstand', -3.1, 60.5, 3.4, { lit: true }), card('bread', -4.3, 61.3, MAN),
        card('washing', 4.5, 61.6, MAN), card('table', 3.1, 60.5, 2.2), card('rod-2', 1.7, 60.3, 2),
        card('incense', 0, 68, 2.22), card('smoke', 0.05, 67.9, 2.9, { y: 2.1, live: [0.03, 1.4] }), card('censer', -1.5, 68.2, MAN), card('rod-2', 0.85, 67.9, 2),
      ],
    },
    {
      door: 70, shut: 4.2,
      air: { fill: '#150c1d', from: -7, to: 9, most: 0.8 },
      parts: [
        ground(5, 70, 80), ...roof(70, 80, 5), ...boards(70, 80),
        ...every(-5, 5, 1.25, (x, i) => [front(x, x + 1.25, 0.4, 10, 80, GOLD[i % 2]), front(x + 0.1, x + 0.55, 0, 0.4, 80, SILVER), front(x + 0.68, x + 1.15, 0, 0.4, 80, '#b8c1c7')]),
        glow(0, 2.35, 77.6, 4.7, '#ffe9b0', 0.15, 6, [0.015, 1.2]), card('ark', 0, 76.5, { w: 3.52, lit: true }), card('linen', -2.3, 75.6, 2.3, { dim: 0.45 }), card('rod-2', 2.02, 76, 2, { dim: 0.4 }),
      ],
    },
  ],
};

/** Where the reader stands, and what to read there. `way` is where the path bends before the next one. */
export const stops = [
  { id: 'camp', level: 0.62, at: [0, 3.6, -84], look: -2.7, sky: 'starry' },
  { id: 'gate', level: 0.62, at: [0, 3.6, -21], sky: 'morning' },
  { id: 'altar', level: 0.57, at: [0, 3.6, 1.5], look: 0.3, way: [[4.9, 3.6, 11], [4.9, 3.6, 19.5]] },
  { id: 'basin', level: 0.5, at: [0.4, 3.6, 22], look: -1.3 },
  { id: 'tent', level: 0.6, at: [1, 3.6, 31], look: 0.15, way: [[1.15, 3.6, 49]] },
  { id: 'lampstand', near: '#8f6236', at: [0, 3.6, 54.3], look: -4.4 },
  { id: 'table', near: '#8f6236', at: [0, 3.6, 54.5], look: 4.9 },
  { id: 'incense', near: '#8f6236', at: [0, 3.6, 61] },
  { id: 'veil', near: '#8f6236', at: [1.9, 3.6, 63.8], look: -1.4, way: [[1.1, 3.6, 68.6]] },
  { id: 'ark', near: '#4c3550', at: [0, 3.5, 71.2] },
];
