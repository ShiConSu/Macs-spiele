// Technische Zahlen zum Feintunen. Inhalte (Vereine, Namen, Texte, Geld) stehen in daten/inhalte.js.
export const BREITE = 1280;
export const HOEHE = 720;
export const SPEICHER_PRAEFIX = 'macs-fussball-manager-v2-platz'; // + 1, 2 oder 3
export const SPEICHERPLAETZE = 3;
export const ALTER_SCHLUESSEL = 'macs-fussball-manager-v1';      // Spielstand der ersten Version (wird nicht mehr gelesen)
export const TRANSFER = {
  fensterSpieltage: 2,      // so viele Spieltage bleibt ein Fenster offen (Sommer vor Spieltag 1–2, Winter vor 8–9)
  poolGroesse: 18, poolMax: 45, // vereinslose Spieler auf dem Markt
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
  pokalMuedigkeit: 1,       // Pokalspiel unter der Woche kostet so viel Frische wie ein Ligaspiel (je Einsatzminute)
  toreSchnitt: 1.22,        // erwartete Tore bei gleich starken Teams (1,3 vor der Taktik-Reaktion der Computer-Trainer; Schnitt je Spiel bleibt gleich)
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
  postMax: 40,              // so viele Nachrichten bleiben im Posteingang
  // Nachspielzeit je Halbzeit: Grundwert, mindestens, höchstens. schnitt = durchschnittliche Nachspielzeit
  // eines ganzen Spiels (per Simulation gemessen); damit werden die Werte „je Minute“ ausgeglichen.
  nachspielzeit: { basis: [1, 2], min: [1, 2], max: [5, 8], schnitt: 6.7 }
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
  verlaufMax: 14,
  heimspieleMax: 7                      // so viele Heimspiele merkt sich die Auslastung
};

// Meilenstein 5: Training, Jugend, Saisonwechsel.
export const TRAINING = {
  spieltage: 14,                         // Entwicklung eines Jahres verteilt sich auf so viele Trainingswochen
  schwerpunkte: {                        // Faktor je Wert; fehlt ein Wert, gilt "sonst"
    ausgewogen: { sonst: 1 },
    technik: { tec: 1.8, ueb: 1.5, sonst: 0.45 },
    kondition: { tmp: 1.8, kra: 1.8, sonst: 0.4 },
    torwart: { tor: 2, sonst: 0.5 },      // Feldspieler trainieren dabei ausgewogen
    erholung: { sonst: 0 }
  },
  intensitaeten: {                       // Fortschritt, Frische je Woche, Verletzungsrisiko je Spieler und Woche
    locker: { fortschritt: 0.6, frische: 4, risiko: 0 },
    normal: { fortschritt: 0.9, frische: 0, risiko: 0.004 },
    hart: { fortschritt: 1.3, frische: -6, risiko: 0.02 }
  },
  erholungFrische: 8,                    // Schwerpunkt Erholung: so viel Frische extra
  einsatzBonus: 1.15, bankFaktor: 0.8,    // wer mindestens 45 Minuten spielt, lernt mehr
  coFaktor: 0.1,                         // je Co-Trainer-Stufe über 1 mehr Fortschritt
  erfahrene: 0.15,                       // Jahresfortschritt für 28- bis 30-Jährige mit Training
  lagerKosten: 3000, lagerEinheiten: 2, lagerTeamgeist: 3, teamgeist: 1.04,
  // Jugend
  jahrgang: 3, jugendAbstand: 5.5, jugendMax: 10, jugendAusscheiden: 19,
  jugendFortschritt: 0.15,               // je Jugendtrainer-Stufe schneller
  einzel: { max: 3, fokus: 2.5, rest: 0.7, frische: 3 }, // Einzeltraining: gewählter Wert viel schneller, Rest etwas langsamer, kostet Frische
  mentorAb: 26, mentorMax: 3, mentorGleich: 1.5, mentorAnders: 1.25, // Pate aus dem Profikader (gleiche Position wirkt stärker)
  sichtungKosten: [2000, 4000, 8000], sichtungKandidaten: 3, sichtungBonus: 0.8, // Sichtungstag je Liga, Kandidaten etwas besser als der Jahrgang
  jugendSpielMin: 5, jugendSpiele: 8, jugendLuecke: 1, jugendGegner: 0.3, jugendBank: 0.75,     // A-Jugend spielt ab 5 Talenten (Lücken füllt die B-Jugend); so viele Ergebnisse bleiben gespeichert
  talentFehler: [2, 1.5, 1, 0],          // Schätzung des Talents je Jugendtrainer-Stufe (± Sterne)
  jugendGehalt: 0.8, jugendVertrag: 3,
  chronikMax: 30
};

