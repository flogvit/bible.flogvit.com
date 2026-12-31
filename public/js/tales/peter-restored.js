// Peter by the fire of coals, John 21, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a fire. At one like it he said three times that he did not know him. At this one he is asked three times.

const [NIGHT, MORNING, COALS, ASKED, FOLLOW] = [0, 1, 2, 3, 4];
/** Where the boat lies, and where each of them stands in it. */
const BOAT = { dx: 52, y: -4, z: 0.58, size: 0.66 };
const CREW = { peter: ['peter', -46], john: ['johannes-apostel', -4], thomas: ['tomas', 42], james: ['jakob-sebedeus', 86] };
const NAMES = Object.keys(CREW);
const OTHERS = 'john thomas james';
const prints = ['steps-1', 'steps-2'];
const each = (name) => Array.from({ length: 8 }, (_, i) => `${name}/p${i + 1}`);

export const cast = {
  hills: { is: 'storm-calmed/hills', behind: true, sharp: 0.4 }, shore: { is: 'disciples-called/shore', behind: true, over: 2 }, boat: { is: 'storm-calmed/boat', behind: true, over: 5 }, mast: { is: 'storm-calmed/mast', behind: true, over: 3 }, net: { is: 'disciples-called/net-1', over: 7, sharp: 1.2 }, ring: { is: 'storm-calmed/ring', over: 6 }, haul: { over: 8, sharp: 1.2 }, swim: { behind: true, over: 9 },
  peter: { is: { throws: 'peter.reach:linen,bare', pulls: 'peter.pull:linen,bare', tired: 'peter.sad:linen,bare', stands: 'peter.stand:linen,bare', dressed: 'peter.heart', jumps: 'peter.raise', swims: 'peter.reach', walks: 'peter.walk', drags: 'peter.pull', halts: 'peter.stand', sad: 'peter.sad', sits: 'peter.sitsad', loves: 'peter.heart', kneels: 'peter.plead', leads: 'peter.staff+crook' }, over: 5 },
  ...Object.fromEntries(NAMES.slice(1).map((name) => { const [look] = CREW[name]; return [name, { is: { pulls: `${look}.pull`, stands: `${look}.stand`, tired: `${look}.sad`, points: `${look}.point`, walks: `${look}.walk`, sits: `${look}.sit` }, over: 4 }]; })),
  jesus: { is: { walks: 'jesus.walk', points: 'jesus.point', stands: 'jesus.stand', gives: 'jesus.kneelgive+bread', asks: 'jesus.talk', hands: 'jesus.give+crook', calls: 'jesus.raise' }, over: 8, lit: true, sharp: 1.3, shadow: 28 }, coals: { over: 7, lit: 'halo embers' }, memory: { over: 12, lit: 'fire', sharp: 1.2 },
  lamb: { is: 'a-lambstand', over: 10 }, sheep: { is: 'a-sheep', over: 9 }, flock: { is: 'a-flock', over: 3 }, 'steps-1': { is: 'disciples-called/steps-1', over: 1 }, 'steps-2': { like: 'steps-1', limbs: true, over: 1 },
};

export const first = {
  hills: { z: 2.2 }, shore: { z: 0.6 }, boat: BOAT, 'boat/oar': { show: 0 }, mast: { ...BOAT, z: 0.59 }, 'mast/sail': { show: 0 }, net: { dx: 0, y: -80, z: 0.56, size: 0.2, show: 0 }, ring: { z: 0.57, y: 0, show: 0 }, haul: { dx: 160, y: 34, z: 0.55, size: 0.7, show: 0 }, swim: { z: 0.5, show: 0 },
  ...Object.fromEntries(NAMES.map((name) => [name, { dx: BOAT.dx + CREW[name][1], y: -56, z: 0.585, size: 0.9, face: name === 'peter' ? -1 : 1, pose: 'stands' }])), jesus: { dx: -240, z: 0.22, pose: 'walks' }, coals: { dx: -26, z: 0.17, show: 0 }, memory: { dx: -20, y: -60, z: 0.16, size: 0.2, show: 0 },
  lamb: { dx: 220, z: 0.12, face: -1 }, sheep: { dx: 240, z: 0.26, face: -1 }, flock: { dx: 300, z: 0.4, face: -1 }, ...Object.fromEntries(prints.flatMap((name, i) => [[name, { dx: 0, z: 0.14 + i * 0.06 }], ...each(name).map((print) => [print, { show: 0 }])])), world: { far: 0 }, sky: { is: 'dawn' },
};

