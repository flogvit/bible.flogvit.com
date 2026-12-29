// The ten figures that explain a text (#409), each drawn on the server in the
// colours of the book it stands in. What changes when the reader drags or presses
// is in public/js/figures.js; without it every step stands on the page.
//
// `large` is for large text on a small screen: the letters in a drawing do not
// grow with the text around it, so the drawing gets larger ones.
import { raw } from 'hono/html';
import type { Child, FC } from 'hono/jsx';
import { OpenAtlas } from './atlas.tsx';
import { CITY_KM, cityMap, JOURNEYS, journeyMap, journeyOf } from '../lib/chapter-map.ts';
import { getBookInfoById } from '../lib/books-data.ts';
import { nameInFigure } from '../lib/figure-names.ts';
import type { FigureName } from '../lib/figures.ts';
import { ADAM, lifetimeOf } from '../lib/lifetimes.ts';
import { currentIntlTag, currentLocale, lhref, tCtx, type MessageKey } from '../lib/i18n.ts';
import { people } from '../lib/study-lists.ts';
import { verseRefBook, verseRefLabel, verseSpan } from '../lib/verse-ref-label.ts';
import { Face, Parts, PersonPicture } from './person.tsx';
import { TRIBES } from './tribe-signs.ts';
import { verseUrl } from './verse-display.tsx';

export interface FigureProps { chapter: number; large: boolean }

const number = (n: number) => new Intl.NumberFormat(currentIntlTag()).format(n);
const measure = (n: number, unit: string, unitDisplay: 'short' | 'long' = 'short') => new Intl.NumberFormat(currentIntlTag(), { style: 'unit', unit, unitDisplay }).format(n);

/** A text with links where it says {a}: the same sentence in every language, with the links where that language has them. */
function Text({ k, with: parts }: { k: MessageKey; with: Record<string, Child> }) {
  return <>{tCtx()(k).split(/\{(\w+)\}/).map((part, i) => (i % 2 ? parts[part] : part))}</>;
}

function Verse({ at: [book, chapter, from, to] }: { at: [number, number, number?, number?] }) {
  return <a href={lhref(verseUrl(getBookInfoById(book)!.short_name, chapter, from, to))}>{verseRefLabel(book, chapter, from, to)}</a>;
}

const Heading = ({ children }: { children?: Child }) => <h3 class="fig-title">{children}</h3>;

/** The people of a figure with the names the chapter has. */
async function named(ids: readonly string[], matthew = false) {
  const found = await people();
  return (id: string) => {
    const [person] = found([id]);
    if (!person) throw new Error(`No such person: ${id}`);
    return { person, name: nameInFigure(person, currentLocale(), matthew) };
  };
}

// ── 1 Samuel 17: how tall Goliath was ──

const CUBIT = 0.445;
const PX_PER_METRE = 86;
const GROUND = 322;
const up = (metres: number) => Math.round((GROUND - metres * PX_PER_METRE) * 10) / 10;

/** A whole person, to the ground: the pictures of the people end at the chest. */
const Body = ({ parts, head, front = [] }: { parts: string[]; head: string[]; front?: string[] }) => (
  <>
    <path d="M10 112C12 160 24 228 27 286H93C96 228 108 160 110 112Z" fill="var(--ro)" />
    <path d="M60 112H110C108 160 96 228 93 286H60Z" fill="var(--ro2)" />
    <path d="M34 286H54V297Q42 300 30 297Q30 290 34 286ZM66 286H86Q90 290 90 297Q78 300 66 297Z" fill="var(--sk2)" />
    <Parts ids={parts} />
    <g class="person-head"><Parts ids={head} /></g>
    <Parts ids={front} />
  </>
);

