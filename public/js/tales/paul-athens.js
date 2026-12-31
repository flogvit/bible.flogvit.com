// Athens, Acts 17, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is an altar with nothing on it. All the others have a god of stone, and this one is waiting for someone they do not know.

const [STREETS, UNKNOWN, GROPING, SOME] = [0, 1, 2, 3];
/** The statues, in the order he passes them: which, how far on, how far off, how large. */
const STATUES = { 'idol-1': [60, 0.62, 0.8], 'idol-2': [250, 0.56, 0.9], 'idol-3': [430, 0.66, 1], 'idol-4': [600, 0.54, 1.05], 'idol-5': [790, 0.62, 1.15], 'idol-6': [980, 0.52, 1.25], 'idol-7': [1170, 0.62, 1.35] };
const EVERY = Object.keys(STATUES);
const ALTAR = 1420;
/** How far they have gone by, when he stops. */
const GONE = 1420 - 40;
/** Those who hear him on the hill. */
const HEARERS = { 'sage-1': ['greek', -128, 0.36], 'sage-2': ['greek2', -88, 0.5], 'sage-3': ['greek3', 92, 0.5], damaris: ['damaris', 132, 0.36], dionysius: ['dionysios', -132, 0.22] };
const NAMES = Object.keys(HEARERS);
/** Those who grope in the dark, and which way each of them reaches. */
const BLIND = { 'gropes-1': ['man5', -108, 0.3, -1], 'gropes-2': ['woman4', -40, 0.46, 1], 'gropes-3': ['old2', 36, 0.3, -1], 'gropes-4': ['girl', 104, 0.42, 1] };
const DARK = Object.keys(BLIND);
const NEAR = DARK.map((_, i) => `near-${i + 1}`);

export const cast = {
  'idol-1': { behind: true, over: 2 }, 'idol-2': { behind: true, over: 2 }, 'idol-3': { behind: true, over: 2 }, 'idol-4': { like: 'idol-2', behind: true, over: 2 }, 'idol-5': { like: 'idol-1', behind: true, over: 2 }, 'idol-6': { like: 'idol-3', behind: true, over: 2 }, 'idol-7': { like: 'idol-1', behind: true, over: 2 }, altar: { over: 3, lit: 'glow', sharp: 1.2 }, dove: { is: 'a-dove', over: 4 },
  paul: { is: { walks: 'paulus.walk', stands: 'paulus.stand', looks: 'paulus.back', kneels: 'paulus.kneel', reads: 'paulus.bend', speaks: 'paulus.preach', points: 'paulus.one', tells: 'paulus.talk' }, over: 8, sharp: 1.2, shadow: 28 }, heights: { behind: true, over: 0 }, ...Object.fromEntries(NAMES.map((name) => { const [look] = HEARERS[name]; return [name, { is: { stands: `${look}.stand`, scoffs: `${look}.point`, laughs: `${look}.raise`, walks: `${look}.walk`, ...(['damaris', 'dionysius'].includes(name) && { believes: `${look}.heart` }) }, over: 6, shadow: 26 }]; })),
  dark: { is: 'day-1/dark', over: 20 }, ...Object.fromEntries(DARK.map((name) => [name, { is: { gropes: `${BLIND[name][0]}.reach`, finds: `${BLIND[name][0]}.heart` }, over: 60 }])), ...Object.fromEntries(NEAR.map((name, i) => [name, i ? { like: 'near-1', over: 50, lit: true, sharp: 0.7 } : { is: 'jesus-birth/glow', over: 50, lit: true, sharp: 0.7 }])), tells: { is: 'ethiopian-eunuch/reads', over: 16, sharp: 1.2 },
};

export const first = {
  ...Object.fromEntries(EVERY.map((name) => { const [dx, z, size] = STATUES[name]; return [name, { dx, z, size }]; })), altar: { dx: ALTAR, z: 0.42 }, 'altar/glow': { show: 0 }, dove: { dx: ALTAR + 30, y: -86, z: 0.41, size: 0.5 }, paul: { dx: -40, z: 0.3, pose: 'walks' }, heights: { z: 0.94 }, ...Object.fromEntries(NAMES.map((name) => [name, { dx: HEARERS[name][1], z: HEARERS[name][2], face: HEARERS[name][1] > 0 ? -1 : 1 }])),
  dark: { z: 0.1, show: 0 }, ...Object.fromEntries(DARK.map((name) => [name, { dx: BLIND[name][1], z: BLIND[name][2], face: BLIND[name][3], pose: 'gropes', show: 0 }])), ...Object.fromEntries(NEAR.map((name, i) => { const [, dx, z, face] = BLIND[DARK[i]]; return [name, { dx: dx - face * 34, y: -70, z: z + 0.02, size: 0.05, show: 0 }]; })), tells: { dx: 0, y: -160, z: 0.28, size: 0.2, show: 0 }, 'tells/lamb': { show: 0 }, 'tells/cross': { show: 0 }, world: { far: 0 }, sky: { is: 'noon' },
};

const gone = (at, seconds, far, how) => [...EVERY.map((name) => [name, at, seconds, { dx: STATUES[name][0] - far }, how]), ['altar', at, seconds, { dx: ALTAR - far }, how], ['dove', at, seconds, { dx: ALTAR + 30 - far }, how]];

