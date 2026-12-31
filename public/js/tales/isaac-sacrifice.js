// Abraham and Isaac, Genesis 22,1–18, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is what the boy asks. Here is the fire, and here is the wood. The lamb is only an
// outline, and his father has no answer to give him. Then it is filled.

import { goes, puff, sound, thump, VOICE } from '../walk-kit.js';

const [ROAD, ASKS, ALTAR, RAM] = [0, 1, 2, 3];
const MANY = ['many-1', 'many-2', 'many-3'];

export const cast = {
  ...VOICE, 'far-1': { is: 'joseph-sold/hills', behind: true, sharp: 0.6, travels: 200 }, peak: { behind: true, sharp: 0.7, travels: 60 }, 'tree-1': { is: 'olivetree', behind: true, over: 1 }, 'rock-1': { is: 'rock', behind: true, over: 1 }, donkey: { is: 'donkey', over: 4, shadow: 40 }, wood: { is: 'wood', over: 5 },
  abraham: { is: { walks: 'abraham.staff+staff', stands: 'abraham.stand', carries: 'abraham.hold+flame', holds: 'abraham.heart', lays: 'abraham.bend', strikes: 'abraham.strike', stops: 'abraham.kneelsad', lifts: 'abraham.raise', embraces: 'abraham.reach', looks: 'abraham.point' }, over: 6, shadow: 30 },
  isaac: { is: { walks: 'isak.walk', carries: 'isak.carry+wood', stands: 'isak.stand', asks: 'isak.talk', runs: 'isak.childrun', lies: 'isak.sleep', lifts: 'isak.raise', embraces: 'isak.reach' }, over: 7, shadow: 26 },
  man: { is: { walks: 'servant.walk', stands: 'servant.stand' }, over: 3, shadow: 30 }, man2: { is: { walks: 'servant2.walk', stands: 'servant2.stand' }, over: 3, shadow: 30 },
  knife: { over: 7, sharp: 1.4 }, asks: { over: 9 }, pyre: { over: 5, shadow: 70 }, light: { is: 'fall/light', over: 8, sharp: 0.7 }, thicket: { behind: true, over: 5 }, ram: { is: 'ram', over: 4, shadow: 34 }, shade: { is: 'day-1/dark', over: 1, lit: true, sharp: 0.2, travels: 120 }, plume: { is: 'cain-abel/plume', over: 4, sharp: 0.7 },
  ...Object.fromEntries(MANY.map((name) => [name, { is: `abraham-covenant/${name}`, sharp: 0.6 }])),
};

export const first = {
  'far-1': { z: 1.3 }, peak: { z: 0.94, y: 300, size: 0.9 }, 'tree-1': { dx: 260, z: 0.5 }, 'rock-1': { dx: 460, z: 0.4, size: 1.2 }, donkey: { dx: -230, z: 0.26 }, wood: { dx: -236, y: -74, z: 0.259, size: 0.9 }, abraham: { dx: -140, z: 0.2, pose: 'walks' }, isaac: { dx: -60, z: 0.16, size: 0.82, pose: 'walks' }, man: { dx: -300, z: 0.24, pose: 'walks' }, man2: { dx: -360, z: 0.3, pose: 'walks' },
  asks: { dx: 34, y: -106, z: 0.18, size: 0.1 }, 'asks/fire': { show: 0, size: 0.1 }, 'asks/wood': { show: 0, size: 0.1 }, 'asks/line': { show: 0 }, 'asks/lamb': { show: 0 }, pyre: { dx: 8, z: 0.32 }, knife: { dx: -84, y: -158, z: 0.299, show: 0 }, 'pyre/wood': { show: 0, y: -60 }, 'pyre/fire': { show: 0, size: 0.1 },
  light: { dx: 40, y: -600, z: 0.34, size: 0.5, show: 0 }, thicket: { dx: 126, z: 0.42 }, ram: { dx: 128, z: 0.43, face: -1 }, shade: { z: 0.9, y: 60, show: 0 }, plume: { dx: 8, y: -120, z: 0.33, size: 0.1, show: 0 }, voice: { dx: 60, y: -250, z: 0.33, face: -1 },
  ...Object.fromEntries(MANY.map((name, i) => [name, { y: [-560, -470, -640][i], z: 1.2, size: 0.96, show: 0 }])), world: { far: 0 }, sky: { is: 'dawn' },
};

