// The dream of the tree, Daniel 4 (docs/claude/vandring.md). There is room for everybody under it. It is cut down, and the
// roots are left. What brings the king back is that he looks up.
import { acts, each, row, swing, thump } from '../walk-kit.js';

const [GROWS, CUT, WILD] = [0, 1, 2];
const BIRDS = row('bird', 5), DEW = row('dew', 6), SEASONS = ['day', 'dusk', 'night', 'dawn', 'day', 'evening', 'starry'];

export const beside = { story: 'nebukadnesars-drom-om-treet-og-ydmykelsen', verse: '27.4.7', sky: 'dawn', land: 'hills' };
export const clears = true;

export const cast = {
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, groves: { is: 'prodigal-son/groves', behind: true, over: 1, sharp: 0.5 }, track: { is: 'prodigal-son/track', behind: true, over: 2, sharp: 0.5 }, worldtree: { over: 4, sharp: 1.4 }, ...each(BIRDS, (i) => (i ? { like: 'bird-1', over: 7 } : { is: '#birds2@80,80', over: 7 })), deer: { is: '#deer@80,110', over: 6 }, lion: { is: '#lion@80,110', over: 6 }, sheep: { is: 'a-sheep', over: 6 }, watcher: acts('angel', 'points speaks', { over: 9, lit: true }), axes: { over: 10 },
  babel: { is: 'three-angels/babel', over: 2, lit: 'glow', sharp: 0.9 }, parapet: { behind: true, over: 5, sharp: 0.5 }, king: acts('nebukadnesar', 'walks raises=raise shields=guard stands looks=up kneels=plead', { over: 8 }), crown: { is: 'crown', over: 9 }, beam: { is: 'saul-conversion/shaft', over: 7, lit: true, sharp: 0.5 }, wildking: { over: 8 }, ox: { is: 'ox@80,110', over: 6 }, 'ox-2': { like: 'ox', over: 6 }, ...each(DEW, (i) => (i ? { like: 'dew-1', over: 9, lit: true } : { over: 9, lit: true })), noble: acts('babylonian', 'kneels=plead', { over: 7 }), noble2: acts('babylonian2', 'kneels=plead', { over: 7 }),
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, worldtree: { dx: 0, z: 0.5, size: 1.06 }, 'worldtree/band': { show: 0 }, 'worldtree/trunk': { tall: 0.1, wide: 0.4, y: 25 }, 'worldtree/crown': { size: 0.1, y: 194, show: 0 }, 'worldtree/fruits': { show: 0 }, ...each(BIRDS, (i) => ({ dx: i % 2 ? 300 : -300, x: i % 2 ? 60 : -60, y: -300 - i * 24, z: 0.48, size: 0.8, face: i % 2 ? -1 : 1 })), deer: { dx: 300, x: 60, z: 0.4, face: -1 }, lion: { dx: -300, x: -60, z: 0.42, size: 1.2 }, sheep: { dx: 260, x: 60, z: 0.34, face: -1 }, watcher: { dx: 90, y: -760, z: 0.44, size: 1.1, face: -1 }, axes: { dx: 76, y: -60, z: 0.42, size: 1.1, turn: 30, show: 0 },
  babel: { dx: 0, z: 1.1, size: 1.24 }, 'babel/dust': { show: 0 }, parapet: { y: 176, z: 0.44 }, king: { dx: -110, z: 0.3, pose: 'walks' }, crown: { dx: 0, y: -160, z: 0.29, size: 0.5, show: 0 }, beam: { dx: 10, y: 0, z: 0.34, show: 0 }, wildking: { dx: 10, z: 0.32, size: 1.1 }, ox: { dx: -110, z: 0.42 }, 'ox-2': { dx: 120, z: 0.44, face: -1 }, ...each(DEW, (i) => ({ dx: -70 + i * 30, y: -180 - (i % 3) * 40, z: 0.3, show: 0 })), noble: { dx: -96, z: 0.34 }, noble2: { dx: 104, z: 0.34, face: -1 }, world: { far: 0 }, sky: { is: 'dawn' },
};
const LAND = 'ridge groves track';

