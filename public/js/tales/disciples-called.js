// The first disciples, Matthew 4, as they are told at their stop on the walk (docs/claude/vandring.md).
// What goes through it is a net and a row of footprints. They let go of the one, and follow the other.


const [CAST, FOLLOW, FATHER, SHORE] = [0, 1, 2, 3];
const fisher = (look) => ({ is: { throws: `${look}.reach`, pulls: `${look}.pull`, stands: `${look}.stand`, asks: `${look}.heart`, walks: `${look}.walk`, sits: `${look}.sit`, mends: `${look}.sittalk`, turns: `${look}.give`, waves: `${look}.point` }, over: 5, shadow: 0 });
const prints = [1, 2, 3, 4, 5].map((n) => `steps-${n}`);
const each = (name) => Array.from({ length: 8 }, (_, i) => `${name}/p${i + 1}`);

export const cast = {
  hills: { is: 'storm-calmed/hills', behind: true, sharp: 0.4 }, shore: { behind: true, over: 2 }, boat: { is: 'storm-calmed/boat', behind: true, over: 5 }, mast: { is: 'storm-calmed/mast', behind: true, over: 3 }, 'net-1': { over: 7, sharp: 1.2 }, ring: { is: 'storm-calmed/ring', over: 6 }, mending: { over: 8 }, bow: { is: 'fish', over: 8 }, 'bow-2': { like: 'bow', over: 8 },
  'steps-1': { over: 1 }, ...Object.fromEntries(prints.slice(1).map((name) => [name, { like: 'steps-1', limbs: true, over: 1 }])), jesus: { is: { walks: 'jesus.walk', stands: 'jesus.stand', calls: 'jesus.talk' }, over: 10, lit: true, sharp: 1.3, shadow: 28 },
  peter: fisher('peter'), andrew: fisher('andreas'), james: fisher('jakob-sebedeus'), john: fisher('johannes-apostel'), father: { is: { mends: 'old3.sittalk', sits: 'old3.sitsad', holds: 'old3.hold+net', lifts: 'old3.raise', stands: 'old3.stand' }, over: 4 }, catch: { over: 14, sharp: 1.3 },
};

export const first = {
  hills: { z: 2.2 }, 'hills/lights': { show: 0 }, shore: { z: 0.6 }, boat: { dx: 0, y: -4, z: 0.58, size: 0.66, show: 0 }, 'boat/oar': { show: 0 }, mast: { dx: 0, y: -4, z: 0.59, size: 0.66, show: 0 }, 'mast/sail': { show: 0 }, 'net-1': { dx: -40, y: -70, z: 0.4, size: 0.24, show: 0 }, ring: { z: 0.42, y: 0, show: 0 }, mending: { dx: 28, y: -48, z: 0.57, size: 0.66, show: 0 }, bow: { dx: 0, z: 0.4, size: 0.5, show: 0 }, 'bow-2': { dx: 0, z: 0.4, size: 0.4, show: 0 },
  ...Object.fromEntries(prints.flatMap((name, i) => [[name, { dx: 0, y: 0, z: [0.16, 0.2, 0.12, 0.24, 0.08][i] }], ...each(name).map((print) => [print, { show: 0 }])])), jesus: { dx: -250, z: 0.18, pose: 'walks' }, peter: { dx: -106, y: 44, z: 0.42, pose: 'stands' }, andrew: { dx: 28, y: 44, z: 0.46, face: -1, pose: 'stands' },
  james: { dx: 6, y: -56, z: 0.585, size: 0.9, pose: 'mends', show: 0 }, john: { dx: 56, y: -56, z: 0.585, size: 0.9, pose: 'mends', face: -1, show: 0 }, father: { dx: -46, y: -56, z: 0.585, size: 0.9, show: 0 }, catch: { dx: 14, y: -330, z: 0.24, size: 0.1, show: 0 }, world: { far: 0 }, sky: { is: 'morning' },
};

/** Footprints come one by one behind someone who walks. */
const treads = (name, at, over) => each(name).map((print, i) => [print, at + (over * (i + 0.5)) / 8, 0.1, { show: 0.9 }]);
/** The net flies out over the water, and lies there. */
const throws = (at) => [
  ['peter', at, 0, { pose: 'throws' }], ['net-1', at, 0, { up: 1, show: 1, dx: -78, y: -84, size: 0.2, turn: -30 }], ['net-1', at + 0.05, 0.7, { dx: -34, y: -132, size: 0.86, turn: 6 }, 'out'], ['net-1', at + 0.75, 0.45, { y: 6, turn: 0 }, 'fall'], ['ring', at + 1.2, 0, { up: 1, dx: -34, show: 0.9, size: 0.3 }], ['ring', at + 1.21, 1.2, { size: 1.6, show: 0 }, 'out'], ['net-1', at + 1.2, 0.9, { show: 0.25 }],
];

