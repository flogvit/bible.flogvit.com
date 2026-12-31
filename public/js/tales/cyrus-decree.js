// Cyrus lets them go home, Ezra 1, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is what was taken. The cups are counted out again, and those who went away on a rope go home without one.

const [DECREE, COUNTED, HOME] = [0, 1, 2];
const RIDERS = ['rider-1', 'rider-2', 'rider-3'];
const VESSELS = ['v4', 'v3', 'v2', 'v1'];
const WEEKS = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8'].map((name) => `marks/${name}`);

export const cast = {
  hall: { is: 'esther/hall', behind: true, over: -3, sharp: 0.7, travels: 30 }, dais: { is: 'esther/dais', behind: true, over: 1 }, carpet: { is: 'esther/carpet', behind: true, over: 2 }, stir: { is: 'ezekiel-dry-bones/borne', over: 3, lit: true }, cyrus: { is: { sleeps: 'kyros.thronesad', sits: 'kyros.throne', speaks: 'kyros.raise', reads: 'kyros.read+openscroll' }, over: 5, shadow: 44 }, scribe: { is: 'scribe2.sit+scroll', over: 6, shadow: 36 }, herald: { is: { blows: 'messenger.blow+trumpet', stands: 'messenger.stand' }, over: 6, shadow: 30 },
  'rider-1': { is: 'messenger.ride+scroll^horse', limbs: false, over: 9, shadow: 60 }, 'rider-2': { is: 'messenger2.ride+scroll^horse', limbs: false, over: 9, shadow: 60 }, 'rider-3': { is: 'servant.ride+scroll^horse', limbs: false, over: 9, shadow: 60 }, desert: { is: 'burning-bush/desert', behind: true, over: -3, sharp: 0.7 }, willows: { is: 'x-willows', behind: true, over: 1 }, old: { is: { sits: 'old2.sitsad', hears: 'old2.sit', glad: 'old2.sitraise' }, over: 7, shadow: 40 }, mother: { is: { sits: 'woman3.sitsad', hears: 'woman3.sit', glad: 'woman3.sitraise' }, over: 7, shadow: 40 }, boy: { is: { waits: 'child2.child', runs: 'child2.childrun', glad: 'child2.childup' }, over: 8, shadow: 22 },
  shelf: { is: 'second-deportation/shelf', over: 3, sharp: 1.2 }, 'god-1': { is: 'idol', behind: true, over: 2, shadow: 40 }, 'god-2': { is: 'x-idol', behind: true, over: 2, limbs: false, shadow: 40 }, treasurer: { is: { points: 'mitredat.point', counts: 'mitredat.read+scroll' }, over: 6, shadow: 34 }, prince: { is: { takes: 'governor.give', stands: 'governor.stand' }, over: 6, shadow: 34 }, chest: { is: 'chestopen', over: 7, shadow: 50 }, marks: { is: 'nehemiah-walls/marks', over: 2, lit: true },
  exiles: { is: 'israel-falls/exiles', over: 5, sharp: 1.1 }, camel: { is: 'camel', over: 7, shadow: 80 }, 'old-2': { is: 'old2.staff+staff', limbs: false, over: 9, shadow: 30 }, 'mother-2': { is: 'woman3.walk', limbs: false, over: 9, shadow: 30 }, load: { is: 'vessels', over: 8, sharp: 1.1 },
};

export const first = {
  hall: { z: 0.94 }, dais: { z: 0.86 }, carpet: { z: 0.84 }, stir: { dx: 0, y: -60, z: 0.72, show: 0, size: 0.9 }, cyrus: { dx: 0, y: -20, z: 0.7, size: 1.15, pose: 'sleeps' }, scribe: { dx: -104, z: 0.34 }, herald: { dx: 112, z: 0.3, face: 1, pose: 'stands' }, 'rider-1': { dx: 0, z: 0.3, face: -1 }, 'rider-2': { dx: 10, z: 0.36 }, 'rider-3': { dx: 330, z: 0.18, face: -1 }, desert: { z: 0.6, wide: 1.2 }, willows: { dx: -30, z: 0.5, size: 1.3 }, old: { dx: -96, z: 0.3 }, mother: { dx: 10, z: 0.26 }, boy: { dx: 74, z: 0.2, face: -1 },
  shelf: { dx: -30, y: -60, z: 0.44, size: 0.9 }, 'god-1': { dx: -176, z: 0.62, size: 2 }, 'god-2': { dx: 168, z: 0.66, size: 1.8 }, treasurer: { dx: -120, z: 0.26, pose: 'counts' }, prince: { dx: 128, z: 0.34, face: -1 }, chest: { dx: 58, z: 0.2, size: 1.1 }, marks: { dx: 0, y: -196, z: 0.5, size: 0.8 }, ...Object.fromEntries(WEEKS.map((name) => [name, { show: 0 }])),
  exiles: { dx: -900, z: 0.44, face: -1 }, 'exiles/rope': { show: 0 }, camel: { dx: -330, z: 0.3, size: 1.3 }, 'old-2': { dx: -330, z: 0.18 }, 'mother-2': { dx: -330, z: 0.2 }, load: { dx: -330, y: -96, z: 0.29, size: 0.8 }, world: { far: 0 }, sky: { is: 'night' },
};

