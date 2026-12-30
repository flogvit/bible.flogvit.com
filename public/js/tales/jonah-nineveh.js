// Jonah, all four chapters, as it is told at its stop on the walk (docs/claude/vandring.md):
// the road to the right is lit, and he takes a ship to the left. A storm, a fish, and three days
// in the dark with a window to the sky. Then a city that listens, and a prophet who sulks under a
// plant. He goes from the hands of the sailors into the fish, and is never in the water.

import { aboard, goes, puff, sound, thump, VOICE } from '../walk-kit.js';

/** The beats, by what happens in them. */
const [HARBOUR, STORM, FISH, DEEP, BELLY, , CITY, PLANT, MERCY] = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const SEA = { is: 'red-sea/beach' };
const SAILORS = ['sailor-1', 'sailor-2', 'sailor-3'];
const FOLK = ['folk-1', 'folk-2', 'folk-3', 'folk-4', 'kid'];
const CARGO = ['cargo-1', 'cargo-2', 'cargo-3', 'cargo-4'];
const LEAVES = [1, 2, 3, 4, 5, 6, 7];

export const cast = {
  quay: {}, coast: { behind: true }, beam: { is: 'david-goliath/beam', over: 2 },
  // The deck is between the sail and the side of the ship.
  sail: {}, hull: { over: 3 }, 'wave-1': { over: 2 }, 'wave-2': { like: 'wave-1', limbs: true, over: 2 },
  jona: { is: { stands: 'jona.stand', walks: 'jona.walk', runs: 'jona.run', sleeps: 'jona.sleep', lies: 'jona.sleep', sits: 'jona.sit', sulks: 'jona.cross', mourns: 'jona.sitsad', cheers: 'jona.sitraise', calls: 'jona.preach', looks: 'jona.back' }, shadow: 30, over: 4 },
  'sailor-1': { is: { stands: 'man8.stand', lifts: 'man8.raise', kneels: 'man8.kneel' }, over: 1 }, 'sailor-2': { is: { stands: 'man9.stand', lifts: 'man9.raise', kneels: 'man9.kneel' }, over: 1 }, 'sailor-3': { is: { stands: 'man4.stand', lifts: 'man4.raise', kneels: 'man4.kneel' }, over: 1 },
  'cargo-1': { is: '#jar', over: 5 }, 'cargo-2': { is: '#sack', over: 5 }, 'cargo-3': { like: 'cargo-1', over: 5 }, 'cargo-4': { like: 'cargo-2', over: 5 },
  fish: { over: 5 }, 'splash-1': { is: 'red-sea/splash-1', over: 6 }, 'splash-2': { like: 'splash-1', limbs: true, over: 6 },
  deep: { over: 40 }, shoal: { over: 42 }, 'shoal-2': { like: 'shoal', over: 42 }, swims: { like: 'fish', limbs: true, over: 44 },
  belly: { over: 50 }, inside: { is: { mourns: 'jona.sitsad', prays: 'jona.plead', sees: 'jona.raise' }, on: 'belly 0 6', over: 52 },
  beach: SEA, weed: { over: 6 },
  nineveh: { behind: true, lit: 'light' }, plain: { behind: true, sharp: 0.5 }, 'far-nineveh': { like: 'nineveh', limbs: true, behind: true, lit: 'light', over: 1, sharp: 0.66 },
  king: { is: { rules: 'king4.throne', rises: 'king4.stand', sorry: 'king4.sitsad:brown/sand,crown' }, over: 1 }, ash: { is: 'ashheap' },
  'folk-1': { is: { stands: 'assyrian.stand', sorry: 'assyrian.sitsad:brown/sand' }, shadow: 30 }, 'folk-2': { is: { stands: 'woman4.stand', sorry: 'woman4.stand:brown/sand,veil,sack' }, shadow: 30 }, 'folk-3': { is: { stands: 'man8.stand', sorry: 'man8.sitsad:brown/sand' }, shadow: 30 }, 'folk-4': { is: { stands: 'babylonian2.stand', sorry: 'babylonian2.stand:brown/sand,tallhat,sack' }, shadow: 30 }, kid: { is: { stands: 'child4.child', sorry: 'child4.child:brown/sand' }, shadow: 20, over: 1 },
  cow: { is: 'cow', shadow: 44, over: 1 }, sackcloth: { over: 2 },
  hill: {}, plant: { over: 1 }, worm: { over: 6, sharp: 1.6 },
  'child-1': { is: 'child.childrun', limbs: false }, 'child-2': { is: 'girl2.childrun', limbs: false }, 'far-cow': { like: 'cow' },
  'dust-1': { is: 'david-goliath/dust-1', over: 12 }, ...VOICE,
};

