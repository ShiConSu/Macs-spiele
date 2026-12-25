// Minispiel „Der letzte Pass“: Spielzüge, Zahlen und Texte. Regeln in js/kern/spielzug.js, Bildschirm in js/szenen/spielzug.js.
// Der Platzausschnitt ist 64 Einheiten lang und 30 breit, wir greifen nach rechts an, das Tor steht bei x = 64 zwischen y = 12 und 18.
// wir: der erste hat den Ball. pos = Wunschposition, x/y = Start, lauf = Wegpunkte ohne Ball. sie: Startplätze der Verteidiger.
// Jeder Zug wird zufällig gespiegelt und leicht verschoben, die Zuordnung der Verteidiger wechselt.
export const SPIELZUEGE = [
  { id: 'konter', name: 'Konter', ruf: 'Ballgewinn! Sie sind aufgerückt.', wir: [
    { pos: 'MF', x: 14, y: 15 }, { pos: 'ST', x: 24, y: 6, lauf: [[44, 5], [54, 11]] }, { pos: 'ST', x: 26, y: 20, lauf: [[46, 21], [55, 17]] }, { pos: 'MF', x: 12, y: 25, lauf: [[34, 26], [52, 24]] }],
    sie: [[31, 9], [33, 18], [27, 24]] },
  { id: 'doppelpass', name: 'Doppelpass', ruf: 'Kurz, kurz und durch!', wir: [
    { pos: 'MF', x: 32, y: 17 }, { pos: 'ST', x: 44, y: 14, lauf: [[45, 11], [54, 13]] }, { pos: 'MF', x: 36, y: 6, lauf: [[48, 5], [55, 9]] }, { pos: 'MF', x: 33, y: 26, lauf: [[45, 25], [53, 20]] }],
    sie: [[39, 17], [48, 13], [47, 7], [46, 22]] },
  { id: 'flanke', name: 'Über den Flügel', ruf: 'Außen ist Platz.', wir: [
    { pos: 'MF', x: 36, y: 10 }, { pos: 'MF', x: 40, y: 3, lauf: [[52, 2], [57, 4]] }, { pos: 'ST', x: 46, y: 17, lauf: [[52, 15], [58, 14]] }, { pos: 'ST', x: 44, y: 25, lauf: [[52, 22], [57, 19]] }],
    sie: [[42, 11], [49, 5], [50, 15], [50, 21]] },
  { id: 'steil', name: 'Durch die Mitte', ruf: 'Die Kette steht hoch. Steil!', wir: [
    { pos: 'MF', x: 26, y: 13 }, { pos: 'ST', x: 38, y: 17, lauf: [[42, 19], [55, 16]] }, { pos: 'ST', x: 37, y: 9, lauf: [[42, 6], [54, 11]] }, { pos: 'MF', x: 28, y: 23, lauf: [[38, 24], [50, 23]] }],
    sie: [[33, 14], [41, 11], [41, 18], [40, 24]] },
  { id: 'rueckpass', name: 'Von der Grundlinie', ruf: 'Bis zur Linie, dann zurücklegen!', wir: [
    { pos: 'MF', x: 47, y: 4 }, { pos: 'ST', x: 52, y: 15, lauf: [[57, 13], [58, 16]] }, { pos: 'MF', x: 40, y: 15, lauf: [[48, 16], [51, 14]] }, { pos: 'MF', x: 42, y: 24, lauf: [[52, 23], [56, 20]] }],
    sie: [[52, 6], [56, 12], [55, 18], [48, 13]] },
  { id: 'seitenwechsel', name: 'Seitenwechsel', ruf: 'Alle auf einer Seite. Drüben ist frei!', wir: [
    { pos: 'MF', x: 34, y: 6 }, { pos: 'MF', x: 37, y: 16, lauf: [[44, 15], [51, 16]] }, { pos: 'AB', x: 35, y: 27, lauf: [[48, 27], [56, 23]] }, { pos: 'ST', x: 47, y: 10, lauf: [[50, 12], [57, 13]] }],
    sie: [[39, 7], [44, 12], [50, 9], [49, 18]] }
];

