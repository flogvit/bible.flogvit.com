// Psalm 121 (docs/claude/vandring.md). One who travels looks to the mountains, and a cloud with light in it goes with her from
// there: it holds her when a stone slips, is awake while they sleep, and stands between her and the sun. God is not drawn.
import { each, journey, rolls, row, swing } from '../walk-kit.js';

const [LOOKS, HELP, FOOT, WAKES, SHADE, EVIL, HOME] = [0, 1, 2, 3, 4, 5, 6];
export const clears = true;
export const beside = { psalm: 121, verse: '19.121.1', sky: 'dawn', land: 'hills' };

/** The road, and what stands along it. */
const LEGS = [[LOOKS, 8, 3, 160], [HELP, 0.4, 8.4, 760], [FOOT, 0, 3.6, 560], [FOOT, 6.2, 2.8, 440], [WAKES, 0, 2.4, 500], [SHADE, 0.4, 5.6, 760], [SHADE, 7, 5.6, 620], [EVIL, 0, 8, 560], [HOME, 0, 3.4, 720]];
const LANDS = { 'hills-1': 900, 'hills-2': 1000, lea: 800, 'dunes-1': 900, 'dunes-2': 1000, sand: 800, way: 800 };
const STANDS = { ledge: 1520, slip: 1494, 'tent-1': 2290, 'tent-2': 2570, fire: 2496, donkey: 2644, 'asleep-1': 2316, 'asleep-2': 2572, home: 5080, 'wolf-1': 4170, 'wolf-2': 4020 };
const [GREEN, DRY, WOLVES] = ['hills-1 hills-2 lea', 'dunes-1 dunes-2 sand', row('wolf', 2)];
const EYES = WOLVES.map((name) => `${name}/eye`).join(' ');
const FUR = WOLVES.flatMap((name) => ['body', 'leg-f', 'leg-b', 'head'].map((limb) => `${name}/${limb}`)).join(' ');
const back = { behind: true, travels: 900 };

export const cast = {
  'alps-1': { behind: true, over: -4, sharp: 0.36, travels: 400 }, 'alps-2': { behind: true, over: -3, sharp: 0.36, travels: 400 }, 'hills-1': { ...back, over: -2, sharp: 0.34 }, 'hills-2': { ...back, over: -1, sharp: 0.42 }, lea: { ...back, sharp: 0.46 }, 'dunes-1': { ...back, over: -2, sharp: 0.32 }, 'dunes-2': { ...back, over: -1, sharp: 0.38 }, sand: { ...back, sharp: 0.42 }, way: { ...back, over: 1, sharp: 0.6 },
  ledge: { behind: true, over: 3, sharp: 0.44 }, slip: { behind: true, over: 4 }, cloud: { over: 1, lit: true, sharp: 1.1 }, shade: { over: 3 }, sun: { is: 'day-4/sun', over: -300, lit: true, sharp: 0.8 }, moon: { is: 'day-4/moon', over: -300, lit: true, sharp: 0.8 },
  walker: { is: { looks: 'woman.back:blue/linen,veil', walks: 'woman.walk+staff:blue/linen,veil', stands: 'woman.stand:blue/linen,veil', totters: 'woman.raise:blue/linen,veil', sleeps: 'woman.sleep:blue/linen,veil', shields: 'woman.guard:blue/linen,veil', glad: 'woman.raise:blue/linen,veil' }, over: 6, shadow: 28, sharp: 1.2 },
  'tent-1': { is: 'tentsmall', behind: true, over: 1 }, 'tent-2': { like: 'tent-1', behind: true, over: 1 }, fire: { is: 'campfire', over: 5, lit: true }, donkey: { is: 'a-donkeyload', behind: true, over: 2, limbs: false }, 'asleep-1': { is: 'man4.sleep', over: 4, limbs: false }, 'asleep-2': { is: 'child2.sleep', over: 4, limbs: false },
  'wolf-1': { is: 'good-shepherd/wolf-1', over: 3, lit: 'eye' }, 'wolf-2': { like: 'wolf-1', limbs: true, over: 3, lit: 'eye' }, ring: { is: 'jesus-birth/glow', over: 7, lit: true, sharp: 0.5 }, home: { behind: true, over: 1, lit: 'light beam', sharp: 0.9 },
  ...each(['bird-1', 'bird-2', 'bird-3'], (i) => (i ? { like: 'bird-1', limbs: true, over: 2 } : { is: 'day-5/bird-1', over: 2 })),
};

