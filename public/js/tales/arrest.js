// The night they came for him, John 18 and Luke 22, as it is told at its stop on the walk through Holy Week (docs/claude/vandring.md).
// What goes through it is the torches. They come in a long row, they all go down before one who has none, and one is left lying.

import { acts, lent, puff, swing } from '../walk-kit.js';

export const beside = { story: 'getsemane', verse: '43.18.6 41.14.48 40.26.55 42.22.52', sky: 'moonlit', land: 'grove' };
export const clears = true;

const [LIGHTS, KISS, FALL, SWORD, LEFT] = [0, 1, 2, 3, 4];
/** Those who were sent: who, where they stand when they have come, and how far off. */
const SENT = { 'guard-1': ['soldier', 74, 0.5], 'guard-2': ['soldier2', 116, 0.38], 'guard-3': ['soldier3', 152, 0.5], 'guard-4': ['soldier', 40, 0.64], 'guard-5': ['soldier2', 104, 0.66] };
const GUARDS = Object.keys(SENT);
const OWN = { peter: ['peter', -74, 0.24], john: ['johannes-apostel', -116, 0.34], james: ['jakob-sebedeus', -142, 0.2] };
const NAMES = Object.keys(OWN);
const OLIVES = { 'olive-1': [-196, 0.62, 1.5], 'olive-2': [206, 0.56, 1.6], 'olive-3': [-70, 0.92, 1.3], 'olive-4': [96, 1.05, 1.2], 'olive-5': [-330, 0.8, 1.5] };

export const cast = {
  ...Object.fromEntries(Object.keys(OLIVES).map((name, i) => [name, { ...(i ? { like: 'olive-1', limbs: true } : { is: 'resurrection/olive-1' }), behind: true, over: 1 }])), crowd: { is: 'gethsemane/crowd', behind: true, over: 0, lit: 'fires' }, 'brand-1': { is: 'torch', over: 4, lit: true },
  mantle: { is: 'gethsemane/mantle', over: 3 }, blade: { is: '#sword', over: 6, lit: true }, glow: { is: 'jesus-birth/glow', over: 2, lit: true, sharp: 0.5 }, jesus: acts('jesus', 'stands walks speaks shields blesses=bless holds=give', { over: 8, lit: true, sharp: 1.4 }), bound: { is: 'jesus.fold', limbs: false, over: 8, lit: true, sharp: 1.4 },
  judas: acts('judas-iskariot', 'walks reaches stands', { over: 9, lit: true }), malchus: acts('malkus', 'walks=carry+torch stands hurts=weep wonders falls', { over: 7, lit: true }), youth: acts('young3:linen/linen', 'stands runs', { over: 4 }),
  ...Object.fromEntries(GUARDS.map((name, i) => [name, acts(SENT[name][0], `walks=guard+${i % 2 ? 'torch' : 'spear'} seizes=reach leads=pull`, { over: 5, lit: true })])), ...Object.fromEntries(NAMES.map((name) => [name, acts(OWN[name][0], `stands runs grieves${name === 'peter' ? ' strikes=strike+sword walks' : ''}`, { over: 7 })])), ...lent('david-goliath', ['dust-1', 'dust-2'], { over: 12 }),
};

export const first = {
  ...Object.fromEntries(Object.entries(OLIVES).map(([name, [x, z, size]]) => [name, { x, z, size }])), crowd: { z: 1.25, y: 20, show: 0 }, 'brand-1': { dx: 64, y: -4, z: 0.26, turn: 84, size: 0.66, show: 0 }, mantle: { dx: -96, z: 0.16, show: 0 }, blade: { dx: -14, y: -70, z: 0.2, size: 0.66, turn: 40, show: 0 }, glow: { dx: 0, y: -60, z: 0.5, size: 0.5, show: 0 },
  jesus: { dx: -36, z: 0.3, pose: 'stands' }, bound: { dx: 0, z: 0.3, show: 0 }, judas: { dx: 260, z: 0.34, face: -1, pose: 'walks' }, malchus: { dx: 280, z: 0.26, face: -1, pose: 'walks' }, youth: { dx: -150, z: 0.56, pose: 'stands' }, ...Object.fromEntries(GUARDS.map((name) => [name, { dx: SENT[name][1] + 230, z: SENT[name][2], face: -1, pose: 'walks' }])), ...Object.fromEntries(NAMES.map((name) => [name, { dx: OWN[name][1], z: OWN[name][2], pose: 'stands' }])), world: { far: 0 }, sky: { is: 'moonlit' },
};

/** They go down like a row of cards, the nearest first, and get up again. */
const falls = (names, at, apart) => names.flatMap((name, i) => [[name, at + i * apart, 0.5, { fall: 0.93 }, 'fall'], [name, 6 + i * 0.16, 0.8, { fall: 0 }]]);

