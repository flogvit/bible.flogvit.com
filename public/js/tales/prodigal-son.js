// The lost son, Luke 15:11–32, as it is told at its stop on the walk (docs/claude/vandring.md):
// half of everything in one sack, and what became of it. He practises three things to say all the
// way home, and gets to say two of them. It ends outside, where the father has gone out to the
// other son too, and there it stays open, as Jesus let it.

import { puff } from '../walk-kit.js';

/** The beats, by what happens in them. */
const [HALF, PARTY, PIGS, WATCH, ROAD, RUN, FEAST, OTHER] = [0, 1, 2, 3, 4, 5, 6, 7];
const FRIENDS = ['friend-1', 'friend-2', 'friend-3', 'friend-4', 'friend-5', 'friend-6'];
const LAMPS = [1, 2, 3, 4, 5, 6].map((n) => `lamps/l${n}`);
const EATERS = ['eater-1', 'eater-2', 'eater-3'];
const THOUGHT = ['thought', 'thought-table', ...EATERS];
const [ROOF, RAGS, ROBE] = [-206, ':sand/brown,curls,sack', ':wool/saffron,curls,royal'];
const dancer = (word) => ({ is: { dances: `${word}.dance`, stands: `${word}.stand`, walks: `${word}.walk` }, shadow: 30 });
const eater = (word) => ({ is: `${word}.sit`, limbs: false, over: 14 });

export const cast = {
  land: { behind: true, sharp: 0.7 }, farm: { behind: true, lit: 'light spill guest-1 guest-2 guest-3', over: 1 }, 'far-farm': { like: 'farm', limbs: true, behind: true, lit: 'light', over: 1, sharp: 0.8 },
  son: { is: {
    stands: 'young3.stand', asks: 'young3.reach', carries: 'young3.carry',
    parties: 'young3.dance:purple/saffron,curls', proud: 'young3.raise:purple/saffron,curls', shows: 'young3.stand:purple/saffron,curls',
    sad: `young3.sitsad${RAGS}`, sits: `young3.sit${RAGS}`, bends: `young3.bend${RAGS}`, ragged: `young3.stand${RAGS}`, goes: `young3.walk${RAGS}`, kneels: `young3.kneel${RAGS}`, pleads: `young3.plead${RAGS}`, talks: `young3.give${RAGS}`, sees: `young3.back${RAGS}`,
    dressed: `young3.stand${ROBE}`, glad: `young3.raise${ROBE}`,
  }, over: 3, shadow: 30 },
  father: { is: { stands: 'old.stand', shares: 'old.preach', gives: 'old.reach', aches: 'old.heart', waits: 'old.staff+staff', runs: 'old.run', waves: 'old.raise', walks: 'old.walk' }, over: 2, shadow: 32 }, brow: { over: 2.1 },
  elder: { is: { works: 'man3.tend+hoe', walks: 'man3.walk', stands: 'man3.stand', sulks: 'man3.cross', looks: 'man3.back' }, over: 2, shadow: 32 },
  sack: { is: '#sack', over: 4 }, share: { like: 'sack' }, coins: { over: 5 }, 'coins-2': { like: 'coins', limbs: true, over: 5 },
  arcade: { sharp: 0.7 }, lamps: { over: 7 }, table: { over: 2 }, bill: { over: 8 }, moth: { is: '#moth', over: 9 },
  'friend-1': dancer('woman3'), 'friend-2': dancer('man9'), 'friend-3': dancer('girl2'), 'friend-4': dancer('man4'), 'friend-5': dancer('woman5'), 'friend-6': dancer('merchant'),
  drought: { sharp: 0.7 }, deadtree: {}, mud: {}, fence: { over: 1 }, trough: { over: 6 }, pod: { over: 9 },
  'pig-1': { over: 5 }, 'pig-2': { like: 'pig-1', limbs: true }, 'pig-3': { like: 'pig-1', limbs: true, over: 2 },
  thought: { over: 12 }, 'thought-table': { like: 'banquet', over: 15 }, 'eater-1': eater('farmer'), 'eater-2': eater('servant'), 'eater-3': eater('farmer2'),
  ridge: { is: 'jesus-birth/ridge', behind: true, sharp: 0.6, travels: 60 }, groves: { is: 'jesus-birth/groves', behind: true, sharp: 0.7, travels: 160 }, track: { is: 'jesus-birth/track', behind: true, over: -1, travels: 260 },
  tree: { like: 'deadtree' }, sheep: { is: 'sheep', over: 1 }, donkey: { is: 'donkey', over: 1 }, say: { over: 13, sharp: 1.5 },
  hug: { over: 4, shadow: 60, sharp: 1.5 }, warmth: { is: 'jesus-birth/glow', over: 1, sharp: 0.5 }, sandal: { is: '#sandals', over: 8 }, hen: { is: 'hen', over: 6 },
  'servant-1': { is: { runs: 'servant.run', stands: 'servant.raise' }, over: 3, shadow: 28 }, 'servant-2': { is: { runs: 'maid.run', stands: 'maid.raise' }, over: 3, shadow: 28 }, robe: { is: '#robe', over: 9 }, ring: { is: '#ring', over: 9 },
  banquet: { over: 5 }, boy: { is: { stands: 'child4.childup', runs: 'child4.childrun' }, over: 3, shadow: 20 }, notes: { is: '#notes', over: 9 },
  'dust-1': { is: 'david-goliath/dust-1', over: 12 }, 'dust-2': { is: 'david-goliath/dust-2', over: 12 }, 'dust-3': { is: 'david-goliath/dust-3', over: 12 },
};

