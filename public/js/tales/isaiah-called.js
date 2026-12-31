// Isaiah is called, Isaiah 6, as it is told at its stop on the walk (docs/claude/vandring.md).
// He sees the hem of a robe, and it fills the temple. Who wears it is not drawn: there is only light.

import { VOICE, sound, thump } from '../walk-kit.js';

const COAL = 3;
const SERAPHS = ['seraph-1', 'seraph-2', 'seraph-3', 'seraph-4'];
const PLACES = [[-104, -250, 0.5], [104, -250, 0.5], [-70, -390, 0.8], [76, -390, 0.8]];

export const cast = {
  ...VOICE, nave: { behind: true, over: -10, sharp: 0.7, travels: 40 }, hem: { lit: true, over: -4, sharp: 0.7 }, ...Object.fromEntries(SERAPHS.map((name, i) => [name, { ...(i && { like: 'seraph-1', limbs: true }), over: 9, lit: true }])), 'altar-c': { over: 4, shadow: 50 }, 'smoke-1': { over: 12, sharp: 0.6 }, 'smoke-2': { like: 'smoke-1', over: 12, sharp: 0.6 }, 'smoke-3': { like: 'smoke-1', over: 12, sharp: 0.6 },
  isaiah: { is: { walks: 'jesaja.walk', stands: 'jesaja.back', shields: 'jesaja.weep', falls: 'jesaja.bow', kneels: 'jesaja.kneelsad', lifts: 'jesaja.kneel', here: 'jesaja.raise', goes: 'jesaja.staff+staff' }, over: 6, shadow: 34 }, coal: { over: 14, lit: true, sharp: 1.6 },
};

export const first = {
  nave: { z: 1 }, hem: { z: 0.9, y: -640, show: 0 }, ...Object.fromEntries(SERAPHS.map((name, i) => [name, { dx: PLACES[i][0] * 2.6, y: PLACES[i][1] - 200, z: PLACES[i][2], size: 0.9, show: 0 }])), 'altar-c': { dx: 112, z: 0.42 }, 'smoke-1': { dx: -110, y: 0, z: 0.3, size: 0.2, show: 0 }, 'smoke-2': { dx: 120, y: 0, z: 0.36, size: 0.2, show: 0 }, 'smoke-3': { dx: 0, y: -160, z: 0.5, size: 0.2, show: 0 },
  isaiah: { dx: -230, z: 0.24, pose: 'walks' }, coal: { dx: 108, y: -70, z: 0.4, size: 0.9, show: 0 }, world: { far: 0 }, sky: { is: 'evening' },
};

