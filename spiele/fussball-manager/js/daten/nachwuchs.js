// Nachwuchs: Eigenheiten der Talente und Briefe über sie. Alles erfunden.
// Ein Talent hat einen Kopf (0 bis KOEPFE − 1). Er bestimmt das Porträt und die Eigenheit: kopf % 8.
// lernen: Faktor beim Training (auch später bei den Profis), lernenAb18: ab 18 Jahren stattdessen dieser Faktor, wert: Faktor je Wert,
// spiel: Faktor auf die Leistung im Spiel, muede: Faktor auf die Ermüdung, gruppe: Lerntempo der anderen Talente, fans: Fans je Spieltag (beides nur in der Jugend).
export const EIGENHEITEN = [
  { id: 'fleiss', name: 'Trainingsheld', text: 'Als Erster auf dem Platz, als Letzter unter der Dusche. Vor Publikum zittern ihm die Knie.', wirkung: 'Lernt 25 % schneller, im Spiel 3 % schwächer', lernen: 1.25, spiel: 0.97 },
  { id: 'strasse', name: 'Straßenkicker', text: 'Hat das Fußballspielen zwischen Garagentoren gelernt. Pünktlichkeit leider nicht.', wirkung: 'Lernt 15 % langsamer, im Spiel 5 % stärker', lernen: 0.85, spiel: 1.05 },
  { id: 'schule', name: 'Musterschüler', text: 'Schreibt bei der Taktikbesprechung mit und verbessert danach die Tafel.', wirkung: 'Lernt 10 % schneller', lernen: 1.1 },
  { id: 'spaet', name: 'Spätzünder', text: 'Schläft morgens, mittags und im Mannschaftsbus. Irgendwann wacht er auf.', wirkung: 'Lernt bis 17 langsam, ab 18 um 30 % schneller', lernen: 0.75, lernenAb18: 1.3 },
  { id: 'stimmung', name: 'Stimmungskanone', text: 'Kennt 300 Witze, davon vier gute. Alle kommen gern zum Training.', wirkung: 'Alle anderen Talente lernen 8 % schneller', gruppe: 1.08 },
  { id: 'ausdauer', name: 'Dauerläufer', text: 'Joggt zum Training, beim Training und wieder nach Hause.', wirkung: 'Ermüdet bei den Profis 30 % langsamer', muede: 0.7 },
  { id: 'schnitzel', name: 'Schnitzelfreund', text: 'Der Wirt im Vereinsheim nennt ihn „Stammkunde“. Im Zweikampf fällt nur der andere um.', wirkung: 'Lernt Kraft 60 % schneller, ermüdet 15 % schneller', wert: { kra: 1.6 }, muede: 1.15 },
  { id: 'handy', name: 'Handy-Star', text: 'Filmt jeden Trick. Auch die, die nicht klappen.', wirkung: 'Lernt 10 % langsamer, gewinnt in der Jugend neue Fans', lernen: 0.9, fans: 0.1 }
];
export const KOEPFE = 32; // vier Porträts je Eigenheit, Bilder in assets/bilder/talente/

