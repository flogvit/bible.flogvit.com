// The holy city, Revelation 21, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is tears. Those who have wept on this walk come one after another, and every tear is taken away from them.

const [OPENS, TEARS, STONES, GATES] = [0, 1, 2, 3];
/** Those who have wept: who, how they stood, from the left, how far off, and where in the wall their tear is set. */
const WEPT = { eve: ['eva', 'sad', -104, 0.2, -147], jacob: ['jakob-israel', 'weep', -40, 0.36, -147], naomi: ['noomi', 'weep', 30, 0.2, 0], jeremiah: ['jeremia', 'weep', 96, 0.36, 147], mary: ['maria-magdalena', 'weep', -136, 0.46, -147], hagar: ['hagar', 'sad', 150, 0.24, 147], peter: ['peter', 'weep', 32, 0.52, 0] };
const NAMES = Object.keys(WEPT);
const each = (what) => NAMES.map((_, i) => `${what}-${i + 1}`);
const [DROPS, PEARLS] = [each('tear'), each('pearl')];
/** The peoples who walk in: who, from which side, and which of the gates. */
const PEOPLES = { 'folk-1': ['slave2', -1, -147], 'folk-2': ['greekwoman', 1, 147], 'folk-3': ['persian', -1, 0], 'folk-4': ['egyptwoman', 1, 0], 'folk-5': ['king3', -1, -147], 'folk-6': ['roman2', 1, 147], 'folk-7': ['old2', 1, 0], 'folk-8': ['woman4', -1, 0] };
const FOLK = Object.keys(PEOPLES);
const KIDS = { 'kid-1': ['child4', -1, 0], 'kid-2': ['girl', 1, 0], 'kid-3': ['child', -1, -147] };
const SMALL = Object.keys(KIDS);
const STONE = Array.from({ length: 12 }, (_, i) => `city/g${i + 1}`);
const OLD = 'johannes-apostel.X:h5,beard';
const as = (pose) => OLD.replace('X', pose);

export const cast = {
  crag: { is: 'john-patmos/crag', behind: true, over: 3 }, 'wave-1': { is: 'jonah-nineveh/wave-1', over: 14 }, 'wave-2': { like: 'wave-1', limbs: true, behind: true, over: 2 }, city: { behind: true, over: 0, lit: 'glory gates', sharp: 1.1 }, john: { is: { looks: as('back'), amazed: as('backraise'), writes: `${as('sit')}+openscroll` }, over: 8, sharp: 1.2, shadow: 28 }, angel: { is: { flies: 'angel.preach', points: 'angel.point' }, over: 7, lit: true, sharp: 1.2 }, near: { is: 'jesus-birth/glow', over: 1, lit: true, sharp: 0.4 },
  ...Object.fromEntries(NAMES.map((name) => { const [look, how] = WEPT[name]; return [name, { is: { weeps: `${look}.${how}`, lifts: `${look}.heart`, glad: `${look}.raise` }, over: 6, shadow: 28 }]; })), 'tear-1': { is: 'resurrection/tear', over: 13, sharp: 1.5 }, ...Object.fromEntries(DROPS.slice(1).map((name) => [name, { like: 'tear-1', over: 13, sharp: 1.5 }])), 'pearl-1': { over: 14, lit: true, sharp: 1.5 }, ...Object.fromEntries(PEARLS.slice(1).map((name) => [name, { like: 'pearl-1', over: 14, lit: true, sharp: 1.5 }])),
  lamb: { is: 'a-lambstand', behind: true, over: 5, lit: true, sharp: 2.4 }, lamp: { is: 'jesus-birth/glow', behind: true, over: -1, lit: true, sharp: 0.5 }, ...Object.fromEntries(FOLK.map((name) => [name, { is: `${PEOPLES[name][0]}.walk`, limbs: false, over: 6, shadow: 26 }])), ...Object.fromEntries(SMALL.map((name) => [name, { is: `${KIDS[name][0]}.childrun`, limbs: false, over: 7, shadow: 20 }])),
};

export const first = {
  crag: { y: 14, z: 0.5 }, 'wave-1': { y: 60, z: 0.14 }, 'wave-2': { y: 30, z: 0.86, size: 1.4 }, city: { dx: 0, y: -1000, z: 1.6, size: 1.3 }, ...Object.fromEntries(STONE.map((name) => [name, { show: 0.12 }])), john: { dx: -52, y: 0, z: 0.4, pose: 'looks' }, angel: { dx: 260, y: -330, z: 0.42, face: -1, pose: 'flies' }, near: { dx: 0, y: -160, z: 0.9, size: 0.2, show: 0 },
  ...Object.fromEntries(NAMES.map((name) => { const [, , dx, z] = WEPT[name]; return [name, { dx, z, face: dx > 0 ? -1 : 1 }]; })), ...Object.fromEntries(DROPS.map((name, i) => { const [, , dx, z] = WEPT[NAMES[i]]; return [name, { dx, y: -100, z: z - 0.02, size: 0.3, show: 0 }]; })), ...Object.fromEntries(PEARLS.map((name, i) => { const [, , dx, z] = WEPT[NAMES[i]]; return [name, { dx, y: -190, z: z - 0.02, size: 0.4, show: 0 }]; })),
  lamb: { dx: 0, y: -486, z: 1.56, size: 2.8, show: 0 }, lamp: { dx: 0, y: -540, z: 1.64, size: 0.4, show: 0 }, ...Object.fromEntries(FOLK.map((name) => [name, { dx: PEOPLES[name][1] * 260, z: 0.3, face: -PEOPLES[name][1] }])), ...Object.fromEntries(SMALL.map((name) => [name, { dx: KIDS[name][1] * 240, z: 0.2, face: -KIDS[name][1] }])), world: { far: 0 }, sky: { is: 'city' },
};

