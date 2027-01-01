// Three angels, Revelation 14,6–13 (docs/claude/vandring.md). One with good news, one over a city that falls, one with a
// warning. And then somebody lies down to rest, and what she has done goes with her.
import { acts, each, lent, limbs, row, swing, thump } from '../walk-kit.js';

const TOWERS = limbs('babel/t', 5), DEEDS = row('deed', 4), FOLK = ['one', 'two', 'three', 'four'], SMOKE = row('smoke', 3);

export const beside = { story: 'tre-englers-budskap', verse: '66.14.6', sky: 'morning', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), strand: { is: 'withered-fig/sea', behind: true, over: 1, sharp: 0.5 }, herald: acts('angel', 'holds=hold speaks', { over: 8, lit: true }), goodnews: { over: 10, lit: true }, ...each(FOLK, (i) => acts(['man4', 'woman2', 'egyptian2', 'persian2'][i], i % 2 ? 'stands raises=raise' : 'stands wonders kneels=plead', { over: 7 })),
  second: acts('angel2', 'points speaks', { over: 8, lit: true }), babel: { over: 4, lit: 'glow', sharp: 1.1 }, rubble: { over: 4 }, third: acts('angel', 'points shields=guard', { over: 8, lit: true }), image: { is: 'beast-earth/image', over: 4, lit: 'breath' }, cup: { over: 9, lit: true }, bower: acts('rich', 'kneels=plead shields=guard', { over: 7 }), bower2: acts('man9', 'kneels=plead shields=guard', { over: 7 }), ...each(SMOKE, (i) => (i ? { like: 'smoke-1', over: 5 } : { is: 'empty-house/vind-1', over: 5 })),
  bed: { is: 'bed@80,110*1.5', over: 5 }, old: acts('oldwoman', 'lies stands raises=raise walks', { over: 6 }), hand: acts('woman3', 'kneels=kneelgive grieves', { over: 8 }), shaft: { is: 'saul-conversion/shaft', over: 3, lit: true, sharp: 0.5 }, room: { is: 'annunciation/room', behind: true, over: 0, sharp: 0.7 }, ...each(DEEDS, () => ({ over: 9, lit: true })),
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, strand: { z: 0.9 }, herald: { dx: -300, x: -60, y: -330, z: 0.46, size: 1.1, pose: 'holds' }, goodnews: { dx: -270, x: -60, y: -388, z: 0.45, size: 0.62 }, ...each(FOLK, (i) => ({ dx: [-128, -62, 64, 130][i], z: [0.32, 0.27, 0.27, 0.32][i], face: i < 2 ? 1 : -1 })), second: { dx: 300, x: 60, y: -360, z: 0.5, size: 1.1, face: -1, pose: 'points' }, babel: { dx: 0, z: 0.66, size: 1.14 }, 'babel/dust': { show: 0, size: 0.3 }, rubble: { dx: 0, z: 0.65, size: 1.14, show: 0 }, third: { dx: -300, x: -60, y: -340, z: 0.48, size: 1.1, pose: 'points' }, image: { dx: 52, z: 0.5, size: 1.2 }, cup: { dx: -34, y: -240, z: 0.4, size: 0.9, show: 0 }, 'cup/flame': { show: 0 }, bower: { dx: -44, z: 0.34 }, bower2: { dx: 132, z: 0.34, face: -1 }, ...each(SMOKE, (i) => ({ dx: 26 + i * 26, y: -110, z: 0.52, size: 0.5, show: 0 })),
  room: { z: 0.54 }, bed: { dx: 8, z: 0.44 }, old: { dx: 4, y: -34, z: 0.42, pose: 'lies' }, hand: { dx: -92, z: 0.32 }, shaft: { dx: 8, y: -30, z: 0.47, show: 0 }, ...each(DEEDS, (i) => ({ dx: -98 + i * 62, y: -16, z: 0.28, show: 0 })), world: { far: 0 }, sky: { is: 'morning' },
};
const LAND = 'ridge groves track', ALL = FOLK.join(' ');

