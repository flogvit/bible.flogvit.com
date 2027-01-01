// The seven bowls, Revelation 16 (docs/claude/vandring.md). This time it is not a third. And three times people are shown
// what it is about, and three times they turn away.
import { acts, each, lent, limbs, row, swing, thump } from '../walk-kit.js';

const [SEA, KINGS] = [0, 3];
const FOLK = ['one', 'two', 'three'], MARKS = row('mark', 3), FROGS = row('frog', 3), EAST = row('east', 4), ISLES = row('isle', 4), MOUNTS = row('mount', 3), HAIL = row('hail', 8);

export const beside = { story: 'de-sju-skalenes-dom', verse: '66.16.1', sky: 'day', land: 'sea' };
export const clears = true;

export const cast = {
  strand: { is: 'withered-fig/sea', behind: true, over: 0, sharp: 0.5 }, redband: { behind: true, over: 1 }, ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), pourer: acts('angel', 'pours=reach', { over: 8, lit: true }), tip: { over: 9, lit: true }, ...each(FOLK, (i) => acts(['man4', 'rich', 'woman4'][i], 'stands grieves bends shields=guard shouts=raise', { over: 7 })), ...each(MARKS, (i) => (i ? { like: 'mark-1', over: 10, lit: true } : { is: 'beast-earth/token-1', over: 10, lit: true })), 'fish-1': { is: '#fish@80,80*1.2', over: 4 }, 'fish-2': { like: 'fish-1', over: 4 },
  flow: { behind: true, over: 2 }, altar: { is: 'fifth-sixth-seal/altar', over: 3, lit: true }, hotsun: { over: 3, lit: true }, darkseat: { over: 4, lit: 'glow' }, dragon: { is: 'woman-dragon/dragon', over: 3, sharp: 0.8 }, beast: { is: 'beast-sea/beast', over: 3, sharp: 0.8 }, mild: { is: 'beast-earth/mild', over: 4 }, ...each(FROGS, (i) => (i ? { like: 'frog-1', over: 9 } : { over: 9 })), ...each(EAST, (i) => (i ? { like: 'east-1', over: 6, shadow: 60 } : { is: 'persian.ride+spear^horse@80', over: 6, sharp: 1.1, shadow: 60 })),
  ...each(ISLES, (i) => (i ? { like: 'isle-1', over: 2 } : { over: 2 })), ...each(MOUNTS, (i) => (i ? { like: 'mount-1', over: 1 } : { over: 1 })), babel: { is: 'three-angels/babel', over: 4, lit: 'glow', sharp: 1.1 }, ...each(HAIL, (i) => (i ? { like: 'hail-1', over: 11 } : { is: 'seven-trumpets/hail-1', over: 11 })), bolts: { over: 1, lit: true },
};

export const first = {
  strand: { z: 0.9 }, redband: { y: -86, z: 0.9, show: 0 }, ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, pourer: { dx: -76, y: -330, z: 0.6, size: 1.1, show: 0 }, tip: { dx: -22, y: -396, z: 0.58, size: 0.8, show: 0 }, 'tip/pour': { tall: 0.04, show: 0 }, ...each(FOLK, (i) => ({ dx: [-92, 74, 128][i], z: [0.28, 0.25, 0.31][i], face: i ? -1 : 1 })), ...each(MARKS, (i) => ({ dx: [-84, 66, 120][i], y: -124, z: [0.27, 0.24, 0.3][i], size: 0.5, show: 0 })), 'fish-1': { dx: -60, y: -58, z: 0.88, size: 0.6 }, 'fish-2': { dx: 110, y: -50, z: 0.88, size: 0.5, face: -1 },
  flow: { z: 0.5 }, 'flow/red': { show: 0 }, 'flow/dry': { show: 0 }, altar: { dx: 96, y: -250, z: 0.9, size: 0.56, show: 0 }, 'altar/under': { show: 0 }, hotsun: { dx: 70, y: -470, z: 1, size: 0.7, show: 0 }, darkseat: { dx: 16, z: 0.5, size: 1.1 }, dragon: { dx: -142, z: 0.94, size: 0.8 }, beast: { dx: 6, z: 1, size: 0.8 }, mild: { dx: 128, z: 0.9, size: 0.9, face: -1 }, ...each(FROGS, (i) => ({ dx: [-142, 6, 118][i], y: [-150, -170, -84][i], z: 0.8, size: 0.3, show: 0 })), ...each(EAST, (i) => ({ dx: 330 + i * 30, x: 60, z: 0.44 - i * 0.03, face: -1, size: 0.96 })),
  ...each(ISLES, (i) => ({ dx: -190 + i * 124, y: -40, z: 1, size: 0.8 })), ...each(MOUNTS, (i) => ({ dx: -170 + i * 170, z: 1.3, size: 1.5 })), babel: { dx: 6, z: 0.6, size: 1.1 }, 'babel/dust': { show: 0, size: 0.4 }, ...each(HAIL, (i) => ({ dx: -160 + (i * 97) % 320, y: -800, z: 0.3, size: 1.7 })), bolts: { dx: 0, z: 1.2, size: 1.5 }, ...each(['bolts/a', 'bolts/b', 'bolts/c'], () => ({ show: 0 })), world: { far: 0 }, sky: { is: 'day' },
};
/** An angel comes, and pours out what is in his bowl. */
const pours = (at, dx, lasts = 1.8) => [['pourer tip', at, 0, { up: 1 }], ['pourer', at, 0, { dx: dx - 54 }], ['tip', at, 0, { dx }], ['pourer tip', at, 0.4, { show: 1 }], ['tip/pour', at + 0.5, 0, { show: 1, tall: 0.04 }], ['tip/pour', at + 0.5, 0.6, { tall: 1.3 }, 'fall'], ['tip/pour', at + lasts - 0.4, 0.5, { show: 0 }], ['pourer tip', at + lasts, 0.5, { show: 0 }]];
const PEOPLE = FOLK.join(' '), MARKED = MARKS.join(' '), LAND = 'ridge groves track';

