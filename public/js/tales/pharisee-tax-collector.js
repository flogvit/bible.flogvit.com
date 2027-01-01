// The Pharisee and the tax collector, Luke 18,10–14 (docs/claude/vandring.md). One stands where everybody sees him, and
// one stands far off. The light goes past the first.
import { comes, each, goes, leaves, lent, row, says, swing } from '../walk-kit.js';

const [BOTH, FIRST, SECOND, HOME] = [0, 1, 2, 3];
const COURT = 'porch temple';

export const beside = { story: 'fariseeren-og-tolleren', verse: '42.18.13', sky: 'morning', land: 'city' };

export const cast = {
  ...lent('herod-king', ['porch', 'temple'], { behind: true, sharp: 0.6 }), beam: { is: 'herod-king/marble', over: 3, lit: true, sharp: 0.5 }, aura: { is: 'jesus-birth/glow', over: 4, lit: true, sharp: 0.5 }, shade: { over: 2, is: 'pharisee.raise:black/black' },
  proud: { is: { walks: 'pharisee.walk', stands: 'pharisee.stand', prays: 'pharisee.raise', points: 'pharisee.backpoint', counts: 'pharisee.point' }, over: 8, shadow: 32 }, low: { is: { walks: 'man5.walk', stands: 'man5.sad', beats: 'man5.heart', weeps: 'man5.weep', lifts: 'man5.stand', glad: 'man5.raise' }, over: 7, shadow: 30 }, fasts: { says: '!#bread #sun&#moon', tail: 'middle', over: 30 }, tenth: { says: '#coins&#herbs', tail: 'middle', over: 30 }, notlike: { says: '!man5.sad', tail: 'middle', over: 30 },
  ...each(row('folk', 3), (i) => ({ is: ['woman2.walk', 'old3.walk', 'man3.walk'][i], over: 5, shadow: 28 })),
};
delete cast.shade;

export const first = {
  porch: { z: 1.04, size: 1.3 }, temple: { dx: 20, z: 1.1, size: 1.6 }, 'temple/glow': { show: 0.5 }, 'beam/wall': { show: 0 }, 'beam/shaft': { show: 0 }, beam: { dx: -96, y: -28, z: 0.47, size: 0.46 }, aura: { dx: -96, y: -80, z: 0.46, size: 0.2, show: 0 }, proud: { dx: 250, x: 90, z: 0.2, face: -1 }, low: { dx: -250, x: -90, z: 0.44 }, fasts: { dx: 44, y: -176, z: 0.18, size: 0.1 }, tenth: { dx: 44, y: -176, z: 0.18, size: 0.1 }, notlike: { dx: 44, y: -176, z: 0.18, size: 0.1 }, ...each(row('folk', 3), (i) => ({ z: [0.5, 0.56, 0.48][i] })), world: { far: 0 }, sky: { is: 'morning' },
};

export const beats = [
  // «Two men went up to the temple to pray, one a Pharisee and the other a tax collector.»
  { verse: '42.18.10', lasts: 7.6, cues: [[COURT, 0, 0.5, { up: 1 }], ...comes('proud', 0.6, 2.4, 44, 'stands', 1), ...comes('low', 1.4, 2.4, -100, 'stands'), ['proud', 3.4, 0, { face: 1 }], ['proud', 4, 0, { face: -1 }]] },
  // «God, I thank you that I am not like other people … I fast twice a week; I give a tenth of everything I get.»
  { verse: '42.18.11', lasts: 13.4, cues: [
    ...[0, 1, 2].flatMap((i) => { const way = i % 2 ? 1 : -1; return [[`folk-${i + 1}`, 0.4 + i * 1.3, 0, { up: 1, x: way * 90, dx: way * 250, face: -way }], [`folk-${i + 1}`, 0.4 + i * 1.3, 3, { x: -way * 120, dx: -way * 260 }, 'even']]; }), ['proud', 0.4, 0, { pose: 'prays' }], ['proud', 0.6, 0.8, { size: 1.14 }], ...says('fasts', 2, 2.8, 2, 0.5), ...says('tenth', 5.2, 2.6, 1), ['proud', 8.2, 0, { pose: 'counts', face: -1 }], ...says('notlike', 8.6, 3, 1), ['proud', 12, 0, { pose: 'prays' }], ['low', 9.4, 0, { face: -1 }],
  ] },
  // «But the tax collector stood far off … and beat his breast: God, be merciful to me, a sinner!»
  { verse: '42.18.13', lasts: 12, cues: [
    ['world', 0, 0, { at: 'low', up: 90 }], ['world', 0.3, 1.6, { zoom: 1.5 }], ['low', 0.6, 0, { pose: 'stands', face: 1 }], ...[2, 2.9, 3.8].flatMap((at) => [['low', at, 0, { pose: 'beats' }], ['low', at, 0.14, { y: 4 }, 'fall'], ['low', at + 0.14, 0.3, { y: 0 }]]), ['low', 5.2, 0, { pose: 'weeps' }], ['beam', 5.6, 0, { up: 1 }], ['beam/shaft', 5.6, 1.8, { show: 0.9 }], ['aura', 6.2, 0, { up: 1 }], ['aura', 6.4, 1.6, { show: 0.9, size: 0.5 }], ['proud', 5.6, 0, { pose: 'stands' }], ['world', 8.6, 1.4, { zoom: 1 }], ['low', 9, 0, { pose: 'lifts' }], ['proud', 6, 2, { size: 1 }],
  ] },
  // «I tell you, this man went home justified rather than the other.»
  { verse: '42.18.14', lasts: 8, cues: [
    ['beam/shaft', 0, 1.4, { show: 0 }], ['low', 0.4, 0, { pose: 'glad' }], ['low', 1.8, 0, { pose: 'walks', face: -1 }], ['low', 1.8, 3.6, { dx: -260, x: -130, z: 0.2 }, 'even'], ['sky', 1, 4, 'sunrise'], ['proud', 2.2, 0, { face: -1 }], ['proud', 4.4, 0, { pose: 'points', face: -1 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  const it = of('low'); Object.assign(of('aura'), { x: it.x, dx: it.dx, y: it.y - 84, z: it.z + 0.02 }); of('aura').size *= 1 + 0.04 * swing(time, 2.2);
  if (beat === FIRST) { of('proud').y -= 3 * Math.abs(swing(time, 1.6)); for (const name of row('folk', 3)) of(name).y -= 3 * Math.abs(swing(time, 7)); }
  if (beat === HOME && since > 0.4 && since < 1.8) it.y -= 12 * Math.abs(swing(time, 5.4));
}
