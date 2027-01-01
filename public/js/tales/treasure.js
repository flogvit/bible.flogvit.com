// The treasure, the pearl and the net, Matthew 13,44–48 (docs/claude/vandring.md): three short ones, as they were told.
// The first two are the same story twice. What they sell goes from them one thing at a time, and they are glad.
import { comes, each, goes, leaves, lent, row, sound, swing, toss, VOICE } from '../walk-kit.js';

const [FINDS, SELLS, LOOKS, BUYS, NET, SORTS] = [0, 1, 2, 3, 4, 5];
const [FISH, CATCH, COINS] = [row('fish', 4), row('catch', 6), row('coin', 5)];
const HAS = { 'has-house': [-70, 0.46], 'has-donkey': [-120, 0.2], 'has-bed': [-20, 0.3], 'has-cloak': [30, 0.3], 'has-jar': [-64, 0.14] };
const GIVES = { camel: [-112, 0.4], chest: [-66, 0.12], rings: [-20, 0.1], coat: [98, 0.36] };
const THINGS = Object.keys(HAS), RICHES = Object.keys(GIVES);

export const beside = { story: 'lignelsene-om-skatten-perlen-og-noten', verse: '40.13.44', sky: 'day', land: 'field' };

export const cast = {
  ...lent('prodigal-son', ['ridge', 'groves', 'track'], { behind: true, over: 1, sharp: 0.5 }), soil: { is: 'growing-seed/soil', behind: true, over: 3, sharp: 0.6, travels: 100 }, hole: { over: 4, lit: 'glow' }, box: { over: 5, lit: 'gold' }, rim: { over: 6 }, mound: { over: 7 }, ...VOICE,
  man: { is: { digs: 'farmer.strike+hoe', stands: 'farmer.stand', looks: 'farmer.back', opens: 'farmer.kneelgive', glad: 'farmer.raise', walks: 'farmer.walk', runs: 'farmer.run', gives: 'farmer.give+purse', wonders: 'farmer.heart' }, over: 9, shadow: 30 }, owner: { is: { walks: 'rich.walk', takes: 'rich.reach', stands: 'rich.stand', leaves: 'rich.walk+purse' }, over: 9, shadow: 30 },
  'has-house': { is: 'house@80,110*1.6', over: 4 }, 'has-donkey': { is: '#donkey', over: 6 }, 'has-bed': { is: 'bed@80,110*1.3', over: 5 }, 'has-cloak': { is: '#cloak', over: 5 }, 'has-jar': { is: '#jar', over: 7 }, ...each(COINS, (i) => (i ? { like: 'coin-1', over: 12 } : { is: '#coin', over: 12 })),
  street: { is: 'resurrection/street', behind: true, over: 1, sharp: 0.62 }, homes: { is: 'resurrection/town', behind: true, sharp: 0.42 }, stall: { is: 'table@80,110*1.05', over: 6 }, tray: { over: 7 }, ...each(row('small', 5), (i) => (i ? { like: 'small-1', over: 8 } : { over: 8 })), pearl: { over: 14, lit: true, sharp: 1.3 },
  merchant: { is: { walks: 'merchant.walk', looks: 'merchant.up', stands: 'merchant.stand', amazed: 'merchant.raise', gives: 'merchant.give', holds: 'merchant.hold', heart: 'merchant.heart' }, over: 9, shadow: 30 }, seller: { is: { stands: 'old.stand', shows: 'old.give', takes: 'old.reach', back: 'old.back' }, over: 5, shadow: 30 },
  camel: { is: '#camel', over: 5 }, chest: { is: '#chest', over: 8 }, rings: { is: '#rings', over: 9 }, coat: { is: '#robe', over: 5 },
  ...lent('disciples-called', ['hills', 'shore'], { behind: true, sharp: 0.6, travels: 100 }), sea: { is: 'day-5/sea', behind: true, sharp: 0.6, travels: 100, over: -4 }, net: { over: 9, sharp: 1.1 }, ...each(FISH, () => ({ over: 8 })), ...each(CATCH, (i) => ({ is: `treasure/fish-${[1, 4, 2, 3, 1, 2][i]}`, over: 10 })), pail: { over: 7 }, 'pail-2': { like: 'pail', over: 7 },
  'fisher-1': { is: { pulls: 'fisher.pull', sits: 'fisher.sit', sorts: 'fisher.sitraise' }, over: 8, shadow: 30 }, 'fisher-2': { is: { pulls: 'fisher2.pull', sits: 'fisher2.sit', sorts: 'fisher2.sitraise' }, over: 8, shadow: 30 }, heap: { is: 'netfull@80,110*1.6', over: 6 },
};
for (const [i, name] of CATCH.entries()) cast[name] = { like: FISH[[0, 3, 1, 2, 0, 1][i]], over: 10 };

