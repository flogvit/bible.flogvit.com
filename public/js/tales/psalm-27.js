// Psalm 27 (docs/claude/vandring.md). One small light through a whole night. It is there when the wolves come, when an army camps around him,
// when the clouds hide the face he looks for; and it is there on the height where he waits, until the sun rises over the land of the living.
import { each, journey, rolls, row, sound, swing } from '../walk-kit.js';

const [LAMP, FOES, ARMY, HOUSE, HIDES, HIGH, SEEKS, VEIL, CHILD, PATH, LIARS, WAITS] = Array.from({ length: 12 }, (_, i) => i);
export const clears = true;
export const beside = { psalm: 27, verse: '19.27.1', sky: 'night', land: 'hills' };

const LEGS = [[HOUSE, 0.4, 5, 620], [SEEKS, 6.6, 9, 820], [CHILD, 0, 2.2, 520], [PATH, 0.8, 8.4, 880], [LIARS, 0, 2.2, 300], [WAITS, 0, 3.2, 640]];
const AT = { [HOUSE]: 620, [SEEKS]: 1440, [CHILD]: 1960, [PATH]: 2840, [LIARS]: 3140, [WAITS]: 3780 };
const LANDS = { 'height-1': 900, 'height-2': 1000, field: 800, trail: 800 };
const STANDS = { house: AT[HOUSE], spire: AT[HOUSE], father: AT[CHILD], mother: AT[CHILD], child: AT[CHILD], wings: AT[CHILD], brow: AT[WAITS], tree: AT[WAITS] + 118, home: AT[WAITS] - 130 };
const [EYES, WOLVES, SPEARS, TUNES, BANKS, ROCKS, LURKS, LIAR, FUMES, FOLK, FLOCK] = [row('eyes', 4), row('wolf', 3), row('spear', 4), row('tune', 7), row('bank', 2), row('boulder', 3), row('lurk', 3), row('liar', 4), row('fume', 4), row('folk', 6), row('sheep', 3)];
const ROCK_AT = [2170, 2450, 2730];
const DARK = ['#14121c', '#1d1a27', '#272333', '#322d40', '#3d374d'];
const WEARS = ':beard,bare';

