// The temple Jesus knew (docs/claude/go-inside.md). The New Testament tells what happened there, and gives no
// measures: those are from Josephus, The Jewish War 5.184-247, and from the Mishnah, Middot. The way in goes from the
// east, so the south is on the left and the north on the right.
import { card, drape, every, face, front, glow, level, MAN, side, torn } from '../inside-world.js';

const MARBLE = ['#f0e7d1', '#e6dbc0'];
const SHADE = '#cdbf9f';
const GOLD = ['#dba540', '#e6b551'];
const CLOTH = ['#33599a', '#efe6d2', '#a92f33', '#6b3f86'];

/** How high the floors are: the outer court, the court of the women, the court of Israel, where the altar stands, and the house. */
const [WOMEN, ISRAEL, PRIESTS, HOUSE] = [6, 13.5, 16, 22];
/** The wall round the temple mount, and where the valley is below it. */
const [EAST, VALLEY] = [-430, -20];

export const cast = {
  'jesus-sits': { is: 'jesus.sitback' }, 'peter-sits': { is: 'peter.sitback' }, 'john-sits': { is: 'johannes-apostel.sitback' }, points: { is: 'man2.backpoint' }, mason: { is: 'man9.stand' },
  jesus: { is: 'jesus.walk' }, 'jesus-rests': { is: 'jesus.sittalk' }, jews: { is: 'people' }, one: { is: 'man3.walk' }, two: { is: 'man6.talk' }, three: { is: 'woman2.walk' }, four: { is: 'old2.walk' }, five: { is: 'woman5.stand' }, six: { is: 'man7.back' },
  moneytable: { is: 'moneytable' }, doves: { is: 'doves' }, changer: { is: 'merchant.run' }, seller: { is: 'merchant2.stand' }, lambs: { is: 'flock' }, foreigner: { is: 'greek.back' }, foreigner2: { is: 'greekwoman.back' },
  beggar: { is: 'beggar.sit' }, peter: { is: 'peter.reach' }, john: { is: 'johannes-apostel.stand' }, widow: { is: 'widow.give+coins' }, rich: { is: 'rich.give+purse' }, rich2: { is: 'merchant.give+purse' },
  simeon: { is: 'simeon-i-tempelet.hold+lightchild' }, anna: { is: 'hanna.raise' }, mary: { is: 'maria-jesu-mor.heart' }, joseph: { is: 'josef-marias-mann.hold+doves' }, levite: { is: 'levite.stand' }, levite2: { is: 'levite2.hold+harp' },
  pharisee: { is: 'pharisee.raise' }, collector: { is: 'merchant.kneelsad' }, priest: { is: 'priest.stand' }, priest2: { is: 'priest2.hold+bowl' }, priest3: { is: 'priest3.walk' }, zechariah: { is: 'sakarja-far-til-johannes.hold+censer' }, gabriel: { is: 'gabriel.stand' },
  olive: { is: 'olivetree' }, city: { is: 'temple-stones/city' },
};

/** A wall of large stones with a smooth edge round each, from y0 and up. */
const masonry = (x0, x1, y0, y1, z, high, long, seed = 1) => every(y0, y1, high, (y, row) => {
  const out = [];
  for (let x = x0 - ((row * 7 + seed * 5) % long), i = 0; x < x1; i++) {
    const w = long * (0.5 + ((row * 31 + i * 17 + seed * 13) % 10) / 9);
    const [a, b] = [Math.max(x0, x), Math.min(x1, x + w)];
    if (b - a > 0.6) out.push(front(a, b, y, Math.min(y + high, y1), z, SHADE), front(a + 0.25, b - 0.25, y + 0.25, Math.min(y + high, y1) - 0.25, z - 0.01, ['#eadfc6', '#e2d5b8', '#f1e8d2'][(row + i * 2 + seed) % 3]));
    x += w;
  }
  return out;
});

/** Steps that go up ahead. */
const steps = (x0, x1, z0, z1, y0, y1, n, fill = ['#d3c6a7', '#eee5cf']) => every(0, n, 1, (i) => {
  const [at, up] = [(k) => z0 + ((z1 - z0) * k) / n, (k) => y0 + ((y1 - y0) * k) / n];
  return [level(x0, x1, at(i), at(i + 1), fill[1], up(i + 1), { grade: false }), front(x0, x1, up(i), up(i + 1), at(i), fill[0])];
});

