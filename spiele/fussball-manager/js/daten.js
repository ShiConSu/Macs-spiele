// Technische Zahlen zum Feintunen. Inhalte (Vereine, Kader, Texte) stehen in daten/inhalte.js.
export const BREITE = 1280;
export const HOEHE = 720;
export const SPEICHER_SCHLUESSEL = 'macs-fussball-manager-v1';
export const WERTE = {
  sekundenProMinute: 0.5,   // 90 Spielminuten dauern so 45 Sekunden
  vorspulFaktor: 8,         // Antippen im Spiel spult so viel schneller
  frischeVerlust: 12,       // pro Einsatz
  frischeErholung: 30,      // pro Spieltag auf der Bank
  frischeMin: 40,
  toreSchnitt: 1.3,        // erwartete Tore bei gleich starken Teams
  chanceZuTor: 0.34         // Anteil der Großchancen, die drin sind
};
