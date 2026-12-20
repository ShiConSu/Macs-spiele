// Meilenstein 7: Ereignisse, Pressekonferenzen und die Lokalzeitung. Alles erfunden.
// Platzhalter: {spieler} (ein eigener Spieler), {verein}, {gegner}, {geld} (Betrag der ersten Wahl), {n}.
// wirkung: kasse (Euro in der Kreisliga, höhere Ligen zahlen mehr), fans, vertrauen, ruf (Punkte),
// moral (Faktor fürs nächste Spiel, z. B. 1.03), frische (ganze Mannschaft), spielerFrische (nur {spieler}).
// standard: diese Wahl gilt, wenn bis zum nächsten Anpfiff nicht entschieden wurde.
// nur: 'heim' / 'auswaerts' (nächstes Spiel), 'flutlicht' (Stadion hat Flutlicht).

export const ZEITUNG = 'Grünland-Bote';

export const EREIGNISSE = [
  { id: 'platzwart', titel: 'Der Platzwart streikt',
    text: 'Unser Platzwart legt den Rasenmäher nieder: Ohne neue Gummistiefel und eine eigene Thermoskanne mäht er keinen Halm mehr. Der Rasen steht schon knöchelhoch.',
    standard: 2, wahl: [
      { name: 'Wünsche erfüllen', wirkung: { kasse: -400, fans: 1 }, folge: 'Der Platzwart mäht wieder und pfeift dabei.' },
      { name: 'Mannschaft mäht selbst', wirkung: { frische: -8, moral: 1.03 }, folge: 'Eine Stunde Rasenmähen schweißt zusammen. Die Waden brennen trotzdem.' },
      { name: 'Aussitzen', wirkung: { fans: -3, moral: 0.97 }, folge: 'Der Ball verschwindet im hohen Gras. Die Fans nennen den Platz jetzt „die Wiese“.' }
    ] },
  { id: 'maskottchen', titel: 'Das Maskottchen ist verschwunden',
    text: 'Das Kostüm unseres Maskottchens fehlt in der Kabine. Auf dem Spind klebt nur ein Zettel: „Bin im Urlaub.“',
    standard: 2, wahl: [
      { name: 'Suchaktion mit den Fans', wirkung: { kasse: -150, fans: 4 }, folge: 'Gefunden! Es saß im Vereinsheim bei den Keglern. Die Suche war ein Riesenspaß.', schlagzeile: 'Maskottchen nach Suchaktion wohlbehalten bei den Keglern aufgetaucht' },
      { name: 'Neues Kostüm nähen lassen', wirkung: { kasse: -900, fans: 2 }, folge: 'Das neue Kostüm glänzt. Das alte taucht natürlich eine Woche später wieder auf.' },
      { name: 'Der Co-Trainer springt ein', wirkung: { fans: 1, vertrauen: -2, moral: 1.02 }, folge: 'Der Co-Trainer im Kostüm wird zum Liebling der Kinder. Der Vorstand findet es unwürdig.', schlagzeile: 'Co-Trainer im Plüschkostüm: Die Kinder lieben ihn' }
    ] },
  { id: 'fernsehen', titel: '{spieler} soll ins Fernsehen',
    text: 'Ein Regionalsender will {spieler} für eine Kochshow. Gage: {geld}. Die Aufzeichnung ist allerdings am Abend vor dem Spiel.',
    standard: 1, wahl: [
      { name: 'Zusagen', wirkung: { kasse: 600, fans: 2, spielerFrische: -25 }, folge: '{spieler} brät Spiegeleier vor laufender Kamera. Am Spieltag gähnt er.', schlagzeile: '{spieler} am Herd: Kochshow-Auftritt sorgt für Lacher' },
      { name: 'Absagen', wirkung: {}, folge: 'Volle Konzentration aufs Spiel. {spieler} schmollt ein bisschen.' },
      { name: 'Zusagen, Gage für die Jugend', wirkung: { fans: 4, spielerFrische: -25 }, folge: 'Die Gage geht an die Jugendabteilung. Die Eltern sind begeistert.' }
    ] },
  { id: 'trikot', titel: 'Der Sponsor wünscht sich Neonpink',
    text: 'Unser Hauptsponsor möchte, dass wir ein Spiel in neonpinken Trikots bestreiten. Dafür legt er {geld} drauf.',
    standard: 2, wahl: [
      { name: 'Ja, ganz in Pink', wirkung: { kasse: 1200, fans: -3 }, folge: 'Die Gegner lachen. Bis zum Anpfiff.', schlagzeile: 'Ganz in Pink: {verein} sorgt für Gesprächsstoff' },
      { name: 'Nur pinke Stutzen', wirkung: { kasse: 400, fans: -1 }, folge: 'Ein Kompromiss in Socken. Der Sponsor ist halbwegs zufrieden.' },
      { name: 'Ablehnen', wirkung: { vertrauen: -1 }, folge: 'Der Sponsor nimmt es sportlich. Der Kassenwart weniger.' }
    ] },
  { id: 'bus', titel: 'Der Mannschaftsbus springt nicht an', nur: 'auswaerts',
    text: 'Am Morgen vor dem Auswärtsspiel gibt der Mannschaftsbus keinen Mucks von sich. Der Busfahrer streichelt verzweifelt das Lenkrad.',
    standard: 1, wahl: [
      { name: 'Großraumtaxis bestellen', wirkung: { kasse: -500 }, folge: 'Pünktlich und bequem, aber teuer.' },
      { name: 'Fahrgemeinschaften', wirkung: { frische: -6, moral: 1.02 }, folge: 'Fünf Autos, drei Navis, ein Stau. Die Stimmung ist trotzdem prächtig.' },
      { name: 'Fans fahren uns hin', wirkung: { fans: 3, frische: -4, vertrauen: -1 }, folge: 'Im Fanbus wird gesungen, bis alle heiser sind. Der Vorstand runzelt die Stirn.' }
    ] },
  { id: 'geburtstag', titel: 'Der Vorsitzende hat Geburtstag',
    text: 'Heute wird unser Vorsitzender 70. Er tut so, als wäre es ihm egal. Es ist ihm nicht egal.',
    standard: 2, wahl: [
      { name: 'Ständchen der Mannschaft', wirkung: { vertrauen: 3 }, folge: 'Schief, aber herzlich. Er hat Tränen in den Augen.' },
      { name: 'Präsentkorb schicken', wirkung: { kasse: -250, vertrauen: 4 }, folge: 'Der Korb ist größer als der Vorsitzende. Er ist gerührt.' },
      { name: 'Ach, das vergessen wir', wirkung: { vertrauen: -4 }, folge: 'Erst am Abend fällt es auf. Sehr peinlich.' }
    ] },
  { id: 'hund', titel: 'Ein Hund trainiert mit',
    text: 'Seit Tagen taucht ein zotteliger Hund beim Training auf und bringt jeden Ball zurück, auch die, die noch im Spiel sind.',
    standard: 1, wahl: [
      { name: 'Zum Ehrenmitglied machen', wirkung: { kasse: -150, fans: 3, moral: 1.02 }, folge: 'Er heißt jetzt „Libero“ und hat eine eigene Autogrammkarte.', schlagzeile: 'Neuer Publikumsliebling bei {verein} hat vier Beine' },
      { name: 'Ins Tierheim bringen', wirkung: { fans: -1 }, folge: 'Vernünftig. Aber das Training ist ohne ihn ziemlich trostlos.' }
    ] },
  { id: 'regen', titel: 'Der Platz steht unter Wasser', nur: 'heim',
    text: 'Nach drei Tagen Dauerregen schwimmen auf unserem Platz Enten. Bis zum Heimspiel muss etwas passieren.',
    standard: 2, wahl: [
      { name: 'Pumpe mieten', wirkung: { kasse: -700 }, folge: 'Die Pumpe schafft es rechtzeitig. Die Enten ziehen beleidigt ab.' },
      { name: 'Freiwillige mit Eimern', wirkung: { fans: 2, frische: -5 }, folge: 'Fans und Spieler schöpfen Seite an Seite. Ein schönes Bild.' },
      { name: 'Spielen, wie es ist', wirkung: { moral: 0.97 }, folge: 'Wasserball statt Fußball. Keiner hat Spaß.' }
    ] },
  { id: 'schule', titel: 'Die Grundschule lädt ein',
    text: 'Die Grundschule im Ort fragt, ob ein paar Spieler beim Sportfest vorbeischauen. Die Kinder haben schon Plakate gemalt.',
    standard: 2, wahl: [
      { name: 'Die ganze Mannschaft fährt hin', wirkung: { fans: 4, frische: -4 }, folge: 'Hundert Autogramme, und ein Achtjähriger tunnelt den Kapitän.', schlagzeile: 'Achtjähriger tunnelt Kapitän von {verein}' },
      { name: 'Zwei Spieler schicken', wirkung: { fans: 2 }, folge: 'Zwei Spieler, viele leuchtende Augen.' },
      { name: 'Keine Zeit', wirkung: { fans: -1 }, folge: 'Die Plakate hängen jetzt in der Turnhalle. Ohne uns.' }
    ] },
  { id: 'kegler', titel: 'Der Kegelclub will das Vereinsheim',
    text: 'Der Kegelclub fragt, ob er unser Vereinsheim für ein Turnier mieten darf. Er bietet {geld}, das Turnier geht bis tief in die Nacht.',
    standard: 1, wahl: [
      { name: 'Vermieten', wirkung: { kasse: 500, moral: 0.98 }, folge: 'Kegelkugeln donnern bis drei Uhr morgens. Erholsam ist anders.' },
      { name: 'Ablehnen', wirkung: {}, folge: 'Die Kegler sind beleidigt, aber die Nacht bleibt ruhig.' }
    ] },
  { id: 'schuhe', titel: '{spieler} vermisst seine Glücksschuhe',
    text: '{spieler} hat seine Glücksschuhe verloren. Ohne sie, sagt er, trifft er nicht mal ein Scheunentor.',
    standard: 2, wahl: [
      { name: 'Alle suchen mit', wirkung: { frische: -3, moral: 1.02 }, folge: 'Die Schuhe lagen im Kofferraum des Zeugwarts. Großer Jubel.' },
      { name: 'Neue Schuhe kaufen', wirkung: { kasse: -200 }, folge: 'Glänzende neue Schuhe. {spieler} schaut sie misstrauisch an.' },
      { name: 'Glück ist Kopfsache', wirkung: { moral: 0.98 }, folge: '{spieler} nickt. Er glaubt kein Wort.' }
    ] },
  { id: 'grill', titel: 'Ein Grillstand für das Stadion',
    text: 'Ein Metzger aus dem Ort will an Spieltagen einen Grill am Stadion aufstellen und bietet {geld} Standmiete.',
    standard: 2, wahl: [
      { name: 'Annehmen', wirkung: { kasse: 500, vertrauen: -1 }, folge: 'Es duftet herrlich. Die Wirtin des Vereinsheims beschwert sich beim Vorstand.' },
      { name: 'Das Vereinsheim grillt selbst', wirkung: { kasse: 200, fans: 2, frische: -3 }, folge: 'Die Spieler stehen selbst am Rost. Die Würstchen sind schwarz, die Fans begeistert.' },
      { name: 'Ablehnen', wirkung: {}, folge: 'Alles bleibt, wie es ist.' }
    ] },
  { id: 'homestory', titel: 'Der Grünland-Bote will eine Homestory',
    text: 'Die Lokalzeitung möchte eine große Geschichte über den Trainer: Wohnzimmer, Lieblingsessen, Gartenzwerge.',
    standard: 1, wahl: [
      { name: 'Zusagen', wirkung: { ruf: 2, moral: 0.99 }, folge: 'Das Foto mit dem Gartenzwerg hängt jetzt in jeder Kabine. Die Spieler grinsen.', schlagzeile: 'Der Trainer privat: „Mein Gartenzwerg heißt Libero“' },
      { name: 'Absagen', wirkung: {}, folge: 'Privat bleibt privat.' }
    ] },
  { id: 'wellness', titel: 'Ein Wellnesshotel lädt ein',
    text: 'Ein Wellnesshotel bietet der Mannschaft ein Gratis-Wochenende an: Sauna, Massage, Gurkenmaske.',
    standard: 1, wahl: [
      { name: 'Annehmen', wirkung: { frische: 10, vertrauen: -1 }, folge: 'Erholt und duftend kehrt die Mannschaft zurück. Der Vorstand fragt, ob das Urlaub war.' },
      { name: 'Ablehnen', wirkung: {}, folge: 'Training statt Gurkenmaske.' }
    ] },
  { id: 'flutlicht', titel: 'Das Flutlicht flackert', nur: 'flutlicht',
    text: 'Seit gestern flackert unser Flutlicht wie eine Disco. Ein Spieler hat schon nach dem DJ gefragt.',
    standard: 1, wahl: [
      { name: 'Elektriker rufen', wirkung: { kasse: -600 }, folge: 'Wieder hell. Der Elektriker wünscht viel Erfolg und schickt die Rechnung.' },
      { name: 'Wird schon gehen', wirkung: { fans: -1, moral: 0.98 }, folge: 'Im Halbdunkel sucht der Torwart die Bälle mit Stirnlampe.' }
    ] },
  { id: 'lied', titel: 'Der Fanclub hat ein Vereinslied',
    text: 'Unser Fanclub hat ein Vereinslied gedichtet. Es reimt sich „{verein}“ auf „wir gewinnen allein“ und dauert elf Minuten.',
    standard: 2, wahl: [
      { name: 'Im Stadion spielen', wirkung: { kasse: -300, fans: 4 }, folge: 'Neue Lautsprecher, elf Minuten Gänsehaut. Die Fans singen jede Zeile mit.', schlagzeile: 'Elf Minuten Gänsehaut: Das neue Lied von {verein}' },
      { name: 'Nur in der Kabine', wirkung: { moral: 1.02 }, folge: 'Die Mannschaft singt es vor dem Spiel. Leider auswendig.' },
      { name: 'Höflich ablehnen', wirkung: { fans: -2 }, folge: 'Der Fanclub ist gekränkt und singt es trotzdem.' }
    ] }
];

