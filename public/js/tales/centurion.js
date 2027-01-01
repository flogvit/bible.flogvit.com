// The officer in Capernaum, Matthew 8,5–13 (docs/claude/vandring.md). He knows what a word is: he says go, and they go.
// So he asks for one word. It goes alone through the town, and is there before him.
import { acts, comes, each, lent, row, says, swing } from '../walk-kit.js';

const [ILL, WORD, TABLE, GOES] = [0, 1, 2, 3];
const MEN = row('soldier', 2), FAR = row('far', 6), FOLK = row('folk', 3);

export const beside = { story: 'hovedsmannens-tjener', verse: '40.8.8', sky: 'day', land: 'city' };

export const cast = {
  ...lent('resurrection', ['street', 'town'], { behind: true, over: 0, sharp: 0.55 }), room: { is: 'annunciation/room', behind: true, sharp: 0.55, travels: 110 }, bed: { is: 'through-the-roof/mat', over: 4, shadow: 60 }, ill: acts('servant2', 'lies sits stands cheers', { over: 6, lit: true }), officer: acts('roman2', 'stands tends weeps=sad walks begs points calls speaks wonders', { over: 8 }), other: acts('maid', 'stands wonders weeps', { over: 5 }), jesus: acts('jesus', 'stands speaks points wonders sits blesses', { over: 8, lit: true }),
  ...each(MEN, (i) => acts(['soldier', 'soldier2'][i], 'stands walks leans', { over: 6 })), slave: acts('servant', 'stands bears=carry+jar walks', { over: 7 }), lame: { says: 'servant2.lie', tail: 'left', over: 30 }, ...each(FOLK, (i) => acts(['peter', 'old', 'man4'][i], 'stands wonders', { over: 5 })),
  feast: { is: 'great-banquet/table', over: 9, sharp: 1.1 }, ...each(FAR, (i) => acts(['greek', 'egyptian', 'abraham', 'isak', 'persian', 'roman'][i], 'walks sits lifts', { over: 6 })), word: { over: 10, lit: true, sharp: 1.2 }, 
};

export const first = {
  street: { dx: 20, z: 0.8 }, town: { dx: -60, z: 1.3 }, room: { z: 0.54 }, bed: { dx: 44, z: 0.3 }, ill: { dx: 44, y: -12, z: 0.29, face: -1, pose: 'lies' }, officer: { dx: -36, z: 0.34, pose: 'tends' }, other: { dx: 122, z: 0.4, face: -1, pose: 'weeps' }, jesus: { dx: -62, z: 0.32 }, ...each(MEN, (i) => ({ dx: [92, 128][i], z: [0.42, 0.36][i], face: -1, pose: 'leans' })), slave: { dx: 250, x: 60, z: 0.22, face: -1 }, lame: { dx: 76, y: -150, z: 0.26, size: 0.1 }, ...each(FOLK, (i) => ({ dx: [-104, -134, -92][i], z: [0.4, 0.3, 0.5][i] })),
  feast: { z: 0.22 }, ...each(FAR, (i) => ({ dx: [-250, -290, -22, 24, 250, 290][i], x: [-90, -90, 0, 0, 90, 90][i], y: 0, z: 0.35, face: i > 2 ? -1 : 1, pose: i > 1 && i < 4 ? 'sits' : 'walks' })), word: { dx: -40, y: -110, z: 0.3, size: 0.2, show: 0 }, world: { far: 0, bare: 1 }, sky: { is: 'day' },
};
const STREET = `street town jesus ${FOLK.join(' ')}`;

