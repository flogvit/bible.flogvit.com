// Ruth, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is Naomi's hands. She comes home with them empty. Then somebody puts grain in them, and
// at last a child.

const FIELD = 1;
const EARS = Array.from({ length: 9 }, (_, i) => `ear-${i + 1}`);
/** Where the ears are left: every other one is dropped on purpose. */
const LIE = [[-128, 0.2], [-88, 0.17], [-44, 0.24], [-4, 0.18], [40, 0.23], [78, 0.17], [116, 0.22], [-66, 0.3], [62, 0.31]];
const REAPERS = [['farmer', 70, 0.4], ['farmer2', 118, 0.44], ['young2', 168, 0.4], ['man4', 226, 0.46]];
const reapers = REAPERS.map((_, i) => `reaper-${i + 1}`).join(' ');
const FOLK = [['woman3', -118, 0.3], ['woman6', 124, 0.28], ['woman5', -156, 0.36], ['girl2', 158, 0.34], ['old2', 96, 0.4], ['woman2', -90, 0.42]];
const folk = FOLK.map((_, i) => `one-${i + 1}`).join(' ');

export const cast = {
  graves: { behind: true, over: 0 }, wheat: { is: 'joseph-pharaoh-dreams/wheat', behind: true, over: 0, sharp: 0.7, travels: 40 }, 'wheat-2': { like: 'wheat', behind: true, over: 0, sharp: 0.7, travels: 40 }, stubble: { is: 'joseph-sold/stubble', behind: true, over: 0, sharp: 0.6, travels: 40 }, ...Object.fromEntries(EARS.map((name, i) => [name, { ...(i && { like: 'ear-1' }), over: 5 }])), armful: { over: 9 }, gate: { behind: true, over: 0, sharp: 0.7 }, heap: { is: 'joseph-pharaoh-dreams/heap', behind: true, over: 1 }, wing: { over: 9 },
  naomi: { is: { walks: 'noomi.staff+staff', empty: 'noomi.reach', stands: 'noomi.stand', weeps: 'noomi.weep', takes: 'noomi.hold+sheaf', sits: 'noomi.sit', holds: 'noomi.sit+baby', no: 'noomi.fold' }, over: 6, shadow: 30 }, ruth: { is: { walks: 'rut.walk', clings: 'rut.reach', bends: 'rut.bend', stands: 'rut.stand', carries: 'rut.headload+sack', gives: 'rut.give+bread', lies: 'rut.sleep', wakes: 'rut.kneel', holds: 'rut.hold+baby' }, over: 7, shadow: 30 }, orpah: { is: { stands: 'orpa.weep', holds: 'orpa.reach', walks: 'orpa.walk' }, over: 5, shadow: 30 },
  boaz: { is: { walks: 'boas.staff+staff', points: 'boas.point', stands: 'boas.stand', sleeps: 'boas.sleep', wakes: 'boas.sit', shields: 'boas.reach', glad: 'boas.raise' }, over: 6, shadow: 34 }, ...Object.fromEntries(REAPERS.map(([look], i) => [`reaper-${i + 1}`, { is: { cuts: `${look}.strike+sickle`, drops: `${look}.give+sheaf`, stands: `${look}.stand` }, over: 3, shadow: 28 }])), ...Object.fromEntries(FOLK.map(([look], i) => [`one-${i + 1}`, { is: { stands: `${look}.stand`, asks: `${look}.point`, glad: `${look}.raise` }, over: 3, shadow: 28 }])),
  hill: { is: 'deborah/tabor', behind: true, over: 0, sharp: 0.7 }, shepherd: { is: 'young.sit+harp', limbs: false, over: 1, lit: true }, 'sheep-1': { is: 'grazing', over: 1 }, star: { is: 'joseph-sold/star-1', over: 1, lit: true },
};

export const first = {
  graves: { dx: -76, z: 0.62 }, wheat: { z: 0.72 }, 'wheat-2': { z: 0.56, dx: 120 }, stubble: { z: 0.5 }, ...Object.fromEntries(EARS.map((name, i) => [name, { dx: LIE[i][0], z: LIE[i][1], turn: i % 2 ? 78 : -80, size: 0.6 }])), armful: { dx: 0, y: -66, z: 0.2, size: 0.1 }, gate: { z: 0.8 }, heap: { dx: 60, z: 0.6, size: 0.8 }, wing: { dx: 26, y: -96, z: 0.17, size: 0.1, show: 0 },
  naomi: { dx: 6, z: 0.22, pose: 'weeps' }, ruth: { dx: -54, z: 0.24, pose: 'stands' }, orpah: { dx: 66, z: 0.24, face: -1, pose: 'stands' }, boaz: { dx: 330, z: 0.3, face: -1, pose: 'walks' }, ...Object.fromEntries(REAPERS.map(([, dx, z], i) => [`reaper-${i + 1}`, { dx, z, pose: 'cuts' }])), ...Object.fromEntries(FOLK.map(([, dx, z], i) => [`one-${i + 1}`, { dx, z, face: dx > 0 ? -1 : 1, pose: 'stands' }])),
  hill: { dx: 40, z: 1.15, size: 0.74, y: 200 }, shepherd: { dx: 40, y: -186, z: 1.12, size: 0.86, show: 0 }, 'sheep-1': { dx: 128, y: -150, z: 1.11, size: 0.6, show: 0 }, star: { dx: 40, y: -640, z: 1.1, size: 0.1 }, world: { far: 0 }, sky: { is: 'fog' },
};

