// Cain and Abel, Genesis 4,1–16, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is what God warns Cain of: it crouches at the door, and it wants him. It comes up
// out of his own shadow. When he will not turn it away, it is the beast that springs, and it takes the
// picture with it. Then the ground cries out.

import { goes, sound, thump, VOICE } from '../walk-kit.js';

const [GIFTS, DOOR, FIELD, GROUND, MARK] = [0, 1, 2, 3, 4];
const CRIES = ['cry-1', 'cry-2', 'cry-3'];
const HERE = -30;

export const cast = {
  ...VOICE, 'altar-1': { over: 2, shadow: 56 }, 'altar-2': { like: 'altar-1', limbs: true, over: 2, shadow: 56 }, plume: { over: 1, sharp: 0.7 }, crawl: { over: 6, sharp: 0.7 }, beam: { sharp: 0.4 },
  cain: { is: { stands: 'kain.stand', holds: 'kain.hold+sheaf', falls: 'kain.sad', walks: 'kain.walk', turns: 'kain.back', strikes: 'kain.strike+hoe', leads: 'kain.staff+hoe', shrugs: 'kain.talk', feels: 'kain.heart', hides: 'kain.weep', pleads: 'kain.plead', kneels: 'kain.kneel' }, over: 5, shadow: 30 },
  abel: { is: { stands: 'abel.stand', holds: 'abel.hold+lamb', kneels: 'abel.kneel', lifts: 'abel.up', walks: 'abel.walk', goes: 'abel.staff+staff', looks: 'abel.backraise' }, over: 5, shadow: 30 },
  'sheep-1': { is: 'sheep', over: 4, shadow: 30 }, 'sheep-2': { like: 'sheep-1', over: 4 }, lamb: { is: 'lambstand', over: 6, shadow: 20 }, beast: { over: 3 }, light: { is: 'fall/light', over: 7, sharp: 0.8 },
  grain: { behind: true, over: 4, sharp: 0.6, travels: 60 }, dark: { is: 'day-1/dark', over: 30, lit: true, sharp: 0.2, travels: 120 }, staff: { is: 'staff', over: 45, sharp: 1.2 }, crack: { over: 4 }, ...Object.fromEntries(CRIES.map((name, i) => [name, { ...(i && { like: 'cry-1' }), over: 8 }])),
  'band-1': { sharp: 0.8 }, 'band-2': { like: 'band-1', limbs: true, sharp: 0.8 }, spark: { is: 'day-6/spark-1', over: 9 },
};

export const first = {
  'altar-1': { dx: -88, z: 0.32 }, 'altar-1/fruit': { size: 0.1, show: 0 }, 'altar-1/fire': { size: 0.1, show: 0 }, 'altar-2': { dx: 104, z: 0.32 }, 'altar-2/fruit': { show: 0 }, 'altar-2/fire': { size: 0.1, show: 0 },
  plume: { dx: 104, y: -96, z: 0.33, size: 0.1, show: 0 }, crawl: { dx: -84, y: -88, z: 0.31, size: 0.1, show: 0 }, beam: { dx: 104, z: 0.34, show: 0 },
  cain: { dx: -146, z: 0.2, pose: 'holds' }, abel: { dx: 150, z: 0.2, pose: 'holds', face: -1 }, 'sheep-1': { dx: 196, z: 0.28, size: 0.8, face: -1 }, 'sheep-2': { x: 330, z: 0.34, size: 0.8, face: -1 }, lamb: { dx: 60, z: 0.12, size: 0.75, face: -1 },
  beast: { dx: HERE - 34, y: 16, z: 0.24, size: 0.12, show: 0 }, 'beast/eyes': { show: 0 }, light: { dx: 130, y: -330, z: 0.3, size: 0.1, show: 0 }, grain: { z: 0.05, y: 150 }, dark: { z: 0.02, y: 200, show: 0 }, staff: { dx: 40, y: -300, z: 0.125 },
  'grain/grey': { show: 0 }, crack: { dx: 24, z: 0.13, size: 0.1 }, 'crack/glow': { show: 0 }, ...Object.fromEntries(CRIES.map((name) => [name, { dx: 24, z: 0.128, size: 0.4 }])),
  'band-1': { x: -250, dx: -60, z: 0.62 }, 'band-2': { x: 250, dx: 60, z: 0.62, face: -1 }, spark: { size: 0.1, show: 0 }, voice: { dx: 40, y: -190, z: 0.2, face: -1 },
  world: { far: 0 }, sky: { is: 'morning' },
};

