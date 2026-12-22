// Inhalte für Tabellenführer. Texte und Zahlen hier ändern, ohne die Technik anzufassen.
// Alle Vereine, Orte und Personen sind erfunden.

// staerke = Durchschnitt der Spielerwerte (1–20), aus dem der Kader erzeugt wird. eigen: true = dein Verein.
// stufe: Liga zu Spielbeginn (0 = Kreisliga, 1 = Bezirksliga, 2 = Landesliga). Alle Vereine sind erfunden.
export const VEREINE = [
  { id: 'gru', name: 'SV Grünwiese', kurz: 'GRÜ', staerke: 9.0, farbe1: 0x2f9e5b, farbe2: 0xffffff, formation: '4-4-2', zuschauer: 420, stufe: 0, eigen: true },
  { id: 'mue', name: 'FC Mühlbach', kurz: 'MÜH', staerke: 8.6, farbe1: 0x2b5fb3, farbe2: 0xffffff, formation: '4-4-2', zuschauer: 380, stufe: 0 },
  { id: 'eic', name: 'TuS Eichenhain', kurz: 'EIC', staerke: 9.3, farbe1: 0x7a4a24, farbe2: 0xf2d16b, formation: '4-3-3', zuschauer: 450, stufe: 0 },
  { id: 'kie', name: 'Rot-Weiß Kieselstadt', kurz: 'KIE', staerke: 9.6, farbe1: 0xc8312f, farbe2: 0xffffff, formation: '4-2-3-1', zuschauer: 520, stufe: 0 },
  { id: 'ber', name: 'SC Bergfeld', kurz: 'BER', staerke: 7.9, farbe1: 0x5b5b5b, farbe2: 0xf28c28, formation: '5-3-2', zuschauer: 300, stufe: 0 },
  { id: 'see', name: 'VfL Seeufer', kurz: 'SEE', staerke: 8.4, farbe1: 0x27a4c4, farbe2: 0x123a5c, formation: '4-4-2', zuschauer: 360, stufe: 0 },
  { id: 'haf', name: 'Blau-Gelb Hafenau', kurz: 'HAF', staerke: 10.4, farbe1: 0x1f3f99, farbe2: 0xf5d020, formation: '4-3-3', zuschauer: 640, stufe: 0 },
  { id: 'lin', name: 'Eintracht Lindenau', kurz: 'LIN', staerke: 7.6, farbe1: 0x6b2c91, farbe2: 0xffffff, formation: '3-5-2', zuschauer: 280, stufe: 0 },
  { id: 'tan', name: 'SV Tannenbrück', kurz: 'TAN', staerke: 11.0, farbe1: 0x1d5e3a, farbe2: 0xd9c27a, formation: '4-4-2', zuschauer: 820, stufe: 1 },
  { id: 'wei', name: 'FC Weidenau', kurz: 'WEI', staerke: 10.6, farbe1: 0xe3e3e3, farbe2: 0x2c6bd1, formation: '4-2-3-1', zuschauer: 760, stufe: 1 },
  { id: 'roh', name: 'TSV Rohrbachtal', kurz: 'ROH', staerke: 11.4, farbe1: 0xa82424, farbe2: 0x222222, formation: '4-3-3', zuschauer: 900, stufe: 1 },
  { id: 'fal', name: 'SpVgg Falkenried', kurz: 'FAL', staerke: 11.8, farbe1: 0x33335c, farbe2: 0xe8b23a, formation: '4-4-2', zuschauer: 980, stufe: 1 },
  { id: 'mos', name: 'VfR Moosheim', kurz: 'MOS', staerke: 10.3, farbe1: 0x6f8f2f, farbe2: 0xffffff, formation: '5-3-2', zuschauer: 700, stufe: 1 },
  { id: 'kle', name: 'Germania Kleefeld', kurz: 'KLE', staerke: 11.2, farbe1: 0x0f0f0f, farbe2: 0xffffff, formation: '4-4-2', zuschauer: 860, stufe: 1 },
  { id: 'ste', name: 'SC Steinwalde', kurz: 'STE', staerke: 12.3, farbe1: 0x7d7d7d, farbe2: 0x2f9e5b, formation: '4-3-3', zuschauer: 1150, stufe: 1 },
  { id: 'auw', name: 'Union Auwiesen', kurz: 'AUW', staerke: 10.9, farbe1: 0xd96a1e, farbe2: 0x1c2f5c, formation: '3-5-2', zuschauer: 780, stufe: 1 },
  { id: 'hoh', name: 'FC Hohenfurt', kurz: 'HOH', staerke: 13.4, farbe1: 0x8c1f3c, farbe2: 0xffffff, formation: '4-2-3-1', zuschauer: 1900, stufe: 2 },
  { id: 'bur', name: 'SV Burgwalden', kurz: 'BUR', staerke: 12.9, farbe1: 0x2a4a2a, farbe2: 0xc9a227, formation: '4-4-2', zuschauer: 1650, stufe: 2 },
  { id: 'adl', name: 'TuS Adlershöhe', kurz: 'ADL', staerke: 13.8, farbe1: 0x2c6bd1, farbe2: 0xe3e3e3, formation: '4-3-3', zuschauer: 2100, stufe: 2 },
  { id: 'nor', name: 'Viktoria Nordstrand', kurz: 'NOR', staerke: 14.4, farbe1: 0x13315c, farbe2: 0x7fd3f2, formation: '4-3-3', zuschauer: 2600, stufe: 2 },
  { id: 'sil', name: 'SC Silberau', kurz: 'SIL', staerke: 12.6, farbe1: 0xb8b8b8, farbe2: 0x1d1d1d, formation: '5-3-2', zuschauer: 1500, stufe: 2 },
  { id: 'esc', name: 'Sportfreunde Eschengrund', kurz: 'ESC', staerke: 13.1, farbe1: 0x3f7f4a, farbe2: 0xf2f2f2, formation: '4-4-2', zuschauer: 1750, stufe: 2 },
  { id: 'kro', name: 'Borussia Kronental', kurz: 'KRO', staerke: 14.0, farbe1: 0xe8c21f, farbe2: 0x111111, formation: '4-2-3-1', zuschauer: 2400, stufe: 2 },
  { id: 'ler', name: 'FV Lerchenstein', kurz: 'LER', staerke: 12.8, farbe1: 0x5a2a7a, farbe2: 0xf2c230, formation: '3-5-2', zuschauer: 1600, stufe: 2 }
];
export const LIGA = { name: 'Kreisliga Grünland', saisonStart: 2027 };
// Meilenstein 6: Ligapyramide. Faktoren gegenüber der Kreisliga; Fernsehgeld je Spieltag.
export const LIGEN = [
  { name: 'Kreisliga Grünland', kurz: 'Kreisliga', zuschauer: 1, sponsor: 1, praemie: 1, fernsehen: 0 },
  { name: 'Bezirksliga Mittelland', kurz: 'Bezirksliga', zuschauer: 1, sponsor: 1.8, praemie: 1.4, fernsehen: 1200 },
  { name: 'Landesliga Nord', kurz: 'Landesliga', zuschauer: 1, sponsor: 2.2, praemie: 1.8, fernsehen: 1200 }
];
export const AUFSTEIGER = 2; // je Liga steigen so viele auf und ab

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

