// The rooms the reader walks into (docs/claude/go-inside.md): what stands where, and how it
// is seen from where the reader stands.
//
// Everything is in cubits, as the text gives it: x to the right, y up from the ground, z the way
// in. No document and no canvas here: the page draws with this while the reader walks,
// scripts/inside-drawings.ts makes the still pictures with it, and the tests measure it.

/** One cubit in metres. The tunnel of Siloam is 1200 cubits by its own inscription, and measures 533 metres. */
export const CUBIT = 0.445;
/** A man of 1.70 metres. */
export const MAN = 3.8;
/** What is nearer than this is behind the reader. */
const NEAR = 0.4;

/** '#a67' or '#aa6677' as three numbers. */
export const rgb = (hex) => {
  const long = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join('') : hex.slice(1);
  return [0, 2, 4].map((i) => parseInt(long.slice(i, i + 2), 16));
};
export const mix = (a, b, part) => a.map((v, i) => v + (b[i] - v) * part);
export const css = (c) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (t) => { const c = clamp(t); return c * c * (3 - 2 * c); };

/* ── What a room is made of ── */

/** A flat with any number of corners. `grade` shades it from its far end to its near one. */
export const face = (p, fill, more = {}) => ({ p, c: rgb(fill), key: Math.max(...p.map((q) => q[2])), ...more });
/** On the ground, or over the head. */
export const level = (x0, x1, z0, z1, fill, y = 0, more = {}) => face([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], fill, { grade: true, ...more });
/** Along the way in, on the left or on the right. */
export const side = (x, z0, z1, y0, y1, fill, more = {}) => face([[x, y1, z1], [x, y0, z1], [x, y0, z0], [x, y1, z0]], fill, more);
/** Straight ahead. */
export const front = (x0, x1, y0, y1, z, fill, more = {}) => face([[x0, y1, z], [x1, y1, z], [x1, y0, z], [x0, y0, z]], fill, more);

/** Every `step` from `from` to `to`, with its number. */
export const every = (from, to, step, make) => {
  const all = [];
  for (let at = from, i = 0; step > 0 ? at < to - 1e-6 : at > to + 1e-6; at += step, i++) all.push(make(at, i));
  return all.flat();
};

/**
 * A chest, a table or an altar: its front, its top and the side that is seen. It stands with its front at `z`.
 * `art` is a drawing that fills the front.
 */
export function box({ x = 0, y = 0, z, w, d, h, fill, top = fill, sides = fill, art = null }) {
  const [x0, x1, y1] = [x - w / 2, x + w / 2, y + h];
  return {
    key: z,
    group: ({ x: eye, y: eyes }) => [
      ...(eyes > y1 ? [face([[x0, y1, z + d], [x1, y1, z + d], [x1, y1, z], [x0, y1, z]], top)] : []),
      ...(eye > x1 ? [side(x1, z, z + d, y, y1, sides)] : eye < x0 ? [side(x0, z, z + d, y, y1, sides)] : []),
      front(x0, x1, y, y1, z, fill),
      ...(art ? [{ key: z, art, at: [x, y, z], w, h }] : []),
    ],
  };
}

/** A drawing that stands facing the reader: `h` or `w` is how large it is, in cubits, and `part` how much of it is seen from the top. */
export const card = (art, x, z, size, more = {}) => ({ key: z, art, at: [x, more.y ?? 0, z], ...(typeof size === 'number' ? { h: size } : size), ...more });

/**
 * A hanging of cloth straight ahead, in folds. It is drawn aside to both ends as the reader comes near.
 * `colors` go from fold to fold, each with a lighter and a darker side.
 */
export function drape({ x0, x1, y0, y1, z, colors, fold = 0.5, hem = null, motif = null, closed = 0.16, from = 7, to = 2.6, key = z }) {
  const middle = (x0 + x1) / 2;
  const count = Math.max(4, Math.round((middle - x0) / fold));
  const pale = colors.map((c) => rgb(c));
  return {
    key,
    group: ({ z: eye }) => {
      const open = smooth((from - (z - eye)) / (from - to));
      const wide = (middle - x0) * (1 - open * (1 - closed));
      const out = [];
      for (const way of [-1, 1]) {
        const end = way < 0 ? x0 : x1;
        for (let i = 0; i < count; i++) {
          const [a, b] = [end - (way * wide * i) / count, end - (way * wide * (i + 1)) / count];
          const color = pale[i % pale.length];
          const half = (a + b) / 2;
          out.push(
            { p: [[a, y1, z], [half, y1, z], [half, y0, z], [a, y0, z]], c: color, key: z },
            { p: [[half, y1, z], [b, y1, z], [b, y0, z], [half, y0, z]], c: mix(color, [20, 10, 30], 0.2), key: z },
          );
        }
        if (hem) {
          const [a, b] = [end, end - way * wide];
          for (const [y, h] of [[y0 + 0.25, 0.22], [y1 - 0.45, 0.22]]) out.push(front(Math.min(a, b), Math.max(a, b), y, y + h, z, hem));
        }
        // What is woven into it folds together with it.
        if (motif) for (const y of motif.ys) out.push({ key: z, art: motif.art, at: [end - (way * wide) / 2, y, z], w: motif.w * (wide / (middle - x0)), h: motif.h ?? motif.w * 0.52 });
      }
      return out;
    },
  };
}

