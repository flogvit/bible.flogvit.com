// The servants who stay awake, Luke 12,35–38 (docs/claude/vandring.md). What nobody expects: he who comes home puts on
// the apron himself, and it is they who sit down.
import { comes, each, goes, hops, row, sound, swing, VOICE } from '../walk-kit.js';

const [WAIT, KNOCKS, SERVES] = [0, 1, 2];
const MEN = row('man', 4), LAMPS = row('lykt', 4);
const LOOKS = ['servant', 'maid', 'old2', 'slave'];
const SEAT = [-112, -52, 56, 112];

export const beside = { story: 'lignelsen-om-de-vakne-tjenerne', verse: '42.12.36', sky: 'starry', land: 'city' };

export const cast = {
  room: { is: 'last-supper/loft', behind: true, lit: 'window night', over: -4, sharp: 0.6, travels: 60 }, moon: { is: 'saul-conversion/window', behind: true, over: -2, lit: 'moon' }, ...VOICE, table: { is: 'great-banquet/table', over: 6, sharp: 1.1 }, 'table-2': { like: 'table', over: 6 },
  ...each(MEN, (i) => ({ is: { sits: `${LOOKS[i]}.sit`, stands: `${LOOKS[i]}.hold`, nods: `${LOOKS[i]}.sitsad`, runs: `${LOOKS[i]}.run`, amazed: `${LOOKS[i]}.raise`, glad: `${LOOKS[i]}.sitraise` }, over: 5, shadow: 28 })), ...each(LAMPS, (i) => (i ? { like: 'lykt-1', limbs: true, over: 9, lit: true } : { is: 'ten-virgins/lykt-1', over: 9, lit: true })),
  master: { is: { walks: 'rich.walk', stands: 'rich.stand', glad: 'rich.bless', girds: 'rich.hold+linen:linen/linen', serves: 'rich.give+tray:linen/linen', pours: 'rich.reach+jar:linen/linen', kind: 'rich.heart:linen/linen' }, over: 11, shadow: 32, lit: true },
};

export const first = {
  room: { z: 0.7 }, moon: { dx: -96, y: -190, z: 0.69, size: 0.9 }, voice: { dx: 84, y: -100, z: 0.5 }, table: { z: 0.2 }, ...each(MEN, (i) => ({ dx: [-104, -50, 14, 66][i], z: [0.3, 0.24, 0.32, 0.22][i], pose: 'sits' })), ...each(LAMPS, () => ({ size: 1 })), ...each(LAMPS.map((name) => `${name}/smoke`), () => ({ show: 0 })), master: { dx: 84, z: 0.6, show: 0 }, world: { far: 0, bare: 1, night: 0.42 }, sky: { is: 'starry' },
};

