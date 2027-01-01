// The pool of Bethesda, John 5,1–15 (docs/claude/vandring.md). Thirty-eight strokes on the wall, one for each year. When
// the water moves somebody else is always first. The mat that carried him is what he carries out.
import { acts, each, leaves, lent, limbs, row, says, swing } from '../walk-kit.js';

const [YEARS, WATER, ASKS, RISES, SABBATH, TEMPLE] = [0, 1, 2, 3, 4, 5];
const SICK = row('sick', 4), MARKS = limbs('dam/m', 8), LAW = row('law', 2);

export const beside = { story: 'den-lamme-ved-betesda-dammen', verse: '43.5.8', sky: 'day', land: 'city' };

export const cast = {
  dam: { behind: true, over: -2, sharp: 0.8, travels: 90 }, man: acts('man5:sand/brown', 'lies sits slumps reaches stands looks=reach cheers walks wonders falls', { over: 8 }), mat: { is: 'through-the-roof/mat', over: 7 }, rolled: { is: 'sunset-healings/heap', over: 10 }, ...each(SICK, (i) => acts(['beggar2', 'oldwoman', 'leper2:wool/sand', 'man9'][i], i % 2 ? 'sits runs cheers stands wonders' : 'slumps runs cheers stands wonders', { over: 5 })), jesus: acts('jesus', 'walks stands speaks points tends blesses', { over: 9, lit: true }),
  alone: { says: '!#hands #poolhouse', tail: 'left', over: 30 }, ...each(LAW, (i) => acts(['pharisee', 'pharisee2'][i], 'stands points calls', { over: 8 })), stop: { says: '!man5.headload', tail: 'left', over: 30 }, ...lent('resurrection', ['street', 'town'], { behind: true, over: 0, sharp: 0.55 }), temple: { is: 'herod-king/temple', behind: true, sharp: 0.5 }, porch: { is: 'herod-king/porch', behind: true, over: 1, sharp: 0.5 }, folk: acts('woman2', 'walks stands', { over: 5 }),
};

export const first = {
  dam: { z: 0.62 }, ...each(MARKS, () => ({ show: 0 })), 'dam/ripple': { size: 0.4, show: 0 }, man: { dx: -86, y: -8, z: 0.34, pose: 'lies' }, mat: { dx: -86, z: 0.345, size: 0.95 }, rolled: { z: 0.3 }, ...each(limbs('rolled/h', 6), () => ({ show: 0 })), 'rolled/h2': { show: 1 }, ...each(SICK, (i) => ({ dx: [-142, 92, 128, 168][i], z: [0.46, 0.44, 0.34, 0.46][i], face: i ? -1 : 1, pose: i % 2 ? 'sits' : 'slumps' })), jesus: { dx: -250, x: -60, z: 0.26, pose: 'walks' }, alone: { dx: -58, y: -96, z: 0.28, size: 0.1 },
  ...each(LAW, (i) => ({ dx: [58, 98][i], z: [0.3, 0.36][i], face: -1 })), stop: { dx: 84, y: -150, z: 0.28, size: 0.1 }, street: { dx: 20, z: 0.8 }, town: { dx: -60, z: 1.3 }, temple: { z: 1.1, size: 1.6 }, porch: { z: 1.04, size: 1.3 }, folk: { dx: 126, z: 0.42, face: -1 }, world: { far: 0, bare: 1 }, sky: { is: 'day' },
};

/** The water is stirred, and the one who is nearest is well. He himself has come a hand’s breadth. */
const stirs = (at, who, n) => [['dam/ripple', at, 0, { size: 0.4, show: 1 }], ['dam/ripple', at, 1.4, { size: 1.1, show: 0 }, 'out'], ['dam/ripple', at + 0.7, 0, { size: 0.4, show: 1 }], ['dam/ripple', at + 0.7, 1.4, { size: 1.1, show: 0 }, 'out'], ['man', at + 0.5, 0, { pose: 'sits' }], ['man', at + 0.9, 1, { dx: -86 + 16 * n }], [who, at + 0.4, 0, { pose: 'runs' }], [who, at + 0.4, 0.9, { dx: 40 - n * 20, y: 16, z: 0.36 }, 'even'], [who, at + 1.3, 0, { pose: 'cheers' }], ...leaves(who, at + 2.3, 1.3, 1, 'stands'), ['man', at + 2, 0, { pose: 'slumps' }]];

