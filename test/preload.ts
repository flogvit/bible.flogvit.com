// Runs before the tests, however they are started (bunfig.toml).

// A kvn copy older than free-bible fails on an import that has nothing to do with
// the change (#124), also when one file is run with `bun test <file>`. The `test`
// script runs this too: when the package is missing altogether, Bun has already
// looked for it by now, and only the next run finds it.
const kvn = Bun.spawnSync([process.execPath, 'scripts/ensure-kvn.ts'], {
  cwd: `${import.meta.dir}/..`,
  stdout: 'inherit',
  stderr: 'inherit',
});
if (kvn.exitCode !== 0) process.exit(kvn.exitCode ?? 1);

// The songs on the chapter, theme, person and story pages come from
// FLOGVIT.music's public index on the internet (src/lib/songs.ts). Without this,
// every page the suite renders would fetch it: the suite would need the network
// and could turn red on a slow connection. Empty turns the songs off; a test that
// wants songs points `MUSIC_INDEX_URL` at its own server (test/songs.test.ts).
process.env.MUSIC_INDEX_URL ??= '';
// The films (src/lib/films.ts, #402), for the same reason.
process.env.VIDEO_INDEX_URL ??= '';
