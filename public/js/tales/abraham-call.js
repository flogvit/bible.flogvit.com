// Abram is called, Genesis 12,1–8, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a light that goes before him. It says what he is to leave, and it says nothing of
// where he is going. He takes all he has, and follows it until it stops.

import { DUST, goes, puff, thump } from '../walk-kit.js';

const [CALL, PACKS, ROAD, OAK] = [0, 1, 2, 3];
const TRAIN = ['camel-1', 'sara', 'lot', 'sheep-1', 'sheep-2', 'donkey'];
const STONES = ['stone-1', 'stone-2', 'stone-3', 'stone-4', 'stone-5', 'stone-6'];

export const cast = {
  'dust-1': DUST['dust-1'], ur: { over: 1 }, call: { over: 9 }, light: { is: 'fall/light', over: 8, sharp: 0.7 },
  abram: { is: { sits: 'abraham.sit', sees: 'abraham.sitback', stands: 'abraham.stand', looks: 'abraham.back', goes: 'abraham.staff+staff', walks: 'abraham.walk', feels: 'abraham.heart', carries: 'abraham.carry+bundle', lays: 'abraham.bend', lifts: 'abraham.raise', kneels: 'abraham.kneel' }, over: 6, shadow: 30 },
  sara: { is: { stands: 'sara.stand', walks: 'sara.walk', carries: 'sara.hold+basket' }, over: 5, shadow: 30 }, lot: { is: { walks: 'lot.walk', carries: 'lot.carry+sack', stands: 'lot.stand' }, over: 5, shadow: 30 },
  'camel-1': { is: 'camel', over: 4, shadow: 60 }, load: { over: 5 }, donkey: { is: 'donkey', over: 4, shadow: 40 }, 'sheep-1': { is: 'sheep', over: 7, shadow: 30 }, 'sheep-2': { like: 'sheep-1', over: 7 },
  neighbour: { is: { waves: 'man6.raise', stands: 'man6.stand' }, over: 3, shadow: 30 }, neighbour2: { is: { stands: 'woman6.stand', waves: 'woman6.raise' }, over: 3, shadow: 30 },
  'far-1': { is: 'joseph-sold/hills', behind: true, sharp: 0.6, travels: 200 }, 'palm-1': { is: 'palm', behind: true, over: 1 }, 'palm-2': { like: 'palm-1', behind: true, over: 1 }, 'tree-1': { is: 'olivetree', behind: true, over: 1 }, 'rock-1': { is: 'rock', behind: true, over: 1 },
  'oak-1': { behind: true, over: 2, shadow: 60 }, ...Object.fromEntries(STONES.map((name, i) => [name, { ...(i > 2 && { like: `stone-${i - 2}` }), over: 4 }])), fire: { is: 'cain-abel/altar-1', over: 3 }, plume: { is: 'cain-abel/plume', over: 3, sharp: 0.7 }, tent: { is: 'tent', behind: true, over: 2 },
};

export const first = {
  ur: { dx: 6, z: 0.62 }, 'ur/shut': { show: 0 }, call: { dx: 34, y: -132, z: 0.2, size: 0.1 }, 'call/home': { size: 0.1, show: 0 }, 'call/kin': { size: 0.1, show: 0 }, 'call/way': { size: 0.1, show: 0 }, 'call/blank': { show: 0 },
  light: { dx: 260, y: -420, z: 0.4, size: 0.4, show: 0 }, abram: { dx: -26, z: 0.24, pose: 'sits' }, sara: { dx: -110, z: 0.3 }, lot: { dx: 132, z: 0.34, face: -1 },
  'camel-1': { dx: 70, z: 0.3 }, load: { dx: 64, y: -92, z: 0.299 }, ...Object.fromEntries(['l1', 'l2', 'l3', 'l4', 'ropes'].map((name) => [`load/${name}`, { show: 0, y: -80 }])), donkey: { dx: -150, z: 0.36 }, 'sheep-1': { dx: -200, z: 0.14, size: 0.8 }, 'sheep-2': { dx: -260, z: 0.18, size: 0.8 },
  neighbour: { dx: -128, z: 0.5, size: 0.9 }, neighbour2: { dx: 158, z: 0.5, size: 0.9, face: -1 }, 'far-1': { z: 1.3 }, 'palm-1': { dx: 60, z: 0.6 }, 'palm-2': { dx: -200, z: 0.5, size: 0.8 }, 'tree-1': { dx: 260, z: 0.55 }, 'rock-1': { dx: 420, z: 0.4, size: 1.2 },
  'oak-1': { dx: 60, z: 0.62, size: 1.1 }, ...Object.fromEntries(STONES.map((name, i) => [name, { dx: -58 + [-26, 24, -1, -24, 25, 0][i], y: -[0, 0, 22, 42, 42, 62][i] - 200, z: 0.28 }])), fire: { dx: -58, y: -10, z: 0.29, size: 0.8 }, 'fire/stones': { show: 0 }, 'fire/fruit': { show: 0 }, 'fire/fire': { size: 0.1 }, plume: { dx: -56, y: -110, z: 0.285, size: 0.1, show: 0 }, tent: { dx: -190, z: 0.5, size: 1.1 },
  world: { far: 0 }, sky: { is: 'night' },
};

