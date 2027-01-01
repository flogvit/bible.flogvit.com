// The great multitude, Revelation 7,9–17 (docs/claude/vandring.md). From every people there is, in white. One asks who
// they are, and the answer is what they have been through.
import { acts, each, lent, row, swing, throneCast } from '../walk-kit.js';

const [CROWD, WHO, TENT, TEARS] = [0, 1, 2, 3];
const CROWDS = row('crowd', 15), BEINGS = ['lion', 'ox', 'human', 'eagle'], GREY = row('grey', 5), DROPS = ['drop', 'drop-2', 'drop-3'];

export const beside = { story: 'den-store-skaren-foran-tronen', verse: '66.7.9', sky: 'starry', land: 'hills' };
export const clears = true;

const { throne, glass, lion, ox, human, eagle } = throneCast();
export const cast = {
  glass, throne, lion, ox, human, eagle, lamb: { is: 'lamb-scroll/lamb', over: 3, lit: true, sharp: 1.1 }, ...each(CROWDS, (i) => (i < 3 ? { over: 6, lit: true } : { like: `crowd-${(i % 3) + 1}`, limbs: true, over: 6, lit: true })), elder: acts('king:linen/linen', 'stands points asks=talk', { over: 9, lit: true }), john: acts('old:linen/linen', 'stands wonders', { over: 9 }), ...each(GREY, (i) => (i ? { like: 'grey-1', limbs: true, over: 8, lit: 'white' } : { over: 8, lit: 'white' })),
  canopy: { over: 12, lit: true, sharp: 0.5 }, spring: { behind: true, over: 2, lit: true, sharp: 0.6 }, weeper: acts('woman3:linen/linen', 'weeps stands wonders cheers', { over: 8, lit: true }), child: acts('child3:linen/linen', 'stands=child drinks=childhold+cup cheers=childup', { over: 9, lit: true }), old: acts('old2:linen/linen', 'weeps stands cheers', { over: 8, lit: true }), ...each(DROPS, (i) => (i ? { like: 'drop', over: 13, lit: true } : { over: 13, lit: true })), ...lent('joseph-sold', ['voice'], { over: 4, lit: true }),
};

/** Row behind row, out to where it can no longer be seen how many they are. */
const PLACES = CROWDS.map((_, i) => { const back = Math.floor(i / 3); return { dx: (i % 3 - 1) * (262 + back * 10) + (back % 2) * 60 - 30, z: 0.34 + back * 0.17, y: 0 }; });
export const first = {
  glass: { z: 1.3 }, throne: { y: 6, z: 1.3, size: 1 }, ...each(['throne/b1', 'throne/b2', 'throne/b3'], () => ({ show: 0 })), lion: { dx: -170, z: 1.24, size: 0.7 }, ox: { dx: 170, z: 1.24, size: 0.7 }, human: { dx: -190, y: -300, z: 1.3, size: 0.8 }, eagle: { dx: 190, y: -310, z: 1.3, size: 0.8 }, lamb: { dx: 0, z: 1.2, size: 1 }, ...each(CROWDS, (i) => PLACES[i]), elder: { dx: 250, x: 60, z: 0.16, face: -1 }, john: { dx: -96, z: 0.16 }, ...each(GREY, (i) => ({ dx: -250 - i * 46, x: -60, z: 0.3 + (i % 2) * 0.05 })), ...each(GREY.map((name) => `${name}/white`), () => ({ show: 0 })), canopy: { y: -900, z: 0.6 }, spring: { z: 0.36, y: 10 }, weeper: { dx: -84, z: 0.3, pose: 'weeps' }, child: { dx: 4, z: 0.24 }, old: { dx: 92, z: 0.3, face: -1, pose: 'weeps' }, drop: { dx: -84, y: -118, z: 0.28, size: 0.4, show: 0 }, 'drop-2': { dx: 92, y: -118, z: 0.28, size: 0.4, show: 0 }, 'drop-3': { dx: 4, y: -84, z: 0.22, size: 0.3, show: 0 }, voice: { dx: 0, y: -120, z: 1.1, size: 0.5, show: 0 }, world: { bare: 1, far: 0 }, sky: { is: 'starry' },
};
const THRONE = `glass throne lamb ${BEINGS.join(' ')}`;

