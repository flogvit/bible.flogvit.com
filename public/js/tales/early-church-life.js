// The first church, Acts 2, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a table that grows longer and longer, until its end is where you stand.

const [SHARED, BREAD, YOURS] = [0, 1, 2];
/** Those who come, two by two: who, on which side, how far off they sit, and when. The first two live there. */
const ROWS = [
  [['man5', 'woman2'], 2.05, 0], [['old2', 'girl'], 1.46, 2], [['widow', 'greek2'], 1.03, 4.4], [['slave', 'rich'], 0.7, 7.4], [['beggar', 'egyptian2'], 0.43, 11], [['shepherd', 'woman5'], 0.22, 0.8], [['oldwoman', 'child3'], 0.06, 0.4],
];
const seat = (row, side) => `row${row + 1}-${side ? 'r' : 'l'}`;
const EVERY = ROWS.flatMap((_, row) => [seat(row, 0), seat(row, 1)]);
const SMALL = ['girl', 'child3'];
/** Where a new piece of the table is laid: the end of the piece before it. */
const ENDS = [2.4, 1.72, 1.22, 0.84, 0.55, 0.31, 0.13];
/** From the side of the picture, as far off as they are. */
const outside = (z) => 200 * (1 + (z + 0.075) * 0.86);

export const cast = {
  street: { is: 'resurrection/street', behind: true, over: 0, sharp: 0.5, lit: 'w0 w1 w2l w2r w3l w3r open' }, table: { over: 0, sharp: 1.1 }, lamps: { over: 1, lit: true, sharp: 1.1 }, board: { over: 3 }, loaf: { is: 'last-supper/loaf', over: 12, lit: true, sharp: 1.2 }, place: { over: 14, sharp: 1.3 }, glow: { is: 'jesus-birth/glow', over: 0, lit: true, sharp: 0.5 },
  ...Object.fromEntries(ROWS.flatMap(([looks], row) => looks.map((look, side) => [seat(row, side), { is: { sits: SMALL.includes(look) && look === 'child3' ? `${look}.child` : `${look}.sit`, walks: `${look}.walk`, cheers: `${look}.sitraise`, ...(row === 3 && side && { gives: 'rich.give+purse' }), ...(row > 4 && { waves: look === 'child3' ? `${look}.childup` : `${look}.sittalk` }) }, over: 6, shadow: 26 }]))),
};

export const first = {
  street: { dx: 162, z: 2.6, size: 2 }, ...Object.fromEntries(['w0', 'w1', 'w2l', 'w2r', 'w3l', 'w3r'].map((name) => [`street/${name}`, { show: 0 }])), table: { dx: 0, z: 1.25 }, ...Object.fromEntries([2, 3, 4, 5, 6, 7].map((n) => [`table/t${n}`, { show: 0 }])), lamps: { dx: 0, z: 1.24 }, 'lamps/l1': { show: 0 }, 'lamps/l2': { show: 0 }, 'lamps/l3': { show: 0 }, board: { dx: 0, y: -54, z: 1, show: 0 }, loaf: { dx: -60, y: -90, z: 2, show: 0 }, place: { dx: 0, y: -52, z: 0.02, show: 0 }, glow: { dx: 0, y: -60, z: 0.2, size: 0.4, show: 0 },
  ...Object.fromEntries(ROWS.flatMap(([, z, at], row) => [0, 1].map((side) => [seat(row, side), { dx: (side ? 1 : -1) * (row ? outside(z) : 112), z, face: side ? -1 : 1, pose: row ? 'walks' : 'sits' }]))), world: { far: 0 }, sky: { is: 'evening' },
};

