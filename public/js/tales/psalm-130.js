// Psalm 130 (docs/claude/vandring.md). It goes upwards: from the bottom of the deep, where the strokes on the wall are counted
// and wiped out, to the top of the city wall, where the watchman waits for the morning. He does not climb: the light lifts him.
import { each, journey, row, swing } from '../walk-kit.js';

const [DEEP, HEARD, COUNTED, FORGIVEN, WAITS, WATCH, ISRAEL, FREE] = [0, 1, 2, 3, 4, 5, 6, 7];
export const clears = true;
export const beside = { psalm: 130, verse: '19.130.1', sky: 'deep', land: 'silent' };

/** How high the reader is above the bottom: up after the cry, down again with the light, and up to the wall. */
const TOP = 900;
const LEGS = [[HEARD, 0.5, 3, 590], [HEARD, 5, 2.8, -590], [WAITS, 0.4, 5, TOP]];
/** What is how high up. */
const HANGS = { rear: 0, sides: 0, bed: 0, drip: 0, marks: 150, star: TOP + 210, top: TOP };
const [ROWS, CALLS] = [Array.from({ length: 8 }, (_, i) => `marks/r${i + 1}`), row('call', 4)];
const TOWN = ['t1', 't2l', 't2r', 't3l', 't3r'].map((limb) => `town/${limb}`).join(' ');

export const cast = {
  rear: { behind: true, over: 2, lit: true, sharp: 0.5, travels: 420 }, sides: { over: 30, lit: true, sharp: 0.5, travels: 420 }, bed: { behind: true, over: 3, lit: true, sharp: 0.6, travels: 420 }, drip: { behind: true, over: 5, lit: true }, marks: { behind: true, over: 4, lit: true }, beam: { over: 2, lit: true, sharp: 0.6 }, star: { behind: true, over: -2, lit: true }, 'call-1': { over: 4, lit: true }, 'call-2': { like: 'call-1', over: 4, lit: true }, 'call-3': { like: 'call-1', over: 4, lit: true }, 'call-4': { like: 'call-1', over: 4, lit: true },
  man: { is: { mourns: 'man4.sitsad:grey/sand', calls: 'man4.plead:grey/sand', hides: 'man4.weep:grey/sand', stands: 'man4.stand:grey/sand', rises: 'man4.raise:grey/sand', waits: 'man4.sit+scroll:grey/sand', looks: 'man4.back:grey/sand', glad: 'man4.raise:grey/sand', points: 'man4.point:grey/sand' }, behind: true, over: 6, shadow: 30, sharp: 1.2 },
  top: { behind: true, over: 3, sharp: 0.6, travels: 420 }, yonder: { behind: true, over: -3, sharp: 0.4, travels: 420 }, town: { is: 'resurrection/town', behind: true, over: -1, sharp: 0.7, lit: 't1 t2l t2r t3l t3r', travels: 420 }, glow: { is: 'jesus-birth/glow', over: 4, lit: true, sharp: 0.5 },
  guard: { is: { stands: 'soldier.guard+spear:brown/wool', walks: 'soldier.walk+lamp:brown/wool', looks: 'soldier.back:brown/wool', calls: 'soldier.raise:brown/wool' }, behind: true, over: 5, shadow: 30, sharp: 1.1 }, spear: { is: 'spear', behind: true, over: 4 },
  ...each(row('on', 6), (i) => ({ is: ['woman.raise', 'man2.raise', 'child.raise', 'old2.raise', 'woman3.raise', 'man.raise'][i], limbs: false, behind: true, over: 1 })), ...each(row('dove', 3), (i) => (i ? { like: 'dove-1', limbs: true, over: 7 } : { is: 'day-5/bird-1', over: 7 })),
};

