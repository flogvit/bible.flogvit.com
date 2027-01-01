// Bartimaeus, Mark 10,46–52 and Luke 18,35–43 (docs/claude/vandring.md). All he owns is a cloak with a few coins on it.
// He throws it off before he has been given anything.
import { acts, each, lent, row, swing, thump, VOICE } from '../walk-kit.js';

const [SITS, LOUDER, CALLED, SEES, FOLLOWS] = [0, 1, 2, 3, 4];
const SOUNDS = row('sound', 5), FOLK = row('folk', 5), COINS = row('coin', 4);

export const beside = { story: 'bartimeus', verse: '41.10.52 42.18.42', sky: 'day', land: 'desert' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'track'], { behind: true, over: 0, sharp: 0.5 }), gate: { is: 'samaritan-woman/gate', behind: true, over: 1, sharp: 0.7, travels: 110 }, 'palm-1': { over: 3 }, 'palm-2': { like: 'palm-1', limbs: true, over: 3 }, 'palm-3': { like: 'palm-1', limbs: true, over: 3 }, lids: { is: 'jerusalem-falls/lids', over: 60, sharp: 0.5, travels: 200 }, ...each(SOUNDS, (i) => (i ? { like: 'sound-1', over: 62, lit: true } : { is: 'born-blind/sound-1', over: 62, lit: true })),
  cloak: { over: 6, sharp: 1.1 }, thrown: { over: 12 }, ...each(COINS, (i) => (i ? { like: 'coin-1', over: 11 } : { is: 'good-samaritan/coin-1', over: 11, sharp: 1.5 })), cup: { is: 'cup/stand', over: 7 }, man: acts('man7:brown/linen', 'sits asks=sittalk lifts', { over: 9 }), free: acts('man7:linen/linen', 'looks=reach walks stands waits cheers begs wonders', { over: 9, lit: true }), jesus: acts('jesus', 'walks stands points gives reaches speaks', { over: 8, lit: true }), ...each(FOLK, (i) => acts(['peter', 'man4', 'woman2', 'old', 'woman5'][i], 'walks stands shields points reaches wonders cheers', { over: 5 })), ...VOICE, 'voice-2': { like: 'voice', over: 3 },
};
delete cast.cup;

export const first = {
  ridge: { z: 1.5 }, track: { z: 0.66 }, gate: { dx: -60, z: 0.84 }, 'palm-1': { dx: 128, z: 0.46 }, 'palm-2': { dx: -150, z: 0.74, size: 0.9, face: -1 }, 'palm-3': { dx: 236, z: 0.8, size: 1.1 }, lids: { z: 0.05 }, ...each(SOUNDS, () => ({ z: 0.02, size: 0.3, show: 0 })), cloak: { dx: 92, z: 0.25 }, thrown: { dx: 84, y: -60, z: 0.23, show: 0, size: 0.5 }, ...each(COINS, (i) => ({ dx: [58, 72, 84, 64][i], y: [-2, 2, 4, 7][i], z: 0.235, size: 0.62 })), man: { dx: 96, z: 0.26, face: -1 }, free: { dx: 92, z: 0.26, face: -1, show: 0 }, jesus: { dx: -250, x: -60, z: 0.3, pose: 'walks' }, ...each(FOLK, (i) => ({ dx: -270 - i * 30, x: -60, z: [0.4, 0.34, 0.44, 0.38, 0.46][i], pose: 'walks' })), voice: { dx: 84, y: -96, z: 0.25, size: 0.3, show: 0 }, 'voice-2': { dx: 84, y: -96, z: 0.25, size: 0.3, show: 0 }, world: { far: 0 }, sky: { is: 'day' },
};
const LAND = 'ridge track gate palm-1 palm-2 palm-3';
const rings = (n, at, dx, y) => [[`sound-${n}`, at, 0, { up: 1, show: 0.9, size: 0.3, dx, y }], [`sound-${n}`, at, 1.2, { size: 1.5, show: 0 }, 'out']];
const shout = (at, large) => [['voice', at, 0, { up: 1, size: 0.3, show: 0.95 }], ['voice', at, 1.3, { size: large, show: 0 }, 'out'], ['voice-2', at + 0.4, 0, { up: 1, size: 0.3, show: 0.95 }], ['voice-2', at + 0.4, 1.3, { size: large, show: 0 }, 'out']];

