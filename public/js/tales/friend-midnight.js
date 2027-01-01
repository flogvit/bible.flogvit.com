// The friend at midnight, Luke 11,5–9 (docs/claude/vandring.md). One window after another is lit, and a whole street is
// awake before he has his three loaves.
import { comes, each, goes, leaves, row, says, sound, swing, thump, VOICE } from '../walk-kit.js';

const [GUEST, KNOCKS, INSIDE, OPENS, ASK] = [0, 1, 2, 3, 4];
const LIGHTS = ['street/w0', 'street/w1', 'street/w2l', 'street/w2r', 'street/w3l', 'street/w3r', 'portal/win-l', 'portal/win-r', 'homes/t1', 'homes/t2l', 'homes/t2r', 'homes/t3l', 'homes/t3r'];
const KIDS = row('kid', 3);

export const beside = { story: 'lignelsen-om-vennen-midt-pa-natten', verse: '42.11.5', sky: 'night', land: 'city' };

export const cast = {
  homes: { is: 'resurrection/town', behind: true, sharp: 0.42, lit: 't1 t2l t2r t3l t3r' }, street: { is: 'resurrection/street', behind: true, over: 0, sharp: 0.55, lit: 'w0 w1 w2l w2r w3l w3r open' }, portal: { is: 'ten-virgins/portal', behind: true, lit: 'inside light win-l win-r', over: 2 }, ...VOICE,
  man: { is: { stands: 'man.stand', welcomes: 'man.bless', empty: 'man.sad', walks: 'man.walk', knocks: 'man.reach', asks: 'man.give', waits: 'man.heart', carries: 'man.hold+breadbasket', glad: 'man.raise' }, over: 8, shadow: 30, lit: true }, traveller: { is: { walks: 'old2.walk+staff', stands: 'old2.stand', sits: 'old2.sit', eats: 'old2.sit+bread' }, over: 7, shadow: 30, lit: true }, loaves: { says: '#bread #bread #bread', tail: 'left', over: 30 }, no: { says: '!#key bed@80,110*1.2', tail: 'right', over: 30 },
  room: { is: 'last-supper/loft', behind: true, over: -4, sharp: 0.6, travels: 60 }, bed: { is: 'bed@80,110*2.2', over: 4 }, friend: { is: { sleeps: 'man4.lie', sits: 'man4.sitraise', grumbles: 'man4.sitsad', stands: 'man4.stand', gives: 'man4.give+breadbasket' }, over: 6, shadow: 30 }, ...each(KIDS, (i) => ({ is: { sleeps: `${['child', 'girl2', 'child4'][i]}.lie`, sits: `${['child', 'girl2', 'child4'][i]}.sit` }, over: 7 })),
};

export const first = {
  homes: { dx: -60, z: 1.3 }, street: { dx: 20, z: 0.8 }, portal: { dx: 78, z: 0.56, size: 0.95 }, 'portal/light': { show: 0 }, 'street/open': { show: 0 }, ...each(LIGHTS, () => ({ show: 0 })), voice: { z: 0.3 }, man: { dx: -74, z: 0.3 }, traveller: { dx: -250, x: -90, z: 0.22 }, loaves: { dx: -22, y: -150, z: 0.28, size: 0.1 }, no: { dx: 56, y: -170, z: 0.5, size: 0.1 }, room: { z: 0.7 }, bed: { dx: 8, z: 0.34 }, friend: { dx: -16, y: -70, z: 0.33, pose: 'sleeps' }, ...each(KIDS, (i) => ({ dx: [34, 66, 6][i], y: -62 + i * 4, z: 0.325 - i * 0.004, size: 0.72, pose: 'sleeps', face: i % 2 ? -1 : 1 })), world: { far: 0, night: 0.5 }, sky: { is: 'night' },
};

const knock = (at) => [['man', at, 0, { pose: 'knocks' }], ...[0, 0.35, 0.7].flatMap((t) => [['world', at + t, 0, { shake: 2.4 }], ['world', at + t + 0.01, 0.28, { shake: 0 }, 'ring'], ['man', at + t, 0.1, { turn: 4 }], ['man', at + t + 0.1, 0.15, { turn: 0 }]]), ...sound(at, { dx: 60, y: -110 })];
const lights = (at, names) => names.map((name, i) => [name, at + i * 0.3, 0.2, { show: 1 }]);

