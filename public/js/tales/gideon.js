// Gideon, Judges 6–7, as it is told at its stop on the walk (docs/claude/vandring.md).
// He threshes his wheat down in a winepress, so that nobody shall see him, and ends on the open
// hill. The army becomes smaller and smaller. The loaf that rolls into the camp is the dream he
// heard told on the other side of a tent. The camp runs, and nobody fights.

import { DUST, puff, thump, VOICE, sound } from '../walk-kit.js';

const [PRESS, WET, DRY, MANY, , DREAM, TORCHES, RUNS, REST] = [0, 1, 2, 3, 4, 5, 6, 7, 8];
/** Thirty-two, for each thousand of them: [x, how far away]. The ten who are not afraid. */
const MEN = Array.from({ length: 32 }, (_, i) => [[-262, -188, -114, -40, 34, 108, 182, 256][i % 8] + (i >> 3) * 17 - 24, [0.44, 0.64, 0.86, 1.08][i >> 3]]);
const STAYS = [1, 5, 10, 12, 15, 18, 21, 24, 27, 30];
const M = MEN.map((_, i) => `man-${i + 1}`);
const leaves = M.filter((_, i) => !STAYS.includes(i));
/** At the brook: those who fall on their knees, and three who lift the water to the mouth. */
const DRINKS = [-268, -208, -148, -30, 34, 98, 222, 282];
const LAPS = [-92, 4, 160];
/** Those with Gideon on the ridge, on each side of him: [x, how far away]. */
const MATES = [[-164, 0.2], [-102, 0.34], [104, 0.34], [166, 0.18]];
/** Those who run, and which way: [drawing, from, to, how far away, when]. */
const FLEES = [['flee-1', -30, 460, 0.34, 0.7], ['flee-2', 50, -460, 0.42, 0.9], ['flee-3', 60, 460, 0.52, 1.5], ['flee-4', -90, -460, 0.58, 0.5], ['flee-5', -130, 460, 0.66, 1.1], ['flee-6', 150, -460, 0.7, 1.3]];
const HOST = 'gideon mate-1 mate-2 mate-3 mate-4';
const KINDS = ['man', 'shepherd', 'man5', 'farmer', 'man3', 'servant'];
/** The horns of the others, from the other side. */
const answer = (at, size) => sound(at, { dx: -210, y: -130, z: 0.2, size }).map(([name, ...cue]) => [name.replace('voice', 'voice-2'), ...cue]);
/** One stroke with the staff: up, and down. */
const strokes = [0.9, 1.7, 5];
const beats9 = [1, 1.8, 2.6, 3.4, 4.2, 5];
const stroke = (at, x, z) => [['gideon', at - 0.2, 0.2, { turn: -7 }], ['gideon', at, 0.12, { turn: 8 }, 'fall'], ['gideon', at + 0.14, 0.3, { turn: 0 }], ['chaff-1', at + 0.1, 0, { up: 1, x: 0, dx: x + 40, y: -70, z, size: 0.5, show: 1, turn: 0 }], ['chaff-1', at + 0.11, 0.55, { y: -128, size: 1.1 }, 'out'], ['chaff-1', at + 0.4, 0.3, { show: 0 }]];