const seen = (names, at) => [[names, at, 0.35, { up: 1 }, 'pop', 0.08]];
const cries = (name, at) => [[name, at, 0, { up: 1, size: 0.4, show: 1, y: 0 }], [name, at + 0.01, 1.7, { size: 2.3, y: -190 }, 'out'], [name, at + 0.7, 1, { show: 0 }]];

export const beats = [
  // Each comes with what he has. The Lord looks at Abel and his gift, and not at Cain and his.
  { verse: '1.4.4', lasts: 8.6, cues: [
    ...seen('altar-1 altar-2 cain abel sheep-1 sheep-2 lamb', 0.1), ['cain', 1.1, 0, { pose: 'stands' }], ['altar-1/fruit', 1.1, 0.4, { show: 1, size: 1 }, 'pop'], ['abel', 1.6, 0, { pose: 'kneels' }], ['altar-1/fire altar-2/fire', 2.2, 0.1, { show: 1 }], ['altar-1/fire altar-2/fire', 2.2, 0.5, { size: 1 }, 'pop'],
    ['plume', 2.7, 0, { up: 1, show: 0.9 }], ['plume', 2.7, 1.4, { size: 1.15 }, 'out'], ['beam', 3.9, 0, { up: 1 }], ['beam', 3.9, 0.9, { show: 1 }], ['abel', 4.3, 0, { pose: 'lifts' }], ['altar-1/fire', 3.2, 0.6, { size: 0.5 }], ['crawl', 3.2, 0, { up: 1, show: 0.95 }], ['crawl', 3.2, 1.7, { size: 0.86 }, 'out'],
    ['cain', 4.6, 0, { pose: 'turns' }], ['cain', 5.6, 0, { pose: 'stands', face: 1 }], ['altar-1/fire', 5.4, 0.7, { size: 0.1, show: 0 }], ['cain', 6.6, 0, { pose: 'falls' }], ['world', 6.8, 1.6, { night: 0.2 }],
  ] },
  // «It crouches at the door and wants you. But you must rule over it.»
  { verse: '1.4.7', lasts: 9, cues: [
    ['altar-1 altar-2 plume crawl beam abel sheep-1 sheep-2 lamb', 0, 0.4, { up: 0 }], ['sky', 0.1, 1.4, 'dusk'], ['cain', 0.1, 0.9, { dx: HERE }, 'even'], ['cain', 0.1, 0, { pose: 'walks' }], ['cain', 1, 0, { pose: 'falls' }], ['world', 0.6, 0, { at: 'cain', up: 90 }], ['world', 0.7, 1.6, { zoom: 1.3, night: 0.34 }],
    // It is his own shadow.
    ['beast', 1.1, 0, { up: 1 }], ['beast', 1.1, 0.8, { show: 0.8 }], ['beast', 1.2, 2.2, { size: 0.86, y: 0, dx: HERE - 74, z: 0.26 }], ['beast', 2.4, 0.6, { show: 1 }], ['beast/eyes', 3.1, 0.25, { show: 1 }], ['beast/head', 3.4, 0.4, { turn: -10 }],
    ['light', 3.7, 0, { up: 1 }], ['light', 3.7, 0.9, { show: 1, size: 0.55, y: -290, dx: 84 }, 'out'], ...sound(4.3, { dx: 56, y: -190, z: 0.2 }), ['cain', 4.5, 0, { pose: 'feels' }], ['beast', 4.5, 0.7, { size: 0.5, dx: HERE - 98 }], ['beast/head', 4.5, 0.5, { turn: 14 }],
    // The light waits. He turns his back on it.
    ['cain', 6.2, 0, { pose: 'falls' }], ['cain', 6.8, 0, { face: -1 }], ['light', 7, 0.9, { show: 0, y: -330 }], ['beast', 7, 1.6, { size: 1.24, dx: HERE - 58 }], ['beast/head', 7, 0.8, { turn: -12 }],
  ] },
  // «Come, let us go out into the field.»
  { verse: '1.4.8', lasts: 9, cues: [
    ['cain beast voice light', 0, 0.3, { up: 0 }], ['world', 0, 0.5, { zoom: 1, night: 0 }], ['sky', 0, 0.8, 'gold'], ['grain', 0.1, 0, { up: 1 }], ['grain', 0.1, 0.8, { y: -2 }, 'out'],
    ['abel', 0.2, 0, { dx: -20, z: 0.12, face: 1, pose: 'goes', up: 1 }], ['abel', 0.2, 2.6, { dx: 66 }, 'even'], ['lamb', 0.2, 0, { up: 1, dx: 42, z: 0.1, face: 1, jumps: 6 }], ['lamb', 0.2, 2.6, { dx: 124 }, 'even'], ['lamb', 2.8, 0, { jumps: 0 }],
    ['cain', 0.3, 0, { dx: -118, z: 0.13, face: 1, pose: 'leads', up: 1, size: 1 }], ['cain', 0.3, 2.7, { dx: -40 }, 'even'], ['beast', 0.4, 0, { up: 1, dx: -200, y: 26, z: 0.2, size: 0.8 }], ['beast', 0.4, 3, { dx: -112 }, 'even'], ['beast/head', 0.4, 0.4, { turn: 6 }],
    ['abel', 2.8, 0, { pose: 'looks' }], ['sky', 3, 1.4, 'red'], ['beast', 3.4, 1.4, { size: 1.5, dx: -96 }], ['cain', 3.6, 0.8, { dx: 6 }, 'even'], ['cain', 4.3, 0, { pose: 'strikes' }], ['beast/head', 4.2, 0.5, { turn: -18 }],
    // It springs, and there is nothing to see.
    ['beast', 4.8, 0.34, { size: 7, dx: 60, y: 260, z: 0.03 }, 'fall'], ['dark', 4.9, 0, { up: 1 }], ['dark', 4.94, 0.16, { show: 1 }], ['sky', 5, 0.6, 'void'], ['beast abel cain lamb', 5.3, 0, { up: 0 }], ['beast/eyes', 5.2, 0, { show: 0 }],
    ['staff', 6, 0, { up: 1, turn: 12 }], ['staff', 6, 0.9, { y: 0, turn: 24 }, 'fall'], ['staff', 6.9, 0.5, { turn: 88, y: 4 }, 'fall'], ...thump(7.4, 5),
  ] },
  // «Where is your brother Abel?» «The voice of your brother's blood cries to me from the ground.»
  { verse: '1.4.10', lasts: 9.9, cues: [
    ['sky', 0.2, 1.4, 'fog'], ['dark', 0.2, 1.2, { show: 0 }], ['lamb', 0.2, 0, { up: 1, dx: 92, z: 0.1, face: -1 }], ['sheep-1', 0.2, 0, { up: 1, dx: 146, z: 0.16, face: -1 }], ['cain', 0.2, 0, { up: 1, dx: -112, z: 0.16, face: -1, pose: 'turns' }], ['dark', 1.5, 0, { up: 0 }],
    ['light', 0.6, 0, { up: 1, dx: 260, y: -210, z: 0.14, size: 0.46, show: 1 }], ['light', 0.6, 1.5, { dx: 40, y: -170 }], ['lamb', 1.6, 0.3, { turn: 8 }], ['lamb', 2, 0.3, { turn: 0 }], ['light', 2.8, 1, { dx: -50, y: -190 }], ...sound(3.7, { dx: -84, y: -150, z: 0.13, face: 1 }),
    // «I do not know. Am I my brother's keeper?»
    ['cain', 3.9, 0, { pose: 'shrugs', face: 1 }], ['cain', 4.4, 0, { face: -1 }], ['cain', 4.7, 0, { face: 1 }], ['cain', 5, 0, { face: -1 }], ['cain', 5.3, 0, { face: 1 }],
    ['world', 5.6, 0.2, { shake: 5 }], ['crack', 5.6, 0, { up: 1 }], ['crack', 5.6, 0.7, { size: 1 }, 'out'], ['crack/glow', 6, 0.8, { show: 1 }], ...cries('cry-1', 6.1), ...cries('cry-2', 6.7), ...cries('cry-3', 7.3), ...cries('cry-1', 7.9), ...cries('cry-2', 8.5), ['lamb', 5.7, 0.3, { dx: 112 }], ['cain', 6.4, 0, { pose: 'hides' }], ['world', 7.4, 1, { shake: 0 }],
    ['grain/grey', 6.8, 0, { show: 1 }], ['grain/gold', 6.8, 2, { show: 0 }], ['sky', 6.6, 2, 'red'],
  ] },
  // The Lord put a mark on Cain, so that nobody who met him would kill him.
  { verse: '1.4.15', lasts: 9.8, cues: [
    ['cry-1 cry-2 cry-3 sheep-1 light', 0, 0.3, { up: 0 }], ['sky', 0, 1.4, 'fog'], ['cain', 0.2, 0, { pose: 'walks', face: 1, steps: 0.4 }], ['cain', 0.2, 1.8, { dx: -36, z: 0.3 }, 'even'], ['crack/glow', 0.3, 1, { show: 0.4 }],
    ['band-1 band-2', 1.3, 0.6, { up: 1 }, 'out'], ['band-1/s1 band-1/s2 band-1/s3 band-1/s4 band-2/s1 band-2/s2 band-2/s3 band-2/s4', 1.9, 0.5, { turn: 38 }, 'pop', 0.04], ['band-1 band-2', 2.2, 1.4, { z: 0.5, dx: 0 }, 'even'], ['cain', 2, 0, { pose: 'feels' }], ['cain', 2.5, 0, { face: -1 }], ['cain', 2.9, 0, { face: 1 }], ['cain', 3.3, 0, { pose: 'pleads' }],
    // The light comes back to him.
    ['light', 3.6, 0, { up: 1, dx: -10, y: -520, z: 0.28, size: 0.5, show: 0 }], ['light', 3.6, 0.3, { show: 1 }], ['light', 3.6, 1.2, { y: -260 }, 'out'], ['spark', 4.6, 0, { up: 1, dx: -10, y: -260, z: 0.29, size: 0.4, show: 1 }], ['spark', 4.6, 0.7, { dx: -22, y: -112, size: 0.3 }], ['light', 5, 0.8, { show: 0 }],
    ['band-1/s1 band-1/s2 band-1/s3 band-1/s4 band-2/s1 band-2/s2 band-2/s3 band-2/s4', 5.4, 0.6, { turn: 0 }, 'smooth', 0.05], ['band-1 band-2', 6.1, 1.2, { z: 0.8 }], ['band-1 band-2', 6.6, 0.8, { show: 0 }], ['cain', 6, 0, { pose: 'stands' }],
    ['cain', 6.6, 0, { pose: 'walks', steps: 0.4 }], ['cain', 6.6, 3.1, { dx: 150, z: 1.5 }, 'even'], ['cain', 8.6, 1, { show: 0.25 }], ['lamb', 6.4, 0, { dx: 78 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  for (const name of ['altar-1/fire', 'altar-2/fire']) Object.assign(of(name), { wide: 1 + 0.08 * swing(time, 9, name.length), sways: 0 });
  of('plume').wide = 1 + 0.1 * swing(time, 1.4);
  of('crawl').wide = 1 + 0.06 * swing(time, 1.1);
  of('beast/tail').turn += 12 * swing(time, 2);
  of('beast').y += 2 * swing(time, 1.5);
  of('grain').wide = 1 + 0.003 * swing(time, 1.3);
  of('light').size *= 1 + 0.05 * swing(time, 2.4);
  of('light/rays').turn = time * 12;
  // The mark goes with him all the way.
  if (beat === MARK && since > 5.3) Object.assign(of('spark'), { dx: of('cain').dx + 2, z: of('cain').z - 0.01, y: -132, size: 0.3 * (1 + 0.14 * swing(time, 3)), show: 1 });
  if (beat === GIFTS || beat === DOOR || beat === FIELD || beat === GROUND) of('spark').show = 0;
}
