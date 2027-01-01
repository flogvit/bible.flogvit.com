// Psalm 46 (docs/claude/vandring.md). The city on the rock stands still while everything else moves: the mountains fall, the sea comes
// and goes, the realms melt. A quiet river runs through it. At the end it is seen far off over still water, and nothing moves.
import { each, journey, rolls, row, swing } from '../walk-kit.js';

const [REFUGE, FALLS, WAVES, RIVER, MIDST, REALMS, HOSTS, COME, BREAKS, STILL, AGAIN] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
export const clears = true;
export const beside = { psalm: 46, verse: '19.46.2', sky: 'storm', land: 'galilee' };

/** Out of the gate, over the field, and down to the water. */
const LEGS = [[COME, 2.6, 4.4, 620], [STILL, 0, 3.4, 760]];
const LANDS = { 'ridge-1': 900, 'ridge-2': 1000, lea: 800 };
const STANDS = { rock: 0, ash: 700, bow: 672, lance: 676, car: 706, fire: 700, mirror: 1380, shore: 1380, afar: 1380 };
const [BILLOWS, MOUNTS, REALM, HORDES, ANGELS, KIDS, BLOOMS, RINGS] = [row('billow', 3), row('mount', 4), row('realm', 3), row('horde', 2), row('angel', 8), row('kid', 2), row('bloom', 9), row('call', 3)];
const INSIDE = `inside glint ${KIDS.join(' ')} drawer elder skiff dove-1 dove-2`;
const sinks = (names, at, over, to) => names.map((name) => [name, at, over, { y: to }]);

export const cast = {
  'ridge-1': { is: 'psalm-23/ridge-1', behind: true, over: -2, sharp: 0.3, travels: 980 }, 'ridge-2': { is: 'psalm-23/ridge-2', behind: true, over: -1, sharp: 0.36, travels: 1000 }, lea: { is: 'psalm-23/lea', behind: true, sharp: 0.42, travels: 800 },
  rock: { behind: true, over: 2, sharp: 0.9, lit: 'win open glow' }, 'mount-1': { behind: true, over: 1, sharp: 0.5 }, 'mount-2': { behind: true, over: 1, sharp: 0.5 }, 'mount-3': { like: 'mount-1', limbs: true, behind: true, over: 1 }, 'mount-4': { like: 'mount-2', limbs: true, behind: true, over: 1 },
  'billow-1': { behind: true, sharp: 0.36, travels: 460 }, 'billow-2': { behind: true, over: 4, sharp: 0.38, travels: 420 }, 'billow-3': { behind: true, over: 5, sharp: 0.4, travels: 480 }, 'splash-1': { is: 'day-5/splash', behind: true, over: 6 }, 'splash-2': { like: 'splash-1', behind: true, over: 6 },
  ...each(row('run', 5), (i) => ({ is: ['woman.hold+baby', 'man5.carry+sack', 'child.childrun', 'old2.staff+staff', 'girl2.childrun'][i], limbs: false, over: 6 })),
  inside: { behind: true, over: 20, sharp: 0.54, lit: 'holy', travels: 620 }, glint: { behind: true, over: 21, lit: true }, 'kid-1': { is: { plays: 'child.childhold', lifts: 'child.childup' }, over: 24, shadow: 20 }, 'kid-2': { is: { plays: 'girl2.childhold', lifts: 'girl2.childup' }, over: 24, shadow: 20 }, drawer: { is: { tends: 'woman2.tend', looks: 'woman2.back' }, over: 24, shadow: 28 }, elder: { is: { sits: 'old.sit', looks: 'old.sitraise' }, over: 23, shadow: 32 }, skiff: { over: 23 },
  'dove-1': { is: 'day-5/bird-1', over: 25 }, 'dove-2': { like: 'dove-1', limbs: true, over: 25 },
  ...each(REALM, () => ({ behind: true, over: 0, sharp: 0.7, lit: true })), 'horde-1': { behind: true, over: 6, sharp: 0.8 }, 'horde-2': { like: 'horde-1', behind: true, over: 6 }, ...each(RINGS, (i) => (i ? { like: 'call-1', over: 12, lit: true } : { is: 'psalm-130/call-1', over: 12, lit: true })),
  ...each(ANGELS, (i) => (i ? { like: 'angel-1', behind: true, over: 3, lit: true } : { is: 'angel.raise', limbs: false, behind: true, over: 3, lit: true })),
  ash: { behind: true, over: 1, sharp: 0.5, travels: 700 }, bow: { over: 3, sharp: 1.1 }, lance: { over: 4, sharp: 1.1 }, car: { over: 3, sharp: 1.1 }, fire: { is: 'psalm-121/fire', over: 5, lit: true }, ...each(BLOOMS, (i) => (i < 4 ? { is: `day-3/bloom-${i + 1}`, over: 6 } : { like: `bloom-${(i % 4) + 1}`, over: 6 })),
  mother: { is: { walks: 'woman4.walk', points: 'woman4.point', stands: 'woman4.stand', sits: 'woman4.sitback' }, over: 28, shadow: 28 }, son: { is: { walks: 'child2.child', runs: 'child2.childrun', sits: 'child2.sitback' }, over: 29, shadow: 18 },
  mirror: { behind: true, over: 84, lit: 'path', sharp: 0.36, travels: 830 }, shore: { behind: true, over: 9, sharp: 0.44, travels: 990 }, afar: { like: 'rock', limbs: true, behind: true, over: 20, lit: 'win open glow' },
};