export const beats = [
  // While Paul was waiting in Athens, he was deeply troubled to see that the city was full of idols.
  { verse: '44.17.16', lasts: 13, cues: [
    [`${EVERY.join(' ')} altar dove`, 0, 0.5, { up: 1 }], ['paul', 0.2, 0.4, { up: 1 }], ['paul', 0.4, 0, { steps: 1 }], ...gone(0.4, 12.4, 1120, 'even'), ['paul', 3.2, 0, { pose: 'looks', steps: 0 }], ['paul', 4.6, 0, { pose: 'walks', steps: 1 }], ['paul', 8, 0, { pose: 'looks', steps: 0 }], ['paul', 9.4, 0, { pose: 'walks', steps: 1 }],
  ] },
  // «I even found an altar with the inscription: To an unknown god.»
  { verse: '44.17.23', lasts: 11, cues: [
    ...gone(0, 2.6, GONE, 'out'), ['paul', 2.4, 0, { pose: 'stands', steps: 0 }], ['paul', 3.6, 0, { pose: 'reads' }], ['world', 0, 0, { at: 'altar', up: 60 }], ['world', 3, 2.4, { zoom: 1.3 }], ['paul', 7.4, 0, { pose: 'stands' }], ['dove', 7.6, 1.8, { dx: 190, y: -330 }], ['dove', 9, 0.4, { show: 0 }], ['world', 9, 1.8, { zoom: 1 }],
  ] },
  // «He made every nation, so that they would seek God, and perhaps grope for him and find him, though he is not far from any one of us.»
  { verse: '44.17.26-27', lasts: 20, cues: [
    [`${EVERY.join(' ')} altar dove`, 0, 0.4, { up: 0 }], ['heights', 0, 0.5, { up: 1 }], ['paul', 0, 0, { dx: 0, z: 0.42, pose: 'stands' }], [NAMES.join(' '), 0.4, 0.4, { up: 1 }, 'smooth', 0.06], ['paul', 1.6, 0, { pose: 'speaks' }], ['paul', 4, 0, { pose: 'points' }], ['dark', 5.6, 0, { up: 1 }], ['dark', 5.6, 1.4, { show: 1 }], [DARK.join(' '), 6.4, 0, { up: 1 }], [DARK.join(' '), 6.4, 0.8, { show: 0.7 }], ...DARK.flatMap((name) => { const [, dx, , face] = BLIND[name]; return [[name, 7.4, 1.4, { dx: dx + face * 16 }], [name, 9, 0, { face: -face }], [name, 9.2, 1.4, { dx: dx - face * 6 }]]; }),
    ...NEAR.flatMap((name, i) => [[name, 10.4 + i * 0.7, 0, { up: 1 }], [name, 10.4 + i * 0.7, 1.4, { show: 0.95, size: 0.5 }]]), ...DARK.map((name, i) => [name, 11.6 + i * 0.7, 0, { pose: 'finds' }]), [DARK.join(' '), 11.4, 1.6, { show: 1 }], [`${DARK.join(' ')} ${NEAR.join(' ')}`, 17, 1, { show: 0 }], ['dark', 17.4, 1.4, { show: 0 }], ['paul', 17.4, 0, { pose: 'speaks' }],
  ] },
  // When they heard of the resurrection of the dead, some laughed. Others said: «We will hear you speak about this again.» But some joined him and came to believe.
  { verse: '44.17.32-34', lasts: 17, cues: [
    [`dark ${DARK.join(' ')} ${NEAR.join(' ')}`, 0, 0, { up: 0 }], ['paul', 0.4, 0, { pose: 'tells' }], ['tells', 1, 0, { up: 1 }], ['tells', 1, 0.5, { show: 1, size: 1 }, 'pop'], ['sage-1', 3, 0, { pose: 'laughs', jumps: 6 }], ['sage-2', 3.4, 0, { pose: 'laughs', jumps: 6 }], ['sage-3', 4.4, 0, { pose: 'scoffs' }], ['tells', 5.6, 0.6, { show: 0, size: 0.7 }], ['sage-1 sage-2', 6.4, 0, { pose: 'walks', face: -1, jumps: 0 }], ['sage-1', 6.4, 2.6, { dx: -330, x: -120 }, 'even'], ['sage-2', 6.6, 2.6, { dx: -330, x: -120 }, 'even'], ['sage-3', 7.2, 0, { pose: 'walks', face: 1 }], ['sage-3', 7.2, 2.4, { dx: 330, x: 120 }, 'even'], ['sage-1 sage-2 sage-3', 8.2, 0.8, { show: 0 }],
    ['damaris', 7.4, 0, { pose: 'believes' }], ['dionysius', 8.2, 0, { pose: 'believes' }], ['paul', 9.8, 0, { pose: 'walks', face: 1 }], ['paul', 9.8, 1.6, { dx: 34, z: 0.3 }, 'even'], ['damaris', 10, 0, { pose: 'walks', face: 1 }], ['damaris', 10, 1.5, { dx: 84 }], ['dionysius', 10, 0, { pose: 'walks' }], ['dionysius', 10, 1.6, { dx: -24 }], ['heights', 11.4, 0.4, { up: 0 }], ['altar', 11.4, 0, { dx: -90 }], ['altar', 11.4, 0.5, { up: 1 }], ['altar/glow', 12.4, 1.4, { show: 1 }], ['paul damaris dionysius', 11.6, 0, { pose: 'stands', face: -1 }], ['paul damaris dionysius', 14, 0, { pose: 'walks', face: 1 }], ['paul damaris dionysius', 14, 3, { x: 330 }, 'even'], ['paul damaris dionysius', 16.2, 0.6, { show: 0 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === UNKNOWN) of('dove').turn += 4 * swing(time, 5);
  if (beat === GROPING) for (const [i, name] of NEAR.entries()) of(name).size *= 1 + 0.06 * swing(time, 1.8, i);
  if (beat === SOME) of('altar/glow').size *= 1 + 0.05 * swing(time, 2);
  if (beat === STREETS) of('paul').turn += 0.6 * swing(time, 3);
}
