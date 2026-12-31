// The first journey, Acts 13 and 14, as it is told at its stop on the walk (docs/claude/vandring.md).
// What goes through it is a line on a map. They are driven out of one town after another, and in each of them there is a light left.
import { thump } from '../walk-kit.js';

const [SENT, PAPHOS, LYSTRA, UP, HOME] = [0, 1, 2, 3, 4];
const MAP = 'chart route towns lights';
const TOWNS = [1, 2, 3, 4, 5, 6, 7, 8];
/** The leaders in Antioch, who lay their hands on them. */
const LEADERS = { simeon: ['man5', -132, 0.44], lucius: ['old3', 128, 0.44], manaen: ['rich', 0, 0.58] };
/** The people of Lystra. */
const CROWD = { 'folk-1': ['greek', 74, 0.5], 'folk-2': ['greekwoman', 112, 0.38], 'folk-3': ['man8', 144, 0.52], 'folk-4': ['woman4', -148, 0.5] };
const FOLK = Object.keys(CROWD);
/** Those who stand round him outside the gate. */
const RING = { timothy: ['timoteus', 66, 0.3], eunice: ['woman2', 104, 0.4], lois: ['oldwoman', -118, 0.36] };
const NEAR = Object.keys(RING);

export const cast = {
  chart: { over: 0, sharp: 1.2 }, route: { over: 2, sharp: 1.2 }, towns: { over: 3, sharp: 1.2 }, lights: { over: 4, lit: true, sharp: 1.2 }, ship: { is: 'paul-shipwreck/ship', behind: true, over: 3 }, square: { is: 'pentecost/square', behind: true, over: 0, sharp: 0.7 }, wall: { is: 'samaritan-woman/gate', behind: true, over: 0 },
  paul: { is: { kneels: 'paulus.kneel', walks: 'paulus.walk', stands: 'paulus.stand', points: 'paulus.point', calls: 'paulus.raise', begs: 'paulus.preach', lies: 'paulus.sleep', sits: 'paulus.sit' }, over: 6, sharp: 1.2, shadow: 28 }, barnabas: { is: { kneels: 'barnabas.kneel', walks: 'barnabas.walk', stands: 'barnabas.stand', begs: 'barnabas.preach', weeps: 'barnabas.kneelsad', glad: 'barnabas.raise' }, over: 5, sharp: 1.2, shadow: 28 }, ...Object.fromEntries(Object.keys(LEADERS).map((name) => [name, { is: { blesses: `${LEADERS[name][0]}.bless`, stands: `${LEADERS[name][0]}.stand` }, over: 4, shadow: 26 }])),
  governor: { is: { sits: 'sergius-paulus.chair', listens: 'sergius-paulus.sittalk', stands: 'sergius-paulus.heart' }, over: 4, shadow: 30 }, wizard: { is: { waves: 'barjesus.raise', stops: 'barjesus.guard', turns: 'barjesus.reach', walks: 'barjesus.walk' }, over: 7, shadow: 28 }, hall: { is: 'zacchaeus/house', behind: true, over: 0 }, gloom: { over: 9 }, page: { is: { walks: 'child2.childrun', gives: 'child2.childup' }, over: 8, shadow: 20 },
  lame: { is: { sits: 'beggar.sit', stands: 'beggar.stand', glad: 'beggar.raise', weeps: 'beggar.kneelsad' }, over: 6, shadow: 26 }, ...Object.fromEntries(FOLK.map((name) => { const [look] = CROWD[name]; return [name, { is: { stands: `${look}.stand`, cheers: `${look}.raise`, bows: `${look}.bow` }, over: 4, shadow: 26 }]; })), priest: { is: 'greek3.walk', limbs: false, over: 5, shadow: 28 }, ox: { is: 'a-ox', over: 5, shadow: 60 }, 'garland-1': { over: 7, sharp: 1.2 }, rip: { over: 9, sharp: 1.2 }, soil: { behind: true, over: 0 }, 'stone-1': { over: 7 }, 'stone-2': { like: 'stone-1', over: 7 }, 'stone-3': { like: 'stone-1', over: 7 },
  ...Object.fromEntries(NEAR.map((name) => { const [look] = RING[name]; return [name, { is: { weeps: `${look}.kneelsad`, stands: `${look}.stand`, glad: `${look}.raise` }, over: 5, shadow: 24 }]; })),
};

