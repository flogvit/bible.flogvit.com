// Psalm 139 (docs/claude/vandring.md). A light is with him wherever he goes: when he sits and when he rises, as high as heaven and down in the
// deep, on the wings of the dawn and in the dark. It was there when he was woven, and at the end it goes before him on the everlasting way.
import { each, journey, rolls, row, sound, swing } from '../walk-kit.js';

const [KNOWN, SITS, WAYS, ROUND, WHERE, HEAVEN, WINGS, DARK, WOVEN, THANKS, DEPTHS, BOOK, SAND, FOES, HATE, SEARCH] = Array.from({ length: 16 }, (_, i) => i);
export const clears = true;
export const beside = { psalm: 139, verse: '19.139.1', sky: 'dawn', land: 'galilee' };

const LEGS = [[WAYS, 0.4, 6, 560], [WHERE, 0.4, 4, 800], [WHERE, 5.2, 2.4, -420], [WINGS, 2.8, 8.6, 1700], [FOES, 0, 2.6, 520], [SEARCH, 0, 0.1, 0]];
/** As high as the heavens, and down in the deep, and up again: twice. */
const UP = [[HEAVEN, 0.4, 3.2, 900], [HEAVEN, 4.8, 3.2, -1640], [WINGS, 0, 2.6, 740], [DEPTHS, 0.2, 2.8, -740], [SAND, 0, 2.4, 740]];
const AT = { [WAYS]: 560, [WHERE]: 940, [WINGS]: 2640, [FOES]: 3160 };
const [THOUGHTS, MISTS, BEDS, FLUTTERS, GRITS, STARS, HORDES, FUMES] = [row('thought', 4), row('mist', 4), row('bed', 8), row('flutter', 4), row('grit', 3), row('star', 9), row('horde', 2), row('fume', 4)];
const DAYS = row('codex/d', 24).map((name) => name.replace('d-', 'd'));
const TH = row('threads/t', 7).map((name) => name.replace('t-', 't'));
/** The everlasting way, from where he kneels to where the sky begins: how far to the side, how high, and how small he is there. */
const LANE = [[34, -8, 1.09], [33, -24, 0.94], [26, -46, 0.74], [8, -66, 0.58], [-8, -80, 0.48], [-18, -96, 0.38], [-22, -108, 0.32], [-16, -120, 0.26], [-6, -130, 0.21], [8, -146, 0.14]];
const WEARS = ':purple/linen';

export const cast = {
  coast: { behind: true, over: -2, sharp: 0.3, travels: 1000 }, downs: { behind: true, over: -1, sharp: 0.38, travels: 1040 }, turf: { behind: true, sharp: 0.44, travels: 840 }, way: { is: 'psalm-23/way', behind: true, over: 1, sharp: 0.5, travels: 840 }, 'sea-1': { behind: true, over: -1, sharp: 0.34, travels: 760 }, 'sea-2': { behind: true, over: 0, sharp: 0.4, travels: 860 }, isle: { over: 2, sharp: 0.9 },
  self: { is: { sleeps: `young2.sleep${WEARS}`, sits: `young2.sit${WEARS}`, stands: `young2.stand${WEARS}`, walks: `young2.walk${WEARS}`, looks: `young2.back${WEARS}`, raises: `young2.raise${WEARS}`, adores: `young2.backraise${WEARS}`, runs: `young2.run${WEARS}`, talks: `young2.talk${WEARS}`, feels: `young2.heart${WEARS}`, guards: `young2.guard${WEARS}`, grieves: `young2.sad${WEARS}`, slumps: `young2.sitsad${WEARS}`, dances: `young2.dance${WEARS}`, kneels: `young2.kneel${WEARS}`, holds: `young2.hold${WEARS}`, lifts: `young2.sitraise${WEARS}` }, over: 8, lit: true, shadow: 26, sharp: 1.15 },
  lume: { over: 14, lit: true, sharp: 1.1 }, heart: { is: 'psalm-8/spark-1', over: 15, lit: true }, ...each(THOUGHTS, () => ({ like: 'heart', over: 13, lit: true })), friend: { is: { stands: 'girl2.stand', hears: 'girl2.heart', waves: 'girl2.raise' }, over: 7, shadow: 24 }, voice: { is: 'david-goliath/voice', over: 12, lit: true }, shell: { over: 12, lit: true }, beam: { is: 'psalm-130/beam', over: 5, lit: true, sharp: 0.6 },
  space: { is: 'psalm-8/space', behind: true, over: 60, lit: true, sharp: 0.4, travels: 500 }, band: { is: 'psalm-8/band', behind: true, over: 61, lit: true, sharp: 0.4, travels: 600 }, milky: { like: 'band', limbs: true, behind: true, over: -210, lit: true, sharp: 0.4, travels: 600 }, ...each(MISTS, (i) => (i ? { like: 'mist-1', over: 8, lit: true } : { is: 'day-2/cloud-1', over: 8, lit: true })), rear: { is: 'psalm-130/rear', behind: true, over: 50, sharp: 0.4, travels: 500 }, bed: { is: 'psalm-130/bed', behind: true, over: 12, sharp: 0.6, travels: 500 }, soil: { behind: true, over: 3, sharp: 0.4, travels: 300 },
  flight: { over: 6, lit: true }, mother: { is: 'woman2.sit', over: 6, lit: true, shadow: 30 }, threads: { over: 9, lit: true }, womb: { over: 10, lit: true, sharp: 1.1 }, codex: { over: 9, lit: true, sharp: 1.1 },
  ...each(BEDS, (i) => (i ? { like: 'bed-1', over: 4 } : { is: 'psalm-103/bed-1', over: 4 })), 'flutter-1': { over: 13 }, 'flutter-2': { over: 13 }, 'flutter-3': { like: 'flutter-1', limbs: true, over: 13 }, 'flutter-4': { like: 'flutter-2', limbs: true, over: 13 }, perch: { is: 'psalm-91/perch', over: 12 }, deer: { is: 'psalm-42/deer', over: 3, shadow: 44 }, tree: { is: 'psalm-1/tree', over: 2, shadow: 50, sharp: 0.8 },
  ...each(GRITS, (i) => (i ? { like: 'grit-1', over: 11, lit: true } : { over: 11, lit: true })), ...each(STARS, () => ({ like: 'heart', over: 10, lit: true })), ...each(HORDES, (i) => (i ? { like: 'horde-1', over: 1 } : { is: 'psalm-46/horde-1', over: 1, sharp: 0.9 })), realm: { is: 'psalm-46/realm-2', behind: true, over: 1, sharp: 0.8 }, ...each(FUMES, (i) => (i ? { like: 'fume-1', over: 9 } : { is: 'psalm-27/fume-1', over: 9 })),
  evermore: { behind: true, over: 6, lit: true },
};

