// Saisonfinale und Saisonabschluss: Texte und Werte. Regeln stehen in js/kern/saisonfinale.js, die Sonderausgabe zeichnet js/szenen/sonderausgabe.js.
// Neue Sätze einfach anfügen. Platzhalter: {satz} = Stand der Dinge aus THEMEN, {ort} = Ort des Tores, {ziel} = Saisonziel,
// in der Sonderausgabe dazu {verein}, {liga}, {neu} (neue Liga), {platz}, {punkte}, {siege}, {tore}, {fehlt} (Punkte Rückstand auf den Platz, um den es ging).

// Worum es am letzten Spieltag noch gehen kann
export const THEMEN = {
  titel: { worum: 'die Meisterschaft', drin: 'sind wir Meister', raus: 'sind wir nicht Meister', kurzDrin: 'Meister', kurzRaus: 'nicht Meister',
    endeDrin: 'Schlusspfiff auf allen Plätzen. Wir sind Meister!', endeRaus: 'Schlusspfiff auf allen Plätzen. Meister ist ein anderer.' },
  aufstieg: { worum: 'den Aufstieg', drin: 'steigen wir auf', raus: 'steigen wir nicht auf', kurzDrin: 'aufgestiegen', kurzRaus: 'nicht aufgestiegen',
    endeDrin: 'Schlusspfiff auf allen Plätzen. Wir steigen auf!', endeRaus: 'Schlusspfiff auf allen Plätzen. Für den Aufstieg hat es nicht gereicht.' },
  klasse: { worum: 'den Klassenerhalt', drin: 'bleiben wir in der Liga', raus: 'steigen wir ab', kurzDrin: 'gerettet', kurzRaus: 'abgestiegen',
    endeDrin: 'Schlusspfiff auf allen Plätzen. Wir bleiben in der Liga!', endeRaus: 'Schlusspfiff auf allen Plätzen. Wir steigen ab.' },
  ziel: { worum: 'das Saisonziel Platz {ziel}', drin: 'ist das Saisonziel geschafft', raus: 'ist das Saisonziel verfehlt', kurzDrin: 'Ziel geschafft', kurzRaus: 'Ziel verfehlt',
    endeDrin: 'Schlusspfiff auf allen Plätzen. Das Saisonziel ist geschafft.', endeRaus: 'Schlusspfiff auf allen Plätzen. Das Saisonziel ist verfehlt.' }
};
// Was dafür gerade nötig ist
export const LAGE = {
  sicher: 'Selbst ein Gegentor würde nichts ändern.', wackelt: 'Ein Gegentor würde alles ändern.',
  einTor: 'Ein Tor von uns würde reichen.', tore: '{n} Tore von uns würden reichen.', hilfe: 'Jetzt müssen andere für uns spielen.',
  zittern: 'Bei uns ist Schluss. Anderswo wird noch gespielt.'
};
// Ticker am letzten Spieltag
export const FINALE_TICKER = {
  anpfiff: ['Letzter Spieltag, alle spielen gleichzeitig. Es geht um {worum}.'],
  reinFremd: ['Auf der Tribüne springt einer mit Kofferradio auf: Tor in {ort}! Stand jetzt {satz}.', 'Ein Raunen läuft durch die Ränge, dann Jubel. Tor in {ort}! Stand jetzt {satz}.', 'Der Stadionsprecher sagt das Tor in {ort} durch und verspricht sich vor Freude. Stand jetzt {satz}.', 'Der Zeugwart hält sein Telefon hoch: Tor in {ort}! Stand jetzt {satz}.'],
  rausFremd: ['Das Kofferradio wird leiser gedreht. Tor in {ort}. Stand jetzt {satz}.', 'Es wird still auf der Tribüne. Tor in {ort}. Stand jetzt {satz}.', 'Der Zeugwart rechnet mit den Fingern nach. Es stimmt leider. Stand jetzt {satz}.', 'Schlechte Nachricht aus {ort}, dort ist ein Tor gefallen. Stand jetzt {satz}.'],
  reinSelbst: ['Stand jetzt {satz}!', 'Die Bank liegt sich in den Armen. Stand jetzt {satz}!'],
  rausSelbst: ['Stand jetzt {satz}.', 'Kurzes Schweigen auf der Bank. Stand jetzt {satz}.'],
  zittern: ['Bei uns ist Schluss, aber niemand geht. Auf anderen Plätzen läuft noch die Nachspielzeit.', 'Abpfiff bei uns. Alle drängen sich um das eine Kofferradio, denn anderswo wird noch gespielt.']
};