/** The tear is taken, and becomes a pearl in the wall. */
const taken = (i, at) => {
  const [, , dx, , gate] = WEPT[NAMES[i]];
  return [
    [DROPS[i], at, 0, { up: 1 }], [DROPS[i], at, 0.4, { show: 1, size: 1 }], [DROPS[i], at + 0.5, 0.9, { y: -190 }], [DROPS[i], at + 1.3, 0.3, { show: 0 }], [PEARLS[i], at + 1.2, 0, { up: 1 }], [PEARLS[i], at + 1.2, 0.4, { show: 1, size: 1.1 }, 'pop'], [NAMES[i], at + 1, 0, { pose: 'lifts' }],
    [PEARLS[i], at + 1.8, 1.7, { dx: gate * 1.3, y: -46, z: 1.58, size: 1.6 }], [PEARLS[i], at + 3.4, 0.5, { show: 0 }],
  ];
};
/** They walk in through one of the gates, and are in the light there. */
const enters = (name, [, side, gate], at, over) => [[name, at, 0, { up: 1, steps: 1 }], [name, at, over, { dx: gate * 2.3, z: 1.54 }, 'even'], [name, at + over - 0.3, 0.5, { show: 0 }]];

export const beats = [
  // I saw a new heaven and a new earth, for the first heaven and the first earth were gone, and the sea was no more. And I saw the holy city come down from heaven, from God.
  { verse: '66.21.1-2', lasts: 13.6, cues: [
    ['sky', 0, 1, 'storm'], ['crag', 0, 0.5, { up: 1 }], ['wave-1 wave-2', 0.1, 0.5, { up: 1 }], ['john', 0.4, 0.4, { up: 1 }], ['wave-1 wave-2', 2.8, 2.4, { y: 320 }], ['wave-1 wave-2', 4.8, 0.5, { show: 0 }], ['sky', 3.4, 1.6, 'city'], ['angel', 4.4, 0, { up: 1 }], ['angel', 4.4, 1.6, { dx: 62, y: -6 }, 'out'], ['angel', 6, 0, { pose: 'points' }], ['city', 5.6, 0, { up: 1 }], ['city', 5.6, 6.6, { y: 0 }, 'out'], ['john', 7.4, 0, { pose: 'amazed' }], ['air', 7, 1.6, { petals: 0.6 }],
  ] },
  // «See, God's dwelling is with the people. He will wipe away every tear from their eyes, and death shall be no more, nor sorrow, nor crying, nor pain.»
  { verse: '66.21.3-4', lasts: 20, cues: [
    ['crag john angel', 0, 0.5, { up: 0 }], ['air', 0, 1.6, { petals: 0 }], [NAMES.join(' '), 0.4, 0.5, { up: 1 }, 'smooth', 0.18], ['near', 2.6, 0, { up: 1 }], ['near', 2.6, 2.4, { show: 0.9, size: 1.5, y: -90, z: 0.6 }], ...NAMES.flatMap((_, i) => taken([2, 0, 3, 1, 5, 4, 6][i], 4.4 + i * 1.3)), [NAMES.join(' '), 15.4, 0, { pose: 'glad' }, 'smooth', 0.25], [NAMES.join(' '), 16, 0, { jumps: 5 }, 'smooth', 0.2], ['near', 16, 2, { size: 2.2 }],
  ] },
  // The wall had twelve foundation stones, and the twelve gates were twelve pearls. The street of the city was pure gold.
  { verse: '66.21.19-21', lasts: 9.4, cues: [
    [NAMES.join(' '), 0, 0.6, { show: 0 }], ['near', 0, 1, { show: 0 }], ['city', 0.2, 4, { size: 2.3 }], ...STONE.map((name, i) => [name, 2.4 + i * 0.4, 0.5, { show: 1 }, 'smooth']), ...STONE.flatMap((name, i) => [[name, 2.4 + i * 0.4, 0.2, { y: -5 }], [name, 2.6 + i * 0.4, 0.3, { y: 0 }]]), ['city/glory', 5, 3, { size: 1.12 }],
  ] },
  // The city has no need of the sun or the moon, for the Lamb is its lamp. The peoples shall walk in its light, and its gates shall never be shut.
  { verse: '66.21.23-25', lasts: 16.4, cues: [
    ['lamp', 0.4, 0, { up: 1 }], ['lamp', 0.4, 2, { show: 1, size: 1.8 }], ['lamb', 0.8, 0, { up: 1 }], ['lamb', 0.8, 1.2, { show: 1 }], ['john', 1.6, 0, { dx: -128, y: 0, z: 0.12, size: 1, pose: 'writes' }], ['john', 1.6, 0.5, { up: 1 }], ['air', 2, 1.6, { petals: 0.5 }], ...FOLK.flatMap((name, i) => enters(name, PEOPLES[name], 2.6 + i * 1.05, 4.4)), ...SMALL.flatMap((name, i) => enters(name, KIDS[name], 5 + i * 2.6, 2.8)), ['city/glory', 10, 4, { size: 1.3 }], ['lamp', 10, 4, { size: 2.6 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === OPENS) { of('wave-1').x += 34 * swing(time, 0.8); of('wave-1').y += 8 * swing(time, 1.6); of('wave-2').x += 28 * swing(time, 0.7, 2); of('angel').y += 5 * swing(time, 1.6); }
  if (beat === TEARS) of('near').size *= 1 + 0.03 * swing(time, 1.6);
  if (beat === STONES || beat === GATES) of('city/glory').size *= 1 + 0.02 * swing(time, 1.3);
  if (beat === GATES) { of('lamp').size *= 1 + 0.05 * swing(time, 1.8); of('lamb').y += 1.6 * swing(time, 1.4); }
}
