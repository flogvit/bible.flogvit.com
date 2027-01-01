// What there is about one verse (#337): the rows of the verse sheet on a phone
// and of the right column on a wide screen. The chapter page used to carry this
// for every verse, 57 % of its weight; now `/vers/<ref>` renders it, and
// reading.js fetches that page when a verse is opened. Without JavaScript the
// number of the verse leads to the same page.
//
// A row without content is not rendered. What is the reader's own (favourite,
// note, lists, topics, manuscripts) lives in the browser: `OwnRows` is rendered
// once in the chapter page and filled in by reading.js.

import { langDir, type Prophecy, type Reference, type Verse, type Word4Word } from '../lib/bible.ts';
import { lhref, tEnum, type Translator } from '../lib/i18n.ts';
import type { citedOn } from '../lib/confessions.ts';
import type { Film } from '../lib/films.ts';
import type { Song } from '../lib/songs.ts';
import { verseRefLabel, verseRefMarks } from '../lib/verse-ref-label.ts';
import { workHref, type WorkRef } from '../lib/works.ts';
import { CitedOnVerse, confessionNames } from './cited.tsx';
import { DrillLabel, DrillRow } from './felles.tsx';
import { Icon, type IconName } from './icons.tsx';
import { InlineRefs } from './inline-refs.tsx';
import { PersonFace } from './person.tsx';
import { ItemTagging } from './item-tagging.tsx';
import { FilmList, filmsRow } from './films.tsx';
import { SongList } from './songs.tsx';
import { verseUrl } from './verse-display.tsx';

export interface VerseDetails {
  verse: Verse;
  /** Everybody the verse names, the most important in the chapter first. */
  persons: { id: string; name: string }[];
  originalText: string | null;
  word4word: Word4Word[];
  /** With the text each reference leads to, in the edition being read. */
  references: (Reference & { text: string | null })[];
  prophecies: Prophecy[];
  works: WorkRef[];
  songs: Song[];
  films: Film[];
  /** What the confessions of the churches build on the verse (#675). */
  confessions: Awaited<ReturnType<typeof citedOn>>;
  /** The commentary's part for this verse, per work. */
  commentary: { work: string; title: string; range: string; href: string }[];
}

const WORK_KIND_ORDER: Record<string, number> = { cites: 0, discusses: 1, covers_passage: 2 };

export function WorkItem({ work, t }: { work: WorkRef; t: Translator }) {
  const target = workHref(work);
  const label = work.title || work.doi || work.isbn13 || work.work_id;
  const meta = [work.authors, work.year, work.container].filter(Boolean).join(' · ');
  return (
    <div class="vd-work">
      {target ? (
        <a href={target} rel="noopener" target="_blank" class="vd-work-title">{label}</a>
      ) : (
        <span class="vd-work-title">{label}</span>
      )}
      {meta && <span class="vd-work-meta">{meta}</span>}
      {work.where_page && (
        <span class="vd-work-meta">{t('contrib.worksPage')} {work.where_page}</span>
      )}
    </div>
  );
}

/** Each value once, in the order they come. */
const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

