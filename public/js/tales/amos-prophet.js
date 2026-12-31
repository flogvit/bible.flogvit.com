// The prophet Amos, as it is told at his stop on the walk (docs/claude/vandring.md).
// A herdsman holds a plumb line against what they have built. Then what should have run all along breaks loose.

import { thump } from '../walk-kit.js';

const [LINE, STREAM] = [0, 1];
const RICH = { 'rich-1': 'rich', 'rich-2': 'woman4' };
const POOR = { 'poor-1': 'beggar', 'poor-2': 'widow', 'poor-3': 'beggar2' };

export const cast = {
  leaning: { over: 2, sharp: 1.1 }, couch: { over: 3, shadow: 90 }, board: { is: 'queen-sheba/board', over: 8, shadow: 110 }, ...Object.fromEntries(Object.entries(RICH).map(([name, look]) => [name, { is: { feasts: `${look}.sit+cup`, flees: `${look}.run` }, over: 5, shadow: 30 }])), ...Object.fromEntries(Object.entries(POOR).map(([name, look]) => [name, { is: { begs: `${look}.sitsad`, drinks: `${look}.kneelgive`, stands: `${look}.raise` }, over: 6, shadow: 28 }])),
  amos: { is: { walks: 'amos.staff+staff', stands: 'amos.stand', holds: 'amos.point', cries: 'amos.raise' }, over: 7, shadow: 34 }, 'sheep-1': { is: 'a-sheep', over: 6, shadow: 30 }, torrent: { over: 9, sharp: 0.8 },
};

export const first = {
  leaning: { dx: 44, z: 0.62, size: 1.05 }, 'leaning/line': { show: 0, size: 0.1 }, 'leaning/bob': { show: 0 }, couch: { dx: 92, z: 0.44, face: -1 }, board: { dx: 74, z: 0.3, size: 0.6 }, 'rich-1': { dx: 60, z: 0.43 }, 'rich-2': { dx: 118, z: 0.42, face: -1 }, 'poor-1': { dx: -132, z: 0.2 }, 'poor-2': { dx: -76, z: 0.16 }, 'poor-3': { dx: -104, z: 0.34 },
  amos: { dx: -240, z: 0.26, pose: 'walks' }, 'sheep-1': { dx: -300, z: 0.2, size: 0.8 }, torrent: { z: 0.62, y: 300 }, world: { far: 0 }, sky: { is: 'noon' },
};

export const beats = [
  // «I am no prophet. I am a herdsman.» He was shown a wall, and a plumb line. «What do you see, Amos?»
  { verse: '30.7.8', lasts: 11, cues: [
    ['leaning couch', 0, 0.4, { up: 1 }], ['rich-1 rich-2 board', 0.1, 0.4, { up: 1 }], ['poor-1 poor-2 poor-3', 0.3, 0.4, { up: 1 }], ['amos sheep-1', 0.6, 0, { up: 1 }], ['amos', 0.6, 2.2, { dx: -36, z: 0.36 }, 'even'], ['sheep-1', 0.6, 2.2, { dx: -30, z: 0.2 }, 'even'], ['amos', 2.8, 0, { pose: 'stands' }], ['amos', 4, 0, { pose: 'holds' }], ['leaning/line leaning/bob', 4.2, 0.2, { show: 1 }], ['leaning/line', 4.2, 0.7, { size: 1 }, 'fall'], ['leaning/bob', 4.3, 0, { turn: 16 }], ['leaning/bob', 4.4, 2.6, { turn: 0 }, 'ring'], ['world', 5, 0, { at: 'leaning', up: 120 }], ['world', 5.2, 1.6, { zoom: 1.24 }], ['leaning/wall', 7, 0.2, { turn: 2 }], ['leaning/wall', 7.2, 0.4, { turn: 0 }], ...thump(7.1, 2), ['world', 8.4, 1, { zoom: 1 }], ['amos', 9.6, 0, { pose: 'stands' }],
  ] },
  // «Let justice roll on like water, and righteousness like a stream that never runs dry!»
  { verse: '30.5.24', lasts: 11.4, cues: [
    ['amos', 0.4, 0, { pose: 'cries', face: 1 }], ...thump(0.6, 3), ['world', 1.4, 0.5, { shake: 6 }], ['torrent', 1.6, 0, { up: 1 }], ['torrent', 1.6, 1.8, { y: 4 }, 'out'], ['rich-1 rich-2', 2.2, 0, { pose: 'flees', face: 1 }], ['rich-1 rich-2', 2.2, 1.4, { dx: 330 }, 'even'], ['rich-1 rich-2', 3.6, 0, { up: 0 }], ['leaning/wall leaning/line leaning/bob', 2.8, 0.9, { turn: 74, y: 40 }, 'fall'], ['couch board', 2.8, 1.6, { dx: 420, y: 30, turn: 14 }], ['couch board', 4.4, 0, { up: 0 }], ['leaning', 3.8, 1.2, { y: 160 }], ['leaning', 5, 0, { up: 0 }], ['world', 4, 0.8, { shake: 0 }], ['sky', 3.6, 1.8, 'sunrise'],
    ['poor-1', 5, 0, { pose: 'drinks', face: 1 }], ['poor-1', 5, 0.8, { dx: -96, z: 0.3 }], ['poor-2', 5.4, 0, { pose: 'drinks', face: 1 }], ['poor-2', 5.4, 0.8, { dx: 26, z: 0.28 }], ['poor-3', 5.8, 0, { pose: 'drinks', face: -1 }], ['poor-3', 5.8, 0.8, { dx: 98, z: 0.3 }], ['amos', 5.4, 0, { pose: 'stands' }], ['amos', 5.4, 0.8, { dx: -40, z: 0.16 }], ['sheep-1', 6, 0.6, { dx: 64, z: 0.18 }], ['poor-2', 8.4, 0, { pose: 'stands' }], ['poor-1', 9, 0, { pose: 'stands' }], ['poor-3', 9.5, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === LINE) { of('rich-1').turn = 1.6 * swing(time, 2.4); of('rich-2').turn = 1.6 * swing(time, 2.4, 1.6); }
  if (beat === STREAM) { of('torrent/crest').x = ((time * 90) % 290) - 145; of('torrent/back').x = ((time * 60) % 280) - 140; of('torrent').y += 4 * swing(time, 4); }
}
