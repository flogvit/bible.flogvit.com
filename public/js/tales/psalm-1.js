// Psalm 1 (docs/claude/vandring.md). One land goes by: the broad road with those who go, stand and sit on it, the tree by the
// brook, the threshing floor, and the place where the two ways part. The wind that takes the chaff does not move the tree.
import { each, journey, rolls, row, swing } from '../walk-kit.js';

const [ROAD, BROOK, TREE, CHAFF, WIND, WAYS] = [0, 1, 2, 3, 4, 5];
export const clears = true;
export const beside = { psalm: 1, verse: '19.1.1', sky: 'gold', land: 'galilee' };

/** The road, and what stands along it. Under the tree the reader goes down to where the roots drink, and up again. */
const LEGS = [[ROAD, 0.6, 9.8, 900], [ROAD, 10.4, 3.4, 520], [CHAFF, 0, 2.2, 700], [WIND, 0, 2.6, 900], [WAYS, 0, 2.2, 640]];
const DOWN = [[TREE, 2.6, 2, 210], [TREE, 6.2, 2, -210]];
const LANDS = { 'ridge-1': 900, 'ridge-2': 1000, lea: 800, broadway: 800 };
const STANDS = { 'goes-1': 176, 'goes-2': 236, 'stands-1': 470, 'stands-2': 538, 'sits-1': 740, 'sits-2': 858, fire: 800, brook: 1396, soil: 1450, roots: 1450, tree: 1450, floor: 2120, heap: 2090, thresher: 2170, fork: 2170, far: 3020, brink: 3610, trail: 3680 };
const [MOCKERS, ROOTS, FRUITS, HUSKS, SHADES, UNDER, LIGHTS, GUSTS] = [['goes-1', 'goes-2', 'stands-1', 'stands-2', 'sits-1', 'sits-2'], ['r1', 'r2', 'r3', 'r4', 'r5'].map((it) => `roots/${it}`), row('tree/fruit', 7), row('husk', 6), row('shade', 5), row('under', 6), Array.from({ length: 10 }, (_, i) => `trail/p${i + 1}`), row('gust', 3)];
/** When the wind takes each of them. */
const BLOWN = [3.2, 4.1, 5, 5.9, 3.6];
const DARK = ['#1d1a26', '#272332', '#322d3f', '#3d374c', '#494258'];

export const cast = {
  'ridge-1': { is: 'psalm-23/ridge-1', behind: true, over: -2, sharp: 0.4, travels: 940 }, 'ridge-2': { is: 'psalm-23/ridge-2', behind: true, over: -1, sharp: 0.5, travels: 1000 }, lea: { is: 'psalm-23/lea', behind: true, sharp: 0.6, travels: 800 }, broadway: { behind: true, over: 1, sharp: 0.6, travels: 800 },
  he: { is: { walks: 'young.walk', turns: 'young.sad', reads: 'young.sit+openscroll', looks: 'young.sitback', stands: 'young.stand', goes: 'young.back' }, over: 6, shadow: 30, sharp: 1.2 },
  'goes-1': { is: { walks: 'man5.walk', beckons: 'man5.point' }, over: 3, shadow: 28 }, 'goes-2': { is: { walks: 'man9.walk', beckons: 'man9.talk' }, over: 2, shadow: 28 }, 'stands-1': { is: 'servant.point', over: 3, shadow: 28 }, 'stands-2': { is: 'man6.fold', over: 2, shadow: 28 }, 'sits-1': { is: 'man3.sitraise', over: 3, shadow: 30 }, 'sits-2': { is: 'man8.sittalk', over: 3, shadow: 30 }, fire: { is: 'psalm-121/fire', over: 4, lit: true },
  brook: { behind: true, over: 2, sharp: 0.7 }, soil: { behind: true, over: 7, sharp: 0.5, travels: 340 }, roots: { behind: true, over: 8 }, tree: { over: 5, shadow: 60, sharp: 1.1 }, lamp: { is: 'jesus-birth/glow', over: 5, lit: true, sharp: 0.5 },
  mother: { is: 'woman2.reach', over: 7, shadow: 26 }, kid: { is: { runs: 'child2.childrun', lifts: 'child2.childup' }, over: 8, shadow: 18 }, 'dove-1': { is: 'day-5/bird-1', over: 9 }, 'dove-2': { like: 'dove-1', limbs: true, over: 9 },
  floor: { behind: true, over: 2, sharp: 0.7 }, heap: { over: 3 }, thresher: { is: { holds: 'farmer.hold', throws: 'farmer.raise' }, over: 4, shadow: 30 }, fork: { over: 5 }, ...each(HUSKS, (i) => (i ? { like: 'husk-1', over: 9, lit: true } : { over: 9, lit: true })), ...each(GUSTS, (i) => (i ? { like: 'gust-1', over: 10, lit: true } : { is: 'pentecost/gust-1', over: 10, lit: true })),
  far: { like: 'tree', limbs: true, over: 1 }, ...each(SHADES, (i) => ({ like: MOCKERS[i + 1], tones: DARK, over: 5 })), ...each(UNDER, (i) => ({ is: ['woman3.raise', 'old2.staff+staff', 'child.childup', 'man7.raise', 'young.raise', 'man4.heart'][i], limbs: false, over: 2 })), halo: { is: 'jesus-birth/glow', over: 0, lit: true, sharp: 0.4 },
  brink: { behind: true, over: 3, sharp: 0.7, travels: 60 }, fog: { behind: true, over: 4, lit: true, sharp: 0.4, travels: 60 }, trail: { behind: true, over: 2, lit: true }, goal: { is: 'jesus-birth/glow', behind: true, over: -3, lit: true, sharp: 0.5 },
};