export const beats = [
  // «There was a man there who had been ill for thirty-eight years.»
  { verse: '43.5.2-5', lasts: 9.8, cues: [
    ['dam', 0, 0.5, { up: 1 }], [SICK.join(' '), 0.5, 0.4, { up: 1 }, 'pop', 0.1], ['mat man', 0.9, 0.4, { up: 1 }], ['world', 0, 0, { at: 'man', up: 90 }], ['world', 2, 1.6, { zoom: 1.45 }], ...MARKS.map((name, i) => [name, 3 + i * 0.5, 0.25, { show: 1 }]), ['man', 3.4, 0, { pose: 'slumps' }], ['world', 8, 1.5, { zoom: 1 }],
  ] },
  // «I have no one to put me into the pool when the water is stirred. While I am on my way, someone else goes down before me.»
  { verse: '43.5.7', lasts: 11.4, cues: [...stirs(0.5, 'sick-2', 1), ['sky', 4.4, 0.6, 'dusk'], ['world', 4.4, 0.5, { night: 0.32 }], ['sky', 5.1, 0.6, 'day'], ['world', 5.1, 0.5, { night: 0 }], ['man', 4.6, 0.6, { dx: -86 }], ...stirs(5.8, 'sick-3', 1.6), ['man', 9.8, 0.9, { dx: -86 }], ['man', 10.4, 0, { pose: 'lies' }]] },
  // «Do you want to be well?»
  { verse: '43.5.6', lasts: 9.6, cues: [['jesus', 0.3, 0, { up: 1 }], ['jesus', 0.3, 2, { dx: -26, x: 0 }, 'even'], ['jesus', 2.3, 0, { pose: 'stands', face: -1 }], ['jesus', 3.2, 0, { pose: 'tends' }], ['man', 3.8, 0, { pose: 'slumps', face: 1 }], ...says('alone', 4.4, 4.2, 2, 1), ['man', 8.8, 0, { pose: 'sits' }]] },
  // «Get up, take your mat and walk!»
  { verse: '43.5.8-9', lasts: 10.6, cues: [
    ['jesus', 0.4, 0, { pose: 'points' }], ['man', 1.8, 0, { pose: 'stands' }], ['man', 1.8, 0.4, { y: 0 }, 'pop'], ['man', 2.8, 0, { pose: 'looks' }], ['man', 3.6, 0.16, { y: -14 }, 'out'], ['man', 3.76, 0.2, { y: 0 }, 'fall'], ['sick-1 sick-4', 2.6, 0, { pose: 'wonders' }], [MARKS.join(' '), 2.4, 0.3, { show: 0 }, 'smooth', 0.12], ['mat', 4.4, 0.4, { wide: 0.3, show: 0 }], ['rolled', 4.7, 0, { up: 1, dx: -84, y: -106, z: 0.33, size: 0.86 }], ['man', 4.8, 0, { pose: 'cheers' }], ['jesus', 5.4, 0, { pose: 'walks', face: -1 }], ['jesus', 5.4, 1.8, { dx: -250, x: -60 }, 'even'], ['man', 6, 0, { pose: 'walks', face: 1 }], ['man', 5.7, 0.9, { z: 0.1 }], ['rolled', 5.7, 0.9, { z: 0.09 }], ['man', 6, 3.6, { dx: 246, x: 60 }, 'even'], ['rolled', 6, 3.6, { dx: 250, x: 60 }, 'even'],
  ] },
  // «It is the sabbath. You are not allowed to carry your mat.»
  { verse: '43.5.10-11', lasts: 9, cues: [
    ['dam sick-1 sick-4 jesus', 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 0 }], ['town street', 0.3, 0.5, { up: 1 }], ['man', 0.2, 0, { dx: -250, x: -60, z: 0.28 }], ['rolled', 0.2, 0, { dx: -246, x: -60, z: 0.27, y: -106 }], ['man', 0.5, 1.6, { dx: -44, x: 0 }, 'even'], ['rolled', 0.5, 1.6, { dx: -42, x: 0 }, 'even'], [LAW.join(' '), 1, 0.4, { up: 1 }, 'pop', 0.15], ['man', 2.1, 0, { pose: 'cheers' }], ['law-1', 2.5, 0, { pose: 'points' }], ['law-2', 3, 0, { pose: 'calls' }], ...says('stop', 3, 3.4, 1), ['law-1', 6.8, 0, { pose: 'stands' }], ['man', 6.8, 0.2, { y: -6 }], ['rolled', 6.8, 0.2, { y: -112 }], ['man', 7, 0.2, { y: 0 }], ['rolled', 7, 0.2, { y: -106 }],
  ] },
  // «Later Jesus found him in the temple: See, you have become well.»
  { verse: '43.5.14', lasts: 8, cues: [
    [`town street rolled ${LAW.join(' ')}`, 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 1 }], ['sky', 0, 1, 'gold'], ['temple porch', 0.3, 0.5, { up: 1 }], ['folk', 0.6, 0.4, { up: 1 }, 'pop'], ['man', 0.3, 0, { dx: 24, z: 0.3, pose: 'cheers', face: 1 }], ['jesus', 1.4, 0, { dx: -250, x: -60, z: 0.27, face: 1, pose: 'walks' }], ['jesus', 1.4, 0, { up: 1 }], ['jesus', 1.4, 1.7, { dx: -42, x: 0 }, 'even'], ['jesus', 3.1, 0, { pose: 'speaks' }], ['man', 3, 0, { pose: 'stands', face: -1 }], ['jesus', 4.8, 0, { pose: 'blesses' }], ['man', 5.4, 0, { pose: 'wonders' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('dam/shine').x += 6 * swing(time, 0.8);
  if (beat === RISES && since > 4.8 && since < 6) { const y = 9 * Math.abs(swing(time, 5.6)); of('man').y -= y; of('rolled').y -= y; }
  if (beat === RISES && since > 6) of('rolled').y -= 2 * Math.abs(swing(time, 9));
}