// Briefe über ein Talent, gleicher Aufbau wie EREIGNISSE in daten/medien.js. Sie kommen an festen Tagen, nie zufällig.
// talent: 'stark' (eines der zwei besten) oder 'alle'; art: nur bei dieser Eigenheit. Platzhalter: {talent}, {abloese}.
// wirkung.monate: so viele Monate Training gewinnt oder verliert das Talent. wirkung.verkauf: Talent geht gegen Ablöse.
export const TALENTBRIEFE = [
  { id: 'abwerbung', talent: 'stark', titel: 'Ein Großklub will {talent}',
    text: 'Seit drei Tagen parkt ein schwarzer Wagen vor dem Vereinsheim. Heute stieg ein Herr im Mantel aus: Sein Großklub zahlt {abloese} für {talent}, sofort und in bar.',
    standard: 2, wahl: [
      { name: 'Verkaufen', wirkung: { verkauf: true, fans: -2 }, folge: '{talent} räumt den Spind. Im Vereinsheim heißt es: „Den sehen wir im Fernsehen wieder.“', schlagzeile: 'Großklub schnappt sich {talent}' },
      { name: 'Fördervertrag anbieten', wirkung: { kasse: -900, monate: 1 }, folge: '{talent} unterschreibt und lädt die ganze Jugend auf Pommes ein. Der schwarze Wagen fährt ab.' },
      { name: 'Ablehnen', wirkung: {}, folge: 'Der Herr im Mantel zuckt mit den Schultern.', wagnis: { chance: 0.6, gut: { fans: 1 }, schlecht: { monate: -3 }, folgeGut: '{talent} will sowieso bleiben: „Hier kenne ich den Platzwart.“', folgeSchlecht: '{talent} ist beleidigt und trainiert wochenlang mit verschränkten Armen.' } }
    ] },
  { id: 'schulnoten', talent: 'alle', titel: '{talent} hat eine Fünf in Mathe',
    text: 'Die Mutter von {talent} steht mit dem Zeugnis in der Kabine. Ohne bessere Noten ist Schluss mit Fußball.',
    standard: 1, wahl: [
      { name: 'Nachhilfe bezahlen', wirkung: { kasse: -250, monate: 1 }, folge: 'Eine Drei minus! {talent} kann jetzt sogar die Tordifferenz ausrechnen.' },
      { name: 'Eine Weile weniger Training', wirkung: { monate: -1, vertrauen: 1 }, folge: '{talent} büffelt. Der Vorstand lobt die Vorbildfunktion des Vereins.' },
      { name: 'Der Co-Trainer hilft bei den Hausaufgaben', wirkung: {}, folge: 'Der Co-Trainer setzt die Lesebrille auf.', wagnis: { chance: 0.5, gut: { monate: 2 }, schlecht: { monate: -2 }, folgeGut: 'Er erklärt Brüche mit Pizzastücken. Eine Zwei!', folgeSchlecht: 'Es wird eine glatte Sechs. Auch für den Co-Trainer.' } }
    ] },
  { id: 'sonnenbrille', talent: 'stark', titel: 'Ein Berater umgarnt {talent}',
    text: 'Ein Mann mit Sonnenbrille verspricht {talent} Ruhm, Reichtum und eine eigene Torhymne. Die Sonnenbrille trägt er auch im Keller des Vereinsheims.',
    standard: 2, wahl: [
      { name: 'Hausverbot erteilen', wirkung: { monate: 1, ruf: -1 }, folge: 'Der Platzwart begleitet ihn mit dem Rasenmäher hinaus. Der Mann erzählt jetzt überall Schlechtes über Sie.' },
      { name: 'Mit den Eltern reden', wirkung: { kasse: -150 }, folge: 'Bei Kaffee und Kuchen ist die Sache schnell geklärt. Die Torhymne gibt es trotzdem, der Opa spielt sie auf dem Akkordeon.' },
      { name: 'Abwarten', wirkung: {}, folge: 'Sie beobachten die Sache.', wagnis: { chance: 0.5, gut: {}, schlecht: { monate: -2 }, folgeGut: 'Der Mann war gar kein Berater, sondern Staubsaugervertreter.', folgeSchlecht: '{talent} trägt jetzt selbst Sonnenbrille, auch beim Kopfball.' } }
    ] },
  { id: 'wachstum', talent: 'alle', titel: '{talent} wächst und wächst',
    text: 'Sieben Zentimeter in zwei Monaten! {talent} stolpert über die eigenen Füße, und keine Hose passt mehr.',
    standard: 1, wahl: [
      { name: 'Eigener Athletiktrainer', wirkung: { kasse: -700, monate: 3 }, folge: 'Nach ein paar Wochen gehorchen die Beine wieder. Beide.' },
      { name: 'Schonen, bis es vorbei ist', wirkung: { monate: -1 }, folge: '{talent} schaut zu und passt danach in keine Trainingsbank mehr.' },
      { name: 'Einfach weiter trainieren', wirkung: {}, folge: 'Augen zu und durch.', wagnis: { chance: 0.45, gut: { monate: 2 }, schlecht: { monate: -3 }, folgeGut: 'Plötzlich gewinnt {talent} jeden Kopfball.', folgeSchlecht: 'Das Knie meldet sich. {talent} fällt wochenlang aus.' } }
    ] },
  { id: 'auswahl', talent: 'stark', titel: 'Einladung für {talent}',
    text: 'Der Verband lädt {talent} zum Auswahllehrgang ein. Bus, Bett und Verpflegung zahlt natürlich der Verein.',
    standard: 1, wahl: [
      { name: 'Hinschicken', wirkung: { kasse: -300, monate: 2, ruf: 1 }, folge: '{talent} kommt mit neuem Trainingsanzug und großen Augen zurück.', schlagzeile: 'Auswahltrainer schwärmt von {talent}' },
      { name: 'Lieber hier trainieren', wirkung: {}, folge: '{talent} ist enttäuscht, trainiert aber weiter.' }
    ] },
  { id: 'wunderkind', talent: 'stark', titel: 'Wunderkind-Alarm um {talent}',
    text: 'Der Grünland-Bote will eine Doppelseite: „{talent}, der Junge mit den goldenen Füßen“. Ein Fotograf hat schon Goldfarbe dabei.',
    standard: 1, wahl: [
      { name: 'Große Geschichte', wirkung: { fans: 4, monate: -2 }, folge: 'Das halbe Dorf will ein Autogramm. {talent} übt jetzt vor allem die Unterschrift.', schlagzeile: 'Der Junge mit den goldenen Füßen: {talent}' },
      { name: 'Den Ball flach halten', wirkung: { fans: -1, monate: 1 }, folge: 'Keine Fotos, dafür Extraschichten. Die Goldfarbe bekommt der Gartenzwerg.' }
    ] },
  { id: 'heimweh', talent: 'alle', titel: '{talent} hat Heimweh',
    text: '{talent} ist beim Training still geworden. Der Zeugwart fand ihn hinter den Bällen, er vermisst seinen Hund.',
    standard: 2, wahl: [
      { name: 'Der Hund darf mit zum Training', wirkung: { fans: 2, monate: 1, frische: -2 }, folge: 'Der Hund hat die beste Ballannahme im Verein und gibt den Ball nie wieder her.', schlagzeile: 'Neuzugang auf vier Pfoten bringt Stimmung ins Training' },
      { name: 'Ein langes Wochenende freigeben', wirkung: { monate: -1, vertrauen: 1 }, folge: '{talent} kommt fröhlich zurück und bringt selbst gemachte Marmelade mit.' },
      { name: 'Da muss er durch', wirkung: {}, folge: 'Sie klopfen ihm auf die Schulter.', wagnis: { chance: 0.4, gut: { monate: 1 }, schlecht: { monate: -3 }, folgeGut: 'Es hilft tatsächlich.', folgeSchlecht: '{talent} ist mit dem Kopf überall, nur nicht auf dem Platz.' } }
    ] },
  { id: 'mofa', talent: 'alle', titel: '{talent} hat ein Mofa',
    text: '{talent} parkt sein frisiertes Mofa im Mittelkreis. Der Platzwart droht, es in den Teich zu schieben.',
    standard: 0, wahl: [
      { name: 'Mofa-Verbot', wirkung: { monate: 1, fans: -1 }, folge: '{talent} kommt nun mit dem Rad und ist plötzlich richtig fit.' },
      { name: 'Eigenen Parkplatz geben', wirkung: { kasse: -200, fans: 2 }, folge: 'Zwischen Vorstand und Kassenwart steht jetzt ein Schild mit seinem Namen.' },
      { name: 'Rennen gegen den Rasenmäher', wirkung: { fans: 1 }, folge: 'Das ganze Dorf schaut zu.', wagnis: { chance: 0.5, gut: { fans: 3, monate: 1 }, schlecht: { monate: -2, kasse: -300 }, folgeGut: 'Der Platzwart gewinnt um eine Halmlänge. Alle versöhnen sich.', folgeSchlecht: 'Das Rennen endet in der Hecke. {talent} hat sich den Fuß verstaucht.', schlagzeileGut: 'Rasenmäher schlägt Mofa: Hunderte jubeln' } }
    ] },
  { id: 'zuspaet', talent: 'alle', art: 'strasse', titel: '{talent} kommt schon wieder zu spät',
    text: 'Training war um fünf, {talent} kam um halb sieben. Auf dem Bolzplatz stand es unentschieden, da konnte er nicht weg.',
    standard: 1, wahl: [
      { name: 'Strafrunden', wirkung: { monate: 1, fans: -1 }, folge: '{talent} läuft und läuft. Am nächsten Tag ist er eine Stunde zu früh da.' },
      { name: 'Augenzwinkern', wirkung: { monate: -1, fans: 1 }, folge: 'Die anderen Talente kommen jetzt auch später.' },
      { name: 'Training auf den Bolzplatz verlegen', wirkung: { kasse: -100 }, folge: 'Die Jugend zieht zwischen die Garagentore.', wagnis: { chance: 0.6, gut: { monate: 3 }, schlecht: { kasse: -400 }, folgeGut: 'Auf dem harten Boden lernt {talent} drei neue Tricks.', folgeSchlecht: 'Zwei Garagentore und ein Gewächshaus sind zu ersetzen.' } }
    ] },
  { id: 'video', talent: 'alle', art: 'handy', titel: 'Tanzvideo von {talent}',
    text: '{talent} hat in der Kabine ein Tanzvideo gedreht. Im Hintergrund singt der Kapitän unter der Dusche. 40.000 Leute haben es gesehen.',
    standard: 1, wahl: [
      { name: 'Mehr davon', wirkung: { fans: 4, monate: -2 }, folge: '{talent} dreht jetzt täglich. Der Kapitän fordert eine Gage.', schlagzeile: 'Kapitän singt unter der Dusche: {talent} landet Volltreffer im Netz' },
      { name: 'Handy in den Spind', wirkung: { monate: 2, fans: -1 }, folge: '{talent} entdeckt, dass der Ball keine Kommentarspalte hat.' }
    ] },
  { id: 'schnitzel', talent: 'alle', art: 'schnitzel', titel: '{talent} bricht den Schnitzelrekord',
    text: 'Fünf Schnitzel in 20 Minuten, {talent} hängt jetzt mit Foto im Vereinsheim. Der Jugendtrainer hängt am Telefon.',
    standard: 1, wahl: [
      { name: 'Ernährungsberaterin holen', wirkung: { kasse: -400, monate: 2 }, folge: 'Es gibt jetzt Dinkelschnitzel. {talent} trauert, trifft aber.' },
      { name: 'Guten Appetit', wirkung: { fans: 2, monate: -1 }, folge: 'Das Vereinsheim nimmt ein Gericht in die Karte auf: „{talent} Spezial“.' }
    ] },
  { id: 'verschlafen', talent: 'alle', art: 'spaet', titel: '{talent} hat das Spiel verschlafen',
    text: 'Die A-Jugend spielte zu zehnt, weil {talent} im Mannschaftsbus schlief. Er wachte erst in der Waschanlage auf.',
    standard: 1, wahl: [
      { name: 'Einen Wecker schenken', wirkung: { kasse: -50, monate: 1 }, folge: 'Der Wecker spielt Stadionjubel. {talent} steht senkrecht im Bett.' },
      { name: 'Ausschlafen lassen', wirkung: {}, folge: 'Wer viel schläft, wächst.', wagnis: { chance: 0.5, gut: { monate: 2 }, schlecht: { monate: -2 }, folgeGut: 'Ausgeruht spielt {talent} wie ausgewechselt.', folgeSchlecht: 'Er schläft weiter. Und weiter.' } }
    ] },
  { id: 'schluessel', talent: 'alle', titel: '{talent} war über Nacht eingeschlossen',
    text: 'Der Platzwart hat abgeschlossen, {talent} war noch im Kraftraum. Um sechs Uhr früh stand er gut gelaunt an der Tür und fragte nach Frühstück.',
    standard: 1, wahl: [
      { name: 'Eigenen Schlüssel geben', wirkung: { monate: 1 }, folge: '{talent} trainiert jetzt, wann er will.', wagnis: { chance: 0.6, gut: { monate: 1 }, schlecht: { kasse: -400 }, folgeGut: 'Das Licht im Kraftraum brennt nur noch für ihn.', folgeSchlecht: 'Leider vergisst er jedes Mal die Dusche abzudrehen.' } },
      { name: 'Frühstück ausgeben und Feierabend erklären', wirkung: { kasse: -50, vertrauen: 1 }, folge: 'Acht Brötchen. Danach schläft {talent} auf dem Mattenwagen ein.' },
      { name: 'Der Platzwart zählt künftig durch', wirkung: { fans: 1 }, folge: 'Jeden Abend wird laut abgezählt. Das halbe Dorf stellt danach die Uhr.' }
    ] },
  { id: 'position', talent: 'alle', titel: '{talent} will ins Tor',
    text: '{talent} hat im Training drei Elfmeter gehalten und ist sich sicher: Er ist jetzt Torwart. Die Handschuhe hat er sich von der Oma geliehen, sie sind gestrickt.',
    standard: 1, wahl: [
      { name: 'Eine Woche ausprobieren', wirkung: {}, folge: '{talent} stellt sich zwischen die Pfosten.', wagnis: { chance: 0.5, gut: { monate: 2 }, schlecht: { monate: -1 }, folgeGut: 'Er weiß jetzt genau, wohin Torhüter ungern springen, und kehrt klüger ins Feld zurück.', folgeSchlecht: 'Elf Gegentore und ein aufgeribbelter Handschuh. Die Oma ist verstimmt.' } },
      { name: 'Er bleibt, wo er ist', wirkung: { monate: 1, fans: -1 }, folge: '{talent} schmollt kurz und trainiert dann umso fleißiger.' },
      { name: 'Die Oma zum Training einladen', wirkung: { fans: 2, kasse: -50 }, folge: 'Sie strickt am Spielfeldrand Mützen für die ganze Jugend. In Vereinsfarben.', schlagzeile: 'Oma strickt für die A-Jugend: Warteliste bis zum Frühjahr' }
    ] },
  { id: 'liebeskummer', talent: 'alle', titel: '{talent} hat Liebeskummer',
    text: '{talent} schießt seit Tagen nur noch an den Pfosten. Er sagt, das passe zu seiner Stimmung.',
    standard: 1, wahl: [
      { name: 'Zwei Wochen Pause', wirkung: { monate: -1, vertrauen: 1 }, folge: '{talent} schreibt Gedichte. Eines hängt jetzt in der Kabine und reimt sich fast.' },
      { name: 'Extratraining zur Ablenkung', wirkung: { monate: 1, kasse: -150 }, folge: 'Nach 200 Torschüssen ist {talent} zu müde für Kummer.' },
      { name: 'Der Kapitän gibt Ratschläge', wirkung: {}, folge: 'Der Kapitän setzt sich dazu.', wagnis: { chance: 0.5, gut: { monate: 2 }, schlecht: { monate: -2 }, folgeGut: 'Ein gutes Gespräch, ein großes Eis. Am Samstag trifft {talent} wieder.', folgeSchlecht: 'Jetzt haben beide Liebeskummer.' } }
    ] },
  { id: 'zwilling', talent: 'alle', titel: 'Es gibt {talent} zweimal',
    text: 'Der Jugendtrainer wundert sich, dass {talent} nie müde wird. Gestern standen plötzlich zwei von ihm am Getränkekasten: Er hat einen Zwillingsbruder.',
    standard: 1, wahl: [
      { name: 'Beide trainieren lassen', wirkung: { kasse: -200, monate: 1, fans: 1 }, folge: 'Der Bruder bekommt ein eigenes Trikot und kommt nur wegen des Kuchens.' },
      { name: 'Nur das Original darf bleiben', wirkung: { monate: 1, fans: -1 }, folge: '{talent} trainiert wieder selbst. Man merkt es an der Kondition.' },
      { name: 'Schweigen und staunen', wirkung: { fans: 2 }, folge: 'Sie haben nichts gesehen.', wagnis: { chance: 0.5, gut: { fans: 2 }, schlecht: { monate: -2, ruf: -1 }, folgeGut: 'Das Dorf rätselt am Stammtisch, wer heute spielt. Die Wetten laufen auf Freibier.', folgeSchlecht: 'Der Verband schickt einen Brief mit sehr vielen Paragrafen.' } }
    ] },
  { id: 'frisur', talent: 'alle', titel: '{talent} hat eine neue Frisur',
    text: '{talent} hat sich das Vereinswappen in den Hinterkopf rasieren lassen. Leider vom kleinen Bruder und leider spiegelverkehrt.',
    standard: 0, wahl: [
      { name: 'Eine Mütze ausgeben', wirkung: { kasse: -50, monate: 1 }, folge: 'Unter der Mütze lässt es sich gut konzentrieren.' },
      { name: 'Zum Friseur schicken', wirkung: { kasse: -100, vertrauen: 1 }, folge: 'Der Friseur rettet, was zu retten ist. Übrig bleibt eine Glatze mit Ausstrahlung.' },
      { name: 'Alle machen mit', wirkung: { fans: 3, monate: -1 }, folge: 'Die ganze A-Jugend trägt das Wappen verkehrt herum. Im Spiegel sieht es großartig aus.', schlagzeile: 'Haarige Angelegenheit: A-Jugend trägt Wappen am Hinterkopf' }
    ] },
  { id: 'ferienjob', talent: 'alle', titel: '{talent} jobbt an der Wurstbude',
    text: '{talent} spart auf neue Schuhe und steht nach jedem Training am Grill. Beim Kopfball riecht der Gegner jetzt Zwiebeln.',
    standard: 1, wahl: [
      { name: 'Schuhe bezahlen', wirkung: { kasse: -350, monate: 2 }, folge: '{talent} kündigt am Grill und schläft mit den neuen Schuhen im Bett.' },
      { name: 'Weiter grillen lassen', wirkung: { fans: 2, monate: -1 }, folge: 'Seine Currywurst spricht sich herum. Sein Antritt leidet.' },
      { name: 'Als Balljunge bei den Profis anstellen', wirkung: { kasse: -150, monate: 1 }, folge: '{talent} schaut den Großen jetzt aus zwei Metern auf die Füße.' }
    ] },
  { id: 'tagebuch', talent: 'alle', titel: 'Das Tagebuch von {talent}',
    text: 'Der Zeugwart hat ein Heft gefunden: {talent} schreibt nach jedem Training auf, was die Profis falsch machen. Es ist Band vier.',
    standard: 1, wahl: [
      { name: 'Der Mannschaft vorlesen', wirkung: {}, folge: 'In der Kabine wird es sehr still.', wagnis: { chance: 0.5, gut: { moral: 1.03, monate: 1 }, schlecht: { moral: 0.98, monate: -1 }, folgeGut: 'Dann lachen alle, und drei Fehler sind ab sofort abgestellt.', folgeSchlecht: 'Der Torwart findet Seite 17 überhaupt nicht lustig.' } },
      { name: 'Ungelesen zurückgeben', wirkung: { monate: 1 }, folge: '{talent} wird rot und schreibt den Vorfall sofort auf.' },
      { name: 'Den Co-Trainer mitlesen lassen', wirkung: { monate: 2, fans: -1 }, folge: 'Der Co-Trainer nimmt {talent} zur Taktikbesprechung mit. Das Heft auch.' }
    ] },
  { id: 'vorbild', talent: 'stark', titel: '{talent} soll zu den Profis',
    text: 'Am Stammtisch gibt es nur ein Thema: {talent} gehört in die erste Mannschaft, sofort. Der Wirt hat schon eine Liste mit 63 Unterschriften ausgelegt, zwei davon vom selben Hund.',
    standard: 1, wahl: [
      { name: 'Eine Woche bei den Profis mittrainieren', wirkung: { monate: 2, frische: -2 }, folge: '{talent} hält mit und tunnelt den Kapitän. Der tut so, als wäre es Absicht gewesen.' },
      { name: 'In Ruhe reifen lassen', wirkung: { monate: 1, fans: -2 }, folge: 'Der Stammtisch murrt. {talent} arbeitet weiter.' },
      { name: 'Beim Stammtisch vorspielen lassen', wirkung: { fans: 3 }, folge: '{talent} jongliert zwischen Biergläsern.', wagnis: { chance: 0.6, gut: { fans: 1 }, schlecht: { kasse: -300 }, folgeGut: 'Kein einziges geht zu Bruch. Der Wirt weint vor Glück.', folgeSchlecht: 'Fünf Gläser, eine Lampe und das Foto vom Aufstieg damals.' } }
    ] },
  { id: 'ueberstunden', talent: 'alle', art: 'fleiss', titel: '{talent} hört nicht auf zu trainieren',
    text: '{talent} trainiert vor dem Training, nach dem Training und in der Pause. Der Zeugwart bittet um Hilfe: Ihm gehen die sauberen Hosen aus.',
    standard: 0, wahl: [
      { name: 'Einen freien Tag verordnen', wirkung: { monate: 1, vertrauen: 1 }, folge: '{talent} verbringt ihn auf der Tribüne und sieht dem Rasen beim Wachsen zu. Es hilft.' },
      { name: 'Machen lassen', wirkung: {}, folge: 'Fleiß ist schließlich keine Krankheit.', wagnis: { chance: 0.5, gut: { monate: 3 }, schlecht: { monate: -3 }, folgeGut: 'Sein Schuss ist jetzt so hart, dass das Netz geflickt werden muss.', folgeSchlecht: 'Der Körper streikt. {talent} muss wochenlang kürzertreten.' } },
      { name: 'Vor Publikum üben lassen', wirkung: { kasse: -100, monate: 1, fans: 1 }, folge: '30 Rentner schauen zu und klatschen auch bei Fehlschüssen. {talent} zittert schon etwas weniger.' }
    ] },
  { id: 'tafel', talent: 'alle', art: 'schule', titel: '{talent} hat die Taktiktafel verbessert',
    text: 'Über Nacht hat {talent} die Taktiktafel neu beschriftet, mit Farben, Pfeilen und einer Fußnote. Der Co-Trainer sucht seitdem seine Viererkette.',
    standard: 1, wahl: [
      { name: 'Vortrag vor den Profis', wirkung: {}, folge: '{talent} hat 40 Folien vorbereitet.', wagnis: { chance: 0.5, gut: { moral: 1.03, monate: 1 }, schlecht: { frische: -2 }, folgeGut: 'Nach Folie drei hat sogar der Linksverteidiger das Abseits verstanden.', folgeSchlecht: 'Bei Folie 31 fällt der Erste vom Stuhl. Vor Müdigkeit.' } },
      { name: 'Eigene Tafel schenken', wirkung: { kasse: -100, monate: 1 }, folge: '{talent} nimmt sie mit nach Hause. Die Mutter bekommt jetzt auch Laufwege.' },
      { name: 'Der Co-Trainer wischt alles ab', wirkung: { vertrauen: 1, monate: -1 }, folge: 'Ordnung muss sein. Die Fußnote ging nicht mehr weg.' }
    ] },
  { id: 'witzbold', talent: 'alle', art: 'stimmung', titel: 'Streich von {talent}',
    text: '{talent} hat Juckpulver in der Kabine verteilt. Die Profis haben heute so viel gesprintet wie seit Jahren nicht, vor allem Richtung Dusche.',
    standard: 1, wahl: [
      { name: 'Mitlachen', wirkung: { fans: 2, monate: -1 }, folge: 'Sie lachen, bis Sie sich selbst kratzen müssen.' },
      { name: 'Trikots waschen lassen, von Hand', wirkung: { monate: 1, fans: -1 }, folge: '{talent} schrubbt 40 Trikots und erzählt dem Zeugwart dabei Witz Nummer 301.' },
      { name: 'Als Stadionsprecher einsetzen', wirkung: { fans: 1 }, folge: '{talent} bekommt das Mikrofon.', wagnis: { chance: 0.6, gut: { fans: 3 }, schlecht: { ruf: -2 }, folgeGut: 'Das Publikum bleibt sogar in der Halbzeit auf den Plätzen.', folgeSchlecht: 'Der Witz über den Schiedsrichter war zu laut und zu gut.' } }
    ] },
  { id: 'marathon', talent: 'alle', art: 'ausdauer', titel: '{talent} läuft einen Marathon',
    text: '{talent} hat sich für den Kartoffelmarathon angemeldet, einen Tag vor dem Spiel der A-Jugend. Er fragt, ob er danach noch zum Training kommen darf.',
    standard: 2, wahl: [
      { name: 'Im Vereinstrikot starten lassen', wirkung: { fans: 3, monate: -1 }, folge: '{talent} wird Vierter und bringt einen Sack Kartoffeln mit.', schlagzeile: '{talent} läuft beim Kartoffelmarathon allen davon, fast' },
      { name: 'Anfeuern und mitfahren', wirkung: { kasse: -100, fans: 1 }, folge: 'Sie fahren auf dem Rad nebenher und brauchen danach länger zur Erholung als er.' },
      { name: 'Lieber Sprints üben', wirkung: { monate: 1 }, folge: '{talent} läuft 40 Sprints und joggt zum Ausgleich nach Hause.' }
    ] }
];