export const first = {
  'ridge-1': { z: 2.3 }, 'ridge-2': { z: 1 }, lea: { z: 0.3 }, rock: { y: -34, z: 0.7 }, 'rock/stream': { show: 0 }, 'rock/win': { show: 0 }, 'rock/open': { show: 1 }, 'rock/glow': { show: 0 },
  ...each(MOUNTS, (i) => ({ x: [0, 0, -300, 320][i], dx: [-186, 196, -170, 190][i], y: 20, z: [1, 1.1, 1.3, 1.34][i], size: 1.1, face: [1, -1, -1, 1][i] })), ...each(MOUNTS.map((name) => `${name}/crack`), () => ({ show: 0 })),
  'billow-1': { y: 330, z: 0.95 }, 'billow-2': { y: 300, z: 0.42 }, 'billow-3': { y: 270, z: 0.16 }, 'splash-1': { dx: -190, y: 30, z: 0.9, size: 0.1, show: 0 }, 'splash-2': { dx: 200, y: 30, z: 0.9, size: 0.1, show: 0 },
  ...each(row('run', 5), (i) => ({ dx: [-60, 70, -110, 130, 20][i], z: [0.3, 0.36, 0.26, 0.4, 0.24][i], size: 0.94, face: [1, -1, 1, -1, -1][i] })),
  inside: { y: -20, z: 0.5, size: 0.8, show: 0 }, glint: { y: -20, z: 0.49, size: 0.8, show: 0 }, 'kid-1': { dx: -30, y: 104, z: 0.44, pose: 'plays', show: 0, size: 0.84 }, 'kid-2': { dx: 142, y: 22, z: 0.46, face: -1, pose: 'plays', show: 0, size: 0.94 }, drawer: { dx: -164, y: 62, z: 0.45, pose: 'tends', show: 0 }, elder: { dx: -116, y: 2, z: 0.48, pose: 'sits', show: 0 }, skiff: { dx: -40, y: 40, z: 0.47, size: 0.6, show: 0 }, 'dove-1': { dx: -60, y: -230, z: 0.4, size: 0.5, show: 0 }, 'dove-2': { dx: 90, y: -210, z: 0.4, size: 0.44, face: -1, show: 0 },
  ...each(REALM, (i) => ({ x: [-16, 20, 190][i], dx: [-166, 172, 130][i], y: 10, z: [1.05, 1.1, 1.2][i], size: [0.9, 0.84, 0.9][i], show: 0 })), 'horde-1': { dx: -330, y: -4, z: 0.32, show: 0 }, 'horde-2': { dx: 340, y: 2, z: 0.34, face: -1, show: 0 }, ...each(RINGS, () => ({ y: -150, z: 0.66, size: 0.3, show: 0 })),
  ...each(ANGELS, (i) => ({ x: [0, 0, 0, 0, 0, 0, -190, 190][i], dx: [-166, -208, -240, 166, 208, 240, -140, 140][i], y: [-100, -30, 40, -100, -30, 40, -10, -10][i], z: 0.69, size: 0.62, face: i < 3 || i === 6 ? 1 : -1, show: 0 })),
  ash: { y: 0, z: 0.28, show: 0 }, bow: { y: 6, z: 0.16, size: 0.7 }, lance: { y: 34, z: 0.12, size: 0.6, turn: -8 }, car: { y: 2, z: 0.26, size: 1 }, fire: { y: -8, z: 0.22, size: 0.2, show: 0 }, ...each(BLOOMS, (i) => ({ z: 0.12 + ((i * 5) % 4) * 0.06, size: 0.01 })),
  mother: { dx: 10, y: -128, z: 0.68, size: 0.5, show: 0, pose: 'walks' }, son: { dx: -14, y: -128, z: 0.67, size: 0.5, show: 0, pose: 'walks' }, mirror: { y: -22, z: 0.95 }, shore: { y: 10, z: 0.2 }, afar: { y: -96, z: 1.5, size: 0.9 }, 'afar/road': { show: 0 }, 'afar/win': { show: 1 }, 'afar/glow': { show: 0.4 },
  world: { far: 0, up: 104, zoom: 1.04, night: 0.06 }, sky: { is: 'storm' },
};

