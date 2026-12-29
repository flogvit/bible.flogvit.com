// Who lived at the same time, in the whole Bible (docs/claude/samtidige.md): the
// times under each other, a bar for each life. It can be read as it is;
// public/js/lifetimes.js adds the slider and what stands about each person.
import type { Child, FC } from 'hono/jsx';
import { raw } from 'hono/html';
import { nameInFigure } from '../lib/figure-names.ts';
import { getBookInfoById } from '../lib/books-data.ts';
import { currentIntlTag, currentLocale, lhref, tCtx, type MessageKey, type Translator } from '../lib/i18n.ts';
import { ABRAHAM, ADAM, CHAIN, ERAS, LIFETIMES, lifetimeOf, livesIn, MEETINGS, shared, type At, type Era, type Known, type Lifetime } from '../lib/lifetimes.ts';
import { people } from '../lib/study-lists.ts';
import { verseRefLabel } from '../lib/verse-ref-label.ts';
import { verseUrl } from './verse-display.tsx';

const urlOf = ([book, chapter, from, to]: At) => lhref(verseUrl(getBookInfoById(book)!.short_name, chapter, from, to));

/** «1040–970 BC», «5 BC – 30 AD», and before Abraham «year 687–1656 after Adam». */
export function yearsOf(t: Translator, { from, to }: Pick<Lifetime, 'from' | 'to'>): string {
  const one = from === to;
  if (from < ABRAHAM) return t('life.yearsAfter', { years: `${from - ADAM}–${to - ADAM}` });
  const year = (y: number) => t(y < 0 ? 'tl.bc' : 'tl.ad', { year: Math.abs(y) });
  if (one) return year(from);
  return from < 0 === to < 0 ? `${Math.abs(from)}–${year(to)}` : `${year(from)} – ${year(to)}`;
}

const years = (n: number) => new Intl.NumberFormat(currentIntlTag(), { style: 'unit', unit: 'year', unitDisplay: 'long' }).format(n);

/** Where a year is in its time, in per cent. */
const placeIn = (era: Era, year: number) => Math.round((Math.min(Math.max(year, era.from), era.to) - era.from) / (era.to - era.from) * 1000) / 10;

/** The name begins with the bar, or ends with it when the bar begins too far to the right. */
const HALF = 45;

const Life: FC<{ era: Era; life: Lifetime; name: string }> = ({ era, life, name }) => {
  const [from, to] = [placeIn(era, life.from), placeIn(era, life.to)];
  const late = from > HALF;
  return (
    <li class={`lt-life is-${life.known}${late ? ' is-late' : ''}`} data-life={life.id} style={`--from:${from}%;--to:${Math.round((100 - to) * 10) / 10}%`}>
      <a href={lhref(`/personer/${life.id}`)}>
        <span class="lt-name">{name} <span class="lt-age"></span></span>
        <span class="lt-bar"></span>
      </a>
    </li>
  );
};

/** A sentence with links where it says {a}. */
function WithVerses({ k, at }: { k: MessageKey; at: Record<string, At> }) {
  const parts: Child[] = tCtx()(k).split(/\{(\w+)\}/).map((part, i) => {
    if (i % 2 === 0) return part;
    const [book, chapter, from, to] = at[part]!;
    return <a href={from ? urlOf(at[part]!) : lhref(verseUrl(getBookInfoById(book)!.short_name, chapter))}>{verseRefLabel(book, chapter, from || undefined, to)}</a>;
  });
  return <>{parts}</>;
}

const LEGEND: Known[] = ['told', 'about', 'seen'];