export const first = {
  rear: { z: 0.5 }, sides: { z: 0.06 }, bed: { z: 0.16 }, drip: { dx: 74, z: 0.14, size: 0.9, show: 0 }, marks: { dx: -14, z: 0.44, size: 1.2 }, ...each(ROWS, () => ({ show: 0 })), beam: { dx: -14, z: 0.13, show: 0 }, star: { dx: -14, z: 0.9, size: 0.5, show: 0 }, ...each(CALLS, () => ({ dx: -14, z: 0.1, show: 0 })),
  man: { dx: -14, z: 0.12, pose: 'mourns' }, top: { z: 0.16 }, yonder: { z: 2 }, town: { dx: 10, y: 24, z: 1.15, size: 1.1 }, ...each(TOWN.split(' '), () => ({ show: 0 })), glow: { dx: 60, y: -84, z: 0.2, show: 0, size: 0.5 }, guard: { dx: 250, z: 0.15, face: -1, pose: 'walks' }, spear: { dx: 122, y: -4, z: 0.16, turn: 5 },
  ...each(row('on', 6), (i) => ({ dx: [-150, -78, 30, 84, 168, -214][i], y: [-74, -58, -66, -54, -72, -60][i], z: 1.12, size: 0.52 })), ...each(row('dove', 3), (i) => ({ dx: -250 - i * 34, y: -150 + i * 26, z: 0.8, size: 0.46 })),
  world: { far: 0, up: 130, zoom: 1.14, night: 0.3 }, sky: { is: 'deep' },
};