const Goliath: FC<FigureProps> = async ({ large }) => {
  const t = tCtx();
  const size = (px: number) => px * (large ? 1.35 : 1);
  const { name } = (await named(['goliat']))('goliat');
  const [tall, shorter] = [6.5 * CUBIT, 4.5 * CUBIT];
  const mark = (y: number, long: boolean) => <path d={`M22 ${y}H${long ? 38 : 32}`} class="fig-gold" />;
  return (
    <>
      <div class="fig-art">
        <svg class="art" viewBox="0 0 366 356" role="img" aria-label={t('fig.goliatAlt')}>
          <path d="M0 296C70 272 130 292 200 278S320 268 366 292V356H0Z" class="fig-deep" />
          {[0, 1, 2, 3, 4, 5, 6].map((n) => mark(up(n * CUBIT), n % 6 === 0))}
          {[1, 2, 3, 4, 5, 6].map((n) => <text x="44" y={up((n - 0.5) * CUBIT) + 4} font-size={size(12.5)}>{n}</text>)}
          <path d={`M22 ${GROUND}V${up(tall)}H38`} class="fig-gold" />
          <text x="44" y={up(6.25 * CUBIT) + 5} font-size={size(12.5)}>{t('fig.span')}</text>
          <path d={`M${large ? 104 : 88} ${up(tall)}H232`} class="fig-gold fig-dotted" />
          <path d={`M60 ${up(shorter)}H232`} class="fig-light fig-dotted" />
          <g class="person skin-2 hair-1 robe-rust cloth-brown" transform={`translate(150 ${GROUND}) scale(0.875) translate(-60 -302)`}>
            <path d="M97 100V300" stroke="#744a27" stroke-width="4.4" />
            <Body parts={['body-scales']} head={['head', 'hair-beard-full', 'hat-feathers']} front={['thing-spear-shield']} />
          </g>
          <g class="person skin-2 hair-2 robe-blue cloth-wool" transform={`translate(292 ${GROUND}) scale(0.53) translate(-60 -302)`}>
            <Body parts={['body-tunic']} head={['head', 'hair-short', 'hair-beard-short']} />
          </g>
          <text x="150" y="342" font-size={size(14)} text-anchor="middle">{name}</text>
          <text x="292" y="342" font-size={size(14)} text-anchor="middle">{measure(1.75, 'meter')}</text>
          <text x="238" y={up(tall) + 5} font-size={size(15)}>{measure(2.9, 'meter')}</text>
          <text x="238" y={up(shorter) + 5} font-size={size(12.5)}>{measure(2, 'meter')}</text>
        </svg>
      </div>
      <Heading>{t('fig.goliat')}</Heading>
      <p>{t('fig.goliatText')} <Verse at={[9, 17, 4, 7]} />.</p>
      <p class="fig-note">{t('fig.goliatNote')}</p>
    </>
  );
};

// ── Judges 7: three hundred men ──

const COLUMNS = 54;
const STEP = [6.44, 6.6] as const;
const COMING = 320;
/** The three that are left stand in the middle; the others leave from all over. */
const LEFT = [84, 134, 186];
const others = Array.from({ length: COMING }, (_, i) => (i * 197) % COMING).filter((i) => !LEFT.includes(i));
const GROUPS = [others.slice(0, 220), others.slice(220), LEFT];

const Gideon: FC<FigureProps> = ({ large }) => {
  const t = tCtx();
  const size = large ? 20 : 15;
  const steps = [32_000, 10_000, 300];
  const texts = [
    { title: t('fig.gideon1'), text: t('fig.gideon1Text', { n: number(32_000) }), at: [[7, 7, 1, 2]] },
    { title: t('fig.gideon2'), text: t('fig.gideon2Text', { n: number(22_000) }), at: [[7, 7, 3]] },
    { title: t('fig.gideon3'), text: t('fig.gideon3Text', { n: number(300), all: number(135_000) }), at: [[7, 7, 6, 7], [7, 8, 10]] },
  ] as { title: string; text: string; at: [number, number, number, number?][] }[];
  const label = (n: number) => t('fig.gideonMen', { n: number(n) });
  return (
    <div data-steps="2">
      <div class="fig-art">
        <svg viewBox="0 0 366 330" role="img" aria-label={`${t('fig.midian', { n: number(135_000) })}. ${label(300)}.`}>
          <defs>
            <pattern id="fig-army" x="9.2" y="36.7" width={STEP[0]} height={STEP[1]} patternUnits="userSpaceOnUse">
              <circle cx="3.2" cy="3.3" r="1.9" class="fig-pale" />
            </pattern>
          </defs>
          <rect y="222" width="366" height="108" class="fig-deep" />
          <text x="12" y="27" font-size={size}>{t('fig.midian', { n: number(135_000) })}</text>
          <rect x="9.2" y="36.7" width={COLUMNS * STEP[0]} height={25 * STEP[1]} fill="url(#fig-army)" opacity=".62" />
          {steps.map((n, i) => <text x="12" y="250" font-size={size} data-only={i}>{label(n)}</text>)}
          {GROUPS.map((group, i) => (
            <g class={`fig-men fig-men-${i}`}>
              {group.map((n) => (
                <circle cx={(12.4 + (n % COLUMNS) * STEP[0]).toFixed(1)} cy={(262 + Math.floor(n / COLUMNS) * STEP[1]).toFixed(1)} r="1.9" style={`transition-delay:${(n * 61) % 400}ms`} />
              ))}
            </g>
          ))}
        </svg>
      </div>
      <Steps label={t('fig.gideonLeft')} names={steps.map(number)} />
      {texts.map(({ title, text, at }, i) => (
        <div data-only={i}>
          <Heading>{title}</Heading>
          <p>{text}{at.map((ref) => <> <Verse at={ref} /></>)}</p>
        </div>
      ))}
      <p class="fig-note">{t('fig.gideonNote')}</p>
    </div>
  );
};

