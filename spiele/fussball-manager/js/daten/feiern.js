// Feiern und Spielende: Texte und Folgen. Regeln stehen in js/kern/feiern.js, die Bildschirme in js/szenen/Feier.js und Finale.js.
// Platzhalter: {verein}, {ort}, {liga} (neue Liga nach dem Aufstieg), {alt} (Liga der Saison), {held} (bester Torschütze), {kapitaen}, {tage}.
// Neue Sprüche einfach anfügen, sie kommen der Reihe nach dran.

// Der Moment, in dem es feststeht: Fans stürmen den Platz
export const MOMENT = {
  meister: { ruf: 'MEISTER!', banner: 'Meister der {alt}!',
    saetze: ['Die Fans klettern über die Bande. Der Platzwart gibt den Rasen verloren.', 'Wildfremde Menschen liegen sich in den Armen. Einer davon ist der Busfahrer.', 'Der Stadionsprecher hat keine Stimme mehr. Er spricht trotzdem weiter.', 'Irgendwer hat das Tornetz als Andenken eingepackt.'],
    zeitung: ['{verein} ist Meister der {alt}', 'Meister! {ort} steht kopf', 'Niemand holt {verein} mehr ein'] },
  aufstieg: { ruf: 'AUFSTIEG!', banner: 'Der Aufstieg ist sicher!',
    saetze: ['Der Platz ist voll, die Bratwurst ist aus. Schöner kann ein Samstag nicht sein.', 'Der Co-Trainer weint. Er sagt, es sei der Grillrauch.', 'Der Zeugwart wird geduscht. Er hatte sich darauf nicht vorbereitet.', 'Die Eckfahne geht von Hand zu Hand und kommt nicht mehr zurück.'],
    zeitung: ['{verein} steigt auf', 'Aufstieg perfekt: {ort} feiert bis in die Nacht', 'Geschafft! {verein} spielt künftig höher'] },
  klasse: { ruf: 'GERETTET!', banner: '',
    saetze: ['Klassenerhalt am letzten Spieltag. In der Kabine sitzen alle da und atmen einfach.', 'Der Buchhalter legt den Taschenrechner weg und umarmt den Torwart.', 'Gezittert, gerechnet, gerettet. Der Vorstand braucht jetzt einen Kamillentee.'],
    zeitung: ['{verein} rettet sich am letzten Spieltag', 'Aufatmen in {ort}: Klassenerhalt geschafft'] }
};
export const VORHER = ['Am letzten Spieltag geschafft', 'Einen Spieltag vor Schluss steht es fest', '{tage} Spieltage vor Schluss steht es fest'];

