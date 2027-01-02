// Sidematrisen — DELT mellom sidekontrakten (`page-contract.test.ts`) og
// layout-vakten (`mobile-layout.test.ts`). Én liste, så en ny side kommer inn
// under BEGGE sveipene med én oppføring — ikke to som driver fra hverandre.

/**
 * Representative sider. Målet er DEKNING AV KOMPONENTER, ikke av URL-er: hver
 * oppføring skal dra inn minst én komponent de andre ikke rører.
 *
 * `status` er svaret siden SKAL gi (default 200). Sider som ikke svarer 200
 * rendrer likevel HTML og hører derfor til i matrisen — 404-siden og 410-siden
 * (#58) skal følge de samme invariantene som resten. Feltet står her og ikke som
 * en `if` i sidekontrakten: da eier lista regelen, og den neste slike siden
 * arver den uten at noen må røre vakta.
 */
export const PAGES: { path: string; name: string; status?: number }[] = [
  { path: '/', name: 'forsiden' },
  { path: '/1mos/1', name: 'kapittelsiden (TOC, skinne, versdetaljer, referanser)' },
  // 1 Mos 1 har INGEN personer, så studieblokka for personer rendres ikke der.
  // Mutasjonstesting avslørte det: en uprefikset lenke i den blokka slapp
  // gjennom kontrakten. Disse to drar inn de betingede blokkene.
  { path: '/1mos/12', name: 'kapittel med personer og profetier' },
  { path: '/matt/1', name: 'kapittel med evangelieparalleller' },
  { path: '/vers/joh-3-16', name: 'ett vers (radene versarket henter)' },
  { path: '/figur/kart/1sam/17', name: 'a figure of a chapter (the page figures.js fetches)' },
  { path: '/figur/goliat/1sam/17', name: 'figure: how tall Goliath was' },
  { path: '/figur/gideon/dom/7', name: 'figure: three hundred men' },
  { path: '/figur/levetid/1mos/5', name: 'figure: who lived at the same time' },
  { path: '/figur/leiren/4mos/2', name: 'figure: the camp' },
  { path: '/figur/kongene/1kong/14', name: 'figure: the kings' },
  { path: '/figur/slekten/matt/1', name: 'figure: the family of Jesus' },
  { path: '/figur/gjelden/matt/18', name: 'figure: ten thousand talents' },
  { path: '/figur/langfredag/mark/15', name: 'figure: Good Friday' },
  { path: '/figur/reisene/apg/13', name: 'figure: the journeys of Paul' },
  { path: '/figur/byen/åp/21', name: 'figure: the new Jerusalem' },
  { path: '/joh/3/kommentar', name: 'kommentaren til et kapittel' },
  { path: '/profetier', name: 'profetier' },
  { path: '/paralleller', name: 'evangelieparalleller' },
  { path: '/statistikk', name: 'statistikk' },
  { path: '/tall', name: 'tallsymbolikk' },
  // Detaljsiden, ikke bare oversikten: brødsmulen og <title> sto med «Tallet 7»
  // på alle åtte språk (#63, samme klasse som kapittelsmulen). En side som ikke
  // står her, står utenfor ALLE invariantene — og da ser sveipen den ikke.
  { path: '/tall/7', name: 'tallsymbolikk (detalj)' },
  { path: '/personer', name: 'personer (verse-display)' },
  { path: '/temaer', name: 'temaer (studiekort)' },
  { path: '/bekjennelser', name: 'the confessions of the churches' },
  { path: '/bekjennelser/nikensk', name: 'one confession' },
  { path: '/bekjennelser/side-om-side', name: 'the confessions side by side' },
  { path: '/bekjennelser/om/gud', name: 'what the confessions say about one subject' },
  { path: '/historier', name: 'historier' },
  { path: '/tidslinje', name: 'tidslinje' },
  { path: '/abonnement', name: 'the subscription' },
  { path: '/kart', name: 'the large map' },
  // The pages under the lists, and a list as a search leaves it (#343).
  { path: '/personer/rolle/profet', name: 'persons: one role, with more pages' },
  { path: '/personer?q=david', name: 'persons: a search' },
  { path: '/historier/kategori/landnaam', name: 'stories: one part' },
  { path: '/historier/kategori/kan-ses', name: 'stories to watch' },
  { path: '/tidslinje/exile', name: 'timeline: one period' },
  { path: '/tidslinje?q=david', name: 'timeline: a search' },
  { path: '/tidslinje/vandring', name: 'timeline: the walk' },
  { path: '/paaskeuka', name: 'Holy Week, hour by hour' },
  { path: '/jerusalem', name: 'Jerusalem through the ages' },
  { path: '/boka-til-deg', name: 'the road the book came' },
  { path: '/rom-for-rom', name: 'the places one walks into' },
  { path: '/rom-for-rom/tempelet', name: 'a place, room by room' },
  { path: '/tidslinje/samtidige', name: 'timeline: who lived at the same time' },
  { path: '/tidslinje/samtidige/exile', name: 'timeline: everyone from one time' },
  { path: '/tall?q=xqzz', name: 'numbers: nothing found' },
  { path: '/paralleller/genealogy', name: 'one parallel' },
  { path: '/dager', name: 'dager' },
  { path: '/dager?utvalg=jodisk', name: 'church year: the Jewish feasts' },
  { path: '/dager/julaften', name: 'church year: one day' },
  { path: '/oversettelser', name: 'oversettelser' },
  { path: '/mine-vers', name: 'my verses' },
  { path: '/leseplan', name: 'leseplan' },
  { path: '/leseplan/johannes-skrifter', name: 'one reading plan' },
  { path: '/leseplan/nar-du-ikke-far-sove', name: 'a devotional series (#677)' },
  { path: '/leseplan/nar-du-ikke-far-sove/dag/2', name: 'one day of it' },
  { path: '/leseplan/ny', name: 'making a reading plan (#569)' },
  { path: '/leseplan/egen/en-plan', name: 'a reading plan of one’s own' },
  { path: '/leseplan/egen/en-plan/rediger', name: 'changing a reading plan' },
  { path: '/lesekart', name: 'lesekart (heatmap)' },
  { path: '/innstillinger', name: 'innstillinger' },
  { path: '/favoritter', name: 'favoritter' },
  { path: '/manuskripter', name: 'manuskripter' },
  { path: '/manuskripter/katalog', name: 'manuskriptkatalogen (#15, del 2)' },
  { path: '/manuskripter/katalog/leseplaner', name: 'the catalogue of reading plans (#571)' },
  { path: '/om', name: 'om' },
  { path: '/sok?q=gud', name: 'søk med treff' },
  // Brukersidene og detaljsidene manglet i matrisen, og der lå det norsk igjen
  // som sveipen ikke kunne se — den sjekker bare sidene som STÅR her. Ny side
  // ⇒ legg den til, ellers er den utenfor alle invariantene.
  { path: '/emner', name: 'emner' },
  { path: '/notater', name: 'notater' },
  { path: '/lister', name: 'verslister' },
  { path: '/offline', name: 'offline' },
  { path: '/bidra', name: 'bidra' },
  // Med opphav (#57): brødsmulene får et tredje ledd som ingen annen side
  // rendrer, og rada er den lengste /bidra kan få på en smal skjerm.
  { path: '/bidra?vers=1mos-1-3', name: 'bidra med vei tilbake til verset' },
  // Each answer the search gives is its own markup (#331).
  { path: '/sok?q=john+3+16', name: 'search: a passage' },
  { path: '/sok?q=jesus', name: 'search: a person' },
  { path: '/sok?q=jesus&slag=stories', name: 'search: another kind' },
  { path: '/sok?q=xqzz', name: 'search: nothing found' },
  { path: '/sok?q=%D7%91%D7%A8%D7%90', name: 'search: a Hebrew word' },
  // Editoren og redigeringsvisningen manglet, og der lå det hardkodet norsk
  // (#43). En side som ikke står her, står utenfor ALLE invariantene.
  { path: '/tekst', name: 'bibelpassasjer (/tekst, tom tilstand)' },
  { path: '/manuskripter/ny', name: 'manuskript-editor (ny)' },
  { path: '/manuskripter/samling/ny', name: 'a collection of manuscripts (new, #688)' },
  { path: '/manuskripter/samling/col-1/rediger', name: 'a collection of manuscripts (change)' },
  { path: '/manuskripter/samling/col-1', name: 'a collection of manuscripts' },
  { path: '/manuskripter/et-manuskript/rediger', name: 'manuskript-editor (rediger)' },
  { path: '/manuskripter/et-manuskript/versjon/v-1', name: 'manuskript (en versjon)' },
  { path: '/tilgjengelighet', name: 'tilgjengelighet' },
  { path: '/changes', name: 'endringslogg' },
  // MCP-veiledningen (#157): kodeblokkene er den bredeste flata på sida.
  { path: '/mcp', name: 'MCP-veiledning' },
  // One of each detail page (#327): their headings were Norwegian in every language.
  { path: '/dager/juledag', name: 'dag (detalj)' },
  { path: '/historier/debora-og-barak', name: 'historie (detalj)' },
  { path: '/temaer/abraham', name: 'tema (detalj)' },
  { path: '/personer/abagta', name: 'person (detalj)' },
  // Typed the way a reader writes it, with a verse range and two books.
  { path: '/tekst?refs=Joh+3%2C16%3B+Rom+8%2C28-30', name: 'bibelpassasjer (skrevet referanse)' },
  { path: '/finnes-ikke', name: '404-siden', status: 404 },
  // 410-siden (#58). En fjernet side RENDRES fortsatt — den skal si at den er
  // borte — og en side som ikke står her står utenfor alle invariantene.
  { path: '/kjente-vers', name: '410-siden (fjernet, #58)', status: 410 },
];