export const cast = {
  'height-1': { behind: true, over: -2, sharp: 0.3, travels: 1040 }, 'height-2': { behind: true, over: -1, sharp: 0.38, travels: 1000 }, field: { behind: true, sharp: 0.44, travels: 800 }, trail: { behind: true, over: 1, lit: true, sharp: 0.5, travels: 800 },
  ring: { over: 1, lit: true, sharp: 0.45 }, lamp: { over: 9, lit: true }, david: { is: { slumps: `david.sitsad${WEARS}`, sits: `david.sit${WEARS}`, holds: `david.hold+lamp${WEARS}`, walks: `david.walk+lamp${WEARS}`, sleeps: `david.sleep${WEARS}`, looks: `david.back${WEARS}`, adores: `david.backraise${WEARS}`, shields: `david.guard${WEARS}`, raises: `david.raise${WEARS}`, plays: `david.sit+harp${WEARS}`, falls: `david.kneelsad${WEARS}`, begs: `david.plead${WEARS}`, waits: `david.sitback${WEARS}` }, over: 8, lit: true, shadow: 28, sharp: 1.15 },
  ...each(EYES, (i) => (i ? { like: 'eyes-1', over: 2, lit: true } : { is: 'psalm-91/eyes-1', over: 2, lit: true })), ...each(WOLVES, (i) => (i ? { like: 'wolf-1', limbs: true, over: 10 - i } : { is: 'good-shepherd/wolf-1', over: 10 })), camp: { is: 'hezekiah-deliverance/camp', behind: true, over: 1, sharp: 0.8 }, fires: { is: 'hezekiah-deliverance/fires', behind: true, over: 2, lit: true, sharp: 0.8 }, foe: { is: 'soldier.guard+spear' }, ...each(SPEARS, () => ({ like: 'foe', tones: DARK, over: 2 })),
  house: { is: 'temple-dedication/house', over: 2, lit: true }, hall: { behind: true, over: 34, lit: true, sharp: 0.55, travels: 420 }, veil: { over: 38, lit: true }, core: { is: 'davidic-covenant/light', over: 40, lit: true }, 'stand-1': { over: 24, lit: true }, 'stand-2': { like: 'stand-1', over: 24, lit: true }, beam: { is: 'psalm-130/beam', over: 16, lit: true, sharp: 0.6 },
  hut: { over: 11, lit: true }, spire: { over: 3, sharp: 0.8 }, altar: { is: 'temple-dedication/altar-1', over: 7, lit: true }, ...each(TUNES, (i) => (i ? { like: 'tune-1', over: 12, lit: true } : { is: 'psalm-8/spark-1', over: 12, lit: true })),
  face: { like: 'core', limbs: true, behind: true, over: -150, lit: true }, ...each(BANKS, (i) => (i ? { like: 'bank-1', over: -60 } : { over: -60, sharp: 0.7 })), voice: { is: 'david-goliath/voice', over: 12, lit: true }, heart: { like: 'tune-1', over: 13, lit: true },
  father: { is: { stands: 'man3.stand', goes: 'man3.walk' }, over: 5, shadow: 30 }, mother: { is: { stands: 'woman2.stand', goes: 'woman2.walk' }, over: 5, shadow: 28 }, child: { is: { stands: 'child.child', reaches: 'child.childup' }, over: 7, lit: true, shadow: 18 }, wings: { is: 'psalm-91/wings', over: 4, lit: true },
  ...each(ROCKS, (i) => (i ? { like: 'boulder-1', over: 6, shadow: 70 } : { over: 6, shadow: 70 })), ...each(LURKS, () => ({ like: 'foe', tones: DARK, over: 4 })), accuser: { is: 'man4.point' }, ...each(LIAR, () => ({ like: 'accuser', tones: DARK, over: 6 })), ...each(FUMES, (i) => (i ? { like: 'fume-1', over: 9 } : { over: 9 })),
  brow: { behind: true, over: 6, sharp: 0.5, travels: 760 }, tree: { is: 'psalm-1/tree', over: 2, shadow: 50, sharp: 0.7 }, home: { is: 'psalm-121/home', over: 1, sharp: 0.5 }, ...each(FOLK, (i) => ({ is: ['woman4.headload+jar', 'farmer.walk', 'child2.childrun', 'girl.childrun', 'shepherd.walk+staff', 'oldwoman.sit'][i], limbs: false, over: 3, shadow: 24 })), ...each(FLOCK, (i) => (i ? { like: 'sheep-1', over: 3, shadow: 28 } : { is: 'a-sheep', over: 3, limbs: false, shadow: 28 })),
};

