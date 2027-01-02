// The crown of thorns, Mark 15 and John 19, as it is told at its stop on the walk through Holy Week (docs/claude/vandring.md).
// What goes through it is the shadow on the wall. They play that he is a king, and the shadow does not play.

import { acts, comes, limbs, swing } from '../walk-kit.js';

export const beside = { story: 'soldatenes-haning-av-jesus', verse: '40.27.29 41.15.17 43.19.2', sky: 'morning', land: 'pavement' };
export const clears = true;

const [CROWNED, HAIL, MAN] = [0, 1, 2];
const THEY = { 'guard-1': ['roman', -92, 0.3, 1], 'guard-2': ['roman2', 96, 0.3, -1], 'guard-3': ['soldier', -138, 0.44, 1], 'guard-4': ['soldier3', 138, 0.44, -1] };
const NAMES = Object.keys(THEY);

export const cast = {
  chamber: { is: 'council/chamber', behind: true, over: 0, lit: 'fire', sharp: 0.5 }, front: { is: 'pilate/front', behind: true, over: 0, sharp: 0.5 }, veil: { is: 'pilate/veil', behind: true, over: 2 }, stage: { is: 'pilate/stage', behind: true, over: 4, sharp: 0.6 }, crowd: { is: 'pilate/crowd', over: 15, sharp: 0.8 },
  lamp: { is: 'resurrection/lamp', over: 3, lit: true }, shade: { behind: true, over: 2, lit: 'crown light', sharp: 0.8 }, bowed: { behind: true, over: 2, sharp: 0.6 }, wreath: { over: 13, lit: true, sharp: 1.4 }, worn: { over: 12, lit: true, sharp: 1.6 }, reed: { over: 11, lit: true },
  jesus: { is: { stands: 'jesus.fold', robed: 'jesus.fold:linen/purple' }, over: 8, lit: true, sharp: 1.4 }, pilate: acts('pontius-pilatus', 'stands points', { over: 7 }),
  ...Object.fromEntries(NAMES.map((name) => [name, acts(THEY[name][0], `walks stands twists=tend lays=reach${name === 'guard-2' ? '+robe' : ''} gives kneels cheers bows points`, { over: 6 })])),
};

export const first = {
  chamber: { z: 0.9, size: 1.16 }, front: { z: 0.9, size: 1.1 }, veil: { dx: 0, z: 0.88, size: 1.1 }, 'veil/l': { wide: 0.24 }, 'veil/r': { wide: 0.24 }, stage: { z: 0.62 }, crowd: { dx: 0, y: 60, z: 0.1, size: 0.92 }, 'crowd/arms-1': { show: 0 }, 'crowd/arms-2': { show: 0 }, lamp: { dx: 4, z: 0.08, size: 1.1, show: 0 }, shade: { dx: 8, y: -40, z: 0.84, size: 1.5, show: 0 }, 'shade/crown': { show: 0 }, 'shade/light': { show: 0 }, bowed: { dx: 8, y: -40, z: 0.85, size: 1.3, show: 0 }, 'bowed/near': { show: 0 }, 'bowed/more': { show: 0 },
  wreath: { dx: -60, y: -74, z: 0.2, show: 0 }, ...Object.fromEntries(['wreath/t1', 'wreath/t2', 'wreath/t3', 'wreath/spikes'].map((name) => [name, { show: 0 }])), worn: { dx: 2, y: -149, z: 0.27, show: 0 }, reed: { dx: 24, y: -14, z: 0.26, size: 0.9, show: 0 }, jesus: { dx: 2, z: 0.32, pose: 'stands' }, pilate: { dx: -52, y: -30, z: 0.5 }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: THEY[name][1], z: THEY[name][2], face: THEY[name][3], pose: 'stands' }])), world: { far: 0 }, sky: { is: 'morning' },
};

