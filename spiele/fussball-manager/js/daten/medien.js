// Meilenstein 7: Ereignisse, Pressekonferenzen und die Lokalzeitung. Alles erfunden.
// Platzhalter: {spieler} (ein eigener Spieler), {verein}, {gegner}, {geld} (Betrag der ersten Wahl), {n}.
// wirkung: kasse (Euro in der Kreisliga, höhere Ligen zahlen mehr), fans, vertrauen, ruf (Punkte),
// moral (Faktor fürs nächste Spiel, z. B. 1.03), frische (ganze Mannschaft), spielerFrische (nur {spieler}).
// laune: Laune des Hauptsponsors (Punkte, nur in Sponsorbriefen).
// standard: diese Wahl gilt, wenn bis zum nächsten Anpfiff nicht entschieden wurde.
// heilen: Verletzung von {spieler} wird um so viele Spiele kürzer.
// wagnis: Ausgang offen. { chance, gut, schlecht, folgeGut, folgeSchlecht, schlagzeileGut?, schlagzeileSchlecht? }
// nur 'ohneNamen': nur in Ligen, in denen der Stadionname kein fester Werbeplatz ist
// nur: 'heim' / 'auswaerts' (nächstes Spiel), 'flutlicht' (Stadion hat Flutlicht), 'verletzt' ({spieler} ist mind. 2 Spiele verletzt),
//      'jugend' (mind. 3 Talente), 'spitze' (Platz 1–2), 'keller' (letzte zwei Plätze).
// sponsor: true → nur mit Hauptsponsor, Absender ist der Sponsor, Platzhalter {sponsor}.
// sonder: true → kommt nie zufällig, nur nach einem Erfolg (siehe daten/erfolge.js).
// krise: true → kommt nie zufällig, sondern an einem festen Tag, höchstens einmal je Saison.
// presse: true → Pressekonferenz, kommt an eigenen Terminen (kern/medien.js), mehrmals je Saison. {frage} passt zur Lage.
// derby: true → Brief vor dem Derby (daten/derby.js), kommt nie zufällig. In wirkung heißt derby: Antwort auf die Stichelei.
// spiel: Mini-Game { szene, wert, zahlen, held, glimpflich, abgebrannt }. wert und zahlen beschriften das Ergebnis in der Mail
//        (zahlen: [Text, 1 gut / 0 neutral / -1 schlecht], Reihenfolge wie bilanz() in kern/). Je Ausgang { wirkung, folge, schlagzeile? }. Nie als standard,
//        es muss immer Antworten ohne Mini-Game geben.
// kasse: Alltag (Pumpe, Schuhe, Taxis), wächst mit den Preisen der Liga. umsatz: Geschäfte (Sponsoren, Prämien, Krisen), wächst mit ihren Einnahmen.
// geschenk: { id, anteil } → Ausbau-Stufe des Stadions, der Verein zahlt nur anteil der Kosten (0 = gratis).

import { TALENTBRIEFE } from './nachwuchs.js';
import { DERBYBRIEF } from './derby.js';
import { FORTSETZUNGEN } from './fortsetzungen.js';

export const ZEITUNG = 'Grünland-Bote';

