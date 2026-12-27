// /changes — endringsloggen som SIDE.
//
// `RELEASE.md` skrives ved hver deploy, men fram til nå fantes den bare i
// repoet: en logg ingen leser kan nå er ikke en logg. Sida rendrer fila direkte,
// så det finnes ingen andre kilde å holde i synk.
//
// Innholdet er ENGELSK på alle åtte språk, med vilje (portal/I18N.md: engelsk er
// basespråket, og changelog-tekst er nettopp der oversettelse kan komme senere).
// Derfor bærer innholdsblokka `lang="en"` — uten det leser en skjermleser
// engelsk tekst med tysk uttale, og norsk-vakta ville med rette klaget.

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { Layout } from '../../views/layout.tsx';
import { CARDS_CSS, CardPage, Fold, Folds } from '../../views/cards.tsx';
import { banded, Cover } from '../../views/cover.tsx';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { layoutProps, tFor, lhref, currentIntlTag } from '../../lib/i18n.ts';
import { absoluteUrl } from '../../lib/site-url.ts';

const r = new Hono<AppEnv>();

/** Én post i loggen: «## 2026-07-29 — Tittel» + kategorier under. */
interface Entry {
  date: string;
  title: string;
  sections: { heading: string; items: string[] }[];
}

/**
 * Egen, minimal parser framfor `views/markdown.tsx`.
 *
 * To grunner, begge reelle: den generelle rendreren kjører ALL tekst gjennom
 * `InlineRefs`, som ville laget bibelreferanse-lenker av tilfeldige ord i en
 * changelog, og den behandler hver linje som et eget avsnitt — loggen har
 * ombrukne linjer, som da ville blitt ett `<p>` per linje.
 */
