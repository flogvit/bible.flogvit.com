// Nehemiah and the wall, Nehemiah 2–6, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a gate. It burns in the wine of a king far away, it hangs in ashes in the night, and it is closed when the wall is whole.

import { DUST, puff, thump } from '../walk-kit.js';

const [CUP, NIGHT, BUILD, GUARD, DONE] = [0, 1, 2, 3, 4];
/** Each family and its own piece of the wall: who they are, with what in their hands, and how far to the side. */
const BUILDERS = { 'part-4': ['highpriest', 'trowel', -126], 'part-5': ['rich', 'hammer', 126], 'part-3': ['merchant2', 'stone', -250], 'part-6': ['old2', 'trowel', 250], 'part-2': ['man8', 'stones', -374], 'part-7': ['farmer', 'hammer', 374] };
const NAMES = Object.keys(BUILDERS);
const PARTS = [4, 5, 3, 6, 2, 7, 1, 8].map((n) => `rampart/s${n}`);
const WEEKS = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8'].map((name) => `marks/${name}`);
const DAUGHTERS = ['daughter-1', 'daughter-2'];

export const cast = {
  'dust-1': DUST['dust-1'], 'dust-2': DUST['dust-2'], hall: { is: 'esther/hall', behind: true, over: -3, sharp: 0.7, travels: 30 }, dais: { is: 'esther/dais', behind: true, over: 1 }, carpet: { is: 'esther/carpet', behind: true, over: 2 }, king: { is: { sits: 'artaxerxes.throne', asks: 'artaxerxes.thronepoint' }, over: 4, shadow: 44 }, queen: { is: 'queen2.chair', limbs: false, over: 4, shadow: 40 }, wine: { over: 16, lit: 'gate', sharp: 1.2 },
  nehemiah: { is: { gives: 'nehemja.give+cup', sad: 'nehemja.sad', pleads: 'nehemja.plead', stands: 'nehemja.stand', calls: 'nehemja.raise', points: 'nehemja.point' }, over: 6, shadow: 34 }, rider: { is: 'nehemja.ride+lamp^donkey', limbs: false, over: 6, shadow: 60, lit: true }, walker: { is: { walks: 'nehemja.walk+lamp', feels: 'nehemja.reach', weeps: 'nehemja.weep' }, over: 6, shadow: 32, lit: true }, donkey: { is: 'donkey', over: 5, shadow: 60 },
  rampart: { behind: true, over: 0 }, port: { behind: true, over: 1, sharp: 1.1 }, homes: { is: 'jerusalem-falls/quarter', behind: true, over: -4 }, ...Object.fromEntries(NAMES.map((name) => { const [look, tool] = BUILDERS[name]; return [name, { is: { builds: `${look}.strike+${tool === 'stone' || tool === 'stones' ? 'hammer' : tool}`, lifts: `${look}.up+${tool === 'stones' ? 'stone' : tool}`, armed: `${look}.raise+sword+trowel`, glad: `${look}.raise` }, over: 5, shadow: 30 }]; })), 'daughter-1': { is: { works: 'girl.childhold+stone', glad: 'girl.childup' }, over: 7, shadow: 22 }, 'daughter-2': { is: { works: 'girl2.give+stone', glad: 'girl2.raise' }, over: 7, shadow: 26 }, 'noble-1': { is: 'rich.fold', limbs: false, over: 8, shadow: 32 }, 'noble-2': { is: 'merchant.fold', limbs: false, over: 8, shadow: 32 },
  mocker: { is: { laughs: 'sanballat.point', stands: 'sanballat.stand', sinks: 'sanballat.sad' }, over: 9, shadow: 34 }, 'mocker-2': { is: { laughs: 'tobia.raise', stands: 'tobia.stand', sinks: 'tobia.sad' }, over: 9, shadow: 34 }, fox: { is: 'a-fox', over: 3 }, camp: { is: 'israel-falls/siege', behind: true, over: 0, lit: true }, trumpeter: { is: { stands: 'levite2.hold+trumpet', blows: 'levite2.blow+trumpet' }, over: 8, shadow: 30 }, marks: { over: 30, lit: true }, 'choir-1': { is: 'levite.raise', limbs: false, over: 3 }, 'choir-2': { is: 'priest.blow+trumpet', limbs: false, over: 3 }, 'choir-3': { is: 'priest2.one+cymbals', limbs: false, over: 3 },
};