export const first = {
  coast: { z: 2.1 }, downs: { z: 1 }, turf: { z: 0.3 }, way: { y: 8, z: 0.16, show: 0 }, 'sea-1': { y: -6, z: 1.6 }, 'sea-2': { y: 4, z: 0.5 }, isle: { y: 6, z: 0.24, size: 1.06 },
  self: { dx: -14, z: 0.2, pose: 'sleeps' }, lume: { dx: 60, y: -460, z: 0.18, size: 0.7, show: 0 }, heart: { z: 0.17, size: 0.1, show: 0 }, ...each(THOUGHTS, () => ({ z: 0.16, size: 0.4, show: 0 })), friend: { z: 0.2, face: -1 }, voice: { z: 0.16, face: -1 }, shell: { z: 0.17, size: 0.96, show: 0 }, 'shell/l': { x: -190, show: 0 }, 'shell/r': { x: 190, show: 0 }, 'shell/glow': { show: 0 }, beam: { z: 0.3, show: 0 },
  space: { z: 0.95, show: 0 }, band: { y: -180, z: 0.9, show: 0 }, milky: { y: -330, z: 1.9, size: 1.5, show: 0 }, ...each(MISTS, (i) => ({ dx: [-110, 120, -60, 90][i], y: -430 - i * 190, z: [0.34, 0.3, 0.4, 0.36][i], size: [1, 1.1, 0.9, 1][i] })), rear: { y: 120, z: 0.9, show: 0 }, bed: { y: -4, z: 0.3 }, soil: { z: 0.3, show: 0 },
  flight: { y: -84, z: 0.21, size: 0.3, show: 0 }, mother: { dx: 0, z: 0.2, size: 1.3, show: 0 }, threads: { y: 2, z: 0.16, size: 0.9 }, ...each(TH, () => ({ size: 0.02, show: 0 })), womb: { y: -58, z: 0.15, size: 0.34, show: 0 }, 'womb/weave': { show: 0 }, codex: { y: -64, z: 0.16, size: 0.86, show: 0 }, 'codex/sheet': { wide: 0.04 }, 'codex/l': { x: 150 }, 'codex/r': { x: -150 }, ...each(DAYS, () => ({ size: 0.1, show: 0 })),
  ...each(BEDS, (i) => ({ x: [-30, 30, -60, 70, -10, 14, -90, 100][i], dx: [-96, 88, -140, 134, -58, 54, -116, 112][i], y: 8, z: [0.1, 0.12, 0.26, 0.24, 0.3, 0.34, 0.5, 0.46][i], size: 0.02 })), ...each(FLUTTERS, (i) => ({ z: 0.15, size: [0.42, 0.36, 0.3, 0.4][i], show: 0 })), perch: { dx: 210, y: -300, z: 0.17, size: 0.5, face: -1 }, deer: { x: 40, dx: 300, z: 0.56, size: 0.9, face: -1 }, tree: { x: -60, dx: -96, z: 0.84, show: 0 },
  ...each(GRITS, () => ({ z: 0.16, size: 0.7, show: 0 })), ...each(STARS, () => ({ z: 0.3, size: 0.1, show: 0 })), ...each(HORDES, (i) => ({ x: i ? 60 : -60, dx: 420 + i * 300, y: -2, z: 0.86, size: 0.9, face: -1 })), realm: { x: 40, dx: 96, y: -4, z: 1.5, size: 1, show: 0 }, ...each(FUMES, () => ({ z: 0.15, size: 0.1, show: 0 })), evermore: { dx: -40, y: 34, z: 0.34, size: 1.2, show: 0 },
  world: { far: 0, up: 100, zoom: 1.12 }, sky: { is: 'starry' },
};