export const beats = [
  // «Take your son, your only son, whom you love.» On the third day he saw the place far off.
  { verse: '1.22.4', lasts: 10.6, cues: [
    ['far-1 tree-1 rock-1', 0, 0.4, { up: 1 }], ['donkey wood abraham isaac man man2', 0, 0, { up: 1 }], ['abraham', 0, 2, { dx: 0 }, 'even'], ['isaac', 0, 2, { dx: 74 }, 'even'], ['donkey', 0, 2, { dx: -82 }, 'even'], ['wood', 0, 2, { dx: -88 }, 'even'], ['man', 0, 2, { dx: -138 }, 'even'], ['man2', 0, 2, { dx: -190 }, 'even'],
    ['far-1', 0, 7.6, { dx: -200 }, 'even'], ['tree-1', 0, 7.6, { dx: -900 }, 'even'], ['rock-1', 1, 6.6, { dx: -760 }, 'even'], ['sky', 0.8, 1, 'day'], ['sky', 2.2, 0.9, 'dusk'], ['sky', 3.3, 0.8, 'night'], ['sky', 4.4, 0.8, 'day'], ['sky', 5.5, 0.8, 'dusk'], ['world', 3.2, 0.7, { night: 0.3 }], ['world', 4.4, 0.7, { night: 0 }],
    // The boy runs ahead, and comes back again.
    ['isaac', 2.2, 0, { pose: 'runs' }], ['isaac', 2.2, 0.8, { dx: 128 }, 'even'], ['isaac', 3.2, 0, { face: -1 }], ['isaac', 3.2, 0.8, { dx: 60 }, 'even'], ['isaac', 4.2, 0, { face: 1, pose: 'walks' }], ['abraham', 4.8, 0, { pose: 'holds' }], ['abraham', 5.8, 0, { pose: 'walks' }],
    ['peak', 6.4, 0, { up: 1 }], ['peak', 6.4, 1.6, { y: 0 }, 'out'], ['sky', 7, 1, 'fog'], ['abraham isaac', 7.8, 0, { pose: 'stands' }], ['man man2', 7.8, 0, { pose: 'stands' }], ['abraham', 8.4, 0, { pose: 'looks' }],
  ] },
  // «Here is the fire and the wood. But where is the lamb?» And the two of them went on together.
  { verse: '1.22.7', lasts: 10.4, cues: [
    ['donkey man man2 wood', 0, 0.5, { up: 0 }], ['isaac', 0.3, 0, { pose: 'carries', dx: 6, z: 0.18, face: 1 }], ['abraham', 0.3, 0, { pose: 'carries', dx: -70, z: 0.22 }], ['isaac', 0.4, 9, { dx: 50, z: 0.3 }, 'even'], ['abraham', 0.4, 9, { dx: -36, z: 0.33 }, 'even'], ['isaac abraham', 0.4, 0, { steps: 0.4 }],
    ['asks', 1.4, 0, { up: 1 }], ['asks', 1.4, 0.35, { size: 0.86 }, 'pop'], ['asks/fire', 1.8, 0, { show: 1 }], ['asks/fire', 1.8, 0.35, { size: 1 }, 'pop'], ['asks/wood', 2.6, 0, { show: 1 }], ['asks/wood', 2.6, 0.35, { size: 1 }, 'pop'], ['asks/line', 3.6, 0.6, { show: 1 }], ['isaac abraham', 4, 0, { steps: 0 }], ['isaac', 4, 0, { pose: 'asks', face: -1 }], ['asks/line', 4.4, 0.4, { show: 0.2 }], ['asks/line', 4.8, 0.4, { show: 1 }],
    ['abraham', 5, 0, { pose: 'holds' }], ['abraham', 6.4, 0, { pose: 'looks' }], ['asks', 7.4, 0.3, { size: 0.1, up: 0 }], ['isaac', 7.6, 0, { pose: 'carries', face: 1 }], ['abraham', 7.8, 0, { pose: 'carries' }], ['isaac abraham', 7.8, 0, { steps: 0.4 }], ['sky', 6, 3, 'storm'],
  ] },
  // He stretched out his hand and took the knife. Then the angel of the Lord called to him from heaven.
  { verse: '1.22.11', lasts: 11.6, cues: [
    ['isaac abraham', 0, 0, { steps: 0 }], ['pyre', 0.2, 0.5, { up: 1 }], ['abraham', 0.2, 0, { pose: 'lays', dx: -66, z: 0.3 }], ['isaac', 0.2, 0, { pose: 'stands', dx: 84, z: 0.28, face: -1 }], ['pyre/wood', 1, 0, { show: 1 }], ['pyre/wood', 1, 0.4, { y: 0 }, 'fall'], ...thump(1.4, 2), ['abraham', 1.8, 0, { pose: 'holds' }], ['isaac', 2.2, 0, { pose: 'embraces' }], ['isaac', 2.2, 0.7, { dx: -8 }, 'even'], ['abraham', 2.4, 0, { pose: 'embraces' }],
    ['sky', 3.6, 1.6, 'red'], ['world', 3.6, 1.4, { night: 0.5 }], ['shade', 3.6, 0, { up: 1 }], ['isaac', 4, 0, { pose: 'lies', z: 0.31, dx: 6, y: -92, size: 0.74, face: 1 }], ['abraham', 4, 0, { pose: 'stands', dx: -74 }], ['abraham', 5.2, 0, { pose: 'strikes' }], ['knife', 5.2, 0, { up: 1, show: 1 }], ['knife', 6.9, 0, { show: 0 }], ['world', 4.6, 0, { at: 'pyre', up: 130 }], ['world', 4.7, 1.8, { zoom: 1.3 }],
    // «Abraham! Abraham!»
    ['light', 6.4, 0, { up: 1 }], ['light', 6.4, 0.45, { show: 1, y: -330, size: 1 }, 'out'], ...sound(6.5, { dx: 40, y: -260, z: 0.33 }), ...sound(7.6, { dx: 40, y: -260, z: 0.33 }), ['sky', 6.7, 1.4, 'morning'], ['world', 6.6, 1, { night: 0 }], ['abraham', 6.9, 0, { pose: 'stops' }], ['isaac', 8.4, 0, { pose: 'stands', y: 0, dx: 70, z: 0.28, size: 0.82, face: -1 }], ['world', 8, 1.6, { zoom: 1 }], ['abraham', 9.2, 0, { pose: 'embraces', face: 1 }], ['isaac', 9.2, 0, { pose: 'embraces' }], ['isaac', 9.2, 0.6, { dx: -6 }], ['light', 9.6, 1, { size: 0.5, show: 0.8 }],
  ] },
  // There was a ram, caught in a thicket by its horns. «On the mountain the Lord provides.»
  { verse: '1.22.13', lasts: 10, cues: [
    ['thicket ram', 0.1, 0.4, { up: 1 }], ['thicket', 0.8, 1.2, { sways: 9 }], ['ram', 0.8, 1.2, { sways: 7 }], ['isaac', 1.4, 0, { pose: 'asks', face: 1 }], ['isaac', 1.4, 0.5, { dx: 40 }], ['abraham', 1.8, 0, { pose: 'looks' }],
    ['asks', 2.2, 0, { up: 1, dx: 52 }], ['asks', 2.2, 0.35, { size: 0.86 }, 'pop'], ['asks/lamb', 3, 0, { show: 1, size: 0.2 }], ['asks/lamb', 3, 0.5, { size: 1 }, 'pop'], ['isaac', 3.2, 0, { pose: 'lifts', jumps: 4 }], ['isaac', 4.6, 0, { jumps: 0 }], ['asks', 5, 0.3, { size: 0.1, up: 0 }],
    ['thicket ram', 5, 0.6, { show: 0 }], ['pyre/fire', 5.4, 0, { show: 1 }], ['pyre/fire', 5.4, 0.5, { size: 1 }, 'pop'], ['plume', 5.8, 0, { up: 1, show: 0.9 }], ['plume', 5.8, 1.8, { size: 1.1 }, 'out'], ['isaac', 5.4, 0.6, { dx: -4 }], ['isaac', 5.4, 0, { pose: 'embraces', face: -1 }], ['abraham', 5.4, 0, { pose: 'embraces' }],
    // So many shall your children be.
    ['sky', 6.4, 1.8, 'deep'], ['light', 6.4, 1.4, { show: 0 }], [MANY.join(' '), 6.8, 0, { up: 1 }], [MANY.join(' '), 6.8, 1.2, { show: 1 }, 'smooth', 0.4],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('light').size *= 1 + 0.05 * swing(time, 2.4);
  of('light/rays').turn = time * 12;
  if (beat === ROAD && since < 7.8) { of('donkey').y -= 3 * Math.abs(swing(time, 6)); of('wood').y -= 3 * Math.abs(swing(time, 6)); }
  if (beat === ASKS) of('asks').y += 3 * swing(time, 1.8);
  if (beat === ALTAR && since > 5.2 && since < 6.5) of('abraham').turn = 1.4 * swing(time, 21);
  of('pyre/fire').wide = 1 + 0.08 * swing(time, 9);
  of('plume').wide = 1 + 0.1 * swing(time, 1.4);
  MANY.forEach((name, i) => { of(name).show *= 0.84 + 0.16 * swing(time, 1.6 + i * 0.3, i); });
  if (beat === RAM && since < 2) of('ram').face = -1;
}
