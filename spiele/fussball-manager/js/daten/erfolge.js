// Rekorde und Erfolge: Namen, Texte und Belohnungen. Die Bedingungen stehen in kern/rekorde.js.
// belohnung: Wirkung wie bei Ereignissen (kasse wächst mit der Liga, fans, ruf, vertrauen).
// ereignis: danach kommt ein besonderes Ereignis mit Entscheidung (daten/medien.js, sonder: true).
// Namen höchstens 20 Zeichen (Post-Titel „Erfolg: …“), Texte höchstens 30 Zeichen (eine Zeile auf der Karte).

export const ERFOLGE = [
  { id: 'erster_sieg', name: 'Erster Dreier', text: 'Erstes Pflichtspiel gewonnen', belohnung: { umsatz: 500, fans: 1 } },
  { id: 'zu_null', name: 'Die Null steht', text: 'Ein Spiel ohne Gegentor', belohnung: { umsatz: 300 } },
  { id: 'schuetzenfest', name: 'Schützenfest', text: 'Mit 5 Toren Vorsprung gesiegt', belohnung: { fans: 2 } },
  { id: 'serie', name: 'Siegesserie', text: 'Fünfmal in Folge gewinnen', belohnung: { umsatz: 1000, fans: 2 } },
  { id: 'bollwerk', name: 'Bollwerk', text: '10 Pflichtspiele ungeschlagen', belohnung: { umsatz: 1500, ruf: 2 } },
  { id: 'herbstmeister', name: 'Herbstmeister', text: 'Platz 1 nach der Hinrunde', belohnung: { umsatz: 2000, fans: 3 }, ereignis: 'herbstfest' },
  { id: 'torjaeger', name: 'Torjäger', text: 'Ein Spieler mit 10 Saisontoren', belohnung: { fans: 2 }, ereignis: 'kanone' },
  { id: 'meister', name: 'Meisterschale', text: 'Eine Liga gewinnen', belohnung: { umsatz: 5000, ruf: 5 }, ereignis: 'meisterfeier' },
  { id: 'aufstieg', name: 'Aufstieg', text: 'In die nächste Liga aufsteigen', belohnung: { umsatz: 3000, fans: 4 }, ereignis: 'aufstiegsgeschenk' },
  { id: 'ganz_oben', name: 'Ganz oben', text: 'In der 1. Liga ankommen', belohnung: { ruf: 5, fans: 5 } },
  { id: 'pokalschreck', name: 'Pokalschreck', text: 'Im Pokal höhere Liga schlagen', belohnung: { umsatz: 1000, fans: 3 } },
  { id: 'pokalsieg', name: 'Pokalsieger', text: 'Den Verbandspokal gewinnen', belohnung: { umsatz: 4000, ruf: 4 }, ereignis: 'pokalparty' },
  { id: 'volles_haus', name: 'Volles Haus', text: '1.000 Zuschauer im Heimspiel', belohnung: { umsatz: 1000 }, ereignis: 'bauangebot' },
  { id: 'schatzmeister', name: 'Schatzmeister', text: 'Eine prall gefüllte Kasse', belohnung: { vertrauen: 5 } },
  { id: 'hundert', name: 'Hundert Spiele', text: '100 Pflichtspiele als Trainer', belohnung: { ruf: 3, vertrauen: 3 } },
  { id: 'treue', name: 'Vereinstreue', text: '5 Saisons beim selben Verein', belohnung: { vertrauen: 5, fans: 3 } },
  { id: 'neuanfang', name: 'Neuanfang', text: 'Zum ersten Mal Verein wechseln', belohnung: { ruf: 1 } },
  { id: 'urgestein', name: 'Urgestein', text: '10 Saisons als Trainer', belohnung: { ruf: 5 } }
];

// Schwellen der Erfolge (zum Feintunen an einer Stelle)
export const ERFOLG_WERTE = {
  schuetzenfest: 5, serie: 5, bollwerk: 10, torjaeger: 10, zuschauer: 1000, kasse: 70000, hundert: 100, treue: 5, urgestein: 10
};

// Rekorde in der Reihenfolge der Ruhmeshalle. Titel höchstens 24 Zeichen.
export const REKORDE = [
  ['sieg', 'Höchster Sieg'],
  ['niederlage', 'Höchste Niederlage'],
  ['siegserie', 'Längste Siegesserie'],
  ['ungeschlagen', 'Längste Serie ungeschl.'],
  ['punkte', 'Meiste Punkte (Saison)'],
  ['tore', 'Meiste Tore (Saison)'],
  ['torjaeger', 'Bester Torjäger (Saison)'],
  ['zuschauer', 'Zuschauerrekord'],
  ['kauf', 'Teuerster Einkauf'],
  ['verkauf', 'Teuerster Verkauf']
];
