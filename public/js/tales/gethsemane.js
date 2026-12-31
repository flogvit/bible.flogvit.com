// Gethsemane, Luke 22 and Matthew 26, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a cup. He asks for it to be taken away, three times, and then he takes it himself.

const [SORROW, ASKS, SLEEP, TAKES, TAKEN] = [0, 1, 2, 3, 4];
/** The three he takes with him, where they sit down to stay awake. */
const THREE = { peter: ['peter', -118, 0.22], james: ['jakob-sebedeus', -74, 0.32], john: ['johannes-apostel', -140, 0.38] };
const NAMES = Object.keys(THREE);
/** Where he prays, a stone's throw away. */
const [HERE, FAR] = [66, 0.46];
const DROPS = ['sweat-1', 'sweat-2', 'sweat-3', 'sweat-4'];

export const cast = {
  'olive-1': { is: 'resurrection/olive-1', behind: true, over: 1 }, 'olive-2': { like: 'olive-1', limbs: true, behind: true, over: 1 }, 'olive-3': { like: 'olive-1', limbs: true, behind: true, over: 1 }, 'olive-4': { like: 'olive-1', limbs: true, behind: true, over: 1 }, 'olive-5': { like: 'olive-1', limbs: true, behind: true, over: 1 }, moon: { is: 'moon', behind: true, over: 0, lit: true, sharp: 0.8 },
  jesus: { is: { walks: 'jesus.walk', sad: 'jesus.sad', falls: 'jesus.bow', kneels: 'jesus.kneel', begs: 'jesus.plead', bends: 'jesus.bend', stands: 'jesus.stand', opens: 'jesus.raise', holds: 'jesus.hold+cup' }, over: 6, lit: true, sharp: 1.4 }, ...Object.fromEntries(NAMES.map((name) => { const [look] = THREE[name]; return [name, { is: { walks: `${look}.walk`, sits: `${look}.sit`, nods: `${look}.sitsad`, sleeps: `${look}.sleep`, starts: `${look}.stand`, runs: `${look}.run` }, over: 7, shadow: 26 }]; })),
  cup: { behind: true, over: 4, lit: 'bowl', sharp: 1.2 }, 'sweat-1': { over: 9, sharp: 1.3 }, ...Object.fromEntries(DROPS.slice(1).map((name) => [name, { like: 'sweat-1', over: 9, sharp: 1.3 }])), angel: { is: { comes: 'angel.stand', holds: 'angel.give' }, over: 5, lit: true }, glow: { is: 'jesus-birth/glow', over: 2, lit: true, sharp: 0.5 },
  crowd: { behind: true, over: 0, lit: 'fires' }, judas: { is: { walks: 'judas-iskariot.walk', reaches: 'judas-iskariot.reach', stands: 'judas-iskariot.stand' }, over: 8, shadow: 28, lit: true }, 'guard-1': { is: { walks: 'soldier.guard+spear', seizes: 'soldier.reach', leads: 'soldier.pull' }, over: 5, shadow: 28 }, 'guard-2': { is: { walks: 'soldier2.guard+sword', seizes: 'soldier2.reach', leads: 'soldier2.pull' }, over: 9, shadow: 28 }, bound: { is: 'jesus.fold', limbs: false, over: 7, lit: true, sharp: 1.4 }, mantle: { over: 3 }, brand: { is: 'torch', over: 4, lit: true },
};

export const first = {
  'olive-1': { x: -196, z: 0.62, size: 1.5 }, 'olive-2': { x: 206, z: 0.56, size: 1.6 }, 'olive-3': { x: -70, z: 0.92, size: 1.3 }, 'olive-4': { x: 96, z: 1.05, size: 1.2 }, 'olive-5': { x: -330, z: 0.8, size: 1.5 }, moon: { x: 100, y: -450, z: 1.2, size: 1.2, show: 0 }, jesus: { dx: -250, z: 0.28, pose: 'walks' }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: THREE[name][1] - 220, z: THREE[name][2], pose: 'walks' }])),
  cup: { dx: HERE, y: -230, z: 0.56, size: 0.5, show: 0 }, 'cup/shade': { show: 0 }, ...Object.fromEntries(DROPS.map((name) => [name, { dx: HERE, y: -40, z: 0.42, show: 0 }])), angel: { dx: HERE + 54, y: -300, z: 0.5, face: -1, show: 0 }, glow: { dx: HERE + 10, y: -60, z: 0.6, size: 0.7, show: 0 }, crowd: { z: 1, show: 0, y: 40 }, judas: { dx: 240, z: 0.5, face: -1, pose: 'walks' }, 'guard-1': { dx: 260, z: 0.44, face: -1 }, 'guard-2': { dx: 300, z: 0.24, face: -1 }, bound: { dx: 0, z: 0.3, show: 0 }, mantle: { dx: -110, z: 0.2, show: 0 }, brand: { dx: 40, y: -6, z: 0.26, turn: 78, size: 0.7, show: 0 }, world: { far: 0 }, sky: { is: 'night' },
};

