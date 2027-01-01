// Psalm 19 (docs/claude/vandring.md). First the heavens tell, without a sound: one light goes over the whole earth, and the sun comes out
// of its tent and runs its course. Then a scroll is rolled out, and it gives light as the sun does. At the end the sun goes in again.
import { each, holds, journey, rolls, row, swing } from '../walk-kit.js';

const [HEAVENS, DAYS, SILENT, EARTH, GROOM, COURSE, LAW, LIGHTS, STANDS_FAST, HONEY, WARNED, HIDDEN, PROUD, ROCK] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
export const clears = true;
export const beside = { psalm: 19, verse: '19.19.2', sky: 'starry', land: 'galilee' };

const LEGS = [[EARTH, 0.4, 7.4, 3400], [COURSE, 0, 2, 500], [LAW, 0, 2.4, 700], [WARNED, 0.2, 4.2, 640], [HIDDEN, 0, 2.2, 560], [ROCK, 0, 2.6, 620]];
const LANDS = { 'ridge-1': 900, 'ridge-2': 1000, lea: 800 };
const STANDS = { train: 760, 'palm-1': 560, 'palm-2': 980, city: 1360, ship: 2150, den: 3936, fox: 3930, 'bloom-1': 3822, 'bloom-2': 3856, 'bloom-3': 4040, 'bloom-4': 3796, tree: 4530, comb: 4560, brink: 5334, trail: 5250, pool: 5850, slab: 6420 };
const [RINGS, STARS, BEES, LAMPS, WORDS, DRIPS] = [row('call', 4), row('st', 6), row('bee', 3), row('lamp', 4), row('word', 7), row('drip', 2)];
const LIT = Array.from({ length: 10 }, (_, i) => `trail/p${i + 1}`);
const DARK = ['#15131d', '#1f1b2a', '#2a2538', '#352f45', '#413a53'];
const TABLE = 'scrl scales gold scroll-2 child';
const KING = 'beard,bare';

