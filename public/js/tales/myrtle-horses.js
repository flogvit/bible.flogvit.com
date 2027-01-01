// The horses among the myrtles, Zechariah 1 (docs/claude/vandring.md). The whole world is quiet, and that is what is
// wrong: Jerusalem has lain in ruins for seventy years. So somebody asks how long.
import { acts, each, lent, row, swing, trots } from '../walk-kit.js';

const [SEEN, SENT] = [0, 1];
const MYRTLES = row('myrtle', 4), HORSES = ['steed-red', 'steed-sorrel', 'steed-white'], WALLS = ['w1', 'w2', 'w3', 'w4', 'roof', 'door', 'jachin', 'boaz'], FOLK = ['giver', 'reaper', 'mother', 'child'];

export const beside = { story: 'sakarjas-forste-syn-hestene-og-myrtetraerne', verse: '38.1.8', sky: 'night', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), ...each(MYRTLES, (i) => (i ? { like: 'myrtle-1', limbs: true, over: i < 2 ? 1 : 9 } : { over: 2 })), ...each(HORSES, (i) => ({ over: [6, 4, 5][i], sharp: 1.2, shadow: 50 })), rider: { is: 'man.ride:linen,beard', over: 7, lit: true }, captain: acts('man:linen/linen', 'stands raises=raise begs=plead wonders', { over: 7, lit: true }),
  zechariah: acts('sakarja-profet', 'sleeps sits=sitraise stands wonders calls=up', { over: 9 }), angel: acts('angel', 'points speaks', { over: 8, lit: true }), homes: { is: 'measuring-line/homes-1', behind: true, over: 3, lit: 'win' }, homes2: { like: 'homes', limbs: true, behind: true, over: 3, lit: 'win' }, sleeper: { is: 'shepherd.sleep', over: 8 }, ewe: { is: 'a-sheep', over: 8 }, lamb: { like: 'ewe', over: 8 },
  ...lent('haggai-zechariah', ['mound', 'wreck'], { behind: true, over: 1, sharp: 0.5 }), shaft: { is: 'saul-conversion/shaft', over: 5, lit: true, sharp: 0.5 }, house: { is: 'temple-dedication/house', over: 3, lit: 'glow', sharp: 1.1 }, cord: { is: 'new-temple/cord', over: 6, lit: true }, ...each(FOLK, (i) => ({ is: ['woman3.hold+fruitbasket', 'farmer.carry+sheaf', 'woman2.hold+breadbasket', 'child2.childup'][i], over: 9, shadow: i === 3 ? 18 : 26 })),
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, ...each(MYRTLES, (i) => ({ dx: [-116, 128, -196, 214][i], z: [0.72, 0.82, 0.44, 0.5][i], size: [1.5, 1.6, 1.5, 1.6][i], face: i % 2 ? -1 : 1 })), 'steed-red': { dx: 330, x: 60, z: 0.58, face: -1 }, rider: { dx: 330, x: 60, y: -92, z: 0.579, face: -1 }, 'steed-sorrel': { dx: 380, x: 60, z: 0.78, face: -1 }, 'steed-white': { dx: 420, x: 60, z: 0.7, face: -1 }, captain: { dx: -10, z: 0.4, show: 0 },
  zechariah: { dx: -84, z: 0.28, pose: 'sleeps' }, angel: { dx: -96, y: -420, z: 0.4, size: 0.9, show: 0 }, homes: { dx: -76, z: 0.9, size: 1.1 }, homes2: { dx: 190, z: 1, size: 1 }, sleeper: { dx: 50, z: 0.32 }, ewe: { dx: -40, z: 0.34, size: 1.1 }, lamb: { dx: -92, z: 0.3, size: 0.86, face: -1 }, mound: { z: 0.9, show: 0 }, wreck: { z: 0.84, show: 0 }, shaft: { dx: -10, z: 0.46, show: 0 }, house: { dx: 10, z: 0.8, size: 1.02 }, 'house/glow': { show: 0 }, ...Object.fromEntries(WALLS.map((name) => [`house/${name}`, { show: 0, y: -70 }])), cord: { dx: -150, y: -238, z: 0.6, size: 1.7, wide: 0.02 }, ...each(FOLK, (i) => ({ dx: [-330, 330, 380, -380][i], x: i % 3 ? 60 : -60, z: [0.34, 0.38, 0.3, 0.26][i], face: i % 3 ? -1 : 1 })), world: { far: 0 }, sky: { is: 'night' },
};
const LAND = 'ridge groves track', TREES = MYRTLES.join(' ');

