// Technische Zahlen zum Feintunen. Inhalte (Vereine, Namen, Texte, Geld) stehen in daten/inhalte.js.
export const BREITE = 1280;
export const HOEHE = 720;
export const SPEICHER_PRAEFIX = 'macs-fussball-manager-v2-platz'; // + 1, 2 oder 3
export const SPEICHERPLAETZE = 3;
export const ALTER_SCHLUESSEL = 'macs-fussball-manager-v1';      // Spielstand der ersten Version (wird nicht mehr gelesen)
export const TRANSFER = {
  fensterSpieltage: 2,      // so viele Spieltage bleibt ein Fenster offen (Sommer vor Spieltag 1–2, Winter vor 8–9)
  poolGroesse: 14, poolMax: 30, // vereinslose Spieler auf dem Markt
  kaderMin: 16, kaderMax: 25,
  scoutFehler: 1.5,         // Schätzung fremder Spieler: ± so viele Stärkepunkte
  scoutKosten: 300,
  stammFaktor: 1.6, ergaenzungFaktor: 1.15, listenFaktor: 0.9, // Ablöse = Marktwert × Faktor
  wechselAufschlag: 1.15, verlaengerungAufschlag: 1.05,          // Gehaltswunsch = Gehalt nach Stärke × Aufschlag
  gegenangebotAb: 0.8,      // ab so viel vom Wunsch gibt es ein Gegenangebot statt einer Absage
  maxVersuche: 3,           // gescheiterte Angebote je Spieler und Fenster
  zuGutAbstand: 3.5,        // so viel stärker als dein Schnitt: „Verein zu klein“
  rolleMax: 3,              // so viele Bessere auf seiner Position: „keine Rolle“
  angebotChance: 0.75, ungefragtChance: 0.12, kiKaufChance: 0.3, kiVerlaengert: 0.7, karriereEnde: 34, karriereEndeSpaet: 36, karriereEndeFrei: 33, jugendAbstand: 4
};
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

// Meilenstein 4: Geld, Marketing, Stadion. Alle Beträge in Euro, „je Spieltag“ = je Woche.
export const VEREIN = {
  basisSteh: 400, basisSitz: 80,       // Plätze im Stadion zu Beginn
  stehAnteil: 0.86, sitzAnteil: 0.4,    // Anteil der Nachfrage je Bereich
  refSteh: 8, refSitz: 12, refShirt: 15, // „faire“ Preise: darüber sinkt die Nachfrage, darunter steigt sie
  elastizitaet: 1.5, shirtElastizitaet: 1.8,
  preisGrenzen: { steh: [3, 30], sitz: [5, 50], shirt: [5, 60] },
  shirtEinkauf: 6, bestellMenge: 100, lagerMax: 2000, lagerKosten: 0.05, nachbestellenUnter: 20,
  shirtQuote: 0.06, auswaertsShop: 0.3, // Anteil der Zuschauer, die ein Fanartikel kaufen; auswärts nur Online-Verkauf
  fansStart: 55, fansSieg: 3, fansNiederlage: 3, fansPreisZuHoch: 1.25, fansPreisNiedrig: 0.8,
  stadionBetrieb: 250, unterhalt: 0.0015, // je Heimspiel fest, je Spieltag Anteil der Ausbaukosten
  imbissJeZuschauer: 1,                 // mit Vereinsheim
  zins: 0.015,                          // Dispozins je Spieltag auf ein Minus
  sponsorHaupt: 900, sponsorBande: 260, praemieHaupt: 150, praemieBande: 40, flutlichtSponsor: 1.15,
  sponsorAutoNach: 2,                   // so viele Spieltage ohne Sponsor, dann unterschreibt der Assistent
  aktionAbstand: 3,                     // Spieltage zwischen zwei gleichen Aktionen
  personalGehalt: [0, 90, 200, 380],    // je Spieltag, Stufe 0–3
  coErholung: 5, physio: 0.25, twTrainer: 0.03, heizung: 0.02, jugend: 0.6,
  scoutKosten: [300, 220, 150, 80], scoutFehler: [1.5, 1.2, 0.9, 0.6],
  verlaufMax: 14
};
