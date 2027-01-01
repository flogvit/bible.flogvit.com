# Confessions of the churches (#668)

`/bekjennelser` has all of them, `/bekjennelser/<id>` one, and `/bekjennelser/side-om-side` what each says
about the same subject (`?med=<id>,<id>` chooses; an address with it is `noindex`).

- **The text is ours.** Each is translated from the original, which is in the file beside every sentence
  and at the foot of the page. No translation of others is copied.
- The data is free-bible's `generate/confessions/<language>/<id>.json`, in the table `confessions`.
  Every sentence has one `subject`; the list is `SUBJECTS` in `src/lib/confessions.ts` and in
  free-bible's `tests/confessions.test.ts`. What is said about all the time comes first in it, so the page
  side by side does not open with empty columns. A new subject needs `conf.about.<subject>` in
  `dictionaries-confessions.ts`.
- `west` is what the western churches say where the Greek text differs (the Nicene Creed).
- Written in nb, nn and en (`CONFESSIONS_LOCALES`): in the menu there only, and in the sitemaps there only.
  The other languages answer with the English text, and the page says so.
- **A new confession:** the three files in free-bible, `bun test tests/confessions.test.ts` there, and the
  import here. Nothing in the code names the single confession. A new church is one word in `TRADITIONS`
  (`confessions.ts` and free-bible's test) and its heading, `conf.of.<tradition>`.
- A part may have a `heading` and the `question` it answers (the catechisms), a section a `lead` under its
  title. A section with `preface: true` is folded, has no subjects, and is not put side by side.
- The reader chooses among all of them side by side, four at a time (`AT_MOST`). A subject only one of the
  chosen speaks of gets the width of a page (`is-alone`).
- Short sentences on one subject are read as one text there, and a paragraph longer than `PARAGRAPH` stands by
  itself. What a column holds beyond `AT_ONCE` letters is folded under `conf.more`.
- **Beside the Bible** (#675): a verse and a chapter have a row with the sentences that refer to them (`citedOn()`,
  `src/views/cited.tsx`), and a theme a link to its subject (`THEME_SUBJECT`). Only in the language itself: no English
  sentences in a German chapter. Each sentence has an address, `partId()`: `#del-2-1`.
- **One subject** (#676): `/bekjennelser/om/<subject>` has what each says, the oldest first, with its verses. No summary
  of ours, and no verdict. A new subject gets its page, its place in the list and in the sitemaps by itself.
- **The contents of a long one** (more than `MANY` sections, #694) are in a bar that stays at the top while one
  reads, and beside the text on a wide screen; how it came to be then stands above the text, open, and can be folded. Side by side has its
  subjects in the same bar. `src/views/contents-bar.tsx` and `public/js/contents-bar.js` know nothing of confessions:
  another long page can use them. A part's `heading` is listed under its section when it has letters in it («3.1» has not).
  A jump lands below the bar by `scroll-padding-top` in `felles.css`; give the targets no `scroll-margin-top` too.
