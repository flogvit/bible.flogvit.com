// The four beasts, and the one who comes with the clouds, Daniel 7 (docs/claude/vandring.md). The kingdoms look like
// animals. The last one is given to somebody who looks like a human being.
import { acts, brisk, each, limbs, row, swing, thump, toss } from '../walk-kit.js';

const [WINDS, COURT] = [0, 3];
const GUSTS = row('gust', 4), HORNS = limbs('fourth/h', 10), HOSTS = row('host', 2), BOOKS = row('ledger', 3), SAINTS = ['man', 'woman', 'old', 'child'], LIGHTS = row('light', 4);

export const beside = { story: 'daniels-fire-dyr-og-den-gamle-av-dager', verse: '27.7.9', sky: 'night', land: 'sea' };
export const clears = true;

export const cast = {
  surf: { is: 'beast-sea/surf', behind: true, over: 7, sharp: 0.6 }, back: { like: 'surf', behind: true, over: 0 }, ...each(GUSTS, (i) => (i ? { like: 'gust-1', over: 10 } : { is: 'sealed-144/gust-1', over: 10 })), lion4: { over: 5, sharp: 1.3 }, bear4: { over: 5, sharp: 1.3 }, leopard4: { over: 5, sharp: 1.3 }, fourth: { over: 6, sharp: 1.4 },
  firethrone: { over: 3, lit: true, sharp: 1.2 }, fireriver: { over: 2, lit: true }, ...each(HOSTS, (i) => (i ? { like: 'host-1', limbs: true, over: 1, lit: true } : { is: 'shepherds-visit/host-1', over: 1, lit: true })), ...each(BOOKS, (i) => (i ? { like: 'ledger-1', limbs: true, over: 5, lit: true } : { is: 'white-throne/ledger-1', over: 5, lit: true })), whitecloud: { is: 'harvest-winepress/whitecloud', over: 7, lit: true }, sonofman: acts('jesus', 'stands kneels=plead blesses', { over: 8, lit: true }),
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, track: { is: 'prodigal-son/track', behind: true, over: 1, sharp: 0.5 }, daniel: acts('daniel', 'shields=guard stands reaches heart=heart weeps=sad', { over: 9 }), teller: acts('angel', 'speaks points', { over: 8, lit: true }), ...each(SAINTS, (i) => acts(['man4', 'woman2', 'old3', 'child2'][i], i === 3 ? 'kneels=sit stands=child cheers=childup' : 'kneels=plead shields=guard stands raises=raise', { over: 8 })), ...each(LIGHTS, (i) => (i ? { like: 'light-1', limbs: true, over: 12, lit: true } : { is: 'sealed-144/sealmark', over: 12, lit: true })), lifecrown: { is: 'letter-smyrna/lifecrown', over: 10, lit: true },
};

const AT = [[-110, 0.34], [-46, 0.3], [78, 0.34], [24, 0.27]];
export const first = {
  surf: { z: 0.36, y: 10 }, back: { z: 1 }, ...each(GUSTS, (i) => ({ dx: i % 2 ? 470 : -470, x: i % 2 ? 60 : -60, y: -80 - i * 90, z: 0.5, size: 1.1, face: i % 2 ? -1 : 1 })), lion4: { dx: -4, y: 300, z: 0.5, size: 1.2 }, 'lion4/heart': { show: 0 }, bear4: { dx: -60, y: 300, z: 0.52, size: 1.1 }, leopard4: { dx: 60, y: 300, z: 0.5, size: 1.1 }, fourth: { dx: -36, y: 330, z: 0.52, size: 1.14 }, 'fourth/little': { size: 0.1, show: 0 },
  firethrone: { dx: 0, y: 0, z: 0.9, size: 1.1, show: 0 }, fireriver: { dx: 0, y: 0, z: 0.88, size: 1, show: 0, tall: 0.05 }, ...each(HOSTS, (i) => ({ dx: i ? 60 : -60, y: -400 - i * 40, z: 1.2, size: 0.9, show: 0 })), ...each(BOOKS, (i) => ({ dx: (i - 1) * 130, y: -140 + Math.abs(i - 1) * -20, z: 0.74, size: 1, show: 0 })), ...each(BOOKS.map((name) => `${name}/open`), () => ({ show: 0 })), whitecloud: { dx: 320, x: 60, y: -430, z: 0.6, size: 0.9 }, sonofman: { dx: 320, x: 60, y: -448, z: 0.58, size: 1 },
  ridge: { z: 1.5 }, track: { z: 0.66 }, daniel: { dx: -60, z: 0.3 }, teller: { dx: 66, z: 0.36, face: -1 }, ...each(SAINTS, (i) => ({ dx: AT[i][0], z: AT[i][1], face: i === 2 ? -1 : 1 })), ...each(LIGHTS, (i) => ({ dx: AT[i][0], y: i === 3 ? -74 : -126, z: AT[i][1] - 0.01, size: 0.36, show: 0 })), lifecrown: { dx: 0, y: -560, z: 0.4, size: 2, show: 0 }, world: { far: 0 }, sky: { is: 'night' },
};
const SEA = 'back surf', GUST = GUSTS.join(' '), ALL = SAINTS.join(' ');

