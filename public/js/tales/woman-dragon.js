// The woman and the dragon, Revelation 12 (docs/claude/vandring.md). Two signs in the sky, and then the one that is thrown
// down from it. Everything he sends after her is stopped by something, and in the end it is the ground.
import { acts, each, lent, limbs, row, swing, thump } from '../walk-kit.js';

const [DRAGON, BORN, WAR, FLEES] = [1, 2, 3, 4];
const STARS = row('star', 9), ANGELS = row('angel', 4), FALLEN = row('fallen', 4), HEADS = limbs('dragon/h', 7), LIT = row('lamp', 3);

export const beside = { story: 'kvinnen-dragen-og-mikael', verse: '66.12.1', sky: 'starry', land: 'desert' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge'], { behind: true, over: 0, sharp: 0.5 }), sand: { is: 'pillar-cloud-fire/dunes', behind: true, over: 1, sharp: 0.5 }, sunburst: { over: 4, lit: true }, crescent: { over: 7, lit: true }, twelve: { over: 9, lit: true }, she: acts('woman:linen/saffron', 'stands heart=heart kneels holds=hold+baby runs=run reaches weeps', { over: 8, lit: true }), dragon: { over: 6, lit: true, sharp: 1.1 }, ...each(STARS, (i) => (i ? { like: 'star-1', limbs: true, over: 2, lit: true } : { is: 'fifth-sixth-seal/star-1', over: 2, lit: true })),
  child: { is: 'jesus-birth/child', over: 12, lit: true }, beam: { is: 'saul-conversion/shaft', over: 3, lit: true, sharp: 0.5 }, throne: { is: 'throne-room/throne', over: 2, lit: true, sharp: 0.7 }, mikael: acts('mikael', 'strikes=one+sword stands raises=raise+sword', { over: 11, lit: true }), ...each(ANGELS, (i) => acts(['angel', 'angel2'][i % 2], 'strikes=thrust+spear raises=raise', { over: 9, lit: true })), ...each(FALLEN, (i) => (i ? { like: 'fallen-1', limbs: true, over: 8 } : { is: 'empty-house/vind-1', over: 8 })),
  wings: { over: 7, lit: true }, torrent: { over: 5 }, gape: { over: 4 }, ...each(LIT, (i) => acts(['man4', 'woman2', 'child2'][i], i === 2 ? 'stands=childhold+lamp' : 'stands=hold+lamp', { over: 8, lit: true })),
};

export const first = {
  ridge: { z: 1.5 }, sand: { z: 1.1, wide: 1.25 }, sunburst: { dx: -30, y: -250, z: 0.7, size: 0.96, show: 0 }, crescent: { dx: -30, y: -258, z: 0.6, show: 0 }, twelve: { dx: -30, y: -270, z: 0.6 }, ...each(limbs('twelve/s', 12), () => ({ show: 0 })), she: { dx: -30, y: -262, z: 0.62, size: 0.96, show: 0 }, dragon: { dx: 330, x: 60, y: -150, z: 0.6, size: 1, face: -1 }, ...each(STARS, (i) => ({ dx: [-196, 30, 168, -88, 232, -232, 104, -150, -10][i], y: [-470, -600, -470, -640, -650, -600, -700, -730, -520][i], z: 1, size: [1, 0.8, 0.9, 0.7, 1, 0.8, 0.7, 0.9, 0.6][i] })), ...each(STARS.map((name) => `${name}/tail`), () => ({ show: 0 })), child: { dx: -24, y: -306, z: 0.58, size: 0.5, show: 0 }, beam: { dx: -24, y: -60, z: 0.64, show: 0 }, throne: { dx: -24, y: -590, z: 1, size: 0.62, show: 0 },
  mikael: { dx: -60, y: -330, z: 0.4 }, ...each(ANGELS, (i) => ({ dx: [-150, -112, -170, -96][i], y: [-420, -250, -290, -470][i], z: [0.5, 0.46, 0.44, 0.56][i], size: 0.8 })), ...each(FALLEN, (i) => ({ dx: [150, 96, 170, 120][i], y: [-420, -230, -300, -490][i], z: 0.5, size: 0.5 })), wings: { dx: 0, z: 0.31, show: 0 }, torrent: { dx: 190, z: 0.34, wide: 0.05, show: 0 }, gape: { dx: -30, z: 0.3, size: 0.2, show: 0 }, ...each(LIT, (i) => ({ dx: [-70, 64, 0][i], z: [0.3, 0.32, 0.24][i], face: i === 1 ? -1 : 1 })), world: { far: 0, bare: 1 }, sky: { is: 'starry' },
};
const SHE = 'sunburst crescent twelve she';

