// Psalm 103 (docs/claude/vandring.md). Out of a window in the morning, over the land where his good deeds are, and in again in the
// evening. An eagle that becomes young shows the way: as high as heaven, as far as the east is from the west, and home.
import { each, HEAVEN, holds, journey, rolls, row, swing } from '../walk-kit.js';

const [WINDOW, OUT, FREED, PIT, EAGLE, RIGHTS, MOSES, RAIN, STONES, HIGH, FAR, FATHER, DUST, FLOWER, MEADOW, THRONE, HOSTS, ALL] = Array.from({ length: 18 }, (_, i) => i);
export const clears = true;
export const beside = { psalm: 103, verse: '19.103.1', sky: 'dawn', land: 'galilee' };

const LEGS = [[OUT, 0.4, 6.4, 700], [FREED, 0, 2.2, 480], [PIT, 0, 2.2, 620], [EAGLE, 0, 2.2, 600], [RIGHTS, 0, 2.6, 640], [MOSES, 0, 2.6, 680], [RAIN, 0, 2.4, 560], [STONES, 0, 2.2, 540], [FATHER, 0, 2, 480], [FLOWER, 0, 2.2, 560], [MEADOW, 1, 9, 1180]];
const AT = { [FREED]: 1180, [PIT]: 1800, [EAGLE]: 2400, [RIGHTS]: 3040, [MOSES]: 3720, [RAIN]: 4280, [STONES]: 4820, [FATHER]: 5300, [FLOWER]: 5860, [MEADOW]: 7040 };
/** As high as the heavens are above the earth, and down again. */
const UP = [[HIGH, 0.6, 8.6, 1500], [FATHER, 0, 2.4, -1500]];
const LANDS = { 'ridge-1': 900, 'ridge-2': 1000, lea: 800 };
const STANDS = { captive: AT[FREED] - 62, chain: AT[FREED] + 40, sick: AT[FREED] + 78, pit: AT[PIT], ladder: AT[PIT], tree: AT[EAGLE] - 46, crag: AT[MOSES] + 40, cloud: AT[MOSES] + 46, moses: AT[MOSES] + 44, scales: AT[STONES] + 22, 'dandelion': AT[FLOWER] };
const [MARKS, SLAVES, FOES, TRIBE, WET, ROCKS, SEEDS, BEDS, KIN, GUARDS, PLUMES, CLOUDS, BEASTS] = [row('mark', 6), row('slave', 4), row('foe', 2), row('tribe', 4), row('wet', 3), row('stone', 4), row('seed', 9), row('bed', 9), row('kin', 7), row('guard', 6), row('plume', 5), row('puff', 3), ['deer', 'lion', 'sheep', 'giraffe', 'elephant', 'cow']];
const DARK = ['#1b1722', '#26202f', '#312a3c', '#3d354a', '#494057'];
const OLD = ['#6d6a66', '#85817b', '#9c9790', '#b4afa6', '#cbc6bc'];
const BEAST = { deer: [92, 0.62, 0.9], lion: [-112, 0.12, 0.66], sheep: [118, 0.24, 0.72], giraffe: [-150, 0.9, 1.2], elephant: [196, 0.95, 1.2], cow: [-176, 0.44, 0.9] };

