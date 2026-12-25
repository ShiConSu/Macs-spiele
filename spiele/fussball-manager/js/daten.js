// Technische Zahlen zum Feintunen. Inhalte (Vereine, Namen, Texte, Geld) stehen in daten/inhalte.js.
export const BREITE = 1280;
export const HOEHE = 720;
export const SPEICHER_PRAEFIX = 'macs-fussball-manager-v2-platz'; // + 1, 2 oder 3
export const SPEICHERPLAETZE = 3;
export const EHREN_SCHLUESSEL = 'macs-fussball-manager-v2-ehrentafel'; // vollendete Karrieren, übersteht das Löschen von Spielständen
export const FREI_SCHLUESSEL = 'macs-fussball-manager-v2-frei';   // höchste Liga, in der eine neue Karriere beginnen darf
export const ALTER_SCHLUESSEL = 'macs-fussball-manager-v1';      // Spielstand der ersten Version (wird nicht mehr gelesen)
export const TRANSFER = {
  fensterSpieltage: 3,      // so viele Spieltage bleibt ein Fenster offen (Sommer ab Saisonstart, Winter ab der Rückrunde; bei 14 Spieltagen nur 2)
  poolGroesse: 18, poolMax: 45, // vereinslose Spieler auf dem Markt
  kaderMin: 16, kaderMax: 25,
  warnungVorEnde: 5, warnungAb: 0.1, // Brief vor automatischen Verlängerungen: so viele Spieltage vor Saisonende, ab diesem Anteil an allen Gehältern
  scoutFehler: 1.5,         // Schätzung fremder Spieler: ± so viele Stärkepunkte
  stammFaktor: 1.6, ergaenzungFaktor: 1.15, listenFaktor: 0.9, // Ablöse = Marktwert × Faktor
  wechselAufschlag: 1.15, verlaengerungAufschlag: 1.05,          // Gehaltswunsch = Gehalt nach Stärke × Aufschlag
  gegenangebotAb: 0.8,      // ab so viel vom Wunsch gibt es ein Gegenangebot statt einer Absage
  maxVersuche: 3,           // gescheiterte Angebote je Spieler und Fenster
  rolleMax: 3,              // so viele Bessere auf seiner Position: „keine Rolle“
  angebotChance: 0.75, ungefragtChance: 0.12, kiKaufChance: 0.3, kiVerlaengert: 0.7, karriereEnde: 34, karriereEndeSpaet: 36, karriereEndeFrei: 33, jugendAbstand: 4
};
export const WERTE = {
  sekundenProMinute: 0.5,   // 90 Spielminuten dauern so 45 Sekunden
  vorspulFaktor: 8,         // Antippen im Spiel spult so viel schneller
  frischeVerlust: 12,       // je 90 Einsatzminuten, mal Belastbarkeit (0,7 bei Tempo/Kraft 20 bis 1,3 bei 1)
  erholung: 0.35,           // je Spieltag holt jeder diesen Anteil der fehlenden Frische zurück (Co-Trainer: +0,03 je Stufe über 1)
  bankErholung: 10,         // ohne Einsatz zusätzlich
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
  postMax: 60,              // so viele Nachrichten bleiben im Posteingang
  // Nachspielzeit je Halbzeit: Grundwert, mindestens, höchstens. schnitt = durchschnittliche Nachspielzeit
  // eines ganzen Spiels (per Simulation gemessen); damit werden die Werte „je Minute“ ausgeglichen.
  nachspielzeit: { basis: [1, 2], min: [1, 2], max: [5, 8], schnitt: 6.7 }
};

