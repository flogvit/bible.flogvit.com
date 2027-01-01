// Psalm 91 (docs/claude/vandring.md). A girl walks alone in the evening, and two wings of light fold round her. They are there in all that
// comes: the night, the arrow, the mist, the storm. At the end she is old, and the wings are in the sky over those who are hers.
import { each, holds, journey, rolls, row, swing } from '../walk-kit.js';

const [SHELTER, KEEP, SNARE, FEATHERS, ARROW, MIST, FIELD, TENT, ROAD, LION, LIFTED, CALLS, OLD] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const clears = true;
export const beside = { psalm: 91, verse: '19.91.1', sky: 'dusk', land: 'galilee' };

const LEGS = [[SHELTER, 0.6, 5, 380], [SNARE, 0, 2.6, 430], [FIELD, 0, 2.6, 640], [TENT, 0, 2.6, 620], [ROAD, 0.4, 11, 1250], [LION, 0.3, 3.4, 420], [OLD, 0, 3, 660]];
/** She is carried up, and set down again. */
const UP = [[LIFTED, 1.6, 4, 190], [OLD, 0, 2.6, -190]];
const LANDS = { 'hills-1': 900, 'hills-2': 1000, lea: 800, way: 800 };
const STANDS = { snare: 860, tent: 2090, lamp: 2084, stone: 2960, lion: 3836, 'lion-2': 3836, worm: 3650 };
const WATCH = [2330, 2510, 2680, 2850, 3120, 3250];
const [CORN, MURKS, EYES, PLUMES, GUARDS, REALMS, GUSTS, SPARKS] = [row('corn', 18), row('murk', 2), row('eyes', 5), row('plume', 7), row('guard', 6), row('realm', 2), row('gust', 2), row('spark', 6)];
const SPOT = CORN.map((_, i) => [(i % 2 ? 1 : -1) * (74 + Math.floor(i / 2) * 42 + (i % 3) * 9), 0.2 + ((i * 7) % 5) * 0.09]);
const DRESS = 'rose/linen';