export const beats = [
  // As he walked by the Sea of Galilee, he saw two brothers, Simon and Andrew, casting a net into the sea, for they were fishermen.
  { verse: '40.4.18 41.1.16', lasts: 11.4, cues: [
    ['hills shore', 0, 0.5, { up: 1 }], ['peter andrew', 0.3, 0.4, { up: 1 }], ['air', 0, 1, { birds: 0.5 }], ...throws(1), ['peter andrew', 3, 0, { pose: 'pulls' }], ['net-1', 3, 1.1, { show: 1, dx: -58, y: -30, size: 0.4 }], ['bow', 3.4, 0, { up: 1, dx: -50, y: -28 }], ['bow', 3.4, 0.3, { show: 1 }], ['bow-2', 3.6, 0, { up: 1, dx: -36, y: -20 }], ['bow-2', 3.6, 0.3, { show: 1 }], ['net-1 bow bow-2', 4.6, 0.3, { show: 0 }], ['peter andrew', 4.8, 0, { pose: 'stands' }], ...throws(5.6),
    ...prints.map((name) => [name, 0, 0, { up: 1 }]), ['jesus', 4.6, 0, { up: 1 }], ['jesus', 4.6, 4, { dx: 108 }, 'even'], ...treads('steps-1', 5.2, 3.4), ['jesus', 8.6, 0, { pose: 'stands', face: -1 }],
  ] },
  // «Follow me, and I will make you fishers of people.»
  { verse: '40.4.19 41.1.17', lasts: 13, cues: [
    ['jesus', 0.3, 0, { pose: 'calls' }], ['peter', 1.2, 0, { pose: 'stands', face: 1 }], ['andrew', 1.4, 0, { pose: 'stands', face: 1 }], ['catch', 1.8, 0, { up: 1, show: 1 }], ['catch', 1.8, 0.8, { size: 1.04 }, 'pop'], ...[1, 2, 3, 4, 5, 6, 7].flatMap((n) => [[`catch/l${n}`, 1.8, 0, { size: 0 }], [`catch/l${n}`, 2.6 + n * 0.3, 0.4, { size: 1 }, 'pop']]), ['peter', 4.4, 0, { pose: 'asks' }], ['andrew', 5, 0, { face: -1 }], ['peter', 5.6, 0, { face: 1 }], ['catch', 7.4, 0.7, { show: 0, size: 0.8, y: -290 }],
    ['net-1', 7.8, 0, { show: 0.9, dx: -84, y: -62, size: 0.4, turn: 0 }], ['peter', 7.8, 0, { pose: 'turns' }], ['net-1', 8.6, 1.3, { y: 60, turn: 14 }, 'fall'], ['net-1', 9.4, 0.6, { show: 0 }], ['ring', 9.4, 0, { dx: -84, show: 0.9, size: 0.2 }], ['ring', 9.41, 1.3, { size: 1.2, show: 0 }, 'out'], ['peter andrew', 10, 0, { pose: 'walks', face: 1 }], ['peter', 10, 1.6, { dx: 6, y: 0, z: 0.24 }, 'even'], ['andrew', 10, 1.4, { dx: 52, y: 0, z: 0.32 }, 'even'], ['jesus', 10.6, 0, { pose: 'stands' }], ['peter andrew', 11.6, 0, { pose: 'stands' }],
  ] },
  // He saw two other brothers, James and John, in the boat with their father Zebedee, mending their nets. And he called them.
  { verse: '40.4.21 41.1.19-20', lasts: 13.6, cues: [
    ['catch', 0, 0, { up: 0 }], ['steps-1', 0.2, 2.4, { dx: -330 }, 'even'], ['jesus peter andrew', 0.2, 0, { pose: 'walks', face: 1 }], ['jesus', 0.2, 2.4, { dx: 126 }, 'even'], ['peter', 0.2, 2.4, { dx: -122, z: 0.2 }, 'even'], ['andrew', 0.2, 2.4, { dx: -160, z: 0.3 }, 'even'], ['boat mast', 0.4, 0, { up: 1, dx: 420, show: 1 }], ['james john father', 0.4, 0, { up: 1, show: 1 }], ['james', 0.4, 0, { dx: 426 }], ['john', 0.4, 0, { dx: 476 }], ['father', 0.4, 0, { dx: 374 }], ['mending', 0.4, 0, { up: 1, dx: 448, show: 1 }],
    ['boat mast', 0.4, 2.2, { dx: 0 }, 'even'], ['james', 0.4, 2.2, { dx: 6 }, 'even'], ['john', 0.4, 2.2, { dx: 56 }, 'even'], ['father', 0.4, 2.2, { dx: -46 }, 'even'], ['mending', 0.4, 2.2, { dx: 28 }, 'even'], ['jesus peter andrew', 2.7, 0, { pose: 'stands' }], ['steps-1', 2.7, 0, { up: 0 }],
    ['jesus', 5, 0, { pose: 'calls', face: -1 }], ['james', 6.2, 0, { pose: 'sits' }], ['john', 6.5, 0, { pose: 'sits' }], ['james', 7.4, 0, { pose: 'stands' }], ['john', 7.8, 0, { pose: 'stands' }], ['mending', 7.6, 0.8, { y: -44, dx: -10, size: 0.5 }], ['father', 8, 0, { pose: 'sits' }], ['james', 9, 0, { pose: 'asks', face: -1 }], ['john', 9.4, 0, { pose: 'asks', face: -1 }], ['father', 10.6, 0, { pose: 'stands' }],
  ] },
  // At once they left the boat and their father, and followed him.
  { verse: '40.4.22 41.1.20', lasts: 15.4, cues: [
    ['james', 0.3, 0, { pose: 'turns' }], ['father', 1, 0, { pose: 'holds' }], ['mending', 0.9, 0.3, { show: 0 }], ['john', 1.6, 0, { pose: 'walks', face: 1 }], ['john', 1.6, 1.3, { dx: 74, y: 0, z: 0.34, size: 1 }], ['john', 2.9, 0, { pose: 'stands' }], ['james', 2.6, 0, { pose: 'walks', face: 1 }], ['james', 2.6, 1.3, { dx: 26, y: 0, z: 0.3, size: 1 }], ['james', 3.9, 0, { pose: 'turns', face: -1 }], ['father', 4.8, 0, { pose: 'lifts' }], ['james', 5.8, 0, { pose: 'stands', face: 1 }], ['jesus', 5.6, 0, { pose: 'stands' }],
    ['jesus peter andrew james john', 6.6, 0, { pose: 'walks', face: 1 }], ['boat mast', 6.6, 7.4, { dx: -96 }, 'even'], ['father', 6.6, 7.4, { dx: -142 }, 'even'], ['mending', 6.6, 0, { up: 0 }], ['jesus', 6.6, 1.4, { dx: 78 }], ['peter', 6.6, 1.4, { dx: 30, z: 0.2 }], ['andrew', 6.6, 1.4, { dx: -18, z: 0.28 }], ['james', 6.6, 1.4, { dx: -66, z: 0.22 }], ['john', 6.6, 1.4, { dx: -112, z: 0.3 }], ['father', 9.4, 0, { pose: 'holds' }], ['sky', 7, 3, 'gold'],
    ...prints.flatMap((name, i) => [[name, 6.6, 0, { up: 1, dx: 60 - i * 10, x: 0 }], ...each(name).map((print, n) => [print, 6.6, 0, { show: 0 }])]), ...prints.flatMap((name) => treads(name, 7.4, 5)), [prints.join(' '), 7.4, 6.6, { dx: -90 }, 'even'], ['jesus peter andrew james john', 9.6, 4.6, { dx: 330 }, 'even', 0.25], ['jesus peter andrew james john', 14.4, 0.4, { show: 0 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('shore/foam').y += 7 * swing(time, 1.1); of('shore/sea').x += 12 * swing(time, 0.5);
  const rock = 1.4 * swing(time, 1.2);
  for (const name of ['boat', 'mast', 'james', 'john', 'father', 'mending']) if (of(name).y < 9 && (name === 'boat' || name === 'mast' || of(name).y < -8)) of(name).y += 2 * rock;
  of('boat').turn += 0.7 * rock; of('mast').turn += 0.7 * rock;
  if (beat === FOLLOW) { of('catch').turn += 2.4 * swing(time, 1.3); of('catch').y += 5 * swing(time, 1.1); }
  if (beat === FATHER) { of('mending').turn += 1.6 * swing(time, 2.4); }
  if (beat === CAST || beat === SHORE) of('net-1').turn += 2 * swing(time, 2);
}