// Geld (Kreisliga: Aufwandsentschädigungen statt Profigehälter). Beträge in Euro.
export const GELD = {
  startKasse: 40000,
  ticketpreis: 8,
  gehaltBasis: 40,            // Wochengehalt = gehaltBasis + gehaltJePunkt * (Stärke - 5)^1.6
  gehaltJePunkt: 22,
  marktwertBasis: 25,         // Marktwert = marktwertBasis * Stärke^2.3 * Altersfaktor
  praemieMeister: 20000,      // Saisonprämie des Verbands, je Platz 2000 weniger
  praemieAbzug: 2000
};
export const KADER_AUFBAU = { TW: 2, AB: 6, MF: 6, ST: 4 }; // 18 Spieler je Verein

// Tickertexte mit Platzhaltern {spieler}, {verein}, {gegner}, {tore}.
export const TICKER = {
  anpfiff: ['Anpfiff! {verein} gegen {gegner}, die Kreide ist frisch.', 'Los geht’s! Der Schiri pfeift, die Bratwurst brutzelt.'],
  tor: ['TOR! {spieler} trifft für {verein}!', 'TOR! {spieler} schiebt eiskalt ein!', 'TOR! Abstauber von {spieler}, egal, zählt!', 'TOR! {spieler} zirkelt den Ball ins Eck!'],
  chance: ['{spieler} zieht ab – knapp vorbei.', 'Kopfball {spieler} – knapp drüber. Die Bratwurstbude hält den Atem an.', '{spieler} trifft nur den Pfosten!', 'Schuss von {spieler}, aber der Keeper ist da.'],
  parade: ['Glanzparade! {spieler} lenkt den Ball über die Latte.', '{spieler} fliegt und hält!'],
  foul: ['Foul an {spieler}. Freistoß für {verein}.', 'Der Schiri pfeift – {spieler} hat zu spät gegrätscht.'],
  // ruhe: jeder Satz höchstens einmal je Spiel; selten: höchstens einer je Spiel und nur manchmal (siehe Spiel.js)
  ruhe: ['Viel Mittelfeld, wenig Strafraum.', '{verein} lässt den Ball laufen.', 'Einwurf, Einwurf, Einwurf.', 'Langer Ball ins Nichts. Der Linienrichter schaut ihm traurig nach.',
    '{gegner} steht tief und wartet ab.', 'Querpass, Rückpass, Querpass. Die Zuschauer holen sich ein Getränk.', 'Der Trainer von {gegner} gestikuliert wild an der Seitenlinie.',
    '{verein} sucht die Lücke, findet sie aber nicht.', 'Kurze Behandlungspause, dann geht es weiter.', 'Der Ball landet auf dem Vereinsheimdach. Ersatzball!',
    'Zweikampf im Mittelfeld, beide stehen wieder auf.', 'Abstoß. Der Torwart lässt sich Zeit.', 'Die Fans von {verein} singen sich warm.', 'Ein Pressschlag, und der Ball springt ins Aus.'],
  selten: ['Ein Hund läuft aufs Feld und wird freundlich verabschiedet.', 'Ein Flitzer in Badehose dreht eine Ehrenrunde. Applaus von den Rängen.',
    'Eine Taube setzt sich auf die Latte und schaut dem Spiel zu.', 'Der Stadionsprecher verliest eine Durchsage: Der blaue Kombi blockiert die Einfahrt.',
    'Ein Fußball von der Nachbarwiese rollt aufs Feld. Kurze Verwirrung, welcher der richtige ist.'],
  gelb: ['Gelbe Karte für {spieler}. Das war zu ungestüm.', 'Gelb für {spieler}, der Schiri greift zur Brusttasche.'],
  gelbrot: ['Gelb-Rot für {spieler}! Zweite Verwarnung, ab unter die Dusche.'],
  rot: ['ROT für {spieler}! Grobes Foul, der Schiri zögert keine Sekunde.'],
  verletzung: ['{spieler} bleibt liegen und humpelt vom Platz. Das sieht nicht gut aus.', '{spieler} greift sich an den Oberschenkel – es geht nicht weiter.'],
  wechsel: ['Wechsel bei {verein}: {spieler} kommt für {raus}.'],
  ecke: ['Ecke für {verein}. Gefährlich, aber geklärt.', 'Ecke von {spieler} – Kopfball, knapp drüber.'],
  konferenz: ['Konferenz: Tor in {spiel}! Jetzt {stand}.'],
  halbzeit: ['Halbzeit. Tee in der Kabine, Taktiktafel raus.'],
  abpfiff: ['Abpfiff! Endstand {tore}.']
};