/** The fifteen steps were round, like half a threshing floor (Middot 2:5). The widest is the lowest. */
const roundSteps = (z, r0, r1, y0, y1, n) => every(0, n, 1, (i) => {
  const r = (k) => r0 + ((r1 - r0) * k) / n;
  const up = (k) => y0 + ((y1 - y0) * k) / n;
  const arc = (k, y) => Array.from({ length: 13 }, (_, j) => [-r(k) * Math.cos((j * Math.PI) / 12), y, z - r(k) * Math.sin((j * Math.PI) / 12)]);
  const key = z - r(i);
  return [
    face([...arc(i, up(i + 1)), ...arc(i + 1, up(i + 1)).reverse()], '#f3ebd7', { key: key + 0.02 }),
    face([...arc(i, up(i)), ...arc(i, up(i + 1)).reverse()], i % 2 ? '#d2c5a6' : '#dacdb0', { key }),
  ];
});

const columns = (xs, zs, y, h) => xs.flatMap((x) => zs.map((z) => card('column', x, z, h, { y })));
const range = (from, to, step) => every(from, to, step, (at) => [at]);

/** What is outside, and the courts up to the house. */
const outside = [
  card('city', 0, 760, { w: 2300 }, { y: 34 }),
  level(-900, 900, 420, 760, '#c3b288', 8), level(-900, 900, 260, 420, '#cdbd94', 2),

  // The mount of Olives, where they sat and looked across.
  face([[-60, 89, -684], [-9, 86.6, -684], [-3.6, 86.3, -684], [-1, 85.5, -684], [1.6, 82, -684], [6, 74, -684], [30, 60, -684], [30, 30, -684], [-60, 30, -684]], '#8d9a5c'),
  face([[-60, 87, -685], [-10, 85.2, -685], [-3, 84.4, -685], [0, 81, -685], [3, 74, -685], [3, 30, -685], [-60, 30, -685]], '#7c8a50'),
  card('jesus-sits', -3.5, -683.9, 2.95, { y: 86.1 }), card('peter-sits', -5.7, -683.8, 2.75, { y: 86.3 }), card('john-sits', -1.5, -683.7, 2.7, { y: 85.5 }), card('points', -8.3, -683.6, MAN, { y: 86.5 }), face([[8.8, 30, -684.5], [8.9, 73, -684.5], [10, 79, -684.5], [12.4, 82.6, -684.5], [20, 85, -684.5], [60, 87, -684.5], [60, 30, -684.5]], '#8d9a5c'), card('olive', 12.6, -682.4, 11.5, { y: 82.8 }), card('olive', -17.5, -680, 14, { y: 86 }),

  // The valley and the wall on the east side, with a gate and steps up to it.
  level(-420, 420, -560, EAST, '#b9a777', VALLEY),
  ...masonry(-90, -7, VALLEY, 0, EAST, 5, 26, 1), ...masonry(7, 90, VALLEY, 0, EAST, 5, 26, 4), ...masonry(-90, -5, 0, 27, EAST, 3, 11, 2), ...masonry(5, 90, 0, 27, EAST, 3, 11, 5), ...masonry(-5, 5, 20, 27, EAST, 3.5, 9, 3),
  ...[-1, 1].flatMap((way) => [front(way < 0 ? -420 : 90, way < 0 ? -90 : 420, VALLEY, 27, EAST, '#e2d6ba'), ...every(VALLEY + 5, 27, 5, (y) => front(way < 0 ? -420 : 90, way < 0 ? -90 : 420, y, y + 0.5, EAST - 0.01, SHADE))]),
  front(-5.6, -5, 0, 20.8, EAST - 0.02, '#fbf5e4'), front(5, 5.6, 0, 20.8, EAST - 0.02, '#fbf5e4'), front(-5.6, 5.6, 20, 21, EAST - 0.02, '#fbf5e4'),
  ...steps(-7, 7, EAST - 40, EAST, VALLEY, 0, 40), {
    // The side of the steps that the reader sees.
    key: EAST - 0.01,
    group: ({ x }) => (Math.abs(x) < 7 ? [] : [face([[Math.sign(x) * 7, VALLEY, EAST - 41], [Math.sign(x) * 7, 1.4, EAST], [Math.sign(x) * 7, VALLEY, EAST]], '#d9ccae'), ...every(VALLEY + 5, 0, 5, (y) => side(Math.sign(x) * 7, EAST - 41 + ((y - VALLEY) / 21.4) * 41, EAST, y, y + 0.35, '#bcae8d'))]),
  },
  card('mason', -24, EAST - 2.2, MAN, { y: VALLEY }), card('five', -33.4, EAST - 4, 3.6, { y: VALLEY, flip: true }), card('olive', -62, EAST - 22, 11, { y: VALLEY }), card('olive', 44, EAST - 16, 12, { y: VALLEY }), card('olive', 92, EAST - 30, 12, { y: VALLEY }),

  // Solomon's colonnade: two rows of pillars, each of one white stone, under a roof of cedar (War 5.190-192).
  level(-420, 420, EAST, EAST + 30, '#c4b48f', 0), level(-420, 420, EAST - 1, EAST + 31, '#a9774a', 27.4), ...every(EAST + 3, EAST + 30, 5.4, (z) => front(-420, 420, 25, 26.4, z, '#8a5a32')), front(-420, 420, 25, 27.4, EAST + 30.4, '#dccfb0'),
  ...columns([-90, -74, -58, -42, -26, -10, 10, 26, 42, 58, 74, 90], [EAST + 15, EAST + 29], 0, 25),
  card('jesus', -3.1, EAST + 19, 5.05), card('jews', 4.4, EAST + 24, MAN), card('four', -7.6, EAST + 26, MAN),

  // The outer court was open to all. Here they changed money and sold doves.
  level(-420, 420, EAST + 30, -241, '#d9ccab', 0), ...every(EAST + 30, -241, 15, (z) => level(-420, 420, z, z + 0.7, '#c4b592', 0.01, { grade: false })),
  ...[-1, 1].flatMap((way) => every(EAST + 30, 260, 16, (z, i) => [side(way * 330, z, z + 8, 0, 27, '#a99a7b'), side(way * 330, z + 8, z + 16, 0, 27, MARBLE[i % 2])])),
  { ...card('moneytable', -4.4, -352, 2.7), a: 1 }, card('moneytable', 5.6, -344, 2.7, { flip: true }), card('doves', 2.6, -357, 1.5), card('doves', 7.2, -352, 1.5, { flip: true }), card('changer', -9.2, -345, MAN, { flip: true }), card('seller', 9.6, -343, MAN), card('lambs', -15, -330, 2.2), card('jesus', 0.4, -341, 5.05),
  card('one', -24, -318, MAN), card('three', 21, -322, 3.6), card('four', 34, -300, MAN, { flip: true }), card('two', -44, -298, MAN), card('three', -12, -296, 3.6, { flip: true }), card('one', 13, -284, MAN), card('two', 62, -310, MAN),

  // The low wall, three cubits high, with the same warning on stones along it, in Greek and in Latin (War 5.193-194).
  ...[-1, 1].flatMap((way) => [
    ...every(5, 103, 7, (x, i) => { const [a, b] = way < 0 ? [-x - 7, -x] : [x, x + 7]; return [front(a, b, 0, 2.5, -245, MARBLE[i % 2]), front(a, b, 2.5, 3, -245.05, '#fbf5e4'), ...[1.6, 3.5, 5.4].map((at) => front(a + at - 0.55, a + at + 0.55, 0.5, 2.1, -245.06, SHADE)), front(way < 0 ? b - 0.9 : a, way < 0 ? b : a + 0.9, 0, 3.5, -245.1, '#fbf5e4')]; }),
    card('slab', way * 7.4, -245.6, 3.18, { flip: way < 0 }), card('slab', way * 42, -245.6, 3.18),
  ]),
  card('foreigner', -10.2, -250.5, MAN), card('foreigner2', -12.5, -250, 3.6), card('rod-3', -5.3, -246, 3),
  ...steps(-110, 110, -241, -229, 0, WOMEN, 12), level(-110, 110, -229, -220, '#e3d8bd', WOMEN),

  // The gate to the court of the women, of bronze from Corinth (War 5.201).
  ...masonry(-67.5, -7, WOMEN, 38.5, -220, 3.6, 12, 6), ...masonry(7, 67.5, WOMEN, 38.5, -220, 3.6, 12, 9), front(-68.5, 68.5, 38.5, 39.7, -220.2, '#fbf5e4'),
  ...every(WOMEN, 44, 3.6, (y, i) => [front(-9, -5, y, Math.min(y + 3.6, 44), -221, MARBLE[i % 2]), front(5, 9, y, Math.min(y + 3.6, 44), -221, MARBLE[(i + 1) % 2])]), front(-5, 5, WOMEN + 20, 44, -221, MARBLE[0]), front(-5.6, 5.6, WOMEN + 20, WOMEN + 21.4, -221.1, '#c9843f'), front(-9.6, 9.6, 44, 45.6, -221.2, '#fbf5e4'),
  card('bronzedoor', -7.3, -221.3, { h: 20, w: 4.2 }, { y: WOMEN }), card('bronzedoor', 7.3, -221.3, { h: 20, w: 4.2 }, { y: WOMEN, flip: true }),
  card('beggar', -3.9, -226.4, 2.7, { y: WOMEN }), card('peter', -1.2, -226, MAN, { y: WOMEN, flip: true }), card('john', 1.3, -225.4, MAN, { y: WOMEN }),

  // The court of the women, 135 cubits each way, with the thirteen chests (Middot 2:5; Shekalim 6:5).
  level(-67.5, 67.5, -220, -85, '#dfd3b6', WOMEN), ...every(-211, -111, 9, (z) => level(-67.5, 67.5, z, z + 0.45, '#cbbd9c', WOMEN + 0.01, { grade: false })),
  ...[-67.5, 67.5].flatMap((x) => every(-220, -85, 9, (z, i) => side(x, z, z + 9, WOMEN, 38.5, MARBLE[i % 2]))), ...columns([-54, 54], range(-210, -90, 15), WOMEN, 20), ...[-1, 1].flatMap((way) => [face([[way * 54 - 1.6, 26, -218], [way * 54 - 1.6, 26, -88], [way * 54 - 1.6, 28.6, -88], [way * 54 - 1.6, 28.6, -218]], '#fbf5e4')]),
  ...range(0, 13, 1).map((i) => card('chest', -7.6 - i * 0.12, -200 + i * 6, 3.2, { y: WOMEN })),
  card('widow', -4.9, -199.4, 3.6, { y: WOMEN, flip: true }), card('rich', -4.2, -187.4, MAN, { y: WOMEN, flip: true }), card('rich2', -3.6, -181, MAN, { y: WOMEN, flip: true }), card('bench', 5.7, -197.5, 1, { y: WOMEN }), card('jesus-rests', 5.7, -197.6, 4.15, { y: WOMEN, flip: true }), card('john', 9.9, -190, MAN, { y: WOMEN, flip: true }), card('three', 3.2, -176, 3.6, { y: WOMEN }), card('four', 13, -160, MAN, { y: WOMEN }), card('two', -14, -150, MAN, { y: WOMEN }),
  card('simeon', -1.7, -119, MAN, { y: WOMEN }), card('mary', 1.9, -118.4, 3.6, { y: WOMEN, flip: true }), card('joseph', 4.6, -117.6, MAN, { y: WOMEN, flip: true }), card('anna', -5.2, -117.6, 3.6, { y: WOMEN }),

  // Fifteen steps, and the great gate, covered with gold and silver. The Levites sang on the steps.
  ...roundSteps(-85, 27, 12, WOMEN, ISRAEL, 15), card('levite2', -13.4, -97.4, MAN, { y: 9.2 }), card('levite', -16.8, -95.4, MAN, { y: 9.2 }), card('levite', 15.4, -96.4, MAN, { y: 9.2, flip: true }),
  ...masonry(-67.5, -16, WOMEN, 38.5, -85, 3.6, 12, 3), ...masonry(16, 67.5, WOMEN, 38.5, -85, 3.6, 12, 8), front(-68, 68, 38.5, 39.7, -85.2, '#fbf5e4'),
  ...every(WOMEN, 63.5, 5, (y, i) => [front(-16, -10, y, Math.min(y + 5, 63.5), -85.4, GOLD[i % 2]), front(10, 16, y, Math.min(y + 5, 63.5), -85.4, GOLD[(i + 1) % 2])]), front(-10, 10, 53.5, 63.5, -85.4, GOLD[0]), front(-10.8, 10.8, 53.5, 55, -85.5, '#f5d27c'), front(-17, 17, 63.5, 65.4, -85.6, '#f5d27c'), ...[-13, 13].flatMap((x) => range(16, 60, 7.4).map((y) => face(Array.from({ length: 16 }, (_, i) => [x + (i % 2 ? 0.9 : 1.5) * Math.cos(i * 0.3927), y + (i % 2 ? 0.9 : 1.5) * Math.sin(i * 0.3927), -85.5]), '#f5d27c'))),

  // The altar of stones that no iron had touched (Middot 3:1-4), with the ramp from the south.
  level(-67.5, 67.5, -85, -63, '#dfd3b6', ISRAEL), level(-67.5, 67.5, -66, -29, '#e5dabf', PRIESTS), front(-67.5, 67.5, ISRAEL, PRIESTS, -66, '#cfc2a3'),
  card('altarstone', 0, -63, { w: 63.14 }, { y: PRIESTS }), card('altarfire', 0, -58, 6.4, { y: PRIESTS + 9.6, lit: true, live: [0.035, 6] }), card('altarfire', -5.4, -57, 4.4, { y: PRIESTS + 9.6, lit: true, live: [0.04, 5] }), card('smoke', 1, -57, 46, { y: PRIESTS + 14, live: [0.012, 0.9] }),
  card('priest2', 19.4, -66.5, MAN, { y: PRIESTS }), card('priest3', -19.6, -66.6, MAN, { y: PRIESTS }),
  card('pharisee', 2.3, -75, MAN, { y: ISRAEL }), card('collector', -3.5, -88.6, 2.5, { y: ISRAEL }),

  // The house: a hundred cubits high and a hundred wide, white stone and plates of gold (War 5.207-210, 222-224).
  ...steps(-34, 34, -29, -10, PRIESTS, HOUSE, 12), level(-50, 50, -29, -9, '#e5dabf', PRIESTS),
  ...every(HOUSE - 6, HOUSE + 82, 8, (y, i) => [front(-50, -12.5, y, y + 8, -9, MARBLE[i % 2]), front(12.5, 50, y, y + 8, -9, MARBLE[i % 2])]), front(-12.5, 12.5, HOUSE + 70, HOUSE + 82, -9, MARBLE[0]),
  ...[-46, -20, 20, 46].flatMap((x) => [front(x - 3, x + 3, HOUSE, HOUSE + 76, -9.1, '#fbf5e4'), front(x + 1, x + 3, HOUSE, HOUSE + 76, -9.15, '#dccfb0'), front(x - 3.6, x + 3.6, HOUSE + 74, HOUSE + 80, -9.2, '#e6b551'), front(x - 4.2, x + 4.2, HOUSE + 79, HOUSE + 82, -9.3, '#f5d27c')]),
  ...[-33, 33].flatMap((x) => [front(x - 7, x + 7, HOUSE + 12, HOUSE + 66, -9.1, '#dba540'), front(x - 5.8, x + 5.8, HOUSE + 13.2, HOUSE + 64.8, -9.15, '#e6b551'), front(x + 2.6, x + 5.8, HOUSE + 13.2, HOUSE + 64.8, -9.17, '#d09a38')]),
  front(-14.4, -12.5, HOUSE, HOUSE + 72, -9.2, '#e6b551'), front(12.5, 14.4, HOUSE, HOUSE + 72, -9.2, '#d09a38'), front(-14.4, 14.4, HOUSE + 70, HOUSE + 72.4, -9.2, '#f5d27c'),
  front(-52, 52, HOUSE + 82, HOUSE + 86, -9.4, '#e6b551'), front(-50, 50, HOUSE + 86, HOUSE + 97, -9, MARBLE[0]), front(-51, 51, HOUSE + 96, HOUSE + 98, -9.4, '#f5d27c'), ...every(-49, 50, 7, (x) => face([[x - 1.6, HOUSE + 98, -9.4], [x, HOUSE + 102, -9.4], [x + 1.6, HOUSE + 98, -9.4]], '#e6b551')),
  level(-50, 50, -9, 7, '#d8b56c', HOUSE), ...[-27, 27].map((x) => side(x, -9, 7, HOUSE, HOUSE + 90, '#b9882f')),
  // The porch was covered with gold, and by the door stood the vine, with clusters as tall as a man.
  ...every(-27, 27, 6, (x, i) => (x < -9 || x >= 9 ? front(x, x + 6, HOUSE, HOUSE + 90, 7, GOLD[i % 2]) : [front(x, x + 6, HOUSE + 55, HOUSE + 90, 7, GOLD[i % 2]), ...(x === -9 ? [front(-9, -8, HOUSE, HOUSE + 55, 7, GOLD[0])] : x === 3 ? [front(8, 9, HOUSE, HOUSE + 55, 7, GOLD[1])] : [])])),
  front(-9.2, -8, HOUSE, HOUSE + 55.8, 6.9, '#f5d27c'), front(8, 9.2, HOUSE, HOUSE + 55.8, 6.9, '#f5d27c'), card('vine', -13, 6.5, 30, { y: HOUSE }), card('vine', 13, 6.5, 30, { y: HOUSE, flip: true }),
  drape({ x0: -8, x1: 8, y0: HOUSE, y1: HOUSE + 55, z: 6.8, colors: CLOTH, fold: 0.8, hem: '#f0cd78', motif: { art: 'heavens', ys: [HOUSE + 6, HOUSE + 15, HOUSE + 24, HOUSE + 33], w: 7.4 }, from: 20, to: 9 }),
  card('priest', -5.9, -12, MAN, { y: HOUSE - 0.5 }), card('priest3', 6.2, -13, MAN, { y: HOUSE - 0.9, flip: true }),
];