export function VerseRows({ data, bookId, hebrew, lang, t }: { data: VerseDetails; bookId: number; hebrew: boolean; lang?: string; t: Translator }) {
  const v = data.verse;
  const script = { dir: hebrew ? 'rtl' : 'ltr', lang: hebrew ? 'he' : 'el' } as const;
  const versions = (v.versions ?? []).filter((ver) => ver.type !== 'error');
  const footnotes = v.footnotes ?? [];
  const refLabel = (r: Reference) => verseRefLabel(r.to_book_id, r.to_chapter, r.to_verse_start, r.to_verse_end);

  return (
    <>
      {data.persons.length > 0 && (
        <DrillRow id="persons" title={t('nav.persons')} count={data.persons.length} line={data.persons.map((p) => p.name).join(' · ')}>
          <ul class="rd-list">
            {data.persons.map((p) => (
              <li><a class="rd-person" href={lhref(`/personer/${p.id}`)}><PersonFace id={p.id} />{p.name}</a></li>
            ))}
          </ul>
        </DrillRow>
      )}

      {data.references.length > 0 && (
        <DrillRow
          id="references"
          title={t('common.references')}
          count={data.references.length}
          line={data.references.slice(0, 3).map(refLabel).join(' · ')}
        >
          {data.references.map((ref) => (
            <div class="fl-item">
              <a href={lhref(verseUrl(ref.book_short_name || '', ref.to_chapter, ref.to_verse_start, ref.to_verse_end))} class="fl-item-ref">
                {refLabel(ref)}
              </a>
              {ref.text && <p class="fl-item-verse" lang={lang}>{ref.text}</p>}
              {ref.description && (
                <p class="fl-item-note">
                  <InlineRefs text={ref.description} />
                </p>
              )}
            </div>
          ))}
        </DrillRow>
      )}

      {(data.originalText || data.word4word.length > 0) && (
        <DrillRow id="original" title={t('u.originalText')} line={data.originalText ?? data.word4word.map((w) => w.word).join(' ')} lineLang={script.lang}>
          {data.word4word.length > 0 ? (
            <div data-w4w>
              <div class="w4w-words" {...script} role="group" aria-label={t('rd.wordByWord')}>
                {data.word4word.map((w, i) => (
                  <button type="button" class="w4w-word" data-w4w-word={i} aria-pressed={i === 0 ? 'true' : 'false'}>
                    {w.word}
                  </button>
                ))}
              </div>
              {data.word4word.map((w, i) => (
                <div class="w4w-explain" data-w4w-explain={i} hidden={i > 0}>
                  <p>
                    <strong {...script}>{w.word}</strong>
                    {w.pronunciation && <span class="w4w-pron-inline"> {w.pronunciation}</span>}
                  </p>
                  <p>{w.explanation || t('is.noExplanation')}</p>
                  <a class="fl-link" href={lhref(`/sok?q=${encodeURIComponent(w.word)}`)} rel="nofollow">
                    {t('rd.searchAllOccurrences')}
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <p class="w4w-words" {...script}>{data.originalText}</p>
          )}
        </DrillRow>
      )}

      {footnotes.length > 0 && (
        <DrillRow
          id="footnotes"
          title={t('common.footnotes')}
          count={footnotes.length}
          line={unique(footnotes.map((fn) => (fn.source ? tEnum(t, 'fn.', fn.source.toLowerCase()) : ''))).join(', ')}
        >
          {footnotes.map((fn) => (
            <div class="fl-item">
              {fn.source && <h4 class="fl-item-ref">{tEnum(t, 'fn.', fn.source.toLowerCase())}</h4>}
              <p class="fl-item-verse" lang={fn.lang}>{fn.text}</p>
            </div>
          ))}
        </DrillRow>
      )}

      {/* The commentary opens in its own reading view, in the chapter (#286). */}
      {data.commentary.map((c) => (
        <a class="fl-drill fl-drill-head" href={c.href} data-cm-open data-commentary-work={c.work}>
          <DrillLabel title={t('rd.commentary')} line={`${c.title}, ${c.range}`} />
        </a>
      ))}

      {data.prophecies.length > 0 && (
        <DrillRow id="prophecies" title={t('nav.prophecies')} count={data.prophecies.length} line={data.prophecies.map((p) => p.title).join(' · ')}>
          {data.prophecies.map((p) => (
            <div class="fl-item">
              <a href={lhref(`/profetier#${p.id}`)} class="fl-item-ref">{p.title}</a>
              {p.explanation && (
                <p class="fl-item-note">
                  <InlineRefs text={p.explanation} />
                </p>
              )}
            </div>
          ))}
        </DrillRow>
      )}

      {data.confessions.length > 0 && (
        <DrillRow id="confessions" title={t('conf.name')} count={data.confessions.length} line={confessionNames(data.confessions).join(' · ')}>
          <CitedOnVerse cited={data.confessions} t={t} />
        </DrillRow>
      )}

      {data.works.length > 0 && (
        <DrillRow
          id="works"
          title={t('contrib.worksTab')}
          count={data.works.length}
          line={data.works.map((w) => w.title || w.authors || '').filter(Boolean).join(' · ')}
        >
          {data.works
            .slice()
            .sort((a, b) => (WORK_KIND_ORDER[a.ref_kind] ?? 3) - (WORK_KIND_ORDER[b.ref_kind] ?? 3))
            .map((work) => (
              <WorkItem work={work} t={t} />
            ))}
        </DrillRow>
      )}

      {data.films.length > 0 && (
        <DrillRow id="films" attrs={filmsRow()} title={t('films.title')} count={data.films.length} line={data.films.map((f) => f.title).join(' · ')}>
          <FilmList films={data.films} />
        </DrillRow>
      )}

      {data.songs.length > 0 && (
        <DrillRow id="songs" attrs={{ 'data-media': 'songs' }} title={t('songs.title')} count={data.songs.length} line={data.songs.map((s) => s.title).join(' · ')}>
          <SongList songs={data.songs} />
        </DrillRow>
      )}

      {versions.length > 0 && (
        <DrillRow id="versions" title={t('about.lbl.versions')} count={versions.length} line={versions[0]!.text}>
          <fieldset class="vd-versions" data-versions={JSON.stringify(versions.map((ver) => ver.text))}>
            <legend>{t('rd.chooseVersion')}</legend>
            {[{ text: v.text, type: '', severity: '', explanation: '' }, ...versions].map((ver, i) => (
              <label class="version-label">
                <input type="radio" name="verse-version" value={i === 0 ? '' : String(i - 1)} checked={i === 0} data-version-radio />
                <span class="version-text">
                  <span class="version-title">
                    {i === 0 ? t('rd.defaultVersion') : t('rd.alternative', { n: i })}
                    {[ver.type && tEnum(t, 'rd.vtype.', ver.type), ver.severity && tEnum(t, 'rd.vsev.', ver.severity)]
                      .filter(Boolean)
                      .map((x) => ` · ${x}`)
                      .join('')}
                  </span>
                  <span class="version-preview" lang={lang}>{ver.text}</span>
                  {ver.explanation && <span class="version-explanation">{ver.explanation}</span>}
                </span>
              </label>
            ))}
          </fieldset>
        </DrillRow>
      )}
    </>
  );
}

function Action({ icon, label, name, pressed }: { icon: IconName; label: string; name: string; pressed?: boolean }) {
  return (
    <button type="button" class="rd-action" data-verse-action={name} aria-pressed={pressed === undefined ? undefined : 'false'}>
      <Icon name={icon} size={22} />
      <span data-action-label>{label}</span>
    </button>
  );
}

/**
 * The panel itself, once per chapter page. Copy and Share are free; what is
 * remembered requires plus, and says so before it is pressed.
 */
export function VersePanel({ t, lang }: { t: Translator; lang: string }) {
  return (
    <section class="rd-panel rd-verse" data-verse-panel data-dash={verseRefMarks()[1]} hidden popover="manual" aria-labelledby="rd-verse-title">
      <div class="rd-panel-head">
        <h2 id="rd-verse-title" class="rd-panel-title" data-verse-title tabindex={-1}></h2>
        <button type="button" class="rd-close" data-verse-close aria-label={t('common.close')}>
          <Icon name="close" size={18} />
        </button>
      </div>
      <div class="fl-drills" data-verse-drills>
        {/* What is copied. The words are buttons: public/js/verse-cut.js (#615). */}
        <div class="vc" lang={lang} dir={langDir(lang)}>
          <div class="vc-text" role="group" aria-labelledby="rd-cut-hint" data-cut></div>
          <span class="vc-ref" data-cut-ref></span>
        </div>
        <p class="vc-hint">
          <span id="rd-cut-hint">{t('rd.cutHint')}</span>
          <button type="button" class="vc-all" data-cut-all hidden>{t('rd.cutAll')}</button>
        </p>
        <div class="rd-actions">
          <div class="rd-actions-free">
            <Action icon="copy" label={t('fl.copy')} name="copy" />
            <Action icon="share" label={t('fl.share')} name="share" />
          </div>
          <fieldset class="rd-actions-plus">
            <legend>plus</legend>
            <Action icon="heart" label={t('rd.isFavorite')} name="favorite" pressed={false} />
            <Action icon="pen" label={t('rd.note')} name="note" />
            <Action icon="list" label={t('rd.list')} name="lists" />
          </fieldset>
        </div>
        <div class="rd-choose">
          <button type="button" class="rd-choose-one" data-verse-more hidden>
            <Icon name="plus" size={18} /><span></span>
          </button>
          <button type="button" class="rd-choose-one" data-verse-fewer hidden>
            <Icon name="minus" size={18} /><span></span>
          </button>
        </div>
        <p class="rd-verse-status" role="status" data-verse-status></p>
        <OwnRows t={t} />
      </div>
    </section>
  );
}

function OwnRows({ t }: { t: Translator }) {
  return (
    <>
      <DrillRow id="notes" title={t('nav.notes')} attrs={{ hidden: true, 'data-own': 'note' }}>
        <div data-notes-list></div>
        <textarea class="note-textarea" rows={3} placeholder={t('rd.notePh')} aria-label={t('rd.noteAria')} data-note-input></textarea>
        <button type="button" class="fl-action" data-note-add disabled>
          {t('rd.addNote')}
        </button>
      </DrillRow>
      <DrillRow id="lists" title={t('nav.verseLists')} attrs={{ hidden: true, 'data-own': 'lists' }}>
        <div class="vd-lists-items" data-verse-lists-items></div>
        <p data-verse-lists-empty>
          {t('u.noLists')} <a href={lhref('/lister')}>{t('nav.verseLists')}</a>
        </p>
      </DrillRow>
      <DrillRow id="plans" title={t('op.mine')} attrs={{ hidden: true, 'data-own': 'plans' }}>
        <div class="fl-list" data-plans-list></div>
        <p role="status" data-plans-said></p>
        <a href={lhref('/leseplan/ny')} rel="nofollow" class="fl-link">{t('op.new')}</a>
      </DrillRow>
      <DrillRow id="topics" title={t('nav.topicsMine')} attrs={{ hidden: true, 'data-own': 'topics' }}>
        <ItemTagging itemType="verse" itemId="" />
      </DrillRow>
      <DrillRow id="manuscripts" title={t('nav.manuscripts')} attrs={{ hidden: true, 'data-own': 'manuscripts' }}>
        <div data-devotionals-list></div>
        <a href={lhref('/manuskripter/ny')} rel="nofollow" class="fl-link" data-manuscript-new>
          {t('rd.writeManuscriptVerse')}
        </a>
      </DrillRow>
      <button type="button" class="rd-read-toggle" data-verse-read-toggle hidden aria-pressed="false">
        {t('rd.markRead')}
      </button>
    </>
  );
}