export const first = {
  'alps-1': { z: 3.6, size: 1.5 }, 'alps-2': { z: 3, size: 1.1 }, 'hills-1': { z: 2.2 }, 'hills-2': { z: 1 }, lea: { z: 0.3 }, 'dunes-1': { z: 2.1, show: 0 }, 'dunes-2': { z: 0.95, show: 0 }, sand: { z: 0.3, show: 0 }, way: { z: 0.13 },
  ledge: { y: -54, z: 0.14 }, slip: { y: -56, z: 0.13 }, cloud: { dx: 110, y: -330, z: 1.6, size: 0.2, show: 0 }, shade: { dx: -14, y: 3, z: 0.11, show: 0 }, sun: { dx: 130, y: -560, z: 1, size: 1.3, show: 0 }, moon: { dx: 130, y: -470, z: 1, size: 1.1, show: 0 }, walker: { dx: -18, z: 0.11, pose: 'looks' },
  'tent-1': { z: 0.56, size: 1.3 }, 'tent-2': { z: 0.62, size: 1.2 }, fire: { z: 0.22, size: 0.7 }, donkey: { z: 0.5, size: 0.9, face: -1 }, 'asleep-1': { z: 0.46, size: 0.96 }, 'asleep-2': { z: 0.36, size: 0.84, face: -1 }, 'wolf-1': { z: 0.3, face: -1, size: 0.9 }, 'wolf-2': { z: 0.36, size: 0.8 }, ...each([...FUR.split(' '), ...EYES.split(' ')], () => ({ show: 0 })), ring: { dx: -14, y: -76, z: 0.1, show: 0, size: 0.6 },
  home: { z: 0.34 }, 'home/light': { show: 0 }, 'home/beam': { show: 0 }, 'bird-1': { dx: -230, y: -330, z: 0.9, size: 0.34 }, 'bird-2': { dx: -290, y: -360, z: 0.9, size: 0.28 }, 'bird-3': { dx: -270, y: -300, z: 0.9, size: 0.26 },
  world: { far: 0, bare: 1, up: 110, zoom: 1.1 }, sky: { is: 'dawn' },
};

/** She goes in at the door, or comes out of it, and it is shut after her unless it `stays` open. */
const through = (at, goes, stays) => [['home/door', at - 0.5, 0.5, { wide: 0.16 }], ['home/light home/beam', at - 0.4, 0.5, { show: 1 }], ['walker', at, 0, { pose: goes === 'in' ? 'looks' : 'stands', up: 1 }], ['walker', at, 0.9, goes === 'in' ? { dx: 2, z: 0.33 } : { dx: 6, z: 0.14 }], ['walker', goes === 'in' ? at + 0.7 : at, 0.35, { show: goes === 'in' ? 0 : 1 }], ...(stays ? [] : [['home/door', at + 1.3, 0.4, { wide: 1 }], ['home/beam', at + 1.3, 0.4, { show: 0 }]])];