// Meilenstein 4: Geld, Marketing, Stadion. Alle Beträge in Euro, „je Spieltag“ = je Woche.
export const VEREIN = {
  basisSteh: 150, basisSitz: 20,        // so viele Plätze hat jedes Stadion mindestens
  reserve: [1.5, 1.15],                 // Stadion zu Beginn: Zuschauerschnitt mal Reserve (Amateurligen, Profiligen ab der 3. Liga)
  nachfrage: 1.02,                      // Interesse an Steh- und Sitzplätzen zusammen (übliche Preise je Liga: LIGEN)
  anhangAufstieg: 0.65, anhangSaison: 0.35, // Zuschauerstamm wächst nach Aufstieg und jede Saison Richtung Ligaschnitt (Probespiel: stil/zahlen.md)
  platzGrenze: 80000,                   // größer wird kein Stadion
  elastizitaet: 1.5, shirtElastizitaet: 1.8,
  lagerKosten: 0.008, nachbestellenUnter: 0.2, // je Stück und Woche Anteil des Einkaufspreises; Anteil einer Bestellung
  shirtQuote: 0.06, auswaertsShop: 0.3, // Anteil der Zuschauer, die ein Fanartikel kaufen; auswärts nur Online-Verkauf
  fansStart: 55, fansSieg: 3, fansNiederlage: 3, fansPreisZuHoch: 1.25, fansPreisNiedrig: 0.8,
  unterhalt: 0.0008,                    // je Spieltag Anteil der Ausbaukosten
  imbiss: 0.2,                          // mit Vereinsheim: je Zuschauer dieser Anteil des Stehplatzpreises
  ortMax: [5000, 25000], umzugAb: [4000, 21000], umzugLiga: 4, umzugFaktor: [1, 10], umzugFans: 10, // Dorfplatz, Stadion: mehr Plätze passen nicht hin; ab so vielen darf man umziehen, ins Stadion auch schon ab dieser Liga (Regionalliga); Planungskosten (zweiter Umzug: Gebäude modern, Parkplatz dabei); Freude der Fans
  stufenKosten: { heim: [1, 2, 3], shop: [1, 5, 7.5], internat: [1, 2, 3], parkplatz: [1, 1.5] }, // Kosten je Stufe als Vielfaches der ersten
  imbissStufe: [0, 1, 1.5, 2.5], heimFans: [0, 0.3, 0.5, 0.7], shop: [1, 1.5, 2, 3], internat: [0, 0.5, 0.8, 1.1], parkplatz: [1, 1.05, 1.12], // Wirkung je Stufe; Parkplatz: Faktor auf die Zuschauer
  zins: 0.015,                          // Dispozins je Spieltag auf ein Minus
  flutlichtSponsor: 1.12,
  // Werbeplätze ab Ligastufe, je mit Anteil am Trikotsponsor (LIGEN.sponsor). Mehr Plätze teilen sich fast dieselbe Summe (1,6);
  // nur der Stadionname kommt obendrauf und kostet dafür Fans.
  sponsorPlaetze: [
    { ab: 0, haupt: 1, bande1: 0.3, bande2: 0.3 },
    { ab: 3, haupt: 0.9, bande1: 0.25, bande2: 0.25, aermel: 0.2 },
    { ab: 5, haupt: 0.85, bande1: 0.23, bande2: 0.23, aermel: 0.17, bus: 0.12 },
    { ab: 6, haupt: 0.78, bande1: 0.21, bande2: 0.21, aermel: 0.16, bus: 0.12, name: 0.28 }
  ],
  stadionnameFans: 4,                   // Fans, die der Verkauf des Stadionnamens kostet
  sponsorArten: { sicher: { fest: 1, praemie: 0.1, laufzeit: 3 }, ausgewogen: { fest: 0.9, praemie: 0.4, laufzeit: 2 }, erfolg: { fest: 0.65, praemie: 0.85, laufzeit: 1 } }, // lohnt sich bis etwa 33 %, bis 55 % und ab 55 % Siegen
  sponsorAutoNach: 2,                   // so viele Spieltage ohne Sponsor, dann unterschreibt der Assistent
  sponsorPoker: { // einmal je Werbeplatz nachfordern: mehr Geld, Grundchance, so viel ungeduldiger startet die Firma; weg = bei Nein ist das Angebot verloren
    forderungen: [{ id: 'wenig', mehr: 0.1, chance: 0.7, laune: 8, weg: false }, { id: 'mittel', mehr: 0.2, chance: 0.45, laune: 14, weg: true }, { id: 'viel', mehr: 0.35, chance: 0.25, laune: 22, weg: true }],
    fans: 0.004, platz: 0.2, treu: 0.1, zwielicht: -0.15 }, // Einfluss auf die Chance: je Fanpunkt über 55, Tabellenplatz (Spitze bis Keller), Treuebonus, zwielichtige Firma
  sponsorQuote: 0.38, sponsorQuoteSpiele: 6, // übliche Siegquote, zählt für die Schätzung wie so viele Spiele
  zwielicht: { chance: 0.25, mehr: 1.25, fans: { haupt: 4, bande: 2 }, fansJeSpiel: { haupt: 0.3, bande: 0.15 } }, // Chance je Werbeplatz, Aufschlag, Fans bei Unterschrift und je Spieltag
  sponsorLaune: { start: 60, sieg: 2, niederlage: 1.5, wunsch: 2.5, verfehlt: 2.5, zurMitte: 0.04, // Punkte je Spieltag (0 bis 100), langsam zurück zu 50
    kuerztUnter: 30, zahltWiederAb: 50, kuerzung: 0.2, gehtUnter: 10, verlaengertAb: 50, begeistertAb: 80, treue: 1.05, treueBegeistert: 1.15 },
  aktionAbstand: 3,                     // Spieltage zwischen zwei gleichen Aktionen
  personalGehalt: [0, 25, 55, 105],     // je Spieltag nach Können 1–3, mal LIGEN.stab (Wirkung: daten/stab.js)
  heizung: 0.02, jugend: 0.3,
  scoutKosten: [60, 45, 30, 15], scoutFehler: [1.5, 1.2, 0.9, 0.6],
  verlaufMax: 14,
  heimspieleMax: 7                      // so viele Heimspiele merkt sich die Auslastung
};

