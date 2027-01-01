// The shrewd manager, Luke 16,1–9 (docs/claude/vandring.md). What he crosses out is somebody else's, and the doors that
// are opened are his own.
import { comes, each, goes, leaves, row, says, swing, thump } from '../walk-kit.js';

const [CALLED, THINKS, WRITES, PRAISED, DOORS] = [0, 1, 2, 3, 4];
const [JARS, SACKS] = [row('jar', 10), row('sack', 10)];
const AT = (i) => [-28 + (i % 5) * 30, 0.2 + Math.floor(i / 5) * 0.09];
const FRIENDS = ['farmer', 'woman3', 'man6'];

export const beside = { story: 'den-urettferdige-forvalteren', verse: '42.16.3', sky: 'day', land: 'city' };

export const cast = {
  room: { is: 'zacchaeus/house', behind: true, over: -6, sharp: 0.6, travels: 60 }, desk: { is: 'desk@80,110*1.6', over: 5 }, master: { is: { stands: 'rich.stand', points: 'rich.point', asks: 'rich.give', kind: 'rich.bless', walks: 'rich.walk' }, over: 7, shadow: 32 }, man: { is: { stands: 'scribe2.stand', sad: 'scribe2.sad', thinks: 'scribe2.heart', idea: 'scribe2.up', writes: 'scribe2.reach', glad: 'scribe2.raise', walks: 'scribe2.walk', gives: 'scribe2.give+scroll' }, over: 9, shadow: 30 },
  dig: { thinks: '!farmer.strike+hoe !beggar.sitsad', tail: 'middle', over: 30 }, doors: { thinks: 'dooropen@80,112*1.1 dooropen@80,112*1.1', tail: 'middle', over: 30 }, slip: { is: 'unforgiving-servant/slip', over: 14, sharp: 1.4 },
  ...each(JARS, (i) => (i ? { like: 'jar-1', over: 7 } : { is: '#jaroil', over: 7 })), ...each(SACKS, (i) => (i ? { like: 'sack-1', over: 7 } : { is: '#sack', over: 7 })), 'owes-1': { is: { walks: 'farmer.walk', stands: 'farmer.stand', glad: 'farmer.raise' }, over: 8, shadow: 30 }, 'owes-2': { is: { walks: 'man6.walk', stands: 'man6.stand', glad: 'man6.raise' }, over: 8, shadow: 30 },
  street: { is: 'resurrection/street', behind: true, over: 0, sharp: 0.55 }, homes: { is: 'resurrection/town', behind: true, sharp: 0.42 }, portal: { is: 'ten-virgins/portal', behind: true, lit: 'inside win-l win-r', over: 2 }, ...each(row('friend', 3), (i) => ({ is: { stands: `${FRIENDS[i]}.stand`, welcomes: `${FRIENDS[i]}.bless`, glad: `${FRIENDS[i]}.raise` }, over: 6, shadow: 28 })), bundle: { is: '#bundle', over: 10 },
};

export const first = {
  room: { z: 0.66 }, desk: { dx: -74, z: 0.3 }, master: { dx: 60, z: 0.28, face: -1 }, man: { dx: -40, z: 0.26 }, dig: { dx: -10, y: -152, z: 0.24, size: 0.1 }, doors: { dx: -10, y: -152, z: 0.24, size: 0.1 }, slip: { dx: -44, y: -96, z: 0.22, size: 1.3, show: 0 }, ...each(JARS, (i) => ({ dx: AT(i)[0], z: AT(i)[1], size: 0.5 })), ...each(SACKS, (i) => ({ dx: AT(i)[0], z: AT(i)[1], size: 0.5 })), 'owes-1': { z: 0.34 }, 'owes-2': { z: 0.34 }, street: { dx: 20, z: 0.8 }, homes: { dx: -60, z: 1.3 }, portal: { dx: 70, z: 0.56 }, 'portal/light': { show: 0 }, ...each(row('friend', 3), (i) => ({ dx: [56, 92, 122][i], z: [0.5, 0.42, 0.34][i], face: -1 })), bundle: { z: 0.2, size: 0.5 }, world: { far: 0, bare: 1 }, sky: { is: 'day' },
};

/** So much is crossed out, and the one who owed it is glad. */
const less = (who, kind, n, at) => [...comes(who, at, 1.1, 118, 'stands', 1), [kind.join(' '), at + 0.5, 0.3, { up: 1 }, 'pop', 0.05], ['man', at + 1.4, 0, { pose: 'writes' }], ['slip', at + 1.4, 0, { up: 1 }], ['slip', at + 1.4, 0.3, { show: 1 }], ...kind.slice(n).flatMap((name, i) => [[name, at + 2 + i * 0.16, 0.14, { y: -16 }, 'out'], [name, at + 2.14 + i * 0.16, 0.24, { y: -44, show: 0 }]]), [who, at + 3, 0, { pose: 'glad' }], ['man', at + 3.2, 0, { pose: 'stands' }], ['slip', at + 3.2, 0.3, { show: 0 }], [who, at + 4, 0, { pose: 'walks', face: 1 }], [kind.slice(0, n).join(' '), at + 4, 1, { x: 90, dx: 250 }], [who, at + 4, 1, { x: 90, dx: 260 }, 'even']];

