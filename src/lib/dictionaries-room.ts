// The large screen on the reader's own phone (#578): /skjerm/<id>. A file of its own, like
// dictionaries-plans.ts: a key that is missing in a language does not compile.

export const ROOM_EN = {
  "room.title": "Follow along",
  "room.meta": "What is shown on the large screen, on your own phone, in your own language.",
  "room.language": "Language",
  "room.nothing": "Nothing has been shown yet. It comes here when something is shown.",
  "room.isNow": "Shown now",
  "room.isBefore": "Shown earlier",
  "room.toNow": "To what is shown now",
  "room.list": "Shown so far",
  "room.open": "Read more",
  "room.ended": "It is over. What you have open stays until you close the page.",
  "room.over": "It is over",
  "room.overText": "What was shown here can no longer be followed.",
  "room.noScript": "This page needs JavaScript to follow along. Load it again to see what is shown now.",
};

type Dict = Record<keyof typeof ROOM_EN, string>;

const nb: Dict = {
  "room.title": "Følg med",
  "room.meta": "Det som vises på storskjermen, på din egen telefon og ditt eget språk.",
  "room.language": "Språk",
  "room.nothing": "Ingenting er vist ennå. Det kommer her når noe vises.",
  "room.isNow": "Vises nå",
  "room.isBefore": "Vist tidligere",
  "room.toNow": "Til det som vises nå",
  "room.list": "Vist til nå",
  "room.open": "Les mer",
  "room.ended": "Det er slutt. Det du har åpnet, blir stående til du lukker siden.",
  "room.over": "Det er slutt",
  "room.overText": "Det som ble vist her, kan ikke følges lenger.",
  "room.noScript": "Siden trenger JavaScript for å følge med. Last den på nytt for å se det som vises nå.",
};

const nn: Dict = {
  "room.title": "Følg med",
  "room.meta": "Det som blir vist på storskjermen, på din eigen telefon og ditt eige språk.",
  "room.language": "Språk",
  "room.nothing": "Ingenting er vist enno. Det kjem her når noko blir vist.",
  "room.isNow": "Blir vist no",
  "room.isBefore": "Vist tidlegare",
  "room.toNow": "Til det som blir vist no",
  "room.list": "Vist til no",
  "room.open": "Les meir",
  "room.ended": "Det er slutt. Det du har opna, blir ståande til du lukkar sida.",
  "room.over": "Det er slutt",
  "room.overText": "Det som blei vist her, kan ikkje følgjast lenger.",
  "room.noScript": "Sida treng JavaScript for å følgje med. Last henne på nytt for å sjå det som blir vist no.",
};

const sv: Dict = {
  "room.title": "Följ med",
  "room.meta": "Det som visas på storbildsskärmen, på din egen telefon och ditt eget språk.",
  "room.language": "Språk",
  "room.nothing": "Inget har visats än. Det kommer här när något visas.",
  "room.isNow": "Visas nu",
  "room.isBefore": "Visat tidigare",
  "room.toNow": "Till det som visas nu",
  "room.list": "Visat hittills",
  "room.open": "Läs mer",
  "room.ended": "Det är slut. Det du har öppnat står kvar tills du stänger sidan.",
  "room.over": "Det är slut",
  "room.overText": "Det som visades här går inte längre att följa.",
  "room.noScript": "Sidan behöver JavaScript för att följa med. Ladda om den för att se det som visas nu.",
};

const fr: Dict = {
  "room.title": "Suivre",
  "room.meta": "Ce qui est montré sur le grand écran, sur votre téléphone et dans votre langue.",
  "room.language": "Langue",
  "room.nothing": "Rien n’a encore été montré. Cela apparaîtra ici.",
  "room.isNow": "Montré maintenant",
  "room.isBefore": "Montré plus tôt",
  "room.toNow": "Revenir à ce qui est montré",
  "room.list": "Montré jusqu’ici",
  "room.open": "En savoir plus",
  "room.ended": "C’est terminé. Ce que vous avez ouvert reste jusqu’à ce que vous fermiez la page.",
  "room.over": "C’est terminé",
  "room.overText": "Ce qui était montré ici ne peut plus être suivi.",
  "room.noScript": "Cette page a besoin de JavaScript pour suivre. Rechargez-la pour voir ce qui est montré maintenant.",
};

const es: Dict = {
  "room.title": "Seguir",
  "room.meta": "Lo que se muestra en la pantalla grande, en tu teléfono y en tu idioma.",
  "room.language": "Idioma",
  "room.nothing": "Todavía no se ha mostrado nada. Aparecerá aquí.",
  "room.isNow": "Se muestra ahora",
  "room.isBefore": "Mostrado antes",
  "room.toNow": "Ir a lo que se muestra ahora",
  "room.list": "Mostrado hasta ahora",
  "room.open": "Leer más",
  "room.ended": "Ha terminado. Lo que tienes abierto se queda hasta que cierres la página.",
  "room.over": "Ha terminado",
  "room.overText": "Lo que se mostraba aquí ya no se puede seguir.",
  "room.noScript": "Esta página necesita JavaScript para seguir. Vuelve a cargarla para ver lo que se muestra ahora.",
};

const fi: Dict = {
  "room.title": "Seuraa mukana",
  "room.meta": "Se, mitä suurella näytöllä näkyy, omassa puhelimessasi ja omalla kielelläsi.",
  "room.language": "Kieli",
  "room.nothing": "Mitään ei ole vielä näytetty. Se tulee tähän, kun jotain näytetään.",
  "room.isNow": "Näytetään nyt",
  "room.isBefore": "Näytetty aiemmin",
  "room.toNow": "Siihen, mitä nyt näytetään",
  "room.list": "Tähän asti näytetty",
  "room.open": "Lue lisää",
  "room.ended": "Tilaisuus on päättynyt. Avaamasi pysyy näkyvissä, kunnes suljet sivun.",
  "room.over": "Tilaisuus on päättynyt",
  "room.overText": "Tässä näytettyä ei voi enää seurata.",
  "room.noScript": "Sivu tarvitsee JavaScriptin seuraamiseen. Lataa se uudelleen nähdäksesi, mitä nyt näytetään.",
};

const de: Dict = {
  "room.title": "Mitlesen",
  "room.meta": "Was auf der Leinwand gezeigt wird, auf Ihrem eigenen Telefon und in Ihrer Sprache.",
  "room.language": "Sprache",
  "room.nothing": "Noch wurde nichts gezeigt. Es erscheint hier, sobald etwas gezeigt wird.",
  "room.isNow": "Wird jetzt gezeigt",
  "room.isBefore": "Früher gezeigt",
  "room.toNow": "Zu dem, was jetzt gezeigt wird",
  "room.list": "Bisher gezeigt",
  "room.open": "Mehr lesen",
  "room.ended": "Es ist zu Ende. Was Sie geöffnet haben, bleibt stehen, bis Sie die Seite schließen.",
  "room.over": "Es ist zu Ende",
  "room.overText": "Was hier gezeigt wurde, kann nicht mehr verfolgt werden.",
  "room.noScript": "Diese Seite braucht JavaScript zum Mitlesen. Laden Sie sie neu, um zu sehen, was jetzt gezeigt wird.",
};

export const ROOM_DICTS = { nb, nn, sv, fr, es, fi, de };
