// Technische Zahlen zum Feintunen. Inhalte (Vereine, Namen, Texte, Geld) stehen in daten/inhalte.js.
export const BREITE = 1280;
export const HOEHE = 720;
export const SPEICHER_PRAEFIX = 'macs-fussball-manager-v2-platz'; // + 1, 2 oder 3
export const SPEICHERPLAETZE = 3;
export const ALTER_SCHLUESSEL = 'macs-fussball-manager-v1';      // Spielstand der ersten Version (wird nicht mehr gelesen)
export const WERTE = {
  sekundenProMinute: 0.5,   // 90 Spielminuten dauern so 45 Sekunden
  vorspulFaktor: 8,         // Antippen im Spiel spult so viel schneller
  frischeVerlust: 12,       // pro Einsatz
  frischeErholung: 30,      // pro Spieltag ohne Einsatz
  frischeMin: 40,
  toreSchnitt: 1.3,         // erwartete Tore bei gleich starken Teams
  chanceZuTor: 0.34,        // Anteil der Großchancen, die drin sind
  heimvorteil: 1.08,
  falschePosition: 0.75,    // Feldspieler auf fremder Feldposition
  torwartTausch: 0.3,       // Feldspieler im Tor oder Torwart im Feld
  maxWechsel: 5,            // Wechsel je Spiel (KI-Vereine nutzen höchstens 3)
  foulJeMinute: 0.07,       // Wahrscheinlichkeit für ein Foul pro Minute (beide Teams zusammen)
  gelbAnteil: 0.3,          // Anteil der Fouls mit Gelb
  rotAnteil: 0.012,         // Anteil der Fouls mit glatt Rot
  verletzungJeMinute: 0.0012, // je Team
  konditionJeMinute: 0.2,   // Frische-Verlust während des Spiels
  gelbSperre: 5,            // so viele Gelbe Karten = 1 Spiel Sperre
  postMax: 40               // so viele Nachrichten bleiben im Posteingang
};
