// Stephen, Acts 7, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a heap of cloaks at the feet of a young man. The stones are not shown: we see him who looks on, and what Stephen sees.
import { thump } from '../walk-kit.js';

const [HEAVEN, CLOAKS, PRAYS] = [0, 1, 2];
/** The council, where each of them stands. */
const COUNCIL = { 'judge-1': ['highpriest', -128, 0.42], 'judge-2': ['priest2', -84, 0.56], 'judge-3': ['pharisee', 88, 0.56], 'judge-4': ['scribe', 132, 0.42], 'judge-5': ['priest3', -150, 0.26], 'judge-6': ['pharisee2', 152, 0.26] };
const NAMES = Object.keys(COUNCIL);
const LAID = [1, 2, 3, 4, 5, 6].map((n) => `heap/c${n}`);
const RUNNERS = { 'runs-1': 'man6', 'runs-2': 'man8', 'runs-3': 'man9' };
const GAP = { dx: 0, y: -430, z: 0.9 };

export const cast = {
  porch: { is: 'herod-king/porch', behind: true, over: 0 }, wall: { is: 'samaritan-woman/gate', behind: true, over: 0 }, open: { behind: true, over: 1, lit: true, sharp: 0.7 }, 'bank-l': { behind: true, over: 4, lit: true, sharp: 0.8 }, 'bank-r': { behind: true, over: 4, lit: true, sharp: 0.8 }, jesus: { is: { stands: 'jesus.stand' }, behind: true, over: 3, lit: true, sharp: 1.2 },
  ...Object.fromEntries(NAMES.map((name) => { const [look] = COUNCIL[name]; return [name, { is: { points: `${look}.point`, stands: `${look}.stand`, stops: `${look}.weep`, runs: `${look}.run` }, over: 5, shadow: 28 }]; })), stephen: { is: { speaks: 'stefanus.preach', stands: 'stefanus.stand', looks: 'stefanus.raise', tells: 'stefanus.one', kneels: 'stefanus.kneel', prays: 'stefanus.plead', sleeps: 'stefanus.sleep' }, over: 8, lit: true, sharp: 1.3, shadow: 28 },
  ...Object.fromEntries(Object.entries(RUNNERS).map(([name, look]) => [name, { is: { throws: `${look}.reach:bare`, runs: `${look}.run:bare`, takes: `${look}.bend:bare` }, over: 9, shadow: 28 }])), saul: { is: { folds: 'paulus.fold:h1', stands: 'paulus.stand:h1', looks: 'paulus.talk:h1', sad: 'paulus.sad:h1' }, over: 6, sharp: 1.3, shadow: 30 }, heap: { over: 8, sharp: 1.2 }, glow: { is: 'jesus-birth/glow', over: 2, lit: true, sharp: 0.5 },
};

export const first = {
  porch: { z: 0.9 }, wall: { dx: -120, z: 0.86 }, open: { ...GAP, size: 0.3, show: 0 }, 'open/rays': { show: 0 }, 'bank-l': { ...GAP, dx: 16, z: 0.86, show: 0 }, 'bank-r': { ...GAP, dx: -16, z: 0.86, show: 0 }, jesus: { dx: -52, y: -372, z: 0.88, size: 0.94, show: 0 },
  ...Object.fromEntries(NAMES.map((name) => [name, { dx: COUNCIL[name][1], z: COUNCIL[name][2], face: COUNCIL[name][1] > 0 ? -1 : 1, pose: 'stands' }])), stephen: { dx: 0, z: 0.32, pose: 'speaks' }, ...Object.fromEntries(Object.keys(RUNNERS).map((name) => [name, { dx: -300, x: -160, z: 0.1, pose: 'runs' }])), saul: { dx: 20, z: 0.32, pose: 'stands' }, heap: { dx: 18, z: 0.2 }, ...Object.fromEntries(LAID.map((name) => [name, { show: 0 }])), glow: { dx: 0, y: -40, z: 0.4, size: 0.4, show: 0 }, world: { far: 0 }, sky: { is: 'blinding' },
};

/** One runs by, and his cloak lands on the heap. */
const passes = (name, at, cloak) => [
  [name, at, 0, { up: 1, dx: -300, x: -160, pose: 'runs', show: 1 }], [name, at, 0.8, { dx: -90, x: 0 }, 'even'], [name, at + 0.7, 0, { pose: 'throws' }], [`heap/${cloak}`, at + 0.75, 0, { show: 1, x: -110, y: -96, turn: -70 }], [`heap/${cloak}`, at + 0.76, 0.42, { x: 0, y: 0, turn: 0 }, 'fall'], [name, at + 1.1, 0, { pose: 'runs' }], [name, at + 1, 1.1, { dx: 340, x: 170 }, 'even'],
];

