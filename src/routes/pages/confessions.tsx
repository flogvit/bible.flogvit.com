// The confessions of the churches (#668): /bekjennelser has all of them, /bekjennelser/:id one,
// and /bekjennelser/side-om-side what each says about the same thing.

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { getConfessions, SUBJECTS, type Confession, type ConfessionPart } from '../../lib/confessions.ts';
import { CONFESSIONS_LOCALES, CONFESSIONS_PATH, SIDE_BY_SIDE_PATH } from '../../lib/confessions-path.ts';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { relFor } from '../../lib/crawl.ts';
import { layoutProps, lhref, tCtx, tFor } from '../../lib/i18n.ts';
import { chapterReader, passages, type Passage } from '../../lib/passages.ts';
import { verseListLabel } from '../../lib/verse-ref-label.ts';
import { banded } from '../../views/cover.tsx';
import { DETAIL_SCRIPTS, DETAIL_STYLES, Paragraphs, PassageText } from '../../views/detail.tsx';
import { FELLES_CSS, FELLES_JS, LinkRow } from '../../views/felles.tsx';
import { Layout } from '../../views/layout.tsx';

const r = new Hono<AppEnv>();
const CSS = 'confessions.css';
const partsOf = (c: Confession) => c.sections.flatMap((s) => s.parts);

r.get(CONFESSIONS_PATH, async (c) => {
  const t = tFor(c);
  const all = await getConfessions();
  return c.html(
    <Layout {...layoutProps(c)} {...banded({ book: PAGE_BOOK.confessions, title: t('conf.name'), sub: t('conf.sub') })} locales={CONFESSIONS_LOCALES}
      wide title={`${t('conf.title')} — FLOGVIT.bible`} description={t('conf.meta')} styles={[FELLES_CSS, CSS]} scripts={[FELLES_JS]}>
      <div class="fl-page">
        <p class="cf-lead">{t('conf.lead')}</p>
        <a class="cf-compare" href={lhref(SIDE_BY_SIDE_PATH)}>
          <b>{t('conf.side')}</b>
          <span>{t('conf.sideLead')}</span>
        </a>
        <section class="fl-section">
          <h2 class="fl-section-title">{t('conf.early')}</h2>
          <div class="fl-list">
            {all.map((one) => <LinkRow path={`${CONFESSIONS_PATH}/${one.id}`} name={one.title} line={one.when} />)}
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

/** The sentences that follow each other, as one text each. */
const texts = (one: Confession, subject: string) => {
  const all = partsOf(one), runs: ConfessionPart[][] = [];
  all.forEach((part, i) => {
    if (part.subject !== subject) return;
    if (all[i - 1]?.subject === subject) runs.at(-1)!.push(part);
    else runs.push([part]);
  });
  return runs;
};

/** How many stand beside each other at first. */
const AT_FIRST = 3;

r.get(SIDE_BY_SIDE_PATH, async (c) => {
  const t = tFor(c);
  const all = await getConfessions();
  const asked = c.req.query('med')?.split(',') ?? [];
  const some = all.filter((one) => asked.includes(one.id));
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
    <Layout {...layoutProps(c)} {...banded({ book: PAGE_BOOK.confessions, title: t('conf.side'), back: { href: CONFESSIONS_PATH, label: t('conf.name') } })} locales={CONFESSIONS_LOCALES}
      wide noindex={asked.length > 0} title={`${t('conf.title')}: ${t('conf.side').toLocaleLowerCase()} — FLOGVIT.bible`} description={t('conf.sideMeta')} styles={[FELLES_CSS, CSS]} scripts={[FELLES_JS]}>
      <div class="cf-page" style={`--cf-n: ${chosen.length}`}>
        <nav class="fl-chips cf-choose" aria-label={t('conf.choose')}>
          {all.map((one) => <a class="fl-chip" href={lhref(toggled(one.id))} rel={relFor(toggled(one.id))} aria-current={ids.includes(one.id) ? 'true' : undefined}>{one.title}</a>)}
        </nav>
        {rows.map(({ subject, said }) => (
          <section class="cf-row" id={subject}>
            <h2>{t(`conf.about.${subject}`)}</h2>
            <div class="cf-cells">
              {chosen.map((one, i) => (
                <div class={said[i]!.length ? 'cf-cell' : 'cf-cell is-silent'}>
                  <h3><a href={lhref(`${CONFESSIONS_PATH}/${one.id}#${subject}`)}>{one.title}</a></h3>
                  {said[i]!.length === 0 && <p>{t('conf.silent')}</p>}
                  <div lang={foreign ? one.language : undefined}>
                    {said[i]!.map((run) => <><p>{run.map((p) => p.text).join(' ')}</p>{run.map((p) => <West part={p} />)}</>)}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Layout>,
  );
});

/** The verses a sentence builds on: where they are, and in full when it is opened. */
function Verses({ texts }: { texts: Passage[] }) {
  if (texts.length === 0) return null;
  const t = tCtx();
  return (
    <details class="cf-verses">
      <summary><span class="sr-only">{t('conf.verses')}: </span>{texts.map((p) => verseListLabel(p.bookId, p.verses[0]!.chapter, p.verses.map((v) => v.verse))).join(' · ')}</summary>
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
    title: s.title, id: `del-${i + 1}`, parts: await Promise.all(s.parts.map(async (p) => ({ ...p, texts: await passages(p.verses, read) }))),
  })));
  const first = new Map(partsOf(one).toReversed().map((p) => [p.subject, p.text]));
  const lang = one.language === layoutProps(c).locale ? undefined : one.language;

  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({ book: PAGE_BOOK.confessions, title: one.title, open: true, back: { href: CONFESSIONS_PATH, label: t('conf.name') } })} locales={CONFESSIONS_LOCALES}
      wide title={`${t('conf.pageTitle', { title: one.title })} — FLOGVIT.bible`} description={t('conf.oneMeta', { title: one.title })} styles={[...DETAIL_STYLES, CSS]} scripts={DETAIL_SCRIPTS}>
      <div class="dt-page">
        <div class="dt-head">
          <p class="dt-facts" lang={lang}>{one.when}</p>
          {lang && <p class="dt-facts">{t('conf.notOwn')}</p>}
        </div>
        <div class="dt-main">
          {sections.map((s) => (
            <section class="dt-part" id={s.id} lang={lang}>
              <h2>{s.title}</h2>
              {s.parts.map((p) => (
                <div class="cf-part" id={first.get(p.subject) === p.text ? p.subject : undefined}>
                  <p class="cf-text">{p.text}</p>
                  <West part={p} />
                  <Verses texts={p.texts} />
                </div>
              ))}
            </section>
          ))}
        </div>
        <aside class="dt-aside" lang={lang}>
          <section class="dt-section">
            <h2 class="dt-title">{t('conf.history')}</h2>
            <Paragraphs text={one.introduction} />
          </section>
        </aside>
        <div class="dt-foot">
          <a class="cf-compare" href={lhref(SIDE_BY_SIDE_PATH)}>
            <b>{t('conf.side')}</b>
            <span>{t('conf.sideLead')}</span>
          </a>
          <details class="fl-expand">
            <summary class="fl-row">
              <span class="fl-row-name">{t('conf.original')}</span>
              <span class="fl-row-line">{t(`conf.${one.original.language}`)}. {t('conf.originalNote')}</span>
            </summary>
            <div class="fl-expand-body cf-original" lang={one.original.language}>
              {one.sections.map((s) => <p>{s.parts.map((p) => p.original).join(' ')}</p>)}
            </div>
          </details>
        </div>
      </div>
    </Layout>,
  );
});

export default r;
