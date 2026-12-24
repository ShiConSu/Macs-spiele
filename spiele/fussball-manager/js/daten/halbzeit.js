// Halbzeit: Kniffe und Zahlen. Ansprache in js/daten/ansprachen.js, Bericht des Co-Trainers in js/daten/spiellagen.js, Regeln in js/kern/halbzeit.js.

// Kniffe: zur Halbzeit liegen drei passende Karten aus, eine darf gespielt werden. {name}, {raus}, {betrag} füllt die Regel.
export const KNIFFE = {
  praemie: { name: 'Siegprämie', symbol: 'kabine', plus: 'Moral +4 %', minus: 'Kostet bei Sieg {betrag}', folge: 'Bei einem Sieg gibt es {betrag} extra. Plötzlich hören alle zu.' },
  joker: { name: 'Joker bringen', symbol: 'wechsel', plus: '{name} kommt für {raus}, Angriff +7 %', minus: 'Verbraucht einen Wechsel', folge: '{name} kommt rein und brennt auf seinen Einsatz.' },
  fokus: { name: 'Alle Bälle auf einen', symbol: 'ball', plus: '{name} trifft dreimal so oft, Angriff +5 %', minus: 'Kostet ihn 15 Frische', folge: 'Jeder Ball geht jetzt auf {name}.' },
  eis: { name: 'Eistonne', symbol: 'uhr', plus: 'Die fünf Müdesten: Frische +25', minus: 'Sonst keine Wirkung', folge: 'Fünf Spieler steigen nacheinander in die Eistonne. Man hört es bis auf die Tribüne.' },
  disco: { name: 'Kabinen-Disco', symbol: 'publikum', plus: '60 % Chance: Moral +7 %', minus: 'Geht es schief: Moral −4 %', folge: '', gut: 'Die Kabine bebt. Alle tanzen raus auf den Platz.', schlecht: 'Die Anlage spielt nur Schlager. Die Stimmung ist hin.' },
  freibier: { name: 'Freibier für die Kurve', symbol: 'publikum', plus: 'Lautstarke Fans: Angriff +5 %', minus: 'Kostet sofort {betrag}', folge: 'Freibier! Die Kurve singt, bevor das Fass leer ist.' },
  socken: { name: 'Glückssocken', symbol: 'trikot', plus: 'Fällt das nächste Tor für uns: Moral +12 %', minus: 'Trifft der Gegner zuerst: Moral −3 %', folge: 'Alle tragen jetzt die ungewaschenen Glückssocken. Hauptsache, es hilft.' }
};
// Zahlen zum Feintunen
export const HALBZEIT = {
  treffer: 1.09, vertretbar: 1.03, daneben: 0.95, // Bericht des Co-Trainers: Angriff oder Abwehr in der zweiten Hälfte, je nach Maßnahme
  lagenGemerkt: 12, themenGemerkt: 5,    // so viele Spiele lang kommt derselbe Fall und dasselbe Thema nicht wieder
  karten: 3,                             // so viele Kniffe liegen aus
  fokus: { gewicht: 3, tor: 1.03, angriff: 1.05, frische: 15 },
  joker: { angriff: 1.07, gewicht: 2 },
  praemie: { moral: 1.04, anteil: 0.5 }, // Anteil der Wochengehälter
  eis: { anzahl: 5, frische: 25 },
  disco: { chance: 0.6, gut: 1.07, schlecht: 0.96 },
  freibier: { angriff: 1.05, anteil: 0.2 },
  socken: { gut: 1.12, schlecht: 0.97 },
  schluss: { ab: 75, angriff: 1.15, abwehr: 0.8 } // Taktik „Schlussoffensive“, jederzeit im Taktikfenster einstellbar
};