export const first = {
  'ridge-1': { z: 2.3 }, 'ridge-2': { z: 1 }, lea: { z: 0.3 }, broadway: { y: 8, z: 0.14 }, he: { dx: -44, z: 0.12, pose: 'walks' }, ...each(MOCKERS, (i) => ({ z: [0.3, 0.44, 0.3, 0.42, 0.34, 0.34][i], face: [-1, -1, -1, -1, 1, -1][i], pose: i < 2 ? 'walks' : undefined })), fire: { z: 0.3, size: 0.5 },
  brook: { z: 0.12 }, soil: { z: 0.26, show: 0 }, roots: { z: 0.25, show: 0 }, ...each(ROOTS, () => ({ tall: 0.02, show: 0 })), tree: { z: 0.26, size: 0.17 }, 'tree/bloom': { show: 0 }, ...each(FRUITS, () => ({ size: 0.05, show: 0 })), lamp: { dx: -34, y: -40, z: 0.24, size: 0.3, show: 0 },
  mother: { dx: 250, z: 0.2, face: -1 }, kid: { dx: 210, z: 0.14, face: -1, pose: 'runs' }, 'dove-1': { dx: -230, y: -250, z: 0.3, size: 0.5 }, 'dove-2': { dx: -270, y: -230, z: 0.32, size: 0.44 },
  floor: { y: 6, z: 0.24 }, heap: { z: 0.26, size: 0.5 }, thresher: { z: 0.3, face: -1, pose: 'holds' }, fork: { dx: 20, z: 0.28 }, ...each(HUSKS, () => ({ z: 0.24, show: 0 })), ...each(GUSTS, (i) => ({ dx: -420, y: [-150, -60, -230][i], z: [0.2, 0.1, 0.4][i], show: 0 })),
  far: { z: 1.15, size: 1.06 }, 'far/bloom': { show: 0 }, ...each(SHADES, (i) => ({ dx: [-112, -40, 34, 104, -230][i], z: [0.2, 0.26, 0.2, 0.26, 0.24][i], face: [1, -1, 1, -1, 1][i] })), ...each(UNDER, (i) => ({ dx: [-92, -56, -26, 30, 62, 100][i], z: [1.02, 1.1, 1, 1.02, 1, 1.08][i], face: i < 3 ? 1 : -1 })), halo: { y: -150, z: 1.2, size: 1.3, show: 0 },
  brink: { y: 6, z: 0.14 }, fog: { dx: -70, y: 40, z: 0.13, show: 0 }, trail: { z: 0.3 }, ...each(LIGHTS, () => ({ show: 0 })), goal: { dx: 20, y: -60, z: 1.8, size: 1.5, show: 0 },
  world: { far: 0, up: 96, zoom: 1.16 }, sky: { is: 'gold' },
};