export const beats = [
  // In the year King Uzziah died I saw the Lord on a high throne, and the hem of his robe filled the temple.
  { verse: '23.6.1', lasts: 11, cues: [
    ['nave altar-c', 0, 0.4, { up: 1 }], ['world', 0, 0, { night: 0.5 }], ['isaiah', 0.3, 0, { up: 1 }], ['isaiah', 0.3, 1.8, { dx: -30 }, 'even'], ['isaiah', 2.1, 0, { pose: 'stands' }], ['hem', 2.8, 0, { up: 1 }], ['hem', 2.8, 1, { show: 1 }], ['hem', 2.8, 4.6, { y: 0 }, 'out'], ['world', 3, 3.6, { night: 0.12 }], ['hem', 7.2, 3, { z: 0.72, wide: 1.2 }], ['isaiah', 7.4, 0, { pose: 'shields' }], ['isaiah', 7.4, 1.4, { dx: -44, z: 0.14 }],
  ] },
  // Seraphs stood above him. «Holy, holy, holy is the Lord of hosts! All the earth is full of his glory.»
  { verse: '23.6.3', lasts: 11, cues: [
    ...SERAPHS.flatMap((name, i) => [[name, 0.2 + i * 0.4, 0, { up: 1 }], [name, 0.2 + i * 0.4, 0.5, { show: 1 }], [name, 0.2 + i * 0.4, 1.6, { dx: PLACES[i][0], y: PLACES[i][1] }, 'out']]),
    ...[3.4, 5.4, 7.4].flatMap((at, i) => [...sound(at, { dx: [-60, 60, 0][i], y: [-280, -280, -340][i], z: 0.5, face: i === 1 ? -1 : 1 }), ...thump(at, 4 + i * 1.5), [SERAPHS[i % 2], at, 0.2, { size: 1.05 }], [SERAPHS[i % 2], at + 0.2, 0.6, { size: 0.9 }]]),
    ['smoke-1', 4.4, 0, { up: 1, show: 0.9 }], ['smoke-1', 4.4, 5, { size: 1.5, y: -40 }, 'out'], ['smoke-2', 5.4, 0, { up: 1, show: 0.9 }], ['smoke-2', 5.4, 5, { size: 1.5, y: -30 }, 'out'], ['smoke-3', 6.4, 0, { up: 1, show: 0.8 }], ['smoke-3', 6.4, 4.4, { size: 1.8 }, 'out'], ['isaiah', 5.4, 0, { pose: 'falls' }],
  ] },
  // «Woe to me! I am a man of unclean lips. And my eyes have seen the King.»
  { verse: '23.6.5', lasts: 6.6, cues: [
    ['isaiah', 0.6, 0, { pose: 'kneels' }], ['world', 0, 1.6, { night: 0.4 }], ['world', 0, 0, { at: 'isaiah', up: 70 }], ['world', 0.4, 2.4, { zoom: 1.3 }], ['smoke-1 smoke-2', 1, 4, { dx: 0 }],
  ] },
  // One of the seraphs flew to me with a glowing coal. «Your guilt is taken away.»
  { verse: '23.6.7', lasts: 11, cues: [
    ['world', 0, 1.2, { zoom: 1 }], ['seraph-2', 0.4, 1.2, { dx: 116, y: -96, z: 0.4 }], ['coal', 1.6, 0, { up: 1, show: 1 }], ['coal', 1.8, 0.6, { y: -110 }], ['seraph-2', 2.6, 1.8, { dx: 44, y: -84, z: 0.2, size: 0.8 }], ['coal', 2.6, 1.8, { dx: 4, y: -82, z: 0.12 }], ...thump(4.5, 3), ['coal/glow', 4.5, 0.4, { size: 2.6 }, 'pop'], ['coal/glow', 5, 1, { size: 1 }], ['smoke-1 smoke-2 smoke-3', 4.8, 2.4, { show: 0 }], ['world', 4.6, 2, { night: 0 }], ['coal', 5.8, 0.6, { show: 0 }], ['isaiah', 6.2, 0, { pose: 'lifts' }], ['seraph-2', 6.6, 1.6, { dx: PLACES[1][0], y: PLACES[1][1], z: 0.5, size: 0.9 }],
  ] },
  // «Whom shall I send?» And I said: «Here I am, send me!»
  { verse: '23.6.8', lasts: 10, cues: [
    ...sound(0.6, { dx: 0, y: -300, z: 0.6, face: 1 }), ['hem/glow', 0.6, 0.6, { size: 1.2 }], ['hem/glow', 1.2, 1, { size: 1 }], ['isaiah', 3, 0, { pose: 'here' }], ['isaiah', 3, 0.4, { dx: 0, z: 0.18 }], ['isaiah', 3, 0, { jumps: 6 }], ['isaiah', 4.4, 0, { jumps: 0 }], ['nave altar-c', 5.4, 1, { show: 0 }], [`hem ${SERAPHS.join(' ')}`, 5.4, 1.6, { show: 0, y: -520 }], ['sky', 5, 1.4, 'sunrise'], ['isaiah', 6.6, 0, { pose: 'goes' }], ['isaiah', 6.6, 3.2, { dx: 40, z: 1 }, 'even'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  SERAPHS.forEach((name, i) => { const it = of(name); it.y += 7 * swing(time, 2.2, i * 1.4); of(`${name}/fly`).size = 1 + 0.1 * swing(time, 7, i); of(`${name}/face`).turn = 2 * swing(time, 2, i); of(`${name}/body`).wide = 1 + 0.12 * swing(time, 8, i); });
  of('hem/cloth').wide = 1 + 0.02 * swing(time, 1.3);
  if (beat === COAL) of('coal/ember').size = 1 + 0.08 * swing(time, 9);
}
