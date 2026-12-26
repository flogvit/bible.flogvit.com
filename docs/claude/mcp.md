# MCP-serveren og CLI-en

Detaljene bak «MCP-serveren» i `CLAUDE.md` (#316).

## MCP-serveren — `mcp/` (#127)

`mcp.bible.flogvit.com/mcp` gir KI-assistenter (Claude, ChatGPT, Cursor …)
bibelteksten og studiestoffet som MCP-verktøy. Runbook og verktøyliste:
`mcp/README.md`.

- **Egen pakke, egne avhengigheter, eget image** — men den leser basen gjennom
  getterne i `src/lib/`. **Endrer du en getter, kjør `cd mcp && bun run test`
  også**: rotens `bun test` hopper over `mcp/` (`bunfig.toml`), fordi pakka har
  sin egen `node_modules`.
- **Én commit, to containere.** FLOGVIT ruller ut `bibel-mcp` fra samme commit
  som `bibel-hono`, og bare bibel setter deploy-taggen.
- **CLI-en `flogvit-bible` (`cli/`, #129) er en tynn klient av MCP-serveren**:
  kommandoene er verktøyene, lest fra `tools/list`. Et nytt verktøy er en ny
  kommando uten kodeendring i `cli/`; testene ligger i `mcp/test/cli.test.ts`.
  Repoet er også en Claude Code-markedsplass (`.claude-plugin/marketplace.json`
  → `cli/`), så skillen publiseres ved push — ingen deploy. How-to:
  `cli/README.md`.
- **Egen db-bruker med SELECT på `CONTENT_TABLES` og ingenting annet**
  (`mcp/src/grants.ts`). Får importen en ny innholdstabell, må grantene kjøres
  på nytt i prod; til da svarer `/healthz` 503 og navngir tabellen.
  **Going out, a table is dropped AFTER the release, never in `ensureSchema()`:**
  the migration runs before the containers are replaced, and the MCP server still
  running answers 503 when a table it knows is missing (#374). Take it out of the
  code, and drop it with a `prod-tiltak`, as `drop-verse-mappings.sh` does.
- **Sida om den er `/<lang>/mcp`** (#157), og landingssida på
  `mcp.bible.flogvit.com/` rendres fra de SAMME kildene: `src/lib/mcp-info.ts`
  (adresse, verktøy, kodesnutter) og `mcp.*` i `src/lib/dictionaries-mcp.ts`.
  **Nytt verktøy ⇒ ny rad i `TOOL_ROWS`**, ellers er `mcp/test/landing.test.ts`
  rød. Registeroppføringen er `mcp/server.json`; hvor serveren er oppført og
  hvordan den tas ned står i `mcp/README.md`.