export const beats = [
  // «I had a vision in the night. A man was riding on a red horse. He stood among the myrtles down in the hollow, and behind him were red, sorrel and white horses.»
  { verse: '38.1.8', lasts: 11, cues: [
    [LAND, 0, 0.5, { up: 1 }], [TREES, 0.1, 0.5, { up: 1 }], ['zechariah', 0.3, 0.4, { up: 1 }], [`${HORSES.join(' ')} rider`, 1, 0, { up: 1 }], ['zechariah', 2, 0, { pose: 'sits' }], ['steed-red rider', 1.6, 2.6, { dx: 46, x: 0 }, 'smooth'], ['steed-sorrel', 2.4, 2.8, { dx: -20, x: 0 }, 'smooth'], ['steed-white', 3, 2.8, { dx: 128, x: 0 }, 'smooth'], ['angel', 6, 0, { up: 1 }], ['angel', 6, 1.2, { y: -176, show: 1 }, 'out'], ['zechariah', 7, 0, { pose: 'stands' }], ['zechariah', 8, 0, { pose: 'wonders' }],
  ] },
  // «The Lord has sent them to go through the earth. And they answered the angel of the Lord, who stood among the myrtles: We have gone through the earth, and the whole earth lies quiet and at rest.»
  { verse: '38.1.9-11', lasts: 14, cues: [
    ['steed-sorrel', 0.4, 1.7, { dx: -360, x: -60 }, 'even'], ['steed-white', 0.5, 0, { face: 1 }], ['steed-white', 0.6, 1.7, { dx: 360, x: 60 }, 'even'], [`zechariah angel ${TREES} steed-red rider`, 2, 0.6, { show: 0 }], ['homes homes2 sleeper ewe lamb', 2.4, 0.6, { up: 1 }], ['world', 2, 0.8, { night: 0.36 }], ['world', 8, 0.8, { night: 0 }], ['steed-white', 3.4, 0, { dx: -360, x: -60, z: 0.56 }], ['steed-white', 3.5, 3, { dx: 360, x: 60 }, 'even'], ['steed-sorrel', 4.6, 0, { dx: 380, x: 60, z: 0.72 }], ['steed-sorrel', 4.7, 3, { dx: -380, x: -60 }, 'even'], ['homes homes2 sleeper ewe lamb', 8, 0.6, { up: 0 }], [`${TREES} steed-red rider`, 8.2, 0.6, { show: 1 }], ['steed-white', 8.4, 0, { dx: 360, face: -1, z: 0.5 }], ['steed-white', 8.5, 1.8, { dx: 150, x: 0 }, 'out'], ['steed-sorrel', 8.5, 0, { dx: -360, face: 1, z: 0.52 }], ['steed-sorrel', 8.6, 1.8, { dx: -96, x: 0 }, 'out'], ['steed-white/head steed-sorrel/head', 11, 0.8, { turn: 24 }], ['steed-white/head steed-sorrel/head', 12.6, 0.8, { turn: 0 }],
  ] },
  // «Then the angel of the Lord said: Lord, how long will you wait before you have mercy on Jerusalem, these seventy years? And the Lord answered with good words, comforting words.»
  { verse: '38.1.12-13', lasts: 12, cues: [
    ['rider', 0.4, 0.5, { show: 0 }], ['captain', 0.4, 0, { up: 1 }], ['captain', 0.4, 0.5, { show: 1 }], [`${TREES} ${HORSES.join(' ')}`, 1.2, 1.2, { show: 0 }], ['mound wreck', 1.4, 0, { up: 1 }], ['mound wreck', 1.4, 1.4, { show: 1 }], ['captain', 2.6, 0, { pose: 'raises' }], ['captain', 5, 0, { pose: 'begs' }], ['shaft', 6.6, 0, { up: 1 }], ['shaft', 6.6, 1.4, { show: 0.85 }], ['captain', 8, 0, { pose: 'wonders' }], ['sky', 7, 4, 'dawn'],
  ] },
  // «Call out: I have come back to Jerusalem with mercy. My house shall be built there, and a measuring line shall be stretched out over the city. My towns shall overflow with good things again.»
  { verse: '38.1.14-17', lasts: 15, cues: [
    ['captain shaft', 0, 0.8, { show: 0 }], ['zechariah', 0.4, 0, { dx: -130, pose: 'stands' }], ['zechariah', 0.4, 0.6, { show: 1 }], ['angel', 0.4, 0, { dx: 140, y: -4, z: 0.5, face: -1, pose: 'speaks' }], ['angel', 0.4, 0.6, { show: 1 }], ['zechariah', 1.6, 0, { pose: 'calls' }], ['house', 2, 0, { up: 1 }], ['wreck', 2, 1.4, { show: 0 }], ...WALLS.flatMap((name, i) => [[`house/${name}`, 2.4 + i * 0.4, 0.2, { show: 1 }], [`house/${name}`, 2.4 + i * 0.4, 0.5, { y: 0 }, 'fall']]), ['house/glow', 6, 0.8, { show: 1 }], ['cord', 6.4, 0, { up: 1 }], ['cord', 6.4, 1.6, { wide: 1 }, 'smooth'], ['sky', 3, 4, 'morning'], ['angel', 8, 0.8, { show: 0 }], [FOLK.join(' '), 8, 0, { up: 1 }], ['giver', 8.2, 1.8, { dx: -52, x: 0 }, 'out'], ['reaper', 8.6, 1.8, { dx: 120, x: 0 }, 'out'], ['mother', 9, 1.8, { dx: 62, x: 0 }, 'out'], ['child', 9.4, 1.6, { dx: 8, x: 0 }, 'out'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  const away = beat === SENT && since < 11, near = beat === SEEN && since < 6; trots(of, time, 'steed-red', beat === SEEN && since > 1.5 && since < 4.2 ? 18 : 0); for (const name of ['steed-sorrel', 'steed-white']) trots(of, time, name, near || away ? 22 : 0);
  MYRTLES.forEach((name, i) => { of(`${name}/crown`).turn = 1.2 * swing(time, 1, i * 1.3); }); of('cord').y += 2 * swing(time, 1.4); if (beat > SENT) FOLK.forEach((name, i) => { of(name).y -= 2 * Math.abs(swing(time, 3.4, i)); }); of('angel').y += 2 * swing(time, 1.8);
}
