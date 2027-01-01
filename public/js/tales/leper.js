// The leper, Mark 1,40–45 and its two others (docs/claude/vandring.md). There is an empty ring round him wherever he goes.
// Jesus walks into it. In the end it is the other way round: he is among people, and it is Jesus who stays outside.
import { acts, comes, each, hops, lent, row, swing } from '../walk-kit.js';

const [RING, TOUCH, CLEAN, PRIEST, OUTSIDE] = [0, 1, 2, 3, 4];
const FOLK = row('folk', 5);
const LOOKS = ['man4', 'woman2', 'old', 'woman5', 'merchant'], STOOD = [[-40, 0.46], [4, 0.36], [50, 0.5], [92, 0.38], [136, 0.46]];
const ROAD = 'ridge groves track';

export const beside = { story: 'helbredelsen-av-den-spedalske', verse: '41.1.41 40.8.3 42.5.13', sky: 'day', land: 'hills' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 1, sharp: 0.5 }), ring: { over: 2, lit: true }, leper: acts('leper', 'walks leans=staff+staff begs reaches', { over: 6, lit: true }), clean: acts('man6', 'kneels looks=reach cheers walks stands gives+lamb wonders', { over: 6 }), jesus: acts('jesus', 'walks stands reaches blesses sits', { over: 7, lit: true }), shine: { is: 'jesus-birth/glow', over: 4, lit: true, sharp: 0.5 },
  ...each(FOLK, (i) => acts(LOOKS[i], 'walks stands shields wonders cheers')), child: acts('child3', 'stands=child runs=childrun cheers=childup', { shadow: 18 }),
  temple: { is: 'herod-king/temple', behind: true, sharp: 0.5 }, porch: { is: 'herod-king/porch', behind: true, over: 1, sharp: 0.5 }, priest: acts('priest', 'stands points blesses', { over: 5 }),
  gate: { is: 'samaritan-woman/gate', behind: true, over: 2, sharp: 0.7, travels: 60 }, desert: { is: 'passover/desert', behind: true, over: 0, sharp: 0.6, travels: 100 }, dunes: { is: 'pillar-cloud-fire/dunes', behind: true, over: 1, sharp: 0.5, travels: 90 }, wife: acts('woman3', 'runs wonders', { over: 6 }),
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, ring: { dx: -250, x: -90, z: 0.27, size: 0.5 }, leper: { dx: -250, x: -90, z: 0.26, pose: 'leans', steps: 1, jumps: 2 }, clean: { dx: -70, z: 0.26, pose: 'kneels', show: 0 }, jesus: { z: 0.27, pose: 'walks' }, shine: { dx: -50, y: -60, z: 0.28, size: 0.1, show: 0 }, ...each(FOLK, (i) => ({ dx: STOOD[i][0] - 30, z: STOOD[i][1], face: -1 })), child: { dx: -26, z: 0.24, face: -1 },
  temple: { z: 1.1, size: 1.6 }, porch: { z: 1.04, size: 1.3 }, priest: { dx: 58, z: 0.3, face: -1 }, gate: { dx: -20, z: 0.74 }, desert: { z: 0.7 }, dunes: { z: 1.2 }, wife: { dx: 120, z: 0.36, face: -1 }, world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // «A leper came to him, fell on his knees and begged him: If you will, you can make me clean.»
  { verse: '41.1.40 40.8.2 42.5.12', lasts: 10.6, cues: [
    [ROAD, 0, 0.5, { up: 1 }], [FOLK.join(' '), 0.4, 0.4, { up: 1 }, 'pop', 0.1], ['child', 0.9, 0.3, { up: 1 }, 'pop'], ['leper ring', 1.4, 0, { up: 1 }], ['leper ring', 1.4, 3.8, { dx: -72, x: 0 }, 'even'], ['ring', 1.4, 3, { size: 1.15 }], ['child', 2.6, 0, { pose: 'runs', face: 1 }], ['child', 2.6, 0.9, { dx: 62 }, 'even'], ...FOLK.flatMap((name, i) => [[name, 2.6 + i * 0.22, 0, { pose: 'shields' }], [name, 2.6 + i * 0.22, 1.5, { dx: STOOD[i][0] + 34 }]]), ['child', 3.5, 0, { pose: 'stands', face: -1 }], ['leper', 5.2, 0, { steps: 0, pose: 'begs' }], ['leper', 7.4, 0, { pose: 'reaches' }], ['leper', 8.8, 0, { pose: 'begs' }],
  ] },
  // «Jesus reached out his hand and touched him.»
  { verse: '41.1.41 40.8.3 42.5.13', lasts: 9.6, cues: [
    ...comes('jesus', 0.4, 3.4, -20, 'stands', 1), [`${FOLK.join(' ')}`, 1, 0, { pose: 'stands' }, 'smooth', 0.15], ['world', 0, 0, { at: 'leper', up: 70 }], ['world', 2.4, 2.4, { zoom: 1.4 }], [FOLK.join(' '), 3.4, 0, { pose: 'shields' }, 'smooth', 0.1], ['ring', 2.6, 0.3, { size: 1.24 }], ['jesus', 5, 0, { pose: 'reaches', face: -1 }], ['jesus', 5, 0.4, { dx: -30 }], ['shine', 5.3, 0, { up: 1 }], ['shine', 5.4, 1.6, { show: 1, size: 0.42 }], ['ring', 5.8, 1.4, { size: 3.6, show: 0 }, 'out'], [FOLK.join(' '), 6.6, 0, { pose: 'wonders' }, 'smooth', 0.1],
  ] },
  // «At once the leprosy left him, and he was clean.»
  { verse: '41.1.42 40.8.3 42.5.13', lasts: 7.6, cues: [
    ['clean', 0.2, 0, { up: 1 }], ['clean', 0.3, 1, { show: 1 }], ['leper', 0.6, 0.9, { show: 0 }], ['jesus', 1.2, 0, { pose: 'stands' }], ['jesus', 1.2, 0.8, { dx: -4 }], ['world', 1.4, 1.8, { zoom: 1 }], ['clean', 2.4, 0, { pose: 'looks' }], ['clean', 4.2, 0, { pose: 'cheers' }], ['shine', 3, 1.4, { show: 0 }], [FOLK.join(' '), 4.4, 0, { pose: 'cheers' }, 'smooth', 0.12], ...FOLK.map((name, i) => [name, 4.6, 1.2, { dx: STOOD[i][0] + 4 }]), ['child', 4.8, 0, { pose: 'runs' }], ['child', 4.8, 0.9, { dx: 30 }, 'even'], ['child', 5.7, 0, { pose: 'cheers' }], ['leper', 1.6, 0, { up: 0 }],
  ] },
  // «Go and show yourself to the priest, and offer what Moses commanded.»
  { verse: '41.1.44 40.8.4 42.5.14', lasts: 8, cues: [
    [`${ROAD} ${FOLK.join(' ')} jesus child shine clean ring`, 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 1 }], ['temple porch', 0.3, 0.5, { up: 1 }], ['priest', 0.5, 0.4, { up: 1 }, 'pop'], ['clean', 0.5, 0, { dx: -250, x: -90, z: 0.28, pose: 'walks' }], ['clean', 0.6, 0, { up: 1 }], ['clean', 0.6, 1.9, { dx: -44, x: 0 }, 'even'], ['clean', 2.5, 0, { pose: 'gives' }], ['priest', 3.4, 0, { pose: 'points' }], ['clean', 4.6, 0, { pose: 'stands' }], ['clean', 4.6, 0.3, { wide: 0.1 }], ['clean', 4.9, 0.3, { wide: 1 }], ['priest', 5.8, 0, { pose: 'blesses' }], ['clean', 6.4, 0, { pose: 'wonders' }],
  ] },
  // «He went out and spread the news, so that Jesus could no longer go openly into a town, but stayed outside in lonely places.»
  { verse: '41.1.45 42.5.16', lasts: 14, cues: [
    ['temple porch priest', 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 0 }], ['gate', 0.3, 0.5, { up: 1 }], ['ridge', 0.3, 0.4, { up: 1 }], ['clean', 0, 0, { pose: 'walks', dx: -90, z: 0.32, face: 1 }], ['clean', 0.3, 1.5, { dx: -10 }, 'even'], ['wife', 0.9, 0, { up: 1, pose: 'runs', dx: 150 }], ['wife', 0.9, 1, { dx: 22 }, 'even'], ['child', 1, 0, { up: 1, dx: 170, z: 0.28, face: -1, pose: 'runs' }], ['child', 1, 1.1, { dx: 4 }, 'even'], ['clean', 1.9, 0, { pose: 'wonders' }], ['wife', 1.9, 0, { pose: 'wonders' }], ['child', 2.1, 0, { pose: 'cheers' }], ...[0, 1, 3].flatMap((n, i) => [[FOLK[n], 2, 0, { dx: [-104, 74, 112][i], z: [0.4, 0.42, 0.34][i], face: i ? -1 : 1, pose: 'cheers' }], [FOLK[n], 2.2 + i * 0.15, 0.4, { up: 1 }, 'pop']]), ['clean', 4, 0, { pose: 'cheers' }],
    [`gate ridge clean wife child ${FOLK.join(' ')}`, 6.4, 0.5, { up: 0 }], ['sky', 6.4, 2.4, 'dusk'], ['desert dunes', 6.7, 0.5, { up: 1 }], ['jesus', 6.9, 0, { up: 1, dx: -120, z: 0.34, face: 1, pose: 'walks' }], ['jesus', 6.9, 1.9, { dx: -16 }, 'even'], ['jesus', 8.8, 0, { pose: 'sits' }], ['sky', 9.6, 2.4, 'starry'], ['world', 9.6, 2.4, { night: 0.35 }], ['shine', 9.6, 0, { up: 1, dx: -16, y: -60, z: 0.35, show: 0, size: 0.2 }], ['shine', 9.8, 2, { show: 0.9, size: 0.34 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  of('ring').size *= 1 + 0.02 * swing(time, 2); of('shine').size *= 1 + 0.05 * swing(time, 2.6);
  if (beat === RING && since > 5.2) of('leper').y += 0.8 * swing(time, 3);
  if (beat === CLEAN && since > 4.2) { hops(of, ['clean'], time, 11); if (since > 5) hops(of, FOLK, time, 6); }
  if (beat === OUTSIDE && since > 4 && since < 6.4) hops(of, ['clean', 'child'], time, 9);
  if (beat === TOUCH && since < 5) of('leper').y += 0.8 * swing(time, 3);
}