/** Buttons that choose what stands above and below them. */
const Steps = ({ label, names }: { label: string; names: string[] }) => (
  <div class="fig-steps" role="group" aria-label={label}>
    {names.map((name, i) => <button type="button" data-step={i}>{name}</button>)}
  </div>
);

// ── Genesis 5: who lived at the same time ──

/** Years after Adam: born, dead. The ten of the chapter are the first of the whole Bible's. */
export const LIVES: [id: string, born: number, died: number][] = ['adam', 'set', 'enosj', 'kenan', 'mahalalel', 'jared', 'enok', 'metusalem', 'lamek-metusalems-sonn', 'noah'].map((id) => {
  const { from, to } = lifetimeOf(id)!;
  return [id, from - ADAM, to - ADAM];
});
export const FLOOD = 1656;
const yearAt = (year: number) => Math.round((14 + (year * 338) / 2010) * 10) / 10;

const Lives: FC<FigureProps> = async ({ large }) => {
  const t = tCtx();
  const find = await named(LIVES.map(([id]) => id));
  const size = (px: number) => px * (large ? 1.3 : 1);
  const year = (n: number) => t('fig.levetidYear', { n });
  const now = 900;
  const isAlive = (born: number, died: number) => born <= now && now < died;
  const lives = LIVES.map(([id, born, died], i) => {
    const x = yearAt(born);
    return { name: find(id).name, born, died, x, y: 20 + i * 35, width: Math.round((yearAt(died) - x) * 10) / 10 };
  });
  const alive = lives.filter(({ born, died }) => isAlive(born, died));
  const flood = t('fig.flood');
  return (
    <div data-lives data-heading={t('fig.levetidAlive')}>
      <div class="fig-art">
        <svg viewBox="0 0 366 410" role="img" aria-label={lives.map(({ name, born, died }) => `${name} ${died - born}`).join(', ')}>
          <rect x={yearAt(FLOOD)} width={366 - yearAt(FLOOD)} height="410" class="fig-deep" />
          <path d={`M${yearAt(FLOOD)} 0V410`} class="fig-light" />
          {lives.map(({ born, died, x, y, width }) => (
            <g class={`fig-life${isAlive(born, died) ? ' is-alive' : ''}`}>
              <rect x={x} y={y} width={width} height="25" rx="12.5" class="fig-middle" />
              <rect x={x} y={y} width={width} height="25" rx="12.5" class="fig-now" />
            </g>
          ))}
          <g data-now style={`transform:translateX(${yearAt(now)}px)`}><path d="M0 8V384" class="fig-white" /><circle cy="8" r="4.5" class="fig-white" /></g>
          {lives.map(({ born, died, x, y, width, name }) => {
            const short = width < 80;
            return (
              <g class={`fig-life${isAlive(born, died) ? ' is-alive' : ''}`} data-name={name} data-born={born} data-died={died}>
                <text x={x + 11} y={y + 17.5} font-size={size(13.5)}>{name}</text>
                <text x={short ? x + Math.max(width, 11 + name.length * size(13.5) * 0.6) + 8 : x + width - 10} y={y + 17.5} font-size={size(12.5)} text-anchor={short ? 'start' : 'end'} class={short ? 'fig-beside' : undefined}>{died - born}</text>
              </g>
            );
          })}
          {(large ? [0, 1000] : [0, 500, 1000]).map((n) => <text x={yearAt(n)} y="400" font-size={size(12)} class="fig-quiet">{year(n)}</text>)}
          <text x={(yearAt(FLOOD) + 366) / 2} y="400" text-anchor="middle" font-size={Math.min(size(12), 66 / (flood.length * 0.68))}>{flood}</text>
        </svg>
      </div>
      <input type="range" min="0" max="2005" value={now} aria-label={t('fig.levetidSlider')} />
      <Heading>{t('fig.levetidAlive', { year: now, n: alive.length, all: LIVES.length })}</Heading>
      <p data-alive>{alive.map(({ name, born }) => `${name} (${now - born})`).join(', ')}</p>
      <p class="fig-note">{t('fig.levetidAge')} <Text k="fig.levetidNote" with={{ a: <Verse at={[1, 5]} />, b: <Verse at={[1, 7, 6]} /> }} /></p>
      <p><a href={lhref('/tidslinje/samtidige')}>{t('life.whole')}</a></p>
    </div>
  );
};

