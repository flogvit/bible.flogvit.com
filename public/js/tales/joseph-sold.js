// Joseph is sold, Genesis 37, as it is told at its stop on the walk (docs/claude/vandring.md).
// The long coat goes through all of it. What he dreamt is told as he dreamt it, and the brothers
// stand where the sheaves stood. The well is seen from the side: they eat up there, and he sits below.

import { DUST, puff, sound, VOICE } from '../walk-kit.js';

/** The beats, by what happens in them. */
const [COAT, SHEAVES, , , TAKEN, , SOLD, , HOME] = [0, 1, 2, 3, 4, 5, 6, 7, 8];
/** Those who were with the flock, as they look everywhere else on the site. Benjamin was at home. */
const BROTHERS = ['ruben', 'simeon-leas-sonn', 'levi-leas-sonn', 'juda', 'dan', 'naftali', 'gad-silpas-sonn', 'asjer', 'man5', 'sebulon'];
const N = BROTHERS.map((_, i) => i + 1);
const all = N.map((n) => `b${n}`).join(' ');
const some = (...ns) => ns.map((n) => `b${n}`).join(' ');
/** At home, on both sides of the tent: [x, how far away]. */
const YARD = [[-86, 0.56], [-128, 0.5], [-168, 0.57], [-210, 0.5], [-252, 0.57], [98, 0.57], [140, 0.5], [180, 0.57], [222, 0.5], [262, 0.57]];
/** Eleven places in a ring round him, and none right in front: [to the side, how far away]. */
const RING = Array.from({ length: 11 }, (_, i) => ((30 + i * 30) * Math.PI) / 180).map((a) => [134 * Math.sin(a), 0.34 - 0.2 * Math.cos(a)]);
const ring = (i) => RING[i < 5 ? i : i + 1];
/** The well as it is seen from the side: the ground lies so high up. */
const TOP = -262;
/** Where they sit and eat up there. */
const MEAL = [-104, 112, 156, -150, 200, -196, 246, -242, -290, 292];
/** The sky he dreamt of, and where each of them came down. */
const ARC = Array.from({ length: 11 }, (_, i) => ((154 - i * 12.8) * Math.PI) / 180).map((a) => [200 * Math.cos(a), -262 - 168 * Math.sin(a)]);
const low = (i) => [(i - 5) * 25 + Math.sign(i - 5) * 34, -34 - 12 * Math.cos((i - 5) * 0.9)];
const COINS = Array.from({ length: 20 }, (_, i) => i + 1);

const pose = (name) => ({ stands: `${name}.stand`, away: `${name}.back`, folds: `${name}.fold`, sits: `${name}.sitback`, eats: `${name}.sit+bread` });
const dressed = (is, clothes) => (clothes ? Object.fromEntries(Object.entries(is).map(([key, line]) => [key, line.replace(/(\.\w+)/, `$1:${clothes}`)])) : is);
const PLAIN = 'josef-gt';
const CLOTH = 'wool/brown,curls';

