// The tenants in the vineyard, Matthew 21,33–42, Mark 12,1–11 and Luke 20,9–18 (docs/claude/vandring.md). Somebody comes to
// the same gate again and again. What is done to the son is done outside the wall, and nobody sees it: his cloak lies there.
import { comes, each, goes, leaves, lent, row, swing, thump, toss } from '../walk-kit.js';

const [MADE, FIRST, MORE, SON, DONE, OTHERS, STONE] = [0, 1, 2, 3, 4, 5, 6];
const [MEN, HAS] = [row('tenant', 3), row('other', 4)];
const LOOKS = ['man5', 'man8', 'man3'], NEW = ['woman2', 'man', 'child', 'old2'];
const FARM = 'ridge groves rows rows-2 earth tower press wall';
const AT = [[-30, 0.3], [12, 0.34], [72, 0.3]];

export const beside = { story: 'lignelsen-om-de-onde-leieboerne', verse: '40.21.33 41.12.1 42.20.9', sky: 'day', land: 'field' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves'], { behind: true, over: 1, sharp: 0.5 }), rows: { is: 'vineyard-workers/rows', behind: true, over: 2, sharp: 0.7 }, 'rows-2': { like: 'rows', behind: true, over: 2, sharp: 0.9 }, earth: { is: 'vineyard-workers/earth', behind: true, over: 3, sharp: 0.6, travels: 100 }, tower: { behind: true, over: 4 }, press: { behind: true, over: 5 }, wall: { behind: true, over: 5, travels: 100 },
  owner: { is: { points: 'rich.point', stands: 'rich.stand', walks: 'rich.walk+staff', gives: 'rich.give', waits: 'rich.heart' }, over: 9, shadow: 30 }, ...each(MEN, (i) => ({ is: { stands: `${LOOKS[i]}.stand`, walks: `${LOOKS[i]}.walk`, cross: `${LOOKS[i]}.cross`, pushes: `${LOOKS[i]}.thrust`, throws: `${LOOKS[i]}.up`, runs: `${LOOKS[i]}.run` }, over: 7, shadow: 30 })),
  servant: { is: { walks: 'servant.walk+basket', stands: 'servant.stand', hurt: 'servant.sad', runs: 'servant.run' }, over: 9, shadow: 30 }, 'servant-2': { is: { walks: 'messenger.walk', stands: 'messenger.stand', hurt: 'messenger.sad', runs: 'messenger.run' }, over: 9, shadow: 30 }, 'servant-3': { is: { walks: 'servant2.walk', stands: 'servant2.stand', hurt: 'servant2.sad', runs: 'servant2.run' }, over: 8, shadow: 30 }, ...each(row('rock', 4), (i) => (i ? { like: 'rock-1', over: 14 } : { is: '#rock', over: 14 })),
  son: { is: { walks: 'groom.walk', stands: 'groom.stand', gives: 'groom.give', led: 'groom.sad' }, over: 9, shadow: 30, lit: true }, plan: { thinks: 'groom.stand > vine@80,112*.9', tail: 'middle', over: 30 }, robe: { over: 6 }, ...each(HAS, (i) => ({ is: { walks: `${NEW[i]}.walk+${i === 1 ? 'hoe' : 'basket'}`, glad: `${NEW[i]}.raise`, gives: `${NEW[i]}.give+fruitbasket` }, over: 8, shadow: 28 })),
  'builder-1': { is: { looks: 'man4.hold', throws: 'man4.reach', lifts: 'man4.pull', amazed: 'man4.raise' }, over: 8, shadow: 30 }, 'builder-2': { is: { looks: 'man6.stand', lifts: 'man6.pull', amazed: 'man6.raise' }, over: 8, shadow: 30 }, corner: { behind: true, over: 4 }, shine: { is: 'jesus-birth/glow', over: 5, lit: true, sharp: 0.5 }, stone: { over: 7 },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.2 }, rows: { z: 0.96 }, 'rows-2': { z: 0.72, dx: 50 }, earth: { z: 0.66 }, tower: { dx: -94, z: 0.58, size: 1.1 }, press: { dx: 104, z: 0.5 }, wall: { dx: -14, z: 0.38 }, owner: { dx: -250, x: -90, z: 0.22 }, ...each(MEN, () => ({ dx: 250, x: 90, z: 0.3, face: -1 })), servant: { z: 0.2 }, 'servant-2': { z: 0.18 }, 'servant-3': { z: 0.24 }, ...each(row('rock', 4), () => ({ z: 0.16, size: 0.2 })),
  son: { z: 0.2 }, plan: { dx: 24, y: -150, z: 0.28, size: 0.1 }, robe: { dx: -58, z: 0.14, size: 0.95, show: 0 }, ...each(HAS, (i) => ({ z: [0.3, 0.22, 0.12, 0.26][i], size: i === 2 ? 0.74 : 1 })), 'builder-1': { dx: -96, z: 0.2 }, 'builder-2': { dx: 104, z: 0.2, face: -1 }, corner: { z: 0.34, show: 0 }, stone: { dx: -52, y: -60, z: 0.22, size: 0.72, show: 0 }, shine: { dx: 0, y: -30, z: 0.335, size: 0.2, show: 0 }, world: { far: 0 }, sky: { is: 'day' },
};

