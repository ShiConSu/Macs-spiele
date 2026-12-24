// Inhalte für Tore, Titel & Tantiemen. Texte und Zahlen hier ändern, ohne die Technik anzufassen.
// Alle Vereine, Orte und Personen sind erfunden.

import { VEREINE } from './vereine.js';
export { VEREINE };
export { LIGEN, NIVEAU, aufsteiger, absteiger } from './ligen.js';
export const LIGA = { name: 'Kreisliga Grünland', saisonStart: 2027 };

// Namensbausteine: Nachnamen entstehen aus Anfang + Ende. SPERRE verhindert Namen bekannter Personen.
export const VORNAMEN = ['Lukas', 'Jonas', 'Finn', 'Leon', 'Paul', 'Ben', 'Elias', 'Noah', 'Felix', 'Max', 'Tim', 'Jan', 'Moritz', 'Emil', 'Ole', 'Theo', 'Henri', 'Luis', 'Anton', 'Jakob', 'Mats', 'Nils', 'Kai', 'Tom', 'Erik', 'Lars', 'Malte', 'Simon', 'David', 'Fabian', 'Jannik', 'Till', 'Bastian', 'Robin', 'Marco', 'Sven', 'Dennis', 'Kevin', 'Pascal', 'Yannick', 'Can', 'Deniz', 'Milan', 'Luca', 'Arda', 'Mika', 'Levin', 'Hannes', 'Karl', 'Oskar'];
export const NAMEN_ANFANG = ['Acker', 'Bach', 'Birk', 'Brück', 'Busch', 'Eich', 'Feld', 'Fink', 'Gras', 'Hain', 'Holz', 'Kamp', 'Kies', 'Klee', 'Moor', 'Ross', 'Sand', 'Tann', 'Wies', 'Zaun', 'Mühl', 'Hecken', 'Kranz', 'Lehm', 'Rasen', 'Torf', 'Weiden', 'Ahorn', 'Distel', 'Kalk'];
export const NAMEN_ENDE = ['mann', 'meier', 'bauer', 'hofer', 'städt', 'ling', 'inger', 'wald', 'brink', 'rieder', 'huber', 'ecker', 'horst', 'schmidt', 'kötter', 'wieser', 'beck', 'reuther', 'feld', 'haus'];
export const SPERRE = ['Holzmann', 'Bachmann', 'Feldmann', 'Kampmann'];

// Positionen: Gewichte der Werte für die Stärke auf dieser Position.
export const POSITIONEN = {
  TW: { name: 'Tor', farbe: 0xf2c230, gewichte: { tor: 0.7, ueb: 0.2, kra: 0.1 } },
  AB: { name: 'Abwehr', farbe: 0x3d7be0, gewichte: { kra: 0.35, tmp: 0.25, ueb: 0.25, tec: 0.15 } },
  MF: { name: 'Mittelfeld', farbe: 0x3fae5a, gewichte: { ueb: 0.35, tec: 0.35, tmp: 0.15, kra: 0.15 } },
  ST: { name: 'Sturm', farbe: 0xe0483d, gewichte: { tec: 0.35, tmp: 0.35, kra: 0.15, ueb: 0.15 } }
};
export const WERTNAMEN = { tec: 'Technik', tmp: 'Tempo', kra: 'Kraft', ueb: 'Übersicht', tor: 'Torwart' };

// Formationen: Plätze mit Position und Lage auf dem Feld (x 0–1 von links, y 0–1 von gegnerischem Tor bis eigenem Tor).
const reihe = (pos, y, anzahl) => Array.from({ length: anzahl }, (_, i) => ({ pos, x: (i + 1) / (anzahl + 1), y }));
export const FORMATIONEN = {
  '4-4-2': [{ pos: 'TW', x: 0.5, y: 0.92 }, ...reihe('AB', 0.72, 4), ...reihe('MF', 0.46, 4), ...reihe('ST', 0.18, 2)],
  '4-3-3': [{ pos: 'TW', x: 0.5, y: 0.92 }, ...reihe('AB', 0.72, 4), ...reihe('MF', 0.48, 3), ...reihe('ST', 0.18, 3)],
  '4-2-3-1': [{ pos: 'TW', x: 0.5, y: 0.92 }, ...reihe('AB', 0.74, 4), ...reihe('MF', 0.56, 2), ...reihe('MF', 0.36, 3), ...reihe('ST', 0.14, 1)],
  '3-5-2': [{ pos: 'TW', x: 0.5, y: 0.92 }, ...reihe('AB', 0.72, 3), ...reihe('MF', 0.46, 5), ...reihe('ST', 0.18, 2)],
  '5-3-2': [{ pos: 'TW', x: 0.5, y: 0.92 }, ...reihe('AB', 0.72, 5), ...reihe('MF', 0.46, 3), ...reihe('ST', 0.18, 2)]
};