/** The light goes to a place beside him. */
const goes = (at, over, to, how = 'smooth') => ['lume', at, over, to, how];

export const beats = [
  // «You have searched me, Lord, and you know me.»
  { verse: '19.139.1', lasts: 10.4, cues: [
    ['coast downs turf', 0, 0, { up: 1 }], ['self lume', 0, 0, { up: 1 }], ['lume', 0.3, 1, { show: 1 }], goes(0.4, 3.2, { dx: 30, y: -128, size: 1 }, 'out'), ['sky', 1.4, 4, 'dawn'], ['self', 4, 0, { pose: 'sits' }], ['heart', 5.6, 0, { up: 1 }], ['heart', 6, 1.2, { show: 1, size: 0.9 }, 'out'], ['heart', 8.6, 1.4, { show: 0 }], goes(5.4, 1.4, { dx: 36, y: -142 }),
  ] },
  // «You know when I sit and when I rise; you perceive my thoughts from afar.»
  { verse: '19.139.2', lasts: 10, cues: [
    ['self', 0.8, 0, { pose: 'stands' }], goes(0.8, 0.7, { y: -186 }), ['self', 2.6, 0, { pose: 'sits' }], goes(2.6, 0.7, { y: -142 }), ['sky', 1, 4, 'morning'], goes(4, 1.6, { dx: 84, y: -352, size: 0.62 }, 'out'), [THOUGHTS.join(' '), 4.4, 0, { up: 1 }], ['self', 8.4, 0, { pose: 'stands' }], goes(8, 1.6, { dx: 48, y: -176, size: 0.9 }),
  ] },
  // «You discern my going out and my lying down; you are familiar with all my ways. Before a word is on my tongue you, Lord, know it completely.»
  { verse: '19.139.3-4', lasts: 15.4, cues: [
    ['way', 0, 0, { up: 1 }], ['way', 0.1, 1, { show: 1 }], ['self', 0.3, 0, { pose: 'walks' }], ['friend', 0, 0, { up: 1 }], goes(0.4, 2, { dx: 78, y: -150 }), goes(3.4, 2, { dx: -74, y: -140 }), ['self', 6.4, 0, { pose: 'stands' }], ['self', 6.4, 0.8, { dx: -44 }], goes(6.8, 1.2, { dx: -14, y: -128, size: 0.7 }), ['lume/halo', 8, 0.6, { size: 1.6 }, 'out'], ['lume/halo', 8.8, 1, { size: 1 }], ['self', 9.4, 0, { pose: 'talks' }], ...sound(9.6, { dx: 2, y: -96 }), ['friend', 10.4, 0, { pose: 'hears' }], ...sound(11.6, { dx: 2, y: -96 }), ['sky', 8, 5, 'gold'],
  ] },
  // «You hem me in behind and before, and you lay your hand upon me. Such knowledge is too wonderful for me, too lofty for me to attain.»
  { verse: '19.139.5-6', lasts: 15.4, cues: [
    ['friend', 0.2, 0, { pose: 'waves' }], ['friend', 0.8, 1.2, { show: 0 }], ['voice', 0, 0, { up: 0 }], ['self', 0.3, 0, { pose: 'stands' }], ['self', 0.2, 1.2, { dx: 0 }], ['friend', 2.1, 0, { up: 0 }], ['shell', 0.6, 0, { up: 1, show: 1 }], ['shell/l shell/r', 0.9, 0.6, { show: 1 }], ['shell/l shell/r', 1, 2.6, { x: 0 }], ['shell/glow', 2.6, 1.4, { show: 1 }], goes(0.6, 2, { dx: 0, y: -206, size: 0.9 }), ['sky', 1, 5, 'dusk'], ['way', 0.4, 1.4, { show: 0 }], ['beam', 4, 0, { up: 1 }], ['beam', 4.2, 1.2, { show: 0.7 }], ['self', 4.4, 0, { pose: 'feels' }],
    ['self', 7.2, 0, { pose: 'looks' }], goes(7.4, 5, { y: -400, size: 1.3 }), ['shell', 7.4, 2, { show: 0 }], ['beam', 8, 3, { show: 0.4 }], ['world', 7.4, 5, { zoom: 0.9 }], ['sky', 6.6, 5, 'starry'], ['self', 11, 0, { pose: 'adores' }], ['way', 2, 0, { up: 0 }],
  ] },
  // «Where can I go from your Spirit? Where can I flee from your presence?»
  { verse: '19.139.7', lasts: 8.8, cues: [
    ['shell', 0, 0, { up: 0 }], ['beam', 0, 0.6, { show: 0 }], ['self', 0.3, 0, { pose: 'runs' }], ['world', 0.2, 2, { zoom: 1.12 }], goes(0, 1.2, { dx: -104, y: -150, size: 0.9 }), goes(1.8, 1.4, { dx: 104, y: -150 }), ['sky', 0.4, 4, 'evening'], ['self', 4.5, 0, { pose: 'guards' }], ['self', 5.1, 0, { pose: 'runs', face: -1 }], goes(5, 1, { dx: -100, y: -144 }), ['self', 7.6, 0, { pose: 'stands', face: 1 }], ['beam', 1, 0, { up: 0 }], goes(7.4, 1.2, { dx: -52, y: -168 }),
  ] },
  // «If I go up to the heavens, you are there; if I make my bed in the depths, you are there.»
  { verse: '19.139.8', lasts: 11.4, cues: [
    ['self', 0.2, 0, { pose: 'raises' }], ['self', 0.3, 2.4, { y: -60 }], goes(0.2, 2.6, { dx: 42, y: -262, size: 1.1 }), [MISTS.join(' '), 0, 0, { up: 1 }], ['space band', 0.6, 0, { up: 1 }], ['space', 1, 1.8, { show: 1 }], ['band', 1.6, 1.6, { show: 1 }], ['rear bed soil', 4, 0, { up: 1 }], ['soil', 4.8, 0.3, { show: 1 }], ['space band', 4.9, 1.6, { show: 0 }], ['sky', 4.8, 2, 'deep'], ['self', 5, 0, { pose: 'guards' }], ['self', 6.2, 1.8, { y: 0 }], ['self', 8, 0, { pose: 'sits' }], goes(4.8, 2, { dx: 50, y: -200, size: 0.8 }), goes(7.4, 1.6, { dx: 44, y: -124, size: 1 }), ['rear', 7.4, 0.1, { show: 1 }], ['soil', 7.5, 1.1, { show: 0 }], ['coast downs turf soil', 8.7, 0, { up: 0 }], [`space band ${MISTS.join(' ')}`, 6.8, 0, { up: 0 }],
  ] },
  // «If I rise on the wings of the dawn, if I settle on the far side of the sea, even there your hand will guide me, your right hand will hold me fast.»
  { verse: '19.139.9-10', lasts: 15.6, cues: [
    ['sea-1 sea-2', 0, 0, { up: 1 }], ['sky', 0, 2.4, 'dawn'], ['flight', 1, 0, { up: 1 }], ['self', 0.6, 0, { pose: 'raises' }], ['self', 0.4, 2.4, { y: -96, dx: -8 }], ['flight', 1.2, 0.8, { show: 1 }], ['flight', 1.2, 1.4, { size: 0.84 }, 'out'], goes(0.4, 2.4, { dx: 82, y: -240, size: 0.9 }), ['rear bed', 2.7, 0, { up: 0 }], ['soil', 0, 0, { up: 0, show: 0 }], ['sky', 5, 5, 'sunrise'], ['isle', 3, 0, { up: 1 }], ['self', 6, 1, { turn: -13 }], ['shell', 6.4, 0, { up: 1, show: 0, y: -96, dx: -8 }], ['shell/l shell/r', 6.4, 0, { x: 0, show: 1 }], ['shell', 6.6, 1, { show: 1 }], ['self', 7.2, 1, { turn: 0 }], goes(6.4, 1.2, { dx: 10, y: -250 }),
    ['self', 10.6, 2, { y: -40, dx: 0 }, 'smooth'], ['shell', 10.6, 2, { y: -40, dx: 0 }, 'smooth'], ['shell', 12.4, 1, { show: 0 }], ['flight', 12.6, 1.4, { show: 0, size: 0.5 }], ['self', 12.8, 0, { pose: 'stands' }], goes(11, 2, { dx: 44, y: -196 }),
  ] },
  // «If I say, “Surely the darkness will hide me and the light become night around me,” even the darkness will not be dark to you; the night will shine like the day, for darkness is as light to you.»
  { verse: '19.139.11-12', lasts: 16, cues: [
    ['flight shell', 0, 0, { up: 0 }], ['self', 0.6, 0, { pose: 'sits' }], goes(0.4, 1, { dx: 44, y: -150 }), ['sky', 0.4, 3.4, 'void'], ['world', 0.4, 3, { night: 0.7 }], ['lume', 1, 2.6, { show: 0.12, size: 0.5 }], ['self', 2, 2, { show: 0.14 }], ['sea-1 sea-2 isle', 0.8, 2.8, { show: 0.06 }], ['sea-1 sea-2 isle', 6.9, 2, { show: 1 }], ['self', 3.4, 0, { pose: 'slumps' }],
    ['lume', 6.6, 1.4, { show: 1, size: 1.3 }, 'out'], ['lume/halo', 7, 3, { size: 4.2 }, 'out'], ['self', 6.8, 1.2, { show: 1 }], ['sky', 7, 3.4, 'lights'], ['world', 6.8, 2.4, { night: 0 }], ['self', 8.4, 0, { pose: 'sits' }], ['self', 11, 0, { pose: 'raises' }], goes(10.6, 1.4, { y: -214, size: 1 }), ['lume/halo', 12, 2.4, { size: 1 }],
  ] },
  // «For you created my inmost being; you knit me together in my mother’s womb.»
  { verse: '19.139.13', lasts: 9.4, cues: [
    ['self', 0, 1.2, { show: 0 }], ['isle', 0, 1.2, { show: 0 }], ['sea-1 sea-2', 0.2, 1.6, { show: 0 }], ['coast downs turf', 0, 0, { up: 1, show: 0 }], ['coast downs turf', 0.4, 1.8, { show: 1 }], ['sky', 0, 2.4, 'evening'], ['mother', 0.4, 0, { up: 1 }], ['mother', 0.8, 1.2, { show: 1 }], goes(0.4, 2, { dx: 0, y: -262, size: 0.9 }), ['isle sea-1 sea-2', 2, 0, { up: 0 }], ['threads womb', 2, 0, { up: 1 }], ...TH.flatMap((name, i) => [[name, 2.2 + i * 0.3, 0.2, { show: 1 }], [name, 2.2 + i * 0.3, 1.4, { size: 1 }, 'out']]), ['womb', 3.8, 1.2, { show: 1 }], ['womb', 3.8, 2, { size: 0.46 }, 'out'],
  ] },
  // «I praise you because I am fearfully and wonderfully made; your works are wonderful, I know that full well.»
  { verse: '19.139.14', lasts: 14, cues: [
    ['mother threads womb', 0, 1, { show: 0 }], ['self', 0.2, 0, { pose: 'raises', y: 0, dx: 0 }], ['self', 0.4, 1, { show: 1 }], ['sky', 0, 2.6, 'morning'], goes(0.2, 2, { dx: 62, y: -232, size: 0.9 }), ['mother threads womb', 1.2, 0, { up: 0 }], [BEDS.join(' '), 0, 0, { up: 1 }], ...BEDS.map((name, i) => [name, 1 + i * 0.4, 0.9, { size: 1 }, 'pop']), ['tree', 0, 0, { up: 1 }], ['tree', 1.6, 2, { show: 1 }], [FLUTTERS.join(' '), 2, 0, { up: 1 }], [FLUTTERS.join(' '), 2.4, 0.8, { show: 1 }, 'smooth', 0.5], ['perch', 3, 0, { up: 1 }], ['perch', 3.2, 2.2, { dx: 40, y: -142 }, 'out'], ['deer', 4, 0, { up: 1 }], ['deer', 4.4, 3, { dx: 84 }, 'out'], ['self', 7.6, 0, { pose: 'dances' }], ['perch', 7.4, 1.6, { dx: 110, y: -230 }, 'out'], ['air', 6, 3, { petals: 0.5 }],
  ] },
  // «My frame was not hidden from you when I was made in the secret place, when I was woven together in the depths of the earth.»
  { verse: '19.139.15', lasts: 12.4, cues: [
    ['air', 0, 1, { petals: 0 }], [`${FLUTTERS.join(' ')} perch`, 0, 0.8, { show: 0 }], ['soil', 0, 0, { up: 1 }], ['soil', 0.1, 0.5, { show: 1 }], ['sky', 0.2, 2.6, 'deep'], goes(0.2, 2.8, { dx: 0, y: -286, size: 0.9 }), ['self', 2.4, 0, { up: 0 }], [`coast downs turf tree deer ${BEDS.join(' ')} ${FLUTTERS.join(' ')} perch`, 2.9, 0, { up: 0 }], ['threads womb', 2.4, 0, { up: 1, show: 1 }], ['threads', 2.4, 0, { y: -58, size: 1.06 }], ['womb', 2.4, 0, { y: -132, size: 0.5, show: 0 }], ...TH.flatMap((name, i) => [[name, 0, 0, { size: 0.02, show: 0 }], [name, 2.6 + i * 0.36, 0.2, { show: 1 }], [name, 2.6 + i * 0.36, 1.6, { size: 1 }, 'out']]), ['womb', 4, 1.4, { show: 1 }], ['womb', 4, 3, { size: 1.06 }, 'out'], ['womb/weave', 5, 3, { show: 1 }],
  ] },
  // «Your eyes saw my unformed body; all the days ordained for me were written in your book before one of them came to be.»
  { verse: '19.139.16', lasts: 13, cues: [
    ['threads', 0, 1, { show: 0 }], ['womb/weave', 0, 2, { show: 0.35 }], ['womb', 0.2, 2, { y: -262, size: 0.56 }], goes(0.2, 2, { dx: 96, y: -330, size: 0.8 }), ['threads', 1.2, 0, { up: 0 }], ['codex', 1.4, 0, { up: 1 }], ['codex', 1.6, 0.8, { show: 1 }], ['codex/sheet', 2.2, 2.2, { wide: 1 }], ['codex/l codex/r', 2.2, 2.2, { x: 0 }], ...DAYS.flatMap((name, i) => [[name, 4.6 + i * 0.24, 0.2, { show: 1 }], [name, 4.6 + i * 0.24, 0.5, { size: 1 }, 'pop']]),
  ] },
  // «How precious to me are your thoughts, God! How vast is the sum of them! Were I to count them, they would outnumber the grains of sand—when I awake, I am still with you.»
  { verse: '19.139.17-18', lasts: 19.4, cues: [
    ['codex womb', 0, 1, { show: 0 }], ['sea-1 sea-2 isle', 0, 0, { up: 1, show: 1 }], ['isle', 0, 0, { size: 1.3, y: 14 }], ['self', 0, 0, { up: 1, pose: 'sits', show: 1, dx: -16, y: -34 }], ['sky', 0.4, 2, 'starry'], goes(0.2, 2.4, { dx: 60, y: -164, size: 0.9 }), ['codex womb', 1.2, 0, { up: 0 }], ['soil', 2.5, 0, { up: 0 }], [`${GRITS.join(' ')} ${STARS.join(' ')}`, 3, 0, { up: 1 }], ['self', 3, 0, { pose: 'lifts' }], ['milky', 5, 0, { up: 1 }], ['milky', 6, 4, { show: 0.9 }], ['self', 11, 0, { pose: 'sleeps' }], goes(11, 1.4, { dx: 60, y: -110, size: 0.8 }), ['sky', 12.4, 4.4, 'dawn'], ['milky', 12.4, 3, { show: 0 }], ['self', 15.2, 0, { pose: 'sits' }], goes(15, 1, { dx: 50, y: -150, size: 1 }),
  ] },
  // «If only you, God, would slay the wicked! Away from me, you who are bloodthirsty! They speak of you with evil intent; your adversaries misuse your name.»
  { verse: '19.139.19-20', lasts: 18, cues: [
    ['milky', 0, 0, { up: 0 }], [`${GRITS.join(' ')} ${STARS.join(' ')}`, 0, 0, { up: 0 }], ['sea-1 sea-2 isle', 0, 1.6, { show: 0 }], ['coast downs turf', 0, 0, { up: 1, show: 0 }], ['coast downs turf', 0.2, 1.6, { show: 1 }], ['self', 0.4, 1.6, { y: 0, dx: -6 }], ['self', 0.2, 0, { pose: 'walks' }], ['sky', 0.2, 3, 'storm'], ['world', 0.4, 2, { night: 0.3 }], ['sea-1 sea-2 isle', 1.8, 0, { up: 0 }], goes(0.4, 2, { dx: 46, y: -168, size: 0.8 }), ['self', 2.7, 0, { pose: 'looks' }], [`${HORDES.join(' ')} realm`, 0, 0, { up: 1 }], ['realm', 1.6, 2, { show: 0.9 }], ['horde-1', 1, 9, { dx: -40 }, 'even'], ['horde-2', 1, 9, { dx: 260 }, 'even'], ['self', 5.4, 0, { pose: 'guards' }], [FUMES.join(' '), 7, 0, { up: 1 }], ['horde-1', 10, 8, { dx: -300 }, 'even'], ['horde-2', 10, 8, { dx: 0 }, 'even'], [HORDES.join(' '), 13, 4, { show: 0 }], ['realm', 13, 3.4, { show: 0 }], ['self', 11.6, 0, { pose: 'looks' }],
  ] },
  // «Do I not hate those who hate you, Lord, and abhor those who are in rebellion against you? I have nothing but hatred for them; I count them my enemies.»
  { verse: '19.139.21-22', lasts: 16.4, cues: [
    [`${HORDES.join(' ')} realm`, 0.2, 0, { up: 0 }], ['self', 0.4, 0, { pose: 'grieves' }], ['sky', 0.4, 4, 'red'], ['world', 1, 3, { night: 0 }], ['air', 2, 3, { embers: 0.3 }], goes(1, 2, { dx: 88, y: -120, size: 0.6 }), ['fume-1', 2, 0, { up: 1, show: 0 }], ['self', 8, 0, { pose: 'slumps' }], goes(11.6, 2, { dx: 52, y: -124, size: 0.8 }), ['air', 11, 3, { embers: 0 }], ['sky', 11, 5, 'deep'],
  ] },
  // «Search me, God, and know my heart; test me and know my anxious thoughts. See if there is any offensive way in me, and lead me in the way everlasting.»
  { verse: '19.139.23-24', lasts: 19, cues: [
    ['self', 0.3, 0, { pose: 'kneels' }], ['heart', 1, 0, { up: 1, size: 0.1 }], goes(0.8, 2, { dx: 10, y: -66, size: 0.6 }), ['lume', 2.4, 0.6, { show: 0 }], ['heart', 2.3, 1.4, { show: 1, size: 1.5 }, 'out'], ['world', 2.6, 3, { night: 0 }], ['sky', 2.6, 4.4, 'dawn'], ['evermore', 7.6, 0, { up: 1 }], ['evermore', 8, 2, { show: 1 }], ['self', 8.6, 0, { pose: 'looks' }], ['lume', 8, 0.1, { dx: 10, y: -66 }], ['lume', 8.2, 0.8, { show: 1 }], ['heart', 8.4, 1.2, { show: 0 }], ['sky', 10, 5, 'sunrise'], ['air', 11, 3, { birds: 0.4 }], ['world', 9.6, 5, { zoom: 1 }],
  ] },
];

