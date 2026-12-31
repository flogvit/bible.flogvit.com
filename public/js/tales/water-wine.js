// The wedding at Cana, John 2, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is what is in the cup. Nothing, and then water. The servants carry it, and they are the only ones who know.

const [EMPTY, FILL, LADLE, FEAST] = [0, 1, 2, 3];
/** The six stone jars along the wall: how far to the side. */
const JARS = [-124, -78, -30, 20, 70, 118];
const KAR = JARS.map((_, i) => `kar-${i + 1}`);
const DANCERS = { 'guest-1': ['man4', -92, 0.6], 'guest-2': ['woman5', 88, 0.6], 'guest-3': ['farmer2', -190, 0.54], 'guest-4': ['girl', 40, 0.62], 'guest-5': ['old', 200, 0.56], 'guest-6': ['woman2', -290, 0.5] };
const GUESTS = Object.keys(DANCERS);
const servant = (look) => ({ is: { pours: `${look}.give+jar`, shakes: `${look}.one+jar`, stands: `${look}.stand`, hides: `${look}.hold+jar`, runs: `${look}.run`, bears: `${look}.carry+jar`, gives: `${look}.give+cup`, wonders: `${look}.heart`, points: `${look}.point` }, over: 9, shadow: 28 });

export const cast = {
  arcade: { is: 'prodigal-son/arcade', behind: true, over: 0, sharp: 0.7 }, garland: { behind: true, over: 1 }, lamps: { is: 'prodigal-son/lamps', behind: true, over: 2, lit: 'l1 l2 l3 l4 l5 l6' },
  bride: { is: { dances: 'bride.dance', stands: 'bride.stand', glad: 'bride.raise' }, over: 6, shadow: 28 }, groom: { is: { dances: 'groom.dance', stands: 'groom.stand', wonders: 'groom.heart' }, over: 5, shadow: 28 },
  ...Object.fromEntries(GUESTS.map((name) => { const [look] = DANCERS[name]; return [name, { is: look === 'girl' ? { claps: 'girl.childup', holds: 'girl.child', drinks: 'girl.childhold+cup' } : { claps: `${look}.raise`, holds: `${look}.give+cup`, drinks: `${look}.one+cup` }, over: 4, shadow: 26 }]; })),
  'serve-1': servant('servant'), 'serve-2': servant('servant2'), cups: { over: 11, sharp: 1.2 }, drop: { is: 'drop', over: 12, sharp: 1.4 }, 'kar-1': { over: 7, shadow: 36 }, ...Object.fromEntries(KAR.slice(1).map((name) => [name, { like: 'kar-1', limbs: true, over: 7, shadow: 36 }])), splash: { is: 'jesus-baptism/drops', over: 11 },
  mary: { is: { stands: 'maria-jesu-mor.stand', asks: 'maria-jesu-mor.talk', sits: 'maria-jesu-mor.sit', points: 'maria-jesu-mor.point' }, over: 5, shadow: 28 }, jesus: { is: { sits: 'jesus.sit', stands: 'jesus.stand', points: 'jesus.point', speaks: 'jesus.talk' }, over: 5, lit: true, sharp: 1.2 },
  ladle: { over: 6, lit: true, sharp: 2 }, master: { is: { stands: 'rich.stand', takes: 'rich.hold+cup', drinks: 'rich.one+cup', cheers: 'rich.raise' }, over: 8, shadow: 32 },
};