// Spielerentwicklung über die Jahre (Punkte je Wert und Jahr). Gilt für Computer-Vereine direkt
// und für eigene Spieler als Obergrenze im Training. Abbau ab abbauAb Jahren.
// alterVersatz: Spieler beim Spielstart sind je nach Alter schwächer oder stärker als der Vereinsschnitt,
// damit der Kader von Anfang an wie ein eingespielter Jahrgangsmix aussieht (sonst steigt die Stärke über Jahre).
export const ENTWICKLUNG = {
  frueh: 0.36, fruehBis: 20,  // Teenager wachsen am schnellsten
  jung: 0.24, jungBis: 23, mittel: 0.12, mittelBis: 27,
  abbauAb: 30, abbauStart: 0.5, abbauJeJahr: 0.35,
  alterVersatz: [[20, -2], [23, -0.6], [26, 0.3], [30, 0.6], [99, 0.2]]   // [bis Alter, Versatz]
};

// Meilenstein 7: Medien und Ereignisse (Texte in daten/medien.js).
export const MEDIEN = {
  ereignisChance: 0.45,  // je Spieltag: Wahrscheinlichkeit für ein neues Ereignis (höchstens eins offen)
  presseChance: 0.2,     // Pressefrage vor gewöhnlichen Spielen
  presseAbstand: 2,      // mindestens so viele Spieltage zwischen zwei Pressefragen
  presseChanceBesonders: 0.6, // vor Spitzenspiel, Kellerduell, Serie, klarem Favoriten oder Außenseiter
  favorit: 1.5,          // so viel stärker (Schnitt der besten Elf) gilt als klarer Favorit
  zeitungMax: 30         // so viele Schlagzeilen bleiben im Archiv
};

// Meilenstein 6: Ligapyramide, Pokal, Karriere.
export const POKAL = {
  nachSpieltag: [2, 5, 8, 11, 13],      // nach diesen Spieltagen wird eine Pokalrunde gespielt
  runden: ['1. Runde', 'Achtelfinale', 'Viertelfinale', 'Halbfinale', 'Finale'],
  praemie: [1000, 2000, 4000, 7000, 12000], // für jede gewonnene Runde
  elfmeter: 0.75
};
export const KARRIERE = {
  vertrauenStart: 60, vertrauenNeu: 55, rufStart: 30,
  sieg: 2, niederlage: 2, hinterZiel: 1,  // je Spieltag (hinterZiel ab Spieltag 4, wenn 3+ Plätze hinter dem Ziel)
  minus: 1, tiefMinus: 4,                  // Kasse unter 0 bzw. unter der Warngrenze
  zielErreicht: 10, zielVerfehlt: 12, aufstieg: 20, meister: 10, abstieg: 30, pokalSieg: 10,
  warnung: 25,                             // Vorstand warnt unter diesem Vertrauen
  pleite: [-30000, -60000, -120000],       // Kasse darunter: sofortige Entlassung (je Liga)
  startKasse: [40000, 90000, 200000],      // Kasse eines neuen Vereins je Liga
  angeboteEntlassen: 3, rufFuerAngebot: 50
};
// Vorstand: Saisonziel verhandeln, Wünsche während der Saison, Anträge (je Saison einmal).
export const VORSTAND = {
  ziele: {
    vorsichtig: { name: 'Vorsichtig', ziel: 2, erreicht: 5, verfehlt: 12 },
    normal: { name: 'Wie erwartet', ziel: 0, erreicht: 10, verfehlt: 12 },
    ehrgeizig: { name: 'Ehrgeizig', ziel: -2, erreicht: 16, verfehlt: 16, zuschuss: [6000, 15000, 30000], praemie: [8000, 20000, 40000] }
  },
  wunschChance: 0.25,                      // je Spieltag, wenn gerade kein Wunsch offen ist
  wunschAb: 2, wunschBisVorEnde: 4,        // Wünsche nur zwischen Spieltag 2 und 4 Spieltage vor Saisonende
  wunschVertrauen: 5, wunschGeld: [1500, 4000, 8000], wunschStrafe: 3,
  kassePlus: [3000, 8000, 16000],          // Wunsch „Kasse“: so viel mehr in 4 Spieltagen
  jugendAlter: 21, jugendMinuten: 45,
  antragStadion: 0.5,                      // Anteil der laufenden Baukosten
  antragZuschuss: [8000, 20000, 40000],    // Zuschuss für Neuzugänge je Liga
  antragNein: 2,                           // Vertrauen, das ein abgelehnter Antrag kostet
  antragMin: 0.05, antragMax: 0.95, antragAb: 30, antragSpanne: 60 // Chance = (Vertrauen − 30) / 60
};