export const ZUG = {
  laenge: 64, breite: 30, tor: [12, 18],
  anlauf: 1.4,                             // Sekunden zum Schauen, bevor sich alle bewegen
  zeitlupe: 0.62,                          // die Szene läuft langsamer als echt, damit Zeit zum Hinsehen bleibt
  dauer: 9,                                // danach ist der Angriff vorbei
  paesse: 3,                               // so viele Pässe höchstens
  lauf: 5.4, mitBall: 2.2, gegner: 2.8, stellen: 3.6, torwart: 2.6, schlaefer: .4, // Einheiten je Sekunde
  flach: 21, hoch: 16, hochAb: 17,         // Tempo des Balls; ab dieser Weite fliegt der Pass hoch
  abfangen: 0.7, zweikampf: 1.1,         // so nah muss ein Gegner an den Ball kommen
  streuung: 0.55, annahme: 2.4,             // Ungenauigkeit weiter Pässe, so weit reicht der Fuß des Empfängers
  schuss: { max: 2.9, weite: 9, block: 0.66, eng: 0.8, kopf: 0.85, twLuecke: 0.16, min: 0.03, oben: 0.88 },
  einfluss: 0.03,                          // je Stärkepunkt über dem Gegner so viel besser (Tempo die Hälfte)
  chance: 1, jeSpiel: 2                    // so oft wird in einem besonderen Moment aus einer eigenen Großchance eine Szene, höchstens so viele je Spiel
};

// Warum gerade jetzt? Eine Szene gibt es nur in diesen Momenten, der erste passende zählt. zuege: was das Team dafür einstudiert hat.
// Wann ein Moment gilt, steht in momentVon (js/kern/spieltag.js). {neu} ist der eben eingewechselte Gegner, {rest} die Zeit bis zum Abpfiff, {fehlt} heißt „zum Sieg“ oder „zum Ausgleich“.
export const MOMENTE = [
  { id: 'rot', titel: 'Überzahl!', zuege: ['seitenwechsel', 'doppelpass', 'flanke'], text: 'Platzverweis beim Gegner. Hinten fehlt ein Mann, und noch hat keiner seinen Platz übernommen.' },
  { id: 'wechsel', titel: 'Der Neue schwimmt', zuege: ['flanke', 'steil', 'doppelpass', 'seitenwechsel'], text: '{neu} ist gerade erst eingewechselt und sucht noch seinen Gegenspieler. Neben ihm ist Platz!' },
  { id: 'antwort', titel: 'Sofort zurückschlagen', zuege: ['steil', 'konter', 'doppelpass'], text: 'Eben haben sie getroffen und sind mit dem Kopf noch beim Jubeln. Jetzt ist die beste Zeit für die Antwort.' },
  { id: 'deckel', titel: 'Mach den Deckel drauf', zuege: ['konter', 'steil'], text: 'Noch {rest}, ihr führt mit einem Tor. Der Gegner wirft alles nach vorn, hinten ist offen.' },
  { id: 'schluss', titel: 'Jetzt oder nie', zuege: ['flanke', 'rueckpass', 'seitenwechsel'], text: 'Noch {rest}, {fehlt} fehlt ein Tor. Viele Angriffe kommen nicht mehr.' },
  { id: 'anpfiff', titel: 'Sie schlafen noch', zuege: ['steil', 'seitenwechsel', 'doppelpass'], text: 'Die zweite Halbzeit läuft erst ein paar Minuten, und der Gegner ist gedanklich noch in der Kabine.' }
];
export const MOMENT = { rot: 12, wechsel: 6, antwort: 6, schluss: 75, anpfiff: 53 }; // Minuten: so lange gilt der Moment, ab wann die Schlussphase beginnt

// Sätze für den Ticker, je nachdem, wie die Szene ausgeht. {spieler} schießt, {vorlage} gab den letzten Pass, {gegner} ist der Mann am Ball beim Gegner.
export const ZUGTEXTE = {
  vorlage: ['Vorlage: {vorlage}. Genau so war das an der Tafel aufgemalt.', 'Den Pass von {vorlage} konnte man rahmen.', '{vorlage} legt auf und tut so, als wäre das nichts.'],
  parade: ['{spieler} zieht ab, aber der Keeper taucht ab und hält!', 'Der Keeper lenkt den Schuss von {spieler} um den Pfosten.'],
  daneben: ['{spieler} kommt zum Abschluss, knapp vorbei!', '{spieler} hält drauf. Der Ball fliegt in den Fangzaun.'],
  abgefangen: ['{gegner} riecht den Pass und geht dazwischen.', 'Der Pass kommt nicht an, {gegner} hat aufgepasst.'],
  gestellt: ['{spieler} zögert zu lange, {gegner} nimmt ihm den Ball ab.', '{gegner} stellt {spieler} und klärt.'],
  vorbei: ['Der Angriff versandet. Zu viele Ideen, kein Schuss.']
};
