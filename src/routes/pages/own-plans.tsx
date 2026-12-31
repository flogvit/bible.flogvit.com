// Reading plans of the reader's own (#569). They are kept in the browser and synced, so the
// server gives the page and the islands fill it: plan-editor.js where a plan is made and
// changed, user.js where it is read and followed, as our own plans are.

import { Hono } from 'hono';
import type { AppEnv, SessionUser } from '../../lib/session.ts';
import { Layout } from '../../views/layout.tsx';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { bookName, booksData } from '../../lib/books-data.ts';
import { layoutProps, lhref, makeT, tFor, type Locale } from '../../lib/i18n.ts';
import { refData } from '../../lib/ref-data.ts';
import { verseRefLabel } from '../../lib/verse-ref-label.ts';
import { FELLES_CSS } from '../../views/felles.tsx';
import { Icon } from '../../views/icons.tsx';
import { Mine } from '../../views/mine.tsx';
import { PlanStart, PlanToday } from '../../views/plan.tsx';

const r = new Hono<AppEnv>();

const Back = ({ label }: { label: string }) => (
  <a class="fl-link" href={lhref('/leseplan')}>
    <Icon name="back" size={16} /> {label}
  </a>
);

function PlanEditor(props: { id?: string; user: SessionUser | null; locale: Locale; path: string }) {
  const t = makeT(props.locale);
  const title = props.id ? t('op.edit') : t('op.new');
  const parts = [
    { name: t('st.ot'), books: booksData.filter((b) => b.testament === 'OT') },
    { name: t('st.nt'), books: booksData.filter((b) => b.testament === 'NT') },
  ];
  return (
    <Layout locale={props.locale} path={props.path} book={PAGE_BOOK.plans} noindex
      title={`${title} — FLOGVIT.bible`} description={t('op.lead')}
      styles={[FELLES_CSS, 'mine.css']} scripts={['user.js', 'plan-editor.js']}>
      <Mine user={props.user}>
        <Back label={t('home.readingPlans')} />
        <h1>{title}</h1>
        <p class="mv-empty" data-empty hidden>{t('op.notFound')}</p>
        <div class="pe" data-plan-editor data-id={props.id ?? ''} {...refData()}>
          <label class="pe-label">
            {t('op.name')} <input type="text" class="mv-field" data-pe-name maxlength={200} autocomplete="off" />
          </label>
          <label class="pe-label">
            {t('op.about')} <textarea class="mv-field" data-pe-about rows={2} maxlength={2000}></textarea>
          </label>

          <details class="fl-group" name="pe-many" data-pe-quick>
            <summary class="fl-group-head"><h2 class="fl-count">{t('op.quick')}</h2></summary>
            {parts.map((part) => (
              <fieldset class="pe-books">
                <legend class="fl-section-title">{part.name}</legend>
                <label class="fl-chip">
                  <input type="checkbox" class="sr-only" data-pe-all /> {t('op.whole', { part: part.name })}
                </label>
                {part.books.map((b) => (
                  <label class="fl-chip">
                    <input type="checkbox" class="sr-only" data-pe-book={b.id} /> {bookName(b)}
                  </label>
                ))}
              </fieldset>
            ))}
            <div class="pe-pace">
              <label><input type="radio" name="pace" value="days" checked /> {t('op.byDays')}</label>
              <label><input type="radio" name="pace" value="perDay" /> {t('op.byChapters')}</label>
              <input type="number" class="mv-field" data-pe-number min="1" max="1500" value="30" inputmode="numeric" aria-label={t('op.byDays')} />
            </div>
            <p class="mv-under" data-pe-result role="status"></p>
            <button type="button" class="fl-action is-main" data-pe-divide disabled>{t('op.divide')}</button>
          </details>

          <details class="fl-group" name="pe-many" data-pe-by-list>
            <summary class="fl-group-head"><h2 class="fl-count">{t('op.list')}</h2></summary>
            <form data-pe-list-form>
              <textarea class="mv-field" rows={6} data-pe-list aria-label={t('op.list')}
                placeholder={[`${verseRefLabel(43, 3, 16, 17)}`, `${verseRefLabel(19, 23)}; ${verseRefLabel(45, 8, 1, 11)}`].join('\n')}></textarea>
              <select class="mv-field" data-pe-from aria-label={t('op.listFrom')} hidden>
                <option value="" selected>{t('op.listFrom')}</option>
              </select>
              <p class="mv-under" data-pe-list-answer role="status"></p>
              <button type="submit" class="fl-action is-main">{t('op.divide')}</button>
            </form>
          </details>

          <h2 class="fl-section-title" data-pe-days-title tabindex={-1}>{t('op.dayList')}</h2>
          <p class="mv-empty" data-pe-none>{t('op.noDays')}</p>
          <ol class="pe-days" data-pe-days></ol>
          <button type="button" class="fl-action" data-pe-add>{t('op.addDay')}</button>

          <div class="ms-foot">
            <span class="mv-under" data-pe-saved role="status"></span>
            <button type="button" class="fl-action is-main" data-pe-done>{t('ms.done')}</button>
          </div>
        </div>
        <template data-pe-day>
          <div class="pe-day">
            <div class="mv-items" data-places></div>
            <div data-pick>
              <select class="mv-field" data-pick-book aria-label={t('op.pickBook')}>
                <option value="">{t('op.pickBook')}</option>
                {parts.map((part) => (
                  <optgroup label={part.name}>
                    {part.books.map((b) => <option value={b.id}>{bookName(b)}</option>)}
                  </optgroup>
                ))}
              </select>
              <div class="pe-cells" role="group" aria-label={t('op.pickChapters')} data-pick-chapters hidden></div>
              <div data-pick-verses hidden>
                <div class="pe-pick-head">
                  <h3 data-pick-name></h3>
                  <button type="button" class="fl-chip" data-pick-whole>{t('op.wholeChapter')}</button>
                </div>
                <p class="mv-under">{t('op.pickHint')}</p>
                <p class="mv-under" data-pick-answer role="status"></p>
                <ol class="pe-verses" data-pick-list></ol>
              </div>
            </div>
            <form class="pe-place">
              <input type="text" class="mv-field" autocomplete="off" aria-label={t('op.place')}
                placeholder={t('op.placePh', { ref: `${verseRefLabel(43, 3)}, ${verseRefLabel(45, 8, 1, 11)}` })} />
              <button type="submit" class="fl-action">{t('op.add')}</button>
            </form>
            <p class="mv-under" data-answer role="status"></p>
            <label class="pe-label">
              {t('op.text')} <textarea class="mv-field" rows={5} data-text></textarea>
            </label>
            <div data-insert>
              <input type="search" class="mv-field" autocomplete="off" enterkeyhint="search" aria-label={t('ins.find')} placeholder={t('ins.find')} />
              <ul class="ins-hits" data-insert-hits></ul>
              <p class="mv-under" data-insert-said role="status"></p>
            </div>
            <div class="pe-do">
              <button type="button" class="fl-action" data-earlier>{t('op.earlier')}</button>
              <button type="button" class="fl-action" data-later>{t('op.later')}</button>
              <button type="button" class="fl-action" data-remove>{t('op.removeDay')}</button>
            </div>
          </div>
        </template>
      </Mine>
    </Layout>
  );
}