/** Light round a flame, or above the cover of the ark: rings in each other. */
export const glow = (x, y, z, r, fill = '#ffe2a0', strong = 0.16, rings = 4, live = null) => ({ key: z, glow: [x, y, z], r, c: rgb(fill), a: strong, rings, live });

/* ── How it is seen ── */

/**
 * Where the reader stands and how large the picture is. `at` is [x, y, z] with the eyes at y, and `look`
 * how far to the side the middle of the picture is moved, in cubits at ten cubits away. `level` is how far down
 * the eyes are in the picture. `floor` is how far
 * down the picture goes before the words begin, and `wide` how much of the width it has.
 */
export function view({ at, look = 0, level = 0.45, W, H, floor = H, wide = W, middle = W / 2 }) {
  // A tall picture is as wide as the screen. A wide one shows more to the sides, and not a larger room.
  const f = Math.min(wide * 1.02, floor * 0.87);
  return { x: at[0], y: at[1], z: at[2], f, W, H, floor, middle: middle - (look * f) / 10, level: floor * level };
}

/** What the ground outside is, from the horizon to the reader: a stop can have another. */
export const groundAt = ({ place, stops }, i, next, t) => [0, 1].map((n) => mix(...[i, next].map((k) => rgb((stops[k].ground ?? place.ground)[n])), t));

/** The way from stop to stop: where the reader is, and where the eyes are turned. `way` bends round what stands in it. */
export function along(stops, camera) {
  const i = clamp(Math.floor(camera), 0, stops.length - 1);
  const [a, b] = [stops[i], stops[Math.min(i + 1, stops.length - 1)]];
  const t = clamp(camera - i);
  const p = [a.at, ...(a.way ?? []), b.at];
  const long = p.slice(1).map((q, k) => Math.hypot(q[0] - p[k][0], q[1] - p[k][1], q[2] - p[k][2]));
  let left = t * long.reduce((sum, l) => sum + l, 0);
  let k = 0;
  while (k < long.length - 1 && left > long[k]) left -= long[k++];
  const u = long[k] ? clamp(left / long[k]) : 0;
  const [p0, p1, p2, p3] = [p[Math.max(k - 1, 0)], p[k], p[k + 1], p[Math.min(k + 2, p.length - 1)]];
  const at = p1.map((_, n) => {
    const [m1, m2] = [(p2[n] - p0[n]) / 2, (p3[n] - p1[n]) / 2];
    // A corner is rounded, and nobody is led past the next point and back.
    const v = p1[n] * (1 + 2 * u) * (1 - u) ** 2 + m1 * u * (1 - u) ** 2 + p2[n] * u * u * (3 - 2 * u) + m2 * u * u * (u - 1);
    return n === 2 ? clamp(v, Math.min(p1[2], p2[2]), Math.max(p1[2], p2[2])) : v;
  });
  const level = (a.level ?? 0.45) + ((b.level ?? 0.45) - (a.level ?? 0.45)) * smooth(t);
  return { at, level, look: (a.look ?? 0) * (1 - smooth(t / 0.4)) + (b.look ?? 0) * smooth((t - 0.6) / 0.4), t };
}

const spot = (v, [x, y, z]) => {
  const k = v.f / (z - v.z);
  return [v.middle + (x - v.x) * k, v.level - (y - v.y) * k];
};

/** What is in front of the reader of a flat: the corners behind are cut away. */
function ahead(p, eye) {
  const near = eye + NEAR;
  if (p.every((q) => q[2] >= near)) return p;
  const out = [];
  p.forEach((b, i) => {
    const a = p[(i + p.length - 1) % p.length];
    if ((a[2] >= near) !== (b[2] >= near)) {
      const t = (near - a[2]) / (b[2] - a[2]);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, near]);
    }
    if (b[2] >= near) out.push(b);
  });
  return out;
}

const DARK = [14, 20, 48];
/**
 * Everything in a place as it is seen from a view, from the back to the front:
 * `{ q, c }` is a flat with its corners and its colour, and `{ q, line, from, to }` one that is shaded from its
 * far end to its near one. `{ art, x, y, w, h, tints }` is a drawing, and `{ glow: [x, y, r], c, a }` a light.
 * `boxes` has the box of each drawing: x, y, width and height. `sky` is the light outside, as in walk-world.js.
 *
 * The rooms of a place are a list, the nearest first. Where it depends on where the reader is, as on the decks of
 * the ark, they are a function of the view.
 */