export const cast = {
  'ridge-1': { is: 'psalm-23/ridge-1', behind: true, over: -2, sharp: 0.28, travels: 980 }, 'ridge-2': { is: 'psalm-23/ridge-2', behind: true, over: -1, sharp: 0.34, travels: 1000 }, lea: { is: 'psalm-23/lea', behind: true, sharp: 0.4, travels: 800 },
  arch: { over: 30, lit: true, sharp: 0.45, travels: 60 }, david: { is: { looks: 'david.back:beard,bare', praises: 'david.backraise:beard,bare' }, over: 40, sharp: 1.1 }, eagle: { over: 36, sharp: 1.1 }, 'old-eagle': { like: 'eagle', limbs: true, tones: OLD, over: 12 }, ...each(MARKS, (i) => (i ? { like: 'mark-1', over: 9, lit: true } : { is: 'psalm-8/spark-1', over: 9, lit: true })),
  captive: { is: { bows: 'man8.kneelsad', rises: 'man8.raise' }, over: 6, shadow: 30 }, chain: { is: 'psalm-19/chain', over: 7 }, sick: { is: { lies: 'woman5.lie', sits: 'woman5.sit', stands: 'woman5.stand', rises: 'woman5.raise' }, over: 6, shadow: 34 }, beam: { is: 'psalm-130/beam', over: 4, lit: true, sharp: 0.6 },
  pit: { behind: true, over: 3, sharp: 0.5, travels: 500 }, ladder: { behind: true, over: 4, lit: true, sharp: 0.8 }, man: { is: { sits: 'man4.sitsad:grey/sand', looks: 'man4.back:grey/sand', rises: 'man4.raise:grey/sand' }, over: 8, shadow: 26 }, crown: { is: 'psalm-8/crown', over: 12, lit: true },
  tree: { is: 'psalm-1/tree', over: 3, shadow: 50 }, ...each(PLUMES, (i) => (i ? { like: 'plume-1', tones: OLD, over: 11 } : { is: 'psalm-91/plume-1', over: 11 })), ...each(SLAVES, (i) => ({ is: [{ bears: 'servant2.carry+stones', free: 'servant2.raise' }, { bears: 'farmer2.carry+wood', free: 'farmer2.raise' }, { bears: 'woman3.bend', free: 'woman3.raise' }, { bears: 'old3.bend', free: 'old3.raise' }][i], over: 6, shadow: 28 })), foe: { is: 'soldier.point' }, ...each(FOES, () => ({ like: 'foe', tones: DARK, over: 5 })),
  crag: { is: 'psalm-42/crag', over: 2, sharp: 0.9 }, cloud: { is: 'psalm-121/cloud', over: 6, lit: true }, moses: { is: 'moses.raise+staff', over: 5 }, ...each(TRIBE, (i) => ({ is: ['man5.back', 'woman2.back', 'child2.child', 'young2.back'][i], limbs: false, over: 7, shadow: 26 })), ...each(WET, (i) => ({ is: [{ hides: 'woman4.guard', looks: 'woman4.raise' }, { hides: 'child.child', looks: 'child.childup' }, { hides: 'man6.guard', looks: 'man6.raise' }][i], over: 6, shadow: 26 })), bow: { is: 'rainbow-covenant/bow', behind: true, over: -150, lit: true, sharp: 0.5 },
  scales: { is: 'psalm-19/scales', over: 5, sharp: 1.2 }, ...each(ROCKS, (i) => (i ? { like: 'stone-1', over: 7 } : { over: 7 })), debtor: { is: { sad: 'man9.sad', looks: 'man9.back', glad: 'man9.raise' }, over: 6, shadow: 28 },
  ...each(CLOUDS, (i) => (i ? { like: 'puff-1', over: 20, lit: true } : { is: 'day-2/cloud-1', over: 20, lit: true })), space: { is: 'psalm-8/space', behind: true, over: 60, lit: true, sharp: 0.5 }, band: { is: 'psalm-8/band', behind: true, over: 61, lit: true, sharp: 0.4, travels: 400 }, globe: { is: 'psalm-8/globe', over: 9, lit: true, sharp: 0.9 }, sun: { is: 'day-4/sun', over: 8, lit: true }, sack: { over: 11, lit: true }, carries: { like: 'mark-1', over: 10, lit: true },
  father: { is: { lifts: 'man6.raise', sits: 'man6.sit', walks: 'man6.walk' }, over: 7, shadow: 30 }, son: { is: { flies: 'child.childup', holds: 'child.childhold' }, over: 8, shadow: 18 }, clay: { over: 10, lit: 'heart' }, dandelion: { over: 9, sharp: 1.2 }, ...each(SEEDS, (i) => (i ? { like: 'seed-1', over: 13, lit: true } : { over: 13, lit: true })), ...each(BEDS, (i) => (i ? { like: 'bed-1', over: 4 } : { over: 4 })),
  ...each(KIN, (i) => ({ is: ['old.staff+staff', 'oldwoman.walk', 'woman2.walk', 'child2.childrun', 'girl2.childrun', 'young2.walk', 'girl.childup'][i], limbs: false, over: 7, shadow: 24 })), ...HEAVEN.cast, rift: { ...HEAVEN.cast.rift, sharp: 0.55 }, throne: { is: 'throne-room/throne', over: 5, lit: true, sharp: 0.7 }, ...each(GUARDS, (i) => (i ? { like: 'guard-1', over: 9, lit: true } : { is: 'angel.raise', limbs: false, over: 9, lit: true })), ...each(BEASTS, (i) => ({ is: `day-6/${BEASTS[i]}${i === 4 ? '-1' : ''}`, limbs: false, over: 6, shadow: 30 })),
};

