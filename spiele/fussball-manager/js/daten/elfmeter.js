// Elfmeterschießen im Pokal zum Selberspielen: Zahlen und Texte. Regeln in kern/elfmeter.js.
// Punkte im Tor: x von -1 (linker Pfosten) bis 1 (rechter Pfosten), y von 0 (Rasen) bis 1 (Latte), alles vom Schützen aus gesehen.
export const ELFER = {
  tor: [384, 288],                          // halbe Breite und Höhe des Tors in Spielpixeln, damit Abstände stimmen
  mitte: 0.33, rand: 0.025,                 // bis hier zählt ein Schuss als Mitte; so nah am Rahmen trifft er Pfosten oder Latte
  // Eigener Schuss: halten lädt die Kraft in ladezeit Sekunden, gut ist [von, bis], darüber steigt der Ball und das Fadenkreuz wackelt stärker
  ladezeit: 1, gut: [0.6, 0.85], steigt: 1.6, wild: 14,
  wackeln: [56, 110],                       // Ausschlag in Pixeln: beim sichersten Schützen, dazu beim unsichersten
  griff: { seite: [0.56, 0.34, 0.52, 0.66], mitte: [0, 0.42, 0.36, 0.75], sicher: 1.5, ferne: 0.55, kraft: 0.8, sauber: 0.5 }, // Torwart: Mittelpunkt x, y und Reichweite x, y; je weiter weg und je fester, desto schwerer
  zentral: [0.7, 2],                      // Schuss neben die Mitte, Torwart woanders: Näher an der Mitte als der erste Wert kommt er noch hin, je näher, desto öfter
  fuss: 0.06,                               // Schuss in die Mitte, der Torwart springt weg: Er hält noch mit dem Fuß
  // Schuss des Gegners: Reichweite der Handschuhe in Pixeln, Anlauf in Sekunden, genau bis zu so vielen Sekunden, danach lässt die Reichweite nach; wer zu früh springt, wird ausgeguckt
  hand: 136, anlauf: [1, 1.35], genau: 0.07, spaet: 0.28, frueh: 0.18, fehl: 0.09,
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