// Pressekonferenz vor dem nächsten Spiel. Die Lage bestimmt die Frage.
export const PRESSE_FRAGEN = {
  spitze: 'Spitzenspiel gegen {gegner}! Holen Sie sich den Platz an der Sonne?',
  keller: 'Kellerduell gegen {gegner}. Wie groß ist die Angst vor der roten Laterne?',
  serieSieg: '{n} Siege in Folge. Wer soll Sie jetzt noch stoppen?',
  serieNiederlage: '{n} Niederlagen in Folge. Wackelt Ihr Stuhl, Trainer?',
  favorit: 'Gegen {gegner} sind Sie klarer Favorit. Wie hoch gewinnen Sie?',
  aussenseiter: '{gegner} gilt als klarer Favorit. Haben Sie überhaupt eine Chance?',
  normal: 'Was erwarten Sie vom Spiel gegen {gegner}?'
};
// Antworten: moral wirkt aufs nächste Spiel, gegnerMoral auf den Gegner (der liest auch Zeitung).
// sieg/niederlage: Wirkung nach dem Spiel, je nach Ergebnis (ein Remis zählt nur bei bescheiden als Erfolg).
export const PRESSE_ANTWORTEN = {
  bescheiden: { name: 'Bescheiden', antwort: 'Wir nehmen jeden Gegner ernst und schauen von Spiel zu Spiel.', moral: 1, gegnerMoral: 1,
    sieg: { fans: 1 }, niederlage: {}, hinweis: 'kein Risiko',
    titelSieg: 'Bescheiden und erfolgreich: {verein} schlägt {gegner}', titelNiederlage: '{verein} verliert gegen {gegner}, der Trainer bleibt gelassen' },
  selbstbewusst: { name: 'Selbstbewusst', antwort: 'Wir sind gut drauf und wollen die drei Punkte. Punkt.', moral: 1.02, gegnerMoral: 1,
    sieg: { fans: 2, ruf: 1 }, niederlage: { fans: -1, vertrauen: -1 }, hinweis: 'Moral +2 %',
    titelSieg: 'Gesagt, getan: {verein} hält Wort gegen {gegner}', titelNiederlage: 'Große Worte, keine Punkte: {verein} unterliegt {gegner}' },
  angriffslustig: { name: 'Angriffslustig', antwort: 'Die sollen sich warm anziehen. Wir schießen die aus dem Stadion!', moral: 1.04, gegnerMoral: 1.03,
    sieg: { fans: 3, ruf: 2 }, niederlage: { fans: -3, vertrauen: -2, ruf: -1 }, hinweis: 'Moral +4 %, Gegner +3 %',
    titelSieg: 'Kampfansage eingelöst! {verein} fegt {gegner} vom Platz', titelNiederlage: 'Großmaul-Alarm: {verein} blamiert sich gegen {gegner}' }
};