export const beats = [
  // «The first poured out his bowl on the earth: painful sores on those who had the mark of the beast. The second in the sea, and it became blood.»
  { verse: '66.16.1-3', lasts: 11.4, cues: [
    ['strand', 0, 0.5, { up: 1 }], [PEOPLE, 0.3, 0.4, { up: 1 }, 'pop', 0.1], ['fish-1 fish-2', 0.4, 0.4, { up: 1 }], [MARKED, 0.9, 0, { up: 1 }], [MARKED, 0.9, 0.6, { show: 1 }], ...pours(1.2, -6, 2.2), [MARKED, 2.9, 0.6, { size: 0.8 }, 'pop'], ['one', 3, 0, { pose: 'bends' }], ['two', 3.3, 0, { pose: 'grieves' }], ['three', 3.6, 0, { pose: 'bends' }], [MARKED, 2.7, 0.3, { show: 0 }], ...pours(5.6, 40, 2.2), ['redband', 6.8, 0, { up: 1 }], ['redband', 6.8, 2, { show: 1 }], ['fish-1 fish-2', 7.4, 1.4, { turn: 180, y: -94 }], ['sky', 6.6, 2.4, 'dusk'],
  ] },
  // «The third in the rivers and the springs: blood. ‹They have shed the blood of saints and prophets.› And I heard the altar say: Yes, Lord God, true and just are your judgements.»
  { verse: '66.16.4-7', lasts: 8.6, cues: [
    [`strand redband fish-1 fish-2 ${PEOPLE} ${MARKED}`, 0, 0.5, { up: 0 }], ['ridge groves', 0.1, 0.5, { up: 1 }], ['flow', 0.2, 0.5, { up: 1 }], ...pours(0.9, -30, 2.4), ['flow/red', 2.2, 1.6, { show: 1 }], ['flow/clear', 2.2, 1.6, { show: 0 }], ['altar', 4.2, 0, { up: 1 }], ['altar', 4.2, 1, { show: 1 }], ['altar/fire', 5.4, 0.6, { size: 1.4 }, 'pop'], ['altar/fire', 6.2, 0.8, { size: 1 }],
  ] },
  // «The fourth on the sun, and it scorched people. The fifth on the throne of the beast, and its kingdom became dark. And they cursed God, and did not turn.»
  { verse: '66.16.8-11', lasts: 13, cues: [
    ['flow altar', 0, 0.5, { up: 0 }], ['track', 0.1, 0.5, { up: 1 }], ['sky', 0, 0.8, 'noon'], [PEOPLE, 0.2, 0, { pose: 'stands' }], [PEOPLE, 0.3, 0.4, { up: 1 }, 'pop', 0.1], ['hotsun', 0.3, 0, { up: 1 }], ['hotsun', 0.3, 0.6, { show: 1 }], ...pours(1, 74, 2), ['hotsun', 2, 1, { size: 1.24 }, 'pop'], ['sky', 2, 1, 'gold'], [PEOPLE, 2.6, 0, { pose: 'shields' }, 'smooth', 0.2], [PEOPLE, 4.8, 0, { pose: 'shouts' }, 'smooth', 0.2], ['hotsun', 6, 0.7, { show: 0 }], ['sky', 6, 1, 'dusk'], ['darkseat', 6, 0.6, { up: 1 }], ['one', 6, 0.8, { dx: -124 }], ['two', 6, 0.8, { dx: 96 }], ['three', 6, 0.8, { dx: 140 }], ...pours(6.9, 18, 2), ['sky', 8, 0.9, 'silent'], ['world', 8, 1.4, { night: 0.56 }], ['darkseat/glow', 8, 1.4, { show: 0.4 }], [PEOPLE, 8.8, 0, { pose: 'grieves' }, 'smooth', 0.2], [PEOPLE, 10.8, 0, { pose: 'shouts' }, 'smooth', 0.2],
  ] },
  // «The sixth on the great river Euphrates, and its water dried up, to make the road ready for the kings from the east. And I saw three unclean spirits like frogs. They gathered them at the place called Harmageddon.»
  { verse: '66.16.12-16', lasts: 13, cues: [
    [`darkseat hotsun track ${PEOPLE}`, 0, 0.5, { up: 0 }], ['world', 0, 0.8, { night: 0 }], ['sky', 0, 0.8, 'evening'], ['flow', 0.2, 0, { z: 0.5 }], ['flow/red', 0.2, 0, { show: 0 }], ['flow/clear', 0.2, 0, { show: 1 }], ['flow', 0.2, 0.5, { up: 1 }], ...pours(0.9, -30, 2), ['flow/clear', 2, 1.4, { show: 0 }], ['flow/dry', 2, 1.4, { show: 1 }], ...EAST.flatMap((name, i) => [[name, 3.2 + i * 0.5, 0, { up: 1 }], [name, 3.2 + i * 0.5, 3, { dx: -330, x: -60 }, 'even']]), ['sky', 6, 1.4, 'red'], ['dragon beast mild', 6.2, 0.6, { up: 1 }, 'pop', 0.16], [FROGS.join(' '), 7.4, 0, { up: 1 }], ...FROGS.flatMap((name, i) => [[name, 7.5 + i * 0.5, 0.2, { show: 1 }], [name, 7.5 + i * 0.5, 0.9, { dx: [-96, -10, 84][i], y: 0, z: 0.34, size: 0.9 }, 'out'], ...[0, 1, 2].flatMap((n) => [[name, 9.1 + i * 0.16 + n * 0.8, 0.3, { y: -46, dx: [-96, -10, 84][i] + [-40, 0, 40][i] * (n + 1) * 0.6 }, 'out'], [name, 9.4 + i * 0.16 + n * 0.8, 0.3, { y: 0 }, 'fall']])]),
  ] },
  // «The seventh in the air. And a voice said: It is done! Lightning, and an earthquake. The great city was split in three. Every island fled, and the mountains were not to be found. And great hail.»
  { verse: '66.16.17-21', lasts: 13.6, cues: [
    [`dragon beast mild flow groves ${FROGS.join(' ')} ${EAST.join(' ')}`, 0, 0.5, { up: 0 }], [MOUNTS.join(' '), 0.1, 0.5, { up: 1 }], [ISLES.join(' '), 0.2, 0.4, { up: 1 }], ['track', 0.1, 0.5, { up: 1 }], ['babel', 0.3, 0.5, { up: 1 }], ['sky', 0, 0.8, 'storm'], ...pours(0.9, -6, 2), ['bolts', 3, 0, { up: 1 }], ...[['a', 3.1], ['c', 4], ['b', 5]].flatMap(([n, t]) => [[`bolts/${n}`, t, 0.08, { show: 1 }], [`bolts/${n}`, t + 0.3, 0.5, { show: 0 }]]), ...thump(3.6, 10), ...thump(5, 12), ['babel/dust', 5, 1.6, { show: 0.9, size: 1.1 }, 'out'], ['babel/t1', 5, 1, { dx: -46, turn: -12 }, 'fall'], ['babel/t2', 5.1, 1, { dx: -34, turn: -8 }, 'fall'], ['babel/t4', 5.1, 1, { dx: 34, turn: 9 }, 'fall'], ['babel/t5', 5, 1, { dx: 48, turn: 13 }, 'fall'], ['babel/t3', 5.6, 1, { tall: 0.62, turn: -3 }, 'fall'], ['babel/glow', 5, 1, { show: 0 }], ['babel/dust', 7, 1.6, { show: 0 }], ...ISLES.map((name, i) => [name, 6.2 + i * 0.3, 1.1, { y: 60, show: 0 }, 'fall']), ...MOUNTS.map((name, i) => [name, 6.8 + i * 0.4, 1.4, { y: 230, show: 0 }, 'fall']), [HAIL.join(' '), 9, 0, { up: 1 }], ...HAIL.flatMap((name, i) => [[name, 9 + i * 0.3, 0.7, { y: 0 }, 'fall'], [name, 9.7 + i * 0.3, 0.3, { show: 0 }]]), ...thump(9.7, 4), ...thump(10.9, 4),
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  of('pourer').y += 6 * swing(time, 2.2); of('tip').y += 6 * swing(time, 2.2); of('hotsun/rays').turn = 10 * swing(time, 0.8); of('darkseat/glow').size *= 1 + 0.05 * swing(time, 1.6); if (beat === SEA) { of('fish-1').dx += 8 * swing(time, 1.1); of('fish-2').dx -= 8 * swing(time, 1); }
  if (beat === KINGS) { for (const name of ['dragon', 'beast']) limbs(`${name}/h`, 7).forEach((limb, i) => { of(limb).turn = 6 * swing(time, 1.8, i * 1.1); }); EAST.forEach((name, i) => { of(name).y -= 8 * Math.abs(swing(time, 5, i)); }); }
}
