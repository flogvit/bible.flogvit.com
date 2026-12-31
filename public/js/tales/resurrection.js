// The first day of the week, John 20,1–18, as it is told at its stop on the walk
// (docs/claude/vandring.md). It is told by a lamp. She comes with it while it is still dark, it goes
// out when she weeps, and when he says her name it is lit again. Then it goes from house to house.
// Jesus stands in the garden as any man would, and she takes him for the gardener. The light round
// him comes when he says her name.

import { sizeAt } from '../walk-world.js';

/** The beats, by what happens in them. */
const [COMES, TELLS, RACE, INSIDE, WEEPS, TURNS, NAME, GOES] = [0, 1, 2, 3, 4, 5, 6, 7];
const GARDEN = 'hills rock garden stone olive-1 olive-2 olive-3 cypress-1 cypress-2 cypress-3 bird';
/** The flowers in the garden: what each bed is, where it is, and how far it is from him. */
const BEDS = { 'bed-1': [-112, 0.1, 0.86], 'bed-2': [84, 0.06, 0.84], 'bed-3': [-158, 0.34, 0.95], 'bed-4': [20, 0.03, 0.78], 'bed-5': [-216, 0.08, 1], 'bed-6': [186, 0.2, 0.95] };
const FLOWERS = ['f1', 'f2', 'f3'];
const CAVE = 'cave bench linen roll';
const CITY = 'street town hills';
const LIT = ['street/w0', 'street/w1', 'street/w2l street/w2r', 'street/w3l street/w3r', 'town/t1', 'town/t2l town/t2r', 'town/t3l town/t3r', 'hills/h1', 'hills/h2'];
/** Where he stands when he says it. */
const HE = { dx: -92, z: 0.4 };

export const cast = {
  rock: { behind: true, sharp: 0.6, travels: 330 }, garden: { behind: true, over: 1, sharp: 0.55, travels: 330 }, stone: { behind: true, over: 2 }, bird: { behind: true, over: 4, sharp: 1.4 },
  'olive-1': { behind: true, over: 3 }, 'olive-2': { like: 'olive-1', behind: true, over: 3 }, 'olive-3': { like: 'olive-1', behind: true, over: 3 }, 'cypress-1': { behind: true, over: 2 }, 'cypress-2': { like: 'cypress-1', behind: true, over: 2 }, 'cypress-3': { like: 'cypress-1', behind: true, over: 2 },
  ...Object.fromEntries(Object.keys(BEDS).map((name, i) => [name, { ...(i > 1 && { like: i % 2 ? 'bed-2' : 'bed-1', limbs: true }), behind: true, over: 5 }])),
  mary: { is: { carries: 'maria-magdalena.walk+lamp', holds: 'maria-magdalena.hold+lamp', gives: 'maria-magdalena.give+lamp', stands: 'maria-magdalena.stand', runs: 'maria-magdalena.run', knocks: 'maria-magdalena.reach', weeps: 'maria-magdalena.weep', bends: 'maria-magdalena.bend', back: 'maria-magdalena.back', pleads: 'maria-magdalena.plead', kneels: 'maria-magdalena.kneel' }, over: 5, shadow: 30 },
  peter: { is: { runs: 'peter.run', bends: 'peter.bend', stands: 'peter.stand', walks: 'peter.walk', asks: 'peter.preach' }, over: 4, shadow: 32 }, john: { is: { runs: 'johannes-apostel.run', bends: 'johannes-apostel.bend', stands: 'johannes-apostel.stand', walks: 'johannes-apostel.walk', kneels: 'johannes-apostel.kneel', glad: 'johannes-apostel.raise' }, over: 3, shadow: 30 },
  lamp: { over: 7, sharp: 1.3 }, tear: { over: 9, sharp: 1.4 }, dark: { over: 40, sharp: 0.3, travels: 300 }, glow: { is: 'jesus-birth/glow', over: 0, sharp: 0.5 },
  jesus: { is: { stands: 'jesus.stand', walks: 'jesus.walk', asks: 'jesus.talk', calls: 'jesus.bless', sends: 'jesus.point' }, over: 2, sharp: 1.3, shadow: 32 }, voice: { is: 'david-goliath/voice', over: 6 }, thought: { is: 'prodigal-son/thought', over: 9 }, digger: { over: 11, sharp: 1.3 }, tell: { over: 10, sharp: 1.3 }, notes: { is: '#notes', over: 9 },
  cave: { over: 2, sharp: 0.55 }, bench: { over: 3 }, linen: { over: 4 }, roll: { over: 5, sharp: 1.8 }, 'angel-1': { is: { sits: 'angel.sit' }, over: 6 }, 'angel-2': { like: 'angel-1', over: 6 },
  street: { behind: true, sharp: 0.62, over: 1, lit: 'w0 w1 w2l w2r w3l w3r open' }, town: { behind: true, sharp: 0.42, lit: 't1 t2l t2r t3l t3r' }, hills: { behind: true, sharp: 0.3, lit: 'h1 h2' },
};

