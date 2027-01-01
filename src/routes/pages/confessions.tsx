// The confessions of the churches (#668): /bekjennelser has all of them, /bekjennelser/:id one,
// and /bekjennelser/side-om-side what each says about the same thing.

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { getConfessions, isNamed, partId, SUBJECTS, TRADITIONS, type Confession, type ConfessionPart } from '../../lib/confessions.ts';
import { CONFESSIONS_PATH, SIDE_BY_SIDE_PATH, subjectPath } from '../../lib/confessions-path.ts';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { relFor } from '../../lib/crawl.ts';
import { layoutProps, lhref, tCtx, tFor } from '../../lib/i18n.ts';
import { chapterReader, passages, type Passage } from '../../lib/passages.ts';
import { verseListLabel } from '../../lib/verse-ref-label.ts';
import { ContentsAside, ContentsBar, CONTENTS_JS, type Entry } from '../../views/contents-bar.tsx';
import { banded } from '../../views/cover.tsx';
import { DETAIL_SCRIPTS, DETAIL_STYLES, Paragraphs, PassageText } from '../../views/detail.tsx';
import { FELLES_CSS, FELLES_JS, LinkRow } from '../../views/felles.tsx';
import { Layout } from '../../views/layout.tsx';

const r = new Hono<AppEnv>();
const CSS = 'confessions.css';
const partsOf = (c: Confession) => c.sections.flatMap((s) => s.parts);
const subjectsIn = (all: Confession[]) => SUBJECTS.filter((subject) => all.some((c) => partsOf(c).some((p) => p.subject === subject)));
const byTradition = (all: Confession[]) => TRADITIONS.map((tradition) => ({ tradition, own: all.filter((one) => one.tradition === tradition) })).filter(({ own }) => own.length);

r.get(CONFESSIONS_PATH, async (c) => {
  const t = tFor(c);
  const all = await getConfessions();
  return c.html(
    <Layout {...layoutProps(c)} {...banded({ book: PAGE_BOOK.confessions, title: t('conf.name'), sub: t('conf.sub') })}
      wide title={`${t('conf.title')} — FLOGVIT.bible`} description={t('conf.meta')} styles={[FELLES_CSS, CSS]} scripts={[FELLES_JS]}>
      <div class="fl-page">
        <p class="cf-lead">{t('conf.lead')}</p>
        <div class="fl-list cf-compare"><LinkRow path={SIDE_BY_SIDE_PATH} name={t('conf.side')} line={t('conf.sideLead')} /></div>
        {byTradition(all).map(({ tradition, own }) => (
          <section class="fl-section">
            <h2 class="fl-section-title">{t(`conf.of.${tradition}`)}</h2>
            <div class="fl-list">
              {own.map((one) => <LinkRow path={`${CONFESSIONS_PATH}/${one.id}`} name={one.title} line={one.when} />)}
            </div>
          </section>
        ))}
        <section class="fl-section">
          <h2 class="fl-section-title">{t('conf.subjects')}</h2>
          <div class="fl-chips cf-subjects">
            {subjectsIn(all).map((subject) => <a class="fl-chip" href={lhref(subjectPath(subject))}>{t(`conf.about.${subject}`)}</a>)}
          </div>
        </section>
      </div>
    </Layout>,
  );
});

/** What is said in the West, where it differs. */
function West({ part }: { part: ConfessionPart }) {
  return part.west ? <p class="cf-west"><b>{tCtx()('conf.west')}:</b> {part.west}</p> : null;
}

/** What stands above a part: its heading, and the question it answers. */
function Above({ part, id }: { part: ConfessionPart; id?: string }) {
  return <>{part.heading && <h3 class="cf-heading" id={id}>{part.heading}</h3>}{part.question && <p class="cf-question">{part.question}</p>}</>;
}

/** Longer than this is a paragraph of its own, and not a sentence among others. */
const PARAGRAPH = 300;

/** The sentences that follow each other, as one text each. What has a heading or a question stands by itself, and so does a whole paragraph. */
const texts = (one: Confession, subject: string) => {
  const all = partsOf(one), runs: ConfessionPart[][] = [];
  all.forEach((part, i) => {
    if (part.subject !== subject) return;
    const before = all[i - 1];
    if (before?.subject === subject && !part.heading && !part.question && Math.max(before.text.length, part.text.length) <= PARAGRAPH) runs.at(-1)!.push(part);
    else runs.push([part]);
  });
  return runs;
};