export const first = {
  'height-1': { z: 2.1, show: 0 }, 'height-2': { z: 1, show: 0 }, field: { z: 0.3, show: 0 }, trail: { y: 8, z: 0.16, show: 0 }, ring: { z: 0.24, size: 0.2, show: 0 }, lamp: { dx: 44, y: 6, z: 0.17, size: 0.86, show: 0 }, 'lamp/flame': { size: 0.1, show: 0 }, david: { dx: -18, z: 0.2, pose: 'slumps', show: 0 },
  ...each(EYES, (i) => ({ x: [-30, 30, -10, 10][i], dx: [-118, 120, -92, 96][i], y: [-70, -96, -176, -40][i], z: 0.5, size: [1, 0.86, 0.66, 0.74][i], tall: 0.02, show: 0 })), ...each(WOLVES, (i) => ({ dx: [-330, 330, 400][i], y: [4, 6, 0][i], z: [0.24, 0.2, 0.6][i], size: [0.82, 0.86, 0.94][i], face: i ? -1 : 1 })), camp: { y: -58, z: 1, show: 0 }, fires: { y: -58, z: 0.99, show: 0 }, ...each(SPEARS, (i) => ({ x: [-60, 60, -20, 20][i], dx: [-150, 148, -96, 104][i], y: 80, z: 0.8, size: 1.2, face: [1, -1, 1, -1][i], show: 0 })),
  house: { z: 0.56, size: 0.9 }, hall: { y: 0, z: 0.6, show: 0 }, veil: { y: 0, z: 0.61, show: 0 }, 'veil/inner': { show: 0.9 }, core: { y: -116, z: 0.605, size: 0.2, show: 0 }, 'stand-1': { dx: -112, z: 0.42, show: 0 }, 'stand-2': { dx: 112, z: 0.42, show: 0 }, beam: { y: 30, z: 0.3, show: 0 },
  hut: { y: 6, z: 0.16, size: 0.82, show: 0 }, 'hut/l': { turn: 62 }, 'hut/r': { turn: -62 }, spire: { y: 12, z: 0.26, size: 0.78, tall: 0.02 }, altar: { dx: 50, z: 0.22, size: 0.42, show: 0 }, ...each(TUNES, () => ({ z: 0.14, size: 0.5, show: 0 })),
  face: { dx: 30, y: -250, z: 1.9, size: 1.2, show: 0 }, ...each(BANKS, (i) => ({ x: i ? 200 : -200, dx: i ? 460 : -460, y: -250, z: 1.5, size: 1.5, face: i ? -1 : 1 })), voice: { z: 0.16, turn: 90 }, heart: { z: 0.17, size: 0.1, show: 0 },
  father: { dx: -50, z: 0.24 }, mother: { dx: 50, z: 0.25, face: -1 }, child: { z: 0.2, show: 0 }, wings: { y: 6, z: 0.26, size: 0.56, show: 0 }, 'wings/l': { turn: 74 }, 'wings/r': { turn: -74 }, ...each(ROCKS, (i) => ({ y: 4, z: [0.34, 0.06, 0.36][i], size: [0.9, 0.66, 1][i], face: [1, -1, -1][i] })), ...each(LURKS, (i) => ({ z: [0.38, 0.1, 0.4][i], size: [1, 0.9, 1.1][i], face: -1 })),
  ...each(LIAR, (i) => ({ x: [-20, 20, -50, 50][i], dx: [-116, 118, -148, 150][i], y: 150, z: [0.22, 0.24, 0.4, 0.42][i], face: i % 2 ? -1 : 1, size: 1.06, show: 0 })), ...each(FUMES, () => ({ z: 0.15, size: 0.06, show: 0 })),
  brow: { y: 2, z: 0.17 }, tree: { x: 60, z: 0.9, size: 1, show: 0 }, home: { x: -70, z: 1.1, size: 0.9, show: 0 }, ...each(FOLK, (i) => ({ x: [-50, 50, -80, -66, 70, -90][i], dx: [-112, 96, -132, -104, 128, -158][i], y: [-6, -4, 0, 2, -10, -4][i], z: [0.84, 0.8, 0.62, 0.66, 0.9, 0.94][i], face: [1, -1, 1, 1, -1, 1][i], show: 0 })), ...each(FLOCK, (i) => ({ x: [60, 74, 96][i], dx: [70, 108, 150][i], z: [0.66, 0.7, 0.62][i], size: 0.9, show: 0 })),
  world: { far: 0, up: 100, zoom: 1.12, night: 0.5 }, sky: { is: 'void' },
};

const grows = (at, over, size) => ['ring', at, over, { show: 1, size }, 'out'];

