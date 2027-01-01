// The deaf man, Mark 7,31–37 (docs/claude/vandring.md). Everybody talks, and what they say is grey and empty. Then one
// word, and there is colour in every sound there is.
import { acts, each, hops, lent, row, swing } from '../walk-kit.js';

const [SILENT, ASIDE, OPEN, SPEAKS] = [0, 1, 2, 3];
const FOLK = row('folk', 5), DULL = row('dull', 4), BRIGHT = [1, 2, 3, 4, 5].map((n) => `say-${n}`), BIRDS = row('bird', 3), NOTES = row('note', 6);

export const beside = { story: 'helbredelsen-av-den-dove-og-stumme', verse: '41.7.34', sky: 'fog', land: 'galilee' };

export const cast = {
  hills: { is: 'storm-calmed/hills', behind: true, sharp: 0.4 }, shore: { is: 'disciples-called/shore', behind: true, over: 2 }, tree: { is: 'sower/bush', behind: true, over: 3 }, man: acts('man8', 'grieves walks stands waits looks=backraise wonders speaks cheers', { over: 8, lit: true }), jesus: acts('jesus', 'stands walks reaches raises=raise calls blesses', { over: 8, lit: true }), ...each(FOLK, (i) => acts(['woman2', 'old', 'man4', 'woman5', 'fisher2'][i], 'speaks points stands wonders cheers', { over: 5 })),
  ...each(DULL, (i) => (i ? { like: 'dull-1', over: 20 } : { over: 20 })), ...each(BRIGHT, () => ({ over: 21, lit: true })), ...lent('david-goliath', ['voice'], { over: 9, lit: true }), 'voice-2': { like: 'voice', over: 9, lit: true }, ...each(BIRDS, (i) => ({ is: `day-5/bird-${i + 1}`, over: 7 })), ...each(NOTES, (i) => (i < 3 ? { over: 22, lit: true } : { like: NOTES[i - 3], over: 22, lit: true })),
};
delete cast.tree;

export const first = {
  hills: { z: 2.2 }, 'hills/lights': { show: 0 }, shore: { z: 0.6 }, man: { dx: -6, z: 0.28, pose: 'grieves' }, jesus: { dx: -250, x: -60, z: 0.3, pose: 'walks' }, ...each(FOLK, (i) => ({ dx: [-120, -74, 62, 102, 142][i], z: [0.36, 0.44, 0.42, 0.32, 0.46][i], face: i > 1 ? -1 : 1, pose: 'speaks' })), ...each(DULL, (i) => ({ dx: [-116, -62, 70, 116][i], y: -146, z: 0.28, size: 0.1, show: 0 })), ...each(BRIGHT, (i) => ({ dx: [0, -106, 70, 114, -60][i], y: [-150, -146, -148, -140, -176][i], z: 0.27, size: 0.1, show: 0 })), voice: { dx: 30, y: -110, z: 0.27, size: 0.3, show: 0 }, 'voice-2': { dx: 30, y: -110, z: 0.27, size: 0.3, show: 0 }, ...each(BIRDS, (i) => ({ dx: [-60, 30, 96][i], y: [-330, -390, -350][i], z: 0.5, size: 0.5, face: i % 2 ? -1 : 1 })), ...each(NOTES, (i) => ({ dx: -20 + i * 14, y: -240, z: 0.26, size: 0.3, show: 0 })), world: { far: 0 }, sky: { is: 'fog' },
};
const pops = (name, at, over) => [[name, at, 0, { up: 1, show: 1, size: 0.1 }], [name, at + 0.01, 0.35, { size: 0.9 }, 'pop'], [name, at + over, 0.3, { size: 0.1, show: 0 }]];

