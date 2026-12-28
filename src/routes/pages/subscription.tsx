// /abonnement: what a subscription gives, what it costs, and the button that
// buys the pass for the Bible alone (#414). The pass is shown when konto sells it.
//
// The page is in the cache for everybody who is not signed in, so the price
// follows the language of the page, never the browser's country.
import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { ACCOUNT_URL, loginUrl } from '../../lib/session.ts';
import { currentLocale, layoutProps, lhref, tFor } from '../../lib/i18n.ts';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { forSale, openCheckout } from '../../lib/pass.ts';
import { prisVist } from '../../lib/pris.mjs';
import { absoluteUrl } from '../../lib/site-url.ts';
import { Layout } from '../../views/layout.tsx';
import { banded } from '../../views/cover.tsx';
import { FELLES_CSS } from '../../views/felles.tsx';
import { Kept } from '../../views/mine.tsx';

const r = new Hono<AppEnv>();
const PATH = '/abonnement';

/** konto hears from Stripe a few seconds after the reader is back: look again so many times. */
const LOOKS = 10;

r.get(PATH, async (c) => {
  const t = tFor(c);
  const { user } = c.var;
  const sale = await forSale();
  const price = (amounts: Record<string, number> | null) => {
    const p = prisVist(amounts, currentLocale());
    return p && t('pass.year', { price: p.price, med: p.med });
  };
  const [pass, plus] = [price(sale.pass), price(sale.plus)];
  const here = absoluteUrl(lhref(PATH));
  const bought = !!user && !user.plus && c.req.query('kjop') === 'pass';
  const look = Number(c.req.query('se')) || 0;
  if (bought && look < LOOKS) c.header('Refresh', `3; url=${lhref(PATH)}?kjop=pass&se=${look + 1}`);
  return c.html(
    <Layout
      {...layoutProps(c)}
      {...banded({ book: PAGE_BOOK.subscription, title: t('pass.title') })}
      title={`${t('pass.title')} — FLOGVIT.bible`}
      description={`${t('my.out.lead')} ${t('my.out.plus')}`}
      styles={[FELLES_CSS, 'mine.css']}
    >
      <div class="mv-page">
        {bought && <p class="mv-said" role="status">{t('pass.thanks')}</p>}
        {c.req.query('feil') && <p class="mv-said" role="alert">{t('pass.failed')}</p>}
        <p class="mv-lead">{user?.plus ? t(user.onlyPass ? 'pass.have' : 'pass.havePlus') : t('my.out.lead')}</p>
        <Kept open={user?.plus} />
        {user?.plus ? (
          <p class="mv-ways"><a class="fl-action" href={ACCOUNT_URL}>{t('u.manageAccount')}</a></p>
        ) : (
          <>
            <p>{t('my.out.plus')}</p>
            {pass && !bought && (
              <section class="mv-offer">
                <h2>{t('pass.name')}</h2>
                <p class="mv-price">{pass}</p>
                <p>{t('pass.line')}</p>
                {user ? (
                  <form method="post" action={lhref(PATH)}>
                    <input type="hidden" name="csrf" value={user.csrf} />
                    <button class="fl-action is-main">{t('pass.buy')}</button>
                  </form>
                ) : (
                  <a class="fl-action is-main" href={loginUrl(here)}>{t('pass.login')}</a>
                )}
                <p class="mv-under">{t('pass.renews')}</p>
              </section>
            )}
            <section class="mv-offer">
              <h2>FLOGVIT.plus</h2>
              {plus && <p class="mv-price">{plus}</p>}
              <p>{t('pass.plusLine')}</p>
              <a class="fl-action" href="https://flogvit.com/plus/">{t('pass.plusRead')}</a>
            </section>
          </>
        )}
      </div>
    </Layout>,
  );
});

/** The button: to Stripe's checkout as the signed-in reader, and back here afterwards. */
r.post(PATH, async (c) => {
  const { user } = c.var;
  const page = lhref(PATH);
  const { csrf } = await c.req.parseBody();
  if (!user || user.plus) return c.redirect(page, 303);
  if (!user.csrf || csrf !== user.csrf) return c.redirect(`${page}?feil=1`, 303);
  const opened = await openCheckout(c.req.header('cookie') ?? '', user.csrf, currentLocale(), absoluteUrl(page));
  return c.redirect(opened === 'have' ? page : (opened?.url ?? `${page}?feil=1`), 303);
});

export default r;