/** Where they stand on the deck, and where he sleeps, in the ship's own drawing. */
const [DECK, HOLD] = [-88, [-14, -21]];
/** Where the stem and the leaves of the plant are when it has withered. */
const DROOPS = [-34, -46, 38, 52, 44, 30, 40];

export const first = {
  quay: { z: 0.12 }, coast: { x: 60, z: 1.5, size: 1.5 }, 'coast/glow': { show: 0 },
  sail: { x: -138, z: 0.4 }, hull: { x: -138, z: 0.4 },
  jona: { x: 44, z: 0.08, pose: 'stands' },
  ...Object.fromEntries(SAILORS.map((name) => [name, { size: 0.62 }])),
  'wave-1': { z: 0.22 }, 'wave-2': { z: 0.05, y: 26 },
  fish: { z: 0.24, y: 330, turn: 64 }, 'fish/throat': { size: 0 }, 'fish/lit': { show: 0 },
  'splash-1': { z: 0.2 }, 'splash-2': { z: 0.2 },
  deep: { z: 0.34 }, swims: { z: 0.2, x: 330, y: -330, size: 0.86, turn: -16 }, 'swims/throat': { size: 0 }, 'swims/lit': { show: 1 },
  shoal: { z: 0.24, x: -260, y: -240 }, 'shoal-2': { z: 0.28, x: 300, y: -120, size: 0.8, face: -1 },
  belly: { z: 0.34 }, 'belly/ray': { show: 0 }, 'belly/glow': { show: 0 }, 'belly/day': { show: 0 }, inside: { pose: 'mourns', size: 1.1 },
  beach: { z: 0.17 }, weed: { show: 0 },
  nineveh: { z: 0.62 }, 'nineveh/light': { show: 0 }, 'far-nineveh': { x: 60, z: 1.9 }, 'far-nineveh/light': { show: 0 }, 'far-nineveh/ground': { show: 0 }, plain: { x: 60, z: 1.92 },
  king: { x: 0, z: 0.56, size: 1.12, pose: 'rules' }, ash: { x: 0, z: 0.37, size: 1.2 },
  'folk-1': { x: -82, z: 0.33 }, 'folk-2': { x: 98, z: 0.15 }, 'folk-3': { x: -180, z: 0.42 }, 'folk-4': { x: 172, z: 0.34 }, kid: { x: 52, z: 0.05 },
  cow: { x: 196, z: 0.04, face: -1 }, sackcloth: { x: 196, z: 0.04, show: 0 },
  hill: { z: 0.17 }, plant: { x: -14, z: 0.07 }, 'plant/stem': { size: 0 }, ...Object.fromEntries(LEAVES.flatMap((n) => [[`plant/leaf-${n}`, { size: 0 }], [`plant/dry-${n}`, { show: 0 }]])),
  worm: { z: 0.06, size: 0.8 },
  'child-1': { x: 40, z: 1.72 }, 'child-2': { x: 90, z: 1.7 }, 'far-cow': { x: 132, z: 1.75 },
  world: { far: 0, bare: 1 },
  sky: { is: 'morning' },
};

/** The mouth opens, and is shut with a snap. */
const opens = (fish, at, over) => [[`${fish}/throat`, at, 0, { size: 1 }], [`${fish}/jaw`, at, over, { turn: -40 }, 'out']];
const snaps = (fish, at) => [[`${fish}/jaw`, at, 0.16, { turn: 0 }, 'fall'], [`${fish}/throat`, at + 0.15, 0, { size: 0 }]];
/** Water that goes up, and falls down again. */
const splash = (n, at, x, high, y = 0) => [
  [`splash-${n}`, at, 0, { up: 1, show: 1, x: 0, dx: x, y }],
  [`splash-${n}/foam`, at, 0, { size: 0.15, y: 40 }], [`splash-${n}/foam`, at + 0.01, 0.3, { size: high, y: 0 }, 'out'], [`splash-${n}/foam`, at + 0.32, 0.6, { size: 0.1, y: 70 }, 'fall'],
  [`splash-${n}/drops`, at, 0, { size: 0.2, y: 0 }], [`splash-${n}/drops`, at + 0.04, 0.5, { size: high, y: -20 }, 'out'], [`splash-${n}/drops`, at + 0.56, 0.5, { y: 180 }, 'fall'],
  [`splash-${n}`, at + 0.7, 0.35, { show: 0 }], [`splash-${n}`, at + 1.1, 0, { up: 0 }],
];
const SHIP = 'sail hull';

