// A collection of manuscripts that somebody has shared by a link, or published (#688): a page with what is in
// it, and one page for each part. On every part the others are one press away. The reader's own have
// the same look, made by public/js/collection-views.js.

import type { Child } from 'hono/jsx';
import { PAGE_BOOK } from '../lib/covers.ts';
import { lhref, makeT, tCtx, type Locale } from '../lib/i18n.ts';
import { CATALOG_PATHS } from '../lib/publications.ts';
import { KIND_NAME, PART_NAME, type SharedCollection } from '../lib/shared-collection.ts';
import { banded } from './cover.tsx';
import { FELLES_CSS, LinkRow } from './felles.tsx';
import { Layout } from './layout.tsx';
import { Markdown } from './markdown.tsx';

/** What the parts are called where nothing is: in a list, every one needs a name. */
const nameOf = (title: string, untitled: string) => title || untitled;

function Parts({ collection, base, at }: { collection: SharedCollection; base: string; at?: number }) {
  const t = tCtx();
  return (
    <ol class="co-parts">
      {collection.parts.map(({ title }, i) => (
        <li><a href={lhref(`${base}/${i + 1}`)} aria-current={at === i + 1 ? 'page' : undefined} data-proper-names>{nameOf(title, t('is.untitled'))}</a></li>
      ))}
    </ol>
  );
}

function PartPage({ collection, base, at }: { collection: SharedCollection; base: string; at: number }) {
  const t = tCtx();
  const of = collection.parts.length;
  const numbered = (n: number) => t(PART_NAME[collection.kind], { n, of });
  const { title, content } = collection.parts[at - 1]!;
  const to = (n: number) => {
    const part = collection.parts[n - 1];
    return part && <LinkRow path={`${base}/${n}`} name={nameOf(part.title, t('is.untitled'))} line={numbered(n)} />;
  };
  return (
    <>
      <details class="fl-bar">
        <summary><span class="fl-bar-of">{numbered(at)}</span> <span class="fl-bar-now" data-proper-names>{nameOf(title, t('is.untitled'))}</span></summary>
        <Parts collection={collection} base={base} at={at} />
      </details>
      <article class="devotional-article"><Markdown quotes text={content} /></article>
      <nav class="fl-list fl-prevnext" aria-label={t('co.contents')}>{to(at - 1)}{to(at + 1)}</nav>
    </>
  );
}

/**
 * `base`: the address of the whole, and a part is at `<base>/<number>`. `by`: who wrote it, and when, for one in the
 * catalogue. `foot`: what stands under it.
 */
export function SharedCollectionPage({ collection, base, at, by, foot, ...props }: {
  collection: SharedCollection; base: string; at?: number; by?: string; foot?: Child; locale: Locale; path: string;
}) {
  const t = makeT(props.locale);
  const name = nameOf(collection.name, t('is.untitled'));
  const part = at && collection.parts[at - 1];
  const title = part ? nameOf(part.title, t('is.untitled')) : name;
  return (
    <Layout {...props} noindex={!by} title={`${part ? `${title} — ${name}` : name} — FLOGVIT.bible`}
      description={by ? `${by}. ${collection.description || t(KIND_NAME[collection.kind])}` : t('co.sharedMeta')}
      {...banded({
        book: by ? PAGE_BOOK.catalog : PAGE_BOOK.manuscripts,
        title,
        sub: part ? by : [t(KIND_NAME[collection.kind]), by].filter(Boolean).join(' · '),
        back: part ? { href: base, label: name } : by ? { href: CATALOG_PATHS.devotionals, label: t('pub.catalog') } : undefined,
      })}
      styles={[FELLES_CSS, 'user.css', 'mine.css']} scripts={['shared-collection.js', ...(by ? ['publication.js'] : [])]}>
      <div class="user-main">
        <div class="reading-container" data-shared-collection={base} data-at={at}>
          {part ? <PartPage collection={collection} base={base} at={at} /> : (
            <>
              <p class="mv-lead" data-proper-names={collection.description ? '' : undefined}>{collection.description || t('co.sharedMeta')}</p>
              <p><a class="fl-action is-main" href={lhref(`${base}/1`)} data-co-go>{t('co.begin')}</a></p>
              <h2 class="fl-section-title">{t('co.contents')}</h2>
              <Parts collection={collection} base={base} />
            </>
          )}
          {foot}
        </div>
      </div>
    </Layout>
  );
}
