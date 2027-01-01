// The woman at the well, John 4, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a water jar. She carries it alone in the heat of the day, and she forgets it when she runs.

const [ALONE, SPRING, FIVE, TOWN] = [0, 1, 2, 4];
/** Those who come early, together: from the left, and how close to the well they stop. */
const EARLY = { 'early-1': ['woman', -98, 0.36], 'early-2': ['woman3', -56, 0.42], 'early-3': ['girl2', 96, 0.4] };
/** The five, and the sixth. They stand behind her, and go. */
const PAST = { 'past-1': ['man', -164, 0.46], 'past-2': ['man4', -112, 0.52], 'past-3': ['farmer', -58, 0.56], 'past-4': ['man6', -4, 0.56], 'past-5': ['merchant2', 50, 0.52], 'past-6': ['man7', 106, 0.56] };
const GREY = ['#2f3440', '#3c4250', '#4a5162', '#5b6376', '#6f788d'];
const FOLK = { 'folk-1': ['man3', 0.42], 'folk-2': ['woman5', 0.3], 'folk-3': ['old2', 0.36], 'folk-4': ['child', 0.18], 'folk-5': ['farmer2', 0.46], 'folk-6': ['woman2', 0.24], 'folk-7': ['man5', 0.4], 'folk-8': ['girl', 0.16] };
const [HE, SHE] = [Object.keys(PAST), Object.keys(FOLK)];
const child = (look) => look === 'child' || look === 'girl';

export const cast = {
  gate: { behind: true, over: 0 }, harvest: { behind: true, over: 1 }, 'well-1': { is: 'rebekah-found/well-1', over: 4, shadow: 60 }, jesus: { is: { walks: 'jesus.walk', sits: 'jesus.sitsad', rests: 'jesus.sit', asks: 'jesus.sittalk', gives: 'jesus.sitraise' }, over: 5, lit: true, sharp: 1.3 },
  ...Object.fromEntries(Object.entries(EARLY).map(([name, [look]]) => [name, { is: look === 'girl2' ? { walks: 'girl2.childhold+jar', stands: 'girl2.childhold+jar' } : { walks: `${look}.headload+jar`, stands: `${look}.talk` }, over: 3, shadow: 26 }])),
  she: { is: { walks: 'woman6.headload+jar', stands: 'woman6.hold+jar', free: 'woman6.stand', wonders: 'woman6.heart', opens: 'woman6.raise', hides: 'woman6.weep', runs: 'woman6.run', calls: 'woman6.talk', points: 'woman6.point', sits: 'woman6.sitback' }, over: 7, shadow: 28, lit: true }, jar: { is: '#jar', over: 8, shadow: 14, sharp: 1.3 },
  springs: { over: 6, lit: true, sharp: 1.2 }, splash: { is: 'jesus-baptism/drops', over: 10, lit: true }, ...Object.fromEntries(HE.map((name) => [`${name}-man`, { is: `${PAST[name][0]}.${name === 'past-6' ? 'back' : 'stand'}`, limbs: false }])), ...Object.fromEntries(HE.map((name) => [name, { like: `${name}-man`, tones: GREY, behind: true, over: 5 }])),
  ...Object.fromEntries(SHE.map((name) => { const [look] = FOLK[name]; return [name, { is: child(look) ? { stands: `${look}.child`, runs: `${look}.childrun`, sits: `${look}.child` } : { stands: `${look}.stand`, runs: `${look}.walk`, sits: `${look}.sitback` }, over: 6, shadow: 26 }]; })),
};

export const first = {
  gate: { z: 0.9, dx: 60 }, harvest: { z: 0.56, show: 0 }, 'well-1': { dx: 0, z: 0.3, size: 0.96 }, jesus: { dx: 230, z: 0.24, face: -1, pose: 'walks' }, ...Object.fromEntries(Object.entries(EARLY).map(([name, [, dx, z]]) => [name, { dx: dx + 300, z, face: -1, pose: 'walks' }])),
  she: { dx: -260, z: 0.24, pose: 'walks' }, jar: { dx: -34, z: 0.17, size: 0.8, show: 0 }, springs: { dx: -78, z: 0.3, y: 0, size: 1.1 }, 'springs/s1': { size: 0 }, 'springs/s2': { size: 0 }, 'springs/s3': { size: 0 }, splash: { dx: -78, z: 0.2, y: -60, size: 1.4, show: 0 },
  ...Object.fromEntries(HE.map((name) => [`${name}-man`, { show: 0 }])), ...Object.fromEntries(HE.map((name) => [name, { dx: PAST[name][1], z: PAST[name][2], show: 0, size: 1.1 }])), ...Object.fromEntries(SHE.map((name, i) => [name, { dx: 60, z: 0.86, size: 0.9, show: 0, face: i % 2 ? 1 : -1 }])), world: { far: 0 }, sky: { is: 'noon' },
};