// Meilenstein 5: Training, Jugend, Saisonwechsel.
export const TRAINING = {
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
  erfahrene: 0.15,                       // Jahresfortschritt für 28- bis 30-Jährige mit Training
  lagerKosten: 600, lagerEinheiten: 2, lagerTeamgeist: 3, teamgeist: 1.04,
  // Jugend
  jahrgang: 3, jugendAbstand: 5.5, jugendMax: 10, jugendAusscheiden: 19,
  talentMittel: 2.1, talentTrainer: 0.15, talentInternat: 0.1, talentStreuung: 1, // Talent eines Neuen: Mittel, Plus je Jugendtrainer-Stufe und je Internatspunkt, Streuung
  jahrgangStreuung: 0.45,                // gute und schlechte Jahrgänge: verschiebt Talent und Stärke aller Neuen eines Jahres
  ausnahme: { grund: 0.02, trainer: 0.015, internat: 0.015, staerke: 1.8 }, // Ausnahmetalent: Chance je Neuem (Ausbau erhöht sie), Vorsprung an Stärke
  briefeJeSaison: 6,                     // Briefe über Talente
  abloesePlus: 4,                        // Großklubs zahlen für das, was aus dem Talent werden kann: so viele Stärkepunkte mehr
  einzel: { max: 3, fokus: 2.5, rest: 0.7, frische: 3 }, // Einzeltraining: gewählter Wert viel schneller, Rest etwas langsamer, kostet Frische
  mentorAb: 26, mentorMax: 3, mentorGleich: 1.5, mentorAnders: 1.25, // Pate aus dem Profikader (gleiche Position wirkt stärker)
  sichtungKosten: 500, sichtungKandidaten: 3, sichtungBonus: 0.8, // Sichtungstag (Kreisliga), Kandidaten etwas besser als der Jahrgang
  sichtungAusgang: { held: 0.8, glimpflich: 0, abgebrannt: -0.8 }, sichtungWenig: 2, // Ausgang des Mini-Games: Stärke der Kandidaten; wer nichts sieht, hat nur zwei zur Wahl
  jugendSpielMin: 3, jugendSpiele: 8, jugendLuecke: 1, jugendGegner: 0.3, jugendBank: 0.75,     // A-Jugend spielt ab 3 Talenten (Lücken füllt die B-Jugend); so viele Ergebnisse bleiben gespeichert
  talentFehler: [2, 1.5, 1, 0],          // Schätzung des Talents je Jugendtrainer-Stufe (± Sterne)
  jugendGehalt: 0.8, jugendVertrag: 3,
  chronikMax: 60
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
  ereignisChance: 0.32,  // je Spieltag: Wahrscheinlichkeit für ein neues Ereignis (höchstens eins offen)
  presseJeSaison: 2,     // Pressekonferenzen je Saison (Mini-Game), eine je Hälfte, möglichst vor Spitzenspiel, Kellerduell, Serie, klarem Favoriten oder Außenseiter
  favorit: 1.5,          // so viel stärker (Schnitt der besten Elf) gilt als klarer Favorit
  geld: 0.3,             // Beträge der Ereignisse (daten/medien.js) mal diesem Wert gelten in der Kreisliga
  geschichteOefter: 3,   // so viel öfter kommen Briefe, deren Antwort ein Nachspiel haben kann
  geschichtePause: 4,    // so viele Saisons, bis sich dieselbe Fortsetzung wiederholen darf
  geschichteWarten: 6,   // so viele Spieltage wartet eine fällige Fortsetzung auf Platz in der Post, danach entfällt sie
  geschichtenMax: 6,     // so viele Fortsetzungen können gleichzeitig unterwegs sein
  zeitungMax: 80         // so viele Schlagzeilen bleiben im Archiv
};