export const first = {
  'ridge-1': { z: 2.3 }, 'ridge-2': { z: 1 }, lea: { z: 0.3 }, arch: { y: 44, z: 0.1 }, david: { dx: -4, y: 74, z: 0.05, pose: 'looks', size: 1.06 }, eagle: { dx: 20, y: -250, z: 0.26, size: 0.7, show: 0 }, 'old-eagle': { dx: 24, y: -216, z: 0.3, size: 0.6 }, 'old-eagle/wing-f': { turn: -64 }, 'old-eagle/wing-b': { turn: -64 }, 'old-eagle/head': { turn: 26 }, 'old-eagle/tail': { turn: 24 }, ...each(MARKS, (i) => ({ y: -6 - 14 * (i % 2), z: 0.2 + (i % 3) * 0.14, size: 0.1, show: 0 })),
  captive: { z: 0.2, pose: 'bows' }, chain: { y: 24, z: 0.18, size: 0.86, show: 0 }, sick: { y: 4, z: 0.22, pose: 'lies' }, beam: { dx: 0, z: 0.24, show: 0 }, pit: { z: 0.3, show: 0 }, ladder: { y: 0, z: 0.28, show: 0 }, ...each(Array.from({ length: 10 }, (_, i) => `ladder/r${i + 1}`), () => ({ show: 0 })), man: { z: 0.26, y: 16, pose: 'sits', show: 0, size: 0.8 }, crown: { z: 0.24, size: 0.7, show: 0 }, 'crown/shine': { show: 0.7 },
  tree: { z: 0.34 }, 'tree/crown': { show: 0 }, 'tree/back': { show: 0 }, 'tree/bloom': { show: 0 }, ...each(row('tree/fruit', 7), () => ({ show: 0 })), ...each(PLUMES, () => ({ z: 0.28, show: 0 })), ...each(SLAVES, (i) => ({ dx: [-112, -54, 20, 84][i], z: [0.22, 0.3, 0.2, 0.28][i], pose: 'bears', face: 1 })), ...each(FOES, (i) => ({ dx: [-176, 150][i], z: [0.4, 0.42][i], size: 1.24, face: [1, -1][i] })),
  crag: { y: 6, z: 0.62, size: 1.2 }, cloud: { y: -424, z: 0.6, size: 0.84, show: 0 }, moses: { y: -268, z: 0.61, size: 0.86 }, ...each(TRIBE, (i) => ({ dx: [-112, -66, -34, 96][i], z: [0.24, 0.28, 0.2, 0.26][i] })), ...each(WET, (i) => ({ dx: [-36, 8, 52][i], z: [0.22, 0.18, 0.24][i], pose: 'hides' })), bow: { y: -10, z: 1.7, size: 0.62, show: 0 }, scales: { z: 0.28, size: 1.16 }, 'scales/beam': { turn: -14 }, ...each(ROCKS, () => ({ z: 0.27, size: 0.8 })), debtor: { dx: -142, z: 0.22, pose: 'sad' },
  ...each(CLOUDS, (i) => ({ dx: [-120, 130, -40][i], y: -700 - i * 330, z: [0.3, 0.44, 0.24][i], size: 1.3, show: 0 })), space: { z: 0.95, show: 0 }, band: { y: -180, z: 0.9, show: 0 }, globe: { y: 260, z: 0.24, size: 3, show: 0 }, sun: { dx: 136, y: -150, z: 0.26, size: 0.7, show: 0 }, sack: { dx: 124, y: -210, z: 0.2, size: 0.1, show: 0 }, carries: { z: 0.21, size: 1.6, show: 0 },
  father: { z: 0.2, pose: 'lifts' }, son: { z: 0.19, pose: 'flies' }, clay: { z: 0.12, size: 0.8, show: 0 }, 'clay/heart': { show: 0 }, dandelion: { y: 16, z: 0.13, size: 1.5 }, 'dandelion/stem': { tall: 0.05 }, 'dandelion/leaves': { size: 0.05 }, 'dandelion/knob': { show: 0 }, 'dandelion/gold': { size: 0.05, show: 0 }, 'dandelion/clock': { size: 0.1, show: 0 }, ...each(SEEDS, () => ({ z: 0.12, size: 1.2, show: 0 })), ...each(BEDS, (i) => ({ y: 8, z: 0.1 + ((i * 5) % 4) * 0.1, size: 0.02 })),
  ...each(KIN, (i) => ({ dx: [-118, -76, 20, 64, 92, -24, 128][i], z: [0.24, 0.27, 0.25, 0.16, 0.18, 0.3, 0.2][i], show: 0 })), ...HEAVEN.first, throne: { y: -330, z: 0.95, size: 0.6, show: 0 }, ...each(GUARDS, (i) => ({ dx: [-176, 176, -206, 206, -150, 150][i], y: [-214, -214, -330, -330, -446, -446][i], z: 0.8, size: 0.8, face: i % 2 ? -1 : 1, show: 0 })), ...each(BEASTS, (i) => ({ dx: (BEAST[BEASTS[i]][0] > 0 ? 300 : -300) + BEAST[BEASTS[i]][0], z: BEAST[BEASTS[i]][1], size: BEAST[BEASTS[i]][2], face: BEAST[BEASTS[i]][0] > 0 ? -1 : 1 })),
  world: { far: 0, up: 100, zoom: 1.1 }, sky: { is: 'dawn' },
};