export const first = {
  hall: { z: 0.94 }, dais: { z: 0.86 }, carpet: { z: 0.84 }, king: { dx: 46, y: -20, z: 0.7, size: 1.12, face: -1 }, queen: { dx: 134, y: -10, z: 0.7, face: -1 }, wine: { dx: 0, y: -150, z: 0.1, size: 0.3, show: 0 }, 'wine/gate': { show: 0 }, nehemiah: { dx: -90, z: 0.36, pose: 'gives' }, rider: { dx: -330, z: 0.3 }, walker: { dx: -60, z: 0.3 }, donkey: { dx: -86, z: 0.3, size: 1.1 },
  rampart: { z: 0.66, size: 1.25 }, 'rampart/ends': { show: 0 }, ...Object.fromEntries(PARTS.map((name) => [name, { show: 0, y: 90 }])), port: { dx: 0, z: 0.64, size: 1.2 }, 'port/door-l': { show: 0 }, 'port/door-r': { show: 0 }, 'port/bar': { show: 0 }, homes: { z: 0.98, y: -40, size: 1.2 }, ...Object.fromEntries(['fire-a', 'fire-b', 'fire-c'].map((name) => [`homes/${name}`, { show: 0 }])), 'homes/homes': { show: 0 },
  ...Object.fromEntries(NAMES.map((name, i) => [name, { dx: BUILDERS[name][2] * 1.06, z: 0.44 + (i % 2) * 0.05, face: BUILDERS[name][2] < 0 ? -1 : 1 }])), 'daughter-1': { dx: 158, z: 0.3, face: -1 }, 'daughter-2': { dx: 74, z: 0.34 }, 'noble-1': { dx: -142, y: 34, z: 0.08 }, 'noble-2': { dx: -92, y: 40, z: 0.05, face: -1 }, mocker: { dx: -330, z: 0.12 }, 'mocker-2': { dx: -330, z: 0.18 }, fox: { dx: -330, z: 0.6, size: 0.9 }, camp: { z: 1.2, y: -40, wide: 1.35 }, trumpeter: { dx: 40, z: 0.26, face: 1 }, marks: { dx: 0, y: -250, z: 0.4, size: 0.86 }, ...Object.fromEntries(WEEKS.map((name) => [name, { show: 0 }])), 'choir-1': { dx: -330, y: -206, z: 0.65 }, 'choir-2': { dx: -390, y: -206, z: 0.65 }, 'choir-3': { dx: -450, y: -206, z: 0.65 }, world: { far: 0 }, sky: { is: 'evening' },
};