export async function Lifetimes() {
  const t = tCtx();
  const locale = currentLocale();
  const rows = (await people())(LIFETIMES.map(({ id }) => id));
  const short = rows.map((row) => nameInFigure(row, locale));
  // Two with one name, like the two kings Joram, have what is said about them in brackets too.
  const names = new Map(rows.map((row, i) => [row.id, short.indexOf(short[i]!) === short.lastIndexOf(short[i]!) ? short[i]! : row.name]));
  // A person the language has no page for is left out, as everywhere else.
  const known = (id: string) => names.has(id);
  const data = {
    adam: ADAM,
    abraham: ABRAHAM,
    people: Object.fromEntries(LIFETIMES.filter(({ id }) => known(id)).map((life) => [life.id, {
      name: names.get(life.id), from: life.from, to: life.to, known: life.known, years: yearsOf(t, life), href: lhref(`/personer/${life.id}`),
    }])),
    met: MEETINGS.filter(({ a, b }) => known(a) && known(b)).map(({ a, b, at }) => [a, b, verseRefLabel(...at), urlOf(at)]),
  };
  const chain = CHAIN.map((id) => lifetimeOf(id)!);
  const end = chain.at(-1)!.to;
  return (
    <div class="lt" data-lifetimes>
      <script type="application/json" data-lives>{raw(JSON.stringify(data).replaceAll('<', '\\u003c'))}</script>
      <p class="lt-how">{t('life.how')}</p>
      <nav class="lt-eras" aria-label={t('life.title')}>
        {ERAS.map(({ id }) => <a class="fl-chip" href={`#tid-${id}`}>{t(`life.era.${id}`)}</a>)}
      </nav>
      <ul class="lt-legend">
        {LEGEND.map((how) => <li class={`is-${how}`}><span class="lt-bar" aria-hidden="true"></span>{t(`life.${how}`)}</li>)}
      </ul>
      {ERAS.map((era) => (
        <section class={`lt-era book-${era.book} book-mark`} id={`tid-${era.id}`} data-from={era.from} data-to={era.to} data-start={era.start}>
          <h2>{t(`life.era.${era.id}`)}</h2>
          <p class="lt-years">{era.id === 'adam' ? t('life.yearsAfter', { years: `0–${era.to - ADAM}` }) : yearsOf(t, era)}</p>
          <div class="lt-chart">
            <ol>{livesIn(era).filter(({ id }) => known(id)).map((life) => <Life era={era} life={life} name={names.get(life.id)!} />)}</ol>
            <span class="lt-now" hidden></span>
          </div>
          <div class="lt-at" hidden>
            <p><b data-year></b> <span data-count></span></p>
            <input type="range" min={era.from} max={era.to} value={era.start} aria-label={`${t('life.year')}: ${t(`life.era.${era.id}`)}`} />
          </div>
          {era.id === 'jesus' && <p class="lt-note"><WithVerses k="life.risen" at={{ a: [66, 1, 18] }} /></p>}
        </section>
      ))}
      <section class="lt-chain">
        <h2>{t('life.chain')}</h2>
        <p>{t('life.chainText')}</p>
        <ol>
          {chain.map((life, i) => {
            const next = chain[i + 1];
            const place = (year: number) => Math.round(((year - ADAM) / (end - ADAM)) * 1000) / 10;
            return (
              <li class={`lt-life is-told${place(life.from) > HALF ? ' is-late' : ''}`} data-life={life.id} style={`--from:${place(life.from)}%;--to:${Math.round((100 - place(life.to)) * 10) / 10}%`}>
                <a href={lhref(`/personer/${life.id}`)}>
                  <span class="lt-name">{names.get(life.id)}</span>
                  <span class="lt-bar"></span>
                </a>
                {next && <p>{`${names.get(life.id)} + ${names.get(next.id)}: ${t('life.together', { years: years(shared(life, next)!) })}`}</p>}
              </li>
            );
          })}
        </ol>
      </section>
      <p class="lt-note"><WithVerses k="life.reckoned" at={{ a: [1, 5, 0], b: [1, 11, 10, 32], c: [44, 7, 4] }} /></p>
      <dialog class="lt-card" aria-labelledby="lt-card-name">
        <button type="button" class="lt-close" data-close>{t('common.close')}</button>
        <h2 id="lt-card-name" tabindex={-1}></h2>
        <p data-when></p>
        <p data-risen></p>
        <p><a data-read></a></p>
        <div data-met><h3>{t('life.met')}</h3><ul></ul></div>
        <div data-also><h3>{t('life.also')}</h3><ul></ul></div>
      </dialog>
    </div>
  );
}