/** The net goes out, lies there, and is pulled in again with nothing in it. */
const throws = (at) => [
  ['peter', at, 0, { pose: 'throws' }], ['net', at, 0, { up: 1, show: 1, dx: -8, y: -110, size: 0.2, turn: 20 }], ['net', at + 0.05, 0.7, { dx: -84, y: -176, size: 0.8, turn: -8 }, 'out'], ['net', at + 0.75, 0.45, { y: 0, turn: 0 }, 'fall'], ['ring', at + 1.2, 0, { up: 1, dx: -84, y: 0, show: 0.9, size: 0.3 }], ['ring', at + 1.21, 1, { size: 1.4, show: 0 }, 'out'], ['peter', at + 1.7, 0, { pose: 'pulls' }], ['net', at + 1.7, 0.9, { dx: -10, y: -90, size: 0.34 }], ['net', at + 2.6, 0.2, { show: 0 }],
];
/** Footprints come one by one behind someone who walks. */
const treads = (name, at, over) => each(name).map((print, i) => [print, at + (over * (i + 0.5)) / 8, 0.1, { show: 0.9 }]);
/** He asks, and Peter answers with his hand on his heart. */
const asks = (at) => [['jesus', at, 0, { pose: 'asks', face: 1 }], ['jesus', at + 1.8, 0, { pose: 'stands' }], ['peter', at + 1.8, 0, { pose: 'loves', face: -1 }]];