// Abschlusssatz des Vorstands je Tabellenplatz (Index 0 = Platz 1).
export const ABSCHLUSS = [
  'MEISTER! Der Vorstand spendiert Freibier und eine neue Eckfahne.',
  'Vizemeister! Ganz knapp. Nächstes Jahr hängt der Wimpel bei uns.',
  'Platz drei. Treppchen! Der Vorstand ist stolz.',
  'Platz vier. Solide. Die Kabine bleibt trotzdem ungestrichen.',
  'Platz fünf. Mittelmaß mit Luft nach oben.',
  'Platz sechs. Der Vorstand räuspert sich vielsagend.',
  'Platz sieben. Immerhin nicht Letzter.',
  'Letzter. Der Vorstand bittet zum Gespräch – mit Kuchen, zum Glück.'
];

// Nachrichten im Posteingang. {platz}, {ziel}, {kasse} usw. werden ersetzt.
// Stadion: jede Ausbaustufe kostet Geld und dauert einige Spieltage. Nur eine Baustelle gleichzeitig.
export const STADION = [
  { id: 'steh', name: 'Stehplätze', max: 3, kosten: [9000, 16000, 26000], bau: [2, 3, 4], text: '+200 Stehplätze' },
  { id: 'tribuene', name: 'Sitztribüne', max: 2, kosten: [22000, 40000], bau: [4, 5], text: '+150 Sitzplätze' },
  { id: 'dach', name: 'Überdachung', max: 1, kosten: [14000], bau: [3], text: '8 % mehr Zuschauer bei jedem Wetter' },
  { id: 'flutlicht', name: 'Flutlicht', max: 1, kosten: [18000], bau: [3], text: 'Bessere Sponsoren, 4 % mehr Zuschauer' },
  { id: 'heizung', name: 'Rasenheizung', max: 1, kosten: [12000], bau: [2], text: 'Stärkerer Heimvorteil' },
  { id: 'heim', name: 'Vereinsheim', max: 1, kosten: [16000], bau: [4], text: 'Imbiss: 1 € je Zuschauer, Fans zufriedener' },
  { id: 'shop', name: 'Fanshop', max: 1, kosten: [10000], bau: [2], text: '50 % mehr Fanartikel verkauft' },
  { id: 'internat', name: 'Jugendinternat', max: 1, kosten: [25000], bau: [6], text: 'Bessere Talente aus der eigenen Jugend' }
];
export const PERSONAL = [
  { id: 'co', name: 'Co-Trainer', text: 'Spieler erholen sich schneller' },
  { id: 'tw', name: 'Torwarttrainer', text: 'Weniger Gegentore' },
  { id: 'physio', name: 'Physiotherapeut', text: 'Verletzungen heilen schneller' },
  { id: 'scout', name: 'Scout', text: 'Genauere und günstigere Scout-Berichte' },
  { id: 'jugend', name: 'Jugendtrainer', text: 'Bessere Talente aus der eigenen Jugend' }
];
export const STUFEN = ['keiner', 'Amateur', 'Erfahren', 'Profi'];
export const AKTIONEN = [
  { id: 'familientag', name: 'Familientag', kosten: 800, fans: 4, zuschauer: 1.15, shop: 1, text: '15 % mehr Zuschauer, Fans +4' },
  { id: 'autogramm', name: 'Autogrammstunde', kosten: 300, fans: 2, zuschauer: 1, shop: 1.4, text: '40 % mehr Fanartikel, Fans +2' },
  { id: 'freibier', name: 'Freibier', kosten: 1200, fans: 6, zuschauer: 1.05, shop: 1, text: 'Fans +6' }
];
// Sponsoren: erfundene Betriebe aus Branche + Nachnamen-Baustein (keine echten Firmen).
export const BRANCHEN = ['Bäckerei', 'Autohaus', 'Getränke', 'Metzgerei', 'Fliesen', 'Elektro', 'Gärtnerei', 'Brauerei', 'Sanitär', 'Optik', 'Holzbau', 'Reisebüro', 'Malerbetrieb', 'Landhandel', 'Fahrschule', 'Hofladen'];
export const SPONSOR_PLAETZE = [['haupt', 'Trikot (Hauptsponsor)'], ['bande1', 'Bande Nord'], ['bande2', 'Bande Süd']];

