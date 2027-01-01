import { Hono } from 'hono';
import { getDictionaryArticle, getDictionaryList } from '../../lib/bible.ts';
import { withApiIds } from '../../lib/api-ids.ts';
import { NO_CACHE, internFeil } from './util.ts';

const r = new Hono();

/** GET /api/dictionary: every article, without its text. */
r.get('/', async (c) => {
  try {
    return c.json({ articles: withApiIds('/api/dictionary', await getDictionaryList()) }, 200, NO_CACHE);
  } catch (error) {
    return internFeil(c, 'Error fetching the dictionary', error);
  }
});

/** GET /api/dictionary/:id: one article. */
r.get('/:id', async (c) => {
  try {
    const article = await getDictionaryArticle(c.req.param('id'));
    if (!article) return c.json({ error: 'Article not found' }, 404);
    return c.json({ id: article.id, language: article.language, ...article.data }, 200, NO_CACHE);
  } catch (error) {
    return internFeil(c, 'Error fetching an article of the dictionary', error);
  }
});

export default r;