export const cast = {
  'hills-1': { is: 'psalm-121/hills-1', behind: true, over: -2, sharp: 0.32, travels: 940 }, 'hills-2': { is: 'psalm-121/hills-2', behind: true, over: -1, sharp: 0.4, travels: 1000 }, lea: { is: 'psalm-121/lea', behind: true, sharp: 0.46, travels: 800 }, way: { is: 'psalm-121/way', behind: true, over: 1, sharp: 0.6, travels: 800 },
  wings: { over: 2, lit: true, sharp: 1.1 }, girl: { is: { walks: `girl.walk:${DRESS}`, stands: `girl.stand:${DRESS}`, sits: `girl.sit:${DRESS}`, raises: `girl.raise:${DRESS}`, looks: `girl.back:${DRESS}`, reaches: `girl.reach:${DRESS}`, carried: `girl.sitraise:${DRESS}` }, over: 8, shadow: 26, sharp: 1.2 }, keep: { over: 1, lit: true, sharp: 0.9 },
  snare: { over: 6, shadow: 40 }, perch: { over: 9, sharp: 1.2 }, flyer: { is: 'day-5/bird-3', over: 12 }, help: { is: 'psalm-8/spark-1', over: 11, lit: true }, ...each(PLUMES, (i) => (i ? { like: 'plume-1', over: 10, lit: true } : { over: 10, lit: true })), targe: { over: 11, lit: true, sharp: 1.1 }, 'arrow-1': { over: 12 }, 'arrow-2': { like: 'arrow-1', over: 12 }, hit: { is: 'psalm-130/call-1', over: 13, lit: true }, 'hit-2': { like: 'hit', over: 13, lit: true }, ...each(EYES, (i) => (i ? { like: 'eyes-1', over: 1, lit: true } : { over: 1, lit: true })),
  ...each(MURKS, (i) => (i ? { like: 'murk-1', over: 10 } : { over: 10, sharp: 0.5 })), ...each(CORN, (i) => (i ? { like: 'corn-1', over: 5 } : { over: 5 })), ear: { over: 9 }, ...each(GUSTS, (i) => (i ? { like: 'gust-1', over: 13, lit: true } : { is: 'pentecost/gust-1', over: 13, lit: true })), ...each(REALMS, (i) => ({ is: `psalm-46/realm-${i + 1}`, behind: true, over: 2, lit: true })),
  tent: { is: 'abraham-covenant/tent', over: 3, shadow: 110 }, lamp: { is: 'psalm-8/spark-1', over: 9, lit: true }, ...each(GUARDS, (i) => ({ is: ['angel.stand', 'angel.reach', 'angel.fold', 'angel.stand', 'angel.raise', 'angel.stand'][i], limbs: false, over: 4, lit: true })), stone: { is: 'psalm-19/slab', over: 6, sharp: 0.8 }, 'bearer-1': { is: 'angel.reach', over: 7, lit: true }, 'bearer-2': { like: 'bearer-1', limbs: true, over: 7, lit: true },
  lion: { is: 'day-6/lion', over: 6, shadow: 50 }, 'lion-2': { is: 'day-7/lion', over: 6 }, worm: { over: 10 }, beam: { is: 'psalm-130/beam', over: 1, lit: true, sharp: 0.5 }, ...each(SPARKS, () => ({ like: 'help', over: 12, lit: true })), crown: { is: 'psalm-8/crown', over: 12, lit: true }, cloud: { is: 'psalm-121/cloud', over: 5, lit: true },
  old: { is: `oldwoman.sit:${DRESS}`, over: 8, shadow: 34 }, house: { like: 'tent', over: 3 }, 'kin-1': { is: 'child.childup', over: 9, shadow: 18 }, 'kin-2': { is: 'girl2.child', over: 9, shadow: 18 }, 'kin-3': { is: 'woman2.stand', over: 6, shadow: 26 }, sky2: { like: 'wings', limbs: true, behind: true, over: -190, lit: true },
};

export const first = {
  'hills-1': { z: 2.1 }, 'hills-2': { z: 1 }, lea: { z: 0.3 }, way: { y: 6, z: 0.14 }, wings: { dx: -6, y: 4, z: 0.3, size: 0.66, show: 0 }, 'wings/l': { turn: 74 }, 'wings/r': { turn: -74 }, girl: { dx: -14, z: 0.2, pose: 'walks', size: 0.84 }, keep: { dx: -8, y: -4, z: 0.46, size: 1.16, show: 0 }, ...each(['keep/l', 'keep/r', 'keep/m', 'keep/wall'], () => ({ tall: 0.02 })),
  snare: { y: 4, z: 0.17 }, perch: { z: 0.18, size: 0.62 }, flyer: { z: 0.18, size: 0.3, show: 0 }, help: { z: 0.15, size: 0.8, show: 0 }, ...each(PLUMES, () => ({ z: 0.15, show: 0 })), targe: { dx: 74, y: -74, z: 0.14, size: 0.1, show: 0 }, 'arrow-1': { dx: 420, y: -150, z: 0.14, face: -1, turn: 8, show: 0 }, 'arrow-2': { dx: -420, y: -190, z: 0.14, turn: 14, show: 0 }, hit: { dx: 84, y: -76, z: 0.13, size: 0.3, show: 0 }, 'hit-2': { dx: -84, y: -120, z: 0.13, size: 0.3, show: 0 },
  ...each(EYES, (i) => ({ x: [0, 0, 0, 0, -130][i], dx: [-166, 168, -150, 152, -120][i], y: [-64, -96, -196, -214, -130][i], z: 0.44, size: [1, 0.86, 0.7, 0.74, 0.9][i], tall: 0.02, show: 0 })), ...each(MURKS, (i) => ({ dx: i ? 480 : -480, y: -20, z: 0.15, size: 1.1, show: 0 })), ...each(CORN, (i) => ({ z: SPOT[i][1], size: 1.16 })), ear: { z: 0.17, size: 1.14 }, ...each(GUSTS, (i) => ({ dx: -420, y: [-170, -90][i], z: 0.14, show: 0 })), ...each(REALMS, (i) => ({ x: [-40, 60][i], dx: [-96, 110][i], y: 0, z: 1.3, size: 0.8, show: 0 })),
  tent: { z: 0.34, size: 1.7 }, lamp: { y: -40, z: 0.3, size: 1.2, show: 0 }, ...each(GUARDS, (i) => ({ z: i % 2 ? 0.44 : 0.36, size: 0.94, show: 0.95 })), stone: { y: -42, z: 0.18, size: 0.5 }, 'bearer-1': { z: 0.22, show: 0 }, 'bearer-2': { z: 0.22, face: -1, show: 0 }, lion: { z: 0.28, size: 0.94, face: -1 }, 'lion-2': { y: 4, z: 0.28, size: 1, face: -1, show: 0 }, worm: { y: 26, z: 0.1, size: 0.8 },
  beam: { dx: -14, z: 0.28, show: 0 }, ...each(SPARKS, () => ({ z: 0.16, size: 0.5, show: 0 })), crown: { z: 0.18, size: 0.7, show: 0 }, 'crown/shine': { show: 0.6 }, cloud: { z: 0.22, size: 0.1, show: 0 }, old: { dx: -20, z: 0.2 }, house: { z: 0.5, size: 1.7 }, 'kin-1': { z: 0.16, show: 0 }, 'kin-2': { z: 0.17, face: -1, show: 0 }, 'kin-3': { z: 0.3, face: -1, show: 0 }, sky2: { y: -60, z: 1.9, size: 2.4, show: 0 }, 'sky2/l': { turn: 34 }, 'sky2/r': { turn: -34 },
  world: { far: 0, up: 100, zoom: 1.16 }, sky: { is: 'dusk' },
};