export const beats = [
  // «The Lord, the God of heaven, has told me to build him a house in Jerusalem.»
  { verse: '15.1.2', lasts: 13, cues: [
    ['hall dais carpet', 0, 0.4, { up: 1 }], ['cyrus', 0.1, 0.4, { up: 1 }], ['world', 0, 0, { night: 0.3 }], ['stir', 1, 0, { up: 1 }], ['stir', 1, 0.8, { show: 1 }], ['cyrus', 1.8, 0, { pose: 'sits' }], ['stir', 2.4, 0.8, { show: 0 }], ['world', 2, 1.2, { night: 0 }], ['scribe herald', 2.4, 0.4, { up: 1 }, 'pop', 0.2], ['cyrus', 3.2, 0, { pose: 'speaks' }], ['cyrus', 4.4, 0, { pose: 'reads' }], ['herald', 4.8, 0, { pose: 'blows' }],
    ['hall dais carpet cyrus scribe herald', 6, 0.4, { up: 0 }], ['sky', 6, 0.7, 'dawn'], ['rider-1 rider-2', 6.2, 0, { up: 1 }], ['rider-1', 6.2, 1.5, { dx: -390, z: 0.2 }, 'even'], ['rider-2', 6.3, 1.7, { dx: 460, z: 0.44 }, 'even'], ['rider-1 rider-2', 8.1, 0, { up: 0 }],
    ['desert', 6, 0.4, { up: 1 }], ['willows', 7.4, 0.5, { up: 1 }], ['old mother boy', 7.6, 0.5, { up: 1 }, 'smooth', 0.1], ['sky', 8, 0.8, 'day'], ['rider-3', 8.8, 0, { up: 1 }], ['rider-3', 8.8, 1.4, { dx: 148 }, 'even'], ['old mother', 9.4, 0, { pose: 'hears' }, 'smooth', 0.2], ['boy', 10, 0, { pose: 'glad', jumps: 8 }], ['mother old', 10.8, 0, { pose: 'glad' }, 'smooth', 0.4],
  ] },
  // King Cyrus brought out the vessels of the house of the Lord, and had them counted out.
  { verse: '15.1.8', lasts: 9.6, cues: [
    ['desert willows old mother boy rider-3', 0, 0.4, { up: 0 }], ['hall', 0, 0.4, { up: 1 }], ['god-1 god-2 shelf treasurer', 0.1, 0.4, { up: 1 }], ['prince chest', 0.3, 0.4, { up: 1 }], ['prince', 1, 0, { pose: 'takes' }], ['marks', 0, 0, { up: 1 }], ...VESSELS.flatMap((name, i) => { const at = 1.4 + i * 1.1; const x = [84, 18, -52, -118][i]; return [['treasurer', at - 0.2, 0, { pose: 'points' }], ['treasurer', at + 0.5, 0, { pose: 'counts' }], [`shelf/${name}`, at, 0.35, { y: -46 }, 'out'], [`shelf/${name}`, at, 0.7, { x: 88 - x }], [`shelf/${name}`, at + 0.35, 0.4, { y: 74, show: 0 }, 'fall'], ['chest', at + 0.72, 0.1, { size: 1.18 }], ['chest', at + 0.82, 0.2, { size: 1.1 }], [`${WEEKS[i * 2]} ${WEEKS[i * 2 + 1]}`, at + 0.7, 0.3, { show: 1 }, 'smooth', 0.3]]; }), ['prince', 6.4, 0, { pose: 'stands' }], ['marks', 8, 0.8, { show: 0 }],
  ] },
  // All this Sheshbazzar brought with him when the exiles went up from Babylon to Jerusalem.
  { verse: '15.1.11', lasts: 11.4, cues: [
    ['hall god-1 god-2 shelf treasurer prince chest', 0, 0.4, { up: 0 }], ['sky', 0, 0.9, 'sunrise'], ['desert', 0, 0.4, { up: 1, z: 0.9 }], ['exiles', 0, 0, { up: 1 }], ['exiles', 0, 11.2, { dx: 700 }, 'even'], ['camel load', 0.6, 0, { up: 1 }], ['camel', 0.6, 7, { dx: 340 }, 'even'], ['load', 0.6, 7, { dx: 340 }, 'even'], ['old-2 mother-2 boy', 2, 0, { up: 1 }], ['boy', 1.9, 0, { dx: -330, z: 0.14, pose: 'runs', face: 1, jumps: 0 }], ['old-2', 2, 8, { dx: 260 }, 'even'], ['mother-2', 2.6, 7.6, { dx: 320 }, 'even'], ['boy', 2.4, 2.4, { dx: 40 }, 'even'], ['boy', 4.8, 0, { pose: 'glad', jumps: 9, face: -1 }], ['boy', 6.6, 0, { pose: 'runs', jumps: 0, face: 1 }], ['boy', 6.6, 2.4, { dx: 340 }, 'even'], ['air', 1, 1.4, { birds: 0.7 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === DECREE) of('stir').turn = 4 * swing(time, 1.2);
  if (beat === COUNTED) of('marks').y += 2 * swing(time, 1.4);
  if (beat === HOME) { of('exiles/odd').y = -5 * Math.abs(swing(time, 3.8)); of('exiles/even').y = -5 * Math.abs(swing(time, 3.8, 1.57)); of('camel').y = -3 * Math.abs(swing(time, 3)); of('load').y += -3 * Math.abs(swing(time, 3)); }
}
