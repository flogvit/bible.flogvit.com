import { Router, Request, Response } from 'express';
import { parseReference, formatParsedReference } from '../../src/lib/reference-parser';
import { getVerse } from '../../src/lib/bible';

export const verseRefsRouter = Router();

/** Et innsiktspanel har et titalls maler; taket hindrer at én POST blir et masseoppslag. */
const MAX_REFS = 100;

export interface VerseRefResult {
  refString: string;
  text: string;
  url: string;
  formattedRef: string;
}

/**
 * Slår opp `{{ref}}`-malene i innsiktspanelet (`VerseTemplateText`).
 * En referanse som ikke kan leses, eller som peker forbi kapittelslutten, er
 * UTELATT fra svaret — da viser klienten referansen selv, som før.
 * En kapittelreferanse uten vers får referansen som tekst, ikke hele kapitlet.
 */
export function resolveVerseRefs(refs: string[], bible: string): Record<string, VerseRefResult> {
  const result: Record<string, VerseRefResult> = {};

  for (const refString of refs) {
    const parsed = parseReference(refString);
    if (!parsed.success || !parsed.reference) continue;

    const ref = parsed.reference;
    const formattedRef = formatParsedReference(ref);
    let text = formattedRef;

    if (ref.verseStart) {
      const texts: string[] = [];
      for (let v = ref.verseStart; v <= (ref.verseEnd ?? ref.verseStart); v++) {
        const verse = getVerse(ref.book.id, ref.chapter, v, bible);
        if (verse) texts.push(verse.text);
      }
      if (texts.length === 0) continue;
      text = texts.join(' ');
    }

    result[refString] = { refString, text, url: ref.url, formattedRef };
  }

  return result;
}

/**
 * POST /api/verse-refs
 * Body: { refs: string[], bible?: string }
 * Svar: Record<refString, VerseRefResult>
 */
verseRefsRouter.post('/', (req: Request, res: Response) => {
  const { refs, bible = 'osnb2' } = req.body ?? {};

  if (!Array.isArray(refs) || !refs.every((r) => typeof r === 'string') || typeof bible !== 'string') {
    res.status(400).json({ error: 'Missing refs array' });
    return;
  }
  if (refs.length > MAX_REFS) {
    res.status(400).json({ error: `At most ${MAX_REFS} refs` });
    return;
  }

  try {
    res.set('Cache-Control', 'no-cache');
    res.json(resolveVerseRefs(refs, bible));
  } catch (error) {
    console.error('Error resolving verse refs:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
