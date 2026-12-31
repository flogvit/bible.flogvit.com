// What we have made ourselves, and what comes from others (#442): on «Help and
// about», under a commentary we have translated, and on the page of each of our own
// editions. A file of its own, like dictionaries-commentary.ts: a key that is
// missing in a language does not compile.
//
// {licence}, {ccby} and {project} are links (src/views/own-work.tsx).

export const OWN_EN = {
  "own.title": "Made by us",
  "own.line": "Original material, open to everybody",
  "own.intro": "Much of what you see here exists nowhere else. We have made it ourselves, in the open project free-bible, with AI models as our tool:",
  "own.bibles": "four Bible translations, straight from the Hebrew and the Greek: Bokmål, Nynorsk, English and Spanish",
  "own.henry": "Matthew Henry’s commentary in Norwegian Bokmål and, for the New Testament, in modern English. The original is from 1706–1721",
  "own.texts": "the texts around the Bible: summaries, background, words explained, cross references, people, stories, themes, prophecies, numbers and the timeline",
  "own.drawings": "every drawing: the covers of the books, the people, the pictures of the chapters and the figures",
  "own.free": "What we have made is free to use, share and change, also commercially, under the licence {licence}. What is made from something with a licence of its own follows that licence: our New Testaments and the Greek word for word are made from the SBLGNT, and two of the maps have places from OpenBible.info. Those are {ccby}. Everything lies ready to fetch in {project}.",
  "own.others": "Made by others",
  "own.othersBody": "The original texts, the older Bible translations, Matthew Henry’s own text, the places and the coasts on the maps, and the choice of readings for the church year are not ours. Each edition has a page that says where it is from.",
  "own.edition": "This is our own translation, made in {project}.",
  "own.translated": "Translated by us in free-bible, with {models}",
  "own.modernised": "Put into modern English by us in free-bible, with {models}",
  "own.original": "The original",
};

type OwnDict = Record<keyof typeof OWN_EN, string>;

const nb: OwnDict = {
  "own.title": "Laget av oss",
  "own.line": "Eget materiale, åpent for alle",
  "own.intro": "Mye av det du ser her, finnes ikke noe annet sted. Vi har laget det selv, i det åpne prosjektet free-bible, med KI-modeller som verktøy:",
  "own.bibles": "fire bibeloversettelser, rett fra hebraisk og gresk: bokmål, nynorsk, engelsk og spansk",
  "own.henry": "Matthew Henrys kommentar på bokmål og, for Det nye testamentet, på moderne engelsk. Originalen er fra 1706–1721",
  "own.texts": "tekstene rundt Bibelen: sammendrag, bakgrunn, ordforklaringer, kryssreferanser, personer, historier, temaer, profetier, tall og tidslinjen",
  "own.drawings": "alle tegningene: omslagene til bøkene, personene, bildene til kapitlene og figurene",
  "own.free": "Det vi har laget, kan du bruke, dele og endre, også kommersielt, under lisensen {licence}. Det som er laget av noe med egen lisens, følger den: Det nye testamentet i oversettelsene våre og gresk ord for ord er laget av SBLGNT, og to av kartene har steder fra OpenBible.info. De er {ccby}. Alt ligger klart til å hentes i {project}.",
  "own.others": "Laget av andre",
  "own.othersBody": "Grunntekstene, de eldre bibeloversettelsene, Matthew Henrys egen tekst, stedene og kysten på kartene og valget av tekster til kirkeåret er ikke våre. Hver utgave har en side som sier hvor den kommer fra.",
  "own.edition": "Dette er vår egen oversettelse, laget i {project}.",
  "own.translated": "Oversatt av oss i free-bible, med {models}",
  "own.modernised": "Skrevet om til moderne engelsk av oss i free-bible, med {models}",
  "own.original": "Originalen",
};