// Schlagzeilen nach dem eigenen Spiel ({verein}, {gegner}, {ich}, {du}).
export const ZEITUNG_SPIEL = {
  kantersieg: ['Torfestival! {verein} überrollt {gegner} mit {ich}:{du}', '{ich}:{du}! {gegner} fährt mit Tränen in den Augen heim'],
  sieg: ['{verein} gewinnt {ich}:{du} gegen {gegner}', 'Drei Punkte für {verein}: {ich}:{du} gegen {gegner}', 'Arbeitssieg: {verein} schlägt {gegner} {ich}:{du}'],
  remis: ['Punkteteilung zwischen {verein} und {gegner} ({ich}:{du})', '{ich}:{du}: {verein} und {gegner} trennen sich friedlich'],
  niederlage: ['{verein} verliert {ich}:{du} gegen {gegner}', 'Kein guter Tag: {verein} unterliegt {gegner} {ich}:{du}'],
  debakel: ['Debakel! {verein} geht gegen {gegner} mit {ich}:{du} unter', '{ich}:{du}! Bei {verein} brennt der Baum']
};
export const ZEITUNG_LIGA = {
  tabellenfuehrer: 'Neuer Spitzenreiter: {verein} übernimmt die Tabellenführung',
  torjaeger: '{spieler} ({verein}) führt mit {n} Toren die Torjägerliste an'
};
