// Where a manuscript is written (#351, #581). It is Markdown underneath, and the one who writes need
// not know that: there are buttons, everything in the Bible can be put in from here, and what it
// becomes stands beside the text, or one press away on a phone. Filled by public/js/manuscript-editor.js.

import { PAGE_BOOK } from '../lib/covers.ts';
import { lhref, makeT, type Locale, type MessageKey } from '../lib/i18n.ts';
import { canKeepPictures } from '../lib/pictures.ts';
import { refData } from '../lib/ref-data.ts';
import { ACCOUNT_URL, type SessionUser } from '../lib/session.ts';
import { FELLES_CSS, FELLES_JS } from './felles.tsx';
import { Icon, type IconName } from './icons.tsx';
import { Layout } from './layout.tsx';
import { Mine } from './mine.tsx';
import { PlacePicker } from './place-picker.tsx';
// @ts-expect-error — shared client module without types
import { CONTENT_KINDS } from '../../public/js/content-refs.js';

/** The command of writing.js, its name and the keys for it. */
const TOOLS: [command: string, icon: IconName, name: MessageKey, keys?: string][] = [
  ['heading', 'heading', 'ms.heading', 'Control+Shift+1'],
  ['bold', 'bold', 'ms.bold', 'Control+B'],
  ['italic', 'italic', 'ms.italic', 'Control+I'],
  ['list', 'list', 'ms.list', 'Control+Shift+8'],
  ['numbers', 'numbers', 'ms.numbers', 'Control+Shift+7'],
  ['quote', 'quote', 'ms.quote', 'Control+Shift+9'],
  ['link', 'link', 'ms.link', 'Control+K'],
  ['picture', 'picture', 'pic.title'],
];

/** What an empty page can begin with: its name and its headings. */
const BEGINNINGS: [name: MessageKey, headings: MessageKey[]][] = [
  ['ms.sermon', ['ms.intro', 'ms.theText', 'ms.forUs', 'ms.end']],
  ['ms.devotional', ['ms.theText', 'ms.forUs', 'ms.prayer']],
  ['ms.study', ['ms.theText', 'ms.questions', 'ms.forUs', 'ms.prayer']],
];