export const beats = [
  // «I lift up my eyes to the mountains: where will my help come from?»
  { verse: '19.121.1', lasts: 11, cues: [
    ['alps-1 alps-2', 0, 0.6, { up: 1 }], [`${GREEN} way`, 0.1, 0.5, { up: 1 }], ['walker', 0.4, 0.4, { up: 1 }, 'pop'], ['sky', 2, 6, 'sunrise'], ['walker/head', 3.4, 1, { turn: -5 }], ['walker/head', 5.6, 1.2, { turn: 5 }], ['walker/head', 7, 0.8, { turn: 0 }], ['walker', 7.9, 0, { pose: 'walks' }], ['world', 8, 3, { zoom: 1.14 }],
  ] },
  // «My help comes from the Lord, who made heaven and earth.»
  { verse: '19.121.2', lasts: 9.4, cues: [
    ['cloud', 0, 0, { up: 1 }], ['cloud', 0.3, 1.6, { show: 1 }], ['cloud', 0.4, 4.6, { size: 0.5, dx: 74, y: -330, z: 0.7 }], ['sky', 1, 4, 'day'], ['air', 1, 2, { birds: 0.5 }], ['bird-1 bird-2 bird-3', 3.4, 0, { up: 1 }], ['bird-1 bird-2 bird-3', 3.4, 4.6, { dx: 300 }, 'even', 0.25], ['cloud', 5, 2.8, { size: 0.54, dx: 62, y: -250, z: 0.1 }], ['ledge slip', 2, 0, { up: 1 }],
  ] },
  // «He will not let your foot slip; he who keeps you does not slumber.»
  { verse: '19.121.3', lasts: 9, cues: [
    ['way lea', 0.6, 1, { show: 0 }], ['air', 0, 1, { birds: 0 }], ['slip', 3.5, 0.3, { turn: 14, y: -46 }], ['slip', 3.8, 1.5, { y: 330, turn: 150, dx: 34 }, 'fall'], ['walker', 3.5, 0, { pose: 'totters' }], ['walker', 3.5, 0.35, { turn: 13 }], ['cloud', 0.2, 1.4, { y: -290 }], ['cloud', 3.5, 0.5, { dx: 58, y: -170, size: 0.5 }, 'out'], ['ring', 3.7, 0, { up: 1, y: -130 }], ['ring', 3.8, 0.5, { show: 0.8 }], ['walker', 4.1, 0.7, { turn: 0 }], ['ring', 5, 0.9, { show: 0 }], ['walker', 5.4, 0, { pose: 'stands' }], ['walker', 6.1, 0, { pose: 'walks' }], ['cloud', 5.6, 1.6, { dx: 58, y: -290, size: 0.54 }], ['cloud', 7.4, 1.4, { y: -250 }], ['sky', 5, 3.6, 'dusk'], ['way lea', 7, 1.4, { show: 1 }],
  ] },
  // «See, he who keeps Israel neither slumbers nor sleeps.»
  { verse: '19.121.4', lasts: 9.4, cues: [
    ['tent-1 tent-2 fire donkey asleep-1 asleep-2', 0, 0, { up: 1 }], ['ledge slip', 2.4, 0, { up: 0 }], ['sky', 0.2, 2.2, 'night'], ['walker', 2.5, 0, { pose: 'stands' }], ['walker', 3, 0, { pose: 'sleeps' }], ['walker', 3, 0.01, { y: -2, dx: -40 }], ['world', 2, 3, { zoom: 1 }], ['ring', 0, 0, { up: 0, y: -76 }], ['cloud', 1.4, 2.4, { dx: 14, y: -268, size: 0.86, z: 0.34 }], ['fire', 4, 4, { size: 0.5 }], ['sky', 4.8, 2.4, 'starry'], ['cloud/heart', 3.4, 0.8, { size: 1.5 }], ['cloud/heart', 4.4, 1, { size: 1.15 }], ['cloud/heart', 5.8, 0.8, { size: 1.5 }], ['cloud/heart', 6.8, 1, { size: 1.15 }],
  ] },
  // «The Lord is your shade at your right hand. The sun will not strike you by day, nor the moon by night.»
  { verse: '19.121.5-6', lasts: 13.4, cues: [
    ['walker', 0, 0, { pose: 'walks', y: 0 }], ['walker', 0.1, 0.8, { dx: -18 }], ['sky', 0.1, 1.4, 'sunrise'], [DRY, 0, 0, { up: 1 }], [DRY, 0.3, 1.6, { show: 1 }], [GREEN, 2, 0, { up: 0 }], ['sun', 1, 0, { up: 1 }], ['sun', 1.4, 1.4, { show: 1 }], ['sky', 2.2, 1.6, 'thirdday'], ['world', 1, 2, { zoom: 1.14 }], ['tent-1 tent-2 fire donkey asleep-1 asleep-2', 3, 0, { up: 0 }], ['cloud', 1.6, 1.8, { dx: 34, y: -262, size: 0.86, z: 0.3 }], ['cloud/heart', 1, 1, { size: 0.8 }], ['shade', 2, 0, { up: 1 }], ['shade', 2.4, 1.4, { show: 1 }], ['sun/rays', 3, 0.8, { size: 1.14 }], ['sun/rays', 4.4, 0.8, { size: 1 }],
    ['sun', 6.4, 2.2, { dx: 330, y: -250 }], ['sun', 7.4, 1, { show: 0 }], ['sky', 6.6, 1.6, 'evening'], ['shade', 7, 1, { show: 0 }], ['sky', 8.6, 1.6, 'starry'], ['moon', 8.6, 0, { up: 1 }], ['moon', 8.8, 2, { show: 1, y: -570 }], ['shade', 9.4, 1, { show: 0.6 }], ['shade', 12.4, 0.9, { show: 0 }], ['cloud/heart', 9, 1, { size: 1.2 }],
  ] },
  // «The Lord will keep you from all evil; he will keep your soul.»
  { verse: '19.121.7', lasts: 8.6, cues: [
    ['moon', 0.2, 1.2, { show: 0 }], ['sky', 0.3, 1.4, 'storm'], ['world', 0.3, 1.4, { night: 0.3 }], ['air', 0.4, 1.4, { dust: 1 }], ['wolf-1 wolf-2', 1, 0, { up: 1 }], [EYES, 1.6, 0.4, { show: 1 }, 'smooth', 0.4], [FUR, 2, 1, { show: 1 }], ['walker', 2.6, 0, { pose: 'shields' }], ['cloud', 2.4, 1.2, { dx: -12, y: -116, size: 1.15, z: 0.14 }], ['ring', 2.8, 0, { up: 1, size: 0.7 }], ['ring', 2.9, 1.2, { show: 0.7 }], ['world', 1, 2.4, { zoom: 1.34 }], ['world', 5.6, 2.6, { zoom: 1.14 }], ['walker', 4.2, 0, { pose: 'walks' }], [WOLVES.join(' '), 4, 0, { face: 1 }], ['wolf-2', 4, 0, { face: -1 }], [`${FUR} ${EYES}`, 4.4, 1, { show: 0 }], ['wolf-1 wolf-2', 5.6, 0, { up: 0 }],
    ['air', 5, 2, { dust: 0 }], ['world', 5, 2, { night: 0 }], ['sky', 5.2, 2.6, 'sunrise'], ['ring', 5.6, 1.6, { show: 0 }], ['cloud', 5.4, 2.2, { dx: 58, y: -262, size: 0.66, z: 0.3 }], [GREEN, 5, 0, { up: 1 }], [GREEN, 5, 0, { show: 0 }], [GREEN, 5.2, 2.2, { show: 1 }], [DRY, 6.4, 1.8, { show: 0 }], [DRY, 8.4, 0, { up: 0 }], ['home', 5, 0, { up: 1 }], ['shade', 0, 0, { up: 0 }],
  ] },
  // «The Lord will keep your going out and your coming in, from now and for ever.»
  { verse: '19.121.8', lasts: 13.4, cues: [
    ['sky', 0.4, 2, 'dusk'], ['cloud', 2, 2.4, { dx: 6, y: -300, size: 0.84, z: 0.5 }], ['world', 2, 3, { zoom: 1.06 }], ['world', 12, 4, { zoom: 1.2 }], ...through(3.8, 'in'), ['sky', 4.6, 1.2, 'night'], ['cloud/heart', 5, 1, { size: 1.5 }],
    ['sky', 6.6, 0.9, 'dawn'], ...through(7.3, 'out'), ['home/light', 8.6, 0.4, { show: 0 }], ['sky', 7.9, 0.9, 'day'], ['walker', 8.3, 0, { pose: 'walks', face: 1 }], ['walker', 8.3, 1.3, { dx: 260 }, 'even'], ['cloud', 8.2, 1.4, { dx: 120 }], ['sky', 9.5, 0.9, 'dusk'], ['walker', 9.8, 0, { face: -1 }], ['walker', 9.8, 1.2, { dx: 20 }, 'even'], ['cloud', 9.8, 1.4, { dx: 6 }], ...through(11.2, 'in', true), ['sky', 11.8, 1.2, 'starry'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of, during }) {
  const { far, fast } = journey(LEGS, during);
  rolls(of, LANDS, far);
  for (const [name, at] of Object.entries(STANDS)) of(name).dx += at - far;
  // The mountains come nearer, and hardly move.
  for (const [i, name] of ['alps-1', 'alps-2'].entries()) { of(name).dx -= far * (0.05 + i * 0.03); of(name).size *= 1 + far / 16000; }
  const goes = Math.min(1, fast / 90);
  // The ledge goes up and down again.
  if (beat === HELP || beat === FOOT || beat === WAKES) of('walker').y -= 54 * Math.min(Math.max((630 - Math.abs(far - 1538)) / 210, 0), 1);
  if (goes > 0.02) { of('walker').y -= 5 * goes * Math.abs(Math.sin(far / 17)); of('walker').turn += 1.4 * goes * Math.sin(far / 17); }
  // It is awake all the time.
  of('cloud').y += 5 * swing(time, 0.9); of('cloud').dx += 4 * swing(time, 0.5); of('cloud/glow').size = 1 + 0.06 * swing(time, 1.6); of('cloud/heart').size *= 1 + 0.06 * swing(time, 2.1);
  of('sun/rays').turn = time * 3; of('fire').size *= 1 + 0.05 * swing(time, 8); of('fire').tall = 1 + 0.05 * swing(time, 6.1);
  ['bird-1', 'bird-2', 'bird-3'].forEach((name, i) => { const flap = 24 * swing(time, 7, i); of(`${name}/wing-f`).turn = flap; of(`${name}/wing-b`).turn = flap * 0.8; of(name).y += 6 * swing(time, 1.4, i); });
  if (beat === WAKES) ['asleep-1', 'asleep-2'].forEach((name, i) => { of(name).tall = 1 + 0.025 * swing(time, 1.5, i); });
  if (beat === EVIL) WOLVES.forEach((name, i) => { of(`${name}/leg-f`).turn += 14 * swing(time, 5, i); of(`${name}/leg-b`).turn -= 14 * swing(time, 5, i); of(`${name}/head`).turn += 4 * swing(time, 1.7, i); });
}