export const beats = [
  // «The Lord is my light and my salvation—whom shall I fear? The Lord is the stronghold of my life—of whom shall I be afraid?»
  { verse: '19.27.1', lasts: 14, cues: [
    ['height-1 height-2 field', 0, 0, { up: 1 }], ['field', 1.6, 4, { show: 1 }], ['height-2', 4, 4, { show: 1 }], ['height-1', 6.4, 3.4, { show: 1 }], ['lamp ring david', 0, 0, { up: 1 }], ['lamp', 0.6, 0.6, { show: 1 }], ['lamp/flame', 0.8, 0.2, { show: 1 }], ['lamp/flame', 0.8, 1, { size: 1 }, 'pop'], ['david', 1.2, 1.6, { show: 1 }], grows(1.2, 3, 0.5), [EYES.join(' '), 0, 0, { up: 1, show: 1 }], ...EYES.map((name, i) => [name, 2.4 + i * 0.5, 0.3, { tall: 1 }]), ['david', 4.4, 0, { pose: 'sits' }], ['sky', 3, 4, 'deep'], ['world', 6.8, 4, { night: 0 }],
    grows(6.6, 2.6, 1.05), ...EYES.map((name, i) => [name, 7 + i * 0.35, 0.25, { tall: 0.02 }]), [EYES.join(' '), 8.6, 0, { up: 0 }], ['sky', 7.4, 4.4, 'night'], ['lamp', 9.8, 0.3, { show: 0 }], ['david', 9.9, 0, { pose: 'holds' }], ['david', 9.9, 1, { dx: -6 }],
  ] },
  // «When the wicked advance against me to devour me, it is my enemies and my foes who will stumble and fall.»
  { verse: '19.27.2', lasts: 13, cues: [
    [WOLVES.join(' '), 0, 0, { up: 1 }], ['wolf-1', 0.6, 3, { dx: -148 }, 'out'], ['wolf-2', 1.2, 3, { dx: 146 }, 'out'], ['wolf-3', 1.8, 3.2, { dx: 134 }, 'out'], ['sky', 0, 3, 'starry'],
    ['ring', 5.6, 0.7, { size: 1.34 }, 'out'], ['ring', 7.6, 2, { size: 1.05 }], ...WOLVES.flatMap((name, i) => { const at = 5.8 + i * 0.5; return [[name, at, 0.45, { y: -26, turn: -34 }, 'out'], [name, at + 0.45, 0.5, { y: -46, turn: -174 }, 'fall'], [name, at + 2.8, 2, { show: 0 }]]; }),
  ] },
  // «Though an army besiege me, my heart will not fear; though war break out against me, even then I will be confident.»
  { verse: '19.27.3', lasts: 12.6, cues: [
    [WOLVES.join(' '), 0, 0, { up: 0 }], ['camp fires', 0, 0, { up: 1 }], ['camp', 0.4, 2, { show: 0.95 }], ['fires', 1.2, 2.4, { show: 1 }], ['world', 0.2, 3, { zoom: 1 }], ['david', 2.2, 0, { pose: 'sits' }], ['lamp', 2.2, 0, { show: 1, dx: 48 }], [SPEARS.join(' '), 4.6, 0, { up: 1 }], [SPEARS.join(' '), 5, 1.4, { y: 0, show: 1 }, 'out', 0.3], ['david', 7.6, 0, { pose: 'sleeps' }], ['david', 7.6, 0.6, { dx: -30 }], ['lamp', 7, 0.8, { dx: 84 }],
  ] },
  // «One thing I ask from the Lord, this only do I seek: that I may dwell in the house of the Lord all the days of my life, to gaze on the beauty of the Lord and to seek him in his temple.»
  { verse: '19.27.4', lasts: 16.4, cues: [
    ['camp fires', 0, 1.6, { show: 0 }], [SPEARS.join(' '), 0, 1.2, { show: 0 }], ['david', 0.2, 0, { pose: 'walks' }], ['david', 0.2, 1, { dx: -14 }], ['lamp', 0.2, 0, { show: 0 }], ['house', 0, 0, { up: 1 }], [`camp fires ${SPEARS.join(' ')}`, 1.8, 0, { up: 0 }], ['world', 0.4, 3, { zoom: 1.1 }], ['house', 4.6, 2.8, { size: 2.6, y: 150 }, 'fall'], ['david', 5.2, 0, { pose: 'looks' }], ['david', 5.2, 1.4, { dx: 0 }],
    ['hall veil core stand-1 stand-2', 5, 0, { up: 1 }], ['hall veil', 5.8, 1.2, { show: 1 }], ['stand-1 stand-2', 6.6, 0.9, { show: 1 }], ['ring', 5.8, 1.2, { show: 0.4 }], ['house', 7.4, 0, { up: 0 }], ['veil/l veil/r', 8.4, 2.2, { wide: 0.26, tall: 0.76 }], ['core', 8.8, 2, { show: 1, size: 1 }, 'out'], ['beam', 9, 0, { up: 1 }], ['beam', 9.4, 2, { show: 0.5 }], ['air', 9, 2.4, { dust: 0.3 }], ['david', 11.4, 0, { pose: 'adores' }],
  ] },
  // «For in the day of trouble he will keep me safe in his dwelling; he will hide me in the shelter of his sacred tent and set me high upon a rock.»
  { verse: '19.27.5', lasts: 13.4, cues: [
    ['hall veil core stand-1 stand-2 beam', 0, 1.3, { show: 0 }], ['air', 0, 1, { dust: 0 }], ['sky', 0.2, 1.8, 'storm'], ['world', 0.4, 1.6, { night: 0.2 }], ['air', 0.8, 1, { rain: 0.9 }], ['david', 0.9, 0, { pose: 'shields' }], ['ring', 0.4, 1, { show: 0.8, size: 0.8 }], ['hall veil core stand-1 stand-2 beam', 1.5, 0, { up: 0 }],
    ['hut', 1.4, 0, { up: 1 }], ['hut', 1.8, 0.9, { show: 0.9 }], ['hut/l hut/r', 2.8, 1.5, { turn: 0 }], ['david', 4.3, 0, { pose: 'sits' }], ['spire', 6.6, 0, { up: 1 }], ['world', 6.9, 0.3, { shake: 3 }], ['spire', 7, 3.6, { tall: 1 }], ['world', 10.2, 0.6, { shake: 0 }], ['air', 9, 2, { rain: 0.3 }],
  ] },
  // «Then my head will be exalted above the enemies who surround me; at his sacred tent I will sacrifice with shouts of joy; I will sing and make music to the Lord.»
  { verse: '19.27.6', lasts: 15.4, cues: [
    ['air', 0, 1.4, { rain: 0 }], ['sky', 0.4, 3, 'starry'], ['world', 0, 2, { night: 0 }], ['spear-1 spear-2 spear-3 spear-4', 0, 0, { up: 1, y: 0, z: 0.34, size: 0.94 }], [SPEARS.join(' '), 0.2, 1, { show: 1 }], ['hut/l hut/r', 0.8, 1.6, { turn: 62 }], ['hut/l', 0.8, 1.6, { turn: 62 }], ['hut/r', 0.8, 1.6, { turn: -62 }], ['hut', 1.8, 1, { show: 0 }], ['david', 1.4, 0, { pose: 'raises' }], [SPEARS.join(' '), 3.4, 2, { show: 0, y: 30 }], ['hut', 3, 0, { up: 0 }],
    ['altar', 5, 0, { up: 1 }], ['altar', 5.2, 1, { show: 1 }], ['david', 6.6, 0, { pose: 'plays' }], ['david', 6.6, 0.8, { dx: -22 }], [TUNES.join(' '), 7, 0, { up: 1 }], ['air', 8, 3, { doves: 0.4 }], ['ring', 7, 2, { size: 1.05, show: 1 }], [SPEARS.join(' '), 5.6, 0, { up: 0 }],
  ] },
  // «Hear my voice when I call, Lord; be merciful to me and answer me. My heart says of you, “Seek his face!” Your face, Lord, I will seek.»
  { verse: '19.27.7-8', lasts: 17, cues: [
    ['air', 0, 1.4, { doves: 0 }], [TUNES.join(' '), 1.2, 0, { up: 0 }], ['altar', 0, 0.8, { show: 0 }], ['altar', 1, 0, { up: 0 }], ['david', 0.2, 0, { pose: 'raises' }], ['david', 0.2, 1, { dx: 0 }], ['spire', 0.2, 2, { tall: 0.02 }], ['spire', 2.4, 0, { up: 0 }], ['sky', 0, 3, 'deep'], ...sound(1.4, { dx: 0, y: -150 }), ...sound(3.6, { dx: 0, y: -150 }),
    ['heart', 5.6, 0, { up: 1 }], ['heart', 5.8, 1, { show: 1, size: 0.9 }, 'pop'], ['david', 6.4, 0, { pose: 'walks' }], ['voice', 6.4, 0, { up: 0 }], ['face', 7, 0, { up: 1 }], ['face', 8, 4, { show: 1, y: -290 }], ['sky', 8, 5, 'starry'], [BANKS.join(' '), 12, 0, { up: 1 }], ['heart', 11, 2, { show: 0 }],
  ] },
  // «Do not hide your face from me, do not turn your servant away in anger; you have been my helper. Do not reject me or forsake me, God my Savior.»
  { verse: '19.27.9', lasts: 15.8, cues: [
    ['heart', 0, 0, { up: 0 }], ['bank-1', 0.2, 3.6, { dx: -74, x: -20 }], ['bank-2', 0.2, 3.6, { dx: 130, x: 20 }], ['face', 2, 2.2, { show: 0.35 }], ['sky', 1, 3.4, 'storm'], ['world', 1, 3, { night: 0.34 }], ['david', 0.6, 0, { pose: 'looks' }], ['ring', 3, 2, { size: 0.5, show: 0.7 }], ['david', 4.6, 0, { pose: 'falls' }], ['lamp', 4.6, 0, { show: 1, dx: 44 }], ['lamp/flame', 4.6, 1, { size: 0.55 }],
    ['lamp/flame', 7, 1, { size: 1.1 }, 'pop'], ['ring', 7, 2, { size: 0.8, show: 1 }], ['bank-1', 9.6, 3.4, { dx: -262, x: -60 }], ['bank-2', 9.6, 3.4, { dx: 330, x: 60 }], ['face', 10, 2.6, { show: 1 }], ['beam', 10, 0, { up: 1, dx: 0 }], ['beam', 10.6, 2, { show: 0.6 }], ['david', 11.6, 0, { pose: 'begs' }], ['world', 10, 3, { night: 0.1 }], ['sky', 10, 4, 'starry'],
  ] },
  // «Though my father and mother forsake me, the Lord will receive me.»
  { verse: '19.27.10', lasts: 9.2, cues: [
    ['father mother child', 0, 0, { up: 1 }], ['child', 0, 0, { show: 1 }], ['beam', 0, 1, { show: 0 }], ['david lamp', 0, 1.4, { show: 0 }], ['ring', 0, 1.4, { show: 0 }], [BANKS.join(' '), 0, 1.8, { show: 0 }], ['face', 0, 1.8, { show: 0 }], ['father', 2.4, 0, { pose: 'goes', face: -1 }], ['mother', 2.6, 0, { pose: 'goes', face: 1 }], ['father', 2.4, 3.6, { dx: -210, x: -60 }, 'even'], ['mother', 2.6, 3.6, { dx: 210, x: 60 }, 'even'], ['father mother', 4.2, 1.6, { show: 0 }], ['sky', 2.6, 2.4, 'night'],
    ['wings', 4, 0, { up: 1 }], ['wings', 4.2, 1.2, { show: 1 }], ['wings/l wings/r', 5, 1.8, { turn: 0 }], ['wings', 5, 1.8, { size: 0.74 }], ['child', 5.6, 0, { pose: 'reaches' }], [`beam face ${BANKS.join(' ')}`, 2, 0, { up: 0 }],
  ] },
  // «Teach me your way, Lord; lead me in a straight path because of my oppressors.»
  { verse: '19.27.11', lasts: 10, cues: [
    ['father mother', 0, 0, { up: 0 }], ['trail', 0, 0, { up: 1 }], ['trail', 0.4, 1.8, { show: 1 }], ['child wings', 0.2, 1, { show: 0 }], ['david', 0, 0, { pose: 'walks', dx: 0 }], ['david', 0.4, 1, { show: 1 }], ['ring', 0.4, 1.6, { show: 1, size: 0.9 }], [`${ROCKS.join(' ')} ${LURKS.join(' ')}`, 0, 0, { up: 1 }], ['child wings', 1.4, 0, { up: 0 }],
  ] },
  // «Do not turn me over to the desire of my foes, for false witnesses rise up against me, spouting malicious accusations.»
  { verse: '19.27.12', lasts: 12, cues: [
    ['david', 1.6, 0, { pose: 'holds' }], [LIAR.join(' '), 1.4, 0, { up: 1 }], [LIAR.join(' '), 2, 1.3, { y: 0, show: 1 }, 'out', 0.35], ['sky', 0.6, 3, 'deep'], [`${ROCKS.join(' ')} ${LURKS.join(' ')}`, 2.4, 0, { up: 0 }], [FUMES.join(' '), 4, 0, { up: 1 }], ['ring', 6, 2, { size: 1.1 }], [LIAR.join(' '), 9.6, 1.8, { show: 0 }, 'smooth', 0.2],
  ] },
  // «I remain confident of this: I will see the goodness of the Lord in the land of the living. Wait for the Lord; be strong and take heart and wait for the Lord.»
  { verse: '19.27.13-14', lasts: 19.6, cues: [
    [`${LIAR.join(' ')} ${FUMES.join(' ')}`, 0, 0, { up: 0 }], ['david', 0.1, 0, { pose: 'walks' }], ['trail', 1, 1.8, { show: 0 }], ['brow tree home', 0, 0, { up: 1 }], ['sky', 0, 3, 'starry'], ['david', 3.2, 0, { pose: 'waits' }], ['david', 3.2, 0.6, { dx: -10 }], ['lamp', 3.2, 0, { show: 1, dx: 46, y: 8 }], ['trail', 3, 0, { up: 0 }], ['sky', 5.4, 5, 'dawn'], ['tree home', 6.4, 4, { show: 1 }], [`${FOLK.join(' ')} ${FLOCK.join(' ')}`, 7, 0, { up: 1 }], [`${FOLK.join(' ')} ${FLOCK.join(' ')}`, 9, 1.6, { show: 1 }, 'smooth', 0.25], ['sky', 11.4, 4.6, 'sunrise'], ['ring', 12, 3, { show: 0.3 }], ['air', 12, 3, { birds: 0.5 }], ['david', 13.4, 0, { pose: 'looks' }], ['david', 15.6, 0, { pose: 'adores' }], ['world', 10, 6, { zoom: 1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of, during }) {
  const { far, fast } = journey(LEGS, during);
  rolls(of, LANDS, far);
  for (const [name, at] of Object.entries(STANDS)) of(name).dx += at - far;
  // The flame lives, and the light goes where he goes.
  const [david, ring] = [of('david'), of('ring')]; const breath = 1 + 0.035 * swing(time, 2.6) + 0.02 * swing(time, 6.1);
  of('lamp/flame').wide = 1 + 0.1 * swing(time, 7.3); of('lamp/flame').tall = 1 + 0.12 * swing(time, 5.1, 1); of('lamp/glow').size = breath;
  Object.assign(ring, { dx: david.dx, size: ring.size * breath });
  // The rock lifts him, and what he has with him.
  const top = of('spire').tall > 0.05 ? 300 * 0.78 * of('spire').tall - 10 : 0; for (const name of ['david', 'ring', 'hut', 'altar']) of(name).y -= top; of('spire').dx = 0;
  const walks = fast > 30 && (beat === HOUSE || beat === SEEKS || beat === PATH || beat === WAITS || beat === LIARS); if (walks) david.y -= 3.4 * Math.abs(swing(time, 5));
  // The wolves run, and lie where they fell.
  WOLVES.forEach((name, i) => { const runs = beat === FOES && since < 5.6 + i * 0.5; if (runs) { const s = Math.min(1, Math.max(0, 1 - (since - 3.4 - i * 0.6) / 1.2)); of(name).y -= 9 * s * Math.abs(swing(time, 9, i)); of(`${name}/leg-f`).turn = 26 * s * swing(time, 9, i); of(`${name}/leg-b`).turn = -26 * s * swing(time, 9, i); } of(`${name}/head`).turn = runs ? 5 * swing(time, 2.2, i) : 0; });
  for (let i = 1; i <= 11; i++) of(`fires/f${i}`).size = 1 + 0.12 * swing(time, 4 + (i % 3), i * 1.7);
  EYES.forEach((name, i) => { of(name).dx += 3 * swing(time, 0.9, i); if (of(name).tall > 0.9 && (time * 0.37 + i * 0.29) % 1 < 0.035) of(name).tall = 0.06; });
  of('core/rays').turn = time * 7; of('core/halo').size = breath; of('face/rays').turn = time * 5; of('face/halo').size = breath;
  of('hut/knot').y = 2 * swing(time, 2); of('hut').turn += beat === HIDES ? 1.2 * swing(time, 3.1) : 0;
  // What he plays goes up, and becomes stars.
  TUNES.forEach((name, i) => { const u = (time * 0.24 + i / TUNES.length) % 1; const on = beat === HIGH ? Math.min(1, Math.max(0, (since - 7.2 - i * 0.3) / 0.8)) : Math.max(0, 1 - since); Object.assign(of(name), { dx: -2 + (i % 2 ? 1 : -1) * (14 + 84 * u) + 9 * swing(time, 2, i), y: -top - 66 - 230 * u, size: 0.28 + 0.34 * u, show: (beat === HIGH || beat === SEEKS ? 1 : 0) * on * Math.sin(Math.PI * Math.min(1, u * 1.15)) }); });
  Object.assign(of('heart'), { dx: david.dx + 2, y: david.y - 62 }); of('heart').size *= 1 + 0.2 * Math.abs(swing(time, 3));
  BANKS.forEach((name, i) => { of(name).dx += 5 * swing(time, 0.5, i * 2); });
  // She who took care of him is gone, and he is carried.
  if (beat === CHILD) { const up = Math.min(Math.max((since - 6) / 2.4, 0), 1); of('child').y -= 30 * up * up * (3 - 2 * up); of('wings').y -= 16 * up; of('father').y -= since > 2.4 ? 3 * Math.abs(swing(time, 5)) : 0; of('mother').y -= since > 2.6 ? 3 * Math.abs(swing(time, 5, 1)) : 0; }
  of('wings/glow').size = breath;
  ROCKS.forEach((name, i) => { of(name).dx += ROCK_AT[i] - far; const peep = Math.min(Math.max((210 - Math.abs(ROCK_AT[i] - far)) / 120, 0), 1); Object.assign(of(LURKS[i]), { dx: ROCK_AT[i] - far + [30, 26, -34][i] * peep, y: 2 }); });
  LIAR.forEach((name, i) => { of(name).dx += 4 * swing(time, 2.4, i) * (i % 2 ? -1 : 1); });
  // What they say is smoke, and it stops where the light begins.
  FUMES.forEach((name, i) => { const u = ((since - 4.4) * 0.3 + i * 0.25) % 1; const on = beat === LIARS && since > 4.4 + i * 0.5 && since < 11 ? 1 : 0; const side = i % 2 ? 1 : -1; Object.assign(of(name), { dx: side * (104 - 48 * u), y: -116 - 16 * u + 5 * swing(time, 2, i), size: 0.1 + 0.42 * u, turn: side * 8 * u, show: on * Math.sin(Math.PI * u) }); });
  // The land of the living.
  FOLK.forEach((name, i) => { of(name).dx += AT[WAITS] - far + (i < 5 ? of(name).face * ((time * [5, 5, 10, 11, 4][i]) % 60 - 30) : 0); of(name).y -= i < 5 ? [2, 2, 6, 7, 2][i] * Math.abs(swing(time, [4, 4, 7, 7.4, 4][i], i)) : 0; }); FLOCK.forEach((name, i) => { of(name).dx += AT[WAITS] - far; of(name).turn = 2 * swing(time, 1.3, i); });
  of('tree/crown').turn = 1.2 * swing(time, 1.1); of('tree/back').turn = 0.8 * swing(time, 1.1, 0.5);
}
