// The settings (docs/claude/innstillinger.md). Every choice shows what it does
// before the reader leaves the page: in the sample on a phone, in the page itself
// beside the choices on a wide screen. The choices are kept in the browser, so
// settings.js fills them in; the server shows the page as it is before any choice.

import { Hono } from 'hono';
import type { Child } from 'hono/jsx';
import type { AppEnv } from '../../lib/session.ts';
import { ACCOUNT_URL, loginUrlHere } from '../../lib/session.ts';
import {
  defaultBibleForLanguage, editionLangTag, getBibleEditions, languageEdition, SAMPLE, sampleVerses, type BibleEdition, type SampleText,
} from '../../lib/bible.ts';
import { bookName, getBookInfoById } from '../../lib/books-data.ts';
import { getCommentaryWorks } from '../../lib/commentary-data.ts';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { editionGroups, editionLanguage, isOurs, ourEditions, OWN_NAMES, type EditionGroup } from '../../lib/edition-groups.ts';
import { editionLabel } from '../../lib/edition-label.ts';
import { LOCALE_NAMES, LOCALES, langName, layoutProps, lhref, tFor, type MessageKey, type Translator } from '../../lib/i18n.ts';
import { originalScriptLang } from '../../lib/lang.ts';
import { assetUrl } from '../../lib/static-cache.ts';
import { verseRefLabel, verseRefName } from '../../lib/verse-ref-label.ts';
import { selectableMappings } from '../../lib/verse-mapper.ts';
import { banded, Cover, CoverArt } from '../../views/cover.tsx';
import { editionShortName } from '../../views/chapter-controls.tsx';
import { CARDS_CSS } from '../../views/cards.tsx';
import { Icon } from '../../views/icons.tsx';
import { Layout } from '../../views/layout.tsx';

const r = new Hono<AppEnv>();

interface Group {
  id: 'reading' | 'verse' | 'media' | 'front' | 'search';
  title: MessageKey;
  book: number;
  keys: { key: string; label: MessageKey }[];
}

/** What can be shown and hidden, by where the reader meets it. */
const GROUPS: Group[] = [
  {
    id: 'reading',
    title: 'set.onReading',
    book: 43,
    keys: ['showBookSummary', 'showChapterSummary', 'showChapterContext', 'showChapterInsights', 'showImportantWords', 'showTimeline', 'showParallels', 'showVerseFootnotes']
      .map((key) => ({ key, label: `set.${key}` as MessageKey })),
  },
  {
    id: 'verse',
    title: 'set.onVerse',
    book: 47,
    keys: ['showVerseDetails', 'showOriginalText', 'copyVerseNumbers'].map((key) => ({ key, label: `set.${key}` as MessageKey })),
  },
  {
    id: 'media',
    title: 'set.media',
    book: 19,
    keys: [
      { key: 'showSongs', label: 'songs.title' },
      { key: 'showFilms', label: 'films.title' },
      { key: 'showGames', label: 'games.title' },
    ],
  },
  {
    id: 'front',
    title: 'set.onFront',
    book: 1,
    keys: [
      { key: 'showDailyVerse', label: 'home.verseOfDay' },
      { key: 'showChurchYear', label: 'nav.days' },
      { key: 'showContinueReading', label: 'set.showContinueReading' },
    ],
  },
  {
    id: 'search',
    title: 'set.onSearch',
    book: PAGE_BOOK.search,
    keys: [
      { key: 'searchResultTypes.stories', label: 'nav.stories' },
      { key: 'searchResultTypes.themes', label: 'nav.themes' },
      { key: 'searchResultTypes.persons', label: 'nav.persons' },
      { key: 'searchResultTypes.prophecies', label: 'nav.prophecies' },
      { key: 'searchResultTypes.timeline', label: 'nav.timeline' },
      { key: 'searchResultTypes.parallels', label: 'nav.parallels' },
      { key: 'searchResultTypes.plans', label: 'set.type.plans' },
      { key: 'searchResultTypes.words', label: 'set.type.words' },
      { key: 'searchResultTypes.commentary', label: 'set.type.commentary' },
      { key: 'searchResultTypes.numberSymbolism', label: 'nav.numbers' },
      { key: 'searchResultTypes.days', label: 'nav.days' },
    ],
  },
];

/** The pages beside the choices, by the group that changes them. */
const PREVIEWS: { id: Group['id']; label: MessageKey }[] = [
  { id: 'reading', label: 'set.pageReading' },
  { id: 'verse', label: 'set.pageVerse' },
  { id: 'front', label: 'set.pageFront' },
  { id: 'search', label: 'set.pageSearch' },
];