const SWIMS = [[-96, -170], [62, -230], [-20, -120], [104, -70]];
export const first = {
  ridge: { z: 1.5 }, groves: { z: 1.05 }, track: { z: 0.66 }, soil: { z: 0.16 }, hole: { dx: 46, z: 0.12, show: 0 }, 'hole/glow': { show: 0 }, rim: { dx: 46, z: 0.12, show: 0 }, box: { dx: 46, y: 30, z: 0.12, show: 0 }, mound: { dx: 46, z: 0.11, size: 0.1 }, voice: { z: 0.16 }, man: { dx: -14, z: 0.13, pose: 'digs' }, owner: { dx: 250, x: 90, z: 0.16 },
  ...Object.fromEntries(THINGS.map((name) => [name, { dx: HAS[name][0], z: HAS[name][1], size: name === 'has-donkey' ? 0.9 : name === 'has-cloak' ? 0.62 : name === 'has-jar' ? 0.5 : 1 }])), ...each(COINS, () => ({ z: 0.1, size: 0.34 })), street: { dx: 20, z: 0.62 }, homes: { dx: -60, z: 1.3 }, stall: { dx: 46, z: 0.26 }, tray: { dx: 46, y: -58, z: 0.25, size: 0.8 }, ...each(row('small', 5), (i) => ({ dx: 18 + i * 14, y: -68, z: 0.25 })), pearl: { dx: 40, y: -70, z: 0.24, size: 0.1 }, 'pearl/shine': { show: 0 },
  merchant: { dx: -250, x: -90, z: 0.2 }, seller: { dx: 62, z: 0.36, face: -1 }, ...Object.fromEntries(RICHES.map((name) => [name, { dx: GIVES[name][0], z: GIVES[name][1], size: { camel: 1.05, chest: 0.6, rings: 0.4, coat: 0.62 }[name] }])), hills: { z: 2.2 }, shore: { z: 0.6 }, sea: { y: -420, z: 0.5 }, net: { y: -470, z: 0.3, size: 1.1 }, ...each(FISH, (i) => ({ dx: SWIMS[i][0], y: SWIMS[i][1], z: 0.32, size: 1.1, face: i % 2 ? -1 : 1 })),
  ...each(CATCH, (i) => ({ dx: -8 + i * 6, y: -30, z: 0.2, size: 0.8 })), pail: { dx: -66, z: 0.12 }, 'pail-2': { dx: 62, z: 0.12 }, 'fisher-1': { dx: -112, z: 0.24 }, 'fisher-2': { dx: 112, z: 0.24, face: -1 }, heap: { dx: 0, z: 0.24 }, world: { far: 0 }, sky: { is: 'day' },
};

const FIELD = 'ridge groves track soil', TOWN = 'street homes', OPEN = 'hole rim box';
/** He strikes the ground, and the ground answers. */
const strike = (at) => [['man', at, 0.22, { turn: -8 }, 'out'], ['man', at + 0.22, 0.14, { turn: 9 }, 'fall'], ['man', at + 0.4, 0.3, { turn: 0 }]];
/** Somebody's things go from them, one by one, and a coin comes for each. */
const goesFrom = (names, at, [dx, y]) => names.flatMap((name, i) => [[name, at + i * 0.75, 0.2, { y: -24 }, 'out'], [name, at + 0.2 + i * 0.75, 0.35, { y: -60, show: 0 }], ...toss(COINS[i % 5], at + 0.25 + i * 0.75, [(HAS[name] ?? GIVES[name])[0], -50], [dx, y], 0.55, 40), [COINS[i % 5], at + 0.85 + i * 0.75, 0.1, { show: 0 }]]);

