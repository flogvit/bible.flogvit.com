// What was done in the temple, Ezekiel 8 (docs/claude/vandring.md). He is taken from one place to the next, and each time
// he is told: you shall see worse than this. The worst is done with backs turned.
import { acts, chariotMoves, each, row, swing, thump } from '../walk-kit.js';

const MARKS = ['snake', 'bull', 'scorpion', 'bird', 'lizard', 'eye'], ELDERS = row('elder', 6), WOMEN = row('woman', 3), MEN = row('man', 7);

export const beside = { story: 'esekiels-syn-om-jerusalems-avgudsdyrkelse', verse: '26.8.12', sky: 'night', land: 'city' };
export const clears = true;

export const cast = {
  room: { is: 'annunciation/room', behind: true, over: 0, sharp: 0.7 }, seer: acts('esekiel', 'sits raises=raise stands shields=guard bends strikes=one walks weeps=sad turns=back', { over: 9 }), guest: acts('old3', 'sits wonders', { over: 7 }), guest2: acts('man4', 'sits wonders', { over: 7 }), hand: { is: 'belshazzar-feast/hand', over: 10, lit: true }, fire: { is: 'glass-sea/glory', over: 3, lit: true }, ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, temple: { is: 'temple-dedication/house', over: 2, sharp: 1.1 }, chariot: { is: 'ezekiel-wheels/chariot', over: 1, lit: true }, idol: { is: 'idol', over: 5 }, bower: acts('rich', 'kneels=plead', { over: 7 }),
  gatewall: { behind: true, over: 3, sharp: 0.8 }, darkroom: { behind: true, over: 0, lit: MARKS.join(' '), sharp: 0.6 }, ...each(ELDERS, (i) => acts(['old3', 'pharisee2', 'priest3', 'old2', 'scribe2', 'old3'][i], 'holds=hold+censer', { over: 7 })), incense: { over: 8 },
  ...each(WOMEN, (i) => acts(['mourner', 'woman4', 'widow'][i], 'weeps=sitsad', { over: 7 })), ...each(MEN, (i) => acts(['priest', 'man4', 'priest2', 'rich', 'man9', 'priest3', 'man7'][i], 'turns=back bows=bow', { over: 7 })),
};

export const first = {
  room: { z: 0.54 }, seer: { dx: -30, z: 0.3, pose: 'sits' }, guest: { dx: -116, z: 0.34, pose: 'sits' }, guest2: { dx: 84, z: 0.34, face: -1, pose: 'sits' }, hand: { dx: -24, y: -420, z: 0.29, size: 0.9, show: 0 }, fire: { dx: 90, y: -140, z: 0.7, size: 0.3, show: 0 }, ridge: { z: 1.5 }, temple: { dx: 30, z: 0.84, size: 1 }, chariot: { dx: 30, y: -250, z: 1.1, size: 0.6, show: 0 }, 'chariot/bolt': { show: 0 }, idol: { dx: 120, z: 0.5, size: 1.3 }, bower: { dx: 64, z: 0.38 },
  gatewall: { dx: 20, z: 0.52, size: 1.16 }, 'gatewall/bits': { show: 0 }, darkroom: { z: 0.6 }, ...Object.fromEntries(MARKS.map((name) => [`darkroom/${name}`, { show: 0.12 }])), ...each(ELDERS, (i) => ({ dx: -150 + i * 60, z: 0.4 - (i % 2) * 0.08, face: i < 3 ? 1 : -1 })), incense: { dx: 0, y: -20, z: 0.24, show: 0 },
  ...each(WOMEN, (i) => ({ dx: [-40, 24, 88][i], z: [0.36, 0.32, 0.37][i] })), ...each(MEN, (i) => ({ dx: -156 + i * 52, z: 0.42 - (i % 2) * 0.12, pose: 'turns' })), world: { far: 0, bare: 1 }, sky: { is: 'night' },
};