export const first = {
  chart: { dx: 0, y: 0, z: 0.4, size: 0.96, show: 0 }, route: { dx: 0, y: 0, z: 0.4, size: 0.96, show: 0 }, towns: { dx: 0, y: 0, z: 0.4, size: 0.96, show: 0 }, lights: { dx: 0, y: 0, z: 0.4, size: 0.96, show: 0 }, ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [`route/r${n}`, { show: 0 }])), ...Object.fromEntries(TOWNS.map((n) => [`lights/t${n}`, { show: 0 }])), ship: { dx: -300, y: 6, z: 0.8, size: 0.8 }, square: { z: 0.72 }, wall: { dx: 0, z: 0.78 }, soil: { z: 0.8 },
  paul: { dx: 34, z: 0.36, face: -1, pose: 'kneels' }, barnabas: { dx: -38, z: 0.36, pose: 'kneels' }, ...Object.fromEntries(Object.keys(LEADERS).map((name) => [name, { dx: LEADERS[name][1], z: LEADERS[name][2], face: LEADERS[name][1] > 0 ? -1 : 1, pose: 'stands' }])),
  hall: { z: 0.72 }, governor: { dx: 104, z: 0.46, face: -1, pose: 'sits' }, wizard: { dx: 36, z: 0.34, face: -1, pose: 'stops' }, gloom: { dx: 36, y: -300, z: 0.32, size: 0.6, show: 0 }, page: { dx: 250, z: 0.28, face: -1 }, lame: { dx: -96, z: 0.3, pose: 'sits' }, ...Object.fromEntries(FOLK.map((name) => [name, { dx: CROWD[name][1], z: CROWD[name][2], face: CROWD[name][1] > 0 ? -1 : 1 }])), priest: { dx: 330, z: 0.3, face: -1 }, ox: { dx: 430, z: 0.26, face: -1, size: 1.1 }, 'garland-1': { dx: 372, y: -92, z: 0.25, size: 1.1 }, rip: { dx: 0, y: -8, z: 0.33, size: 0.8, show: 0 },
  'stone-1': { dx: -62, y: 6, z: 0.24, size: 0.8 }, 'stone-2': { dx: 48, y: 10, z: 0.2, size: 0.6 }, 'stone-3': { dx: -20, y: 14, z: 0.16, size: 0.5 }, ...Object.fromEntries(NEAR.map((name) => [name, { dx: RING[name][1], z: RING[name][2], face: RING[name][1] > 0 ? -1 : 1, pose: 'weeps' }])), world: { far: 0 }, sky: { is: 'day' },
};

/** The map comes up, and the line goes from town to town. */
const travels = (at, over, legs) => [[MAP, at, 0, { up: 1 }], [MAP, at, 0.4, { show: 1 }], ...legs.flatMap((leg, i) => { const from = at + 0.5 + (i * (over - 0.9)) / legs.length; return [[`route/r${leg}`, from, 0.3, { show: 1 }], [`lights/t${leg + 1}`, from + 0.25, 0.3, { show: 1 }]]; }), [MAP, at + over, 0.4, { show: 0 }]];

