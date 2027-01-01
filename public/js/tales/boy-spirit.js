// The boy with the spirit, Mark 9,14–29 and its two others (docs/claude/vandring.md). His father has caught him every
// time, out of fire and out of water. He believes, and he does not believe, and he says both.
import { acts, each, lent, row, says, swing, thump } from '../walk-kit.js';

const [QUARREL, EVERY, BROUGHT, BELIEVE, OUT, HAND, PRAYER] = [0, 1, 2, 3, 4, 5, 6];
const FOLK = row('folk', 2), LAW = row('law', 1), THREE = row('three', 1), NINE = row('nine', 2);

export const beside = { story: 'helbredelsen-av-gutten-med-den-stumme-aanden', verse: '41.9.24 40.17.18 42.9.42', sky: 'day', land: 'hills' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), height: { is: 'transfiguration/summit', behind: true, over: 1, sharp: 0.5, travels: 60 }, jesus: acts('jesus', 'walks stands speaks points reaches raises=raise sits', { over: 8, lit: true }), ...each(THREE, (i) => acts(['peter', 'johannes-apostel'][i], 'walks stands wonders', { over: 6 })), ...each(NINE, (i) => acts(['andreas', 'fisher2'][i], 'stands waits begs sits grieves', { over: 6 })), ...each(LAW, (i) => acts(['scribe', 'pharisee2'][i], 'points calls stands', { over: 6 })), ...each(FOLK, (i) => acts(['woman2', 'old', 'man4'][i], 'stands wonders shields=guard cheers', { over: 5 })),
  father: acts('man5', 'stands begs holds=pull falls weeps runs wonders cheers reaches', { over: 9 }), boy: acts('child2', 'stands=child lies falls=childrun cheers=childup sits', { over: 10, lit: true, shadow: 18 }), wisp: { is: 'empty-house/vind-1', over: 11 }, fire: { is: 'campfire@80,110*1.3', over: 7, lit: true }, glow: { is: 'jesus-birth/glow', over: 3, lit: true, sharp: 0.5 }, pool: { is: 'bethesda/dam', over: 2, behind: true }, water: { over: 7, sharp: 0.9 }, both: { says: '#heart !#heart', tail: 'left', over: 30 },
  room: { is: 'annunciation/room', behind: true, sharp: 0.55, travels: 110 }, lamp: { is: 'lamp/stand', over: 5, lit: true },
};
delete cast.pool;

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, height: { dx: -150, y: -30, z: 1.25, size: 0.8 }, jesus: { dx: -170, y: -150, z: 1.1, pose: 'walks' }, ...each(THREE, (i) => ({ dx: [-196, -146][i], y: -156, z: [1.12, 1.08][i], pose: 'walks' })), ...each(NINE, (i) => ({ dx: [-8, 26][i], z: [0.5, 0.44][i], face: 1, pose: 'waits' })), ...each(LAW, (i) => ({ dx: [70, 112][i], z: [0.46, 0.38][i], face: -1, pose: 'points' })), ...each(FOLK, (i) => ({ dx: [104, 142][i], z: [0.5, 0.42][i], face: -1 })), father: { dx: 40, z: 0.25, face: -1 }, boy: { dx: 72, z: 0.24, face: -1 }, wisp: { dx: 72, y: -96, z: 0.235, size: 0.5, show: 0 },
  fire: { dx: 84, z: 0.26 }, glow: { dx: 84, y: -30, z: 0.3, size: 0.4 }, water: { dx: 62, z: 0.25 }, both: { dx: 30, y: -96, z: 0.22, size: 0.1 }, room: { z: 0.54 }, lamp: { dx: 104, z: 0.36 }, world: { far: 0 }, sky: { is: 'day' },
};
const CROWD = `${NINE.join(' ')} ${LAW.join(' ')} ${FOLK.join(' ')}`;
const LAND = 'ridge groves track height';

