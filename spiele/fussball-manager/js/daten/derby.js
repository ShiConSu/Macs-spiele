// Rivale und Derby: Trainer des Rivalen, Sticheleien, Wetten und Texte rund ums Derby. Alles erfunden.
// Regeln stehen in js/kern/derby.js. Neue Sprüche und Wetten einfach anfügen, sie kommen der Reihe nach dran.
// Platzhalter: {ort} (unser Ort), {gegnerort} (Ort des Rivalen), {verein}, {rivale}, {trainer}, {ich}, {du}.

export const DERBY = {
  fansSieg: 2, fansNiederlage: 2,   // so viel mehr (Fans) als in einem normalen Spiel
  wette: 4,                         // Wette: Fans bei Sieg dazu, bei Niederlage weg
  zuschauer: 1.2,                   // so viel mehr Interesse an Karten
  fouls: { ruhig: 1, '': 1.2, wette: 1.2, kontern: 1.6 } // Fouls und Karten beider Mannschaften, je nach Antwort auf die Stichelei
};

// Vornamen der Trainer, Nachnamen kommen aus daten/inhalte.js
export const TRAINER_VORNAMEN = ['Egon', 'Alwin', 'Gisbert', 'Hartmut', 'Siegbert', 'Waldemar', 'Burkhard', 'Heribert', 'Edeltraud', 'Roswitha', 'Gerlinde', 'Irmgard'];

