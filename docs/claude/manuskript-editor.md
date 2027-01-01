# The manuscript editor (#581)

The page is `src/views/manuscript-editor.tsx`, and these are its parts in `public/js/`:

- `manuscript-text.js` reads the format: `textParts()` for the lines, `linePieces()` for one of them.
  The browser (`ref-text.js`) and the server (`src/views/markdown.tsx`) both draw from it. The texts of
  free-bible are read with `ours`: there «3. Mosebok 19» begins a sentence, and not a list.
- `writing.js` is what a button, a key or Enter does with the text: pure functions, tested alone.
- `insert-content.js` finds what can be put in. It is the same one as in a reading plan.
- `writing-now.js` and `writing-bar.js` are the way back.

**The apps read and write the same format** (`Writing.kt`, `MarkField.kt` and their twins). A new sign, or a
new kind in `CONTENT_KINDS`, goes into all of them.

## Signs

- `#` to `######` with or without a space, `> `, `- `, `1. `, `**`, `*`, `[text](https://…)`, and
  `![text](https://…)` alone on its line.
- `[kind:id|name]` for what has a page. Alone on its line it is a card, or the text of the verse; in a
  sentence it is a link. `CONTENT_KINDS` in `content-refs.js` says what the kinds are and where they lead.
  `ord` is an article of the dictionary (#638). A word without one has no page: `/api/content` marks it
  `plain`, and its explanation goes in as text.
- A picture is fetched by `https` only. In somebody else's manuscript a link out of the site is shown as
  its words (`markdown.tsx`): what is published is not to send readers anywhere.

## A new kind of content

One line in `CONTENT_KINDS`, its names in `names()` in `src/lib/content-search.ts`, the label in
`CONTENT_KEYS` in `layout.tsx`, and the page in `PAGES` in `writing-bar.js`. The test puts in one of
every kind and opens what it leads to.

## The way back

The editor writes `bible-writing` in `sessionStorage` when it is left, and «Done» and the way to the
manuscripts take it away. `chrome.js` loads `writing-bar.js` when it is there. The bar is inside
`.site-header`, so that `--header-h` counts it. What is chosen on the other page is sent back as `put`,
and the editor puts it in where the caret was.

## Versions (#657)

`public/js/manuscript-versions.js` is what is done to a manuscript: keep it, hold it, write on from an old
one, copy it. It is tested alone, and `Manuscript.swift`, `Manuscript.kt` and `Manuscript.cs` in the apps do
the same: change one, change all. `version-views.js` is the section under a manuscript and the page of one
version, `/manuskripter/<slug>/versjon/<id>`.

- `versions` has the oldest first. The one without `locked` is the one that is written in, and there is one.
- What is kept is never changed. To hold it, or to write on from an older one, keeps the text that stands
  there first, when no version has it.
- `presentations` is when and where: `{ id, date: '2027-03-14', location, event, notes }`.
- What is shared and what is published is the text that is written in, never a version.

## Tests

`test/writing.test.ts` for the text, `test/manuscript-editor.test.ts` in Chrome for the rest, with the
width in all eight languages. Change the text with `change()`: it goes through `insertText`, and
can be undone.

## The reader's own pictures

`src/lib/pictures.ts`, `/api/pictures`, and `/bilde/<id>.jpg`, which is what stands in the text: so the
site and the apps show it as any other picture, and the one who is given the manuscript sees it too.

- The room is the one the account has in all the products, and konto keeps the count
  (`account-storage.ts`; konto's README → «Lagringsregnskapet»). **Reserve before the file is written,
  release after it is gone.** The pass for the Bible alone gives no room; FLOGVIT.plus does.
- The browser makes the picture anew before it is sent (`own-pictures.js`): no wider than 2560, and
  without what the camera wrote about the place. A new client has to do the same.
- A picture that is taken away, and those of a deleted account, are cleared by `tidyPictures()` every hour.
- Without `S3_BUCKET` and `STORAGE_SECRET` there is no upload, and pictures are only linked to. On one's
  own machine `PICTURES_DIR=<folder>` is the bucket.

`test/pictures.test.ts` has stand-ins for konto and the bucket.