// ── Numbers 2: the camp ──

const Camp: FC<FigureProps> = async ({ large }) => {
  const t = tCtx();
  const find = await named(TRIBES.map(({ id }) => id));
  const size = (px: number) => px * (large ? 1.28 : 1);
  const all = TRIBES.reduce((sum, { men }) => sum + men, 0);
  const levites = (id: string) => find(id).name;
  return (
    <>
      <div class="fig-art">
        <svg class="art" viewBox="0 0 366 536" role="img" aria-label={`${t('fig.leiren')}: ${TRIBES.map(({ id, men }) => `${find(id).name} ${number(men)}`).join(', ')}`}>
          <rect x="104" y="146" width="158" height="238" rx="16" class="fig-deep" />
          <g transform="translate(0 54)">
            <rect x="138" y="180" width="90" height="62" rx="3" class="fig-court" />
            <path d="M147 190H186V232H147Z" class="fig-pale" />
            <path d="M147 211H186V232H147Z" fill="#ddd2bb" />
            <path d="M160 190V232" stroke="var(--d)" stroke-width="1.6" />
            <circle cx="207" cy="211" r="5" fill="var(--g)" />
            <path d="M155 186C151 176 159 172 155 162C163 166 165 178 159 186" class="fig-smoke" />
          </g>
          <text x="183" y="174" font-size={size(12.5)} text-anchor="middle">{levites('merari-levis-sonn')}</text>
          <text x="183" y="370" font-size={size(12.5)} text-anchor="middle">{levites('kehat')}</text>
          <text transform="translate(124 265) rotate(-90)" font-size={size(12.5)} text-anchor="middle">{levites('gersjon')}</text>
          <text transform="translate(246 265) rotate(90)" font-size={size(12.5)} text-anchor="middle">{levites('moses')}, {levites('aron')}</text>
          {TRIBES.map(({ id, x, y, men, sign }) => {
            // The area is the number of men.
            const half = Math.round(Math.sqrt(men) * 1.2814) / 10, inner = half * 0.72;
            return (
              <g transform={`translate(${x} ${y})`} class={`fig-tribe${id === 'juda' ? ' fig-first' : ''}`}>
                <rect x={-half} y={-half} width={half * 2} height={half * 2} rx="10" />
                <svg x={-inner} y={-inner} width={inner * 2} height={inner * 2} viewBox="-20 -20 40 40" overflow="visible" stroke-linecap="round" stroke-linejoin="round">{raw(sign)}</svg>
                <text y={half + (large ? 15 : 13.5)} font-size={size(12.5)} text-anchor="middle">{find(id).name}</text>
                <text y={half + (large ? 29.5 : 27)} font-size={size(11.5)} text-anchor="middle" class="fig-quiet">{number(men)}</text>
              </g>
            );
          })}
          <text x="183" y="14" font-size={size(11)} text-anchor="middle" class="fig-quiet">{t('fig.north').toUpperCase()}</text>
          <text x="183" y="528" font-size={size(11)} text-anchor="middle" class="fig-quiet">{t('fig.south').toUpperCase()}</text>
        </svg>
      </div>
      <Heading>{t('fig.leiren')}</Heading>
      <p>{t('fig.leirenText')}</p>
      <p class="fig-note"><Text k="fig.leirenNote" with={{ n: number(all), a: <Verse at={[1, 49]} />, b: <Verse at={[5, 33]} />, c: <Verse at={[4, 3]} /> }} /></p>
    </>
  );
};

// ── 1 and 2 Kings: the kings after Solomon ──