const nn: OwnDict = {
  "own.title": "Laga av oss",
  "own.line": "Eige materiale, ope for alle",
  "own.intro": "Mykje av det du ser her, finst ikkje nokon annan stad. Vi har laga det sjølve, i det opne prosjektet free-bible, med KI-modellar som verktøy:",
  "own.bibles": "fire bibelomsetjingar, rett frå hebraisk og gresk: bokmål, nynorsk, engelsk og spansk",
  "own.henry": "Matthew Henrys kommentar på bokmål og, for Det nye testamentet, på moderne engelsk. Originalen er frå 1706–1721",
  "own.texts": "tekstane rundt Bibelen: samandrag, bakgrunn, ordforklaringar, kryssreferansar, personar, historier, tema, profetiar, tal og tidslinja",
  "own.drawings": "alle teikningane: omslaga til bøkene, personane, bileta til kapitla og figurane",
  "own.free": "Det vi har laga, kan du bruke, dele og endre, også kommersielt, under lisensen {licence}. Det som er laga av noko med eigen lisens, følgjer den: Det nye testamentet i omsetjingane våre og gresk ord for ord er laga av SBLGNT, og to av karta har stader frå OpenBible.info. Dei er {ccby}. Alt ligg klart til å hentast i {project}.",
  "own.others": "Laga av andre",
  "own.othersBody": "Grunntekstane, dei eldre bibelomsetjingane, Matthew Henrys eigen tekst, stadene og kysten på karta og valet av tekstar til kyrkjeåret er ikkje våre. Kvar utgåve har ei side som seier kvar ho kjem frå.",
  "own.edition": "Dette er vår eiga omsetjing, laga i {project}.",
  "own.translated": "Omsett av oss i free-bible, med {models}",
  "own.modernised": "Skriven om til moderne engelsk av oss i free-bible, med {models}",
  "own.original": "Originalen",
};

const sv: OwnDict = {
  "own.title": "Gjort av oss",
  "own.line": "Eget material, öppet för alla",
  "own.intro": "Mycket av det du ser här finns ingen annanstans. Vi har gjort det själva, i det öppna projektet free-bible, med AI-modeller som verktyg:",
  "own.bibles": "fyra bibelöversättningar, direkt från hebreiskan och grekiskan: bokmål, nynorska, engelska och spanska",
  "own.henry": "Matthew Henrys kommentar på bokmål och, för Nya testamentet, på modern engelska. Originalet är från 1706–1721",
  "own.texts": "texterna runt Bibeln: sammanfattningar, bakgrund, ordförklaringar, korshänvisningar, personer, berättelser, teman, profetior, tal och tidslinjen",
  "own.drawings": "alla teckningar: böckernas omslag, personerna, kapitlens bilder och figurerna",
  "own.free": "Det vi har gjort får du använda, dela och ändra, även kommersiellt, under licensen {licence}. Det som är gjort av något med egen licens följer den: Nya testamentet i våra översättningar och grekiskan ord för ord bygger på SBLGNT, och två av kartorna har platser från OpenBible.info. De är {ccby}. Allt finns att hämta i {project}.",
  "own.others": "Gjort av andra",
  "own.othersBody": "Grundtexterna, de äldre bibelöversättningarna, Matthew Henrys egen text, platserna och kusten på kartorna och valet av texter till kyrkoåret är inte våra. Varje utgåva har en sida som säger var den kommer ifrån.",
  "own.edition": "Det här är vår egen översättning, gjord i {project}.",
  "own.translated": "Översatt av oss i free-bible, med {models}",
  "own.modernised": "Omskriven till modern engelska av oss i free-bible, med {models}",
  "own.original": "Originalet",
};