/** The moon goes a little further. */
const later = (at, x, y) => [['moon', at, 2.2, { x, y }]];

export const beats = [
  // «My soul is full of sorrow, enough to die of. Stay here, and keep awake with me.»
  { verse: '40.26.38', lasts: 11.6, cues: [
    ['olive-1 olive-2 olive-3 olive-4 olive-5', 0, 0.5, { up: 1 }, 'smooth', 0.06], ['moon', 0, 0, { up: 1 }], ['sky', 0.2, 1, 'starry'], ['moon', 0.2, 1, { show: 1 }], ['world', 0, 1, { night: 0.12 }], [`jesus ${NAMES.join(' ')}`, 0.4, 0, { up: 1 }], ['jesus', 0.4, 2.2, { dx: -26 }, 'even'], ...NAMES.map((name) => [name, 0.4, 2.2, { dx: THREE[name][1] }, 'even']), ['jesus', 2.6, 0, { pose: 'sad', face: -1 }], [NAMES.join(' '), 2.8, 0, { pose: 'sits' }, 'smooth', 0.3], ['jesus', 7, 0, { pose: 'walks', face: 1 }], ['jesus', 7, 2.6, { dx: HERE, z: FAR }, 'even'], ['jesus', 9.6, 0, { pose: 'falls', face: -1 }],
  ] },
  // «Father, if you are willing, take this cup away from me!»
  { verse: '42.22.41-42', lasts: 12, cues: [
    ['cup', 0.6, 0, { up: 1 }], ['cup', 0.6, 1.8, { show: 1, size: 0.8 }], ['cup/shade', 1.6, 1.8, { show: 1 }], ['world', 0.6, 2, { night: 0.3 }], ['jesus', 3.6, 0, { pose: 'begs', face: 1 }], ['cup', 4.6, 0.8, { y: -250 }], ['cup', 6.4, 1, { y: -224, size: 0.94 }], ['jesus', 7.8, 0, { pose: 'kneels' }], ...later(5, 50, -510), ['cup', 10.4, 1.2, { show: 0.35 }],
  ] },
  // He came back to the disciples and found them sleeping. «Could you not keep awake with me for one hour?»
  { verse: '40.26.40-43', lasts: 14.6, cues: [
    ['jesus', 0.2, 0, { pose: 'walks', face: -1 }], ['jesus', 0.2, 1.8, { dx: -34, z: 0.28 }, 'even'], ['james', 0.2, 0, { pose: 'nods' }], ['peter john', 0.2, 0, { pose: 'sleeps' }], ['jesus', 2, 0, { pose: 'stands' }], ['jesus', 3.2, 0, { pose: 'bends' }], ['peter', 3.8, 0, { pose: 'sits' }], ['peter', 3.8, 0.16, { y: -8 }, 'out'], ['peter', 3.96, 0.18, { y: 0 }, 'fall'], ['jesus', 4.6, 0, { pose: 'stands' }], ['jesus', 5.8, 0, { pose: 'walks', face: 1 }], ['jesus', 5.8, 1.8, { dx: HERE, z: FAR }, 'even'], ['jesus', 7.6, 0, { pose: 'falls', face: -1 }], ['peter', 6.8, 0, { pose: 'nods' }], ['james', 7.4, 0, { pose: 'sleeps' }], ['peter', 8.6, 0, { pose: 'sleeps' }], ...later(6.4, -30, -530), ['cup', 7.8, 1, { show: 1 }], ['jesus', 9.8, 0, { pose: 'walks', face: -1 }], ['jesus', 9.8, 1.6, { dx: -30, z: 0.28 }, 'even'], ['jesus', 11.4, 0, { pose: 'stands' }], ['cup', 9.8, 1, { show: 0.35 }], ['jesus', 13, 0, { pose: 'sad' }],
  ] },
  // «But not what I want: let your will be done.» An angel from heaven came to him and gave him strength.
  { verse: '42.22.42-44', lasts: 15.4, cues: [
    ['jesus', 0.2, 0, { pose: 'walks', face: 1 }], ['jesus', 0.2, 1.6, { dx: HERE, z: FAR }, 'even'], ['jesus', 1.8, 0, { pose: 'falls', face: -1 }], ['cup', 1.6, 1.4, { show: 1, size: 1.24, y: -236 }], ['world', 1.6, 1.6, { night: 0.5 }], ...later(1, -110, -510), ['world', 0, 0, { at: 'cup', up: 90 }], ['world', 1.8, 2.6, { zoom: 1.24 }], ...DROPS.flatMap((name, i) => [[name, 3.6 + i * 0.7, 0, { up: 1, show: 1, dx: HERE - 34 + (i % 2) * 14, y: -36 }], [name, 3.6 + i * 0.7, 0.5, { y: 4 }, 'fall'], [name, 4.1 + i * 0.7, 0.4, { show: 0 }]]),
    ['angel glow', 5.4, 0, { up: 1 }], ['angel', 5.4, 1.6, { show: 1, y: 0 }], ['glow', 5.6, 1.8, { show: 0.9, size: 0.9 }], ['angel', 7.2, 0, { pose: 'holds' }], ['angel', 7, 0.6, { dx: HERE + 40 }], ['jesus', 8, 0, { pose: 'kneels', face: 1 }], ['jesus', 9.4, 0, { pose: 'opens' }], ['cup', 9.8, 2, { y: -96, size: 0.2, dx: HERE + 2, z: 0.47 }], ['cup/shade', 9.8, 1.4, { show: 0 }], ['cup', 11.6, 0.2, { show: 0 }], ['jesus', 11.7, 0, { pose: 'holds' }], ['angel', 11.6, 1.2, { show: 0 }], ['glow', 11.8, 1.4, { show: 0.4 }], ['world', 11.8, 1.6, { zoom: 1, night: 0.2 }],
  ] },
  // While he was still speaking, a crowd came. Judas went up to Jesus to kiss him. Then all the disciples left him and fled.
  { verse: '42.22.47', lasts: 19, cues: [
    ['cup angel', 0, 0, { up: 0 }], ['glow', 0, 0.8, { show: 0 }], ['crowd', 0.2, 0, { up: 1 }], ['crowd', 0.2, 1.4, { show: 1 }], ['crowd', 0.2, 3.4, { z: 0.72, y: 0 }], ['jesus', 0.8, 0, { pose: 'walks', face: -1 }], ['jesus', 0.8, 1.8, { dx: -14, z: 0.3 }, 'even'], ['jesus', 2.6, 0, { pose: 'stands' }], [NAMES.join(' '), 2.4, 0, { pose: 'starts' }, 'smooth', 0.24], ['world', 1, 2.4, { night: 0.1 }],
    ['judas', 3, 0, { up: 1 }], ['judas', 3, 2.6, { dx: 44, z: 0.32 }, 'even'], ['guard-1 guard-2', 3.8, 0, { up: 1 }], ['guard-1', 3.8, 2.6, { dx: 104 }, 'even'], ['guard-2', 3.8, 2.8, { dx: 142 }, 'even'], ['judas', 5.6, 0, { pose: 'reaches' }], ['judas', 5.8, 0.7, { dx: 24, z: 0.29 }], ['judas', 8, 0, { pose: 'stands' }], ['judas', 8, 0.9, { dx: 66, z: 0.42 }], ['guard-1', 8.6, 0, { pose: 'seizes' }], ['guard-1', 8.6, 0.5, { dx: 40, z: 0.34 }], ['guard-2', 8.6, 0, { pose: 'seizes' }], ['guard-2', 8.6, 0.6, { dx: 34, z: 0.24 }], ['bound', 9.2, 0, { up: 1, dx: -14, z: 0.3 }], ['bound', 9.2, 0.3, { show: 1 }], ['jesus', 9.3, 0.3, { show: 0 }],
    ['peter', 9.6, 0, { pose: 'runs', face: -1 }], ['peter', 9.6, 1.5, { dx: -330, x: -160 }, 'even'], ['john', 9.8, 0, { pose: 'runs', face: -1 }], ['john', 9.8, 1.6, { dx: -340, x: -160 }, 'even'], ['james', 10, 0, { pose: 'runs', face: -1 }], ['james', 10, 1.7, { dx: -330, x: -160 }, 'even'], ['peter john james', 11, 0.6, { show: 0 }, 'smooth', 0.05], ['mantle', 10, 0, { up: 1 }], ['mantle', 10, 0.3, { show: 1 }], ['guard-1 guard-2', 11, 0, { pose: 'leads', face: 1 }], ['bound', 11.2, 3.4, { dx: 270, z: 0.5 }, 'even'], ['guard-1', 11.2, 3.2, { dx: 330, z: 0.52 }, 'even'], ['guard-2', 11.2, 3.4, { dx: 320, z: 0.44 }, 'even'], ['judas', 11, 0, { pose: 'walks', face: 1 }], ['judas', 11, 2.6, { dx: 330 }, 'even'], ['bound guard-1 guard-2 judas', 14.6, 0.3, { show: 0 }], ['crowd', 12.6, 3, { z: 1.1, show: 0 }], ['brand', 11.6, 0, { up: 1 }], ['brand', 11.6, 0.4, { show: 1 }], ['brand', 14.4, 1.6, { size: 0.3, show: 0 }], ['world', 13, 2.6, { night: 0.3 }], ...later(14, -170, -440),
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  for (const n of [1, 2, 3, 4, 5]) of(`olive-${n}/crown`).turn += 0.9 * swing(time, 0.8, n);
  if (beat === ASKS || beat === TAKES || beat === SLEEP) { of('cup').y += 4 * swing(time, 0.9); of('cup/dark').wide *= 1 + 0.12 * swing(time, 1.6); }
  if (beat === SLEEP || beat === TAKES) for (const [i, name] of NAMES.entries()) if (of(name).pose === 'sleeps') of(name).size *= 1 + 0.012 * swing(time, 1.4, i);
  if (beat === TAKEN) of('crowd').x += 5 * swing(time, 0.7);
  if (beat === SORROW) of('jesus').turn += 0.6 * swing(time, 1.2);
}
