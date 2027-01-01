// The search field on the page itself: on the search page, on the front page and
// over a list, where it searches the list (`action`).
// A plain form, so it works without JavaScript. With it cmdk.js answers while the
// reader types, and felles.js over a list. CSS: `.sr-form` in felles.css.

import { lhref, tCtx } from '../lib/i18n.ts';
import { Icon } from './icons.tsx';

export function SearchField({
  query = '',
  bible,
  action = '/sok',
  placeholder,
  id,
}: {
  query?: string;
  bible?: string;
  action?: string;
  placeholder?: string;
  /** For a choice that stands outside the form and belongs to it (`<select form={id}>`). */
  id?: string;
}) {
  const t = tCtx();
  const label = placeholder ?? t('s.placeholder');
  return (
    <form class="sr-form" id={id} action={lhref(action)} method="get" role="search" data-list-search={action !== '/sok' || undefined}>
      <Icon name="search" size={18} />
      <input class="sr-input" type="search" name="q" value={query} placeholder={label} aria-label={label} autocomplete="off" />
      {bible && <input type="hidden" name="bible" value={bible} />}
      <button class="sr-submit" type="submit">{t('search.title')}</button>
    </form>
  );
}
