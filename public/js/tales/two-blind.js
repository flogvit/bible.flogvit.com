// The two blind men, Matthew 9,27–34 (docs/claude/vandring.md). They hold on to each other, and to a voice. He tells them
// to say nothing of it, and that is the one thing they cannot do.
import { acts, each, lent, limbs, row, swing, VOICE } from '../walk-kit.js';

const [FOLLOW, TOUCH, TELL, MUTE] = [0, 1, 2, 3];
const TWO = row('man', 2), FOLK = row('folk', 4), LIGHTS = limbs('villages/l', 7), NEWS = row('news', 4);

export const beside = { story: 'to-blinde-helbredes', verse: '40.9.29', sky: 'gold', land: 'city' };

export const cast = {
  ...lent('resurrection', ['street', 'town'], { behind: true, over: 0, sharp: 0.55, travels: 200 }), house: { is: 'peter-vision/house', behind: true, over: 2 }, jesus: acts('jesus', 'walks stands speaks reaches shields=guard points', { over: 8, lit: true }), 'man-1': acts('man3', 'walks=walk+staff looks=reach stands waits begs wonders cheers runs speaks', { over: 9 }), 'man-2': acts('young3:sand/linen', 'walks=reach stands waits begs wonders cheers runs speaks', { over: 8 }), ...VOICE, ...each(FOLK, (i) => acts(['woman3', 'farmer', 'old2', 'woman'][i], 'walks stands points wonders cheers', { over: 5 })),
  room: { is: 'annunciation/room', behind: true, sharp: 0.55, travels: 110 }, lamp: { is: 'lamp/stand', over: 5, lit: true }, lids: { is: 'jerusalem-falls/lids', over: 60, sharp: 0.5, travels: 200 }, villages: { is: 'synagogue-capernaum/villages', behind: true, over: 2, lit: limbs('l', 7).join(' '), sharp: 0.7 }, ...each(NEWS, (i) => ({ says: '#eye', tail: i % 2 ? 'left' : 'right', over: 30 })), mute: acts('man8', 'grieves stands wonders speaks walks', { over: 7, lit: true }), wisp: { is: 'empty-house/vind-1', over: 11 }, law: acts('pharisee2', 'points stands', { over: 6 }), claim: { is: 'strong-man/claim', over: 21 }, 'say-3': { is: 'deaf-mute/say-3', over: 21, lit: true },
};

export const first = {
  street: { dx: 20, z: 0.8 }, town: { dx: -60, z: 1.3 }, house: { dx: 300, x: 60, z: 0.5 }, jesus: { dx: 60, z: 0.3, pose: 'walks' }, 'man-1': { dx: -250, x: -60, z: 0.28, pose: 'walks' }, 'man-2': { dx: -292, x: -60, z: 0.3, pose: 'walks' }, voice: { dx: -60, y: -110, z: 0.27, size: 0.3, show: 0 }, ...each(FOLK, (i) => ({ dx: [-20, 124, -120, 92][i], z: [0.46, 0.42, 0.5, 0.52][i], face: i % 2 ? -1 : 1 })), room: { z: 0.54 }, lamp: { dx: 122, z: 0.38 }, lids: { z: 0.05 }, 'lids/top': { y: -700 }, 'lids/bottom': { y: 700 }, villages: { z: 0.9 }, ...each(LIGHTS, () => ({ show: 0 })), ...each(NEWS, (i) => ({ dx: [-96, 60, -20, 104][i], y: [-74, -92, -104, -66][i], z: 0.6, size: 0.1 })), mute: { dx: 250, x: 60, z: 0.28, face: -1, pose: 'grieves' }, wisp: { dx: 250, x: 60, y: -128, z: 0.27, size: 0.8 }, law: { dx: 124, z: 0.36, face: -1 }, claim: { dx: 114, y: -150, z: 0.3, size: 0.1, show: 0 }, 'say-3': { dx: 40, y: -146, z: 0.27, size: 0.1, show: 0 }, world: { far: 0 }, sky: { is: 'gold' },
};
const pops = (name, at, over) => [[name, at, 0, { up: 1, size: 0.1 }], [name, at + 0.01, 0.35, { size: 0.62 }, 'pop'], [name, at + over, 0.25, { size: 0.1 }], [name, at + over + 0.26, 0, { up: 0 }]];

