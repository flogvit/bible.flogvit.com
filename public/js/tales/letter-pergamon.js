// The letter to Pergamon, Revelation 2,12–17 (docs/claude/vandring.md). They live under a throne that is not God's. What
// they are promised is small enough to hold: bread that is hidden, and a stone with a name nobody else can read.
import { acts, lent, swing } from '../walk-kit.js';

export const beside = { story: 'brevet-til-menigheten-i-pergamon', verse: '66.2.17', sky: 'dusk', land: 'hills' };
export const clears = true;

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 0, sharp: 0.5 }), crag: { is: 'lamb-zion/zion', behind: true, over: 1, sharp: 0.7 }, highthrone: { over: 3, sharp: 0.8 }, old: acts('old3', 'holds=hold+lamp stands', { over: 7, lit: true }), woman: acts('woman2', 'stands shields=guard holds=hold', { over: 7 }), man: acts('man7', 'stands shields=guard reaches holds=hold gives', { over: 8 }), guard: acts('roman', 'points walks', { over: 6 }),
  idol: { is: 'idol', over: 4 }, board: { is: 'philippi-prison/table', over: 6 }, stumble: { over: 9 }, eater: acts('rich', 'reaches shields=guard holds=heart', { over: 5 }), eater2: acts('woman4', 'reaches shields=guard holds=heart', { over: 5 }), blade: { is: 'white-horse/blade', over: 11, lit: true }, lord: acts('jesus', 'stands points gives', { over: 8, lit: true }), mannajar: { over: 10, lit: true }, whitestone: { over: 10, lit: true },
};

export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, crag: { z: 0.96, size: 1.1 }, 'crag/glow': { show: 0 }, highthrone: { dx: -6, y: -128, z: 0.94, size: 0.86 }, old: { dx: -70, z: 0.34, pose: 'holds' }, woman: { dx: -10, z: 0.3 }, man: { dx: 48, z: 0.33, face: -1 }, guard: { dx: 300, x: 60, z: 0.4, face: -1 }, idol: { dx: 22, z: 0.56, size: 1.1 }, board: { dx: 26, z: 0.36, size: 1.1 }, stumble: { dx: -52, z: 0.25, size: 0.7 }, eater: { dx: -26, z: 0.4 }, eater2: { dx: 84, z: 0.4, face: -1 }, blade: { dx: -116, y: -138, z: 0.33, size: 0.9, show: 0, wide: 0.05 }, lord: { dx: -300, x: -60, z: 0.36 }, mannajar: { dx: -52, y: -60, z: 0.24, size: 0.6, show: 0 }, whitestone: { dx: 26, y: -150, z: 0.24, size: 0.6, show: 0 }, 'whitestone/name': { show: 0 }, world: { far: 0 }, sky: { is: 'dusk' },
};

export const beats = [
  // «I know where you live: where Satan has his throne. Yet you hold on to my name.»
  { verse: '66.2.12-13', lasts: 9, cues: [
    ['ridge groves track', 0, 0.5, { up: 1 }], ['crag', 0.2, 0.5, { up: 1 }], ['highthrone', 0.5, 0.6, { up: 1 }], ['highthrone/smoke', 0.6, 0, { show: 0, size: 0.4 }], ['highthrone/smoke', 1.2, 2, { show: 1, size: 1.2 }], ['old woman man', 0.8, 0.4, { up: 1 }, 'pop', 0.14], ['guard', 3, 0, { up: 1 }], ['guard', 3.1, 1.8, { dx: 122, x: 0 }, 'even'], ['guard', 4.9, 0, { pose: 'points' }], ['man', 5.6, 0, { pose: 'shields' }], ['woman', 5.9, 0, { pose: 'holds' }], ['world', 3, 3, { night: 0.22 }],
  ] },
  // «But some of you eat at the table of idols. Turn round! Otherwise I will fight against them with the sword of my mouth.»
  { verse: '66.2.14-16', lasts: 10.4, cues: [
    ['crag highthrone old woman man guard', 0, 0.5, { up: 0 }], ['world', 0, 0.8, { night: 0 }], ['sky', 0, 0.8, 'evening'], ['idol board eater eater2 stumble', 0.3, 0.4, { up: 1 }, 'pop', 0.1], ['lord', 2, 0, { up: 1 }], ['lord', 2.1, 1.6, { dx: -134, x: 0 }, 'out'], ['lord', 3.8, 0, { pose: 'points' }], ['blade', 4.6, 0, { up: 1 }], ['blade', 4.6, 0.2, { show: 1 }], ['blade', 4.6, 1, { wide: 0.9 }, 'out'], ['eater', 5, 0, { pose: 'shields' }], ['eater2', 5.3, 0, { pose: 'shields' }], ['idol', 5.6, 1, { turn: 74 }, 'fall'], ['blade', 7, 0.8, { show: 0 }], ['eater', 7.6, 0, { pose: 'holds' }], ['eater2', 7.9, 0, { pose: 'holds' }], ['idol', 7.4, 0.8, { show: 0 }],
  ] },
  // «To the one who wins I will give of the hidden manna, and a white stone. On the stone a new name is written, which nobody knows but the one who gets it.»
  { verse: '66.2.17', lasts: 12, cues: [
    ['idol board eater eater2 stumble blade', 0, 0.5, { up: 0 }], ['sky', 0, 1.6, 'dawn'], ['lord', 0.4, 1, { dx: -52 }], ['man', 0.4, 0, { dx: 62, z: 0.34, face: -1, pose: 'stands' }], ['man', 0.5, 0.4, { up: 1 }, 'pop'], ['mannajar', 1.6, 0, { up: 1 }], ['lord', 1.6, 0, { pose: 'gives' }], ['mannajar', 1.6, 0.6, { show: 1 }, 'pop'], ['man', 2.4, 0, { pose: 'reaches' }], ['mannajar', 2.8, 1, { dx: 48, y: -50 }], ['mannajar', 4.4, 0.6, { show: 0 }], ['whitestone', 4.8, 0, { up: 1, dx: -6, y: -92 }], ['whitestone', 4.8, 0.6, { show: 1 }, 'pop'], ['whitestone', 5.8, 1.2, { dx: 46, y: -88 }, 'smooth'], ['man', 7, 0, { pose: 'holds' }], ['lord', 7.2, 0, { pose: 'stands' }], ['whitestone', 7.4, 1.2, { dx: 52, y: -96, size: 0.9 }], ['whitestone/glow', 7.6, 1.2, { size: 1.1, show: 0.6 }, 'out'], ['whitestone/name', 8.4, 1, { show: 1 }], ['whitestone', 9.8, 1, { dx: 56, y: -76, size: 0.5 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, of }) { of('highthrone/smoke').turn = 3 * swing(time, 0.9); of('mannajar/glow').size *= 1 + 0.06 * swing(time, 2); of('whitestone/glow').size *= 1 + 0.05 * swing(time, 2); }