// ---------- Tor der Saison ----------
// Punkte für jedes eigene Tor; das mit den meisten Punkten gewinnt
export const TOR_WERT = { sieg: 3, ausgleich: 2, spaet: 3, spaetAb: 85, reif: 1.5, reifAb: 75, nachspiel: 1, derby: 2, finale: 4, pokal: 1, spitze: 1, spitzeBis: 2, dreier: 2.5 };
export const TOR_ART = {
  finale: 'Das Tor, das die Saison entschied.', derby: 'Und das im Derby.', spaet: 'Es war der Siegtreffer kurz vor Schluss.', ausgleich: 'Es rettete einen Punkt.',
  dreier: 'Es war sein drittes an diesem Tag.', sieg: 'Es war der Siegtreffer.', schoen: 'Gewählt von den Lesern.'
};
export const TOR_WIE = [
  'Aus der Drehung in den Winkel. Er sagt, das war Absicht.', 'Erst über den Ball gehauen, dann getroffen. Der Torwart lag schon.', 'Volley aus 20 Metern. Das Netz musste geflickt werden.',
  'Mit der Hacke, durch drei Paar Beine.', 'Ein Kopfball im Liegen. Fragen Sie nicht.', 'Vom Mittelkreis losgelaufen und erst im Tor stehen geblieben.', 'Freistoß über die Mauer, unter die Latte, ins Glück.',
  'Abgefälscht vom Pfosten und von einem Maulwurfshügel.', 'Flanke, Brust, Schuss, Jubel. Alles in zwei Sekunden.', 'Mit dem schwachen Fuß, wie er später zugab.', 'Der Ball sprang dreimal auf. Er blieb als Einziger ruhig.',
  'Ein Lupfer, so hoch, dass die Fans mitzählen konnten.'
];
export const TOR_KEINS = 'Die Jury fand diesmal keines. Sie bittet um mehr Auswahl.';

// ---------- Spieler der Saison ----------
// Einsätze, Tore (Verteidiger- und Torwarttore zählen mehr) und Stärke im Vergleich zur Mannschaft
export const SPIELER_WERT = { einsatz: 10, tor: { TW: 2, AB: 1.1, MF: 0.75, ST: 0.5 }, staerke: 1.4, jung: 1, jungBis: 20, mindestens: 0.4 };
export const SPIELER_GRUND = {
  tore: ['{spiele} Spiele, {tore} Tore. Die gegnerischen Torwarte kennen seinen Vornamen.', '{spiele} Spiele, {tore} Tore. Er trifft sogar beim Warmmachen.', '{tore} Tore in {spiele} Spielen. Das Tornetz hat Urlaub beantragt.'],
  torwart: ['{spiele} Spiele im Tor. Er hielt auch Bälle, die keiner mehr sehen wollte.', '{spiele} Spiele zwischen den Pfosten. Beide Pfosten loben ihn.'],
  abwehr: ['{spiele} Spiele in der Abwehr. An ihm kam nur der Platzwart vorbei.', '{spiele} Spiele hinten drin. Die Stürmer der Liga atmen auf, dass Pause ist.'],
  mitte: ['{spiele} Spiele im Mittelfeld. Er lief so viel, dass der Rasen Spuren hat.', '{spiele} Spiele im Mittelfeld. Ohne ihn wüsste der Ball nicht wohin.'],
  sturm: ['{spiele} Spiele im Sturm. Er war immer da, wo es wehtat.', '{spiele} Spiele ganz vorn. Die Verteidiger der Liga schicken ihm keine Weihnachtskarten.'],
  jung: ['Erst {alter} und schon {spiele} Spiele. Seine Mutter fährt ihn noch zum Training.', 'Mit {alter} Jahren schon {spiele} Spiele. Der Verein versteckt ihn vor Beratern.']
};

// ---------- Abschiede ----------
export const ABSCHIED = {
  ende: 'hört mit {alter} auf', ablauf: 'Vertrag läuft aus', bilanz: '{spiele} Spiele für uns, {tore}', keine: ['Niemand geht. Der Zeugwart muss keine Nummer abkratzen.', 'Alle bleiben. Die Abschiedsblumen bekommt der Platzwart.'], nie: 'kein Spiel für uns', mehr: 'und {n} weitere'
};

