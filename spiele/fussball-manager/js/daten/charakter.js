// Eigenarten der Profis und was sie als Kapitän bewirken. Alles erfunden.
// Eigengewächse behalten ihre Eigenheit aus der Jugend (daten/nachwuchs.js), alle anderen Profis bekommen eine von diesen.
// anteil: wie oft sie vorkommt, je Position (fehlt eine Position, gibt es sie dort nicht).
// spiel: Faktor auf die Leistung im Spiel, immer. wenn: Faktoren je Lage (daheim, auswaerts, fuehrung, rueckstand, start, rein, hoch, tief).
// karten: so oft trifft ihn eine Karte, tore: Faktor auf seine Abschlüsse, lernen und muede: wie bei den Talenten.
// kapitaen: wirkt nur mit der Binde auf dem Platz. immer oder je Lage: Faktor für die ganze Elf, lernen und muede: für den ganzen Kader.
// Die Sätze unter wirkung und binde nennen genau diese Zahlen (wird getestet).
export const CHARAKTERE = [
  { id: 'anfuehrer', name: 'Anführer', symbol: 'krone', anteil: { TW: 9, AB: 9, MF: 9, ST: 6 },
    text: 'Redet wenig. Aber wenn, dann hört sogar der Rasenmäher zu.', wirkung: 'Der geborene Kapitän',
    kapitaen: { immer: 1.02 }, binde: 'Die ganze Elf spielt immer 2 % stärker' },
  { id: 'heisssporn', name: 'Heißsporn', symbol: 'flamme', anteil: { TW: 5, AB: 12, MF: 11, ST: 11 },
    text: 'Gewinnt jeden Zweikampf und jede Diskussion, auch die mit dem Schiri.', wirkung: 'Im Spiel 4 % stärker, sieht aber doppelt so oft Karten', spiel: 1.04, karten: 2,
    kapitaen: { rueckstand: 1.03 }, binde: 'Bei Rückstand spielt die ganze Elf 3 % stärker' },
  { id: 'ruhepol', name: 'Ruhepol', symbol: 'blatt', anteil: { TW: 16, AB: 12, MF: 10, ST: 6 },
    text: 'Puls 48, auch im Elfmeterschießen. Zu Hause züchtet er Bonsais.', wirkung: 'Sieht kaum Karten und beruhigt Heißsporne neben sich', karten: 0.4,
    kapitaen: { fuehrung: 1.03 }, binde: 'Bei Führung spielt die ganze Elf 3 % stärker' },
  { id: 'training', name: 'Trainingsweltmeister', symbol: 'hantel', anteil: { TW: 14, AB: 10, MF: 10, ST: 10 },
    text: 'Dienstags Weltklasse. Samstags sucht er den Dienstag.', wirkung: 'Lernt 20 % schneller, im Spiel 3 % schwächer', lernen: 1.2, spiel: 0.97,
    kapitaen: { lernen: 1.05 }, binde: 'Der ganze Kader lernt 5 % schneller' },
  { id: 'edeljoker', name: 'Edeljoker', symbol: 'blitz', anteil: { AB: 6, MF: 11, ST: 13 },
    text: 'Braucht erst eine Stunde Bank, dann ist er nicht zu halten.', wirkung: 'Eingewechselt 10 % stärker, von Beginn an 2 % schwächer', wenn: { rein: 1.1, start: 0.98 } },
  { id: 'nerven', name: 'Nervenbündel', symbol: 'puls', anteil: { TW: 12, AB: 10, MF: 10, ST: 10 },
    text: 'Führen wir, zaubert er. Liegen wir hinten, bindet er sich dreimal die Schuhe.', wirkung: 'Bei Führung 5 % stärker, bei Rückstand 5 % schwächer', wenn: { fuehrung: 1.05, rueckstand: 0.95 },
    kapitaen: { rueckstand: 0.97 }, binde: 'Bei Rückstand spielt die ganze Elf 3 % schwächer' },
  { id: 'platzhirsch', name: 'Platzhirsch', symbol: 'haus', anteil: { TW: 14, AB: 11, MF: 11, ST: 11 },
    text: 'Kennt daheim jeden Maulwurfshügel. Auswärts fehlt ihm das eigene Kopfkissen.', wirkung: 'Daheim 4 % stärker, auswärts 4 % schwächer', wenn: { daheim: 1.04, auswaerts: 0.96 },
    kapitaen: { daheim: 1.03 }, binde: 'Daheim spielt die ganze Elf 3 % stärker' },
  { id: 'terrier', name: 'Terrier', symbol: 'pfote', anteil: { AB: 11, MF: 13, ST: 8 },
    text: 'Läuft dem Ball hinterher, bis der Ball aufgibt.', wirkung: 'Bei hohem Pressing 8 % stärker, bei tiefem 4 % schwächer', wenn: { hoch: 1.08, tief: 0.96 },
    kapitaen: { hoch: 1.03 }, binde: 'Bei hohem Pressing spielt die ganze Elf 3 % stärker' },
  { id: 'lunge', name: 'Pferdelunge', symbol: 'wind', anteil: { AB: 11, MF: 12, ST: 8 },
    text: 'Fragt nach dem Abpfiff, wann es endlich losgeht.', wirkung: 'Ermüdet 30 % langsamer', muede: 0.7,
    kapitaen: { muede: 0.94 }, binde: 'Der ganze Kader ermüdet 6 % langsamer' },
  { id: 'riecher', name: 'Torriecher', symbol: 'ziel', anteil: { AB: 3, MF: 7, ST: 18 },
    text: 'Steht 89 Minuten im Weg und dann genau richtig.', wirkung: 'Seine Chancen gehen 20 % öfter rein', tore: 1.2 }
];
export const OHNE_BINDE = 'Keine besondere Wirkung';
// Symbole für die Eigenheiten der Talente, damit auch Eigengewächse im Kader ein Zeichen haben
export const SYMBOL_TALENT = { fleiss: 'hantel', strasse: 'garage', schule: 'hut', spaet: 'wecker', stimmung: 'lachen', ausdauer: 'wind', schnitzel: 'besteck', handy: 'handy' };
