// The man from Ethiopia, Acts 8, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is what he reads: a lamb that makes no sound. He does not understand it, until someone gets up into the wagon with him.
import { aboard } from '../walk-kit.js';

const [READS, RUNS, TELLS, WATER, GLAD] = [0, 1, 2, 3, 4];
/** Where the wagon is in the picture, and how large. */
const WAGON = { dx: -74, z: 0.42, size: 0.8 };
/** Where they sit in it, in its own drawing. */
const [HIS, BESIDE, REINS] = [[-46, -50], [34, -50], [96, -46]];
/** What stands along the road, and goes by. */
const ALONG = { 'bush-1': [60, 0.62, 0.8], 'bush-2': [480, 0.7, 0.9], 'rock-1': [300, 0.16, 0.7], 'bush-3': [760, 0.58, 1] };
const SIDE = Object.keys(ALONG);

export const cast = {
  'bush-1': { is: 'x-thornbush', behind: true, over: 1 }, 'bush-2': { like: 'bush-1', behind: true, over: 1 }, 'bush-3': { like: 'bush-1', behind: true, over: 1 }, 'rock-1': { is: 'x-cairn', over: 1 }, oasis: { behind: true, over: 2 }, pool: { over: 0 }, near: { over: 14, sharp: 1.1 }, wagon: { over: 2 }, panel: { over: 6 }, horse: { is: 'elijah-baal/car', over: 3 },
  him: { is: { reads: 'den-etiopiske-hoffmannen.sit+openscroll', asks: 'den-etiopiske-hoffmannen.sittalk', glad: 'den-etiopiske-hoffmannen.sitraise', points: 'den-etiopiske-hoffmannen.point', walks: 'den-etiopiske-hoffmannen.walk', kneels: 'den-etiopiske-hoffmannen.kneel', cheers: 'den-etiopiske-hoffmannen.raise', stands: 'den-etiopiske-hoffmannen.stand' }, over: 4, sharp: 1.2 }, driver: { is: { drives: 'egyptian2.sit' }, over: 4 },
  philip: { is: { runs: 'filip-evangelisten.run', walks: 'filip-evangelisten.walk', asks: 'filip-evangelisten.reach', sits: 'filip-evangelisten.sit', tells: 'filip-evangelisten.sittalk', baptizes: 'filip-evangelisten.bless', stands: 'filip-evangelisten.stand' }, over: 5, sharp: 1.2 }, reads: { over: 16, sharp: 1.3 }, drops: { is: 'jesus-baptism/drops', over: 14 }, ring: { is: 'storm-calmed/ring', over: 5 }, 'gust-1': { is: 'pentecost/gust-1', over: 18, lit: true }, glow: { is: 'jesus-birth/glow', over: 1, lit: true, sharp: 0.5 },
};

export const first = {
  ...Object.fromEntries(SIDE.map((name) => { const [dx, z, size] = ALONG[name]; return [name, { dx, z, size }]; })), oasis: { dx: 620, z: 1 }, pool: { dx: 620, z: 0.8 }, near: { dx: 620, z: 0.8 }, wagon: { ...WAGON }, panel: { ...WAGON, z: 0.4 }, horse: { ...WAGON, dx: 116, size: 0.74 }, 'horse/box': { show: 0 }, 'horse/wheel': { show: 0 }, 'horse/pole': { show: 0 },
  him: { size: 0.8, z: 0.415, pose: 'reads' }, driver: { size: 0.7, z: 0.412, pose: 'drives' }, philip: { dx: -330, z: 0.3, pose: 'runs' }, reads: { dx: -110, y: -150, z: 0.38, size: 0.2, show: 0 }, 'reads/cross': { show: 0 }, 'reads/dawn': { show: 0 }, drops: { dx: 40, y: -70, z: 0.34, show: 0 }, ring: { dx: 20, y: 24, z: 0.4, show: 0 }, 'gust-1': { dx: -420, y: -120, z: 0.2, show: 0 }, glow: { dx: 40, y: -60, z: 0.46, size: 0.4, show: 0 }, world: { far: 0 }, sky: { is: 'noon' },
};