export const first = {
  rock: { z: 0.74, dx: -40 }, garden: { z: 0.68, dx: -40 }, stone: { z: 0.72, dx: 150 }, bird: { z: 0.71, dx: 150, y: -131 }, 'bird/head': { turn: 128, x: -9, y: 7 },
  'olive-1': { x: -176, z: 0.5, size: 1.15 }, 'olive-2': { x: 330, z: 0.42, size: 1.25, face: -1 }, 'olive-3': { x: -430, z: 0.46, size: 1.3 }, 'cypress-1': { x: -290, z: 0.64, size: 1.1 }, 'cypress-2': { x: 236, z: 0.66 }, 'cypress-3': { x: 470, z: 0.62, size: 1.2 },
  ...Object.fromEntries(Object.entries(BEDS).flatMap(([name, [dx, z, size]]) => [[name, { dx, z, size }], ...FLOWERS.map((f) => [`${name}/${f}`, { size: 0.3 }])])),
  mary: { x: -250, z: 0.3, pose: 'carries' }, peter: { dx: -70, z: 0.44 }, john: { dx: -112, z: 0.38 }, lamp: { dx: 46, z: 0.29 }, 'lamp/smoke': { show: 0 }, tear: { z: 0.28 }, dark: { z: 0.3, y: -60, show: 0.94 }, glow: { dx: 72, z: 0.57, y: 12, size: 0.4, show: 0 },
  jesus: { ...HE, dx: -150, z: 0.62, show: 0 }, 'jesus/light': { show: 0 }, thought: { z: 0.2, dx: -48, y: -306, size: 0.1, face: -1 }, digger: { z: 0.2, dx: -48, y: -290, size: 0.1 }, tell: { z: 0.2, dx: -18, y: -146, size: 0.1 }, notes: { z: 0.4, dx: 150, y: -170, size: 0.6 },
  cave: { z: 0.34 }, bench: { z: 0.12, y: 14 }, linen: { z: 0.11, dx: -52, y: -32 }, roll: { z: 0.11, dx: 78, y: -34, size: 0.9 }, 'angel-1': { z: 0.115, dx: -112, y: -30, size: 0.8, show: 0 }, 'angel-2': { z: 0.115, dx: 116, y: -30, size: 0.8, show: 0, face: -1 },
  street: { z: 0.62, dx: 60 }, 'street/open': { show: 0 }, town: { z: 1.3 }, hills: { z: 2.4 }, ...Object.fromEntries(LIT.join(' ').split(' ').map((name) => [name, { show: 0 }])),
  world: { far: 0, bare: 1 }, air: {},
  sky: { is: 'starry' },
};

