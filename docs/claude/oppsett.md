# Oppsett, kvn-package og lokal innlogging

Detaljene bak «Oppsett» i `CLAUDE.md` (#316). Saken bak kvn-stagingen står i skill `kvn-staging`.

## Oppsett
- **`bun run oppsett`** — fersk klone eller nytt arbeidstre. Stager kvn-pakken og
  kjører `bun install`. `bun install` ALENE er ikke nok, se neste avsnitt.
- Eneste runtime-dependency er `hono` + lokal `@free-bible/kvn`.
- `.env` (gitignort): `DB_PORT=3326` for lokal DBngin-MySQL (instansen «generic»,
  som ALLE produkter deler siden 2026-07-30 — se `flogvit.com/lokal-db.sh`).
  Uten `.env` faller testene tilbake til 3306 og 33 DB-tester feiler på «Access
  denied»; et ferskt arbeidstre trenger derfor en `.env` (den er gitignort og
  følger ikke med).
- Prod-DB: managed MySQL (db-flogvit) via `DB_HOST`/`DB_PORT`/`DB_USER`/`DB_PASSWORD`/`DB_NAME`.

### kvn-package/ er en VENDRET kopi (#62, #112) — skill `kvn-staging`
- `@free-bible/kvn` er en gitignort `file:`-avhengighet som stages fra
  `../free-bible/kvn`. `bun install` klarer ikke å bootstrappe den og avslutter
  likevel med 0; derfor kjører `test`, `typecheck` og `dev` `ensure-kvn.ts` først,
  og hver `bun test <fil>` gjør det i `test/preload.ts`. Den stager på nytt også
  når kopien er eldre enn free-bible (#124). Vakt: `test/ensure-kvn.test.ts`.
- **`scripts/kvn-staging.ts` eier HVITLISTA** (`src`, `mappings`, `package.json`,
  `tsconfig.json`) og river alt annet — en full kopi dro free-bibles 17 testfiler
  inn i `bun test` og gjorde merge-porten rød (#62). Ikke legg stagingen i
  `preinstall`; deployen kaller samme skript.
- **`STRIPPED_FIELDS` stripper pakkas devDependencies**, aldri `dependencies`: en
  devDependency får man av rotprosjektet. Uten det var 108 av 115 pakker i
  `bun.lock` free-bibles testverktøy (#112). Vakter: `test/kvn-staging.test.ts`,
  `test/laaste-avhengigheter.test.ts`.

## Lokal innlogging (konto uten DB)
konto kan kjøres lokalt med in-memory store — full login/sync-flyt uten å røre noen DB:
```bash
cd ../konto && DB_DISABLED=1 PORT=3020 bun src/index.ts   # kontoer forsvinner ved restart # dux-drift: ignore
```
bibel-dev peker allerede på http://localhost:3020 (session.ts). Registrer en bruker med
`POST http://localhost:3020/api/auth/register {email, password}` (eller via UI-et) —
fv-session-cookien deles på localhost på tvers av porter, så bibel ser innloggingen og
sync mot lokal MySQL virker.
