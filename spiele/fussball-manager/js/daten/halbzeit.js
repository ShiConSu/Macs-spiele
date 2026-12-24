// Halbzeit: Stimmung in der Kabine, Ansprachen und Kniffe. Bericht des Co-Trainers in js/daten/spiellagen.js, Regeln in js/kern/halbzeit.js.
// Laune: ergibt sich aus der ersten Hälfte. Der Trainer sieht nur das Zitat und die Zahlen und muss den Ton treffen.
// wirkung: Moral für die zweite Hälfte je Ansprache. grund erklärt danach, warum es passte oder nicht.
export const ANSPRACHE = {
  lobend: { name: 'Mut machen', text: 'Kopf hoch, ihr könnt das!' },
  ruhig: { name: 'Beruhigen', text: 'Hinsetzen, trinken, durchatmen.' },
  fordernd: { name: 'Fordern', text: 'Da ist noch viel mehr drin!' },
  wuetend: { name: 'Wütend werden', text: 'Was war DAS denn bitte?!' }
};
export const LAUNEN = {
  hitzig: { name: 'überhitzt', wirkung: { lobend: 1.01, ruhig: 1.06, fordernd: 0.98, wuetend: 0.95 }, grund: 'Nach den vielen Karten brauchten sie vor allem Ruhe.',
    zitate: ['Zwei Spieler diskutieren durch die geschlossene Tür weiter mit dem Schiedsrichter.', 'Einer tritt gegen den Mülleimer. Der Mülleimer gewinnt.', 'Alle reden gleichzeitig, am lautesten über den Schiedsrichter.'] },
  geknickt: { name: 'niedergeschlagen', wirkung: { lobend: 1.06, ruhig: 1.03, fordernd: 0.99, wuetend: 0.95 }, grund: 'Die Köpfe hingen, da half nur Zuspruch.',
    zitate: ['Niemand sagt etwas. Der Kapitän zählt die Fliesen.', 'Alle starren auf ihre Schuhe. Selbst der Tee sieht traurig aus.', 'Einer fragt leise, ob man auch zur Halbzeit gehen darf.'] },
  gluecklos: { name: 'vom Pech verfolgt', wirkung: { lobend: 1.05, ruhig: 1.02, fordernd: 1.02, wuetend: 0.95 }, grund: 'Gut gespielt, nur ohne Glück. Das wollten sie hören.',
    zitate: ['„Der Ball will einfach nicht rein!“, ruft der Sturm im Chor.', 'Einer hängt ein Hufeisen über die Tür. Es fällt herunter.', '„Noch so eine Chance, dann klappt es“, murmelt einer immer wieder.'] },
  bequem: { name: 'zu zufrieden', wirkung: { lobend: 0.96, ruhig: 0.98, fordernd: 1.06, wuetend: 1.02 }, grund: 'Sie dachten, das Spiel sei schon gewonnen.',
    zitate: ['Einer verteilt schon Kuchen. Zwei planen laut die Siegesfeier.', 'Die Abwehr macht Selfies mit der Anzeigetafel.', '„Läuft doch!“, sagt einer und zieht die Schuhe aus.'] },
  hungrig: { name: 'voller Tatendrang', wirkung: { lobend: 1.05, ruhig: 0.98, fordernd: 1.02, wuetend: 0.95 }, grund: 'Sie waren längst heiß, ein gutes Wort genügte.',
    zitate: ['Keiner setzt sich hin. Alle wollen sofort wieder raus.', 'Der Kapitän klatscht jeden ab, zweimal.', '„Noch eins, noch eins!“, schallt es durch den Gang.'] },
  schlaefrig: { name: 'schläfrig', wirkung: { lobend: 0.96, ruhig: 0.97, fordernd: 1.03, wuetend: 1.07 }, grund: 'Sie brauchten einen kräftigen Weckruf.',
    zitate: ['Einer gähnt. Ein anderer fragt, gegen wen wir heute spielen.', 'Im Entmüdungsbecken wird gedöst, dabei war noch gar nichts los.', 'Der Zeugwart meldet: Fünf Trikots sind noch völlig trocken.'] },
  wartend: { name: 'ratlos', wirkung: { lobend: 1.01, ruhig: 1.0, fordernd: 1.05, wuetend: 0.98 }, grund: 'Sie warteten nur auf eine klare Ansage.',
    zitate: ['Alle schauen dich an. Einer hält schon den Stift für die Tafel bereit.', '„Und jetzt, Trainer?“, fragt der Kapitän.', 'Die Mannschaft sitzt aufrecht da wie vor einer Klassenarbeit.'] }
};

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
  treffer: 1.08, daneben: 0.95,          // Bericht des Co-Trainers: Angriff oder Abwehr in der zweiten Hälfte, je nach Plan
  antworten: 3, lagenGemerkt: 12,        // so viele Antworten zur Wahl; so viele Spiele lang kommt dieselbe Lage nicht wieder
  abgenutzt: 0.5, gemerkt: 2,            // eine der letzten zwei Ansprachen noch einmal: nur die halbe positive Wirkung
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
