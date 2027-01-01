// Psalm 42 (docs/claude/vandring.md). A deer looks for water in a land where the river has dried up, and a man far from home walks the
// same way. What he remembers is gold, and where he is, is not. One drop falls at each refrain, and the deer finds the water.
import { each, journey, rolls, row, swing } from '../walk-kit.js';

const [DEER, THIRST, TEARS, MEMORY, HOPE, HERMON, DEEP, SONG, ROCK, SCORN, AGAIN] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
export const clears = true;
export const beside = { psalm: 42, verse: '19.42.2', sky: 'gold', land: 'galilee' };

/** The dry land, and the land he remembers, which goes by while the feast walks. */
const LEGS = [[DEER, 0.8, 4.8, 470], [DEER, 9.2, 4.2, 160], [THIRST, 0, 3.4, 230], [HERMON, 0.4, 8.4, 760], [AGAIN, 4.6, 7.6, 620]];
const FEAST = [[MEMORY, 2, 12, 980]];
const DRY = { 'dunes-1': 900, 'dunes-2': 1000, dry: 720 };
const GREEN = { 'ridge-1': 900, 'ridge-2': 1000, lea: 800 };
const STANDS = { wadi: 560, crag: 1690, stream: 2330 };
const [SANDS, GRASS] = [Object.keys(DRY).join(' '), Object.keys(GREEN).join(' ')];
const [CROWD, SCOFFERS, NOTES, TEARDROPS] = [row('guest', 9), row('foe', 4), row('light', 9), row('tear', 3)];
const DARK = ['#1b1722', '#26202f', '#312a3c', '#3d354a', '#494057'];

export const cast = {
  'alps-1': { is: 'psalm-121/alps-1', behind: true, over: -5, sharp: 0.34, travels: 420 }, 'alps-2': { is: 'psalm-121/alps-2', behind: true, over: -4, sharp: 0.34, travels: 420 }, 'dunes-1': { is: 'psalm-121/dunes-1', behind: true, over: -2, sharp: 0.34, travels: 900 }, 'dunes-2': { is: 'psalm-121/dunes-2', behind: true, over: -1, sharp: 0.4, travels: 1000 }, dry: { behind: true, sharp: 0.6, travels: 720 },
  'ridge-1': { is: 'psalm-23/ridge-1', behind: true, over: -2, sharp: 0.32, travels: 980 }, 'ridge-2': { is: 'psalm-23/ridge-2', behind: true, over: -1, sharp: 0.38, travels: 1000 }, lea: { is: 'psalm-23/lea', behind: true, sharp: 0.44, travels: 800 },
  wadi: { behind: true, over: 2, sharp: 0.7 }, stream: { behind: true, over: 3, sharp: 0.8 }, deer: { over: 6, shadow: 46, sharp: 1.2 }, home: { is: 'psalm-46/rock', behind: true, over: 1, lit: 'win open glow' }, zion: { like: 'home', limbs: true, behind: true, over: 2, lit: 'win open glow' },
  man: { is: { walks: 'man2.walk+staff', sits: 'man2.sit', slumps: 'man2.sitsad', weeps: 'man2.weep', looks: 'man2.back', leads: 'man2.raise', holds: 'man2.reach', speaks: 'man2.plead', hides: 'man2.kneelsad', drinks: 'man2.tend', sings: 'man2.sitraise', stands: 'man2.stand' }, over: 8, shadow: 32, sharp: 1.2 },
  ...each(TEARDROPS, (i) => (i ? { like: 'tear-1', over: 10, lit: true } : { over: 10, lit: true })), ...each(SCOFFERS, (i) => ({ is: [{ points: 'man5.point', stands: 'man5.talk' }, { points: 'man8.point', stands: 'man8.talk' }, { points: 'man9.point', stands: 'man9.fold' }, { points: 'man3.point', stands: 'man3.talk' }][i], over: 5 })), ...each(row('dark', 4), (i) => ({ like: `foe-${i + 1}`, tones: DARK, over: 5 })),
  ...each(CROWD, (i) => ({ is: ['woman3.raise', 'levite.walk+harp', 'child.childup', 'priest.blow+trumpet', 'girl2.childup', 'old2.staff+staff', 'woman5.raise', 'man6.raise', 'child2.childrun'][i], limbs: false, over: 6, shadow: 26 })),
  cloud: { is: 'psalm-121/cloud', over: 4, lit: true }, drop: { like: 'tear-1', over: 9, lit: true }, 'ring-1': { over: 7, lit: true }, 'ring-2': { like: 'ring-1', over: 7, lit: true }, 'shoot-1': { over: 9 }, 'shoot-2': { like: 'shoot-1', limbs: true, over: 9 }, 'shoot-3': { like: 'shoot-1', limbs: true, over: 9 },
  falls: { behind: true, over: 2, sharp: 0.5, travels: 300 }, spate: { behind: true, over: 3, lit: true }, mist: { behind: true, over: 4, sharp: 0.5 }, 'swell-1': { is: 'psalm-46/billow-2', behind: true, over: 3, sharp: 0.36, travels: 420 }, 'swell-2': { is: 'psalm-46/billow-3', over: 14, sharp: 0.4, travels: 500 }, crag: { over: 5, sharp: 1, lit: 'seam' },
  ray: { is: 'psalm-130/beam', over: 6, lit: true, sharp: 0.6 }, ...each(NOTES, (i) => (i ? { like: 'light-1', over: 10, lit: true } : { is: 'psalm-8/spark-1', over: 10, lit: true })),
};

