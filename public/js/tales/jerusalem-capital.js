// David takes Jerusalem, 2 Samuel 5,6–9, as it is told at its stop on the walk (docs/claude/vandring.md).
// The hill is cut open, so the reader sees what they on the wall do not: lights on their way up, inside it.

const [SHAFT, CITY] = [0, 1];
const SPARKS = ['spark', 'spark-2', 'spark-3', 'spark-4', 'spark-5'];
/** The way the water runs, in the drawing of the hill: from the spring, in under the city, and up. */
const WAY = [[-104, 6], [-50, 0], [0, -10], [26, -34], [32, -80], [30, -140], [30, -196], [40, -240], [54, -290]];
const along = (t) => {
  const at = Math.min(0.9999, Math.max(0, t)) * (WAY.length - 1), i = Math.floor(at), k = at - i;
  return [WAY[i][0] + (WAY[i + 1][0] - WAY[i][0]) * k, WAY[i][1] + (WAY[i + 1][1] - WAY[i][1]) * k];
};

export const cast = {
  zion: { behind: true, lit: 'lights-1 lights-2 lights-3', over: 0, sharp: 0.9 }, ...Object.fromEntries(SPARKS.map((name, i) => [name, { ...(i && { like: 'spark' }), over: 3, lit: true }])), flag: { over: 4, sharp: 1.2 },
  david: { is: { stands: 'david.stand:manband,red/sand', points: 'david.point:manband,red/sand', looks: 'david.back:manband,red/sand', walks: 'david.walk', king: 'david.raise' }, over: 6, shadow: 34 }, 'man-1': { is: { stands: 'warrior2.back', goes: 'warrior2.walk+torch' }, over: 5, shadow: 30 }, 'man-2': { is: { stands: 'warrior.back', goes: 'warrior.walk+torch' }, over: 5, shadow: 30 },
};

export const first = {
  zion: { z: 0.5 }, 'zion/lights-1': { show: 0 }, 'zion/lights-2': { show: 0 }, 'zion/lights-3': { show: 0 }, ...Object.fromEntries(SPARKS.map((name) => [name, { dx: WAY[0][0], y: WAY[0][1], z: 0.49, show: 0 }])), flag: { dx: 0, y: -392, z: 0.495, size: 0.1, show: 0 }, david: { dx: 92, z: 0.2, pose: 'looks' }, 'man-1': { dx: -40, z: 0.22 }, 'man-2': { dx: 20, z: 0.28, face: -1 }, world: { far: 0 }, sky: { is: 'evening' },
};

export const beats = [
  // «You will not come in here.» But David said: «Go up through the water shaft.»
  { verse: '10.5.8', lasts: 11.4, cues: [
    ['zion', 0, 0.5, { up: 1 }, 'pop'], ['david man-1 man-2', 0.4, 0.4, { up: 1 }], ['world', 0, 1, { night: 0.12 }], ['david', 2.4, 0, { pose: 'points', face: -1 }], ['man-1 man-2', 3, 0, { pose: 'goes', face: -1 }], ['man-1', 3, 1.2, { dx: -150, z: 0.44 }, 'even'], ['man-2', 3, 1.8, { dx: -140, z: 0.45 }, 'even'], ['man-1', 4.2, 0.3, { show: 0 }], ['man-2', 4.8, 0.3, { show: 0 }], ['david', 4.6, 0, { pose: 'looks' }], ['sky', 3.4, 1.6, 'starry'], ['world', 3.4, 1.6, { night: 0.3 }], [SPARKS.join(' '), 4, 0, { up: 1 }], ...SPARKS.map((name, i) => [name, 4.3 + i * 0.6, 0.2, { show: 1 }]),
  ] },
  // David took the stronghold of Zion. He lived in it, and called it the City of David.
  { verse: '10.5.9', lasts: 9.6, cues: [
    [SPARKS.join(' '), 0, 0.4, { show: 0 }], ['zion/lights-1', 0.2, 0.3, { show: 1 }], ['zion/mock', 0.7, 0.4, { show: 0 }], ['zion/lights-2', 0.9, 0.3, { show: 1 }], ['zion/lights-3', 1.6, 0.3, { show: 1 }], ['flag', 2.2, 0, { up: 1, show: 1 }], ['flag', 2.2, 0.6, { size: 1 }, 'pop'], ['sky', 2.6, 1.8, 'sunrise'], ['world', 2.6, 1.8, { night: 0 }], ['zion/shaft', 3, 1.4, { show: 0.35 }], ['david', 2.4, 0, { pose: 'walks', face: -1 }], ['david', 2.4, 1.5, { dx: -80, z: 0.42 }, 'even'], ['david', 3.7, 0.3, { show: 0 }], ['david', 4.2, 0, { dx: -34, y: -324, z: 0.488, size: 0.62, face: 1 }], ['david', 4.8, 0.4, { show: 1 }], ['david', 4.8, 1, { dx: -4 }, 'even'], ['david', 6, 0, { pose: 'king' }], ['zion/lights-1 zion/lights-2 zion/lights-3', 6, 1.6, { show: 0.35 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  SPARKS.forEach((name, i) => { if (beat === SHAFT) { const [dx, y] = along((since - 4.4 - i * 0.6) / (4.2 - i * 0.12)); Object.assign(of(name), { dx: dx + 3 * swing(time, 5, i), y: y + 8 }); } });
  // They laugh on the wall, until the water is found.
  if (beat === SHAFT) of('zion/mock').y -= (since < 7 ? 5 : 2) * Math.abs(swing(time, 5));
  if (beat === CITY) { of('flag').turn += 2 * swing(time, 2.6); of('flag').wide = 1 + 0.05 * swing(time, 3.4); }
}