/** What is read at once in a column. The rest of a long answer is there for the one who opens it. */
const AT_ONCE = 1500;
const atOnce = (runs: ConfessionPart[][]) => {
  let length = 0;
  const n = runs.findIndex((run, i) => { length += run.reduce((sum, p) => sum + p.text.length, 0); return i > 0 && length > AT_ONCE; });
  return n < 0 ? runs.length : n;
};

/** `verses`: those of each run, where the page has them. */
function Said({ runs, verses }: { runs: ConfessionPart[][]; verses?: Passage[][] }) {
  return <>{runs.map((run, i) => <><Above part={run[0]!} /><p>{run.map((p) => p.text).join(' ')}</p>{run.map((p) => <West part={p} />)}{verses && <Verses texts={verses[i]!} />}</>)}</>;
}

/** How many stand beside each other at first. */
const AT_FIRST = 3;
/** More than these, and the columns are too narrow to read. */
const AT_MOST = 4;

r.get(SIDE_BY_SIDE_PATH, async (c) => {
  const t = tFor(c);
  const all = await getConfessions();
  const asked = c.req.query('med')?.split(',') ?? [];
  const some = all.filter((one) => asked.includes(one.id)).slice(0, AT_MOST);
  const chosen = some.length ? some : all.slice(0, AT_FIRST);
  const ids = chosen.map((one) => one.id);
  /** The address with this one added, or taken out. The last one stays. */
  const toggled = (id: string) => {
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    return `${SIDE_BY_SIDE_PATH}?med=${(next.length ? next : ids).join(',')}`;
  };
  const rows = SUBJECTS.map((subject) => ({ subject, said: chosen.map((one) => texts(one, subject)) })).filter((row) => row.said.some((s) => s.length));
  const foreign = chosen[0]?.language !== layoutProps(c).locale;

  return c.html(
    <Layout {...layoutProps(c)} {...banded({ book: PAGE_BOOK.confessions, title: t('conf.side'), back: { href: CONFESSIONS_PATH, label: t('conf.name') } })}
      wide noindex={asked.length > 0} title={`${t('conf.title')}: ${t('conf.side').toLocaleLowerCase()} — FLOGVIT.bible`} description={t('conf.sideMeta')} styles={[FELLES_CSS, CSS]} scripts={[FELLES_JS, CONTENTS_JS]}>
      <div class="cf-page" style={`--cf-n: ${chosen.length}`}>
        <nav class="cf-choose" aria-labelledby="cf-choose">
          <p id="cf-choose">{t('conf.choose', { n: AT_MOST })}</p>
          {byTradition(all).map(({ tradition, own }) => (
            <div>
              <h2>{t(`conf.of.${tradition}`)}</h2>
              <div class="fl-chips">
                {own.map((one) => ids.length === AT_MOST && !ids.includes(one.id)
                  ? <span class="fl-chip is-full">{one.title}</span>
                  : <a class="fl-chip" href={lhref(toggled(one.id))} rel={relFor(toggled(one.id))} aria-current={ids.includes(one.id) ? 'true' : undefined}>{one.title}</a>)}
              </div>
            </div>
          ))}
        </nav>
        <ContentsBar name={t('conf.side')} entries={rows.map(({ subject }) => ({ id: subject, title: t(`conf.about.${subject}`) }))} />
        {rows.map(({ subject, said }) => (
          <section class={said.filter((s) => s.length).length === 1 ? 'cf-row is-alone' : 'cf-row'} id={subject}>
            <h2>{t(`conf.about.${subject}`)}</h2>
            <div class="cf-cells">
              {chosen.map((one, i) => (
                <div class={said[i]!.length ? 'cf-cell' : 'cf-cell is-silent'}>
                  <h3 class="cf-of"><a href={lhref(`${CONFESSIONS_PATH}/${one.id}#${subject}`)}>{one.title}</a></h3>
                  {said[i]!.length === 0 && <p>{t('conf.silent')}</p>}
                  <div lang={foreign ? one.language : undefined}>
                    <Said runs={said[i]!.slice(0, atOnce(said[i]!))} />
                  </div>
                  {said[i]!.length > atOnce(said[i]!) && (
                    <details class="cf-more"><summary>{t('conf.more')}</summary><div lang={foreign ? one.language : undefined}><Said runs={said[i]!.slice(atOnce(said[i]!))} /></div></details>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Layout>,
  );
});

/** One subject, and what each of them says about it, the oldest first (#676). */
r.get(subjectPath(':emne'), async (c) => {
  const t = tFor(c);
  const all = await getConfessions();
  const subjects = subjectsIn(all);
  const subject = subjects.find((s) => s === c.req.param('emne'));
  if (!subject) return c.notFound();
  const read = await chapterReader();
  const said = await Promise.all(all.map((one) => ({ one, runs: texts(one, subject) })).filter(({ runs }) => runs.length).map(async ({ one, runs }) => ({
    one, runs, verses: await Promise.all(runs.map((run) => passages(run.flatMap((p) => p.verses), read))), open: atOnce(runs),
  })));
  const name = t(`conf.about.${subject}`);
  const lang = all[0]!.language === layoutProps(c).locale ? undefined : all[0]!.language;
  const entries = said.map(({ one }) => ({ id: one.id, title: one.title }));
  const next = subjects[(subjects.indexOf(subject) + 1) % subjects.length]!;

  return c.html(
    <Layout {...layoutProps(c)} {...banded({ book: PAGE_BOOK.confessions, title: name, back: { href: CONFESSIONS_PATH, label: t('conf.name') } })}
      wide title={`${t('conf.aboutTitle', { subject: name })} — FLOGVIT.bible`} description={t('conf.aboutMeta', { subject: name, n: said.length })} styles={[...DETAIL_STYLES, CSS]} scripts={[...DETAIL_SCRIPTS, CONTENTS_JS]}>
      <div class="dt-page cf-page cf-subject">
        <div class="dt-head"><p class="dt-facts">{t('conf.aboutLead')}{lang && ` ${t('conf.notOwn')}`}</p></div>
        <div class="dt-main">
          <ContentsBar name={name} entries={entries} lang={lang} aside />
          {said.map(({ one, runs, verses, open }) => (
            <section class="dt-part cf-cell" id={one.id}>
              <h2 lang={lang}><a href={lhref(`${CONFESSIONS_PATH}/${one.id}#${subject}`)}>{one.title}</a></h2>
              <p class="cf-when" lang={lang}>{one.when}</p>
              <div lang={lang}><Said runs={runs.slice(0, open)} verses={verses.slice(0, open)} /></div>
              {runs.length > open && <details class="cf-more"><summary>{t('conf.more')}</summary><div lang={lang}><Said runs={runs.slice(open)} verses={verses.slice(open)} /></div></details>}
            </section>
          ))}
        </div>
        <aside class="dt-aside"><ContentsAside entries={entries} lang={lang} /></aside>
        <div class="dt-foot">
          <div class="fl-list cf-compare">
            <LinkRow path={SIDE_BY_SIDE_PATH} name={t('conf.side')} line={t('conf.sideLead')} />
            <LinkRow path={subjectPath(next)} name={t(`conf.about.${next}`)} line={t('conf.nextSubject')} />
          </div>
        </div>
      </div>
    </Layout>,
  );
});

/** A confession with more sections than this has its contents at hand, and how it came to be stands above the text, and can be folded. */
const MANY = 6;

/** The verses a sentence builds on: where they are, and in full when it is opened. */
function Verses({ texts }: { texts: Passage[] }) {
  if (texts.length === 0) return null;
  const t = tCtx();
  return (
    <details class="cf-verses">
      <summary><span class="sr-only">{t('conf.verses')}: </span>{texts.map((p) => verseListLabel(p.bookId, p.verses[0]!.chapter, p.verses.map((v) => v.verse)).replaceAll(' ', '\u00a0')).join(' · ')}</summary>
      {texts.map((passage) => <PassageText passage={passage} />)}
    </details>
  );
}

r.get(`${CONFESSIONS_PATH}/:id`, async (c) => {
  const t = tFor(c);
  const all = await getConfessions();
  const one = all.find((x) => x.id === c.req.param('id'));
  if (!one) return c.notFound();
  const read = await chapterReader();
  const sections = await Promise.all(one.sections.map(async (s, i) => ({
    title: s.title, lead: s.lead, preface: s.preface, id: `del-${i + 1}`, parts: await Promise.all(s.parts.map(async (p) => ({ ...p, texts: await passages(p.verses, read) }))),
  })));
  const first = new Map(partsOf(one).toReversed().map((p) => [p.subject, p.text]));
  const lang = one.language === layoutProps(c).locale ? undefined : one.language;
  const long = sections.length > MANY;
  const entries: Entry[] = sections.map((s, i) => ({
    id: s.id, title: s.title, within: s.parts.flatMap((p, j) => (isNamed(p.heading) ? [{ id: partId(i, j), title: p.heading! }] : [])),
  }));

  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({ book: PAGE_BOOK.confessions, title: one.title, open: true, back: { href: CONFESSIONS_PATH, label: t('conf.name') } })}
      wide title={`${t('conf.pageTitle', { title: one.title })} — FLOGVIT.bible`} description={t('conf.oneMeta', { title: one.title })} styles={[...DETAIL_STYLES, CSS]} scripts={long ? [...DETAIL_SCRIPTS, CONTENTS_JS] : DETAIL_SCRIPTS}>
      <div class={long ? 'dt-page cf-page' : 'dt-page'}>
        <div class="dt-head">
          <p class="dt-facts" lang={lang}>{one.when}</p>
          {lang && <p class="dt-facts">{t('conf.notOwn')}</p>}
        </div>
        <div class="dt-main">
          {long && (
            <>
              <details class="fl-expand" open><summary class="fl-row"><span class="fl-row-name">{t('conf.history')}</span></summary><div class="fl-expand-body" lang={lang}><Paragraphs text={one.introduction} /></div></details>
              <ContentsBar name={one.title} entries={entries} lang={lang} aside />
            </>
          )}
          {sections.map((s, i) => {
            const parts = s.parts.map((p, j) => (
              <div class={p.question && !p.heading ? 'cf-part is-answer' : 'cf-part'} id={p.subject && first.get(p.subject) === p.text ? p.subject : undefined}>
                <Above part={p} id={p.heading ? partId(i, j) : undefined} />
                <p class="cf-text" id={p.heading ? undefined : partId(i, j)}>{p.text}</p>
                <West part={p} />
                <Verses texts={p.texts} />
              </div>
            ));
            return s.preface
              ? <details class="fl-expand cf-preface" id={s.id} lang={lang}><summary class="fl-row"><span class="fl-row-name">{s.title}</span>{s.lead && <span class="fl-row-line">{s.lead}</span>}</summary><div class="fl-expand-body">{parts}</div></details>
              : <section class="dt-part" id={s.id} lang={lang}><h2>{s.title}</h2>{s.lead && <p class="cf-under">{s.lead}</p>}{parts}</section>;
          })}
        </div>
        <aside class="dt-aside" lang={lang}>
          {long ? <ContentsAside entries={entries} lang={lang} /> : (
            <section class="dt-section">
              <h2 class="dt-title">{t('conf.history')}</h2>
              <Paragraphs text={one.introduction} />
            </section>
          )}
        </aside>
        <div class="dt-foot">
          <div class="fl-list cf-compare"><LinkRow path={SIDE_BY_SIDE_PATH} name={t('conf.side')} line={t('conf.sideLead')} /></div>
          <details class="fl-expand">
            <summary class="fl-row">
              <span class="fl-row-name">{t('conf.original')}</span>
              <span class="fl-row-line">{t(`conf.${one.original.language}`)}. {t('conf.originalNote')}</span>
            </summary>
            <div class="fl-expand-body cf-original" lang={one.original.language}>
              {one.sections.map((s) => s.preface || s.parts.some((p) => p.question || p.original.length > PARAGRAPH) ? s.parts.map((p) => <p>{p.original}</p>) : <p>{s.parts.map((p) => p.original).join(' ')}</p>)}
            </div>
          </details>
        </div>
      </div>
    </Layout>,
  );
});

export default r;