export const beats = [
  // «The kingdom of heaven is like a treasure hidden in a field, which a man found and hid again.»
  { verse: '40.13.44', lasts: 13, cues: [
    [FIELD, 0, 0.5, { up: 1 }, 'smooth', 0.1], ['man', 0.5, 0.4, { up: 1 }, 'pop'], ...strike(1.2), ...strike(2.1), ...strike(3), ...sound(3.3, { dx: 46, y: -20 }), ['world', 3.3, 0, { shake: 4 }], ['world', 3.31, 0.5, { shake: 0 }, 'ring'], [OPEN, 3.9, 0, { up: 1 }], ['hole rim', 3.9, 0.5, { show: 1 }], ['man', 4, 0, { pose: 'opens' }], ['box', 4.2, 1, { show: 1, y: 6 }],
    ['world', 4, 0, { at: 'box', up: 50 }], ['world', 4.4, 1.2, { zoom: 1.5 }], ['box/lid', 5.6, 0.5, { turn: -62 }, 'out'], ['hole/glow', 5.7, 0.7, { show: 1 }], ['man', 6.2, 0, { pose: 'glad' }], ['man', 7.5, 0, { pose: 'looks' }], ['man', 8.3, 0, { pose: 'stands', face: -1 }], ['man', 8.9, 0, { face: 1 }], ['world', 7.5, 1, { zoom: 1 }], ['box/lid', 9.2, 0.3, { turn: 0 }, 'fall'], ['hole/glow', 9.2, 0.3, { show: 0 }], ['man', 9.4, 0, { pose: 'opens' }], ['mound', 9.9, 0, { up: 1 }], ['mound', 9.9, 0.6, { size: 1.15 }, 'pop'], ['hole rim box', 10.4, 0.1, { show: 0 }], ...leaves('man', 11, 1.8, -1, 'runs'),
  ] },
  // «In his joy he goes and sells everything he has, and buys that field.»
  { verse: '40.13.44', lasts: 13, cues: [
    ['soil mound', 0, 0.5, { up: 0 }], [THINGS.join(' '), 0.4, 0.3, { up: 1 }, 'pop', 0.12], ...comes('man', 0.3, 1.1, 66, 'wonders'), ['man', 1.4, 0, { face: -1 }], ...goesFrom(THINGS, 1.9, [64, -80]), ['man', 5.8, 0, { pose: 'gives', face: 1 }], ...comes('owner', 5.2, 1.2, 124, 'takes', 1), ['man', 7.1, 0, { pose: 'glad' }], ...leaves('owner', 7.3, 1.5, 1, 'leaves'),
    ['soil', 8, 0.5, { up: 1 }], ['mound', 8.2, 0.3, { up: 1 }], ...goes('man', 8.4, 0.9, { dx: -14 }, 'digs', 'runs'), ['man', 8.4, 0, { face: -1 }], ['man', 9.3, 0, { face: 1 }], ...strike(9.4), ['mound', 9.9, 0.3, { size: 0.1, show: 0 }], ['hole rim box', 9.8, 0.2, { show: 1 }], ['box', 10, 0.6, { y: -18 }, 'out'], ['box/lid', 10.5, 0.4, { turn: -62 }, 'out'], ['hole/glow', 10.5, 0.6, { show: 1 }], ['man', 10.8, 0, { pose: 'glad' }],
  ] },
  // «Again, the kingdom of heaven is like a merchant looking for fine pearls.»
  { verse: '40.13.45', lasts: 10.4, cues: [
    [`${FIELD} ${OPEN} man`, 0, 0.4, { up: 0 }], ['homes street', 0.2, 0.5, { up: 1 }], ['stall tray small-1 small-2 small-3 small-4 small-5 seller', 0.5, 0.4, { up: 1 }], ...comes('merchant', 0.8, 1.6, -22, 'looks'), ...[0, 2, 4].flatMap((n, i) => [[`small-${n + 1}`, 2.5 + i * 1.3, 0.4, { dx: 0, y: -150 }], [`small-${n + 1}`, 3.3 + i * 1.3, 0.35, { dx: 18 + n * 14, y: -68 }, 'fall'], ['merchant', 3.2 + i * 1.3, 0.14, { turn: -3 }], ['merchant', 3.34 + i * 1.3, 0.2, { turn: 3 }], ['merchant', 3.54 + i * 1.3, 0.2, { turn: 0 }]]),
    ['merchant', 6.4, 0, { pose: 'stands' }], ['seller', 6.6, 0, { pose: 'shows' }], ['pearl', 7, 0, { up: 1 }], ['pearl', 7, 0.6, { size: 0.46, y: -84, dx: 30 }, 'pop'], ['pearl/shine', 7.4, 0.6, { show: 1 }], ['merchant', 7.5, 0, { pose: 'amazed' }], ['world', 6.8, 0, { at: 'pearl', up: 20 }], ['world', 7, 1.2, { zoom: 1.4 }],
  ] },
  // «When he found one of great value, he went and sold everything he had, and bought it.»
  { verse: '40.13.46', lasts: 10.4, cues: [
    ['world', 0, 0.9, { zoom: 1 }], ['stall tray small-1 small-2 small-3 small-4 small-5', 0.2, 0.4, { up: 0 }], ['seller', 0.6, 0, { pose: 'takes' }], ['seller', 0.4, 0.6, { dx: 70, z: 0.26 }], [RICHES.join(' '), 0.6, 0.3, { up: 1 }, 'pop', 0.15], ['merchant', 1.4, 0, { pose: 'gives' }], ...goesFrom(RICHES, 2, [66, -80]), ['merchant', 5.3, 0, { pose: 'holds' }], ['pearl', 5.4, 0.8, { dx: -22, y: -76, size: 0.5 }], ['merchant', 7, 0, { pose: 'heart' }], ['seller', 6, 0, { pose: 'back' }], ['world', 6.4, 0, { at: 'merchant', up: 90 }], ['world', 6.6, 2.2, { zoom: 1.5 }], ['pearl', 7, 0.4, { size: 0.6 }, 'pop'],
  ] },
  // «Again, it is like a net that was let down into the lake and caught fish of every kind.»
  { verse: '40.13.47', lasts: 8.6, cues: [
    ['homes street merchant seller pearl', 0, 0.4, { up: 0 }], ['world', 0, 0.4, { zoom: 1, bare: 1 }], ['sea', 0, 0.5, { up: 1 }], [FISH.join(' '), 0.4, 0.4, { up: 1 }, 'pop', 0.15], ['net', 1.4, 0, { up: 1 }], ['net', 1.4, 2.4, { y: -84 }, 'smooth'], ['net', 4, 0.5, { size: 0.94 }], ...FISH.map((name, i) => [name, 3.4, 1, { dx: [-34, 30, -6, 44][i], y: [-82, -84, -68, -64][i] }, 'smooth']), [['net', ...FISH].join(' '), 5.6, 2.4, { dx: 20, y: -520 }, 'smooth'],
  ] },
  // «When it was full, they pulled it up on the shore, sat down and gathered the good in vessels, but threw the bad away.»
  { verse: '40.13.48', lasts: 13, cues: [
    ['sea', 0, 0.5, { up: 0 }], [['net', ...FISH].join(' '), 0, 0, { up: 0 }], ['world', 0, 0, { bare: 0 }], ['hills shore', 0, 0.5, { up: 1 }], ['fisher-1 fisher-2 heap', 0.5, 0.4, { up: 1 }], ['fisher-1 fisher-2', 0.5, 0, { pose: 'pulls' }], ['heap', 0.9, 1, { y: -6 }], ['heap', 1.9, 0.3, { y: 0 }, 'fall'], ['fisher-1 fisher-2', 2.4, 0, { pose: 'sits' }], ['pail pail-2', 2.6, 0.4, { up: 1 }, 'pop', 0.2],
    ...CATCH.flatMap((name, i) => { const good = i !== 1 && i !== 4; const who = i % 2 ? 'fisher-2' : 'fisher-1'; return [[who, 3.6 + i * 1.3, 0, { pose: 'sorts' }], [who, 4.5 + i * 1.3, 0, { pose: 'sits' }], ...toss(name, 3.7 + i * 1.3, [i % 2 ? 24 : -24, -44], good ? [i % 2 ? 62 : -66, -40] : [i % 2 ? 260 : -260, -20], good ? 0.7 : 0.9, good ? 60 : 90), ...(good ? [[name, 4.45 + i * 1.3, 0.2, { y: -24, show: 0 }]] : [[name, 3.7 + i * 1.3, 0.9, { turn: i % 2 ? 420 : -420 }, 'even']])]; }), ['sky', 6, 5, 'gold'],
  ] },
];

// ── What goes on all the time ──

export function moves({ time, beat, since, of }) {
  if (beat === FINDS || beat === SELLS) of('hole/glow').size = 1 + 0.03 * swing(time, 4);
  of('pearl/shine').turn = time * 14;
  if (beat === BUYS && since > 6.4) Object.assign(of('pearl'), { y: of('pearl').y + 1.5 * swing(time, 2) });
  if (beat === LOOKS && since > 7) of('pearl').y += 2 * swing(time, 2);
  if (beat === NET) FISH.forEach((name, i) => { const it = of(name); if (since < 3.4) { it.dx += 16 * swing(time, 0.9, i * 2); it.y += 6 * swing(time, 1.7, i); } of(`${name}/tail`).turn = 16 * swing(time, since > 3.4 ? 16 : 7, i); });
  if (beat === SORTS) of('heap').y += since < 2 ? 2 * swing(time, 9) : 0;
}