// Trainertypen. spott: vor dem Derby, ausrede: wir haben gewonnen, triumph: wir haben verloren, remis: unentschieden.
export const TRAINERTYPEN = [
  { id: 'grossmaul', name: 'Großmaul', art: 'große Klappe, noch größere Prognosen',
    spott: ['Wir gewinnen 5:0. Und das nur, weil ich zur Pause Mitleid bekomme.', 'Ich habe schon mal Platz im Pokalschrank gemacht. Für den Ball, mit dem wir {ort} abschießen.', 'Die Mannschaft aus {ort}? Welche Sportart war das noch gleich?', 'Unser Busfahrer spielt mit. Der braucht auch mal ein Erfolgserlebnis.',
      'Ich verrate unsere Taktik gern: Ball holen, Tor schießen, wiederholen.', 'Nach dem Spiel könnt ihr Autogramme haben. Ich bringe Stifte mit.'],
    ausrede: ['Moralisch haben wir 5:0 gewonnen. Das könnt ihr so aufschreiben.', 'Ich habe die Mannschaft extra gebremst. Leider hat sie zugehört.', 'Der bessere Verein hat heute verloren, das kommt in den besten Familien vor.', 'Ich sage nichts. Und das könnt ihr ruhig ganz groß drucken.'],
    triumph: ['Habe ich es gesagt? Ich habe es gesagt! Schreibt auf, dass ich es gesagt habe!', 'Das war erst die Aufwärmrunde. Den Rest zeigen wir euch im nächsten Derby.', 'Die Autogrammstunde beginnt in zehn Minuten am Mannschaftsbus.'],
    remis: ['Ein Punkt. Den schenken wir euch, wir haben ja genug.', 'Unentschieden ist wie ein Sieg, nur leiser.'] },
  { id: 'eisblock', name: 'Eisblock', art: 'spricht wenig, lächelt nie',
    spott: ['Wir kommen. Wir gewinnen. Wir fahren heim.', '{ort}. Ja. Kenne ich. Leider.', 'Vorbereitung? Zwei Stunden. Eine zu viel.', 'Ich habe das Video vom Gegner gesehen. Ich bin eingeschlafen.', 'Drei Punkte. Mehr gibt es dort ja nicht zu holen.', 'Aufregung? Nein. Es ist nur {ort}.'],
    ausrede: ['Verloren. Nächste Frage.', 'Heute war es warm. Ich mag es kalt.', 'Der Ball war rund. Das war das Problem.', 'Ich gratuliere. Das reicht dann auch.'],
    triumph: ['Wie geplant.', 'Ich habe kurz gelächelt. Es wird nicht wieder vorkommen.', 'Drei Punkte. Kein Kommentar. Schönen Abend.'],
    remis: ['Ein Punkt. Einer zu wenig.', 'Unentschieden. Wie lauwarmer Kaffee.'] },
  { id: 'zahlen', name: 'Zahlenfuchs', art: 'hat für alles eine Statistik',
    spott: ['Bei Sonnenschein gewinnen wir 73 Prozent unserer Derbys. Ich habe Sonne bestellt.', 'Laut meiner Tabelle fällt unser erstes Tor in Minute 14. Bitte seid pünktlich.', 'Ich habe ausgerechnet: {ort} braucht für einen Angriff im Schnitt elf Querpässe. Und dann geht er ins Aus.', 'In 9 von 10 Fällen siegt die Mannschaft mit dem klügeren Trainer. Da sehe ich uns vorn.',
      'Eure linke Seite verliert dienstags jeden dritten Ball. Samstags jeden zweiten.', 'Meine Berechnung hat 200 Zeilen. In 198 davon verliert {ort}.'],
    ausrede: ['Das Ergebnis liegt außerhalb der erwartbaren Schwankung. Ich fechte es an.', 'Nach Einwürfen haben wir klar gewonnen.', 'Mein Taschenrechner war leer. Das erklärt alles.', 'Rechnet man die Tore heraus, war es ein ausgeglichenes Spiel.'],
    triumph: ['Exakt nach Plan, Abweichung: null Komma drei Prozent.', 'Die Zahlen lügen nicht. Die Tabelle übrigens auch nicht.', 'Ich hänge euch die Auswertung ans Vereinsheim. Mit bunten Balken.'],
    remis: ['Statistisch gesehen ist nichts passiert.', 'Ein halber Sieg, aufgerundet also ein ganzer.'] },
  { id: 'aberglaube', name: 'Orakel', art: 'glaubt an Glückssocken und schwarze Katzen',
    spott: ['Mein Glücksschal ist seit 1994 ungewaschen. Ihr werdet ihn riechen, bevor ihr ihn seht.', 'Heute früh lief mir eine schwarze Katze über den Weg. Sie trug eure Vereinsfarben.', 'Meine Oma hat Karten gelegt: ein langes Gesicht in {ort}.', 'Ich habe dreimal auf Holz geklopft. Der Tisch ist jetzt kaputt, aber der Sieg ist sicher.',
      'Unser Maskottchen hat das Orakel gespielt und euren Napf umgeworfen.', 'In {gegnerort} haben wir vierblättrigen Klee gesät. Ein ganzes Feld.'],
    ausrede: ['Irgendwer hat meinen Schal gewaschen. Ich finde heraus, wer es war!', 'Der Zeugwart hatte zwei linke Socken an. So kann das nichts werden.', 'Es war das 13. Spiel, irgendwie gezählt.', 'Der Mond stand falsch. Der Torwart auch.'],
    triumph: ['Der Schal bleibt ungewaschen! Noch mindestens zehn Jahre!', 'Die Katze hatte recht. Sie bekommt heute Thunfisch.', 'Ich habe es in den Teeblättern gesehen. Sogar das Ergebnis.'],
    remis: ['Der Glückspfennig ist auf der Kante gelandet.', 'Mein Schal und eure Socken haben sich gegenseitig aufgehoben.'] },
  { id: 'frueher', name: 'Nostalgiker', art: 'früher war alles besser, vor allem das Derby',
    spott: ['Früher sind wir zu Fuß nach {ort} gelaufen, haben gewonnen und waren zum Kaffee zurück.', 'Zu meiner Zeit hätte eure Abwehr die Bälle aufpumpen dürfen. Mehr nicht.', 'Früher gab es noch Gegner. Heute gibt es {ort}.', 'Ich habe Derbys im Schnee gespielt, mit einem Medizinball. Da war {ort} schon genauso langsam.',
      'Mein alter Trainer sagte immer: Gegen {ort} reicht die zweite Garnitur. Er war ein kluger Mann.', 'Damals hatten wir zwei Paar Schuhe für elf Mann. Und haben trotzdem gewonnen.'],
    ausrede: ['Früher hätte der Schiri das nie gegeben. Früher kam er mit unserem Bus.', 'Die jungen Leute trinken nach dem Spiel Saft. Da kann man nicht gewinnen.', 'In Schwarz-Weiß hätte das Spiel ganz anders ausgesehen.', 'Das war kein Derby, das war ein Kindergeburtstag. Leider eurer.'],
    triumph: ['Endlich ein Derby wie früher. Mir ist ganz warm ums Herz.', 'So muss das sein. 1974 war es genauso, nur höher.', 'Ich rufe jetzt die alte Mannschaft an. Die drei, die noch ein Telefon haben.'],
    remis: ['Unentschieden? Früher hätten wir bis zur Dunkelheit weitergespielt.', 'Ein Remis im Derby. Mein alter Trainer dreht sich im Lehnstuhl um.'] },
  { id: 'zucker', name: 'Zuckerbäcker', art: 'so freundlich, dass es wehtut',
    spott: ['Ich drücke {ort} ganz fest die Daumen. Für die nächste Saison.', 'Eure Spieler sind so höflich. Sie lassen immer alle anderen zuerst zum Ball.', 'Wir freuen uns sehr auf das Spiel. Bei euch ist die Bratwurst wirklich das Beste.', 'Es ist rührend, wie viel Mühe ihr euch gebt. Ehrlich.', 'Wir bringen Taschentücher mit. Man will ja ein guter Nachbar sein.', 'Euer Torwart ist ein ganz feiner Kerl. Er gibt so gern ab.'],
    ausrede: ['Wir gönnen es euch von Herzen. So selten, wie das vorkommt!', 'Ihr habt euch so gefreut, da wollten wir nicht stören.', 'Wie schön für euch! Hebt euch das Ergebnis gut auf.', 'Ein ganz tolles Spiel von euch. Ich sage das mit zusammengebissenen Zähnen.'],
    triumph: ['Nicht traurig sein. Ihr wart heute sehr, sehr bemüht.', 'Vielen Dank für die Gastfreundschaft und die drei Punkte.', 'Ich schicke euch einen Kuchen. Mit einem Trostpflaster drauf.'],
    remis: ['Schwesterlich geteilt. Also fast. Eigentlich gehört uns das größere Stück.', 'Ein Punkt für jeden, wie nett. Nächstes Mal teilen wir nicht.'] }
];