const atGate = (i, at, over = 1) => goes(MEN[i], at, over, { dx: AT[i][0], x: 0, z: AT[i][1] }, 'cross');

export const beats = [
  // «A man planted a vineyard, put a wall around it, dug a winepress and built a tower. He let it to tenants and went away.»
  { verse: '40.21.33 41.12.1 42.20.9', lasts: 12, cues: [
    ['ridge groves earth', 0, 0.5, { up: 1 }], ...comes('owner', 0.3, 1.2, -92, 'points'), ['rows rows-2', 1.6, 0.6, { up: 1 }, 'smooth', 0.3], ['wall', 2.8, 0.7, { up: 1 }], ...thump(3.4, 3), ['press', 4, 0.5, { up: 1 }, 'pop'], ['tower', 4.9, 0.7, { up: 1 }], ...thump(5.5, 3), ['owner', 6.2, 0, { pose: 'stands' }], ...MEN.flatMap((name, i) => [[name, 6 + i * 0.3, 0, { up: 1, pose: 'walks' }], [name, 6 + i * 0.3, 1.4, { dx: [-36, 14, 60][i], x: 0 }, 'even'], [name, 7.4 + i * 0.3, 0, { pose: 'stands' }]]), ['owner', 8, 0, { pose: 'gives' }], ['owner', 9.2, 0, { pose: 'stands' }], ...leaves('owner', 9.8, 2, -1),
  ] },
  // «He sent a servant to them for his share. They beat him and sent him away with nothing.»
  { verse: '40.21.35 41.12.3 42.20.10', lasts: 8.4, cues: [
    ...[0, 1, 2].flatMap((i) => atGate(i, 0.2, 0.8)), ...comes('servant', 0.6, 1.6, -88, 'stands'), ['tenant-1', 3, 0, { pose: 'pushes', face: -1 }], ['tenant-1', 3, 0.2, { dx: -48 }, 'fall'], ...thump(3.2, 5), ['servant', 3.2, 0, { pose: 'hurt', face: -1 }], ['servant', 3.2, 0.3, { dx: -112, turn: -10 }, 'out'], ['servant', 3.6, 0.3, { turn: 0 }], ['tenant-2', 3.8, 0, { pose: 'pushes', face: -1 }], ['servant', 4.6, 2, { dx: -250, x: -110 }, 'even'], ['servant', 6.6, 0, { up: 0 }], ['tenant-1 tenant-2', 5, 0, { pose: 'cross' }], ['tenant-1', 5, 0.5, { dx: -30 }],
  ] },
  // «He sent others, more than before, and they did the same to them.»
  { verse: '40.21.36 41.12.5 42.20.12', lasts: 7.6, cues: [
    ...comes('servant-2', 0.2, 1.3, -84, 'stands'), ...comes('servant-3', 0.5, 1.3, -124, 'stands'), ['tenant-1 tenant-2 tenant-3', 2, 0, { pose: 'throws', face: -1 }, 'smooth', 0.15], ...row('rock', 4).flatMap((name, i) => [...toss(name, 2.2 + i * 0.35, [[-36, 10, 60, -20][i], -120], [[-84, -124, -98, -140][i], -50], 0.5, 46), [name, 2.7 + i * 0.35, 0.4, { y: 0, show: 0 }, 'fall'], [name, 2.2 + i * 0.35, 0.5, { turn: -240 }, 'even']]), ['servant-2', 2.75, 0, { pose: 'hurt', face: -1 }], ['servant-3', 3.1, 0, { pose: 'hurt', face: -1 }], ...leaves('servant-2', 3.8, 1.4, -1, 'runs'), ...leaves('servant-3', 3.6, 1.3, -1, 'runs'), ['tenant-1 tenant-2 tenant-3', 4.4, 0, { pose: 'cross' }, 'smooth', 0.2],
  ] },
  // «Last of all he sent his son. ‹They will respect my son.›»
  { verse: '40.21.37 41.12.6 42.20.13', lasts: 10, cues: [
    ['sky', 0, 3, 'gold'], ['son', 0.4, 0, { up: 1, x: -90, dx: -250, face: 1, pose: 'walks' }], ['son', 0.4, 2.6, { x: 0, dx: -96 }, 'even'], ['son', 3, 0, { pose: 'stands' }], ['son', 3.8, 0, { pose: 'gives' }], ['tenant-1 tenant-2 tenant-3', 3.2, 0, { pose: 'stands' }], ['tenant-1', 4.2, 0, { face: 1 }], ['tenant-3', 4.2, 0, { face: -1 }], ['plan', 4.8, 0, { up: 1, show: 1 }], ['plan', 4.8, 0.35, { size: 1 }, 'pop'], ['plan', 8, 0.3, { size: 0.1, show: 0 }], ['son', 6, 0, { pose: 'stands' }],
  ] },
  // «They took him, threw him out of the vineyard, and killed him.»
  { verse: '40.21.39 41.12.8 42.20.15', lasts: 10, cues: [
    ['sky', 0, 3, 'dusk'], ['world', 0, 3, { night: 0.4 }], ['tenant-1 tenant-2 tenant-3', 0.3, 0, { pose: 'walks', face: -1 }], ['tenant-1', 0.3, 1, { dx: -58, z: 0.22 }, 'even'], ['tenant-2', 0.3, 1.1, { dx: -124, z: 0.3 }, 'even'], ['tenant-3', 0.3, 1.2, { dx: -40, z: 0.34 }, 'even'], ['tenant-1', 1.3, 0, { pose: 'pushes' }], ['tenant-2', 1.4, 0, { pose: 'stands', face: 1 }], ['son', 1.3, 0, { pose: 'led', face: -1 }], ['tenant-1 tenant-2 tenant-3', 2.4, 0, { pose: 'walks', face: -1 }], ['son', 2.4, 2.2, { dx: -280, x: -110 }, 'even'], ['tenant-1', 2.4, 2.4, { dx: -250, x: -110 }, 'even'], ['tenant-2', 2.4, 2, { dx: -310, x: -110 }, 'even'], ['tenant-3', 2.6, 2.4, { dx: -230, x: -110 }, 'even'], ['son tenant-1 tenant-2 tenant-3', 4.9, 0.1, { show: 0 }], ['son', 5, 0, { up: 0 }],
    ['sky', 4.6, 1.2, 'red'], ['world', 5, 1, { night: 0.62 }], ['robe', 5.2, 0, { up: 1, y: -60 }], ['robe', 6, 0.8, { show: 1, y: 0 }, 'smooth'], ['world', 6.4, 0, { at: 'robe', up: 30 }], ['world', 6.6, 3, { zoom: 1.35 }],
  ] },
  // «He will come … and give the vineyard to others.»
  { verse: '40.21.41 41.12.9 42.20.16', lasts: 9, cues: [
    ['world', 0, 1, { zoom: 1, night: 0 }], ['sky', 0, 2, 'morning'], ['owner', 0.6, 0, { up: 1, x: -90, dx: -250, face: 1, pose: 'walks', z: 0.16 }], ['owner', 0.6, 1.7, { x: 0, dx: -124 }, 'even'], ['owner', 2.4, 0, { pose: 'waits' }], ...MEN.flatMap((name, i) => [[name, 1.6 + i * 0.15, 0, { show: 1, dx: [0, 50, 92][i], x: 0, z: 0.44, face: 1, pose: 'runs' }], [name, 1.6 + i * 0.15, 1.5, { dx: 270, x: 120 }, 'even'], [name, 3.2 + i * 0.15, 0, { up: 0 }]]), ['owner', 3.9, 0, { pose: 'points' }],
    ...HAS.flatMap((name, i) => [...comes(name, 4 + i * 0.4, 1.4, [-56, -14, 34, 82][i], i % 2 ? 'walks' : 'gives'), [name, 7 + i * 0.1, 0, { pose: 'glad' }]]), ['robe', 3.2, 1, { show: 0 }],
  ] },
  // «The stone that the builders threw away has become the cornerstone.»
  { verse: '40.21.42 41.12.10 42.20.17', lasts: 10.4, cues: [
    [`rows rows-2 tower press wall owner robe ${HAS.join(' ')}`, 0, 0.5, { up: 0 }], ['builder-1 builder-2 corner stone', 0.3, 0, { up: 1 }], ['corner stone', 0.4, 0.5, { show: 1 }], ['builder-1', 1.4, 0, { pose: 'throws', face: -1 }], ['stone', 1.5, 0.6, { dx: -136, turn: -160 }, 'even'], ['stone', 1.5, 0.3, { y: -90 }, 'out'], ['stone', 1.8, 0.3, { y: 0 }, 'fall'], ...thump(2.1, 4), ['builder-1', 2.6, 0, { pose: 'looks', face: 1 }], ['builder-1 builder-2', 3.6, 0, { face: 1 }], ['builder-2', 3.9, 0, { face: -1 }], ['world', 2.6, 0, { at: 'corner', up: 40 }], ['sky', 3, 3, 'sunrise'],
    ['stone', 4.4, 1.6, { dx: 0, turn: 0 }], ['stone', 4.4, 0.9, { y: -120, size: 1 }, 'out'], ['stone', 5.6, 0.5, { y: 0, z: 0.335 }, 'fall'], ...thump(6.1, 7), ['builder-1 builder-2', 5, 0, { pose: 'lifts' }], ['builder-1 builder-2', 6.3, 0, { pose: 'amazed' }], ['shine', 6, 0, { up: 1 }], ['shine', 6.1, 1, { show: 1, size: 0.9 }, 'pop'], ['world', 6.4, 2.6, { zoom: 1.25 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === SON && since > 4.6 && since < 8) MEN.forEach((name, i) => { of(name).turn = 1.5 * swing(time, 8, i); });
  if (beat === DONE && since > 5.2) of('robe').turn = 0.8 * swing(time, 1.3);
  of('shine').size *= 1 + 0.05 * swing(time, 2.4);
  if (beat === OTHERS && since > 7) HAS.forEach((name, i) => { of(name).y -= 9 * Math.abs(swing(time, 5, i)); });
  if (beat === MORE || beat === FIRST || beat === MADE || beat === STONE) of('tower').turn = 0;
}
