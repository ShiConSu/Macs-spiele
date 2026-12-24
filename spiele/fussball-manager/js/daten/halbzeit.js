// Halbzeit: Stimmung in der Kabine, Ansprachen, Gegner-Rätsel und Kniffe. Regeln in js/kern/halbzeit.js.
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

// Rätsel: Der Gegner hat genau eine Schwäche. Drei Beobachter sagen etwas dazu, genau einer irrt sich.
// ja = spricht für diese Schwäche, nein = schließt sie aus. {spieler} = ein Gegenspieler auf Position pos.
export const SCHWAECHEN = [
  { id: 'tempo', name: 'langsame Abwehr', mittel: 'Steilpässe', pos: 'AB',
    ja: ['{spieler} dreht sich bei Steilpässen um wie ein Traktor.', 'Ihre Abwehr ist langsam. Jeder Sprint geht an uns.'],
    nein: ['Ihre Abwehr ist richtig schnell, die holt jeden ein.', '{spieler} gewinnt hinten jeden Sprint.'] },
  { id: 'kondition', name: 'schlechte Kondition', mittel: 'Dauerdruck', pos: 'MF',
    ja: ['{spieler} schnauft seit der 30. Minute wie eine Dampflok.', 'Nach jedem Lauf stützen sie die Hände auf die Knie.'],
    nein: ['Müde sind die nicht, die laufen noch bis morgen früh.', '{spieler} ist topfit und kaum verschwitzt.'] },
  { id: 'kopfball', name: 'Kopfballschwäche', mittel: 'Flanken', pos: 'AB',
    ja: ['{spieler} zieht bei hohen Bällen den Kopf ein.', 'Kein einziges Kopfballduell haben sie gewonnen.'],
    nein: ['Hohe Bälle köpfen die alle locker weg.', '{spieler} gewinnt jedes Kopfballduell.'] },
  { id: 'torwart', name: 'unsicherer Torwart', mittel: 'Fernschüsse', pos: 'TW',
    ja: ['Ihr Torwart {spieler} lässt jeden zweiten Ball fallen.', 'Ihr Torwart hat Hände wie Seife.'],
    nein: ['Ihr Torwart {spieler} hält heute alles.', 'An ihrem Torwart liegt es nicht, der ist eine Wand.'] },
  { id: 'aufbau', name: 'wackliger Spielaufbau', mittel: 'Hoch anlaufen', pos: 'AB',
    ja: ['Stört man {spieler} am Ball, drischt er ihn ins Aus.', 'Beim Passen hinten heraus werden sie furchtbar nervös.'],
    nein: ['Hinten heraus passen sie ruhig und sauber.', '{spieler} bleibt am Ball eiskalt, auch unter Druck.'] },
  { id: 'zweikampf', name: 'plumpe Zweikämpfe', mittel: 'Ins Dribbling gehen', pos: 'AB',
    ja: ['{spieler} fällt auf jede Körpertäuschung herein.', 'Wer sie ausdribbelt, hat sofort freie Bahn.'],
    nein: ['An denen kommt man mit Dribbeln nicht vorbei.', '{spieler} lässt sich von keinem Trick täuschen.'] },
  { id: 'standards', name: 'Chaos bei Standards', mittel: 'Standards erzwingen', pos: 'MF',
    ja: ['Bei Ecken weiß keiner, wer wen decken soll.', '{spieler} deckt bei Ecken den eigenen Mitspieler.'],
    nein: ['Ecken verteidigen sie wie aus dem Lehrbuch.', 'Bei Ecken stehen sie perfekt sortiert.'] },
  { id: 'seite', name: 'offene linke Seite', mittel: 'Über rechts angreifen', pos: 'AB',
    ja: ['{spieler} fehlt hinten links ständig.', 'Ihre linke Seite steht offen wie ein Scheunentor.'],
    nein: ['Ihre linke Seite ist dicht, da geht nichts.', '{spieler} macht links hinten alles zu.'] }
];
export const ZEUGEN = [{ id: 'co', name: 'Co-Trainer' }, { id: 'kapitaen', name: 'Kapitän' }, { id: 'zeugwart', name: 'Zeugwart' }];
// Muster der drei Aussagen: A, B, C = Schwächen, + spricht dafür, − schließt aus. Bei jedem bleibt mit genau einem Irrtum
// nur loesung übrig (ein Regeltest rechnet das nach). Leichte Muster zuerst, ab der Oberliga kommen alle vor.
export const MUSTER = [
  { aussagen: ['A+', 'A+', 'B+'], loesung: 'A' },
  { aussagen: ['A+', 'A+', 'A-'], loesung: 'A' },
  { aussagen: ['A+', 'B+', 'B-'], loesung: 'A' },
  { aussagen: ['A-', 'A-', 'B-'], loesung: 'B' },
  { aussagen: ['A-', 'A-', 'B+'], loesung: 'C' }
];

// Kniffe: zur Halbzeit liegen drei passende Karten aus, eine darf gespielt werden. {name}, {raus}, {betrag} füllt die Regel.
export const KNIFFE = {
  praemie: { name: 'Siegprämie', symbol: 'kabine', plus: 'Moral +4 %', minus: 'Kostet bei Sieg {betrag}', folge: 'Bei einem Sieg gibt es {betrag} extra. Plötzlich hören alle zu.' },
  joker: { name: 'Joker bringen', symbol: 'wechsel', plus: '{name} kommt für {raus}, Angriff +7 %', minus: 'Verbraucht einen Wechsel', folge: '{name} kommt für {raus} und brennt auf seinen Einsatz.' },
  fokus: { name: 'Alle Bälle auf einen', symbol: 'ball', plus: '{name} trifft dreimal so oft, Angriff +5 %', minus: 'Kostet ihn 15 Frische', folge: 'Jeder Ball geht jetzt auf {name}.' },
  eis: { name: 'Eistonne', symbol: 'uhr', plus: 'Die fünf Müdesten: Frische +25', minus: 'Sonst keine Wirkung', folge: 'Fünf Spieler steigen nacheinander in die Eistonne. Man hört es bis auf die Tribüne.' },
  disco: { name: 'Kabinen-Disco', symbol: 'publikum', plus: '60 % Chance: Moral +7 %', minus: 'Geht es schief: Moral −4 %', folge: '', gut: 'Die Kabine bebt. Alle tanzen raus auf den Platz.', schlecht: 'Die Anlage spielt nur Schlager. Die Stimmung ist hin.' },
  freibier: { name: 'Freibier für die Kurve', symbol: 'publikum', plus: 'Lautstarke Fans: Angriff +5 %', minus: 'Kostet sofort {betrag}', folge: 'Freibier! Die Kurve singt, bevor das Fass leer ist.' },
  socken: { name: 'Glückssocken', symbol: 'trikot', plus: 'Fällt das nächste Tor für uns: Moral +12 %', minus: 'Trifft der Gegner zuerst: Moral −3 %', folge: 'Alle tragen jetzt die ungewaschenen Glückssocken. Hauptsache, es hilft.' }
};
// Zahlen zum Feintunen
export const HALBZEIT = {
  schwaechen: SCHWAECHEN,
  treffer: 1.08, daneben: 0.95,          // Angriff in der zweiten Hälfte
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