// Taktik im Spiel: Pressing und Zweikampfhärte. Jede Wahl hat Vor- und Nachteile; „Normal“ ändert nichts.
// angriff/abwehr wirken auf die Mannschaftswerte, kond auf den Konditionsverlust je Minute, foul auf die Foulhäufigkeit.
export const PRESSING = [
  { id: 'tief', name: 'Tief', angriff: 0.94, abwehr: 1.05, kond: 0.8, foul: 0.9, info: 'Weniger Chancen, stabiler, schont die Kräfte' },
  { id: 'normal', name: 'Normal', angriff: 1, abwehr: 1, kond: 1, foul: 1, info: 'Keine Vor- und Nachteile' },
  { id: 'hoch', name: 'Hoch', angriff: 1.07, abwehr: 0.97, kond: 1.35, foul: 1.15, info: 'Mehr Ballgewinne vorne, kostet viel Kraft' }
];
export const HAERTE = [
  { id: 'fair', name: 'Fair', angriff: 1, abwehr: 0.96, kond: 1, foul: 0.6, info: 'Wenige Fouls und Karten, weniger Zweikämpfe gewonnen' },
  { id: 'normal', name: 'Normal', angriff: 1, abwehr: 1, kond: 1, foul: 1, info: 'Keine Vor- und Nachteile' },
  { id: 'hart', name: 'Hart', angriff: 1, abwehr: 1.05, kond: 1.05, foul: 1.6, info: 'Mehr Zweikämpfe gewonnen, viel mehr Karten' }
];

export const TAKTIKEN = [
  { id: 'def', name: 'Defensiv', angriff: 0.88, abwehr: 1.12 },
  { id: 'aus', name: 'Ausgewogen', angriff: 1.0, abwehr: 1.0 },
  { id: 'off', name: 'Offensiv', angriff: 1.15, abwehr: 0.9 }
];

export const KADER_AUFBAU = { TW: 2, AB: 6, MF: 6, ST: 4 }; // 18 Spieler je Verein

// Abschlusssatz des Vorstands: // Platz 1 bis 3, dann oberes Drittel, Mitte, unteres Mittelfeld, knapp gerettet, abgestiegen.
export const ABSCHLUSS = [
  'MEISTER! Der Vorstand spendiert Freibier und eine neue Eckfahne.',
  'Vizemeister! Ganz knapp. Nächstes Jahr hängt der Wimpel bei uns.',
  'Platz drei. Treppchen! Der Vorstand ist stolz.',
  'Solide. Die Kabine bleibt trotzdem ungestrichen.',
  'Mittelmaß mit Luft nach oben.',
  'Der Vorstand räuspert sich vielsagend.',
  'Immerhin nicht abgestiegen.',
  'Der Vorstand bittet zum Gespräch, mit Kuchen, zum Glück.'
];