export const beats = [
  // «God is our refuge and strength, an ever-present help in trouble.»
  { verse: '19.46.1-2', lasts: 13.6, cues: [
    ['ridge-1 ridge-2 lea', 0, 0.5, { up: 1 }], [`rock ${MOUNTS.join(' ')}`, 0, 0, { up: 1 }], [row('run', 5).join(' '), 0, 0, { up: 1 }], ['air', 2, 4, { rain: 0.35 }], ['world', 2, 5, { night: 0.2 }], ...row('run', 5).flatMap((name, i) => { const at = 1 + i * 1.6; return [[name, at, 2.6, { dx: 34, y: -2, z: 0.69, size: 0.52 }, 'even'], [name, at + 2.6, 0, { face: -1 }], [name, at + 2.6, 1.6, { dx: -42, y: -64, size: 0.46 }, 'even'], [name, at + 4.2, 0, { face: 1 }], [name, at + 4.2, 1.5, { dx: 0, y: -124, size: 0.4 }, 'even'], [name, at + 5.4, 0.4, { show: 0 }]]; }), ['rock/win', 4, 2, { show: 1 }], ['rock/glow', 8, 3, { show: 0.8 }],
  ] },
  // «Therefore we will not fear, though the earth give way and the mountains fall into the heart of the sea,»
  { verse: '19.46.3', lasts: 10.4, cues: [
    [row('run', 5).join(' '), 0.4, 0, { up: 0 }], ['rock/open', 0.2, 0.5, { show: 0 }], [`${BILLOWS.join(' ')} splash-1 splash-2`, 0, 0, { up: 1 }], ['world', 0.6, 0, { shake: 5 }], ['world', 0.7, 2, { shake: 0 }, 'ring'], ...MOUNTS.flatMap((name, i) => { const at = [1.2, 3, 1.9, 3.6][i]; return [[`${name}/crack`, at - 0.5, 0.4, { show: 1 }], [name, at, 3.8, { y: 430, turn: i % 2 ? 13 : -13 }, 'fall'], [name, at + 3.9, 0, { up: 0 }]]; }),
    ...sinks(['lea'], 1, 4.4, 300), ...sinks(['ridge-2'], 1.4, 4.4, 320), ...sinks(['ridge-1'], 2, 4, 360), ...sinks(['billow-1'], 0.3, 4.4, 8), ...sinks(['billow-2'], 0.6, 4.6, 30), ...sinks(['billow-3'], 0.9, 5, 46), ['world', 3.6, 0, { shake: 7 }], ['world', 3.7, 1.6, { shake: 0 }, 'ring'], ['world', 5.4, 0, { shake: 7 }], ['world', 5.5, 1.6, { shake: 0 }, 'ring'],
    ...[1, 2].flatMap((n) => { const at = n === 1 ? 3.6 : 5.3; return [[`splash-${n}`, at, 0.2, { show: 1 }], [`splash-${n}`, at, 0.9, { size: 2.2 }, 'out'], [`splash-${n}`, at + 0.8, 1.2, { show: 0, y: 90 }]]; }), ['air', 1, 3, { rain: 0.8 }],
  ] },
  // «though its waters roar and foam and the mountains quake with their surging.»
  { verse: '19.46.4', lasts: 9, cues: [
    ['world', 0, 5, { zoom: 1.22, night: 0.28 }], ['rock/glow', 1, 3, { show: 1 }], ['air', 6, 2.6, { rain: 0.2 }], ['splash-1 splash-2', 0, 0, { up: 0 }],
  ] },
  // «There is a river whose streams make glad the city of God, the holy place where the Most High dwells.»
  { verse: '19.46.5', lasts: 12, cues: [
    ['world', 0, 1.8, { zoom: 1.5, night: 0 }], [INSIDE, 0.6, 0, { up: 1 }], [INSIDE, 0.8, 1.4, { show: 1 }], ['inside glint', 0.8, 2.4, { size: 1 }, 'out'], ['air', 0, 1.2, { rain: 0 }], ['sky', 0.6, 1.8, 'starry'], ['world', 1.8, 0.01, { zoom: 1.04 }], [`rock ${BILLOWS.join(' ')}`, 2.4, 0, { up: 0 }], ['skiff', 3, 9, { dx: -168, y: 190 }, 'even'], ['kid-1', 6, 0, { pose: 'lifts' }], ['kid-1', 8.6, 0, { pose: 'plays' }], ['kid-2', 8, 0, { pose: 'lifts' }], ['dove-1', 4, 3, { dx: -84, y: -160 }, 'out'],
  ] },
  // «God is within her, she will not fall; God will help her at break of day.»
  { verse: '19.46.6', lasts: 12, cues: [
    ['inside/holy', 0.6, 3, { size: 1.14 }], ['drawer', 1.6, 0, { pose: 'looks' }], ['elder', 2, 0, { pose: 'looks' }], ['kid-1', 2.4, 0, { pose: 'lifts' }], ['kid-2', 2.8, 0, { pose: 'lifts' }], ['sky', 4, 2.8, 'dawn'], ['sky', 7.4, 3.4, 'sunrise'], ['skiff', 1, 1, { show: 0 }],
  ] },
  // «Nations are in uproar, kingdoms fall; he lifts his voice, the earth melts.»
  { verse: '19.46.7', lasts: 13, cues: [
    ['ridge-1 ridge-2 lea', 0, 0, { y: 0, show: 0 }], [`rock ${REALM.join(' ')} ${HORDES.join(' ')} ${RINGS.join(' ')}`, 0, 0, { up: 1 }], ['ridge-1 ridge-2 lea', 0, 1, { show: 1 }], [INSIDE, 0, 1.2, { show: 0 }], ['inside glint', 0, 1.4, { size: 0.8 }], [INSIDE, 1.3, 0, { up: 0 }], ['rock/open', 0, 0, { show: 1 }], ['rock/stream', 0, 0, { show: 1 }], ['sky', 0, 2, 'red'], ['world', 0, 2, { night: 0.1 }], [REALM.join(' '), 0.6, 1.4, { show: 1 }], [HORDES.join(' '), 0.6, 1, { show: 1 }], ['horde-1', 0.8, 4, { dx: -206 }, 'even'], ['horde-2', 0.8, 4, { dx: 212 }, 'even'],
    ['rock/glow', 5, 0.8, { size: 1.5, show: 1 }], ...RINGS.flatMap((name, i) => [[name, 5.4 + i * 0.7, 0, { size: 0.5, show: 0.95 }], [name, 5.42 + i * 0.7, 2.8, { size: 7 }, 'out'], [name, 5.8 + i * 0.7, 2.2, { show: 0 }]]), ['world', 5.6, 0, { shake: 4 }], ['world', 5.7, 1.8, { shake: 0 }, 'ring'],
    ...REALM.flatMap((name, i) => [[name, 6.6 + i * 0.5, 3.6, { tall: 0.06, wide: 1.5 }], [name, 9.2 + i * 0.5, 1.2, { show: 0 }]]), ['horde-1', 6.6, 0, { face: -1 }], ['horde-2', 6.8, 0, { face: 1 }], ['horde-1', 6.8, 3.4, { dx: -560 }, 'fall'], ['horde-2', 7, 3.4, { dx: 570 }, 'fall'], [HORDES.join(' '), 8.6, 1.4, { show: 0 }], ['sky', 8, 3.6, 'dusk'], ['world', 8, 2, { night: 0 }],
  ] },
  // «The Lord Almighty is with us; the God of Jacob is our fortress.»
  { verse: '19.46.8', lasts: 10.4, cues: [
    [`${REALM.join(' ')} ${HORDES.join(' ')} ${RINGS.join(' ')}`, 0, 0, { up: 0 }], ['sky', 0.2, 2.6, 'starry'], [ANGELS.join(' '), 0.4, 0, { up: 1 }], [ANGELS.join(' '), 0.8, 1, { show: 0.95 }, 'smooth', 0.32], ['rock/glow', 1, 2, { size: 1.2, show: 1 }], ['world', 0.4, 6, { zoom: 1.1 }],
  ] },
  // «Come and see what the Lord has done, the desolations he has brought on the earth.»
  { verse: '19.46.9', lasts: 10.4, cues: [
    ['sky', 0, 2, 'dawn'], [ANGELS.join(' '), 0, 1, { show: 0 }, 'smooth', 0.1], [ANGELS.join(' '), 2.4, 0, { up: 0 }], ['world', 0, 2.4, { zoom: 1.08 }], ['mother son', 0, 0, { up: 1 }], ['mother', 0.4, 0.5, { show: 1 }], ['son', 0.6, 0.5, { show: 1 }], ['mother', 0.6, 3.4, { dx: -66, y: 0, z: 0.2, size: 1 }, 'even'], ['son', 0.6, 3.2, { dx: -114, y: 0, z: 0.16, size: 1 }, 'even'], ['ash bow lance car fire', 2, 0, { up: 1 }], ['ash', 3, 1.6, { show: 1 }], ['mother', 7.2, 0, { pose: 'points' }], ['sky', 3, 5, 'fog'],
  ] },
  // «He makes wars cease to the ends of the earth. He breaks the bow and shatters the spear; he burns the shields with fire.»
  { verse: '19.46.10', lasts: 14.6, cues: [
    ['rock', 0, 0, { up: 0 }], ['mother', 0.4, 0, { pose: 'stands' }], ['bow', 0.6, 1.4, { y: -96 }], ['bow/a', 2.4, 0.5, { turn: -46, y: 10 }, 'pop'], ['bow/b', 2.4, 0.5, { turn: 46, y: 10 }, 'pop'], ['bow', 2.5, 0.7, { y: 8 }, 'fall'], ['lance', 3.4, 1.2, { y: -100, turn: 0 }], ['lance/a', 5, 0.4, { turn: 34, y: 6 }, 'pop'], ['lance/b', 5, 0.4, { turn: -38, y: 6 }, 'pop'], ['lance', 5.1, 0.7, { y: 36 }, 'fall'],
    ['fire', 5.6, 0.6, { show: 1 }], ['fire', 5.6, 2.4, { size: 1.5 }], ['car/box', 8, 1.6, { show: 0 }], ['car/wheel', 8.6, 1, { turn: 96, x: 40, y: 24 }], ['car/wheel', 9.4, 1.2, { show: 0 }], ['fire', 9.4, 2, { size: 0.1 }], ['fire', 10.8, 0.6, { show: 0 }], [BLOOMS.join(' '), 8, 0, { up: 1 }], [BLOOMS.join(' '), 8.6, 1, { size: 0.9 }, 'pop', 0.42], ['ash', 9.4, 3.4, { show: 0 }], ['sky', 8, 5, 'gold'], ['bow lance', 11, 1.2, { show: 0 }],
  ] },
  // «Be still, and know that I am God; I will be exalted among the nations, I will be exalted in the earth.»
  { verse: '19.46.11', lasts: 16, cues: [
    ['ash', 0, 0, { up: 0 }], ['mirror shore afar', 0, 0, { up: 1, show: 0 }], ['mirror shore', 0.6, 1.8, { show: 1 }], ['afar', 0.4, 1.4, { show: 1 }], ['mother', 0.2, 0, { pose: 'walks' }], ['mother', 3.4, 0, { pose: 'sits' }], ['mother', 0.4, 3.4, { z: 0.14, y: 14, dx: 26 }, 'even'], ['son', 0.4, 3.4, { z: 0.13, y: 16, dx: -26 }, 'even'], ['son', 3.9, 0, { pose: 'sits' }], ['son', 3.8, 0.1, { size: 0.64 }], [`bow lance car fire ${BLOOMS.join(' ')}`, 3.6, 0, { up: 0 }], ['sky', 2, 5, 'dawn'], ['afar/glow', 6, 6, { show: 1, size: 1.3 }],
  ] },
  // «The Lord Almighty is with us; the God of Jacob is our fortress.»
  { verse: '19.46.12', lasts: 13, cues: [
    ['sky', 0, 4, 'evening'], ['sky', 4.4, 4, 'starry'], ['afar/glow', 2, 4, { show: 1, size: 1.6 }], ['world', 1, 9, { zoom: 1.2 }], ['mirror/path', 2, 4, { show: 0.9 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of, during }) {
  const { far, fast } = journey(LEGS, during);
  rolls(of, LANDS, far);
  for (const [name, at] of Object.entries(STANDS)) of(name).dx += at - far;
  // The sea, and the higher it goes the more it throws itself about.
  const wild = beat === FALLS ? Math.min(1, since / 5) : beat === WAVES ? 1 : beat === RIVER ? 0.8 : 0;
  BILLOWS.forEach((name, i) => { const on = [26, -34, 46][i] * time; const again = [250, 300, 400][i]; of(name).dx += (((on % again) + again) % again) - again / 2; of(name).y += wild * [9, 15, 22][i] * swing(time, [1.3, 1.5, 1.2][i], i * 2); });
  if (beat === REFUGE) row('run', 5).forEach((name, i) => { of(name).y -= 5 * Math.abs(swing(time, 6.4, i)); });
  // A quiet river, and who is there.
  of('glint').y += 7 * ((time * 0.9) % 1); of('glint').show *= 0.45 + 0.55 * Math.sin(((time * 0.9) % 1) * Math.PI); of('inside/holy').size *= 1 + 0.012 * swing(time, 1.6);
  if (beat === RIVER) { of('skiff').turn = 5 * swing(time, 1.7); KIDS.forEach((name, i) => { of(name).y -= 4 * Math.abs(swing(time, 2.8, i * 1.3)); }); }
  ['dove-1', 'dove-2'].forEach((name, i) => { const flap = 24 * swing(time, 8, i * 2); of(`${name}/wing-f`).turn = flap; of(`${name}/wing-b`).turn = flap * 0.8; of(name).dx += 46 * swing(time, 0.7, i * 2.6); of(name).y += 12 * swing(time, 1.3, i); of(name).face = Math.cos(time * 0.7 + i * 2.6) > 0 ? 1 : -1; });
  of('rock/glow').size *= 1 + 0.03 * swing(time, 1.4); of('afar/glow').size *= 1 + (beat === AGAIN ? 0.03 : 0) * swing(time, 1.1);
  if (beat === REALMS) { const shakes = since < 6.4 ? 1 : 1 + (since - 6.4) * 0.5; REALM.forEach((name, i) => { of(name).turn += shakes * 2.2 * swing(time, 3.1, i * 1.7); }); HORDES.forEach((name, i) => { of(name).y -= 5 * Math.abs(swing(time, 5.2, i)); }); }
  ANGELS.forEach((name, i) => { of(name).y += 3 * swing(time, 1.4, i * 0.9); });
  // They walk as long as the road goes by, and then everything is still.
  const walks = (beat === COME && since > 0.6 && since < 7) || (beat === STILL && since < 3.4) ? Math.min(1, 0.4 + fast / 200) : 0;
  of('mother').y -= 4 * walks * Math.abs(swing(time, 5)); of('son').y -= 6 * walks * Math.abs(swing(time, 6.4));
  of('fire').tall = 1 + 0.1 * swing(time, 9); of('fire').wide = 1 + 0.05 * swing(time, 7);
  BLOOMS.forEach((name, i) => { of(name).dx = 530 + i * 40 + (i % 2) * 14 - far; of(name).turn += 3 * swing(time, 1.5, i); });
  if (beat === STILL || beat === AGAIN) of('mirror').dx = 0 + (STANDS.mirror - far);
}