// Before /leseplan/:planId in user.tsx (pages.tsx).
r.get('/leseplan/ny', (c) => c.html(<PlanEditor {...layoutProps(c)} user={c.var.user} />));
r.get('/leseplan/egen/:id/rediger', (c) => c.html(<PlanEditor {...layoutProps(c)} user={c.var.user} id={c.req.param('id')} />));

r.get('/leseplan/egen/:id', (c) => {
  const t = tFor(c);
  const id = c.req.param('id');
  return c.html(
    <Layout {...layoutProps(c)} wide book={PAGE_BOOK.plans} noindex title={`${t('nav.readingPlan')} — FLOGVIT.bible`} description={t('op.lead')}
      styles={[FELLES_CSS, 'user.css', 'mine.css']} scripts={['user.js']}>
      <div class="mv-page">
        <Back label={t('home.readingPlans')} />
        <p class="mv-empty" data-empty hidden>{t('op.notFound')}</p>
        <div data-user-page="readingplan" data-own-plan={id} {...refData()} hidden>
          <h1 data-own-name></h1>
          <p class="mv-lead" data-own-about hidden></p>
          <PlanToday />
          <PlanStart />
          <div data-own-days></div>
          <div class="pe-do">
            <a class="fl-action" href={lhref(`/leseplan/egen/${encodeURIComponent(id)}/rediger`)}>{t('op.edit')}</a>
            <button type="button" class="fl-action" data-own-delete>{t('op.delete')}</button>
            <button type="button" class="fl-action is-main" data-own-delete-sure hidden>{t('op.deleteSure')}</button>
          </div>
        </div>
      </div>
    </Layout>,
  );
});

export default r;