export const cast = {
  'ridge-1': { is: 'psalm-23/ridge-1', behind: true, over: -2, sharp: 0.32, travels: 1020 }, 'ridge-2': { is: 'psalm-23/ridge-2', behind: true, over: -1, sharp: 0.4, travels: 1000 }, lea: { is: 'psalm-23/lea', behind: true, sharp: 0.46, travels: 800 },
  band: { is: 'psalm-8/band', behind: true, over: -200, lit: true, sharp: 0.4, travels: 790 }, ...each(STARS, (i) => (i ? { like: 'st-1', limbs: true, behind: true, over: -190, lit: true } : { is: 'day-4/star-1', behind: true, over: -190, lit: true })), shot: { is: 'psalm-8/spark-1', behind: true, over: -180, lit: true }, sun: { is: 'day-4/sun', behind: true, over: -185, lit: true }, moon: { is: 'day-4/moon', behind: true, over: -185, lit: true },
  david: { is: { looks: `david.back:${KING}`, listens: `david.sitback:${KING}`, sits: `david.sit:${KING}`, tells: `david.sittalk:${KING}`, walks: `david.walk+lamp:${KING}`, stands: `david.stand:${KING}`, washes: `david.tend:${KING}`, holds: `david.hold:${KING}`, prays: `david.raise:${KING}`, heart: `david.heart:${KING}` }, over: 8, shadow: 32, sharp: 1.2 }, shade: { like: 'david', tones: DARK, over: 7 },
  ...each(RINGS, (i) => (i ? { like: 'call-1', behind: true, over: 3, lit: true } : { is: 'psalm-130/call-1', behind: true, over: 3, lit: true })), lead: { like: 'shot', over: 12, lit: true }, ...each(row('tail', 5), () => ({ like: 'shot', over: 11, lit: true })),
  train: { is: 'joseph-sold/camel-1', limbs: false, over: 3, shadow: 60 }, 'palm-1': { is: 'day-4/palm-1', over: 2 }, 'palm-2': { like: 'palm-1', over: 2 }, city: { is: 'psalm-46/rock', behind: true, over: 2, lit: 'win open glow' }, sea: { is: 'psalm-46/mirror', behind: true, over: 84, lit: 'path', sharp: 0.36, travels: 480 }, ship: { is: 'romans-written/ship', over: 90 },
  suntent: { behind: true, over: 30, lit: true, sharp: 1 }, groom: { behind: true, over: 31, lit: true, sharp: 1.1 }, den: { over: 2, lit: 'light' }, fox: { is: 'day-6/fox', over: 4 }, ...each(row('bloom', 4), (i) => ({ is: `day-3/bloom-${i + 1}`, over: 5 })),
  tree: { is: 'psalm-1/tree', over: 2, shadow: 50 }, scrl: { over: 11, lit: true, sharp: 1.2 }, child: { is: { runs: 'child2.childrun', looks: 'child2.child', lifts: 'child2.childup' }, over: 10, shadow: 20 }, ...each(LAMPS, (i) => ({ is: [{ comes: 'oldwoman.walk', lit: 'oldwoman.hold+lamp' }, { comes: 'man8.walk', lit: 'man8.hold+lamp' }, { comes: 'woman5.walk', lit: 'woman5.hold+lamp' }, { comes: 'young2.walk', lit: 'young2.hold+lamp' }][i], over: 6, shadow: 28 })), ...each(LAMPS.map((name) => `${name}-glow`), (i) => (i ? { like: 'lamp-1-glow', over: 9, lit: true } : { is: 'psalm-8/spark-1', over: 9, lit: true })),
  ...each(row('gust', 2), (i) => (i ? { like: 'gust-1', over: 13, lit: true } : { is: 'pentecost/gust-1', over: 13, lit: true })), scales: { over: 12, lit: true, sharp: 1.1 }, gold: { over: 14, lit: true, sharp: 1.1 }, 'scroll-2': { like: 'scrl', limbs: true, over: 14, lit: true }, comb: { over: 7, sharp: 1.1 }, ...each(BEES, (i) => (i ? { like: 'bee-1', limbs: true, over: 9 } : { over: 9 })), ...each(DRIPS, (i) => (i ? { like: 'drip-1', over: 9 } : { over: 9 })),
  brink: { is: 'psalm-1/brink', behind: true, over: 3, sharp: 0.7, travels: 60 }, trail: { is: 'psalm-1/trail', behind: true, over: 4, lit: true }, pool: { is: 'psalm-23/pool', behind: true, over: 3 }, gloom: { is: 'king.point', limbs: false, tones: DARK, over: 5 }, chain: { over: 9, sharp: 1 }, beam: { is: 'psalm-130/beam', over: 6, lit: true, sharp: 0.6 },
  slab: { behind: true, over: 6, sharp: 0.9 }, ...each(WORDS, () => ({ like: 'shot', over: 13, lit: true })),
};