export const beats = [
  // «A woman clothed with the sun, with the moon under her feet and a crown of twelve stars on her head.»
  { verse: '66.12.1-2', lasts: 10, cues: [
    [STARS.join(' '), 0, 0.5, { up: 1 }], [SHE, 0.4, 0, { up: 1 }], ['sunburst', 0.6, 1.6, { show: 1 }], ['she', 1.6, 0.8, { show: 1 }], ['crescent', 2.4, 0.8, { show: 1 }], ...limbs('twelve/s', 12).map((name, i) => [name, 3.2 + i * 0.28, 0.35, { show: 1 }]), ['she', 7.4, 0, { pose: 'heart' }],
  ] },
  // «A great red dragon with seven heads, and its tail swept a third of the stars from the sky. It stood before the woman, to devour her child.»
  { verse: '66.12.3-4', lasts: 12, cues: [
    ['dragon', 0.3, 0, { up: 1 }], ['dragon', 0.4, 2.4, { dx: 128, x: 0 }, 'out'], [SHE, 0.8, 1.6, { dx: -84 }], ['sunburst', 2, 1, { size: 0.8 }], ['dragon/tail', 3.2, 0.7, { turn: -30 }], ['dragon/tail', 3.9, 0.6, { turn: 34 }, 'fall'], ...[0, 3, 6].flatMap((i, n) => [[`star-${i + 1}/tail`, 4.1 + n * 0.16, 0, { show: 1 }], [`star-${i + 1}`, 4.1 + n * 0.16, 1.5, { y: 60, dx: -150 + n * 70 }, 'fall'], [`star-${i + 1}`, 5.5 + n * 0.16, 0.2, { show: 0 }]]), ['dragon/tail', 4.6, 1, { turn: 0 }], ...thump(5.6, 5), ['dragon', 7, 1.4, { dx: 92, size: 1.12 }], ['she', 7.4, 0, { pose: 'kneels' }],
  ] },
  // «She gave birth to a son, and her child was caught up to God and to his throne. And the woman fled into the desert.»
  { verse: '66.12.5-6', lasts: 12.6, cues: [
    ['child', 0.5, 0, { up: 1, dx: -66 }], ['child', 0.5, 0.6, { show: 1 }, 'pop'], ['she', 0.5, 0, { pose: 'reaches' }], ['throne', 1.2, 0, { up: 1 }], ['throne', 1.2, 1.2, { show: 1 }], ['beam', 1.6, 0, { up: 1, dx: -66 }], ['beam', 1.6, 0.8, { show: 0.8 }], ['dragon', 1.8, 0.6, { dx: 44 }, 'fall'], [HEADS.join(' '), 1.8, 0.5, { turn: -16 }], ['child', 2.1, 2, { y: -500, dx: -24, size: 0.3 }, 'smooth'], ['child', 4, 0.3, { show: 0 }], ['throne/light', 4, 0.5, { size: 1.5 }, 'out'], ['throne/light', 4.5, 1.2, { size: 1 }], [HEADS.join(' '), 3, 1, { turn: 0 }], ['beam', 4.4, 0.8, { show: 0 }], ['dragon', 4, 1.4, { dx: 128 }],
    ['throne', 6, 0.8, { show: 0 }], ['ridge sand', 6, 0.8, { up: 1 }], ['world', 6, 0, { bare: 0 }], ['sunburst crescent twelve', 6, 1, { show: 0 }], ['she', 6.2, 1.4, { y: 0, z: 0.32, size: 1 }], ['she', 7.7, 0, { pose: 'runs', face: -1 }], ['dragon', 6.4, 1.2, { dx: 330, x: 60 }], ['she', 7.8, 2.6, { dx: -290, x: -60 }, 'even'], ['sky', 7, 3, 'night'],
  ] },
  // «There was war in heaven. Michael and his angels fought against the dragon, and there was no longer any place for them in heaven.»
  { verse: '66.12.7-9', lasts: 12.6, cues: [
    ['sky', 0, 1, 'starry'], ['ridge sand', 0, 0.5, { up: 0 }], ['world', 0, 0, { bare: 1 }], ['she', 0, 0, { up: 0 }], ['dragon', 0.2, 0, { dx: 330, x: 60, y: -300, z: 0.56, size: 1 }], ['dragon', 0.3, 1.4, { dx: 96, x: 0 }, 'out'], [FALLEN.join(' '), 0.6, 0.5, { up: 1 }], ['mikael', 0.6, 0, { up: 1, dx: -260, x: -60 }], ['mikael', 0.7, 1.2, { dx: -60, x: 0 }, 'out'], [ANGELS.join(' '), 0.9, 0, { up: 1, show: 0 }], [ANGELS.join(' '), 0.9, 0.6, { show: 1 }, 'smooth', 0.1], ...[2.6, 3.6, 4.6].flatMap((t) => [['mikael', t, 0.3, { dx: -20 }, 'out'], ['mikael', t + 0.3, 0.5, { dx: -50 }], ['dragon', t + 0.16, 0.3, { dx: 120, turn: 6 }, 'out'], ['dragon', t + 0.5, 0.5, { dx: 96, turn: 0 }]]), ['mikael', 5.6, 0, { pose: 'raises' }], [ANGELS.join(' '), 5.6, 0, { pose: 'raises' }], ['ridge sand', 5.8, 0.6, { up: 1 }], ['world', 5.8, 0, { bare: 0 }], ['dragon', 6, 1.5, { y: -30, dx: -86, turn: 98 }, 'fall'], ...FALLEN.map((name, i) => [name, 6.1 + i * 0.16, 1.4, { y: -10, dx: 20 + i * 44, turn: 300 }, 'fall']), ...thump(7.5, 9), ['dragon', 7.5, 0.5, { turn: 90 }, 'ring'], [FALLEN.join(' '), 7.7, 0.5, { show: 0 }], ['dragon', 9, 0.9, { turn: 0, dx: 110, y: 0 }], ['sky', 8, 3, 'dusk'], ['mikael', 9, 1, { show: 0 }], [ANGELS.join(' '), 9, 1, { show: 0 }],
  ] },
  // «The woman was given the two wings of the great eagle. The serpent spewed water after her like a river. But the earth opened its mouth and swallowed the river.»
  { verse: '66.12.13-16', lasts: 15.4, cues: [
    [`mikael ${ANGELS.join(' ')} ${FALLEN.join(' ')}`, 0, 0, { up: 0 }], ['dragon', 0, 0.6, { dx: 128, z: 0.42 }], ['she', 0.3, 0, { up: 1, dx: 20, x: 0, y: 0, z: 0.3, face: -1, pose: 'runs' }], ['she', 0.4, 1.4, { dx: -30 }, 'even'], ['dragon', 0.8, 1.4, { dx: 92 }], ['wings', 1.8, 0, { up: 1, dx: -30 }], ['wings', 1.8, 0.6, { show: 1 }, 'pop'], ['she', 2.2, 0, { pose: 'reaches' }], ['she wings', 2.6, 2.6, { dx: -96, y: -190 }, 'smooth'], [HEADS.join(' '), 4.4, 0.5, { turn: 14 }], ['torrent', 5, 0, { up: 1, dx: 70, show: 1, wide: 0.05 }], ['torrent', 5, 2.2, { wide: 1 }, 'smooth'], ['she wings', 5.4, 1.6, { y: -250 }], ['gape', 7.4, 0, { up: 1, show: 1 }], ['gape', 7.4, 1, { size: 1.5 }, 'pop'], ...thump(7.4, 6), ['torrent', 8.2, 2.4, { dx: -20, wide: 0.04, tall: 0.6 }, 'smooth'], ['torrent', 10.6, 0.2, { show: 0 }], ['gape', 11, 0.8, { size: 0.2 }], ['gape', 11.8, 0.2, { show: 0 }], [HEADS.join(' '), 9, 0.8, { turn: 0 }], ['she wings', 11.4, 2.6, { dx: -290, x: -70, y: -330 }, 'smooth'],
  ] },
  // «The dragon went off to make war on the rest of her children, those who keep God's commands.»
  { verse: '66.12.17', lasts: 7.6, cues: [
    ['she wings', 0, 0, { up: 0 }], ['dragon', 0.2, 2.4, { dx: 330, x: 60 }, 'smooth'], ['sky', 0, 2, 'night'], ['world', 0, 2, { night: 0.3 }], ...LIT.map((name, i) => [name, 2 + i * 0.7, 0.5, { up: 1 }, 'pop']),
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  HEADS.forEach((name, i) => { of(name).turn += 7 * swing(time, 1.9, i * 1.1); }); of('dragon/tail').turn += 5 * swing(time, 1.3); of('dragon/wing').wide = 1 + 0.06 * swing(time, 2); of('sunburst/rays').turn = 5 * swing(time, 0.5); of('throne/light').size *= 1 + 0.03 * swing(time, 1.8);
  FALLEN.forEach((name, i) => { of(name).y += 7 * swing(time, 2.6, i); of(`${name}/tail`).turn = 18 * swing(time, 4, i); }); const s = swing(time, 5); of('wings/l').turn = 20 * s; of('wings/r').turn = -20 * s; if (beat === FLEES) for (const name of ['she', 'wings']) if (of('wings').show > 0.5) of(name).y -= 8 * s;
  if (beat === WAR) ANGELS.forEach((name, i) => { of(name).dx += 8 * swing(time, 2.4, i); }); STARS.forEach((name, i) => { of(`${name}/star`).size *= 1 + 0.16 * swing(time, 2, i); });
}
