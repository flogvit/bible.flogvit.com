// The queen of Sheba, 1 Kings 10, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is the half that was told. She comes with her knots to see for herself.

const [NEWS, KNOTS, SEES, GIFTS] = [0, 1, 2, 3];
const RIDDLES = ['riddle-1', 'riddle-2', 'riddle-3', 'riddle-4'];
const TRAIN = ['camel-1', 'camel-2', 'camel-3'];

export const cast = {
  'dunes-1': { is: 'red-sea/dunes', behind: true, over: 0, sharp: 0.6 }, 'palm-1': { is: 'palm', behind: true, over: 1, shadow: 24 }, 'palm-2': { like: 'palm-1', behind: true, over: 1 }, tent: { is: 'tent', behind: true, over: 1 },
  queen: { is: { sits: 'dronningen-av-saba.throne', doubts: 'dronningen-av-saba.cross', stands: 'dronningen-av-saba.stand', asks: 'dronningen-av-saba.point', walks: 'dronningen-av-saba.walk', gives: 'dronningen-av-saba.give', looks: 'dronningen-av-saba.back', faint: 'dronningen-av-saba.heart', sinks: 'dronningen-av-saba.sitback', praises: 'dronningen-av-saba.raise', rides: 'dronningen-av-saba.ride' }, over: 6, shadow: 36 }, merchant: { is: { tells: 'merchant.talk', bows: 'merchant.bow' }, over: 5, shadow: 32 }, told: { over: 12 },
  ...Object.fromEntries(TRAIN.map((name, i) => [name, { ...(i ? { like: 'camel-1' } : { is: 'a-camel' }), over: 3, shadow: 60 }])), 'load-1': { is: 'chestopen', over: 4 }, star: { is: 'jesus-birth/star', over: 2, lit: true }, hall: { is: 'solomon-wisdom/hall', behind: true, over: -10, sharp: 0.7, travels: 40 }, steps: { is: 'solomon-wisdom/steps', over: 1, shadow: 150 },
  solomon: { is: { sits: 'salomo.throne', answers: 'salomo.thronepoint', gives: 'salomo.give' }, over: 3, shadow: 34 }, ...Object.fromEntries(RIDDLES.map((name) => [name, { over: 10, sharp: 1.3 }])), board: { over: 7, shadow: 130 }, 'serve-1': { is: 'servant.hold+tray', limbs: false, over: 4, shadow: 30 }, 'serve-2': { is: 'maid2.hold+jar', limbs: false, over: 4, shadow: 30 }, 'chest-1': { is: 'chestopen', over: 6, shadow: 40 }, 'chest-2': { like: 'chest-1', over: 6, shadow: 40 }, 'spice-1': { over: 6, shadow: 40 }, 'spice-2': { like: 'spice-1', over: 6 }, gift: { is: 'gift', over: 7 },
};

export const first = {
  'dunes-1': { dx: 20, z: 1.1, wide: 1.6 }, 'palm-1': { dx: -128, z: 0.6, size: 1.1 }, 'palm-2': { dx: 132, z: 0.7 }, tent: { dx: 30, z: 0.7, size: 1.5 }, queen: { dx: 62, z: 0.34, pose: 'sits' }, merchant: { dx: -76, z: 0.26 }, told: { dx: -58, y: -156, z: 0.22, size: 0.1 }, 'told/rest': { show: 0 },
  ...Object.fromEntries(TRAIN.map((name, i) => [name, { dx: -300 - i * 150, z: 0.3 + i * 0.1 }])), 'load-1': { dx: -460, y: -84, z: 0.39, size: 0.5 }, star: { dx: 60, y: -400, z: 0.9, size: 0.1, show: 0 }, hall: { z: 1 }, steps: { dx: 56, z: 0.6, size: 0.86 }, solomon: { dx: 56, y: -77, z: 0.598, size: 0.94, face: -1 },
  ...Object.fromEntries(RIDDLES.map((name) => [name, { dx: -60, y: -110, z: 0.2, size: 0.1 }])), ...Object.fromEntries(RIDDLES.flatMap((name) => [[`${name}/loose`, { show: 0 }], [`${name}/bird`, { show: 0 }]])), board: { dx: -10, z: 0.12, size: 0.96 }, 'serve-1': { dx: -140, z: 0.3 }, 'serve-2': { dx: 142, z: 0.34, face: -1 }, 'chest-1': { dx: -126, z: 0.16, size: 0.8 }, 'chest-2': { dx: -84, z: 0.1, size: 0.7 }, 'spice-1': { dx: 122, z: 0.16, size: 1 }, 'spice-2': { dx: 84, z: 0.08, size: 0.9 }, gift: { dx: 0, y: -60, z: 0.2, size: 0.8, show: 0 }, world: { far: 0 }, sky: { is: 'gold' },
};

