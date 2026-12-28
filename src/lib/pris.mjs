/* Prisen kjøperen betaler, i valutaen og med avgiften i landet hen er i (flogvit-com-portal#13, #86).

   Beløpene kommer ALLTID fra Stripe via GET /api/stripe/config — per valuta, i minste enhet, uten mva. — og står
   aldri i kopien. Vet vi landet, står hele prisen her, slik loven krever overfor forbrukere. Vet vi det ikke, eller
   settes avgiften først i kassen (USA), sier teksten at den kommer i tillegg.

   Landet er regionen nettleseren gir for sidens EGET språk (de-AT på en tysk side), ellers språkets hovedland. En
   nordmann med engelsk nettleser (en-US) er ikke i USA fordi menyene er på engelsk.

   Svaret er bitene en tekst fylles med: «{price} i året{med}» der avgiften skal nevnes, «{price} i året{pluss}» der
   beløpet kan stå alene. `spraak` er Accept-Language, eller navigator.languages med komma imellom.

   REN funksjon uten import og closure: konto.mjs serialiserer den med .toString() inn i siden, slik at nettleseren
   kjører nøyaktig den koden test/betaling.test.ts kjører. Mønsteret er negotiate.mjs. */

/** Da satsene i prisVist() sist ble lest mot europa.eu (EU) og landenes egne: testen er rød et år etter. */
export const SATSER_LEST = '2026-12-23';

export function prisVist(priser, lang, spraak) {
  if (!priser || typeof priser !== 'object') return null;
  // Standardsatsen for digitale tjenester. Land som ikke står her: avgiften kommer i kassen.
  var MVA = {
    NO: 25, GB: 20, SE: 25, DK: 25, AT: 20, BE: 21, BG: 20, HR: 25, CY: 19, CZ: 21, EE: 24, FI: 25.5, FR: 20, DE: 19, GR: 24,
    HU: 27, IE: 23, IT: 22, LV: 21, LT: 21, LU: 17, MT: 18, NL: 21, PL: 23, PT: 23, RO: 21, SK: 23, SI: 22, ES: 21,
  };
  var VALUTA = { NO: 'NOK', SE: 'SEK', DK: 'DKK', GB: 'GBP', US: 'USD' };
  // [hovedlandet, valutaen uten land, hvordan tall skrives, «med mva», «+ mva»]
  var S = {
    nb: ['NO', 'NOK', 'nb-NO', ', med mva', ' + mva'],
    nn: ['NO', 'NOK', 'nn-NO', ', med mva', ' + mva'],
    sv: ['SE', 'SEK', 'sv-SE', ', inklusive moms', ' + skatt'],
    fr: ['FR', 'EUR', 'fr-FR', ', TVA comprise', ' + taxes'],
    es: ['ES', 'EUR', 'es-ES', ', IVA incluido', ' + impuestos'],
    fi: ['FI', 'EUR', 'fi-FI', ', sis. ALV', ' + vero'],
    de: ['DE', 'EUR', 'de-DE', ', inkl. MwSt.', ' + Steuern'],
    en: ['', 'USD', 'en', ', VAT included', ' + tax'],
  };
  var s = S[lang] || S.en;
  var norsk = /^(nb|nn|no)$/;
  var land = s[0];
  String(spraak || '').split(',').some(function (del) {
    var tag = del.split(';')[0].trim().split('-');
    var spr = tag[0].toLowerCase();
    var region = tag[tag.length - 1];
    if (!(spr === lang || (norsk.test(spr) && norsk.test(lang))) || tag.length < 2 || !/^[a-z]{2}$/i.test(region)) return false;
    land = region.toUpperCase();
    return true;
  });
  var onsket = VALUTA[land] || (MVA[land] ? 'EUR' : s[1]);
  var valuta = typeof priser[onsket] === 'number' ? onsket
    : typeof priser.NOK === 'number' ? 'NOK'
    : Object.keys(priser).filter(function (k) { return typeof priser[k] === 'number'; })[0];
  if (!valuta) return null;
  var belop = Math.round(priser[valuta] * (1 + (MVA[land] || 0) / 100)) / 100;
  return {
    price: new Intl.NumberFormat(s[2], {
      style: 'currency',
      currency: valuta,
      minimumFractionDigits: belop % 1 ? 2 : 0,
      maximumFractionDigits: 2,
    }).format(belop),
    med: MVA[land] ? s[3] : s[4],
    pluss: MVA[land] ? '' : s[4],
  };
}