const TRACKING = [
  { value: 'suggest', label: 'set.ask', line: 'set.askLine' },
  { value: 'auto', label: 'set.auto', line: 'set.autoLine' },
  { value: 'manual', label: 'set.never', line: 'set.neverLine' },
] as const;

function Chip({ setting, on = true, attrs, children }: { setting?: string; on?: boolean; attrs?: Record<string, string | undefined>; children: Child }) {
  return (
    <label class="set-chip">
      <input type="checkbox" data-setting={setting} checked={on} {...attrs} />
      <span>{children}</span>
    </label>
  );
}

function Switch({ setting, children }: { setting: string; children: Child }) {
  return (
    <label class="set-switch">
      <span data-name>{children}</span>
      <input type="checkbox" role="switch" data-setting={setting} checked />
    </label>
  );
}

/** One of a few, side by side. The first is chosen until the reader chooses. */
function Segment({ setting, label, standard, choices }: { setting: string; label: string; standard: string; choices: { value: string; label: string; face?: Child }[] }) {
  return (
    <div class="set-segment" role="radiogroup" aria-label={label}>
      {choices.map((c) => (
        <label>
          <input type="radio" name={setting} value={c.value} data-setting={setting} checked={c.value === standard} aria-label={c.face ? c.label : undefined} />
          <span>{c.face ?? c.label}</span>
        </label>
      ))}
    </div>
  );
}

/** A row with a name to the left and a list to the right. */
function Choice({ setting, label, names, sheet, children }: { setting: string; label: string; names?: boolean; sheet?: boolean; children: Child }) {
  return (
    <>
      <label class="set-line" data-plain={sheet || undefined}>
        <span class="set-label">{label}</span>
        <span class="set-value">
          <select data-setting={setting} data-proper-names={names || undefined}>{children}</select>
          <Icon name="down" size={17} />
        </span>
      </label>
      {/* settings.js puts this in place of the list: a sheet where each edition shows its own text. */}
      {sheet && (
        <button type="button" class="set-line" data-opens={setting} aria-haspopup="dialog" hidden>
          <span class="set-label">{label}</span>
          <span class="set-value">
            <span data-chosen={setting} data-proper-names></span>
            <Icon name="next" size={17} />
          </span>
        </button>
      )}
    </>
  );
}

function EditionOptions({ groups }: { groups: EditionGroup[] }) {
  return (
    <>
      {groups.map((g) => (
        <optgroup label={g.name}>
          {g.editions.map((e) => (
            <option value={e.id} lang={originalScriptLang(editionLabel(e))}>{editionLabel(e)}</option>
          ))}
        </optgroup>
      ))}
    </>
  );
}