const folds = (at, over) => [['wings/l wings/r', at, over, { turn: 0 }], ['wings', at, over, { size: 0.96 }]];

export const beats = [
  // «Whoever dwells in the shelter of the Most High will rest in the shadow of the Almighty.»
  { verse: '19.91.1', lasts: 11, cues: [
    ['hills-1 hills-2 lea way', 0, 0.5, { up: 1 }], ['girl', 0, 0, { up: 1 }], ['sky', 1, 4, 'evening'], ['wings', 3, 0, { up: 1 }], ['wings', 3.4, 2, { show: 1 }], ...folds(5.4, 2.6), ['girl', 6.6, 0, { pose: 'sits' }], ['sky', 7, 3.4, 'starry'],
  ] },
  // «I will say of the Lord, “He is my refuge and my fortress, my God, in whom I trust.”»
  { verse: '19.91.2', lasts: 10.6, cues: [
    ['keep', 0, 0, { up: 1 }], ['wings', 0.6, 2, { show: 0.25 }], ['keep', 0.8, 1, { show: 1 }], ['keep/wall', 1, 1.6, { tall: 1 }, 'out'], ['keep/l', 1.6, 1.6, { tall: 1 }, 'out'], ['keep/r', 2.2, 1.6, { tall: 1 }, 'out'], ['keep/m', 2.8, 1.8, { tall: 1 }, 'out'], ['girl', 2, 0, { pose: 'stands' }], ['girl', 5, 0, { pose: 'raises' }], ['keep wings', 8.6, 1.8, { show: 0 }], ['sky', 7.6, 3, 'dawn'],
  ] },
  // «Surely he will save you from the fowler's snare and from the deadly pestilence.»
  { verse: '19.91.3', lasts: 11.6, cues: [
    ['keep wings', 0, 0, { up: 0 }], ['girl', 0, 0, { pose: 'walks' }], ['girl', 0, 2, { dx: -56 }], ['snare perch flyer help', 0, 0, { up: 1 }], ['sky', 0.4, 3, 'morning'], ['girl', 2.7, 0, { pose: 'reaches' }], ['help', 2.8, 0.8, { show: 1 }], ['snare/net', 4.2, 1.1, { turn: 58 }], ['perch', 5.4, 0.2, { show: 0 }], ['flyer', 5.4, 0.2, { show: 1 }], ['girl', 6.4, 0, { pose: 'raises' }], ['flyer', 9.4, 0.2, { show: 0 }], ['perch', 9.4, 0.2, { show: 1 }], ['help', 6, 1, { show: 0 }], ['help', 7.1, 0, { up: 0 }],
  ] },
  // «He will cover you with his feathers, and under his wings you will find refuge; his faithfulness will be your shield and rampart.»
  { verse: '19.91.4', lasts: 13, cues: [
    ['snare', 0.4, 1, { show: 0 }], ['snare', 1.5, 0, { up: 0 }], ['flyer', 0, 0, { up: 0 }], ['wings', 0, 0, { up: 1, size: 0.66 }], ['wings/l', 0, 0, { turn: 74 }], ['wings/r', 0, 0, { turn: -74 }], ['wings', 0.4, 1.6, { show: 1 }], ...folds(1.8, 2.6), ['girl', 0.4, 2, { dx: -14 }], ['girl', 2.8, 0, { pose: 'sits' }], [PLUMES.join(' '), 2, 0, { up: 1 }], ['sky', 1, 4, 'gold'], ['targe', 6.6, 0, { up: 1 }], ['targe', 6.8, 0.3, { show: 1 }], ['targe', 6.8, 0.9, { size: 0.84 }, 'pop'],
  ] },
  // «You will not fear the terror of night, nor the arrow that flies by day,»
  { verse: '19.91.5', lasts: 11, cues: [
    ['sky', 0, 1.8, 'deep'], ['world', 0.4, 1.6, { night: 0.2 }], [PLUMES.join(' '), 1, 0, { up: 0 }], ['targe', 0.2, 1, { show: 0.5 }], ['wings', 0, 1.4, { size: 0.82 }], ['wings', 4.6, 1.4, { size: 0.96 }], [EYES.join(' '), 0.4, 0, { up: 1, show: 1 }], [EYES.join(' '), 1.2, 0.4, { tall: 1 }, 'pop', 0.34], [EYES.join(' '), 4, 0.3, { tall: 0.02 }, 'smooth', 0.1], [EYES.join(' '), 4.8, 0, { up: 0 }], ['sky', 4.6, 1.8, 'noon'], ['world', 4.6, 1.4, { night: 0 }], ['targe', 5, 0.8, { show: 1 }],
    ['arrow-1 arrow-2 hit hit-2', 5, 0, { up: 1 }], ['arrow-1', 6.2, 0.1, { show: 1 }], ['arrow-1', 6.2, 0.7, { dx: 112, y: -78 }, 'even'], ['arrow-1', 6.9, 0.9, { dx: 168, y: 6, turn: 130 }, 'fall'], ['hit', 6.9, 0, { show: 0.95 }], ['hit', 6.91, 1, { size: 1.5, show: 0 }, 'out'], ['arrow-2', 8, 0.1, { show: 1 }], ['arrow-2', 8, 0.7, { dx: -104, y: -126 }, 'even'], ['arrow-2', 8.7, 0.9, { dx: -150, y: 8, turn: 120 }, 'fall'], ['hit-2', 8.7, 0, { show: 0.95 }], ['hit-2', 8.71, 1, { size: 1.5, show: 0 }, 'out'],
  ] },
  // «nor the pestilence that stalks in the darkness, nor the plague that destroys at midday.»
  { verse: '19.91.6', lasts: 11.4, cues: [
    ['arrow-1 arrow-2', 0, 0.6, { show: 0 }], ['arrow-1 arrow-2 hit hit-2', 0.7, 0, { up: 0 }], ['targe', 0, 1, { show: 0 }], ['targe', 1.1, 0, { up: 0 }], ['sky', 0, 1.8, 'silent'], ['world', 0, 1.6, { night: 0.16 }], [MURKS.join(' '), 0, 0, { up: 1 }], [MURKS.join(' '), 0.6, 1, { show: 1 }], ['murk-1', 0.8, 4, { dx: -282 }], ['murk-2', 1.2, 4, { dx: 282 }], ['sky', 5.4, 1.8, 'noon'], ['world', 5.4, 1.4, { night: 0 }], ['murk-1', 6, 1.6, { dx: -270 }], ['murk-2', 6, 1.6, { dx: 270 }], ['murk-1', 8, 2.6, { dx: -420 }], ['murk-2', 8, 2.6, { dx: 420 }], [MURKS.join(' '), 8.4, 2, { show: 0 }],
  ] },
  // «A thousand may fall at your side, ten thousand at your right hand, but it will not come near you. You will only observe with your eyes and see the punishment of the wicked.»
  { verse: '19.91.7-8', lasts: 17.6, cues: [
    [MURKS.join(' '), 0, 0, { up: 0 }], ['wings', 0, 1.6, { show: 0 }], ['wings', 1.7, 0, { up: 0 }], ['girl', 0.1, 0, { pose: 'walks' }], ['girl', 2.7, 0, { pose: 'stands' }], [`${CORN.join(' ')} ear ${GUSTS.join(' ')}`, 0, 0, { up: 1 }], ['sky', 0.4, 2.6, 'gold'], ['sky', 3, 2.4, 'storm'], ...CORN.map((name, i) => [name, 4 + (8 - Math.floor(i / 2)) * 0.44, 1, { turn: i % 2 ? 84 : -84 }, 'fall']), ['girl', 8.6, 0, { pose: 'looks' }], [REALMS.join(' '), 7.4, 0, { up: 1 }], [REALMS.join(' '), 7.6, 1.2, { show: 0.9 }], ['realm-1', 10, 4, { tall: 0.04 }], ['realm-2', 10.8, 4, { tall: 0.04 }], [REALMS.join(' '), 13.6, 1.4, { show: 0 }], ['sky', 11, 4, 'dusk'],
  ] },
  // «If you say, “The Lord is my refuge,” and you make the Most High your dwelling, no harm will overtake you, no disaster will come near your tent.»
  { verse: '19.91.9-10', lasts: 16, cues: [
    [REALMS.join(' '), 0, 0, { up: 0 }], ['girl', 0.1, 0, { pose: 'walks' }], ['tent lamp', 0, 0, { up: 1 }], [`${CORN.join(' ')} ear ${GUSTS.join(' ')}`, 2.7, 0, { up: 0 }], ['sky', 0.4, 3, 'evening'], ['girl', 2.8, 0, { pose: 'sits' }], ['lamp', 2.8, 0.8, { show: 1 }], ['wings', 2, 0, { up: 1, size: 1.3, y: 6, z: 0.36 }], ['wings/l', 2, 0, { turn: 60 }], ['wings/r', 2, 0, { turn: -60 }], ['wings', 3, 1.6, { show: 0.9 }], ['wings/l', 4, 2.4, { turn: -4 }], ['wings/r', 4, 2.4, { turn: 4 }],
    ['sky', 6, 2, 'storm'], ['air', 6.4, 1.4, { rain: 0.9 }], ['world', 6, 2, { night: 0.24 }], [MURKS.join(' '), 6, 0, { up: 1 }], ['murk-1', 6, 0, { dx: -460 }], ['murk-2', 6, 0, { dx: 460 }], [MURKS.join(' '), 6.4, 1, { show: 0.8 }], ['murk-1', 6.4, 4, { dx: -290 }], ['murk-2', 6.8, 4, { dx: 290 }], ['lamp', 8, 2, { size: 1.6 }], ['air', 12.6, 2, { rain: 0 }], [MURKS.join(' '), 12.4, 2, { show: 0 }], ['sky', 12.6, 3, 'dawn'], ['world', 12.6, 2.4, { night: 0 }],
  ] },
  // «For he will command his angels concerning you to guard you in all your ways; they will lift you up in their hands, so that you will not strike your foot against a stone.»
  { verse: '19.91.11-12', lasts: 15, cues: [
    [MURKS.join(' '), 0, 0, { up: 0 }], [GUARDS.join(' '), 0, 0, { up: 1 }], ['stone bearer-1 bearer-2', 0, 0, { up: 1 }], ['wings', 0, 1.4, { show: 0 }], ['wings', 1.5, 0, { up: 0 }], ['lamp', 0, 0.8, { show: 0 }], ['girl', 0.3, 0, { pose: 'walks' }], ['sky', 0.4, 3, 'morning'], ['tent lamp', 4.6, 0, { up: 0 }], ['bearer-1 bearer-2', 5.4, 0.8, { show: 0.95 }], ['girl', 6.4, 0, { pose: 'carried' }], ['girl', 6.2, 1.2, { y: -74 }], ['girl', 9, 1.4, { y: 0 }], ['girl', 10.2, 0, { pose: 'walks' }], ['bearer-1 bearer-2', 10.4, 1, { show: 0 }], ['girl', 11.6, 0, { pose: 'stands' }],
  ] },
  // «You will tread on the lion and the cobra; you will trample the great lion and the serpent.»
  { verse: '19.91.13', lasts: 11.4, cues: [
    [`${GUARDS.join(' ')} stone`, 3.8, 0, { up: 0 }], ['bearer-1 bearer-2', 0, 0, { up: 0 }], ['lion lion-2 worm', 0, 0, { up: 1 }], ['girl', 0.3, 0, { pose: 'walks' }], ['girl', 3.8, 0, { pose: 'stands' }], ['sky', 0.4, 3, 'day'], ['worm', 3.6, 4.6, { dx: -420 }, 'even'], ['lion', 4.8, 0.7, { show: 0 }], ['lion-2', 4.8, 0.7, { show: 1 }], ['girl', 6, 0, { pose: 'reaches' }], ['girl', 5.8, 1, { dx: 12 }],
  ] },
  // «“Because he loves me,” says the Lord, “I will rescue him; I will protect him, for he acknowledges my name.»
  { verse: '19.91.14', lasts: 12, cues: [
    ['worm', 0, 0, { up: 0 }], ['girl', 0.4, 0, { pose: 'stands' }], ['girl', 0, 1.4, { dx: -14 }], ['beam', 0, 0, { up: 1 }], ['beam', 0.3, 1.6, { show: 0.8 }], ['wings', 1, 0, { up: 1, size: 0.7, y: 0, z: 0.3 }], ['wings/l', 1, 0, { turn: 74 }], ['wings/r', 1, 0, { turn: -74 }], ['wings', 1.2, 1.4, { show: 1 }], ['wings', 1.6, 3, { size: 1.1 }], ['wings/l', 2.4, 2.4, { turn: 46 }], ['wings/r', 2.4, 2.4, { turn: -46 }], ['girl', 2, 0, { pose: 'raises' }], ['sky', 1, 4, 'sunrise'], ['beam', 6, 2, { show: 0.3 }], ['world', 1.6, 5, { zoom: 1.04 }],
  ] },
  // «He will call on me, and I will answer him; I will be with him in trouble, I will deliver him and honor him.»
  { verse: '19.91.15', lasts: 12.6, cues: [
    ['lion-2', 0, 0, { up: 0 }], ['lion', 0, 0, { up: 0 }], [SPARKS.join(' '), 0, 0, { up: 1 }], [MURKS.join(' '), 0, 0, { up: 1, size: 1.9, y: 120 }], ['murk-1', 0, 0, { dx: -180 }], ['murk-2', 0, 0, { dx: 180 }], [MURKS.join(' '), 0.4, 2, { show: 1 }], [MURKS.join(' '), 0.6, 3, { y: 40 }], ['sky', 0, 2.4, 'evening'], ['beam', 4.4, 1.4, { show: 1 }], [MURKS.join(' '), 5.6, 2.6, { y: 190 }], [MURKS.join(' '), 6, 2, { show: 0 }], ['sky', 5.6, 3.4, 'sunrise'], ['crown', 7.6, 0, { up: 1 }], ['crown', 7.8, 1.2, { show: 1 }],
  ] },
  // «With long life I will satisfy him and show him my salvation.”»
  { verse: '19.91.16', lasts: 15, cues: [
    [`${MURKS.join(' ')} ${SPARKS.join(' ')}`, 0, 0, { up: 0 }], ['crown', 0.4, 1.4, { show: 0 }], ['beam', 0, 1.6, { show: 0 }], ['wings', 0.6, 2, { show: 0 }], ['girl', 2.6, 0, { pose: 'walks' }], ['sky', 0.4, 3.4, 'gold'], ['house old kin-1 kin-2 kin-3', 0, 0, { up: 1, show: 0 }], ['house', 0.4, 1.4, { show: 1 }], ['girl', 3, 1.4, { show: 0 }], ['old', 3.4, 1.4, { show: 1 }], ['wings crown beam', 2.7, 0, { up: 0 }], ['perch', 3, 0, { up: 1 }], ['kin-1', 5, 0.8, { show: 1 }], ['kin-2', 5.6, 0.8, { show: 1 }], ['kin-3', 6.2, 0.8, { show: 1 }], ['sky2', 5, 0, { up: 1 }], ['sky2', 6, 5, { show: 0.5 }], ['sky', 7, 5, 'dusk'], ['girl', 4.6, 0, { up: 0 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of, during }) {
  const { far, fast } = journey(LEGS, during);
  const { far: high } = journey(UP, during);
  rolls(of, LANDS, far);
  for (const [name, at] of Object.entries(STANDS)) of(name).dx += at - far;
  GUARDS.forEach((name, i) => { of(name).dx += WATCH[i] - far; of(name).y += 3 * swing(time, 1.3, i); });
  // The wings breathe.
  for (const name of ['wings', 'sky2']) { of(`${name}/l`).turn += 2.4 * swing(time, 1.3); of(`${name}/r`).turn -= 2.4 * swing(time, 1.3); of(`${name}/glow`).size = 1 + 0.04 * swing(time, 1.3); of(`${name}/crest`).size = 1 + 0.12 * swing(time, 2.1); }
  const walks = Math.min(1, fast / 70); const on = beat === SHELTER || beat === SNARE || beat === FIELD || beat === TENT || beat === LION || beat === OLD || (beat === ROAD && (since < 6.4 || since > 10.2)) ? walks : 0;
  of('girl').y -= 4 * on * Math.abs(swing(time, 5)); of('girl').turn += 1.2 * on * swing(time, 5);
  // The bird: in the snare, on the wing, and on her shoulder ever after.
  const free = beat > SNARE || (beat === SNARE && since > 9.3);
  if (beat === SNARE && !free) Object.assign(of('perch'), { dx: of('snare').dx, y: -4 - 5 * Math.abs(swing(time, 7)), turn: 5 * swing(time, 9) });
  if (free) { const who = beat === OLD && since > 3.4 ? 'old' : 'girl'; const sits = ['sits', 'carried'].includes(of('girl').pose); Object.assign(of('perch'), { dx: of(who).dx - 21, y: of(who).y - (who === 'old' ? 70 : sits ? 58 : 90), z: 0.21, size: 0.5, show: of('perch').show }); }
  const u = beat === SNARE ? Math.min(Math.max((since - 5.4) / 4, 0), 1) : 1; Object.assign(of('flyer'), { dx: 48 + (-77 - 48) * u + 60 * Math.sin(u * Math.PI), y: -12 - 78 * u - 120 * Math.sin(u * Math.PI), face: u < 0.42 ? 1 : -1 }); const flap = 30 * swing(time, 11); of('flyer/wing-f').turn = flap; of('flyer/wing-b').turn = flap * 0.8; of('perch/wing').turn = beat === SNARE && !free ? 14 * swing(time, 15) : 0; of('perch/head').turn = 6 * swing(time, 1.9);
  if (beat === SNARE) Object.assign(of('help'), { dx: of('snare').dx + 52 - 46 * Math.min(Math.max((since - 4.2) / 1.1, 0), 1) * 0, y: -20 - 60 * Math.min(Math.max((since - 4.2) / 1.1, 0), 1) });
  PLUMES.forEach((name, i) => { const v = (time * 0.17 + i / PLUMES.length) % 1; Object.assign(of(name), { dx: -110 + i * 36 + 22 * swing(time, 1.3, i * 2), y: -270 + 290 * v, turn: 60 * swing(time, 1.1, i * 1.7), size: 0.9, show: beat === FEATHERS && since > 2 ? Math.min(1, v * 6) * Math.min(1, (1 - v) * 4) : 0 }); });
  of('targe').turn = time * 9; of('targe').y += 4 * swing(time, 1.5); EYES.forEach((name, i) => { of(name).dx += 4 * swing(time, 0.8, i); }); MURKS.forEach((name, i) => { of(name).y += 7 * swing(time, 1.1, i * 2); of(name).tall = 1 + 0.06 * swing(time, 1.4, i); });
  // The grain falls to both sides, and one ear stands beside her.
  CORN.forEach((name, i) => { of(name).dx += SPOT[i][0] + 1450 - far; if (Math.abs(of(name).turn) < 60) of(name).turn += (beat === FIELD && since > 3 ? 7 : 3) * swing(time, beat === FIELD && since > 3 ? 3.6 : 1.6, i * 0.5); }); of('ear').dx += 1450 + 34 - far; of('ear').turn = (beat === FIELD && since > 3 && since < 9 ? 9 : 3) * swing(time, 2.6);
  GUSTS.forEach((name, i) => { const v = (time * 0.44 + i * 0.45) % 1; of(name).dx = -330 + v * 680; of(name).show = beat === FIELD && since > 3 && since < 9 ? 0.6 * Math.sin(v * Math.PI) : 0; });
  of('lamp').size *= 1 + 0.06 * swing(time, 5);
  // They carry her over the stone.
  for (const [name, side] of [['bearer-1', -1], ['bearer-2', 1]]) Object.assign(of(name), { dx: of('girl').dx + side * 62, y: of('girl').y * 0.86 - 6 + 2 * swing(time, 2, side) });
  of('worm').wide = 1 + 0.07 * swing(time, 5); of('worm').y += 3 * swing(time, 5); of('lion').y -= beat === LION && since < 4 ? 3 * Math.abs(swing(time, 3)) : 0;
  if (high) { for (const name of ['hills-1', 'hills-2', 'lea', 'way', 'lion-2']) of(name).y += high; if (beat !== OLD) of('wings').y -= 10 + 5 * swing(time, 1.3); }
  if (beat === LIFTED || beat === CALLS) { of('girl').y -= 24 * Math.min(1, high / 190) + 4 * swing(time, 1.3); of('wings').y += 8; }
  if (beat === OLD) { for (const name of ['house', 'old', 'kin-1', 'kin-2', 'kin-3']) of(name).y += high; of('house').dx += -70 + 4400 - far; of('old').dx += 4400 - far; of('kin-1').dx = 44 + 4400 - far; of('kin-2').dx = 92 + 4400 - far; of('kin-3').dx = -96 + 4400 - far; of('kin-1').y -= 9 * Math.abs(swing(time, 4)); }
  SPARKS.forEach((name, i) => { const answers = since > 4.4; const v = (time * 0.5 + i / SPARKS.length) % 1; Object.assign(of(name), { dx: -14 + (answers ? 70 : 30) * Math.sin(i * 2.3) * (answers ? 1 - v : v), y: answers ? -460 + 330 * v : -130 - 250 * v, show: beat === CALLS && since > 0.8 && since < 11 ? Math.sin(v * Math.PI) : 0 }); });
  holds(of, 'girl', 'crown', 0, -112, 0.01);
}