export const beats = [
  // «What looked like a hand took hold of me, and the spirit lifted me up between earth and heaven and brought me to Jerusalem in visions of God, to the gate that faces north. There stood the idol that makes him jealous.»
  { verse: '26.8.1-6', lasts: 13, cues: [
    ['room', 0, 0.5, { up: 1 }], ['seer guest guest2', 0.3, 0.4, { up: 1 }], ['fire', 1.4, 0, { up: 1 }], ['fire', 1.4, 1, { show: 0.8, size: 0.7 }], ['guest guest2', 2, 0, { pose: 'wonders' }], ['hand', 2.4, 0, { up: 1 }], ['hand', 2.4, 1.2, { show: 1, y: -210 }, 'out'], ['seer', 3.4, 0, { pose: 'raises' }], ['seer hand', 4, 1.6, { y: -760 }, 'fall'], ['room guest guest2 fire', 5.4, 0.5, { up: 0 }], ['world', 5.5, 0, { bare: 0 }], ['sky', 5.2, 1, 'dusk'], ['ridge', 5.5, 0.5, { up: 1 }], ['temple chariot', 5.6, 0.5, { up: 1 }], ['chariot', 6, 1.4, { show: 0.5 }], ['idol bower', 6, 0.5, { up: 1 }], ['seer hand', 6.4, 0, { dx: -96, y: -760 }], ['seer', 6.6, 1.6, { y: 0 }, 'out'], ['hand', 6.6, 1.6, { y: -200 }, 'out'], ['hand', 8.4, 0.8, { show: 0 }], ['seer', 8.4, 0, { pose: 'stands' }], ['seer', 10, 0, { pose: 'shields' }],
  ] },
  // «There was a hole in the wall. Dig through the wall! I went in, and all kinds of creatures were carved on the walls round about. Seventy elders stood there, each with his censer. ‹The Lord does not see us.›»
  { verse: '26.8.7-13', lasts: 15, cues: [
    ['temple chariot idol bower hand ridge', 0, 0.5, { up: 0 }], ['gatewall', 0.1, 0.5, { up: 1 }], ['seer', 0.2, 0.8, { dx: -76, z: 0.34 }], ['seer', 0.4, 0, { pose: 'stands' }], ['seer', 1.6, 0, { pose: 'bends' }], ...[2.2, 3, 3.8].flatMap((t) => [['seer', t, 0, { pose: 'strikes' }], ...thump(t + 0.2, 4), ['seer', t + 0.4, 0, { pose: 'bends' }]]), ['gatewall/small', 4, 0.6, { show: 0 }], ['gatewall/bits', 4, 0.4, { show: 1 }], ['seer', 4.8, 0, { pose: 'walks' }], ['seer', 4.8, 1, { dx: 10 }, 'even'], ['gatewall', 5.6, 0.5, { up: 0 }], ['world', 5.6, 0, { bare: 1, night: 0 }], ['darkroom', 5.5, 0.5, { up: 1 }], [ELDERS.join(' '), 5.8, 0.5, { up: 1 }], ['seer', 5.8, 0, { dx: -6, z: 0.24, pose: 'shields' }], ...MARKS.map((name, i) => [`darkroom/${name}`, 6.6 + i * 0.7, 0.8, { show: 1 }]), ['incense', 8, 0, { up: 1 }], ['incense', 8, 3, { show: 0.7, y: -120 }], ...MARKS.map((name, i) => [`darkroom/${name}`, 12 + i * 0.2, 0.9, { show: 0.3 }]),
  ] },
  // «At the north gate sat women, weeping for Tammuz. And in the inner court about twenty-five men had their backs to the temple of the Lord and bowed down to the sun in the east.»
  { verse: '26.8.14-18', lasts: 14, cues: [
    [`darkroom incense ${ELDERS.join(' ')}`, 0, 0.5, { up: 0 }], ['world', 0, 0, { bare: 0 }], ['sky', 0, 0.8, 'evening'], ['ridge', 0.1, 0.5, { up: 1 }], ['temple', 0.1, 0.5, { up: 1 }], ['seer', 0.1, 0, { dx: -116, z: 0.3, pose: 'stands', face: 1 }], [WOMEN.join(' '), 0.5, 0.4, { up: 1 }, 'pop', 0.12], ['seer', 2.6, 0, { pose: 'weeps' }], [WOMEN.join(' '), 4.4, 0.5, { up: 0 }], ['temple', 4.4, 0.6, { up: 0 }], ['seer', 4.6, 0.6, { show: 0 }], ['sky', 4.8, 2.6, 'sunrise'], [MEN.join(' '), 5, 0.5, { up: 1 }, 'smooth', 0.05], ['seer', 6, 0, { dx: 4, z: 0.16, pose: 'turns', show: 0 }], ...MEN.map((name, i) => [name, 7.6 + i * 0.14, 0, { pose: 'bows' }]), ['chariot', 9.4, 0, { up: 1, dx: 0, y: -520, z: 1, show: 0 }], ['chariot', 9.4, 1.6, { show: 0.34 }], ['chariot', 11, 2.4, { y: -620, show: 0 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { chariotMoves(of, time); of('hand').y += 5 * swing(time, 1.8); of('fire').turn = 2 * swing(time, 1); of('incense').dx += 8 * swing(time, 0.7); ELDERS.forEach((name, i) => { of(name).turn = 1.6 * swing(time, 1.8, i); }); }