export const first = {
  'ridge-1': { z: 2.3 }, 'ridge-2': { z: 1 }, lea: { z: 0.3 }, band: { y: -330, z: 0.9, show: 0 }, ...each(STARS, (i) => ({ x: [0, 0, 0, 0, -260, 270][i], dx: [-170, -60, 96, 190, -90, 100][i], y: [-330, -420, -340, -430, -380, -360][i], z: 0.86, size: [0.44, 0.34, 0.4, 0.5, 0.44, 0.46][i], show: 0 })), shot: { dx: -210, y: -520, z: 0.85, size: 0.5, show: 0 },
  sun: { z: 1, size: 1.1, show: 0 }, moon: { z: 1, size: 0.9, show: 0 }, david: { dx: -20, z: 0.18, pose: 'looks' }, shade: { z: 0.2, show: 0 }, ...each(RINGS, () => ({ y: -300, z: 1.1, size: 0.3, show: 0 })), lead: { dx: 46, y: -150, z: 0.3, size: 0.9, show: 0 }, ...each(row('tail', 5), (i) => ({ dx: 20 - i * 24, y: -148, z: 0.3, size: 0.6 - i * 0.1, show: 0 })),
  train: { z: 0.5 }, 'palm-1': { z: 0.7, size: 1.2 }, 'palm-2': { z: 0.8, size: 1.3 }, city: { y: -26, z: 1 }, 'city/road': { show: 1 }, sea: { y: -20, z: 0.95, show: 0 }, 'sea/path': { show: 0 }, ship: { y: 30, z: 0.9, size: 0.8 },
  suntent: { y: -26, z: 1.25, size: 1.1 }, 'suntent/glow': { show: 0.5 }, 'suntent/back': { show: 0 }, groom: { dx: 0, y: -84, z: 1.24, size: 0.4, show: 0 }, den: { y: 6, z: 0.5 }, 'den/light': { show: 0 }, fox: { z: 0.48, size: 0.62, show: 0 }, ...each(row('bloom', 4), (i) => ({ y: 4, z: [0.16, 0.22, 0.18, 0.26][i], size: 0.01 })),
  tree: { z: 0.5, size: 1.16 }, 'tree/crown': { show: 0 }, 'tree/back': { show: 0 }, 'tree/bloom': { show: 0 }, ...each(row('tree/fruit', 7), () => ({ show: 0 })), scrl: { dx: -4, y: -4, z: 0.15, size: 0.86 }, 'scrl/sheet': { wide: 0.06 }, 'scrl/shine': { show: 0 }, child: { dx: 260, z: 0.17, face: -1, pose: 'runs' },
  ...each(LAMPS, (i) => ({ dx: [-280, 290, -330, 340][i], z: [0.3, 0.3, 0.42, 0.42][i], face: [1, -1, 1, -1][i], pose: 'comes' })), ...each(LAMPS.map((name) => `${name}-glow`), () => ({ size: 1.1, show: 0 })), ...each(row('gust', 2), (i) => ({ dx: -420, y: [-170, -90][i], z: 0.16, show: 0 })), scales: { dx: 46, y: 6, z: 0.13, size: 0.66, show: 0 }, gold: { z: 0.12, size: 0.62, show: 0 }, 'scroll-2': { z: 0.12, size: 0.34, show: 0 }, 'scroll-2/sheet': { wide: 0.4 },
  comb: { y: -236, z: 0.34, size: 0.6, show: 0 }, 'comb/honey': { tall: 0.3 }, ...each(BEES, () => ({ z: 0.3, size: 0.7, show: 0 })), ...each(DRIPS, () => ({ z: 0.32, size: 0.7, show: 0 })),
  brink: { y: 8, z: 0.15 }, trail: { z: 0.3 }, ...each(LIT, () => ({ show: 0 })), pool: { y: 4, z: 0.1 }, 'pool/ring-1': { size: 0.1, show: 0 }, 'pool/ring-2': { size: 0.1, show: 0 }, 'pool/ring-3': { size: 0.1, show: 0 }, gloom: { dx: 360, z: 0.3, size: 1.9, face: -1, show: 0 }, chain: { dx: 66, y: -6, z: 0.16, size: 0.9, show: 0 }, beam: { dx: -30, z: 0.16, show: 0 }, slab: { y: 2, z: 0.2 }, ...each(WORDS, () => ({ z: 0.14, size: 0.4, show: 0 })),
  world: { far: 0, up: 104, zoom: 1.1 }, sky: { is: 'starry' },
};