export const beats = [
  // They laid their hands on Barnabas and Saul and sent them off. They went down to the harbour, and sailed from there to Cyprus.
  { verse: '44.13.3-4', lasts: 12, cues: [
    ['sky', 0, 0.8, 'morning'], ['square', 0, 0.4, { up: 1 }], [`paul barnabas ${Object.keys(LEADERS).join(' ')}`, 0.2, 0.4, { up: 1 }, 'smooth', 0.05], [Object.keys(LEADERS).join(' '), 1.8, 0, { pose: 'blesses' }, 'smooth', 0.4], ['simeon', 1.8, 0.6, { dx: -84 }], ['lucius', 2.2, 0.6, { dx: 82 }], [`square paul barnabas ${Object.keys(LEADERS).join(' ')}`, 5.6, 0.4, { up: 0 }], ['air', 5.6, 0.6, { birds: 0.7 }], ['sky', 5.6, 1, 'day'], ['ship', 5.6, 0, { up: 1 }], ['ship', 5.6, 6.4, { dx: 280 }, 'even'],
  ] },
  // Elymas the magician worked against them. Then a mist and darkness fell on him, and he went about looking for someone to lead him by the hand.
  { verse: '44.13.8-12', lasts: 17, cues: [
    ['ship', 0, 0, { up: 0 }], ['air', 0, 0.4, { birds: 0 }], ...travels(0, 2.8, [1, 2]), ['lights/t1', 0.4, 0.3, { show: 1 }], ['hall', 2.8, 0.4, { up: 1 }], ['paul', 2.8, 0, { dx: -74, z: 0.32, face: 1, pose: 'stands' }], ['barnabas', 2.8, 0, { dx: -124, z: 0.42, face: 1, pose: 'stands' }], ['paul barnabas governor wizard', 2.9, 0.4, { up: 1 }], ['paul', 3.8, 0, { pose: 'points' }], ['governor', 4.6, 0, { pose: 'listens' }], ['wizard', 5.4, 0, { pose: 'waves', face: 1 }], ['wizard', 5.4, 0.5, { dx: 62, z: 0.44 }], ['governor', 6, 0, { pose: 'sits' }], ['wizard', 7, 0, { pose: 'stops', face: -1 }], ['paul', 7.8, 0, { pose: 'calls' }], ['gloom', 8.2, 0, { up: 1, dx: 62, z: 0.42 }], ['gloom', 8.2, 1, { y: 0, show: 1, size: 1 }], ['wizard', 9.4, 0, { pose: 'turns', face: 1 }], ['wizard', 9.8, 0.9, { dx: 24, z: 0.32 }], ['gloom', 9.8, 0.9, { dx: 24, z: 0.3 }], ['wizard', 10.8, 0, { face: -1 }], ['wizard', 11, 0.9, { dx: -6 }], ['gloom', 11, 0.9, { dx: -6 }],
    ['page', 11.4, 0, { up: 1 }], ['page', 11.4, 1.2, { dx: 40 }, 'even'], ['page', 12.6, 0, { pose: 'gives' }], ['wizard', 13, 0, { pose: 'walks', face: 1 }], ['page', 13.2, 0, { face: 1, pose: 'walks' }], ['wizard gloom', 13.4, 2.6, { dx: 250 }, 'even'], ['page', 13.4, 2.6, { dx: 300 }, 'even'], ['wizard page gloom', 15.6, 0.5, { show: 0 }], ['governor', 12.4, 0, { pose: 'stands' }], ['paul', 11, 0, { pose: 'stands' }],
  ] },
  // «Stand up on your feet!» And he sprang up. «The gods have come down to us!» The priest brought oxen and garlands. «Why are you doing this? We are human beings, the same as you!»
  { verse: '44.14.10-15', lasts: 18.6, cues: [
    ['hall governor wizard page gloom paul barnabas', 0, 0.3, { up: 0 }], ...travels(0, 3.4, [3, 4, 5, 6]), ['square', 3.4, 0.4, { up: 1 }], ['paul', 3.4, 0, { dx: 8, z: 0.36, face: -1, pose: 'stands' }], ['barnabas', 3.4, 0, { dx: -34, z: 0.46, face: 1, pose: 'stands' }], [`paul barnabas lame ${FOLK.join(' ')}`, 3.5, 0.4, { up: 1 }, 'smooth', 0.04], ['paul', 4.8, 0, { pose: 'calls' }], ['lame', 5.6, 0, { pose: 'stands' }], ['lame', 6, 0, { pose: 'glad', jumps: 6 }], [FOLK.join(' '), 6.8, 0, { pose: 'cheers' }, 'smooth', 0.12], ['paul', 7, 0, { pose: 'stands', face: 1 }], ['priest ox garland-1', 8, 0, { up: 1 }], ['priest', 8, 2.2, { dx: 66 }, 'even'], ['ox', 8, 2.2, { dx: 158 }, 'even'], ['garland-1', 8, 2.2, { dx: 100 }, 'even'], [FOLK.join(' '), 10, 0, { pose: 'bows' }, 'smooth', 0.16], ['lame', 10.4, 0, { jumps: 0, pose: 'stands' }],
    ['paul barnabas', 12, 0, { pose: 'begs' }, 'smooth', 0.2], ['rip', 12.1, 0, { up: 1, show: 1, dx: 8 }], ['rip/left', 12.2, 0.5, { x: -34, y: 30, turn: -30 }], ['rip/right', 12.2, 0.5, { x: 34, y: 30, turn: 30 }], ['rip', 13, 0.7, { show: 0 }], ...thump(12.3, 2), [FOLK.join(' '), 14, 0, { pose: 'stands' }, 'smooth', 0.2], ['priest ox', 15, 0, { face: 1 }], ['priest', 15.2, 3, { dx: 330 }, 'even'], ['ox', 15.2, 3, { dx: 420 }, 'even'], ['garland-1', 15, 0, { dx: 212 }], ['garland-1', 15.2, 3, { dx: 474 }, 'even'], ['paul barnabas', 16.4, 0, { pose: 'stands' }],
  ] },
  // They stoned Paul and dragged him out of the city, thinking he was dead. But when the disciples gathered round him, he got up and went into the city.
  { verse: '44.14.19-20', lasts: 12.6, cues: [
    [`square lame priest ox garland-1 rip ${FOLK.join(' ')}`, 0, 0.3, { up: 0 }], ['sky', 0, 1, 'dusk'], ['wall soil', 0, 0.4, { up: 1 }], ['paul', 0, 0, { dx: 0, z: 0.26, face: 1, pose: 'lies', y: 4 }], ['barnabas', 0, 0, { dx: -72, z: 0.32, face: 1, pose: 'weeps' }], ['lame', 0, 0, { dx: 134, z: 0.3, face: -1, pose: 'weeps' }], ['lame stone-1 stone-2 stone-3', 0.3, 0.3, { up: 1 }], [NEAR.join(' '), 0.6, 0.4, { up: 1 }, 'smooth', 0.2], ['paul', 4, 0.2, { turn: -4 }], ['paul', 4.2, 0.3, { turn: 0 }], ['paul', 5.4, 0, { pose: 'sits', y: 0 }], [`barnabas lame ${NEAR.join(' ')}`, 5.8, 0, { pose: 'stands' }, 'smooth', 0.1], ['paul', 7, 0, { pose: 'stands' }], [`barnabas lame ${NEAR.join(' ')}`, 7.4, 0, { pose: 'glad' }, 'smooth', 0.1], ['paul', 8.8, 0, { pose: 'walks', face: 1 }], ['paul', 8.8, 2.6, { dx: 6, z: 0.77 }, 'even'], ['paul', 11.4, 0.5, { show: 0 }], [`barnabas lame ${NEAR.join(' ')}`, 10, 0, { pose: 'stands' }, 'smooth', 0.1],
  ] },
  // Then they went back through the same towns and strengthened the disciples. And at home they told how God had opened a door of faith to the nations.
  { verse: '44.14.21-27', lasts: 13, cues: [
    [`wall soil paul barnabas lame stone-1 stone-2 stone-3 ${NEAR.join(' ')}`, 0, 0.3, { up: 0 }], ['sky', 0, 1, 'gold'], [MAP, 0.2, 0, { up: 1 }], [MAP, 0.2, 0.5, { show: 1 }], ['route/r7', 1, 0.3, { show: 1 }], ['lights/t8', 1.3, 0.3, { show: 1 }], ...[8, 7, 6, 5, 4, 1].flatMap((n, i) => [[`lights/t${n}`, 2.6 + i * 1, 0.4, { size: 1.9 }, 'pop'], [`lights/t${n}`, 3.1 + i * 1, 0.6, { size: 1.3 }]]), ['lights/t2 lights/t3', 9, 0.6, { size: 1.3 }], ['world', 0, 0, { at: 'chart', up: 160 }], ['world', 8, 4, { zoom: 1.1 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, of }) {
  if (beat === SENT) { of('ship').y += 4 * swing(time, 1.3); of('ship').turn += 1.4 * swing(time, 1.1); }
  if (beat === PAPHOS) of('gloom').turn += 5 * swing(time, 1.6);
  if (beat === HOME) for (const n of TOWNS) of(`lights/t${n}`).size *= 1 + 0.07 * swing(time, 2.2, n);
  if (beat === LYSTRA) of('garland-1').y += 2 * Math.abs(swing(time, 4));
  if (beat === UP) of('barnabas').turn += 0.6 * swing(time, 1.4);
}
