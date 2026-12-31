// The law is read, Nehemiah 8, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a sign nobody understands. Somebody explains it, and it becomes a picture. In the evening it is a light in a hut.

const [OPENS, MEANS, FEAST, HUTS] = [0, 1, 2, 3];
const FOLK = { 'one-1': ['man3', -138, 0.22], 'one-2': ['woman2', -92, 0.14], 'one-3': ['old2', -46, 0.2], 'one-4': ['girl', -10, 0.1], 'one-5': ['woman5', 42, 0.2], 'one-6': ['farmer', 90, 0.14], 'one-7': ['widow', 138, 0.22] };
const NAMES = Object.keys(FOLK);
const ALL = NAMES.join(' ');
const LEVITES = { 'levite-1': ['levite', -104], 'levite-2': ['levite2', 100], 'levite-3': ['priest3', 0] };
const MEANINGS = [['means-1', 'levite-1', 0.8], ['means-2', 'levite-2', 3.6], ['means-3', 'levite-3', 6.4]];
const childish = (look) => look === 'girl';

export const cast = {
  rampart: { is: 'nehemiah-walls/rampart', behind: true, over: 0 }, port: { is: 'nehemiah-walls/port', behind: true, over: 1 }, stage: { over: 1, shadow: 100 }, ezra: { is: { stands: 'esra.stand', opens: 'esra.hold+openscroll', blesses: 'esra.raise', reads: 'esra.read+longscroll', points: 'esra.point' }, over: 3, shadow: 30 }, nehemiah: { is: { stands: 'nehemja.stand', cheers: 'nehemja.raise' }, over: 4, shadow: 32 },
  ...Object.fromEntries(Object.entries(LEVITES).map(([name, [look]]) => [name, { is: { stands: `${look}.stand`, explains: `${look}.talk` }, over: 5, shadow: 30 }])), 'means-1': { over: 14, sharp: 1.2 }, 'means-2': { over: 14, sharp: 1.2 }, 'means-3': { over: 14, sharp: 1.2 },
  ...Object.fromEntries(NAMES.map((name) => { const [look] = FOLK[name]; return [name, { is: childish(look) ? { sits: `${look}.child`, stands: `${look}.child`, amen: `${look}.childup`, bows: `${look}.child`, weeps: `${look}.child` } : { sits: `${look}.sitback`, stands: `${look}.back`, amen: `${look}.backraise`, bows: `${look}.bow`, weeps: `${look}.weep`, glad: `${look}.raise`, faces: `${look}.stand` }, over: 8, shadow: 28 }]; })),
  table: { is: 'queen-sheba/board', over: 7 }, giver: { is: { gives: 'woman3.give+basket', stands: 'woman3.stand' }, over: 11, shadow: 30 }, roofs: { behind: true, over: 0, lit: 'lights' }, 'arbor-1': { over: 3, lit: 'lit' }, 'arbor-2': { like: 'arbor-1', limbs: true, over: 3, lit: 'lit' }, 'branch-1': { is: 'farmer.carry+palm', limbs: false, over: 9, shadow: 30 }, 'branch-2': { is: 'woman2.carry+sheaf', limbs: false, over: 9, shadow: 30 }, 'branch-3': { is: 'child2.childup+palm', limbs: false, over: 9, shadow: 20 }, family: { is: 'man3.sittalk', limbs: false, over: 8, lit: true }, 'family-2': { is: 'girl.childhold+fruit', limbs: false, over: 8, lit: true }, reader: { is: 'esra.sit+openscroll', limbs: false, over: 8, lit: true },
};