export const beats = [
  // The soldiers put a purple robe on him, twisted a crown of thorns, and set it on his head.
  { verse: '41.15.16-17 40.27.27-29 43.19.2', lasts: 15, cues: [
    ['chamber', 0, 0.5, { up: 1 }], ['jesus', 0.2, 0.4, { up: 1 }], ...NAMES.flatMap((name, i) => comes(name, 0.4 + i * 0.3, 1.5, THEY[name][1], 'stands', -THEY[name][3])), ['guard-2', 3, 0, { pose: 'lays' }], ['guard-2', 3, 0.6, { dx: 52 }], ['jesus', 4, 0, { pose: 'robed' }], ['guard-2', 4.2, 0, { pose: 'stands' }], ['guard-2', 4.2, 0.8, { dx: 96 }],
    ['guard-1', 5, 0, { pose: 'twists' }], ['wreath', 5.2, 0, { up: 1, show: 1 }], ...limbs('wreath/t', 3).map((name, i) => [name, 5.3 + i * 0.7, 0.5, { show: 1, turn: 0 }]), ['wreath/spikes', 7.3, 0.4, { show: 1 }], ['world', 0, 0, { at: 'wreath', up: 20 }], ['world', 5, 1.4, { zoom: 1.34 }],
    ['guard-1', 8.4, 0, { pose: 'lays' }], ['guard-1', 8.4, 0.9, { dx: -44 }], ['wreath', 8.4, 1.1, { dx: -4, y: -196, size: 0.78 }], ['world', 8.4, 1.2, { zoom: 1 }], ['wreath', 9.9, 0.5, { y: -151, size: 0.66 }, 'fall'], ['wreath', 10.4, 0.1, { show: 0 }], ['worn', 10.35, 0, { up: 1, show: 1 }], ['world', 10.4, 0, { shake: 2 }], ['world', 10.41, 0.5, { shake: 0 }, 'ring'], ['guard-1', 11, 0, { pose: 'stands' }], ['guard-1', 11, 0.9, { dx: -92 }], ['guard-4', 11.4, 0, { pose: 'gives' }], ['guard-4', 11.4, 0.8, { dx: 74, z: 0.34 }], ['reed', 11.6, 0, { up: 1, dx: 52 }], ['reed', 11.6, 0.3, { show: 1 }], ['reed', 12.2, 0.7, { dx: 24 }], ['guard-4', 13.2, 0, { pose: 'stands' }], ['guard-4', 13.2, 0.9, { dx: 138, z: 0.44 }],
  ] },
  // They knelt before him, and mocked him: «Hail, king of the Jews!»
  { verse: '41.15.18-19 40.27.29-30 43.19.3', lasts: 13, cues: [
    ['wreath', 0, 0, { up: 0 }], ['lamp', 0.4, 0, { up: 1 }], ['lamp', 0.4, 0.5, { show: 1 }], ['world', 0.4, 1.6, { night: 0.42 }], ['guard-3', 0.8, 0, { pose: 'cheers' }], ['guard-4', 1.1, 0, { pose: 'points' }], ['guard-1', 1.6, 0, { pose: 'kneels' }], ['guard-2', 2, 0, { pose: 'bows' }], ['guard-3 guard-4', 1, 0, { jumps: 6 }], ['guard-4', 2.8, 0, { pose: 'cheers' }], ['guard-1', 3.4, 0, { pose: 'cheers' }], ['guard-1', 4.2, 0, { pose: 'kneels' }],
    ['shade', 3.4, 0, { up: 1 }], ['shade', 3.4, 2, { show: 0.9 }], ['bowed', 4.2, 0, { up: 1, show: 0.86 }], ['bowed/near', 4.2, 1.6, { show: 1 }], ['guard-2', 4.6, 0, { pose: 'cheers' }], ['guard-2', 5.4, 0, { pose: 'bows' }], ['shade/crown', 6, 1.2, { show: 1 }], ['shade/light', 6, 2.4, { show: 1 }], ['bowed/more', 7, 2.4, { show: 1 }], ['guard-3 guard-4', 7.4, 0, { jumps: 0 }], ['guard-3', 7.6, 0, { pose: 'stands' }], ['guard-4', 8, 0, { pose: 'stands' }], ['world', 0, 0, { at: '' }], ['guard-3', 9, 0, { pose: 'kneels' }], ['guard-4', 9.4, 0, { pose: 'kneels' }],
  ] },
  // Then Jesus came out, wearing the crown of thorns and the purple robe. Pilate said to them: «Look, the man!»
  { verse: '43.19.5', lasts: 11, cues: [
    [`chamber lamp shade bowed ${NAMES.join(' ')}`, 0, 0.5, { up: 0 }], ['world', 0, 1.4, { night: 0 }], ['front stage veil', 0.1, 0.5, { up: 1 }, 'smooth', 0.05], ['jesus worn reed', 0, 0.3, { show: 0 }], ['jesus', 0.5, 0, { y: -30, z: 0.78, size: 0.92, dx: 0 }], ['worn', 0.5, 0, { y: -167, z: 0.74, size: 0.92, dx: 0 }], ['reed', 0.5, 0, { y: -43, z: 0.74, size: 0.82, dx: 20 }], ['jesus worn reed', 0.8, 0.5, { show: 1 }], ['jesus', 1.2, 2.2, { z: 0.44, size: 1 }, 'even'], ['worn', 1.2, 2.2, { z: 0.39, size: 1, y: -179 }, 'even'], ['reed', 1.2, 2.2, { z: 0.38, size: 0.9, y: -44, dx: 22 }, 'even'],
    ['pilate', 1.6, 0, { up: 1, show: 0 }], ['pilate', 1.6, 0.5, { show: 1 }], ['pilate', 1.6, 1.2, { dx: -82, z: 0.46 }], ['crowd', 2.6, 0.5, { up: 1 }], ['pilate', 4, 0, { pose: 'points', face: 1 }], ['world', 0, 0, { at: 'jesus', up: 96 }], ['world', 4.6, 4, { zoom: 1.32 }], ['pilate', 8, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('chamber/fire').show *= 0.86 + 0.14 * swing(time, 4);
  if (beat === CROWNED && since > 5 && since < 8.4) of('wreath').turn = 5 * swing(time, 4);
  if (beat === HAIL) { of('shade').wide = 1 + 0.012 * swing(time, 2.1); of('bowed').wide = 1 + 0.01 * swing(time, 1.7); }
  if (beat === MAN) of('crowd').x += 1.5 * swing(time, 0.9);
}