export const beats = [
  // «Praise the Lord, my soul; all my inmost being, praise his holy name.»
  { verse: '19.103.1', lasts: 9.6, cues: [
    ['ridge-1 ridge-2 lea', 0, 0.3, { up: 1 }], ['arch david', 0, 0, { up: 1 }], ['sky', 2, 5, 'morning'], ['david', 4, 0, { pose: 'praises' }],
  ] },
  // «Praise the Lord, my soul, and forget not all his benefits—»
  { verse: '19.103.2', lasts: 8, cues: [
    ['arch', 0.2, 2.6, { size: 3.4, y: 190 }, 'fall'], ['david', 0.2, 1.4, { y: 260 }, 'fall'], ['arch', 1.6, 1, { show: 0 }], ['arch david', 2.9, 0, { up: 0 }], [MARKS.join(' '), 0, 0, { up: 1 }], [MARKS.join(' '), 1.6, 0.8, { show: 1, size: 1 }, 'pop', 0.7], ['sky', 2, 4, 'day'],
  ] },
  // «who forgives all your sins and heals all your diseases,»
  { verse: '19.103.3', lasts: 10, cues: [
    [MARKS.join(' '), 0, 0.8, { show: 0 }], [MARKS.join(' '), 0.9, 0, { up: 0 }], ['captive chain sick', 0, 0, { up: 1 }], ['chain', 0.2, 0.6, { show: 1 }], ['chain/a', 2.9, 0.7, { y: 90, turn: 40 }, 'fall'], ['chain/b', 2.9, 0.7, { x: 50, y: 40, turn: -40 }, 'fall'], ['chain/a chain/b', 3.5, 0.6, { show: 0 }], ['captive', 3.2, 0, { pose: 'rises' }], ['sick', 5.4, 0, { pose: 'sits' }], ['sick', 6.5, 0, { pose: 'stands' }], ['sick', 7.6, 0, { pose: 'rises' }], ['chain', 4.4, 0, { up: 0 }], ['sky', 2, 4, 'morning'],
  ] },
  // «who redeems your life from the pit and crowns you with love and compassion,»
  { verse: '19.103.4', lasts: 11.4, cues: [
    ['pit ladder man', 0, 0, { up: 1 }], ['pit man', 0.6, 1.4, { show: 1 }], ['captive sick', 2.3, 0, { up: 0 }], ['sky', 0.2, 2, 'evening'], ['ladder', 2, 0.8, { show: 1 }], ...Array.from({ length: 10 }, (_, i) => [`ladder/r${10 - i}`, 2.2 + i * 0.24, 0.3, { show: 1 }]), ['man', 4.2, 0, { pose: 'looks' }], ['man', 4.8, 2.8, { y: -188 }, 'even'], ['man', 7.8, 0, { pose: 'rises' }], ['sky', 5, 3.4, 'dawn'], ['crown', 7, 0, { up: 1 }], ['crown', 7.4, 1.2, { show: 1 }], ['ladder', 8, 1, { show: 0 }],
  ] },
  // «who satisfies your desires with good things so that your youth is renewed like the eagle's.»
  { verse: '19.103.5', lasts: 11.6, cues: [
    ['pit man ladder crown', 0, 1.4, { show: 0 }], ['pit man ladder crown', 1.5, 0, { up: 0 }], ['tree old-eagle eagle', 0, 0, { up: 1 }], [PLUMES.join(' '), 0, 0, { up: 1 }], ['beam', 2, 0, { up: 1, dx: 20 }], ['beam', 2.2, 1.4, { show: 0.8 }], ['old-eagle/head', 2.6, 1, { turn: 0 }], ['old-eagle/wing-f old-eagle/wing-b', 4.2, 1.2, { turn: 10 }], ['eagle', 4.4, 0, { dx: 24, y: -216, z: 0.29, size: 0.6 }], ['eagle', 4.6, 1, { show: 1 }], ['old-eagle', 4.8, 1, { show: 0 }], ['sky', 3, 3, 'gold'], ['eagle', 6.4, 2, { dx: 84, y: -340, size: 0.8 }, 'out'], ['eagle', 8.4, 2.8, { dx: 0, y: -270, size: 0.9 }], ['beam', 7, 1.6, { show: 0 }], ['tree/crown tree/back', 6, 2, { show: 1 }],
  ] },
  // «The Lord works righteousness and justice for all the oppressed.»
  { verse: '19.103.6', lasts: 10.4, cues: [
    ['old-eagle beam', 0, 0, { up: 0 }], [PLUMES.join(' '), 0, 0, { up: 0 }], ['eagle', 0, 2, { dx: 70, y: -330, size: 0.6 }], [`${SLAVES.join(' ')} ${FOES.join(' ')}`, 0, 0, { up: 1 }], ['tree', 2.7, 0, { up: 0 }], ['sky', 0.4, 2, 'noon'], [FOES.join(' '), 4, 1.8, { show: 0, size: 0.8 }], ...SLAVES.map((name, i) => [name, 4.6 + i * 0.7, 0, { pose: 'free' }]), [FOES.join(' '), 6, 0, { up: 0 }],
  ] },
  // «He made known his ways to Moses, his deeds to the people of Israel:»
  { verse: '19.103.7', lasts: 9.8, cues: [
    [`crag cloud moses ${TRIBE.join(' ')}`, 0, 0, { up: 1 }], [SLAVES.join(' '), 2.7, 0, { up: 0 }], ['sky', 0.4, 2.6, 'morning'], ['eagle', 0, 2.4, { dx: -84, y: -350, size: 0.5 }], ['cloud', 2, 1.6, { show: 1 }], ['cloud/heart', 4, 1, { size: 1.5 }], ['cloud/heart', 5.4, 1.4, { size: 1.1 }],
  ] },
  // «The Lord is compassionate and gracious, slow to anger, abounding in love.»
  { verse: '19.103.8', lasts: 9.6, cues: [
    [WET.join(' '), 0, 0, { up: 1 }], ['cloud', 0, 1, { show: 0 }], [`crag cloud moses ${TRIBE.join(' ')}`, 2.5, 0, { up: 0 }], ['eagle', 0, 1.6, { show: 0 }], ['sky', 0.2, 2.2, 'storm'], ['air', 1, 1, { rain: 0.9 }], ['world', 0.6, 1.6, { night: 0.12 }], ['air', 4, 1.4, { rain: 0 }], ['sky', 4, 2.6, 'thirdday'], ['world', 4, 2, { night: 0 }], ['bow', 4, 0, { up: 1 }], ['bow', 4.8, 2.4, { show: 0.9 }], ['wet-1', 5, 0, { pose: 'looks' }], ['wet-2', 5.4, 0, { pose: 'looks' }], ['wet-3', 5.8, 0, { pose: 'looks' }], ['eagle', 6, 1.4, { show: 1 }],
  ] },
  // «He will not always accuse, nor will he harbor his anger forever; he does not treat us as our sins deserve or repay us according to our iniquities.»
  { verse: '19.103.9-10', lasts: 17, cues: [
    [`scales debtor ${ROCKS.join(' ')}`, 0, 0, { up: 1 }], ['bow', 0, 1.6, { show: 0 }], [`${WET.join(' ')} bow`, 2.3, 0, { up: 0 }], ['sky', 0.4, 3, 'fog'], ['eagle', 0, 2, { dx: 90, y: -360, size: 0.5 }], ...[3, 2, 1, 0].flatMap((i, n) => { const at = 5 + n * 2; return [[`stone-${i + 1}`, at, 2, { x: 0, y: -260, size: 0.5 }, 'fall'], [`stone-${i + 1}`, at + 1.2, 0.7, { show: 0 }], ['scales/beam', at + 0.3, 1.4, { turn: [-9, -5, -2, 0][n] }]]; }), ['debtor', 6, 0, { pose: 'looks' }], ['debtor', 12.6, 0, { pose: 'glad' }], ['sky', 8, 5, 'morning'],
  ] },
  // «For as high as the heavens are above the earth, so great is his love for those who fear him;»
  { verse: '19.103.11', lasts: 11, cues: [
    [CLOUDS.join(' '), 0, 0, { up: 1, show: 1 }], ['eagle', 0.2, 2.6, { dx: -4, y: -210, size: 1.1, turn: -26 }], ['sky', 0.6, 2, 'waters'], ['space band globe', 1.6, 0, { up: 1 }], ['space', 1.8, 2.2, { show: 1 }], ['band', 4, 2, { show: 1 }], ['globe', 7, 1.4, { show: 1 }], ['globe', 7, 3.4, { size: 1, y: 10 }, 'out'], ['eagle', 7.4, 2.6, { dx: 10, y: -240, size: 0.5, turn: -8 }], [`scales debtor ${ROCKS.join(' ')}`, 6, 0, { up: 0 }],
  ] },
  // «as far as the east is from the west, so far has he removed our transgressions from us.»
  { verse: '19.103.12', lasts: 10.6, cues: [
    [CLOUDS.join(' '), 0, 0, { up: 0 }], ['sun sack carries', 0, 0, { up: 1 }], ['sun', 0.2, 1.4, { show: 1 }], ['eagle', 0, 2.4, { dx: 60, y: -290, size: 0.42 }], ['sack', 0.8, 0.8, { show: 1, size: 0.72 }], ['carries', 0.8, 0.8, { show: 1 }], ['sack', 1.6, 7, { dx: -244 }, 'even'], ['sack', 7.4, 1.4, { size: 0.16, show: 0 }], ['carries', 7.6, 1.2, { show: 0 }], ['sun', 7, 2, { size: 0.9 }],
  ] },
  // «As a father has compassion on his children, so the Lord has compassion on those who fear him;»
  { verse: '19.103.13', lasts: 10, cues: [
    ['sack carries', 0, 0, { up: 0 }], ['globe', 0, 1.9, { size: 5, y: 700 }, 'fall'], ['globe sun', 1, 0.9, { show: 0 }], ['space band', 0.8, 1.4, { show: 0 }], ['space band globe sun', 2.3, 0, { up: 0 }], ['sky', 0, 2, 'morning'], ['father son', 0, 0, { up: 1 }], ['eagle', 0, 2, { dx: 90, y: -340, size: 0.5, turn: 0 }], ['air', 3, 2, { petals: 0.3 }],
  ] },
  // «for he knows how we are formed, he remembers that we are dust.»
  { verse: '19.103.14', lasts: 9, cues: [
    ['father', 0.4, 0, { pose: 'sits' }], ['father', 0.3, 0.8, { dx: -44 }], ['son', 0.4, 0, { pose: 'holds' }], ['clay', 0, 0, { up: 1 }], ['clay', 1.2, 0.8, { show: 1 }], ['air', 0, 1.4, { petals: 0, dust: 0.35 }], ['clay/heart', 3.6, 1.6, { show: 1 }], ['sky', 1, 4, 'gold'], ['air', 6.4, 2, { dust: 0 }],
  ] },
  // «The life of mortals is like grass, they flourish like a flower of the field; the wind blows over it and it is gone, and its place remembers it no more.»
  { verse: '19.103.15-16', lasts: 16, cues: [
    ['dandelion', 0, 0, { up: 1 }], ['father son clay', 2.3, 0, { up: 0 }], ['sky', 0.4, 2, 'morning'], ['dandelion/leaves', 1, 1.6, { size: 1 }, 'out'], ['dandelion/stem', 1.4, 2, { tall: 1 }, 'out'], ['dandelion/knob', 3, 0.3, { show: 1 }], ['dandelion/gold', 3, 0.2, { show: 1 }], ['dandelion/gold', 3, 1, { size: 1 }, 'pop'], ['sky', 5, 3, 'noon'], ['dandelion/gold', 7, 0.8, { size: 0.3 }], ['dandelion/gold', 7.6, 0.3, { show: 0 }], ['dandelion/clock', 7.4, 0.3, { show: 1 }], ['dandelion/clock', 7.4, 1, { size: 1 }, 'out'], [SEEDS.join(' '), 9, 0, { up: 1 }], ['dandelion/clock', 9.4, 2.6, { show: 0 }], ['dandelion', 9.4, 1.4, { turn: 9 }], ['sky', 9, 4, 'dusk'], ['dandelion', 12, 1.6, { show: 0 }], ['eagle', 0, 2, { show: 0 }],
  ] },
  // «But from everlasting to everlasting the Lord's love is with those who fear him, and his righteousness with their children's children—with those who keep his covenant and remember to obey his precepts.»
  { verse: '19.103.17-18', lasts: 19, cues: [
    ['dandelion', 0, 0, { up: 0 }], ['sky', 0, 3, 'evening'], ['sky', 4, 4, 'dawn'], ['sky', 9, 4, 'morning'], [BEDS.join(' '), 0, 0, { up: 1 }], ...BEDS.map((name, i) => [name, 3 + i * 0.9, 0.9, { size: 1.1 }, 'pop']), [KIN.join(' '), 3, 0, { up: 1 }], ...KIN.map((name, i) => [name, [4, 4.4, 7, 9.4, 9.8, 6.6, 10.4][i], 1, { show: 1 }]), ['eagle', 6, 2, { show: 1 }], ['air', 6, 4, { petals: 0.5 }],
  ] },
  // «The Lord has established his throne in heaven, and his kingdom rules over all.»
  { verse: '19.103.19', lasts: 9.8, cues: [
    [SEEDS.join(' '), 0, 0, { up: 0 }], ...HEAVEN.opens(0.2), ['throne', 0, 0, { up: 1 }], ['throne', 1.6, 2, { show: 1 }], ['sky', 0.6, 3, 'city'], ['air', 0, 2, { petals: 0.1 }], ['eagle', 0, 3, { dx: -108, y: -178, size: 0.42 }], ['world', 0.4, 3, { zoom: 1 }],
  ] },
  // «Praise the Lord, you his angels, you mighty ones who do his bidding, who obey his word. Praise the Lord, all his heavenly hosts, you his servants who do his will.»
  { verse: '19.103.20-21', lasts: 18, cues: [
    [GUARDS.join(' '), 0, 0, { up: 1 }], [GUARDS.join(' '), 0.6, 1, { show: 1 }, 'smooth', 0.6], ['air', 6, 4, { doves: 0.4 }], ['rift/rays', 4, 4, { show: 1 }],
  ] },
  // «Praise the Lord, all his works everywhere in his dominion. Praise the Lord, my soul.»
  { verse: '19.103.22', lasts: 15, cues: [
    [BEASTS.join(' '), 0, 0, { up: 1 }], ...BEASTS.map((name, i) => [name, 0.3 + i * 0.3, 2.6, { dx: BEAST[name][0] }, 'even']), [`throne rift host ${GUARDS.join(' ')}`, 4, 2, { show: 0 }], ['rift/rays rift/open', 4, 2, { show: 0 }], ['air', 3, 2, { doves: 0, petals: 0 }], ['sky', 4.4, 3, 'evening'], ['arch', 6, 0, { up: 1, size: 3.4, y: 190 }], ['arch', 6.2, 0.9, { show: 1 }], ['arch', 6.2, 2.6, { size: 1, y: 44 }, 'out'], ['david', 7, 0, { up: 1, pose: 'looks' }], ['david', 7.2, 1.6, { y: 74 }, 'out'], ['sky', 8.4, 4, 'starry'], ['david', 9.4, 0, { pose: 'praises' }], ['eagle', 6, 3, { dx: -92, y: -56, z: 0.09, size: 0.44 }], ['lion sheep', 6.4, 0.8, { show: 0 }], ['throne rift host', 6.2, 0, { up: 0 }], [GUARDS.join(' '), 6.2, 0, { up: 0 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of, during }) {
  const { far, fast } = journey(LEGS, during);
  const { far: high } = journey(UP, during);
  rolls(of, LANDS, far);
  for (const [name, at] of Object.entries(STANDS)) of(name).dx += at - far;
  for (const [names, at] of [[SLAVES, AT[RIGHTS]], [FOES, AT[RIGHTS]], [TRIBE, AT[MOSES]], [WET, AT[RAIN]], [['debtor'], AT[STONES]], [['father', 'son'], AT[FATHER]]]) for (const name of names) of(name).dx += at - far;
  MARKS.forEach((name, i) => { of(name).dx += 210 + i * 96 - far; of(name).size *= 1 + 0.14 * swing(time, 3, i); });
  of('man').dx += AT[PIT] - far; of('old-eagle').dx += AT[EAGLE] - far; if (beat === EAGLE && since < 6.4) of('eagle').dx += AT[EAGLE] - far;
  // The window, and the wind in it.
  of('arch/drape-l').turn = 1.6 * swing(time, 1.1); of('arch/drape-r').turn = -1.6 * swing(time, 1.1, 0.7); of('arch/pot').turn = 1.4 * swing(time, 1.3);
  // The eagle beats its wings, and then it glides.
  const glides = Math.max(0, swing(time, 0.7)) ** 2; const lands = beat === ALL && since > 8.6; const sits = beat === EAGLE && since < 5.6; const flap = lands || sits ? (sits ? 10 : -52) : (34 * swing(time, beat === HIGH ? 6.4 : 5)) * (1 - 0.7 * glides); of('eagle/wing-f').turn = flap; of('eagle/wing-b').turn = flap * 0.86; of('eagle').y += lands || sits ? 0 : 9 * swing(time, 1.2) - 6 * swing(time, 5, 1.5); of('eagle').turn += lands || sits ? 0 : 3 * swing(time, 1.2); of('eagle/tail').turn = 4 * swing(time, 1.7);
  PLUMES.forEach((name, i) => { const u = Math.min(Math.max((since - 4.2 - i * 0.3) / 3, 0), 1); Object.assign(of(name), { dx: AT[EAGLE] + 10 + i * 16 - far + 16 * swing(time, 2, i), y: -200 + 200 * u, turn: 50 * swing(time, 1.9, i), show: beat === EAGLE && u > 0 ? 1 - u ** 4 : 0 }); });
  if (beat === PIT) holds(of, 'man', 'crown', 0, -104 - 60 * (1 - of('crown').show), 0.01);
  // The stones in the pan, and the beam that comes to rest.
  const tilt = (of('scales/beam').turn * Math.PI) / 180; const k = of('scales').size; for (const [limb, side] of [['pan-l', -1], ['pan-r', 1]]) { of(`scales/${limb}`).x = side * 94 * (Math.cos(tilt) - 1); of(`scales/${limb}`).y = side * 94 * Math.sin(tilt); }
  ROCKS.forEach((name, i) => { of(name).dx = of('scales').dx - 94 * k * Math.cos(tilt) + [-22, 20, -2, 2][i]; of(name).y += (-166 + 62) * k - 94 * k * Math.sin(tilt) - [0, 0, 26, 52][i]; });
  // Up from the ground, and out to where the earth is round.
  if (high) { for (const name of ['ridge-1', 'ridge-2', 'lea', 'scales', 'debtor', ...ROCKS]) of(name).y += high; if (beat === FATHER) for (const name of ['father', 'son']) of(name).y += high; CLOUDS.forEach((name) => { of(name).y += high; }); }
  of('globe/ball').turn = time * 1.6 % 360 > 180 ? 0 : 0; const u = Math.min(Math.max((144 - of('sack').dx) / 388, 0), 1); of('sack').y = -120 - 150 * Math.sin(u * Math.PI); of('sack').turn = 5 * swing(time, 1.6); Object.assign(of('carries'), { dx: of('sack').dx, y: of('sack').y + 8, size: 1.7 + 0.1 * swing(time, 2.4) }); of('sun/rays').turn = time * 10;
  // He lifts the child again and again.
  if (beat === FATHER) { const up = Math.abs(swing(time, 2.1)); of('son').y -= 132 + 46 * up; of('father').y -= 5 * up; } if (beat === DUST) { of('son').dx += 26; } of('clay').dx = AT[FATHER] - 8 - far; of('clay').y = 20; of('clay/heart').size = 1 + 0.1 * swing(time, 2.6);
  // The seeds go with the wind, and it blooms where they fall.
  if (beat === FLOWER) of('dandelion').turn += 2.4 * swing(time, 1.5);
  SEEDS.forEach((name, i) => { const t = beat === FLOWER ? since - 9.4 - i * 0.24 : since + 6 - i * 0.24; const a = (i / SEEDS.length) * Math.PI * 2; const on = Math.min(Math.max(t / 4, 0), 1); const at = beat === FLOWER ? { dx: 32 * Math.cos(a) + (150 + 14 * i) * on * on, y: -168 + 32 * Math.sin(a) - (40 + 11 * i) * on } : { dx: -150 + ((i * 67 + time * 26) % 330), y: -190 - ((i * 41) % 110) + 90 * Math.min(1, since / 9) }; Object.assign(of(name), { ...at, turn: 18 * swing(time, 1.6, i), show: beat === FLOWER ? Math.min(1, Math.max(0, t) * 3) : beat === MEADOW ? Math.max(0, 1 - since / 9) : 0 }); of(name).y += 7 * swing(time, 1.9, i); });
  BEDS.forEach((name, i) => { of(name).dx = 6520 + i * 74 + (i % 2) * 20 - far; of(name).turn += 1.6 * swing(time, 1.5, i); });
  const walks = beat === MEADOW ? Math.min(1, fast / 70) : 0; KIN.forEach((name, i) => { of(name).y -= (walks * [3, 3, 4, 10, 10, 4, 9][i] + (i === 6 ? 5 : 0)) * Math.abs(swing(time, [4, 4, 5, 7, 7.4, 5, 5][i], i)); });
  HEAVEN.moves(of, time); of('throne/rays').turn = 2 * swing(time, 0.7); GUARDS.forEach((name, i) => { of(name).y += 9 * swing(time, 1.4, i * 1.1); });
  BEASTS.forEach((name, i) => { of(name).y -= beat === ALL && since < 4 ? 5 * Math.abs(swing(time, 6, i)) : 0; of(name).turn += 1.2 * swing(time, 1.3, i); });
}
