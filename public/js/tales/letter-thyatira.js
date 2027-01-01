// The letter to Thyatira, Revelation 2,18–29 (docs/claude/vandring.md). Somebody there is good at doing more and more for
// others. And somebody leads people astray. The rest are told one thing: hold on to what you have.
import { acts, lent, swing } from '../walk-kit.js';

export const beside = { story: 'brevet-til-menigheten-i-tyatira', verse: '66.2.25', sky: 'day', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('resurrection', ['street', 'town'], { behind: true, over: 0, sharp: 0.55 }), helper: acts('woman3', 'gives=give+bread stands holds=hold bears=carry+jar tends=tend looks=up', { over: 8 }), poor: acts('beggar', 'sits receives=sit stands cheers', { over: 7 }), sick: acts('old2', 'sits stands cheers', { over: 7 }), boy: acts('child3', 'stands=child cheers=childup', { over: 9, shadow: 18 }), helper2: acts('man4', 'holds=carry+wood stands looks=up', { over: 7 }), jezebel: acts('queen2', 'points walks reaches speaks', { over: 7, lit: true }), cup: { is: 'three-angels/cup', over: 9, lit: true }, lured: acts('young3', 'stands walks', { over: 6 }), lured2: acts('rich', 'stands walks', { over: 6 }), idol: { is: 'idol', over: 3 },
  ridge: { is: 'prodigal-son/ridge', behind: true, over: 0, sharp: 0.5 }, groves: { is: 'prodigal-son/groves', behind: true, over: 1, sharp: 0.5 }, track: { is: 'prodigal-son/track', behind: true, over: 2, sharp: 0.5 }, morningstar: { over: 6, lit: true }, lord: acts('jesus', 'stands reaches=raise gives', { over: 7, lit: true }),
};

export const first = {
  street: { dx: 20, z: 0.8 }, town: { dx: -60, z: 1.3 }, helper: { dx: -14, z: 0.3, pose: 'gives', face: -1 }, poor: { dx: -76, z: 0.32, pose: 'sits' }, sick: { dx: 112, z: 0.34, pose: 'sits', face: -1 }, boy: { dx: 66, z: 0.26, face: -1 }, helper2: { dx: -250, x: -60, z: 0.42 }, jezebel: { dx: 300, x: 60, z: 0.36, face: -1, pose: 'walks', size: 1.04 }, cup: { dx: 300, x: 60, y: -92, z: 0.35, size: 0.32 }, 'cup/flame': { show: 0 }, lured: { dx: 20, z: 0.44 }, lured2: { dx: 66, z: 0.46 }, idol: { dx: 164, z: 0.72, size: 1.2 }, ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, morningstar: { dx: 40, y: -120, z: 1.3, size: 0.3, show: 0 }, lord: { dx: 36, z: 0.4, show: 0 }, world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // «I know your deeds: your love and your faith, your service and your endurance. And you now do more than you did at first.»
  { verse: '66.2.18-19', lasts: 10, cues: [
    ['town street', 0, 0.5, { up: 1 }], ['helper poor sick boy', 0.4, 0.4, { up: 1 }, 'pop', 0.14], ['poor', 2, 0, { pose: 'stands' }], ['helper', 2.6, 0, { pose: 'bears', face: 1 }], ['helper', 2.7, 1.2, { dx: 62 }, 'even'], ['helper', 4, 0, { pose: 'tends' }], ['boy', 4.2, 0.8, { dx: 20 }], ['helper2', 4, 0, { up: 1 }], ['helper2', 4.1, 2, { dx: -128, x: 0 }, 'even'], ['sick', 5.4, 0, { pose: 'stands' }], ['boy', 5.8, 0, { pose: 'cheers' }], ['helper', 6.4, 0, { pose: 'stands' }], ['poor', 6.6, 0, { pose: 'cheers' }], ['sick', 7, 0, { pose: 'cheers' }],
  ] },
  // «But you let Jezebel go on, who calls herself a prophet and leads my servants astray. To the rest of you I say: hold on to what you have, until I come.»
  { verse: '66.2.20-25', lasts: 12, cues: [
    ['poor sick boy', 0, 0.4, { up: 0 }], ['sky', 0, 1.2, 'dusk'], ['idol', 0.3, 0.5, { up: 1 }], ['helper', 0.2, 0.8, { dx: -72, z: 0.3 }], ['lured lured2', 0.4, 0.4, { up: 1 }, 'pop', 0.14], ['jezebel cup', 1, 0, { up: 1 }], ['jezebel', 1.1, 1.8, { dx: 116, x: 0 }, 'even'], ['cup', 1.1, 1.8, { dx: 90, x: 0 }, 'even'], ['jezebel', 2.9, 0, { pose: 'reaches' }], ['cup', 3, 0.6, { y: -120 }], ['lured', 4, 0, { pose: 'walks' }], ['lured2', 4.4, 0, { pose: 'walks' }], ['jezebel', 5, 0, { pose: 'walks', face: 1 }], ['jezebel', 5.1, 2.4, { dx: 300, x: 60 }, 'even'], ['cup', 5.1, 2.4, { dx: 300, x: 60 }, 'even'], ['lured', 5.2, 2.8, { dx: 300, x: 60 }, 'even'], ['lured2', 5.5, 2.8, { dx: 300, x: 60 }, 'even'], ['helper', 6, 0, { pose: 'holds', face: 1 }], ['helper2', 6.2, 0, { pose: 'stands' }], ['world', 7, 3, { night: 0.3 }], ['sky', 8, 2.4, 'starry'],
  ] },
  // «To the one who wins, and holds on to the end, I will give the morning star.»
  { verse: '66.2.26-29', lasts: 11, cues: [
    ['town street idol jezebel cup lured lured2', 0, 0.6, { up: 0 }], ['ridge groves track', 0.1, 0.5, { up: 1 }], ['morningstar', 1, 0, { up: 1 }], ['morningstar', 1, 3, { show: 1, y: -430, size: 1.3, dx: 30 }, 'smooth'], ['helper', 2.4, 0, { pose: 'looks' }], ['helper2', 2.8, 0, { pose: 'looks' }], ['sky', 2, 5, 'dawn'], ['world', 2, 4, { night: 0 }], ['lord', 4.6, 0, { up: 1 }], ['lord', 4.6, 1, { show: 1 }], ['lord', 5.8, 0, { pose: 'reaches' }], ['morningstar', 6.2, 2, { dx: -12, y: -130, z: 0.34, size: 0.6 }, 'smooth'], ['lord', 7.6, 0, { pose: 'gives', face: -1 }], ['helper', 8.2, 0, { pose: 'holds' }], ['morningstar/glow', 8.2, 1.4, { size: 1.5 }, 'out'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { of('morningstar/star').turn = 6 * swing(time, 1.1); of('morningstar/glow').size *= 1 + 0.06 * swing(time, 2.2); }