export const beats = [
  // «Where you go, I will go, and where you stay, I will stay. Your people are my people, and your God is my God.»
  { verse: '8.1.16', lasts: 12, cues: [
    ['graves', 0, 0.4, { up: 1 }], ['naomi ruth orpah', 0.2, 0.4, { up: 1 }, 'pop', 0.1], ['naomi', 1.6, 0, { pose: 'empty', face: 1 }], ['orpah', 2.4, 0, { pose: 'holds' }], ['orpah', 2.4, 0.3, { dx: 46 }], ['orpah', 3.8, 0, { pose: 'walks', face: 1 }], ['orpah', 3.8, 2, { dx: 330 }, 'even'], ['orpah', 5.6, 0.3, { show: 0 }], ['naomi', 4.4, 0, { pose: 'empty', face: -1 }], ['ruth', 5.2, 0, { pose: 'clings' }], ['ruth', 5.2, 0.3, { dx: -34 }], ['naomi', 6, 0, { pose: 'no' }], ['ruth', 6.6, 1.2, { sways: 4 }], ['naomi', 7.6, 0, { pose: 'stands' }], ['naomi', 8.4, 0, { pose: 'walks', face: -1 }], ['ruth', 8.4, 0, { pose: 'walks', face: -1, sways: 0 }], ['graves', 8.4, 2.4, { dx: 330 }, 'even'], ['graves', 10.4, 0.4, { show: 0 }], ['sky', 8, 2.4, 'gold'], ['naomi', 8.4, 3, { dx: -28 }, 'even'], ['ruth', 8.4, 3, { dx: 26 }, 'even'],
  ] },
  // «Pull out some ears for her from the bundles, and leave them for her to gather.»
  { verse: '8.2.16', lasts: 12.6, cues: [
    ['naomi', 0, 0.4, { show: 0 }], ['ruth', 0, 0, { dx: -104, z: 0.24, face: 1, pose: 'stands' }], ['wheat wheat-2 stubble', 0, 0.4, { up: 1 }], [reapers, 0.3, 0.4, { up: 1 }, 'pop', 0.06], ['ear-1 ear-2', 0.4, 0.3, { up: 1 }], ['ruth', 1, 0, { pose: 'bends' }], ['ear-1', 1.5, 0.2, { show: 0 }], ['ruth', 1.8, 0, { pose: 'stands' }], ['ruth', 1.8, 0.4, { dx: -76 }], ['ruth', 2.3, 0, { pose: 'bends' }], ['ear-2', 2.7, 0.2, { show: 0 }], ['ruth', 3, 0, { pose: 'stands' }], ['boaz', 2, 0, { up: 1 }], ['boaz', 2, 1.6, { dx: 28 }, 'even'], ['boaz', 3.8, 0, { pose: 'stands' }], ['boaz', 4.6, 0, { pose: 'points', face: 1 }],
    // They drop them, and look the other way.
    ['reaper-1 reaper-2 reaper-3', 5.4, 0, { pose: 'drops', face: -1 }], ...EARS.slice(2).flatMap((name, i) => [[name, 5.6 + i * 0.2, 0, { up: 1, y: -80, turn: 0 }], [name, 5.6 + i * 0.2, 0.4, { y: 0, turn: i % 2 ? 78 : -80 }, 'fall']]), [reapers, 7, 0, { pose: 'cuts', face: 1 }], ['boaz', 7, 0, { pose: 'stands' }], ['armful', 7.4, 0, { up: 1, dx: -34 }], ...[[-44, 2], [-4, 3], [40, 4], [78, 5]].flatMap(([dx, n], i) => [['ruth', 7.2 + i * 1.05, 0, { pose: 'bends' }], ['ruth', 7.2 + i * 1.05, 0.4, { dx: dx - 30 }, 'even'], [EARS[n], 7.7 + i * 1.05, 0.2, { show: 0 }], ['ruth', 7.9 + i * 1.05, 0, { pose: 'stands' }], ['armful', 7.8 + i * 1.05, 0.4, { size: 0.34 + i * 0.2, dx: dx - 14 }]]), ['sky', 8, 3, 'dusk'],
  ] },
  // She took it with her to the town, and her mother-in-law saw what she had gathered.
  { verse: '8.2.18', lasts: 7.6, cues: [
    [`wheat wheat-2 stubble boaz ${reapers} ${EARS.join(' ')}`, 0, 0.4, { up: 0 }], ['armful', 0, 0.2, { show: 0 }], ['gate', 0, 0.4, { up: 1 }], ['naomi', 0.2, 0, { pose: 'weeps', dx: 62, z: 0.24, face: -1 }], ['naomi', 0.2, 0.4, { show: 1 }], ['ruth', 0.2, 0, { pose: 'carries', dx: -250, z: 0.22, face: 1 }], ['ruth', 0.4, 2, { dx: -8 }, 'even'], ['naomi', 2.6, 0, { pose: 'empty' }], ['ruth', 3.2, 0, { pose: 'gives' }], ['armful', 3.2, 0, { show: 1, dx: 12, y: -70, z: 0.2, size: 0.3 }], ['armful', 3.2, 0.8, { dx: 58, size: 0.9 }, 'out'], ['naomi', 4, 0, { pose: 'takes' }], ['armful', 4.2, 0.3, { show: 0 }], ['naomi', 4.2, 0.16, { y: -12 }, 'out'], ['naomi', 4.36, 0.2, { y: 0 }, 'fall'], ['sky', 4, 2, 'evening'],
  ] },
  // «I am Ruth. Spread your wing over me.»
  { verse: '8.3.9', lasts: 12, cues: [
    ['gate naomi', 0, 0.4, { up: 0 }], ['sky', 0, 1, 'starry'], ['world', 0, 1, { night: 0.36 }], ['heap', 0.1, 0.4, { up: 1 }], ['boaz', 0.3, 0, { pose: 'sleeps', dx: 26, z: 0.24, face: 1, up: 1 }], ['ruth', 0.4, 0, { pose: 'walks', dx: -260, z: 0.2 }], ['ruth', 0.6, 2.2, { dx: -92 }, 'even'], ['ruth', 3, 0, { pose: 'lies', dx: -70, size: 0.9 }], ['boaz', 4.8, 0, { pose: 'wakes', dx: 58 }], ['boaz', 4.8, 0.14, { y: -14 }, 'out'], ['boaz', 4.94, 0.16, { y: 0 }, 'fall'], ['boaz', 5.4, 0, { face: -1 }], ['ruth', 6, 0, { pose: 'wakes', size: 1, dx: -40 }],
    ['boaz', 7.4, 0, { pose: 'shields', dx: 40 }], ['wing', 7.6, 0, { up: 1, show: 1 }], ['wing', 7.6, 1.2, { size: 1 }, 'out'], ['world', 7.4, 0, { at: 'ruth', up: 80 }], ['world', 7.5, 3, { zoom: 1.22 }],
  ] },
  // Naomi took the child and laid him in her lap. He was the father of Jesse, the father of David.
  { verse: '8.4.17', lasts: 11.4, cues: [
    ['heap wing', 0, 0.4, { up: 0 }], ['world', 0, 0.8, { zoom: 1, night: 0 }], ['sky', 0, 1.4, 'gold'], ['gate', 0, 0.4, { up: 1 }], ['boaz', 0.2, 0, { pose: 'stands', dx: 74, z: 0.3 }], ['ruth', 0.2, 0, { pose: 'holds', dx: 26, z: 0.24, face: -1 }], ['naomi', 0.3, 0, { pose: 'sits', dx: -44, z: 0.22, face: 1 }], ['naomi', 0.3, 0.4, { up: 1 }], [folk, 0.4, 0.4, { up: 1 }, 'pop', 0.05], ['ruth', 1.6, 0.6, { dx: 2 }], ['ruth', 2.4, 0, { pose: 'stands' }], ['naomi', 2.4, 0, { pose: 'holds' }], [folk, 2.8, 0, { pose: 'glad' }], ['boaz', 3, 0, { pose: 'glad' }], [folk, 3, 0, { jumps: 2.4 }], [folk, 5, 0.2, { jumps: 0 }], ['naomi', 2.8, 3, { sways: 3 }],
    // And his son's son sits in the same fields with a harp.
    ['gate', 5.6, 0.7, { up: 0 }], [`${folk} boaz`, 5.6, 0.5, { show: 0 }], ['sky', 5.4, 2, 'evening'], ['hill shepherd sheep-1', 6.2, 0, { up: 1 }], ['hill', 6.2, 1, { y: 0 }, 'out'], ['shepherd sheep-1', 6.8, 1.2, { show: 1 }], ['star', 8, 0, { up: 1 }], ['star', 8, 0.6, { size: 1.3 }, 'pop'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  for (const [name, from] of [['wheat', 0], ['wheat-2', 1.4]]) of(name).dx += 5 * swing(time, 1.2, from);
  if (beat === FIELD) REAPERS.forEach((_, i) => { of(`reaper-${i + 1}`).turn = 4 * swing(time, 4.4, i); });
  of('star').size *= 1 + 0.08 * swing(time, 2.6);
}
