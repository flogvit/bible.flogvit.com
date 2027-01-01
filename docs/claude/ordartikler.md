# The Bible dictionary (#614)

`/viktige-ord` has every article and `/viktige-ord/<id>` one. The articles and the links come from
free-bible (`generate/dictionary/`, how to write one: `docs/dictionary.md` there).

- **Tables:** `dictionary_articles` (`name` is the id, `content` the JSON), and the column
  `important_words.article`, the article a word beside a chapter leads to.
- **An article is never promised where it is not.** `getImportantWords()` gives `article` only when the
  reader's chain of languages has it, so the link in the study panel comes by itself when a language is
  translated. The list answers 404 in a language with no article, and `languageScopedPaths()` tells the
  sitemap, `hreflang` and the chosen language which ones there are.
- It is in the menu, on the front page and in the quick search (#662) in the languages of `WORDS_LOCALES`. When a
  new language has articles, the test is red until the language is added there and in `public/js/cmdk.js`.
- **The MCP server reads `dictionary_articles` whenever it reads a chapter's words,** so its database user
  needs SELECT on the table. For a new content table the owner says yes to the grants, and the release is
  started with `GRANTS=1` (`server/deploy-bibel-mcp.sh`).
- Search: the article with the query as its title is a tile at the top, and the others stand first under
  «Viktige ord». API: `/api/dictionary`. MCP: `get_topic` with the kind `word`.

Test: `test/dictionary.test.ts`.
- **Each word has a picture** (#631): one line in `src/lib/word-pictures.json`, written as
  `historiebilder.md` says. An article that is newer than the pictures has the cover of its book until it has one.
- An article about a place (#656) has a small map, and the large one opens from it. `placeOfWord()` finds the
  place by the title and by the chapters the article shows; what the title gets wrong stands in `WORD_PLACE`.
- The list (#639) is made for about 2,000: the 40 most used, a search (`?q=`) and one page per letter
  (`/viktige-ord/bokstav/P`). `getDictionaryList()` reads every article, about 70 ms at 1,000: a page that
  needs a few passes their ids.
- A word that is a person with a page has no article: `important_words.person` leads to `/personer/<id>`.