export const beats = [
  // «The four winds of heaven stirred up the great sea. Four great beasts came up. The first was like a lion, and had eagle's wings. Its wings were torn off, it was made to stand on two feet like a human being, and it was given a human heart.»
  { verse: '27.7.2-4', lasts: 13, cues: [
    [SEA, 0, 0.5, { up: 1 }], [GUST, 0.6, 0, { up: 1 }], ...GUSTS.map((name, i) => [name, 0.7 + i * 0.3, 1.8, { dx: i % 2 ? -470 : 470, x: i % 2 ? -60 : 60 }, 'even']), ['sky', 1, 1.6, 'storm'], ...thump(2.2, 5), ['lion4', 2.6, 0, { up: 1 }], ['lion4', 2.7, 2, { y: -10 }, 'out'], ['lion4/wf lion4/wb', 5, 0.6, { tall: 1.2 }], ['lion4/wf', 6.4, 0.9, { dx: -120, y: -160, turn: -60, show: 0 }, 'out'], ['lion4/wb', 6.7, 0.9, { dx: -60, y: -190, turn: -40, show: 0 }, 'out'], ['lion4', 7.8, 1.3, { turn: -58, dx: -34, y: -4 }, 'pop'], ['lion4/heart', 9.6, 0.6, { show: 1 }, 'pop'], ['lion4/heart', 9.6, 0, { size: 0.4 }], ['lion4/heart', 9.6, 0.8, { size: 1 }, 'pop'],
  ] },
  // «The second was like a bear, raised up on one side, with three ribs in its mouth. Another was like a leopard, with four wings on its back and four heads.»
  { verse: '27.7.5-6', lasts: 11, cues: [
    [GUST, 0, 0, { up: 0 }], ['lion4', 0, 1.4, { y: 340, turn: -20 }, 'fall'], ['bear4', 1, 0, { up: 1 }], ['bear4', 1.1, 1.6, { y: -6 }, 'out'], ['bear4', 3, 0.8, { turn: -9 }], ['bear4/head', 4, 0.5, { turn: 8 }], ['bear4/ribs', 4, 0.5, { turn: 8 }], ['bear4/head bear4/ribs', 4.6, 0.5, { turn: 0 }], ['leopard4', 5, 0, { up: 1 }], ['leopard4', 5.1, 1.5, { y: -16 }, 'out'], ...limbs('leopard4/h', 4).map((name, i) => [name, 6.6 + i * 0.3, 0.4, { size: 1.14 }, 'pop']), ...limbs('leopard4/h', 4).map((name, i) => [name, 7.1 + i * 0.3, 0.4, { size: 1 }]),
  ] },
  // «A fourth beast, terrifying and very strong, with great teeth of iron and ten horns. Another horn, a little one, came up among them, and three of the first ones were torn out. It had eyes like human eyes, and a mouth that spoke great words.»
  { verse: '27.7.7-8', lasts: 13, cues: [
    ['bear4', 0, 1.3, { y: 340, dx: -120 }, 'fall'], ['leopard4', 0.2, 1.3, { y: 340, dx: 120 }, 'fall'], ['sky', 0.4, 2, 'red'], ['fourth', 1.2, 0, { up: 1 }], ['fourth', 1.3, 2, { y: -4 }, 'out'], ...thump(3.2, 9), ['fourth', 4, 0.3, { y: -24 }, 'out'], ['fourth', 4.3, 0.3, { y: -4 }, 'fall'], ...thump(4.6, 8), ['fourth/little', 6, 0.2, { show: 1 }], ['fourth/little', 6, 1.8, { size: 1 }, 'out'], ...[3, 4, 5].flatMap((n, i) => [[HORNS[n], 7.2 + i * 0.4, 0.9, { y: -150, dx: [-60, 20, 90][i], turn: [-80, 60, 120][i], show: 0 }, 'out']]), ['fourth/little', 9, 0.4, { size: 1.24 }, 'pop'], ...thump(9, 4), ['fourth/little', 10.4, 0.4, { size: 1.36 }, 'pop'], ...thump(10.4, 5),
  ] },
  // «Thrones were set in place, and the Ancient of Days sat down. His throne was flames of fire, with wheels of burning fire, and a river of fire ran out from before him. Books were opened. The beast was killed. And with the clouds of heaven came one like a son of man, and he was given a kingdom that shall not pass away.»
  { verse: '27.7.9-14', lasts: 20, cues: [
    ['world', 0, 1, { bare: 1 }], [`lion4 bear4 leopard4 ${GUST}`, 0, 0, { up: 0 }], ['back', 0.2, 0.6, { up: 0 }], ['fourth', 0.2, 1.4, { dx: -130, z: 0.66, size: 0.9 }], ['sky', 0.2, 1.6, 'starry'], ['firethrone', 1, 0, { up: 1 }], ['firethrone', 1, 1.6, { show: 1 }], ['fireriver', 2.6, 0, { up: 1 }], ['fireriver', 2.6, 0.4, { show: 1 }], ['fireriver', 2.6, 2.4, { tall: 1 }, 'smooth'], ['surf', 2.6, 1, { up: 0 }], [HOSTS.join(' '), 3.6, 0, { up: 1 }], [HOSTS.join(' '), 3.6, 1.2, { show: 1 }, 'smooth', 0.3], [BOOKS.join(' '), 5, 0, { up: 1 }], ...BOOKS.flatMap((name, i) => [[name, 5 + i * 0.3, 0.5, { show: 1 }], [`${name}/open`, 5.9 + i * 0.3, 0.4, { show: 1 }], [`${name}/shut`, 5.9 + i * 0.3, 0.3, { show: 0 }]]), ...toss('fourth', 8, [-130, -4], [-20, 90], 1.3, 90), ['fourth', 9, 0.8, { turn: 60, show: 0 }], ...thump(9.3, 7), [BOOKS.join(' '), 9.6, 0.8, { show: 0 }], ['whitecloud sonofman', 10.4, 0, { up: 1 }], ['whitecloud', 10.5, 3.4, { dx: 30, x: 0, y: -150 }, 'smooth'], ['sonofman', 10.5, 3.4, { dx: 30, x: 0, y: -168 }, 'smooth'], ['firethrone/light', 14, 1, { size: 1.3 }], ['sonofman', 14.2, 0, { pose: 'kneels' }], ['sky', 13, 4, 'gold'], ['lifecrown', 15, 0, { up: 1, dx: 24, y: -440, z: 0.57, size: 0.9 }], ['lifecrown', 15, 0.6, { show: 1 }], ['lifecrown', 15.2, 1.8, { y: -292 }, 'smooth'], ['sonofman', 17, 0, { pose: 'blesses' }],
  ] },
  // «I, Daniel, was troubled. I went up to one of those who stood there and asked him what it all meant. I saw that this horn made war on the holy ones and was winning, until the Ancient of Days came.»
  { verse: '27.7.15-22', lasts: 12, cues: [
    [`firethrone fireriver whitecloud sonofman lifecrown ${HOSTS.join(' ')} ${BOOKS.join(' ')}`, 0, 0.7, { up: 0 }], ['world', 0, 0, { bare: 0 }], ['sky', 0, 1, 'night'], ['ridge track', 0.1, 0.5, { up: 1 }], ['daniel teller', 0.3, 0.4, { up: 1 }], ['daniel', 1.6, 0, { pose: 'reaches' }], ['teller', 2.4, 0, { pose: 'points' }], ['fourth', 3, 0, { up: 1, dx: 80, y: 0, z: 1.1, size: 1.1, turn: 0, show: 0, face: -1 }], ['fourth', 3, 1.2, { show: 1 }], ['daniel teller', 3.6, 0.8, { show: 0 }], [ALL, 4, 0.4, { up: 1 }, 'pop', 0.1], ['fourth', 4.6, 2.4, { z: 0.7, dx: 60, size: 1.3 }], ['sky', 4.6, 2, 'red'], [SAINTS.slice(0, 3).join(' '), 5.6, 0, { pose: 'shields' }, 'smooth', 0.16], ['world', 5, 2, { night: 0.3 }], [LIGHTS.join(' '), 7.4, 0, { up: 1 }], ...LIGHTS.map((name, i) => [name, 7.6 + i * 0.5, 0.6, { show: 1 }]),
  ] },
  // «But the court shall sit, and his power shall be taken from him. And the kingdom under all of heaven shall be given to the holy people of the Most High. I kept the matter in my heart.»
  { verse: '27.7.26-28', lasts: 13, cues: [
    ['firethrone', 0.2, 0, { up: 1, show: 0, z: 1.3, y: -40, size: 0.9 }], ['firethrone', 0.2, 1.4, { show: 1 }], ['fourth/little', 1.6, 0.6, { size: 0.2, show: 0 }], ['fourth', 2, 1.6, { show: 0, size: 0.7 }], ['sky', 2, 3, 'dawn'], ['world', 2, 2, { night: 0 }], [SAINTS.slice(0, 3).join(' '), 3.4, 0, { pose: 'stands' }, 'smooth', 0.16], ['child', 3.8, 0, { pose: 'stands' }], ['lifecrown', 4.4, 0, { up: 1, dx: 0, y: -470, z: 0.44, size: 1.6, show: 0 }], ['lifecrown', 4.4, 0.8, { show: 1 }], ['lifecrown', 4.6, 2.2, { y: -230 }, 'smooth'], [SAINTS.slice(0, 3).join(' '), 6.6, 0, { pose: 'raises' }, 'smooth', 0.16], ['child', 7, 0, { pose: 'cheers' }], ['sky', 6, 3, 'morning'], [`${ALL} ${LIGHTS.join(' ')} firethrone lifecrown`, 9, 1, { show: 0 }], ['daniel', 9.4, 0, { dx: 0, pose: 'heart' }], ['daniel', 9.4, 0.9, { show: 1 }], ['sky', 9.4, 2, 'night'],
  ] },
].map((beat) => brisk(0.9, beat));

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('surf').dx += 26 * swing(time, 0.9); of('back').dx -= 20 * swing(time, 0.7); if (beat === WINDS && since < 5.6) { of('lion4/wf').turn += 10 * swing(time, 2.6); of('lion4/wb').turn += 8 * swing(time, 2.6, 0.5); } of('lion4/head').turn = 3 * swing(time, 1.3); of('lion4/heart').size *= 1 + 0.1 * Math.max(0, swing(time, 5));
  for (const [limb, turn] of [['w1', 8], ['w2', -8], ['w3', 11], ['w4', -11]]) of(`leopard4/${limb}`).turn = turn * swing(time, 2.4); limbs('leopard4/h', 4).forEach((name, i) => { of(name).turn = 5 * swing(time, 1.8, i * 1.3); }); of('fourth/head').turn = 2 * swing(time, 1.4); for (const name of [...HORNS, 'fourth/little']) of(name).turn += 2 * swing(time, 1.4);
  of('firethrone/blaze').tall = 1 + 0.1 * swing(time, 6); for (const name of ['w-l', 'w-r']) of(`firethrone/${name}`).turn = (time * 60) % 360; of('firethrone/light').size *= 1 + 0.04 * swing(time, 2); of('fireriver').wide = 1 + 0.03 * swing(time, 3); if (beat === COURT) for (const name of ['whitecloud', 'sonofman']) of(name).y += 4 * swing(time, 1.2);
}