export const first = {
  arcade: { z: 0.74, size: 1.1 }, garland: { y: -330, z: 0.6 }, lamps: { z: 0.5, y: -300 }, ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`lamps/l${n}`, { show: 0.9 }])), bride: { dx: -42, z: 0.5 }, groom: { dx: 6, z: 0.5, face: -1 }, ...Object.fromEntries(GUESTS.map((name) => [name, { dx: DANCERS[name][1], z: DANCERS[name][2], face: DANCERS[name][1] > 0 ? -1 : 1 }])),
  'serve-1': { dx: -190, z: 0.24, pose: 'hides' }, 'serve-2': { dx: 72, z: 0.24, face: -1, pose: 'stands' }, cups: { dx: 0, z: 0.14 }, ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`cups/w${n}`, { show: 0 }])), drop: { dx: -84, y: -104, z: 0.13, size: 0.2, show: 0 }, ...Object.fromEntries(KAR.map((name, i) => [name, { dx: JARS[i], z: 0.24, size: 0.62 }])), ...Object.fromEntries(KAR.flatMap((name) => [[`${name}/water`, { show: 0, size: 0.6 }], [`${name}/wine`, { show: 0 }]])), splash: { z: 0.2, show: 0, size: 0.5 },
  mary: { dx: -120, z: 0.36, pose: 'stands' }, jesus: { dx: 116, z: 0.34, face: -1, pose: 'sits' }, ladle: { dx: -30, y: -26, z: 0.24, size: 0.4 }, 'ladle/rose': { show: 0 }, 'ladle/red': { show: 0 }, master: { dx: 74, z: 0.2, face: -1 }, world: { far: 0 }, sky: { is: 'gold' },
};

/** One of the servants comes with water to a jar, pours it, and goes for more. */
const fills = (who, jar, at) => {
  const side = who === 'serve-1' ? -1 : 1;
  return [
    [who, at, 0, { dx: side * 230, z: 0.12, face: -side, pose: 'bears', show: 1 }], [who, at, 0.8, { dx: JARS[jar] + side * 34 }, 'even'], [who, at + 0.8, 0, { pose: 'pours' }], [`kar-${jar + 1}/water`, at + 0.9, 0.5, { show: 1, size: 1 }], ['splash', at + 1, 0, { up: 1, dx: JARS[jar], y: 24, show: 1, size: 0.34 }], ['splash', at + 1, 0.5, { y: 2, show: 0, size: 0.5 }, 'out'],
    [who, at + 1.3, 0, { pose: 'runs', face: side }], [who, at + 1.3, 0.7, { dx: side * 230 }, 'even'],
  ];
};

