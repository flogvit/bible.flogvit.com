// The darkness over Egypt, Exodus 10,21–23, as it is told at its stop on the walk (docs/claude/vandring.md).
// The lights of a city go out, the farthest first and the temple last. Then there is nothing to see. And
// where Israel lives there is a lamp in every house.

const [EGYPT, GOSHEN] = [0, 1];

export const cast = {
  thebes: { behind: true, lit: 'w1 w2 w3 w4 w5 w6', over: 0, sharp: 0.8 }, dark: { is: 'day-1/dark', over: 20, lit: true, sharp: 0.2, travels: 120 }, moses: { is: { stands: 'moses.staff+staff', lifts: 'moses.up+staff' }, over: 21, shadow: 30 },
  'egyptian-1': { is: { stands: 'egyptian.stand', gropes: 'egyptian.reach', sits: 'egyptian.sitsad' }, over: 5, shadow: 30 }, 'egyptian-2': { is: { stands: 'egyptwoman.stand', gropes: 'egyptwoman.reach', sits: 'egyptwoman.sitsad' }, over: 5, shadow: 30 },
  goshen: { behind: true, lit: 'walls lights', over: 60, sharp: 0.9 }, halo: { over: 56, lit: true, sharp: 0.3 }, 'home-1': { is: 'woman2.sit+bread', limbs: false, lit: true, over: 90, shadow: 34 }, 'home-2': { is: 'man3.sit+cup', limbs: false, lit: true, over: 90, shadow: 34 }, 'kid-1': { is: 'child.childup', limbs: false, lit: true, over: 91, shadow: 22 }, 'kid-2': { is: 'girl2.dance', limbs: false, lit: true, over: 91, shadow: 22 },
};

export const first = {
  thebes: { z: 0.96 }, dark: { z: 0.1, y: 200, show: 0 }, moses: { dx: -104, z: 0.2, pose: 'stands' }, 'egyptian-1': { dx: 20, z: 0.24, face: -1, pose: 'stands' }, 'egyptian-2': { dx: 104, z: 0.34, face: -1, pose: 'stands' },
  goshen: { z: 0.4, size: 0.86, show: 0 }, 'goshen/lights': { show: 0 }, halo: { z: 0.42, size: 0.5, show: 0 }, 'home-1': { dx: -64, z: 0.28, show: 0 }, 'home-2': { dx: 66, z: 0.28, face: -1, show: 0 }, 'kid-1': { dx: -10, z: 0.24, show: 0 }, 'kid-2': { dx: 28, z: 0.26, face: -1, show: 0 }, world: { far: 0 }, sky: { is: 'day' },
};

export const beats = [
  // Moses stretched out his hand towards heaven, and there was thick darkness in all the land of Egypt.
  { verse: '2.10.22', lasts: 9.4, cues: [
    ['thebes', 0, 0.4, { up: 1 }], ['moses', 0.2, 0.4, { up: 1 }, 'pop'], ['egyptian-1 egyptian-2', 0.3, 0.4, { up: 1 }, 'pop', 0.1], ['moses', 1.4, 0, { pose: 'lifts' }], ['sky', 1.8, 1.6, 'void'], ['world', 1.8, 2, { night: 0.55 }], ...[6, 5, 4, 3, 2].map((n, i) => [`thebes/w${n}`, 2.8 + i * 0.55, 0.3, { show: 0 }]), ['egyptian-1 egyptian-2', 3.4, 0, { pose: 'gropes' }], ['egyptian-1', 3.6, 1.6, { dx: 50 }], ['egyptian-2', 4, 1.4, { dx: 70 }],
    ['thebes/w1', 6, 0.5, { show: 0 }], ['dark', 5.6, 0, { up: 1 }], ['dark', 5.6, 2, { show: 1 }], ['egyptian-1 egyptian-2', 6.2, 0, { pose: 'sits' }], ['moses', 6.4, 1, { show: 0 }],
  ] },
  // They did not see one another for three days. But all the children of Israel had light where they lived.
  { verse: '2.10.23', lasts: 7.6, cues: [
    ['thebes egyptian-1 egyptian-2 moses', 0.4, 0, { up: 0 }], ['goshen halo home-1 home-2 kid-1 kid-2', 1, 0, { up: 1 }], ['goshen/lights', 1, 0.5, { show: 1 }], ['goshen', 1, 1.4, { show: 1 }], ['halo', 1.2, 2, { show: 1, size: 1 }, 'out'], ['home-1 home-2 kid-1 kid-2', 2, 0.8, { show: 1 }, 'smooth', 0.2], ['kid-1', 3, 0, { jumps: 3 }], ['kid-2', 3, 0, { sways: 6 }],
  ] },
];

// ── What goes on all the time ──

const swing = (time, speed, from = 0) => Math.sin(time * speed + from);

export function moves({ time, beat, since, of }) {
  if (beat === EGYPT) for (let n = 1; n < 7; n++) of(`thebes/w${n}`).show *= 0.9 + 0.1 * swing(time, 7, n);
  if (beat === GOSHEN) { of('halo').size *= 1 + 0.03 * swing(time, 2.2); of('goshen/lights').show *= 0.94 + 0.06 * swing(time, 3.1); }
}
