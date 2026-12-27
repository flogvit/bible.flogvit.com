// The sky over the town on the front page. The light is in public/css/sky.css,
// the drawings in public/img/sky.svg.

import type { Child } from 'hono/jsx';
import { raw } from 'hono/html';
import type { SkyOnADay } from '../lib/sky.ts';
import { assetUrl } from '../lib/static-cache.ts';

/** The light of the reader's own clock, put there before the sky is drawn. */
const SKY_SCRIPT = `(function(){var h=new Date().getHours();document.currentScript.parentNode.dataset.light=h<5||h>20?'night':h<9?'morning':h<17?'day':'evening'})()`;

function Drawing({ id, viewBox, cls }: { id: string; viewBox: string; cls: string }) {
  return (
    <svg class={`art ${cls}`} viewBox={viewBox} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <use href={`${assetUrl('/img/sky.svg')}#${id}`} />
    </svg>
  );
}

export function Sky({ sky, children }: { sky: SkyOnADay; children?: Child }) {
  return (
    <section class="sky" data-light={sky.light} data-setting-show="showDailyVerse">
      {!sky.fixed && raw(`<script>${SKY_SCRIPT}</script>`)}
      <Drawing id={sky.drawing} viewBox="0 0 390 188" cls="sky-low" />
      <Drawing id={sky.star ? 'sky-tall-star' : 'sky-tall'} viewBox="0 0 300 440" cls="sky-high" />
      {children}
    </section>
  );
}