export const beats = [
  // Stephen, full of the Holy Spirit, looked up to heaven. «Look, I see heaven open, and the Son of Man standing at the right hand of God!»
  { verse: '44.7.55-56', lasts: 16, cues: [
    ['sky', 0, 0.8, 'day'], ['porch', 0, 0.4, { up: 1 }], ['stephen', 0.2, 0.4, { up: 1 }], [NAMES.join(' '), 0.2, 0.4, { up: 1 }, 'smooth', 0.06], [NAMES.join(' '), 1.4, 0, { pose: 'points' }, 'smooth', 0.4], ['bank-l bank-r open', 0, 0, { up: 1 }], ['bank-l bank-r', 3.4, 1.2, { show: 1 }], ['stephen', 4.2, 0, { pose: 'looks' }], ['world', 4.2, 1.6, { night: 0.22 }], ['open', 4.8, 0.5, { show: 1 }], ['open', 4.8, 2.4, { size: 1 }, 'out'], ['bank-l', 4.8, 2.6, { dx: -176, y: -420 }], ['bank-r', 4.8, 2.6, { dx: 176, y: -420 }], ['sky', 5, 1.4, 'blinding'], ['jesus', 5.8, 0, { up: 1 }], ['jesus', 5.8, 1.2, { show: 1 }], ['open/rays', 5.4, 1.6, { show: 1 }],
    ['world', 0, 0, { at: 'jesus', up: 40 }], ['stephen', 8.2, 0, { pose: 'tells' }], [NAMES.join(' '), 8.8, 0, { pose: 'stops' }, 'smooth', 0.14], ['stephen', 11.6, 0, { pose: 'looks' }], [NAMES.join(' '), 13, 0, { pose: 'runs' }, 'smooth', 0.05], ...NAMES.map((name, i) => [name, 13.1 + i * 0.05, 1.5, { dx: COUNCIL[name][1] * 0.24, z: 0.3 + (i % 2) * 0.06 }, 'even']), ['world', 14, 1.6, { night: 0.3 }],
  ] },
  // They drove him out of the city. The witnesses laid their cloaks at the feet of a young man named Saul.
  { verse: '44.7.58', lasts: 15, cues: [
    [`porch open bank-l bank-r jesus stephen ${NAMES.join(' ')}`, 0, 0.3, { up: 0 }], ['sky', 0, 1, 'gold'], ['world', 0, 0.8, { night: 0 }], ['wall', 0, 0.4, { up: 1 }], ['saul heap', 0.1, 0.4, { up: 1 }], ...passes('runs-1', 1, 'c1'), ...passes('runs-2', 2.1, 'c2'), ...passes('runs-3', 3.1, 'c3'), ...passes('runs-1', 4.2, 'c4'), ...passes('runs-2', 5.1, 'c5'), ...passes('runs-3', 6.2, 'c6'), ['saul', 7.6, 0, { pose: 'folds' }], ['world', 0, 0, { at: 'saul', up: 70 }], ['world', 8, 5, { zoom: 1.24 }],
    ...[8.8, 10, 11, 12.2].flatMap((at) => [...thump(at, 3), [LAID.slice(3).join(' '), at, 0.1, { x: 3 }], [LAID.slice(3).join(' '), at + 0.1, 0.2, { x: 0 }]]), ['saul', 13.2, 0, { pose: 'stands' }],
  ] },
  // «Lord Jesus, receive my spirit! Lord, do not hold this sin against them!» And when he had said this, he fell asleep.
  { verse: '44.7.59-60', lasts: 14, cues: [
    ['wall saul heap', 0, 0.3, { up: 0 }], ['world', 0, 0.3, { zoom: 1 }], ['stephen', 0.1, 0.4, { up: 1, pose: 'prays', dx: 0, z: 0.3 }], ['open bank-l bank-r jesus', 0, 0, { up: 1 }], ['glow', 0.4, 0, { up: 1 }], ['glow', 0.4, 1.4, { show: 0.8, size: 0.9 }], ['sky', 0.2, 1, 'silent'], ['stephen', 3.4, 0, { pose: 'kneels' }], ['stephen', 5.4, 0, { pose: 'sleeps' }], ['bank-l', 5.6, 2.6, { dx: 16, y: -430 }], ['bank-r', 5.6, 2.6, { dx: -16, y: -430 }], ['open', 6.6, 1.8, { show: 0 }], ['jesus', 6.4, 1.4, { show: 0 }], ['bank-l bank-r', 8, 1, { show: 0 }], ['stephen', 8, 0.8, { show: 0 }],
    ['wall saul', 8.8, 0.4, { up: 1 }], ['heap', 8.8, 0.4, { up: 1 }], ['sky', 8.6, 1.4, 'dusk'], ['glow', 8.6, 1, { show: 0.5, dx: 150, size: 0.7 }], ...LAID.slice().reverse().map((name, i) => [name, 10 + i * 0.36, 0.5, { x: -150, y: -60, turn: -40, show: 0 }]), ['saul', 9.4, 0, { pose: 'looks' }], ['saul', 12.4, 0, { pose: 'sad', face: 1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('open/rays').turn += time * 2; of('open/light').size *= 1 + 0.03 * swing(time, 1.7);
  of('bank-l').y += 3 * swing(time, 0.8); of('bank-r').y += 3 * swing(time, 0.8, 2);
  if (beat === HEAVEN) of('jesus').y += 2 * swing(time, 1);
  if (beat === PRAYS) of('glow').size *= 1 + 0.05 * swing(time, 1.5);
  if (beat === CLOAKS) of('saul').turn += 0.7 * swing(time, 1.1);
}