export const beats = [
  // «I saw a tree in the middle of the earth. It grew until its top reached heaven. Its leaves were beautiful, and there was food on it for everybody. The animals found shade under it, and the birds lived in its branches.»
  { verse: '27.4.7-9', lasts: 13, cues: [
    [LAND, 0, 0.5, { up: 1 }], ['worldtree', 0.4, 0.4, { up: 1 }], ['worldtree/stump', 0, 0, { size: 0.4 }], ['worldtree/stump', 0.6, 4.6, { size: 1 }, 'smooth'], ['worldtree/trunk', 0.6, 4.6, { tall: 1, wide: 1, y: 0 }, 'smooth'], ['worldtree/crown', 0.6, 4.6, { y: 0 }, 'smooth'], ['worldtree/crown', 0.9, 0.4, { show: 1 }], ['worldtree/crown', 0.9, 4.9, { size: 1 }, 'smooth'], ['sky', 2, 5, 'day'], ['worldtree/fruits', 6, 0.9, { show: 1 }], [BIRDS.join(' '), 5, 0, { up: 1 }], ...BIRDS.map((name, i) => [name, 5.2 + i * 0.4, 2, { dx: [-84, 84, -30, 40, 4][i], x: 0, y: [-300, -320, -380, -350, -430][i] }, 'out']), ['deer lion sheep', 6, 0, { up: 1 }], ['lion', 6.2, 3, { dx: -96, x: 0 }, 'even'], ['deer', 6.8, 2.6, { dx: 110, x: 0 }, 'even'], ['sheep', 7.4, 2.6, { dx: 62, x: 0 }, 'even'],
  ] },
  // «A holy watcher came down from heaven: Cut down the tree and strip off its leaves! But leave the stump and its roots in the earth, with a band of iron and bronze.»
  { verse: '27.4.10-14', lasts: 13, cues: [
    ['watcher', 0.4, 0, { up: 1 }], ['watcher', 0.5, 1.8, { y: -330 }, 'out'], ['sky', 1, 2, 'storm'], ['axes', 3, 0, { up: 1 }], ['axes', 3, 0.4, { show: 1 }], ...[3.6, 4.5, 5.4].flatMap((t) => [['axes', t, 0.28, { turn: -56, dx: 40 }, 'fall'], ...thump(t + 0.28, 5), ['axes', t + 0.4, 0.4, { turn: 30, dx: 76 }]]), ['lion', 4.2, 1.6, { dx: -300, x: -60 }, 'fall'], ['deer sheep', 4.4, 1.6, { dx: 300, x: 60 }, 'fall'], ['lion', 4.2, 0, { face: -1 }], ['deer sheep', 4.4, 0, { face: 1 }], ...BIRDS.map((name, i) => [name, 4.8 + i * 0.12, 1.6, { dx: i % 2 ? 330 : -330, x: i % 2 ? 60 : -60, y: -560 }, 'fall']), ['worldtree/trunk', 6.2, 1.5, { turn: 88 }, 'fall'], ['worldtree/crown', 6.2, 1.5, { turn: 88, dx: 190, y: 190 }, 'fall'], ['worldtree/fruits', 6.2, 1, { turn: 60, dx: 130, y: 130, show: 0 }, 'fall'], ...thump(7.7, 10), ['worldtree/crown worldtree/trunk', 8.6, 1, { show: 0 }], ['axes', 7, 0.6, { show: 0 }], ['worldtree/band', 9.8, 0.3, { show: 1 }, 'pop'], ['sky', 9, 3, 'dusk'], ['watcher', 10.6, 1.6, { y: -760 }, 'fall'],
  ] },
  // «Is this not great Babylon, which I have built? The words were still in the king's mouth when a voice came from heaven. He was driven away from people and ate grass like oxen, and was wet with the dew, until his hair was like eagles' feathers. Seven times passed over him.»
  { verse: '27.4.25-30', lasts: 19, cues: [
    [`${LAND} worldtree watcher axes deer lion sheep ${BIRDS.join(' ')}`, 0, 0.5, { up: 0 }], ['ridge', 0.1, 0.5, { up: 1 }], ['babel', 0.2, 0.5, { up: 1 }], ['parapet', 0.2, 0.5, { up: 1 }], ['king', 0.4, 0.4, { up: 1 }], ['king', 0.8, 1.8, { dx: 0 }, 'even'], ['king', 2.7, 0, { pose: 'raises' }], ['beam', 4.6, 0, { up: 1 }], ['beam', 4.6, 0.6, { show: 0.8 }], ['king', 5.2, 0, { pose: 'shields' }], ['crown', 5.4, 0, { up: 1 }], ['crown', 5.4, 0.2, { show: 1 }], ['crown', 5.6, 1, { y: 30, dx: 60, turn: 130 }, 'fall'], ...thump(6.4, 4), ['babel parapet king crown beam', 7, 0.6, { up: 0 }], ['groves track', 7.1, 0.5, { up: 1 }], ['ox ox-2 wildking', 7.4, 0.5, { up: 1 }], [DEW.join(' '), 8, 0, { up: 1 }], ...DEW.flatMap((name, i) => [0, 3.6, 7.2].flatMap((d) => [[name, 8.2 + d + i * 0.2, 0, { y: -190 - (i % 3) * 40, show: 0 }], [name, 8.2 + d + i * 0.2, 0.3, { show: 0.9 }], [name, 8.2 + d + i * 0.2, 1.3, { y: -50 }, 'fall'], [name, 9.4 + d + i * 0.2, 0.2, { show: 0 }]])), ...SEASONS.map((sky, i) => ['sky', 7.4 + i * 1.6, 0.9, sky]),
  ] },
  // «When the time was over, I, Nebuchadnezzar, lifted my eyes to heaven, and my reason came back to me. I praised him who lives for ever.»
  { verse: '27.4.31-34', lasts: 11, cues: [
    [DEW.join(' '), 0, 0, { up: 0 }], ['sky', 0, 1.6, 'dawn'], ['beam', 0.4, 0, { up: 1, show: 0 }], ['wildking/head', 1, 1.6, { turn: -34 }], ['beam', 2, 1.6, { show: 0.8 }], ['king', 3.6, 0, { up: 1, dx: 10, z: 0.31, pose: 'looks', show: 0 }], ['king', 3.6, 1.2, { show: 1 }], ['wildking', 3.8, 1.2, { show: 0 }], ['ox ox-2', 4.4, 1.6, { show: 0 }], ['sky', 4, 3, 'morning'], ['noble noble2', 6, 0.4, { up: 1 }, 'pop', 0.14], ['king', 6.6, 0, { pose: 'raises' }], ['king', 8.8, 0, { pose: 'kneels' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, of }) {
  if (beat === GROWS) { of('worldtree/crown').turn += 0.8 * swing(time, 1); of('worldtree/fruits').turn += 0.8 * swing(time, 1); } BIRDS.forEach((name, i) => { of(name).y += 4 * swing(time, 2.4, i); }); if (beat === CUT) of('watcher').y += 6 * swing(time, 2.2); if (beat === WILD) of('wildking/head').turn += 12 * Math.max(0, swing(time, 1.3)); of('ox').turn = 0.8 * swing(time, 1); of('ox-2').turn = 0.8 * swing(time, 0.9, 1);
}