// Wetten. text: was der Verlierer tut, sieg: der Rivale löst sie ein, niederlage: wir lösen sie ein.
export const WETTEN = [
  { text: 'Wer verliert, mäht beim Sieger den Rasen. Mit dem Handmäher.', sieg: '{trainer} schiebt den Handmäher über unseren Platz. Halb {ort} schaut zu.', niederlage: 'Sie mähen in {gegnerort} den Rasen. Es gibt sogar Zwischenapplaus.' },
  { text: 'Wer verliert, grillt für die Fans des Siegers.', sieg: '{trainer} steht mit Schürze an unserem Grill. Die Würste schmecken nach Sieg.', niederlage: 'Sie wenden zwei Stunden lang Würste für {gegnerort}. Alle wollen Nachschlag.' },
  { text: 'Wer verliert, wäscht die Trikots des Siegers.', sieg: 'In {gegnerort} flattern unsere Trikots auf der Leine. Die Fans machen Erinnerungsfotos.', niederlage: 'In unserer Waschküche drehen sich die Trikots von {rivale}. Der Zeugwart schweigt.' },
  { text: 'Wer verliert, trägt eine Woche lang den Schal des anderen.', sieg: '{trainer} wird mit unserem Schal beim Bäcker gesehen. Mit Sonnenbrille.', niederlage: 'Sie tragen eine Woche den Schal von {rivale}. Der Vorstand schaut beim Reden daran vorbei.' },
  { text: 'Wer verliert, putzt die Schuhe der Siegerelf.', sieg: 'Elf Paar Schuhe glänzen wie neu. {trainer} hat sogar die Schnürsenkel gebügelt.', niederlage: 'Sie putzen elf Paar Schuhe aus {gegnerort}. Der Torwart hat Größe 49.' },
  { text: 'Wer verliert, streicht dem Sieger die Eckfahnen neu.', sieg: 'Unsere Eckfahnen leuchten frisch gestrichen. {trainer} hat noch Farbe an der Nase.', niederlage: 'Sie streichen in {gegnerort} vier Eckfahnen. Sie wollten zwei Schichten.' },
  { text: 'Wer verliert, singt das Vereinslied des anderen am Marktplatz.', sieg: '{trainer} singt unser Vereinslied. Der Hund vom Metzger singt mit.', niederlage: 'Sie singen auf dem Marktplatz das Lied von {rivale}. Alle drei Strophen.' },
  { text: 'Wer verliert, backt dem Sieger einen Kuchen mit dem Ergebnis drauf.', sieg: 'Der Kuchen ist da, das Ergebnis steht in Sahne darauf. Er reicht für die ganze Kurve.', niederlage: 'Sie backen einen Kuchen für {gegnerort}. Das Ergebnis mussten Sie selbst aufspritzen.' },
  { text: 'Wer verliert, verkauft beim Sieger ein Spiel lang die Stadionhefte.', sieg: '{trainer} verkauft bei uns Stadionhefte. So schnell waren sie noch nie weg.', niederlage: 'Sie verkaufen in {gegnerort} Stadionhefte. Alle zahlen mit kleinen Münzen.' },
  { text: 'Wer verliert, pumpt dem Sieger alle Trainingsbälle auf. Von Hand.', sieg: '{trainer} pumpt 40 Bälle auf und ist danach selbst ganz platt.', niederlage: 'Sie pumpen in {gegnerort} 40 Bälle auf. Der letzte hatte ein Loch.' },
  { text: 'Wer verliert, macht beim Sieger einen Tag den Platzwart.', sieg: '{trainer} zieht bei uns die Linien nach. Unser Platzwart gibt Anweisungen vom Liegestuhl.', niederlage: 'Sie ziehen in {gegnerort} die Linien nach. Der Mittelkreis ist eher ein Ei geworden.' },
  { text: 'Wer verliert, hängt die Fahne des Siegers ans eigene Vereinsheim.', sieg: 'Am Vereinsheim in {gegnerort} weht unsere Fahne. Ein Bus voller Fans fährt extra hin.', niederlage: 'An unserem Vereinsheim weht die Fahne von {rivale}. Eine Woche kann sehr lang sein.' }
];
export const WETTE_REMIS = ['Die Wette ist unentschieden. Beide Trainer machen es einfach gemeinsam und reden dabei kein Wort.', 'Kein Sieger, kein Verlierer: Die Wette wird vertagt.', 'Die Wette platzt. Beide behaupten, sie hätten gewonnen.'];