export const beats = [
  // «Two blind men followed him, shouting: Have mercy on us, Son of David!»
  { verse: '40.9.27-28', lasts: 11, cues: [
    ['town street', 0, 0.5, { up: 1 }], ['jesus', 0.5, 0.4, { up: 1 }], [FOLK.join(' '), 0.5, 0.4, { up: 1 }, 'smooth', 0.1], [TWO.join(' '), 0.8, 0, { up: 1 }], ['man-1', 0.8, 2, { dx: -44, x: 0 }, 'even'], ['man-2', 0.8, 2, { dx: -86, x: 0 }, 'even'], ['voice', 2.6, 0, { up: 1 }], ...[2.7, 4.2, 5.7].flatMap((at) => [['voice', at, 0, { size: 0.3, show: 0.95 }], ['voice', at, 1.3, { size: 1.8, show: 0 }, 'out']]), ['street', 1, 6.4, { dx: -150 }, 'even'], ['town', 1, 6.4, { dx: -110 }, 'even'], ...FOLK.map((name, i) => [name, 1, 6.4, { dx: [-170, -26, -270, -58][i], x: [0, 0, -40, 0][i] }, 'even']), ['folk-2', 3.4, 0, { pose: 'points' }], ['house', 4, 0, { up: 1 }], ['house', 4, 3.4, { dx: 86, x: 0 }, 'even'], ['jesus', 7.4, 0.9, { dx: 84, z: 0.46 }], ['jesus', 8.2, 0.5, { show: 0 }], [TWO.join(' '), 7.4, 0, { pose: 'stands' }], ['man-1', 8.4, 0, { pose: 'looks' }], ['man-1', 8.4, 1.6, { dx: 46, z: 0.34 }, 'even'], ['man-2', 8.6, 0, { pose: 'walks' }], ['man-2', 8.6, 1.6, { dx: 4, z: 0.36 }, 'even'],
  ] },
  // «Do you believe that I can do this?» «Yes, Lord.» Then he touched their eyes.
  { verse: '40.9.28-30', lasts: 12.6, cues: [
    [`town street house ${FOLK.join(' ')} voice ${TWO.join(' ')}`, 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 1 }], ['room lamp', 0.3, 0.5, { up: 1 }], ['jesus', 0.5, 0, { dx: 44, z: 0.3, face: -1, pose: 'stands', show: 1 }], ['man-1', 0.5, 0, { dx: -18, z: 0.27, pose: 'stands' }], ['man-2', 0.5, 0, { dx: -72, z: 0.31, pose: 'stands' }], [TWO.join(' '), 0.55, 0.4, { up: 1 }], ['jesus', 1.4, 0, { pose: 'speaks' }], [TWO.join(' '), 3, 0, { pose: 'begs' }, 'smooth', 0.3], ['jesus', 4.2, 0, { pose: 'reaches' }], ['jesus', 4.2, 0.4, { dx: 34 }], ['jesus', 5.6, 0.7, { dx: 2, z: 0.24 }], ['man-1', 5.6, 0.7, { dx: -40, z: 0.33 }], ['man-2', 5.6, 0.7, { dx: -60, z: 0.27 }],
    ['lids', 6.8, 0, { up: 1 }], ['lids/top', 6.85, 0.5, { y: 0 }], ['lids/bottom', 6.85, 0.5, { y: 0 }], [TWO.join(' '), 7.4, 0, { up: 0 }], ['jesus', 7.4, 0, { dx: 0, z: 0.26, y: 90, size: 1.5, face: -1, pose: 'stands' }], ['lids/top', 8, 0.5, { y: -60 }], ['lids/bottom', 8, 0.5, { y: 60 }], ['lids/top', 8.6, 0.2, { y: -6 }], ['lids/bottom', 8.6, 0.2, { y: 6 }], ['lids/top', 9, 1.2, { y: -700 }], ['lids/bottom', 9, 1.2, { y: 700 }], ['lids', 10.3, 0, { up: 0 }], ['jesus', 11, 0, { pose: 'shields' }],
  ] },
  // «See that no one gets to know about this!» But they went out and spread the news about him all over that region.
  { verse: '40.9.30-31', lasts: 12, cues: [
    ['room lamp jesus', 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 0 }], ['sky', 0, 0.6, 'evening'], ['world', 0, 1, { night: 0.2 }], ['villages', 0.3, 0.5, { up: 1 }], ['man-1', 0.4, 0, { dx: 250, x: 60, z: 0.27, face: -1, pose: 'runs' }], ['man-2', 0.4, 0, { dx: -250, x: -60, z: 0.33, face: 1, pose: 'runs' }], [TWO.join(' '), 0.5, 0, { up: 1 }], ['man-1', 0.6, 3.6, { dx: 30, x: 0 }, 'even'], ['man-2', 1, 3.4, { dx: -40, x: 0 }, 'even'], ...LIGHTS.map((name, i) => [name, 1.6 + i * 1.05, 0.5, { show: 1 }]), ...NEWS.flatMap((name, i) => pops(name, 1.9 + i * 1.5, 2)), ['man-1', 4.3, 0, { pose: 'speaks', face: 1 }], ['man-2', 4.5, 0, { pose: 'speaks', face: -1 }], ['man-1', 6.6, 0, { pose: 'runs' }], ['man-1', 6.6, 3, { dx: 260, x: 60 }, 'even'], ['man-2', 7.2, 0, { pose: 'runs' }], ['man-2', 7.2, 3, { dx: -260, x: -60 }, 'even'],
  ] },
  // «When the demon had been driven out, the mute man spoke.» «Nothing like this has ever been seen in Israel!»
  { verse: '40.9.32-34', lasts: 13, cues: [
    [`villages ${TWO.join(' ')}`, 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'gold'], ['world', 0, 0.6, { night: 0 }], ['street', 0.1, 0, { dx: 20 }], ['town', 0.1, 0, { dx: -60 }], ['town street', 0.3, 0.5, { up: 1 }], ['jesus', 0.4, 0, { dx: -50, y: 0, z: 0.3, size: 1, face: 1, pose: 'stands' }], ['jesus', 0.5, 0.4, { up: 1 }], ...FOLK.slice(0, 3).map((name, i) => [name, 0.4, 0, { dx: [-104, -140, 88][i], x: 0, z: [0.42, 0.34, 0.5][i], pose: 'stands', face: i === 2 ? -1 : 1 }]), [FOLK.slice(0, 3).join(' '), 0.5, 0.4, { up: 1 }], ['law', 0.8, 0.4, { up: 1 }], ['mute wisp', 0.9, 0, { up: 1 }], ['mute', 0.9, 0, { pose: 'walks' }], ['mute wisp', 1, 2, { dx: 32, x: 0 }, 'even'], ['mute', 3, 0, { pose: 'grieves' }], ['jesus', 3.8, 0, { pose: 'points' }], ['wisp', 4.2, 0.4, { size: 1.3, y: -150 }, 'pop'], ['wisp', 4.7, 1.2, { dx: 250, x: 90, y: -460, turn: 260 }, 'fall'], ['wisp', 5.9, 0.1, { show: 0 }], ['mute', 5.4, 0, { pose: 'wonders' }], ['mute', 6.6, 0, { pose: 'speaks' }], ['say-3', 6.6, 0, { up: 1, show: 1 }], ['say-3', 6.61, 0.35, { size: 0.9 }, 'pop'], ['jesus', 6, 0, { pose: 'stands' }], [FOLK.slice(0, 3).join(' '), 7.2, 0, { pose: 'cheers' }, 'smooth', 0.2], ['say-3', 9.2, 0.3, { size: 0.1, show: 0 }], ['law', 9.4, 0, { pose: 'points' }], ['claim', 9.6, 0, { up: 1, show: 1 }], ['claim', 9.61, 0.35, { size: 0.9 }, 'pop'], [FOLK.slice(0, 3).join(' '), 10.4, 0, { pose: 'stands' }, 'smooth', 0.2],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) {
  const it = of('wisp'); it.y += 7 * swing(time, 2.6); it.turn += 10 * swing(time, 2.1); of('wisp/tail').turn = 18 * swing(time, 4);
  of('claim/big').turn = 14 * swing(time, 3); of('claim/small').turn = -18 * swing(time, 3.4); LIGHTS.forEach((name, i) => { of(name).size *= 1 + 0.06 * swing(time, 3, i); });
}