export function parseReleaseNotes(markdown: string): Entry[] {
  const entries: Entry[] = [];
  let entry: Entry | null = null;
  let section: { heading: string; items: string[] } | null = null;
  let item: string[] | null = null;

  const flushItem = () => {
    if (item && section) section.items.push(item.join(' '));
    item = null;
  };
  const flushSection = () => {
    flushItem();
    if (section && entry && section.items.length) entry.sections.push(section);
    section = null;
  };

  for (const raw of markdown.split('\n')) {
    const line = raw.trimEnd();

    const head = line.match(/^##\s+(\S+)\s*(?:—|-)\s*(.*)$/);
    if (head) {
      flushSection();
      if (entry) entries.push(entry);
      entry = { date: head[1]!, title: head[2]!.trim(), sections: [] };
      continue;
    }
    if (!entry) continue; // preamble før første post

    const bold = line.match(/^\*\*(.+)\*\*$/);
    if (bold) {
      flushSection();
      section = { heading: bold[1]!, items: [] };
      continue;
    }

    const li = line.match(/^-\s+(.*)$/);
    if (li) {
      flushItem();
      item = [li[1]!];
      continue;
    }
    // Fortsettelseslinje i et punkt (loggen er ombrukket på ~80 tegn).
    if (item && line.startsWith('  ')) {
      item.push(line.trim());
      continue;
    }
    if (!line.trim()) flushItem();
  }
  flushSection();
  if (entry) entries.push(entry);
  return entries;
}

/**
 * `**fet**` og `*kursiv*` inne i et punkt. Uten dette rendres stjernene
 * bokstavelig — «links to *your* chapter» sto med stjerner på sida.
 */
/**
 * En bokstav som blir NEVNT, ikke brukt, er SITERT NORSK.
 *
 * Loggen er engelsk, men den beskriver et produkt der norske bokstaver i
 * adresser er en tilbakevendende sak (#46, #61, #80, #84). En ærlig post om dem
 * må kunne skrive hvilken bokstav det gjelder — «Links to people with æ, ø or å
 * in their names» — og norsk-vakta (invariant 2) leser hvert slikt token som
 * norsk tekst på `/en/`. Deployen sto derfor stille: testporten er merge- og
 * deploy-porten, og fire kort lå bak den. Se #88.
 *
 * `NORDIC_PROPER` er feil sted — den er for EGENNAVN, og `æ` er ikke et
 * egennavn. Riktig mekanisme er repoets egen, dokumentert i CLAUDE.md: unntaket
 * uttrykkes I HTML-EN, ikke i testen, med `lang="nb"` for sitert norsk.
 *
 * REGELEN ER TOKENET, IKKE TEGNET. Bare en bokstav som står ALENE — omgitt av
 * ikke-bokstaver — merkes. Et norsk ORD har flere bokstaver og fanges som før,
 * så vakta er like sterk mot det den finnes for. Merk at `å` også ER et norsk
 * ord (infinitivsmerket); i en engelsk setning står det aldri alene som ord, og
 * en glemt oversettelse ville uansett dratt med seg ordene rundt.
 */
export function namedLetterParts(text: string): unknown[] {
  const out: unknown[] = [];
  const re = /(?<!\p{L})([æøåÆØÅ])(?!\p{L})/gu;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(<span lang="nb">{m[1]}</span>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function Inline({ text }: { text: string }) {
  const parts: unknown[] = [];
  let last = 0;
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(...namedLetterParts(text.slice(last, m.index)));
    const inner = namedLetterParts(m[1] ?? m[2] ?? '') as never;
    parts.push(m[1] ? <strong>{inner}</strong> : <em>{inner}</em>);
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(...namedLetterParts(text.slice(last)));
  return <>{parts as never}</>;
}

/** Fila leses én gang; den endrer seg bare når et nytt image rulles ut. */
let cached: Entry[] | null = null;

async function releaseNotes(): Promise<Entry[]> {
  if (cached) return cached;
  try {
    cached = parseReleaseNotes(await Bun.file('./RELEASE.md').text());
  } catch {
    // Mangler fila (f.eks. et image bygget før den ble lagt inn), er tom
    // logg riktigere enn en 500.
    cached = [];
  }
  return cached;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat(currentIntlTag(), {
      day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
    }).format(new Date(`${iso}T00:00:00Z`));
  } catch {
    return iso;
  }
}

/** What a reader of the site can see: the technical points are in RELEASE.md. */
const forReaders = (entries: Entry[]): Entry[] =>
  entries
    .map((e) => ({ ...e, sections: e.sections.filter((s) => s.heading !== 'Behind the scenes') }))
    .filter((e) => e.sections.length > 0);

const NEWEST = 10;

function formatMonth(month: string): string {
  return new Intl.DateTimeFormat(currentIntlTag(), { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-01T00:00:00Z`));
}

/** The post that says every book has a cover shows some of them. */
const SHOWS_COVERS = 'Every book has its own cover and its own colour';
const SOME_COVERS = [1, 8, 19, 24, 32, 43, 50, 66];

function EntryBlock({ entry }: { entry: Entry }) {
  return (
    <article class="changes-entry">
      <time class="changes-date" datetime={entry.date}>{formatDate(entry.date)}</time>
      <h2 lang="en">{namedLetterParts(entry.title) as never}</h2>
      {entry.title === SHOWS_COVERS && (
        <div class="changes-covers" aria-hidden="true">{SOME_COVERS.map((book) => <Cover book={book} />)}</div>
      )}
      {entry.sections.map((section) => (
        <section class="changes-section">
          <h3 lang="en">{section.heading}</h3>
          <ul>
            {section.items.map((line) => <li lang="en"><Inline text={line} /></li>)}
          </ul>
        </section>
      ))}
    </article>
  );
}

r.get('/changes', async (c) => {
  const t = tFor(c);
  const entries = forReaders(await releaseNotes());
  const months = Map.groupBy(entries.slice(NEWEST), (e) => e.date.slice(0, 7));

  return c.html(
    <Layout {...layoutProps(c)} wide {...banded({ book: PAGE_BOOK.changes, title: t('ch.title'), sub: t('ch.newest') })}
      title={`${t('ch.title')} — FLOGVIT.bible`}
      description={t('ch.meta')}
      styles={[CARDS_CSS, 'changes.css']}
      canonical={absoluteUrl(lhref('/changes'))}
    >
      <CardPage>
        <p class="card-prose">{t('ch.intro')}</p>
        <p class="card-prose card-small">{t(entries.length === 0 ? 'ch.empty' : 'ch.englishOnly')}</p>
        {entries.slice(0, NEWEST).map((entry) => (
          <div class="set-card"><EntryBlock entry={entry} /></div>
        ))}
        {months.size > 0 && (
          <div class="changes-months">
            <Folds>
              {[...months].map(([month, list]) => (
                <Fold name={formatMonth(month)} line={t('ch.count', { n: list.length })}>
                  {list.map((entry) => (
                    <EntryBlock entry={entry} />
                  ))}
                </Fold>
              ))}
            </Folds>
          </div>
        )}
      </CardPage>
    </Layout>,
  );
});

export default r;