export const cast = {
  ...DUST, ...VOICE, voice: { ...VOICE.voice, over: 6 },
  tent: { behind: true, lit: 'glow', over: -4 }, 'sheep-1': { is: 'grazing', over: 1, shadow: 60 }, 'sheep-2': { like: 'sheep-1', over: 1, shadow: 60 },
  jacob: { is: { stands: 'jakob-israel.stand', offers: 'jakob-israel.reach', scolds: 'jakob-israel.talk', keeps: 'jakob-israel.fold', waits: 'jakob-israel.up', mourns: 'jakob-israel.sitsad', sits: 'jakob-israel.sit' }, over: 2, shadow: 30 },
  plain: { is: { stands: `${PLAIN}.stand:${CLOTH}`, glad: `${PLAIN}.raise:${CLOTH}`, sits: `${PLAIN}.sitsad:${CLOTH}`, calls: `${PLAIN}.up:${CLOTH}`, walks: `${PLAIN}.walk:${CLOTH}` }, over: 4, shadow: 30, sharp: 1.5 },
  boy: { over: 4, shadow: 32, sharp: 1.3 }, asleep: { over: 3, shadow: 60, sharp: 1.2 }, coat: { over: 9, sharp: 1.2 },
  ...Object.fromEntries(N.map((n) => { const who = BROTHERS[n - 1]; return [`b${n}`, { is: dressed({ ...pose(who), ...(n === 1 && { pleads: `${who}.raise`, weeps: `${who}.weep`, walks: `${who}.walk+crook`, looks: `${who}.bend` }), ...(n === 4 && { points: `${who}.point`, pulls: `${who}.reach`, takes: `${who}.give+purse` }), ...((n === 2 || n === 3) && { bows: `${who}.bow`, brings: `${who}.give` }) }, who === 'man5' && 'red/wool,beard'), over: n % 3, shadow: 30 }]; })),
  stubble: { sharp: 0.6, travels: 40 }, mine: { over: 1, shadow: 44, sharp: 1.1 }, ...Object.fromEntries(RING.map((_, i) => [`sheaf-${i + 1}`, { over: 1, shadow: 32 }])),
  sun: { over: 0 }, moon: { over: 0 }, 'star-1': { over: 2 }, ...Object.fromEntries(ARC.slice(1).map((_, i) => [`star-${i + 2}`, { like: 'star-1', over: 2 }])),
  mouth: { over: -2 }, earth: { sharp: 0.7, travels: 20 }, crook: { over: 5 }, fire: { is: 'campfire', over: 1 },
  'camel-1': { over: 0, shadow: 80 }, 'camel-2': { like: 'camel-1', limbs: true, over: 0, shadow: 80 }, 'camel-3': { like: 'camel-1', limbs: true, over: 0, shadow: 80 },
  trader: { is: { walks: 'merchant.walk', gives: 'merchant.give+coins', stands: 'merchant.stand' }, over: 3, shadow: 30 }, guide: { is: 'merchant2.walk+staff', limbs: false, over: 2, shadow: 30 },
  'coin-1': { over: 12 }, ...Object.fromEntries(COINS.slice(1).map((n) => [`coin-${n}`, { like: 'coin-1', over: 12 }])),
  torn: { over: 9 }, lap: { over: 6 }, 'woman-1': { is: 'woman2.tend', limbs: false, over: 3, shadow: 30 }, 'woman-2': { is: 'woman3.weep', limbs: false, over: 1, shadow: 28 }, little: { is: 'benjamin.child', over: 5, shadow: 22 },
  hills: { behind: true, sharp: 0.6, travels: 30 }, train: { is: 'camels', over: 1 }, last: { is: { walks: `${PLAIN}.walk:${CLOTH}`, looks: `${PLAIN}.up:${CLOTH}` }, over: 2, lit: true, sharp: 2 },
};

export const first = {
  tent: { x: 0, dx: 26, z: 0.78, size: 1.05 }, 'tent/glow': { show: 0 }, 'sheep-1': { x: -200, z: 0.4, size: 0.9 }, 'sheep-2': { x: 210, z: 0.42, face: -1, size: 0.9 },
  jacob: { dx: 62, z: 0.18, face: -1, pose: 'stands' }, plain: { dx: -38, z: 0.18, pose: 'stands' }, boy: { dx: -38, z: 0.18, pose: 'shows' }, asleep: { dx: 4, z: 0.3 },
  coat: { dx: 20, y: -78, z: 0.14, size: 0.16 }, ...Object.fromEntries(YARD.map(([x, z], i) => [`b${i + 1}`, { x, z, pose: 'stands' }])),
  stubble: { z: 0.72 }, mine: { dx: 0, z: 0.34 }, ...Object.fromEntries(RING.map(([dx, z], i) => [`sheaf-${i + 1}`, { dx: dx * 1.5, z: z + 0.06 }])),
  sun: { dx: -122, y: -236, z: 0.6, size: 0.1 }, moon: { dx: 138, y: -236, z: 0.6, size: 0.1 }, ...Object.fromEntries(ARC.map(([dx, y], i) => [`star-${i + 1}`, { dx, y, z: 0.6, size: 0.1 }])),
  mouth: { z: 0.2 }, earth: { z: 0.3 }, 'earth/beam': { show: 1 }, crook: { dx: 14, z: 0.29, y: TOP - 210 }, fire: { dx: -152, y: TOP + 2, z: 0.3, size: 0.42 },
  ...Object.fromEntries([1, 2, 3].map((n) => [`camel-${n}`, { x: 0, dx: -420 - n * 236, y: TOP + 6, z: 0.3, size: 0.78 }])), trader: { dx: -470, y: TOP + 4, z: 0.3, pose: 'walks' }, guide: { dx: -560, y: TOP + 4, z: 0.3 },
  ...Object.fromEntries(COINS.map((n, i) => [`coin-${n}`, { dx: -108 + (i % 10) * 24, y: TOP - 226 + Math.floor(i / 10) * 30, z: 0.28, size: 0.1 }])),
  torn: { z: 0.16, size: 0.9 }, lap: { z: 0.14, size: 0.95 }, 'woman-1': { dx: -36, z: 0.2 }, 'woman-2': { dx: 168, z: 0.36 }, little: { dx: 116, z: 0.16 },
  hills: { z: 1.3 }, train: { x: 100, z: 1.5, size: 1.05 }, last: { x: -50, dx: -14, z: 1.42, size: 0.8, pose: 'walks' },
  world: { far: 0, bare: 1 }, air: {}, sky: { is: 'morning' },
};