export const first = {
  land: { z: 0.66 }, farm: { x: -14, z: 0.62 }, 'farm/light': { show: 0 }, 'farm/spill': { show: 0 }, 'farm/guest-1': { show: 0 }, 'farm/guest-2': { show: 0 }, 'farm/guest-3': { show: 0 },
  'far-farm': { x: 40, z: 2.05 }, 'far-farm/spill': { show: 0 }, 'far-farm/light': { show: 0 }, 'far-farm/guest-1': { show: 0 }, 'far-farm/guest-2': { show: 0 }, 'far-farm/guest-3': { show: 0 },
  son: { x: 80, z: 0.16, pose: 'stands', face: -1 }, father: { x: -8, z: 0.24, pose: 'stands' }, elder: { x: -148, z: 0.42, pose: 'works' }, sack: { x: 126, z: 0.14, size: 0.5 }, share: { x: -192, z: 0.5, size: 0.5 },
  coins: { x: -8, z: 0.15 }, 'coins-2': { x: -8, z: 0.15 }, arcade: { z: 0.7 }, lamps: { z: 0.4, y: -330 }, ...Object.fromEntries(LAMPS.map((name) => [name, { show: 0 }])), table: { z: 0.26 }, bill: { x: 74, z: 0.12, y: -350, size: 0.86 }, moth: { z: 0.12, size: 0.5, show: 0 },
  'friend-1': { x: -116, z: 0.36 }, 'friend-2': { x: 122, z: 0.38, face: -1 }, 'friend-3': { x: -176, z: 0.2 }, 'friend-4': { x: 178, z: 0.22, face: -1 }, 'friend-5': { x: -64, z: 0.5 }, 'friend-6': { x: 70, z: 0.52, face: -1 },
  drought: { z: 0.5 }, deadtree: { x: -126, z: 0.46, size: 1.1 }, mud: { z: 0.2 }, fence: { z: 0.44 }, trough: { x: 30, dx: -96, z: 0.08, size: 0.86 }, pod: { x: 30, z: 0.09, show: 0 },
  'pig-1': { x: 30, dx: -214, z: 0.05, size: 0.74 }, 'pig-2': { x: 30, dx: 128, z: 0.26, face: -1, size: 0.74 }, 'pig-3': { x: 30, dx: -118, z: 0.19, size: 0.66 },
  ...Object.fromEntries(THOUGHT.map((name) => [name, { x: 30, dx: -10, z: 0.16, y: -286, size: 0.1 }])),
  ridge: { z: 1.15 }, groves: { z: 0.55 }, track: { z: 0.16 }, tree: { z: 0.2, size: 0.8 }, sheep: { z: 0.12, face: -1 }, donkey: { z: 0.14, face: -1 }, say: { z: 0.1, size: 0.2, show: 0 },
  hug: { x: -14, z: 0.08 }, 'hug/cloak': { show: 0 }, 'hug/head': { show: 0 }, 'hug/arm-l': { show: 0, turn: 58 }, 'hug/arm-r': { show: 0, turn: -58 }, 'hug/folds': { show: 0 }, warmth: { x: -14, z: 0.16, y: -90, show: 0, size: 0.3 }, sandal: { z: 0.3, size: 0.5 }, hen: { x: -36, z: 1.3, size: 0.9 },
  'servant-1': { x: 330, z: 0.14, face: -1, pose: 'runs' }, 'servant-2': { x: 380, z: 0.2, face: -1, pose: 'runs' }, robe: { z: 0.05 }, ring: { z: 0.06 }, banquet: { z: 0.16 }, boy: { x: 60, z: 0.1, pose: 'stands' }, notes: { x: 20, z: 0.4, show: 0 },
  world: { far: 0 },
  sky: { is: 'morning' },
};