export const beats = [
  // Jesus was tired after the walk, and sat down by the well. It was about noon. Then a woman came to draw water.
  { verse: '43.4.6', lasts: 14.2, cues: [
    ['sky', 0, 0.6, 'dawn'], ['gate', 0, 0.5, { up: 1 }], ['well-1', 0.2, 0.4, { up: 1 }], ...Object.entries(EARLY).flatMap(([name, [, dx, z]], i) => [[name, 0.6 + i * 0.2, 0, { up: 1 }], [name, 0.6 + i * 0.2, 1.5, { dx }, 'even'], [name, 2.2 + i * 0.2, 0, { pose: 'stands', face: dx < 0 ? 1 : -1 }], [name, 2.6 + i * 0.3, 0, { jumps: 2.4 }], [name, 4.6, 0, { pose: 'walks', face: 1, jumps: 0 }], [name, 4.6 + i * 0.16, 1.9, { dx: dx + 330 }, 'even'], [name, 6.7, 0, { up: 0 }]]),
    ['sky', 5, 2.2, 'noon'], ['air', 7, 1.6, { dust: 0.5 }], ['jesus', 6.6, 0, { up: 1 }], ['jesus', 6.6, 2, { dx: 82 }, 'even'], ['jesus', 8.6, 0, { pose: 'sits' }], ['she', 10, 0, { up: 1 }], ['she', 10, 2.6, { dx: -92 }, 'even'], ['she', 12.6, 0, { pose: 'stands' }], ['she', 12.9, 0.4, { dx: -108 }],
  ] },
  // «The water I give will become in them a spring that leaps up to eternal life.»
  { verse: '43.4.14', lasts: 15, cues: [
    ['air', 0, 1.4, { dust: 0 }], ['jesus', 0.4, 0, { pose: 'asks' }], ['she', 1.4, 0, { pose: 'wonders' }], ['jar', 1.4, 0, { up: 1, show: 1, dx: -58 }], ['she', 3, 0, { pose: 'points' }], ['she', 4.2, 0, { pose: 'free' }], ['jesus', 4.6, 0, { pose: 'gives' }], ['springs', 5, 0, { up: 1, dx: -108 }], ['springs/s1', 5, 0.8, { size: 1 }, 'out'], ['she', 5.2, 0, { pose: 'wonders' }], ['springs/s2', 5.9, 0.8, { size: 1 }, 'out'], ['springs/s3', 6.9, 0.9, { size: 1 }, 'out'], ['she', 7, 0, { pose: 'opens' }], ['world', 5, 2, { night: 0.2 }],
    ...[7.4, 8.4, 9.4, 10.4].flatMap((at) => [['splash', at, 0, { up: 1, show: 1, dx: -108, y: -96, size: 1.1 }], ['splash', at, 0.9, { y: 40, size: 1.7, show: 0 }, 'fall']]), ['jesus', 9.6, 0, { pose: 'rests' }], ['springs/s3 springs/s2 springs/s1', 11.8, 0.6, { size: 0 }, 'smooth', 0.3], ['world', 12, 1.4, { night: 0 }], ['she', 12.4, 0, { pose: 'points' }], ['springs', 13.4, 0, { up: 0 }], ['she', 13.8, 0, { pose: 'free' }],
  ] },
  // «You have had five husbands, and the one you have now is not your husband.»
  { verse: '43.4.18', lasts: 14.6, cues: [
    ['splash', 0, 0, { up: 0 }], ['jesus', 0.3, 0, { pose: 'asks' }], ['she', 1.2, 0, { pose: 'free', face: -1 }], [HE.join(' '), 1.4, 0, { up: 1 }], ...HE.map((name, i) => [name, 1.6 + i * 0.5, 0.5, { show: 0.86 }]), ['world', 1.4, 2, { night: 0.3 }], ['she', 3.4, 0, { pose: 'hides' }], ...HE.slice(0, 5).flatMap((name, i) => [[name, 5.4 + i * 0.6, 0.7, { show: 0, dx: PAST[name][1] + (i % 2 ? 46 : -46) }]]), ['past-6', 9.2, 0.8, { show: 0 }], [HE.join(' '), 10.2, 0, { up: 0 }],
    ['jesus', 6, 0, { pose: 'rests' }], ['jesus/light', 8.4, 1.6, { size: 1.3 }], ['world', 8.8, 1.8, { night: 0 }], ['she', 10, 0, { pose: 'free', face: 1 }], ['jesus', 11, 0, { pose: 'asks' }], ['she', 12.4, 0, { pose: 'wonders' }],
  ] },
  // The woman left her water jar and went into the town and said: «Come and see!» They went out of the town, on their way to him.
  { verse: '43.4.28-30', lasts: 14.8, cues: [
    ['jesus/light', 0, 1, { size: 1 }], ['she', 0.4, 0, { pose: 'runs', face: 1 }], ['jar', 0.5, 0.12, { turn: 7 }], ['jar', 0.62, 0.4, { turn: 0 }, 'ring'], ['she', 0.4, 2.4, { dx: 40, z: 0.8, size: 0.95 }, 'even'], ['harvest', 1.2, 0, { up: 1 }], ['harvest', 1.2, 1.4, { show: 1 }], ['world', 0.6, 2, { zoom: 1.35 }], ['world', 0, 0, { at: 'gate', up: 110 }], ['she', 2.8, 0, { pose: 'calls' }], ['sky', 3, 2.4, 'day'],
    ...[3.6, 4.6, 5.6].flatMap((at, i) => [['she', at, 0, { pose: 'runs', face: i % 2 ? 1 : -1 }], ['she', at, 0.6, { dx: i % 2 ? 118 : -18 }], ['she', at + 0.6, 0, { pose: i % 2 ? 'opens' : 'calls' }]]), [SHE.join(' '), 3.8, 0, { up: 1 }, 'smooth', 0.4], [SHE.join(' '), 3.8, 0.4, { show: 1 }, 'smooth', 0.4], ...SHE.map((name, i) => [name, 3.8 + i * 0.4, 0.8, { dx: 60 + (i % 2 ? 1 : -1) * (26 + i * 13), z: 0.78 - (i % 3) * 0.04 }]),
    ['she', 7.8, 0, { pose: 'points', face: -1 }], ['she', 8.6, 0, { pose: 'runs' }], [SHE.join(' '), 8.6, 0, { pose: 'runs', face: -1 }, 'smooth', 0.1], ['she', 8.6, 5, { dx: -70, z: 0.22, size: 1 }, 'even'], ...SHE.map((name, i) => [name, 8.8 + i * 0.14, 5, { dx: -66 + i * 26, z: FOLK[name][1] + 0.12, size: 1 }, 'even']), ['world', 8.8, 3.4, { zoom: 1 }],
  ] },
  // They said to the woman: «Now we have heard him ourselves, and we know that he is truly the Saviour of the world.»
  { verse: '43.4.42', lasts: 11.4, cues: [
    ['she', 0, 0.8, { dx: -66, z: 0.14 }], ['she', 0.9, 0, { pose: 'sits' }], ...SHE.map((name, i) => [name, 0, 1.1, { dx: [-134, 142, -92, 118, 20, -136, 104, 84][i], z: [0.4, 0.3, 0.5, 0.14, 0.54, 0.24, 0.46, 0.1][i] }]), [SHE.join(' '), 1.2, 0, { pose: 'sits' }, 'smooth', 0.12], ['jesus', 0.4, 0, { pose: 'gives' }], ['jesus', 0, 0.8, { dx: 62, z: 0.28 }], ['jar', 0, 0.8, { dx: 6, z: 0.1 }], ['jesus', 3.4, 0, { pose: 'asks' }], ['sky', 2, 2.6, 'gold'], ['jesus', 6.6, 0, { pose: 'gives' }], ['springs', 6.4, 0, { up: 1, dx: 6, y: -44, z: 0.11, size: 0.62 }], ['springs/s1', 6.4, 0.8, { size: 1 }, 'out'], ['springs/s2', 7.2, 0.8, { size: 1 }, 'out'], ['springs/s3', 8, 0.9, { size: 1 }, 'out'],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  of('harvest').turn += 0.3 * swing(time, 1.3); of('harvest').x += 3 * swing(time, 0.9);
  if (beat === SPRING || beat === TOWN) { of('springs/s2').wide *= 1 + 0.06 * swing(time, 5); of('springs/s3').wide *= 1 + 0.07 * swing(time, 4, 1); of('springs/s1').turn += 1.4 * swing(time, 6); }
  if (beat === FIVE) for (const [i, name] of HE.entries()) of(name).turn += 1.2 * swing(time, 0.9, i);
  if (beat === ALONE) of('she').turn += 0.6 * swing(time, 3);
}