export const beats = [
  // «The heavens declare the glory of God; the skies proclaim the work of his hands.»
  { verse: '19.19.1-2', lasts: 11.4, cues: [
    ['ridge-1 ridge-2 lea', 0, 0.5, { up: 1 }], ['david', 0.2, 0, { up: 1 }], [`band ${STARS.join(' ')} shot`, 0, 0, { up: 1 }], ['band', 1.6, 3.4, { show: 1 }], [STARS.join(' '), 2.4, 1, { show: 1 }, 'smooth', 0.5], ['shot', 7, 0.3, { show: 1 }], ['shot', 7, 1.5, { dx: 170, y: -330 }, 'even'], ['shot', 8, 0.5, { show: 0 }], ['david/head', 4, 1.4, { turn: -5 }],
  ] },
  // «Day after day they pour forth speech; night after night they reveal knowledge.»
  { verse: '19.19.3', lasts: 10, cues: [
    ['sun moon', 0, 0, { up: 1, show: 1 }], ['shot', 0, 0, { up: 0 }], ['band', 0.2, 1, { show: 0 }], [STARS.join(' '), 0.2, 1, { show: 0 }], ['sky', 0.2, 1.4, 'thirdday'], ['sky', 2.4, 1.4, 'starry'], ['sky', 4.6, 1.4, 'thirdday'], ['sky', 6.8, 1.4, 'starry'], ['sun moon', 9, 0.9, { show: 0 }],
  ] },
  // «They have no speech, they use no words; no sound is heard from them.»
  { verse: '19.19.4', lasts: 8.4, cues: [
    ['sun moon', 0, 0, { up: 0 }], ['david', 0.4, 0, { pose: 'listens' }], ['band', 0, 1.6, { show: 1 }], [STARS.join(' '), 0, 1, { show: 1 }, 'smooth', 0.2], [RINGS.join(' '), 0.6, 0, { up: 1 }], ['world', 1, 6, { zoom: 1.02 }],
  ] },
  // «Yet their voice goes out into all the earth, their words to the ends of the world. In the heavens God has pitched a tent for the sun.»
  { verse: '19.19.5', lasts: 14, cues: [
    [RINGS.join(' '), 0, 0, { up: 0 }], ['train palm-1 palm-2 city ship sea suntent', 0, 0, { up: 1 }], [`lead ${row('tail', 5).join(' ')}`, 0, 0, { up: 1 }], [`lead ${row('tail', 5).join(' ')}`, 0.2, 0.8, { show: 1 }], ['sky', 0.6, 3, 'evening'], ['sea', 3, 1.2, { show: 1 }], ['ridge-2 lea', 4, 1.6, { y: 80 }], ['david', 1.8, 0, { up: 0 }], ['suntent/glow', 8, 4, { show: 1 }], ['suntent/back', 9, 2, { show: 1 }], [`lead ${row('tail', 5).join(' ')}`, 8, 1, { show: 0 }], ['lead', 6.6, 1.6, { y: -110, dx: 0 }], [`${STARS.join(' ')} band`, 6, 2, { show: 0 }], ['world', 7, 5, { zoom: 1.16 }],
  ] },
  // «It is like a bridegroom coming out of his chamber, like a champion rejoicing to run his course.»
  { verse: '19.19.6', lasts: 12.6, cues: [
    [`lead ${row('tail', 5).join(' ')} ${STARS.join(' ')} band train palm-1 palm-2 city ship`, 0, 0, { up: 0 }], ['suntent/flap-l', 0.8, 1.4, { wide: 0.16 }], ['suntent/flap-r', 0.8, 1.4, { wide: 0.16 }], ['groom', 1, 0, { up: 1 }], ['groom', 1.2, 0.8, { show: 1 }], ['groom', 2, 2, { y: -190, size: 1 }, 'out'], ['sky', 1.6, 3, 'thirdday'], ['sea/path', 2, 2, { show: 1 }], ['groom', 4.4, 0, { jumps: 26 }], ['groom', 6.6, 0, { jumps: 0 }], ['groom', 7.4, 4.4, { dx: 560, y: -430, size: 1.2 }, 'even'], ['sky', 7, 4, 'waters'], ['suntent/glow', 7, 3, { show: 0.3 }],
  ] },
  // «It rises at one end of the heavens and makes its circuit to the other; nothing is deprived of its warmth.»
  { verse: '19.19.7', lasts: 12.4, cues: [
    ['groom', 0, 0, { dx: -620, y: -170, z: 1 }], [`den fox ${row('bloom', 4).join(' ')}`, 0, 0, { up: 1 }], ['sea', 0, 1.6, { show: 0 }], ['ridge-2 lea', 0, 1.8, { y: 0 }], ['suntent', 0, 1.4, { show: 0 }], ['sea suntent', 1.9, 0, { up: 0 }], ['sky', 0.4, 2, 'thirdday'], ['groom', 0.8, 10.6, { dx: 620 }, 'even'], ['den/light', 4.4, 2, { show: 1 }], ['fox', 5.6, 0.6, { show: 1 }], ['fox', 6, 2.4, { dx: 96 }, 'even'], [row('bloom', 4).join(' '), 4.4, 1, { size: 0.9 }, 'pop', 0.7], ['air', 5, 2, { birds: 0.4, petals: 0.3 }], ['groom', 11.5, 0, { up: 0 }],
  ] },
  // «The law of the Lord is perfect, refreshing the soul. The statutes of the Lord are trustworthy, making wise the simple.»
  { verse: '19.19.8', lasts: 12.8, cues: [
    ['air', 0, 1, { birds: 0, petals: 0 }], ['tree david scrl', 0, 0, { up: 1 }], ['david', 0, 0, { pose: 'sits', dx: 320 }], ['david', 0, 2.4, { dx: -6, y: -12, z: 0.24 }], ['scrl', 0, 0, { dx: 322 }], ['scrl', 0, 2.4, { dx: -4 }], [`den fox ${row('bloom', 4).join(' ')}`, 2.4, 0, { up: 0 }], ['scrl/sheet', 2.6, 2.4, { wide: 1 }], ['scrl/shine', 3, 2, { show: 1 }], ['tree/back tree/crown', 4, 2.6, { show: 1 }], ['tree/bloom', 6, 1.4, { show: 1 }], ['sky', 1, 4, 'morning'], ['child', 5.8, 0, { up: 1 }], ['child', 6, 2, { dx: 92, z: 0.13 }, 'even'], ['child', 8, 0, { pose: 'looks' }], ['david', 8.2, 0, { pose: 'tells' }],
  ] },
  // «The precepts of the Lord are right, giving joy to the heart. The commands of the Lord are radiant, giving light to the eyes.»
  { verse: '19.19.9', lasts: 11.6, cues: [
    ['sky', 0, 2.4, 'evening'], ['world', 0.4, 2, { night: 0.12 }], ['scrl/shine', 0.4, 2, { size: 1.3 }], ['child', 0.6, 0, { jumps: 14 }], ['child', 3, 0, { jumps: 0 }], [LAMPS.join(' '), 0, 0, { up: 1 }], [LAMPS.map((name) => `${name}-glow`).join(' '), 0, 0, { up: 1 }], ['lamp-1', 0.6, 3, { dx: -96 }, 'even'], ['lamp-2', 1.2, 3, { dx: 128 }, 'even'], ['lamp-3', 1.8, 3, { dx: -158 }, 'even'], ['lamp-4', 2.4, 3, { dx: 184 }, 'even'], ...LAMPS.flatMap((name, i) => [[name, 4.8 + i * 0.9, 0, { pose: 'lit' }], [`${name}-glow`, 4.8 + i * 0.9, 0.8, { show: 1 }]]), ['tree/bloom', 1, 1.4, { show: 0 }],
  ] },
  // «The fear of the Lord is pure, enduring forever. The decrees of the Lord are firm, and all of them are righteous.»
  { verse: '19.19.10', lasts: 12, cues: [
    ['sky', 0, 2, 'starry'], [row('gust', 2).join(' '), 0, 0, { up: 1 }], ['child', 4.6, 0, { pose: 'runs' }], ['child', 4.6, 1.6, { dx: -100 }, 'even'], ['child', 6.2, 0, { pose: 'looks', face: 1 }], [LAMPS.map((name) => `${name} ${name}-glow`).join(' '), 5, 1.2, { show: 0 }], [LAMPS.map((name) => `${name} ${name}-glow`).join(' '), 6.3, 0, { up: 0 }], ['scales', 5.4, 0, { up: 1 }], ['scales', 5.6, 0.8, { show: 1 }], ['scales/beam', 5.6, 0, { turn: 15 }], ['scales/beam', 6.2, 1.2, { turn: -11 }], ['scales/beam', 7.4, 1.1, { turn: 6 }], ['scales/beam', 8.5, 1, { turn: 0 }], [row('gust', 2).join(' '), 6, 0, { up: 0 }], ['sky', 8, 4, 'dawn'], ['world', 8, 3, { night: 0 }],
  ] },
  // «They are more precious than gold, than much pure gold; they are sweeter than honey, than honey from the honeycomb.»
  { verse: '19.19.11', lasts: 13, cues: [
    ['sky', 0, 3, 'morning'], ['gold scroll-2', 0, 0, { up: 1 }], ['gold', 0.6, 0.4, { show: 1 }], ['scales/beam', 1.4, 0.7, { turn: -13 }, 'pop'], ['scroll-2', 2.8, 0.4, { show: 1 }], ['scales/beam', 3.6, 1, { turn: 15 }, 'pop'], ['scroll-2/shine', 3.8, 1, { show: 1 }], ['scales gold scroll-2', 6, 0.9, { show: 0 }], ['scales gold scroll-2', 7, 0, { up: 0 }], [`comb ${BEES.join(' ')} ${DRIPS.join(' ')}`, 5, 0, { up: 1 }], ['comb', 5.4, 1, { show: 1 }], [BEES.join(' '), 5.8, 0.8, { show: 1 }, 'smooth', 0.3], ['comb/honey', 6.4, 2, { tall: 1 }], ['child', 6.2, 0, { pose: 'runs' }], ['child', 6.2, 1.6, { dx: 14, z: 0.14 }, 'even'], ['child', 7.8, 0, { pose: 'lifts' }], ['scrl/shine', 6, 2, { size: 1 }], ['world', 6, 4, { zoom: 1.02 }],
  ] },
  // «By them your servant is warned; in keeping them there is great reward.»
  { verse: '19.19.12', lasts: 10.8, cues: [
    ['child scrl comb', 0, 0, {}], ['child', 0, 2, { dx: -340 }], ['scrl', 0, 2, { dx: -340 }], ['scrl child', 2.1, 0, { up: 0 }], [`${BEES.join(' ')} ${DRIPS.join(' ')}`, 0, 0.6, { show: 0 }], [`${BEES.join(' ')} ${DRIPS.join(' ')}`, 0.8, 0, { up: 0 }], ['david', 0.1, 0, { pose: 'walks' }], ['david', 0.2, 1.4, { dx: -60, y: 0, z: 0.13 }], ['sky', 0.2, 2.6, 'evening'], ['sky', 2.8, 2, 'deep'], ['world', 2, 2, { night: 0.1, zoom: 1.14 }], ['lead', 0.4, 0, { up: 1, show: 0, size: 1.7 }], ['lead', 1.4, 1.4, { show: 1 }], ['brink trail', 0, 0, { up: 1 }], ['comb tree', 3, 0, { up: 0 }], [LIT.join(' '), 5.6, 0.6, { show: 1 }, 'smooth', 0.3], ['david', 6.4, 4.6, { dx: -6, z: 0.7 }, 'even'], ['brink/s1', 4.6, 1, { y: 240, turn: 60 }, 'fall'], ['brink/s2', 5.2, 1, { y: 240, turn: 60 }, 'fall'],
  ] },
  // «But who can discern their own errors? Forgive my hidden faults.»
  { verse: '19.19.13', lasts: 9.8, cues: [
    ['lead', 0, 0.8, { show: 0 }], ['lead', 1, 0, { up: 0 }], ['trail', 0, 1, { show: 0 }], ['david', 0, 0, { dx: 250, z: 0.16, pose: 'stands' }], ['david', 0, 2.2, { dx: -44 }], ['brink trail', 2.2, 0, { up: 0 }], ['sky', 0, 2.4, 'silent'], ['world', 0, 2, { night: 0 }], ['pool shade', 0, 0, { up: 1 }], ['shade', 1.6, 1.4, { show: 0.9 }], ['david', 4.4, 0, { pose: 'washes' }], ...[1, 2, 3].flatMap((n) => [['pool/ring-' + n, 5 + n * 0.5, 0, { size: 0.3, show: 0.9 }], ['pool/ring-' + n, 5.01 + n * 0.5, 2, { size: 1.9, show: 0 }, 'out']]), ['shade', 5.4, 2.6, { show: 0 }], ['sky', 5, 4, 'dawn'],
  ] },
  // «Keep your servant also from willful sins; may they not rule over me. Then I will be blameless, innocent of great transgression.»
  { verse: '19.19.14', lasts: 14.6, cues: [
    ['shade', 0, 0, { up: 0 }], ['david', 0.2, 0, { pose: 'holds' }], ['gloom chain beam', 0, 0, { up: 1 }], ['sky', 0.2, 2.6, 'red'], ['gloom', 0.6, 3, { dx: 150, show: 0.95 }], ['chain', 2.6, 0.9, { show: 1 }], ['world', 0.4, 3, { night: 0.12 }], ['david', 1, 1.4, { dx: -72 }], ['david', 3.6, 0.6, { dx: -54 }], ['david', 4.6, 0.6, { dx: -74 }], ['beam', 5.6, 1.4, { show: 0.8 }], ['world', 5.6, 2, { night: 0 }], ['chain/a', 7, 0.7, { y: 120, turn: 46 }, 'fall'], ['chain/b', 7, 0.7, { x: 60, turn: -40 }, 'out'], ['chain/a chain/b', 7.5, 0.6, { show: 0 }], ['gloom', 7.2, 3, { dx: 300, size: 1.1, show: 0 }], ['sky', 7, 3, 'morning'], ['david', 8.4, 0, { pose: 'prays' }], ['gloom chain', 10.4, 0, { up: 0 }], ['beam', 11.6, 2, { show: 0.3 }],
  ] },
  // «May these words of my mouth and this meditation of my heart be pleasing in your sight, Lord, my Rock and my Redeemer.»
  { verse: '19.19.15', lasts: 15, cues: [
    ['beam', 0, 1, { show: 0 }], ['beam', 1.1, 0, { up: 0 }], ['slab suntent groom', 0, 0, { up: 1 }], ['slab', 0, 0, { dx: 0 }], ['david', 0.2, 0, { pose: 'heart' }], ['david', 0, 2.6, { dx: 34, y: -10, z: 0.19 }], ['pool', 2.4, 0, { up: 0 }], ['suntent', 0, 0, { show: 0, size: 0.9 }], ['suntent', 1, 2, { show: 1 }], ['suntent/flap-l suntent/flap-r', 0, 0, { wide: 0.16 }], ['groom', 0, 0, { show: 0, dx: -190, y: -330, z: 1.24, size: 0.9 }], ['groom', 1.6, 1.4, { show: 1 }], ['groom', 2.4, 5.4, { y: -84, size: 0.44 }], ['groom', 7.6, 0.8, { show: 0 }], ['suntent/flap-l suntent/flap-r', 7.8, 1.4, { wide: 1 }], ['sky', 0.4, 2.4, 'thirdday'], ['sky', 3, 4, 'evening'], ['sky', 8, 3.4, 'starry'],
    [WORDS.join(' '), 5, 0, { up: 1 }], ['david', 5.4, 0, { pose: 'prays' }], [`band ${STARS.join(' ')}`, 8, 0, { up: 1 }], ['band', 9, 3, { show: 1 }], [STARS.join(' '), 9, 1, { show: 1 }, 'smooth', 0.4], ['suntent/glow', 9, 3, { show: 0.5 }], ['david', 12.4, 0, { pose: 'looks' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of, during }) {
  const { far, fast } = journey(LEGS, during);
  rolls(of, LANDS, far);
  for (const [name, at] of Object.entries(STANDS)) of(name).dx += at - far;
  of('suntent').dx += beat === ROCK ? 6420 - 190 - far : 3400 - far; if (beat === ROCK) of('groom').dx += 6420 - far; if (beat === GROOM || beat === EARTH) of('groom').dx += 3400 - far;
  ['s1', 's2', 's3'].forEach((name, i) => { of(`band/${name}`).show = 0.7 + 0.3 * swing(time, 1.4, i * 2.1); }); STARS.forEach((name, i) => { of(`${name}/halo`).size = 1 + 0.16 * swing(time, 1.7, i * 1.3); });
  // Sun and moon go round after each other, a day and a night in four and a half seconds.
  if (beat === DAYS) for (const [name, from] of [['sun', 0], ['moon', Math.PI]]) { const u = ((since - 0.4) / 4.4) * Math.PI * 2 + from - 0.3; of(name).dx = -270 * Math.cos(u); of(name).y = 40 - 390 * Math.sin(u); }
  RINGS.forEach((name, i) => { const u = (time * 0.16 + i / RINGS.length) % 1; of(name).size = 0.5 + u * 9; of(name).show = beat === SILENT ? 0.5 * Math.min(1, u * 6) * (1 - u) * Math.min(1, since / 1.4) : 0; });
  // One light over all the earth.
  of('lead').y += 7 * swing(time, 2.4); row('tail', 5).forEach((name, i) => { of(name).y += 7 * swing(time, 2.4, -(i + 1) * 0.34) + (of('lead').y + 150) * 0; of(name).show *= Math.min(1, fast / 200); });
  of('train').y -= 4 * Math.abs(swing(time, 5)); of('ship').turn = 2.4 * swing(time, 1.4); of('ship').y += 4 * swing(time, 1.7); of('ship').show = far > 1500 && far < 2900 ? 1 : 0; of('city').show = far < 2300 ? 1 : 0;
  // The sun is glad, and it runs.
  const runs = (beat === GROOM && since > 7.4) || beat === COURSE; of('groom/rays').turn = time * (runs ? 70 : 16); of('groom/glow').size = 1 + 0.05 * swing(time, 2.2); of('groom').turn += runs ? 7 * swing(time, 6) : 4 * swing(time, 2.6);
  if (beat === COURSE) { const u = Math.min(Math.max((since - 0.8) / 10.6, 0), 1); of('groom').y = -190 - 250 * Math.sin(u * Math.PI); }
  of('fox').y -= beat === COURSE && since > 6 && since < 8.4 ? 4 * Math.abs(swing(time, 8)) : 0;
  // The scroll is as wide as it is rolled out.
  for (const name of ['scrl', 'scroll-2']) { const wide = of(`${name}/sheet`).wide; of(`${name}/roll-l`).x = -94 * wide; of(`${name}/roll-r`).x = 94 * wide; }
  of('scrl/shine').size *= 1 + 0.04 * swing(time, 2); const windy = beat === STANDS_FAST && since < 5.4 ? 3.4 : 0.8; for (const limb of ['crown', 'back', 'bloom']) of(`tree/${limb}`).turn = windy * swing(time, windy > 1 ? 3.4 : 1.1, limb === 'back' ? 0.5 : 0);
  row('gust', 2).forEach((name, i) => { const u = (time * 0.44 + i * 0.45) % 1; of(name).dx = -330 + u * 680; of(name).show = beat === STANDS_FAST && since < 5.6 ? 0.6 * Math.sin(u * Math.PI) : 0; });
  LAMPS.forEach((name, i) => { holds(of, name, `${name}-glow`, 34, -86, -0.01); of(`${name}-glow`).size *= 1 + 0.07 * swing(time, 5, i); if (beat === LIGHTS && since < 5) of(name).y -= 4 * Math.abs(swing(time, 5, i)); });
  // What is in the scales goes up and down with the beam.
  const tilt = (of('scales/beam').turn * Math.PI) / 180; const k = of('scales').size; for (const [limb, side] of [['pan-l', -1], ['pan-r', 1]]) { of(`scales/${limb}`).x = side * 94 * (Math.cos(tilt) - 1); of(`scales/${limb}`).y = side * 94 * Math.sin(tilt); }
  for (const [name, side] of [['gold', -1], ['scroll-2', 1]]) Object.assign(of(name), { dx: of('scales').dx + side * 94 * k * Math.cos(tilt), y: of('scales').y + (-166 + 56) * k + side * 94 * k * Math.sin(tilt) });
  BEES.forEach((name, i) => { const u = time * (1.3 + i * 0.2) + i * 2.1; Object.assign(of(name), { dx: of('comb').dx + (70 + 12 * i) * Math.cos(u), y: -236 + 36 * Math.sin(u * 1.3), face: Math.sin(u) > 0 ? -1 : 1 }); of(`${name}/wing`).tall = 0.7 + 0.5 * Math.abs(swing(time, 22, i)); });
  DRIPS.forEach((name, i) => { const u = (time * 0.6 + i * 0.5) % 1; Object.assign(of(name), { dx: of('comb').dx + [-7, 11][i], y: -176 + 110 * u * u, show: beat === HONEY && since > 8 ? (u < 0.92 ? 1 : 0) : 0 }); });
  // He walks with a lamp, and it shows him where the road ends.
  const walks = beat === WARNED && (since < 4.4 || since > 6.4) ? 1 : 0; of('david').y -= 4 * walks * Math.abs(swing(time, 5)); of('david').turn += 1.2 * walks * swing(time, 5); if (beat === WARNED) holds(of, 'david', 'lead', 34, -86, -0.01);
  if (beat === HIDDEN) Object.assign(of('shade'), { dx: of('david').dx - 20, y: -4, size: 1.07 + 0.02 * swing(time, 1.6), turn: -3 });
  of('gloom').turn = 2 * swing(time, 1.2); of('chain').y += 2 * swing(time, 2); if (beat === PROUD) of('chain').dx = of('david').dx + 126;
  if (beat === HIDDEN && since < 2.2) of('pool').y += 0;
  WORDS.forEach((name, i) => { const u = (time * 0.2 + i / WORDS.length) % 1; Object.assign(of(name), { dx: 20 + 60 * Math.sin(i * 2.4) * u, y: -120 - 330 * u, size: 0.34 + 0.1 * Math.sin(u * 9), show: beat === ROCK && since > 5.6 ? Math.min(1, u * 7) * Math.min(1, (1 - u) * 3) * Math.min(1, (since - 5.6) / 1.5) : 0 }); });
}