// ── What goes on all the time ──

const between = (list, u, k) => { const at = Math.min(Math.max(u, 0), 0.9999) * (list.length - 1); const i = Math.floor(at); return list[i][k] + (list[i + 1][k] - list[i][k]) * (at - i); };

export function moves({ time, beat, since, of, during }) {
  const { far, fast } = journey(LEGS, during);
  const { far: high } = journey(UP, during);
  rolls(of, { coast: 900, downs: 1000, turf: 800, way: 800, 'sea-1': 700, 'sea-2': 800 }, far);
  const [self, lume] = [of('self'), of('lume')]; const breath = 1 + 0.05 * swing(time, 2.2);
  of('friend').dx += AT[WAYS] + 46 - far; if (beat === WINGS || beat === DARK || beat === WOVEN) of('isle').dx += AT[WINGS] - far; of('realm').dx += 0;
  if (fast > 20 && (beat === WAYS || beat === FOES)) self.y -= 3.4 * Math.abs(swing(time, 5)); if (beat === WHERE && since > 0.3 && since < 7.6 && !(since > 4.5 && since < 5.1)) self.y -= 7 * Math.abs(swing(time, 8));
  // The light is never quite still.
  lume.y += 5 * swing(time, 1.5); lume.dx += 3 * swing(time, 0.9, 1); of('lume/rays').turn = time * 16; of('lume/core').size = breath; of('lume/halo').size *= breath;
  Object.assign(of('heart'), { dx: self.dx + (beat === SEARCH ? 8 : 0), y: self.y - (beat === SEARCH ? 64 : 58) }); of('heart').size *= breath;
  // What he thinks goes a long way up, and is known there.
  THOUGHTS.forEach((name, i) => { const u = Math.min(Math.max((since - 4.8 - i * 0.7) / 1.8, 0), 1); Object.assign(of(name), { dx: self.dx + 4 + (80 - self.dx) * u + 16 * Math.sin(u * 5 + i), y: -124 - 226 * u, size: 0.34 + 0.1 * u, show: beat === SITS && u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 0.5 : 0 }); });
  of('shell/glow').size = breath;
  // Up to where the stars are, and down under the ground.
  for (const name of ['coast', 'downs', 'turf', 'soil', 'sea-1', 'sea-2', 'isle', 'tree', 'deer', ...BEDS, ...MISTS]) of(name).y += high; for (const name of ['rear', 'bed']) of(name).y += 740 + high; if (beat === DEPTHS) { self.y += high; for (const name of [...FLUTTERS, 'perch']) of(name).y += high; } if (beat === SAND) { self.y += high; }
  // The wings of the dawn.
  const flap = swing(time, 4.6); Object.assign(of('flight'), { dx: self.dx, y: self.y - 82, turn: self.turn }); of('flight/l').turn = -8 - 20 * flap; of('flight/r').turn = 8 + 20 * flap; if (beat === WINGS && since > 2.4 && since < 11) { self.y += 7 * flap; of('flight').y += 7 * flap; of('shell').y += 7 * flap; }
  of('sea-1').dx += 8 * swing(time, 0.5); of('sea-2').y += 3 * swing(time, 1.1); of('sea-2').dx += 10 * swing(time, 0.6, 1);
  // Threads from every side, and the one who is woven.
  TH.forEach((name, i) => { of(name).turn = 4 * swing(time, 1.3, i); }); of('womb/babe').turn = 3 * swing(time, 0.9); of('womb/babe').size = 1 + 0.02 * swing(time, 2.4); of('womb/halo').size = breath; of('womb').y += 4 * swing(time, 1.2);
  of('codex').y += 3 * swing(time, 1); DAYS.forEach((name, i) => { of(name).turn = 5 * swing(time, 1.1, i * 0.7); });
  BEDS.forEach((name, i) => { of(name).turn += 1.6 * swing(time, 1.5, i); }); FLUTTERS.forEach((name, i) => { const a = time * [0.9, -0.7, 0.6, -1][i] + i * 1.7; Object.assign(of(name), { dx: (70 + i * 14) * Math.cos(a), y: of(name).y - 150 - i * 22 + 34 * Math.sin(a * 1.7), turn: 14 * Math.cos(a) }); const beats_ = 0.35 + 0.65 * Math.abs(swing(time, 9, i)); of(`${name}/l`).wide = beats_; of(`${name}/r`).wide = beats_; });
  of('perch').y += beat === THANKS && since > 5.4 && since < 7.4 ? 2 * swing(time, 6) : 6 * swing(time, 7); of('tree/crown').turn = 1.2 * swing(time, 1.1); if (beat === THANKS && since > 7.6) self.y -= 9 * Math.abs(swing(time, 4.4));
  // Sand runs through his hands, and there are more stars than that.
  GRITS.forEach((name, i) => { const u = ((since - 3.2) * 0.8 + i / 3) % 1; const on = beat === SAND && since > 3.2 && since < 11; Object.assign(of(name), { dx: self.dx + [30, 33, 28][i], y: -140 + 96 * u * u, show: on ? Math.sin(Math.PI * u) : 0, tall: 0.6 + 0.8 * u }); });
  STARS.forEach((name, i) => { const u = ((since - 4) * 0.2 + i / STARS.length) % 1; const on = beat === SAND && since > 4 + i * 0.3 && since < 12.4; Object.assign(of(name), { dx: self.dx + 30 + (((i * 73) % 230) - 130) * u, y: -60 - 330 * u, size: 0.16 + 0.24 * u, show: on ? Math.sin(Math.PI * u) : 0 }); });
  HORDES.forEach((name, i) => { of(name).y -= 2 * Math.abs(swing(time, 4, i)); });
  // The smoke of what they say, and the one that comes out of himself.
  FUMES.forEach((name, i) => { if (beat === FOES) { const u = ((since - 7) * 0.16 + i * 0.25) % 1; Object.assign(of(name), { dx: [60, -30, 110, 10][i] + 24 * swing(time, 0.7, i), y: -130 - 190 * u, z: 0.8, size: 0.3 + 0.9 * u, show: since > 7 + i * 0.8 ? Math.sin(Math.PI * u) * Math.min(1, Math.max(0, (17 - since) / 3)) * 0.9 : 0 }); } else if (!i && (beat === HATE || beat === SEARCH)) { const u = beat === HATE ? Math.min(1, Math.max(0, (since - 2.4) / 7)) : 1; const out = beat === SEARCH ? Math.min(1, Math.max(0, (since - 3.4) / 3)) : 0; Object.assign(of(name), { dx: self.dx + 4 + 6 * swing(time, 0.9), y: -60 - 150 * u, z: 0.19, size: 0.1 + 1.1 * u + 0.5 * out, turn: 6 * swing(time, 0.7), show: Math.min(1, u * 4) * (1 - out) }); } else of(name).show = 0; });
  // The everlasting way, and the light goes before him.
  if (beat === SEARCH && since > 9) {
    const on = Math.min(1, Math.max(0, (since - 9.6) / 1.8)); const from = on * on * (3 - 2 * on); const k = 0.78 * Math.min(1, Math.max(0, (since - 10.4) / 11)); const a = Math.min(1, 0.16 + 0.84 * Math.min(1, Math.max(0, (since - 9) / 11)));
    const along = (u, n) => between(LANE, u, n); const toward = (is, to) => is + (to - is) * from;
    Object.assign(self, { dx: toward(self.dx, -40 + along(k, 0) * 1.2), y: toward(self.y, 34 + along(k, 1) * 1.2), z: toward(self.z, 0.33), size: toward(self.size, along(k, 2)) }); self.y -= on > 0.2 && k < 0.78 ? 3 * self.size * Math.abs(swing(time, 5)) : 0;
    Object.assign(lume, { dx: toward(lume.dx, -40 + along(a, 0) * 1.2), y: toward(lume.y, 34 + (along(a, 1) - 84 * along(a, 2)) * 1.2), z: toward(lume.z, 0.33), size: toward(lume.size, 0.3 + 0.5 * along(a, 2)) });
  }
}
