// E-mail to the ones who review, through Scaleway TEM with fetch: the same way as konto.
// Without a key (locally, in the tests) the message goes to the log instead.

import { absoluteUrl } from './site-url.ts';

/** The accounts that may review, from `REVIEWER_EMAILS` (comma separated). Read when called, for the tests. */
export function reviewerEmails(): string[] {
  return (process.env.REVIEWER_EMAILS ?? '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
}

export const REVIEW_PATH = '/manuskripter/gjennomgang';

/** One line, whatever an author has called the manuscript. */
const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim().slice(0, 120);

/** To each reviewer. Never throws: what the author or the reader did has succeeded already. */
export async function tellReviewers(what: 'submitted' | 'reported', title: string, author: string | null): Promise<void> {
  const subject = `${what === 'submitted' ? 'Manuskript venter på deg' : 'Manuskript er rapportert'}: ${oneLine(title)}`;
  const text = [
    what === 'submitted' ? 'Et manuskript er sendt inn til katalogen. Det er ikke synlig før du har godkjent det.' : 'En leser har rapportert et manuskript i katalogen. Det er fortsatt synlig.',
    `Tittel: ${oneLine(title)}\nForfatter: ${author ? oneLine(author) : 'uten navn'}`,
    `Les og avgjør: ${absoluteUrl(`/nb${REVIEW_PATH}`)}`,
  ].join('\n\n');
  await Promise.all(reviewerEmails().map((to) => send(to, subject, text)));
}

async function send(to: string, subject: string, text: string): Promise<void> {
  const { SCW_TEM_API_KEY: key, SCW_DEFAULT_PROJECT_ID: project, SCW_TEM_REGION: region = 'fr-par' } = process.env;
  if (!key || !project) {
    console.log(`[mail] no key, not sent: ${subject}`);
    return;
  }
  try {
    const res = await fetch(`https://api.scaleway.com/transactional-email/v1alpha1/regions/${region}/emails`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-auth-token': key },
      body: JSON.stringify({ from: { email: process.env.MAIL_FROM || 'noreply@flogvit.com', name: 'FLOGVIT.bible' }, to: [{ email: to }], subject, text, project_id: project }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error(`[mail] not sent: ${res.status} ${await res.text()}`);
  } catch (err) {
    console.error('[mail] not sent:', err);
  }
}
