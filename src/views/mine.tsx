// The frame of the reader's own pages (#351). Without FLOGVIT.plus there is
// nothing kept to show, so every one of them says what it is and how to get it.
//
// The page itself is in the document either way: when the account service does
// not answer, the server does not know the reader, but the browser does, and
// user.js puts it back (`data-mine-in`).

import type { Child } from 'hono/jsx';
import { lhref, tCtx } from '../lib/i18n.ts';
import { Icon } from './icons.tsx';
import { loginUrlHere, type SessionUser } from '../lib/session.ts';

/** What a reader with a subscription can keep. */
export function Kept({ open }: { open?: boolean }) {
  const t = tCtx();
  const rows = [
    ['/mine-vers', t('nav.myVerses'), t('my.out.verses')],
    ['/lesekart', t('nav.readingMap'), t('my.out.map')],
    ['/leseplan', t('home.readingPlans'), t('my.out.plans')],
    ['/manuskripter', t('nav.manuscripts'), t('my.out.manuscripts')],
  ] as const;
  return (
    <ul class="mv-gets">
      {rows.map(([path, name, line]) => (
        <li>
          {/* The reading plans can be read without an account. */}
          {open || path === '/leseplan' ? <a class="mv-get" href={lhref(path)}>{name} <Icon name="forward" size={16} /></a> : <span class="mv-get">{name}</span>}
          <span class="mv-under">{line}</span>
        </li>
      ))}
    </ul>
  );
}

export function Mine({ user, wide, children }: { user: SessionUser | null; wide?: boolean; children: Child }) {
  const t = tCtx();
  const plus = !!user?.plus;
  return (
    <div class={wide ? 'mv-page is-wide' : 'mv-page'}>
      <div class="mv-out" data-mine-out hidden={plus}>
        <h2>{t('nav.mine')}</h2>
        <p class="mv-lead">{t('my.out.lead')}</p>
        <Kept />
        <p>{t('my.out.plus')}</p>
        <p class="mv-ways">
          {!user && <a class="fl-action is-main" href={loginUrlHere()}>{t('chrome.login')}</a>}
          <a class="fl-action" href={lhref('/abonnement')}>{t('plus.readAbout')}</a>
        </p>
      </div>
      <div data-mine-in hidden={!plus}>{children}</div>
    </div>
  );
}
