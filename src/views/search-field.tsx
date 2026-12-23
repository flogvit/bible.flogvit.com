// The search field on the page itself: on the search page and on the front page.
// A plain form, so it works without JavaScript. CSS: `.sr-form` in felles.css.

import { lhref, tCtx } from '../lib/i18n.ts';
import { Icon } from './icons.tsx';

export function SearchField({ query = '', bible }: { query?: string; bible?: string }) {
  const t = tCtx();
  return (
    <form class="sr-form" action={lhref('/sok')} method="get" role="search">
      <Icon name="search" size={18} />
      <input class="sr-input" type="search" name="q" value={query} placeholder={t('s.placeholder')} aria-label={t('s.placeholder')} autocomplete="off" />
      {bible && <input type="hidden" name="bible" value={bible} />}
      <button class="sr-submit" type="submit">{t('search.title')}</button>
    </form>
  );
}