const gilded = (z0, z1) => [-10, 10].flatMap((x) => every(z0, z1, 5, (z, i) => [side(x, z, z + 5, HOUSE, HOUSE + 60, GOLD[(i + (x > 0 ? 1 : 0)) % 2]), side(x, z + 4.85, z + 5, HOUSE, HOUSE + 60, '#9a6a22'), side(x, z + 1, z + 4, HOUSE + 2, HOUSE + 15, '#f0cd78', { key: z + 4.9, a: 0.35 }), side(x, z + 1, z + 4, HOUSE + 17, HOUSE + 30, '#f0cd78', { key: z + 4.9, a: 0.35 })]));

export const place = {
  ground: ['#cdbd94', '#a8966a'],
  /** From above: the court of the women, the court with the altar, the front of the house, the hall and the innermost room. */
  plan: { box: [-68, 68, -245, 102], rooms: [[-67.5, 67.5, -220, -85], [-67.5, 67.5, -85, 102], [-16, 16, -63, -31], [-50, 50, -9, 7], [-10, 10, 13, 53], [-10, 10, 53, 74]] },
  rooms: [
    { to: 7, open: true, air: { from: 60, to: 1100, most: 0.5 }, parts: outside },
    {
      door: 7, shut: 20, to: 53,
      air: { fill: '#2b1508', from: 4, to: 70, most: 0.55 },
      parts: [
        ...every(7, 53, 5, (z, i) => level(-10, 10, z, Math.min(z + 5, 53), ['#b9863a', '#ad7b32'][i % 2], HOUSE, { grade: false })), ...every(7, 53, 5, (z, i) => level(-10, 10, z, Math.min(z + 5, 53), ['#7c4a22', '#70421d'][i % 2], HOUSE + 60, { grade: false })), ...gilded(8, 53),
        // The same things stood here as in the tabernacle (War 5.216-218). The angel was on the right side of the altar of incense.
        glow(-6.6, HOUSE + 3, 36.4, 5, '#ffd98c', 0.1, 4, [0.02, 3]), card('lampstand', -6.6, 36, 3.9, { y: HOUSE, lit: true }), card('table', 6.4, 36, 2.3, { y: HOUSE }),
        card('incense', 0, 42, 2.22, { y: HOUSE }), card('smoke', 0.05, 41.9, 5.4, { y: HOUSE + 2.1, live: [0.03, 1.4] }), card('zechariah', -2.7, 39, MAN, { y: HOUSE }),
        glow(3, HOUSE + 2.6, 41.4, 4.6, '#fff0c4', 0.12, 6, [0.03, 1.1]), card('gabriel', 3, 41, 4.4, { y: HOUSE, flip: true, lit: true }),
        torn({ x0: -10, x1: 10, y0: HOUSE, y1: HOUSE + 40, z: 52.9, colors: CLOTH, folds: 15, from: 22, to: 10, wide: 0.5 }), front(-10, 10, HOUSE + 39.6, HOUSE + 60, 52.95, GOLD[0]), front(-10, 10, HOUSE + 39.4, HOUSE + 40.6, 52.8, '#8d5c20'),
      ],
    },
    {
      door: 53, shut: 15,
      air: { fill: '#1b0f1c', from: 0, to: 46, most: 0.6 },
      parts: [
        ...every(53, 74, 5.25, (z, i) => [level(-10, 10, z, z + 5.25, ['#b9863a', '#ad7b32'][i % 2], HOUSE, { grade: false })]), ...gilded(54, 74),
        ...every(-10, 10, 2.5, (x, i) => front(x, x + 2.5, HOUSE, HOUSE + 60, 74, GOLD[i % 2])),
        // «In this there was nothing at all» (War 5.219). Only the light.
        glow(0, HOUSE + 8, 72, 15, '#fff3cf', 0.07, 14, [0.02, 0.9]), face([[-5, HOUSE, 72.5], [5, HOUSE, 72.5], [1.6, HOUSE + 40, 72.5], [-1.6, HOUSE + 40, 72.5]], '#fff3cf', { a: 0.24, lit: true }),
      ],
    },
  ],
};