/** Three skies over the town: half day and half night, day, night. */
function Sky({ light, cls, x = 178 }: { light: 'day' | 'night'; cls?: string; x?: number }) {
  return (
    <svg class={`art set-${light}${cls ? ` ${cls}` : ''}`} viewBox={`${x} 30 208 152`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <use href={`${assetUrl('/img/sky.svg')}#sky`} width="390" height="188" />
    </svg>
  );
}

function Theme({ value, label, children }: { value: string; label: string; children: Child }) {
  return (
    <button type="button" class="fvmenu-segBtn" data-theme={value}>
      <span class="set-window">{children}</span>
      {label}
    </button>
  );
}

function Dialog({ id, title, t, children }: { id: string; title: string; t: Translator; children: Child }) {
  return (
    <dialog class="set-sheet" id={id} aria-labelledby={`${id}-title`}>
      <div class="set-sheet-head">
        <h2 id={`${id}-title`} tabindex={-1}>{title}</h2>
        <button type="button" class="set-close" data-close aria-label={t('common.close')}>
          <Icon name="close" size={18} />
        </button>
      </div>
      <div class="set-sheet-body">{children}</div>
    </dialog>
  );
}

r.get('/innstillinger', async (c) => {
  const t = tFor(c);
  const props = layoutProps(c);
  const user = c.var.user;
  const mappings = selectableMappings();
  // The source texts are chosen as the second text, not as the text.
  const readable = (await getBibleEditions()).filter((e) => e.philosophy !== 'source_text');
  const groups = editionGroups(readable, props.locale, t);
  const [works, texts, standard, chosen] = await Promise.all([getCommentaryWorks(), sampleVerses(), languageEdition(), defaultBibleForLanguage()]);
  const shown = texts.get(chosen) ?? texts.get(standard);
  const standardName = readable.find((e) => e.id === standard);

  /** What an edition shows of itself: the verse, and the reference when it is another one than the rest have. */
  const verseLine = (text: SampleText | undefined, lang: string | undefined) =>
    text && (
      <span class="set-verse" lang={lang} dir="auto" data-book={text.book} data-first={text.verses[0]} data-second={text.verses[1]}>
        {text.book === SAMPLE[0].book ? text.verses[1] : `${verseRefLabel(text.book, 1, SAMPLE[1].verses[0])}: ${text.verses[0]}`}
      </span>
    );
  const Edition = ({ e, again }: { e: BibleEdition; again?: boolean }) => {
    const name = OWN_NAMES[e.id] ?? e.name_native;
    return (
      <li data-again={again || undefined} data-search={`${editionLabel(e)} ${name} ${langName(t, editionLanguage(e))}`.toLowerCase()}>
        <button type="button" class="set-edition" data-edition={e.id} data-name={editionShortName(e)} aria-pressed="false">
          <span class="set-edition-name" data-proper-names lang={originalScriptLang(name)}>{name}</span>
          {e.abbreviation && <span class="set-code">{e.abbreviation}</span>}
          {verseLine(texts.get(e.id), editionLangTag(e) ?? undefined)}
        </button>
      </li>
    );
  };
  const greek = texts.get('sblgnt');

  return c.html(
    <Layout
      {...props}
      {...banded({ book: PAGE_BOOK.settings, title: t('chrome.settings'), sub: t(user?.plus ? 'set.everyDevice' : 'set.thisBrowser') })}
      title={`${t('chrome.settings')} — FLOGVIT.bible`}
      description={t('chrome.settings')}
      styles={['settings.css', CARDS_CSS, 'settings-page.css']}
      scripts={['settings.js']}
    >
      <div class="set-page" data-settings data-standard-edition={standard}>
        <form class="set-choices">
          <section class="set-card set-look" aria-label={t('set.appearance')}>
            {SAMPLE.map((s) => {
              const here = shown?.book === s.book;
              return (
                <div class={`set-sample book-${s.book}`} data-sample={s.book} hidden={!here}>
                  <div class="set-sample-band">
                    <CoverArt book={s.book} />
                    <span>{bookName(getBookInfoById(s.book)!)} 1</span>
                  </div>
                  <div class="set-sample-text">
                    {s.verses.map((n, i) => (
                      <p dir="auto" data-sample-verse={i}>
                        <span class="set-number">{n}</span>
                        <span data-text>{here ? shown.verses[i] : ''}</span>
                        <span class="set-under" dir="auto" data-under hidden></span>
                      </p>
                    ))}
                  </div>
                </div>
              );
            })}
            {/* Global family setting (portal/PREFS.md): chrome.js shows it and keeps it. */}
            <div class="set-theme" id="fv-theme" role="group" aria-label={t('u.theme')}>
              <Theme value="system" label={t('set.followDevice')}>
                <Sky light="day" x={266} />
                <Sky light="night" cls="set-half" />
              </Theme>
              <Theme value="light" label={t('u.themeLight')}><Sky light="day" /></Theme>
              <Theme value="dark" label={t('u.themeDark')}><Sky light="night" /></Theme>
            </div>
            <Segment
              setting="fontSize"
              label={t('u.fontSize')}
              standard="medium"
              choices={(['small', 'medium', 'large'] as const).map((value) => ({ value, label: t(`u.${value}`), face: <span class={`set-aa set-aa-${value}`} aria-hidden="true">Aa</span> }))}
            />
            <div class="set-chips">
              <Chip setting="showVerseNumbers">{t('rd.verseNumbers')}</Chip>
              <Chip setting="flowingText" on={false}>{t('rd.flowingText')}</Chip>
              <Chip setting="liveDrawings">{t('set.live')}</Chip>
            </div>
          </section>

          {/* The language of the site (#452). settings.js shows the choice, and takes the page there. */}
          <section class="set-card">
            <label class="set-line">
              <span class="set-label">{t('ed.language')}</span>
              <span class="set-value">
                <select data-site-language data-proper-names>
                  <option value="">{t('set.followAccount')}</option>
                  {LOCALES.map((l) => <option value={l} lang={l}>{LOCALE_NAMES[l]}</option>)}
                </select>
                <Icon name="down" size={17} />
              </span>
            </label>
          </section>

          <h2 class="set-heading">{t('set.bibleText')}</h2>
          <section class="set-card">
            <Choice setting="bible" label={t('rd.edition')} names sheet>
              {/* No choice: the interface language decides (#182). */}
              <option value="">{t('u.editionFollowsLanguage')}</option>
              <EditionOptions groups={groups} />
            </Choice>
            <Choice setting="secondaryBible" label={t('rd.alsoUnder')} names sheet>
              <option value="">{t('common.none')}</option>
              <option value="original">{t('u.originalText')}</option>
              <EditionOptions groups={groups} />
            </Choice>
            <Choice setting="layoutMode" label={t('set.opensIn')}>
              <option value="normal">{t('set.viewNormal')}</option>
              <option value="reading">{t('u.readingMode')}</option>
              <option value="panel">{t('set.viewPanel')}</option>
            </Choice>
            {mappings.length > 0 && (
              <Choice setting="verseMapping" label={t('u.versification')} names>
                {/* Empty follows the edition; without it the first in the alphabet stood as the reader's choice (#27). */}
                <option value="">{t('u.followsEdition')}</option>
                {mappings.map((m) => (
                  <option value={m.id}>{m.displayName}</option>
                ))}
              </Choice>
            )}
            <button type="button" class="set-line set-line-book" data-opens="editions" aria-haspopup="dialog">
              <Cover book={PAGE_BOOK.translations} />
              <span class="set-what">
                <span class="set-name">{t('set.inPicker')}</span>
                <span class="set-sub" data-editions-line>{t('set.allEditions', { n: readable.length, languages: groups.length })}</span>
              </span>
              <Icon name="next" size={17} />
            </button>
          </section>

          <h2 class="set-heading">{t('set.shown')}</h2>
          <div class="set-groups">
            {GROUPS.map((group) => (
              <details class="set-group" data-group={group.id}>
                <summary class="set-line set-line-book">
                  <Cover book={group.book} />
                  <span class="set-what">
                    <span class="set-name">{t(group.title)}</span>
                    <span class="set-sub" data-group-line>{t(group.id === 'verse' ? 'set.allOn' : 'set.allShown')}</span>
                  </span>
                  <Icon name="down" size={17} />
                </summary>
                {group.id === 'verse' ? (
                  <div role="group" aria-label={t(group.title)}>
                    {group.keys.map(({ key, label }) => <Switch setting={key}>{t(label)}</Switch>)}
                  </div>
                ) : (
                  <div class="set-chips" role="group" aria-label={t(group.title)}>
                    {group.keys.map(({ key, label }) => <Chip setting={key}>{t(label)}</Chip>)}
                    {/* One per commentary (#286), read from the database: a new work needs no code. */}
                    {group.id === 'reading' &&
                      works.map((w) => (
                        <Chip setting={`commentaries.${w.id}`}>
                          <span lang={w.title === w.sourceTitle ? w.sourceLanguage : undefined} data-proper-names={w.title === w.sourceTitle || undefined}>{w.title}</span>
                        </Chip>
                      ))}
                  </div>
                )}
              </details>
            ))}
          </div>

          <div class="set-pair">
            <div>
              <h2 class="set-heading">{t('set.afterChapter')}</h2>
              <section class="set-card set-padded">
                <Segment setting="readTracking" label={t('set.afterChapter')} standard="suggest" choices={TRACKING.map((c) => ({ value: c.value, label: t(c.label) }))} />
                {TRACKING.map((c) => <p class="set-explain" data-explains={c.value} hidden={c.value !== 'suggest'}>{t(c.line)}</p>)}
              </section>
            </div>
            <div>
              <h2 class="set-heading">{t('u.yourData')}</h2>
              <section class="set-card set-padded">
                <div class="set-line-book">
                  <Cover book={55} />
                  <span class="set-what">
                    <span class="set-name">{t('set.oneFile')}</span>
                    <span class="set-sub">{t('set.oneFileLine')}</span>
                  </span>
                </div>
                <div class="set-buttons">
                  <button type="button" class="set-button" data-export-data><Icon name="download" size={18} />{t('set.export')}</button>
                  <label class="set-button">
                    <Icon name="upload" size={18} />{t('set.import')}
                    <input type="file" class="sr-only" accept="application/json,.json" data-import-data />
                  </label>
                </div>
                <p class="set-explain" data-data-status role="status"></p>
              </section>
            </div>
          </div>

          <p class="set-foot">
            {user?.plus ? (
              <>{t('u.syncOn')} <a href={ACCOUNT_URL}>{t('u.manageAccount')}</a></>
            ) : (
              <>{t('set.plusLine')} {user ? <a href={lhref('/abonnement')}>{t('plus.readAbout')}</a> : <a href={loginUrlHere()}>{t('chrome.login')}</a>}</>
            )}
          </p>
          <button type="button" class="set-reset" data-reset hidden>{t('set.reset')}</button>
          <button type="button" class="set-reset" data-undo hidden>{t('set.undo')}</button>
        </form>

        {/* The page itself, from 1100 px. settings.js puts the frame in. */}
        <aside class="set-preview" aria-label={t('set.preview')} hidden>
          <div class="set-segment" role="group" aria-label={t('set.preview')}>
            {PREVIEWS.map((p, i) => <button type="button" data-preview={p.id} aria-pressed={i === 0 ? 'true' : 'false'}>{t(p.label)}</button>)}
          </div>
          <div class="set-screen" data-screen data-title={t('set.preview')} data-reading={lhref('/joh/1')} data-genesis={lhref('/1mos/1')} data-front={lhref('/')} data-search={lhref('/sok?q=David')}></div>
        </aside>

        <Dialog id="set-edition" title={t('rd.edition')} t={t}>
          <label class="set-search">
            <Icon name="search" size={17} />
            <input type="search" autocomplete="off" placeholder={t('rd.searchEditions')} aria-label={t('rd.searchEditions')} data-edition-search />
          </label>
          <p class="set-explain">{t('set.verseIn', { ref: verseRefName(SAMPLE[0].book, 1, SAMPLE[0].verses[1]) })}</p>
          <ul class="set-editions" data-first-editions>
            <li data-only="bible" data-search="">
              <button type="button" class="set-edition" data-edition="" data-name={standardName && editionShortName(standardName)} aria-pressed="false">
                <span class="set-edition-name">{t('u.editionFollowsLanguage')}</span>
                <span class="set-code" data-proper-names>{t('set.now', { name: standardName ? editionShortName(standardName) : '' })}</span>
              </button>
            </li>
            <li data-only="secondaryBible" data-search="">
              <button type="button" class="set-edition" data-edition="" data-name={t('common.none')} aria-pressed="false">
                <span class="set-edition-name">{t('common.none')}</span>
              </button>
            </li>
            <li data-only="secondaryBible" data-search={t('u.originalText').toLowerCase()}>
              <button type="button" class="set-edition" data-edition="original" data-name={t('u.originalText')} aria-pressed="false">
                <span class="set-edition-name">{t('u.originalText')}</span>
                {verseLine(greek, 'el')}
              </button>
            </li>
            {ourEditions(readable, props.locale).map((e) => <Edition e={e} />)}
          </ul>
          <p class="set-explain" data-no-editions role="status" hidden>{t('rd.noEditions')}</p>
          {groups.length > 0 && (
            <div data-other-languages>
              <h3 class="set-subheading">{t('rd.otherLanguages')}</h3>
              <div class="set-languages">
                {groups.map((g) => (
                  <button type="button" class="set-language-chip" data-language={g.code} aria-pressed="false">
                    {g.name} <span class="set-code">{g.editions.length}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {groups.map((g) => (
            <ul class="set-editions" data-language-editions={g.code} hidden>
              {g.editions.map((e) => <Edition e={e} again={isOurs(e)} />)}
            </ul>
          ))}
        </Dialog>

        <Dialog id="set-editions" title={t('set.inPicker')} t={t}>
          <p class="set-explain">{t('set.listHelp')}</p>
          <div data-shown-languages>
            {groups.map((g) => (
              <div class="set-shown" data-shown-language={g.name}>
                {g.editions.length > 1 ? (
                  <details>
                    <summary>
                      <span class="set-name">{g.name}</span> <span class="set-code" data-count></span>
                      <Icon name="down" size={17} />
                    </summary>
                    <div class="set-chips">
                      {g.editions.map((e) => (
                        <Chip attrs={{ 'data-edition-shown': e.id }}>
                          <span data-proper-names lang={originalScriptLang(editionLabel(e))}>{OWN_NAMES[e.id] ?? e.name_native}</span>
                        </Chip>
                      ))}
                    </div>
                  </details>
                ) : (
                  <span class="set-name">{g.name}<input type="checkbox" data-edition-shown={g.editions[0]!.id} checked hidden /></span>
                )}
                <label class="set-switch">
                  <span class="sr-only">{g.name}</span>
                  <input type="checkbox" role="switch" data-language-shown checked />
                </label>
              </div>
            ))}
          </div>
        </Dialog>
      </div>
    </Layout>,
  );
});

export default r;
