// David is anointed, 1 Samuel 16,1–13, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is the horn. It is lifted over seven tall brothers, and not a drop comes out.
// A ring of light shows what the Lord looks at.

import { goes } from '../walk-kit.js';

const [MOURNS, FIRST, SEVEN, FIELD, OIL] = [0, 1, 2, 3, 4];
const SONS = { 'son-1': 'man2', 'son-2': 'farmer', 'son-3': 'man8', 'son-4': 'man3', 'son-5': 'man9', 'son-6': 'young2', 'son-7': 'man7' };
const NAMES = Object.keys(SONS), ALL = NAMES.join(' ');
/** Where each of them stands when he has been let go: in a row behind. */
const ROW = [[-150, 0.4], [-106, 0.46], [150, 0.4], [106, 0.46], [-62, 0.52], [62, 0.52], [12, 0.56]];
/** The second to the seventh come faster and faster. */
const COMES = [0.2, 2, 3.6, 5, 6.2, 7.2];
/** Where he has the horn, in the poses that hold it. */
const HANDS = { lifts: [36, -138], holds: [50, -80] };

export const cast = {
  samuel: { is: { mourns: 'samuel.sitsad', sits: 'samuel.sit', stands: 'samuel.stand', walks: 'samuel.walk', lifts: 'samuel.up', holds: 'samuel.give', asks: 'samuel.talk', looks: 'samuel.back' }, over: 6, shadow: 32 }, horn: { over: 9, sharp: 1.4 }, light: { is: 'fall/light', over: 2, sharp: 0.7 },
  isai: { is: { stands: 'isai.stand', shows: 'isai.point', shrugs: 'isai.talk', calls: 'isai.raise' }, over: 4, shadow: 32 }, ...Object.fromEntries(Object.entries(SONS).map(([name, look]) => [name, { is: { stands: `${look}.stand`, walks: `${look}.walk`, looks: `${look}.back`, bows: `${look}.fold` }, over: 4, shadow: 32 }])), lens: { over: 12, lit: 'warm rays', sharp: 1.3 }, missing: { over: 10 },
  knoll: { is: 'saul-king/knoll', behind: true, over: 0, sharp: 0.7 }, david: { is: { sits: 'david.sit+harp:curls,bare', walks: 'david.walk:curls,bare', runs: 'david.run:curls,bare', stands: 'david.stand:curls,bare', kneels: 'david.kneel:curls,bare', carries: 'david.hold+lamb:curls,bare', feels: 'david.heart:curls,bare' }, over: 7, shadow: 30 },
  'sheep-1': { is: 'a-sheep', behind: true, over: 1, shadow: 30 }, 'sheep-2': { like: 'sheep-1', behind: true, over: 1, shadow: 30 }, 'sheep-3': { like: 'sheep-1', behind: true, over: 1, shadow: 30 }, 'lamb-1': { is: 'a-lambstand', behind: true, over: 2, shadow: 18 }, oil: { is: 'saul-king/oil', over: 9, lit: 'glow stream' }, dove: { is: 'dove', over: 10, lit: true },
};

export const first = {
  samuel: { dx: -30, z: 0.26, pose: 'mourns' }, horn: { dx: 78, y: -6, z: 0.22, size: 0.9, turn: 58 }, 'horn/glow': { show: 0 }, 'horn/gold': { size: 0.1, show: 0 }, light: { dx: 90, y: -500, z: 0.3, size: 0.5, show: 0 }, isai: { dx: 132, z: 0.36, face: -1 }, ...Object.fromEntries(NAMES.map((name, i) => [name, { dx: 330, z: 0.26, size: [1.22, 1.14, 1.1, 1.06, 1.08, 1.02, 1.04][i], pose: 'walks', face: -1 }])),
  lens: { dx: 24, y: -160, z: 0.16, size: 0.1, show: 0 }, 'lens/warm': { show: 0 }, 'lens/rays': { show: 0 }, missing: { dx: -34, y: -158, z: 0.2, size: 0.1 }, knoll: { dx: 60, z: 0.94, size: 1 }, david: { dx: 60, z: 0.95, y: -112, size: 0.8, pose: 'sits' }, 'sheep-1': { dx: 0, y: -98, z: 0.93, size: 0.7 }, 'sheep-2': { dx: 128, y: -88, z: 0.92, size: 0.7, face: -1 }, 'sheep-3': { dx: -60, y: -72, z: 0.91, size: 0.7 }, 'lamb-1': { dx: 96, y: -78, z: 0.9, size: 0.9, face: -1 },
  oil: { dx: 20, y: -94, z: 0.19, show: 0 }, 'oil/stream': { size: 0.1 }, 'oil/glow': { show: 0 }, dove: { dx: 200, y: -460, z: 0.2, size: 0.8, show: 0, face: -1 }, world: { far: 0 }, sky: { is: 'evening' },
};

