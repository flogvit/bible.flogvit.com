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
- **`media/all` holds the songs and films** (titles, where they belong, addresses),
  from the same two public indexes the site reads. It is as new as the last build:
  a song published since is in the apps after the next one. When an index cannot be
  read, the build stops before `index.json`.
- **A study pack also says what the site works out when it shows a page:** which day
  of the church year a reading is (`reading_days`, and the dates and colour in `days`),
  and what the page about each edition says (`editions`, all of them in every study
  pack, because a reader wants to know before fetching one).
- **A study pack has the names of the other languages too** (`also_called`, from
  `namesElsewhere()`), and a search pack those of the passages (`also`): «John the Baptist»
  is found in a pack in bokmål (#465). They are asked only when nothing is called that in
  the reader's own language. A new content language needs nothing.
- **A study pack has the page «How are you?»** (`how_are_you`: `kind`, `key` and `value`),
  only in the languages that have it (#532): one row for `words`, one for `talk`, then one for
  each `sky` and each `answer`, in the order of `generate/how_are_you/<language>.json`. A helpline that changes its number reaches the apps this way, without a new app.
- **A study pack has the picture of each event in a life** (`life_pictures`: `person`, `event`
  and `picture`, #547), from `lifePictures()`: the place in `keyEvents` from 0, and
  `<kind>/<id>` as in `sceneLines`. An event without a row has none on the site either.
- **The search text is folded by `src/lib/search-fold.ts`.** The app has the same
  function in Swift, held equal by `test/search-fold.fixture.json`. Change both.

## Publish them

`server/deploy-bibel-data.sh` builds and publishes the packs after the content is in
production, so a new commentary book reaches the apps by itself. By hand:

```sh
bun scripts/publish-packs.ts --from ../bibel-app-packs --dry-run    # what would change
bun scripts/publish-packs.ts --from ../bibel-app-packs
```

They are in the bucket `flogvit-media` under `system/bible-packs/`, public, and served as
<https://media.flogvit.com/bible-packs/index.json> (a 302 in `server/Caddyfile`). The list is
written last. The files of the list before it are left until the next time, because an app may
be fetching them; older ones are removed. The last line, `read back from …`, says that an app
can fetch the list and a file.