export const EREIGNISSE = [
  { id: 'platzwart', titel: 'Der Platzwart streikt',
    text: 'Unser Platzwart legt den Rasenmäher nieder: Ohne neue Gummistiefel und eine eigene Thermoskanne mäht er keinen Halm mehr. Der Rasen steht schon knöchelhoch.',
    standard: 2, wahl: [
      { name: 'Wünsche erfüllen', wirkung: { kasse: -400, fans: 1 }, folge: 'Der Platzwart mäht wieder und pfeift dabei.' },
      { name: 'Mannschaft mäht selbst', wirkung: { frische: -8, moral: 1.03 }, folge: 'Eine Stunde Rasenmähen schweißt zusammen. Die Waden brennen trotzdem.' },
      { name: 'Aussitzen', wirkung: { fans: -3, moral: 0.97 }, folge: 'Der Ball verschwindet im hohen Gras. Die Fans nennen den Platz jetzt „die Wiese“.' }
    ] },
  { id: 'maskottchen', titel: 'Maskottchen verschwunden',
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
  { id: 'trikot', titel: 'Sponsor will Neonpink',
    text: 'Unser Hauptsponsor möchte, dass wir ein Spiel in neonpinken Trikots bestreiten. Dafür legt er {geld} drauf.',
    standard: 2, wahl: [
      { name: 'Ja, ganz in Pink', wirkung: { umsatz: 1200, fans: -3 }, folge: 'Die Gegner lachen. Bis zum Anpfiff.', schlagzeile: 'Ganz in Pink: {verein} sorgt für Gesprächsstoff' },
      { name: 'Nur pinke Stutzen', wirkung: { umsatz: 400, fans: -1 }, folge: 'Ein Kompromiss in Socken. Der Sponsor ist halbwegs zufrieden.' },
      { name: 'Ablehnen', wirkung: { vertrauen: -1 }, folge: 'Der Sponsor nimmt es sportlich. Der Kassenwart weniger.' }
    ] },
  { id: 'bus', titel: 'Mannschaftsbus streikt', nur: 'auswaerts',
    text: 'Am Morgen vor dem Auswärtsspiel gibt der Mannschaftsbus keinen Mucks von sich. Der Busfahrer streichelt verzweifelt das Lenkrad.',
    standard: 1, wahl: [
      { name: 'Großraumtaxis bestellen', wirkung: { kasse: -500 }, folge: 'Pünktlich und bequem, aber teuer.' },
      { name: 'Fahrgemeinschaften', wirkung: { frische: -6, moral: 1.02 }, folge: 'Fünf Autos, drei Navis, ein Stau. Die Stimmung ist trotzdem prächtig.' },
      { name: 'Fans fahren uns hin', wirkung: { fans: 3, frische: -4, vertrauen: -1 }, folge: 'Im Fanbus wird gesungen, bis alle heiser sind. Der Vorstand runzelt die Stirn.' }
    ] },
  { id: 'geburtstag', titel: 'Vorsitzender hat Geburtstag',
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
  { id: 'regen', titel: 'Platz unter Wasser', nur: 'heim',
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
  { id: 'kegler', titel: 'Kegelturnier im Vereinsheim?',
    text: 'Der Kegelclub fragt, ob er unser Vereinsheim für ein Turnier mieten darf. Er bietet {geld}, das Turnier geht bis tief in die Nacht.',
    standard: 1, wahl: [
      { name: 'Vermieten', wirkung: { kasse: 500, moral: 0.98 }, folge: 'Kegelkugeln donnern bis drei Uhr morgens. Erholsam ist anders.' },
      { name: 'Ablehnen', wirkung: {}, folge: 'Die Kegler sind beleidigt, aber die Nacht bleibt ruhig.' }
    ] },
  { id: 'schuhe', titel: '{spieler} sucht Glücksschuhe',
    text: '{spieler} hat seine Glücksschuhe verloren. Ohne sie, sagt er, trifft er nicht mal ein Scheunentor.',
    standard: 2, wahl: [
      { name: 'Alle suchen mit', wirkung: { frische: -3, moral: 1.02 }, folge: 'Die Schuhe lagen im Kofferraum des Zeugwarts. Großer Jubel.' },
      { name: 'Neue Schuhe kaufen', wirkung: { kasse: -200 }, folge: 'Glänzende neue Schuhe. {spieler} schaut sie misstrauisch an.' },
      { name: 'Glück ist Kopfsache', wirkung: { moral: 0.98 }, folge: '{spieler} nickt. Er glaubt kein Wort.' }
    ] },
  { id: 'grill', titel: 'Grillstand am Stadion?',
    text: 'Ein Metzger aus dem Ort will an Spieltagen einen Grill am Stadion aufstellen und bietet {geld} Standmiete.',
    standard: 2, wahl: [
      { name: 'Annehmen', wirkung: { kasse: 500, vertrauen: -1 }, folge: 'Es duftet herrlich. Die Wirtin des Vereinsheims beschwert sich beim Vorstand.' },
      { name: 'Das Vereinsheim grillt selbst', wirkung: { kasse: 200, fans: 2, frische: -3 }, folge: 'Die Spieler stehen selbst am Rost. Die Würstchen sind schwarz, die Fans begeistert.' },
      { name: 'Ablehnen', wirkung: {}, folge: 'Alles bleibt, wie es ist.' }
    ] },
  { id: 'homestory', titel: 'Homestory über den Trainer?',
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
  { id: 'lied', titel: 'Fanclub dichtet Vereinslied',
    text: 'Unser Fanclub hat ein Vereinslied gedichtet. Es reimt sich „{verein}“ auf „wir gewinnen allein“ und dauert elf Minuten.',
    standard: 2, wahl: [
      { name: 'Im Stadion spielen', wirkung: { kasse: -300, fans: 4 }, folge: 'Neue Lautsprecher, elf Minuten Gänsehaut. Die Fans singen jede Zeile mit.', schlagzeile: 'Elf Minuten Gänsehaut: Das neue Lied von {verein}' },
      { name: 'Nur in der Kabine', wirkung: { moral: 1.02 }, folge: 'Die Mannschaft singt es vor dem Spiel. Leider auswendig.' },
      { name: 'Höflich ablehnen', wirkung: { fans: -2 }, folge: 'Der Fanclub ist gekränkt und singt es trotzdem.' }
    ] },
  // ---------- Zweite Runde: mehr Entscheidungen, einige mit offenem Ausgang ----------
  { id: 'wettbuero', titel: 'Wettbüro will Bandenwerbung',
    text: 'Ein Wettbüro aus der Kreisstadt bietet {geld} für eine Bande direkt hinter dem Tor. Der Vorstand rümpft schon die Nase.',
    standard: 2, wahl: [
      { name: 'Große Bande, großes Geld', wirkung: { umsatz: 1500, vertrauen: -4, fans: -2 }, folge: 'Das Geld ist da. Die Stimmung im Vorstand ist frostig.' },
      { name: 'Nur ein kleiner Aufkleber', wirkung: { umsatz: 400, vertrauen: -1 }, folge: 'Der Aufkleber klebt am Kassenhäuschen. Kaum einer sieht ihn.' },
      { name: 'Ablehnen', wirkung: { vertrauen: 1 }, folge: 'Der Vorstand nickt zufrieden. Der Kassenwart seufzt.' }
    ] },
  { id: 'promis', titel: 'Spiel gegen die Promi-Elf?',
    text: 'Eine Elf aus Schlagersängern und Wetterfeen will unter der Woche gegen uns spielen. Für einen guten Zweck, aber {geld} bleiben bei uns.',
    standard: 2, wahl: [
      { name: 'Mit der ersten Elf', wirkung: { umsatz: 800, fans: 3, frische: -8 }, folge: 'Volles Haus, 9:2 gewonnen, und alle Beine sind schwer.', schlagzeile: 'Wetterfee trifft gegen {verein}: Spaß für 600 Zuschauer' },
      { name: 'Mit der Jugend', wirkung: { umsatz: 300, fans: 2 }, folge: 'Die Talente spielen groß auf. Ein Schlagersänger verlangt danach die Telefonnummer des Torwarts.' },
      { name: 'Absagen', wirkung: {}, folge: 'Die Promi-Elf spielt jetzt beim Nachbarverein. Der lacht sich ins Fäustchen.' }
    ] },
  { id: 'waschmaschine', titel: 'Die Waschmaschine ist kaputt',
    text: 'Die Waschmaschine des Zeugwarts hat nach 22 Jahren aufgegeben. Morgen braucht die Mannschaft saubere Trikots.',
    standard: 1, wahl: [
      { name: 'Neue Maschine kaufen', wirkung: { kasse: -800 }, folge: 'Die neue Maschine schleudert so leise, dass der Zeugwart sie immer wieder kontrolliert.' },
      { name: 'Waschsalon im Ort', wirkung: { kasse: -100 }, folge: 'Der Zeugwart sitzt mit vier Taschen im Waschsalon.',
        wagnis: { chance: 0.6, gut: {}, schlecht: { fans: -2, moral: 0.98 }, folgeGut: 'Alles blütenweiß.', folgeSchlecht: 'Leider lief eine rote Socke mit. Wir spielen in Zartrosa.', schlagzeileSchlecht: 'Zartrosa statt Vereinsfarben: Waschpanne bei {verein}' } },
      { name: 'Jeder wäscht selbst', wirkung: { moral: 0.98 }, folge: 'Drei Trikots sind eingelaufen, eins riecht nach Weichspüler mit Lavendel.' }
    ] },
  { id: 'streit', titel: 'Krach in der Kabine',
    text: '{spieler} und der Kapitän haben sich nach dem Training lautstark über die Elfmeterreihenfolge gestritten. Die Mannschaft schaut zu Ihnen.',
    standard: 2, wahl: [
      { name: 'Aussprache mit allen', wirkung: { frische: -2, moral: 1.02 }, folge: 'Eine Stunde reden, dann Handschlag. Die Luft ist rein.' },
      { name: '{spieler} bestrafen', wirkung: { kasse: 200, spielerFrische: -30, moral: 1.01 }, folge: '{spieler} zahlt in die Mannschaftskasse und muss Extrarunden laufen. Die anderen sind beeindruckt.' },
      { name: 'Sollen sie selbst klären', wirkung: { moral: 0.96 }, folge: 'Sie klären es nicht. Beim Aufwärmen reden beide kein Wort miteinander.' }
    ] },
  { id: 'gala', titel: 'Galadinner am Vorabend',
    text: 'Unser Hauptsponsor lädt die ganze Mannschaft zu seinem Firmenjubiläum ein. Leider am Abend vor dem Spiel, mit Buffet und Live-Band.',
    standard: 1, wahl: [
      { name: 'Alle gehen hin', wirkung: { umsatz: 600, vertrauen: 2, frische: -6, moral: 0.98 }, folge: 'Der Sponsor ist gerührt und legt etwas drauf. Um Mitternacht tanzt der Torwart Polonaise.' },
      { name: 'Nur Sie und der Kapitän', wirkung: { vertrauen: 1 }, folge: 'Höflich und kurz. Der Sponsor hätte sich mehr gewünscht.' },
      { name: 'Absagen', wirkung: { vertrauen: -3 }, folge: 'Der Sponsor ist verschnupft. Der Vorstand ruft zweimal an.' }
    ] },
  { id: 'hochzeit', titel: '{spieler} heiratet',
    text: '{spieler} heiratet am Freitag vor dem Spiel und hat die ganze Mannschaft eingeladen. Die Feier geht erfahrungsgemäß lang.',
    standard: 1, wahl: [
      { name: 'Alle feiern mit', wirkung: { frische: -10, moral: 1.05 }, folge: 'Die Mannschaft singt ein Ständchen, die Braut weint, der Bräutigam auch. Samstagmorgen sind alle müde, aber glücklich.', schlagzeile: 'Ganz {verein} feiert die Hochzeit von {spieler}' },
      { name: 'Hingehen, um zehn ins Bett', wirkung: { frische: -3, moral: 1.02 }, folge: 'Um zehn klatscht der Trainer in die Hände. Zwei Spieler verstecken sich hinter der Torte.' },
      { name: 'Nur {spieler} feiert', wirkung: { spielerFrische: -35 }, folge: 'Ein schöner Tag für {spieler}. Am Spieltag hat er kleine Augen.' }
    ] },
  { id: 'heiler', titel: 'Ein Wunderheiler meldet sich', nur: 'verletzt',
    text: 'Ein Mann mit Pendel und Kräutersalbe verspricht, die Verletzung von {spieler} in einer Sitzung zu heilen. Er will {geld}.',
    standard: 2, wahl: [
      { name: 'Den Heiler holen', wirkung: { kasse: -300 }, folge: 'Es riecht nach Kampfer und Lavendel.',
        wagnis: { chance: 0.25, gut: { heilen: 3 }, schlecht: { fans: -1 }, folgeGut: 'Und tatsächlich: {spieler} läuft schon wieder! Der Physio ist sprachlos.', folgeSchlecht: 'Wirkung: keine. Die Lokalzeitung hat ein Foto vom Pendel.', schlagzeileGut: 'Wunder bei {verein}? {spieler} nach Kräutersalbe wieder fit' } },
      { name: 'Extraschichten beim Physio', wirkung: { kasse: -500, heilen: 1 }, folge: 'Tägliche Behandlung. {spieler} ist ein Spiel früher zurück.' },
      { name: 'Geduld haben', wirkung: {}, folge: 'Die Verletzung heilt in ihrem Tempo.' }
    ] },
  { id: 'hallenturnier', titel: 'Hallenturnier für die Jugend', nur: 'jugend',
    text: 'Unsere A-Jugend ist zu einem Hallenturnier eingeladen. Startgeld {geld}, dafür kommen Scouts aus der ganzen Region.',
    standard: 1, wahl: [
      { name: 'Anmelden', wirkung: { kasse: -300 }, folge: 'Die Talente fahren mit dem Vereinsbus zur Halle.',
        wagnis: { chance: 0.4, gut: { fans: 3, ruf: 2 }, schlecht: {}, folgeGut: 'Turniersieg! Der Pokal steht jetzt im Vereinsheim, gleich neben dem Kegelpokal.', folgeSchlecht: 'Vorrunde, dann Pommes. Schön war es trotzdem.', schlagzeileGut: 'Jugend von {verein} gewinnt Hallenturnier' } },
      { name: 'Lieber trainieren', wirkung: {}, folge: 'Die Jugend trainiert weiter auf dem Kunstrasen.' }
    ] },
  { id: 'reporter', titel: 'Reporter filmt das Training',
    text: 'Ein Hobby-Reporter steht mit Kamera am Zaun und filmt unser Abschlusstraining. Angeblich kennt er den Trainer von {gegner}.',
    standard: 2, wahl: [
      { name: 'Training verlegen', wirkung: { frische: -3 }, folge: 'Ab auf den Nebenplatz hinter der Hecke. Der Rasen dort ist eine Buckelpiste.' },
      { name: 'Falsche Taktik vorspielen', wirkung: {}, folge: 'Die Mannschaft probt mit großer Ernsthaftigkeit eine 1-1-8-Aufstellung.',
        wagnis: { chance: 0.5, gut: { moral: 1.04 }, schlecht: { ruf: -2, fans: -1 }, folgeGut: 'Der Gegner fällt darauf herein und wirkt beim Anpfiff völlig verwirrt.', folgeSchlecht: 'Das Video landet im Internet. Alle lachen, nur nicht über den Gegner.', schlagzeileSchlecht: '1-1-8? Rätselhaftes Training bei {verein}' } },
      { name: 'Einladen und Kaffee anbieten', wirkung: { fans: 2, moral: 0.98 }, folge: 'Der Reporter wird zum Fan und bleibt bis zum Ende. Der Gegner weiß jetzt allerdings alles.' }
    ] },
  { id: 'farbe', titel: 'Vereinsheim angemalt', nur: 'heim',
    text: 'Fans von {gegner} haben in der Nacht unser Vereinsheim in ihren Farben angemalt. Am Samstag ist Heimspiel gegen genau diesen Gegner.',
    standard: 0, wahl: [
      { name: 'Maler bestellen', wirkung: { kasse: -400 }, folge: 'Bis zum Anpfiff ist alles wieder in Vereinsfarben. Nur der Schornstein schimmert noch verdächtig.' },
      { name: 'So lassen und anheizen', wirkung: { moral: 1.04, vertrauen: -2 }, folge: 'Die Mannschaft sieht die Farbe und ist heiß wie nie. Der Vorstand findet den Anblick unerträglich.' },
      { name: 'Fans streichen selbst', wirkung: { fans: 2, kasse: -100, frische: -2 }, folge: 'Ein Malerfest mit Würstchen. Einige Spieler helfen und haben Farbe im Haar.', schlagzeile: 'Fans von {verein} greifen zum Pinsel' }
    ] },
  { id: 'erbe', titel: 'Erbschaft mit Haken',
    text: 'Ein verstorbenes Ehrenmitglied hat dem Verein {geld} vermacht. Bedingung: Das Vereinsheim soll künftig nach seinem Dackel „Waldi“ heißen.',
    standard: 0, wahl: [
      { name: 'Annehmen', wirkung: { umsatz: 3000, fans: -1 }, folge: 'Willkommen im „Waldi-Heim“. Die Fans gewöhnen sich langsam daran.', schlagzeile: '{verein} tauft Vereinsheim auf den Namen eines Dackels' },
      { name: 'Annehmen und Dackel-Fest feiern', wirkung: { umsatz: 2500, fans: 2 }, folge: 'Mit Dackel-Rennen zur Einweihung. Ein bisschen Geld ging für Würstchen drauf, aber alle lieben es.' },
      { name: 'Ablehnen', wirkung: { vertrauen: -2 }, folge: 'Das Geld geht an den Kaninchenzüchterverein. Der Vorstand rauft sich die Haare.' }
    ] },
  { id: 'berater', titel: 'Der Berater von {spieler}',
    text: 'Der Berater von {spieler} steht im Büro: Entweder {geld} Treueprämie, oder sein Klient „denkt über seine Zukunft nach“.',
    standard: 2, wahl: [
      { name: 'Prämie zahlen', wirkung: { umsatz: -1200, spielerFrische: 10, moral: 1.01 }, folge: '{spieler} strahlt und gibt im Training Vollgas.' },
      { name: 'Hart bleiben', wirkung: {}, folge: 'Sie zeigen dem Berater freundlich die Tür.',
        wagnis: { chance: 0.6, gut: { vertrauen: 2 }, schlecht: { moral: 0.95 }, folgeGut: '{spieler} kommt am nächsten Tag und sagt, er fühle sich wohl hier. Der Vorstand ist beeindruckt.', folgeSchlecht: '{spieler} schmollt und steckt die halbe Kabine damit an.' } },
      { name: 'Persönliches Gespräch', wirkung: { moral: 0.99 }, folge: 'Ein langes Gespräch ohne Berater. {spieler} bleibt, ist aber noch nicht ganz überzeugt.' }
    ] },
  { id: 'kuehlschrank', titel: 'Kühlschrank kaputt', nur: 'heim',
    text: 'Der große Getränkekühlschrank im Vereinsheim hat den Geist aufgegeben. Am Samstag kommen hunderte durstige Fans.',
    standard: 2, wahl: [
      { name: 'Neuen kaufen', wirkung: { kasse: -700, fans: 1 }, folge: 'Eiskalte Getränke. Die Fans merken keinen Unterschied, die Wirtin schon.' },
      { name: 'Eis vom Fischhändler', wirkung: { kasse: -100, fans: 1, frische: -2 }, folge: 'Die Spieler schleppen Eiskisten. Die Getränke riechen dezent nach Hering.' },
      { name: 'Warm ausschenken', wirkung: { fans: -3 }, folge: 'Lauwarme Limo. Die Fans beschweren sich lautstark.' }
    ] },
  { id: 'altherren', titel: 'Alte Herren wollen den Platz',
    text: 'Unsere Alten Herren haben ein Jubiläumsspiel und wollen dafür den Hauptplatz am Tag des Abschlusstrainings.',
    standard: 0, wahl: [
      { name: 'Platz teilen', wirkung: { moral: 0.99, vertrauen: 1 }, folge: 'Halber Platz fürs Training, die andere Hälfte für die Alten Herren. Einer von ihnen grätscht einen Stürmer um.' },
      { name: 'Platz abgeben', wirkung: { vertrauen: 2, frische: 3 }, folge: 'Die Mannschaft hat frei und erholt sich. Die Alten Herren spendieren ein Fass.' },
      { name: 'Die Profis gehen vor', wirkung: { vertrauen: -3 }, folge: 'Die Alten Herren sind beleidigt. Ihr Kapitän sitzt im Vorstand.' }
    ] },
  { id: 'influencer', titel: 'Ein Fußball-Influencer kommt',
    text: 'Ein Fußball-Influencer mit 80.000 Followern will ein Video bei uns drehen: Trickschüsse, Kabinenrundgang, „Challenges“.',
    standard: 1, wahl: [
      { name: 'Alles mitmachen', wirkung: { fans: 4, frische: -4 }, folge: 'Die Spieler versuchen Lattenkreuz-Treffer aus 30 Metern.',
        wagnis: { chance: 0.6, gut: { ruf: 2 }, schlecht: { ruf: -1, moral: 0.98 }, folgeGut: 'Das Video geht durch die Decke. Plötzlich kennt jeder {verein}.', folgeSchlecht: 'Im Video sieht man vor allem Fehlschüsse. Die Kommentare sind gnadenlos.', schlagzeileGut: 'Internet-Hit: Trickschuss-Video von {verein} begeistert' } },
      { name: 'Nur Kabinenrundgang', wirkung: { fans: 2 }, folge: 'Ein harmloses Video. Der Zeugwart hat seinen großen Auftritt.' },
      { name: 'Absagen', wirkung: {}, folge: 'Ruhe im Training. Der Influencer dreht jetzt beim Tennisclub.' }
    ] },
  { id: 'disco', titel: '{spieler} in der Disco',
    text: 'Ein Fan hat {spieler} um drei Uhr nachts in der Dorfdisco gesehen. Zwei Tage vor dem Spiel. Das Foto macht schon die Runde.',
    standard: 2, wahl: [
      { name: 'Geldstrafe', wirkung: { kasse: 300, moral: 1.01 }, folge: '{spieler} zahlt in die Mannschaftskasse. Die Kollegen planen davon die Weihnachtsfeier.' },
      { name: 'Extratraining um sieben', wirkung: { spielerFrische: -25, vertrauen: 1 }, folge: '{spieler} läuft im Morgengrauen Runden. Der Vorstand schaut zufällig vorbei.' },
      { name: 'Augen zudrücken', wirkung: { moral: 0.97, vertrauen: -2 }, folge: 'Ein paar Spieler fragen sich, ob für sie dieselben Regeln gelten.' }
    ] },
  { id: 'wuerstchen', titel: 'Sponsor zahlt in Würstchen',
    text: 'Ein Bandensponsor ist knapp bei Kasse und bietet statt der vereinbarten {geld} zweihundert Bratwürste an.',
    standard: 0, wahl: [
      { name: 'Würstchen nehmen', wirkung: { fans: 2 }, folge: 'Gratis-Bratwurst für die ersten Zuschauer. Die Stimmung ist großartig.' },
      { name: 'Auf das Geld bestehen', wirkung: { kasse: -200 }, folge: 'Der Anwalt kostet erst einmal etwas.',
        wagnis: { chance: 0.5, gut: { umsatz: 1500 }, schlecht: { fans: -1 }, folgeGut: 'Der Sponsor zahlt doch. Ganz ohne Würstchen.', folgeSchlecht: 'Der Sponsor ist wirklich pleite. Kein Geld, keine Würstchen, schlechte Laune.' } }
    ] },
  { id: 'maehroboter', titel: 'Mähroboter zum Testen',
    text: 'Eine Firma bietet uns kostenlos einen Mähroboter zum Testen an. Unser Platzwart ist skeptisch.',
    standard: 1, wahl: [
      { name: 'Ausprobieren', wirkung: {}, folge: 'Der Roboter heißt jetzt „Rasenmeister“.',
        wagnis: { chance: 0.7, gut: { kasse: 200, fans: 1 }, schlecht: { fans: -2, vertrauen: -1 }, folgeGut: 'Er mäht perfekte Streifen, und der Platzwart hat endlich Zeit für sein Kreuzworträtsel.', folgeSchlecht: 'Der Roboter fährt mitten im Spiel auf den Platz und mäht die Eckfahne um. Das Video kennt jetzt jeder.', schlagzeileSchlecht: 'Roboter stürmt das Spielfeld bei {verein}' } },
      { name: 'Der Platzwart bleibt', wirkung: { vertrauen: 1 }, folge: 'Der Platzwart bringt aus Dankbarkeit selbst gebackenen Kuchen mit.' }
    ] },
  { id: 'bierzelt', titel: 'Bierzelt auf dem Sportplatz?',
    text: 'Das Dorffest sucht einen Platz für sein Bierzelt und bietet {geld} Miete für unseren Trainingsplatz. Drei Tage Blasmusik inklusive.',
    standard: 1, wahl: [
      { name: 'Vermieten', wirkung: { kasse: 1200, moral: 0.97, fans: 1 }, folge: 'Drei Tage Blasmusik. Danach ist der Rasen ein Acker, und die Mannschaft trainiert im Wald.' },
      { name: 'Ablehnen', wirkung: { vertrauen: -1 }, folge: 'Das Zelt steht jetzt auf dem Parkplatz vom Supermarkt.' },
      { name: 'Mit eigenem Stand mitmachen', wirkung: { kasse: 500, frische: -4, fans: 2 }, folge: 'Die Spieler zapfen Bier für den guten Zweck. Der Kapitän ist ein Naturtalent.' }
    ] },
  { id: 'abschied', titel: 'Abschied für die Legende',
    text: 'Unsere Vereinslegende, 300 Spiele für {verein}, wünscht sich ein Abschiedsspiel mit der aktuellen Mannschaft.',
    standard: 0, wahl: [
      { name: 'Großes Fest machen', wirkung: { umsatz: 700, fans: 4, frische: -6 }, folge: 'Volles Stadion, Tränen und ein letzter Freistoß ins Glück.', schlagzeile: 'Gänsehaut beim Abschied: Legende von {verein} sagt leise Servus' },
      { name: 'Kleines Spiel nach dem Training', wirkung: { fans: 1, moral: 1.02 }, folge: 'Ein schöner Abend unter Freunden. Die Legende spendiert die Getränke.' },
      { name: 'Keine Zeit im Moment', wirkung: { fans: -3, vertrauen: -2 }, folge: 'Die Legende ist traurig. Die halbe Stadt auch.' }
    ] },
  { id: 'ritual', titel: 'Der Kapitän will ein Ritual',
    text: 'Unser Kapitän hat gelesen, dass ein großes Team vor jedem Spiel gemeinsam ein Lied summt. Er möchte das jetzt auch einführen.',
    standard: 2, wahl: [
      { name: 'Ja, alle summen', wirkung: {}, folge: 'Elf Männer summen im Kabinengang.',
        wagnis: { chance: 0.5, gut: { moral: 1.04 }, schlecht: { moral: 0.98, ruf: -1 }, folgeGut: 'Es funktioniert! Die Mannschaft läuft wie verwandelt auf den Platz.', folgeSchlecht: 'Der Gegner hört es durch die Wand und lacht laut mit.' } },
      { name: 'Lieber ein Abklatschen', wirkung: { moral: 1.01 }, folge: 'Ein kräftiger Handschlag für jeden. Bodenständig.' },
      { name: 'Nein, Konzentration', wirkung: {}, folge: 'Der Kapitän summt jetzt allein in der Dusche.' }
    ] },
  { id: 'aerztin', titel: 'Großer Gesundheitscheck?', nur: 'verletzt',
    text: 'Eine Sportärztin aus der Stadt bietet einen Gesundheitscheck für die ganze Mannschaft an. Kostet {geld}, dauert einen Trainingstag.',
    standard: 2, wahl: [
      { name: 'Ganze Mannschaft', wirkung: { kasse: -600, frische: 5 }, folge: 'Blutwerte, Laktat, Ernährungsplan. Alle fühlen sich wie Profis.' },
      { name: 'Nur die Verletzten', wirkung: { kasse: -250, heilen: 1 }, folge: 'Die Ärztin findet bei {spieler} eine bessere Behandlung.' },
      { name: 'Brauchen wir nicht', wirkung: {}, folge: 'Der Physio zuckt mit den Schultern. Er macht das schon seit 30 Jahren so.' }
    ] },
  { id: 'eltern', titel: 'Eltern beschweren sich', nur: 'jugend',
    text: 'Die Eltern der A-Jugend beschweren sich: Ihre Kinder trainieren immer auf dem schlechtesten Platz und erst ab 20 Uhr.',
    standard: 2, wahl: [
      { name: 'Jugend auf den Hauptplatz', wirkung: { fans: 2, frische: -3 }, folge: 'Die Profis trainieren jetzt früher. Die Eltern backen zum Dank Kuchen.' },
      { name: 'Flutlicht länger an', wirkung: { kasse: -400, fans: 2 }, folge: 'Teurer Strom, aber zufriedene Eltern.' },
      { name: 'Profis gehen vor', wirkung: { fans: -3, vertrauen: -1 }, folge: 'Die Eltern schreiben einen Leserbrief. Er ist lang.' }
    ] },
  { id: 'buergermeister', titel: 'Bürgermeister will aufs Foto', nur: 'spitze',
    text: 'Wir stehen oben in der Tabelle, und plötzlich interessiert sich der Bürgermeister für Fußball. Er möchte vor dem Spiel ein Foto mit der Mannschaft.',
    standard: 0, wahl: [
      { name: 'Gern, mit Ansprache', wirkung: { vertrauen: 3, moral: 0.98 }, folge: 'Die Ansprache dauert 25 Minuten. Das Aufwärmen fällt kürzer aus.', schlagzeile: 'Bürgermeister drückt {verein} die Daumen' },
      { name: 'Foto nach dem Spiel', wirkung: { vertrauen: 1 }, folge: 'Der Bürgermeister wartet geduldig. Hoffentlich gibt es etwas zu feiern.' },
      { name: 'Keine Zeit für Politik', wirkung: { vertrauen: -2, moral: 1.01 }, folge: 'Volle Konzentration. Der Bürgermeister ist eingeschnappt.' }
    ] },
  { id: 'krisengipfel', titel: 'Fans fordern Aussprache', nur: 'keller',
    text: 'Nach den schlechten Ergebnissen stehen fünfzig Fans mit Transparenten vor dem Vereinsheim und wollen mit Ihnen und der Mannschaft reden.',
    standard: 2, wahl: [
      { name: 'Raus zu den Fans', wirkung: {}, folge: 'Trainer und Mannschaft stellen sich den Fans.',
        wagnis: { chance: 0.6, gut: { fans: 4, moral: 1.04 }, schlecht: { fans: -2, moral: 0.96 }, folgeGut: 'Ehrliche Worte, am Ende gibt es Applaus. Die Mannschaft ist wie befreit.', folgeSchlecht: 'Es wird laut, ein Becher fliegt. Die Spieler sind verunsichert.', schlagzeileGut: 'Aussprache bei {verein}: Fans stehen hinter der Mannschaft' } },
      { name: 'Nur Sie sprechen', wirkung: { fans: 1, vertrauen: 1 }, folge: 'Sie stellen sich allein vor die Fans. Der Vorstand rechnet Ihnen das hoch an.' },
      { name: 'Training hinter verschlossenen Türen', wirkung: { fans: -3, moral: 1.02 }, folge: 'Die Mannschaft trainiert in Ruhe. Die Transparente hängen jetzt am Zaun.' }
    ] },
  // ---------- Sponsoren melden sich (nur mit Hauptsponsor, Absender ist der Sponsor) ----------
  { id: 'trikotdesign', titel: 'Neues Trikot-Design', sponsor: true,
    text: '{sponsor} möchte das Trikot neu gestalten lassen und bietet {geld} dafür. Bedingung: Das Logo wird doppelt so groß.',
    standard: 1, wahl: [
      { name: 'Großes Logo, volles Geld', wirkung: { umsatz: 2500, fans: -2, laune: 12 }, folge: 'Das Logo leuchtet bis in die letzte Reihe. Ein paar Fans nennen das Trikot „die Litfaßsäule“.', schlagzeile: 'Neues Trikot bei {verein}: Das Logo ist kaum zu übersehen' },
      { name: 'Fans entwerfen mit', wirkung: { umsatz: 1000, fans: 3, laune: 4 }, folge: 'Ein Wettbewerb unter den Fans bringt ein wunderschönes Trikot. Das Logo ist normal groß.', schlagzeile: 'Fans entwerfen neues Trikot für {verein}' },
      { name: 'Altes Trikot behalten', wirkung: { vertrauen: -1, laune: -8 }, folge: 'Tradition geht vor. {sponsor} ist etwas verschnupft.' }
    ] },
  { id: 'werbespot', titel: 'Sponsor dreht Werbespot', sponsor: true,
    text: '{sponsor} will mit {spieler} einen Werbespot drehen. Gage: {geld}. Der Dreh dauert einen ganzen Trainingstag.',
    standard: 1, wahl: [
      { name: 'Zusagen', wirkung: { umsatz: 1500, spielerFrische: -20, laune: 10 }, folge: '{spieler} lächelt dreißigmal in die Kamera. Am Ende tun die Wangen weh.' },
      { name: 'Nur kurzes Foto', wirkung: { umsatz: 500 }, folge: 'Ein Foto, ein Handschlag, fertig. {sponsor} hätte gern mehr gehabt.' },
      { name: 'Absagen', wirkung: { vertrauen: -1, laune: -8 }, folge: 'Training geht vor. {sponsor} sucht sich einen anderen Verein für den Spot.' }
    ] },
  { id: 'firmenlauf', titel: 'Einladung zum Firmenlauf', sponsor: true,
    text: '{sponsor} veranstaltet einen Firmenlauf und möchte, dass die Mannschaft mitläuft. Für jeden Spieler gibt es eine Spende.',
    standard: 1, wahl: [
      { name: 'Alle laufen mit', wirkung: { kasse: 1200, frische: -6, fans: 2, laune: 12 }, folge: 'Zehn Kilometer in Vereinsfarben. Die Mannschaft kommt geschlossen ins Ziel.' },
      { name: 'Nur die Ersatzspieler', wirkung: { kasse: 500, fans: 1, laune: 4 }, folge: 'Die Ersatzbank läuft und hat Spaß. Die Stammspieler schonen sich.' },
      { name: 'Keine Zeit', wirkung: { vertrauen: -1, laune: -8 }, folge: 'Volle Konzentration aufs Spiel. {sponsor} trägt es mit Fassung.' }
    ] },
  { id: 'trainingsanzug', titel: 'Neue Trainingsanzüge', sponsor: true,
    text: '{sponsor} schenkt uns neue Trainingsanzüge. Leider in Matschbraun mit gelben Streifen.',
    standard: 0, wahl: [
      { name: 'Dankend anziehen', wirkung: { kasse: 600, moral: 0.99, laune: 8 }, folge: 'Die Spieler sehen aus wie Honigbienen im Herbst. Es spart aber Geld.' },
      { name: 'Umtauschen lassen', wirkung: { vertrauen: -1, moral: 1.02, laune: -8 }, folge: 'Die neuen Anzüge sind schlicht und schick. {sponsor} findet uns etwas eitel.' }
    ] },
  { id: 'freikarten', titel: 'Sponsor will Freikarten', sponsor: true, nur: 'heim',
    text: '{sponsor} möchte zum nächsten Heimspiel die ganze Belegschaft einladen und bittet um 300 Freikarten.',
    standard: 0, wahl: [
      { name: 'Gern, volle Ränge', wirkung: { kasse: -400, fans: 2, moral: 1.02, laune: 12 }, folge: 'Das Stadion ist voller als sonst und die Stimmung prächtig.' },
      { name: 'Ermäßigte Karten', wirkung: { kasse: 300, laune: 2 }, folge: 'Die Belegschaft zahlt den halben Preis. Alle sind einigermaßen zufrieden.' },
      { name: 'Ablehnen', wirkung: { vertrauen: -2, laune: -12 }, folge: 'Die Karten bleiben im Verkauf. {sponsor} ruft beim Vorstand an.' }
    ] },
  { id: 'sponsorkritik', titel: 'Sponsor ist unzufrieden', sponsor: true, nur: 'keller',
    text: '{sponsor} ist mit der sportlichen Lage gar nicht glücklich und kündigt an, die Prämien zu überdenken.',
    standard: 1, wahl: [
      { name: 'Klassenerhalt versprechen', wirkung: {}, folge: 'Sie versprechen dem Sponsor, dass die Mannschaft die Kurve kriegt.',
        wagnis: { chance: 0.5, gut: { umsatz: 1500, vertrauen: 1, laune: 15 }, schlecht: { vertrauen: -3, laune: -10 }, folgeGut: '{sponsor} glaubt Ihnen und legt sogar eine Motivationsprämie drauf.', folgeSchlecht: '{sponsor} hält das für leere Worte und beschwert sich beim Vorstand.' } },
      { name: 'Zum Essen einladen', wirkung: { kasse: -200, vertrauen: 1, laune: 12 }, folge: 'Bei Schnitzel und Bier glätten sich die Wogen.' },
      { name: 'Nicht reagieren', wirkung: { vertrauen: -2, laune: -12 }, folge: '{sponsor} schreibt einen gereizten Brief an den Vorstand.' }
    ] },
  { id: 'gewerbeschau', titel: 'Stand auf der Gewerbeschau', sponsor: true,
    text: '{sponsor} hat einen Stand auf der Gewerbeschau und möchte, dass zwei Spieler am Sonntag Autogramme geben.',
    standard: 0, wahl: [
      { name: 'Zwei Spieler schicken', wirkung: { fans: 2, frische: -2, laune: 12 }, folge: 'Lange Schlangen am Stand. {sponsor} strahlt.' },
      { name: 'Selbst hingehen', wirkung: { vertrauen: 1, laune: 5 }, folge: 'Sie geben selbst Autogramme. Erstaunlich viele Menschen wollen eins.' },
      { name: 'Absagen', wirkung: { vertrauen: -1, laune: -8 }, folge: 'Der Stand bleibt ohne Fußballer. {sponsor} verteilt Kugelschreiber.' }
    ] },
  { id: 'stadionname', titel: 'Stadion umbenennen?', sponsor: true, nur: 'ohneNamen',
    text: '{sponsor} bietet {geld}, wenn das Stadion eine Saison lang den Firmennamen trägt. Die Traditionalisten sind schon empört.',
    standard: 1, wahl: [
      { name: 'Namen verkaufen', wirkung: { umsatz: 4000, fans: -5, laune: 15 }, folge: 'Das Stadion heißt jetzt anders. In der Kurve hängt ein Protestbanner.', schlagzeile: 'Stadionname verkauft: Fans von {verein} empört' },
      { name: 'Nur die Haupttribüne', wirkung: { umsatz: 1500, fans: -1, laune: 6 }, folge: 'Die Tribüne trägt den Firmennamen, das Stadion bleibt, wie es war.' },
      { name: 'Tradition bleibt', wirkung: { fans: 3, vertrauen: -1, laune: -6 }, folge: 'Die Fans feiern die Entscheidung. Der Kassenwart seufzt.' }
    ] },
  { id: 'jugendtrikots', titel: 'Trikots für die Jugend', sponsor: true, nur: 'jugend',
    text: '{sponsor} würde der Jugend neue Trikots spendieren, wenn die Kinder beim Firmenfest einlaufen.',
    standard: 0, wahl: [
      { name: 'Gern', wirkung: { fans: 3, kasse: 300, laune: 8 }, folge: 'Die Kinder laufen stolz ein. Die Eltern machen hundert Fotos.' },
      { name: 'Trikots selbst kaufen', wirkung: { kasse: -800, fans: 1, laune: -4 }, folge: 'Die Jugend hat neue Trikots, ganz ohne Firmenfest.' }
    ] },
  // ---------- Sonderereignisse nach Erfolgen (kommen nie zufällig) ----------
  { id: 'herbstfest', titel: 'Herbstmeisterfest', sonder: true,
    text: 'Wir sind Herbstmeister! Der Festausschuss möchte feiern und fragt, wie groß es werden soll.',
    standard: 1, wahl: [
      { name: 'Großes Fest mit Band', wirkung: { kasse: -1500, fans: 5, moral: 1.03 }, folge: 'Die halbe Stadt feiert mit. Die Band spielt bis Mitternacht.', schlagzeile: 'Herbstmeister {verein} feiert mit der ganzen Stadt' },
      { name: 'Grillabend im Vereinsheim', wirkung: { kasse: -300, fans: 2, moral: 1.02 }, folge: 'Würstchen, Kartoffelsalat, gute Laune. Genau richtig.' },
      { name: 'Erst am Saisonende', wirkung: { moral: 1.01, vertrauen: 1 }, folge: 'Abgerechnet wird zum Schluss. Der Vorstand nickt zufrieden.' }
    ] },
  { id: 'kanone', titel: 'Torjäger-Ehrung', sonder: true, wer: 'torjaeger',
    text: 'Der Grünland-Bote möchte {spieler} als besten Torjäger der Liga mit einer Bronzekanone ehren. Die Feier wäre am Abend vor dem Spiel.',
    standard: 1, wahl: [
      { name: 'Feier mit der Mannschaft', wirkung: { fans: 3, frische: -3, moral: 1.02 }, folge: '{spieler} hält eine kurze Rede. Die Mannschaft hebt ihn auf die Schultern.', schlagzeile: 'Bronzekanone für {spieler}' },
      { name: 'Ehrung in der Halbzeit', wirkung: { fans: 2 }, folge: 'Das Stadion applaudiert, {spieler} winkt verlegen.' }
    ] },
  // Meisterfeier und Pokalparty: seit den eigenen Feiern (daten/feiern.js) nur noch für ältere Spielstände, die den Brief schon bestellt haben
  { id: 'meisterfeier', titel: 'Meisterfeier', sonder: true,
    text: 'Die Meisterschaft ist gewonnen! Die Stadt bietet einen Empfang auf dem Rathausbalkon an, die Fans wollen einen Autokorso.',
    standard: 0, wahl: [
      { name: 'Rathausbalkon', wirkung: { vertrauen: 4, fans: 3 }, folge: 'Tausende auf dem Marktplatz. Der Bürgermeister hält eine viel zu lange Rede.', schlagzeile: 'Meisterempfang: {verein} auf dem Rathausbalkon' },
      { name: 'Autokorso mit den Fans', wirkung: { kasse: -500, fans: 6 }, folge: 'Hupen bis in die Nacht. Die Fans werden davon noch lange erzählen.' },
      { name: 'Prämie für die Mannschaft', wirkung: { umsatz: -2000, moral: 1.05, vertrauen: -1 }, folge: 'Die Spieler freuen sich über die Prämie und starten hochmotiviert in die neue Saison.' }
    ] },
  { id: 'aufstiegsgeschenk', titel: 'Geschenk zum Aufstieg', sonder: true,
    text: 'Die Stadt gratuliert zum Aufstieg und möchte dem Verein etwas schenken. Zur Wahl stehen neue Stehplätze, ein Flutlicht oder ein Zuschuss in bar.',
    standard: 2, wahl: [
      { name: 'Neue Stehplätze', wirkung: { geschenk: { id: 'steh', anteil: 0 }, fans: 1 }, folge: 'Die Bagger rollen an. Bald passen mehr Fans ins Stadion.' },
      { name: 'Flutlicht', wirkung: { geschenk: { id: 'flutlicht', anteil: 0 } }, folge: 'Bald leuchten vier Masten über dem Platz.' },
      { name: 'Zuschuss in bar', wirkung: { umsatz: 5000 }, folge: 'Der Kassenwart nimmt den Scheck mit beiden Händen.' }
    ] },
  { id: 'pokalparty', titel: 'Pokalparty', sonder: true,
    text: 'Der Pokal steht in der Vitrine! Die Fans möchten ihn einmal anfassen. Der Vorstand hat Angst um das gute Stück.',
    standard: 0, wahl: [
      { name: 'Pokal-Tag für alle', wirkung: { fans: 5, kasse: 500 }, folge: 'Hunderte Fotos mit dem Pokal. Er übersteht alles, bis auf eine kleine Delle.', schlagzeile: 'Pokal zum Anfassen: Fans stürmen das Vereinsheim' },
      { name: 'Pokal-Tour durch die Kneipen', wirkung: {}, folge: 'Die Mannschaft trägt den Pokal durch die Stadt.',
        wagnis: { chance: 0.7, gut: { fans: 6, moral: 1.03 }, schlecht: { kasse: -1500, vertrauen: -3 }, folgeGut: 'Eine legendäre Nacht. Der Pokal kommt heil zurück.', folgeSchlecht: 'Am Morgen fehlt der Deckel. Der Nachbau kostet eine Stange Geld.' } },
      { name: 'Sicher in die Vitrine', wirkung: { vertrauen: 2 }, folge: 'Der Pokal glänzt hinter Glas. Der Vorstand schläft ruhig.' }
    ] },
  { id: 'bauangebot', titel: 'Angebot vom Bauunternehmer', sonder: true,
    text: 'Ein Bauunternehmer aus der Stadt war beim ausverkauften Spiel und will helfen: Er baut zum halben Preis aus.',
    standard: 2, wahl: [
      { name: 'Tribüne zum halben Preis', wirkung: { geschenk: { id: 'tribuene', anteil: 0.5 } }, folge: 'Der Vertrag ist unterschrieben. Bald gibt es mehr Sitzplätze.' },
      { name: 'Stehplätze zum halben Preis', wirkung: { geschenk: { id: 'steh', anteil: 0.5 } }, folge: 'Der Vertrag ist unterschrieben. Bald gibt es mehr Stehplätze.' },
      { name: 'Danke, später', wirkung: { vertrauen: 1 }, folge: 'Der Unternehmer lässt seine Karte da. Der Vorstand lobt die Sparsamkeit.' }
    ] },
  // Krisen mit Mini-Game: zwei der drei kommen je Saison (Termin in kern/medien.js), jedes Mal in der nächsten Variante.
  // varianten: eigener Titel und Text, die Regeln dazu stehen unter derselben Kennung in kern/brand.js, kern/pruefer.js und kern/schwalbe.js. Beim ersten Mal gilt immer der normale Brief.
  { id: 'grillbrand', titel: 'Es brennt am Grillstand!', krise: true, nur: 'heim',
    text: 'Beim Vorglühen für das Heimspiel hat sich der Grill selbstständig gemacht. Die Wurst auf dem Schild schwitzt schon. Der Metzger sucht den Schlauch und findet nur Senf.',
    varianten: [
      { id: 'sturm', titel: 'Feuer und Sturm am Grillstand!', text: 'Am Grillstand brennt es, und dazu bläst ein kräftiger Wind von links. Jeder Funke fliegt nach rechts weiter. Dem Metzger ist gerade die Mütze davongeflogen, samt Haarteil.' },
      { id: 'haxe', titel: 'Haxenfest: Das Fett brennt!', text: 'Heute gibt es Haxe, und von der tropft das Fett in Strömen. Alle paar Sekunden steht der Grill in Flammen. Der Metzger hat den Deckel poliert und ist dann in Deckung gegangen.' }
    ],
    standard: 1, wahl: [
      { name: 'Selbst löschen', wirkung: {}, folge: 'Sie greifen persönlich zum Schlauch.', spiel: { szene: 'Brand', wert: 'gerettet', zahlen: [['Heil geblieben', 1], ['Angekokelt', 0], ['Verkohlt', -1], ['Deckel aufs Fett gesetzt', 1], ['Wasser ins Fett gespritzt', -1]],
        held: { wirkung: { fans: 4, vertrauen: 2, umsatz: 500 }, folge: 'Der Stand ist gerettet. Der Metzger spendet vor Freude einen Umschlag, und die Fans singen Ihren Namen.', schlagzeile: 'Trainer löscht Grillstand: Die Wurst ist gerettet' },
        glimpflich: { wirkung: { fans: 1, umsatz: -300 }, folge: 'Ein Teil ist verkohlt, der Rest wird als „Röstaroma“ verkauft.', schlagzeile: 'Kleiner Brand, großer Hunger: Grillstand öffnet trotzdem' },
        abgebrannt: { wirkung: { fans: -3, umsatz: -1300 }, folge: 'Vom Stand bleibt nur Senf. Ein neuer muss her.', schlagzeile: 'Grillstand abgebrannt: {verein} trauert um die Wurst' } } },
      { name: 'Feuerwehr rufen', wirkung: { umsatz: -500 }, folge: 'In drei Minuten ist alles gelöscht. Die Feuerwehr isst danach den Stand leer, auf Vereinskosten.' },
      { name: 'Ausbrennen lassen', wirkung: { fans: -3 }, folge: 'Es gibt heute nur kalte Gurken. Die Fans vergessen das nicht so schnell.' }
    ] },
  { id: 'steuerpruefer', titel: 'Der Steuerprüfer ist da', krise: true,
    text: 'Im Büro sitzt ein sehr spitzer Herr vom Finanzamt und möchte „nur mal kurz“ alle Belege sehen. Auf dem Stapel liegen leider auch die peinlichen.',
    varianten: [
      { id: 'nervoes', titel: 'Der Steuerprüfer ist nervös', text: 'Ein Prüfer am ersten Arbeitstag! Er schaut alle paar Sekunden hoch, oft nur, weil sein eigener Stuhl knarzt. Und auf dem Stapel liegen Belege, die er besser nicht sieht.' },
      { id: 'schlaf', titel: 'Der Steuerprüfer ist eingenickt', text: 'Der Herr vom Finanzamt schnarcht auf unseren Büchern. Die Gelegenheit für die peinlichen Belege ist günstig. Leider ist der Schredder laut und sein Schlaf leicht.' }
    ],
    standard: 1, wahl: [
      { name: 'Belege selbst sortieren', wirkung: {}, folge: 'Sie schicken das Sparschwein an den Schredder.', spiel: { szene: 'Pruefer', wert: 'Ordnung', zahlen: [['Peinliche Belege geschreddert', 1], ['Echte Belege abgelegt', 1], ['Echte Belege geschreddert', -1], ['Peinliche Belege abgelegt', -1], ['Liegen geblieben', -1], ['Beim Schreddern ertappt', -1]],
        held: { wirkung: { vertrauen: 3, umsatz: 1200 }, folge: 'Der Prüfer lobt die Ordnung und zahlt sogar etwas zurück. Das Konfetti nimmt er mit.', schlagzeile: 'Finanzamt staunt: Bücher von {verein} blitzsauber' },
        glimpflich: { wirkung: { umsatz: -400 }, folge: 'Ein paar Fragen bleiben offen und kosten eine kleine Nachzahlung.' },
        abgebrannt: { wirkung: { vertrauen: -3, umsatz: -2000 }, folge: 'Der Prüfer hat genug gesehen. Es wird teuer, und der Vorstand möchte wissen, was ein „Beratungsgrillen“ ist.', schlagzeile: 'Ärger mit dem Finanzamt: {verein} muss nachzahlen' } } },
      { name: 'Steuerberater schicken', wirkung: { umsatz: -700 }, folge: 'Der Steuerberater redet zwei Stunden, bis der Prüfer freiwillig geht. Die Rechnung ist pünktlich.' },
      { name: 'Alles offen zugeben', wirkung: { vertrauen: -3 }, folge: 'Der Prüfer ist gerührt, der Vorstand nicht.' }
    ] },
  { id: 'schwalbenschule', titel: 'Nachhilfe im Hinfallen', krise: true,
    text: 'Unsere Stürmer fallen im Strafraum um wie nasse Säcke, kein Schiri glaubt ihnen mehr. Eine echte Schwalbe bietet Nachhilfe an. Drei strenge Trillerpfeifen sitzen in der Jury.',
    varianten: [
      { id: 'regen', titel: 'Hinfallen bei Regen', text: 'Die Schwalbe gibt wieder Nachhilfe, aber der Platz steht unter Wasser. Auf dem nassen Rasen wird sie im Anlauf immer schneller. Die drei Trillerpfeifen haben Regenschirme bestellt.' },
      { id: 'kopfweh', titel: 'Die Jury hat Kopfweh', text: 'Gestern war das Sommerfest der Schiedsrichter. Heute vertragen die drei Trillerpfeifen keinen Lärm: Wer laut schreit, sieht sofort Gelb. Gefragt ist stilles Leiden.' }
    ],
    standard: 1, wahl: [
      { name: 'Selbst vormachen', wirkung: {}, folge: 'Sie schicken die Schwalbe auf den Rasen.', spiel: { szene: 'Schwalbe', wert: 'glaubwürdig', zahlen: [['Elfmeter bekommen', 1], ['Weiterspielen', 0], ['Gelbe Karten', -1], ['Bestnoten der Jury', 1], ['Zu laut geschrien', -1]],
        held: { wirkung: { fans: 3, vertrauen: 1, umsatz: 900 }, folge: 'Die Jury weint vor Rührung. Das Stadttheater zahlt sogar eine Gage.', schlagzeile: 'Großes Theater: {verein} fällt am schönsten' },
        glimpflich: { wirkung: { fans: 1 }, folge: 'Zwei Pfeifen klatschen, eine schüttelt den Kopf.' },
        abgebrannt: { wirkung: { fans: -3, vertrauen: -1, umsatz: -700 }, folge: 'Alle haben es durchschaut. Der Verband schickt eine Strafe für schlechtes Schauspiel.', schlagzeile: 'Peinliche Schwalbe: Ganz Deutschland lacht über {verein}' } } },
      { name: 'Fair bleiben', wirkung: { fans: -1, vertrauen: 1 }, folge: 'Ab sofort bleiben alle stehen. Der Vorstand ist stolz, die Fans gähnen.' },
      { name: 'Theaterkurs bezahlen', wirkung: { umsatz: -500, fans: 1 }, folge: 'Die Stürmer sterben jetzt sehr überzeugend, leider auch beim Abendessen.' }
    ] },
  // ---------- Pressekonferenz: Text und Frage je nach Lage aus PRESSE_FRAGEN ----------
  { id: 'phrasenschwein', titel: 'Pressekonferenz: Alle Mikros an!', presse: true,
    text: 'Vor dem Spiel gegen {gegner} will die Presse etwas hören. Die erste Frage steht schon fest: „{frage}“ Jetzt bloß nichts Konkretes sagen! Für jede leere Phrase klimpert das Phrasenschwein, jeder Versprecher steht morgen in der Zeitung.',
    standard: 1, wahl: [
      { name: 'Selbst vors Mikrofon', wirkung: {}, folge: 'Sie setzen sich neben das Phrasenschwein.', spiel: { szene: 'Phrasen', wert: 'gefüllt', zahlen: [['Phrasen gesessen', 1], ['Davon blitzschnell', 1], ['Versprecher', -1], ['Verstummt', -1]],
        held: { wirkung: { moral: 1.03, fans: 3, umsatz: 600 }, folge: 'Eine halbe Stunde geredet, nichts gesagt. Die Mannschaft feiert Sie (Moral +3 %), und das Schwein ist voll.' },
        glimpflich: { wirkung: { moral: 1.01, umsatz: 200 }, folge: 'Fast nichts verraten. Die Mannschaft schmunzelt (Moral +1 %), im Schwein klimpert es ein wenig.' },
        abgebrannt: { wirkung: { moral: 0.98, fans: -2, vertrauen: -1 }, folge: 'Um Kopf und Kragen geredet. Die Kabine liest es am nächsten Morgen (Moral −2 %).' } } },
      { name: 'Pressesprecher schicken', wirkung: {}, folge: 'Er sagt zwanzig Minuten lang „Kein Kommentar“. Das Schwein schläft ein.' }
    ] },
  // ---------- Briefe über Talente (daten/nachwuchs.js), immer am Ende der Liste ----------
  ...TALENTBRIEFE,
  DERBYBRIEF,
  // Fortsetzungen früherer Entscheidungen (daten/fortsetzungen.js), kommen nie zufällig
  ...FORTSETZUNGEN
];
// Pressekonferenz vor dem nächsten Spiel. Die Lage bestimmt die Frage.
export const PRESSE_FRAGEN = {
  spitze: ['Spitzenspiel gegen {gegner}! Holen Sie sich den Platz an der Sonne?', 'Oben gegen oben: Ist das Spiel gegen {gegner} schon ein Endspiel?',
    'Die ganze Liga schaut auf das Duell mit {gegner}. Wie gehen Ihre Spieler mit dem Druck um?', 'Ihr Kollege von {gegner} sagt, Sie hätten bisher viel Glück gehabt. Was sagen Sie dazu?'],
  keller: ['Kellerduell gegen {gegner}. Wie groß ist die Angst vor der roten Laterne?', 'Gegen {gegner} geht es um alles. Haben Ihre Spieler die Nerven dafür?',
    'Abstiegskampf pur gegen {gegner}. Reicht Ihre Mannschaft dafür?', 'Am Stammtisch wird schon über die nächste Saison eine Liga tiefer geredet. Zu Recht?'],
  serieSieg: ['{n} Siege in Folge. Wer soll Sie jetzt noch stoppen?', '{n} Siege am Stück! Wird Ihnen die Euphorie nicht langsam unheimlich?',
    'Nach {n} Siegen in Serie: Kommt jetzt {gegner} genau richtig?', 'Ihre Mannschaft gewinnt und gewinnt. Was ist Ihr Geheimnis?'],
  serieNiederlage: ['{n} Niederlagen in Folge. Wackelt Ihr Stuhl, Trainer?', '{n} Pleiten in Serie. Wie wollen Sie gegen {gegner} die Wende schaffen?',
    'Die Fans pfeifen nach {n} Niederlagen. Haben Sie die Kabine noch im Griff?', 'Nach {n} Spielen ohne Punkt: Denken Sie über Rücktritt nach?'],
  favorit: ['Gegen {gegner} sind Sie klarer Favorit. Wie hoch gewinnen Sie?', '{gegner} kommt als Außenseiter. Unterschätzen Sie den Gegner nicht?',
    'Alle tippen auf Sie gegen {gegner}. Ist das nicht gefährlich?', 'Gegen {gegner} zählt nur ein Sieg, oder?'],
  aussenseiter: ['{gegner} gilt als klarer Favorit. Haben Sie überhaupt eine Chance?', 'David gegen Goliath: Was haben Sie sich gegen {gegner} ausgedacht?',
    'Die Buchmacher geben Ihnen gegen {gegner} kaum eine Chance. Ärgert Sie das?', 'Gegen {gegner} wäre ein Punkt schon ein Erfolg, oder?'],
  normal: ['Was erwarten Sie vom Spiel gegen {gegner}?', 'Wie ist die Stimmung in der Mannschaft vor dem Spiel gegen {gegner}?',
    'Gegen {gegner}: Gibt es personelle Überraschungen?', 'Wo sehen Sie Ihre Mannschaft am Saisonende?', 'Was haben Sie unter der Woche im Training besonders geübt?',
    'Welcher Spieler hat Sie zuletzt am meisten überrascht?']
};
// Wer fragt: wechselt, damit es nicht immer gleich klingt (der erste ist die Lokalzeitung)
export const PRESSE_MEDIEN = ['Grünland-Bote', 'Radio Kreiswelle', 'Sportblog Abseitsfalle', 'Wochenblatt am Sonntag', 'Kreisliga-Podcast'];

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
// Artikeltexte der Zeitung nach dem eigenen Spiel ({verein}, {gegner}, {ich}, {du}, {platz}, {punkte}, {tore}, {naechster}, {wo}).
export const ZEITUNG_TEXT = {
  kantersieg: ['Was für ein Nachmittag! {gegner} kam nie ins Spiel, und {verein} machte einfach weiter.', 'Schon früh war klar, wohin die Reise geht. Am Ende hatten die Fans vom Jubeln keine Stimme mehr.'],
  sieg: ['Es war kein Spaziergang, aber am Ende zählte nur eins: drei Punkte für {verein}.', '{gegner} hielt lange dagegen. Den längeren Atem hatte {verein}.', 'Mit viel Einsatz und etwas Glück brachte {verein} den Vorsprung über die Zeit.'],
  remis: ['Beide Trainer nannten das Ergebnis gerecht. Glücklich sah dabei keiner aus.', 'Ein Spiel mit zwei Gesichtern: Mal drückte {verein}, mal {gegner}. Am Ende blieb für jeden ein Punkt.'],
  niederlage: ['Der Wille war da, die Tore fielen auf der anderen Seite. {gegner} nutzte die Fehler eiskalt.', 'Nach dem Abpfiff war es still in der Kabine. Gegen {gegner} war mehr drin.', '{verein} lief viel und traf zu selten. So gewinnt man gegen {gegner} nicht.'],
  debakel: ['Schon zur Pause schauten die ersten Fans lieber in ihre Bratwurst. {gegner} war in allen Belangen besser.', 'Ein Tag zum Vergessen: {verein} fand gegen {gegner} zu keiner Zeit ins Spiel.'],
  erster: ['Damit grüßt {verein} mit {punkte} Punkten von der Tabellenspitze.', 'Ganz oben steht weiter {verein}: {punkte} Punkte und {tore} Tore.'],
  oben: ['Mit {punkte} Punkten steht der Verein auf Platz {platz} und darf nach oben schauen.', 'Platz {platz}, {punkte} Punkte: Die Spitze bleibt in Sichtweite.'],
  mitte: ['In der Tabelle bedeutet das Platz {platz} mit {punkte} Punkten.', '{punkte} Punkte und {tore} Tore reichen derzeit für Platz {platz}.'],
  unten: ['Auf Platz {platz} wird die Luft langsam dünn. Erst {punkte} Punkte stehen auf dem Konto.', 'Der Blick auf die Tabelle tut weh: Platz {platz} mit {punkte} Punkten.'],
  ausblick: ['Als Nächstes geht es {wo} gegen {naechster}.', 'Am kommenden Spieltag heißt der Gegner {naechster}, gespielt wird {wo}.'],
  ende: 'Damit ist die Saison beendet. Jetzt darf der Rasen sich erholen.',
  stimme: ['„Fußball ist einfach“, sagte der Platzwart, „nur mähen ist schwer.“', '„Ich habe schon schlechtere Spiele gesehen“, meinte ein Rentner am Geländer.', 'Die Bratwurst war übrigens nach 60 Minuten ausverkauft.', '„Wir denken von Spiel zu Spiel“, erklärte der Kapitän.', 'Der Schiedsrichter verließ das Gelände durch den Hinterausgang.'],
  archiv: ['Aus dem Archiv: Mehr als diese Schlagzeilen ist von der Ausgabe nicht erhalten. Der Rest diente als Fischpapier.', 'Aus dem Archiv: Der Artikel fiel einem Kaffeefleck in der Redaktion zum Opfer.']
};