export const beats = [
  // «What is this I hear about you? Give me an account. You can be my manager no longer.»
  { verse: '42.16.2', lasts: 7.4, cues: [['room', 0, 0.5, { up: 1 }], ['desk', 0.3, 0.3, { up: 1 }], ['man', 0.5, 0.4, { up: 1 }, 'pop'], ...comes('master', 0.9, 1.5, 54, 'stands', 1), ['man', 1.4, 0, { face: 1 }], ['master', 2.6, 0, { pose: 'points' }], ['man', 3.4, 0, { pose: 'sad' }], ['master', 4.6, 0, { pose: 'asks' }], ['master', 5.6, 0, { pose: 'points', face: 1 }], ...leaves('master', 6.2, 1.2, 1)] },
  // «What shall I do? I am not strong enough to dig, and I am ashamed to beg. I know what I will do!»
  { verse: '42.16.3', lasts: 12, cues: [['man', 0.4, 0, { pose: 'thinks' }], ['man', 0.4, 0.7, { dx: -10 }], ...says('dig', 1.2, 4.2, 2, 1.2), ['man', 5.4, 0, { face: -1 }], ['man', 6.2, 0, { face: 1 }], ['man', 7, 0, { pose: 'idea' }], ['man', 7, 0.16, { y: -14 }, 'out'], ['man', 7.16, 0.2, { y: 0 }, 'fall'], ...says('doors', 7.4, 3.8, 2, 0.8), ['man', 8.6, 0, { pose: 'thinks' }]] },
  // «Take your bill, sit down quickly, and write fifty.» … «Take your bill and write eighty.»
  { verse: '42.16.6', lasts: 12.6, cues: [['man', 0, 0.6, { dx: -72, z: 0.24 }], ['man', 0.6, 0, { pose: 'stands', face: 1 }], ...less('owes-1', JARS, 5, 0.8), ...less('owes-2', SACKS, 8, 6.6)] },
  // «The master praised the dishonest manager, because he had acted shrewdly.»
  { verse: '42.16.8', lasts: 6.4, cues: [['owes-1 owes-2', 0, 0, { up: 0 }], [[...JARS, ...SACKS].join(' '), 0, 0, { up: 0 }], ...comes('master', 0.3, 1.4, 34, 'stands', 1), ['man', 1.4, 0, { pose: 'sad' }], ['master', 2.4, 0, { pose: 'asks' }], ['man', 2.8, 0, { pose: 'gives' }], ['master', 4, 0, { pose: 'kind' }], ['man', 4.6, 0, { pose: 'stands' }]] },
  // «… so that when it is gone, they will receive you into the eternal dwellings.»
  { verse: '42.16.9', lasts: 9, cues: [
    ['room desk master', 0, 0.4, { up: 0 }], ['world', 0, 0, { bare: 0 }], ['sky', 0, 1, 'gold'], ['homes street portal', 0.3, 0.5, { up: 1 }], ['man', 0.1, 0, { x: -90, dx: -250, z: 0.24, face: 1, pose: 'walks' }], ['bundle', 0.1, 0, { up: 1 }], ['man', 0.5, 2, { x: 0, dx: -56 }, 'even'], ['man', 2.5, 0, { pose: 'stands' }], ['portal/leaf-l portal/leaf-r', 2.6, 0.5, { wide: 0.16 }], ['portal/arch', 2.6, 0.4, { show: 0 }], ['friend-1 friend-2 friend-3', 2.9, 0.4, { up: 1 }, 'pop', 0.25], ['friend-1 friend-2 friend-3', 3.8, 0, { pose: 'welcomes' }, 'smooth', 0.2], ['man', 5, 0, { pose: 'walks' }], ['man', 5, 1.5, { dx: 16, z: 0.38 }, 'even'], ['man', 6.5, 0, { pose: 'glad' }], ['friend-1 friend-2 friend-3', 6.4, 0, { pose: 'glad' }], ['bundle', 6.4, 0.4, { show: 0 }],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  const it = of('man'); Object.assign(of('bundle'), { x: it.x, dx: it.dx - 24, y: -70, z: it.z - 0.02 });
  if (beat === WRITES && it.pose === 'writes') it.turn = 2 * swing(time, 14);
  if (beat === DOORS && since > 6.5) it.y -= 9 * Math.abs(swing(time, 5.4));
}