export const beats = [
  // «Be like people who wait for their master when he comes home from the wedding.»
  { verse: '42.12.36', lasts: 11, cues: [
    ['room', 0, 0.5, { up: 1 }], [MEN.join(' '), 0.4, 0.4, { up: 1 }, 'pop', 0.15], [LAMPS.join(' '), 0.9, 0, { up: 1 }], ...[2, 5].flatMap((at, n) => [[`man-${n * 2 + 1}`, at, 0, { pose: 'nods' }], [`man-${n * 2 + 2}`, at + 1.2, 0, { face: n ? -1 : -1 }], [`man-${n * 2 + 2}`, at + 1.4, 0.12, { dx: [-58, 58][n] }], [`man-${n * 2 + 2}`, at + 1.52, 0.2, { dx: [-50, 66][n] }], [`man-${n * 2 + 1}`, at + 1.6, 0, { pose: 'sits' }], [`man-${n * 2 + 2}`, at + 2, 0, { face: 1 }]]), ['world', 1, 8, { night: 0.58 }], [LAMPS.map((name) => `${name}/flame`).join(' '), 8.4, 0.4, { size: 1.3 }, 'pop', 0.15],
  ] },
  // «… so that they can open the door at once when he comes and knocks.»
  { verse: '42.12.36', lasts: 9, cues: [
    ...sound(0.3, { dx: 96, y: -110 }), ...[0.3, 0.7, 1.1].flatMap((at) => [['world', at, 0, { shake: 2.5 }], ['world', at + 0.01, 0.3, { shake: 0 }, 'ring']]), [MEN.join(' '), 1.3, 0, { pose: 'stands', face: 1 }, 'smooth', 0.08], ...goes('man-4', 1.7, 0.8, { dx: 124, z: 0.42 }, 'stands', 'runs'), ['man-4', 2.5, 0, { face: -1 }], ['man-3', 1.9, 0.8, { dx: 20, z: 0.24 }], ['room/door', 2.7, 0.5, { wide: 0.18 }], ['master', 2.8, 0, { up: 1 }], ['master', 2.9, 0.5, { show: 1 }], ['world', 2.8, 1, { night: 0.2 }], ['master', 3.6, 0, { pose: 'walks', face: -1 }], ['master', 3.6, 1.1, { dx: 72, z: 0.26 }, 'even'], ['master', 4.7, 0, { pose: 'glad' }], ['man-1 man-2 man-3 man-4', 5.2, 0, { pose: 'amazed' }, 'smooth', 0.15],
  ] },
  // «Truly I tell you: he will put on an apron, have them sit down at the table, and come and serve them.»
  { verse: '42.12.37', lasts: 15, cues: [
    ['man-1 man-2 man-3 man-4', 0.3, 0, { pose: 'stands' }], ['master', 0.5, 0, { pose: 'girds' }], ['master', 0.5, 0.2, { y: -6 }, 'out'], ['master', 0.7, 0.2, { y: 0 }, 'fall'], ['table', 2, 0.5, { up: 1 }], ['table/food', 2, 0, { show: 0 }], ['master', 2.4, 0.8, { dx: -2, z: 0.1 }], ['master', 2.6, 0, { face: 1 }], ...MEN.flatMap((name, i) => [[name, 2.6 + i * 0.2, 0.9, { dx: SEAT[i], z: 0.34 }], [name, 3.5 + i * 0.2, 0, { pose: 'sits', y: -28, face: 1 }]]), ['master', 4.8, 0, { pose: 'serves' }],
    ...[[-112, -1], [-44, -1], [52, 1], [112, 1]].flatMap(([dx, face], i) => [['master', 5.2 + i * 1.5, 0, { face, pose: i % 2 ? 'pours' : 'serves' }], ['master', 5.2 + i * 1.5, 0.7, { dx: dx - face * 34 }, 'even'], [MEN[i], 6.3 + i * 1.5, 0, { pose: 'glad' }], [MEN[i], 7.3 + i * 1.5, 0, { pose: 'sits' }]]), ['table/food', 6, 4.5, { show: 1 }, 'even'], ['master', 11.4, 0, { pose: 'kind', face: 1 }], ['master', 11.4, 0.9, { dx: 2, z: 0.1 }], [MEN.join(' '), 12, 0, { pose: 'glad' }, 'smooth', 0.15],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  MEN.forEach((name, i) => {
    const [it, lamp] = [of(name), of(LAMPS[i])];
    const down = it.pose === 'sits' || it.pose === 'nods' || it.pose === 'glad';
    // At the table the lamps stand on it.
    if (beat === SERVES && since > 3.5) Object.assign(lamp, { x: 0, dx: [-76, -22, 24, 78][i], y: -66, z: 0.19, size: 0.7 });
    else Object.assign(lamp, { x: it.x, dx: it.dx + (down ? 31 : 21) * it.face, y: it.y - (down ? 4 : 74), z: it.z - 0.012, face: it.face });
    of(`${LAMPS[i]}/flame`).size *= 1 + 0.08 * swing(time, 9, i * 1.9);
  });
  if (beat === WAIT) for (const name of MEN) if (of(name).pose === 'nods') of(name).y += 2 * swing(time, 2.2);
  if (beat === SERVES && since > 12) hops(of, MEN, time, 5);
}
