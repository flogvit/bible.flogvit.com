// The ark of Noah, Genesis 6-9 (docs/claude/go-inside.md). It is three hundred cubits long, fifty wide and
// thirty high, with a door in its side and three decks. The way in is through the door, so x goes along the ark.
import { card, every, front, glow, level, MAN, side, smooth } from '../inside-world.js';

const PLANKS = ['#8a5c33', '#7c5029'];
const PITCH = ['#4d3018', '#432913'];
const WOOD = ['#9b6d40', '#8d6138'];
const DARK = '#3a2413';

export const cast = {
  noah: { is: 'flood/noah', pose: 'welcome' }, dovehand: { is: 'flood/noah', pose: 'feels' }, thanks: { is: 'flood/noah', pose: 'prays' }, wife: { is: 'flood/wife' }, jafet: { is: 'flood/jafet' },
  sem: { is: 'rainbow-covenant/sem' }, ham: { is: 'rainbow-covenant/ham' },
  elephant: { is: 'flood/elephant-1' }, giraffe: { is: 'flood/giraffe-1' }, zebra: { is: 'flood/zebra-1' }, lion: { is: 'flood/lion-1' }, lioness: { is: 'flood/lion-2' }, hippo: { is: 'flood/hippo-1' },
  ostrich: { is: 'flood/ostrich-1' }, bear: { is: 'flood/bear-1' }, monkey: { is: 'flood/monkey-1' }, snail: { is: 'flood/snail-1' }, hen: { is: 'flood/hen' }, sheep: { is: 'flood/sheep-1' },
  deer: { is: 'rainbow-covenant/deer' }, cow: { is: 'rainbow-covenant/cow' }, fox: { is: 'rainbow-covenant/fox' }, goat: { is: 'day-6/goat' }, rabbit: { is: 'day-6/rabbit-1' },
  dove: { is: 'flood/dove' }, hills: { is: 'flood/ararat' }, bow: { is: 'rainbow-covenant/bow' },
};

/** Planks lying on each other, with a hole in them from `x0` to `x1` and up to `top`. */
const planks = (from, to, y0, y1, z, fills, [x0, x1, low, top] = [0, 0, 0, 0], step = 2) => every(y0, y1, step, (y, i) => {
  const end = Math.min(y + step, y1);
  const fill = fills[i % fills.length];
  return [...(y < top && end > low ? [front(from, x0, y, end, z, fill), front(x1, to, y, end, z, fill)] : [front(from, to, y, end, z, fill)]), ...every(from + ((i * 7) % 11), to, 17, (x) => (y < top && end > low && x > x0 - 1 && x < x1 + 1 ? [] : front(x, x + 0.14, y, end, z - 0.01, DARK, { a: 0.55 })))];
});
/** A floor or a roof with a hole in it. */
const round = (y, fills, [x0, x1, z0, z1], far = 90) => every(0, 50, 5, (z, i) => {
  const end = z + 5;
  const fill = fills[i % fills.length];
  return z < z1 && end > z0 ? [level(-far, x0, z, end, fill, y, { grade: false }), level(x1, far, z, end, fill, y, { grade: false })] : level(-far, far, z, end, fill, y, { grade: false });
});