export const beats = [
  // The king said: «Why do you look so sad? You are not ill. This can be nothing but sorrow of the heart.»
  { verse: '16.2.2', lasts: 12.4, cues: [
    ['hall dais carpet', 0, 0.4, { up: 1 }], ['king queen', 0.1, 0.4, { up: 1 }], ['nehemiah', 0.2, 0.4, { up: 1 }], ['nehemiah', 0.8, 1, { dx: -30 }, 'even'], ['wine', 2, 0, { up: 1, show: 1 }], ['wine', 2, 0.8, { size: 0.92, y: -180 }, 'out'], ['world', 2, 1, { night: 0.36 }], ['wine/gate', 3.2, 1.2, { show: 1 }], ['nehemiah', 4.4, 0, { pose: 'sad' }], ['wine', 6.4, 0.6, { show: 0, size: 0.5 }], ['world', 6.4, 0.8, { night: 0 }], ['king', 7, 0, { pose: 'asks' }], ['nehemiah', 8.2, 0, { pose: 'pleads' }], ['king', 10.4, 0, { pose: 'sits' }], ['nehemiah', 10.8, 0, { pose: 'stands' }],
  ] },
  // By night he rode out, and looked at the walls that were broken down and the gates that fire had eaten.
  { verse: '16.2.13', lasts: 12.6, cues: [
    ['hall dais carpet king queen nehemiah wine', 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'night'], ['world', 0, 0.8, { night: 0.2 }], ['homes rampart port', 0, 0.4, { up: 1 }], ['rider', 0.6, 0, { up: 1 }], ['rider', 0.6, 5, { dx: -70, z: 0.28 }, 'even'], ['rider', 6.8, 0, { up: 0 }], ['walker donkey', 6.8, 0, { up: 1 }], ['walker', 7, 1.8, { dx: 14, z: 0.46 }, 'even'], ['walker', 8.8, 0, { pose: 'feels' }], ['port/burnt', 9.2, 0.2, { turn: 3 }], ['port/burnt', 9.4, 0.5, { turn: 0 }, 'ring'], ...puff(1, 9.4, 20, 0.5, 0.7), ['walker', 10.4, 0, { pose: 'weeps' }],
  ] },
  // «Come, let us build.» Each of them built in front of his own house.
  { verse: '16.3.10', lasts: 13, cues: [
    ['walker donkey', 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'day'], ['world', 0, 0.8, { night: 0 }], ['nehemiah', 0.2, 0, { dx: 0, z: 0.22, pose: 'calls' }], ['nehemiah', 0.2, 0.4, { up: 1 }], [NAMES.join(' '), 1.2, 0.4, { up: 1 }, 'pop', 0.2], [DAUGHTERS.join(' '), 2, 0.4, { up: 1 }, 'pop', 0.2], ['noble-1 noble-2', 2.6, 0.4, { up: 1 }, 'smooth', 0.2], ['nehemiah', 2.6, 0, { pose: 'stands' }],
    ...NAMES.flatMap((name, i) => [0, 1, 2, 3, 4].flatMap((n) => { const at = 2.4 + n * 1.5 + i * 0.17; return [[name, at - 0.2, 0, { pose: 'lifts' }], [name, at, 0, { pose: 'builds' }]]; })), ...PARTS.flatMap((name, i) => [[name, 2.6 + i * 0.3, 0.6, { show: 1 }], [name, 2.6 + i * 0.3, 3.6, { y: 60 }, 'even'], [name, 6.4 + i * 0.3, 3, { y: 26 }, 'even']]), ['homes/homes', 4, 3, { show: 1 }], ['homes/char', 5, 2, { show: 0 }], ['noble-1', 8, 0.3, { turn: 4 }], ['noble-1', 9.4, 0.3, { turn: 0 }],
  ] },
  // They worked with one hand, and held a weapon in the other.
  { verse: '16.4.11', lasts: 15, cues: [
    ['noble-1 noble-2', 0, 0.4, { up: 0 }], ['nehemiah', 0, 0.5, { dx: -14, z: 0.3 }], ['mocker', 0.4, 0, { up: 1 }], ['mocker', 0.4, 1.2, { dx: -112 }, 'even'], ['mocker-2', 0.6, 0, { up: 1 }], ['mocker-2', 0.6, 1.2, { dx: -60 }, 'even'], ['mocker mocker-2', 1.9, 0, { pose: 'laughs' }, 'smooth', 0.3], ['mocker mocker-2', 1.9, 0, { jumps: 4 }],
    // «Even a fox could break it down.» It cannot.
    ['fox', 2.6, 0, { up: 1, y: -190 }], ['fox', 2.6, 1.2, { dx: 40 }, 'even'], ['fox', 3.8, 0.24, { y: -232 }, 'out'], ['fox', 4.04, 0.2, { y: -190 }, 'fall'], ['fox', 4.4, 0.24, { y: -232 }, 'out'], ['fox', 4.64, 0.2, { y: -190 }, 'fall'], ['fox', 5, 1.4, { dx: 380 }, 'even'], ['fox', 6.5, 0, { up: 0 }],
    ['mocker mocker-2', 5.2, 0, { pose: 'stands', jumps: 0 }], ['mocker', 5.6, 1, { dx: -340 }, 'even'], ['mocker-2', 5.6, 1, { dx: -340 }, 'even'], ['mocker mocker-2', 6.7, 0, { up: 0 }], ['sky', 6.4, 1.2, 'dusk'], ['camp', 7, 1, { up: 1 }], ['trumpeter', 7, 0.4, { up: 1 }], [NAMES.join(' '), 7.6, 0, { pose: 'armed' }, 'smooth', 0.15], ['trumpeter', 9, 0, { pose: 'blows' }], ['nehemiah', 9.2, 0, { pose: 'points' }], ['trumpeter', 11, 0, { pose: 'stands' }], ['sky', 10.4, 1.4, 'starry'], ['world', 10.4, 1.4, { night: 0.12 }], ...PARTS.map((name, i) => [name, 8 + i * 0.2, 5, { y: 6 }, 'even']),
  ] },
  // The wall was finished after fifty-two days.
  { verse: '16.6.15', lasts: 13, cues: [
    ['camp trumpeter', 0, 0.5, { up: 0 }], ['sky', 0, 0.9, 'morning'], ['world', 0, 0.9, { night: 0 }], ['nehemiah', 0, 0, { pose: 'stands' }], ['marks', 0.2, 0, { up: 1 }], ...WEEKS.map((name, i) => [name, 0.6 + i * 0.36, 0.3, { show: 1 }]), ...PARTS.map((name) => [name, 0.6, 2.6, { y: 0 }, 'even']), ['rampart/ends', 2, 1.4, { show: 1 }], ['rampart/rubble', 2.4, 1, { show: 0 }], ['port/burnt', 3.4, 0.4, { show: 0 }], ['port/door-l', 3.8, 0, { show: 1, x: -10, wide: 0.12 }], ['port/door-r', 3.8, 0, { show: 1, x: 10, wide: 0.12 }], ['port/door-l port/door-r', 4, 1, { wide: 1, x: 0 }], ...thump(5, 4), ...puff(2, 5, 0, 0.6, 1), ['port/bar', 5.4, 0, { show: 1, y: -60 }], ['port/bar', 5.4, 0.4, { y: 0 }, 'fall'], ...thump(5.8, 3), ['marks', 6.2, 0.8, { show: 0 }],
    [`${NAMES.join(' ')} ${DAUGHTERS.join(' ')}`, 6.2, 0, { pose: 'glad' }, 'smooth', 0.08], [`${NAMES.join(' ')} ${DAUGHTERS.join(' ')}`, 6.2, 0, { jumps: 6 }], ['nehemiah', 6.6, 0, { pose: 'calls' }], ['choir-1 choir-2 choir-3', 6.4, 0, { up: 1 }], ['choir-1', 6.4, 6, { dx: 150 }, 'even'], ['choir-2', 6.4, 6, { dx: 80 }, 'even'], ['choir-3', 6.4, 6, { dx: 10 }, 'even'], ['mocker', 7.4, 0, { up: 1, dx: 330, z: 1.3, pose: 'sinks', face: -1 }], ['mocker', 7.4, 1.4, { dx: 210 }, 'even'], ['air', 6.4, 1.4, { birds: 0.7 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === CUP) { of('wine').y += 3 * swing(time, 1.4); of('wine/gate').wide = 1 + 0.03 * swing(time, 6); }
  if (beat === NIGHT) of('rider').y = -3 * Math.abs(swing(time, 3.6));
  if (beat === BUILD || beat === GUARD) of('nehemiah').y += 0.8 * swing(time, 1.6);
  if (beat === DONE) for (const [i, name] of ['choir-1', 'choir-2', 'choir-3'].entries()) of(name).y += -5 * Math.abs(swing(time, 3.4, i));
}