// Womit die Feindschaft einmal anfing (im Brief, der den Rivalen vorstellt)
export const URSPRUNG = [
  'Angefangen hat alles mit einem geliehenen Rasenmäher, der nie zurückkam.', 'Seit einem Elfmeter vor 40 Jahren reden die Vorstände nur noch über den Schiedsrichter miteinander.', 'Früher teilten sich beide Vereine einen Bus. Dann vergaß einer den anderen an der Raststätte.',
  'Beide Orte behaupten, die Bratwurst mit zwei Sorten Senf erfunden zu haben.', 'Es begann mit einer Eckfahne, die eines Nachts verschwand. Wir haben sie noch.', 'Der Streit dreht sich um einen Pokal, der seit Jahren in der falschen Vitrine steht.',
  'Einst wechselte ein Torwart die Seiten, für zwei Kästen Limonade. Das ist nie verziehen worden.', 'Damals sprang der Ball auf ein Garagendach. Ob er drin war, wird bis heute besprochen.', 'Ein Hochzeitspaar aus beiden Orten wollte einmal Frieden stiften. Die Feier endete beim Elfmeterschießen.', 'Niemand weiß mehr, warum. Aber alle wissen, dass die anderen angefangen haben.'
];

// Der Brief vor dem Derby (daten/medien.js hängt ihn an die Ereignisse an). derby: true → kommt nur vor dem Derby, nie zufällig.
export const DERBYBRIEF = { id: 'derby', derby: true, titel: 'Derby gegen {rivale}!',
  text: '{anlass} {trainer} stichelt schon in der Zeitung: „{spott}“ Dazu gibt es ein Wettangebot: „{wette}“',
  standard: 2, wahl: [
    { name: 'Wette annehmen', wirkung: { derby: 'wette' }, folge: 'Die Wette gilt! Abgerechnet wird nach dem Abpfiff.' },
    { name: 'Zurücksticheln', wirkung: { moral: 1.03, derby: 'kontern' }, folge: 'Ihre Antwort steht in der Zeitung. Die Mannschaft ist heiß, der Gegner leider auch.' },
    { name: 'Cool bleiben', wirkung: { derby: 'ruhig' }, folge: 'Sie lächeln nur. Die Mannschaft redet über Fußball statt über Sprüche.' }
  ] };

// Schlagzeilen und erster Satz im Zeitungsartikel nach dem Derby
export const DERBY_SCHLAGZEILEN = {
  sieg: ['Derbysieg! {verein} schlägt {gegner} {ich}:{du}', '{ich}:{du} im Derby: {verein} ist die Nummer eins der Gegend', '{verein} feiert, {gegner} schweigt: {ich}:{du}', 'Die Stadt gehört {verein}: {ich}:{du} im Derby'],
  remis: ['{ich}:{du} im Derby: {verein} und {gegner} gönnen sich nichts', 'Derby ohne Sieger: {verein} gegen {gegner} {ich}:{du}', '{ich}:{du}! {verein} und {gegner} streiten weiter'],
  niederlage: ['Derby verloren: {verein} unterliegt {gegner} {ich}:{du}', '{ich}:{du}! {gegner} feiert, {verein} geht durch den Hinterausgang', 'Schweigen bei {verein}: {ich}:{du} im Derby gegen {gegner}']
};
export const DERBY_ARTIKEL = {
  sieg: ['Dieses Spiel wird man sich noch lange erzählen. {verein} wollte den Sieg einfach mehr als {gegner}.', 'Nach dem Abpfiff lagen sich wildfremde Menschen in den Armen. Ein Derbysieg gegen {gegner} schmeckt eben besser als jeder andere.'],
  remis: ['Viel Kampf, viel Geschrei, kein Sieger. Das Derby zwischen {verein} und {gegner} geht in die Verlängerung, spätestens am Stammtisch.', 'Beide Fanlager sangen bis zum Schluss. Recht hatte am Ende keines.'],
  niederlage: ['Eine Niederlage gegen {gegner} zählt doppelt, jedenfalls gefühlt. Die Fans von {verein} gingen früh und leise.', 'Ausgerechnet gegen {gegner}! In den nächsten Wochen wird man bei {verein} den Bäcker im Nachbarort meiden.']
};
