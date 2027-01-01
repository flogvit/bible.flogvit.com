// /hvordan-har-du-det (#523): the reader says how it is, and meets somebody in the
// Bible who has had it the same way, a verse, and a prayer to borrow. It is on the
// languages somebody has written it in (src/lib/how-are-you.ts), and nowhere else.
import { Hono } from 'hono';
import { raw } from 'hono/html';
import type { AppEnv } from '../../lib/session.ts';
import { HOW_ARE_YOU_LOCALES, HOW_ARE_YOU_PATH, howAreYouContent, howAreYouTexts, withoutHeading } from '../../lib/how-are-you.ts';
import { href, layoutProps, lhref } from '../../lib/i18n.ts';
import { DETAIL_STYLES } from '../../views/detail.tsx';
import { HOW_ARE_YOU_CSS, HowAreYou } from '../../views/how-are-you.tsx';
import { Layout } from '../../views/layout.tsx';
import { PEOPLE_CSS } from '../../views/person.tsx';
import { SCENES_CSS } from '../../views/story.tsx';
import { WATCH_CSS } from '../../views/watch-story.tsx';

const r = new Hono<AppEnv>();

r.get(HOW_ARE_YOU_PATH, async (c) => {
  const props = layoutProps(c);
  const texts = await howAreYouTexts(props.locale);
  // 302: which languages have it can change, as with the reading texts.
  if (!HOW_ARE_YOU_LOCALES.includes(props.locale)) return c.redirect(href(HOW_ARE_YOU_LOCALES[0]!, HOW_ARE_YOU_PATH), 302);
  if (!texts) return c.notFound();
  const { answers, weeks } = await howAreYouContent(texts, props.locale);
  const data = {
    sky: Object.fromEntries(answers.map((a) => [a.id, a.sky])),
    weeks: Object.fromEntries(
      Object.entries(weeks).map(([sky, days]) => [
        sky,
        days.map((d) => ({ ref: d.ref, href: lhref(d.path), first: withoutHeading(d.verses[0]?.text ?? ''), verses: d.verses.map((v) => [v.verse, v.text]) })),
      ]),
    ),
  };
  return c.html(
    <Layout
      {...props}
      locales={HOW_ARE_YOU_LOCALES}
      title={`${texts.words.title} — FLOGVIT.bible`}
      description={texts.words.description}
      book={40}
      styles={[...DETAIL_STYLES, PEOPLE_CSS, SCENES_CSS, WATCH_CSS, HOW_ARE_YOU_CSS]}
      scripts={['how-are-you.js']}
      wide
      band={
        <>
          <HowAreYou texts={texts} answers={answers} />
          <script type="application/json" data-hy-data>{raw(JSON.stringify(data).replaceAll('<', '\\u003c'))}</script>
        </>
      }
    />,
  );
});

export default r;