export const beats = [
  // While it was still dark.
  { verse: '43.20.1', lasts: 7.6, cues: [
    ['sky', 0, 0.8, 'deep'], ['dark', 0, 0, { up: 1, show: 0 }], ['dark', 0.05, 0.6, { show: 0.94 }], [GARDEN, 0.3, 0.3, { up: 1 }], [Object.keys(BEDS).join(' '), 0.4, 0.2, { up: 1 }],
    ['mary', 0.4, 0, { up: 1 }], ['mary', 0.4, 3, { x: 0, dx: -14 }, 'even'], ['mary', 3.4, 0, { pose: 'holds' }], ['mary', 4.1, 0, { pose: 'gives' }], ['mary', 4.1, 0.7, { dx: 8, z: 0.36 }],
    // The stone is not where it was.
    ['world', 4, 0, { at: 'stone', up: 40 }], ['world', 4, 1.6, { zoom: 1.35 }], ['mary', 5.5, 0, { pose: 'stands' }], ['lamp', 5.5, 0, { up: 1 }], ['mary', 6, 0, { pose: 'runs', face: -1 }], ['mary', 6, 1.4, { x: -290 }, 'even'], ['world', 6, 1, { zoom: 1 }],
  ] },
  // They have taken him away, and we do not know where.
  { verse: '43.20.2', lasts: 7.6, cues: [
    [`${GARDEN.replace('hills ', '')} ${Object.keys(BEDS).join(' ')} lamp`, 0, 0.3, { up: 0 }], ['dark', 0, 0.4, { show: 0 }], ['sky', 0, 0.8, 'starry'], [CITY, 0.1, 0.5, { up: 1 }],
    ['mary', 0.3, 0, { x: 250, dx: 0, z: 0.42 }], ['mary', 0.3, 1.4, { x: 0, dx: 40 }, 'even'], ['mary', 1.7, 0, { pose: 'knocks' }], ...[1.8, 2, 2.2].flatMap((at) => [['mary', at, 0.08, { turn: -5 }], ['mary', at + 0.09, 0.08, { turn: 0 }]]), ['street/w0', 2.5, 0.2, { show: 1 }],
    ['street/open', 2.9, 0, { show: 1 }], ['street/door', 2.9, 0.35, { show: 0 }], ['peter', 3, 0, { up: 1, show: 0, x: 0, dx: -42, z: 0.58, pose: 'walks', face: 1 }], ['peter', 3.02, 0.6, { show: 1, dx: -46, z: 0.46 }], ['john', 3.4, 0, { up: 1, show: 0, x: 0, dx: -42, z: 0.58, pose: 'walks', face: 1 }], ['john', 3.42, 0.7, { show: 1, dx: -118, z: 0.34 }], ['peter john', 4.1, 0, { pose: 'stands' }],
    ['tell', 3.5, 0, { up: 1 }], ['tell', 3.52, 0.4, { size: 0.92 }, 'pop'], ['tell/tomb tell/gone tell/ask', 3.5, 0, { show: 0 }], ['tell/tomb tell/gone tell/ask', 3.9, 0.2, { show: 1 }, 'smooth', 0.45], ['tell', 5.9, 0.2, { size: 0.1, show: 0 }], ['peter', 5, 0, { pose: 'asks' }],
    ['john', 6.1, 0, { pose: 'runs' }], ['john', 6.1, 1.2, { x: 320 }, 'even'], ['peter', 6.3, 0, { pose: 'runs' }], ['peter', 6.3, 1.3, { x: 270 }, 'even'], ['mary', 6.4, 0, { pose: 'stands', face: 1 }],
  ] },
  // The two ran together, and the other one ran faster.
  { verse: '43.20.4', lasts: 8.4, cues: [
    ['street town mary', 0, 0.3, { up: 0 }], ['sky', 0, 3, 'firstlight'], [`${GARDEN} ${Object.keys(BEDS).join(' ')}`, 0, 0, { x: 420 }], ['olive-1', 0, 0, { x: 244 }], ['olive-2', 0, 0, { x: 750 }], ['olive-3', 0, 0, { x: -10 }], ['cypress-1', 0, 0, { x: 130 }], ['cypress-2', 0, 0, { x: 656 }], ['cypress-3', 0, 0, { x: 890 }],
    [`${GARDEN} ${Object.keys(BEDS).join(' ')} lamp`, 0.1, 0.4, { up: 1 }], ['hills', 0, 0, { x: 0 }], ['rock garden stone bird lamp', 0.5, 3.6, { x: 0 }, 'even'], [Object.keys(BEDS).join(' '), 0.5, 3.6, { x: 0 }, 'even'], ['lamp', 0, 0, { x: 420 }], ...[['olive-1', -176], ['olive-2', 330], ['olive-3', -430], ['cypress-1', -290], ['cypress-2', 236], ['cypress-3', 470]].map(([name, x]) => [name, 0.5, 3.6, { x }, 'even']),
    ['john', 0.2, 0, { x: -240, dx: 0, z: 0.34, up: 1 }], ['john', 0.2, 1, { x: 0, dx: 40 }, 'out'], ['peter', 0.4, 0, { x: -270, dx: 0, z: 0.26, up: 1 }], ['peter', 0.4, 1.1, { x: 0, dx: -60 }, 'out'],
    ['peter', 1.9, 0, { pose: 'bends' }], ['peter', 1.9, 1.2, { x: -260 }, 'even'], ['john', 4, 0.5, { dx: 26, z: 0.48 }], ['john', 4.5, 0, { pose: 'bends' }], ['john', 5.6, 0, { pose: 'stands' }], ['john', 5.6, 0.4, { dx: -10, z: 0.46 }],
    // And did not go in. But Peter did.
    ['peter', 5.1, 0, { pose: 'runs', x: -250, dx: 0, z: 0.4 }], ['peter', 5.1, 1.9, { x: 0, dx: 56, z: 0.52 }, 'even'], ['bird/head', 6.6, 0.12, { turn: 0, x: 0, y: 0 }], ['bird', 6.7, 0.5, { dx: 172, y: -152, jumps: 9 }], ['bird', 7.4, 0, { jumps: 0 }], ['peter', 6.9, 0.25, { show: 0 }], ['john', 7.4, 0, { pose: 'walks' }], ['john', 7.4, 0.7, { dx: 56, z: 0.54 }, 'even'], ['john', 8, 0.25, { show: 0 }],
    ['glow', 0.4, 0, { up: 1, x: 420 }], ['glow', 0.5, 3.6, { x: 0 }, 'even'], ['glow', 0.5, 0.4, { show: 0.8 }],
  ] },
  // The cloth that had been round his head, rolled up in a place by itself.
  { verse: '43.20.7', lasts: 8, cues: [
    [`stone bird lamp glow ${Object.keys(BEDS).join(' ')}`, 0, 0.2, { up: 0 }], ['rock olive-1 cypress-1', 0, 0.2, { up: 0 }], ['cave', 0, 0.3, { up: 1 }], ['bench linen roll', 0.1, 0.4, { up: 1 }],
    ['john', 0.2, 0, { x: 0, dx: 8, z: 0.5, show: 1, pose: 'stands' }], ['peter', 0.2, 0, { x: 0, dx: 0, z: 0.3, show: 1, pose: 'walks', face: -1 }], ['peter', 0.4, 0.9, { dx: -70, z: 0.2 }, 'even'], ['peter', 1.3, 0, { pose: 'bends', face: 1 }], ['peter', 2.6, 0, { pose: 'stands' }],
    ['john', 2, 0, { pose: 'walks' }], ['john', 2, 1, { dx: 44, z: 0.22 }, 'even'], ['john', 3, 0, { pose: 'stands' }], ['world', 0, 0, { at: 'roll', up: 34 }], ['world', 3, 1.8, { zoom: 2 }], ['john', 4.4, 0, { pose: 'bends' }], ['john', 6, 0, { pose: 'stands' }], ['world', 6.2, 1, { zoom: 1 }], ['john', 6.6, 0, { pose: 'glad' }],
  ] },
  // But Mary stood outside, and wept.
  { verse: '43.20.11', lasts: 9.2, cues: [
    [`${CAVE} peter john`, 0, 0.25, { up: 0 }], ['rock olive-1 cypress-1 stone bird', 0.1, 0.3, { up: 1 }], [`lamp glow ${Object.keys(BEDS).join(' ')}`, 0.1, 0.3, { up: 1 }], ['mary', 0.2, 0, { x: 0, dx: 0, z: 0.36, face: 1, pose: 'weeps' }], ['mary', 0.3, 0.3, { up: 1 }], ['dark', 0, 0, { show: 0 }],
    ['tear', 1.6, 0, { up: 1, dx: 24, y: -96, size: 0.9 }], ['tear', 1.65, 0.75, { dx: 64, y: -28 }, 'fall'], ['tear', 2.4, 0.05, { show: 0 }], ['lamp/flame', 2.4, 0.12, { show: 0 }], ['lamp/smoke', 2.45, 0.1, { show: 1 }], ['lamp/smoke', 3, 0.9, { show: 0, y: -30 }], ['glow', 2.4, 0.3, { show: 0 }], ['dark', 2.4, 0.5, { show: 0.42 }],
    ['mary', 3.6, 0, { pose: 'bends' }], ['mary', 3.6, 0.5, { dx: 46, z: 0.54 }],
    // Two in white, one at the head and one at the feet.
    ['cave', 4.4, 0.25, { up: 1 }], ['bench linen roll', 4.45, 0.25, { up: 1 }], ['dark', 4.4, 0.3, { show: 0 }], ['stone bird lamp rock olive-1 cypress-1', 4.4, 0.2, { up: 0 }], [Object.keys(BEDS).join(' '), 4.4, 0.2, { up: 0 }], ['mary', 4.5, 0, { dx: 4, z: 0.5, pose: 'weeps' }], ['angel-1 angel-2', 4.5, 0, { up: 1 }], ['angel-1 angel-2', 4.9, 0.6, { show: 1 }, 'smooth', 0.3], ['glow', 4.9, 0, { up: 1, dx: 4, z: 0.56, y: -100, size: 0.5 }], ['glow', 4.9, 0.8, { show: 0.8 }], ['angel-1', 6.2, 0.3, { turn: 5 }], ['angel-2', 6.4, 0.3, { turn: -5 }], ['angel-1 angel-2', 7.2, 0.3, { turn: 0 }],
    ['mary', 8, 0, { pose: 'back' }],
  ] },
  // She thought he was the gardener.
  { verse: '43.20.15', lasts: 7.8, cues: [
    [`${CAVE} angel-1 angel-2 glow`, 0, 0.25, { up: 0 }], ['rock olive-1 cypress-1 stone bird lamp', 0.1, 0.3, { up: 1 }], [Object.keys(BEDS).join(' '), 0.1, 0.3, { up: 1 }], ['mary', 0, 0, { dx: 30, z: 0.36, pose: 'back' }], ['jesus', 0.3, 0, { up: 1, pose: 'walks' }], ['jesus', 0.35, 0.7, { show: 1 }], ['jesus', 0.4, 2.6, { ...HE }, 'even'], ['jesus', 3, 0, { pose: 'stands' }], ['jesus', 3.6, 0, { pose: 'asks' }],
    ['mary', 1.6, 0, { pose: 'stands', face: -1 }], ['mary', 2.6, 0, { pose: 'weeps' }], ['thought', 3, 0, { up: 1 }], ['thought', 3.02, 0.5, { size: 0.8 }, 'pop'], ['digger', 3.3, 0, { up: 1 }], ['digger', 3.32, 0.4, { size: 1 }, 'pop'],
    ['mary', 5, 0, { pose: 'knocks' }], ['digger/spade', 4.6, 0.25, { y: -8 }], ['digger/spade', 4.9, 0.2, { y: 0 }, 'fall'], ['digger/spade', 5.5, 0.25, { y: -8 }], ['digger/spade', 5.8, 0.2, { y: 0 }, 'fall'], ['jesus', 5.4, 0, { pose: 'stands' }], ['mary', 6.6, 0, { pose: 'weeps' }],
  ] },
  // Mary.
  { verse: '43.20.16', lasts: 10, cues: [
    ['voice', 0.8, 0, { up: 1, x: 0, dx: HE.dx + 10, z: 0.3, y: -84, face: -1, size: 0.9 }], ...[1, 2, 3].flatMap((n) => [[`voice/w${n}`, 0.8 + (n - 1) * 0.26, 0, { size: 0.35, show: 0.9 }], [`voice/w${n}`, 0.81 + (n - 1) * 0.26, 1.5, { size: 2.6, show: 0 }, 'out']]),
    ['jesus', 0.6, 0, { pose: 'calls' }], ['jesus/light', 0.7, 1.2, { show: 1 }], ['digger', 1.5, 0.25, { size: 1.3, show: 0 }], ['thought', 1.5, 0.3, { size: 1.05, show: 0 }], ['air', 1.4, 0.4, { petals: 1 }],
    ['lamp/flame', 1.7, 0.1, { show: 1, size: 0.2 }], ['lamp/flame', 1.75, 0.5, { size: 1 }, 'pop'], ['glow', 1.7, 0, { up: 1, dx: 72, z: 0.57, y: 12, size: 0.4 }], ['glow', 1.7, 0.5, { show: 0.8 }], ['world', 1.6, 2, { night: -0.6 }], ['mary', 1.8, 0, { pose: 'stands' }], ['mary', 2.4, 0, { pose: 'pleads' }], ['mary', 2.4, 0.5, { dx: 16 }],
    ...Object.entries(BEDS).flatMap(([name, [dx]]) => FLOWERS.map((f, i) => [`${name}/${f}`, 1.7 + Math.abs(dx - HE.dx) * 0.006 + i * 0.12, 0.6, { size: 1 }, 'pop'])),
    ['notes', 3, 0, { up: 1 }], ['world', 0.4, 0, { at: 'mary', up: 60 }], ['world', 2, 2, { zoom: 1.18 }], ['world', 5.6, 1.2, { zoom: 1 }],
    // Go, and tell them.
    ['mary', 6.2, 0, { pose: 'stands' }], ['jesus', 5.8, 0, { pose: 'sends', face: -1 }], ['jesus', 7.8, 0, { pose: 'stands', face: 1 }], ['lamp glow', 6.6, 0, { up: 0 }], ['mary', 6.6, 0, { pose: 'carries' }], ['mary', 6.7, 2.6, { x: -260, z: 0.22 }, 'even'], ['air', 7, 1, { petals: 0.5 }],
  ] },
  // I have seen the Lord.
  { verse: '43.20.18', lasts: 11, cues: [
    [`${GARDEN.replace('hills ', '')} ${Object.keys(BEDS).join(' ')} jesus notes voice`, 0, 0.3, { up: 0 }], ['world', 0, 0.4, { night: 0.2 }], ['air', 0, 0.5, { petals: 0 }], ['street/door', 0, 0, { show: 1 }], ['street/open street/w0', 0, 0, { show: 0 }], [CITY, 0.1, 0.5, { up: 1 }],
    ['mary', 0.4, 0, { x: 260, dx: 0, z: 0.4, face: -1 }], ['mary', 0.4, 1.5, { x: 0, dx: 42 }, 'even'], ['mary', 1.9, 0, { pose: 'gives' }], ['street/open street/w0', 2.1, 0.2, { show: 1 }], ['street/door', 2.1, 0.25, { show: 0 }], ['world', 0.6, 0, { at: 'mary', up: 70 }], ['world', 0.6, 1.6, { zoom: 1.4 }],
    ['peter', 2.4, 0, { up: 1, show: 0, x: 0, dx: -42, z: 0.58, pose: 'walks', face: 1 }], ['peter', 2.42, 0.5, { show: 1, dx: -40, z: 0.46 }], ['john', 2.6, 0, { up: 1, show: 0, x: 0, dx: -42, z: 0.58, pose: 'walks', face: 1 }], ['john', 2.62, 0.6, { show: 1, dx: -116, z: 0.34 }], ['peter', 3, 0, { pose: 'asks' }], ['john', 3.3, 0, { pose: 'glad' }],
    // From lamp to lamp.
    ...LIT.slice(1).map((name, i) => [name, 3.7 + i * 0.46, 0.4, { show: 1 }]), ['world', 3.8, 3.4, { zoom: 1 }], ['mary', 5, 0, { pose: 'holds' }], ['world', 6, 2, { night: 0 }], ['sky', 6, 1.8, 'dawn'], ['sky', 8.2, 2.2, 'sunrise'], ['air', 8, 1.4, { doves: 0.8 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  const mary = of('mary');
  // The light round the lamp, and the dark round that. When she has put it down it stays there.
  const held = beat === COMES && since < 5.5;
  const at = held ? { x: mary.x, dx: mary.dx + 44, y: -62, z: mary.z } : { x: of('lamp').x, dx: of('lamp').dx + 22, y: -34, z: of('lamp').z };
  if (beat === COMES || beat === WEEPS) Object.assign(of('dark'), at, { size: 1 + 0.025 * swing(time, 5) + 0.015 * swing(time, 13) });
  of('lamp/flame').wide *= 1 + 0.08 * swing(time, 9);
  of('lamp/flame').turn += 3 * swing(time, 6);
  if (beat === RACE) {
    // One of them is young, and the other one is not.
    if (since < 4) of('john').y -= 6 * Math.abs(swing(time, 9));
    if ((since > 0.4 && since < 1.9) || since > 5.1) of('peter').y -= 5 * Math.abs(swing(time, 7));
    if (since > 1.9 && since < 3.1) of('peter').y += 2 * swing(time, 14);
    for (const name of ['olive-1', 'olive-2', 'olive-3']) of(name).turn += 0.6 * swing(time, 2);
  }
  if (beat === COMES || beat === RACE) of('bird/wing').turn = 3 * swing(time, 1.6);
  if (beat === RACE && since > 6.6 && since < 7.4) of('bird/wing').turn = 50 * swing(time, 26);
  if (beat === WEEPS || beat === TURNS) mary.y += mary.pose === 'weeps' ? 1.4 * swing(time, 5) : 0;
  if (beat === TURNS || beat === NAME) {
    const breath = swing(time, 1.4);
    of('jesus/light').size = 1 + 0.05 * breath;
    for (const name of ['thought', 'digger']) of(name).y += 3 * swing(time, 1.7);
  }
  if (beat === NAME) {
    of('bird/head').turn = -8 + 10 * swing(time, 9);
    const t = (time * 0.7) % 1;
    Object.assign(of('notes'), { y: -170 - 50 * t, dx: 150 + 8 * swing(time, 3), show: since > 3 ? Math.sin(t * Math.PI) : 0 });
    if (since > 6.7) mary.y -= 3 * Math.abs(swing(time, 7));
  } else of('notes').show = 0;
  if (beat === GOES) LIT.forEach((names, i) => { for (const name of names.split(' ')) of(name).show *= 0.96 + 0.04 * swing(time, 4, i * 2.3); });
}