export const beats = [
  // «A friend of mine has come to me from a journey, and I have nothing to set before him.»
  { verse: '42.11.6', lasts: 9, cues: [
    ['homes street portal', 0, 0.5, { up: 1 }], ['man', 0.5, 0.4, { up: 1 }, 'pop'], ['traveller', 0.8, 0, { up: 1, x: -90, dx: -250, face: 1, pose: 'walks' }], ['traveller', 0.8, 1.9, { x: 0, dx: -118 }, 'even'], ['man', 2.2, 0, { pose: 'welcomes', face: -1 }], ['traveller', 2.8, 0, { pose: 'sits' }], ['man', 4, 0, { pose: 'stands', face: 1 }], ...says('loaves', 4.3, 2.6, 3, 0.3), ['man', 5.4, 0, { pose: 'empty' }], ['man', 7, 0, { pose: 'walks', face: 1 }], ['man', 7, 1.4, { dx: 44, z: 0.44 }, 'even'], ['man', 8.4, 0, { pose: 'stands' }],
  ] },
  // «Friend, lend me three loaves.»
  { verse: '42.11.5', lasts: 7, cues: [...knock(0.3), ['man', 1.8, 0, { pose: 'asks' }], ...says('loaves', 2, 2.4, 3, 0.2), ['loaves', 2, 0, { dx: 40 }], ...lights(1.4, ['homes/t1', 'street/w0']), ...knock(4.8)] },
  // «Do not bother me. The door is shut already, and my children are in bed with me.»
  { verse: '42.11.7', lasts: 11, cues: [
    [`homes street portal man traveller`, 0, 0.35, { up: 0 }], ['world', 0, 0, { bare: 1 }], ['room bed', 0.3, 0.4, { up: 1 }], ['friend', 0.4, 0.3, { up: 1 }], [KIDS.join(' '), 0.5, 0.3, { up: 1 }], ...[1.6, 1.9, 2.2].flatMap((at) => [['world', at, 0, { shake: 2.4 }], ['world', at + 0.01, 0.28, { shake: 0 }, 'ring']]), ['friend', 2.6, 0, { pose: 'sits' }], ['friend', 3.4, 0, { pose: 'grumbles' }], [KIDS.join(' '), 4.4, 0, { pose: 'sits' }, 'smooth', 0.4], ['no', 4.2, 0, { dx: -20, y: -176, z: 0.3, up: 1, show: 1 }], ['no', 4.2, 0.35, { size: 1 }, 'pop'], ['no', 7.4, 0.3, { size: 0.1, show: 0 }], [KIDS.join(' '), 7.4, 0, { pose: 'sleeps' }], ['friend', 7.6, 0, { pose: 'sleeps' }], ...[9, 9.3, 9.6, 9.9].flatMap((at) => [['world', at, 0, { shake: 3.4 }], ['world', at + 0.01, 0.28, { shake: 0 }, 'ring']]), ['friend', 9.8, 0, { pose: 'sits' }],
  ] },
  // «… yet because he will not give up he will rise and give him as much as he needs.»
  { verse: '42.11.8', lasts: 11.4, cues: [
    [`room bed friend ${KIDS.join(' ')}`, 0, 0.35, { up: 0 }], ['world', 0, 0, { bare: 0 }], ['homes street portal man', 0.3, 0.4, { up: 1 }], ...knock(0.6), ...lights(0.9, ['street/w1', 'street/w3l', 'homes/t2l', 'street/w2l', 'homes/t3r', 'street/w3r']), ...knock(2.4), ...lights(2.8, ['homes/t2r', 'street/w2r', 'homes/t3l']), ['man', 3.9, 0, { pose: 'waits' }], ...lights(4.2, ['portal/win-l', 'portal/win-r']), ['world', 2, 3, { night: 0.34 }], ['portal/leaf-l portal/leaf-r', 5.2, 0.5, { wide: 0.16 }], ['portal/arch', 5.2, 0.4, { show: 0 }], ['friend', 5.3, 0, { dx: 82, y: 0, z: 0.5, size: 0.95, pose: 'gives', face: -1 }], ['friend', 5.4, 0.3, { up: 1 }], ['man', 6.2, 0, { pose: 'asks' }], ['friend', 7, 0, { pose: 'stands' }], ['man', 7, 0, { pose: 'carries' }], ['man', 7.6, 0.16, { y: -14 }, 'out'], ['man', 7.76, 0.2, { y: 0 }, 'fall'], ['man', 8.4, 0, { face: -1 }], ['man', 8.4, 2, { dx: -72, z: 0.28 }, 'even'], ['traveller', 8.6, 0, { up: 1 }], ['traveller', 10.4, 0, { pose: 'eats' }],
  ] },
  // «Ask, and it will be given to you; seek, and you will find; knock, and the door will be opened to you.»
  { verse: '42.11.9', lasts: 6.4, cues: [
    ['man', 0.2, 0, { pose: 'glad', face: 1 }], ['world', 0.3, 0, { at: 'portal', up: 90 }], ['world', 0.4, 4, { zoom: 1.5, night: 0.26 }], ['friend', 0.6, 1, { show: 0 }], ['sky', 1, 4, 'dawn'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === GUEST && since > 2.8) of('traveller').y += 0.8 * swing(time, 1.6);
  if (beat === INSIDE && since < 2.6) { of('friend').y += 1.5 * swing(time, 1.9); KIDS.forEach((name, i) => { of(name).y += 1.2 * swing(time, 1.9, i); }); }
  if (beat === OPENS && since > 7 && since < 8.4) of('man').turn = 1.5 * swing(time, 8);
}