export const cast = {
  ...DUST, ...VOICE, voice: { ...VOICE.voice, over: 5 }, 'voice-2': { like: 'voice', limbs: true, over: 5 },
  hills: { is: 'joseph-sold/hills', behind: true, sharp: 0.6, travels: 30 }, field: { behind: true, lit: 'dew', sharp: 0.6, travels: 20 }, oak: { is: 'oak', behind: true, limbs: false }, press: { over: 6 }, 'chaff-1': { over: 9 }, raid: { is: 'camels', behind: true },
  gideon: { is: { stands: 'gideon.stand', threshes: 'gideon.strike+staff', waits: 'gideon.sit', bends: 'gideon.bend', glad: 'gideon.raise', blows: 'gideon.blow+shofar', carries: 'gideon.walk+jar', kneels: 'gideon.kneel', bows: 'gideon.bow', points: 'gideon.point', walks: 'gideon.walk', shows: 'gideon.raise+shofar+torch', holds: 'gideon.hold', wrings: 'gideon.reach' }, over: 4, shadow: 30, sharp: 1.2 },
  angel: { is: { sits: 'angel.sit', talks: 'angel.talk', points: 'angel.point' }, over: 3, shadow: 34 }, glow: { is: 'jesus-birth/glow', over: 1, sharp: 0.5 }, mighty: { over: 14 }, least: { over: 14 },
  floor: { behind: true, over: -2 }, fleece: { over: 6 }, bowl: { over: 8 }, 'drop-1': { over: 7 }, 'drop-2': { like: 'drop-1', over: 7 }, 'drop-3': { like: 'drop-1', over: 7 }, 'drop-4': { like: 'drop-1', over: 7 },
  ...Object.fromEntries(M.map((name, i) => [name, i < 6 ? { is: { stands: `${KINDS[i]}.stand`, walks: `${KINDS[i]}.walk` }, over: i % 3, shadow: 28 } : { like: `man-${(i % 6) + 1}`, limbs: true, over: i % 3, shadow: 28 }])),
  brook: { behind: true, sharp: 0.6 }, ...Object.fromEntries(DRINKS.map((_, i) => [`drinks-${i + 1}`, i < 4 ? { is: { bows: `${KINDS[i + 1]}.bow`, goes: `${KINDS[i + 1]}.walk` }, over: 1, shadow: 40 } : { like: `drinks-${i - 3}`, limbs: true, over: 1, shadow: 40 }])), ...Object.fromEntries(LAPS.map((_, i) => [`laps-${i + 1}`, { is: { kneels: `${['man5', 'shepherd', 'man3'][i]}.kneel`, stands: `${['man5', 'shepherd', 'man3'][i]}.guard+shofar` }, over: 2, shadow: 30 }])),
  camp: { behind: true, lit: 'fires', sharp: 0.7, travels: 20 }, tent: { is: 'joseph-sold/tent', behind: true, lit: 'glow' }, purah: { is: { kneels: 'servant.kneel', stands: 'servant.stand' }, over: 3, shadow: 28 }, teller: { is: { tells: 'man8.sittalk:purple/gold,turban', starts: 'man8.raise:purple/gold,turban' }, over: 3, shadow: 34 }, friend: { is: { listens: 'merchant2.sit', starts: 'merchant2.raise' }, over: 4, shadow: 34 }, blaze: { is: 'campfire', over: 5 }, cake: { over: 14 },
  jar: { over: 8 }, ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`shard-${n}`, n === 1 ? { over: 9 } : { like: 'shard-1', over: 9 }])), 'flank-1': { sharp: 0.8 }, 'flank-2': { like: 'flank-1' }, rear: { sharp: 0.8 }, torch: { over: 7 },
  ...Object.fromEntries(MATES.map((_, i) => [`mate-${i + 1}`, { is: { carries: `${KINDS[i + 1]}.walk+jar`, blows: `${KINDS[i + 1]}.blow+shofar`, shows: `${KINDS[i + 1]}.raise+shofar+torch` }, over: 2, shadow: 30 }])),
  ...Object.fromEntries(FLEES.map(([name], i) => [name, i < 2 ? { over: 1 } : { like: `flee-${(i % 2) + 1}`, over: 1 }])),
  heap: { is: 'joseph-pharaoh-dreams/heap', over: 2 }, 'kid-1': { is: 'child3.dance', limbs: false, over: 5, shadow: 24 }, 'kid-2': { is: 'girl.dance', limbs: false, over: 5, shadow: 24 }, lamb: { is: 'lambstand', over: 6, shadow: 24 },
};

