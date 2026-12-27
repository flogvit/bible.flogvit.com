// The church year as a wheel (lib/church-wheel.ts): the seasons, a dot for every
// church day, a pointer at today, and the next day in the middle.

import { circleOf, turnOf, type LiturgicalColour } from '../lib/church-wheel.ts';
import { tCtx } from '../lib/i18n.ts';

const R = 112;
const INNER = 84;
const DOTS = 121;
const LABELS = 132;
/** Between two seasons, in degrees. */
const GAP = 0.8;

const point = (turn: number, r: number) => {
  const a = turn * 2 * Math.PI;
  return [r * Math.sin(a), -r * Math.cos(a)].map((n) => n.toFixed(1)) as [string, string];
};

function ring(from: number, to: number): string {
  const gap = Math.min(GAP / 360, (to - from) / 6);
  const [a, b] = [from + gap, to - gap];
  const large = b - a > 0.5 ? 1 : 0;
  return `M${point(a, R).join(' ')}A${R} ${R} 0 ${large} 1 ${point(b, R).join(' ')}L${point(b, INNER).join(' ')}A${INNER} ${INNER} 0 ${large} 0 ${point(a, INNER).join(' ')}Z`;
}

export function ChurchWheel({ today, days, when, name }: {
  today: string;
  days: { date: string; colour: LiturgicalColour }[];
  when: string;
  name: string;
}) {
  const t = tCtx();
  const circle = circleOf(today);
  return (
    <div class="cy-wheel">
      <svg viewBox="-212 -158 424 314" aria-hidden="true">
        {circle.seasons.map((s) => <path class={`cy-${s.colour}`} d={ring(s.from / circle.length, s.to / circle.length)} />)}
        {days.map((d) => {
          const [x, y] = point(turnOf(d.date, circleOf(d.date)), DOTS);
          return <circle class={`cy-${d.colour}`} cx={x} cy={y} r="2.7" />;
        })}
        <g transform={`rotate(${(turnOf(today, circle) * 360 - 90).toFixed(1)})`}>
          {/* It comes from the first Sunday in Advent (live.css). */}
          <g class="cy-hand" style={`--from:${(-turnOf(today, circle) * 360).toFixed(1)}deg`}>
            <rect class="cy-pointer-edge" x="74" y="-4.5" width="46" height="9" rx="4.5" />
            <rect class="cy-pointer" x="76" y="-2.5" width="42" height="5" rx="2.5" />
          </g>
        </g>
        {circle.seasons.map((s) => {
          if (!s.name) return null;
          const [x, y] = point((s.from + s.to) / 2 / circle.length, LABELS);
          const anchor = Math.abs(Number(x)) < 40 ? 'middle' : Number(x) > 0 ? 'start' : 'end';
          return <text x={x} y={(Number(y) + 4).toFixed(1)} text-anchor={anchor} font-size="12.5">{t(s.name === 'trinity' ? 'wheel.trinity' : `day.cat.${s.name}`)}</text>;
        })}
      </svg>
      <p class="cy-wheel-day">
        <span>{when}</span>
        <span class={name.length > 18 ? 'cy-wheel-name is-long' : 'cy-wheel-name'}>{name}</span>
      </p>
    </div>
  );
}
