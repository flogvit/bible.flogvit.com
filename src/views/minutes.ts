import type { Translator } from '../lib/i18n.ts';

/** A reading time in words: «6 minutes». */
export const minutesLabel = (n: number, t: Translator) => (n === 1 ? t('cover.oneMinute') : t('cover.minutes', { n }));