export const first = {
  rampart: { z: 0.86, size: 1.2 }, 'rampart/rubble': { show: 0 }, port: { dx: 0, z: 0.84, size: 1.16 }, 'port/burnt': { show: 0 }, stage: { dx: 0, z: 0.5, size: 1.1 }, ezra: { dx: 0, y: -84, z: 0.5, pose: 'stands' }, nehemiah: { dx: -56, y: -84, z: 0.51 }, ...Object.fromEntries(Object.entries(LEVITES).map(([name, [, dx]]) => [name, { dx, z: 0.38, face: dx > 0 ? -1 : 1 }])),
  'means-1': { dx: -84, y: -150, z: 0.36, size: 0.1, show: 0 }, 'means-2': { dx: 84, y: -150, z: 0.36, size: 0.1, show: 0 }, 'means-3': { dx: 0, y: -210, z: 0.36, size: 0.1, show: 0 }, ...Object.fromEntries([1, 2, 3].map((n) => [`means-${n}/picture`, { show: 0 }])), ...Object.fromEntries(NAMES.map((name) => [name, { dx: FOLK[name][1], z: FOLK[name][2], pose: 'sits' }])), table: { dx: 0, z: 0.36, size: 0.94 }, giver: { dx: 20, z: 0.12 },
  roofs: { dx: 0, z: 0.8, size: 1.1 }, ...Object.fromEntries(['huts-a', 'huts-b', 'huts-c', 'lights'].map((name) => [`roofs/${name}`, { show: 0 }])), 'arbor-1': { dx: -74, z: 0.4, size: 1.5, show: 0 }, 'arbor-2': { dx: 92, z: 0.44, size: 1.4, show: 0 }, 'arbor-1/lit': { show: 0 }, 'arbor-2/lit': { show: 0 }, 'branch-1': { dx: -330, z: 0.24 }, 'branch-2': { dx: 330, z: 0.2, face: -1 }, 'branch-3': { dx: -380, z: 0.16 }, family: { dx: -86, z: 0.34, size: 0.72 }, 'family-2': { dx: -58, z: 0.33, size: 0.8 }, reader: { dx: 92, z: 0.38, size: 0.76 }, world: { far: 0 }, sky: { is: 'dawn' },
};