export const first = {
  'alps-1': { y: 300, z: 2.4, show: 0 }, 'alps-2': { y: 300, z: 1.9, show: 0 }, 'dunes-1': { z: 1.9 }, 'dunes-2': { z: 0.9 }, dry: { y: -6, z: 0.3 }, 'ridge-1': { z: 2.3, show: 0 }, 'ridge-2': { z: 1, show: 0 }, lea: { z: 0.31, show: 0 },
  wadi: { y: 10, z: 0.2 }, stream: { y: 10, z: 0.2 }, 'stream/bank': { tall: 0.02, show: 0 }, 'stream/water': { tall: 0.02, show: 0 }, 'stream/glints': { show: 0 }, deer: { dx: -40, z: 0.16 }, 'deer/head': { turn: 16 },
  home: { dx: 84, y: -64, z: 2.6, size: 0.5, show: 0 }, 'home/stream': { show: 0 }, 'home/glow': { size: 1.5 }, zion: { y: -40, z: 0.74 }, 'zion/glow': { show: 0.9 }, man: { dx: -260, z: 0.18, pose: 'walks' }, ...each(TEARDROPS, () => ({ z: 0.16, size: 0.34, show: 0 })),
  ...each(SCOFFERS, (i) => ({ dx: [-300, 310, -350, 360][i], z: [0.24, 0.26, 0.4, 0.42][i], face: [1, -1, 1, -1][i], pose: 'stands' })), ...each(row('dark', 4), (i) => ({ dx: [-300, 320, -350, 380][i], z: [0.3, 0.32, 0.46, 0.5][i], size: 1.24, face: [1, -1, 1, -1][i], pose: 'points', show: 0 })),
  ...each(CROWD, (i) => ({ dx: [-44, -88, -18, 104, 74, -132, 138, -180, -218][i], z: [0.3, 0.22, 0.13, 0.28, 0.14, 0.3, 0.36, 0.24, 0.16][i], face: 1, show: 0 })), cloud: { dx: 60, y: -300, z: 0.3, size: 0.5, show: 0 }, drop: { dx: 52, y: -226, z: 0.18, size: 0.7, show: 0 }, 'ring-1': { dx: 52, y: 8, z: 0.17, size: 0.2, show: 0 }, 'ring-2': { dx: 52, y: 8, z: 0.17, size: 0.2, show: 0 },
  'shoot-1': { dx: 52, y: 4, z: 0.16, size: 0.05 }, 'shoot-2': { z: 0.14, size: 0.05 }, 'shoot-3': { z: 0.17, size: 0.05, face: -1 }, falls: { y: 40, z: 1.05, show: 0 }, spate: { y: 40, z: 1.04, show: 0 }, mist: { y: 40, z: 1, show: 0 }, 'swell-1': { y: 260, z: 0.5 }, 'swell-2': { y: 240, z: 0.1 }, crag: { y: 4, z: 0.28 }, 'crag/seam': { show: 0 },
  ray: { y: 0, z: 0.2, show: 0 }, ...each(NOTES, () => ({ z: 0.14, size: 0.3, show: 0 })), world: { far: 0, up: 100, zoom: 1.12 }, sky: { is: 'gold' },
};