export const first = {
  hills: { z: 1.3 }, field: { z: 0.7 }, 'field/dew': { show: 0 }, oak: { x: 40, dx: 92, z: 0.66, size: 1.7 }, press: { dx: -58, z: 0.24 }, 'chaff-1': { z: 0.23 }, raid: { x: -340, y: -96, z: 1.24, size: 1.1 },
  gideon: { dx: -56, y: -22, z: 0.26, pose: 'threshes' }, angel: { dx: 118, z: 0.5, show: 0, pose: 'sits' }, glow: { dx: 118, y: -70, z: 0.52, size: 0.36, show: 0 }, mighty: { dx: 50, y: -186, z: 0.3, size: 0.1 }, least: { dx: 0, y: -186, z: 0.26, size: 0.1 },
  floor: { dx: 0, z: 0.3 }, fleece: { dx: 14, z: 0.27 }, 'fleece/wet': { show: 0 }, bowl: { dx: 90, z: 0.215, size: 0.92 }, 'bowl/water': { y: 24, size: 0.4 }, ...Object.fromEntries([1, 2, 3, 4].map((n) => [`drop-${n}`, { dx: 30, y: -84, z: 0.22 }])),
  ...Object.fromEntries(MEN.map(([x, z], i) => [M[i], { x, z, pose: 'stands' }])), brook: { z: 0.3 }, ...Object.fromEntries(DRINKS.map((x, i) => [`drinks-${i + 1}`, { x, z: 0.33 + (i % 2) * 0.05, pose: 'bows', face: i % 3 === 1 ? -1 : 1 }])), ...Object.fromEntries(LAPS.map((x, i) => [`laps-${i + 1}`, { x, z: 0.34, pose: 'kneels', face: i === 2 ? -1 : 1 }])),
  camp: { z: 1.05 }, tent: { dx: 112, z: 0.5, size: 0.92 }, purah: { dx: -126, z: 0.24, pose: 'kneels' }, teller: { dx: 108, z: 0.34, face: -1, pose: 'tells' }, friend: { dx: 26, z: 0.35, pose: 'listens' }, blaze: { dx: 66, z: 0.3, size: 0.6 }, cake: { dx: 16, y: -158, z: 0.3, size: 0.1 },
  jar: { dx: 26, z: 0.115 }, 'flank-1': { x: -232, z: 1 }, 'flank-2': { x: 290, z: 1, face: -1 }, rear: { dx: 28, z: 1.01 }, torch: { dx: 26, y: -62, z: 0.12, size: 0.6 }, ...Object.fromEntries(MATES.map(([dx, z], i) => [`mate-${i + 1}`, { dx, z, pose: 'carries', face: i < 2 ? 1 : -1 }])),
  ...Object.fromEntries(FLEES.map(([name, x, to, z]) => [name, { x, z, size: 1.3, face: to > x ? 1 : -1 }])), heap: { dx: 4, z: 0.3, size: 0.42 }, 'kid-1': { dx: 74, z: 0.2 }, 'kid-2': { dx: 140, z: 0.24, face: -1 }, lamb: { dx: -138, z: 0.16, size: 1.2 },
  world: { far: 0, bare: 1 }, air: {}, sky: { is: 'day' },
};

const put = (name, at, to) => [name, at, 0, { x: 0, dx: 0, y: 0, size: 1, face: 1, turn: 0, jumps: 0, show: 1, fall: 0, ...to }];