export const beats = [
  // When the wine gave out, his mother said to him: «They have no wine.»
  { verse: '43.2.3', lasts: 14.6, cues: [
    ['arcade garland', 0, 0.5, { up: 1 }], ['lamps', 0.2, 0.5, { up: 1 }], [GUESTS.join(' '), 0.3, 0.4, { up: 1 }, 'pop', 0.07], ['bride groom', 0.5, 0.4, { up: 1 }, 'pop', 0.1], ['cups', 0.6, 0.4, { up: 1 }, 'pop'], ['serve-1 serve-2', 0.7, 0.4, { up: 1 }], ['mary jesus', 0.9, 0.4, { up: 1 }], [`${GUESTS.join(' ')} bride groom`, 0.8, 0, { jumps: 7 }, 'smooth', 0.05],
    ['serve-1', 1.4, 0, { pose: 'pours' }], ...[0, 1, 2].flatMap((i) => [['serve-1', 1.4 + i * 1.5, 0.4, { dx: -142 + i * 42 }], ['drop', 1.9 + i * 1.5, 0, { up: 1, show: 1, dx: -84 + i * 42, y: -104 }], ['drop', 1.91 + i * 1.5, 0.3, { y: -76 }, 'fall'], ['drop', 2.2 + i * 1.5, 0, { show: 0 }], [`cups/w${i + 1}`, 1.9 + i * 1.5, 0.6, { show: 1 }]]),
    ['serve-1', 5.9, 0.4, { dx: -16 }], ['serve-1', 6.4, 0, { pose: 'shakes' }], ...[6.8, 7.2, 7.6].flatMap((at) => [['serve-1', at, 0.12, { turn: 10 }], ['serve-1', at + 0.12, 0.16, { turn: 0 }]]), ['serve-2', 7.4, 0, { pose: 'wonders' }], ['serve-1', 8.4, 0, { pose: 'hides', face: 1 }], ['cups/c4 cups/c5', 7.8, 0.14, { y: -4 }, 'smooth', 0.1], ['cups/c4 cups/c5', 7.95, 0.14, { y: 0 }, 'fall', 0.1],
    ['mary', 8.6, 0, { pose: 'points' }], ['mary', 9.6, 0, { pose: 'stands' }], ['mary', 9.6, 1.5, { dx: 62, z: 0.32 }, 'even'], ['serve-2', 9.4, 0.6, { dx: 34, z: 0.24 }], ['mary', 11.1, 0, { pose: 'asks' }], ['jesus', 12.4, 0, { pose: 'speaks' }], ['jesus', 11, 0, { pose: 'stands' }],
  ] },
  // Jesus said to the servants: «Fill the jars with water.» And they filled them to the brim.
  { verse: '43.2.7', lasts: 13, cues: [
    [`bride groom ${GUESTS.join(' ')}`, 0, 0.4, { up: 0 }], ['drop cups', 0, 0.3, { up: 0 }], ['mary', 0, 0, { pose: 'points' }], ['mary', 0, 0.6, { dx: 156, z: 0.4 }], ['jesus', 0.2, 0.6, { dx: 96, z: 0.44 }], ['jesus', 0.2, 0, { pose: 'points' }], [KAR.join(' '), 0.4, 0.4, { up: 1 }, 'pop', 0.09], ['serve-1 serve-2', 1, 0.4, { show: 0 }],
    ...fills('serve-1', 0, 2), ...fills('serve-2', 5, 2.5), ...fills('serve-1', 1, 4.3), ...fills('serve-2', 4, 4.8), ...fills('serve-1', 2, 6.6), ...fills('serve-2', 3, 7.1), ['serve-1', 8.8, 0, { pose: 'stands', face: 1, dx: -230 }], ['serve-1', 8.8, 1, { dx: -96, z: 0.12 }, 'even'], ['serve-2', 9.2, 0, { pose: 'stands', face: -1, dx: 230 }], ['serve-2', 9.2, 1, { dx: 92, z: 0.12 }, 'even'], ['mary jesus', 2, 0, { pose: 'stands' }], [KAR.map((name) => `${name}/water`).join(' '), 10.4, 0.2, { size: 1.12 }, 'smooth', 0.08], [KAR.map((name) => `${name}/water`).join(' '), 10.6, 0.3, { size: 1 }, 'smooth', 0.08], ['jesus', 11, 0, { pose: 'points' }],
  ] },
  // The master of the feast tasted the water that had become wine. He did not know where it came from, but the servants knew.
  { verse: '43.2.8-9', lasts: 15.4, cues: [
    ['world', 0, 0, { at: 'kar-3', up: 90 }], ['world', 0.2, 1.4, { zoom: 1.5 }], ['jesus', 0.6, 0, { pose: 'stands' }], ['serve-1', 0.4, 0, { pose: 'stands' }], ['ladle', 0.4, 0, { up: 1, y: -120 }], ['ladle', 0.4, 0.9, { y: -22 }], ['ladle', 1.7, 1.1, { y: -84 }], ['ladle', 2.8, 2.6, { y: -128, z: 0.1, size: 1 }], ['ladle/rose', 3.4, 1.1, { show: 1 }], ['ladle/red', 4.6, 1.1, { show: 1 }], ...KAR.map((name, i) => [`${name}/wine`, 5.2 + i * 0.14, 0.7, { show: 1 }]), ['serve-1', 5, 0, { pose: 'wonders' }], ['serve-2', 5.6, 0, { pose: 'wonders' }], ['serve-1', 5.4, 0.16, { y: -8 }], ['serve-1', 5.56, 0.16, { y: 0 }, 'fall'],
    ['ladle', 6.8, 0.5, { show: 0 }], ['world', 6.8, 1.2, { zoom: 1 }], ['ladle', 7.4, 0, { up: 0 }], ['master', 7.4, 0.4, { up: 1 }], ['serve-1', 7.6, 0, { pose: 'gives', face: 1 }], ['serve-1', 7.6, 1.6, { dx: 26, z: 0.14 }, 'even'], ['serve-2', 7.6, 0.6, { dx: 136, z: 0.32 }], ['serve-1', 9.4, 0, { pose: 'stands' }], ['master', 9.4, 0, { pose: 'takes' }], ['master', 10.2, 0, { pose: 'drinks' }], ['master', 12.2, 0, { pose: 'cheers' }], ['master', 12.2, 0, { jumps: 5 }], ['groom', 12, 0, { dx: 170, z: 0.3, pose: 'stands' }], ['groom', 12.4, 0.4, { up: 1 }], ['groom', 12.4, 1, { dx: 124 }, 'even'], ['groom', 13.6, 0, { pose: 'wonders' }], ['serve-1', 12.8, 0, { pose: 'points', face: -1 }],
  ] },
  // This was the first of the signs of Jesus, at Cana in Galilee. He showed his glory, and his disciples believed in him.
  { verse: '43.2.11', lasts: 12.4, cues: [
    ['master', 0, 0, { pose: 'takes', jumps: 0 }], ['master', 0, 0.6, { dx: -146, z: 0.34 }], [KAR.join(' '), 0, 0.6, { z: 0.44, y: 0 }], ['bride', 0.3, 0, { dx: -46, z: 0.44, pose: 'dances' }], ['bride', 0.3, 0.4, { up: 1 }, 'pop'], ['groom', 0.2, 0, { pose: 'dances', face: -1 }], ['groom', 0.2, 0.6, { dx: 4, z: 0.44 }], ...GUESTS.map((name, i) => [name, 0.3, 0, { z: 0.5, dx: [-104, 96, -200, 56, 200, -290][i], pose: i % 2 ? 'claps' : 'drinks', jumps: 5 }]), [GUESTS.join(' '), 0.3, 0.4, { up: 1 }, 'pop', 0.06], ['bride groom', 0.6, 0, { jumps: 5 }], ['sky', 1.4, 2, 'dusk'],
    ['jesus', 0.4, 0, { pose: 'sits' }], ['jesus', 0.4, 0.8, { dx: 70, z: 0.18 }], ['mary', 0.4, 0, { pose: 'sits' }], ['mary', 0.4, 0.8, { dx: 124, z: 0.22, face: -1 }], ['serve-1', 1, 0, { pose: 'hides', face: 1 }], ['serve-1', 1, 1.2, { dx: -100, z: 0.12 }, 'even'], ['serve-2', 1, 0, { pose: 'hides', face: 1 }], ['serve-2', 1, 1.4, { dx: -52, z: 0.1 }, 'even'], ['serve-1 serve-2', 4, 0, { pose: 'stands' }, 'smooth', 0.3], ['serve-2', 5.4, 0, { pose: 'points' }], ['serve-1', 6.4, 0, { pose: 'wonders' }], ['sky', 5.4, 2, 'starry'], ['world', 5.4, 2, { night: 0.12 }], ['jesus/light', 6, 2, { size: 1.5 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  of('lamps').y += 2 * swing(time, 0.9); of('garland').y += 2 * swing(time, 0.8, 1);
  if (beat === EMPTY || beat === FEAST) { of('bride').turn += 6 * swing(time, 4); of('groom').turn -= 6 * swing(time, 4); for (const [i, name] of GUESTS.entries()) of(name).turn += 3 * swing(time, 4, i); }
  if (beat === LADLE && since < 7.4) { of('ladle').turn += 1.4 * swing(time, 1.6); }
  if (beat === FILL) for (const name of KAR) of(`${name}/water`).wide *= 1 + 0.03 * swing(time, 3);
}