export const beats = [
  // An Ethiopian, who was in charge of all the treasure of his queen, was on his way home. He sat in his wagon reading the prophet Isaiah.
  { verse: '44.8.27-28', lasts: 12.4, cues: [
    [SIDE.join(' '), 0, 0.5, { up: 1 }], ['wagon panel horse', 0.2, 0.5, { up: 1 }], ['him driver', 0.3, 0.5, { up: 1 }], ['reads', 2.2, 0, { up: 1 }], ['reads', 2.2, 0.5, { show: 1, size: 0.96 }, 'pop'], ['him', 5.4, 0, { pose: 'asks' }], ['reads', 5.6, 0.2, { turn: -7 }], ['reads', 5.8, 0.6, { turn: 0 }, 'ring'], ['him', 7.2, 0, { pose: 'reads' }], ['him', 9.4, 0, { pose: 'asks' }], ['reads', 9.6, 0.2, { turn: 7 }], ['reads', 9.8, 0.6, { turn: 0 }, 'ring'], ['reads', 11.4, 0.6, { show: 0, size: 0.6 }], ['him', 11.4, 0, { pose: 'reads' }],
  ] },
  // Philip ran up to him and heard him reading. «Do you understand what you are reading?» «How can I, when no one guides me?»
  { verse: '44.8.30-31', lasts: 13.6, cues: [
    ['philip', 0.2, 0, { up: 1, jumps: 14 }], ['philip', 0.2, 3.4, { dx: -178 }, 'even'], ['philip', 3.6, 2.2, { dx: -128 }, 'even'], ['philip', 6, 0, { pose: 'asks' }], ['him', 7.6, 0, { pose: 'asks', face: -1 }], ['philip', 8.2, 0, { pose: 'runs' }], ['him', 9.8, 0, { pose: 'reads', face: 1 }], ['philip', 10, 0, { jumps: 0 }], ['philip', 10, 0.35, { y: -150, dx: -100 }, 'out'], ['philip', 10.35, 0.4, { dx: WAGON.dx + BESIDE[0] * WAGON.size, y: BESIDE[1] * WAGON.size, size: 0.8, z: 0.413 }, 'fall'], ['philip', 10.7, 0, { pose: 'sits' }],
  ] },
  // «Like a lamb that is silent before the one who shears it, he does not open his mouth.» Beginning there, Philip told him the good news about Jesus.
  { verse: '44.8.32-35', lasts: 14, cues: [
    ['reads', 0.6, 0.5, { show: 1, size: 1.1, y: -156, dx: WAGON.dx }, 'pop'], ['philip', 2, 0, { pose: 'tells', face: -1 }], ['reads/lamb', 4.6, 0.8, { show: 0 }], ['reads/cross', 4.8, 0.8, { show: 1 }], ['world', 4.6, 1, { night: 0.2 }], ['philip', 6.8, 0, { pose: 'sits' }], ['philip', 7.8, 0, { pose: 'tells' }], ['reads/cross', 8.6, 0.7, { show: 0 }], ['reads/dawn', 8.8, 0.8, { show: 1 }], ['world', 8.6, 1, { night: 0 }], ['him', 10, 0, { pose: 'glad' }], ['philip', 11, 0, { pose: 'sits' }], ['reads', 12.6, 0.7, { show: 0, y: -210 }],
  ] },
  // «Look, here is water! What is there to stop me from being baptized?» They both went down into the water, and he baptized him.
  { verse: '44.8.36-38', lasts: 16, cues: [
    [SIDE.join(' '), 0, 0.4, { show: 0 }], ['oasis pool near', 0, 0, { up: 1 }], ['oasis', 0, 2.8, { dx: 40 }, 'out'], ['pool near', 0, 2.8, { dx: 34 }, 'out'], ['him', 1.4, 0, { pose: 'points', face: 1 }], ['wagon panel', 4, 1.8, { dx: -400 }, 'even'], ['horse', 4, 1.6, { dx: -230, show: 0 }], ['him', 3.6, 0, { pose: 'walks' }], ['philip', 3.8, 0, { pose: 'walks', face: 1 }], ['him', 3.6, 2.2, { dx: 6, y: 34, z: 0.74, size: 1.16 }, 'even'], ['philip', 3.8, 2.4, { dx: 80, y: 34, z: 0.75, size: 1.16 }, 'even'], ['philip', 6.3, 0, { pose: 'baptizes', face: -1 }], ['him', 6.4, 0, { pose: 'kneels', face: 1 }], ['him', 7.6, 1, { y: 150 }], ['drops', 8.8, 0, { up: 1, show: 1, dx: 10, y: -20, z: 0.72 }], ['him', 8.8, 0.4, { y: 34 }, 'out'], ['drops', 8.8, 0.7, { y: -100, size: 1.4 }, 'out'], ['drops', 9.5, 0.5, { show: 0, y: -40 }, 'fall'],
    ['glow', 8.8, 0, { up: 1, dx: 8, z: 0.82 }], ['glow', 8.8, 1.6, { show: 0.9, size: 1 }], ['him', 9.4, 0, { pose: 'cheers' }], ['philip', 10, 0, { pose: 'stands' }], ['him', 13, 0, { pose: 'stands', face: 1 }],
  ] },
  // The Spirit of the Lord took Philip away. The man saw him no more, and went on his way rejoicing.
  { verse: '44.8.39', lasts: 14, cues: [
    ['gust-1', 0.2, 0, { up: 1, show: 0.9 }], ['gust-1', 0.2, 1.5, { dx: 440 }, 'even'], ['philip', 0.8, 0.4, { show: 0, dx: 150, y: -30 }], ['ring', 0.9, 0, { up: 1, dx: 80, y: 30, z: 0.76, show: 0.9, size: 0.3 }], ['ring', 0.91, 1.4, { size: 1.3, show: 0 }, 'out'], ['him', 2.2, 0, { face: -1 }], ['him', 3.2, 0, { face: 1 }], ['him', 4.2, 0, { face: -1 }], ['him', 5, 0, { pose: 'cheers', jumps: 5 }], ['wagon panel', 5.2, 1.8, { dx: -110, y: 0 }, 'even'], ['horse', 5.2, 1.8, { dx: 80, show: 1 }, 'even'], ['sky', 5, 3, 'gold'], ['him', 7.4, 0, { pose: 'walks', face: -1, jumps: 0 }], ['him', 7.4, 0.9, { dx: -147, y: -40, z: 0.415, size: 0.8 }], ['glow', 7.4, 1.4, { show: 0.6, size: 0.8, dx: -100 }], ['him', 8.3, 0, { pose: 'glad', face: 1 }],
    ['wagon panel horse him driver glow', 9.2, 4.4, { x: 420 }, 'even'], ['wagon panel horse him driver glow', 13.2, 0.6, { show: 0 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);
/** Whether the wagon rolls. */
const rolls = (beat, since) => beat < WATER || (beat === WATER && (since < 2.6 || (since > 4 && since < 5.8))) || (beat === GLAD && ((since > 5.2 && since < 7) || since > 9.2));

export function moves({ time, beat, since, of }) {
  const going = rolls(beat, since); const gait = time * 7;
  if (going) {
    of('panel/w1').turn += time * 190; of('panel/w2').turn += time * 190;
    for (const [leg, from] of [['near-1', 0], ['far-1', 0.7], ['near-2', Math.PI], ['far-2', Math.PI + 0.7]]) of(`horse/${leg}`).turn = 24 * Math.sin(gait + from);
    of('wagon').y -= 2 * Math.abs(Math.sin(gait * 0.5)); of('horse').y -= 3 * Math.abs(Math.sin(gait * 0.5));
  }
  of('horse/head').turn = 3 * swing(time, 2.4); of('horse/tail').turn = 9 * swing(time, 3);
  of('panel').y = of('wagon').y;
  // What stands along the road goes by, and comes again on the other side.
  if (beat < WATER || (beat === WATER && since < 0.5)) for (const name of SIDE) { const [from] = ALONG[name]; of(name).dx = ((((from - time * 74) % 900) + 900) % 900) - 450; }
  const seated = beat < WATER || (beat === WATER && since < 3.6) || (beat === GLAD && since > 8.3);
  const [pose, face] = [of('him').pose, of('him').face];
  if (seated) { const wagon = of('wagon'); aboard(of, 'wagon', 'him', ...HIS); of('him').z = 0.415; of('him').pose = pose; of('him').face = face; of('him').size = 0.8; of('him').x = wagon.x; }
  aboard(of, 'wagon', 'driver', ...REINS); of('driver').z = 0.412; of('driver').size = 0.66; of('driver').x = of('wagon').x;
  const up = (beat === RUNS && since > 10.8) || beat === TELLS || (beat === WATER && since < 3.8);
  if (up) { const it = of('philip'); const [poses, faces] = [it.pose, it.face]; aboard(of, 'wagon', 'philip', ...BESIDE); of('philip').z = 0.413; of('philip').pose = poses; of('philip').face = faces; of('philip').size = 0.8; }
  if (beat === READS || beat === TELLS) of('reads').y += 3 * swing(time, 1.4);
}
