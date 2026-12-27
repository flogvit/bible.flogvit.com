# Content packs for the native apps (#406)

The apps (`flogvit/flogvit-com-bibel-app`) read everything from SQLite files on the
device. Those files, the packs, are derived from the same database as the site.

## Build them

```sh
bun scripts/build-packs.ts --out ../bibel-app-packs                      # all of them
bun scripts/build-packs.ts --out <dir> --only bible/osnb,study/nb        # some of them
```

It needs the local database with the content imported. `index.json` is written
last, so a reader of the list finds every file it names. A file that is there
already is not written again, and old files are left: an app may be fetching one.

## What the apps rely on

- **The version is the content's.** It is a hash of the rows, and stands in the
  file name. Unchanged content keeps its version, and nobody fetches it again.
- **`format` (`PACK_FORMAT`) is a contract with apps already installed.** A new
  kind of pack is fine, they skip it. A change they cannot read needs a new
  number, and the old list kept beside it.
- **`counts` and `parts` decide what a reader is told:** more of something they
  have is announced, anything else is a silent correction. A commentary has one
  part per book, so a new book is a small download.
- **Every content table is either in a pack or in `NOT_IN_PACKS` with the
  reason** (`src/lib/packs.ts`). `test/build-packs.test.ts` is red otherwise.
- **The search text is folded by `src/lib/search-fold.ts`.** The app has the same
  function in Swift, held equal by `test/search-fold.fixture.json`. Change both.

## Publish them

Not decided yet: where the files are served from (#406). When it is, building and
uploading is a step in the server repository's `deploy-bibel-data.sh`, after the
content is in production, so that a new commentary book reaches the apps by itself.