export const beats = [
  // «A great multitude that no one could count, from every nation, tribe, people and language, in white robes and with palm branches in their hands.»
  { verse: '66.7.9-12', lasts: 13, cues: [
    [THRONE, 0, 0.6, { up: 1 }], ...CROWDS.map((name, i) => [name, 0.8 + (4 - Math.floor(i / 3)) * 0.9 + (i % 3) * 0.2, 0.6, { up: 1 }, 'pop']), ['sky', 2, 5, 'dawn'], ['voice', 7, 0, { up: 1 }], ...[7, 8.6, 10.2].flatMap((t) => [['voice', t, 0, { show: 0.9, size: 0.5 }], ['voice', t, 2, { show: 0, size: 5 }, 'out']]),
  ] },
  // «Who are they, and where do they come from?» «These are the ones who come out of the great trouble. They have washed their robes and made them white.»
  { verse: '66.7.13-14', lasts: 13.4, cues: [
    [CROWDS.slice(0, 6).join(' '), 0, 0.6, { up: 0 }], ['john', 0.4, 0.4, { up: 1 }], ['elder', 0.4, 0, { up: 1 }], ['elder', 0.5, 1.2, { dx: 92, x: 0 }], ['elder', 1.9, 0, { pose: 'asks' }], ['john', 3, 0, { pose: 'wonders' }], ['elder', 4, 0, { pose: 'points' }], ['john', 3.8, 1, { dx: -260, x: -60 }], [GREY.join(' '), 4.4, 0, { up: 1 }], ...GREY.flatMap((name, i) => [[name, 4.5 + i * 0.5, 5, { dx: 96 - i * 46, x: 0 }, 'even'], [`${name}/grey`, 6.9 + i * 0.66, 0.9, { show: 0 }], [`${name}/white`, 6.7 + i * 0.66, 0.9, { show: 1 }]]), ['elder', 5, 1, { dx: 260, x: 60 }],
  ] },
  // «He who sits on the throne will spread his tent over them. They will not be hungry any more, nor thirsty, and the sun will not strike them.»
  { verse: '66.7.15-16', lasts: 9, cues: [
    ['elder john', 0, 0, { up: 0 }], [GREY.join(' '), 0, 0.6, { up: 0 }], [CROWDS.slice(0, 6).join(' '), 0.3, 0.6, { up: 1 }], ['canopy', 0.6, 0, { up: 1 }], ['canopy', 0.8, 4.4, { y: -470 }, 'smooth'], ['sky', 2, 4, 'gold'], ['throne/light', 3, 2, { size: 1.3 }], ['throne/light', 5.4, 2, { size: 1 }],
  ] },
  // «The Lamb will be their shepherd and lead them to springs of living water, and God will wipe away every tear from their eyes.»
  { verse: '66.7.17', lasts: 13, cues: [
    [CROWDS.slice(0, 6).join(' '), 0, 0.5, { up: 0 }], ['spring', 0.3, 0.6, { up: 1 }], ['lamb', 0.4, 2.2, { dx: -6, z: 0.5, size: 0.9 }], ['weeper old child', 1.2, 0.4, { up: 1 }, 'pop', 0.2], ['child', 3, 0, { pose: 'drinks' }], ...[['drop', 'weeper', 4], ['drop-2', 'old', 5.4]].flatMap(([name, who, t]) => [[name, t, 0, { up: 1 }], [name, t, 0.4, { show: 1, size: 0.8 }, 'pop'], [name, t + 0.9, 2, { y: -420, size: 0.3, show: 0 }, 'smooth'], [who, t + 1, 0, { pose: 'stands' }]]), ['drop-3', 6.8, 0, { up: 1 }], ['drop-3', 6.8, 0.4, { show: 1, size: 0.6 }, 'pop'], ['drop-3', 7.6, 2, { y: -420, size: 0.3, show: 0 }, 'smooth'], ['weeper', 7.4, 0, { pose: 'wonders' }], ['child', 8.4, 0, { pose: 'cheers' }], ['weeper old', 9.4, 0, { pose: 'cheers' }, 'smooth', 0.3],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('throne/rays').turn += 1.4 * swing(time, 0.5); of('throne/light').size *= 1 + 0.03 * swing(time, 1.8); of('lamb/glow').size *= 1 + 0.04 * swing(time, 2); CROWDS.forEach((name, i) => { of(`${name}/palms`).turn = 5 * swing(time, 2.2, i); });
  BEINGS.forEach((name, i) => { of(name).y += 5 * swing(time, 1.1, i); for (const [limb, turn] of [['out-l', 9], ['out-r', -9]]) of(`${name}/${limb}`).turn = turn * swing(time, 1.7, i); }); of('canopy').y += 6 * swing(time, 0.9); if (beat === WHO) GREY.forEach((name, i) => { if (since < 9.5 + i * 0.5) of(name).y -= 5 * Math.abs(swing(time, 5, i)); });
}