const HATCH = [-4.5, 4.5, 15, 25];
const inside = { fill: '#1e110a', from: 4, to: 62, most: 0.72 };
const POSTS = [[-4.9, 8], [4.9, 8], [-4.9, 20], [4.9, 20], [-4.9, 32], [4.9, 32], [-4.9, 44], [4.9, 44], [-17, 14], [17, 14], [-17, 30], [17, 30], [-30, 22], [30, 22]];
/** A deck from `y` to ten cubits over it, between the floor and the next one. */
function deck(y, more, { roof = ['#6a4526', '#5f3d20'], floor = WOOD, hatch = HATCH, window = [0, 0, 0, 0] } = {}) {
  return {
    air: inside,
    parts: [
      ...(y ? round(y, floor, HATCH) : every(0, 50, 5, (z, i) => level(-90, 90, z, z + 5, floor[i % 2], 0, { grade: false }))),
      ...round(y + 10, roof, hatch).map((it) => ({ ...it, key: it.key + 0.5 })),
      ...every(2, 50, 6, (z) => front(-90, 90, y + 9.2, y + 10, z, '#54351c')).filter(({ p: [[, , z]] }) => z < hatch[2] || z > hatch[3]),
      ...planks(-90, 90, y, y + 10, 50, WOOD, window),
      // The edge of the hole above, and of the one below.
      ...(hatch[3] < 50 ? [front(hatch[0], hatch[1], y + 9.3, y + 10, hatch[3], '#7b5230')] : []),
      ...POSTS.map(([x, z]) => front(x - 0.4, x + 0.4, y, y + 9.4, z, '#6b4526')), ...POSTS.map(([x, z]) => front(x + 0.1, x + 0.4, y, y + 9.4, z - 0.01, '#54351c')),
      ...more,
    ],
  };
}
/** Rails along the way through, so that each kind has its place. */
const rails = (y) => [-4.9, 4.9].flatMap((x) => [1.3, 2.7].flatMap((h) => every(8, 44, 12, (z) => side(x, z, z + 12, y + h, y + h + 0.35, '#a8774a'))));

const lower = deck(0, [
  ...rails(0),
  card('elephant', -11.5, 18, 7.2), card('elephant', -16, 24, 7, { flip: true }), card('hippo', 10.2, 16, 3.5), card('hippo', 14.5, 19, 3.4, { flip: true }),
  card('zebra', 9.5, 27, 4), card('zebra', 13.5, 29, 4, { flip: true }), card('giraffe', -1.5, 20, 12.4), card('giraffe', -9.5, 36, 9.6, { flip: true }),
  card('lion', -9, 40, 2.9), card('lioness', 9.6, 39, 2.6), card('bear', 13.5, 42, 2.7), card('jafet', 2.9, 24, MAN), card('hay', 7.2, 33, 2.2),
]);
const middle = deck(10, [
  ...rails(10),
  // One of them is taller than the deck it is on.
  card('giraffe', -1.5, 20, 12.4, { part: 0.19 }),
  card('food', -8.6, 17, 3.1, { y: 10 }), card('hay', -13, 22, 3, { y: 10 }), card('food', -9, 30, 3, { y: 10, flip: true }), card('basket', -6.6, 14.5, 1.5, { y: 10 }), card('hay', -8, 41, 3, { y: 10 }),
  card('cow', 9.3, 19, 3.6, { y: 10 }), card('cow', 13.2, 23, 3.5, { y: 10, flip: true }), card('sheep', 8.6, 14.6, 2, { y: 10 }), card('goat', 9, 29, 2.4, { y: 10 }), card('goat', 12, 31, 2.4, { y: 10, flip: true }), card('deer', 9, 40, 4, { y: 10 }), card('deer', 12.4, 42, 3.8, { y: 10, flip: true }),
  card('sem', -2.6, 33, MAN, { y: 10 }), card('ham', 2.4, 40, MAN, { y: 10 }),
]);
/** The opening for light goes all the way round, a cubit from the top. */
const light = every(-90, 90, 5, (x) => [front(x + 0.5, x + 4.5, 28, 29, 49.9, '#fdf1c9', { key: 49.9 }), front(x + 0.5, x + 4.5, 27.7, 28, 49.85, '#5a3a1f')]);
const OPENED = [-7, 7, 20, 44];
const upper = (open) => deck(20, [
  ...light.map((it) => ({ ...it, lit: true })),
  front(-2.6, -2.2, 22.4, 27.3, 49.8, '#54351c'), front(2.2, 2.6, 22.4, 27.3, 49.8, '#54351c'), front(-2.9, 2.9, 22, 22.5, 49.75, '#6b4526'), front(-2.9, 2.9, 27, 28, 49.8, '#54351c'),
  ...(open ? [] : [glow(0, 28.5, 49.7, 16, '#ffe9ae', 0.07), glow(0, 25, 49.7, 7, '#fff3cf', 0.1)]),
  ...(open ? [] : [card('wife', -6.6, 22, 3, { y: 20 }), card('sem', -9.5, 25, MAN, { y: 20 })]), card('basket', -4, 21, 1.5, { y: 20 }), card('hen', 6.6, 20, 1.5, { y: 20 }), card('monkey', 8.8, 25, 1.8, { y: 20 }), card('rabbit', 11, 23, 1.2, { y: 20 }), card('fox', 9, 33, 1.5, { y: 20 }), card('ostrich', 12, 36, 5.2, { y: 20 }),
  ...(open ? [] : [card('dovehand', -3.9, 47.2, MAN, { y: 20 }), card('dove', 1.5, 47.5, 1.5, { y: 24.2 }), card('ham', 5.4, 44, MAN, { y: 20 })]),
], { window: [-2.4, 2.4, 22.4, 27.2], ...(open ? { hatch: OPENED } : { hatch: [0, 0, 60, 60] }) });
const closed = upper(false);
const opened = upper(true);

