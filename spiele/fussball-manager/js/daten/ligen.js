// Ligapyramide mit den Beträgen je Liga. Alle Beträge in Euro, „je Woche“ = je Spieltag. Recherche: stil/zahlen.md.
// staerke: übliches Niveau der Liga, Maßstab für Löhne und Aufsteiger (die Vereine der 1. Liga liegen im Schnitt 0,8 darüber) · zuschauer: Schnitt je Spiel · steh/sitz/shirt: übliche Preise · stehAnteil: Anteil der Stehplätze
// sponsor: Trikotsponsor je Woche (Anteile der anderen Werbeplätze: VEREIN.sponsorPlaetze) · tv: Fernsehgeld je Woche · betrieb: Spielbetrieb und Verwaltung je Woche
// geld: Faktor für Beträge, die mit dem Vereinsumsatz wachsen (Kreisliga = 1) · preis: Faktor für Dienstleistungen (Scout-Berichte, Aktionen)
// stab: Faktor für Gehälter im Trainerstab. Ein kompletter Stab aus Könnern kostet in der Kreisliga rund 36 %, in der 1. Liga rund 14 % der Einnahmen (ab der 3. Liga samt Assistenten)
// bau: Faktor für Baukosten · platzSteh/platzSitz: Baukosten je neuem Platz · pokal: Faktor der Pokalprämien
export const LIGEN = [
  { name: 'Kreisliga Grünland', kurz: 'Kreisliga', staerke: 8.8, zuschauer: 90, steh: 5, sitz: 7, shirt: 12, stehAnteil: 0.9, sponsor: 300, tv: 0, betrieb: 60, geld: 1, preis: 1, stab: 0.57, bau: 0.5, platzSteh: 50, platzSitz: 120, pokal: 1, startKasse: 7000 },
  { name: 'Bezirksliga Mittelland', kurz: 'Bezirksliga', staerke: 10.2, zuschauer: 130, steh: 5, sitz: 8, shirt: 12, stehAnteil: 0.88, sponsor: 460, tv: 0, betrieb: 110, geld: 1.5, preis: 1.4, stab: 0.8, bau: 0.7, platzSteh: 55, platzSitz: 130, pokal: 1.4, startKasse: 11000 },
  { name: 'Landesliga Nord', kurz: 'Landesliga', staerke: 11.5, zuschauer: 220, steh: 6, sitz: 10, shirt: 15, stehAnteil: 0.82, sponsor: 850, tv: 0, betrieb: 260, geld: 2.7, preis: 2.2, stab: 1.3, bau: 1.1, platzSteh: 65, platzSitz: 150, pokal: 2.4, startKasse: 20000 },
  { name: 'Oberliga Nordwest', kurz: 'Oberliga', staerke: 12.7, zuschauer: 450, steh: 8, sitz: 13, shirt: 20, stehAnteil: 0.7, sponsor: 1900, tv: 0, betrieb: 1000, geld: 6.5, preis: 4, stab: 3.5, bau: 2, platzSteh: 90, platzSitz: 220, pokal: 5, startKasse: 50000 },
  { name: 'Regionalliga West', kurz: 'Regionalliga', staerke: 13.9, zuschauer: 1800, steh: 10, sitz: 18, shirt: 30, stehAnteil: 0.6, sponsor: 7500, tv: 0, betrieb: 6500, geld: 28, preis: 12, stab: 11, bau: 6, platzSteh: 150, platzSitz: 400, pokal: 20, startKasse: 220000 },
  { name: '3. Liga', kurz: '3. Liga', staerke: 15, zuschauer: 9500, steh: 13, sitz: 25, shirt: 45, stehAnteil: 0.45, sponsor: 62000, tv: 28000, betrieb: 70000, geld: 250, preis: 50, stab: 85, bau: 30, platzSteh: 500, platzSitz: 1300, pokal: 100, startKasse: 1600000 },
  { name: '2. Liga', kurz: '2. Liga', staerke: 16.1, zuschauer: 29000, steh: 15, sitz: 32, shirt: 60, stehAnteil: 0.35, sponsor: 200000, tv: 308000, betrieb: 430000, geld: 1300, preis: 150, stab: 320, bau: 80, platzSteh: 900, platzSitz: 2400, pokal: 400, startKasse: 8000000 },
  { name: '1. Liga', kurz: '1. Liga', staerke: 17.2, zuschauer: 40000, steh: 17, sitz: 45, shirt: 80, stehAnteil: 0.3, sponsor: 900000, tv: 1600000, betrieb: 2100000, geld: 4800, preis: 400, stab: 1000, bau: 250, platzSteh: 1300, platzSitz: 3500, pokal: 1000, startKasse: 32000000 }
];

// Wochenlohn und Marktwert nach Spielerstärke. Dazwischen wird gleichmäßig (logarithmisch) aufgefüllt.
export const NIVEAU = {
  gehalt: [[3, 5], [7, 10], [8.8, 15], [10.2, 25], [11.5, 55], [12.7, 160], [13.9, 900], [15, 5500], [16.1, 23000], [17.2, 100000], [18.6, 280000], [20, 550000]],
  marktwert: [[3, 50], [7, 250], [8.8, 500], [10.2, 800], [11.5, 1800], [12.7, 6000], [13.9, 40000], [15, 280000], [16.1, 1100000], [17.2, 8500000], [18.6, 38000000], [20, 120000000]],
  // Innerhalb einer Liga: ein Stärkepunkt mehr = Gehalt mal e^0,55 (rund 1,7), Marktwert mal e^0,85 (rund 2,3)
  steilGehalt: 0.55, steilWert: 0.85
};

// So viele Vereine steigen aus einer Liga auf (und ebenso viele aus der Liga darüber ab).
const AUFSTIEG = [2, 2, 2, 2, 2, 3, 3, 0];
export const aufsteiger = stufe => AUFSTIEG[stufe] ?? 0;
export const absteiger = stufe => AUFSTIEG[stufe - 1] ?? 0;
