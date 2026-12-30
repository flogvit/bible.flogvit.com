// «Made by us» (#442): what is our own, the licence, and where to fetch it. The
// list on «Help and about», and the line under a translation of ours.

import type { Child } from 'hono/jsx';
import { tCtx, type MessageKey } from '../lib/i18n.ts';

const PROJECT = 'https://github.com/flogvit/free-bible';
const LICENCE = 'https://github.com/flogvit/free-bible#licence';
const CC_BY = 'https://creativecommons.org/licenses/by/4.0/';

const Project = () => <a href={PROJECT} rel="noopener">free-bible</a>;
const Licence = () => <a href={LICENCE} rel="noopener license">MIT</a>;
const CcBy = () => <a href={CC_BY} rel="noopener license">CC BY 4.0</a>;

/** A sentence with links where it says {licence}, {ccby} and {project}. */
function Sentence({ k }: { k: MessageKey }) {
  const links: Record<string, Child> = { licence: <Licence />, ccby: <CcBy />, project: <Project /> };
  return <>{tCtx()(k).split(/\{(\w+)\}/).map((part, i) => (i % 2 ? links[part] : part))}</>;
}

export function OwnWork() {
  const t = tCtx();
  return (
    <>
      <p>{t('own.intro')}</p>
      <ul>
        <li>{t('own.bibles')}</li>
        <li>{t('own.henry')}</li>
        <li>{t('own.texts')}</li>
        <li>{t('own.drawings')}</li>
      </ul>
      <p><Sentence k="own.free" /></p>
      <h3>{t('own.others')}</h3>
      <p>{t('own.othersBody')}</p>
    </>
  );
}

/** On the page of one of our own editions. */
export const OwnEdition = () => <p data-own-edition><Sentence k="own.edition" /></p>;

/** Under a commentary we have translated: who did it, with what, and that it is free. */
/** `modernised`: the work is in its own language, in today's words (#530). */
export const OwnTranslation = ({ models, modernised }: { models: readonly string[]; modernised?: boolean }) => (
  <p class="cm-models">
    {tCtx()(modernised ? 'own.modernised' : 'own.translated', { models: models.join(', ') })} · <Licence /> · <Project />
  </p>
);