export function seen({ rooms: all }, v, boxes, { sky, time = 0 } = {}) {
  const rooms = typeof all === 'function' ? all(v) : all;
  const out = [];
  const size = Math.max(v.W, v.H) * 4;
  const light = smooth(((sky?.light ?? 1) - 0.45) / 0.4);
  for (const room of [...rooms].reverse()) {
    if (room.to !== undefined && room.to <= v.z + NEAR) continue;
    // A room is behind its door: nobody sees it before the door is open.
    if (room.door !== undefined && room.door - v.z > (room.shut ?? 7)) continue;
    const { from = 0, to = 60, most = 0, fill } = room.air ?? {};
    const air = fill ? rgb(fill) : sky ? mix(sky.sky[2], [255, 255, 255], 0.1) : null;
    const dusk = room.open && sky ? clamp((1 - sky.light) * 0.95, 0, 0.72) : 0;
    /** What the air, and the night, do to a colour so far away. */
    const tints = (far) => [[air, air ? most * clamp((far - from) / (to - from)) : 0], [DARK, dusk]].filter(([, part]) => part > 0.02);
    const shade = (c, z) => tints(z - v.z).reduce((was, [color, part]) => mix(was, color, part), c);
    const flats = [];
    for (const it of room.parts) for (const one of it.group ? it.group(v) : [it]) flats.push([it.key, one]);
    flats.sort((a, b) => b[0] - a[0]);
    for (const [, it] of flats) {
      // Some of it is there by day, and some by night.
      const there = it.day ? light : it.night ? 1 - light : 1;
      if (there < 0.02) continue;
      const sway = it.live ? 1 + it.live[0] * (Math.sin(time * it.live[1]) + 0.6 * Math.sin(time * it.live[1] * 1.7 + 1)) : 1;
      if (it.glow) {
        const d = it.glow[2] - v.z;
        if (d < NEAR) continue;
        const [x, y] = spot(v, it.glow);
        for (let i = 0; i < it.rings; i++) out.push({ glow: [x, y, (it.r * sway * v.f * (1 - i / it.rings)) / d], c: it.c, a: it.a * there });
        continue;
      }
      if (it.art) {
        const d = it.at[2] - v.z;
        const shape = boxes[it.art];
        if (d < 1.1 || !shape) continue;
        // 0 0 of a drawing is its foot, and that is where it stands.
        const k = ((it.h ? (it.h * sway) / shape[3] : it.w / shape[2]) * v.f) / d;
        const wide = it.h && it.w ? (it.w * v.f) / d : (shape[2] * k) / (it.h ? sway : 1);
        const [x, y] = spot(v, it.at);
        const left = it.h && it.w ? x - wide / 2 : x + ((it.flip ? -shape[0] - shape[2] : shape[0]) * k) / (it.h ? sway : 1);
        if (left + wide < 0 || left > v.W) continue;
        // What comes close to the reader fades, and is not walked through.
        const a = (it.a ?? 1) * there * clamp((d - 1.1) / 1.4);
        if (a < 0.02) continue;
        out.push({ art: it.art, x: left, y: y + shape[1] * k, w: wide, h: shape[3] * k * (it.part ?? 1), part: it.part ?? 1, a, flip: Boolean(it.flip), tints: it.lit ? [] : tints(d).map(([c, part]) => [c, part * (it.dim ?? 1)]) });
        continue;
      }
      const cut = ahead(it.p, v.z);
      if (cut.length < 3) continue;
      const q = cut.map((c) => spot(v, c).map((n) => clamp(n, -size, size)));
      const [xs, ys] = [q.map((c) => c[0]), q.map((c) => c[1])];
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      if (x1 < 0 || x0 > v.W || y1 < 0 || y0 > v.H || x1 - x0 < 0.5 || y1 - y0 < 0.4) continue;
      const far = Math.max(...cut.map((c) => c[2]));
      const near = Math.min(...cut.map((c) => c[2]));
      const a = it.a ?? 1;
      if (it.lit) out.push({ q, c: it.c, a });
      else if (it.grade && far - near > 3) {
        const end = (z) => { const some = q.filter((_, i) => Math.abs(cut[i][2] - z) < 0.01); return [0, 1].map((n) => some.reduce((sum, c) => sum + c[n], 0) / some.length); };
        out.push({ q, line: [...end(far), ...end(near)], from: shade(it.c, far), to: shade(it.c, near), a });
      } else out.push({ q, c: shade(it.c, (far + near) / 2), a });
    }
  }
  return out;
}