export const beats = [
  // «An angel flying in the middle of the sky, with an eternal gospel for every nation and tribe and tongue. Worship him who made heaven and earth, the sea and the springs of water.»
  { verse: '66.14.6-7', lasts: 11, cues: [
    ['ridge strand', 0, 0.6, { up: 1 }], [ALL, 0.4, 0.4, { up: 1 }, 'pop', 0.14], ['herald goodnews', 1, 0, { up: 1 }], ['herald', 1.1, 2.2, { dx: -40, x: 0 }, 'out'], ['goodnews', 1.1, 2.2, { dx: -10, x: 0 }, 'out'], ['goodnews', 3.4, 0.8, { size: 0.84 }, 'pop'], ['one three', 3.2, 0, { pose: 'wonders' }, 'smooth', 0.3], ['two four', 5, 0, { pose: 'raises' }, 'smooth', 0.3], ['one three', 6.4, 0, { pose: 'kneels' }, 'smooth', 0.3], ['sky', 4, 3, 'gold'], ['herald', 8.2, 2.2, { dx: 300, x: 60 }, 'fall'], ['goodnews', 8.2, 2.2, { dx: 330, x: 60 }, 'fall'],
  ] },
  // «And a second angel followed: Fallen, fallen is Babylon the great!»
  { verse: '66.14.8', lasts: 9.6, cues: [
    [`strand herald goodnews ${ALL}`, 0, 0.5, { up: 0 }], ['groves', 0.2, 0.5, { up: 1 }], ['babel', 0.3, 0.6, { up: 1 }], ['sky', 0, 1, 'dusk'], ['second', 1.2, 0, { up: 1 }], ['second', 1.3, 1.6, { dx: 92, x: 0 }, 'out'], ...thump(3.2, 8), ['babel/dust', 3.2, 2.4, { show: 1, size: 1.3 }, 'out'], ...[2, 0, 4, 1, 3].flatMap((i, n) => [[TOWERS[i], 3.3 + n * 0.5, 0.9, { turn: [-16, 12, -8, 14, 18][i], y: 120 }, 'fall'], [TOWERS[i], 3.8 + n * 0.5, 0.4, { show: 0 }]]), ...thump(4.4, 6), ['babel/glow', 4, 1, { show: 0 }], ['babel/wall', 5.4, 0.9, { y: 90, show: 0 }, 'fall'], ['rubble', 5.4, 0, { up: 1 }], ['rubble', 5.4, 0.8, { show: 1 }], ['babel/dust', 7, 1.8, { show: 0, size: 1.6 }], ['second', 7.6, 1.8, { dx: 300, x: 60 }, 'fall'],
  ] },
  // «And a third: If anyone worships the beast and its image, he too shall drink of the wine of God's anger. They have no rest, day or night.»
  { verse: '66.14.9-11', lasts: 10.4, cues: [
    ['babel rubble second', 0, 0.5, { up: 0 }], ['track', 0.2, 0.5, { up: 1 }], ['image', 0.3, 0.5, { up: 1 }], ['bower bower2', 0.6, 0.4, { up: 1 }], ['third', 1, 0, { up: 1 }], ['third', 1.1, 1.6, { dx: -84, x: 0 }, 'out'], ['cup', 2.8, 0, { up: 1 }], ['cup', 2.8, 0.7, { show: 1 }], ['cup/flame', 4, 0.8, { show: 1 }], ['sky', 4, 1.6, 'red'], ['world', 4, 2, { night: 0.24 }], ['bower', 4.8, 0, { pose: 'shields' }], ['bower2', 5.2, 0, { pose: 'shields' }], [SMOKE.join(' '), 5.4, 0, { up: 1 }], ...SMOKE.flatMap((name, i) => [0, 2].flatMap((d) => [[name, 5.6 + i * 0.5 + d, 0, { y: -120, show: 0, size: 0.5 }], [name, 5.6 + i * 0.5 + d, 0.5, { show: 0.8 }], [name, 5.6 + i * 0.5 + d, 1.9, { y: -330, size: 1.2 }, 'even'], [name, 6.9 + i * 0.5 + d, 0.5, { show: 0 }]])),
  ] },
  // «Blessed are the dead who die in the Lord from now on. They shall rest from their labours, for what they have done goes with them.»
  { verse: '66.14.12-13', lasts: 14.6, cues: [
    [`${LAND} image bower bower2 third cup ${SMOKE.join(' ')}`, 0, 0.5, { up: 0 }], ['world', 0, 0.6, { bare: 1, night: 0.12 }], ['sky', 0, 0.8, 'night'], ['room', 0.2, 0.5, { up: 1 }], ['bed old', 0.4, 0.4, { up: 1 }], ['hand', 0.7, 0.4, { up: 1 }], ['hand', 2, 0, { pose: 'grieves' }], ['shaft', 2.4, 0, { up: 1 }], ['shaft', 2.4, 1.6, { show: 0.85 }], ['old', 4.4, 0, { pose: 'stands', y: 0 }], ['old', 5.2, 0, { pose: 'raises' }], [DEEDS.join(' '), 5.4, 0, { up: 1 }], ...DEEDS.map((name, i) => [name, 5.6 + i * 0.5, 0.5, { show: 1 }, 'pop']), ['old', 7.6, 5, { y: -560, size: 0.62 }, 'smooth'], ...DEEDS.map((name, i) => [name, 8.4 + i * 0.45, 4.2, { dx: 8 + [-16, 16, -8, 10][i], y: -470 + i * 36, z: 0.42, size: 0.7 }, 'smooth']), ['world', 8, 4, { night: 0 }], ['hand', 10, 0, { pose: 'kneels' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) {
  of('herald').y += 7 * swing(time, 2.4); of('goodnews').y += 7 * swing(time, 2.4); of('goodnews/glow').size *= 1 + 0.06 * swing(time, 2); of('second').y += 7 * swing(time, 2.2); of('third').y += 7 * swing(time, 2.3); of('cup/flame').tall = 1 + 0.16 * swing(time, 8); SMOKE.forEach((name, i) => { of(name).turn = 10 * swing(time, 1.6, i); });
  DEEDS.forEach((name, i) => { of(name).y += 4 * swing(time, 2.6, i); of(`${name}/glow`).size = 1 + 0.12 * swing(time, 2.6, i); });
}