export function ManuscriptEditor(props: { slug?: string; bible: string; user: SessionUser | null; locale: Locale; path: string }) {
  const t = makeT(props.locale);
  const kinds: [string, MessageKey][] = [
    ['', 'ms.all'], ['ref', 'ins.verses'],
    ...Object.entries(CONTENT_KINDS as Record<string, { all: MessageKey }>).map(([kind, { all }]): [string, MessageKey] => [kind, all]),
    ['ord', 'ins.words'],
  ];
  // `noindex`: an empty page to write on is never the answer to a search, and
  // `/manuskripter/ny?vers=…` is one address for each verse (#60).
  return (
    <Layout locale={props.locale} path={props.path} book={PAGE_BOOK.manuscripts} noindex title={`${t('u.editManuscript')} — FLOGVIT.bible`} description={t('u.manuscriptMeta')}
      styles={[FELLES_CSS, 'mine.css']} scripts={[FELLES_JS, 'user.js', 'manuscript-editor.js']}>
      <Mine user={props.user} wide>
        <h1 class="sr-only">{props.slug ? t('u.editManuscript') : t('u.newManuscript')}</h1>
        <div class="ms" data-manuscript-editor data-slug={props.slug || ''} data-bible={props.bible} {...refData()} data-show="write">
          <div class="ms-bar">
            <a class="fl-link" href={lhref('/manuskripter')} data-ms-leave>
              <Icon name="back" size={16} /> {t('nav.manuscripts')}
            </a>
            <div class="ms-tabs" role="group" aria-label={t('fl.show')}>
              <button type="button" data-ms-show="write" aria-pressed="true">{t('ms.write')}</button>
              <button type="button" data-ms-show="read" aria-pressed="false">{t('ms.read')}</button>
            </div>
          </div>
          <input type="text" data-editor-title placeholder={t('u.titleLabel')} class="ms-title" aria-label={t('u.titleLabel')} />
          <div class="ms-tools" role="group" aria-label={t('ms.tools')}>
            <button type="button" class="fl-action is-main" data-ms-insert aria-keyshortcuts="Control+J"><Icon name="plus" size={18} /> {t('ms.put')}</button>
            <div class="ms-signs">
              {TOOLS.map(([command, icon, name, keys]) => (
                <button type="button" class="icon-btn" data-ms-do={command} aria-label={t(name)} title={t(name)} aria-keyshortcuts={keys}><Icon name={icon} /></button>
              ))}
            </div>
          </div>
          <div class="ms-split">
            <div class="ms-write">
              <textarea data-editor-content class="ms-text" placeholder={t('u.writeHerePh')} aria-label={t('u.contentLabel')}></textarea>
              <div class="ms-begin" data-ms-begin hidden>
                <h2 class="fl-section-title">{t('ms.begin')}</h2>
                <div class="ms-begin-with">
                  {BEGINNINGS.map(([name, headings]) => (
                    <button type="button" class="fl-action" data-ms-headings={JSON.stringify(headings.map((h) => t(h)))}>{t(name)}</button>
                  ))}
                </div>
              </div>
            </div>
            <div class="ms-preview devotional-article" data-editor-preview tabindex={0} role="region" aria-label={t('ms.read')}></div>
          </div>
          <div class="ms-foot">
            <span class="mv-under" data-ms-saved role="status"></span>
            <button type="button" class="fl-action" data-editor-save>{t('ms.done')}</button>
          </div>
        </div>
        <template data-ms-chooser>
          <div class="ms-chooser">
            <input type="search" class="mv-field" autocomplete="off" enterkeyhint="done" aria-label={t('ms.putWhat')} placeholder={t('ms.putWhat')} />
            <div class="ms-kinds" role="group" aria-label={t('fl.show')} data-insert-kinds>
              {kinds.map(([kind, name]) => <button type="button" class="fl-chip" value={kind} aria-pressed={kind === '' ? 'true' : 'false'}>{t(name)}</button>)}
            </div>
            <div data-insert-place hidden>
              <button type="button" class="fl-action is-main ms-chosen" data-insert-chosen hidden></button>
              <PlacePicker />
            </div>
            <p class="mv-under" data-insert-said role="status"></p>
            <ul class="ins-hits" data-insert-hits></ul>
          </div>
        </template>
        {canKeepPictures() && (
          <template data-ms-pictures>
            <div class="ms-pictures">
              <p class="mv-under">{t('pic.lead')} {t('pic.seen')}</p>
              <label class="fl-action is-main ms-file">
                <Icon name="picture" size={18} /> {t('pic.choose')}
                <input type="file" class="sr-only" accept="image/*" multiple data-pic-file />
              </label>
              <p class="mv-under" data-pic-said role="status"></p>
              <section data-pic-mine hidden>
                <h3 class="fl-section-title">{t('pic.mine')}</h3>
                <p class="mv-under"><span data-pic-room></span> <a href={ACCOUNT_URL} target="_blank" rel="noopener">{t('pic.more')}</a></p>
                <ul class="ms-shelf" data-pic-list></ul>
              </section>
              <h3 class="fl-section-title">{t('pic.fromWeb')}</h3>
            </div>
          </template>
        )}
        <template data-ms-address>
          <form class="ms-address">
            <label class="pe-label"><span data-address-label></span> <input type="url" class="mv-field" name="address" required placeholder="https://" autocomplete="off" /></label>
            <label class="pe-label"><span data-text-label></span> <input type="text" class="mv-field" name="text" autocomplete="off" /></label>
            <p class="mv-under" data-address-said role="alert"></p>
            <button type="submit" class="fl-action is-main">{t('ms.put')}</button>
          </form>
        </template>
      </Mine>
    </Layout>
  );
}
