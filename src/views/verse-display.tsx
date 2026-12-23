// One verse with its original text, and the address of a verse in the reading view.

import type { VerseWithOriginal } from '../lib/bible.ts';
import { toUrlSlug } from '../lib/url-utils.ts';
// @ts-expect-error — delt klient-modul uten typer (formen bor ett sted, se #91)
import { verseHash } from '../../public/js/verse-hash.js';
import { Footnotes } from './footnotes.tsx';
import { tCtx } from '../lib/i18n.ts';

/** Statisk enkeltvers: nummer + tekst (+ fotnoter og grunntekst). */
export function VerseView({ data }: { data: VerseWithOriginal }) {
  const { verse, originalText, originalLanguage } = data;
  const hebrew = originalLanguage === 'hebrew';

  return (
    <div class="verse" data-verse-num={verse.verse}>
      <span class="verse-number-static">{verse.verse}</span>
      <span class="verse-text" data-verse-text>
        {verse.text}
        {verse.footnotes && verse.footnotes.length > 0 && <Footnotes footnotes={verse.footnotes} />}
      </span>
      {originalText && <OriginalVerseStrip text={originalText} hebrew={hebrew} />}
    </div>
  );
}

/** Grunnteksten under et vers, med «Hebr.»/«Gr.»-etiketten. Delt med lesesiden. */
export function OriginalVerseStrip({ text, hebrew }: { text: string; hebrew: boolean }) {
  return (
    <div
      class={`original-verse ${hebrew ? 'hebrew' : 'greek'}`}
      dir={hebrew ? 'rtl' : 'ltr'}
      lang={hebrew ? 'he' : 'el'}
    >
      <span class="undertekst-label" aria-hidden="true">
        {tCtx()(hebrew ? 'lang.hebrewShort' : 'lang.greekShort')}
      </span>
      {text}
    </div>
  );
}

/**
 * Lesevisnings-adressen til et vers eller en versrekke: `/joh/3#v16-18`.
 *
 * Hashen er formen i `public/js/verse-hash.js` (#91); her settes den sammen med
 * bok og kapittel, så lenkebyggerne i sidene ikke gjør det hver for seg. Uten
 * gyldig startvers blir det kapitteladressen alene.
 */
export function verseUrl(bookShortName: string, chapter: number, start?: number, end?: number | null): string {
  return `/${toUrlSlug(bookShortName)}/${chapter}${verseHash(start, end)}`;
}