const fr: OwnDict = {
  "own.title": "Fait par nous",
  "own.line": "Des contenus originaux, ouverts à tous",
  "own.intro": "Une grande partie de ce que vous voyez ici n’existe nulle part ailleurs. Nous l’avons faite nous-mêmes, dans le projet ouvert free-bible, avec des modèles d’IA comme outil :",
  "own.bibles": "quatre traductions de la Bible, directement de l’hébreu et du grec : bokmål, nynorsk, anglais et espagnol",
  "own.henry": "le commentaire de Matthew Henry en norvégien bokmål et, pour le Nouveau Testament, en anglais moderne. L’original date de 1706–1721",
  "own.texts": "les textes autour de la Bible : résumés, contexte, mots expliqués, références croisées, personnages, récits, thèmes, prophéties, nombres et chronologie",
  "own.drawings": "tous les dessins : les couvertures des livres, les personnages, les images des chapitres et les figures",
  "own.free": "Vous pouvez utiliser, partager et modifier ce que nous avons fait, même à des fins commerciales, sous la licence {licence}. Ce qui est tiré d’une source ayant sa propre licence suit celle-ci : nos Nouveaux Testaments et le grec mot à mot viennent du SBLGNT, et deux des cartes ont des lieux d’OpenBible.info. Ils sont sous {ccby}. Tout est disponible dans {project}.",
  "own.others": "Fait par d’autres",
  "own.othersBody": "Les textes originaux, les traductions plus anciennes de la Bible, le texte de Matthew Henry lui-même, les lieux et les côtes des cartes et le choix des lectures de l’année liturgique ne sont pas de nous. Chaque édition a une page qui dit d’où elle vient.",
  "own.edition": "C’est notre propre traduction, faite dans {project}.",
  "own.translated": "Traduit par nous dans free-bible, avec {models}",
  "own.modernised": "Réécrit en anglais moderne par nous dans free-bible, avec {models}",
  "own.original": "L’original",
};

const es: OwnDict = {
  "own.title": "Hecho por nosotros",
  "own.line": "Material original, abierto a todos",
  "own.intro": "Mucho de lo que ves aquí no existe en ningún otro lugar. Lo hemos hecho nosotros, en el proyecto abierto free-bible, con modelos de IA como herramienta:",
  "own.bibles": "cuatro traducciones de la Biblia, directamente del hebreo y del griego: bokmål, nynorsk, inglés y español",
  "own.henry": "el comentario de Matthew Henry en noruego bokmål y, para el Nuevo Testamento, en inglés moderno. El original es de 1706–1721",
  "own.texts": "los textos en torno a la Biblia: resúmenes, contexto, palabras explicadas, referencias cruzadas, personas, historias, temas, profecías, números y la cronología",
  "own.drawings": "todos los dibujos: las portadas de los libros, las personas, las imágenes de los capítulos y las figuras",
  "own.free": "Puedes usar, compartir y modificar lo que hemos hecho, también con fines comerciales, bajo la licencia {licence}. Lo que se basa en algo con licencia propia sigue esa licencia: nuestros Nuevos Testamentos y el griego palabra por palabra proceden del SBLGNT, y dos de los mapas tienen lugares de OpenBible.info. Están bajo {ccby}. Todo está disponible en {project}.",
  "own.others": "Hecho por otros",
  "own.othersBody": "Los textos originales, las traducciones más antiguas de la Biblia, el texto del propio Matthew Henry, los lugares y las costas de los mapas y la selección de lecturas del año litúrgico no son nuestros. Cada edición tiene una página que dice de dónde viene.",
  "own.edition": "Esta es nuestra propia traducción, hecha en {project}.",
  "own.translated": "Traducido por nosotros en free-bible, con {models}",
  "own.modernised": "Pasado al inglés moderno por nosotros en free-bible, con {models}",
  "own.original": "El original",
};

