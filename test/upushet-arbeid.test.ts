/**
 * VAKT: en ferdig fiks får ikke ligge i ÉN kopi på ÉN disk (#111).
 *
 * Saken: `59f5cb4` og `915e2f6` — hele svaret for `.no` på #101 og #98/#99 —
 * ble skrevet 2026-08-24 og lå sju døgn på den lokale `bibel-no` uten å finnes
 * på noen remote. Ingenting sa fra: treet var rent, `bun test` var grønt, og
 * CLAUDE.md pekte på commitene som om de var levert. En disk som ryker, eller
 * en `reset` på feil gren, tar dem med seg.
 *
 * Årsaken var at ingen automatikk ser dit: orkesterets `bergning` sveiper
 * `smie/*` og `testsmie/*`, og en `bibel-no`-utsjekk faller utenfor begge.
 * Denne vakta er den sveipen, lagt der bibel selv kan kjøre den — merge-porten.
 *
 * Den leser LOKALE remote-refs framfor å gå på nettet: en merge-port skal ikke
 * være treg og flakete. Prisen er at en foreldet ref kan gi falsk rødt (grenen
 * ER pushet, refen er gammel — `git fetch` retter det); den motsatte,
 * farlige retningen krever at noen sletter grenen på GitHub.
 *
 * Halvdelene måler BEGGE veier med vilje. Arbeidsgrenene (`smie/*`,
 * `testsmie/*`) er UNNTATT, for det er nettopp arbeid skallet leverer: uten
 * det unntaket ville vakta vært rød i hver eneste kjøring, altså ingen vakt i
 * det hele tatt. Unntaket er GRENEN og ikke HEAD — en `bibel-no`-utsjekk er
 * sin egen HEAD, og et HEAD-unntak ville gjort vakta blind for saken den
 * finnes for. Og uten kravet om at det FINNES grener og SHA-er å måle, ville
 * «returner tom liste» bestått.
 */
import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { instruksjonsfiler } from './instruksjonsfiler';

const ROOT = resolve(import.meta.dir, '..');

/**
 * Grener skallet selv leverer. Disse er arbeid under utførelse — de er upushet
 * i det normale tilfellet, og andre samtidige økter deler refene med oss.
 */