export const beats = [
  // «Out of the depths I cry to you, Lord.»
  { verse: '19.130.1', lasts: 9.4, cues: [
    ['rear sides bed', 0, 0, { up: 1 }], ['man', 0.2, 0, { up: 1 }], ['drip', 0.4, 0, { up: 1 }], ['marks', 0, 0, { up: 1 }], ['star', 0, 0, { up: 1 }], ['man', 4, 0, { pose: 'calls' }], ['man/head', 4, 0.8, { turn: -12 }], [CALLS.join(' '), 4.4, 0, { up: 1 }],
  ] },
  // «Lord, hear my voice. Let your ears be attentive to my cry for mercy.»
  { verse: '19.130.2', lasts: 9, cues: [
    ['star', 1.6, 1.6, { show: 1 }], ['star', 3, 1, { size: 1.1 }], ['star', 4, 0.8, { size: 0.9 }], ['sky', 1.4, 2, 'starry'], ['beam', 4, 0, { up: 1 }], ['beam', 4.4, 2.6, { show: 1 }], ['world', 5.4, 2, { night: -0.1 }], [CALLS.join(' '), 5.4, 0, { up: 0 }], ['sky', 5.6, 2, 'deep'],
  ] },
  // «If you kept a record of sins, Lord, who could stand?»
  { verse: '19.130.3', lasts: 8.6, cues: [
    [ROWS.join(' '), 0.4, 0.5, { show: 1 }, 'smooth', 0.55], ['beam', 0.4, 3, { show: 0.35 }], ['world', 0.4, 3.4, { night: 0.2 }], ['man', 3, 0, { pose: 'hides' }], ['man/head', 3, 0.6, { turn: 0 }],
  ] },
  // «But with you there is forgiveness, so that we may fear you.»
  { verse: '19.130.4', lasts: 8.4, cues: [
    ['beam', 0.3, 2, { show: 1 }], ['world', 0.3, 2, { night: -0.2 }], ...[...ROWS].reverse().flatMap((name, i) => [[name, 1 + i * 0.5, 0.9, { show: 0, y: 10 }]]), ['man', 3, 0, { pose: 'calls' }], ['man', 5.8, 0, { pose: 'stands' }], ['marks', 6.6, 0, { up: 0 }], ['drip', 7.6, 0, { up: 0 }],
  ] },
  // «I wait for the Lord, my soul waits, and in his word I put my hope.»
  { verse: '19.130.5', lasts: 10, cues: [
    ['top yonder town', 0, 0, { up: 1 }], ['sky', 1, 2.4, 'starry'], ['world', 2, 3, { night: 0.05 }], ['beam', 4.6, 1.6, { show: 0 }], ['beam', 6.4, 0, { up: 0 }], ['star', 3.2, 1, { show: 0 }], ['rear sides bed star', 6, 0, { up: 0 }], ['man', 5.8, 0, { pose: 'looks' }], ['man', 6, 0.8, { dx: -58 }], ['man', 7.2, 0, { pose: 'waits' }], [TOWN, 4, 0.5, { show: 1 }, 'smooth', 0.3], ['guard', 5, 0, { up: 1 }], ['guard glow', 5.4, 0, { up: 1 }], ['glow', 5.4, 0.5, { show: 0.9 }], ['guard', 5.4, 2.6, { dx: 78 }, 'even'], ['guard', 8, 0, { pose: 'stands' }], ['glow', 8, 0.5, { show: 0.5 }],
  ] },
  // «My soul waits for the Lord more than watchmen wait for the morning.»
  { verse: '19.130.6', lasts: 11, cues: [
    ['guard', 1, 0, { pose: 'looks' }], ['spear', 1, 0, { up: 1 }], [TOWN, 1, 0.6, { show: 0 }, 'smooth', 0.9], ['guard', 4, 0, { pose: 'walks', face: 1 }], ['guard', 4, 1, { dx: 110 }, 'even'], ['guard', 5, 0, { face: -1 }], ['guard', 5, 1, { dx: 78 }, 'even'], ['guard', 6, 0, { pose: 'looks' }], ['man', 5, 0, { pose: 'looks' }], ['sky', 4.4, 5, 'evening'], ['man/head', 6.4, 1, { turn: 4 }], ['glow', 7, 2, { show: 0 }], ['world', 6, 4, { night: 0 }],
  ] },
  // «Israel, put your hope in the Lord, for with the Lord is unfailing love, and with him is full redemption.»
  { verse: '19.130.7', lasts: 11, cues: [
    ['sky', 0, 3.4, 'dawn'], ['guard', 1.2, 0, { pose: 'calls' }], ['man', 1.6, 0, { pose: 'points' }], ['glow', 1, 0, { up: 0 }], [row('on', 6).join(' '), 2.6, 0.4, { up: 1 }, 'pop', 0.6], ['man', 6, 0, { pose: 'glad' }], ['sky', 4.4, 5, 'sunrise'], ['guard', 5.4, 0, { pose: 'stands' }], ['spear', 5.4, 0, { up: 0 }],
  ] },
  // «He himself will redeem Israel from all their sins.»
  { verse: '19.130.8', lasts: 7.6, cues: [
    ['world', 0, 7, { zoom: 1 }], ['air', 0.4, 2, { petals: 0.5 }], [row('dove', 3).join(' '), 0.3, 0, { up: 1 }, 'smooth', 0.3], [row('dove', 3).join(' '), 0.3, 6.6, { dx: 250, y: -500 }, 'even', 0.3],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of, during }) {
  const { far: high } = journey(LEGS, during);
  for (const [name, at] of Object.entries(HANGS)) of(name).y += high - at;
  // He is at the bottom until the light lifts him.
  if (beat < WAITS) { of('man').y += high; of('beam').y += high; }
  const u = (time * 0.45) % 1; of('drip').y -= 300 * (1 - u * u); of('drip').show = beat > HEARD || u > 0.97 ? 0 : 0.9;
  CALLS.forEach((name, i) => {
    const up = ((time - 4.6) * 0.3 + i / 4) % 1; const begun = time > 4.6 + i * 0.83;
    Object.assign(of(name), { y: high - 130 - up * 900, size: 0.7 + up * 1.1, show: begun ? 0.9 * Math.min(1, up * 8) * (1 - up) : 0 });
  });
  of('beam').size = 1; of('beam').wide = 1 + 0.03 * swing(time, 1.9); of('star/rays').turn = 4 * swing(time, 0.8); of('star/glow').size = 1 + 0.1 * swing(time, 2.4);
  if (beat === WAITS && since < 5.6) of('man').y -= 10 * Math.sin(Math.min(since / 5.4, 1) * Math.PI) + 3 * swing(time, 1.7) * Math.min(1, since);
  of('glow').dx = of('guard').dx - 30; of('glow').size *= 1 + 0.05 * swing(time, 6);
  row('on', 6).forEach((name, i) => { of(name).y -= 5 * Math.abs(swing(time, 2.6, i)); });
  row('dove', 3).forEach((name, i) => { const flap = 26 * swing(time, 8, i); of(`${name}/wing-f`).turn = flap; of(`${name}/wing-b`).turn = flap * 0.8; });
}