type Reign = [id: string, how: number, unit: 'year' | 'month' | 'day', from: [book: number, chapter: number, verse: number], right?: true];
export const ISRAEL: Reign[] = [
  ['jeroboam-i', 22, 'year', [11, 14, 20]], ['nadab-jeroboams-sonn-konge-over-israel', 2, 'year', [11, 15, 25]], ['basja', 24, 'year', [11, 15, 33]],
  ['ela-basjas-sonn', 2, 'year', [11, 16, 8]], ['simri', 7, 'day', [11, 16, 15]], ['omri', 12, 'year', [11, 16, 23]], ['akab', 22, 'year', [11, 16, 29]],
  ['akasja-akabs-sonn-konge-av-israel', 2, 'year', [11, 22, 52]], ['joram-akabs-sonn', 12, 'year', [12, 3, 1]], ['jehu', 28, 'year', [12, 10, 36]],
  ['joakas-jehus-sonn', 17, 'year', [12, 13, 1]], ['joas-israel', 16, 'year', [12, 13, 10]], ['jeroboam-ii', 41, 'year', [12, 14, 23]],
  ['sakarja-jeroboams-sonn', 6, 'month', [12, 15, 8]], ['sjallum', 1, 'month', [12, 15, 13]], ['menakem', 10, 'year', [12, 15, 17]],
  ['pekahja', 2, 'year', [12, 15, 23]], ['pekah', 20, 'year', [12, 15, 27]], ['hosea-konge', 9, 'year', [12, 17, 1]],
];
export const JUDAH: Reign[] = [
  ['rehabeam', 17, 'year', [11, 14, 21]], ['abia', 3, 'year', [11, 15, 2]], ['asa', 41, 'year', [11, 15, 10], true], ['josjafat', 25, 'year', [11, 22, 42], true],
  ['joram-juda', 8, 'year', [12, 8, 17]], ['akasja-jorams-sonn', 1, 'year', [12, 8, 26]], ['atalja', 6, 'year', [12, 11, 3]], ['joasj', 40, 'year', [12, 12, 2], true],
  ['amasja-joas-sonn', 29, 'year', [12, 14, 2], true], ['asarja', 52, 'year', [12, 15, 2], true], ['jotam-ussias-sonn', 16, 'year', [12, 15, 33], true],
  ['akas', 16, 'year', [12, 16, 2]], ['hiskia', 29, 'year', [12, 18, 2], true], ['manasse-juda', 55, 'year', [12, 21, 1]], ['amon', 2, 'year', [12, 21, 19]],
  ['josjia', 31, 'year', [12, 22, 1], true], ['joakas-josias-sonn', 3, 'month', [12, 23, 31]], ['jojakim', 11, 'year', [12, 23, 36]],
  ['jojakin', 3, 'month', [12, 24, 8]], ['sidkia-josias-sonn', 11, 'year', [12, 24, 18]],
];