export const beats = [
  // «They brought him a man who was deaf and could hardly speak.»
  { verse: '41.7.32', lasts: 10, cues: [
    ['hills shore', 0, 0.5, { up: 1 }], [FOLK.join(' '), 0.4, 0.4, { up: 1 }, 'pop', 0.08], ['man', 0.9, 0.4, { up: 1 }, 'pop'], [BIRDS.join(' '), 0.6, 0.4, { up: 1 }], ...pops('dull-1', 1.5, 1.8), ...pops('dull-3', 2.3, 1.7), ...pops('dull-4', 3.1, 1.8), ...pops('dull-2', 3.9, 1.8), ...pops('dull-3', 4.9, 1.6), ['man', 3.2, 0, { face: -1 }], ['man', 4.6, 0, { face: 1 }], ['jesus', 5.4, 0, { up: 1 }], ['jesus', 5.4, 1.7, { dx: -50, x: 0 }, 'even'], ['jesus', 7.1, 0, { pose: 'stands' }], ['folk-1', 7.2, 0, { pose: 'points' }], ['folk-3', 7.6, 0, { pose: 'points' }], ...pops('dull-1', 7.3, 1.8), ...pops('dull-3', 7.8, 1.6),
  ] },
  // «He took him aside, away from the crowd, put his fingers in his ears and touched his tongue.»
  { verse: '41.7.33-34', lasts: 10.6, cues: [
    ['jesus', 0.3, 0, { pose: 'reaches' }], ['man', 1, 0, { pose: 'walks', face: 1 }], ['jesus', 1, 0, { pose: 'walks' }], ...FOLK.map((name, i) => [name, 1, 2, { dx: [-260, -270, -230, -210, -250][i], x: -90 }]), [FOLK.join(' '), 1, 0, { face: 1, pose: 'stands' }], ['jesus', 1, 1.8, { dx: -2, z: 0.27 }, 'even'], ['man', 1, 1.8, { dx: 46, z: 0.27 }, 'even'], ['man', 2.8, 0, { pose: 'stands', face: -1 }], ['world', 0, 0, { at: 'man', up: 90 }], ['world', 3, 1.8, { zoom: 1.5 }], ['jesus', 3.2, 0, { pose: 'reaches' }], ['jesus', 3.2, 0.4, { dx: 8 }], ['man', 4, 0, { pose: 'waits' }], ['jesus', 5.6, 0, { pose: 'blesses' }], ['jesus', 7.4, 0, { pose: 'raises' }], ['man', 7.8, 0, { pose: 'stands' }], ['world', 8.6, 1.6, { zoom: 1.1 }],
  ] },
  // «Ephphatha! – that is: Be opened!»
  { verse: '41.7.34-35', lasts: 10.6, cues: [
    ['jesus', 0, 0.5, { dx: -42 }], ['man', 0, 0.5, { dx: 50 }], ['jesus', 0.3, 0, { pose: 'calls' }], ['voice', 0.6, 0, { up: 1, show: 1 }], ['voice', 0.6, 2, { size: 3.4, show: 0 }, 'out'], ['voice-2', 1.1, 0, { up: 1, show: 1 }], ['voice-2', 1.1, 2, { size: 3.4, show: 0 }, 'out'], ['sky', 0.9, 1.4, 'morning'], ['world', 1.6, 1.4, { zoom: 1 }], ['man', 1.8, 0, { pose: 'wonders' }], ...NOTES.flatMap((name, i) => [[name, 2.6 + i * 0.55, 0, { up: 1, show: 1, size: 0.6, dx: [-60, 30, 96][i % 3], y: [-330, -390, -350][i % 3] + 20 }], [name, 2.6 + i * 0.55, 1.8, { y: -440 - (i % 3) * 20, dx: -80 + i * 40, size: 1.5, show: 0 }, 'out']]), ['man', 3.4, 0, { pose: 'looks' }], ['man', 5.4, 0, { pose: 'stands', face: 1 }], ['man', 6.6, 0, { pose: 'wonders', face: -1 }], ['jesus', 4, 0, { pose: 'stands' }], ...pops('say-1', 7.6, 2.4), ['say-1', 7.5, 0, { dx: 50 }], ['man', 7.6, 0, { pose: 'speaks' }],
  ] },
  // «He has done everything well. He makes the deaf hear and the mute speak!»
  { verse: '41.7.36-37', lasts: 9.6, cues: [
    ['say-1', 0, 0.2, { show: 0 }], ['jesus', 0.4, 0, { pose: 'blesses' }], ...FOLK.map((name, i) => [name, 0.2, 1.4, { dx: [-120, -84, -46, 104, 142][i], x: 0 }]), ['folk-4 folk-5', 0.2, 0, { face: -1 }], [FOLK.join(' '), 1.8, 0, { pose: 'speaks' }], ...pops('say-2', 1.8, 2), ...pops('say-3', 2.6, 2), ...pops('say-4', 3.3, 2), ...pops('say-5', 4, 2.2), ...pops('say-2', 5, 2.4), ...pops('say-4', 5.8, 2.4), ['man', 2.2, 0, { pose: 'cheers' }], [FOLK.join(' '), 5.4, 0, { pose: 'cheers' }, 'smooth', 0.15], ...NOTES.slice(0, 4).flatMap((name, i) => [[name, 4.4 + i * 0.6, 0, { up: 1, show: 1, y: -240, size: 0.3, dx: -50 + i * 30 }], [name, 4.4 + i * 0.6, 1.8, { y: -340, size: 1.5, show: 0 }, 'out']]),
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  BIRDS.forEach((name, i) => { const it = of(name); it.y += 7 * swing(time, 1.3, i * 2); it.dx += 16 * swing(time, 0.5, i); of(`${name}/wing-f`).turn = 18 * swing(time, 7, i); of(`${name}/wing-b`).turn = -18 * swing(time, 7, i); });
  if (beat === SPEAKS && since > 2.2) hops(of, ['man'], time, 10);
}