// Die Feier danach: Titel, Text und drei Antworten mit kleinen Folgen. moral wirkt auf den Start der neuen Saison, beim Pokal sofort.
export const FEIERN = {
  dorf: { titel: 'Umzug durchs Dorf', text: 'Die Mannschaft steht auf dem Traktoranhänger, die Blaskapelle spielt drei Lieder, und zwar immer dieselben. Ganz {ort} winkt. Die {liga} ruft!',
    wahl: [
      { name: 'Festzelt für alle', wirkung: { kasse: -400, fans: 5 }, folge: 'Das Zelt ist voll. {held} zapft, {kapitaen} singt. Beides kann man lernen.', zeitung: '{ort} feiert den Aufstieg im Festzelt' },
      { name: 'Empfang beim Bürgermeister', wirkung: { vertrauen: 4, fans: 2 }, folge: 'Die Rede dauert 48 Minuten. Der Vorstand strahlt, das Buffet wird kalt.', zeitung: 'Bürgermeister empfängt den Aufsteiger {verein}' },
      { name: 'Prämie für die Mannschaft', wirkung: { umsatz: -1500, moral: 1.05 }, folge: 'Die Umschläge gehen herum. {kapitaen} verspricht: Nächstes Jahr laufen alle noch mehr.' }
    ] },
  stadt: { titel: 'Autokorso zum Rathaus', text: 'Hupen, Fahnen, kein Durchkommen. Der Rathausplatz in {ort} ist voll bis zur letzten Laterne. Nächste Saison heißt es: {liga}!',
    wahl: [
      { name: 'Rathausbalkon', wirkung: { vertrauen: 4, fans: 3 }, folge: '{kapitaen} winkt vom Balkon, {held} verliert dabei einen Schuh. Er wird Museumsstück.', zeitung: 'Tausende feiern {verein} vor dem Rathaus' },
      { name: 'Fanfest am Stadion', wirkung: { kasse: -500, fans: 6 }, folge: 'Bis Mitternacht wird gesungen. Die Nachbarn singen irgendwann mit.', zeitung: 'Fanfest am Stadion: {ort} tanzt' },
      { name: 'Prämie für die Mannschaft', wirkung: { umsatz: -2000, moral: 1.05 }, folge: 'Die Spieler freuen sich und versprechen, in Form aus dem Urlaub zu kommen.' }
    ] },
  meister: { titel: 'Meisterfeier', text: 'Platz 1 in der {alt}! Der Pokal wandert durch die Kabine, und in {ort} fragt niemand, ob morgen Montag ist.',
    wahl: [
      { name: 'Rathausbalkon', wirkung: { vertrauen: 4, fans: 3 }, folge: 'Die Bürgermeisterin hält eine viel zu lange Rede. {kapitaen} kürzt sie mit einer Dusche ab.', zeitung: 'Meisterempfang: {verein} auf dem Rathausbalkon' },
      { name: 'Autokorso mit den Fans', wirkung: { kasse: -500, fans: 6 }, folge: 'Hupen bis in die Nacht. {held} steht im Schiebedach und winkt auch den Ampeln.', zeitung: 'Meister! Autokorso legt {ort} lahm' },
      { name: 'Prämie für die Mannschaft', wirkung: { umsatz: -2000, moral: 1.05 }, folge: 'Die Mannschaft bedankt sich und startet hochmotiviert in die neue Saison.' }
    ] },
  pokal: { titel: 'Pokalparty', text: 'Der Pokal gehört {verein}! Die Fans möchten ihn einmal anfassen. Der Vorstand hat Angst um das gute Stück.',
    wahl: [
      { name: 'Pokal-Tag für alle', wirkung: { fans: 5 }, folge: 'Hunderte Fotos mit dem Pokal. Er übersteht alles, bis auf eine kleine Delle.', zeitung: 'Pokal zum Anfassen: Fans stürmen das Vereinsheim' },
      { name: 'Runde durch die Stadt', wirkung: { kasse: -300, fans: 3, moral: 1.03 }, folge: 'In jeder Wirtschaft ein Foto. Am Ende fehlt nur der Deckel, er lag im Bus.' },
      { name: 'Sicher in die Vitrine', wirkung: { vertrauen: 3 }, folge: 'Der Pokal glänzt hinter Glas. Der Vorstand schläft ruhig.' }
    ] }
};

// Pokal heben: Halten lässt den Jubel steigen, am besten lässt man auf dem Höhepunkt los. Scheitern kann man nicht.
export const HEBEN = {
  anstieg: 2.4,                        // Sekunden bis zum Höhepunkt
  ende: 3.6,                           // danach geht der Pokal von allein nach oben
  tippen: 0.4,                         // kürzer ist nur getippt und zählt nicht
  stufen: [ // ab: Güte von 0 bis 1, fans: Zugabe
    { ab: 0.88, fans: 3, text: 'Perfekter Moment! Das Stadion bebt.' },
    { ab: 0.55, fans: 2, text: 'Was für ein Jubel!' },
    { ab: 0, fans: 1, text: 'Hoch damit! Gefeiert wird trotzdem.' }
  ]
};

// Ehrentitel auf der Urkunde, wenn die 1. Liga gewonnen ist. Die Bedingungen stehen in kern/feiern.js.
export const EHRENTITEL = [
  { id: 'treu', name: 'Ein Verein, ein Leben', text: 'Nie den Verein gewechselt' },
  { id: 'jugend', name: 'Jugendförderer', text: 'Drei Eigengewächse in der Meisterelf' },
  { id: 'pokal', name: 'Pokalschreck', text: 'Drei Pokalsiege' },
  { id: 'blitz', name: 'Blitzkarriere', text: 'Aus der Kreisliga zum Titel in zwölf Saisons' },
  { id: 'steh', name: 'Stehaufmännchen', text: 'Nach Abstieg oder Entlassung trotzdem Meister' }
];
export const EHREN = { jugend: 3, pokal: 3, blitz: 12, standard: { name: 'Meistertrainer', text: 'Die 1. Liga gewonnen' } };

export const FINALE = {
  stille: ['Der letzte Abpfiff.', 'Einen Moment lang ist es ganz still.', 'Dann weiß es jeder.'],
  pokalName: 'Die Meisterschale',
  bus: 'Offener Bus durch {ort}', busText: 'Zwei Stunden für drei Kilometer. Niemand hat es eilig.',
  film: 'So fing alles an', heimat: ['Hier begann es', 'Und das ist daraus geworden'],
  schluss: ['„Ich habe von Anfang an an Sie geglaubt. Ungefähr ab dem dritten Titel.“', '„Wir haben die Vitrine vergrößert. Zweimal.“', '„Bleiben Sie bitte. Oder nehmen Sie wenigstens den Pokal nicht mit.“']
};
