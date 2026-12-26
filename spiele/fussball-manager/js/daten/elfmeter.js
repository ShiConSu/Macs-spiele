// Elfmeterschießen im Pokal zum Selberspielen: Zahlen und Texte. Regeln in kern/elfmeter.js.
// Punkte im Tor: x von -1 (linker Pfosten) bis 1 (rechter Pfosten), y von 0 (Rasen) bis 1 (Latte), alles vom Schützen aus gesehen.
// Gemalte Torwartposen: x, y ist der Bildpunkt, der am Ort der Figur liegt (Füße, im Flug die Mitte der Handschuhe), fuss die Mitte der Füße im Flug, griff die Höhe der gestreckten Handschuhe in Spielpixeln
export const FIGURMASS = 0.5; // Spielpixel je Bildpunkt
export const POSEN = {
  bereit: { x: 194, y: 447 }, streckt: { x: 122, y: 488, griff: 226 },
  flach: { x: 473, y: 92, fuss: [41.5, 241.7] }, hoch: { x: 374.6, y: 64.1, fuss: [51.6, 397.5] }
};
// Einzelner Elfmeter im eigenen Spiel, in der Liga und im Pokal: Dieser Anteil der Großchancen endet mit einem Foul im Strafraum (rund einer in drei Spielen, mit harter Gangart mehr).
// quote: So oft trifft der Schütze, wenn der Co-Trainer übernimmt, ungefähr wie bei einem normalen Spieler. Ab Minute spaet zählt bei knappem Stand die Nervenstärke. merkt: so viele alte Elfmeter des gegnerischen Torwarts sind bekannt.
export const STRAFSTOSS = { anteil: 0.04, quote: 0.66, spaet: 80, merkt: 5 };
export const ELFER = {
  tor: [384, 297],                          // halbe Breite und Höhe des Tors in Spielpixeln, damit Abstände stimmen
  mitte: 0.33, rand: 0.025,                 // bis hier zählt ein Schuss als Mitte; so nah am Rahmen trifft er Pfosten oder Latte
  // Eigener Schuss: Erst legt ein Klick das Ziel fest, dann lädt Halten die Kraft in ladezeit Sekunden. Der grüne Bereich liegt um gut.um und wächst mit der Sicherheit des Schützen von gut.eng (ab Sicherheit gut.ab) um gut.je bis höchstens gut.weit. Darüber steigt der Ball
  ladezeit: 0.65, gut: { um: 0.76, eng: 0.045, ab: 0.32, je: 0.42, weit: 0.18 }, steigt: 8,
  wackeln: [66, 110],                       // Ausschlag in Pixeln: beim sichersten Schützen, dazu beim unsichersten
  // Gehalten ist genau, was Handschuhe oder Körper berühren. Alle Längen in Pixeln
  ball: 12,                                 // halber Ball
  sie: { hand: 135, seite: [0.68, 0.09], hoehe: 0.17, weich: 2.5, fest: 0.7, sauber: 0.6 }, // ihr Torwart: Reichweite der Handschuhe, wohin er greift (Mitte, Streuung) und wie er sich in der Höhe verschätzt; bei weichen Schüssen kommt er weiter, bei festen und sauberen kürzer
  // Schuss des Gegners: Reichweite unserer Handschuhe, Anlauf in Sekunden, bis genau zu spät ist noch pünktlich, danach kommt er nicht mehr ganz hin; wer zu früh springt, wird ausgeguckt
  hand: 86, anlauf: [1, 1.35], genau: 0.07, spaet: 0.28, frueh: 0.18, fehl: 0.09,
  bleibt: 0.16, gemerkt: 0.22,             // Torwart bleibt stehen; so viel öfter nach jedem Schuss in die Mitte
  zeichen: 0.78, notiz: 0.75,                // so oft stimmt das ehrliche Zeichen des Torwarts, so oft die Notiz über den Schützen
  druck: 0.2,                               // so viel Sicherheit kostet ein Schuss, der alles entscheiden kann
  sicherheit: 0.07,                        // je Wertpunkt über dem Schnitt beider Mannschaften
  muede: 35,                                // unter dieser Kondition mag keiner mehr anlaufen
  torwart: 0.02                             // Haltewert je Wertpunkt über dem Schnitt beider Torleute
};
// Was der Charakter am Punkt ausmacht: sicher immer, druck als Faktor auf ELFER.druck. bild: Haltung in der Schützenwahl
export const TYPEN = {
  anfuehrer: { bild: 0, sicher: 0.06, druck: 0.5, sprueche: ['Gib her, ich mach das.', 'Ich schieße. Keine Diskussion.'] },
  heisssporn: { bild: 5, sicher: 0, druck: 1, sprueche: ['Den hau ich durchs Netz!', 'Lass mich, ich bin gerade richtig sauer!'] },
  ruhepol: { bild: 1, sicher: 0, druck: 0, sprueche: ['Elfmeter? Ach ja. Von mir aus.', 'Ich hatte eh nichts anderes vor.'] },
  training: { bild: 4, sicher: -0.06, druck: 1.3, sprueche: ['Im Training treffe ich immer. Zählt das?', 'Aua. Genau jetzt. So ein Pech.'] },
  edeljoker: { bild: 3, sicher: 0, druck: 1, sprueche: ['Ich wäre eigentlich lieber auf der Bank.', 'Wer, ich? Ich bin doch nur der Ersatz.'] },
  nerven: { bild: 2, sicher: -0.02, druck: 2.2, sprueche: ['Gleich am Anfang ja. Später: bitte nicht!', 'Ist das Tor kleiner geworden?'] },
  platzhirsch: { bild: 6, sicher: 0.02, druck: 1, sprueche: ['Die Frage ist nur, in welche Ecke.', 'Moment, erst sitzt die Frisur.'] },
  terrier: { bild: 5, sicher: 0, druck: 0.8, sprueche: ['Ich schieß und lauf gleich hinterher!', 'Notfalls beiß ich ihn rein.'] },
  lunge: { bild: 0, sicher: 0, druck: 0.8, sprueche: ['Darf ich auch zweimal?', 'Endlich! Ich bin gerade erst warm.'] },
  riecher: { bild: 6, sicher: 0.08, druck: 0.8, sprueche: ['Elf Meter? So weit weg stehe ich sonst nie.', 'Tor ist Tor. Mach ich.'] },
  sonst: { bild: 1, sicher: 0, druck: 1, sprueche: ['Wenn sonst keiner will.', 'Ich kann es ja mal versuchen.'] },
  muede: { bild: 7, sprueche: ['Kann den Ball jemand für mich tragen?', 'Ich schieße. Aber ich laufe nicht an.'] }
};
// Notiz des Torwarttrainers über gegnerische Schützen: gucker schaut in seine Ecke, taeuscher in die falsche, bei neu weiß man es nicht
export const NOTIZEN = {
  gucker: ['Schaut dahin, wo er hinschießt.', 'Kann nicht lügen, auch nicht mit den Augen.'],
  taeuscher: ['Schaut immer in die falsche Ecke.', 'Alter Fuchs. Blick links heißt rechts.'],
  neu: ['Sein Blick? Keine Ahnung, nie gesehen.', 'Blick nicht notiert, Stift war leer.']
};
export const ELFERTEXTE = {
  tor: ['Drin! {schuetze} trifft {ecke}.', 'Tor! {schuetze} lässt {keeper} keine Chance.', 'Der sitzt! {schuetze} dreht jubelnd ab.'],
  gehalten: ['Gehalten! {keeper} hat die Ecke geahnt.', '{keeper} ist da! Kein Tor für {schuetze}.'],
  fuss: ['Mit dem Fuß! {keeper} war schon unterwegs und wehrt trotzdem ab.'],
  pfosten: ['Pfosten! {schuetze} rauft sich die Haare.', 'An den Pfosten! Das Tor wackelt noch.'],
  latte: ['Latte! {schuetze} kann es nicht fassen.', 'An die Latte! Da fehlten zwei Fingerbreit.'],
  daneben: ['Vorbei! Der Ball von {schuetze} ist noch unterwegs.', 'Daneben! {schuetze} schaut den Rasen vorwurfsvoll an.', '{schuetze} trifft die Eckfahne. Leider zählt die nicht.']
};
export const ECKEN = { '-1': 'links', 0: 'mitten hinein', 1: 'rechts' };