/** They are where they were in the yard, or anywhere else, before anyone has seen it. */
const put = (n, at, to) => [`b${n}`, at, 0, { x: 0, dx: 0, y: 0, size: 1, face: 1, jumps: 0, fall: 0, turn: 0, ...to }];

export const beats = [
  // A long coat, and he loved him more than all the others.
  { verse: '1.37.3', lasts: 7.2, cues: [
    ['hills', 0, 0.6, { up: 1 }], ['tent', 0.15, 0.6, { up: 1 }, 'pop'], ['jacob', 0.3, 0.45, { up: 1 }, 'pop'], ['plain', 0.5, 0.45, { up: 1 }, 'pop'], [all, 0.6, 0.4, { up: 1 }, 'pop', 0.06], ['sheep-1 sheep-2', 0.8, 0.4, { up: 1 }, 'pop', 0.2],
    ['jacob', 1.4, 0, { pose: 'offers' }], ['coat', 1.4, 0, { up: 1 }], ['coat', 1.4, 0.55, { size: 1, dx: 14, y: -34 }, 'pop'], ['plain', 2, 0, { pose: 'glad' }], ['plain', 2, 0.18, { y: -20 }, 'out'], ['plain', 2.18, 0.18, { y: 0 }, 'fall'],
    ['world', 1.6, 0.8, { zoom: 1.24 }], ['world', 0, 0, { at: 'jacob', up: 90 }],
    // On with it.
    ['coat', 2.6, 0.45, { dx: -38, y: -124 }, 'out'], ['coat', 3.05, 0.28, { y: -8 }, 'fall'], ['plain', 3.3, 0, { up: 0 }], ['coat', 3.32, 0, { up: 0 }], ['boy', 3.3, 0, { up: 1 }], ['boy', 3.3, 0.16, { y: -14 }, 'out'], ['boy', 3.46, 0.16, { y: 0 }, 'fall'],
    ['boy', 3.8, 0.3, { wide: -1 }], ['boy', 4.1, 0.3, { wide: 1 }], ['jacob', 3.6, 0, { pose: 'stands' }], ['world', 4.1, 0.7, { zoom: 1 }],
    // He shows it to the others, and they turn away.
    ['boy', 4.5, 0, { pose: 'walks', face: -1 }], ['boy', 4.5, 0.7, { dx: -76, z: 0.24 }, 'even'], ['boy', 5.2, 0, { pose: 'shows', face: 1 }],
    ...N.map((n, i) => [`b${n}`, 5.3 + [0, 2, 1, 4, 3, 6, 5, 8, 7, 9][i] * 0.1, 0, { pose: 'away' }]), ['boy', 6.5, 0, { pose: 'stands' }],
  ] },
  // We were binding sheaves. Mine rose, and yours stood round it and bowed.
  { verse: '1.37.7', lasts: 8.2, cues: [
    [`${all} sheep-1 sheep-2 jacob boy`, 0, 0.3, { up: 0 }], ['sky', 0, 0.8, 'night'], ['tent/glow', 0.3, 0.6, { show: 1 }], ['asleep', 0.35, 0.4, { up: 1 }], ['world', 0.1, 1, { at: 'asleep', up: 50, zoom: 1.3, night: 0.3 }],
    ['sky', 1.4, 1, 'gold'], ['tent asleep', 1.5, 0.35, { up: 0 }], ['stubble', 1.4, 0.5, { up: 1 }], ['world', 1.4, 0.8, { zoom: 1, up: 80, night: 0 }],
    ['mine', 1.8, 0.3, { up: 0.26 }], [RING.map((_, i) => `sheaf-${i + 1}`).join(' '), 1.8, 0.3, { up: 0.24 }, 'smooth', 0.03],
    ['mine', 2.6, 0.6, { up: 1, size: 1.12 }, 'pop'], ['mine', 2.6, 0.3, { y: -16 }, 'out'], ['mine', 2.9, 0.3, { y: 0 }, 'fall'],
    ...RING.flatMap(([dx, z], i) => [[`sheaf-${i + 1}`, 3.3 + ((i * 4) % 11) * 0.07, 0.3, { up: 1 }, 'pop'], [`sheaf-${i + 1}`, 3.7 + ((i * 4) % 11) * 0.05, 0.6, { dx, z, jumps: 12 }, 'even'], [`sheaf-${i + 1}`, 4.35 + ((i * 4) % 11) * 0.05, 0, { jumps: 0 }]]),
    ...RING.flatMap(([dx], i) => { const at = 5 + ((i * 7) % 11) * 0.08; const lean = -Math.sign(Math.round(dx)) * Math.min(1, Math.abs(dx) / 60); return [[`sheaf-${i + 1}/top`, at, 0.45, { turn: lean * 74 }], [`sheaf-${i + 1}/foot`, at, 0.45, { turn: lean * 10 }], [`sheaf-${i + 1}`, at, 0.45, { fall: lean ? 0 : 0.45 }]]; }),
    // They stand where the sheaves stood, and do not.
    [`mine ${RING.map((_, i) => `sheaf-${i + 1}`).join(' ')}`, 6.7, 0.25, { up: 0 }], ['stubble', 6.7, 0.3, { up: 0 }], ['sky', 6.6, 0.6, 'day'], ['boy', 6.7, 0, { dx: 0, z: 0.34, pose: 'tells' }], ['boy', 6.8, 0.35, { up: 1 }, 'pop'],
    ...N.flatMap((n, i) => [put(n, 6.7, { dx: ring(i)[0], z: ring(i)[1], pose: ring(i)[1] < 0.3 ? 'away' : 'folds' }), [`b${n}`, 6.8 + i * 0.03, 0.35, { up: 1 }, 'pop']]), ['boy', 7.7, 0, { pose: 'stands' }],
  ] },
  // The sun, the moon and eleven stars.
  { verse: '1.37.9', lasts: 7, cues: [
    [`${all} boy`, 0, 0.3, { up: 0 }], ['sky', 0, 0.8, 'starry'], ['asleep', 0.3, 0.35, { up: 1 }], ['world', 0, 0.6, { at: 'asleep', up: 50, zoom: 1.2, night: 0.3 }],
    ['asleep', 1.2, 0.3, { up: 0 }], ['boy', 1.2, 0, { dx: 0, z: 0.5, pose: 'stands' }], ['boy', 1.3, 0.4, { up: 1 }], ['world', 1.1, 0.8, { zoom: 1 }],
    ['sun moon', 1.4, 0, { up: 1 }], ['sun', 1.4, 0.6, { size: 0.7 }, 'pop'], ['moon', 1.55, 0.6, { size: 0.84 }, 'pop'], ...ARC.flatMap((_, i) => [[`star-${i + 1}`, 1.7 + i * 0.07, 0, { up: 1 }], [`star-${i + 1}`, 1.7 + i * 0.07, 0.35, { size: 1 }, 'pop']]),
    ['boy', 3, 0, { pose: 'shows' }], ['sun', 3.1, 1.3, { dx: -146, y: -26, turn: 32 }], ['moon', 3.1, 1.3, { dx: 160, y: -26, turn: -32 }], ...ARC.map(([], i) => [`star-${i + 1}`, 3.2 + Math.abs(i - 5) * 0.08, 1.2, { dx: low(i)[0], y: low(i)[1], size: 0.8, turn: 40 * Math.sign(5 - i) }]),
    // His father scolded him, and kept it in mind.
    [ARC.map((_, i) => `star-${i + 1}`).filter((name) => name !== 'star-8').join(' '), 5, 0.3, { show: 0 }], ['sun moon', 5, 0.3, { show: 0 }], ['sky', 4.9, 0.7, 'evening'], ['world', 4.9, 0.6, { night: 0 }], ['jacob', 5, 0, { dx: 66, z: 0.42, pose: 'scolds', face: -1 }], ['jacob', 5.05, 0.35, { up: 1 }, 'pop'], ['boy', 5.1, 0, { pose: 'stands' }],
    ['jacob', 5.9, 0, { pose: 'keeps' }], ['star-8', 5.9, 0.6, { dx: 68, y: -84, z: 0.4, size: 0.5, turn: 0 }], ['star-8', 6.5, 0.3, { size: 0.1, show: 0 }],
  ] },
  // They saw him a long way off.
  { verse: '1.37.18', lasts: 7, cues: [
    [`jacob boy ${ARC.map((_, i) => `star-${i + 1}`).join(' ')} sun moon`, 0, 0.25, { up: 0 }], ['sky', 0, 0.7, 'noon'],
    ...N.flatMap((n, i) => [put(n, 0.1, { x: [-150, -96, 104, -34, 160, -206, 60, 214, -250, 254][i], z: [0.1, 0.24, 0.12, 0.3, 0.26, 0.28, 0.3, 0.12, 0.12, 0.28][i], pose: 'sits' }), [`b${n}`, 0.2 + i * 0.03, 0.35, { up: 1 }, 'pop']]),
    ['sheep-1', 0.1, 0, { x: -110, z: 0.52 }], ['sheep-2', 0.1, 0, { x: 150, z: 0.56 }], ['sheep-1 sheep-2', 0.3, 0.4, { up: 1 }, 'pop', 0.1],
    ['boy', 0.3, 0, { dx: 96, y: -118, z: 1.26, pose: 'walks', face: -1, size: 0.6 }], ['boy', 0.4, 0.3, { up: 1 }], ['boy', 0.4, 3.4, { dx: 20, y: -30, z: 1.2, size: 0.7 }, 'even'], ['boy', 3.8, 3.2, { dx: 24, y: 0, z: 1, size: 0.78 }, 'even'],
    ...[7, 4, 2, 5, 3, 8, 6, 1, 10, 9].map((n, i) => [`b${n}`, 1.3 + i * 0.12, 0, { pose: 'away' }]), ['world', 1, 0, { at: 'boy', up: 60 }], ['world', 1.1, 1.2, { zoom: 1.3 }], ['world', 2.6, 0.7, { zoom: 1 }],
    // «Here comes the dreamer», and two of them bow as the sheaves did.
    [some(2, 3), 2.9, 0, { pose: 'bows', y: 0 }], ['b2', 2.9, 0, { face: 1, x: 0, dx: -78, z: 0.14 }], ['b3', 2.9, 0, { face: -1, x: 0, dx: 78, z: 0.14 }], [some(1, 5, 6, 7, 8, 9, 10), 3.1, 0, { jumps: 7 }], [some(1, 5, 6, 7, 8, 9, 10), 4.1, 0, { jumps: 0 }],
    // Heads together, and Reuben between them.
    ['sky', 4.2, 1, 'fog'], [some(2, 3), 4.3, 0, { pose: 'away', face: 1 }], ...N.slice(1).map((n, i) => [`b${n}`, 4.4, 0.6, { x: 0, dx: [-52, 50, -96, 98, -140, 142, -30, 28, 176][i], z: [0.2, 0.2, 0.26, 0.26, 0.22, 0.22, 0.34, 0.34, 0.3][i] }]),
    ['b1', 4.7, 0, { up: 0, x: 0, dx: 0, z: 0.08, pose: 'pleads' }], ['b1', 5, 0.35, { up: 1 }, 'pop'], ['mouth', 5.7, 0, { dx: 0, z: 0.02 }],
  ] },
  // They took the coat off him.
  { verse: '1.37.23', lasts: 5, cues: [
    ['b1', 0, 0.3, { dx: -150, z: 0.24 }], ['b1', 0.3, 0, { pose: 'away' }], ['boy', 0, 1.2, { z: 0.36, dx: 0 }, 'even'], ['boy', 0, 1.2, { size: 1 }, 'even'], ['boy', 1.2, 0, { pose: 'cheers', face: 1 }],
    ...N.map((n, i) => [`b${n}`, 0, 0.5, { dx: [-176, -92, 92, -132, 132, -170, 172, -64, 70, 210][i], z: [0.26, 0.3, 0.3, 0.2, 0.2, 0.36, 0.36, 0.44, 0.44, 0.28][i] }]),
    ...N.map((n, i) => [`b${n}`, 1.7 + i * 0.03, 0.45, { dx: [-132, -34, 36, -78, 80, -104, 108, -56, 58, 142][i], z: [0.22, 0.2, 0.2, 0.22, 0.22, 0.3, 0.3, 0.42, 0.42, 0.24][i] }, 'fall']), ...puff(1, 2.1, -20, 0.16, 0.7), ...puff(4, 2.2, 70, 0.17, 0.55), ['sheep-1 sheep-2', 1.6, 0.3, { up: 0 }],
    ['boy', 2.2, 0, { up: 0 }], ['coat', 2.3, 0, { up: 1, dx: 4, y: -70, z: 0.24, size: 1, turn: 0 }], ['coat', 2.3, 0.6, { y: -300, turn: 150 }, 'out'], ['coat', 2.9, 0.55, { y: -14, dx: -92, z: 0.13, turn: 262 }, 'fall'], ...puff(2, 3.4, -110, 0.12, 0.5),
    // And there is a well.
    ['mouth', 3, 0, { dx: 0, z: 0.22 }], ['mouth', 3, 0.1, { up: 1 }], ...N.map((n, i) => [`b${n}`, 3.4 + i * 0.02, 0.5, { dx: [-196, -112, 114, -150, 152, -178, 184, -96, 100, 214][i] }]), ...puff(3, 3.6, 0, 0.2, 0.8), ['world', 4.2, 0, { at: 'mouth', up: 0 }], ['world', 4.2, 0.8, { zoom: 6 }, 'fall'],
  ] },
  // The well was empty. There was no water in it.
  { verse: '1.37.24', lasts: 7.6, cues: [
    [`${all} mouth coat`, 0, 0, { up: 0 }], ['earth', 0, 0, { up: 1 }], ['earth/beam', 0, 0, { show: 0 }], ['earth/beam', 0.2, 1.4, { show: 1 }], ['plain', 0, 0, { up: 1, dx: 0, y: 0, z: 0.29, pose: 'sits' }], ['sky', 0, 0.5, 'noon'], ['world', 0, 0, { at: 'plain', up: 88, zoom: 2.5, far: 0 }], ['world', 0, 2.4, { zoom: 2.2 }, 'out'],
    ...N.flatMap((n, i) => [put(n, 0, { dx: MEAL[i], y: TOP + 3, z: 0.3, pose: [0, 3, 5, 8].includes(i) ? 'sits' : 'eats', up: 1 })]), ['fire', 0, 0, { up: 1 }],
    ['plain', 1.2, 0, { pose: 'calls' }], ...sound(1.6, { dx: 8, y: -170, z: 0.28, turn: 90, size: 0.8 }),
    ['world', 2.4, 2, { zoom: 1, up: 160 }], ...sound(3.6, { dx: 8, y: -190, z: 0.28, turn: 90, size: 0.9 }),
    // Reuben looks down, and goes away with the sheep.
    ['b1', 4.6, 0, { pose: 'stands' }], ['b1', 4.6, 0.4, { dx: -84 }], ['b1', 5, 0, { pose: 'looks' }], ['plain', 5.8, 0, { pose: 'sits' }], ['b1', 5.9, 0, { pose: 'walks', face: -1 }], ['b1', 5.9, 1.7, { dx: -420 }, 'even'],
  ] },
  // For twenty pieces of silver.
  { verse: '1.37.28', lasts: 10, cues: [
    ['b1', 0, 0, { up: 0 }], ['camel-1 camel-2 camel-3 trader guide', 0, 0, { up: 1 }], ['trader', 0, 2.4, { dx: 134 }, 'even'], ...[186, -196, -424].map((dx, i) => [`camel-${i + 1}`, 0, 2.5, { dx }, 'even']), ['guide', 0, 2.4, { dx: 330 }, 'even'],
    ['b4', 0.8, 0, { pose: 'points', face: -1 }], ['b4', 0.8, 0.16, { y: TOP - 12 }, 'out'], ['b4', 0.96, 0.16, { y: TOP + 3 }, 'fall'], [some(2, 3, 5, 6, 7, 8), 1.2, 0, { pose: 'sits' }, 'smooth', 0.1], ['b2', 1.7, 0.5, { dx: 190 }], ['b3', 1.7, 0.5, { dx: 232 }], ['b5', 1.7, 0.5, { dx: 268 }], ['trader', 2.4, 0, { pose: 'stands', face: -1 }],
    // Up again, by a shepherd's staff.
    ['b4', 1.9, 0, { face: 1, pose: 'stands' }], ['b4', 1.9, 0.5, { dx: -68 }], ['b4', 2.4, 0, { pose: 'pulls' }], ['crook', 2.3, 0, { up: 1 }], ['crook', 2.3, 0.5, { y: -128 }], ['plain', 2.7, 0, { pose: 'calls', face: -1, dx: 4 }], ['plain', 3.1, 1.2, { y: TOP }, 'even'], ['crook', 3.1, 1.2, { y: TOP - 128 }, 'even'],
    ['plain', 4.3, 0.18, { dx: 42, y: TOP - 16 }, 'out'], ['plain', 4.48, 0.18, { dx: 82, y: TOP + 3 }, 'fall'], ['plain', 4.9, 0.5, { dx: 142 }], ['trader', 4.8, 0.5, { dx: 84 }], ['crook', 4.4, 0.2, { up: 0 }], ['plain', 4.66, 0, { pose: 'stands', face: 1 }], ['b4', 4.5, 0, { pose: 'stands' }],
    ['trader', 5.2, 0, { pose: 'gives' }], ...COINS.flatMap((n, i) => [[`coin-${n}`, 5.2 + i * 0.07, 0, { up: 1 }], [`coin-${n}`, 5.2 + i * 0.07, 0.25, { size: 1 }, 'pop']]), ['b4', 6.5, 0, { pose: 'takes' }],
    ...COINS.flatMap((n, i) => [[`coin-${n}`, 6.8 + (i % 10) * 0.05 + Math.floor(i / 10) * 0.03, 0.4, { dx: -14, y: TOP - 80, size: 0.5 }, 'fall'], [`coin-${n}`, 7.22 + (i % 10) * 0.05 + Math.floor(i / 10) * 0.03, 0, { up: 0 }]]),
    // And they took him with them.
    ['trader', 7.5, 0, { pose: 'walks', face: 1 }], ['trader', 7.6, 2.4, { dx: 540 }, 'even'], ['guide', 7.4, 2.4, { dx: 760 }, 'even'], ...[720, 470, 250].map((dx, i) => [`camel-${i + 1}`, 7.4, 2.6, { dx }, 'even']), ['plain', 7.9, 0, { pose: 'walks' }], ['plain', 7.9, 2.1, { dx: 330 }, 'even'], ['b4', 8.2, 0, { pose: 'away' }],
  ] },
  // Reuben came back to the well.
  { verse: '1.37.29', lasts: 4.8, cues: [
    ['camel-1 camel-2 camel-3 trader guide plain', 0, 0, { up: 0 }], [some(2, 3, 4, 5, 6, 7, 8, 9, 10), 0, 0, { pose: 'sits' }], ['b4', 0, 0, { dx: -196 }], ['b6', 0, 0, { dx: -238 }], ['b8', 0, 0, { dx: -282 }], ['b1', 0, 0, { up: 1, dx: -330, face: 1, pose: 'walks' }], ['b1', 0, 1.3, { dx: -74 }, 'even'], ['world', 0, 1.2, { zoom: 1.2, at: 'earth', up: 190 }],
    ['b1', 1.3, 0, { pose: 'looks' }], ['earth/beam', 1.4, 0.5, { show: 1.6 }], ['b1', 2.3, 0, { pose: 'pleads' }], ['b1', 2.3, 0.16, { y: TOP - 16 }, 'out'], ['b1', 2.46, 0.16, { y: TOP + 3 }, 'fall'], ['b1', 3.3, 0, { pose: 'weeps' }], [some(4, 2, 6, 3), 2.7, 0, { pose: 'away' }, 'smooth', 0.15],
  ] },
  // They sent the coat home.
  { verse: '1.37.34', lasts: 7.6, cues: [
    [`${all} earth fire`, 0, 0.3, { up: 0 }], ['sky', 0, 0.8, 'dusk'], ['world', 0, 0.4, { zoom: 1, at: 'jacob', up: 70 }], ['tent', 0.1, 0, { dx: 60, z: 0.62 }], ['tent', 0.2, 0.5, { up: 1 }, 'pop'], ['jacob', 0.2, 0, { dx: 40, z: 0.18, pose: 'waits', face: -1 }], ['jacob', 0.4, 0.4, { up: 1 }, 'pop'],
    ...[[2, -150, 0.2], [3, -196, 0.28]].flatMap(([n, dx, z]) => [put(n, 0.5, { dx: dx - 170, z, pose: 'brings', up: 1 }), [`b${n}`, 0.5, 1.5, { dx: dx + 60, steps: 1 }, 'even'], [`b${n}`, 2, 0, { steps: 0 }]]), ['torn', 0.5, 0, { up: 1, dx: -262, y: -40, z: 0.16 }], ['torn', 0.5, 1.5, { dx: -50 }, 'even'],
    ['jacob', 1.8, 0, { pose: 'offers' }], ['torn', 2.4, 0.6, { dx: 6 }], ['world', 2.2, 1, { zoom: 1.3 }], ['jacob', 3.2, 0, { pose: 'mourns', face: 1 }], ['torn', 3.2, 0.3, { dx: 38, y: -10, size: 0.5, show: 0 }, 'fall'], ['lap', 3.3, 0, { up: 1, dx: 40 }], ['sky', 3.4, 1.4, 'evening'], ['tent/glow', 3.6, 1.6, { show: 1 }],
    // All his sons and daughters came to comfort him.
    [some(2, 3), 3.5, 0, { pose: 'folds' }], ['world', 4.4, 0.9, { zoom: 1 }], ['woman-1 little woman-2', 4.4, 0.4, { up: 1 }, 'pop', 0.2], ...[[4, -196, 0.42], [5, 214, 0.4], [6, 170, 0.5], [8, -240, 0.34]].flatMap(([n, x, z], i) => [put(n, 4.4, { x, z, pose: 'folds' }), [`b${n}`, 4.7 + i * 0.12, 0.4, { up: 1 }, 'pop']]), ['jacob', 5.8, 0, { face: -1 }],
  ] },
  // And in Egypt they sold him.
  { verse: '1.37.36', lasts: 6.2, cues: [
    ['sky', 0, 1.4, 'starry'], [`${all} woman-1 woman-2 little`, 0.1, 0.4, { up: 0 }, 'smooth', 0.03], ['tent', 0.1, 1.2, { x: -72, dx: -112 }], ['jacob lap', 0.1, 1.2, { x: -44, dx: -58 }], ['world', 0.2, 1, { night: 0.2 }],
    // The hills go down, and there is the next stop on the road.
    ['hills', 0.3, 0.9, { up: 0 }], ['world', 0.3, 0.8, { far: 1, bare: 0 }], ['train', 0.7, 0.5, { up: 1 }], ['last', 0.9, 0.4, { up: 1 }], ['train', 0.7, 5, { x: 192 }, 'even'], ['last', 0.9, 3, { x: 12 }, 'even'], ['last', 3.9, 0, { pose: 'looks' }],
    ...ARC.flatMap(([dx, y], i) => [[`star-${i + 1}`, 0.9, 0, { up: 1, show: 0, dx: dx * 0.92, y: y - 34, z: 0.6, size: 0.62, turn: 0 }], [`star-${i + 1}`, 1.4 + i * 0.16, 0.6, { show: 1 }]]), ['moon', 0.9, 0, { up: 1, show: 0, dx: 0, y: -330, z: 0.62, size: 0.62, turn: 0 }], ['moon', 1.6, 1.2, { show: 1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  // A camel walks with both legs on one side at a time.
  if (beat === SOLD) [1, 2, 3].forEach((n) => {
    const goes = since < 2.5 || since > 7.4;
    const gait = goes ? 0.0001 + time * 5 + n : 0;
    const it = `camel-${n}`;
    for (const [leg, from] of [['near-1', 0], ['near-2', 0.35], ['far-1', Math.PI], ['far-2', Math.PI + 0.35]]) of(`${it}/${leg}`).turn = goes ? 15 * Math.sin(gait + from) : 0;
    of(`${it}/neck`).turn = (goes ? 4 : 1.6) * swing(time, goes ? 5 : 1.4, n);
    of(`${it}/tail`).turn = 9 * swing(time, 2.6, n);
    of(`${it}/load`).turn = goes ? 1.6 * swing(time, 5, n) : 0;
    if (goes) of(it).y -= 3 * Math.abs(Math.sin(gait));
  });
  for (let i = 1; i <= 11; i += 1) of(`star-${i}`).turn += 8 * swing(time, 1.3, i * 1.7);
  of('sun/rays').turn += time * 14;
  if (beat === SHEAVES && since > 1.8) for (let i = 1; i <= 11; i += 1) of(`sheaf-${i}/top`).turn += 2 * swing(time, 2.4, i);
  if (beat === COAT) for (const [sleeve, way] of [['l', 1], ['r', -1]]) of(`coat/sleeve-${sleeve}`).turn += way * 12 * swing(time, 7);
  if (beat === TAKEN) for (const [sleeve, way] of [['l', 1], ['r', -1]]) of(`coat/sleeve-${sleeve}`).turn += way * 26 * swing(time, 9);
  if (beat === HOME) of('torn').turn += 3 * swing(time, 3);
}