// Meilenstein 6: Ligapyramide, Pokal, Karriere.
export const POKAL = {
  nachSpieltag: { 14: [2, 5, 8, 11, 13], 30: [4, 10, 17, 22, 28], 34: [5, 12, 19, 25, 32] }, // Pokaltermine je Saisonlänge
  runden: ['1. Runde', 'Achtelfinale', 'Viertelfinale', 'Halbfinale', 'Finale'], teilnehmer: 32,
  praemie: [250, 500, 1000, 1800, 3200], // Kreisliga, für jede gewonnene Runde (höhere Ligen: LIGEN.pokal)
  elfmeter: 0.75
};
export const KARRIERE = {
  vertrauenStart: 60, vertrauenNeu: 55, rufStart: 30,
  sieg: 2, niederlage: 2, hinterZiel: 1,  // je Spieltag (hinterZiel ab Spieltag 4, wenn 3+ Plätze hinter dem Ziel)
  langeSaison: { sieg: 1, niederlage: 1 }, // bei mehr als 14 Spieltagen; hinterZiel zählt dann nur jeden zweiten Spieltag
  minus: 1, tiefMinus: 4,                  // Kasse unter 0 bzw. unter der Warngrenze
  zielErreicht: 10, zielVerfehlt: 12, aufstieg: 20, meister: 10, abstieg: 30, pokalSieg: 10,
  warnung: 25,                             // Vorstand warnt unter diesem Vertrauen
  pleite: 7000,                            // so tief darf die Kasse in der Kreisliga ins Minus (höhere Ligen: LIGEN.geld)
  angeboteEntlassen: 3, rufFuerAngebot: 50
};
// Prestige des Vereins (kern/prestige.js): 0 bis 100, je Liga ein üblicher Wert. Alle Wirkungen hängen vom Abstand dazu ab.
export const PRESTIGE = {
  grund: 10, jeLiga: 10,                   // übliches Prestige: Kreisliga 10 bis 1. Liga 80
  abstand: [-10, 20],                      // so weit unter und über dem Üblichen kann ein Verein liegen
  groesse: 5, groesseMax: 5,               // Start: doppelt so viele Zuschauer wie üblich = +5, höchstens ±5
  tempo: 0.5,                              // je Saisonwechsel die Hälfte des Wegs zum Zielwert
  vorschauAb: 5,                           // ab diesem Spieltag zählt der jetzige Tabellenplatz in der Vorschau
  erfolg: { gewichte: [0.5, 0.3, 0.2], platz: 6, meister: 5, pokal: 4, aufstieg: 3, abstieg: -4, min: -6, max: 10 }, // letzte drei Saisons, neueste zuerst
  gebaeude: { punkte: { umzug: 2, dach: 0.5, flutlicht: 1, heizung: 0.5, heim: 0.5, shop: 0.5, internat: 0.75, parkplatz: 0.5 }, max: 6 }, // je Stufe über dem in der Liga Üblichen
  herz: { fansMitte: 55, fans: 3, eigen: { eigen: 0.2, liebling: 0.7, ikone: 1.5 }, eigenMax: 2, zwielicht: 1, min: -4, max: 4 },
  transferGrenze: 3, transferJePunkt: 20,  // Spieler sagen zu, wenn sie höchstens 3 Punkte stärker sind als dein Schnitt; je 20 Prestige ein Punkt mehr
  gehaltJePunkt: 0.0025, sponsorJePunkt: 0.005, // höchstens 5 % weniger Gehaltswunsch, 10 % mehr Sponsorengeld
  erwartungAb: 10                          // so weit über dem Üblichen erwartet der Vorstand einen Platz mehr
};
export const PRESTIGE_STUFEN = [{ ab: 0, name: 'Dorfverein' }, { ab: 15, name: 'Ortsgröße' }, { ab: 30, name: 'Stolz der Region' }, { ab: 45, name: 'Bekannter Name' }, { ab: 60, name: 'Traditionsklub' }, { ab: 75, name: 'Spitzenklub' }, { ab: 90, name: 'Legende' }];
// Vorstand: Saisonziel verhandeln, Wünsche während der Saison, Anträge (je Saison einmal).
export const VORSTAND = {
  ziele: {
    vorsichtig: { name: 'Vorsichtig', ziel: 2, erreicht: 5, verfehlt: 12 },
    normal: { name: 'Wie erwartet', ziel: 0, erreicht: 10, verfehlt: 12 },
    ehrgeizig: { name: 'Ehrgeizig', ziel: -2, erreicht: 16, verfehlt: 16, zuschuss: 1200, praemie: 2000 }
  },
  wunschChance: 0.25,                      // je Spieltag, wenn gerade kein Wunsch offen ist
  wunschAb: 2, wunschBisVorEnde: 4,        // Wünsche nur zwischen Spieltag 2 und 4 Spieltage vor Saisonende
  wunschVertrauen: 5, wunschGeld: 400, wunschStrafe: 3,          // Beträge für die Kreisliga (höhere Ligen: LIGEN.geld)
  kassePlus: 800,          // Wunsch „Kasse“: so viel mehr in 4 Spieltagen
  jugendAlter: 21, jugendMinuten: 45,
  antragStadion: 0.5,                      // Anteil der laufenden Baukosten
  antragZuschuss: 1800,                    // Zuschuss für Neuzugänge
  antragNein: 2,                           // Vertrauen, das ein abgelehnter Antrag kostet
  antragMin: 0.05, antragMax: 0.95, antragAb: 30, antragSpanne: 60 // Chance = (Vertrauen − 30) / 60
};
// Saisonprämie des Verbands für den Meister der Kreisliga; je Platz weniger, untere Tabellenhälfte geht leer aus.
export const PRAEMIE = 2500;
