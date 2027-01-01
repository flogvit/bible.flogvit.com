// The contents of a long page (#694). A bar that stays at the top while one reads says where one is, opens the whole
// list, and leads to the one before and after. On a wide screen the list can stand beside the text instead.
// Without JavaScript the list still opens and its links work. Behaviour: public/js/contents-bar.js.

import { Icon } from './icons.tsx';
import { tCtx } from '../lib/i18n.ts';

export const CONTENTS_JS = 'contents-bar.js';

export interface Entry {
  id: string;
  title: string;
  /** What stands under it, with names of their own: the ten commandments. */
  within?: Entry[];
}

const Entries = ({ entries }: { entries: Entry[] }) => (
  <ol>{entries.map(({ id, title, within }) => <li><a href={`#${id}`}>{title}</a>{within && within.length > 0 && <Entries entries={within} />}</li>)}</ol>
);

/** `name`: what the whole is called. `aside`: on a wide screen `ContentsAside` is there instead. */
export function ContentsBar({ name, entries, lang, aside }: { name: string; entries: Entry[]; lang?: string; aside?: boolean }) {
  const t = tCtx();
  return (
    <nav class={aside ? 'fl-bar fl-contents has-aside' : 'fl-bar fl-contents'} aria-label={t('conf.contents')} lang={lang} data-contents data-name={name}>
      <details>
        <summary><span class="fl-bar-of">{name}</span> <span class="fl-bar-now">{t('conf.contents')}</span></summary>
        <Entries entries={entries} />
      </details>
      <button type="button" class="icon-btn" hidden data-contents-by="-1" aria-label={t('conf.before')}><Icon name="up" size={20} /></button>
      <button type="button" class="icon-btn" hidden data-contents-by="1" aria-label={t('conf.after')}><Icon name="next" size={20} /></button>
    </nav>
  );
}

export function ContentsAside({ entries, lang }: { entries: Entry[]; lang?: string }) {
  const t = tCtx();
  return (
    <nav class="fl-contents-aside" aria-label={t('conf.contents')} data-contents-aside>
      <h2 class="dt-title">{t('conf.contents')}</h2>
      <div lang={lang}><Entries entries={entries} /></div>
    </nav>
  );
}
