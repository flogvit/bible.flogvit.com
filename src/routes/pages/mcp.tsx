// /mcp — how to use the MCP server (#127) from an AI assistant (#157).
//
// A HOW-TO, not an explanation: the reader came to connect an assistant, so
// the address and the steps per client come first, and what the server is
// gets two sentences. Names, addresses and code come from lib/mcp-info.ts,
// which the server's own landing page renders from too.

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { Layout } from '../../views/layout.tsx';
import { CARDS_CSS, CardPage, Fold, Folds } from '../../views/cards.tsx';
import { banded } from '../../views/cover.tsx';
import { Icon } from '../../views/icons.tsx';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { layoutProps, tFor, lhref, type Translator, type MessageKey } from '../../lib/i18n.ts';
import {
  MCP_EDITIONS, MCP_REGISTRY_NAME, MCP_SOURCE_URL, MCP_TOOL_NAMES, MCP_URL, SNIPPETS, SUPPORT_EMAIL, TOOL_ROWS,
} from '../../lib/mcp-info.ts';

const r = new Hono<AppEnv>();

/** A translated sentence with ONE placeholder rendered as an element, not as text. */
function withSlot(t: Translator, key: MessageKey, slot: string, el: unknown) {
  const [before, after = ''] = t(key).split(`{${slot}}`);
  return <>{before}{el}{after}</>;
}

const Code = ({ children }: { children: string }) => (
  <pre class="mcp-code" tabindex={0}><code>{children}</code></pre>
);

const FileSnippet = ({ t, file, code, k = 'mcp.fileBody' }: { t: Translator; file: string; code: string; k?: MessageKey }) => (
  <>
    <p>{withSlot(t, k, 'file', <code>{file}</code>)}</p>
    <Code>{code}</Code>
  </>
);

r.get('/mcp', (c) => {
  const t = tFor(c);
  return c.html(
    <Layout {...layoutProps(c)} wide {...banded({ book: PAGE_BOOK.assistants, title: t('mcp.crumb'), sub: t('mcp.sub') })}
      title={`${t('mcp.title')} — FLOGVIT.bible`} description={t('mcp.meta')} styles={[CARDS_CSS, 'mcp.css']} scripts={['mcp.js']}>
      <CardPage>
        <p class="card-prose">{t('mcp.intro')}</p>

        <section class="set-card mcp-address">
          <span class="mcp-address-label">{t('mcp.addrLabel')}</span>
          <code class="mcp-address-url" data-mcp-address>{MCP_URL}</code>
          <button type="button" class="card-main" data-mcp-copy hidden>
            <Icon name="copy" size={18} />
            <span role="status">{t('mcp.copy')}</span>
          </button>
          <span class="mcp-address-facts">{t('mcp.facts')}</span>
        </section>

        <h2 class="set-heading" id="connect">{t('mcp.connectH')}</h2>
        <Folds>
          <Fold id="claude" name="Claude" line={t('mcp.claudeLine')} open>
            <ol>
              <li>{t('mcp.claude1')}</li>
              <li>{t('mcp.claude2')}</li>
              <li>{t('mcp.claude3')}</li>
            </ol>
            <p class="mcp-note">{t('mcp.claudeTeam')}</p>
          </Fold>
          <Fold id="chatgpt" name="ChatGPT" line={t('mcp.chatgptLine')}>
            <ol>
              <li>{t('mcp.chatgpt1')}</li>
              <li>{t('mcp.chatgpt2')}</li>
              <li>{t('mcp.chatgpt3')}</li>
            </ol>
            <p class="mcp-note">{t('mcp.chatgptNote')}</p>
          </Fold>
          <Fold id="claude-code" name="Claude Code">
            <p>{t('mcp.terminal')}</p>
            <Code>{SNIPPETS.claudeCode}</Code>
          </Fold>
          <Fold id="cursor" name="Cursor">
            <FileSnippet t={t} file="~/.cursor/mcp.json" code={SNIPPETS.cursor} />
          </Fold>
          <Fold id="vscode" name="VS Code">
            <FileSnippet t={t} file=".vscode/mcp.json" code={SNIPPETS.vscode} k="mcp.vscodeBody" />
          </Fold>
          <Fold id="gemini" name="Gemini CLI">
            <FileSnippet t={t} file="~/.gemini/settings.json" code={SNIPPETS.gemini} />
          </Fold>
          <Fold id="windsurf" name="Windsurf">
            <FileSnippet t={t} file="~/.codeium/windsurf/mcp_config.json" code={SNIPPETS.windsurf} />
          </Fold>
          <Fold id="other" name={t('mcp.otherH')}>
            <p>{t('mcp.other1')}</p>
            <Code>{SNIPPETS.bridge}</Code>
            <p>{t('mcp.inspector')}</p>
            <Code>{SNIPPETS.inspector}</Code>
          </Fold>
        </Folds>

        <h2 class="set-heading">{t('mcp.serverH')}</h2>
        <p class="card-prose">{t('mcp.whatIs')}</p>
        <Folds>
          <Fold id="tools" name={t('mcp.toolsH')}>
            <p>{t('mcp.toolsIntro', { n: MCP_TOOL_NAMES.length })}</p>
            <ul class="mcp-tools">
              {TOOL_ROWS.map((row) => (
                <li>
                  <p class="mcp-tool-names">
                    {row.tools.map((name, i) => <>{i > 0 && ', '}<code>{name}</code></>)}
                  </p>
                  <p>{t(row.what)}</p>
                  <p class="mcp-ask"><span class="mcp-ask-label">{t('mcp.colAsk')}:</span> <q>{t(row.ask)}</q></p>
                </li>
              ))}
            </ul>
            <p>{t('mcp.refs')}</p>
          </Fold>
          <Fold id="editions" name={t('mcp.editionsH')}>
            <p>{t('mcp.editionsIntro')}</p>
            <ul data-proper-names>
              {MCP_EDITIONS.map((e) => (
                <li>
                  <a href={lhref(`/oversettelser/${e.id}`)}><strong>{e.name}</strong></a> — {t(e.what)}
                </li>
              ))}
            </ul>
            <h3>{t('mcp.licenceH')}</h3>
            <p>{t('mcp.licence1')}</p>
            <p>{t('mcp.licence2')}</p>
            <p><a href={lhref('/oversettelser')}>{t('mcp.licenceLink')}</a></p>
          </Fold>
          <Fold id="privacy" name={t('mcp.privacyH')}>
            <p>{t('mcp.privacy1')}</p>
            <p>{t('mcp.limits')}</p>
            <p><a href="https://flogvit.com/personvern">{t('mcp.privacyLink')}</a></p>
          </Fold>
          <Fold id="support" name={t('mcp.supportH')}>
            <p>{withSlot(t, 'mcp.support1', 'email', <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>)}</p>
            <ul>
              <li>
                <a href="https://github.com/flogvit/bible.flogvit.com/issues" target="_blank" rel="noopener noreferrer">{t('mcp.issuesLink')}</a>
              </li>
              <li>
                <a href={MCP_SOURCE_URL} target="_blank" rel="noopener noreferrer">{t('mcp.sourceLink')}</a>
              </li>
            </ul>
            <p>{withSlot(t, 'mcp.registry', 'name', <code>{MCP_REGISTRY_NAME}</code>)}</p>
          </Fold>
        </Folds>
      </CardPage>
    </Layout>,
  );
});

export default r;
