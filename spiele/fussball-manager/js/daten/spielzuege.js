// Minispiel „Der letzte Pass“: Spielzüge, Zahlen und Texte. Regeln in js/kern/spielzug.js, Bildschirm in js/szenen/spielzug.js.
// Der Platzausschnitt ist in 8 Spalten (0 bis 7, das Tor liegt rechts hinter Spalte 7) und 5 Reihen (0 bis 4) geteilt, wir greifen nach rechts an.
// wir: [Spalte, Reihe], der erste hat den Ball, pos = Wunschposition. sie: Startfelder der Verteidiger. Jeder Zug wird zufällig gespiegelt.
export const SPIELZUEGE = [
  { id: 'konter', name: 'Konter', ruf: 'Ballgewinn! Sie sind aufgerückt.', wir: [
    { pos: 'MF', f: [2, 2] }, { pos: 'ST', f: [3, 0] }, { pos: 'ST', f: [3, 3] }, { pos: 'MF', f: [1, 4] }], sie: [[4, 2], [4, 0], [5, 3], [6, 2]] },
  { id: 'doppelpass', name: 'Doppelpass', ruf: 'Kurz, kurz und durch!', wir: [
    { pos: 'MF', f: [3, 3] }, { pos: 'ST', f: [5, 2] }, { pos: 'MF', f: [4, 1] }, { pos: 'MF', f: [3, 4] }], sie: [[5, 3], [6, 2], [5, 1], [5, 4], [6, 3]] },
  { id: 'flanke', name: 'Über den Flügel', ruf: 'Außen ist Platz.', wir: [
    { pos: 'MF', f: [3, 1] }, { pos: 'MF', f: [4, 0] }, { pos: 'ST', f: [5, 2] }, { pos: 'ST', f: [5, 4] }], sie: [[5, 1], [6, 2], [6, 3], [6, 1], [5, 3]] },
  { id: 'steil', name: 'Durch die Mitte', ruf: 'Die Kette steht hoch. Steil!', wir: [
    { pos: 'MF', f: [2, 2] }, { pos: 'ST', f: [4, 3] }, { pos: 'ST', f: [4, 1] }, { pos: 'MF', f: [2, 4] }], sie: [[4, 2], [5, 1], [5, 3], [4, 4], [6, 2]] },
  { id: 'rueckpass', name: 'Von der Grundlinie', ruf: 'Bis zur Linie, dann zurücklegen!', wir: [
    { pos: 'MF', f: [4, 0] }, { pos: 'ST', f: [5, 2] }, { pos: 'MF', f: [3, 2] }, { pos: 'MF', f: [5, 4] }], sie: [[6, 0], [6, 1], [6, 3], [5, 1]] },
  { id: 'seitenwechsel', name: 'Seitenwechsel', ruf: 'Alle auf einer Seite. Drüben ist frei!', wir: [
    { pos: 'MF', f: [3, 0] }, { pos: 'MF', f: [4, 2] }, { pos: 'AB', f: [2, 4] }, { pos: 'ST', f: [5, 1] }], sie: [[5, 0], [5, 2], [6, 1], [6, 3], [6, 2]] }
];

export const ZUG = {
  spalten: 8, reihen: 5, feld: [8, 6],     // Felder und ihre Größe in Metern (ungefähr), danach rechnen Passwege und Schüsse
  zuege: 4, laeufe: 2,                     // so viele Züge, dann steht die Abwehr; so viele Mitspieler dürfen je Zug laufen
  lauf: 2, jaeger: 2,                      // so viele Felder je Zug: ein Mitspieler ohne Ball, der Jäger beim Gegner (alle anderen Gegner eins)
  imWeg: 2.2,                              // so nah (Meter) am Passweg steht ein Gegner im Weg, dann geht der Ball nur hoch
  pass: { flach: 0.99, hoch: 0.75, jeMeter: 0.008 }, // Sicherheit eines Passes, sinkt mit der Weite
  zweikampf: 0.55,                         // am Gegner vorbei nach vorn dribbeln
  schuss: { max: 3.5, weite: 9, block: 0.65, eng: 0.7, kopf: 0.6, min: 0.02, oben: 0.75 },
  einfluss: 0.03,                          // je Stärkepunkt über dem Gegner so viel besser (Tempo die Hälfte)
  chance: 1, jeSpiel: 2                    // so oft wird in einem besonderen Moment aus einer eigenen Großchance eine Szene, höchstens so viele je Spiel
};

// Was ein Mitspieler besonders gut kann: sein bester Wert im Kader (bei Gleichstand der erste hier). text steht in den Regeln.
export const STAERKEN = [
  { id: 'dribbler', wert: 'tec', name: 'Dribbler', zweikampf: 0.85, text: 'kommt meist am Gegner vorbei (Technik)' },
  { id: 'sprinter', wert: 'tmp', name: 'Sprinter', lauf: 3, text: 'läuft drei Felder statt zwei (Tempo)' },
  { id: 'spielmacher', wert: 'ueb', name: 'Spielmacher', hoch: 0.95, text: 'spielt auch hohe Pässe sicher (Übersicht)' },
  { id: 'kopfball', wert: 'kra', name: 'Kopfballstark', kopf: 1, text: 'macht aus hohen Bällen volle Torchancen (Kraft)' }
];
// Die Rollen der Gegner. Jeder folgt immer seiner Regel, deshalb kann man mehrere Züge vorausdenken.
export const ROLLEN = {
  jaeger: { name: 'Jäger', text: 'läuft immer zum Ball, zwei Felder weit' },
  mann: { name: 'Manndecker', text: 'folgt seinem Mann (dünne Linie), ein Feld weit' },
  chef: { name: 'Abwehrchef', text: 'schließt die Mitte zwischen Ball und Tor' }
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