export const beats = [
  // Ezra opened the book, and he stood higher than all of them. When he opened it, all the people rose.
  { verse: '16.8.5', lasts: 11.4, cues: [
    ['rampart port stage', 0, 0.4, { up: 1 }], [ALL, 0.3, 0.4, { up: 1 }, 'smooth', 0.06], ['ezra nehemiah', 0.4, 0.4, { up: 1 }], [Object.keys(LEVITES).slice(0, 2).join(' '), 0.6, 0.4, { up: 1 }], ['ezra', 2.4, 0, { pose: 'opens' }], [ALL, 3, 0, { pose: 'stands' }, 'smooth', 0.12], [ALL, 3, 0.2, { size: 1.04 }, 'smooth', 0.12], [ALL, 3.3, 0.3, { size: 1 }, 'smooth', 0.12], ['ezra', 5, 0, { pose: 'blesses' }], [ALL, 5.8, 0, { pose: 'amen' }, 'smooth', 0.1], [ALL, 5.8, 0, { jumps: 3 }], [ALL, 7.8, 0, { pose: 'bows', jumps: 0 }, 'smooth', 0.1], ['sky', 7, 2, 'morning'], ['ezra', 8.6, 0, { pose: 'reads' }], [ALL, 10, 0, { pose: 'sits' }, 'smooth', 0.08],
  ] },
  // They read from the book clearly, and explained it, so that the people understood.
  { verse: '16.8.8', lasts: 12.6, cues: [
    ['levite-3', 0, 0.4, { up: 1 }], ['nehemiah', 0, 0.4, { up: 0 }], ...MEANINGS.flatMap(([bubble, who, at]) => [[who, at, 0, { pose: 'explains' }], [bubble, at + 0.2, 0, { up: 1, show: 1 }], [bubble, at + 0.2, 0.5, { size: 1 }, 'pop'], [`${bubble}/sign`, at + 1, 0.16, { turn: 14 }], [`${bubble}/sign`, at + 1.16, 0.16, { turn: -14 }], [`${bubble}/sign`, at + 1.32, 0.3, { turn: 0, size: 0.2, show: 0 }], [`${bubble}/picture`, at + 1.4, 0, { size: 0.3 }], [`${bubble}/picture`, at + 1.4, 0.5, { size: 1, show: 1 }, 'pop'], [who, at + 3, 0, { pose: 'stands' }]]), ['one-2 one-4', 2.6, 0.2, { y: -8 }], ['one-2 one-4', 2.8, 0.2, { y: 0 }, 'fall'], ['one-6', 5.4, 0.2, { y: -8 }], ['one-6', 5.6, 0.2, { y: 0 }, 'fall'], ['means-1 means-2 means-3', 10, 0.5, { show: 0, size: 0.6 }, 'smooth', 0.2], ['sky', 6, 2, 'noon'], ['one-3', 9.6, 0, { pose: 'weeps' }], ['one-7 one-5', 10.4, 0, { pose: 'weeps' }, 'smooth', 0.3], ['one-1 one-2 one-6', 11.2, 0, { pose: 'weeps' }, 'smooth', 0.2],
  ] },
  // «Do not mourn. Go and eat good food, and share with those who have nothing ready. The joy of the Lord is your strength.»
  { verse: '16.8.10', lasts: 12, cues: [
    ['ezra', 0, 0, { pose: 'points' }], ['nehemiah', 0, 0.4, { up: 1 }], ['nehemiah', 0.8, 0, { pose: 'cheers' }], [ALL, 2.2, 0, { pose: 'stands' }, 'smooth', 0.12], [`stage ezra nehemiah ${Object.keys(LEVITES).join(' ')}`, 3.4, 0.4, { up: 0 }], ['table', 3.6, 0.4, { up: 1 }, 'pop'], ...NAMES.map((name, i) => [name, 3.6, 0.6, { dx: [-112, -62, -12, -40, 40, 92, 178][i], z: [0.5, 0.52, 0.5, 0.2, 0.52, 0.5, 0.1][i] }]), ['one-1 one-2 one-3 one-5 one-6', 4.3, 0, { pose: 'glad' }, 'smooth', 0.12], ['one-4', 4.6, 0, { pose: 'amen', jumps: 7 }], ['one-7', 3.6, 0, { pose: 'faces' }], ['giver', 5.6, 0.4, { up: 1 }], ['giver', 6, 0, { pose: 'gives' }], ['giver', 6, 1.4, { dx: 96 }, 'even'], ['one-7', 7, 0.8, { dx: 146 }, 'even'], ['giver', 8.6, 0, { pose: 'stands' }], ['one-7', 8.6, 0, { pose: 'glad' }], ['one-7 giver', 9.2, 1.2, { dx: 40, z: 0.16 }], ['giver', 9.2, 0, { face: -1 }], ['giver', 9.2, 1.2, { dx: 92 }],
  ] },
  // They made huts for themselves, each on his own roof, and lived in them. There was very great joy.
  { verse: '16.8.16', lasts: 13.4, cues: [
    [`table giver port rampart ${ALL}`, 0, 0.4, { up: 0 }], ['roofs', 0, 0.4, { up: 1 }], ['branch-1 branch-2 branch-3', 0.4, 0, { up: 1 }], ['branch-1', 0.4, 2, { dx: -60 }, 'even'], ['branch-2', 0.4, 2.2, { dx: 70 }, 'even'], ['branch-3', 0.8, 2.4, { dx: -10 }, 'even'], ...['huts-a', 'huts-b', 'huts-c'].flatMap((name, i) => [[`roofs/${name}`, 1.6 + i * 0.8, 0, { y: -40 }], [`roofs/${name}`, 1.6 + i * 0.8, 0.5, { show: 1, y: 0 }, 'fall']]), ['arbor-1 arbor-2', 3, 0, { up: 1, y: -30 }], ['arbor-1', 3, 0.5, { show: 1, y: 0 }, 'fall'], ['arbor-2', 3.6, 0.5, { show: 1, y: 0 }, 'fall'], ['branch-1 branch-2 branch-3', 4.2, 0.5, { show: 0 }], ['sky', 4.6, 1.4, 'dusk'], ['family family-2 reader', 5, 0.5, { up: 1 }, 'pop', 0.2], ['sky', 6.8, 1.4, 'starry'], ['world', 6.8, 1.6, { night: 0.1 }], ['arbor-1/lit', 7, 0.7, { show: 1 }], ['arbor-2/lit', 7.5, 0.7, { show: 1 }], ['roofs/lights', 8, 1.4, { show: 1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === MEANS) for (const n of [1, 2, 3]) of(`means-${n}`).y += 3 * swing(time, 1.5, n);
  if (beat === HUTS) { of('family').turn = 1.4 * swing(time, 2); of('reader').turn = 1 * swing(time, 1.3); }
  if (beat === OPENS || beat === FEAST) of('ezra').y += 0.8 * swing(time, 1.4);
}