const fi: OwnDict = {
  "own.title": "Meidän tekemäämme",
  "own.line": "Omaa aineistoa, avointa kaikille",
  "own.intro": "Suurta osaa siitä, mitä näet täällä, ei ole missään muualla. Olemme tehneet sen itse avoimessa free-bible-projektissa tekoälymallit työkaluinamme:",
  "own.bibles": "neljä raamatunkäännöstä suoraan hepreasta ja kreikasta: bokmål, nynorsk, englanti ja espanja",
  "own.henry": "Matthew Henryn kommentaari norjan bokmåliksi ja Uuden testamentin osalta nykyenglanniksi. Alkuteos on vuosilta 1706–1721",
  "own.texts": "Raamattua ympäröivät tekstit: tiivistelmät, taustat, sanojen selitykset, ristiviitteet, henkilöt, kertomukset, teemat, profetiat, luvut ja aikajana",
  "own.drawings": "kaikki piirrokset: kirjojen kannet, henkilöt, lukujen kuvat ja kuviot",
  "own.free": "Voit käyttää, jakaa ja muokata tekemäämme, myös kaupallisesti, lisenssillä {licence}. Se, mikä perustuu omalla lisenssillä julkaistuun aineistoon, noudattaa sitä: käännöstemme Uusi testamentti ja kreikka sana sanalta perustuvat SBLGNT-tekstiin, ja kahdessa kartassa on paikkoja OpenBible.info-sivustolta. Niiden lisenssi on {ccby}. Kaikki on haettavissa täältä: {project}.",
  "own.others": "Muiden tekemää",
  "own.othersBody": "Alkutekstit, vanhemmat raamatunkäännökset, Matthew Henryn oma teksti, karttojen paikat ja rannikot sekä kirkkovuoden tekstien valinta eivät ole meidän. Jokaisella laitoksella on sivu, joka kertoo, mistä se on peräisin.",
  "own.edition": "Tämä on oma käännöksemme. Se on tehty täällä: {project}.",
  "own.translated": "Meidän kääntämämme free-bible-projektissa, apuna {models}",
  "own.modernised": "Meidän nykyenglanniksi muokkaamamme free-bible-projektissa, apuna {models}",
  "own.original": "Alkuteos",
};

const de: OwnDict = {
  "own.title": "Von uns gemacht",
  "own.line": "Eigenes Material, offen für alle",
  "own.intro": "Vieles von dem, was du hier siehst, gibt es nirgendwo sonst. Wir haben es selbst gemacht, im offenen Projekt free-bible, mit KI-Modellen als Werkzeug:",
  "own.bibles": "vier Bibelübersetzungen, direkt aus dem Hebräischen und Griechischen: Bokmål, Nynorsk, Englisch und Spanisch",
  "own.henry": "Matthew Henrys Kommentar auf norwegischem Bokmål und, für das Neue Testament, in modernem Englisch. Das Original stammt von 1706–1721",
  "own.texts": "die Texte rund um die Bibel: Zusammenfassungen, Hintergrund, Worterklärungen, Querverweise, Personen, Geschichten, Themen, Prophezeiungen, Zahlen und die Zeitleiste",
  "own.drawings": "alle Zeichnungen: die Einbände der Bücher, die Personen, die Bilder der Kapitel und die Schaubilder",
  "own.free": "Was wir gemacht haben, darfst du nutzen, teilen und verändern, auch kommerziell, unter der Lizenz {licence}. Was auf etwas mit eigener Lizenz beruht, folgt dieser: Unsere Neuen Testamente und das Griechische Wort für Wort beruhen auf dem SBLGNT, und zwei der Karten haben Orte von OpenBible.info. Dafür gilt {ccby}. Alles liegt zum Abholen bereit in {project}.",
  "own.others": "Von anderen gemacht",
  "own.othersBody": "Die Urtexte, die älteren Bibelübersetzungen, Matthew Henrys eigener Text, die Orte und Küsten auf den Karten und die Auswahl der Lesungen für das Kirchenjahr sind nicht von uns. Jede Ausgabe hat eine Seite, die sagt, woher sie kommt.",
  "own.edition": "Dies ist unsere eigene Übersetzung, gemacht in {project}.",
  "own.translated": "Von uns in free-bible übersetzt, mit {models}",
  "own.modernised": "Von uns in free-bible in modernes Englisch übertragen, mit {models}",
  "own.original": "Das Original",
};

export const OWN_DICTS = { nb, nn, sv, fr, es, fi, de };