export const beats = [
  // «As the deer pants for streams of water, so my soul pants for you, my God.»
  { verse: '19.42.1-2', lasts: 14, cues: [
    [SANDS, 0, 0.5, { up: 1 }], ['deer wadi', 0, 0, { up: 1 }], ['deer/head', 5, 1.2, { turn: 96 }], ['deer', 5, 1.2, { dx: -54 }], ['deer/head', 7.6, 1, { turn: -8 }], ['deer/head', 9, 0.8, { turn: 10 }], ['man', 7, 0, { up: 1 }], ['man', 7.4, 6.4, { dx: -84 }, 'even'], ['deer', 8.8, 5, { dx: 60, z: 0.24 }], ['sky', 7, 6, 'dusk'],
  ] },
  // «My soul thirsts for God, for the living God. When can I go and meet with God?»
  { verse: '19.42.3', lasts: 12, cues: [
    ['deer', 0, 4.4, { dx: 320, z: 0.4 }], ['deer', 4.6, 0, { up: 0 }], ['man', 0, 3.2, { dx: -36 }], ['sky', 0.6, 3.4, 'evening'], ['man', 3.5, 0, { pose: 'slumps' }], ['home', 4.4, 0, { up: 1 }], ['home', 5, 3, { show: 1 }], ['man', 6, 0, { pose: 'looks' }], ['man', 5.9, 0.6, { dx: -44 }], ['wadi', 3, 0, { up: 0 }],
  ] },
  // «My tears have been my food day and night, while people say to me all day long, “Where is your God?”»
  { verse: '19.42.4', lasts: 11.4, cues: [
    ['home', 0.2, 1, { show: 0 }], ['home', 1.4, 0, { up: 0 }], ['man', 0.3, 0, { pose: 'weeps' }], [TEARDROPS.join(' '), 0.6, 0, { up: 1 }], ['sky', 0.4, 1.8, 'starry'], ['sky', 3, 1.8, 'dawn'], ['sky', 5.4, 1.8, 'noon'], ['sky', 8.6, 2.6, 'dusk'], [SCOFFERS.join(' '), 3.4, 0, { up: 1 }], ['foe-1', 3.6, 2.6, { dx: -128 }, 'even'], ['foe-2', 4, 2.6, { dx: 92 }, 'even'], ['foe-3', 4.2, 2.6, { dx: -170 }, 'even'], ['foe-4', 4.6, 2.6, { dx: 140 }, 'even'], ['foe-1', 6.4, 0, { pose: 'points' }], ['foe-2', 7, 0, { pose: 'points' }], ['foe-3', 7.6, 0, { pose: 'points' }], ['foe-4', 8, 0, { pose: 'points' }], ['man', 7, 0, { pose: 'slumps' }], [SCOFFERS.join(' '), 10.6, 1.2, { show: 0 }],
  ] },
  // «These things I remember as I pour out my soul: how I used to go to the house of God with shouts of joy and praise among the festive throng.»
  { verse: '19.42.5', lasts: 17, cues: [
    [SCOFFERS.join(' '), 0, 0, { up: 0 }], [TEARDROPS.join(' '), 0, 0, { up: 0 }], [`${GRASS} ${CROWD.join(' ')} zion`, 0, 0, { up: 1 }], [GRASS, 0.6, 2, { show: 1 }], [SANDS, 1.4, 1.4, { show: 0 }], ['sky', 0.4, 2.4, 'city'], ['man', 1.4, 0, { pose: 'looks' }], ['man', 2.2, 0, { pose: 'walks' }], ['man', 2, 1.4, { dx: 30, z: 0.2 }], [CROWD.join(' '), 2, 0.8, { show: 1 }, 'smooth', 0.34], ['air', 3, 3, { petals: 0.7 }], ['man', 9.6, 0, { pose: 'leads' }], ['zion/glow', 8, 5, { size: 1.5, show: 1 }], ['world', 2, 6, { zoom: 1 }],
  ] },
  // «Why, my soul, are you downcast? Why so disturbed within me? Put your hope in God, for I will yet praise him, my Savior and my God.»
  { verse: '19.42.6', lasts: 15, cues: [
    [SANDS, 0, 0, { show: 1 }], [`${GRASS} zion ${CROWD.join(' ')}`, 0, 1.6, { show: 0 }], [`${GRASS} zion ${CROWD.join(' ')}`, 1.7, 0, { up: 0 }], ['air', 0, 1.4, { petals: 0 }], ['sky', 0, 2, 'evening'], ['man', 1, 0, { pose: 'slumps' }], ['man', 0.6, 1, { dx: -44, z: 0.18 }], ['world', 1, 4, { zoom: 1.24 }], ['sky', 2.4, 2, 'starry'], ['cloud', 4, 0, { up: 1 }], ['cloud', 4.4, 2, { show: 1 }], ['drop ring-1 ring-2', 6, 0, { up: 1 }], ['drop', 7, 0.3, { show: 1 }], ['drop', 7.3, 0.9, { y: 2 }, 'fall'], ['drop', 8.16, 0.08, { show: 0 }], ...[1, 2].flatMap((n) => [[`ring-${n}`, 8.16 + n * 0.2, 0, { show: 0.9 }], [`ring-${n}`, 8.17 + n * 0.2, 1.8, { size: 1.9 }, 'out'], [`ring-${n}`, 8.5 + n * 0.2, 1.5, { show: 0 }]]),
    ['shoot-1', 8.6, 0, { up: 1 }], ['shoot-1', 9, 3, { size: 1 }, 'out'], ['man', 9.4, 0, { pose: 'sits' }], ['man/head', 9.6, 0.8, { turn: 8 }], ['man', 12.4, 0, { pose: 'sings' }],
  ] },
  // «My soul is downcast within me; therefore I will remember you from the land of the Jordan, the heights of Hermon—from Mount Mizar.»
  { verse: '19.42.7', lasts: 12, cues: [
    ['man', 0, 0, { pose: 'walks' }], ['man/head', 0, 0.4, { turn: 0 }], ['cloud', 0, 1.6, { show: 0 }], ['cloud drop ring-1 ring-2', 2, 0, { up: 0 }], ['man', 0.2, 1, { dx: -30 }], ['world', 0, 3, { zoom: 1.06 }], ['alps-1 alps-2', 0, 0, { up: 1 }], ['alps-1', 1, 6, { y: 0, show: 1 }, 'out'], ['alps-2', 2, 6, { y: 0, show: 1 }, 'out'], ['sky', 0.4, 3, 'dawn'], ['sky', 5, 5, 'thirdday'], ['crag', 2, 0, { up: 1 }], ['shoot-1', 2.6, 0, { up: 0 }], ['man', 9, 0, { pose: 'looks' }],
  ] },
  // «Deep calls to deep in the roar of your waterfalls; all your waves and breakers have swept over me.»
  { verse: '19.42.8', lasts: 12.4, cues: [
    ['falls spate mist swell-1 swell-2', 0, 0, { up: 1 }], ['falls spate mist', 0.2, 2, { show: 1 }], ['alps-1 alps-2', 0.4, 2, { show: 0.35 }], ['sky', 0.4, 3, 'storm'], ['world', 2, 3, { night: 0.12 }], ['swell-1', 1, 3.4, { y: -6 }], ['swell-2', 2, 3.4, { y: 66 }], ['man', 1.4, 0, { pose: 'holds' }], ['man', 1, 1, { dx: -24, z: 0.25 }], ['world', 5.8, 0, { shake: 4 }], ['world', 5.9, 1.4, { shake: 0 }, 'ring'], ['swell-2', 6, 1.5, { y: -76 }], ['swell-2', 8, 1.8, { y: 70 }], ['man', 6, 0, { pose: 'hides' }], ['man', 9.6, 0, { pose: 'holds' }], ['crag/seam', 6.4, 1.4, { show: 0.9 }],
  ] },
  // «By day the Lord directs his love, at night his song is with me—a prayer to the God of my life.»
  { verse: '19.42.9', lasts: 12, cues: [
    ['falls spate mist', 0, 2.4, { show: 0 }], ['swell-1', 0, 3, { y: 280 }], ['swell-2', 0, 2.6, { y: 270 }], ['falls spate mist swell-1 swell-2 alps-1', 3.1, 0, { up: 0 }], ['alps-1 alps-2', 0, 1.6, { show: 1 }], ['sky', 0.4, 2.4, 'sunrise'], ['world', 0.4, 2, { night: 0 }], ['ray', 1, 0, { up: 1, dx: -30 }], ['ray', 1.2, 1.6, { show: 0.7 }], ['man', 1.4, 0, { pose: 'sits' }], ['man', 1.6, 0.8, { dx: -52, z: 0.22 }], ['ray', 4.6, 1.4, { show: 0 }], ['ray', 6.2, 0, { up: 0 }], ['sky', 4.6, 1.8, 'evening'], ['sky', 6.6, 1.8, 'starry'], [NOTES.join(' '), 6, 0, { up: 1 }], ['man', 7.2, 0, { pose: 'sings' }], ['crag/seam', 4, 2, { show: 0.5 }],
  ] },
  // «I say to God my Rock, “Why have you forgotten me? Why must I go about mourning, oppressed by the enemy?”»
  { verse: '19.42.10', lasts: 12, cues: [
    [NOTES.join(' '), 0, 0.1, { show: 0 }], [NOTES.join(' '), 1.4, 0, { up: 0 }], ['man', 0.4, 0, { pose: 'holds' }], ['man', 0.4, 0.8, { dx: -24, z: 0.25 }], ['sky', 0.4, 3, 'silent'], ['man', 4.8, 0, { pose: 'speaks' }], ['world', 0, 5, { zoom: 1.26 }], [row('dark', 4).join(' '), 5, 0, { up: 1 }], [row('dark', 4).join(' '), 6, 3, { show: 0.8 }], ['dark-1', 6, 5.6, { dx: -152 }, 'even'], ['dark-2', 6.4, 5.6, { dx: 176 }, 'even'], ['dark-3', 6.2, 5.6, { dx: -214 }, 'even'], ['dark-4', 6.8, 5.6, { dx: 244 }, 'even'],
  ] },
  // «My bones suffer mortal agony as my foes taunt me, saying to me all day long, “Where is your God?”»
  { verse: '19.42.11', lasts: 12, cues: [
    ['man', 0.6, 0, { pose: 'hides' }], [row('dark', 4).join(' '), 0.4, 3, { size: 1.5, show: 0.95 }], ['world', 0, 4, { night: 0.14 }], ['dark-1', 1, 6, { dx: -132 }], ['dark-2', 1.4, 6, { dx: 158 }], ['crag/seam', 5, 3, { show: 1 }], ['man', 6, 0, { pose: 'holds' }], ['sky', 9, 4, 'evening'],
  ] },
  // «Why, my soul, are you downcast? Why so disturbed within me? Put your hope in God, for I will yet praise him, my Savior and my God.»
  { verse: '19.42.12', lasts: 18.4, cues: [
    [row('dark', 4).join(' '), 0.4, 2.4, { show: 0 }], [row('dark', 4).join(' '), 3, 0, { up: 0 }], ['world', 0.4, 3, { night: 0, zoom: 1.06 }], ['sky', 0.4, 3, 'dawn'], ['deer', 1.6, 0, { up: 1, dx: 330, z: 0.2, face: -1 }], ['deer', 1.8, 2, { dx: 128 }, 'even'], ['deer/head', 1.8, 0.1, { turn: 6 }], ['deer', 4.4, 0, { face: 1 }], ['man', 2.6, 0, { pose: 'stands' }], ['man', 4.6, 0, { pose: 'walks' }], ['man', 4.6, 2, { dx: -96, z: 0.18 }], ['deer', 4.6, 2, { dx: 10 }], ['sky', 4.6, 5, 'sunrise'], [GRASS, 4, 0, { up: 1, show: 0 }], [GRASS, 5.4, 5, { show: 1 }], [SANDS, 9, 2, { show: 0 }], ['alps-2', 6, 4, { show: 0 }],
    ['stream', 5, 0, { up: 1 }], ['stream/bank stream/water', 8.4, 0.2, { show: 1 }], ['stream/bank stream/water', 8.4, 3.4, { tall: 1 }], ['stream/glints', 11.4, 1, { show: 1 }], ['deer', 11.6, 1.2, { dx: 16 }], ['deer/head', 12.4, 1.4, { turn: 104 }], ['man', 12.6, 0, { pose: 'drinks' }], ['home', 9, 0, { up: 1, dx: -60, y: -70, z: 2.4, size: 0.6 }], ['home', 10, 4, { show: 1 }], ['shoot-2 shoot-3', 11, 0, { up: 1 }], ['shoot-2 shoot-3', 12, 2, { size: 0.8 }, 'out', 0.6], ['man', 16.6, 0, { pose: 'sings' }], ['air', 12, 3, { petals: 0.4 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of, during }) {
  const { far, fast } = journey(LEGS, during);
  const feast = journey(FEAST, during);
  rolls(of, DRY, far); rolls(of, GREEN, beat === MEMORY || beat === HOPE ? feast.far : far);
  for (const [name, at] of Object.entries(STANDS)) of(name).dx += at - far;
  of('zion').dx += 1170 - feast.far;
  // The deer goes as far as its steps.
  const [goes, step] = [beat === DEER || beat === THIRST || beat === AGAIN ? Math.min(1, fast / 70 + ((beat === THIRST && since < 4.4) || (beat === AGAIN && since < 3.8) ? 1 : 0)) : 0, (far + (beat === THIRST || beat === AGAIN ? since * 80 : 0)) / 17];
  for (const [i, leg] of ['leg-1', 'leg-4', 'leg-2', 'leg-3'].entries()) of(`deer/${leg}`).turn = 24 * goes * Math.sin(step + (i > 1 ? Math.PI : 0));
  of('deer').y -= 3 * goes * Math.abs(Math.sin(step)); of('deer/head').turn += 3 * goes * Math.sin(step * 2) + 1.2 * swing(time, 0.9); of('deer/tail').turn = 9 * Math.max(0, swing(time, 2.3));
  const walks = beat === MEMORY ? Math.min(1, feast.fast / 60) : ((beat === DEER && since > 7.4) || (beat === THIRST && since < 3.3) ? 0.9 : 0) + Math.min(1, fast / 80) * (beat === HERMON || beat === AGAIN ? 1 : 0);
  of('man').y -= 4 * walks * Math.abs(swing(time, 5)); of('man').turn += 1.2 * walks * swing(time, 5);
  TEARDROPS.forEach((name, i) => { const u = (time * 0.55 + i / 3) % 1; Object.assign(of(name), { dx: of('man').dx + [6, -8, 12][i], y: -108 + 112 * u * u, show: beat === TEARS && since < 7 && since > 0.6 ? Math.min(1, u * 8) * (u < 0.94 ? 0.9 : 0) : 0 }); });
  // The feast, and nobody is in step.
  CROWD.forEach((name, i) => { of(name).y -= [13, 4, 16, 3, 15, 4, 12, 10, 14][i] * Math.abs(swing(time, [4.4, 5, 5.2, 5, 5.6, 4, 4.8, 4.6, 6][i], i)); of(name).turn += 2 * swing(time, 4.6, i); });
  of('home/glow').size *= 1 + 0.05 * swing(time, 1.9); of('zion/glow').size *= 1 + 0.03 * swing(time, 1.7); of('cloud').y += 4 * swing(time, 1.1);
  // The water falls and the sea goes over him, and the rock stands.
  of('spate').y += (time * 150) % 60; of('mist').size = 1 + 0.04 * swing(time, 1.9); ['swell-1', 'swell-2'].forEach((name, i) => { const again = [300, 400][i]; of(name).dx += (((time * [46, -74][i]) % again) + again) % again - again / 2; of(name).y += [9, 12][i] * swing(time, [1.6, 1.4][i], i * 2); });
  of('crag/seam').size = 1 + 0.03 * swing(time, 2.1);
  // His song at night: lights in a ribbon round him.
  NOTES.forEach((name, i) => { const on = beat === SONG && since > 6.4 ? Math.min(1, (since - 6.4) / 2.4) : 0; const u = time * 0.5 + (i / NOTES.length) * Math.PI * 2; Object.assign(of(name), { dx: -50 + (96 + 10 * swing(time, 0.8, i)) * Math.cos(u), y: -96 + 30 * Math.sin(u) - 56 * Math.sin(u * 0.5 + i), z: 0.18 - 0.05 * Math.sin(u), size: 0.34 + 0.12 * swing(time, 2.6, i), show: on }); });
  ['shoot-2', 'shoot-3'].forEach((name, i) => { of(name).dx = [-118, 118][i] + 2310 - 60 - far; of(name).y = [26, 34][i]; }); if (beat > HOPE) of('shoot-1').dx += 860 - far; row('shoot', 3).forEach((name, i) => { of(name).turn += 2 * swing(time, 1.5, i); });
  of('stream/glints').show *= 0.6 + 0.4 * swing(time, 1.6);
  row('dark', 4).forEach((name, i) => { of(name).turn += 1.4 * swing(time, 1.8, i * 1.3); }); SCOFFERS.forEach((name, i) => { of(name).y -= 3 * Math.abs(swing(time, 3, i)); });
}