export const beats = [
  // They went out and got into the boat, but that night they caught nothing.
  { verse: '43.21.3', lasts: 11.6, cues: [
    ['sky', 0, 0.8, 'starry'], ['world', 0, 0.8, { night: 0.2 }], ['hills shore', 0, 0.5, { up: 1 }], ['boat mast', 0.2, 0.5, { up: 1 }], [NAMES.join(' '), 0.3, 0.5, { up: 1 }], ...throws(0.9), ...throws(4), ...throws(7.1), ['sky', 4.4, 2.4, 'deep'], ['john', 3.6, 0, { pose: 'tired' }], ['james', 6.6, 0, { pose: 'tired' }], ['thomas', 7.2, 0, { pose: 'tired' }], ['sky', 8.6, 2.6, 'dawn'], ['world', 8.6, 2.6, { night: 0 }], ['peter', 10, 0, { pose: 'tired' }],
  ] },
  // «Cast the net on the right side of the boat.» Then they were not able to pull it in, because of all the fish. And John said to Peter: «It is the Lord!»
  { verse: '43.21.6-7', lasts: 16.4, cues: [
    ['jesus', 0.1, 0, { up: 1 }], ['jesus', 0.1, 2, { dx: -96 }, 'even'], ['jesus', 2.1, 0, { pose: 'stands' }], ['jesus', 2.7, 0, { pose: 'points' }], ['john thomas james', 3, 0, { pose: 'stands' }], ['peter', 3.2, 0, { pose: 'stands' }],
    ['peter', 4, 0, { face: 1, pose: 'throws' }], ['net', 4, 0, { show: 1, dx: 100, y: -110, size: 0.2, turn: -20 }], ['net', 4.05, 0.7, { dx: 164, y: -170, size: 0.8, turn: 8 }, 'out'], ['net', 4.75, 0.45, { y: -8, turn: 0 }, 'fall'], ['ring', 5.2, 0, { dx: 164, y: -8, show: 0.9, size: 0.3 }], ['ring', 5.21, 1.1, { size: 1.6, show: 0 }, 'out'], ['net', 5.4, 0.4, { show: 0 }], [NAMES.join(' '), 6, 0, { pose: 'pulls', face: 1 }], ['haul', 6, 0, { up: 1, dx: 160 }], ['haul', 6, 0.3, { show: 1 }], ['haul', 6.2, 1.6, { y: -8 }], ['boat mast', 6.2, 1.2, { turn: 5 }], ['jesus', 7, 0, { pose: 'stands' }],
    ['john', 9, 0, { pose: 'points', face: -1 }], ['peter', 9.8, 0, { pose: 'dressed', face: -1 }], ['peter', 11, 0, { pose: 'jumps' }], ['peter', 11, 0.4, { y: -150, dx: -34 }, 'out'], ['peter', 11.4, 0.4, { y: 60, dx: -62, z: 0.52 }, 'fall'], ['boat mast', 11, 0.5, { turn: 2 }], ['ring', 11.7, 0, { dx: -62, y: 0, z: 0.53, show: 1, size: 0.2 }], ['ring', 11.71, 1.2, { size: 1.6, show: 0 }, 'out'], ['swim', 11.7, 0, { up: 1, dx: -62, y: -4, z: 0.51, show: 1 }], ['peter', 11.9, 0, { pose: 'swims' }], ['peter', 11.9, 3, { dx: -14, z: 0.46, y: 46 }, 'even'], ['swim', 11.9, 3, { dx: -14, z: 0.45, y: -14 }, 'even'], ['swim', 14.9, 0.6, { show: 0, y: 30 }], ['peter', 14.9, 0, { pose: 'walks', face: 1 }], ['peter', 14.9, 1.3, { dx: 26, z: 0.3, y: 0, size: 1 }],
  ] },
  // When they came ashore, they saw a fire of coals there, with fish on it, and bread. «Come and eat!»
  { verse: '43.21.9-12', lasts: 16.6, cues: [
    ['swim', 0, 0, { up: 0 }], ['coals', 0, 0, { up: 1 }], ['coals', 0, 0.8, { show: 1 }], ['world', 0, 0, { at: 'coals', up: 96 }], ['world', 0.4, 1.8, { zoom: 1.2 }], ['peter', 0.4, 0, { pose: 'halts' }], ['peter', 1, 0, { face: -1 }], ['memory', 1.8, 0, { up: 1 }], ['memory/fire memory/peter memory/maid memory/rooster', 1.8, 0, { show: 0 }], ['memory', 1.8, 0.9, { show: 0.96, size: 0.94, y: -100, dx: -22 }, 'pop'], ['memory/fire', 2.8, 0.4, { show: 1 }], ['memory/peter', 3.2, 0.4, { show: 1 }], ['memory/maid', 3.8, 0.4, { show: 1 }], ['memory/rooster', 4.8, 0.3, { show: 1 }], ['memory/rooster', 4.8, 0.2, { turn: -16 }], ['memory/rooster', 5.2, 0.3, { turn: 0 }], ['peter', 5.4, 0, { pose: 'sad', face: 1 }], ['world', 7, 1.4, { zoom: 1 }], ['memory', 7, 1.4, { show: 0.4, size: 0.7, y: -120 }],
    ['boat mast', 6.4, 1.8, { dx: 100, y: 22, z: 0.5, turn: 0 }], [OTHERS, 6.4, 1.8, { y: -30, z: 0.505 }], ['john', 6.4, 1.8, { dx: 78 }], ['thomas', 6.4, 1.8, { dx: 124 }], ['james', 6.4, 1.8, { dx: 160 }], ['haul', 6.4, 1.8, { dx: 190, y: 34, z: 0.46 }], ['peter', 8, 0, { pose: 'walks' }], ['peter', 8, 0.9, { dx: 92, z: 0.34 }, 'even'], ['peter', 8.9, 0, { pose: 'drags', face: 1 }], ['peter', 9.2, 2, { dx: 44, z: 0.28 }, 'even'], ['haul', 9.2, 2, { dx: 134, y: 0, z: 0.26, size: 0.8 }, 'even'], [OTHERS, 9.4, 0, { pose: 'walks', face: -1 }], ['john', 9.4, 1.6, { dx: -64, y: 0, z: 0.42, size: 1 }, 'even'], ['thomas', 9.4, 1.5, { dx: -14, y: 0, z: 0.46, size: 1 }, 'even'], ['james', 9.4, 1.4, { dx: 34, y: 0, z: 0.44, size: 1 }, 'even'],
    [OTHERS, 11.4, 0, { pose: 'sits' }, 'smooth', 0.2], ['peter', 11.6, 0, { pose: 'sits', face: -1 }], ['jesus', 12, 0, { pose: 'gives', face: 1 }], ['jesus', 12, 0.5, { dx: -92, z: 0.24 }], ['coals/food', 14, 0.8, { show: 0 }], ['memory', 14, 1, { show: 0.6 }],
  ] },
  // «Simon, son of John, do you love me?» Three times he asked, and three times he said: «Look after my sheep.»
  { verse: '43.21.15-17', lasts: 18.4, cues: [
    [OTHERS, 0, 0.8, { show: 0 }], ['haul', 0, 0.8, { dx: 230 }], ['world', 0.4, 1.6, { zoom: 1.16 }], ['peter', 0.4, 0, { pose: 'halts' }], ['peter', 0.4, 0.8, { dx: 44, z: 0.24 }], ['jesus', 0.4, 0, { pose: 'stands' }], ['memory', 0.4, 1.2, { show: 0.96, size: 0.8, y: -128 }],
    ...asks(1.4), ['memory/rooster', 3.6, 0.8, { show: 0 }], ['lamb', 3.7, 0, { up: 1 }], ['lamb', 3.7, 1.5, { dx: 84 }, 'even'], ...asks(6), ['memory/maid', 8.2, 0.8, { show: 0 }], ['sheep', 8.3, 0, { up: 1 }], ['sheep', 8.3, 1.5, { dx: 116 }, 'even'], ['jesus', 10.4, 0, { pose: 'asks' }], ['peter', 11.5, 0, { pose: 'sad', face: 1 }], ['jesus', 12, 0, { pose: 'stands' }], ['peter', 12.8, 0, { pose: 'kneels', face: -1 }], ['memory/peter memory/fire', 13.4, 0.9, { show: 0 }], ['memory', 13.8, 1.2, { show: 0, y: -190 }], ['flock', 13.8, 0, { up: 1 }], ['flock', 13.8, 2, { dx: 108 }, 'even'], ['jesus', 15.2, 0, { pose: 'hands' }], ['jesus', 15.2, 0.7, { dx: -64 }], ['peter', 16.6, 0, { pose: 'leads', face: 1 }], ['jesus', 16.6, 0, { pose: 'stands' }],
  ] },
  // «Follow me!»
  { verse: '43.21.19', lasts: 9.6, cues: [
    ['memory haul', 0, 0, { up: 0 }], ['world', 0, 1.4, { zoom: 1 }], ['jesus', 0.4, 0, { pose: 'calls' }], ['sky', 0.4, 3, 'morning'], ['jesus', 1.3, 0, { pose: 'walks', face: 1 }], ['jesus', 1.3, 5.4, { dx: 330, x: 150, z: 0.18 }, 'even'], ...prints.map((name) => [name, 0, 0, { up: 1 }]), ...treads('steps-1', 1.6, 4), ['peter', 2.6, 0, { pose: 'leads', face: 1 }], ['peter', 2.6, 4.8, { dx: 330, x: 150, z: 0.24 }, 'even'], ...treads('steps-2', 2.4, 4.4), ['lamb sheep flock', 3, 0, { face: 1 }], ['lamb', 3.2, 4.6, { dx: 330, x: 150 }, 'even'], ['sheep', 3.5, 4.6, { dx: 340, x: 150 }, 'even'], ['flock', 3.8, 4.8, { dx: 380, x: 150 }, 'even'], ['jesus peter lamb sheep flock', 6, 0.7, { show: 0 }, 'smooth', 0.45], ['coals/embers', 3.6, 4, { show: 0.3 }], ['coals/halo', 3.6, 4, { show: 0.2 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('shore/foam').y += 7 * swing(time, 1.1); of('shore/sea').x += 12 * swing(time, 0.5);
  if (beat <= MORNING) { const rock = 1.6 * swing(time, 1.2); of('boat').turn += rock * 0.6; of('mast').turn += rock * 0.6; for (const name of NAMES) if (of(name).size < 1) of(name).y += rock; }
  if (beat === MORNING) { of('swim').x += 4 * swing(time, 6); if (of('peter').pose === 'swims') { of('peter').turn += 5 * swing(time, 6); of('peter').y += 5 * swing(time, 3); } of('haul/fish').y += 2 * swing(time, 12); }
  if (beat >= COALS) { of('coals/embers').size *= 1 + 0.05 * swing(time, 4); of('coals/halo').size *= 1 + 0.04 * swing(time, 2.2); }
  if (beat === COALS || beat === ASKED) { of('memory').y += 3 * swing(time, 1.3); of('memory/fire').size *= 1 + 0.05 * swing(time, 6); }
  if (beat === FOLLOW) for (const [i, name] of ['lamb', 'sheep', 'flock'].entries()) of(name).y += 2 * Math.abs(swing(time, 5, i));
  if (beat === NIGHT) of('net').turn += 2 * swing(time, 3);
}