export const beats = [
  // «Go from your land and your kin and your father's house to the land that I will show you.»
  { verse: '1.12.1', lasts: 9.6, cues: [
    ['ur abram', 0, 0.4, { up: 1 }], ['light', 0.9, 0, { up: 1 }], ['light', 0.9, 1.6, { show: 1, dx: 88, y: -300, size: 0.5 }, 'out'], ['world', 0.9, 1.4, { night: 0.2 }], ['abram', 2, 0, { pose: 'sees' }], ['abram', 2.6, 0, { pose: 'stands' }],
    ['call', 2.8, 0, { up: 1 }], ['call', 2.8, 0.4, { size: 1.02 }, 'pop'], ['call/home', 3.2, 0.1, { show: 1 }], ['call/home', 3.2, 0.35, { size: 1 }, 'pop'], ['call/kin', 3.9, 0.1, { show: 1 }], ['call/kin', 3.9, 0.35, { size: 1 }, 'pop'], ['call/way', 4.6, 0.1, { show: 1 }], ['call/way', 4.6, 0.35, { size: 1 }, 'pop'],
    ['ur/home', 3.3, 0.2, { size: 1.05 }], ['ur/home', 3.5, 0.3, { size: 1 }], ['call/home', 5.6, 0.5, { show: 0 }], ['call/kin', 6, 0.5, { show: 0 }], ['call/way', 6.5, 0.6, { show: 0 }], ['call/blank', 6.8, 0.6, { show: 1 }], ['abram', 7.2, 0, { pose: 'feels' }], ['call', 8.6, 0.3, { size: 0.1, up: 0 }], ['light', 8.6, 0.9, { dx: 190, y: -330 }],
  ] },
  // Abram went, as the Lord had told him. He was seventy-five years old.
  { verse: '1.12.4', lasts: 9, cues: [
    ['sky', 0, 0.8, 'morning'], ['world', 0, 0.8, { night: 0 }], ['light', 0, 0.6, { dx: 128, y: -330, size: 0.36 }], ['camel-1', 0.1, 0.4, { up: 1 }, 'pop'], ['load', 0.1, 0, { up: 1 }], ['neighbour neighbour2 sara lot', 0.2, 0.4, { up: 1 }], ['lot', 0.2, 0, { pose: 'carries' }], ['abram', 0.5, 0, { pose: 'carries' }], ['abram', 0.5, 0.8, { dx: 10, z: 0.26 }, 'even'],
    ...['l1', 'l2', 'l3', 'l4'].flatMap((name, i) => [[`load/${name}`, 1.2 + i * 0.7, 0.1, { show: 1 }], [`load/${name}`, 1.2 + i * 0.7, 0.3, { y: 0 }, 'fall'], ['camel-1 load', 1.5 + i * 0.7, 0.1, { wide: 1.03, y: 3 }], ['camel-1', 1.6 + i * 0.7, 0.2, { wide: 1, y: 0 }], ['load', 1.6 + i * 0.7, 0.2, { wide: 1, y: -92 }]]), ['load', 0.1, 0, { y: -92 }], ['load/ropes', 4, 0.2, { show: 1, y: 0 }], ['abram', 4.2, 0, { pose: 'goes' }],
    ['donkey sheep-1 sheep-2', 2.2, 0.4, { up: 1 }], ['ur/shut', 4.7, 0.2, { show: 1 }], ['ur/lamp', 4.5, 0.3, { show: 0 }], ['neighbour neighbour2', 5, 0, { pose: 'waves' }], ['sara lot', 5.2, 0, { pose: 'walks', face: 1 }], ['abram', 5.4, 3.4, { dx: 330 }, 'even'], ['camel-1 load', 5.6, 3.4, { dx: 380 }, 'even'], ['sara', 5.4, 3.6, { dx: 280 }, 'even'], ['lot', 5.4, 3.6, { dx: 420 }, 'even'], ['donkey sheep-1 sheep-2', 5.8, 3.2, { dx: 200 }, 'even'], ['camel-1 donkey sheep-1 sheep-2', 5.6, 0, { jumps: 3 }],
    ['light', 5.4, 2.4, { dx: 260, y: -360 }], ['abram', 6.6, 0, { pose: 'looks' }], ['abram', 7.3, 0, { pose: 'goes' }],
  ] },
  // They set out for the land of Canaan. It was a long way.
  { verse: '1.12.5', lasts: 9.4, cues: [
    ['ur neighbour neighbour2', 0, 0.4, { up: 0 }], ['far-1 palm-1 palm-2 tree-1 rock-1', 0.1, 0.4, { up: 1 }], ['abram', 0, 0, { dx: -190, z: 0.2, pose: 'goes' }], ['camel-1', 0, 0, { dx: -290, z: 0.3 }], ['load', 0, 0, { dx: -296 }], ['sara', 0, 0, { dx: -380, z: 0.24, pose: 'walks' }], ['lot', 0, 0, { dx: -330, z: 0.16, pose: 'walks' }], ['donkey', 0, 0, { dx: -440, z: 0.32 }], ['sheep-1', 0, 0, { dx: -240, z: 0.1 }], ['sheep-2', 0, 0, { dx: -400, z: 0.12 }],
    ['light', 0, 0, { dx: -20, y: -300 }], ['light', 0, 2.4, { dx: 116, y: -290 }], ['abram', 0, 2.6, { dx: 52 }, 'even'], ['camel-1', 0, 2.6, { dx: -46 }, 'even'], ['load', 0, 2.6, { dx: -52 }, 'even'], ['sara', 0, 2.6, { dx: -128 }, 'even'], ['lot', 0, 2.6, { dx: -84 }, 'even'], ['donkey', 0, 2.6, { dx: -196 }, 'even'], ['sheep-1', 0, 2.6, { dx: 4 }, 'even'], ['sheep-2', 0, 2.6, { dx: -152 }, 'even'],
    ['far-1', 0, 9.4, { dx: -240 }, 'even'], ['palm-1', 0, 9.4, { dx: -900 }, 'even'], ['palm-2', 0, 9.4, { dx: -1300 }, 'even'], ['tree-1', 1.4, 8, { dx: -640 }, 'even'], ['rock-1', 2.6, 6.8, { dx: -620 }, 'even'],
    ['sky', 1.4, 1.2, 'noon'], ['sky', 3.2, 1.2, 'dusk'], ['sky', 4.8, 1.1, 'night'], ['sky', 6.6, 1.2, 'morning'], ['world', 4.6, 1, { night: 0.35 }], ['world', 6.6, 1, { night: 0 }], ['lot', 5.2, 0, { pose: 'carries' }], ['sara', 3.6, 0, { pose: 'carries' }],
  ] },
  // The Lord showed himself to Abram by the oak of Moreh. «To your children I will give this land.»
  { verse: '1.12.7', lasts: 10.6, cues: [
    ['palm-1 palm-2 tree-1 rock-1', 0, 0.3, { up: 0 }], ['oak-1', 0.1, 0.5, { up: 1 }, 'pop'], ['light', 0, 1.6, { dx: 62, y: -430, z: 0.6, size: 0.7 }], ['camel-1 load donkey sheep-1 sheep-2 lot', 0, 0.3, { up: 0, jumps: 0 }], ['sara', 0, 0.8, { dx: 128, z: 0.34 }], ['sara', 0.9, 0, { pose: 'stands', face: -1 }], ['abram', 0, 0.8, { dx: -6, z: 0.26 }], ['abram', 0.8, 0, { pose: 'looks' }],
    ['sky', 1.4, 1.6, 'gold'], ['light', 1.8, 1.2, { size: 1.15 }], ['far-1', 1.4, 1.6, { dx: -200 }], ['abram', 3, 0, { pose: 'lays', face: -1 }], ...STONES.flatMap((name, i) => [[name, 3.1 + i * 0.4, 0, { up: 1 }], [name, 3.1 + i * 0.4, 0.3, { y: -[0, 0, 22, 42, 42, 62][i] }, 'fall']]), ...thump(3.5, 2), ...thump(5.4, 3), ['fire', 5.8, 0, { up: 1 }], ['fire/fire', 5.8, 0.5, { size: 1 }, 'pop'], ['plume', 6.2, 0, { up: 1, show: 0.9 }], ['plume', 6.2, 1.8, { size: 1.1 }, 'out'], ['abram', 6.4, 0, { pose: 'lifts', face: 1 }],
    ['tent', 7, 0.6, { up: 1 }, 'pop'], ...puff(1, 7.1, -190, 0.48, 1.1), ['sheep-1', 7.6, 0, { up: 1, dx: 90, z: 0.14, face: -1 }], ['light', 7.6, 2.4, { size: 0.5, show: 0 }], ['abram', 8.6, 0, { pose: 'kneels', face: -1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('light').size *= 1 + 0.05 * swing(time, 2.4);
  of('light/rays').turn = time * 12;
  of('oak-1/crown').turn += 0.8 * swing(time, 1.1);
  of('fire/fire').wide = 1 + 0.08 * swing(time, 9);
  of('plume').wide = 1 + 0.1 * swing(time, 1.4);
  const walks = (beat === PACKS && since > 5.6) || beat === ROAD;
  if (walks) { of('load').y += 3 * Math.abs(swing(time, 7)); of('load').turn = 2.4 * swing(time, 3.5); of('camel-1').turn = 1.4 * swing(time, 3.5); }
  if (beat === CALL) of('call').y += 3 * swing(time, 1.8);
  if (beat === OAK || beat === ROAD) of('light').y += 6 * swing(time, 1.6);
}