export const stops = [
  { id: 'olives', level: 0.64, zoom: 1.5, at: [0, 90, -705], sky: 'dusk', near: '#56613a' },
  { id: 'great-stones', level: 0.74, at: [-15, VALLEY + 3.6, EAST - 34], sky: 'morning', near: '#a39166', way: [[-4, VALLEY + 4.4, EAST - 43], [0, VALLEY + 9, EAST - 34], [0, 3.2, EAST - 7]] },
  { id: 'colonnade', level: 0.66, at: [0, 3.6, EAST + 1], sky: 'fog', near: '#a89872' },
  { id: 'tables', level: 0.56, at: [0, 3.6, -366], sky: 'day', near: '#b9aa85', way: [[3.4, 3.6, -336], [2, 3.6, -300]] },
  { id: 'low-wall', level: 0.56, at: [-6.2, 3.6, -259], near: '#b9aa85', way: [[-2, 3.6, -253], [0, 3.6, -247]] },
  { id: 'beautiful-gate', level: 0.66, at: [0, 7.2, -238], near: '#c2b48f', way: [[3.4, WOMEN + 3.6, -226]] },
  { id: 'treasury', level: 0.6, at: [0, WOMEN + 3.6, -214], sky: 'morning', near: '#b9aa85', way: [[1.6, WOMEN + 3.6, -200], [1, WOMEN + 3.6, -170]] },
  { id: 'steps', level: 0.6, at: [0, WOMEN + 3.6, -136], near: '#b9aa85', way: [[8, 11, -117]] },
  { id: 'altar-stone', level: 0.64, at: [0, 15.4, -99], sky: 'gold', near: '#b0a07b', way: [[3, PRIESTS + 3, -84], [21, PRIESTS + 3.6, -66], [21, PRIESTS + 3.6, -38]] },
  { id: 'front', level: 0.74, at: [0, PRIESTS + 3.6, -30], near: '#bcae8a' },
  { id: 'incense-hour', level: 0.6, at: [0, HOUSE + 3.6, 27], near: '#8f6236', way: [[0.9, HOUSE + 3.6, 36]] },
  { id: 'torn', level: 0.66, at: [0, HOUSE + 3.6, 43.4], near: '#6b4a3a' },
];