export const beats = [
  // «A blind beggar, Bartimaeus, was sitting by the road. When he heard that it was Jesus of Nazareth, he began to shout.»
  { verse: '41.10.46-47 42.18.35-38', lasts: 10.6, cues: [
    ['lids', 0, 0, { up: 1 }], [`${LAND} cloak man ${COINS.join(' ')}`, 0, 0.1, { up: 1 }], ...rings(1, 0.5, -120, -90), ...rings(2, 1, -100, -120), ...rings(3, 1.45, -84, -80), ...rings(4, 1.85, -60, -130), ...rings(5, 2.2, -40, -90), ...rings(1, 2.5, -20, -120), ...rings(2, 2.8, 0, -150), ['lids/top', 3.3, 1, { y: -700 }], ['lids/bottom', 3.3, 1, { y: 700 }], ['lids', 4.4, 0, { up: 0 }], [`jesus ${FOLK.join(' ')}`, 3, 0, { up: 1 }], ['jesus', 3, 2.8, { dx: -62, x: 0 }, 'even'], ...FOLK.map((name, i) => [name, 3 + i * 0.1, 2.8, { dx: [-104, -22, -134, 8, -76][i], x: 0 }, 'even']), ['man', 5.4, 0, { pose: 'asks' }], ...shout(5.6, 1.5), ['man', 7.2, 0, { pose: 'lifts' }], ...shout(7.3, 1.8), [FOLK.join(' '), 7.6, 0, { pose: 'stands' }], ['jesus', 8.4, 0, { pose: 'stands' }],
  ] },
  // «Many told him sharply to be quiet, but he shouted all the louder.»
  { verse: '41.10.48 42.18.39', lasts: 7.6, cues: [
    ['folk-4', 0.3, 0, { pose: 'points' }], ['folk-2', 0.8, 0, { pose: 'shields' }], ['folk-1', 1.2, 0, { pose: 'points' }], ['man', 1, 0, { pose: 'sits' }], ['man', 2.6, 0, { pose: 'lifts' }], ...shout(2.7, 2.6), ...thump(2.8, 4), ['folk-3', 3.2, 0, { pose: 'shields' }], ...shout(4.4, 3.4), ...thump(4.5, 6), ['folk-4', 5, 0, { pose: 'shields', face: 1 }], ['jesus', 5.6, 0, { pose: 'speaks' }], ['folk-4 folk-2', 6.2, 0, { face: -1, pose: 'stands' }],
  ] },
  // «He threw off his cloak, jumped to his feet and came to Jesus.»
  { verse: '41.10.49-50 42.18.40', lasts: 9.4, cues: [
    ['jesus', 0.3, 0, { pose: 'points' }], ['folk-4 folk-2', 1, 0, { face: 1, pose: 'reaches' }], ['man', 2, 0, { pose: 'asks' }], ['man cloak', 3, 0.1, { show: 0 }], ['free', 3, 0, { up: 1, show: 1, pose: 'cheers' }], ['free', 3, 0.25, { y: -24 }, 'out'], ['free', 3.25, 0.25, { y: 0 }, 'fall'], ['thrown', 3, 0, { up: 1, show: 1 }], ['thrown', 3, 0.6, { dx: 100, y: -170, size: 1, turn: 30 }, 'out'], ['thrown', 3.6, 0.8, { dx: 104, y: -10, turn: 74, wide: 1 }, 'fall'], ['thrown', 4.4, 0.1, { show: 0 }], ['cloak', 4.4, 0, { dx: 92, z: 0.27 }], ['cloak', 4.4, 0.1, { show: 1 }], ...COINS.flatMap((name, i) => [[name, 3.05, 0.4, { y: -50 - i * 16, dx: [44, 84, 104, 62][i] }, 'out'], [name, 3.45, 0.5, { y: [-2, 3, 5, 9][i], dx: [24, 74, 112, 48][i], turn: 300 }, 'fall']]), ['folk-4', 3.6, 0.6, { dx: -24, z: 0.44 }], ['folk-2', 3.6, 0.6, { dx: -40, z: 0.42 }], ['free', 5, 0, { pose: 'looks' }], ['free', 5.2, 2.2, { dx: 8 }, 'even'], ['jesus', 6, 0, { pose: 'stands' }], ['free', 7.4, 0, { pose: 'begs' }],
  ] },
  // «What do you want me to do for you?» «Rabbuni, I want to see again!»
  { verse: '41.10.51-52 42.18.41-42', lasts: 11, cues: [
    ['jesus', 0.3, 0, { pose: 'speaks' }], ['free', 1.8, 0, { pose: 'looks' }], ['jesus', 3, 0, { pose: 'reaches' }], ['jesus', 3, 0.4, { dx: -44 }], ['lids', 4.2, 0, { up: 1 }], ['lids/top', 4.2, 0, { y: -700 }], ['lids/bottom', 4.2, 0, { y: 700 }], ['lids/top', 4.3, 0.6, { y: 0 }], ['lids/bottom', 4.3, 0.6, { y: 0 }], [`free ${FOLK.join(' ')} cloak ${COINS.join(' ')}`, 5, 0, { up: 0 }], ['jesus', 5, 0, { dx: 0, z: 0.26, size: 1.5, y: 90, pose: 'stands', face: 1 }], ['lids/top', 5.4, 0.5, { y: -60 }], ['lids/bottom', 5.4, 0.5, { y: 60 }], ['lids/top', 6, 0.2, { y: -6 }], ['lids/bottom', 6, 0.2, { y: 6 }], ['lids/top', 6.4, 1.3, { y: -700 }], ['lids/bottom', 6.4, 1.3, { y: 700 }], ['lids', 7.8, 0, { up: 0 }], ['sky', 5, 1, 'morning'], ['jesus', 8.4, 0, { pose: 'gives' }],
  ] },
  // «Immediately he could see again, and he followed Jesus on the road.»
  { verse: '41.10.52 42.18.43', lasts: 11, cues: [
    ['jesus', 0, 0.4, { up: 0 }], ['jesus', 0.45, 0, { dx: -50, y: 0, z: 0.3, size: 1, face: 1, pose: 'walks' }], ['jesus', 0.5, 0.4, { up: 1 }], [FOLK.join(' '), 0.5, 0.4, { up: 1 }], [FOLK.join(' '), 0.5, 0, { pose: 'cheers' }], ['free', 0.4, 0, { dx: 4, face: -1, pose: 'wonders' }], ['free', 0.5, 0.4, { up: 1 }], [`cloak ${COINS.join(' ')}`, 0.5, 0.4, { up: 1 }], ['free', 2, 0, { pose: 'looks', face: 1 }], ['free', 3, 0, { pose: 'cheers', face: -1 }], ['jesus', 3.6, 3, { dx: 260, x: 60 }, 'even'], [FOLK.join(' '), 3.9, 0, { pose: 'walks', face: 1 }, 'smooth', 0.15], ...FOLK.map((name, i) => [name, 4 + i * 0.15, 3.4, { dx: 290 + i * 10, x: 60 }, 'even']), ['free', 5, 0, { pose: 'walks', face: 1 }], ['free', 5, 2.4, { dx: 250, x: 60 }, 'even'], ['sky', 3, 5, 'gold'], ['world', 0, 0, { at: 'cloak', up: 20 }], ['world', 7.4, 2.6, { zoom: 1.5 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  row('palm', 3).forEach((name, i) => { of(`${name}/crown`).turn = 2.4 * swing(time, 1.3, i); });
}
