// Rekorde und Erfolge: Namen und Texte. Erfolge sind reine Sammelstücke ohne Belohnung,
// damit sie die Spielbalance nicht verändern. Die Bedingungen stehen in kern/rekorde.js.
// Namen höchstens 20 Zeichen (Post-Titel „Erfolg: …“), Texte höchstens 30 Zeichen (eine Zeile auf der Karte).

export const ERFOLGE = [
  { id: 'erster_sieg', name: 'Erster Dreier', text: 'Erstes Pflichtspiel gewonnen' },
  { id: 'zu_null', name: 'Die Null steht', text: 'Ein Spiel ohne Gegentor' },
  { id: 'schuetzenfest', name: 'Schützenfest', text: 'Mit 5 Toren Vorsprung gesiegt' },
  { id: 'serie', name: 'Siegesserie', text: 'Fünfmal in Folge gewinnen' },
  { id: 'bollwerk', name: 'Bollwerk', text: '10 Pflichtspiele ungeschlagen' },
  { id: 'herbstmeister', name: 'Herbstmeister', text: 'Platz 1 nach der Hinrunde' },
  { id: 'torjaeger', name: 'Torjäger', text: 'Ein Spieler mit 10 Saisontoren' },
  { id: 'meister', name: 'Meisterschale', text: 'Eine Liga gewinnen' },
  { id: 'aufstieg', name: 'Aufstieg', text: 'In die nächste Liga aufsteigen' },
  { id: 'ganz_oben', name: 'Ganz oben', text: 'In der Landesliga ankommen' },
  { id: 'pokalschreck', name: 'Pokalschreck', text: 'Im Pokal höhere Liga schlagen' },
  { id: 'pokalsieg', name: 'Pokalsieger', text: 'Den Verbandspokal gewinnen' },
  { id: 'volles_haus', name: 'Volles Haus', text: '1.000 Zuschauer im Heimspiel' },
  { id: 'schatzmeister', name: 'Schatzmeister', text: '250.000 € in der Kasse' },
  { id: 'hundert', name: 'Hundert Spiele', text: '100 Pflichtspiele als Trainer' },
  { id: 'treue', name: 'Vereinstreue', text: '5 Saisons beim selben Verein' },
  { id: 'neuanfang', name: 'Neuanfang', text: 'Zum ersten Mal Verein wechseln' },
  { id: 'urgestein', name: 'Urgestein', text: '10 Saisons als Trainer' }
];

// Schwellen der Erfolge (zum Feintunen an einer Stelle)
export const ERFOLG_WERTE = {
  schuetzenfest: 5, serie: 5, bollwerk: 10, torjaeger: 10, zuschauer: 1000, kasse: 250000, hundert: 100, treue: 5, urgestein: 10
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