/** What is thrown into each of the two sacks, and what is thrown out of the one. */
const HEAPS = [1.6, 2.3, 3, 3.7];
const THROWS = [1.2, 2, 2.8, 3.6];
/** Where on the road he stops to practise, before whom, how far ahead of him that one stands, and how much he remembers to say. */
const STOPS = [['tree', 1.3, 84, 1], ['sheep', 3.7, 92, 2], ['donkey', 6.3, 112, 3]];
const REST = 1.75;
const say = (at, n, apart = 0.38) => [['say', at, 0, { up: 1, show: 1 }], ['say', at + 0.01, 0.35, { size: 1 }, 'pop'], ...[1, 2, 3].map((i) => [`say/i${i}`, at, 0, { show: 0, size: 0.5 }]), ...Array.from({ length: n }, (_, i) => [`say/i${i + 1}`, at + 0.2 + i * apart, 0.25, { show: 1, size: 1 }, 'pop'])];

export const beats = [
  // Give me my share. The other one gets his too, and goes on with his work.
  { verse: '42.15.12', lasts: 8.4, cues: [
    ['land', 0, 0.6, { up: 1 }], ['farm', 0.1, 0.8, { up: 1 }, 'pop'], ['elder', 0.5, 0.4, { up: 1 }, 'pop'], ['father', 0.6, 0.4, { up: 1 }, 'pop'], ['son', 0.7, 0.4, { up: 1 }, 'pop'],
    ['son', 1, 0, { pose: 'asks' }], ['sack share', 1.1, 0.3, { up: 1 }, 'pop', 0.1], ['father', 1.5, 0, { pose: 'shares' }], ['coins coins-2', 1.5, 0, { up: 1 }],
    ...HEAPS.flatMap((at, i) => [['sack', at + 0.42, 0.3, { size: 0.9 + i * 0.4 }, 'pop'], ['share', at + 0.77, 0.3, { size: 0.9 + i * 0.4 }, 'pop']]),
    ['coins coins-2', 4.7, 0, { up: 0 }], ['father', 4.8, 0, { pose: 'stands' }],
    // It is larger than he is.
    ['son', 4.5, 0, { pose: 'carries' }], ['sack', 4.5, 0.4, { x: 80, dx: 34, y: -84, turn: 14 }], ['son sack', 5.1, 2.9, { x: -330 }, 'even'], ['son sack', 5.1, 0, { steps: 1 }],
    ['father', 5.8, 0, { face: -1, pose: 'gives' }], ['elder', 6.2, 0, { pose: 'stands' }], ['father', 7.3, 0, { pose: 'aches', face: 1 }],
    ['world', 0, 0, { at: 'father', up: 90 }], ['world', 1.4, 1.4, { zoom: 1.08 }], ['world', 4.8, 1.2, { zoom: 1 }],
  ] },
  // As long as there is something in it.
  { verse: '42.15.13', lasts: 9.8, cues: [
    ['land farm', 0, 0.35, { up: 0 }], ['father elder share son sack', 0, 0.25, { up: 0, steps: 0 }], ['sky', 0, 0.6, 'dusk'],
    ['arcade', 0.05, 0.6, { up: 1 }], ['lamps', 0.3, 0.6, { up: 1 }], [LAMPS.join(' '), 0.7, 0.25, { show: 1 }, 'smooth', 0.1], ['table', 0.4, 0.5, { up: 1 }, 'pop'],
    ['son', 0.5, 0, { x: 0, z: 0.34, pose: 'proud', face: 1 }], ['son', 0.6, 0.4, { up: 1 }, 'pop'], ['sack', 0.5, 0, { x: 92, dx: 0, y: 0, z: 0.14, turn: 0, size: 1.5 }], ['sack', 0.7, 0.4, { up: 1 }, 'pop'],
    ['coins', 1.1, 0, { up: 1, x: 0 }], ...FRIENDS.map((name, i) => [name, 0.9 + i * 0.5, 0.35, { up: 1, jumps: 10 }, 'pop']), ['son', 1.6, 0, { pose: 'parties', jumps: 8 }],
    ['sack', THROWS[0], 0.2, { size: 1.25 }], ['sack', THROWS[1], 0.2, { size: 1 }], ['sack', THROWS[2], 0.2, { size: 0.76 }], ['sack', THROWS[3], 0.25, { size: 0.5, wide: 1.7 }],
    // Nothing. Except a moth, and it goes to the light.
    ['coins', 4.7, 0, { up: 0 }], ['son', 4.4, 0, { pose: 'shows', jumps: 0 }], [FRIENDS.join(' '), 4.8, 0, { jumps: 0, pose: 'stands' }],
    ['sack', 4.5, 0.4, { y: -84, size: 0.8, wide: 0.9, turn: 176 }], ['moth', 4.95, 0, { up: 1, show: 1, x: 92, y: -74 }], ['moth', 5, 2.4, { x: 0, dx: -44, y: -318 }], ['moth', 7.5, 0.3, { show: 0 }], ['sack', 5.6, 0.3, { y: 0, size: 0.46, wide: 1.8, turn: 0 }, 'fall'],
    ...FRIENDS.map((name, i) => [name, 5.3 + i * 0.26, 0, { pose: 'walks', face: i % 2 ? 1 : -1 }]), ...FRIENDS.map((name, i) => [name, 5.3 + i * 0.26, 1.7, { x: i % 2 ? 640 : -640 }, 'even']), ...[0, 3, 1, 5, 4, 2].map((n, i) => [LAMPS[n], 5.6 + i * 0.38, 0.2, { show: 0 }]),
    // But the bill.
    ['bill', 6.2, 0.4, { up: 1 }, 'pop'], ['table', 8, 0.4, { up: 0 }], ['son', 8.6, 0, { pose: 'ragged' }], ['son', 8.6, 0.12, { y: -7 }, 'out'], ['son', 8.72, 0.14, { y: 0 }, 'fall'],
    ['world', 0, 0, { at: 'son', up: 100 }], ['world', 6.8, 2.4, { zoom: 1.26 }],
  ] },
  // And no one gave him anything.
  { verse: '42.15.16', lasts: 8.9, cues: [
    ['arcade lamps', 0, 0.4, { up: 0 }], [`son sack bill ${FRIENDS.join(' ')}`, 0, 0.25, { up: 0 }], ['sky', 0, 0.8, 'noon'], ['world', 0, 0.4, { zoom: 1 }],
    ['drought', 0.05, 0.6, { up: 1 }], ['deadtree', 0.3, 0.6, { up: 1 }, 'pop'], ['mud', 0.2, 0.5, { up: 1 }], ['fence', 0.3, 0.5, { up: 1 }, 'pop'], ['pig-3', 0.6, 0.4, { up: 1 }, 'pop'], ['pig-1', 0.7, 0.4, { up: 1 }, 'pop'], ['pig-2', 0.8, 0.4, { up: 1 }, 'pop'], ['trough', 0.7, 0.4, { up: 1 }, 'pop'],
    ['son', 0.6, 0, { x: 30, z: 0.1, pose: 'sad', face: -1 }], ['son', 0.9, 0.4, { up: 1 }, 'pop'], ['air', 0.4, 1, { dust: 0.5 }],
    // He takes one. So does someone else.
    ['son', 2.1, 0, { pose: 'bends' }], ['pod', 2.3, 0, { up: 1, show: 1, dx: -46, y: -42 }], ['son', 2.8, 0, { pose: 'sits' }], ['pod', 2.8, 0.25, { dx: -8, y: -52 }],
    ['pig-3', 3.1, 0.5, { dx: -88 }], ['pig-3/head', 3.1, 0.4, { turn: -14 }], ['pod', 3.65, 0.16, { dx: -26, y: -64 }], ['pig-3', 3.85, 0.5, { dx: -118 }], ['pig-3/head', 3.85, 0.3, { turn: 4 }], ['pod', 3.85, 0.4, { dx: -62, y: -60 }], ['pod', 4.3, 0.2, { show: 0 }], ['son', 4.1, 0, { pose: 'sad' }],
    // At home there is bread, for those who work there too.
    ['sky', 4.4, 1.4, 'dusk'], ['air', 5, 1, { dust: 0 }], ['thought', 4.8, 0, { up: 1 }], ['thought', 4.82, 0.6, { size: 0.86 }, 'pop'],
    ...[['thought-table', 0.44, -10, -262], ['eater-1', 0.5, -68, -286], ['eater-2', 0.5, -10, -290], ['eater-3', 0.5, 48, -286]].flatMap(([name, size, dx, y], i) => [[name, 5.1, 0, { up: 1, dx, y }], [name, 5.12 + i * 0.12, 0.4, { size }, 'pop']]),
    ['son', 6.9, 0, { pose: 'ragged', face: 1 }], ['son', 7.4, 0, { pose: 'goes' }], [`son ${THOUGHT.join(' ')}`, 7.4, 1.5, { x: 250 }, 'even'],
    ['world', 1, 0, { at: 'son', up: 100 }],
  ] },
  // And someone is standing there looking, every day.
  { verse: '42.15.20', lasts: 5.4, cues: [
    ['drought deadtree mud fence trough pig-1 pig-2 pig-3', 0, 0.35, { up: 0 }], [`son ${THOUGHT.join(' ')}`, 0, 0.25, { up: 0 }], ['world', 0, 0.4, { zoom: 1 }],
    ['land', 0, 0.5, { up: 1 }], ['farm', 0.05, 0.7, { up: 1 }, 'pop'], ['farm/light', 0, 0, { show: 1 }], ['father', 0.1, 0, { x: -14, dx: 84, y: ROOF, z: 0.6, pose: 'waits', face: 1, size: 1 }], ['father', 0.6, 0.4, { up: 1 }, 'pop'], ['brow', 0.95, 0, { up: 1 }],
    ['sky', 0.9, 0.8, 'starry'], ['sky', 2.1, 0.8, 'dawn'], ['farm/light', 2.2, 0.6, { show: 0 }], ['sky', 3.1, 0.7, 'noon'], ['sky', 4.1, 0.8, 'dusk'], ['farm/light', 4.2, 0.6, { show: 1 }],
    ['father', 1.8, 0, { face: -1 }], ['father', 3, 0, { face: 1 }], ['father', 4.1, 0, { face: -1 }],
    ['world', 0, 0, { at: 'father', up: 60 }], ['world', 0.6, 3.6, { zoom: 1.4 }],
  ] },
  // What shall I say? To a tree, to a sheep, and to a donkey, which does not care for it.
  { verse: '42.15.18', lasts: 9.4, cues: [
    ['land farm', 0, 0.35, { up: 0 }], ['father brow', 0, 0.2, { up: 0 }], ['world', 0, 0.4, { zoom: 1 }], ['sky', 0, 0.8, 'dawn'],
    ['ridge', 0, 0.5, { up: 1 }], ['groves', 0.1, 0.5, { up: 1 }], ['track', 0.15, 0.5, { up: 1 }], ['son', 0.3, 0, { x: -52, z: 0.14, pose: 'goes', face: 1, dx: 0, size: 1 }], ['son', 0.35, 0.4, { up: 1 }, 'pop'],
    ...STOPS.map(([name, at]) => [name, at - 1.2, 0, { up: 1 }]),
    ...STOPS.flatMap(([, at, , n]) => [...say(at + 0.1, n), ['say', at + REST - 0.2, 0.2, { size: 0.2, show: 0 }], ['son', at + REST, 0, { pose: 'goes' }]]),
    ['son', 1.3, 0, { pose: 'kneels' }], ['son', 3.7, 0, { pose: 'talks' }], ['son', 6.3, 0, { pose: 'kneels' }], ['son', 7, 0, { pose: 'pleads' }],
    // The tree has heard enough. Behind his head it would be antlers.
    ['tree', 3.05, 0.4, { up: 0 }],
    ['sheep', 4.4, 0.15, { turn: 7 }], ['sheep', 4.65, 0.15, { turn: 0 }], ['sheep', 5.4, 0, { face: 1, z: 0.2, jumps: 7 }], ['sheep', 6.3, 0, { jumps: 0 }], ['sheep', 8.05, 0, { jumps: 7 }], ['donkey', 7.5, 0, { face: 1 }], ['donkey', 7.5, 0.12, { y: -10 }, 'out'], ['donkey', 7.62, 0.14, { y: 0 }, 'fall'],
    ['sky', 2.6, 1.2, 'day'], ['sky', 6.6, 2.2, 'gold'],
    ['world', 0.4, 0, { at: 'son', up: 110 }], ['world', 0.4, 0.8, { zoom: 1.14 }],
  ] },
  // While he was still a long way off.
  { verse: '42.15.20', lasts: 9.8, cues: [
    ['ridge groves track', 0, 0.4, { up: 0 }], ['tree donkey say', 0, 0.2, { up: 0 }], ['sheep', 0, 0.2, { show: 0 }], ['sheep', 0.3, 0, { x: -14, dx: -92, z: 0.16, jumps: 0 }], ['sheep', 0.5, 0.4, { show: 1 }], ['land', 0, 0.5, { up: 1 }], ['far-farm', 0.1, 0.6, { up: 1 }, 'pop'],
    ['son', 0, 0.2, { show: 0 }], ['son', 0.3, 0, { x: -14, z: 0.08, pose: 'sees' }], ['son', 0.4, 0.4, { show: 1 }],
    ['father', 0.4, 0, { x: 40, dx: 84, y: ROOF, z: 2.03, pose: 'waits', face: -1 }], ['father', 0.6, 0.3, { up: 1 }], ['brow', 0.8, 0, { up: 1 }], ['hen', 0.8, 0, { up: 1 }],
    ['brow', 1.5, 0, { up: 0 }], ['father', 1.5, 0, { pose: 'waves', jumps: 16 }], ['world', 0, 0, { at: 'far-farm', up: 120, zoom: 1 }], ['world', 0.6, 1.2, { zoom: 2 }], ['world', 2.2, 1.2, { zoom: 1 }],
    // He runs. It is not done, at his age.
    ['father', 2.3, 0, { jumps: 0, pose: 'runs' }], ['father', 2.3, 0.5, { dx: 0, y: 0 }], ['father', 2.8, 2.1, { z: 0.16, x: -14 }, 'even'], ...puff(1, 3.2, 26, 1.5, 0.9, 0.8), ...puff(2, 3.8, 10, 0.9, 0.9, 0.8), ...puff(3, 4.4, -4, 0.4, 1, 0.8),
    ['sandal', 3.6, 0, { up: 1, x: 12, z: 0.95 }], ['sandal', 4.3, 0, { up: 0 }], ['hen', 3.3, 0.5, { dx: -120, y: -70 }, 'out'], ['hen', 3.8, 0.4, { y: 0 }, 'fall'],
    ['son', 3.4, 0, { show: 0 }], ['hug', 3.4, 0, { up: 1 }],
    // Into his cloak.
    ['father', 4.9, 0, { show: 0 }], ['hug/cloak hug/head hug/arm-l hug/arm-r hug/folds', 4.9, 0, { show: 1 }], ['hug/arm-l hug/arm-r', 4.95, 0.5, { turn: 0 }], ['hug/head', 5.3, 0.7, { turn: -7, y: 5 }],
    ['warmth', 4.8, 0, { up: 1 }], ['warmth', 4.9, 1, { show: 1, size: 0.9 }, 'out'], ['air', 5.2, 1.2, { petals: 0.8, birds: 0.6 }], ['world', 4.6, 0, { at: 'hug', up: 90 }], ['world', 4.8, 2.4, { zoom: 1.5 }],
    // One. Two.
    ['say', 7.4, 0, { up: 1, show: 1, size: 0.2 }], ['say/i1 say/i2 say/i3', 7.4, 0, { show: 0, size: 0.5 }], ['say', 7.42, 0.35, { size: 0.86 }, 'pop'], ['say/i1', 7.7, 0.25, { show: 1, size: 1 }, 'pop'], ['say/i2', 8.6, 0.25, { show: 1, size: 1 }, 'pop'],
  ] },
  // The best robe, a ring, and shoes.
  { verse: '42.15.22', lasts: 8.8, cues: [
    ['servant-1 servant-2', 0.1, 0, { up: 1 }], ['servant-1', 0.2, 0.8, { x: 104 }, 'even'], ['servant-2', 0.3, 0.9, { x: 152 }, 'even'], ['servant-1 servant-2', 1.1, 0, { pose: 'stands' }], ['world', 0.2, 1, { zoom: 1.14 }],
    // Never three.
    ['robe', 0.7, 0, { up: 1, x: 104, y: -76, size: 1 }], ['robe', 0.8, 0.35, { x: 20, y: -128, size: 1.1 }, 'even'], ['say', 1.1, 0.16, { size: 0.2, show: 0 }, 'fall'], ['robe', 1.15, 0.45, { x: -14, y: -50, size: 1.3 }], ['robe', 1.62, 0.2, { show: 0 }],
    ['hug', 1.6, 0, { up: 0 }], ['son', 1.6, 0, { show: 1, x: 12, z: 0.1, pose: 'dressed', face: 1 }], ['son', 1.6, 0.14, { y: -9 }, 'out'], ['son', 1.74, 0.16, { y: 0 }, 'fall'], ['father', 1.6, 0, { show: 1, x: -44, z: 0.14, pose: 'gives', face: 1, y: 0, dx: 0, size: 1 }], ['warmth', 1.2, 0.8, { show: 0.5 }],
    ['ring', 2, 0, { up: 1, x: 100, y: -80, size: 0.6 }], ['ring', 2.05, 0.55, { x: 36, y: -78, size: 0.44 }, 'out'], ['ring', 2.8, 0.35, { size: 0.12 }], ['ring', 3.15, 0, { up: 0 }],
    ['sandal', 2.5, 0, { up: 1, x: 104, y: -60, z: 0.07, size: 0.7, turn: 0, dx: 0 }], ['sandal', 2.55, 0.5, { x: 12, y: 4 }, 'out'], ['sandal', 3.1, 0.2, { show: 0 }], ['son', 3.05, 0, { pose: 'glad' }],
    // And they began to celebrate.
    ['servant-1 servant-2', 3.4, 0.3, { up: 0 }], ['far-farm hen sheep', 3.2, 0.4, { up: 0 }], ['farm', 3.3, 0.8, { up: 1 }, 'pop'], ['sky', 3.2, 1.6, 'dusk'], ['warmth', 3.2, 0.8, { show: 0 }],
    ['banquet', 3.8, 0.6, { up: 1 }, 'pop'], ['son', 3.6, 0.5, { z: 0.3, x: 24 }], ['father', 3.6, 0.5, { z: 0.3, x: -30 }], ['father', 4.2, 0, { pose: 'waves', jumps: 5 }], ['son', 4.2, 0, { jumps: 7 }],
    ['lamps', 4, 0, { y: -286, z: 0.44 }], ['lamps', 4.1, 0.5, { up: 1 }], [LAMPS.join(' '), 4.6, 0.2, { show: 1 }, 'smooth', 0.12],
    ...FRIENDS.slice(0, 4).map((name, i) => [name, 4, 0, { x: [-122, 126, -172, 176][i], z: [0.34, 0.36, 0.12, 0.14][i], face: i % 2 ? -1 : 1, pose: 'dances', jumps: 9 }]), [FRIENDS.slice(0, 4).join(' '), 4.2, 0.4, { up: 1 }, 'pop', 0.14],
    ['world', 3.8, 0, { at: 'banquet', up: 90 }], ['world', 3.8, 1.2, { zoom: 1 }], ['world', 5.8, 2.8, { zoom: 1.16 }],
  ] },
  // His father went out to him, too.
  { verse: '42.15.28', lasts: 10.4, cues: [
    [`banquet lamps ${FRIENDS.slice(0, 4).join(' ')}`, 0, 0.35, { up: 0, jumps: 0 }], ['son father', 0, 0.25, { up: 0, jumps: 0 }], ['air', 0, 0.6, { petals: 0, birds: 0 }], ['world', 0, 0.8, { zoom: 1 }],
    ['sky', 0, 1.4, 'evening'], ['farm', 0.1, 0.8, { z: 0.5, x: -52 }], ['farm/light', 0.2, 0.6, { show: 1 }], ['farm/guest-1 farm/guest-2 farm/guest-3', 0.4, 0.4, { show: 1 }],
    ...[0.9, 2.5, 4.1].flatMap((at) => [['notes', at, 0, { up: 1, show: 0, x: -4, y: -96, size: 0.5 }], ['notes', at + 0.01, 0.3, { show: 0.9 }], ['notes', at + 0.02, 1.4, { x: 36, y: -190, size: 0.9 }, 'out'], ['notes', at + 1, 0.4, { show: 0 }]]),
    ['elder', 0.4, 0, { x: 300, z: 0.14, face: -1, pose: 'walks' }], ['elder', 0.6, 0, { up: 1 }], ['elder', 0.6, 1.7, { x: 96 }, 'even'], ['elder', 2.3, 0, { pose: 'stands' }],
    ['boy', 2, 0, { x: -30, z: 0.2, pose: 'runs', up: 1 }], ['boy', 2, 0.7, { x: 48 }, 'even'], ['boy', 2.7, 0, { pose: 'stands', jumps: 9 }], ['boy', 3.8, 0, { jumps: 0, pose: 'runs', face: -1 }], ['boy', 3.8, 0.8, { x: -40 }, 'even'], ['boy', 4.5, 0.2, { show: 0 }],
    ['elder', 3.7, 0, { pose: 'sulks', face: 1 }], ['elder', 3.7, 0.5, { x: 116 }],
    // The door opens, and it stays open.
    ['farm/door', 4.8, 0.5, { wide: 0.12 }], ['farm/spill', 4.9, 0.7, { show: 1 }], ['father', 5, 0, { x: -56, z: 0.44, pose: 'walks', face: 1, up: 1, y: 0, dx: 0, show: 1 }], ['father', 5.1, 1.9, { x: 36, z: 0.16 }, 'even'], ['father', 7, 0, { pose: 'gives' }],
    ['sky', 5, 2, 'starry'], ['elder', 7.8, 0, { pose: 'stands' }], ['elder', 8.6, 0, { pose: 'looks' }],
    ['world', 5, 0, { at: 'father', up: 90 }], ['world', 6.4, 3.4, { zoom: 1.26 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
const between = (a, b, t) => a + (b - a) * t;
const part = (since, at, over) => Math.min(Math.max((since - at) / over, 0), 1);

export function moves({ time, beat, since, during, of }) {
  if (beat === HALF) {
    // From his two hands to the two sacks, the same to both.
    HEAPS.forEach((at, i) => {
      for (const [name, from, to, later] of [['coins', 52, 132, 0], ['coins-2', -52, -168, 0.35]]) {
        const t = part(since, at + later, 0.5);
        Object.assign(of(`${name}/c${i + 1}`), { x: between(from, to, t), y: between(-104, -46, t) - 220 * t * (1 - t), show: t > 0 && t < 1 ? 1 : 0, turn: 200 * t });
      }
    });
    if (since > 5.1) of('sack').turn += 5 * swing(time, 7.5);
  }
  if (beat === PARTY) {
    // Up in the air, and down among the friends.
    THROWS.forEach((at, i) => {
      const t = part(since, at, 1.1);
      Object.assign(of(`coins/c${i + 1}`), { x: 24 + (i % 2 ? 90 : -90) * t, y: -150 - 500 * t * (1 - t) + 150 * t, size: 1 + 1.6 * t, show: t > 0 && t < 1 ? 1 : 0, turn: (i % 2 ? 90 : -90) * t });
    });
    if (since > 4.9 && since < 5.6) of('sack').turn += 7 * swing(time, 22);
    Object.assign(of('moth'), { wide: 0.25 + 0.75 * Math.abs(swing(time, 13)), y: of('moth').y + 10 * swing(time, 5) });
    // The bill is longer than anyone thought.
    const long = 0.06 + 0.94 * during(PARTY, 6.5, 1.8);
    Object.assign(of('bill/sheet'), { size: long, wide: 1 / long });
    Object.assign(of('bill/roll'), { y: long * 290, turn: 3 * swing(time, 9) });
    of('bill').turn += 1.5 * swing(time, 1.8);
    of('lamps').turn += 1.4 * swing(time, 1.2);
  }
  if (beat === FEAST) of('lamps').turn += 1.2 * swing(time, 1.2);
  if (beat === PIGS) {
    ['pig-1', 'pig-2', 'pig-3'].forEach((name, i) => {
      of(`${name}/tail`).turn += 12 * swing(time, 4.4, i * 2);
      of(`${name}/head`).turn += i < 2 ? 7 * Math.max(0, swing(time, 2.2, i * 2)) + 4 : 2.5 * swing(time, since > 4 ? 9 : 4);
      of(`${name}/body`).size = 1 + 0.012 * swing(time, 2, i);
    });
    of('pod').turn = 12 * swing(time, 3);
    for (const name of THOUGHT) of(name).y += 4 * swing(time, 1.6);
  }
  if (beat === WATCH || beat === RUN) Object.assign(of('brow'), { x: of('father').x, dx: of('father').dx, y: of('father').y, z: of('father').z, face: of('father').face });
  if (beat === ROAD) {
    // The hills go by while he walks, and wait while he practises.
    const stood = STOPS.reduce((sum, [, at]) => sum + part(since, at, REST) * REST, 0);
    const gone = 86 * (Math.max(since - 0.6, 0) - stood);
    of('track').dx = 240 - gone;
    of('groves').dx = 150 - gone * 0.62;
    of('ridge').dx = 40 - gone * 0.24;
    STOPS.forEach(([name, at, off], i) => Object.assign(of(name), { x: -52, dx: off + 86 * (at - 0.6 - i * REST) - gone }));
    // The sheep has listened, and comes along.
    if (since > 5.4) of('sheep').dx = between(92, -62, part(since, 5.4, 0.9));
    const low = of('son').pose === 'talks' ? -164 : -126;
    Object.assign(of('say'), { x: -52, dx: 26, y: low + 3 * swing(time, 2.4) });
  }
  if (beat === RUN) {
    const t = part(since, 3.6, 0.7);
    Object.assign(of('sandal'), { y: -20 - 420 * t * (1 - t), dx: 70 * t, turn: 420 * t });
    if (since > 5.4) of('hug').turn += 1.4 * swing(time, 1.5);
    of('warmth').size *= 1 + 0.03 * swing(time, 1.6);
  }
  if (beat === RUN || beat === FEAST) Object.assign(of('say'), { x: -14, dx: 34, z: 0.06, y: -160 + 3 * swing(time, 2.4) });
  if (beat === OTHER) {
    of('farm/spill').show *= 0.94 + 0.06 * swing(time, 2.4);
    of('farm/guest-1').y -= 7 * Math.abs(swing(time, 4.6));
    of('farm/guest-2').y -= 7 * Math.abs(swing(time, 4.6, 1.2));
    of('farm/guest-3').x += 3.4 * swing(time, 4.6);
  }
}