export const beats = [
  // «The LORD is with you, mighty warrior», to one who hides.
  { verse: '7.6.12', lasts: 9.6, cues: [
    ['hills', 0, 0.6, { up: 1 }], ['field', 0.1, 0.5, { up: 1 }], ['oak', 0.2, 0.6, { up: 1 }, 'pop'], ['press', 0.3, 0.5, { up: 1 }, 'pop'], ['gideon', 0.6, 0.35, { up: 1 }], ...strokes.slice(0, 2).flatMap((at) => stroke(at, -56, 0.23)), ['world', 0, 0, { at: 'press', up: 110 }], ['world', 0.6, 1.2, { zoom: 1.14 }],
    // They came like locusts. He waits until they have gone by.
    ['raid', 1.9, 0, { up: 1 }], ['raid', 1.9, 3.1, { x: 360 }, 'even'], ['gideon', 2.2, 0, { pose: 'bends' }], ['gideon', 2.2, 0.16, { y: 0 }, 'fall'], ['gideon', 2.36, 0, { pose: 'bows' }], ['gideon', 3.3, 0, { pose: 'kneels', y: -8 }], ['gideon', 3.3, 0.35, { y: -46 }], ['gideon', 3.75, 0.12, { y: -8 }, 'fall'], ['gideon', 3.87, 0, { pose: 'bows' }], ['raid', 5, 0, { up: 0 }], ['gideon', 4.9, 0, { pose: 'stands', y: 0 }], ['gideon', 4.9, 0.4, { y: -22 }],
    ['angel glow', 4.6, 0, { up: 1 }], ['angel', 4.6, 0.7, { show: 1 }], ['glow', 4.6, 0.8, { show: 0.8 }], ['angel', 5.5, 0, { pose: 'talks' }], ['mighty', 5.6, 0, { up: 1 }], ['mighty', 5.6, 0.4, { size: 0.9 }, 'pop'],
    ['gideon', 6.1, 0, { face: -1 }], ['gideon', 6.5, 0, { face: 1 }], ['mighty', 7, 0.25, { size: 0.1, up: 0 }], ['least', 7.1, 0, { up: 1 }], ['least', 7.1, 0.4, { size: 0.9 }, 'pop'], ['least/me', 7.8, 0.14, { y: -12 }, 'out'], ['least/me', 7.94, 0.14, { y: 0 }, 'fall'], ['least', 9, 0.25, { size: 0.1, up: 0 }], ['angel', 8.4, 0, { pose: 'points', face: -1 }],
  ] },
  // Wet on the fleece, and dry all around it.
  { verse: '7.6.38', lasts: 6.4, cues: [
    ['oak press angel glow gideon', 0, 0.3, { up: 0 }], ['sky', 0, 0.8, 'night'], ['world', 0, 0.6, { night: 0.15 }], ['world', 0.4, 0.6, { zoom: 1.15, at: 'fleece', up: 60 }], ['floor', 0.2, 0.4, { up: 1 }], ['fleece', 0.4, 0.4, { up: 1 }, 'pop'], put('gideon', 0.4, { dx: -84, z: 0.3, pose: 'waits' }), ['gideon', 0.45, 0.35, { up: 1 }],
    ['fleece/wet', 1, 1, { show: 1 }], ['sky', 1.7, 0.9, 'dawn'], ['world', 1.7, 0.9, { night: 0 }], ['bowl', 2.2, 0.35, { up: 1 }, 'pop'], ['gideon', 2.3, 0, { pose: 'bends' }], ['gideon', 2.3, 0.4, { dx: -34, z: 0.26 }],
    // He wrings it, and it is a whole bowl.
    ['fleece', 2.7, 0.5, { dx: 90, y: -66, z: 0.225 }], ['gideon', 2.9, 0, { pose: 'wrings' }], ['gideon', 2.8, 0.4, { dx: 48, z: 0.27 }], ['fleece', 3.2, 0.5, { wide: 0.46, turn: 8 }], ['fleece', 3.8, 0.5, { wide: 0.34, turn: -8 }], ['bowl/water', 3.4, 1.3, { y: 0, size: 1 }],
    ...[3.3, 3.5, 3.75, 3.95, 4.15, 4.35].flatMap((at, i) => [[`drop-${(i % 4) + 1}`, at, 0, { up: 1, dx: 90 + [-14, 10, -4, 16, 2, -10][i], y: -62 }], [`drop-${(i % 4) + 1}`, at, 0.3, { y: -24 }, 'fall'], [`drop-${(i % 4) + 1}`, at + 0.31, 0, { up: 0 }]]),
    ['fleece/wet', 3.6, 1, { show: 0 }], ['fleece', 4.7, 0.4, { wide: 1, turn: 0, y: 0, dx: 14, z: 0.27 }], ['gideon', 4.8, 0.3, { dx: 20 }], ['gideon', 5, 0, { pose: 'glad' }], ['gideon', 5, 0.16, { y: -16 }, 'out'], ['gideon', 5.16, 0.16, { y: 0 }, 'fall'],
  ] },
  // And the other way round.
  { verse: '7.6.40', lasts: 5.4, cues: [
    ['bowl', 0, 0.3, { up: 0 }], ['sky', 0, 0.7, 'night'], ['world', 0, 0.6, { night: 0.15 }], ['gideon', 0, 0, { pose: 'waits' }], ['gideon', 0, 0.4, { dx: -96, z: 0.3 }], ['field/dew', 0.6, 1, { show: 1 }], ['sky', 1.5, 0.9, 'morning'], ['world', 1.5, 0.9, { night: 0 }],
    // Cold feet.
    ['gideon', 2.2, 0, { pose: 'walks' }], ['gideon', 2.2, 1, { dx: -46, z: 0.24, jumps: 18 }, 'even'], ...[2.3, 2.6, 2.9, 3.1].flatMap((at, i) => [[`drop-${i + 1}`, at, 0, { up: 1, dx: -88 + i * 16, y: -4, z: 0.2, turn: 0 }], [`drop-${i + 1}`, at, 0.2, { y: -46 }, 'out'], [`drop-${i + 1}`, at + 0.2, 0.2, { y: 0 }, 'fall'], [`drop-${i + 1}`, at + 0.4, 0, { up: 0 }]]), ['gideon', 3.2, 0, { pose: 'holds', jumps: 0 }],
    ['fleece', 3.2, 0.5, { dx: -40, y: -66, z: 0.22, size: 0.7 }], ['gideon', 3.2, 0.4, { dx: -40 }], ...puff(1, 3.8, -40, 0.21, 0.4), ['fleece', 3.8, 0.12, { size: 0.82 }, 'out'], ['fleece', 3.95, 0.2, { size: 0.7 }], ['gideon', 4, 0.16, { y: -12 }, 'out'], ['gideon', 4.16, 0.16, { y: 0 }, 'fall'],
  ] },
  // «Anyone who is afraid may turn back.»
  { verse: '7.7.3', lasts: 5.8, cues: [
    ['fleece floor', 0, 0.3, { up: 0 }], ['field/dew', 0, 0.5, { show: 0 }], ['sky', 0, 0.6, 'day'], ['world', 0, 0.4, { zoom: 1 }], ['gideon', 0.1, 0, { pose: 'blows' }], ['gideon', 0.1, 0.4, { dx: -20, z: 0.14 }], ...sound(0.5, { dx: 110, y: -140, z: 0.13, face: -1, size: 0.9 }),
    [M.join(' '), 0.6, 0.35, { up: 1 }, 'pop', 0.022], ['gideon', 2, 0, { pose: 'stands' }],
    ...leaves.flatMap((name, i) => { const [x] = MEN[M.indexOf(name)]; const at = 2.7 + ((i * 5) % 11) * 0.07; return [[name, at, 0, { pose: 'walks', face: x < 0 ? -1 : 1 }], [name, at, 2.1, { x: x < 0 ? x - 420 : x + 420 }, 'even'], [name, at + 2.1, 0, { up: 0 }]]; }), ['gideon', 3.6, 0, { face: -1 }], ['gideon', 4.3, 0, { face: 1 }],
  ] },
  // Three hundred lifted the water to the mouth.
  { verse: '7.7.6', lasts: 6.6, cues: [
    [M.filter((_, i) => STAYS.includes(i)).join(' '), 0, 0.3, { up: 0 }], ['brook', 0.1, 0.5, { up: 1 }], ['gideon', 0.1, 0.5, { dx: 66, z: 0.52 }], ['gideon', 0.6, 0, { pose: 'points', face: -1 }], [DRINKS.map((_, i) => `drinks-${i + 1}`).join(' '), 0.5, 0.35, { up: 1 }, 'smooth', 0.06], [LAPS.map((_, i) => `laps-${i + 1}`).join(' '), 0.7, 0.35, { up: 1 }, 'pop', 0.12],
    ['world', 1.4, 0, { at: 'laps-2', up: 50 }], ['world', 1.6, 1, { zoom: 1.16 }],
    // The others go home, each to his tent.
    ...DRINKS.flatMap((x, i) => { const at = 3.1 + i * 0.09; return [[`drinks-${i + 1}`, at, 0, { pose: 'goes', face: x < 0 ? -1 : 1 }], [`drinks-${i + 1}`, at, 1.9, { x: x < 0 ? x - 400 : x + 400 }, 'even'], [`drinks-${i + 1}`, at + 1.9, 0, { up: 0 }]]; }),
    ...LAPS.flatMap((_, i) => [[`laps-${i + 1}`, 4.3 + i * 0.16, 0, { pose: 'stands' }], [`laps-${i + 1}`, 4.3 + i * 0.16, 0.14, { y: -14 }, 'out'], [`laps-${i + 1}`, 4.44 + i * 0.16, 0.14, { y: 0 }, 'fall']]), ['gideon', 4.8, 0, { pose: 'stands' }], ['world', 4.4, 1, { zoom: 1 }],
  ] },
  // «A round loaf came rolling into the camp.»
  { verse: '7.7.13', lasts: 9.6, cues: [
    ['brook gideon laps-1 laps-2 laps-3 hills field', 0, 0.3, { up: 0 }], ['sky', 0, 0.8, 'starry'], ['world', 0, 0.8, { night: 0.25, at: 'tent', up: 80 }], ['camp', 0.1, 0.7, { up: 1 }],
    // As many as the sand on the shore.
    ['tent', 1.5, 0.5, { up: 1 }, 'pop'], ['tent/glow', 1.5, 0, { show: 0.8 }], ['teller friend blaze', 1.8, 0.4, { up: 1 }, 'pop', 0.12], put('gideon', 1.8, { dx: -400, z: 0.2, pose: 'kneels' }), ['gideon purah', 1.8, 0, { up: 1 }], ['purah', 1.8, 0, { dx: -440 }], ['gideon', 1.9, 0.9, { dx: -86, steps: 1 }, 'even'], ['purah', 2, 0.9, { dx: -142, steps: 1 }, 'even'], ['gideon purah', 2.9, 0, { steps: 0 }],
    ['cake', 3, 0, { up: 1 }], ['cake', 3, 0.4, { size: 0.92 }, 'pop'], ['cake/loaf', 3.8, 0.9, { x: 66, y: 62, turn: 420 }, 'fall'], ['cake/loaf', 4.7, 0.3, { x: 128, y: 62, turn: 640 }, 'even'], ['cake/tent', 4.92, 0.35, { turn: 172, y: -58, x: 8 }, 'out'], ['cake/tent', 5.27, 0.25, { y: -28, size: 0.82 }, 'fall'], ['cake/loaf', 5, 0.5, { x: 122, turn: 690 }, 'out'], ...thump(5.55, 4),
    ['friend', 5.6, 0, { pose: 'starts' }], ['friend', 5.6, 0.16, { y: -18 }, 'out'], ['friend', 5.76, 0.16, { y: 0 }, 'fall'], ['cake', 6.8, 0.25, { size: 0.1, up: 0 }], ['gideon', 6.6, 0, { pose: 'bows' }], ['gideon', 8.1, 0, { pose: 'walks', face: -1 }], ['purah', 8.1, 0, { pose: 'stands', face: -1 }], ['gideon purah', 8.2, 1.2, { dx: -420 }, 'even', 0.1],
  ] },
  // Torches inside the jars. They blew the horns, and broke the jars.
  { verse: '7.7.20', lasts: 11.8, cues: [
    ['tent teller friend blaze purah', 0, 0.3, { up: 0 }], ['sky', 0, 0.8, 'silent'], ['world', 0, 0.8, { night: 0.36, at: 'jar', up: 90 }], put('gideon', 0.1, { dx: -26, z: 0.13, pose: 'points' }), ['gideon', 0.2, 0.35, { up: 1 }], ['jar', 0.3, 0.35, { up: 1 }, 'pop'], ['jar/light', 0.3, 0, { show: 0 }], ['torch', 0.5, 0.35, { up: 1 }, 'pop'],
    // The light goes down into it, and it is dark.
    ['torch', 1.1, 0.6, { y: -2 }], ['gideon', 1.45, 0, { pose: 'holds' }], ['torch/glow', 1.4, 0.3, { show: 0 }], ['torch', 1.7, 0, { up: 0 }], ['jar/light', 1.5, 0.3, { show: 1 }], ['world', 1.4, 0.7, { night: 0.55, at: 'gideon', up: 100 }], ['gideon', 2.1, 0, { pose: 'carries' }], ['jar', 2.1, 0, { up: 0 }], ['gideon', 2.2, 0.6, { dx: 0 }, 'even'],
    ...MATES.flatMap(([dx], i) => [[`mate-${i + 1}`, 2 + i * 0.15, 0, { up: 1, dx: dx + (dx < 0 ? -260 : 260) }], [`mate-${i + 1}`, 2 + i * 0.15, 1.4, { dx }, 'even']]), ['world', 3.4, 1, { zoom: 1.12 }],
    ['gideon', 4.3, 0, { pose: 'blows' }], ...sound(4.4, { dx: 120, y: -140, z: 0.11, face: -1, size: 1 }), ...MATES.map((_, i) => [`mate-${i + 1}`, 4.9 + i * 0.12, 0, { pose: 'blows' }]), ...answer(5.1, 1),
    // The light that was in them.
    ['jar', 6, 0, { up: 1, dx: -34, y: -96, z: 0.09, size: 0.9 }], ['jar', 6.05, 0.35, { y: -6, turn: 40 }, 'fall'], ['jar', 6.4, 0, { up: 0 }], ...[1, 2, 3, 4, 5].flatMap((n) => [[`shard-${n}`, 6.4, 0, { up: 1, dx: -34, y: -10, z: 0.08, show: 1, turn: n * 60 }], [`shard-${n}`, 6.41, 0.5, { dx: -34 + (n - 3) * 34, turn: n * 200 }, 'out'], [`shard-${n}`, 6.41, 0.25, { y: -52 + Math.abs(n - 3) * 10 }, 'out'], [`shard-${n}`, 6.66, 0.25, { y: -2 }, 'fall']]), ...thump(6.4, 6),
    ['gideon', 6.4, 0, { pose: 'shows' }], ['world', 6.4, 0.7, { night: 0.28, zoom: 1 }], ...MATES.map((_, i) => [`mate-${i + 1}`, 6.7 + i * 0.14, 0, { pose: 'shows' }]), ['flank-1 rear flank-2', 7, 0.5, { up: 1 }, 'smooth', 0.45],
    [HOST, 8.6, 0, { jumps: 7 }], ...sound(8.6, { dx: 120, y: -140, z: 0.11, face: -1, size: 1.1 }), ...answer(8.8, 1.1), [HOST, 10.8, 0, { jumps: 0 }],
  ] },
  // They stood still, each in his place, and the whole camp ran.
  { verse: '7.7.21', lasts: 6.6, cues: [
    // Over their heads, and down to the tents.
    [`${HOST} shard-1 shard-2 shard-3 shard-4 shard-5`, 0, 0.8, { y: 190 }, 'fall'], [`${HOST} shard-1 shard-2 shard-3 shard-4 shard-5`, 0.8, 0, { up: 0 }], ['world', 0, 1.1, { zoom: 1.12, at: 'camp', up: 120, night: 0.12 }], ['camp', 0, 1.1, { z: 0.76 }], ['flank-1', 0, 1.1, { x: -190, z: 0.72 }], ['flank-2', 0, 1.1, { x: 246, z: 0.72 }], ['rear', 0, 1.1, { z: 0.73 }],
    ...FLEES.flatMap(([name, from, to, , at]) => [[name, at, 0, { up: 1, jumps: 12 }], [name, at, 0.6, { x: from - (to - from) * 0.14 }, 'even'], [name, at, 0, { face: to > from ? -1 : 1 }], [name, at + 0.6, 0, { face: to > from ? 1 : -1 }], [name, at + 0.6, 3.1, { x: to }, 'even'], [name, at + 3.7, 0, { up: 0 }]]), ['camp/fires', 1.2, 2, { show: 0 }], ['camp/tents', 2, 2.6, { show: 0.1 }], ...[[1, 0.9, -80, 0.5], [2, 1.4, 90, 0.4], [3, 1.9, -10, 0.36], [4, 2.4, 150, 0.6]].flatMap(([n, at, x, z]) => puff(n, at, x, z, 1)),
    ['sky', 3.8, 2.2, 'dawn'], ['world', 4, 2, { night: 0, zoom: 1 }], ['flank-1 flank-2 rear', 5, 1.2, { show: 0.4 }],
  ] },
  // And the land had rest for forty years.
  { verse: '7.8.28', lasts: 6.8, cues: [
    ['camp flank-1 rear flank-2', 0, 0.3, { up: 0 }], ['sky', 0, 1, 'sunrise'], ['world', 0, 0.4, { zoom: 1, at: 'floor', up: 80 }], ['hills', 0, 0.5, { up: 1 }], ['field', 0.1, 0.5, { up: 1 }], ['oak', 0.2, 0.6, { up: 1 }, 'pop'], ['floor', 0.2, 0.4, { up: 1 }], ['heap', 0.4, 0.5, { up: 1 }, 'pop'],
    put('gideon', 0.4, { dx: -62, z: 0.27, pose: 'threshes' }), ['gideon', 0.5, 0.35, { up: 1 }, 'pop'], ...beats9.flatMap((at) => stroke(at, -62, 0.2)), ['heap', 1, 4.4, { size: 0.64 }], ['lamb', 0.9, 0.35, { up: 1 }, 'pop'], ['kid-1 kid-2', 1.2, 0.35, { up: 1 }, 'pop', 0.2], ['kid-1 kid-2', 1.6, 0, { jumps: 12 }], ['air', 1, 1.5, { birds: 0.8 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  // Some of them shake a little before they go.
  if (beat === MANY && since > 1.8) leaves.forEach((name, i) => { of(name).x += 1.5 * swing(time, 24, i); });
  if (beat === DREAM) {
    of('teller/arm').turn += 8 * swing(time, 3.4);
    of('cake').y += 2 * swing(time, 1.9);
  }
  if (beat === PRESS) of('raid').y -= 2 * Math.abs(swing(time, 6));
  if (beat === WET || beat === DRY) of('field/dew').y += 1 * swing(time, 1.4);
  if (beat === TORCHES || beat === RUNS) ['flank-1', 'rear', 'flank-2'].forEach((name, i) => { of(name).show *= 0.92 + 0.08 * swing(time, 7, i * 2); });
  if (beat === TORCHES && since < 1.7) of('torch/flame').turn += 5 * swing(time, 9);
  if (beat === REST) for (const name of ['kid-1', 'kid-2']) of(name).turn += 7 * swing(time, 4.2, name.charCodeAt(4));
}
