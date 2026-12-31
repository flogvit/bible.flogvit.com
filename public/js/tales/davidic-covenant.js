// The covenant with David, 2 Samuel 7, as it is told at its stop on the walk (docs/claude/vandring.md).
// He wants to build the Lord a house. The answer is a light that goes from father to son, further than he can see.

const [HOUSE, LINE] = [0, 1];
/** Those who come after him, further and further off along the road. */
const HEIRS = [['heir-1', 'salomo.stand', 58, 0.5], ['heir-2', 'king2.stand', -30, 0.86], ['heir-3', 'king4.stand', 30, 1.34], ['heir-4', 'oldking.stand', -16, 1.96]];
const HANDS = -92;

export const cast = {
  cedar: { behind: true, over: 0, sharp: 0.7, travels: 40 }, tent: { is: 'joseph-sold/tent', behind: true, lit: 'glow', over: 0 }, ark: { is: 'arkcovenant', behind: true, lit: true, over: 1 }, plan: { over: 8, lit: true },
  david: { is: { stands: 'david.stand', shows: 'david.point', draws: 'david.up', kneels: 'david.kneel', holds: 'david.hold' }, over: 5, shadow: 36 }, nathan: { is: 'natan.stand', limbs: false, over: 5, shadow: 34 }, light: { is: 'fall/light', over: 7, lit: true, sharp: 0.7 },
  ...Object.fromEntries(HEIRS.map(([name, is]) => [name, { is, limbs: false, over: 3, shadow: 32 }])), 'lamp-f': { over: 14, lit: true, sharp: 1.5 }, town: { behind: true, over: 0, lit: true }, star: { is: 'jesus-birth/star', over: 2, lit: true },
};

export const first = {
  cedar: { z: 0.4 }, tent: { dx: -6, z: 1.1, size: 0.86 }, ark: { dx: -6, z: 1.08, size: 0.66 }, plan: { dx: 0, y: -74, z: 0.3, size: 0.9 }, 'plan/base': { show: 0 }, 'plan/pillars': { show: 0 }, 'plan/walls': { show: 0 }, 'plan/roof': { show: 0 },
  david: { dx: -84, z: 0.24 }, nathan: { dx: 100, z: 0.26, face: -1 }, light: { dx: 0, y: -520, z: 0.3, size: 0.6, show: 0 }, ...Object.fromEntries(HEIRS.map(([name, , dx, z]) => [name, { dx, z, show: 0 }])), 'lamp-f': { dx: -46, y: HANDS, z: 0.2, size: 0.1 }, town: { dx: -14, z: 2.9, size: 1.2 }, star: { dx: -14, y: -330, z: 2.88, size: 0.1, show: 0 }, world: { far: 0 }, sky: { is: 'starry' },
};

export const beats = [
  // «I live in a house of cedar, and the ark of God stands in a tent.»
  { verse: '10.7.2', lasts: 9.4, cues: [
    ['cedar tent ark', 0, 0.4, { up: 1 }], ['david nathan', 0.3, 0.4, { up: 1 }], ['world', 0, 0, { night: 0.12 }], ['tent/glow', 0.8, 0.8, { size: 1.08 }], ['david', 1.4, 0, { pose: 'shows' }], ['david', 3.2, 0, { pose: 'draws' }], ['plan', 3.2, 0, { up: 1 }], ['plan/base', 3.4, 0.6, { show: 1 }], ['plan/pillars', 4.2, 0.6, { show: 1 }], ['plan/walls', 5, 0.6, { show: 1 }], ['plan/roof', 5.8, 0.6, { show: 1 }], ['david', 6.8, 0, { pose: 'stands' }],
  ] },
  // «The Lord will build you a house. Your throne shall stand for ever.»
  { verse: '10.7.16', lasts: 13, cues: [
    ['light', 0, 0, { up: 1 }], ['light', 0, 1.2, { show: 1, y: -330 }, 'out'], ['plan', 1, 0.9, { size: 0.2, y: -92, dx: -46 }], ['plan', 1.7, 0.3, { show: 0 }], ['lamp-f', 1.8, 0, { up: 1 }], ['lamp-f', 1.8, 0.5, { size: 1 }, 'pop'], ['david', 1.8, 0, { pose: 'holds' }], ['cedar tent ark nathan', 1.6, 0.7, { up: 0 }], ['light', 2, 1.6, { show: 0.3, y: -470 }],
    [HEIRS.map(([name]) => name).join(' '), 2.4, 0, { up: 1 }], ['town', 2.4, 0, { up: 1 }], ...HEIRS.flatMap(([name, , dx, z], i) => { const at = 3 + i * 1.5; return [[name, at, 0.5, { show: 1 }], ['lamp-f', at + 0.3, 0.45, { y: HANDS - 60 }, 'out'], ['lamp-f', at + 0.3, 0.9, { dx: dx + (i % 2 ? 8 : -8), z: z - 0.03 }], ['lamp-f', at + 0.75, 0.45, { y: HANDS }, 'fall']]; }),
    ['lamp-f', 9.4, 1.2, { dx: -14, y: -330, z: 2.86, size: 1.4 }, 'out'], ['star', 10.4, 0, { up: 1 }], ['star', 10.4, 0.3, { show: 1 }], ['star', 10.4, 0.9, { size: 1.5 }, 'pop'], ['david', 10, 0, { pose: 'kneels' }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('light/rays').turn = time * 12;
  of('lamp-f/flame').wide = 1 + 0.12 * swing(time, 8);
  of('lamp-f/glow').size = 1 + 0.06 * swing(time, 3);
  if (beat === HOUSE) of('plan').y += 2 * swing(time, 1.6);
  if (beat === LINE) of('star').size *= 1 + 0.07 * swing(time, 2.4);
}