const ARBEIDSGRENER = [/^smie\//, /^testsmie\//];

/**
 * SESJONSTRÆRNE (#278). En gren som står UTSJEKKET i et levende arbeidstre
 * under `.claude/worktrees/` er en økt eller en Dux-jobb som holder på — samme
 * kategori som arbeidsgrenene over, bare navngitt av Claude Code
 * (`worktree-<navn>`) i stedet for av skallet.
 *
 * Uten unntaket var vakta SELVLÅSENDE igjen, og målt: Dux dømmer og bygger hver
 * PR i et slikt tre, på en lokal gren (`worktree-pr-273-text-size`), og kjører
 * porten INNE i det. Porten var dermed rød på main så lenge en jobb sto åpen,
 * Dux la testporten til side som «rød uten endringen også», og mutasjonstesten
 * stod igjen med bare `typecheck` — #273 ble avvist som ubeviselig
 * 2026-11-27 selv om testen dens er 11/15 rød uten rettelsen.
 *
 * Unntaket er TREET, ikke navnet: forsvinner treet (eller står det som
 * `prunable`, katalogen er borte), dømmes grenen som før — da er den nettopp
 * arbeid som ble liggende igjen på én disk. Og en `bibel-no`-utsjekk utenfor
 * `.claude/worktrees/` er aldri omfattet, så #111 er like synlig.
 */
const SESJONSTRE = '/.claude/worktrees/';

/** `git worktree list --porcelain` → grenene som står utsjekket i et levende sesjonstre. */
export function sesjonsgrener(porcelain: string): Set<string> {
  const ut = new Set<string>();
  for (const blokk of porcelain.split(/\n\s*\n/)) {
    const linjer = blokk.split('\n');
    const sti = linjer.find((l) => l.startsWith('worktree '))?.slice('worktree '.length);
    const gren = linjer.find((l) => l.startsWith('branch refs/heads/'))?.slice('branch refs/heads/'.length);
    const borte = linjer.some((l) => l === 'prunable' || l.startsWith('prunable '));
    if (sti && gren && !borte && sti.includes(SESJONSTRE)) ut.add(gren);
  }
  return ut;
}

/** Arbeidstrærne slik git har dem, injisert så regelen kan måles uten å lage trær. */
type Arbeidstrær = () => string;
const gitsArbeidstrær: Arbeidstrær = () => git('worktree', 'list', '--porcelain').ut;

/**
 * ENDRINGSLOGGEN, som deployen committer FØR den kjører testene (#113).
 *
 * Den er samme kategori som arbeidsgrenene over — arbeid under utførelse, som
 * SKALLET leverer — bare på `main` i stedet for på en egen gren. Deployeren
 * pusher den ved suksess og ruller den HELT tilbake ved feil; den er aldri
 * strandet arbeid.
 *
 * Uten unntaket er vakta SELVLÅSENDE, og det er ikke en teori: deployen skrev
 * commiten, testporten ble rød på nettopp den, deployen rullet tilbake, og
 * neste runde gjorde det samme — hvert kvarter, uten at bibel kunne rulles ut i
 * det hele tatt. Målt 2026-09-03 kl. 04:15, `main` = `fc7b1f5` mot
 * `origin/main` = `91504f4`, med `RELEASE.md` som eneste fil i diffen.
 *
 * Navnet er deployerens egen `LOGGFIL`.
 */
const ENDRINGSLOGG = 'RELEASE.md';

/**
 * Commit-er som bevisst får ligge lokalt, med en grunn. Som `NORDIC_PROPER` er
 * hver oppføring en påstand, ikke et gjemmested — den er tom i dag.
 */
const UNNTATT: Record<string, string> = {};

// ---------------------------------------------------------------- REGELEN

/** Det vakta trenger å vite om git, injisert så regelen kan måles uten et repo. */
export type GitFakta = {
  /** Finnes SHA-en som en commit i DETTE repoet? */
  erCommit(sha: string): boolean;
  /** Er den nådd fra minst én remote-ref? */
  påRemote(sha: string): boolean;
  /** Ligger den på en arbeidsgren — altså arbeid skallet er i ferd med å levere? */
  påArbeidsgren(sha: string): boolean;
};

/**
 * De commitene som bare finnes her. En SHA som ikke resolver, er et ANNET
 * repos commit (deploy-tagger fra `flogvit-com-server` står i CLAUDE.md) og
 * er ikke vår å svare for.
 *
 * Unntaket er ARBEIDSGRENEN, ikke HEAD: en `bibel-no`-utsjekk er sin egen
 * HEAD, og et HEAD-unntak ville gjort vakta blind for nettopp saken den
 * finnes for.
 */
export function påÉnDisk(shas: string[], g: GitFakta): string[] {
  return shas.filter(
    (sha) =>
      !(sha in UNNTATT) &&
      g.erCommit(sha) &&
      !g.påRemote(sha) &&
      !g.påArbeidsgren(sha),
  );
}

/**
 * Er ALT det upushede på grenen bare endringsloggen? (#113)
 *
 * `null` betyr at vi ikke fikk vite det — grenen har ingen upstream, og da vet
 * vi ikke hva «upushet» er. Da svarer den NEI, altså grenen dømmes som før:
 * en manglende måling er aldri et frikort, og en gren uten upstream er nettopp
 * klassen #111 ble skrevet for.
 *
 * TOM LISTE er også nei. Er det ingenting upushet, er grenen ikke etterlatt av
 * denne grunnen, og da skal den andre regelen få svare — ellers ville en gren
 * ingen remote kjenner sluppet unna på at den ikke har noe å pushe.
 */
export function bareEndringsloggen(filer: string[] | null): boolean {
  return filer !== null && filer.length > 0 && filer.every((f) => f === ENDRINGSLOGG);
}

// ------------------------------------------------------------------- GIT

function git(...args: string[]): { ok: boolean; ut: string } {
  const p = Bun.spawnSync(['git', ...args], { cwd: ROOT, stderr: 'pipe' });
  return { ok: p.exitCode === 0, ut: new TextDecoder().decode(p.stdout).trim() };
}

/** Hver lokal gren med SHA-en tuppen står på, i én git-kjøring. */
function lokaleGrener(): [gren: string, tupp: string][] {
  return git('for-each-ref', '--format=%(refname:short) %(objectname)', 'refs/heads')
    .ut.split('\n')
    .filter(Boolean)
    .map((l) => l.split(' ') as [string, string]);
}

function erArbeidsgren(gren: string): boolean {
  return ARBEIDSGRENER.some((re) => re.test(gren));
}

/** Grenens upstream som en ref git kan lese, eller `null` når den ikke har én. */
type Oppstrøm = (gren: string) => string | null;

/** Upstreamen slik git har den i `.git/config`. */
const gitsOppstrøm: Oppstrøm = (gren) => {
  const opp = git('rev-parse', '--abbrev-ref', `${gren}@{upstream}`);
  return opp.ok && opp.ut ? opp.ut : null;
};

/**
 * Filene som er endret av det som ligger upushet på grenen — altså mellom
 * grenens upstream og grenen selv. `null` når grenen ikke HAR en upstream.
 *
 * `git diff` gir unionen over hele spennet, så én commit som rører noe annet
 * enn endringsloggen holder til å felle unntaket.
 */
function upushedeFiler(gren: string, oppstrøm: Oppstrøm): string[] | null {
  const opp = oppstrøm(gren);
  if (!opp) return null;
  const d = git('diff', '--name-only', `${opp}..${gren}`);
  if (!d.ok) return null;
  return d.ut.split('\n').filter(Boolean);
}

/**
 * DOMMEN, på ETT sted. Grenene vakta melder som etterlatt.
 *
 * Den står som en funksjon og ikke inne i testen fordi PROBE-testen under må
 * spørre NØYAKTIG den samme regelen. Første utgave bygget predikatet på nytt
 * der, og da var mutasjonen «fjern unntaket» GRØNN: porten målte sin egen kopi
 * i stedet for regelen den skulle vokte. Se #113.
 */
function etterlatteGrener(
  oppstrøm: Oppstrøm = gitsOppstrøm,
  arbeidstrær: Arbeidstrær = gitsArbeidstrær,
): string[] {
  // FORFILTERET (#268): en gren hvis tupp nås fra en remote, frikjennes av
  // `påRemote` uansett, og hver git-kjøring koster ~40 ms på en travel maskin.
  // Fem per gren over ~30 grener sprengte Buns 5 s-tak og felte deployen. Én
  // kjøring finner commit-ene ingen remote har; bare de grenene dømmes fullt.
  const bareHer = new Set(git('rev-list', '--branches', '--not', '--remotes').ut.split('\n'));
  const iSesjon = sesjonsgrener(arbeidstrær());
  return lokaleGrener()
    .filter(([, tupp]) => bareHer.has(tupp))
    .map(([gren]) => gren)
    // Another run's probes go before the costly part. A run killed by the time
    // limit leaves its probes behind, and judging them made the next run slower
    // still, until every run was killed. Our own are what the tests measure.
    .filter((b) => !b.startsWith('probe/') || b.startsWith(`${PROBE}/`))
    .filter(
      (b) =>
        !erArbeidsgren(b) &&
        !iSesjon.has(b) &&
        !bareEndringsloggen(upushedeFiler(b, oppstrøm)) &&
        påÉnDisk([b], fakta).length > 0,
    );
}

const fakta: GitFakta = {
  erCommit: (sha) => git('rev-parse', '--verify', '--quiet', `${sha}^{commit}`).ok,
  påRemote: (sha) =>
    git('branch', '-r', '--contains', sha, '--format=%(refname)').ut.length > 0,
  påArbeidsgren: (sha) =>
    git('branch', '--contains', sha, '--format=%(refname:short)')
      .ut.split('\n')
      .filter(Boolean)
      .some(erArbeidsgren),
};

/**
 * SHA-ene dokumentasjonen navngir. Deploy-tagger bærer også en («…-091af4e»).
 * Sakene står ordrett i prosjektskillene (#164), så alle instruksjonsfilene
 * leses — ikke bare rotas `CLAUDE.md`.
 */
function shaerIClaudeMd(): string[] {
  const tekst = instruksjonsfiler()
    .map((fil) => readFileSync(resolve(ROOT, fil), 'utf8'))
    .join('\n');
  return [...new Set(tekst.match(/\b[0-9a-f]{7,40}\b/g) ?? [])];
}

// ----------------------------------------------------------------- PROBEN

/**
 * Probe-grenene får et navn per KJØRING (#268). Med faste navn slettet én
 * kjøring den andres probe midt i målingen — merge-beviset og deployen kjører
 * porten samtidig mot de samme refene — og «ekte arbeid skal fortsatt meldes»
 * ble rødt uten at noe var galt.
 */
const PROBE = `probe/${process.pid}-${Date.now()}`;

/**
 * For the tests that judge branches: a git run per unpushed branch is over Bun's
 * 5 s on a busy machine (#268), and a test killed there leaves its probes behind.
 */
const GIT_TIMEOUT_MS = 30_000;

/**
 * En gren én commit foran `origin/main` der bare `fil` er endret. Bygget med
 * `commit-tree`: ingen index, intet arbeidstre, ingen HEAD som flyttes.
 */
function lagProbeGren(navn: string, fil: string): void {
  const base = git('rev-parse', 'origin/main').ut;
  const blob = Bun.spawnSync(['git', 'hash-object', '-w', '--stdin'], {
    cwd: ROOT,
    stdin: new TextEncoder().encode('probe\n'),
  });
  const sha = new TextDecoder().decode(blob.stdout).trim();
  const linjer = git('ls-tree', base).ut.split('\n').map((l) => {
    const [meta, navnDel] = l.split('\t');
    if (navnDel !== fil) return l;
    const [modus, type] = meta!.split(' ');
    return `${modus} ${type} ${sha}\t${navnDel}`;
  });
  const tre = Bun.spawnSync(['git', 'mktree'], {
    cwd: ROOT,
    stdin: new TextEncoder().encode(`${linjer.join('\n')}\n`),
  });
  const treSha = new TextDecoder().decode(tre.stdout).trim();
  const commit = git('commit-tree', treSha, '-p', base, '-m', `probe: ${fil}`).ut;
  expect(git('branch', navn, commit).ok, `kunne ikke lage ${navn}`).toBe(true);
}

/**
 * Fila som IKKE er endringsloggen velges av treet, ikke av en literal: en fil
 * som forsvinner ville ellers gjort halvdelen til en tom påstand. En FIL, ikke
 * en katalog (#167): `.claude/` ble første oppføring i treet, og en katalog
 * byttet ut med en blob i `mktree` gir ingen diff.
 */
function annenFil(): string {
  return git('ls-tree', 'origin/main')
    .ut.split('\n')
    .filter((l) => l.split(' ')[1] === 'blob')
    .map((l) => l.split('\t')[1]!)
    .filter((f) => f && f !== ENDRINGSLOGG)[0]!;
}

/**
 * Det «GRENA» melder: regelen, minus probe-grenene. De er vaktas egne
 * gjenstander — en samtidig kjørings, eller en som ble drept før den ryddet —
 * og aldri arbeid noen har gjort.
 */
function grenaFunn(): string[] {
  return etterlatteGrener().filter((b) => !b.startsWith('probe/'));
}

// ----------------------------------------------------------------- TESTER

describe('upushet arbeid (#111)', () => {
  test('REGELEN: en commit uten remote og uten arbeidsgren er på én disk', () => {
    const g: GitFakta = {
      erCommit: (s) => s !== 'annetrepo',
      påRemote: (s) => s === 'pushet',
      påArbeidsgren: (s) => s === 'underarbeid',
    };
    // Begge veier: bare den som er UTEN begge, meldes.
    expect(
      påÉnDisk(['pushet', 'underarbeid', 'annetrepo', 'alene'], g),
    ).toEqual(['alene']);
  });

  test('DEPLOYENS EGEN LOGG er ikke strandet arbeid (#113)', () => {
    // Den som lukker hullet. Deployen committer `RELEASE.md` FØR testene, så
    // `main` ligger én commit foran `origin/main` mens porten kjører — og
    // vakta felte da deployen på dens egen mellomtilstand, hvert kvarter.
    expect(bareEndringsloggen(['RELEASE.md'])).toBe(true);
  });

  test('…men ÉN annen fil er nok til at grenen meldes som før', () => {
    // Den viktigste halvdelen: unntaket skal ikke kunne bære ekte arbeid ut av
    // vakta. Rører spennet noe utover loggen, gjelder #111 uendret.
    expect(bareEndringsloggen(['RELEASE.md', 'src/app.ts'])).toBe(false);
    expect(bareEndringsloggen(['src/app.ts'])).toBe(false);
  });

  test('EN MANGLENDE MÅLING ER IKKE ET FRIKORT', () => {
    // `null` = grenen har ingen upstream, altså vet vi ikke hva som er upushet.
    // Det er nettopp klassen #111 ble skrevet for, og den skal dømmes som før.
    expect(bareEndringsloggen(null)).toBe(false);
    // Tom liste betyr «ingenting upushet» — da har unntaket ingenting å si, og
    // den andre regelen skal få svare.
    expect(bareEndringsloggen([])).toBe(false);
  });

  test('GRENA: begge retningene, målt på en gren som FAKTISK ligger foran', () => {
    // DEN SOM MÅLER UTFALLET. De tre testene over er ren logikk, og
    // sammensetningen i «GRENA» kan bare prøves når en gren VIRKELIG er foran
    // sin upstream — en tilstand som varer fra deployen committer til den
    // ruller tilbake, altså sjelden når porten kjører. En port som venter på
    // at tilstanden skal dukke opp, måler ingenting.
    const annen = annenFil();
    expect(annen, 'fant ingen annen fil i treet å måle mot').toBeTruthy();
    const logg = `${PROBE}/logg`;
    const kilde = `${PROBE}/kilde`;

    // Upstreamen GIS probe-grenene i stedet for å skrives i `.git/config` (#268):
    // Dux kjører porten der `.git/config` er skrivebeskyttet, og der feilet
    // `--set-upstream-to` i stillhet — probe-loggen sto uten upstream og ble
    // meldt som etterlatt, så deployen var rød på vaktas egen probe. Alle andre
    // grener får upstreamen sin fra git, akkurat som i «GRENA».
    const oppstrøm: Oppstrøm = (gren) =>
      gren.startsWith(`${PROBE}/`) ? 'origin/main' : gitsOppstrøm(gren);

    try {
      lagProbeGren(logg, ENDRINGSLOGG);
      lagProbeGren(kilde, annen!);

      // Forutsetningen: begge ligger faktisk foran, og rører hver sin fil.
      expect(git('diff', '--name-only', `origin/main..${logg}`).ut).toBe(ENDRINGSLOGG);
      expect(git('diff', '--name-only', `origin/main..${kilde}`).ut).toBe(annen!);

      // SAMME funksjon som «GRENA» dømmer med — ikke en kopi av regelen.
      const meldt = etterlatteGrener(oppstrøm);

      expect(meldt, 'deployens egen logg skal IKKE felle porten').not.toContain(logg);
      expect(meldt, 'ekte arbeid skal fortsatt meldes').toContain(kilde);
    } finally {
      // Ryddes uansett utfall — en etterlatt probe-gren ville felt vakta selv.
      git('branch', '-D', logg);
      git('branch', '-D', kilde);
    }
  }, GIT_TIMEOUT_MS);

  test('INGEN STILLE SKIP: det finnes grener og SHA-er å måle', () => {
    expect(git('rev-parse', '--is-inside-work-tree').ut).toBe('true');
    expect(lokaleGrener().length).toBeGreaterThan(0);
    const kjente = shaerIClaudeMd().filter(fakta.erCommit);
    expect(kjente.length).toBeGreaterThan(0);
  });

  test('GRENA: en annen kjørings probe-gren feller ikke porten (#268)', () => {
    // Merge-beviset og deployen kjører porten SAMTIDIG i hvert sitt arbeidstre,
    // og alle trærne deler refene. En annen kjørings probe-gren som rører
    // kildekode, er nettopp «ekte arbeid» for regelen — men den er vaktas egen.
    const fremmed = `probe/annen-kjoring-${process.pid}/kilde`;
    try {
      lagProbeGren(fremmed, annenFil());
      expect(grenaFunn()).not.toContain(fremmed);
    } finally {
      git('branch', '-D', fremmed);
    }
  }, GIT_TIMEOUT_MS);

  test('SESJONSTRÆRNE: bare en levende utsjekk under .claude/worktrees/ er arbeid under utførelse (#278)', () => {
    const tre = (sti: string, gren: string, ekstra = '') =>
      `worktree ${sti}\nHEAD 1111111111111111111111111111111111111111\nbranch refs/heads/${gren}\n${ekstra}`;
    const liste = [
      tre('/u/bibel', 'bibel-no'),
      tre('/u/bibel/.claude/worktrees/pr-273-text-size', 'worktree-pr-273-text-size', 'locked\n'),
      tre('/u/bibel/.claude/worktrees/gammel', 'worktree-gammel', 'prunable gitdir file points to non-existent location\n'),
      'worktree /u/bibel/.claude/worktrees/løs\nHEAD 2222222222222222222222222222222222222222\ndetached\n',
    ].join('\n');
    // Begge veier: den levende sesjonen er unntatt; bibel-no-utsjekken (#111) og
    // et tre hvis katalog er borte, er det ikke.
    expect([...sesjonsgrener(liste)]).toEqual(['worktree-pr-273-text-size']);
  });

  test('SESJONSTRÆRNE: parseren leser gits egen liste, og finner dette treet', () => {
    // Uten denne ville et nytt porcelain-format gjort unntaket stille tomt —
    // og vakta rød i hver Dux-jobb igjen.
    const egen = gitsArbeidstrær();
    expect(egen).toContain(`worktree ${ROOT}`);
    const meg = git('symbolic-ref', '--quiet', '--short', 'HEAD');
    if (meg.ok && ROOT.includes(SESJONSTRE)) expect(sesjonsgrener(egen).has(meg.ut)).toBe(true);
  });

  test('SESJONSTRÆRNE: målt på en gren som FAKTISK ligger foran — og meldes igjen når treet er borte', () => {
    const annen = annenFil();
    const kilde = `${PROBE}/sesjon`;
    const oppstrøm: Oppstrøm = (gren) =>
      gren.startsWith(`${PROBE}/`) ? 'origin/main' : gitsOppstrøm(gren);
    const liste = (sti: string, ekstra = '') =>
      () => `${gitsArbeidstrær()}\n\nworktree ${sti}\nHEAD 0\nbranch refs/heads/${kilde}\n${ekstra}`;
    try {
      lagProbeGren(kilde, annen);
      // SAMME funksjon som «GRENA» dømmer med.
      expect(etterlatteGrener(oppstrøm, liste('/x/bibel/.claude/worktrees/sesjon'))).not.toContain(kilde);
      expect(etterlatteGrener(oppstrøm, liste('/x/bibel/.claude/worktrees/sesjon', 'prunable\n'))).toContain(kilde);
      expect(etterlatteGrener(oppstrøm, liste('/x/bibel-no'))).toContain(kilde);
      expect(etterlatteGrener(oppstrøm, () => gitsArbeidstrær())).toContain(kilde);
    } finally {
      git('branch', '-D', kilde);
    }
  }, GIT_TIMEOUT_MS);

  test('GRENA: hver lokal gren som ikke er en arbeidsgren finnes på en remote', () => {
    const etterlatte = grenaFunn();
    expect(
      etterlatte,
      `Grener som bare finnes på denne disken: ${etterlatte.join(', ')}. ` +
        'Push dem, eller slett dem hvis arbeidet er forkastet.',
    ).toEqual([]);
  }, GIT_TIMEOUT_MS);

  test('DOKUMENTASJONEN: hver commit CLAUDE.md peker på finnes på en remote', () => {
    const alene = påÉnDisk(shaerIClaudeMd(), fakta);
    expect(
      alene,
      `CLAUDE.md peker på commit-er som ikke finnes på noen remote: ${alene.join(', ')}.`,
    ).toEqual([]);
  });
});
