// A stop on the walk that unfolds into its story (docs/claude/vandring.md).
//
// The story is told with paper: flats that stand up from the ground, as in a book
// that opens, and fold down again. Where everything is follows from the story's own
// time alone, so it can stand still, go back and be photographed. What happens, and
// when, is a list in tales/<stop>.js; the drawings are img/tales/<stop>.svg.

import { paced, sizeAt, skyBetween, smooth } from './walk-world.js';
// For the stories: what is imported here is on the page with its version (#375).
import './walk-kit.js';

/** From the foot of the road to the top of the sky is this much of what the flats are drawn in. */
const HIGH = 500;
/** The cues are written for a picture that shows this much on each side of the road. A wider one lets the figures stand farther apart, and a phone closer. */
const HALF = 200;
/** A picture shows at least this much, however narrow it is. */
const LEAST = 152;
/** The figures stand this much farther ahead than the words begin, in stops. */
const FLOOR = 0.075;
/** A flat is painted this long before it is seen, so that nothing stops when it stands up. */
const AHEAD = 1.6;
/** A drawing that covers more than this on the screen is a wall or a house, and not someone. */
const LARGE = 40000;

const EASE = {
  smooth,
  even: (t) => t,
  /** Paper that stands up goes a little too far, and comes back. */
  pop: (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2,
  /** Slowly first, and then all at once. */
  fall: (t) => t ** 2.8,
  /** At once, and then to rest. */
  out: (t) => 1 - (1 - t) ** 3,
  /** As the ground after something heavy. */
  ring: (t) => 1 - (1 - t) * Math.exp(-t * 3.4) * (0.5 + 0.5 * Math.cos(t * 20)),
};
/**
 * What a flat is when nothing has been said about it: it lies folded where the road is.
 * `steps` is one who walks (1), `jumps` how high one goes up and down who is glad, and `sways`
 * how many degrees the wind moves it.
 */
export const LIES = { x: 0, dx: 0, y: 0, z: 0, up: 0, fall: 0, turn: 0, size: 1, wide: 1, tall: 1, face: 1, show: 1, steps: 0, jumps: 0, sways: 0, away: 0 };
/** The words for a limb. It has no road to stand on: `x` and `dx` are the same step aside. */
export const LIMB = { x: 0, dx: 0, y: 0, turn: 0, size: 1, wide: 1, tall: 1, show: 1, sways: 0 };
/** `lean` is a step along the road. `zoom` comes closer to the one it looks `at`, so many points `up` from the ground; to the middle of the picture when it is nobody. `far` is what stands far off along the road, `bare` a ground with nothing on it all the way out, and `parted` how far the sea has opened, where it does. */
export const WORLD = { lean: 0, shake: 0, night: 0, zoom: 1, at: '', up: 60, far: 1, bare: 0, parted: 1 };
/** What is far away in little light: every colour becomes one of these, by how light it is. */
const NIGHT = ['#10183a', '#17224f', '#1f2d66', '#2f4183', '#5468b0'];

// ── The clock ──

/** The cues of a story as lanes: one for each thing that changes, with what it changes from. */
export function lanesOf(tale) {
  const lanes = new Map();
  const starts = [];
  let begin = 0;
  tale.beats.forEach((beat) => {
    starts.push(begin);
    for (const [names, at, over, to, how = 'smooth', apart = 0] of beat.cues) {
      names.split(' ').forEach((name, i) => {
        for (const [key, value] of typeof to === 'string' ? [['is', to]] : Object.entries(to)) {
          const lane = `${name}.${key}`;
          if (!lanes.has(lane)) lanes.set(lane, { name, key, cues: [] });
          lanes.get(lane).cues.push({ at: begin + at + i * apart, over, to: value, ease: EASE[how] });
        }
      });
    }
    begin += beat.lasts;
  });
  for (const lane of lanes.values()) {
    const { name, key, cues } = lane;
    cues.sort((a, b) => a.at - b.at);
    lane.first = tale.first?.[name]?.[key] ?? (name === 'world' ? WORLD : name === 'air' ? {} : LIES)[key] ?? 0;
    lane.cues = [];
    for (const cue of cues) {
      cue.from = valueAt(lane, cue.at);
      lane.cues.push(cue);
    }
  }
  return { lanes: [...lanes.values()], starts, end: begin };
}
export function valueAt({ first, cues }, time) {
  let value = first;
  for (const cue of cues) {
    if (time < cue.at) break;
    if (typeof cue.to === 'string') value = cue.to;
    else value = cue.over ? cue.from + (cue.to - cue.from) * cue.ease(Math.min((time - cue.at) / cue.over, 1)) : cue.to;
  }
  return value;
}

/**
 * For a story that `clears`: whoever has gone out of the picture of a phone is gone on a wide screen as well,
 * and whoever waits there to come in is not there yet. Without this they stand at the sides of a wide screen
 * with one foot in the air. It is a lane like the others, from 0 (here) to 1 (away). `half` is half of how
 * wide it is drawn.
 */
export function awayOf({ lanes, tale }, name, half) {
  const lane = (key) => lanes.find((it) => it.name === name && it.key === key);
  const [x, dx, z, size] = ['x', 'dx', 'z', 'size'].map(lane);
  const cues = [...(x?.cues ?? []), ...(dx?.cues ?? [])];
  if (!cues.some((cue) => cue.over)) return null;
  const is = (it, key, time) => (it ? valueAt(it, time) : (tale.first?.[name]?.[key] ?? LIES[key]));
  const out = (time) => {
    const seen = sizeAt(is(z, 'z', time) + FLOOR);
    return (Math.abs((is(x, 'x', time) * LEAST) / HALF + is(dx, 'dx', time)) - half * is(size, 'size', time)) * seen > LEAST;
  };
  const moves = [];
  for (const { at, over } of cues.filter((cue) => cue.over).sort((a, b) => a.at - b.at)) {
    const last = moves.at(-1);
    if (last && at <= last[1]) last[1] = Math.max(last[1], at + over);
    else moves.push([at, at + over]);
  }
  const away = { first: Number(out(0)), cues: [] };
  const turns = (at, over, to) => {
    const from = away.cues.at(-1)?.to ?? away.first;
    if (from !== to) away.cues.push({ at, over, from, to, ease: EASE.even });
  };
  // Put somewhere else while nobody moves it.
  const jumps = cues.filter((cue) => !cue.over && !moves.some(([from, to]) => cue.at > from && cue.at < to)).map((cue) => [cue.at, null]);
  for (const [at, end] of [...moves, ...jumps].sort((a, b) => a[0] - b[0] || (a[1] === null ? -1 : 1))) {
    if (end === null) turns(at, 0, Number(out(at)));
    else {
      turns(at, 0.35, 0);
      if (!out(end)) continue;
      // While it still moves, but not before a phone has lost sight of it.
      let gone = end;
      while (gone - 0.05 > Math.max(at, end - 0.5) && out(gone - 0.05)) gone -= 0.05;
      turns(gone, 0.5, 1);
    }
  }
  return away.first || away.cues.length ? away : null;
}

// ── The flats ──

const numbers = (text) => (text ?? '0 0').split(' ').map(Number);

/**
 * The drawings as elements that can be moved: a flat, and the limbs it has. A limb that is
 * drawn in another way in another pose has a sheet for each, and they move as one. `like`
 * is the drawing of another once more, and that is in one piece unless it has `limbs`.
 */
function flatsOf(drawings, tale, far, near) {
  const flats = new Map();
  const add = (name, drawn, { foot = [0, 0], on = tale.cast[name]?.on?.split(' '), wide = false, unit = 1, person = false } = {}) => {
    const cast = tale.cast[name] ?? {};
    const hill = on && flats.get(on[0]);
    const el = document.createElement('div');
    el.className = 'tale-flat';
    el.dataset.name = name;
    const flat = { name, el, foot, wide, unit, person, seed: flats.size, on: hill || null, at: on?.slice(1).map(Number), own: cast.own, behind: hill ? hill.behind : Boolean(cast.behind), over: cast.over ?? 0, travels: cast.travels ?? 0, fine: cast.sharp ?? 1, sharp: 1, now: { ...LIES }, parts: new Map(), poses: new Set(), posed: 0, shown: false, ready: false };
    for (const svg of drawn) {
      svg.setAttribute('preserveAspectRatio', 'none');
      const { part = 'all', pose, at } = svg.dataset;
      if (!flat.parts.has(part)) flat.parts.set(part, { sheets: [], now: {} });
      const sheet = { el: svg, poses: pose?.split(' '), box: numbers(svg.getAttribute('viewBox')).map((v) => v * unit), pivot: numbers(at).map((v) => v * unit), night: false };
      sheet.poses?.forEach((name) => flat.poses.add(name));
      // What is far away has a twin in the colours of the night, which shows as the light goes.
      const both = flat.behind && cast.lit !== true && !cast.lit?.split(' ').includes(part) ? [sheet, { ...sheet, el: inTones(svg.cloneNode(true), NIGHT), night: true }] : [sheet];
      flat.parts.get(part).sheets.push(...both);
      // Limbs move by themselves; what is one piece moves with its flat.
      if (drawn.length > 1) for (const it of both) it.el.style.willChange = 'transform';
      el.append(...both.map((it) => it.el));
    }
    flat.most = Math.max(...[...flat.parts.values()].flatMap(({ sheets }) => sheets.map(({ box }) => box[2] * box[3])));
    flat.stands = tale.first?.[name]?.pose ?? [...flat.poses][0];
    (flat.behind ? far : near).append(el);
    flats.set(name, flat);
  };
  const draw = (g, name, cast = {}) => {
    const { foot, on, unit, wide, person } = g.dataset;
    const own = { foot: numbers(foot), ...(on && { on: on.split(' ') }), wide: wide !== undefined, unit: Number(unit ?? 1), person: person !== undefined };
    const drawn = [...g.children].map((svg) => document.importNode(svg, true));
    add(name, cast.limbs ?? !cast.like ? drawn : [inOne(drawn, cast)], own);
  };
  for (const g of drawings.children) draw(g, g.id, tale.cast[g.id]);
  for (const [name, cast] of Object.entries(tale.cast)) if (cast.like) draw([...drawings.children].find((g) => g.id === cast.like), name, cast);
  return flats;
}

/** All the limbs as one drawing, which is lighter to move: in one `pose`, and perhaps as a shadow in other `tones`. */
function inOne(drawn, { pose, tones }) {
  const limbs = drawn.filter(({ dataset }) => !dataset.pose || dataset.pose.split(' ').includes(pose ?? drawn.find((svg) => svg.dataset.pose)?.dataset.pose.split(' ')[0]));
  const sides = limbs.map((svg) => numbers(svg.getAttribute('viewBox'))).map(([x, y, w, h]) => [x, y, x + w, y + h]);
  const [x0, y0, x1, y1] = [0, 1, 2, 3].map((i) => (i < 2 ? Math.min : Math.max)(...sides.map((s) => s[i])));
  const [svg, ...rest] = limbs;
  for (const attribute of ['data-at', 'data-pose']) svg.removeAttribute(attribute);
  svg.setAttribute('viewBox', `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
  svg.dataset.part = 'all';
  svg.append(...rest.flatMap((limb) => [...limb.childNodes]));
  return tones ? inTones(svg, tones) : svg;
}

/**
 * Someone who stands is never quite still. One who `walks` or `runs` goes up and down, on one
 * leg and then the other where there are two drawings of it (`walks1` and `walks2`).
 */
function alive({ now, parts, poses, person, seed, posed }, time) {
  if (person && parts.has('head')) parts.get('head').now.turn += 1.8 * Math.sin(time * 1.15 + seed * 2.3);
  const goes = ['walks', 'runs'].includes(now.pose);
  const steps = now.steps || (goes ? 1 : 0);
  if (steps) {
    const step = Math.sin((goes ? time - posed : time + seed * 0.37) * Math.PI * (now.pose === 'runs' ? 3.5 : 2.4));
    now.y -= 7 * steps * Math.abs(step);
    now.turn += 1.4 * steps * step;
    if (poses.has(`${now.pose}1`)) now.pose += step > 0 ? 1 : 2;
  }
  now.y -= now.jumps * Math.abs(Math.sin(time * 5.2 + seed * 0.9));
  now.turn += now.sways * Math.sin(time * 1.4 + seed);
  for (const part of parts.values()) part.now.turn += part.now.sways * Math.sin(time * 1.9 + seed * 1.3);
}

/** A shadow of someone: the same drawing in the tones of the night, by how light each colour is. */
function inTones(svg, tones) {
  for (const el of svg.querySelectorAll('[fill], [stroke]')) {
    for (const key of ['fill', 'stroke']) {
      const colour = el.getAttribute(key);
      if (!/^#\w{6}$/.test(colour)) continue;
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16));
      const light = (r * 0.299 + g * 0.587 + b * 0.114) / 256;
      el.setAttribute(key, tones[Math.floor(light * tones.length)]);
    }
  }
  return svg;
}

/** Degrees for a style. In turns, since the short word for a degree is Norwegian for «you», and test/island-strings looks for such. */
const turned = (degrees) => `${(degrees / 360).toFixed(5)}turn`;

/** Set a style only when it is another: the browser works for each that is set. */
function style(el, key, value) {
  const set = (el.set ??= {});
  if (set[key] === value) return;
  set[key] = value;
  el.style[key] = value;
}

/** The page names the story and its drawings with their version, so that an old one is never played by a new engine. */
async function load({ tale, drawings }) {
  const [story, text] = await Promise.all([import(new URL(tale, document.baseURI)), fetch(drawings).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`${r.status}`))))]);
  return { tale: story, drawings: new DOMParser().parseFromString(text, 'image/svg+xml').documentElement };
}

// ── Telling ──

/**
 * The stories along the road. `walk.js` says where the reader is, and asks what
 * the world is to look like; everything else about a story is here. A story comes
 * when the reader has stood still for so many seconds (`wait`).
 *
 * A psalm is told with its words (`[data-line]`): one line at a time, and as long as they take to read.
 * It is for one who wants no movement too. Then it is `quiet`: nothing unfolds, and the picture is as it
 * is when the line has been read. It waits for the reader, who goes on line by line or lets it go by itself.
 */
export function teller(stage, stops, { say, wake, from: scrolledTo, wait, quiet = false }) {
  const box = document.createElement('div');
  box.className = 'walk-tale';
  box.setAttribute('aria-hidden', 'true');
  box.hidden = true;
  box.innerHTML = '<div class="tale-far"></div><div class="tale-near"></div>';
  stage.querySelector('.walk-stops').before(box);
  const [far, near] = box.children;
  /** What the camera moves: the sky, the land, the flats and the air. Never the words. */
  const screens = [...stage.querySelectorAll('.walk-sky, .walk-land, .walk-air'), box];

  const stories = new Map();
  for (const stop of stops) {
    if (!stop.el.dataset.tale) continue;
    // Several stops can tell a part each of one story. What the page has is then that part: it begins with this beat.
    const first = Number(stop.el.dataset.from ?? 0);
    const part = (of) => Object.assign([], Object.fromEntries([...stop.el.querySelectorAll(of)].map((el, i) => [first + i, el])));
    stories.set(stop.i, {
      stop, first,
      // A walk alone has no button for it: the story comes by itself.
      button: stop.words.querySelector('[data-walk-tell]') ?? document.createElement('button'),
      lines: part('[data-beat]'),
      read: [...stop.el.querySelectorAll('[data-line]')].map((el) => ({ el, beat: Number(el.dataset.line), long: el.textContent.length })),
      from: 0,
      bars: part('.walk-beats > i'),
    });
  }
  const walk = stage.closest('.walk');
  /** The three buttons of the walk are the story's while it is told. */
  const ways = [...stage.querySelectorAll('.walk-ways > [data-tells]')].map((el) => ({ el, walks: el.getAttribute('aria-label') }));

  let story = null; // the one that is unfolded, or is about to be
  let open = 0; // how far the world has become the story's
  let time = 0;
  let goal = null; // a press or a key sends the story to another beat
  let telling = false;
  let running = false;
  let aloud = false; // the reader asked for it: say the verses to someone who does not see them
  let rested = 0;
  let heard = -1; // put away here: it does not come by itself again until the reader has left the stop
  let stood = 0; // where the page was when it came
  let then = null; // what waits for the end of it
  let held = false; // for the pictures
  let beat = -1;
  let size = { k: 1, spread: 1, half: HALF, closer: 1 };

  const live = { world: { ...WORLD }, air: {}, sky: null, night: 0 };

  function fetchStory(it) {
    it.coming ??= load(it.stop.el.dataset).then(({ tale: its, drawings }) => {
      const pace = it.read.length ? paced(its.beats, it.read) : null;
      const tale = pace ? { ...its, beats: pace.beats } : its;
      Object.assign(it, lanesOf(tale), { tale, drawings });
      it.from = it.begins = it.starts[it.first];
      it.end = it.starts[it.lines.length] ?? it.end;
      /** Where the reader goes with «back» and «on»: from picture to picture, and in a psalm from line to line. */
      it.steps = (pace?.at ?? it.starts).filter((at) => at >= it.begins && at < it.end);
      it.bars.forEach((bar, i) => bar.style.setProperty('--long', tale.beats[i].lasts));
    }, () => {
      // Without its drawings the stop is what it was.
      it.failed = true;
      it.button.hidden = true;
      end();
    });
  }
  function raise(it) {
    if (story === it) return;
    story = it;
    far.replaceChildren();
    near.replaceChildren();
    // The drawings of a story far back are not kept: there may be many of them along the road.
    for (const other of stories.values()) if (Math.abs(other.stop.i - it.stop.i) > 3 && other.tale) Object.assign(other, { coming: null, tale: null, drawings: null, flats: null });
    it.flats = flatsOf(it.drawings, it.tale, far, near);
    it.lanes = it.lanes.filter(({ key }) => key !== 'away');
    for (const [name, flat] of it.tale.clears ? it.flats : []) {
      if (flat.wide) continue;
      const boxes = [...flat.parts.values()].flatMap(({ sheets }) => sheets.map(({ box }) => box));
      const away = awayOf(it, name, (Math.max(...boxes.map(([x, , w]) => x + w)) - Math.min(...boxes.map(([x]) => x))) / 2);
      if (away) it.lanes.push({ name, key: 'away', ...away });
    }
    for (const { name, key, cues } of it.lanes) {
      const flat = it.flats.get(name);
      if (key !== 'up' || !flat) continue;
      const comes = cues.filter((cue) => cue.to > 0);
      flat.comes = comes.map((cue) => cue.at);
      flat.enters = comes.filter((cue) => !cue.over).map((cue) => cue.at);
    }
    fit();
  }

  /** The size of the world has changed: what is drawn is made as large as it will be seen, so that it is sharp. */
  function fit(view) {
    if (view) {
      const k = Math.min(view.foot / HIGH, view.wide / 2 / LEAST);
      const half = view.wide / 2 / k;
      // A phone is close already.
      size = { k, half, spread: Math.min(half / HALF, 1.75), closer: Math.min(1, 0.7 + (half - LEAST) / 400) };
    }
    if (!story?.flats) return;
    // Hills and houses are large, and need not be sharper than two points for each: a phone keeps a picture of every one.
    // The figures are painted larger than they stand where a point is large: the camera comes close to them.
    const points = devicePixelRatio || 1;
    for (const flat of story.flats.values()) {
      const large = flat.own || flat.most * size.k ** 2 > LARGE;
      flat.sharp = flat.fine * (large ? Math.min(1, 2 / points) : 1) * (points < 1.5 && !flat.own ? 1.35 : 1);
      const k = size.k * flat.sharp;
      for (const { sheets } of flat.parts.values()) {
        for (const { el, box, pivot } of sheets) {
          let [x, y, w, h] = box;
          if (flat.wide) {
            // Not wider than it is seen: the hills are as wide as the widest screen. What stands farther ahead is seen farther out.
            const reach = (size.half + 90 + flat.travels) / (flat.own ? 1 : sizeAt((story.tale.first?.[flat.name]?.z ?? 0) + FLOOR));
            const from = Math.max(x, -reach);
            w = Math.max(1, Math.min(x + w, reach) - from);
            x = from;
            el.setAttribute('viewBox', [x, y, w, h].map((v) => v / flat.unit).join(' '));
          }
          Object.assign(el.style, {
            left: `${((x - flat.foot[0]) * k).toFixed(1)}px`, top: `${((y - flat.foot[1]) * k).toFixed(1)}px`,
            width: `${(w * k).toFixed(1)}px`, height: `${(h * k).toFixed(1)}px`,
            transformOrigin: `${((pivot[0] - x) * k).toFixed(1)}px ${((pivot[1] - y) * k).toFixed(1)}px`,
          });
        }
      }
    }
  }

  /** Everything the story says about this moment. A mistake in one story is the end of that story, and not of the road. */
  function read() {
    try {
      return tell(quiet ? (story.steps[stepAt(time) + 1] ?? story.end) - 0.3 : time);
    } catch (err) {
      console.error(`tales/${story.stop.el.id}:`, err);
      Object.assign(story, { failed: true });
      story.button.hidden = true;
      end();
      return -1;
    }
  }
  function tell(time) {
    const { lanes, tale, flats, starts } = story;
    for (const flat of flats.values()) {
      Object.assign(flat.now, LIES, { pose: flat.stands }, tale.first?.[flat.name]);
      for (const [name, part] of flat.parts) part.now = { ...LIMB, ...tale.first?.[`${flat.name}/${name}`] };
    }
    Object.assign(live.world, WORLD, tale.first?.world);
    live.air = {};
    for (const lane of lanes) {
      const value = valueAt(lane, time);
      const [name, part] = lane.name.split('/');
      if (lane.key === 'pose') {
        // Nothing has been said about the pose yet: it is the first one.
        if (!value) continue;
        flats.get(name).posed = lane.cues.findLast((cue) => cue.at <= time)?.at ?? 0;
      }
      if (name === 'world') live.world[lane.key] = value;
      else if (name === 'air') live.air[lane.key] = value;
      else if (name !== 'sky') {
        const it = part ? flats.get(name)?.parts.get(part) : flats.get(name);
        if (!it) throw new Error(`there is no ${lane.name}`);
        it.now[lane.key] = value;
      }
    }
    const sky = lanes.find((lane) => lane.name === 'sky') ?? { first: tale.first.sky.is, cues: [] };
    let [from, to, t] = [sky.first, sky.first, 1];
    for (const cue of sky.cues) if (time >= cue.at) [from, to, t] = [to, cue.to, smooth(Math.min((time - cue.at) / (cue.over || 0.01), 1))];
    live.sky = skyBetween(from, to, t);
    // The sky's light falls on the paper too, where it is far away. The figures stand in the light of the stage.
    live.night = Math.min(0.9, (1 - Math.min(1, live.sky.light)) * 0.72 + live.world.night);
    for (const flat of flats.values()) alive(flat, time);
    // What goes on all the time in this story only.
    let b = starts.length - 1;
    while (b > 0 && time < starts[b]) b -= 1;
    tale.moves?.({
      time, beat: b, since: time - starts[b], spread: size.spread,
      /** From 0 to 1 during these seconds of a beat, whichever beat is told now. */
      during: (n, at, over) => Math.min(Math.max((time - starts[n] - at) / over, 0), 1),
      of: (name) => {
        const [flat, part] = name.split('/');
        return part ? flats.get(flat).parts.get(part).now : flats.get(flat).now;
      },
      world: live.world, air: live.air,
    });
    return b;
  }

  /** Down in the opposite order of how they came: the people first, and the hills last. */
  const stands = (flat) => (flat.on ? smooth((open - 0.45) / 0.55) : flat.own ? smooth(open / 0.75) : smooth((open - 0.2) / 0.6));

  /** What stands up soon is painted now, one flat in each frame. */
  function prepare() {
    for (const flat of story.flats.values()) {
      if (flat.shown || flat.ready || !flat.comes?.some((at) => at >= time && at < time + AHEAD)) continue;
      flat.ready = true;
      style(flat.el, 'transform', 'scale(0.01)');
      style(flat.el, 'opacity', '0.002');
      flat.el.style.display = 'block';
      return;
    }
  }

  function place(view) {
    if (!story?.flats) return;
    box.hidden = open <= 0 && !rested;
    if (telling || rested) prepare();
    if (open <= 0) {
      // Someone heavy is coming: the ground is felt before anything is seen.
      camera(1, 0, 0, story.tale.before?.(rested) ?? 0);
      return;
    }
    const { k, spread } = size;
    for (const flat of story.flats.values()) {
      const { now, on, el } = flat;
      const up = now.up * stands(flat);
      flat.up = up;
      // The reader has gone past those who stood at the foot of the road.
      const past = flat.own || on ? 0 : smooth((view.camera - live.world.lean * open - story.stop.i - now.z) / 0.2);
      if (up < 0.004 || now.show * (1 - past) < 0.01 || (on && on.up < 0.05)) {
        if (flat.shown) {
          flat.shown = false;
          el.style.display = 'none';
        }
        continue;
      }
      if (on) {
        // What stands on a hill follows it down.
        const high = Math.sin((Math.min(on.up, 1) * Math.PI) / 2);
        flat.scale = on.scale;
        flat.x = on.x + (flat.at[0] + now.dx) * k * on.scale;
        flat.y = on.y + (flat.at[1] * high + now.y) * k * on.scale;
        flat.z = on.z;
      } else {
        // A hill comes nearer when the story takes a step in. A figure grows, and stays on its feet:
        // below it are the words.
        const step = live.world.lean * open;
        const z = story.stop.i + now.z + (flat.own ? 0 : FLOOR);
        const seen = sizeAt(z - view.camera + (flat.own ? 0 : step));
        // A hill is drawn as it is seen where it stands, a figure as it is seen at the foot of the road.
        flat.scale = flat.own ? seen / sizeAt(now.z) : seen * (1 + 0.3 * step);
        flat.x = view.across(0, z, seen) + (now.x * (flat.own ? 1 : spread) + now.dx) * k * flat.scale;
        flat.y = view.down(seen) + now.y * k * flat.scale;
        flat.z = now.z;
      }
      const scale = (flat.scale * now.size) / flat.sharp;
      const lies = (1 - up) * 90 - now.fall * 90;
      const paper = Math.abs(lies) > 0.2 ? ` perspective(${Math.round(1500 * k)}px) rotateX(${turned(lies)})` : '';
      style(el, 'transform', `translate3d(${flat.x.toFixed(1)}px,${flat.y.toFixed(1)}px,0)${now.turn ? ` rotate(${turned(now.turn)})` : ''} scale(${(scale * now.wide * now.face).toFixed(4)},${(scale * now.tall).toFixed(4)})${paper}`);
      flat.away = Math.max(now.away, on?.away ?? 0);
      const show = now.show * (1 - past) * (1 - flat.away) * (Math.abs(flat.x) > LEAST * k ? entered(flat) : 1);
      style(el, 'opacity', show >= 0.995 ? '1' : show.toFixed(3));
      style(el, 'zIndex', String(Math.round(1000 - flat.z * 100) + (on ? 1 : 0) + flat.over));
      for (const { sheets, now: is } of flat.parts.values()) {
        const aside = is.x + is.dx;
        const moved = aside || is.y ? `translate(${(aside * k * flat.sharp).toFixed(1)}px,${(is.y * k * flat.sharp).toFixed(1)}px) ` : '';
        const transform = moved || is.turn || is.size !== 1 || is.wide !== 1 || is.tall !== 1 ? `${moved}rotate(${turned(is.turn)}) scale(${(is.size * is.wide).toFixed(3)},${(is.size * is.tall).toFixed(3)})` : 'none';
        // What is not to be seen yet, like the cracks in a wall, is not there.
        const there = is.show > 0.002 && is.size > 0.002;
        for (const { el: sheet, poses, night } of sheets) {
          const drawn = there && (!poses || poses.includes(now.pose));
          style(sheet, 'display', drawn ? 'block' : 'none');
          if (!drawn) continue;
          style(sheet, 'transform', transform);
          const seen = Math.max(0, is.show) * (night ? live.night : 1);
          style(sheet, 'opacity', seen >= 0.995 ? '1' : seen.toFixed(3));
        }
      }
      if (!flat.shown) {
        [flat.shown, flat.ready] = [true, false];
        el.style.display = 'block';
      }
    }
    const { zoom, at, up, shake } = live.world;
    // Closer to someone, or to the middle of the picture when nobody is named.
    const seen = at ? story.flats.get(at) : { x: view.across(0, story.stop.i, 1), y: view.down(1), scale: 1 };
    camera(1 + (zoom - 1) * size.closer * open, seen?.x ?? 0, (seen?.y ?? 0) - up * k * (seen?.scale ?? 1), shake * open);
  }

  /** Whoever comes in from the side is there at once, just outside the picture of a phone. Where a wide screen sees them there, they come out of the air. */
  function entered({ enters, person }) {
    const at = person ? enters?.findLast((at) => at <= time) : undefined;
    return at === undefined ? 1 : Math.min(1, (time - at) / 0.4);
  }

  /** Closer to a point, which stays where it is. The picture never shows its own edge. */
  function camera(zoom, x, y, shake) {
    const moved = zoom > 1.001 || shake > 0.05 ? `translate(${(x * (1 - zoom)).toFixed(1)}px,${(y * (1 - zoom) - shake).toFixed(1)}px) scale(${zoom.toFixed(4)})` : 'none';
    for (const screen of screens) style(screen, 'transform', moved);
  }

  /** The shadows on the ground under those who stand there. */
  function shadows(ink, light) {
    if (!story?.flats || open <= 0) return;
    for (const flat of story.flats.values()) {
      const wide = story.tale.cast[flat.name]?.shadow;
      if (!wide || !flat.shown) continue;
      const seen = Math.min(flat.up, 1) * flat.now.show * (1 - (flat.away ?? 0)) * (1 - flat.now.fall) * Math.max(0, 1 + flat.now.y / 60);
      ink.fillStyle = `rgba(10,8,16,${(0.26 * Math.min(1, light + 0.25) * seen).toFixed(3)})`;
      ink.beginPath();
      ink.ellipse(flat.x, flat.y - flat.now.y * size.k * flat.scale + 1, wide * size.k * flat.scale * flat.now.size, wide * 0.13 * size.k * flat.scale * flat.now.size, 0, 0, 7);
      ink.fill();
    }
  }

  // ── The words, and what the reader can press ──

  function show(b) {
    if (b === beat) return;
    beat = b;
    story.lines.forEach((line, i) => line.classList.toggle('is-said', i === b));
    if (b >= 0 && aloud) say([...story.lines[b].children].map((el) => el.textContent.trim()).join('. '));
  }
  /** The line of a psalm that is read at this time. On the way to another one it is that one already. */
  function line(at) {
    const now = at < 0 ? -1 : stepAt(at);
    story.read.forEach(({ el }, i) => el.classList.toggle('is-now', i === now));
  }
  function bars() {
    story.bars.forEach((bar, i) => bar.style.setProperty('--told', Math.min(Math.max((time - story.starts[i]) / story.tale.beats[i].lasts, 0), 1).toFixed(3)));
  }
  function mark(it) {
    it.button.style.setProperty('--wait', 0);
    // The button goes away with the words: whoever pressed it with a key is at «pause» now.
    if (telling && document.activeElement === it.button) ways[1].el.focus();
    if (telling) it.stop.el.classList.add('is-away');
    walk.classList.toggle('is-telling', telling);
    walk.classList.toggle('is-held', telling && !running);
    for (const { el, walks } of ways) {
      el.setAttribute('aria-label', telling ? el.dataset.tells : walks);
      if (el.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed', String(telling ? running : walk.classList.contains('is-playing')));
    }
  }

  function begin(it, from = it.begins) {
    raise(it);
    [time, telling, running, goal, rested, stood] = [from, true, !quiet, null, 0, scrolledTo()];
    mark(it);
    wake();
  }
  /** Back into the road. */
  function fold() {
    if (!telling) return;
    [telling, running, goal, aloud, then] = [false, false, null, false, null];
    // The button goes on from the beat where it was put away.
    [heard, story.from] = [story.stop.i, story.starts[beatAt(time)]];
    mark(story);
    show(-1);
    line(-1);
    wake();
  }
  /** It has been told, and does not come by itself again: the button begins it anew. The walk that goes by itself goes on. */
  function end() {
    const next = then;
    if (telling) {
      fold();
      [story.told, story.from] = [true, story.begins];
    }
    next?.();
  }
  /** One step on, or back. After the last one is the road, and before the first one too. */
  function go(by) {
    if (!telling) return false;
    const at = goal ?? time;
    const now = stepAt(at);
    // Back goes to the beginning of this picture first, when it has gone on for a while. A line has been read then.
    const to = by < 0 && goal === null && !story.read.length && at - story.steps[now] > 2.5 ? now : now + by;
    if (to < 0) return false;
    if (to >= story.steps.length) end();
    else goal = story.steps[to] + 0.01;
    wake();
    return true;
  }
  function press(i) {
    const it = stories.get(i);
    if (!it || it.failed) return;
    fetchStory(it);
    if (telling && story === it) {
      running = !running;
      mark(it);
      wake();
      return;
    }
    it.coming.then(() => {
      if (it.failed) return;
      aloud = true;
      begin(it, it.from);
    });
  }
  const last = (times, at) => Math.max(0, times.findLastIndex((from) => from <= at + 0.05));
  const beatAt = (at) => last(story.starts, at);
  const stepAt = (at) => last(story.steps, at);

  /** Once for each frame: the stop the reader is at, and whether the reader has stopped. True as long as there is something to see. */
  function step(passed, here, still) {
    // The first frame after a rest can be a little before the moment it was asked for.
    const dt = Math.max(0, passed);
    const near2 = stories.get(here) ?? stories.get(here + 1) ?? stories.get(here - 1);
    if (near2) fetchStory(near2);
    if (heard >= 0 && here !== heard) {
      const left = stories.get(heard);
      [left.from, heard] = [left.begins, -1];
    }
    const it = stories.get(here);
    if (!telling) {
      open = Math.max(0, open - dt / 0.95);
      // The words come back when there is ground for them to stand on.
      if (open < 0.42) story?.stop.el.classList.remove('is-away');
      const waits = it && still && open === 0 && heard !== here && !it.told && !it.failed;
      rested = waits ? rested + dt : 0;
      if (it) it.button.style.setProperty('--wait', (waits ? Math.min(rested / wait, 1) : 0).toFixed(3));
      if (waits && it.tale) {
        if (story !== it) raise(it);
        if (rested >= wait) begin(it);
      }
      if (open > 0) read();
      return open > 0 || Boolean(waits);
    }
    if (!held) open = quiet ? 1 : Math.min(1, open + dt / 1.3);
    if (goal !== null) {
      time += (goal - time) * (quiet ? 1 : 1 - Math.exp(-dt * 7));
      if (Math.abs(goal - time) < 0.03) [time, goal] = [goal, null];
    } else if (running) time += dt;
    if (time >= story.end) {
      end();
      return true;
    }
    const b = read();
    show(b);
    line(goal ?? time);
    bars();
    return running || goal !== null || (open < 1 && !held);
  }

  return {
    step, fit, place, shadows, fold, go, press,
    get telling() { return telling; },
    get running() { return telling && running; },
    /** The stop it is told at. */
    get stop() { return story?.stop.i ?? 0; },
    /** How much of the world is the story's, and what it says about the world now. */
    get open() { return smooth(open); },
    now: live,
    /** How far the drawings beside the road are folded down. */
    get away() { return smooth(open * 1.5); },
    /** The reader has scrolled: the story folds, and the road goes on. */
    scrolled() {
      if (telling && Math.abs(scrolledTo() - stood) > 24) fold();
    },
    /** There is no road any more. */
    close() {
      fold();
      [open, box.hidden] = [0, true];
      story?.stop.el.classList.remove('is-away');
      camera(1, 0, 0, 0);
    },
    /** Is there a story here that has not been told, or is to be told `again`? Then `next` is what comes after it, and it is told aloud. */
    will(i, next, again) {
      const it = stories.get(i);
      if (again && it) it.told = false;
      if (!it || it.failed || it.told) return false;
      [then, heard, aloud] = [next, -1, true];
      return true;
    },
    /** For the pictures and the tests: the story at this second, standing still, this far unfolded. */
    async at(i, second, how = 1) {
      const it = stories.get(i);
      fetchStory(it);
      await it.coming;
      raise(it);
      [telling, running, goal, open, held, time, stood] = [true, false, null, how, how < 1, second, scrolledTo()];
      mark(it);
      wake();
      return { starts: it.starts, end: it.end };
    },
  };
}