const Kings: FC<FigureProps> = async () => {
  const t = tCtx();
  const find = await named([...ISRAEL, ...JUDAH].map(([id]) => id));
  const column = (title: string, kings: Reign[], end: string) => (
    <section>
      <h4>{title}</h4>
      <ul>
        {kings.map(([id, how, unit, from, right]) => {
          const { person, name } = find(id);
          return (
            <li>
              <a class={`fig-king${right ? ' fig-right' : ''}`} href={lhref(`/personer/${id}`)} title={verseRefLabel(...from)}>
                <PersonPicture id={id} book={person.book} cls="person-round" />
                <span>
                  <b>{name}</b>
                  <span class="fig-reign"><i style={`width:${unit === 'year' ? Math.max(4, Math.round(how * 1.25)) : 4}px`} />{measure(how, unit, 'long')}</span>
                  {right && <span class="sr-only">. {t('fig.didRight')}</span>}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <p>{end}</p>
    </section>
  );
  return (
    <>
      <div class="fig-art fig-kings">
        {column(t('fig.israel'), ISRAEL, t('fig.israelFalls'))}
        {column(t('fig.judah'), JUDAH, t('fig.judahFalls'))}
      </div>
      <Heading>{t('fig.kongeneHead', { n: ISRAEL.length + JUDAH.length })}</Heading>
      <p>{t('fig.kongeneText')}</p>
      <p class="fig-note">{t('fig.kongeneNote')}</p>
    </>
  );
};

// ── Matthew 1: the family of Jesus ──

/** «father+mother» where Matthew names her too. */
export const GENERATIONS = [
  'abraham isak jakob-israel juda+tamar-juda peres hesron ram-hesrons-sonn amminadab nahsjon salmon+rahab boas+rut obed isai david+batseba',
  'salomo rehabeam abia asa josjafat joram-juda asarja jotam-ussias-sonn akas hiskia manasse-juda amon josjia jojakin',
  'sjealtiel serubabel abiud eljakim-abiuds-sonn asor-eljakims-sonn sadok-asors-sonn akim eliud eleasar-jesu-forfader matthan jakob-jesu-bestefar josef-marias-mann+maria-jesu-mor jesus',
].map((line) => line.split(' ').map((pair) => pair.split('+')));

const Ancestors: FC<FigureProps> = async () => {
  const t = tCtx();
  const find = await named(GENERATIONS.flat(2), true);
  return (
    <>
      <div class="fig-art fig-ancestors">
        {GENERATIONS.map((part, i) => (
          <section>
            <h4>{t(`fig.slekten${i + 1}` as MessageKey)}</h4>
            <ul>
              {part.map((pair) => (
                <li class={['abraham', 'david', 'jesus'].includes(pair[0]!) ? 'fig-chief' : undefined}>
                  {pair.map((id) => {
                    const { person, name } = find(id);
                    return <a href={lhref(`/personer/${id}`)}><PersonPicture id={id} book={person.book} cls="person-round" /><span>{name}</span></a>;
                  })}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <Heading>{t('fig.slektenHead')}</Heading>
      <p>{t('fig.slektenText')}</p>
      <p class="fig-note"><Text k="fig.slektenNote" with={{ a: <Verse at={[40, 1, 17]} /> }} /></p>
    </>
  );
};

// ── Matthew 18: ten thousand talents ──

const DENARII = 6000;
/** One dot is what the fellow servant owes: a hundred denarii. */
const DOTS = (10_000 * DENARII) / 100;

const Debt: FC<FigureProps> = () => {
  const t = tCtx();
  const all = number(DOTS);
  return (
    <div data-debt={DOTS}>
      <div class="fig-art fig-small-debt">
        <h4>{t('fig.gjeldenSmall')}</h4>
        <p>{t('fig.gjeldenSmallText')}</p>
        <div aria-hidden="true"><span /></div>
      </div>
      <h4 class="fig-own">{t('fig.gjeldenBig')}</h4>
      <div class="fig-debt" tabindex={0} role="region" aria-label={t('fig.gjeldenDots', { n: all })}>
        <div class="fig-dots" />
        <p>{t('fig.gjeldenOver')}</p>
      </div>
      <div class="fig-way" aria-hidden="true"><span /></div>
      <div data-only="0"><Heading>{t('fig.gjelden1')}</Heading><p>{t('fig.gjelden1Text', { all })}</p></div>
      <div data-only="1" hidden><Heading>{t('fig.gjelden1')}</Heading><p data-seen={t('fig.gjelden2Text', { n: '{n}', all })} /></div>
      <div data-only="2"><Heading>{t('fig.gjelden3')}</Heading><p>{t('fig.gjelden3Text', { all })}</p></div>
      <p class="fig-note"><Text k="fig.gjeldenNote" with={{ n: number(DENARII), a: <Verse at={[40, 20, 2]} /> }} /></p>
    </div>
  );
};

// ── Mark 15: Good Friday hour by hour ──

const HOURS: [hour: number, from: number, to?: number][] = [[6, 1], [9, 25], [12, 33], [15, 34, 38], [18, 42, 46]];
const hourAt = (hour: number) => 28 + ((hour - 6) * 310) / 12;

const GoodFriday: FC<FigureProps> = ({ large }) => {
  const t = tCtx();
  const arc = Array.from({ length: 25 }, (_, i) => [28 + (i * 310) / 24, 150 - 104 * Math.sin((i * Math.PI) / 24)]);
  return (
    <div data-friday data-sky="dark">
      <div class="fig-art">
        <svg viewBox="0 0 366 232" role="img" aria-label={t('fig.langfredag')}>
          <rect width="366" height="232" class="fig-sky" />
          <rect x={hourAt(12)} width={hourAt(15) - hourAt(12)} height="232" fill="#1a1530" opacity=".82" />
          <path d={arc.map(([x, y], i) => `${i ? 'L' : 'M'}${x!.toFixed(1)} ${y!.toFixed(1)}`).join('')} class="fig-arc" />
          <circle r="17" class="fig-sun" style="transform:translate(183px,46px)" />
          <path d="M0 176C70 166 120 150 170 148C220 146 290 168 366 172V232H0Z" class="fig-deep" />
          <path d="M178 150V104M165 118H191M154 153V120M145 130H163M202 153V120M193 130H211" class="fig-crosses" />
          {HOURS.map(([hour]) => <><path d={`M${hourAt(hour)} 196v7`} class="fig-white" /><text x={hourAt(hour)} y={large ? 223 : 219} font-size={large ? 17 : 12.5} text-anchor="middle">{hour}</text></>)}
        </svg>
      </div>
      <input type="range" min="6" max="18" step="0.25" value="12" aria-label={t('fig.clock')} />
      <ol class="fig-hours">
        {HOURS.map(([hour, from, to]) => (
          <li>
            <button type="button" data-hour={hour}>
              <b>{String(hour).padStart(2, '0')}</b>
              <span><small>{t(`fig.hour${hour}` as MessageKey)}</small>{t(`fig.hour${hour}Text` as MessageKey)}</span>
            </button>
            <Verse at={[41, 15, from, to]} />
          </li>
        ))}
      </ol>
      <Heading>{t('fig.langfredagHead')}</Heading>
      <p class="fig-note"><Text k="fig.langfredagNote" with={{ a: <Verse at={[43, 19, 14]} /> }} /></p>
    </div>
  );
};

// ── Acts 13–28: Paul's journeys ──

const Journeys: FC<FigureProps> = async ({ chapter, large }) => {
  const t = tCtx();
  const found = await people();
  const locale = currentLocale();
  const say = (i: number, what: '' | 'Head' | 'Text', params?: Record<string, string | number>) => t(`fig.reise${i + 1}${what}` as MessageKey, params);
  return (
    <div data-steps={journeyOf(chapter)}>
      {JOURNEYS.map((_, i) => (
        <div class="fig-art" data-only={i}>{raw(journeyMap(i, locale, { large, label: `${say(i, '')}: ${say(i, 'Head')}` }))}<OpenAtlas /></div>
      ))}
      <Steps label={t('fig.reiseneWhich')} names={JOURNEYS.map((_, i) => say(i, ''))} />
      {JOURNEYS.map(({ from, to, km, people: ids }, i) => {
        const span = { startChapter: from[0], startVerse: from[1], endChapter: to[0], endVerse: to[1] };
        // A journey of whole chapters is «Acts 13–14».
        const where = i === 0 || i === 3 ? `${from[0]}–${to[0]}` : verseSpan(span);
        return (
          <div data-only={i}>
            <Heading>{say(i, 'Head')}</Heading>
            <p>
              {say(i, 'Text', { km: measure(km, 'kilometer'), n: 276 })}{' '}
              <a class="fig-where" href={lhref(verseUrl(getBookInfoById(44)!.short_name, from[0], from[1] > 1 ? from[1] : undefined))}>{verseRefBook(44)} {where}</a>
            </p>
            <div class="fig-company">{found(ids).map((person) => <Face person={person} />)}</div>
            <p class="fig-note">{i < 3 && `${t('fig.reiseneHome')} `}{t('fig.mapFrom')}</p>
          </div>
        );
      })}
    </div>
  );
};

// ── Revelation 21: the new Jerusalem ──

const City: FC<FigureProps> = ({ large }) => {
  const t = tCtx();
  return (
    <>
      <div class="fig-art">{raw(cityMap(currentLocale(), { large, label: t('fig.byen') }))}<OpenAtlas /></div>
      <Heading>{t('fig.byenHead')}</Heading>
      <p>{t('fig.byenText', { km: measure(CITY_KM, 'kilometer') })} <Verse at={[66, 21, 16]} /></p>
      <p class="fig-note"><Text k="fig.byenNote" with={{ a: <Verse at={[66, 21, 13]} /> }} /> {t('fig.mapFrom')}</p>
    </>
  );
};

/** Every figure but the map, which is in routes/pages/figures.tsx with the text of its chapter. */
export const DRAWN: Record<Exclude<FigureName, 'kart'>, FC<FigureProps>> = {
  goliat: Goliath, gideon: Gideon, levetid: Lives, leiren: Camp, kongene: Kings, slekten: Ancestors, gjelden: Debt, langfredag: GoodFriday, reisene: Journeys, byen: City,
};