export const beats = [
  // «When they came back to the disciples, they saw a large crowd round them, and scribes who argued with them.»
  { verse: '41.9.14-16 40.17.14 42.9.37', lasts: 9, cues: [
    [LAND, 0, 0.5, { up: 1 }], [CROWD, 0.4, 0.4, { up: 1 }, 'pop', 0.07], ['father boy', 1, 0.4, { up: 1 }, 'pop', 0.1], [`jesus ${THREE.join(' ')}`, 1, 0.5, { up: 1 }], ['law-1', 1.8, 0, { pose: 'calls' }], ['nine-2', 2.6, 0, { pose: 'stands' }], ['law-1', 3.2, 0, { pose: 'points' }], ['jesus', 1.6, 5, { dx: -52, y: 0, z: 0.32 }, 'even'], ['three-1', 1.6, 5, { dx: -112, y: 0, z: 0.38 }, 'even'], [`jesus ${THREE.join(' ')}`, 6.6, 0, { pose: 'stands' }], [`${FOLK.join(' ')} ${LAW.join(' ')}`, 6, 0, { face: -1 }], [LAW.join(' '), 6.4, 0, { pose: 'stands' }], ['father', 7.2, 0, { pose: 'begs' }],
  ] },
  // «It has often thrown him both into the fire and into the water.»
  { verse: '41.9.17-22 40.17.15 42.9.39', lasts: 13.4, cues: [
    [`${CROWD} jesus ${THREE.join(' ')} height`, 0, 0.4, { up: 0 }], ['sky', 0, 1, 'dusk'], ['world', 0, 1, { night: 0.24 }], ['fire glow', 0.4, 0.4, { up: 1 }], ['boy', 0.3, 0, { dx: 0, face: 1, pose: 'stands' }], ['father', 0.3, 0, { dx: -74, face: 1, pose: 'stands' }], ['wisp', 1.4, 0, { up: 1, dx: 0, y: -100 }], ['wisp', 1.4, 0.5, { show: 1, size: 0.8 }], ['boy', 2, 0, { pose: 'falls' }], ['boy wisp', 2, 0.7, { dx: 46 }], ['father', 2.1, 0, { pose: 'runs' }], ['father', 2.1, 0.7, { dx: 8 }, 'out'], ['father', 2.8, 0, { pose: 'holds' }], ['boy wisp', 3.2, 1, { dx: -8 }], ['father', 3.2, 1, { dx: -48 }], ['boy', 4.3, 0, { pose: 'sits' }], ['wisp', 4.4, 0.6, { show: 0.2, size: 0.5 }],
    ['fire glow', 5.6, 0.4, { up: 0 }], ['sky', 5.6, 1, 'storm'], ['water', 6, 0.5, { up: 1 }], ['boy', 6.6, 0, { pose: 'stands' }], ['wisp', 6.8, 0.5, { show: 1, size: 0.9 }], ['boy', 7.4, 0, { pose: 'falls' }], ['boy wisp', 7.4, 0.7, { dx: 52 }], ['father', 7.5, 0, { pose: 'runs' }], ['father', 7.5, 0.7, { dx: 14 }, 'out'], ['father', 8.2, 0, { pose: 'holds' }], ['boy wisp', 8.7, 1, { dx: -4 }], ['father', 8.7, 1, { dx: -44 }], ['boy', 9.8, 0, { pose: 'lies' }], ['father', 10, 0, { pose: 'weeps' }], ['wisp', 10, 0.6, { show: 0.3, size: 0.5 }], ['water', 12.6, 0.5, { up: 0 }],
  ] },
  // «They brought the boy to him. As soon as the spirit saw Jesus, it threw the boy down.»
  { verse: '41.9.20 40.17.17 42.9.42', lasts: 8, cues: [
    ['sky', 0, 1, 'day'], ['world', 0, 1, { night: 0 }], [`height ${CROWD} jesus ${THREE.join(' ')}`, 0.2, 0.5, { up: 1 }], ['boy', 0.2, 0, { dx: 56, face: -1, pose: 'stands' }], ['father', 0.2, 0, { dx: 92, z: 0.27, face: -1, pose: 'reaches' }], ['wisp', 0.2, 0, { dx: 56 }], ['boy', 1, 1.2, { dx: 20 }, 'even'], ['wisp', 1, 1.2, { dx: 20 }, 'even'], ['wisp', 2.4, 0.8, { show: 1, size: 1.1, y: -170, dx: 44 }, 'out'], ['world', 2.4, 1.2, { night: 0.26 }], ...thump(3, 7), ['boy', 3, 0, { pose: 'lies' }], ['boy', 3, 0.4, { dx: 34 }], [FOLK.join(' '), 3.2, 0, { pose: 'shields' }, 'smooth', 0.1], ['father', 3.4, 0, { pose: 'falls' }], ...[3.6, 4.4, 5.2].flatMap((at) => [['boy', at, 0.16, { turn: 5 }], ['boy', at + 0.16, 0.2, { turn: 0 }]]),
  ] },
  // «I believe! Help my unbelief!»
  { verse: '41.9.23-24 40.17.17 42.9.42', lasts: 8.4, cues: [
    ['jesus', 0.3, 0, { pose: 'speaks' }], ['father', 1.4, 0, { pose: 'begs', dx: 84 }], ['both', 0, 0, { dx: 34, y: -112 }], ...says('both', 2, 5, 2, 1.4), ['world', 0, 0, { at: 'father', up: 60 }], ['world', 1.2, 2, { zoom: 1.35 }], ['world', 6.8, 1.4, { zoom: 1 }],
  ] },
  // «You mute and deaf spirit, I command you: Come out of him!» The boy lay there as if dead.
  { verse: '41.9.25-26 40.17.18 42.9.42', lasts: 10, cues: [
    ['jesus', 0.4, 0, { pose: 'points' }], ['wisp', 1, 0.5, { size: 1.8, y: -160 }, 'pop'], ...thump(1, 8), ['wisp', 1.9, 1.4, { dx: 260, x: 80, y: -520, turn: 240 }, 'fall'], ['wisp', 3.3, 0.1, { show: 0 }], ['world', 2, 1.6, { night: 0 }], ['father', 3.6, 0, { pose: 'weeps' }], [FOLK.join(' '), 4, 0, { pose: 'stands' }, 'smooth', 0.15], ['folk-2', 5.2, 0, { pose: 'wonders' }], ['jesus', 3.4, 0, { pose: 'stands' }], ['world', 0, 0, { at: 'boy', up: 40 }], ['world', 4, 2.4, { zoom: 1.3 }], ['world', 8.4, 1.5, { zoom: 1 }],
  ] },
  // «But Jesus took his hand and raised him up, and he stood.»
  { verse: '41.9.27 40.17.18 42.9.42', lasts: 9, cues: [
    ['jesus', 0.3, 0, { pose: 'walks' }], ['jesus', 0.3, 0.9, { dx: -12, z: 0.27 }, 'even'], ['jesus', 1.2, 0, { pose: 'reaches' }], ['boy', 2.2, 0, { pose: 'sits' }], ['boy', 3.2, 0, { pose: 'stands' }], ['boy', 3.2, 0.3, { dx: 30 }, 'pop'], ['father', 3.4, 0, { pose: 'wonders' }], ['boy', 4.6, 0, { pose: 'falls', face: 1 }], ['boy', 4.6, 0.5, { dx: 62 }, 'even'], ['father', 5.1, 0, { pose: 'reaches', dx: 92 }], ['boy', 5.2, 0, { pose: 'cheers' }], ['father', 6.2, 0, { pose: 'cheers' }], [FOLK.join(' '), 5.8, 0, { pose: 'cheers' }, 'smooth', 0.12], ['jesus', 5, 0, { pose: 'stands' }], ['sky', 4, 3, 'gold'],
  ] },
  // «This kind can come out only by prayer.»
  { verse: '41.9.28-29 40.17.19', lasts: 8.4, cues: [
    [`${LAND} ${LAW.join(' ')} ${FOLK.join(' ')} ${THREE.join(' ')} father boy`, 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 1 }], ['sky', 0, 1, 'evening'], ['world', 0, 1, { night: 0.3 }], ['room lamp', 0.3, 0.5, { up: 1 }], ['jesus', 0.3, 0, { dx: -30, z: 0.3, pose: 'speaks', face: 1 }], ['nine-1', 0.3, 0, { dx: 30, z: 0.34, face: -1, pose: 'begs' }], ['nine-2', 0.3, 0, { dx: 72, z: 0.29, face: -1, pose: 'sits' }], ['jesus', 3.4, 0, { pose: 'raises' }], ['glow', 3.4, 0, { up: 1, dx: -30, y: -90, z: 0.32, size: 0.2, show: 0 }], ['glow', 3.5, 2, { size: 0.7, show: 0.8 }], ['nine-1', 4.8, 0, { pose: 'begs' }], ['nine-2', 5.4, 0, { pose: 'begs' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  const it = of('wisp'); it.y += 7 * swing(time, 2.6); it.turn += 10 * swing(time, 2.1); of('wisp/tail').turn = 18 * swing(time, 4);
  of('glow').size *= 1 + 0.07 * swing(time, beat === EVERY ? 8 : 2.2); of('water/wave').x += 8 * swing(time, 1.4);
  if (beat === HAND && since > 5.2) of('boy').y -= 9 * Math.abs(swing(time, 5.4));
}