/** Two more come, a board is laid at the end of the table, and they sit down at it. */
const comes = (row, at = ROWS[row][2]) => {
  const [, z] = ROWS[row]; const pair = `${seat(row, 0)} ${seat(row, 1)}`;
  return [
    [pair, at, 0, { up: 1, steps: 1 }], [seat(row, 0), at, 1.5, { dx: -112 }, 'even'], [seat(row, 1), at + 0.2, 1.5, { dx: 112 }, 'even'], ['board', at + 0.9, 0, { up: 1, show: 1, z: ENDS[row], dx: outside(ENDS[row]) }], ['board', at + 0.9, 0.7, { dx: 0 }], ['board', at + 1.6, 0.2, { show: 0 }], [`table/t${row + 1}`, at + 1.6, 0.25, { show: 1 }], [pair, at + 2, 0, { steps: 0, pose: 'sits' }, 'smooth', 0.2],
  ];
};

export const beats = [
  // All who believed stayed together and had everything in common. They sold what they owned and shared it out, as anyone had need.
  { verse: '44.2.44-45', lasts: 15.4, cues: [
    ['sky', 0, 0.8, 'gold'], ['street', 0, 0.5, { up: 1 }], ['table', 0.2, 0.4, { up: 1 }], [`${seat(0, 0)} ${seat(0, 1)}`, 0.4, 0.4, { up: 1 }], ...comes(1), ...comes(2), ...comes(3), [seat(3, 1), 9.6, 0, { pose: 'gives' }], [seat(3, 1), 9.6, 0.5, { dx: 84 }], [seat(3, 1), 11, 0, { pose: 'sits' }], [seat(3, 1), 11, 0.4, { dx: 112 }], ...comes(4),
  ] },
  // They broke bread in their homes, and shared their meals with joy.
  { verse: '44.2.46', lasts: 15, cues: [
    ...comes(5), ['sky', 1, 4, 'evening'], ['lamps', 0, 0, { up: 1 }], ['lamps/l1', 3, 0.8, { show: 1 }], ['lamps/l2', 4, 0.8, { show: 1 }], ['lamps/l3', 5, 0.8, { show: 1 }], ...['w1', 'w2l', 'w2r', 'w0', 'w3l', 'w3r'].map((name, i) => [`street/${name}`, 3.4 + i * 0.7, 0.4, { show: 1 }]),
    ['loaf', 5.6, 0, { up: 1 }], ['loaf', 5.6, 0.3, { show: 1 }], ...ROWS.slice(1, 6).flatMap(([, z], i) => [['loaf', 6 + i * 1, 0.6, { dx: i % 2 ? -58 : 58, z: z - 0.02, y: -96 }]]), ...ROWS.slice(0, 6).flatMap((_, row) => [[`${seat(row, 0)} ${seat(row, 1)}`, 6 + row * 1, 0, { pose: 'cheers' }], [`${seat(row, 0)} ${seat(row, 1)}`, 8.4 + row * 1, 0, { pose: 'sits' }]]), ['loaf', 11.4, 0.4, { show: 0 }],
  ] },
  // And day by day the Lord added to their number those who were being saved.
  { verse: '44.2.47', lasts: 13.4, cues: [
    ['loaf', 0, 0, { up: 0 }], ...comes(6), ['glow', 2.4, 0, { up: 1 }], ['glow', 2.8, 2, { show: 0.7, size: 0.7 }], [seat(6, 1), 4, 0, { pose: 'waves' }], ['place', 4.4, 0, { up: 1, y: -90 }], ['place', 4.4, 0.3, { show: 1 }], ['place', 4.5, 0.5, { y: -52 }, 'fall'], ['world', 0, 0, { at: 'place', up: 40 }], ['world', 5.4, 4, { zoom: 1.24 }], [seat(6, 0), 6, 0, { pose: 'waves' }], [seat(5, 0), 7, 0, { pose: 'waves' }], [seat(5, 1), 7.8, 0, { pose: 'waves' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  for (const [i, name] of EVERY.entries()) if (of(name).pose !== 'walks') of(name).turn += 0.9 * swing(time, 1.3, i * 1.7);
  if (beat >= BREAD) for (const [i, name] of ['lamps/l1', 'lamps/l2', 'lamps/l3'].entries()) of(name).size *= 1 + 0.02 * swing(time, 6, i);
  if (beat === YOURS) of('glow').size *= 1 + 0.05 * swing(time, 1.8);
  if (beat === SHARED) of('board').turn += 2 * swing(time, 8);
}
