// The servant who did what he should, Luke 17,7–10 (docs/claude/vandring.md). He comes in from the field, and the day is
// not over.
import { comes, goes, lent, swing } from '../walk-kit.js';

const [FIELD, HOME, DUTY] = [0, 1, 2];

export const beside = { story: 'lignelsen-om-den-unyttige-tjeneren', verse: '42.17.7', sky: 'gold', land: 'field' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves'], { behind: true, over: 1, sharp: 0.5 }), soil: { is: 'growing-seed/soil', behind: true, over: 3, sharp: 0.6, travels: 100 }, oxen: { is: 'plough@80,110*1.4', over: 6, shadow: 60 }, room: { is: 'last-supper/loft', behind: true, over: -4, sharp: 0.6, travels: 60 }, pane: { is: 'faithful-servant/pane', behind: true, over: -3, sharp: 0.7 }, table: { is: 'table@80,110*1.5', over: 5 }, meal: { is: 'tablefood@80,110*1.5', over: 6 }, pot: { is: 'salt/gryte', over: 6, lit: 'fire' },
  master: { is: { sits: 'rich.sit', points: 'rich.sittalk', eats: 'rich.sit+bread' }, over: 4 }, servant: { is: { ploughs: 'slave.pull', walks: 'slave.walk', stands: 'slave.stand', tired: 'slave.sad', cooks: 'slave.tend', serves: 'slave.give+tray', waits: 'slave.fold', eats: 'slave.sit+bread', bows: 'slave.heart' }, over: 9, shadow: 30 },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, soil: { z: 0.16 }, oxen: { dx: -60, z: 0.3 }, room: { z: 0.7 }, pane: { z: 0.7 }, table: { dx: 54, z: 0.28 }, meal: { dx: 54, z: 0.275, show: 0 }, pot: { dx: -100, z: 0.34 }, master: { dx: 62, y: -20, z: 0.38, face: -1 }, servant: { dx: -112, z: 0.28, pose: 'ploughs' }, world: { far: 0 }, sky: { is: 'gold' },
};

export const beats = [
  // «Suppose one of you has a servant who ploughs or looks after the sheep.»
  { verse: '42.17.7', lasts: 8.4, cues: [['ridge groves soil', 0, 0.5, { up: 1 }], ['oxen servant', 0.4, 0.4, { up: 1 }], ['oxen servant', 0.9, 5, { dx: 60 }, 'even'], ['servant', 0.9, 5, { dx: 8 }, 'even'], ['sky', 2, 4, 'dusk'], ['servant', 6.1, 0, { pose: 'tired' }], ['servant', 7, 0, { pose: 'stands' }]] },
  // «Will he not rather say: Make supper ready for me, and wait on me while I eat and drink?»
  { verse: '42.17.8', lasts: 14, cues: [
    ['ridge groves soil oxen', 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 1 }], ['room', 0.3, 0.4, { up: 1 }], ['table pot', 0.4, 0.4, { up: 1 }], ['master', 0.6, 0.3, { up: 1 }], ['servant', 0, 0, { dx: -250, x: -90 }], ['servant', 0.7, 0, { pose: 'walks', face: 1 }], ['servant', 0.7, 1.2, { x: 0, dx: -30, z: 0.24 }, 'even'], ['servant', 1.9, 0, { pose: 'stands' }], ['master', 2.3, 0, { pose: 'points' }], ['servant', 3.3, 0, { pose: 'walks', face: -1 }], ['servant', 3.3, 0.7, { dx: -66, z: 0.28 }, 'even'], ['servant', 4, 0, { pose: 'cooks' }], ['pot/fire', 4.4, 0.3, { size: 1.25 }, 'pop'], ['servant', 6.4, 0, { pose: 'serves', face: 1 }], ['servant', 6.4, 1, { dx: 4, z: 0.22 }, 'even'], ['meal', 7.6, 0, { up: 1 }], ['meal', 7.6, 0.3, { show: 1 }], ['master', 8.2, 0, { pose: 'eats' }], ['servant', 8.2, 0, { pose: 'waits' }], ['servant', 8.4, 0.7, { dx: -32 }],
    ['meal', 10.6, 0.4, { show: 0 }], ['master', 10.8, 0.5, { show: 0 }], ['servant', 11.4, 0, { pose: 'walks', face: 1 }], ['servant', 11.4, 0.6, { dx: -6, z: 0.22 }, 'even'], ['servant', 12, 0, { pose: 'eats' }], ['world', 8, 5, { night: 0.24 }],
  ] },
  // «So you too, when you have done everything you were told to do, should say: We have only done our duty.»
  { verse: '42.17.10', lasts: 6.4, cues: [['servant', 0.6, 0, { pose: 'stands', y: 0, z: 0.24, face: -1 }], ['servant', 0.6, 0.6, { dx: 0 }], ['servant', 1.6, 0, { pose: 'bows', face: 1 }], ['world', 1, 0, { at: 'servant', up: 80 }], ['world', 1.2, 3, { zoom: 1.35 }]] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === FIELD && since < 5.9) { of('oxen').y -= 2 * Math.abs(swing(time, 5)); of('servant').y -= 2 * Math.abs(swing(time, 5, 1)); }
  of('pot/fire').size *= 1 + 0.06 * swing(time, 9); of('pot/steam').y = -4 * ((time * 0.6) % 1);
  if (beat === HOME && since > 4 && since < 6.4) of('servant').turn = 3 * swing(time, 5);
}
