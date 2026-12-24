// Sørger for at kvn-pakken er RIKTIG STAGET og FAKTISK INSTALLERT før noe
// kjøres som trenger den. Kalles av `test`, `typecheck` og `dev`, og av
// hver `bun test <fil>` (test/preload.ts).
//
// Tre ting kan være galt, og alle var stille (#62, #124):
//
// 1. PAKKA ER IKKE INSTALLERT. `bun install` kan ikke bootstrappe en
//    `file:`-avhengighet som ikke ligger der ennå — og sier det ikke høyt:
//
//      $ bun install               # ferskt arbeidstre, kvn-package/ gitignort
//      FileNotFound: failed opening cache/package/version dir for @free-bible/kvn
//      65 packages installed
//      Failed to install 1 package
//      $ echo $?
//      0                           ← EXIT 0
//
//    `preinstall` løser det ikke: bun resolver `file:`-stier FØR
//    livssyklusskriptene, så stagingen kommer alltid ett hakk for sent. Og bun
//    KOPIERER pakka inn i node_modules (109 MB, ikke symlink), så det holder
//    ikke å fylle kvn-package/ etterpå — installasjonen må gjøres om.
//
// 2. PAKKA ER STAGET FOR BREDT. En full kopi av free-bible/kvn installerer seg
//    helt fint, så steg 1 merker ingenting — men da ligger free-bibles egne
//    `tests/` i bibel, og `bun test` fra roten kjører dem. Det var 36 røde
//    tester ingen kunne fikse herfra.
//
// 3. THE COPY IS OLD. free-bible moved on after the staging, and the code here
//    already uses what is new in it: «Export named 'sliceReadingPart' not found»
//    in a checkout staged the day before (#124). Not checked where there is no
//    free-bible to compare with.
//
// Derfor sjekkes ALLE TRE, og ikke bare «finnes pakka». Er alt i orden, gjør
// skriptet ingenting og koster en readdir og en stat per fil i kilden.

import fs from 'node:fs';
import { kvnFreshness } from './kvn-fresh.ts';
import { INSTALLED, SOURCE, TARGET, inventoryProblems } from './kvn-staging.ts';

/** Why the installed copy is not the one in free-bible, or null. */
function staleReason(): string | null {
  if (!fs.existsSync(INSTALLED) || !fs.existsSync(SOURCE)) return null;
  const f = kvnFreshness();
  return f.fresh ? null : f.reason;
}

const problems = inventoryProblems();
const installed = fs.existsSync(INSTALLED);
const stale = staleReason();

if (installed && problems.length === 0 && !stale) process.exit(0);

if (problems.length) {
  console.log(`kvn-package/ er ikke slik den skal være (${TARGET}):`);
  for (const p of problems) console.log(`  - ${p}`);
}
if (!installed) console.log('@free-bible/kvn er ikke installert.');
if (stale) console.log(`kvn: ${stale}`);
console.log('Stager og installerer på nytt.');

const stage = Bun.spawnSync(['bun', 'scripts/stage-kvn.ts'], {
  cwd: import.meta.dir + '/..',
  stdout: 'inherit',
  stderr: 'inherit',
});
if (stage.exitCode !== 0) process.exit(stage.exitCode ?? 1);

const install = Bun.spawnSync(['bun', 'install'], {
  cwd: import.meta.dir + '/..',
  stdout: 'inherit',
  stderr: 'inherit',
});
if (install.exitCode !== 0) process.exit(install.exitCode ?? 1);

// `bun install` avslutter med 0 selv når den IKKE fikk installert pakka. Uten
// denne sjekken ville skriptet meldt suksess og latt neste steg feile på en
// import — altså nøyaktig den stille feilen vi er her for å fjerne.
if (!fs.existsSync(INSTALLED)) {
  console.error(
    [
      '',
      '@free-bible/kvn ble fortsatt ikke installert.',
      '',
      `Forventet: ${INSTALLED}`,
      'Sjekk at søsterkatalogen free-bible finnes, eller sett FREE_BIBLE_DIR.',
    ].join('\n'),
  );
  process.exit(1);
}
const stillStale = staleReason();
if (stillStale) {
  console.error(`@free-bible/kvn er fortsatt gammel: ${stillStale}`);
  process.exit(1);
}