export const beats = [
  // Judas took the guard with him, and came there with torches and lamps and weapons.
  { verse: '43.18.3 41.14.43 40.26.47 42.22.47', lasts: 10.6, cues: [
    ['olive-1 olive-2 olive-3 olive-4 olive-5', 0, 0.5, { up: 1 }, 'smooth', 0.06], [`jesus youth ${NAMES.join(' ')}`, 0.2, 0.4, { up: 1 }, 'smooth', 0.06], ['world', 0, 1, { night: 0.24 }], ['crowd', 0.8, 0, { up: 1 }], ['crowd', 0.8, 1.2, { show: 1 }], ['crowd', 0.8, 7, { z: 0.78, y: 0 }], ['john', 2.4, 0, { pose: 'grieves' }], ['james', 3, 0, { pose: 'grieves' }], ['jesus', 3.6, 0, { pose: 'walks' }], ['jesus', 3.6, 1.6, { dx: -8, z: 0.28 }, 'even'], ['jesus', 5.2, 0, { pose: 'stands' }],
    ...GUARDS.flatMap((name, i) => [[name, 5 + i * 0.3, 0, { up: 1 }], [name, 5 + i * 0.3, 2.6, { dx: SENT[name][1] }, 'even']]), ['malchus', 6.6, 0, { up: 1 }], ['malchus', 6.6, 2.4, { dx: 130 }, 'even'], ['malchus', 9, 0, { pose: 'stands' }], ['world', 5, 3, { night: 0.1 }],
  ] },
  // «The one I kiss is the man.» He went up to Jesus at once, and said: «Rabbi!» And he kissed him.
  { verse: '41.14.44-45 40.26.48-49 42.22.47-48', lasts: 7.4, cues: [
    ['crowd', 0, 1.4, { show: 0 }], ['judas', 0.2, 0, { up: 1 }], ['judas', 0.2, 2.2, { dx: 44, z: 0.27 }, 'even'], ['world', 0, 0, { at: 'jesus', up: 96 }], ['world', 1.4, 1.4, { zoom: 1.34 }], ['judas', 2.4, 0, { pose: 'reaches' }], ['judas', 2.6, 0.9, { dx: 22, z: 0.26 }], ['judas', 5, 0, { pose: 'stands' }], ['judas', 5, 1, { dx: 62, z: 0.44 }], ['judas', 5.6, 0, { face: 1 }], ['world', 5.8, 1.2, { zoom: 1 }],
  ] },
  // «Who are you looking for?» «Jesus of Nazareth.» When he said: «I am he», they drew back and fell to the ground.
  { verse: '43.18.4-6', lasts: 11.4, cues: [
    ['jesus', 0.4, 0, { pose: 'walks', face: 1 }], ['jesus', 0.4, 0.9, { dx: 4, z: 0.24 }, 'even'], ['jesus', 1.3, 0, { pose: 'speaks' }], ['glow', 1.9, 0, { up: 1, dx: 4 }], ['glow', 1.9, 0.7, { show: 1, size: 1.3 }, 'out'], ['judas', 2.3, 0.5, { fall: 0.93 }, 'fall'], ...falls(['guard-4', 'guard-1', 'guard-2', 'guard-5', 'guard-3'], 2.3, 0.16), ['malchus', 2.7, 0.5, { fall: 0.93 }, 'fall'], ...puff(1, 2.75, 70, 0.4, 1.2), ...puff(2, 3, 120, 0.3, 1.2), ['world', 2.8, 0, { shake: 4 }], ['world', 2.81, 0.6, { shake: 0 }, 'ring'], ['jesus', 3, 0, { pose: 'stands' }], ['world', 2.4, 1.4, { night: 0.3 }], ['glow', 4.6, 1.6, { size: 0.6, show: 0.5 }],
    ['judas', 6.4, 0.8, { fall: 0 }], ['malchus', 6.6, 0.8, { fall: 0 }], ['world', 6, 1.4, { night: 0.1 }], ['jesus', 8, 0, { pose: 'shields', face: -1 }], ['john james', 8.6, 0, { pose: 'stands' }, 'smooth', 0.2], ['jesus', 10.2, 0, { pose: 'stands', face: 1 }], ['glow', 9, 1.4, { show: 0 }],
  ] },
  // Peter drew a sword and struck the high priest's servant. But Jesus said: «Stop! No more of this!» And he touched his ear and healed him.
  { verse: '42.22.50-51 43.18.10-11 40.26.51-52 41.14.47', lasts: 13, cues: [
    ['malchus', 0.2, 0, { pose: 'walks' }], ['malchus', 0.2, 1, { dx: 60, z: 0.22 }, 'even'], ['peter', 0.9, 0, { pose: 'strikes' }], ['peter', 0.9, 0.5, { dx: 12, z: 0.2 }, 'out'], ['world', 1.3, 0.1, { night: 0.86 }], ['world', 1.7, 0.9, { night: 0.12 }], ['malchus', 1.3, 0, { pose: 'hurts' }], ['malchus', 1.4, 0.6, { dx: 84 }], ['jesus', 2, 0, { pose: 'shields', face: -1 }], ['jesus', 2, 0.6, { dx: 42, z: 0.24 }],
    ['peter', 3.2, 0, { pose: 'grieves', face: 1 }], ['peter', 3.2, 0.7, { dx: -44 }], ['blade', 3.2, 0, { up: 1, show: 1, dx: -6, y: -60 }], ['blade', 3.2, 0.5, { y: 2, turn: 96 }, 'fall'], ['jesus', 4.6, 0, { pose: 'blesses', face: 1 }], ['jesus', 4.6, 0.5, { dx: 50, z: 0.25 }], ['glow', 5.2, 0, { dx: 84, y: -128, z: 0.2, size: 0.05, show: 1 }], ['glow', 5.2, 0.9, { size: 0.3 }], ['glow', 6.6, 1, { show: 0 }], ['malchus', 6.8, 0, { pose: 'wonders' }], ['malchus', 8.6, 0, { pose: 'stands' }], ['jesus', 8.2, 0, { pose: 'stands' }], ['jesus', 9.4, 0.9, { dx: 10 }], ['malchus', 9.6, 1.2, { dx: 150, z: 0.5 }], ['jesus', 10.6, 0, { pose: 'holds', face: 1 }],
  ] },
  // They laid hands on him and bound him. Then they all left him and fled. A young man got away, and left the cloth he had on.
  { verse: '41.14.50-52 40.26.56 43.18.12 42.22.54', lasts: 14, cues: [
    ['guard-1', 0.2, 0, { pose: 'seizes' }], ['guard-1', 0.2, 0.7, { dx: 52, z: 0.32 }], ['guard-2', 0.3, 0, { pose: 'seizes' }], ['guard-2', 0.3, 0.7, { dx: 66, z: 0.2 }], ['bound', 1, 0, { up: 1, dx: 12, z: 0.25 }], ['bound', 1, 0.3, { show: 1 }], ['jesus', 1.1, 0.3, { show: 0 }], ['john', 1.4, 0, { pose: 'runs', face: -1 }], ['john', 1.4, 1.5, { dx: -330, x: -140 }, 'even'], ['james', 1.6, 0, { pose: 'runs', face: -1 }], ['james', 1.6, 1.4, { dx: -330, x: -140 }, 'even'], ['peter', 1.9, 0, { pose: 'runs', face: -1 }], ['peter', 1.9, 1.5, { dx: -320, x: -140 }, 'even'],
    ['guard-4', 2.4, 0.9, { dx: -84, z: 0.5 }], ['guard-4', 2.4, 0, { pose: 'seizes' }], ['mantle', 3.3, 0, { up: 1 }], ['mantle', 3.3, 0.2, { show: 1 }], ['youth', 3.3, 0, { pose: 'runs', face: -1 }], ['youth', 3.3, 1.2, { dx: -330, x: -140 }, 'even'], ['youth', 3.6, 0.8, { show: 0 }], ['guard-1 guard-2', 4, 0, { pose: 'leads', face: 1 }], ['bound', 4.2, 3.4, { dx: 250, z: 0.56 }, 'even'], ['guard-1', 4.2, 3.2, { dx: 300, z: 0.6 }, 'even'], ['guard-2', 4.2, 3.4, { dx: 300, z: 0.5 }, 'even'], ['guard-4', 4.4, 0, { pose: 'walks', face: 1 }], ['guard-4', 4.4, 3.8, { dx: 300 }, 'even'], ['guard-3 guard-5 malchus judas', 4, 0, { face: 1 }], ['malchus', 4, 0, { pose: 'walks' }], ['judas', 4, 0, { pose: 'walks' }], ['guard-3 guard-5 malchus judas', 4.2, 3, { dx: 320 }, 'even'], [`${GUARDS.join(' ')} malchus judas bound`, 8, 0.4, { show: 0 }],
    ['crowd', 6.4, 0, { z: 0.8, x: 60 }], ['crowd', 6.4, 0.8, { show: 0.9 }], ['crowd', 6.6, 6, { z: 1.4, show: 0 }], ['world', 6, 4, { night: 0.4 }], ['brand-1', 4.6, 0, { up: 1 }], ['brand-1', 4.6, 0.4, { show: 1 }], ['peter', 9.4, 0, { pose: 'walks', face: 1, dx: -240, x: -60, z: 0.5 }], ['peter', 9.4, 3.6, { dx: 30, x: 0, z: 0.62 }, 'even'], ['peter', 13, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  for (const [i, name] of Object.keys(OLIVES).entries()) of(`${name}/crown`).turn += 0.9 * swing(time, 0.8, i);
  if (beat === LIGHTS || beat === LEFT) of('crowd').x += 5 * swing(time, 0.7);
  if (beat === KISS) for (const [i, name] of GUARDS.entries()) of(name).turn += 0.8 * swing(time, 1.8, i);
  if (beat === FALL && since < 2) of('jesus').turn += 0.4 * swing(time, 2);
  if (beat === SWORD && since > 3.4 && since < 9) of('peter').turn += 0.8 * swing(time, 3);
  if (beat === LEFT) of('brand-1').show *= 0.84 + 0.16 * swing(time, 7);
}