const answered = (name, at, k, i) => [
  [name, at, 0, { up: 1, dx: -44, y: -112, z: 0.2 }], [name, at, 0.35 * k + 0.1, { size: 1 }, 'pop'], [name, at + 0.5 * k, 1 * k, { dx: 40, y: -170, z: 0.4 }], [name, at + 0.5 * k, 1 * k, { turn: 200 }], ['solomon', at + 1.1 * k, 0, { pose: 'answers' }], [`${name}/tied`, at + 1.6 * k, 0.2, { show: 0 }], [`${name}/loose`, at + 1.6 * k, 0.2, { show: 1 }], [name, at + 1.6 * k, 0.3, { turn: 0 }], [`${name}/loose`, at + 2.1 * k, 0.2, { show: 0 }], [`${name}/bird`, at + 2.1 * k, 0.2, { show: 1 }], [name, at + 2.1 * k, 1.8, { dx: [-150, 160, -80, 120][i], y: -600 }, 'even'], [name, at + 2.1 * k + 1.4, 0.4, { show: 0 }], ['solomon', at + 2.2 * k, 0, { pose: 'sits' }],
];

export const beats = [
  // The queen of Sheba heard what was said of Solomon. She came to put him to the test.
  { verse: '11.10.1', lasts: 12.4, cues: [
    ['dunes-1 palm-1 palm-2 tent', 0, 0.4, { up: 1 }], ['queen merchant', 0.1, 0.4, { up: 1 }], ['told', 1.2, 0, { up: 1 }], ['told', 1.2, 0.4, { size: 1 }, 'pop'], ['queen', 3, 0, { pose: 'doubts', face: -1 }], ['queen', 4.6, 0, { pose: 'asks', face: 1 }], ['told', 4.8, 0.4, { size: 0.1, up: 0 }], ['merchant', 4.8, 0, { pose: 'bows' }],
    ['tent merchant queen palm-1 palm-2', 5.8, 0.4, { up: 0 }], ['sky', 5.6, 1, 'starry'], ['world', 5.6, 1, { night: 0.2 }], ['star', 6, 0, { up: 1 }], ['star', 6, 0.4, { show: 1 }], ['star', 6, 1, { size: 1 }], [TRAIN.join(' '), 5.8, 0, { up: 1 }], ['load-1', 5.8, 0, { up: 1 }], ['queen', 6.2, 0, { up: 1, pose: 'rides', dx: -300, y: -62, z: 0.297, size: 0.86, face: 1 }], ['camel-1 queen', 6.2, 6.2, { dx: 120 }, 'even'], ['camel-2', 6.2, 6.2, { dx: -20 }, 'even'], ['load-1', 6.2, 6.2, { dx: -26 }, 'even'], ['camel-3', 6.2, 6.2, { dx: -160 }, 'even'], ['dunes-1', 6.2, 6.2, { dx: -50 }, 'even'],
  ] },
  // She spoke with him of all that was on her heart. There was nothing he could not explain to her.
  { verse: '11.10.3', lasts: 12.6, cues: [
    [`dunes-1 star load-1 ${TRAIN.join(' ')}`, 0, 0.4, { up: 0 }], ['hall steps', 0, 0.4, { up: 1 }], ['sky', 0, 0.8, 'day'], ['world', 0, 0.8, { night: 0 }], ['solomon', 0.1, 0.4, { up: 1 }], ['queen', 0, 0, { dx: -240, y: 0, z: 0.24, size: 1, pose: 'walks' }], ['queen', 0, 1.3, { dx: -92 }, 'even'], ['queen', 1.3, 0, { pose: 'asks' }], ...answered('riddle-1', 1.6, 1.2, 0), ...answered('riddle-2', 5, 0.9, 1), ...answered('riddle-3', 7.2, 0.7, 2), ...answered('riddle-4', 9, 0.6, 3), ['queen', 10.6, 0, { pose: 'stands' }],
  ] },
  // When she saw all his wisdom, the house, the food and how they served, it took her breath away. «Not even half was told me!»
  { verse: '11.10.7', lasts: 11, cues: [
    ['board', 0, 0.5, { up: 1 }, 'pop'], ['serve-1 serve-2', 0.4, 0.4, { up: 1 }, 'pop', 0.2], ['queen', 0, 0.8, { dx: -70, z: 0.3 }], ['queen', 0.8, 0, { pose: 'looks', face: -1 }], ['queen', 2, 0, { face: 1 }], ['queen', 3, 0, { pose: 'faint' }], ['queen', 3.4, 0, { sways: 5 }], ['queen', 4.8, 0, { sways: 0 }], ['told', 4.8, 0, { up: 1, dx: -74, y: -186, z: 0.2, size: 0.1 }], ['told', 4.8, 0.4, { size: 1 }, 'pop'], ['told/rest', 6.4, 0.7, { show: 1 }], ['told', 6.8, 0.5, { size: 1.14 }, 'pop'], ['queen', 6.6, 0, { pose: 'praises' }], ['told', 9.6, 0.4, { show: 0 }],
  ] },
  // She gave him gold and spices and precious stones. He gave her all she asked for, and she went home.
  { verse: '11.10.13', lasts: 13, cues: [
    ['board serve-1 serve-2', 0, 0.4, { up: 0 }], ['queen', 0, 0, { pose: 'gives' }], ['queen', 0, 0.4, { dx: -88 }], ['chest-1 chest-2 spice-1 spice-2', 0.6, 0.4, { up: 1 }, 'pop', 0.5], ['solomon', 3, 0, { pose: 'gives', y: 0, dx: 40, z: 0.28 }], ['gift', 3.6, 0, { up: 1, show: 1, dx: -10, y: -76 }], ['gift', 3.6, 0.9, { dx: -48 }], ['gift', 5, 0.4, { show: 0 }],
    ['hall steps solomon chest-1 chest-2 spice-1 spice-2 gift', 5.8, 0.4, { up: 0 }], ['dunes-1', 5.8, 0.4, { up: 1, dx: 0 }], ['sky', 5.8, 0.9, 'dusk'], ['queen', 6, 0, { pose: 'rides', dx: 330, y: -62, z: 0.297, size: 0.86, face: -1 }], ['camel-1', 6, 0, { up: 1, dx: 330, face: -1 }], ['camel-2', 6, 0, { up: 1, dx: 470, face: -1 }], ['camel-3', 6, 0, { up: 1, dx: 610, face: -1 }], ['load-1', 6, 0, { up: 1, dx: 476 }], ['camel-1 queen', 6, 7, { dx: -110 }, 'even'], ['camel-2', 6, 7, { dx: 30 }, 'even'], ['load-1', 6, 7, { dx: 36 }, 'even'], ['camel-3', 6, 7, { dx: 170 }, 'even'], ['riddle-1', 7, 0, { show: 1, dx: 200, y: -330, z: 0.3, size: 0.8, face: -1 }], ['riddle-1', 7, 5.6, { dx: -150, y: -290 }, 'even'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  if ((beat === NEWS || beat === GIFTS) && since > 5.8) for (const [i, name] of ['camel-1', 'camel-2', 'camel-3', 'queen', 'load-1'].entries()) { const at = name === 'queen' ? 0 : name === 'load-1' ? 1 : i; of(name).turn = 1.6 * swing(time, 3.4, at); of(name).y -= 3 * Math.abs(swing(time, 3.4, at)); }
  if (beat === NEWS || beat === SEES) of('told').turn = 1.2 * swing(time, 1.6);
  if (beat === KNOTS || beat === GIFTS) RIDDLES.forEach((name, i) => { of(`${name}/bird`).wide = 1 + 0.1 * swing(time, 13, i); });
}