// Nachrichten im Posteingang. {platz}, {ziel}, {kasse} usw. werden ersetzt.
// Stadion: jede Ausbaustufe kostet Geld und dauert einige Spieltage. Nur eine Baustelle gleichzeitig.
// name2/text2, name3/text3: weitere Stufen, erst im Stadion und in der Arena zu haben (Kosten: VEREIN.stufenKosten).
// kosten = Kreisliga-Grundwert × 2; je Liga gilt LIGEN.bau (kern/geld.js). Plätze und ihre Preise stehen je Liga in LIGEN.
export const STADION = [
  { id: 'steh', name: 'Stehplätze', max: 60, bau: 3, text: 'Mehr Stehplätze' },
  { id: 'tribuene', name: 'Sitztribüne', max: 60, bau: 4, text: 'Mehr Sitzplätze' },
  { id: 'dach', name: 'Überdachung', max: 1, kosten: 8000, bau: 4, text: '8 % mehr Zuschauer bei jedem Wetter' },
  { id: 'flutlicht', name: 'Flutlicht', max: 1, kosten: 18000, bau: 4, text: 'Bessere Sponsoren, 4 % mehr Zuschauer' },
  { id: 'heizung', name: 'Rasenheizung', max: 1, kosten: 16000, bau: 3, text: 'Stärkerer Heimvorteil' },
  { id: 'heim', name: 'Vereinsheim', max: 3, kosten: 16000, bau: 5, text: 'Imbiss bei jedem Heimspiel, Fans zufriedener', name2: 'Klubhaus', text2: 'Mehr Umsatz am Imbiss, Fans noch zufriedener', name3: 'Klubwelt', text3: 'Museum und Restaurant, noch mehr Umsatz und Stimmung' },
  { id: 'shop', name: 'Fanshop', max: 3, kosten: 4000, bau: 3, text: '50 % mehr Fanartikel verkauft', name2: 'Großer Fanshop', text2: 'Doppelt so viele Fanartikel wie ohne Shop', name3: 'Megastore', text3: 'Dreimal so viele Fanartikel wie ohne Shop' },
  { id: 'internat', name: 'Jugendinternat', max: 3, kosten: 25000, bau: 8, text: 'Bessere Talente aus der eigenen Jugend', name2: 'Akademie', text2: 'Noch bessere Talente aus der eigenen Jugend', name3: 'Leistungszentrum', text3: 'Die besten Talente der eigenen Jugend' },
  { id: 'parkplatz', name: 'Parkplatz', max: 2, kosten: 14000, bau: 3, text: '5 % mehr Zuschauer, weil alle ihr Auto loswerden', name2: 'Parkhaus', text2: '12 % mehr Zuschauer als ohne Parkplatz' },
  { id: 'umzug', name: 'Umzug ins Stadion', max: 2, kosten: 10000, bau: 8, text: 'Mehr Platz zum Wachsen, gepflegter Rasen, alle Gebäude', name2: 'Umzug in die Arena', text2: 'Arena am Stadtrand, alles modern, viel Platz zum Wachsen' }
];
export const PERSONAL = [
  { id: 'co', name: 'Co-Trainer', text: 'Spieler erholen sich schneller' },
  { id: 'tw', name: 'Torwarttrainer', text: 'Weniger Gegentore' },
  { id: 'physio', name: 'Physiotherapeut', text: 'Verletzungen heilen schneller' },
  { id: 'scout', name: 'Scout', text: 'Genauere und günstigere Scout-Berichte' },
  { id: 'jugend', name: 'Jugendtrainer', text: 'Bessere Talente aus der eigenen Jugend' }
];
export const AKTIONEN = [
  { id: 'familientag', name: 'Familientag', kosten: 150, fans: 4, zuschauer: 1.15, shop: 1, text: '15 % mehr Zuschauer, Fans +4' },
  { id: 'autogramm', name: 'Autogrammstunde', kosten: 50, fans: 2, zuschauer: 1, shop: 1.4, text: '40 % mehr Fanartikel, Fans +2' },
  { id: 'freibier', name: 'Freibier', kosten: 200, fans: 6, zuschauer: 1.05, shop: 1, text: 'Fans +6' }
];
// Sponsoren: erfundene Betriebe aus Branche + Nachnamen-Baustein (keine echten Firmen).
// Werbepartner wachsen mit: bis zur Oberliga aus dem Ort, dann aus der Region, ab der 2. Liga aus dem ganzen Land
export const BRANCHEN_REGION = ['Stadtwerke', 'Brauerei', 'Möbelhaus', 'Baumarkt', 'Spedition', 'Autohaus', 'Regionalbank', 'Molkerei', 'Druckerei', 'Klinikgruppe', 'Bauträger', 'Busreisen'];
export const BRANCHEN_LAND = ['Versicherung', 'Energie', 'Mobilfunk', 'Logistik', 'Software', 'Bank', 'Fluglinie', 'Chemie', 'Kaufhaus', 'Autowerke', 'Medizintechnik', 'Großbrauerei'];
export const BRANCHEN = ['Bäckerei', 'Autohaus', 'Getränke', 'Metzgerei', 'Fliesen', 'Elektro', 'Gärtnerei', 'Brauerei', 'Sanitär', 'Optik', 'Holzbau', 'Reisebüro', 'Malerbetrieb', 'Landhandel', 'Fahrschule', 'Hofladen'];
export const SPONSOR_PLAETZE = [['haupt', 'Trikot (Hauptsponsor)'], ['bande1', 'Bande Nord'], ['bande2', 'Bande Süd']];