export const beats = [
  // «Lord, my servant is lying at home, lame and in terrible pain.»
  { verse: '40.8.5-6', lasts: 11, cues: [
    ['room', 0, 0.5, { up: 1 }], ['bed', 0.3, 0.3, { up: 1 }], ['ill', 0.4, 0.4, { up: 1 }], ['officer', 0.6, 0.4, { up: 1 }], ['other', 0.8, 0.4, { up: 1 }], ['officer', 2.6, 0, { pose: 'weeps' }], ['officer', 3.6, 0, { pose: 'walks', face: -1 }], ['officer', 3.6, 1.2, { dx: -250, x: -60 }, 'even'],
    ['room bed ill other', 4.6, 0.4, { up: 0 }], ['world', 4.6, 0, { bare: 0 }], ['town street', 4.9, 0.5, { up: 1 }], [`jesus ${FOLK.join(' ')}`, 5.2, 0.4, { up: 1 }, 'pop', 0.08], ['officer', 5.2, 0, { dx: 250, x: 60, z: 0.28, face: -1 }], ['officer', 5.3, 1.7, { dx: 40, x: 0 }, 'even'], ['jesus', 6.4, 0, { face: 1 }], ['officer', 7, 0, { pose: 'begs' }], ...says('lame', 7.4, 3, 1),
  ] },
  // «Only say a word. I say to one: Go, and he goes, and to another: Come, and he comes.»
  { verse: '40.8.7-9', lasts: 14.4, cues: [
    ['jesus', 0.3, 0, { pose: 'points', face: 1 }], ['officer', 1.2, 0, { pose: 'wonders' }], ['jesus', 1.8, 0, { pose: 'stands' }], ['officer', 2.6, 0, { dx: 24, face: 1, pose: 'stands' }], [MEN.join(' '), 1.8, 0.4, { up: 1 }, 'pop', 0.2], ['officer', 4, 0, { pose: 'points' }], ['soldier-1', 4.6, 0, { pose: 'walks', face: 1 }], ['soldier-1', 4.6, 2.2, { dx: 260, x: 120 }, 'even'], ['officer', 6.2, 0, { pose: 'calls' }], ['soldier-2', 6.8, 0, { pose: 'walks' }], ['soldier-2', 6.8, 1, { dx: 76 }, 'even'], ['soldier-2', 7.8, 0, { pose: 'leans' }], ['officer', 8.8, 0, { pose: 'points' }], ['slave', 9.2, 0, { up: 1, pose: 'bears' }], ['slave', 9.2, 2, { dx: 112, x: 0 }, 'even'], ['slave', 9.2, 0, { steps: 1, jumps: 3 }], ['slave', 11.2, 0, { steps: 0 }], ['officer', 11.8, 0, { pose: 'begs', face: -1 }], ['jesus', 12.6, 0, { pose: 'wonders' }], [FOLK.join(' '), 13, 0, { pose: 'wonders' }, 'smooth', 0.1],
  ] },
  // «Many will come from east and west and sit at table with Abraham, Isaac and Jacob in the kingdom of heaven.»
  { verse: '40.8.10-11', lasts: 10.4, cues: [
    ['jesus', 0.2, 0, { pose: 'speaks' }], [`${STREET} officer slave soldier-1 soldier-2`, 1.2, 0.5, { up: 0 }], ['sky', 1, 1.4, 'blinding'], ['world', 1.2, 0, { bare: 1 }], ['feast', 1.7, 0.5, { up: 1 }], ['far-3 far-4', 2, 0.4, { up: 1 }, 'pop', 0.15], ...['far-1', 'far-2', 'far-5', 'far-6'].flatMap((name, i) => [[name, 2.8 + i * 0.5, 0, { up: 1 }], [name, 2.8 + i * 0.5, 2, { dx: [-66, -112, 70, 116][i], x: 0 }, 'even'], [name, 4.8 + i * 0.5, 0, { pose: 'sits' }], [name, 4.8 + i * 0.5, 0.2, { y: -28, z: 0.345 }]]), ['far-3 far-4', 3, 0, { y: -28 }], [FAR.join(' '), 7.4, 0, { pose: 'lifts' }, 'smooth', 0.15], [FAR.join(' '), 9, 0, { pose: 'sits' }],
  ] },
  // «Go! It shall be done for you as you have believed.» And his servant was healed in that same hour.
  { verse: '40.8.13', lasts: 12.6, cues: [
    [`feast ${FAR.join(' ')}`, 0, 0.4, { up: 0 }], ['sky', 0, 0.8, 'day'], ['world', 0, 0, { bare: 0 }], [`town street jesus ${FOLK.join(' ')}`, 0.3, 0.5, { up: 1 }], ['officer', 0.3, 0, { dx: 34, z: 0.28, pose: 'stands', face: -1 }], ['officer', 0.4, 0.4, { up: 1 }], ['jesus', 1.4, 0, { pose: 'blesses' }], ['word', 1.9, 0, { up: 1 }], ['word', 1.9, 0.5, { show: 1, size: 0.8 }], ['word', 2.5, 2, { dx: 250, x: 60, y: -130, z: 0.5 }, 'smooth'], ['officer', 2.8, 0, { face: 1 }], ['officer', 3.6, 0, { pose: 'walks' }], ['officer', 3.6, 1.6, { dx: 230, x: 60 }, 'even'],
    [`street town jesus ${FOLK.join(' ')}`, 5, 0.4, { up: 0 }], ['world', 5, 0, { bare: 1 }], ['room bed other', 5.3, 0.4, { up: 1 }], ['ill', 5, 0, { pose: 'lies', dx: 44, y: -12 }], ['ill', 5.4, 0.4, { up: 1 }], ['word', 5.4, 0, { dx: -250, x: -60, y: -150, z: 0.28 }], ['word', 5.5, 1.4, { dx: 30, x: 0, y: -60 }, 'smooth'], ['word', 6.9, 0.8, { size: 2.4, show: 0 }, 'out'], ['ill', 7.4, 0, { pose: 'sits' }], ['ill', 8.4, 0, { pose: 'stands' }], ['ill', 8.4, 0.3, { y: 0 }, 'pop'], ['other', 7.8, 0, { pose: 'wonders' }], ['officer', 8.8, 0, { dx: -250, x: -60, z: 0.3, face: 1, pose: 'walks' }], ['officer', 8.8, 1.2, { dx: -44, x: 0 }, 'even'], ['officer', 10, 0, { pose: 'wonders' }], ['ill', 10.2, 0, { pose: 'cheers' }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('word').y += 6 * swing(time, 5); of('word/tail').turn = 5 * swing(time, 6);
  if (beat === GOES && since > 10.2) of('ill').y -= 9 * Math.abs(swing(time, 5.4));
  if (beat === ILL && since < 3.6) of('ill').x += 1.2 * swing(time, 5);
}
