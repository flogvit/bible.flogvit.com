// The reader's own collections of manuscripts (#688): a book, a series of sermons, Bible studies over several
// days. They are kept in the browser and synced, so the server gives the page and the islands
// fill it: collection.js and collection-editor.js. A part is a manuscript, on its own page.

import { Hono } from 'hono';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { layoutProps, lhref, makeT, tFor, type Locale } from '../../lib/i18n.ts';
import { refData } from '../../lib/ref-data.ts';
import type { AppEnv, SessionUser } from '../../lib/session.ts';
import { KIND_NAME, KINDS } from '../../lib/shared-collection.ts';
import { FELLES_CSS, FELLES_JS } from '../../views/felles.tsx';
import { Icon } from '../../views/icons.tsx';
import { Layout } from '../../views/layout.tsx';
import { Mine } from '../../views/mine.tsx';

const r = new Hono<AppEnv>();

const Back = ({ label }: { label: string }) => (
  <a class="fl-link" href={lhref('/manuskripter')}>
    <Icon name="back" size={16} /> {label}
  </a>
);

function CollectionEditor(props: { id?: string; user: SessionUser | null; locale: Locale; path: string }) {
  const t = makeT(props.locale);
  const title = t(props.id ? 'co.edit' : 'co.new');
  return (
    <Layout locale={props.locale} path={props.path} book={PAGE_BOOK.manuscripts} noindex title={`${title} — FLOGVIT.bible`} description={t('co.lead')}
      styles={[FELLES_CSS, 'mine.css']} scripts={[FELLES_JS, 'user.js', 'collection-editor.js']}>
      <Mine user={props.user}>
        <Back label={t('nav.manuscripts')} />
        <h1>{title}</h1>
        {!props.id && <p class="mv-lead">{t('co.lead')}</p>}
        <p class="mv-empty" data-empty hidden>{t('co.notFound')}</p>
        <div class="pe" data-collection-editor data-id={props.id ?? ''} {...refData()}>
          <fieldset class="pe-books">
            <legend class="pe-label">{t('co.kind')}</legend>
            {KINDS.map((kind) => (
              <label class="fl-chip"><input type="radio" class="sr-only" name="kind" value={kind} /> {t(KIND_NAME[kind])}</label>
            ))}
          </fieldset>
          <label class="pe-label">
            {t('co.name')} <input type="text" class="mv-field" data-co-name maxlength={200} autocomplete="off" />
          </label>
          <label class="pe-label">
            {t('co.about')} <textarea class="mv-field" data-co-about rows={2} maxlength={2000}></textarea>
          </label>

          <h2 class="fl-section-title" data-co-contents tabindex={-1}>{t('co.contents')}</h2>
          <p class="mv-empty" data-co-none>{t('co.none')}</p>
          <ol class="pe-days" data-co-list></ol>
          <p><button type="button" class="fl-action is-main" data-co-add>{t('co.bookAdd')}</button></p>

          <details class="fl-group" name="co-more" data-co-have hidden>
            <summary class="fl-group-head"><h2 class="fl-count">{t('co.have')}</h2></summary>
            <div class="co-haves" data-co-have-list></div>
            <p class="mv-under" data-co-have-said role="status"></p>
            <button type="button" class="fl-action" data-co-put-in>{t('co.putIn')}</button>
          </details>

          <details class="fl-group" name="co-more" data-co-paste>
            <summary class="fl-group-head"><h2 class="fl-count">{t('co.paste')}</h2></summary>
            <p class="mv-under">{t('co.pasteLead')}</p>
            <textarea class="mv-field co-text" rows={8} data-co-text aria-label={t('co.text')}></textarea>
            <div data-co-preview hidden>
              <label class="pe-label">{t('co.divideAt')} <select class="mv-field" data-co-way></select></label>
              <p class="mv-under" data-co-result role="status"></p>
              <ol class="co-found" data-co-found></ol>
              <p class="mv-under" data-co-said role="alert"></p>
              <button type="button" class="fl-action is-main" data-co-make>{t('co.make')}</button>
            </div>
          </details>

          <div class="ms-foot">
            <span class="mv-under" data-co-saved role="status"></span>
            <button type="button" class="fl-action is-main" data-co-done>{t('ms.done')}</button>
          </div>
        </div>
      </Mine>
    </Layout>
  );
}

// Every id begins with «col-», so an address of a manuscript can never be one of these.
r.get('/manuskripter/samling/ny', (c) => c.html(<CollectionEditor {...layoutProps(c)} user={c.var.user} />));
r.get('/manuskripter/samling/:id{col-.+}/rediger', (c) => c.html(<CollectionEditor {...layoutProps(c)} user={c.var.user} id={c.req.param('id')} />));

r.get('/manuskripter/samling/:id{col-[^/]+}', (c) => {
  const t = tFor(c);
  return c.html(
    <Layout {...layoutProps(c)} wide book={PAGE_BOOK.manuscripts} noindex title={`${t('co.title')} — FLOGVIT.bible`} description={t('co.lead')}
      styles={[FELLES_CSS, 'user.css', 'mine.css']} scripts={['user.js', 'collection.js']}>
      <div class="mv-page">
        <Back label={t('nav.manuscripts')} />
        <p class="mv-empty" data-empty hidden>{t('co.notFound')}</p>
        <div data-collection data-id={c.req.param('id')} {...refData()} hidden>
          <p class="mv-under" data-co-kind></p>
          <h1 data-co-name></h1>
          <p class="mv-lead" data-co-about hidden></p>
          <p><a class="fl-action is-main" data-co-go hidden>{t('co.begin')}</a></p>
          <h2 class="fl-section-title">{t('co.contents')}</h2>
          <p class="mv-empty" data-co-none hidden>{t('co.none')}</p>
          <div data-co-list></div>
          <div class="pe-do"><a class="fl-action" data-co-edit>{t('co.edit')}</a></div>
          <div data-co-share></div>
          <div class="pe-do"><button type="button" class="fl-action" data-co-delete>{t('co.delete')}</button></div>
          <div data-co-sure hidden>
            <p>{t('co.deleteAsk')}</p>
            <div class="pe-do">
              <button type="button" class="fl-action is-main" data-co-keep>{t('co.deleteKeep')}</button>
              <button type="button" class="fl-action" data-co-all>{t('co.deleteAll')}</button>
              <button type="button" class="fl-action" data-co-stop>{t('common.cancel')}</button>
            </div>
          </div>
        </div>
      </div>
    </Layout>,
  );
});

export default r;