const far = { from: 60, to: 700, most: 0.5 };
/** What comes to the ark, and the side of it: planks, pitch, and the door. */
const before = {
  open: true, air: far,
  parts: [
    ...planks(-150, 150, 0, 30, 0, PLANKS, [-4, 4, 0, 9]), ...planks(-150, 150, 0, 2.4, -0.02, PITCH, [-4, 4, 0, 9], 1.2),
    ...every(-150, 150, 5, (x) => front(x + 0.5, x + 4.5, 28, 29, -0.05, '#2a180c')),
    front(-152, 152, 30, 31.4, -0.1, '#5d3b1e'), front(-4.8, -4, 0, 9.6, -0.1, '#54351c'), front(4, 4.8, 0, 9.6, -0.1, '#54351c'), front(-4.8, 4.8, 9, 9.8, -0.1, '#54351c'),
    card('doorleaf', -7.2, -0.2, 9), level(-4.2, 4.2, -5.5, 0, '#a8774a', 0.05),
    card('noah', 2.5, -1.4, MAN), card('rod-10', 9.5, -0.8, 10), card('rod-10', 9.5, -0.8, 10, { y: 10 }), card('rod-10', 9.5, -0.8, 10, { y: 20 }),
    card('sheep', -7.5, -6, 2), card('sheep', -9.9, -6.8, 2), card('snail', -3.4, -7.4, 0.5), card('snail', -4.6, -7.8, 0.5),
    card('zebra', -15, -18, 4), card('zebra', -19.5, -16.5, 4), card('ostrich', 14, -12, 5.2), card('ostrich', 18, -14, 5),
    card('lion', -24, -60, 3), card('lioness', 19, -66, 2.7), card('bear', -33, -74, 2.8), card('bear', -37, -72, 2.7),
    card('giraffe', 17, -210, 11.5), card('giraffe', 26, -214, 11), card('elephant', 2, -290, 7.3), card('elephant', 14.5, -287, 6.9),
    ...[[-36, -240, 9], [60, -190, 10], [-80, -120, 9], [96, -90, 10], [-120, -40, 9], [140, -30, 10]].map(([x, z, h]) => card('olivetree', x, z, h)),
  ],
};
const trees = [[-50, 170, 11], [56, 180, 12], [-96, 230, 12], [110, 240, 12], [8, 260, 11]].map(([x, z, h]) => card('olivetree', x, z, h));
/** What is seen from the window: water, and the tops of the mountains. */
const water = { open: true, air: { ...far, most: 0.3 }, parts: [card('hills', 300, 2400, { w: 2600 }, { y: -40 }), card('hills', -1900, 2500, { w: 2200 }, { y: -40 })] };
const dry = { open: true, air: far, parts: [card('hills', 0, 900, { w: 3000 }), ...trees] };
/** Dry land on the other side, with an altar and the bow in the cloud. */
const after = {
  open: true, air: far,
  parts: [
    card('hills', 0, 900, { w: 3000 }), { key: 520, group: ({ z }) => [card('bow', 30, 520, { w: 560 }, { a: 0.9 * smooth((z - 54) / 10) })] },
    card('stonealtar', 0, 82, 2.1), card('altarfire', 0, 82.6, 2, { y: 1.9, lit: true, live: [0.04, 6] }), card('smoke', 0, 82.5, 9, { y: 3, live: [0.02, 1.2] }),
    card('thanks', -4.4, 82, MAN), card('wife', -6.9, 83.4, 3), card('sem', 4.3, 83, MAN), card('ham', 6.4, 84, MAN),
    card('elephant', 24, 118, 7.3), card('elephant', 36, 124, 7), card('giraffe', -24, 128, 11.6), card('giraffe', -33, 133, 11, { flip: true }), card('zebra', -14, 104, 4, { flip: true }), card('deer', 14, 104, 4.2), card('sheep', -10, 92, 2, { flip: true }), card('rabbit', 9.4, 88, 1.2),
    ...trees,
  ],
};
/** From above, when the cover is taken away. */
const above = {
  open: true, air: far,
  parts: [
    ...round(30, ['#70492a', '#654123'], OPENED, 150), front(-7, 7, 29.2, 30, 44, '#8d6138'),
    front(-7.4, -7, 30, 30.5, 20, '#54351c'), side(-7, 20, 44, 30, 30.5, '#8d6138'), side(7, 20, 44, 30, 30.5, '#7c5029'), front(-7, 7, 30, 30.5, 44, '#8d6138'),
    card('noah', -2.4, 43.4, MAN, { y: 27.6 }), card('sem', 1.6, 43.5, MAN, { y: 27.4 }), card('wife', 4.3, 43.6, 3, { y: 28.1 }), card('dove', 7.5, 47, 1.8, { y: 35.5 }),
  ],
};