const hisHeart = (at, over = 1.2) => [['lens', at, 0, { up: 1, dx: 24, y: -186, size: 0.1 }], ['lens', at, 0.2, { show: 1 }], ['lens', at, 0.4, { size: 1 }, 'pop'], ['lens', at + 0.5, over * 0.4, { y: -104 }], ['lens', at + 0.5 + over, 0.3, { show: 0 }]];

export const beats = [
  // «How long will you mourn over Saul? Fill your horn with oil, and go.»
  { verse: '9.16.1', lasts: 9, cues: [
    ['samuel horn', 0, 0.4, { up: 1 }], ['light', 1.4, 0, { up: 1 }], ['light', 1.4, 1.4, { show: 1, y: -360 }, 'out'], ['world', 0, 0, { night: 0.18 }], ['world', 1.4, 1.4, { night: 0 }], ['samuel', 2.4, 0, { pose: 'sits', face: 1 }], ['horn', 2.8, 0.7, { turn: 0, y: -40 }, 'pop'], ['horn/glow', 3.4, 0.8, { show: 1 }], ['horn/gold', 3.6, 0, { show: 1 }], ['horn/gold', 3.6, 1.4, { size: 1 }, 'even'],
    ['samuel', 5, 0, { pose: 'stands' }], ['horn', 5.4, 0.6, { dx: 0, y: -80, size: 0.4 }], ['samuel', 6, 0, { pose: 'holds' }], ['light', 6, 1.6, { show: 0 }], ['sky', 5.6, 1.4, 'morning'], ['samuel', 6.8, 0, { pose: 'walks' }], ['samuel', 6.8, 2, { dx: 40 }, 'even'],
  ] },
  // Samuel saw Eliab, and thought: «Surely this is he.» But the Lord said: «Do not look at how tall he is.»
  { verse: '9.16.7', lasts: 11, cues: [
    ['samuel', 0, 0.7, { dx: -62, z: 0.24 }], ['samuel', 0.7, 0, { pose: 'stands' }], ['isai', 0.3, 0.4, { up: 1 }], ['isai', 0.9, 0, { pose: 'shows' }], ['son-1', 1, 0, { up: 1 }], ['son-1', 1, 1.5, { dx: 24 }, 'even'], ['son-1', 2.5, 0, { pose: 'stands' }], ['samuel', 3, 0, { pose: 'lifts' }], ['horn', 3.7, 0.4, { turn: 118 }], ['samuel horn', 4.4, 0, { sways: 6 }], ['samuel horn', 5.4, 0, { sways: 0 }], ['horn', 5.4, 0.3, { turn: 0 }], ['samuel', 5.6, 0, { pose: 'holds' }], ['light', 5, 0, { up: 1, dx: 24, y: -470 }], ['light', 5, 0.8, { show: 0.8, y: -410 }], ...hisHeart(6, 2.4), ['light', 8.8, 0.6, { show: 0 }],
    ['son-1', 9.2, 0, { pose: 'walks' }], ['son-1', 9.2, 1.4, { dx: ROW[0][0], z: ROW[0][1] }, 'even'], ['son-1', 10.6, 0, { pose: 'stands', face: 1 }],
  ] },
  // Jesse let seven of his sons pass before Samuel. «The Lord has not chosen these.»
  { verse: '9.16.10', lasts: 11.4, cues: [
    ...NAMES.slice(1).flatMap((name, i) => { const [at, k] = [COMES[i], [1, 0.85, 0.7, 0.6, 0.5, 0.45][i]]; const [dx, z] = ROW[i + 1]; return [[name, at, 0, { up: 1, dx: 260 }], [name, at, 0.7 * k + 0.1, { dx: 24 }, 'even'], [name, at + 0.7 * k + 0.1, 0, { pose: 'stands' }], ['samuel', at + 0.7 * k, 0, { pose: 'lifts' }], ['horn', at + 0.7 * k + 0.05, 0.25 * k, { turn: 118 }], ['horn', at + 1.1 * k, 0.2 * k, { turn: 0 }], ['samuel', at + 1.1 * k + 0.2, 0, { pose: 'holds' }], ['lens', at + 0.7 * k + 0.1, 0, { up: 1, dx: 24, y: -104, size: 1 }], ['lens', at + 0.7 * k + 0.1, 0.12, { show: 1 }], ['lens', at + 1.3 * k + 0.1, 0.12, { show: 0 }], [name, at + 1.4 * k + 0.2, 0, { pose: 'walks', face: dx > 0 ? 1 : -1 }], [name, at + 1.4 * k + 0.2, 0.9, { dx, z }, 'even'], [name, at + 1.4 * k + 1.1, 0, { pose: 'stands', face: dx > 0 ? -1 : 1 }]]; }),
    ['isai', 9, 0, { pose: 'shrugs' }], ['isai', 9, 0.4, { dx: 96, z: 0.3 }], ['samuel', 9, 0, { pose: 'stands' }], ['samuel', 9.6, 0, { pose: 'looks' }], [ALL, 10, 0, { pose: 'bows' }],
  ] },
  // «Are these all the boys?» «There is the youngest. But he is out with the sheep.»
  { verse: '9.16.11', lasts: 12, cues: [
    ['samuel', 0, 0, { pose: 'asks' }], ['missing', 0.4, 0, { up: 1 }], ['missing', 0.4, 0.4, { size: 1 }, 'pop'], ['isai', 1.6, 0, { pose: 'shows', face: 1 }], ['missing', 2.8, 0.3, { size: 0.1, up: 0 }], [`samuel isai ${ALL}`, 3, 0.4, { show: 0 }], ['knoll', 3, 0, { up: 1 }], ['knoll', 3, 0.8, { z: 0.6 }, 'out'], ['david sheep-1 sheep-2 sheep-3 lamb-1', 3, 0, { up: 1 }], ['david', 3, 0.8, { z: 0.61 }, 'out'], ['sheep-1', 3, 0.8, { z: 0.59 }, 'out'], ['sheep-2', 3, 0.8, { z: 0.58 }, 'out'], ['sheep-3', 3, 0.8, { z: 0.57 }, 'out'], ['lamb-1', 3, 0.8, { z: 0.56 }, 'out'], ['world', 3, 0, { at: 'david', up: 40 }], ['world', 3.2, 1.6, { zoom: 1.3 }], ['sky', 3, 0.8, 'day'],
    ['son-7', 6, 0, { up: 1, show: 1, dx: -260, y: -30, z: 0.605, size: 0.84, pose: 'walks', face: 1 }], ['son-7', 6, 1.4, { dx: -16, y: -104 }, 'even'], ['david', 7.2, 0, { pose: 'stands', face: -1 }], ['son-7', 7.4, 0, { pose: 'looks' }], ['world', 7.8, 1.2, { zoom: 1 }], ['david', 8.2, 0, { pose: 'runs' }], ['david', 8.2, 1.6, { dx: -300, y: 10, size: 0.86 }, 'even'], ['son-7', 8.6, 0, { pose: 'walks', face: -1 }], ['son-7', 8.6, 1.8, { dx: -340, y: 0 }, 'even'], ['lamb-1', 8.6, 0, { face: -1, jumps: 5 }], ['lamb-1', 8.6, 1.8, { dx: -260, y: -10 }, 'even'], ['sheep-1 sheep-2 sheep-3', 9, 0, { face: -1 }],
    ['knoll sheep-1 sheep-2 sheep-3', 10.6, 0.4, { up: 0 }], ['lamb-1 david', 10.4, 0, { up: 0, jumps: 0 }], ['son-7', 10.4, 0, { up: 0, dx: ROW[6][0], y: 0, z: ROW[6][1], size: 1.04, face: -1, pose: 'stands' }], [`samuel isai ${ALL}`, 10.8, 0.4, { show: 1 }], ['son-7', 10.8, 0, { up: 1 }], [ALL, 10.8, 0, { pose: 'stands' }], ['samuel', 10.8, 0, { pose: 'stands' }], ['isai', 10.8, 0, { face: -1, pose: 'stands', dx: 128 }],
  ] },
  // «Rise and anoint him, for this is he.» From that day the Spirit of the Lord came over David.
  { verse: '9.16.13', lasts: 13, cues: [
    ['david', 0.2, 0, { up: 1, dx: 280, y: 0, z: 0.22, size: 0.8, pose: 'carries', face: -1 }], ['david', 0.2, 1.3, { dx: 24 }, 'even'], ['light', 1.4, 0, { up: 1, dx: 24, y: -480 }], ['light', 1.4, 1, { show: 1, y: -400 }], ['lens', 1.8, 0, { up: 1, dx: 24, y: -160, size: 0.1 }], ['lens', 1.8, 0.2, { show: 1 }], ['lens', 1.8, 0.4, { size: 1 }, 'pop'], ['lens', 2.3, 0.5, { y: -84 }], ['lens/warm', 2.8, 0.4, { show: 1 }], ['lens/cold', 2.9, 0.2, { show: 0 }], ['lens/rays', 3, 0.5, { show: 1 }], ['lens', 4.8, 0.4, { show: 0 }],
    ['samuel', 4.2, 0, { pose: 'lifts' }], ['david', 4.8, 0, { pose: 'kneels' }], ['samuel', 5.2, 0.4, { dx: -48 }], ['horn', 5.4, 0.4, { turn: 118 }], ['oil', 5.8, 0, { up: 1, show: 1 }], ['oil/stream', 5.8, 0.4, { size: 1 }, 'fall'], ['oil/glow', 6.1, 0.8, { show: 1 }], ['sky', 6, 1.6, 'gold'], [ALL, 6.4, 0, { pose: 'bows' }, 'smooth', 0.12], ['isai', 6.6, 0, { pose: 'calls' }], ['dove', 6.6, 0, { up: 1 }], ['dove', 6.6, 0.4, { show: 1 }], ['dove', 6.6, 1.6, { dx: 22, y: -196 }, 'out'], ['oil/stream', 8, 0.3, { show: 0 }], ['horn', 8, 0.2, { turn: 0 }], ['samuel', 8.2, 0, { pose: 'stands' }],
    // He went back to the sheep. Nothing was seen on him.
    [`samuel isai ${ALL}`, 9, 0.6, { up: 0 }], ['dove oil/glow', 9, 0.8, { show: 0 }], ['light', 9, 1.4, { show: 0.35 }], ['sky', 9, 1.2, 'starry'], ['knoll', 9.2, 0, { z: 0.6 }], ['knoll', 9.2, 0.5, { up: 1 }], ['sheep-1 sheep-2 sheep-3', 9.2, 0.5, { up: 1, z: 0.4 }], ['sheep-1', 9.2, 0, { dx: -70, y: -30 }], ['sheep-2', 9.2, 0, { dx: 108, y: -20 }], ['sheep-3', 9.2, 0, { dx: -120, y: -8 }], ['david', 9.6, 0, { pose: 'sits' }], ['david', 9.2, 0.6, { z: 0.36, size: 0.94 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  const [samuel, horn] = [of('samuel'), of('horn')];
  if (beat > MOURNS || since > 6) { const at = HANDS[samuel.pose]; Object.assign(horn, at ? { dx: samuel.dx + at[0], y: at[1], z: samuel.z - 0.004 } : { show: 0 }); }
  of('light/rays').turn = time * 12;
  of('lens/rays').turn = time * 14;
  if (beat === MOURNS && since > 2.8) of('horn').y += 4 * swing(time, 2);
  if (beat === FIRST || beat === SEVEN) of('lens/cold').size = 1 - 0.04 * Math.abs(swing(time, 3));
  if (beat === OIL) { of('lens/warm').size = 1 + 0.1 * Math.max(0, swing(time, 6)); of('oil/stream').wide = 1 + 0.12 * swing(time, 14); of('dove').y += 4 * swing(time, 3); }
  if (beat === FIELD || beat === OIL) [1, 2, 3].forEach((n) => { of(`sheep-${n}`).turn += 1.6 * swing(time, 1.8, n); });
}
