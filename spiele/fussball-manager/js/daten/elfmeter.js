// Elfmeterschießen im Pokal zum Selberspielen: Zahlen und Texte. Regeln in kern/elfmeter.js.
// Ecken: Spalte -1 links, 0 Mitte, 1 rechts (vom Schützen aus gesehen), hoch ja/nein.
export const ELFER = {
  halten: { flach: 0.72, hoch: 0.3, mitteFlach: 0.92, mitteHoch: 0.6 }, // wenn der Torwart in derselben Spalte ist
  fuss: 0.06,                                                           // Schuss in die Mitte, der Torwart springt weg: Er hält noch mit dem Fuß
  daneben: { flach: 0.07, hoch: 0.2, mitteFlach: 0.02, mitteHoch: 0.1 }, // bei einem mittelsicheren Schützen
  bleibt: 0.16, gemerkt: 0.22,                                          // Torwart bleibt stehen; so viel öfter nach jedem Schuss in die Mitte
  zeichen: 0.78, notiz: 0.75,                                            // so oft stimmt das ehrliche Zeichen des Torwarts, so oft die Notiz über den Schützen
  druck: 0.12,                                                          // so viel Sicherheit kostet ein Schuss, der alles entscheiden kann
  sicherheit: 0.045,                                                    // je Wertpunkt über dem Schnitt beider Mannschaften
  muede: 35,                                                            // unter dieser Kondition mag keiner mehr anlaufen
  torwart: 0.02                                                         // Haltewert je Wertpunkt über dem Schnitt beider Torleute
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
  daneben: ['Drüber! Der Ball von {schuetze} ist noch unterwegs.', 'Daneben! {schuetze} schaut den Rasen vorwurfsvoll an.', '{schuetze} trifft die Eckfahne. Leider zählt die nicht.']
};
export const ECKEN = { '-1': 'links', 0: 'in die Mitte', 1: 'rechts' };