export const place = {
  ground: ['#aeb971', '#7c8a42'],
  plan: { box: [-150, 150, -60, 110], rooms: [[-150, 150, 0, 50]] },
  /** Which deck is nearest depends on how high up the reader is. */
  rooms: ({ y, z }) => {
    if (z < 0) return z > -70 ? [before, lower] : [before];
    if (z >= 50) return [after];
    if (y >= 30) return [above, opened, dry];
    if (y >= 20) return [closed, middle, water];
    if (y >= 10) return [middle, lower, closed];
    return [lower, middle];
  },
};

export const stops = [
  { id: 'far', level: 0.7, at: [0, 3.6, -330], sky: 'dusk', near: '#6d7233' },
  { id: 'hull', level: 0.72, at: [0, 3.6, -44], sky: 'fog', near: '#6d7233' },
  { id: 'door', level: 0.62, at: [0, 3.6, -13.5], sky: 'storm', near: '#5b5f33' },
  { id: 'rooms', level: 0.5, at: [0, 3.6, 3], near: '#5a3a1f', way: [[0, 4, 12], [0, 8, 14], [0, 12.4, 8]] },
  { id: 'food', level: 0.5, at: [0, 13.6, 3.4], near: '#5a3a1f', way: [[0, 14, 12], [0, 18, 14], [0, 22.4, 9]] },
  { id: 'opening', level: 0.52, at: [0, 23.6, 6], near: '#6b4526' },
  { id: 'window', level: 0.5, at: [-0.4, 23.6, 38.5], sky: 'day', ground: ['#8fc0c4', '#3f7f91'], near: '#6b4526', way: [[0, 24.5, 34], [0, 29, 30]] },
  { id: 'cover', level: 0.42, at: [0, 35, 24], sky: 'day', ground: ['#aeb971', '#7c8a42'], near: '#6d7233', way: [[0, 33, 46], [0, 16, 58]] },
  { id: 'bow', level: 0.6, at: [0, 3.6, 68], sky: 'thirdday', near: '#6d7233' },
];