// ---------- Sonderausgabe ----------
// bild: gemalte Szene der Zeitung (kantersieg, sieg, remis, niederlage, debakel), zeile: Bildzeile
export const SONDER = {
  meisterAuf: { bild: 'kantersieg', zeile: 'Der Torwart wurde erst am nächsten Morgen wieder abgesetzt',
    titel: ['Meister und Aufsteiger! {ort} schläft heute nicht', '{verein} ist Meister und geht nach oben'],
    text: ['Platz 1, {punkte} Punkte, {siege} Siege: {verein} beendet die Saison ganz oben und spielt künftig in der {neu}. Der Marktbrunnen war kurz gesperrt, weil die halbe Mannschaft darin saß.'] },
  meister: { bild: 'kantersieg', zeile: 'Der Torwart wurde erst am nächsten Morgen wieder abgesetzt',
    titel: ['Meister! {verein} ist die Nummer eins', '{ort} feiert seinen Meister'],
    text: ['Platz 1 in der {liga}, {punkte} Punkte, {siege} Siege. Wer hätte das gedacht? Alle, sagen jetzt alle.'] },
  aufstieg: { bild: 'kantersieg', zeile: 'Ein Bild für das Vereinsheim, und zwar in Übergröße',
    titel: ['Aufstieg! {verein} spielt künftig in der {neu}', '{ort} geht nach oben'],
    text: ['Mit {punkte} Punkten und {tore} Toren steigt {verein} auf. Der Vorstand hat schon nachgesehen, wo die Gegner der nächsten Saison überhaupt liegen.'] },
  gerettet: { bild: 'sieg', zeile: 'Aufatmen auf dem Rasen, niemand muss umziehen',
    titel: ['Gerettet! {verein} bleibt in der Liga', 'Durchatmen in {ort}: Klassenerhalt'],
    text: ['Platz {platz}, {punkte} Punkte, und am letzten Spieltag zitterte sogar das Vereinswappen. {verein} bleibt in der {liga}. Die Apotheke meldet Rekordumsätze bei Kamillentee.'] },
  abstieg: { bild: 'debakel', zeile: 'Die Ente war als Einzige nicht enttäuscht',
    titel: ['Abstieg. {ort} trauert', '{verein} muss runter'],
    text: ['{punkte} Punkte waren zu wenig. {verein} verlässt die {liga}. Hunderte Fans blieben nach dem Abpfiff einfach stehen und klatschten. Der Platzwart sagt: Unten wächst auch Gras.'] },
  knapp: { bild: 'niederlage', zeile: 'Trost gibt es hier und morgen beim Bäcker',
    titel: ['So knapp! {verein} scheitert am letzten Spieltag', 'Ein Platz zum Weinen: {ort} verpasst sein Ziel'],
    text: ['Bis zum letzten Spieltag war alles drin, am Ende steht Platz {platz}.{fehltSatz} In der Kabine war es lange still. Dann sagte einer: Nächstes Jahr.'] },
  ziel: { bild: 'sieg', zeile: 'Zufriedene Gesichter, der Vorstand hat sogar gelächelt',
    titel: ['{verein} erreicht sein Saisonziel', 'Ziel geschafft: Platz {platz} für {ort}'],
    text: ['Platz {platz} mit {punkte} Punkten, verlangt war Platz {ziel}. Es war keine Saison für Heldenlieder, aber für ein ordentliches Grillfest reicht es.'] },
  mitte: { bild: 'remis', zeile: 'Es war eine Saison mit zwei Hälften und einer Pause',
    titel: ['Platz {platz}: {verein} beendet die Saison', 'Die Saison ist aus, {ort} macht Urlaub'],
    text: ['{punkte} Punkte, {siege} Siege, {tore} Tore: Platz {platz} in der {liga}. Verlangt war Platz {ziel}. Im Vereinsheim nennt man das solide, zumindest bis zum zweiten Getränk.'] },
  verfehlt: { bild: 'niederlage', zeile: 'Auch das Tor hatte sich mehr erhofft',
    titel: ['Nur Platz {platz}: {verein} bleibt unter Wert', 'Lange Gesichter in {ort}'],
    text: ['Platz {ziel} sollte es werden, Platz {platz} ist es. {punkte} Punkte aus {spiele} Spielen sind zu wenig. Der Vorstand sagt, er sei nicht böse, nur enttäuscht. Das ist schlimmer.'] }
};