export const POST = {
  training: { von: 'Co-Trainer', titel: 'Training: {anzahl} Fortschritt{e}', text: '{ort} haben sich verbessert (neuer Wert): {liste}.' },
  willkommen: { von: 'Vorstand', titel: 'Willkommen beim {verein}!', text: 'Schön, dass Sie da sind, Trainer. Unser Ziel für diese Saison: mindestens Platz {ziel}. Die Kasse ist überschaubar, also bitte keine Goldkettchen-Gehälter. Viel Erfolg!' },
  bericht: { von: 'Co-Trainer', titel: '{spieltag}. Spieltag: {heimKurz} {th}:{tg} {gastKurz}', text: '{heim} gegen {gast} {th}:{tg}. {fazit} Tore: {torschuetzen}. Zuschauer: {zuschauer}. {karten}Einnahmen heute: {einnahmen}, Gehälter: {gehaelter}. Wir stehen auf Platz {platz}.' },
  halbzeitGut: { von: 'Vorstand', titel: 'Halbzeitbilanz: Weiter so!', text: 'Platz {platz} zur Winterpause, Ziel war Platz {ziel}. Der Vorstand ist zufrieden und hat sogar die Vereinsheim-Heizung reparieren lassen.' },
  halbzeitSchlecht: { von: 'Vorstand', titel: 'Halbzeitbilanz: Da geht mehr', text: 'Platz {platz} zur Winterpause, Ziel war Platz {ziel}. Der Vorstand erwartet in der Rückrunde eine Steigerung.' },
  sponsorAngebot: { von: 'Manager-Assistent', titel: 'Sponsorenangebote: {platz}', text: 'Für {platz} liegen neue Angebote vor. Unter Verein → Sponsoren können Sie wählen. Entscheiden Sie sich nicht, nehme ich in {tage} Spieltagen das ausgewogene Angebot.' },
  sponsorAuto: { von: 'Manager-Assistent', titel: 'Neuer Sponsor: {name}', text: 'Damit kein Geld verloren geht, habe ich für {platz} unterschrieben: {betrag} je Spieltag, {praemie} je Sieg, bis {bis}.' },
  bauFertig: { von: 'Platzwart', titel: '{name} ist fertig', text: 'Die Bauarbeiter sind abgezogen. {text}. Ich habe schon mal den Besen geschwungen.' },
  ausverkauft: { von: 'Kassenwart', titel: 'Ausverkauft!', text: 'Gegen {gegner} war jeder Platz belegt, {zahl} Leute wollten mehr. Ein Ausbau würde sich lohnen.' },
  lagerLeer: { von: 'Fanshop', titel: 'Fanartikel ausverkauft', text: 'Das Lager ist leer. Unter Verein → Fans & Shop können Sie nachbestellen oder das automatische Nachbestellen einschalten.' },
  kasseKnapp: { von: 'Kassenwart', titel: 'Die Kasse wird knapp', text: 'Nur noch {kasse} auf dem Konto. Wenn das so weitergeht, verkaufen wir bald die Rasenmäher.' },
  fensterAuf: { von: 'Sportdirektor', titel: 'Transferfenster {fenster} offen', text: 'Bis zum übernächsten Spieltag können wir Spieler holen und abgeben. Bei der Konkurrenz: {ticker}' },
  angebot: { von: 'Sportdirektor', titel: 'Angebot für {spieler}', text: '{verein} bietet {betrag} für {spieler} ({daten}). Unter Transfers → Angebote können Sie annehmen oder ablehnen.' },
  ausfall: { von: 'Co-Trainer', titel: 'Ausfälle für den {spieltag}. Spieltag', text: 'Nicht dabei: {namen}. Ich habe sie in der Aufstellung ersetzt. Schauen Sie gern noch einmal drüber.' },
  saisonende: { von: 'Vorstand', titel: 'Saison {saison} beendet: Platz {platz}', text: '{abschluss} Ziel war Platz {ziel}. Prämie vom Verband: {praemie}. Abgänge: {abgaenge}.{jugend}' },
  saisonstart: { von: 'Vorstand', titel: 'Auf in die Saison {saison}!', text: 'Neue Saison, neues Glück. Unser Ziel diesmal: mindestens Platz {ziel}. Die Spieler sind ein Jahr älter. Tipp: Vor dem ersten Spieltag lohnt sich ein Trainingslager (Bereich Training).' },
  vorbereitung: { von: 'Co-Trainer', titel: 'Wer hat nachgelassen?', text: 'Nach der Sommerpause merkt man das Alter: {aelter}. Unsere Jungen müssen jetzt im Training zulegen. Schwerpunkt und Intensität stellen Sie unter Training ein.' },
  aufstieg: { von: 'Vorstand', titel: 'Aufstieg in die {ligaKurz}!', text: 'Was für eine Saison! Ab sofort spielen wir in der {liga}. Die Gegner sind stärker, dafür gibt es mehr Zuschauer, bessere Sponsoren{fernsehen}.' },
  abstieg: { von: 'Vorstand', titel: 'Abstieg in die {ligaKurz}', text: 'Es hat nicht gereicht. Wir spielen nächste Saison in der {liga}. Kopf hoch, Trainer, aber der Vorstand erwartet eine Reaktion.' },
  pokal: { von: 'Co-Trainer', titel: 'Pokal: {heimKurz} {th}:{tg} {gastKurz}{nv}', text: '{runde} im Verbandspokal: {heim} gegen {gast} {th}:{tg}{elf}. {fazit}' },
  pokalSieg: { von: 'Vorstand', titel: 'Pokalsieger!', text: 'Der Verbandspokal gehört uns! {gegner} im Finale geschlagen. Prämie: {praemie}. Die Vitrine wird umgeräumt.' },
  erfolg: { von: 'Vereinschronist', titel: 'Erfolg: {name}', text: 'Neuer Eintrag in der Ruhmeshalle: {name} ({text}). Belohnung: {lohn}. Alle Erfolge und Rekorde finden Sie unter Tabelle → Erfolge und Rekorde.' },
  vorstandZiel: { von: 'Vorstand', titel: 'Saisonziel: Platz {ziel}', text: 'Abgemacht: {text}' },
  zielPraemie: { von: 'Vorstand', titel: 'Prämie für das Saisonziel', text: 'Sie haben das ehrgeizige Ziel geschafft. Wie versprochen gibt es {geld}.' },
  vorstandWunsch: { von: 'Vorstand', titel: 'Wunsch: {kurz}', text: '{text} Schaffen Sie das, gibt es {geld} und mehr Vertrauen. Den Stand sehen Sie unter Verein → Vorstand.' },
  wunschErfuellt: { von: 'Vorstand', titel: 'Wunsch erfüllt: {kurz}', text: 'Der Vorstand ist zufrieden: {text} Dafür gibt es {geld}.' },
  wunschVerfehlt: { von: 'Vorstand', titel: 'Nicht geschafft: {kurz}', text: 'Schade: {text} Das kostet etwas Vertrauen.' },
  antragJa: { von: 'Vorstand', titel: 'Antrag genehmigt', text: '{text}' },
  antragNein: { von: 'Vorstand', titel: 'Antrag abgelehnt', text: '{text}' },
  vorstandWarnung: { von: 'Vorstand', titel: 'Der Vorstand ist unruhig', text: 'Trainer, so geht es nicht weiter. Das Vertrauen ist auf {vertrauen} von 100 gefallen. Wir erwarten Ergebnisse, sonst müssen wir handeln.' },
  entlassen: { von: 'Vorstand', titel: 'Sie sind entlassen', text: '{grund} Wir trennen uns mit sofortiger Wirkung. Danke für alles. Es gibt aber schon Anfragen anderer Vereine für Sie.' },
  jobAngebot: { von: 'Spielerberater', titel: 'Anfrage von {verein}', text: '{verein} möchte Sie als Trainer. Die Angebote finden Sie unter Verein → Vorstand. Sie gelten bis zum ersten Spieltag.' },
  neuerVerein: { von: 'Vorstand', titel: 'Willkommen im neuen Verein!', text: 'Schön, dass Sie bei {verein} unterschrieben haben. Wir spielen in der {liga}. Ziel für diese Saison: mindestens Platz {ziel}. Die Kasse: {kasse}.' },
  jugendJahrgang: { von: 'Jugendtrainer', titel: 'Jugend: {anzahl} neue Talente', text: 'Aus der Jugend kommen neu dazu: {namen}. {weg}Unter Training → Jugend können Sie Talente in den Profikader holen.' }
};
// Halbzeitansprache: Wirkung auf die zweite Hälfte hängt vom Spielstand ab (führend, remis, hinten).
export const ANSPRACHE = {
  lobend: { name: 'Loben', wirkung: { vorne: 1.05, remis: 1.02, hinten: 0.97 }, gut: 'Die Mannschaft geht mit breiter Brust raus.', schlecht: 'Loben beim Rückstand? Einige schauen ungläubig.' },
  fordernd: { name: 'Fordern', wirkung: { vorne: 1.02, remis: 1.04, hinten: 1.04 }, gut: 'Klare Worte. Die Jungs nicken entschlossen.', schlecht: 'Die Ansage kommt an, aber ohne große Begeisterung.' },
  wuetend: { name: 'Wütend werden', wirkung: { vorne: 0.95, remis: 1.0, hinten: 1.08 }, gut: 'Die Kabinentür knallt. Jetzt brennen alle!', schlecht: 'Wutrede trotz Führung? Die Stimmung ist im Keller.' }
};
// Halbzeit-Spielplan: Entscheidungen für die zweite Hälfte (nur der eigene Verein). Alle Zahlen stehen auf den Knöpfen.
// kraefte: angriff/abwehr wirken auf die Mannschaftswerte, kond auf den Konditionsverlust, verletzung auf das Risiko,
//          frische auf die Frische nach dem Spiel (für alle, die in der 2. Hälfte gespielt haben).
// schwaechen: der Gegner hat eine verdeckte Schwäche; die passende Gegenmaßnahme gibt treffer, die falsche daneben (Angriff).
// fokus: Gewicht des Fokus-Spielers bei der Torschützenwahl, tor = Moral, wenn er trifft.
// joker: ein Bankspieler ist heute heiß; zur Halbzeit eingewechselt: angriff solange er spielt, gewicht als Torschütze.
// praemie: Moral für die 2. Hälfte, kostet bei Sieg anteil × Wochengehälter. schluss: ab Minute ab alles nach vorn.
export const HALBZEIT = {
  kraefte: [
    { id: 'sparen', name: 'Sparen', angriff: 0.92, abwehr: 0.96, kond: 0.6, verletzung: 0.7, frische: 6, info: 'Angriff −8 %, Abwehr −4 %, danach Frische +6, weniger Verletzungen' },
    { id: 'normal', name: 'Normal', angriff: 1, abwehr: 1, kond: 1, verletzung: 1, frische: 0, info: 'Keine Änderung' },
    { id: 'voll', name: 'Vollgas', angriff: 1.06, abwehr: 1.03, kond: 1.5, verletzung: 1.6, frische: -8, info: 'Angriff +6 %, Abwehr +3 %, Frische −8, mehr Verletzungen' }
  ],
  schwaechen: [
    { id: 'tempo', name: 'Tempo', mittel: 'Steilpässe' },
    { id: 'kondition', name: 'Kondition', mittel: 'Dauerdruck' },
    { id: 'kopfball', name: 'Kopfball', mittel: 'Flanken' }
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