// Sätze zu den Bildern auf den Seiten Vorstand und Finanzen, je nach Laune
export const SPRUECHE = {
  vorstand: {
    gut: ['So gefällt mir das, Trainer! Weiter so.', 'Ich wusste immer, dass Sie der Richtige sind.', 'Heute gehen die Brötchen auf mich.'],
    mittel: ['Wir schauen uns das in Ruhe an.', 'Solide. Aber da geht noch was, oder?', 'Ich sage erst mal nichts. Noch nicht.'],
    schlecht: ['Erklären Sie mir das. Jetzt!', 'So geht das nicht weiter, Trainer!', 'Mein Blutdruck steht höher als wir in der Tabelle!']
  },
  buchhalter: {
    gut: ['Schwarze Zahlen! Ich bin ganz gerührt.', 'Es bleibt etwas übrig. Dass ich das erlebe!', 'Der Pfeil zeigt nach oben. Nicht anfassen!'],
    mittel: ['Weder Fisch noch Fleisch, aber bezahlt.', 'Es geht auf. Gerade so.', 'Bitte nichts kaufen. Danke.'],
    schlecht: ['Wo ist das ganze Geld hin?', 'Ich zähle es noch einmal. Bitte nicht reden.', 'Rot steht uns nicht, Trainer!']
  }
};
// laune: Gesicht des Vorstands im Brief (gut, mittel, schlecht), ohne laune kein Bild
export const POST = {
  training: { von: 'Co-Trainer', titel: 'Training: {anzahl} Fortschritt{e}', text: '{ort} haben sich verbessert (neuer Wert): {liste}.' },
  willkommen: { von: 'Vorstand', laune: 'mittel', titel: 'Willkommen beim {verein}!', text: 'Schön, dass Sie da sind, Trainer. Unser Ziel für diese Saison: mindestens Platz {ziel}. Die Kasse ist überschaubar, also bitte keine Goldkettchen-Gehälter. Viel Erfolg!' },
  bericht: { von: 'Co-Trainer', titel: '{spieltag}. Spieltag: {heimKurz} {th}:{tg} {gastKurz}', text: '{heim} gegen {gast} {th}:{tg}. {fazit} Tore: {torschuetzen}. Zuschauer: {zuschauer}. {karten}Einnahmen heute: {einnahmen}, Gehälter: {gehaelter}. Wir stehen auf Platz {platz}.' },
  halbzeitGut: { von: 'Vorstand', laune: 'gut', titel: 'Halbzeitbilanz: Weiter so!', text: 'Platz {platz} zur Winterpause, Ziel war Platz {ziel}. Der Vorstand ist zufrieden und hat sogar die Vereinsheim-Heizung reparieren lassen.' },
  halbzeitSchlecht: { von: 'Vorstand', laune: 'schlecht', titel: 'Halbzeitbilanz: Da geht mehr', text: 'Platz {platz} zur Winterpause, Ziel war Platz {ziel}. Der Vorstand erwartet in der Rückrunde eine Steigerung.' },
  sponsorAngebot: { von: 'Manager-Assistent', titel: 'Sponsorenangebote: {platz}', text: 'Für {platz} liegen neue Angebote vor. Unter Verein → Sponsoren können Sie wählen. Entscheiden Sie sich nicht, nehme ich in {tage} Spieltagen das ausgewogene Angebot.' },
  scoutTipp: { von: 'Scout', titel: 'Tipp: {spieler}', text: 'Den solltet ihr euch ansehen: {spieler}, {pos}, {alter} Jahre, Stärke {staerke}, {wo}. {preis}. Er wäre auf seiner Position eine Verstärkung.' },
  sponsorAuto: { von: 'Manager-Assistent', titel: 'Neuer Sponsor: {name}', text: 'Damit kein Geld verloren geht, habe ich für {platz} unterschrieben: {betrag} je Spieltag, {praemie} je Sieg, bis {bis}.' },
  sponsorTreue: { von: 'Manager-Assistent', titel: '{name} will verlängern', text: '{name} war mit uns zufrieden und bietet für {platz} einen neuen Vertrag mit {prozent} % Treuebonus. Die Angebote der Konkurrenz liegen daneben, unter Verein → Sponsoren. Entscheiden Sie sich nicht, verlängere ich in {tage} Spieltagen.' },
  sponsorKuerzt: { von: 'Manager-Assistent', titel: '{name} zahlt weniger', text: '{name} ist verärgert und überweist ab sofort {prozent} % weniger. Der Wunsch der Firma: {wunsch}. Bessert sich die Laune, kommt wieder das volle Geld.' },
  sponsorWieder: { von: 'Manager-Assistent', titel: '{name} zahlt wieder voll', text: 'Die Wogen sind geglättet. {name} überweist ab sofort wieder den vollen Betrag.' },
  sponsorWeg: { von: 'Manager-Assistent', titel: '{name} steigt aus', text: '{name} hat genug und kündigt den Vertrag für {platz}. Neue Angebote liegen schon auf dem Tisch, unter Verein → Sponsoren.' },
  bauFertig: { von: 'Platzwart', titel: '{name} ist fertig', text: 'Die Bauarbeiter sind abgezogen. {text}. Ich habe schon mal den Besen geschwungen.' },
  arenaFertig: { von: 'Platzwart', titel: 'Einweihung: Willkommen in der Arena!', text: 'Die Arena steht, {plaetze} Plätze, mit eigener Straßenbahnhaltestelle. Klubhaus, Akademie, Fanshop und Parkplatz sind auf dem neuesten Stand. Der Bürgermeister hat diesmal die Schere vergessen und das Band durchgebissen. Die Schubkarre steht jetzt in einer Vitrine.' },
  umzugFertig: { von: 'Platzwart', titel: 'Einweihung: Wir sind umgezogen!', text: 'Das neue Stadion steht, {plaetze} Plätze. Alles ist mit umgezogen, sogar die Schubkarre. Der Bürgermeister hat das Band beim dritten Versuch durchgeschnitten, und auf dem neuen Rasen wächst tatsächlich Gras. Ab jetzt lassen sich die alten Gebäude modernisieren.' },
  ausverkauft: { von: 'Kassenwart', titel: 'Ausverkauft!', text: 'Gegen {gegner} war jeder Platz belegt, {zahl} Leute wollten mehr. Ein Ausbau würde sich lohnen.' },
  lagerLeer: { von: 'Fanshop', titel: 'Fanartikel ausverkauft', text: 'Das Lager ist leer. Unter Verein → Fans & Shop können Sie nachbestellen oder das automatische Nachbestellen einschalten.' },
  kasseKnapp: { von: 'Kassenwart', titel: 'Die Kasse wird knapp', text: 'Nur noch {kasse} auf dem Konto. Wenn das so weitergeht, verkaufen wir bald die Rasenmäher.' },
  fensterAuf: { von: 'Sportdirektor', titel: 'Transferfenster {fenster} offen', text: 'Bis zum übernächsten Spieltag können wir Spieler holen und abgeben. Bei der Konkurrenz: {ticker}' },
  angebot: { von: 'Sportdirektor', titel: 'Angebot für {spieler}', text: '{verein} bietet {betrag} für {spieler} ({daten}). Unter Transfers → Angebote können Sie annehmen oder ablehnen.' },
  ausfall: { von: 'Co-Trainer', titel: 'Ausfälle für den {spieltag}. Spieltag', text: 'Nicht dabei: {namen}. Ich habe sie in der Aufstellung ersetzt. Schauen Sie gern noch einmal drüber.' },
  saisonende: { von: 'Vorstand', titel: 'Saison {saison} beendet: Platz {platz}', text: '{abschluss} Ziel war Platz {ziel}. Prämie vom Verband: {praemie}. Abgänge: {abgaenge}.{jugend}' },
  saisonstart: { von: 'Vorstand', laune: 'mittel', titel: 'Auf in die Saison {saison}!', text: 'Neue Saison, neues Glück. Unser Ziel diesmal: mindestens Platz {ziel}. Die Spieler sind ein Jahr älter. Tipp: Vor dem ersten Spieltag lohnt sich ein Trainingslager (Bereich Training).' },
  vorbereitung: { von: 'Co-Trainer', titel: 'Wer hat nachgelassen?', text: 'Nach der Sommerpause merkt man das Alter: {aelter}. Unsere Jungen müssen jetzt im Training zulegen. Schwerpunkt und Intensität stellen Sie unter Training ein.' },
  grosseWelt: { von: 'Verband', titel: 'Der Verband ordnet die Ligen neu', text: 'Ab dieser Saison gibt es acht Ligen von der Kreisliga bis zur 1. Liga. In der {liga} spielen jetzt {anzahl} Vereine, eine Saison hat {spieltage} Spieltage.' },
  neueBetraege: { von: 'Kassenwart', titel: 'Neue Zahlen im ganzen Spiel', text: 'Alle Beträge sind jetzt näher an der Wirklichkeit: Gehälter, Ablösen, Eintritt und Baukosten sind im Amateurfußball viel kleiner und wachsen mit jeder Liga. Kasse, Stadion und Verträge habe ich passend umgerechnet. Zum Saisonwechsel wachsen auch die Ligen.' },
  aufstieg: { von: 'Vorstand', laune: 'gut', titel: 'Aufstieg in die {ligaKurz}!', text: 'Was für eine Saison! Ab sofort spielen wir in der {liga}. Die Gegner sind stärker, dafür gibt es mehr Zuschauer, bessere Sponsoren{fernsehen}.' },
  abstieg: { von: 'Vorstand', laune: 'schlecht', titel: 'Abstieg in die {ligaKurz}', text: 'Es hat nicht gereicht. Wir spielen nächste Saison in der {liga}. Kopf hoch, Trainer, aber der Vorstand erwartet eine Reaktion.{klausel}' },
  pokal: { von: 'Co-Trainer', titel: 'Pokal: {heimKurz} {th}:{tg} {gastKurz}{nv}', text: '{runde} im Verbandspokal: {heim} gegen {gast} {th}:{tg}{elf}. {fazit}' },
  pokalSieg: { von: 'Vorstand', laune: 'gut', titel: 'Pokalsieger!', text: 'Der Verbandspokal gehört uns! {gegner} im Finale geschlagen. Prämie: {praemie}. Die Vitrine wird umgeräumt.' },
  erfolg: { von: 'Vereinschronist', titel: 'Erfolg: {name}', text: 'Neuer Eintrag in der Ruhmeshalle: {name} ({text}). Belohnung: {lohn}. Alle Erfolge und Rekorde finden Sie unter Tabelle → Erfolge und Rekorde.' },
  vorstandZiel: { von: 'Vorstand', laune: 'mittel', titel: 'Saisonziel: Platz {ziel}', text: 'Abgemacht: {text}' },
  zielPraemie: { von: 'Vorstand', laune: 'gut', titel: 'Prämie für das Saisonziel', text: 'Sie haben das ehrgeizige Ziel geschafft. Wie versprochen gibt es {geld}.' },
  vorstandWunsch: { von: 'Vorstand', laune: 'mittel', titel: 'Wunsch: {kurz}', text: '{text} Schaffen Sie das, gibt es {geld} und mehr Vertrauen. Den Stand sehen Sie unter Verein → Vorstand.' },
  wunschErfuellt: { von: 'Vorstand', laune: 'gut', titel: 'Wunsch erfüllt: {kurz}', text: 'Der Vorstand ist zufrieden: {text} Dafür gibt es {geld}.' },
  wunschVerfehlt: { von: 'Vorstand', laune: 'schlecht', titel: 'Nicht geschafft: {kurz}', text: 'Schade: {text} Das kostet etwas Vertrauen.' },
  antragJa: { von: 'Vorstand', laune: 'gut', titel: 'Antrag genehmigt', text: '{text}' },
  antragNein: { von: 'Vorstand', laune: 'schlecht', titel: 'Antrag abgelehnt', text: '{text}' },
  vorstandWarnung: { von: 'Vorstand', laune: 'schlecht', titel: 'Der Vorstand ist unruhig', text: 'Trainer, so geht es nicht weiter. Das Vertrauen ist auf {vertrauen} von 100 gefallen. Wir erwarten Ergebnisse, sonst müssen wir handeln.' },
  entlassen: { von: 'Vorstand', laune: 'schlecht', titel: 'Sie sind entlassen', text: '{grund} Wir trennen uns mit sofortiger Wirkung. Danke für alles. Es gibt aber schon Anfragen anderer Vereine für Sie.' },
  jobAngebot: { von: 'Spielerberater', titel: 'Anfrage von {verein}', text: '{verein} möchte Sie als Trainer. Die Angebote finden Sie unter Verein → Vorstand. Sie gelten bis zum ersten Spieltag.' },
  neuerVerein: { von: 'Vorstand', laune: 'mittel', titel: 'Willkommen im neuen Verein!', text: 'Schön, dass Sie bei {verein} unterschrieben haben. Wir spielen in der {liga}. Ziel für diese Saison: mindestens Platz {ziel}. Die Kasse: {kasse}.' },
  jugendJahrgang: { von: 'Jugendtrainer', titel: 'Jugend: {anzahl} neue Talente', text: 'Aus der Jugend kommen neu dazu: {namen}. {weg}Unter Training → Jugend können Sie Talente in den Profikader holen.' }
};
// Halbzeitansprache: Wirkung auf die zweite Hälfte hängt vom Spielstand ab (führend, remis, hinten).
export const ANSPRACHE = {
  lobend: { name: 'Loben', wirkung: { vorne: 1.05, remis: 1.02, hinten: 0.97 }, gut: 'Die Mannschaft geht mit breiter Brust raus.', schlecht: 'Loben beim Rückstand? Einige schauen ungläubig.' },
  fordernd: { name: 'Fordern', wirkung: { vorne: 1.02, remis: 1.04, hinten: 1.04 }, gut: 'Klare Worte. Die Jungs nicken entschlossen.', schlecht: 'Die Ansage kommt an, aber ohne große Begeisterung.' },
  wuetend: { name: 'Wütend werden', wirkung: { vorne: 0.95, remis: 1.0, hinten: 1.08 }, gut: 'Die Kabinentür knallt. Jetzt brennen alle!', schlecht: 'Wutrede trotz Führung? Die Stimmung ist im Keller.' }
};
// Halbzeit-Analyse: Entscheidungen für die zweite Hälfte (nur der eigene Verein). Alle Zahlen stehen auf den Knöpfen.
// schwaechen: der Gegner hat eine verdeckte Schwäche. Der Co-Trainer notiert Beobachtungen (hinweise, {spieler} = ein Gegenspieler
//             auf Position pos). Das passende Gegenmittel gibt treffer, ein falsches daneben (Angriff in der 2. Hälfte).
// fokus: Gewicht des Fokus-Spielers bei der Torschützenwahl, tor = Moral, wenn er trifft.
// joker: ein Bankspieler ist heute heiß; zur Halbzeit eingewechselt: angriff solange er spielt, gewicht als Torschütze.
// praemie: Moral für die 2. Hälfte, kostet bei Sieg anteil × Wochengehälter.
// schluss: Taktik „Schlussoffensive“, ab Minute ab alles nach vorn (jederzeit im Taktikfenster einstellbar).
export const HALBZEIT = {
  schwaechen: [
    { id: 'tempo', name: 'langsame Abwehr', mittel: 'Steilpässe', pos: 'AB', hinweise: ['{spieler} dreht sich bei jedem Ball in die Tiefe viel zu spät um.', 'Ihre Abwehr steht hoch, aber hinten ist sie langsam wie ein Traktor.', 'Wenn wir den Ball schnell hinter die Kette spielen, laufen sie nur hinterher.'] },
    { id: 'kondition', name: 'schlechte Kondition', mittel: 'Dauerdruck', pos: 'MF', hinweise: ['{spieler} schnauft schon seit der 30. Minute wie eine Dampflok.', 'Nach jedem Sprint stehen sie mit den Händen auf den Knien.', 'Ihr Mittelfeld läuft kaum noch zurück, wenn wir lange am Ball bleiben.'] },
    { id: 'kopfball', name: 'schwach in der Luft', mittel: 'Flanken', pos: 'AB', hinweise: ['{spieler} ist groß, springt aber bei hohen Bällen nie richtig hoch.', 'Bei Bällen von außen in den Strafraum sind sie völlig unsortiert.', 'Jeder hohe Ball in ihren Sechzehner sorgt für Chaos.'] },
    { id: 'torwart', name: 'unsicherer Torwart', mittel: 'Fernschüsse', pos: 'TW', hinweise: ['Ihr Torwart {spieler} lässt Bälle aus der Distanz nach vorne abprallen.', 'Der Keeper steht oft zwei Meter zu weit vor seinem Tor.', '{spieler} hat beim Warmmachen schon drei leichte Bälle fallen lassen.'] },
    { id: 'aufbau', name: 'wackliger Spielaufbau', mittel: 'Hoch anlaufen', pos: 'AB', hinweise: ['Sobald man {spieler} unter Druck setzt, drischt er den Ball ins Aus.', 'Hinten spielen sie sich den Ball nervös hin und her.', 'Ihr Torwart weiß bei Rückpässen nie, wohin mit dem Ball.'] },
    { id: 'zweikampf', name: 'stürmische Verteidiger', mittel: 'Ins Dribbling gehen', pos: 'AB', hinweise: ['{spieler} geht im Eins-gegen-eins jedes Mal zu früh in den Zweikampf.', 'Wer ihren Verteidiger einmal umspielt, hat danach freie Bahn.', 'Ihre Abwehr wirft sich in jeden Ball, aber steht danach auf dem falschen Fuß.'] },
    { id: 'standards', name: 'Chaos bei Standards', mittel: 'Standards erzwingen', pos: 'MF', hinweise: ['Bei Ecken wissen sie nicht, wer wen decken soll.', 'Nach unserem letzten Freistoß standen zwei von uns völlig frei.', '{spieler} schreit bei jeder Ecke herum, aber keiner hört auf ihn.'] },
    { id: 'seite', name: 'offene linke Seite', mittel: 'Über rechts angreifen', pos: 'AB', hinweise: ['{spieler} rückt auf links ständig mit nach vorn und fehlt dann hinten.', 'Auf ihrer linken Abwehrseite ist nach Ballverlusten oft niemand.', 'Fast alle ihre Gegentore der letzten Wochen kamen über ihre linke Seite.'] }
  ],
  treffer: 1.12, daneben: 0.97,
  fokus: { gewicht: 3, tor: 1.03 },
  joker: { angriff: 1.05, gewicht: 2 },
  praemie: { moral: 1.05, anteil: 0.5 },
  schluss: { ab: 75, angriff: 1.15, abwehr: 0.8 }
};
export const FAZIT = { sieg: 'Starker Auftritt, Trainer!', remis: 'Ein Punkt, immerhin.', niederlage: 'Das war nichts. Mund abwischen, weiter.' };

// Schlagzeilen im Saisonrückblick ({verein}, {platz})
export const SCHLAGZEILEN = {
  meister: ['{verein} holt die Schale! Das ganze Dorf feiert bis zum Morgengrauen', 'Meister! {verein} lässt die Konkurrenz alt aussehen', 'Titel für {verein}: Der Platzwart weint vor Glück'],
  ziel: ['{verein} hält Wort: Platz {platz} und ein zufriedener Vorstand', 'Solide Saison: {verein} landet auf Platz {platz}', 'Ziel erreicht! {verein} feiert Platz {platz} mit Bratwurst'],
  verfehlt: ['Enttäuschung bei {verein}: Nur Platz {platz}', 'Der Vorstand runzelt die Stirn: {verein} wird {platz}.', '{verein} bleibt hinter den Erwartungen: Platz {platz}']
};
