// Moses on Nebo, Deuteronomy 31–34, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is the staff. He has had it since the burning bush, and he goes up the last mountain
// without it. There he is shown everything he has walked towards.

const FOLK = [['woman3', -108, 0.32], ['man5', -146, 0.26], ['young2', 134, 0.32], ['woman4', 100, 0.38], ['old2', -76, 0.4], ['man7', 172, 0.26], ['girl2', -186, 0.32], ['man3', 212, 0.34], ['kaleb', 66, 0.42]];
const folk = FOLK.map((_, i) => `one-${i + 1}`).join(' ');
const FATHERS = ['father-1', 'father-2', 'father-3'];
const LAYERS = ['near', 'jordan', 'plain', 'hills', 'hermon', 'sea'];

export const cast = {
  desert: { is: 'burning-bush/desert', behind: true, over: -1, sharp: 0.7 }, land: { behind: true, over: 0, sharp: 0.7, travels: 40 }, ledge: { over: 2, sharp: 0.7, travels: 40 }, mountain: { is: 'isaac-sacrifice/peak', behind: true, over: 0, sharp: 0.7, travels: 40 },
  moses: { is: { stands: 'moses.staff+staff', gives: 'moses.give+staff', blesses: 'moses.bless', climbs: 'moses.walk', looks: 'moses.back', wonders: 'moses.backraise', sits: 'moses.sitback', turns: 'moses.stand' }, over: 6, shadow: 30 }, joshua: { is: { kneels: 'josva.kneel', takes: 'josva.staff+staff', looks: 'josva.back', stands: 'josva.stand' }, over: 6, shadow: 30 },
  ...Object.fromEntries(FOLK.map(([look], i) => [`one-${i + 1}`, { is: { stands: `${look}.stand`, weeps: `${look}.weep`, looks: `${look}.back` }, over: 3 + (i % 2), shadow: 28 }])), light: { is: 'fall/light', over: 5, lit: true, sharp: 0.7 }, ...Object.fromEntries(FATHERS.map((name, i) => [name, i ? { like: 'father-1', over: 1, lit: true } : { is: 'joseph-sold/star-1', over: 1, lit: true }])),
};

export const first = {
  desert: { z: 0.95, wide: 1.2 }, land: { z: 1, dx: 0 }, ...Object.fromEntries(LAYERS.map((name) => [`land/${name}`, { show: 0, y: 24 }])), ledge: { dx: -40, z: 0.3 }, mountain: { dx: 0, z: 0.9, size: 1.1 }, moses: { dx: -30, z: 0.24, pose: 'stands' }, joshua: { dx: 38, z: 0.24, face: -1, pose: 'stands' }, ...Object.fromEntries(FOLK.map(([, dx, z], i) => [`one-${i + 1}`, { dx, z, face: dx > 0 ? -1 : 1, pose: 'stands' }])),
  light: { dx: 60, y: -620, z: 0.5, size: 0.5, show: 0 }, ...Object.fromEntries(FATHERS.map((name, i) => [name, { dx: -96 + i * 76, y: -500 - (i % 2) * 44, z: 0.8, size: 0.1 }])), world: { far: 0 }, sky: { is: 'gold' },
};