export const beats = [
  // «Blessed is the one who does not walk in step with the wicked or stand in the way that sinners take or sit in the company of mockers.»
  { verse: '19.1.1', lasts: 13.8, cues: [
    ['ridge-1 ridge-2 lea broadway', 0, 0.5, { up: 1 }], [`he ${MOCKERS.join(' ')} fire`, 0, 0, { up: 1 }], ['goes-1', 1.6, 0, { pose: 'beckons' }], ['goes-2', 2.2, 0, { pose: 'beckons' }], ['brook tree', 8, 0, { up: 1 }],
    ['broadway', 9.6, 2, { show: 0 }], ['he', 10, 3, { z: 0.2, dx: -58 }], ['sky', 9, 4, 'morning'], [`${MOCKERS.join(' ')} fire`, 12.6, 0, { up: 0 }], ['broadway', 12, 0, { up: 0 }],
  ] },
  // «Whose delight is in the law of the Lord, and who meditates on his law day and night.»
  { verse: '19.1.2', lasts: 9.6, cues: [
    ['he', 0.2, 0, { pose: 'reads' }], ['sky', 0.6, 1.4, 'day'], ['sky', 2.2, 1.2, 'dusk'], ['sky', 3.6, 1, 'starry'], ['lamp', 2.8, 0, { up: 1 }], ['lamp', 3, 0.9, { show: 0.8 }], ['world', 3, 1, { night: 0.1 }], ['tree', 2, 6, { size: 0.23 }], ['sky', 6, 1.1, 'dawn'], ['lamp', 6, 0.9, { show: 0 }], ['world', 6, 1, { night: 0 }], ['sky', 7.4, 1.6, 'morning'], ['lamp', 7.4, 0, { up: 0 }], ['soil roots', 9, 0, { up: 1 }],
  ] },
  // «That person is like a tree planted by streams of water, which yields its fruit in season and whose leaf does not wither: whatever they do prospers.»
  { verse: '19.1.3', lasts: 17, cues: [
    ['sky', 0, 3, 'day'], ['tree', 0.2, 3.8, { size: 1 }], ['soil roots', 2.4, 0.9, { show: 1 }], ...ROOTS.flatMap((name, i) => [[name, 3 + i * 0.25, 0.3, { show: 1 }], [name, 3 + i * 0.25, 2.2, { tall: 1 }, 'out']]), ['soil roots', 7.4, 0.9, { show: 0 }], ['soil roots', 8.4, 0, { up: 0 }],
    ['tree/bloom', 7.6, 1, { show: 1 }], ['air', 8, 1.6, { petals: 0.5 }], ['tree/bloom', 10.2, 1.2, { show: 0 }], ...FRUITS.flatMap((name, i) => [[name, 10 + i * 0.28, 0.1, { show: 1 }], [name, 10 + i * 0.28, 0.6, { size: 1 }, 'pop']]), ['dove-1 dove-2', 8.4, 0, { up: 1 }], ['dove-1', 8.4, 2.6, { dx: -52, y: -196 }, 'out'], ['dove-2', 8.7, 2.8, { dx: 58, y: -190 }, 'out'],
    ['mother kid', 9.6, 0, { up: 1 }], ['kid', 9.8, 2.4, { dx: 62, z: 0.18 }, 'even'], ['mother', 9.8, 2.8, { dx: 110 }, 'even'], ['kid', 12.2, 0, { pose: 'lifts' }], ['tree/fruit-5', 12.8, 0.8, { y: 78 }, 'fall'], ['tree/fruit-5', 13.6, 0.2, { show: 0 }], ['he', 9, 0, { pose: 'looks' }], ['air', 13, 2, { petals: 0.1 }],
  ] },
  // «Not so the wicked! They are like chaff that the wind blows away.»
  { verse: '19.1.4', lasts: 10, cues: [
    ['floor heap thresher fork', 0, 0, { up: 1 }], ['he mother kid', 0, 1.2, { dx: -420 }], ['dove-1 dove-2', 0, 1.6, { dx: -420, y: -300 }], ['sky', 0.4, 2.4, 'gold'], ['he mother kid dove-1 dove-2', 1.8, 0, { up: 0 }], ['air', 0, 1, { petals: 0 }], ['brook tree', 2.4, 0, { up: 0 }],
    [HUSKS.join(' '), 2, 0, { up: 1 }], ['thresher', 2.2, 0, { pose: 'throws' }], ['thresher', 3.4, 0, { pose: 'holds' }], ['thresher', 4, 0, { pose: 'throws' }], ['thresher', 5.2, 0, { pose: 'holds' }], ['thresher', 5.8, 0, { pose: 'throws' }], ['thresher', 7, 0, { pose: 'holds' }], ['thresher', 7.6, 0, { pose: 'throws' }], ['heap', 2.6, 6, { size: 1 }], [GUSTS.join(' '), 2.4, 0, { up: 1 }],
  ] },
  // «Therefore the wicked will not stand in the judgment, nor sinners in the assembly of the righteous.»
  { verse: '19.1.5', lasts: 11, cues: [
    [`broadway far halo ${SHADES.join(' ')} ${UNDER.join(' ')}`, 0, 0, { up: 1 }], ['broadway', 0.2, 1, { show: 1 }], ['sky', 0.6, 3, 'dusk'], ['world', 0.6, 2, { night: 0.06 }], ['floor heap thresher fork', 2.6, 0, { up: 0 }],
    ...SHADES.flatMap((name, i) => [[name, 2, BLOWN[i] - 1.6, { turn: 7 }], [name, BLOWN[i], 1, { turn: 20, dx: [-60, 10, 86, 160, -170][i] }, 'fall'], [name, BLOWN[i] + 0.1, 0.8, { show: 0 }]]), [SHADES.join(' '), 8.6, 0, { up: 0 }], ['halo', 4, 4, { show: 0.7 }], ['sky', 5, 4, 'gold'], ['world', 5, 3, { night: 0 }],
  ] },
  // «For the Lord watches over the way of the righteous, but the way of the wicked leads to destruction.»
  { verse: '19.1.6', lasts: 14, cues: [
    ['he fog trail goal', 0, 0, { up: 1 }], ['brink', 1.5, 0, { up: 1, show: 0 }], ['brink', 1.5, 0.7, { show: 1 }], ['he', 0, 0, { dx: 10, z: 0.1, pose: 'goes' }], ['he', 0, 0, { show: 0 }], ['he', 1.2, 0.8, { show: 1 }], ['broadway', 1.7, 0.9, { show: 0 }], ['broadway', 2.7, 0, { up: 0 }], ['sky', 0.4, 2.6, 'evening'], ['halo', 0, 1, { show: 0 }], [HUSKS.join(' '), 0, 0, { up: 0 }], ['fog', 1, 3, { show: 1 }],
    [LIGHTS.join(' '), 2, 0.7, { show: 1 }, 'smooth', 0.55], ['he', 3, 8, { z: 1, dx: 4 }, 'even'], ...['brink/s1', 'brink/s2', 'brink/s3'].flatMap((name, i) => [[name, 6.4 + i * 0.7, 1.1, { y: 260, turn: 70 }, 'fall'], [name, 7.2 + i * 0.7, 0.3, { show: 0 }]]), ['sky', 5, 4, 'dawn'], ['goal', 5, 4, { show: 0.9 }], ['sky', 9.4, 4, 'sunrise'], [GUSTS.join(' '), 0, 1, { show: 0 }], [GUSTS.join(' '), 1.1, 0, { up: 0 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of, during }) {
  const { far, fast } = journey(LEGS, during);
  const { far: down } = journey(DOWN, during);
  rolls(of, LANDS, far + down * 0.2);
  for (const [name, at] of Object.entries(STANDS)) of(name).dx += at - far - down * 0.2;
  for (const name of SHADES) of(name).dx += STANDS.far - far;
  for (const name of UNDER) of(name).dx += STANDS.far - far;
  of('halo').dx += STANDS.far - far; of('fog').dx += STANDS.brink - far; of('goal').dx += STANDS.trail - far;
  if (beat === WAYS) of('he').dx += STANDS.trail - far;
  // Down to the roots and up again: the nearer, the more.
  if (down) for (const name of ['ridge-1', 'ridge-2', 'lea', 'brook', 'soil', 'roots', 'tree', 'he', 'mother', 'kid', 'dove-1', 'dove-2']) of(name).y -= down;
  if (down) of('he').dx -= down * 0.2;
  const walks = beat === ROAD || (beat === WAYS && since > 3 && since < 11) ? Math.min(1, fast / 60 + (beat === WAYS ? 0.6 : 0)) : 0;
  of('he').y -= 4 * walks * Math.abs(swing(time, 5)); of('he').turn += 1.2 * walks * swing(time, 5);
  ['goes-1', 'goes-2'].forEach((name, i) => { of(name).y -= 3 * Math.abs(swing(time, 4, i)); }); ['sits-1', 'sits-2'].forEach((name, i) => { of(name).turn += 3 * swing(time, 4.4, i * 2); });
  of('brook/glints').show = 0.6 + 0.4 * swing(time, 1.6); of('lamp').size *= 1 + 0.05 * swing(time, 6); of('fire').tall = 1 + 0.08 * swing(time, 9);
  for (const name of ['tree', 'far']) { const windy = name === 'far' && beat === WIND ? 1.6 : 0.8; of(`${name}/crown`).turn = windy * swing(time, 1.1); of(`${name}/back`).turn = windy * swing(time, 1.1, 0.6); of(`${name}/bloom`).turn = windy * swing(time, 1.1); }
  ['dove-1', 'dove-2'].forEach((name, i) => { const flies = beat === TREE && since < 11.2; const flap = flies || beat === CHAFF ? 26 * swing(time, 9, i) : -8; of(`${name}/wing-f`).turn = flap; of(`${name}/wing-b`).turn = flap * 0.8; });
  // The chaff goes with the wind, over the floor and on over the road.
  const blows = beat === CHAFF && since > 2.2 ? 1 : beat === WIND ? Math.max(0, 1 - Math.max(0, since - 7.4) / 1.6) : 0;
  HUSKS.forEach((name, i) => {
    const u = beat === WIND ? Math.min(Math.max((since - (BLOWN[i] ?? 99)) / 2.4, 0), 1) : (time * 0.34 + i / HUSKS.length) % 1;
    const from = beat === WIND ? of(SHADES[i] ?? 'shade-1').dx : STANDS.thresher - far - 20;
    Object.assign(of(name), { dx: from + u * 330, y: (beat === WIND ? -44 : -96 - 24 * (i % 3)) - 60 * Math.sin(u * Math.PI) - 40 * u, size: 0.55 + u * 0.8, turn: u * 40 - 20 * (i % 2), show: beat === CHAFF || beat === WIND ? (beat === CHAFF ? blows : 1) * Math.min(1, u * 6) * Math.min(1, (1 - u) * 2.4) : 0 });
  });
  GUSTS.forEach((name, i) => { const u = (time * 0.42 + i * 0.37) % 1; of(name).dx = -330 + u * 680; of(name).show = blows * 0.6 * Math.sin(u * Math.PI); });
  if (beat === CHAFF) { const throws = since > 2.2 ? Math.sin(((since - 2.2) % 1.8) / 1.8 * Math.PI * 2) : 0; of('fork').y -= 26 + 30 * Math.max(0, throws); of('fork').turn = -24 + 30 * Math.max(0, throws); }
  UNDER.forEach((name, i) => { of(name).y -= 3 * Math.abs(swing(time, 2.4, i)); });
  of('halo').size *= 1 + 0.04 * swing(time, 1.9); of('goal').size *= 1 + 0.05 * swing(time, 1.7); of('fog').dx += 8 * swing(time, 0.7);
  LIGHTS.forEach((name, i) => { of(name).size = 1 + 0.08 * swing(time, 2.2, i); });
}
