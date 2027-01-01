// The letter to Ephesus, Revelation 2,1–7 (docs/claude/vandring.md). Seven lampstands, and somebody walks among them. One
// flame has become small, and it is not for want of work.
import { acts, each, lent, row, swing } from '../walk-kit.js';

const STANDS = row('stand', 7);

export const beside = { story: 'brevet-til-menigheten-i-efesos', verse: '66.2.4', sky: 'night', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), ...each(STANDS, (i) => (i ? { like: 'stand-1', limbs: true, over: 5, lit: true } : { is: 'john-patmos/stand-1', over: 5, lit: true })), lord: acts('jesus', 'walks stands points gives=give+fruit reaches', { over: 7, lit: true }), man: acts('man4', 'carries=carry+wood stands turns=back reaches holds=hold+fruit weeps=sad', { over: 8 }), woman: acts('woman3', 'carries=carry+basket stands turns=back reaches holds=hold+fruit', { over: 8 }), other: acts('old2', 'works=bend stands cheers', { over: 6 }),
  life: { is: 'fall/life', over: 4, lit: 'halo', sharp: 1.1 }, fruits: { is: 'river-of-life/fruits', over: 5, lit: true }, bloom: { is: 'river-of-life/bloom-1', over: 6 }, 'bloom-b': { like: 'bloom', over: 6 },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, ...each(STANDS, (i) => ({ dx: [-20, -150, -94, 56, 110, 164, -196][i], z: [0.34, 0.56, 0.7, 0.72, 0.6, 0.74, 0.76][i] })), lord: { dx: -300, x: -60, z: 0.5, pose: 'walks', size: 1.06 }, man: { dx: -128, z: 0.3, pose: 'carries' }, woman: { dx: 112, z: 0.3, face: -1, pose: 'carries' }, other: { dx: 60, z: 0.42, pose: 'works' }, life: { dx: 10, z: 0.6, size: 1.1, show: 0 }, fruits: { dx: 10, z: 0.59, size: 1.1, show: 0 }, bloom: { dx: -110, z: 0.4, show: 0 }, 'bloom-b': { dx: 120, z: 0.44, show: 0 }, world: { far: 0 }, sky: { is: 'night' },
};
const ALL = STANDS.join(' ');

export const beats = [
  // «He walks among the seven golden lampstands: I know your deeds, your hard work and your endurance.»
  { verse: '66.2.1-3', lasts: 9, cues: [
    ['ridge groves track', 0, 0.5, { up: 1 }], [ALL, 0.3, 0.5, { up: 1 }, 'smooth', 0.08], ['man woman other', 0.8, 0.4, { up: 1 }, 'pop', 0.14], ['lord', 1.4, 0, { up: 1 }], ['lord', 1.5, 4.6, { dx: 16, x: 0 }, 'even'], ['man', 1.6, 2.6, { dx: -86 }, 'even'], ['woman', 2, 2.6, { dx: 76 }, 'even'], ['lord', 6.2, 0, { pose: 'stands' }],
  ] },
  // «But I have this against you: You have left the love you had at first. Turn round, and do what you did at first.»
  { verse: '66.2.4-6', lasts: 13, cues: [
    ['stand-1/flame', 0.4, 2, { size: 0.34 }], ['stand-1/glow', 0.4, 2, { size: 0.3, show: 0.4 }], ['world', 0.4, 2, { night: 0.3 }], ['man', 0.8, 0, { pose: 'turns' }], ['woman', 1.2, 0, { pose: 'turns' }], ['lord', 2.8, 0, { pose: 'points', face: -1 }], ['man', 4.6, 0, { pose: 'weeps' }], ['man', 6, 0, { pose: 'reaches' }], ['woman', 6.6, 0, { pose: 'reaches' }], ['man', 6.2, 1.2, { dx: -46 }], ['woman', 6.8, 1.2, { dx: 22 }], ['stand-1/flame', 7.8, 1.6, { size: 1.3 }, 'pop'], ['stand-1/glow', 7.8, 1.6, { size: 1.5, show: 1 }, 'out'], ['world', 7.8, 2, { night: 0 }], ['other', 9, 0, { pose: 'cheers' }], ['lord', 8.4, 0, { pose: 'stands' }],
  ] },
  // «To the one who wins I will give to eat from the tree of life, which is in God's paradise.»
  { verse: '66.2.7', lasts: 9, cues: [
    [`${ALL} other`, 0, 0.8, { show: 0 }], ['sky', 0.2, 2, 'sunrise'], ['life fruits bloom bloom-b', 0.6, 0, { up: 1 }], ['life', 0.6, 1.2, { show: 1 }], ['fruits', 1.6, 1, { show: 1 }], ['bloom bloom-b', 2, 1, { show: 1 }], ['lord', 1, 1.4, { dx: 18, z: 0.4 }], ['man', 1, 1.2, { dx: -66 }], ['woman', 1, 1.2, { dx: 104 }], ['lord', 3.4, 0, { pose: 'gives', face: -1 }], ['man', 4, 0, { pose: 'reaches' }], ['man', 5, 0, { pose: 'holds' }], ['lord', 5.4, 0, { pose: 'gives', face: 1 }], ['woman', 5.8, 0, { pose: 'reaches' }], ['woman', 6.8, 0, { pose: 'holds' }], ['lord', 7, 0, { pose: 'stands' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) {
  STANDS.forEach((name, i) => { of(`${name}/flame`).tall = 1 + 0.12 * swing(time, 7, i * 1.3); of(`${name}/glow`).size *= 1 + 0.05 * swing(time, 3, i); }); of('life/halo').size *= 1 + 0.02 * swing(time, 1.6); of('life/crown').turn = 1.2 * swing(time, 1);
}
