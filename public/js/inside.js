// The places the reader walks into (docs/claude/go-inside.md). The page is a list of rooms that can be read
// as it is. Here it becomes the rooms themselves: scrolling down is walking forward, as on the walk through
// time, and walk.js does the walking. What is seen from where the reader stands is drawn here.

import { start } from './walk.js';
import { along, groundAt, mix, rgb, seen, smooth, view } from './inside-world.js';
import { glow, heavens, painted } from './painted.js';
import { css, skyBetween } from './walk-world.js';

const walk = document.querySelector('[data-inside]');
if (walk) open(walk);

async function open(walk) {
  const [{ place, stops }, file] = await Promise.all([import(walk.dataset.inside), fetch(walk.dataset.drawings).then((res) => res.text())]);
  start(walk, { world: await rooms(walk, place, stops, file) });
}

/** The rooms, as walk.js asks for them. */
async function rooms(walk, place, stops, file) {
  const drawings = await painted(file);
  const { boxes } = drawings;

  const shown = new Set(stops.map(({ id }) => id).filter((id) => walk.querySelector(`#${CSS.escape(id)}`)));
  const path = stops.filter(({ id }) => shown.has(id));
  const near = path.map((stop) => rgb(stop.near ?? place.ground[1]));
  const skies = path.map((_, i) => path.slice(0, i + 1).findLast(({ sky }) => sky).sky);
  const plan = walk.querySelector('.walk-year');
  const me = plan.querySelector('[data-me]');
  const [px0, px1, pz0, pz1] = place.plan.box;
  let size = null;

  const world = {
    under: near[0],
    fit(it) {
      size = { W: it.W, H: it.H, floor: it.foot, wide: it.wide, middle: it.middle };
      // As large as it is from a stop, and a little more for the steps between them.
      const largest = {};
      path.forEach((stop, i) => {
        for (const op of seen(place, view({ ...stop, ...size }), boxes, { sky: skyBetween(skies[i], skies[i], 0) })) if (op.art) largest[op.art] = Math.max(largest[op.art] ?? 0, op.h / op.part);
      });
      for (const [name, h] of Object.entries(largest)) drawings.ready(name, h * 1.1);
    },
    draw(ink, camera, time) {
      const { at, look, level, zoom, t } = along(path, camera);
      const i = Math.min(Math.floor(camera), path.length - 1);
      const next = Math.min(i + 1, path.length - 1);
      const sky = skyBetween(skies[i], skies[next], smooth((t - 0.1) / 0.8));
      const v = view({ at, look, level, zoom, ...size });
      world.under = mix(near[i], near[next], smooth(t));
      outside(ink, v, sky, groundAt({ place, stops: path }, i, next, smooth(t)), time);
      for (const op of seen(place, v, boxes, { sky, time })) {
        if (op.glow) {
          glow(ink, op);
          continue;
        }
        ink.globalAlpha = op.a;
        if (op.art) drawings.draw(ink, op);
        else {
          if (op.line) {
            const g = ink.createLinearGradient(...op.line);
            g.addColorStop(0, css(op.from));
            g.addColorStop(1, css(op.to));
            ink.fillStyle = g;
          } else ink.fillStyle = css(op.c);
          ink.beginPath();
          op.q.forEach(([x, y], n) => (n ? ink.lineTo(x, y) : ink.moveTo(x, y)));
          ink.closePath();
          ink.fill();
        }
      }
      ink.globalAlpha = 1;
      // The plan is for one who has set out.
      plan.style.opacity = smooth((camera - 0.3) / 0.5);
      // Where the reader is on the plan. One who is not inside yet stands below it.
      me.setAttribute('cx', Math.min(Math.max(at[0], px0), px1));
      me.setAttribute('cy', -Math.min(Math.max(at[2], pz0 - (pz1 - pz0) * 0.06), pz1));
    },
  };

  /** The sky and the ground, as far as they go. */
  function outside(ink, { W, H, level, middle }, sky, ground, time) {
    heavens(ink, { W, level, middle }, sky, time);
    const dusk = Math.min(0.72, Math.max(0, (1 - sky.light) * 0.95));
    const below = ink.createLinearGradient(0, level, 0, H);
    ground.forEach((c, i) => below.addColorStop(i, css(mix(c, [14, 20, 48], dusk))));
    ink.fillStyle = below;
    ink.fillRect(0, level, W, H - level);
  }
  return world;
}