export const beats = [
  // Moses called Joshua, and said to him before all Israel: «Be strong and of good courage.»
  { verse: '5.31.7', lasts: 8.8, cues: [
    ['desert mountain', 0, 0.4, { up: 1 }], [folk, 0.1, 0.4, { up: 1 }, 'pop', 0.04], ['moses joshua', 0.3, 0.4, { up: 1 }, 'pop', 0.1], ['joshua', 1.4, 0, { pose: 'kneels' }], ['moses', 1.8, 0, { pose: 'blesses' }], ['moses', 1.8, 0.4, { dx: -8 }], ['moses', 4.2, 0, { pose: 'gives' }], ['joshua', 5.2, 0, { pose: 'takes' }], ['moses', 5.2, 0, { pose: 'turns' }], [folk, 5.8, 0, { pose: 'weeps' }], ['moses', 6.6, 0, { pose: 'climbs', face: -1 }], ['moses', 6.6, 2.1, { dx: -40, z: 0.62, size: 0.86 }, 'even'],
  ] },
  // Moses went up from the plains of Moab to Mount Nebo.
  { verse: '5.34.1', lasts: 6.6, cues: [
    [folk, 0.2, 0, { pose: 'looks' }], ['joshua', 0.2, 0, { pose: 'looks' }], ['moses', 0, 2.6, { dx: 24, z: 0.88, y: -100, size: 0.6 }, 'even'], ['moses', 0, 0, { face: 1 }], ['moses', 2.6, 0, { pose: 'turns' }], ['moses', 3.8, 0, { pose: 'climbs' }], ['moses', 3.8, 2.2, { dx: 0, y: -196, size: 0.46 }, 'even'], ['sky', 2, 2.4, 'day'], ['world', 0.4, 0, { at: 'mountain', up: 190 }], ['world', 0.5, 4.6, { zoom: 1.24 }], ['moses', 6, 0.4, { show: 0 }],
  ] },
  // The Lord showed him the whole land. «I have let you see it with your own eyes.»
  { verse: '5.34.4', lasts: 13, cues: [
    [`desert mountain joshua ${folk}`, 0, 0.5, { up: 0 }], ['world', 0, 0.5, { zoom: 1 }], ['ledge land', 0, 0, { up: 1 }], ['ledge', 0.1, 0.6, { show: 1 }], ['moses', 0.3, 0, { dx: -62, z: 0.29, y: -34, size: 1, pose: 'looks', face: 1 }], ['moses', 0.3, 0.4, { show: 1 }], ['light', 0.8, 0, { up: 1 }], ['light', 0.8, 1.2, { show: 1, y: -330, dx: 20 }, 'out'],
    ...LAYERS.flatMap((name, i) => [[`land/${name}`, 1.4 + i * 1.15, 0.9, { show: 1, y: 0 }]]), ['light', 1.6, 6, { dx: 76, y: -410, z: 0.9 }], ['moses', 5, 0, { pose: 'wonders' }], ['moses', 7.6, 0, { pose: 'looks' }],
    // It is what he swore to Abraham, Isaac and Jacob.
    ['sky', 8, 2, 'evening'], [FATHERS.join(' '), 9, 0, { up: 1 }], [FATHERS.join(' '), 9, 0.5, { size: 0.9 }, 'pop', 0.6],
  ] },
  // There Moses, the servant of the Lord, died. And no one knows his grave to this day.
  { verse: '5.34.6', lasts: 9.6, cues: [
    ['moses', 0.6, 0, { pose: 'sits' }], ['light', 1.2, 2.6, { dx: -58, y: -120, z: 0.27, size: 1 }], ['sky', 2, 2.4, 'night'], ['light', 4.4, 1, { size: 1.5 }], ['moses', 4.8, 0.9, { show: 0 }], ['light', 6.4, 2, { y: -640, size: 0.4 }], ['light', 7.8, 0.7, { show: 0 }], ['world', 5.6, 2, { night: 0.2 }],
  ] },
  // The children of Israel wept for Moses thirty days. And Joshua was full of the spirit of wisdom.
  { verse: '5.34.9', lasts: 7.4, cues: [
    ['ledge', 0, 0.5, { up: 0 }], [FATHERS.join(' '), 0, 0.8, { show: 0 }], ['sky', 0, 1.8, 'dawn'], ['world', 0, 1.4, { night: 0 }], [folk, 0.2, 0, { pose: 'weeps' }], ['joshua', 0.2, 0, { pose: 'takes', dx: 0, z: 0.2 }], [`joshua ${folk}`, 0.2, 0.4, { up: 1 }], ['land', 0, 1, { y: 40 }], ['joshua', 2.4, 0, { pose: 'looks' }], [folk, 3.8, 0, { pose: 'looks' }], ['sky', 3, 2, 'sunrise'], ['world', 3, 0, { at: 'joshua', up: 110 }], ['world', 3.1, 3.6, { zoom: 1.16 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, of }) {
  of('light').size *= 1 + 0.05 * swing(time, 2.4); of('light/rays').turn = time * 12;
  FATHERS.forEach((name, i) => { of(name).size *= 1 + 0.08 * swing(time, 2.2, i * 2); });
}
