// Inhalte für Tabellenführer. Texte und Zahlen hier ändern, ohne die Technik anzufassen.
// Stärke 1–99. eigen: true = dein Verein. Farben als Zahl (0xRRGGBB) für Wappen und Trikots.
export const VEREINE = [
  { id: 'gru', name: 'SV Grünwiese', kurz: 'GRÜ', staerke: 66, farbe1: 0x2f9e5b, farbe2: 0xffffff, eigen: true },
  { id: 'mue', name: 'FC Mühlbach', kurz: 'MÜH', staerke: 64, farbe1: 0x2b5fb3, farbe2: 0xffffff },
  { id: 'eic', name: 'TuS Eichenhain', kurz: 'EIC', staerke: 69, farbe1: 0x7a4a24, farbe2: 0xf2d16b },
  { id: 'kie', name: 'Rot-Weiß Kieselstadt', kurz: 'KIE', staerke: 71, farbe1: 0xc8312f, farbe2: 0xffffff },
  { id: 'ber', name: 'SC Bergfeld', kurz: 'BER', staerke: 57, farbe1: 0x5b5b5b, farbe2: 0xf28c28 },
  { id: 'see', name: 'VfL Seeufer', kurz: 'SEE', staerke: 62, farbe1: 0x27a4c4, farbe2: 0x123a5c },
  { id: 'haf', name: 'Blau-Gelb Hafenau', kurz: 'HAF', staerke: 77, farbe1: 0x1f3f99, farbe2: 0xf5d020 },
  { id: 'lin', name: 'Eintracht Lindenau', kurz: 'LIN', staerke: 55, farbe1: 0x6b2c91, farbe2: 0xffffff }
];

// Dein Kader. pos: TW Tor, AB Abwehr, MF Mittelfeld, ST Sturm.
export const KADER = [
  { name: 'Paul Brettschneider', pos: 'TW', staerke: 71 },
  { name: 'Ole Fangmann', pos: 'TW', staerke: 61 },
  { name: 'Lukas Mauerer', pos: 'AB', staerke: 69 },
  { name: 'Finn Grätsch', pos: 'AB', staerke: 66 },
  { name: 'Emil Querfeld', pos: 'AB', staerke: 64 },
  { name: 'Jan Stopperich', pos: 'AB', staerke: 60 },
  { name: 'Moritz Passlack', pos: 'MF', staerke: 73 },
  { name: 'Leon Achter', pos: 'MF', staerke: 68 },
  { name: 'Tim Laufer', pos: 'MF', staerke: 65 },
  { name: 'Noah Flanke', pos: 'MF', staerke: 63 },
  { name: 'Ben Zehner', pos: 'MF', staerke: 59 },
  { name: 'Max Weber', pos: 'ST', staerke: 72 },
  { name: 'Felix Knipser', pos: 'ST', staerke: 67 },
  { name: 'Theo Volley', pos: 'ST', staerke: 58 }
];

export const POSITIONEN = {
  TW: { name: 'Tor', farbe: 0xf2c230 },
  AB: { name: 'Abwehr', farbe: 0x3d7be0 },
  MF: { name: 'Mittelfeld', farbe: 0x3fae5a },
  ST: { name: 'Sturm', farbe: 0xe0483d }
};

export const TAKTIKEN = [
  { id: 'def', name: 'Defensiv', angriff: 0.88, abwehr: 1.12 },
  { id: 'aus', name: 'Ausgewogen', angriff: 1.0, abwehr: 1.0 },
  { id: 'off', name: 'Offensiv', angriff: 1.15, abwehr: 0.9 }
];

// Tickertexte mit Platzhaltern {spieler}, {verein}, {gegner}.
export const TICKER = {
  anpfiff: ['Anpfiff! {verein} gegen {gegner}, die Kreide ist frisch.', 'Los geht’s! Der Schiri pfeift, die Bratwurst brutzelt.'],
  tor: ['TOR! {spieler} trifft für {verein}!', 'TOR! {spieler} schiebt eiskalt ein!', 'TOR! Abstauber von {spieler}, egal, zählt!', 'TOR! {spieler} zirkelt den Ball ins Eck!'],
  chance: ['{spieler} zieht ab – knapp vorbei.', 'Kopfball {spieler} – knapp drüber. Die Bratwurstbude hält den Atem an.', '{spieler} trifft nur den Pfosten!', 'Schuss von {spieler}, aber der Keeper ist da.'],
  parade: ['Glanzparade! {spieler} lenkt den Ball über die Latte.', '{spieler} fliegt und hält!'],
  foul: ['Foul an {spieler}. Freistoß für {verein}.', 'Der Schiri pfeift – {spieler} hat zu spät gegrätscht.'],
  ruhe: ['Viel Mittelfeld, wenig Strafraum.', 'Ein Hund läuft aufs Feld und wird freundlich verabschiedet.', '{verein} lässt den Ball laufen.', 'Einwurf, Einwurf, Einwurf.'],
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