export const beats = [
  // One road has light on it. He takes the other way.
  { verse: '32.1.3', lasts: 7.2, cues: [
    ['quay', 0.05, 0.6, { up: 1 }, 'pop'], ['coast', 0.2, 0.8, { up: 1 }, 'pop'], [SHIP, 0.4, 0.8, { up: 1 }, 'pop'], ['jona', 1, 0.45, { up: 1 }, 'pop'],
    ['beam', 1.5, 0, { up: 1, x: 44, z: 0.1, show: 0 }], ['beam', 1.51, 0.8, { show: 0.8 }], ['coast/glow', 2, 1, { show: 1 }], ['jona', 2.1, 0, { face: 1 }],
    ['world', 0, 0, { at: 'jona', up: 110 }], ['world', 1.6, 1.4, { zoom: 1.14 }],
    // He looks at the road. And at the ship.
    ['jona', 3.1, 0, { face: -1 }], ['jona', 3.5, 0, { face: 1 }], ['jona', 3.9, 0, { face: -1, pose: 'runs' }], ['jona', 3.9, 0.9, { x: -108, z: 0.36 }, 'even'], ['beam', 3.9, 0.6, { show: 0 }], ['beam', 4.6, 0, { up: 0 }],
    ['jona', 4.4, 0.5, { size: 0.62 }], ['jona', 4.9, 0, { pose: 'stands' }], ...['sailor-1', 'sailor-2'].map((name, i) => [name, 3.4 + i * 0.15, 0.35, { up: 1 }, 'pop']),
    ['world', 4.6, 1.2, { zoom: 1 }], [SHIP, 5.1, 2.1, { x: -400 }],
    ['sky', 5, 2.1, 'fog'],
  ] },
  // They throw overboard what they have. He sleeps.
  { verse: '32.1.5', lasts: 8, cues: [
    ['quay coast', 0, 0.4, { up: 0 }], [SHIP, 0, 0.3, { up: 0 }], [`jona ${SAILORS.join(' ')}`, 0, 0.25, { up: 0 }], [SHIP, 0.32, 0, { x: 0, z: 0.3 }],
    ['sky', 0, 1.4, 'storm'], ['air', 0.2, 1, { rain: 1 }],
    ['wave-1 wave-2', 0.2, 0.7, { up: 1 }, 'pop', 0.12], [SHIP, 0.5, 0.8, { up: 1 }, 'pop'],
    [SAILORS.join(' '), 1, 0.35, { up: 1 }, 'pop', 0.12], ['jona', 1.2, 0, { pose: 'sleeps', size: 0.5, face: 1 }], ['jona', 1.21, 0.3, { up: 1 }],
    ...CARGO.flatMap((name, i) => [[name, 1.7 + i * 0.75, 0, { up: 1 }], [name, 2.7 + i * 0.75, 0, { up: 0 }], [SAILORS[i % 3], 1.5 + i * 0.75, 0, { pose: 'lifts' }], [SAILORS[i % 3], 1.95 + i * 0.75, 0, { pose: 'stands' }]]),
    ['world', 0, 0, { at: 'hull', up: 60 }], ['world', 4.1, 1.5, { zoom: 2.3 }], ['world', 6.7, 1.2, { zoom: 1 }],
  ] },
  // They lift him over the side, and the sea is still.
  { verse: '32.1.15', lasts: 7.5, cues: [
    ['jona', 0, 0.2, { show: 0 }], [SHIP, 0, 0.7, { dx: 64 }],
    ['jona', 0.9, 0, { pose: 'lies', show: 1, size: 0.6, face: -1 }], [SAILORS.join(' '), 0.85, 0, { pose: 'lifts' }],
    ['fish', 1.3, 0, { up: 1, x: 0, dx: -128 }], ['fish', 1.35, 0.9, { y: 62 }, 'out'], ...opens('fish', 1.4, 0.6), ...splash(1, 1.35, -120, 0.8, 44), ...thump(1.4, 3),
    ['jona', 2.9, 0.12, { show: 0 }], ...snaps('fish', 2.94), ...thump(3.08, 5),
    ['fish/eye', 3.3, 0.08, { size: 0.12, wide: 6 }], ['fish/eye', 3.46, 0.1, { size: 1, wide: 1 }],
    ['air', 3.1, 0.5, { rain: 0 }], ['sky', 3.2, 2.2, 'morning'], ['wave-1', 3.2, 1.6, { y: 44 }], ['wave-2', 3.2, 1.6, { y: 80 }],
    ['fish', 3.8, 1.1, { y: 380 }, 'fall'], ...splash(2, 4.5, -112, 0.5, 70), ['fish', 5, 0, { up: 0 }],
    [SAILORS.join(' '), 3.9, 0, { pose: 'stands' }, 'smooth', 0.15], [SAILORS.join(' '), 5.4, 0, { pose: 'kneels' }, 'smooth', 0.25],
  ] },
  // Down, to the roots of the mountains.
  { verse: '32.2.7', lasts: 5.6, cues: [
    ['deep', 0, 0, { up: 1, show: 0 }], ['deep', 0.01, 0.6, { show: 1 }], [`${SHIP} wave-1 wave-2 ${SAILORS.join(' ')}`, 0.62, 0, { up: 0 }],
    ['shoal shoal-2', 0.3, 0.4, { up: 1 }], ['shoal', 0.3, 5, { x: 260 }, 'even'], ['shoal-2', 0.3, 5, { x: -240 }, 'even'],
    ['swims', 0.5, 0, { up: 1 }], ['swims', 0.5, 3.8, { x: 10, y: -120 }, 'out'], ['swims', 2.6, 1.4, { turn: -4 }],
    ['world', 0, 0, { zoom: 1 }], ['world', 0.1, 0, { at: 'swims', up: 92 }], ['world', 3.4, 2.1, { zoom: 3.4 }, 'fall'],
  ] },
  // Three days and three nights, seen through a small window.
  { verse: '32.2.3', lasts: 9.2, cues: [
    ['belly', 0, 0, { up: 1, show: 0 }], ['belly', 0.01, 0.35, { show: 1 }], ['inside', 0.05, 0, { up: 1, show: 0 }], ['inside', 0.06, 0.4, { show: 1 }], ['world', 0.36, 0, { zoom: 1 }], ['deep swims shoal shoal-2', 0.4, 0, { up: 0 }],
    ...[1.6, 3.4, 5.2].flatMap((at) => [['belly/day', at, 0.7, { show: 1 }], ['belly/ray', at, 0.7, { show: 0.5 }], ...(at < 5 ? [['belly/day', at + 0.95, 0.6, { show: 0 }], ['belly/ray', at + 0.95, 0.6, { show: 0 }]] : [])]),
    ['inside', 3.2, 0, { pose: 'prays' }],
    ['belly/ray', 6.4, 1, { show: 1 }], ['belly/glow', 6.4, 1.4, { show: 1 }], ['inside', 7.2, 0, { pose: 'sees' }],
    ['world', 0.5, 0, { at: 'inside', up: 200 }], ['world', 0.8, 3, { zoom: 1.24 }], ['world', 6.2, 2.6, { zoom: 1.06 }],
  ] },
  // The fish has had enough.
  { verse: '32.2.11', lasts: 7.2, cues: [
    ['belly inside', 0, 0.45, { show: 0 }], ['belly inside', 0.5, 0, { up: 0 }], ['beach', 0, 0, { up: 1 }], ['sky', 0, 0.2, 'dawn'], ['sky', 1, 3, 'day'], ['air', 1, 1, { birds: 0.8 }],
    ['fish', 0.6, 0, { up: 1, face: -1, x: 0, dx: -150, y: 330, turn: -8, z: 0.24 }], ['fish', 0.65, 1, { y: 34 }, 'out'], ...splash(1, 0.7, -150, 0.7),
    ...opens('fish', 1.8, 0.35), ['fish', 1.7, 0.3, { turn: -16 }], ['fish', 2.1, 0.2, { turn: 0 }, 'pop'],
    ['jona', 2.1, 0, { up: 1, show: 1, pose: 'lies', face: 1, size: 0.6 }], ['jona', 2.12, 0.7, { size: 1 }], ['jona', 2.95, 0, { pose: 'sits' }], ['weed', 2.95, 0, { up: 1, show: 1 }], ...thump(2.9, 5), ...puff(1, 2.88, 70, 0.05, 1),
    ...snaps('fish', 2.9), ['fish/eye', 3.7, 0.08, { size: 0.12, wide: 6 }], ['fish/eye', 3.95, 0.1, { size: 1, wide: 1 }], ['fish', 4.4, 1, { y: 360, turn: 12 }, 'fall'], ...splash(2, 4.9, -150, 0.45), ['fish', 5.5, 0, { up: 0 }],
    ['world', 0, 0, { at: 'jona', up: 60 }], ['world', 2.9, 0.9, { zoom: 1.24 }], ['world', 5, 1, { zoom: 1 }],
    // Up again, and this time to the right.
    ['jona', 4.7, 0, { pose: 'stands' }], ['weed', 5.1, 0.3, { show: 0 }], ['jona', 5.4, 0, { pose: 'walks' }], ['jona', 5.4, 1.75, { x: 200 }, 'even'], ['weed', 5.5, 0, { up: 0 }],
  ] },
  // The great city hears him, the king and the cattle too.
  { verse: '32.3.5', lasts: 9.8, cues: [
    ['beach', 0, 0.4, { up: 0 }], ['jona', 0, 0, { up: 0 }], ['sky', 0, 1.4, 'storm'], ['air', 0, 0.6, { birds: 0 }],
    ['nineveh', 0.05, 0.9, { up: 1 }, 'pop'], ['king', 0.7, 0.5, { up: 1 }, 'pop'], [`${FOLK.join(' ')} cow sackcloth`, 0.9, 0.45, { up: 1 }, 'pop', 0.09],
    ['jona', 1.3, 0, { x: -280, z: 0.05, pose: 'walks', face: 1, up: 1 }], ['jona', 1.3, 1.5, { x: -116 }, 'even'], ['jona', 2.8, 0, { pose: 'calls', face: -1 }],
    ...sound(3, { x: -116, dx: 26, y: -118, z: 0.05, size: 0.7, face: -1 }), ...sound(4.4, { x: -116, dx: 26, y: -118, z: 0.05, size: 0.7, face: -1 }),
    ...FOLK.flatMap((name, i) => [[name, 4 + i * 0.3, 0, { pose: 'sorry' }], [name, 4 + i * 0.3, 0.12, { y: -9 }, 'out'], [name, 4.12 + i * 0.3, 0.16, { y: 0 }, 'fall']]),
    ['sackcloth', 5.9, 0, { show: 1, y: -60 }], ['sackcloth', 5.9, 0.25, { y: 0 }, 'fall'],
    // He rises from his throne, and sits down in ashes.
    ['king', 6.3, 0, { pose: 'rises' }], ['king', 6.5, 0.8, { z: 0.38, steps: 1 }, 'even'], ['ash', 7.1, 0.3, { up: 1 }, 'pop'], ['king', 7.3, 0, { steps: 0, pose: 'sorry' }],
    ['world', 0, 0, { at: 'king', up: 110 }], ['world', 5.4, 1.8, { zoom: 1.34 }], ['world', 8.4, 1.3, { zoom: 1 }],
    ['jona', 5.6, 0, { pose: 'stands', face: 1 }], ['jona', 7.6, 0, { pose: 'sulks' }],
    ['sky', 7.2, 2, 'gold'],
  ] },
  // A plant for a day.
  { verse: '32.4.6', lasts: 9, cues: [
    [`${FOLK.join(' ')} cow sackcloth king ash`, 0, 0.3, { up: 0 }], ['nineveh', 0.05, 0.4, { up: 0 }], ['jona', 0, 0.2, { up: 0 }],
    ['plain', 0.1, 0.5, { up: 1 }], ['far-nineveh', 0.3, 0.7, { up: 1 }, 'pop'], ['hill', 0.1, 0.6, { up: 1 }, 'pop'], ['sky', 0, 1, 'noon'],
    ['jona', 0.6, 0, { x: 0, dx: 4, z: 0.05, pose: 'sulks', face: 1 }], ['jona', 0.62, 0.4, { up: 1 }, 'pop'], ['jona', 1.4, 0, { pose: 'mourns' }],
    ['plant', 1.3, 0, { up: 1 }], ['plant/stem', 1.3, 1.3, { size: 1 }, 'out'], ...LEAVES.map((n) => [`plant/leaf-${n}`, 1.8 + n * 0.16, 0.5, { size: 1 }, 'pop']),
    ['jona', 3.2, 0, { pose: 'cheers' }], ['jona', 3.2, 0.16, { y: -14 }, 'out'], ['jona', 3.36, 0.2, { y: 0 }, 'fall'], ['jona', 4.1, 0, { pose: 'sits' }],
    ['sky', 3.9, 0.9, 'starry'], ['sky', 5, 1, 'dawn'],
    ['worm', 5, 0.3, { up: 1 }, 'pop'],
    ...LEAVES.flatMap((n) => [[`plant/leaf-${n}`, 6.4 + n * 0.09, 0.5, { show: 0, turn: DROOPS[n - 1] }], [`plant/dry-${n}`, 6.4 + n * 0.09, 0.5, { show: 1, turn: DROOPS[n - 1] }]]), ['plant/stem', 6.5, 1, { turn: -5 }],
    ['sky', 6.6, 0.9, 'noon'], ['worm', 8.2, 0.2, { up: 0 }],
    ['jona', 7.2, 0, { pose: 'mourns' }], ['jona', 8, 0, { pose: 'sulks' }],
    ['world', 0, 0, { zoom: 1, at: 'plant', up: 120 }], ['world', 4.8, 1, { zoom: 1.3 }], ['world', 7.6, 1.2, { zoom: 1 }],
  ] },
  // And the city lies there with its lamps lit, with all who live in it, and much cattle.
  { verse: '32.4.11', lasts: 7.4, cues: [
    ['plant', 0.1, 0.5, { up: 0 }], ['sky', 0, 1.8, 'evening'], ['sky', 2, 2.4, 'night'],
    ['jona', 0.7, 0, { pose: 'looks' }], ['jona', 0.8, 0.9, { dx: -62 }],
    ['far-nineveh/light', 1.2, 1.4, { show: 1 }], ['child-1 child-2 far-cow', 0.4, 0.4, { up: 1 }, 'pop', 0.1],
    ['world', 0, 0, { at: 'far-nineveh', up: 70 }], ['world', 0.9, 3, { zoom: 2.5 }], ['world', 5.4, 1.8, { zoom: 1.15 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
const between = (a, b, t) => a + (b - a) * t;
/** Along a bow, from here to there. */
const thrown = (from, to, high, t) => [between(from[0], to[0], t), between(from[1], to[1], t) - high * 4 * t * (1 - t)];

export function moves({ time, beat, since, during, of }) {
  // The storm grows, and is gone at once.
  const rages = beat === STORM ? during(STORM, 0.2, 1.6) : beat === FISH ? 1 - during(FISH, 3.05, 0.9) : 0;
  const heaves = beat === HARBOUR ? 0.14 : 0.16 + 0.84 * rages;
  for (const part of ['sail', 'hull']) {
    of(part).y += 20 * heaves * swing(time, 1.9);
    of(part).turn += 8.5 * heaves * swing(time, 1.45, 0.8);
  }
  of('sail/sail').wide = 1 + (0.03 + 0.05 * rages) * swing(time, 3 + 3 * rages);
  of('sail/flag').turn += (7 + 12 * rages) * swing(time, 5 + 5 * rages);
  of('hull/hold').show = beat === STORM || beat === FISH ? 1 : 0.999;
  ['wave-1', 'wave-2'].forEach((name, i) => {
    of(name).dx = (((time * (34 + 58 * rages) * (i ? 1 : -1)) % 90) + 90) % 90 - 45;
    of(name).y += (7 + 13 * rages) * swing(time, 1.9, 0.9 + i * 1.6);
  });

  // Those on board.
  if (beat === HARBOUR || beat === STORM || beat === FISH) {
    // They come together to lift him.
    const near = during(FISH, 0.1, 0.7);
    [[-88, -118], [70, -66], [116, -14]].forEach(([from, to], i) => aboard(of, 'hull', SAILORS[i], between(from, to, near), DECK));
    const held = during(FISH, 0.9, 0.35);
    const falls = during(FISH, 2.35, 0.6);
    if (beat === HARBOUR && since >= 4.45) {
      // A leap from the quay.
      const it = of('jona');
      const from = { x: it.x, dx: it.dx, y: it.y, z: it.z };
      it.y = 0;
      aboard(of, 'hull', 'jona', 10, DECK);
      const leaps = during(HARBOUR, 4.45, 0.45);
      for (const key of ['x', 'dx', 'y', 'z']) it[key] = between(from[key], it[key], leaps);
      it.y -= 150 * leaps * (1 - leaps);
    } else if (beat === STORM) aboard(of, 'hull', 'jona', ...HOLD);
    else if (beat === FISH && since >= 0.9) {
      aboard(of, 'hull', 'jona', -66, between(DECK - 40, DECK - 104, held));
      const it = of('jona');
      if (falls > 0) {
        const [x, y] = thrown([it.dx, it.y], [-118, -128], 46, falls);
        Object.assign(it, { dx: x, y, turn: it.turn - 100 * falls, size: between(0.6, 0.34, falls), z: 0.23 });
      }
    }
  }
  if (beat === STORM) {
    CARGO.forEach((name, i) => {
      const t = Math.min(Math.max((since - 1.7 - i * 0.75) / 1, 0), 1);
      const left = i % 2 === 0;
      const [x, y] = thrown([left ? -88 : 96, -150], [left ? -270 : 280, 60], 90, t);
      Object.assign(of(name), { x: 0, dx: x, y, z: 0.27, size: 0.62, turn: (left ? -1 : 1) * 420 * t });
    });
    // He breathes. It is quite dry down there.
    of('jona').size *= 1 + 0.025 * swing(time, 2.2);
  }

  for (const [fish, quick] of [['fish', 5], ['swims', 6]]) {
    of(`${fish}/tail`).wide = 0.86 + 0.14 * swing(time, quick);
    of(`${fish}/tail`).turn += 8 * swing(time, quick, 0.6);
    of(`${fish}/fin`).turn += 16 * swing(time, quick * 0.7);
  }
  if (beat === DEEP) {
    of('swims').y += 9 * swing(time, 2.4);
    of('deep/weed-l').turn += 5 * swing(time, 1.1);
    of('deep/weed-r').turn += 5 * swing(time, 1.1, 1.4);
    of('deep/light').x += 14 * swing(time, 0.5);
  }
  if (beat === BELLY) {
    // The fish swims, and the room with it.
    of('belly/raft').turn += 2.4 * swing(time, 1.3);
    of('inside').turn += 2.4 * swing(time, 1.3);
    of('belly/ribs').size = 1 + 0.012 * swing(time, 1.7);
    of('belly/pool').y += 5 * swing(time, 1.3, 1);
  }
  // Out of the fish: a long bow, and the sand.
  if (beat === 5) {
    const flies = during(5, 2.1, 0.8);
    if (since >= 2.1 && since < 2.9) {
      const [x, y] = thrown([-8, -44], [62, 0], 112, flies);
      Object.assign(of('jona'), { x: 0, dx: x, y, z: 0.12, turn: 450 * flies });
    } else if (since >= 2.9 && since < 5.4) Object.assign(of('jona'), { x: 0, dx: 62, z: 0.06 });
    else if (since >= 5.4) of('jona').dx = 62;
    Object.assign(of('weed'), { x: 0, dx: 62, z: 0.06, y: since < 4.7 ? -100 : -136, turn: 8 * swing(time, 5) });
  }
  if (beat === CITY) {
    of('jona').turn += since > 2.8 && since < 5.6 ? 2 * swing(time, 6) : 0;
  }
  if (beat === PLANT) {
    // Up the stem it goes, by bites.
    const climbs = during(PLANT, 5.2, 1.1);
    Object.assign(of('worm'), { x: -14, dx: between(-86, -96, climbs), y: between(6, -86, climbs), turn: between(0, -84, Math.min(climbs * 4, 1)) });
    of('worm/body').wide = 0.86 + 0.14 * swing(time, 13);
    of('worm/head').turn += climbs >= 1 && since < 7.4 ? 16 * swing(time, 17) : 0;
    LEAVES.forEach((n) => { of(`plant/leaf-${n}`).turn += 2.4 * swing(time, 1.6, n * 0.9); });
  }
  if (beat === MERCY) {
    ['child-1', 'child-2'].forEach((name, i) => {
      const round = since * 1.5 + i * 2.6;
      Object.assign(of(name), { x: 66 + 40 * Math.cos(round), z: 1.68 + 0.04 * Math.sin(round), face: Math.sin(round) > 0 ? -1 : 1 });
      of(name).y -= 8 * Math.abs(swing(time, 8, i));
    });
  }
}
