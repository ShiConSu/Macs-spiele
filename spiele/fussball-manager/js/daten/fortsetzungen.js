// Briefe mit Fortsetzung: Was man heute entscheidet, meldet sich Wochen später wieder. Alles erfunden.
// GESCHICHTEN: 'ereignis/wahl' (oder mit Ausgang: '/gut' und '/schlecht' nach einem Wagnis, '/held', '/glimpflich' und '/abgebrannt' nach einem Mini-Game) → was folgt.
//   nach: so viele Spieltage später. brief: Kennung aus FORTSETZUNGEN.
//   wenn + sonst: Lage am Tag der Fortsetzung entscheidet, welcher Brief kommt: 'sieg' (letztes Spiel gewonnen), 'gerettet' (nicht mehr auf den letzten zwei Plätzen).
//   Auch eine Fortsetzung kann eine Fortsetzung haben, dann steht sie hier mit ihrer eigenen Kennung.
// FORTSETZUNGEN: gleicher Aufbau wie EREIGNISSE in daten/medien.js, dazu von (Absender, höchstens 40 Zeichen).
//   {spieler} oder {talent} ist derselbe wie im ersten Brief (ist er weg, entfällt die Geschichte), {wer} sein Name, auch wenn er weg ist.
//   {rivale} ist der Erzrivale. Eine Geschichte wiederholt sich frühestens nach ein paar Saisons (MEDIEN.geschichtePause).
export const GESCHICHTEN = {
  'platzwart/0': { nach: 5, brief: 'platzwartdank' },
  'platzwart/2': { nach: 3, brief: 'maulwurf' },
  'maulwurf/1': { nach: 5, brief: 'maulwurffamilie' },
  'hund/0': { nach: 6, brief: 'welpen' },
  'hund/1': { nach: 3, brief: 'hundzurueck' },
  'fernsehen/0': { nach: 5, brief: 'kochbuch' },
  'fernsehen/2': { nach: 5, brief: 'kochbuch' },
  'trikot/0': { nach: 4, brief: 'pinkfans' },
  'geburtstag/2': { nach: 2, brief: 'vorsitzender' },
  'schule/0': { nach: 6, brief: 'achtjaehriger' },
  'schule/2': { nach: 3, brief: 'schulbrief' },
  'kegler/0': { nach: 4, brief: 'kegelloch' },
  'schuhe/2': { nach: 3, brief: 'flohmarkt' },
  'lied/2': { nach: 4, brief: 'langeslied' },
  'streit/2': { nach: 2, brief: 'klebeband' },
  'hochzeit/0': { nach: 14, brief: 'nachwuchsbaby' },
  'hochzeit/1': { nach: 14, brief: 'nachwuchsbaby' },
  'heiler/0': { nach: 4, brief: 'pendelpraxis' },
  'reporter/2': { nach: 4, brief: 'geheimvideo' },
  'erbe/0': { nach: 6, brief: 'waldilebt' },
  'erbe/1': { nach: 6, brief: 'waldilebt' },
  'berater/0': { nach: 3, brief: 'beraterschlange' },
  'berater/2': { nach: 5, brief: 'ohneberater' },
  'altherren/2': { nach: 4, brief: 'kaltduschen' },
  'influencer/0/gut': { nach: 4, brief: 'pilgerfans' },
  'disco/0': { nach: 6, brief: 'strafkasse' },
  'disco/2': { nach: 3, brief: 'polonaise' },
  'wuerstchen/0': { nach: 4, brief: 'wurstzahler' },
  'maehroboter/0': { nach: 4, brief: 'roboterflucht' },
  'bierzelt/0': { nach: 3, brief: 'acker' },
  'abschied/0': { nach: 7, brief: 'freistosslehrer' },
  'abschied/2': { nach: 5, brief: 'legendeweg' },
  'ritual/0/gut': { nach: 5, brief: 'summchor' },
  'eltern/2': { nach: 2, brief: 'leserbrief' },
  'buergermeister/1': { nach: 1, brief: 'fotosieg', wenn: 'sieg', sonst: 'fotopleite' },
  'buergermeister/2': { nach: 4, brief: 'blitzer' },
  'werbespot/0': { nach: 4, brief: 'spotruhm' },
  'sponsorkritik/0': { nach: 6, brief: 'wortgehalten', wenn: 'gerettet', sonst: 'wortgebrochen' },
  'stadionname/0': { nach: 5, brief: 'altesschild' },
  'abwerbung/0': { nach: 9, brief: 'postkarte' },
  'mofa/1': { nach: 4, brief: 'mofaparkplatz' },
  'schulnoten/2/gut': { nach: 5, brief: 'nachhilfe' },
  'platzwart/1': { nach: 4, brief: 'maehmeister' },
  'maskottchen/1': { nach: 3, brief: 'doppelmaskottchen' },
  'maskottchen/2': { nach: 4, brief: 'cokostuem' },
  'regen/1': { nach: 3, brief: 'enten' },
  'regen/2': { nach: 3, brief: 'enten' },
  'flutlicht/1': { nach: 3, brief: 'stirnlampe' },
  'homestory/0': { nach: 3, brief: 'zwergenpost' },
  'wellness/0': { nach: 4, brief: 'gurkenmaske' },
  'promis/0': { nach: 4, brief: 'wetterfee' },
  'farbe/1': { nach: 3, brief: 'heimwerker' },
  'grillbrand/0/held': { nach: 4, brief: 'heldenhelm' },
  'grillbrand/0/abgebrannt': { nach: 4, brief: 'senfstand' },
  'grillbrand/1': { nach: 4, brief: 'feuerwehrhunger' },
  'grillbrand/2': { nach: 4, brief: 'senfstand' },
  'steuerpruefer/0/held': { nach: 5, brief: 'prueferfan' },
  'steuerpruefer/2': { nach: 5, brief: 'prueferfan' },
  'schwalbenschule/1': { nach: 5, brief: 'fairplaypreis' },
  'schwalbenschule/0/held': { nach: 4, brief: 'stadttheater' },
  'schwalbenschule/2': { nach: 4, brief: 'stadttheater' }
};

export const FORTSETZUNGEN = [
  { id: 'platzwartdank', von: 'Platzwart', titel: 'Eine Hand wäscht die andere',
    text: 'Chef, die Gummistiefel sind erstklassig. Zum Dank habe ich zwei Nächte lang den Rasen mit der Nagelschere nachgeschnitten. Er ist jetzt so schön, dass ich eigentlich keinen darauf lassen will.',
    standard: 0, wahl: [
      { name: 'Auf dem Prachtrasen trainieren', wirkung: { moral: 1.03 }, folge: 'Der Ball rollt wie auf dem Billardtisch. Der Platzwart zählt am Zaun leise jeden Halm.' },
      { name: 'Rasen bis zum Spiel schonen', wirkung: { frische: 4, fans: 1 }, folge: 'Alle trainieren leicht auf dem Nebenplatz. Am Spieltag machen die Fans Fotos vom Rasen.' },
      { name: 'Zum Frühstück einladen', wirkung: { kasse: -100, fans: 2 }, folge: 'Er bringt seine Thermoskanne mit und erzählt drei Stunden lang vom Vertikutieren.' }
    ] },
  { id: 'maulwurf', von: 'Platzwart', titel: 'Im hohen Gras wohnt jemand',
    text: 'Chef, das kommt davon, wenn keiner mäht: Ein Maulwurf ist eingezogen. Elf Hügel, sauber angeordnet im 4-4-2. Der im Tor steht etwas zu weit vorn.',
    standard: 2, wahl: [
      { name: 'Jetzt doch Stiefel und Kanne kaufen', wirkung: { kasse: -600, fans: 2 }, folge: 'Der Platzwart lockt den Maulwurf mit Regenwürmern auf die Wiese nebenan. Danach mäht er bis Mitternacht.' },
      { name: 'Der Maulwurf darf bleiben', wirkung: { fans: 3, moral: 0.98 }, folge: 'Die Fans taufen ihn „Buddel“. Die Verteidiger lernen, um die Ecke zu passen.', schlagzeile: 'Maulwurf Buddel erobert den Mittelkreis bei {verein}' },
      { name: 'Hügel platt treten', wirkung: { frische: -3 }, folge: 'Am nächsten Morgen sind es zwölf. Jetzt hat er einen Auswechselspieler.' }
    ] },
  { id: 'maulwurffamilie', von: 'Platzwart', titel: 'Buddel hat Familie',
    text: 'Chef, ich habe nachgezählt: Buddel ist nicht mehr allein. Die Hügel reichen jetzt für zwei Mannschaften und einen Schiedsrichter. Ein Tierfilmer hat auch schon angerufen.',
    standard: 1, wahl: [
      { name: 'Den Tierfilmer drehen lassen', wirkung: { umsatz: 900, fans: 2, frische: -3 }, folge: 'Der Film heißt „Elfmeter unter der Erde“. Trainiert wird solange auf dem Parkplatz.', schlagzeile: 'Tierfilm im Strafraum: Maulwurf-Familie wird berühmt' },
      { name: 'Familie auf die Wiese umziehen', wirkung: { kasse: -300, fans: 1 }, folge: 'Die Fans verabschieden Buddel mit einem Spalier. Der Rasen ist endlich wieder flach.' }
    ] },
  { id: 'welpen', von: 'Zeugwart', titel: 'Libero ist eine Sie',
    text: 'Unser Ehrenmitglied Libero hat heute Nacht im Ballschrank fünf Welpen bekommen. Alle haben schwarze Flecken und sehen aus wie kleine Fußbälle. An die Trikots komme ich gerade nicht heran.',
    standard: 0, wahl: [
      { name: 'Die Spieler nehmen sie auf', wirkung: { moral: 1.03, frische: -3 }, folge: 'Fünf Spieler schlafen kaum noch, sind aber sehr glücklich.', schlagzeile: 'Fünf Neuzugänge bei {verein}, alle ablösefrei' },
      { name: 'Unter den Fans verlosen', wirkung: { fans: 4, kasse: 200 }, folge: 'Hunderte Lose, fünf strahlende Familien. Libero bekommt eine Dauerkarte.' },
      { name: 'Alle behalten', wirkung: { fans: 3, kasse: -400, moral: 0.98 }, folge: 'Beim Abschlusstraining sind jetzt sechs Hunde auf dem Platz und kein einziger Ball.' }
    ] },
  { id: 'hundzurueck', von: 'Zeugwart', titel: 'Er ist wieder da',
    text: 'Der zottelige Hund ist aus dem Tierheim ausgebüxt und zwölf Kilometer bis zu uns gelaufen. Im Maul hatte er einen unserer Bälle. Jetzt sitzt er im Tor und schaut.',
    standard: 0, wahl: [
      { name: 'Dann soll er bleiben', wirkung: { kasse: -150, fans: 4 }, folge: 'Das Tierheim ist erleichtert, der Hund auch. Er heißt ab jetzt „Rückpass“.', schlagzeile: 'Zwölf Kilometer für {verein}: Dieser Hund ist unser treuester Fan' },
      { name: 'Ein Fan nimmt ihn auf', wirkung: { fans: 2 }, folge: 'Er wohnt jetzt gegenüber vom Stadion und bellt bei jedem Eckball.' },
      { name: 'Noch einmal zurückbringen', wirkung: { fans: -3 }, folge: 'Die Fahrt ist sehr still. Im Rückspiegel sehen Sie zwei große Augen.' }
    ] },
  { id: 'kochbuch', von: 'Verlag Topf und Deckel', titel: 'Ein Kochbuch von {spieler}?',
    text: 'Die Kochshow war ein Erfolg. Wir möchten mit {spieler} ein Buch machen: „Elf Spiegeleier sollt ihr sein“. Für den Verein wären {geld} drin.',
    standard: 1, wahl: [
      { name: 'Buch machen', wirkung: { umsatz: 1000, spielerFrische: -20 }, folge: '{spieler} brät drei Tage lang Eier für die Fotos. Er kann keine mehr sehen.', schlagzeile: '{spieler} schreibt Kochbuch: Es geht um Eier' },
      { name: 'Nur ein Rezept im Stadionheft', wirkung: { fans: 2 }, folge: 'Das Heft ist nach zehn Minuten vergriffen. Im Ort riecht es am Sonntag überall nach Spiegelei.' },
      { name: 'Schluss mit Kochen', wirkung: { spielerFrische: 10, fans: -1 }, folge: '{spieler} gibt die Schürze ab und trainiert wieder richtig.' }
    ] },
  { id: 'pinkfans', von: 'Fanshop', titel: 'Alle wollen Pink',
    text: 'Erinnern Sie sich an die neonpinken Trikots? Die Leute stehen Schlange danach. Sogar der Pfarrer hat eins bestellt. Wenn wir nachdrucken, bringt das {geld}.',
    standard: 1, wahl: [
      { name: 'Nachdrucken', wirkung: { umsatz: 1300, fans: -1 }, folge: 'Die Fankurve leuchtet jetzt auch bei Stromausfall. Die Traditionalisten tragen Sonnenbrille.' },
      { name: 'Es bleibt einmalig', wirkung: { fans: 2 }, folge: 'Die alten Trikots werden wie Goldstücke gehandelt.' },
      { name: 'Erlös für die Jugend', wirkung: { umsatz: 300, fans: 3 }, folge: 'Die Jugend bekommt neue Bälle. Raten Sie, in welcher Farbe.' }
    ] },
  { id: 'vorsitzender', von: 'Manager-Assistent', titel: 'Der Vorsitzende schweigt',
    text: 'Seit seinem vergessenen Geburtstag spricht der Vorsitzende nur noch in Aktennotizen. Heute kam eine: „Trainerbesprechung ab sofort sonntags, sechs Uhr früh.“',
    standard: 2, wahl: [
      { name: 'Geburtstag groß nachfeiern', wirkung: { kasse: -350, vertrauen: 5 }, folge: 'Mit Torte, Blaskapelle und 71 Kerzen, eine als Zins. Er sagt wieder „Guten Morgen“.' },
      { name: 'Um sechs mit der Mannschaft singen', wirkung: { frische: -4, vertrauen: 5 }, folge: 'Elf Schlafanzüge vor seiner Haustür. Er öffnet das Fenster und dirigiert.' },
      { name: 'Sonntags um sechs erscheinen', wirkung: { vertrauen: -2 }, folge: 'Er ist nicht da. Er hat ausgeschlafen.' }
    ] },
  { id: 'achtjaehriger', von: 'Paul, 8 Jahre', titel: 'Ich will jetzt einen Vertrag',
    text: 'Hallo Trainer, ich bin der, der beim Sportfest den Kapitän getunnelt hat. Mama sagt, Profis verdienen Geld. Ich will zehn Gummibärchen je Tor und samstags frei, wenn Oma kommt.',
    standard: 1, wahl: [
      { name: 'Vertrag feierlich unterschreiben', wirkung: { kasse: -100, fans: 5 }, folge: 'Paul verhandelt auf zwölf Gummibärchen hoch. Der Kassenwart ist beeindruckt.', schlagzeile: 'Transfercoup: {verein} verpflichtet Achtjährigen für Gummibärchen' },
      { name: 'Als Einlaufkind einladen', wirkung: { fans: 2 }, folge: 'Paul läuft an der Hand des Kapitäns ein. Der hält die Beine sehr eng zusammen.' },
      { name: 'Revanche: Paul gegen den Kapitän', wirkung: {}, folge: 'Das halbe Dorf kommt zum Training.',
        wagnis: { chance: 0.5, gut: { fans: 3, moral: 1.03 }, schlecht: { fans: 4, moral: 0.98 }, folgeGut: 'Der Kapitän hält dicht. Beide essen danach ein Eis.', folgeSchlecht: 'Wieder getunnelt. Zweimal. Die Kabine wird das nie vergessen.' } }
    ] },
  { id: 'schulbrief', von: 'Klasse 3b', titel: '28 traurige Plakate',
    text: 'Lieber Trainer, beim Sportfest haben wir zwei Stunden auf euch gewartet. Dann hat der Hausmeister ein Autogramm gegeben. Er heißt Uwe. Könnt ihr nicht doch noch kommen?',
    standard: 2, wahl: [
      { name: 'Die Klasse ins Stadion einladen', wirkung: { kasse: -250, fans: 5 }, folge: '28 Kinder und Uwe sitzen in der ersten Reihe. Uwe gibt wieder Autogramme.', schlagzeile: 'Klasse 3b zu Gast: 28 neue Fans für {verein}' },
      { name: 'Sofort hinfahren', wirkung: { frische: -4, fans: 4 }, folge: 'Die Mannschaft verliert beim Völkerball haushoch. Alle strahlen.' },
      { name: 'Autogrammkarten schicken', wirkung: { fans: 1 }, folge: 'Die Karten kommen gut an. Uwe hat jetzt eine ganze Sammlung.' }
    ] },
  { id: 'kegelloch', von: 'Wirtin vom Vereinsheim', titel: 'Da ist ein Loch',
    text: 'Seit dem Kegelturnier hat mein Parkett ein Loch, so groß wie eine Kegelkugel. Gestern ist der Vorsitzende hineingetreten. Er steckt nicht mehr fest, aber er ist verstimmt.',
    standard: 1, wahl: [
      { name: 'Parkett reparieren', wirkung: { kasse: -400, vertrauen: 1 }, folge: 'Der Boden glänzt. Die Kegler ziehen beim Reinkommen jetzt die Schuhe aus.' },
      { name: 'Teppich drüber', wirkung: { vertrauen: -2 }, folge: 'Der Teppich hat eine Mulde. Jeder Neue im Verein lernt sie persönlich kennen.' },
      { name: 'Den Keglern die Rechnung schicken', wirkung: {}, folge: 'Der Brief geht per Einschreiben raus.',
        wagnis: { chance: 0.6, gut: { kasse: 300, vertrauen: 1 }, schlecht: { fans: -2 }, folgeGut: 'Sie zahlen, und zwar in Münzen aus der Kegelkasse.', folgeSchlecht: 'Die Kegler erzählen im ganzen Ort, wir hätten Pappe als Parkett.' } }
    ] },
  { id: 'flohmarkt', von: 'Zeugwart', titel: 'Die Glücksschuhe sind aufgetaucht',
    text: 'Ich war auf dem Flohmarkt. Zwischen einem Toaster und einem Gartenzwerg standen die Glücksschuhe von {spieler}. Die Verkäuferin hat gemerkt, dass ich zittere, und will jetzt {geld}.',
    standard: 1, wahl: [
      { name: 'Kaufen, egal was es kostet', wirkung: { kasse: -350, moral: 1.03, spielerFrische: 10 }, folge: '{spieler} umarmt erst die Schuhe, dann den Zeugwart, dann Sie.' },
      { name: 'Kein Wort zu {spieler}', wirkung: {}, folge: 'Der Zeugwart schweigt.',
        wagnis: { chance: 0.5, gut: {}, schlecht: { moral: 0.96 }, folgeGut: 'Eisern. Nur beim Wort „Toaster“ wird er rot.', folgeSchlecht: 'Genau bis zum Abendessen. {spieler} ist tief getroffen.' } },
      { name: 'Den Gartenzwerg nehmen', wirkung: { kasse: -50, fans: 1 }, folge: 'Er steht jetzt neben dem Tor und hat schon einen Ball abgewehrt.' }
    ] },
  { id: 'langeslied', von: 'Fanclub', titel: 'Das Lied ist jetzt länger',
    text: 'Ihr wolltet unser Vereinslied nicht. Wir haben verstanden: Es war zu kurz. Die neue Fassung dauert 22 Minuten und hat eine Strophe über den Trainer. Sie ist nicht nett.',
    standard: 2, wahl: [
      { name: 'In der Halbzeit spielen', wirkung: { fans: 4, vertrauen: -1 }, folge: 'Die zweite Halbzeit beginnt sieben Minuten später. Der Schiedsrichter summt mit.' },
      { name: 'Gemeinsam auf drei Minuten kürzen', wirkung: { frische: -2, fans: 3 }, folge: 'Nach langem Ringen bleibt der Refrain. Ihre Strophe ist jetzt fast freundlich.', schlagzeile: 'Trainer und Fanclub dichten gemeinsam' },
      { name: 'Wieder ablehnen', wirkung: { fans: -3 }, folge: 'Der Fanclub arbeitet nun an einer Oper.' }
    ] },
  { id: 'klebeband', von: 'Zeugwart', titel: 'Ein Strich durch die Kabine',
    text: 'Der Krach wegen der Elfmeter ist nicht vorbei. {spieler} hat die Kabine mit Klebeband geteilt. Auf seiner Seite sind die Haken, auf der anderen die Dusche. Es riecht schon.',
    standard: 2, wahl: [
      { name: 'Elfmeterschießen entscheidet', wirkung: { frische: -2 }, folge: 'Zehn Schüsse, die ganze Mannschaft schaut zu.',
        wagnis: { chance: 0.7, gut: { moral: 1.05 }, schlecht: { moral: 0.97 }, folgeGut: 'Unentschieden! Beide lachen, das Klebeband fliegt in den Müll.', folgeSchlecht: 'Beide verschießen alles. Jetzt will keiner mehr Elfmeter schießen.' } },
      { name: 'Beide teilen sich ein Hotelzimmer', wirkung: { kasse: -200, moral: 1.02 }, folge: 'Am Morgen sind sie beste Freunde. Sie haben den gleichen Schlafanzug.' },
      { name: 'Klebeband hängen lassen', wirkung: { moral: 0.96, vertrauen: -1 }, folge: 'Einer kommt nicht an die Haken, einer nicht an die Dusche. Zufrieden ist keiner.' }
    ] },
  { id: 'nachwuchsbaby', von: 'Manager-Assistent', titel: '{spieler} wird Vater',
    text: 'Erst die Hochzeit, jetzt das: {spieler} wird jeden Moment Vater! Er steht mit gepackter Tasche und zwei linken Schuhen auf dem Trainingsplatz und fragt, was er tun soll.',
    standard: 0, wahl: [
      { name: 'Sofort nach Hause fahren', wirkung: { spielerFrische: -15, moral: 1.02 }, folge: 'Ein Mädchen, 3.400 Gramm, kräftiger linker Fuß. Die ganze Kabine bekommt Fotos.' },
      { name: 'Alle fahren mit', wirkung: { frische: -5, moral: 1.04, fans: 2 }, folge: 'Zwanzig Mann singen im Krankenhausflur. Die Hebamme zeigt ihnen Rot.', schlagzeile: 'Nachwuchs für {spieler}: Mannschaft singt im Krankenhaus' },
      { name: 'Erst das Training beenden', wirkung: { spielerFrische: 5, moral: 0.96 }, folge: 'Er schafft es gerade noch rechtzeitig. Seine Frau hat Ihre Telefonnummer.' }
    ] },
  { id: 'pendelpraxis', von: 'Der Wunderheiler', titel: 'Mein Pendel spürt etwas',
    text: 'Werter Trainer, mein Pendel zeigt seit Tagen auf Ihr Stadion. Ich brauche dort einen Raum für meine Praxis. Als Miete biete ich {geld} und schwache Magnetwellen.',
    standard: 1, wahl: [
      { name: 'Besenkammer vermieten', wirkung: { kasse: 500, vertrauen: -1 }, folge: 'Vor der Besenkammer steht jeden Morgen eine Schlange. Drin riecht es nach Lavendel und Putzmittel.' },
      { name: 'Freundlich ablehnen', wirkung: {}, folge: 'Das Pendel ist enttäuscht. Es zeigt jetzt auf den Tennisclub.' },
      { name: 'Der Physio soll ihn prüfen', wirkung: {}, folge: 'Die beiden schließen sich drei Stunden ein.',
        wagnis: { chance: 0.5, gut: { frische: 6 }, schlecht: { frische: -2 }, folgeGut: 'Die Kräutersalbe wirkt tatsächlich gegen müde Beine.', folgeSchlecht: 'Nun pendelt auch der Physio.' } }
    ] },
  { id: 'geheimvideo', von: 'Der Hobby-Reporter', titel: 'Pst! Ich habe da etwas',
    text: 'Seit dem Kaffee bei euch bin ich Fan. Darum stand ich gestern bei {gegner} hinter dem Zaun und habe das ganze Training gefilmt. Wollt ihr es sehen?',
    standard: 1, wahl: [
      { name: 'Film ab', wirkung: { ruf: -1 }, folge: 'Die Mannschaft schaut gebannt zu.',
        wagnis: { chance: 0.6, gut: { moral: 1.04 }, schlecht: { ruf: -2 }, folgeGut: 'Jetzt kennen wir jeden Freistoßtrick.', folgeSchlecht: 'Man sieht 40 Minuten lang nur den Zaun. Der Gegner hat davon erfahren und beschwert sich.' } },
      { name: 'Das gehört sich nicht', wirkung: { ruf: 2 }, folge: 'Der Reporter löscht den Film. Der Trainer von {gegner} hört davon und zieht den Hut.' },
      { name: 'Lieber einen Film über uns drehen', wirkung: { fans: 3, frische: -2 }, folge: 'Er heißt „Kaffee, Ecke, Tor“ und läuft im Gemeindesaal vor vollem Haus.' }
    ] },
  { id: 'waldilebt', von: 'Notariat', titel: 'Waldi lebt noch',
    text: 'In Sachen Erbschaft: Sie haben das Vereinsheim nach dem Dackel benannt. Was wir vergaßen: Waldi lebt und hat laut Testament dort Wohnrecht. Er wartet mit seinem Körbchen vor der Tür.',
    standard: 1, wahl: [
      { name: 'Waldi zieht ein', wirkung: { fans: 4, kasse: -300 }, folge: 'Er schläft auf dem Sofa des Vorstands. Sitzungen finden jetzt im Stehen statt.', schlagzeile: 'Dackel Waldi zieht ins Waldi-Heim' },
      { name: 'Der Platzwart nimmt ihn', wirkung: { fans: 1 }, folge: 'Waldi fährt auf dem Rasenmäher mit und bellt bei jeder Kurve.' },
      { name: 'Das Testament anfechten', wirkung: { kasse: -400 }, folge: 'Waldi erscheint persönlich vor Gericht.',
        wagnis: { chance: 0.3, gut: { vertrauen: 2 }, schlecht: { fans: -4 }, folgeGut: 'Der Richter gibt uns recht. Waldi zieht zur Nichte.', folgeSchlecht: 'Er legt der Richterin die Pfote aufs Knie. Wir haben keine Chance.' } }
    ] },
  { id: 'beraterschlange', von: 'Kassenwart', titel: 'Das spricht sich herum',
    text: 'Seit der Treueprämie für {spieler} sitzen drei weitere Berater vor meinem Büro. Einer hat einen Campingstuhl dabei. Zusammen wollen sie {geld}.',
    standard: 1, wahl: [
      { name: 'Prämien für alle', wirkung: { umsatz: -1500, moral: 1.04 }, folge: 'Die Kabine jubelt. Der Kassenwart isst ab jetzt nur noch trockenes Brot.' },
      { name: 'Keinen Cent mehr', wirkung: { vertrauen: 2, moral: 0.96 }, folge: 'Die Berater ziehen ab, der Campingstuhl bleibt. In der Kabine wird gemurrt.' },
      { name: 'Prämie nur für gute Leistung', wirkung: {}, folge: 'Sie erklären den Spielern den Plan an der Taktiktafel.',
        wagnis: { chance: 0.6, gut: { umsatz: -400, moral: 1.04 }, schlecht: { umsatz: -400, moral: 0.98 }, folgeGut: 'Alle finden das gerecht und rennen wie die Hasen.', folgeSchlecht: 'Der Torwart fragt, ob er jetzt Tore schießen muss.' } }
    ] },
  { id: 'ohneberater', von: 'Manager-Assistent', titel: '{spieler} hat nachgedacht',
    text: 'Ihr langes Gespräch hat gewirkt: {spieler} hat seinen Berater entlassen. Der hat geweint. Jetzt möchte {spieler} mehr Verantwortung in der Mannschaft.',
    standard: 0, wahl: [
      { name: 'Er darf die Ansprache halten', wirkung: { moral: 1.04 }, folge: '{spieler} sagt nur einen Satz: „Heute laufen wir.“ Alle nicken.' },
      { name: 'Er kümmert sich um die Jungen', wirkung: { moral: 1.01, vertrauen: 2 }, folge: '{spieler} zeigt den Jüngsten, wie man Stutzen richtig hochzieht. Der Vorstand ist gerührt.' },
      { name: 'Er verwaltet die Mannschaftskasse', wirkung: { kasse: 300 }, folge: 'Ab sofort kostet Gähnen fünf Euro. Die Kasse füllt sich erstaunlich schnell.' }
    ] },
  { id: 'kaltduschen', von: 'Vorstand', titel: 'Sparmaßnahme: Kaltes Wasser',
    text: 'Der Vorstand hat beschlossen, das warme Wasser in der Profikabine abzustellen. Den Antrag stellte der Kapitän der Alten Herren. Er sagte, Sie wüssten schon, warum.',
    standard: 2, wahl: [
      { name: 'Mit einem Fass entschuldigen', wirkung: { kasse: -300, vertrauen: 3 }, folge: 'Nach dem dritten Glas ist alles vergessen, nach dem vierten läuft das Wasser wieder.' },
      { name: 'Spiel gegen die Alten Herren', wirkung: { frische: -4 }, folge: 'Der Verlierer duscht kalt.',
        wagnis: { chance: 0.7, gut: { fans: 3, moral: 1.03 }, schlecht: { fans: 2, moral: 0.96 }, folgeGut: 'Es wird knapper als gedacht, aber wir gewinnen 3:2.', folgeSchlecht: 'Der Kapitän, 67, trifft per Fallrückzieher. Er braucht Hilfe beim Aufstehen, wir bei allem anderen.', schlagzeileSchlecht: 'Sensation: Alte Herren schlagen Profis von {verein}' } },
      { name: 'Kalt duschen härtet ab', wirkung: { frische: 2, moral: 0.97 }, folge: 'Man hört die Mannschaft bis zum Marktplatz. Fit sind sie danach.' }
    ] },
  { id: 'pilgerfans', von: 'Ordnungsamt', titel: 'Menschen am Zaun',
    text: 'Seit dem Trickschuss-Video stehen jeden Tag 200 junge Leute an Ihrem Trainingszaun und rufen „Lattenkreuz!“. Die Nachbarn bitten um Ruhe, die Eisdiele bittet um mehr.',
    standard: 1, wahl: [
      { name: 'Eintritt fürs Training', wirkung: { umsatz: 700, fans: -1 }, folge: 'Der Kassenwart steht mit der Rolle am Zaun und strahlt.' },
      { name: 'Tag der offenen Tür', wirkung: { fans: 5, frische: -4 }, folge: 'Alle dürfen einmal aufs Tor schießen. Der Torwart liegt danach im Eisbad.', schlagzeile: '200 Schützen, ein Torwart: Offene Tür bei {verein}' },
      { name: 'Training verlegen', wirkung: { frische: 3, fans: -2 }, folge: 'Ruhe. Nur ein Junge hat die Mannschaft im Wald gefunden.' }
    ] },
  { id: 'strafkasse', von: 'Mannschaftsrat', titel: 'Die Strafkasse ist voll',
    text: 'Trainer, die Geldstrafe von {spieler} war nur der Anfang. Dazu kamen zwölfmal Zuspätkommen und einmal Flipflops im Spielerkreis. Was machen wir mit dem Geld?',
    standard: 0, wahl: [
      { name: 'Kegelabend für alle', wirkung: { moral: 1.04, frische: -3 }, folge: '{spieler} räumt dreimal alle neune ab. Um elf liegt er brav im Bett.' },
      { name: 'An die Jugend spenden', wirkung: { fans: 3 }, folge: 'Die Jugend kauft neue Tornetze. Auf einem Schild steht: „Danke, Disco.“' },
      { name: 'Für die nächste Strafe sparen', wirkung: { kasse: 300, moral: 0.99 }, folge: 'Alle schauen {spieler} an. {spieler} schaut an die Decke.' }
    ] },
  { id: 'polonaise', von: 'Manager-Assistent', titel: 'Jetzt sind es fünf',
    text: 'Weil {spieler} nach der Disco keine Strafe bekam, hat er gestern vier Kollegen mitgenommen. Der DJ hat sie einzeln begrüßt. Es gibt ein Foto von einer Polonaise.',
    standard: 2, wahl: [
      { name: 'Ab jetzt Zapfenstreich um zehn', wirkung: { frische: 4, moral: 0.98 }, folge: 'Um zehn ist das Licht aus. Um zwei nach zehn hört man Kichern.' },
      { name: 'Alle fünf putzen die Kabine', wirkung: { vertrauen: 2, spielerFrische: -15 }, folge: 'Der Boden glänzt. Unter einer Bank findet {spieler} ein Butterbrot aus der Vorsaison.' },
      { name: 'Wieder nichts sagen', wirkung: { frische: -5, vertrauen: -3 }, folge: 'Beim nächsten Training gähnen elf Mann im Takt.', schlagzeile: 'Polonaise um drei: Halbe Elf von {verein} in der Disco' }
    ] },
  { id: 'wurstzahler', von: 'Bandensponsor', titel: 'Wurst war gestern',
    text: 'Sie haben damals unsere Bratwürste statt Geld genommen. Das vergesse ich Ihnen nie. Der Laden läuft wieder! Ich zahle jetzt nach, oder ich liefere noch einmal Wurst, diesmal die gute.',
    standard: 0, wahl: [
      { name: 'Geld bitte', wirkung: { umsatz: 1300 }, folge: 'Der Scheck riecht ganz leicht nach Majoran.' },
      { name: 'Noch einmal Wurst', wirkung: { fans: 5 }, folge: 'Freiwurst für alle. Der Vorsitzende wird mit drei Stück in der Jackentasche gesehen.', schlagzeile: 'Freiwurst bei {verein}: Die Schlange reicht bis zum Bahnhof' }
    ] },
  { id: 'roboterflucht', von: 'Platzwart', titel: 'Der Roboter ist weg',
    text: 'Ich habe es ja gesagt. Ihr Mähroboter ist heute Nacht abgehauen. Er hat sich durch drei Vorgärten gemäht und steht jetzt bei {rivale} im Mittelkreis. Dort sind sie sehr zufrieden mit ihm.',
    standard: 1, wahl: [
      { name: 'Heimlich zurückholen', wirkung: {}, folge: 'Sie, der Platzwart und eine Taschenlampe.',
        wagnis: { chance: 0.6, gut: { fans: 4 }, schlecht: { fans: -1, ruf: -2 }, folgeGut: 'Um vier Uhr früh rollt er brav nach Hause.', folgeSchlecht: 'Die Rasensprenger gehen an. Am Morgen gibt es Fotos.', schlagzeileGut: 'Nächtliche Heimkehr: Mähroboter wieder bei {verein}', schlagzeileSchlecht: 'Nasser Trainer im Mittelkreis: Was suchte er bei {rivale}?' } },
      { name: 'Der Platzwart mäht wieder selbst', wirkung: { vertrauen: 1 }, folge: 'Er hat den alten Mäher schon warmlaufen lassen. Seit drei Wochen, jeden Abend.' },
      { name: 'Den Vorgärten Blumen schenken', wirkung: { kasse: -250, fans: 3 }, folge: 'Drei Nachbarn haben neue Rosen und eine Dauerkarte.' }
    ] },
  { id: 'acker', von: 'Platzwart', titel: 'Auf dem Trainingsplatz wächst was',
    text: 'Chef, wo das Bierzelt stand, kommt etwas aus dem Boden. Es sind Kartoffeln. Jemand muss beim Dorffest einen Salat verschüttet haben, anders kann ich es mir nicht erklären.',
    standard: 2, wahl: [
      { name: 'Neuer Rollrasen', wirkung: { kasse: -800, moral: 1.02 }, folge: 'Endlich wieder flach. Die Mannschaft küsst den Boden.' },
      { name: 'Ernten und verkaufen', wirkung: { kasse: 300, fans: 3, frische: -4 }, folge: 'Die Sorte heißt „Abwehrknolle“ und ist in einer Stunde ausverkauft.', schlagzeile: 'Kartoffelernte bei {verein}: Die Abwehr steht im Gemüse' },
      { name: 'Weiter im Wald trainieren', wirkung: { moral: 0.98 }, folge: 'Der Ball hängt im Baum. Der Stürmer auch.' }
    ] },
  { id: 'freistosslehrer', von: 'Die Vereinslegende', titel: 'Mir ist langweilig',
    text: 'Das Abschiedsspiel war wunderschön, danke dafür. Seitdem gieße ich Blumen. Die Blumen sind jetzt ertrunken. Darf ich den Jungs Freistöße beibringen? Ich will auch kein Geld, nur Kuchen.',
    standard: 1, wahl: [
      { name: 'Jeden Tag, mit Kuchen', wirkung: { kasse: -150, moral: 1.04, frische: -2 }, folge: 'Die Mauer duckt sich inzwischen freiwillig.' },
      { name: 'Lieber die Jugend trainieren', wirkung: { fans: 3 }, folge: 'Die Kinder hängen an seinen Lippen. Manche fragen, ob er früher in Schwarz-Weiß gespielt hat.' },
      { name: 'Ins Ehrenpräsidium', wirkung: { vertrauen: 2, fans: 1 }, folge: 'Er sitzt auf der Tribüne und weiß bei jedem Freistoß, wie es besser geht.' }
    ] },
  { id: 'legendeweg', von: 'Fanclub', titel: 'Das darf nicht wahr sein',
    text: 'Unsere Vereinslegende hat bei uns kein Abschiedsspiel bekommen. Jetzt hat {rivale} eins angeboten. Ausgerechnet {rivale}! Die Plakate hängen schon, sogar an unserem Vereinsheim.',
    standard: 1, wahl: [
      { name: 'Sofort selbst ein Fest machen', wirkung: { kasse: -700, fans: 5 }, folge: 'Er kommt, sieht die Fahnen und weint. {rivale} bleibt auf 400 Würstchen sitzen.', schlagzeile: 'In letzter Minute: Legende nimmt doch bei {verein} Abschied' },
      { name: 'Mit Blumen hinfahren', wirkung: { kasse: -100, ruf: 1, fans: -1 }, folge: 'Er zieht nach dem Abpfiff unser altes Trikot über. Dann wird es auf der Tribüne sehr laut.' },
      { name: 'So tun, als wäre nichts', wirkung: { fans: -4 }, folge: 'Auf dem Foto trägt er die Farben von {rivale}. Es hängt nun in jeder Kneipe.' }
    ] },
  { id: 'summchor', von: 'Kapitän', titel: 'Das ganze Stadion summt',
    text: 'Trainer, unser Lied vor dem Spiel hat sich herumgesprochen. Gestern hat die Frau an der Supermarktkasse gesummt. Jetzt will das ganze Stadion mitmachen. Wir brauchen einen Dirigenten.',
    standard: 1, wahl: [
      { name: 'Sie dirigieren selbst', wirkung: {}, folge: 'Sie treten im Trainingsanzug ans Pult.',
        wagnis: { chance: 0.6, gut: { fans: 5, moral: 1.02 }, schlecht: { fans: 2, ruf: -1 }, folgeGut: 'Tausende Stimmen, ein Ton. Selbst der Gegner summt.', folgeSchlecht: 'Nord- und Südkurve summen zwei verschiedene Lieder. Es klingt wie ein Bienenstock im Streit.' } },
      { name: 'Die Chorleiterin aus der Kirche', wirkung: { kasse: -150, fans: 3 }, folge: 'Sie duldet keine schiefen Töne. Zwei Ordner müssen vorsingen.' },
      { name: 'Das bleibt unser Geheimnis', wirkung: { moral: 1.02, fans: -1 }, folge: 'Die Mannschaft summt wieder allein, jetzt aber zweistimmig.' }
    ] },
  { id: 'leserbrief', von: 'Eltern der A-Jugend', titel: 'Unser Leserbrief, Teil zwei',
    text: 'Da unsere Kinder weiter um 20 Uhr auf dem schlechtesten Platz trainieren, fahren wir ab sofort niemanden mehr zu Auswärtsspielen. Den Kuchenverkauf stellen wir ebenfalls ein.',
    standard: 1, wahl: [
      { name: 'Trainingszeiten tauschen', wirkung: { fans: 4, frische: -3 }, folge: 'Die Eltern lenken ein. Der Marmorkuchen ist zurück.' },
      { name: 'Der Vereinsbus fährt die Jugend', wirkung: { kasse: -350, fans: 1 }, folge: 'Die Kinder finden den Bus viel besser. Es gibt eine Karaoke-Anlage.' },
      { name: 'Hart bleiben', wirkung: { fans: -3, vertrauen: -1 }, folge: 'Ohne Kuchen fehlt dem Vorstand etwas. Er weiß auch, wer schuld ist.' }
    ] },
  { id: 'fotosieg', von: 'Büro des Bürgermeisters', titel: 'Ein Foto mit Siegern',
    text: 'Der Bürgermeister hat bis nach dem Spiel gewartet, und es hat sich gelohnt: gewonnen! Er möchte das Foto jetzt lebensgroß an das Rathaus hängen. Und er fragt, ob er dem Verein etwas Gutes tun kann.',
    standard: 1, wahl: [
      { name: 'Einen Zuschuss bitte', wirkung: { umsatz: 1100 }, folge: 'Er unterschreibt sofort, solange die Kamera läuft.' },
      { name: 'Freifahrt im Bus für unsere Fans', wirkung: { fans: 4 }, folge: 'Am Spieltag singt die ganze Linie 3.', schlagzeile: 'Rathaus spendiert Fans von {verein} die Busfahrt' },
      { name: 'Er soll uns beim Vorstand loben', wirkung: { vertrauen: 4 }, folge: 'Er lobt eine halbe Stunde lang. Der Vorstand ist mürbe und stolz.' }
    ] },
  { id: 'fotopleite', von: 'Büro des Bürgermeisters', titel: 'Das Foto ohne Sieg',
    text: 'Der Bürgermeister hat bis nach dem Spiel auf sein Foto gewartet. Es gab keinen Sieg, dafür Nieselregen. Alle schauen auf dem Bild zu Boden. Er fragt, ob man es wiederholen kann.',
    standard: 1, wahl: [
      { name: 'Wiederholen und lächeln', wirkung: { frische: -2, vertrauen: 2 }, folge: 'Beim 14. Versuch lächeln alle außer dem Torwart.' },
      { name: 'Das Bild ist ehrlich', wirkung: { fans: 2 }, folge: 'Die Fans mögen es. Es heißt jetzt „Das Gemälde“.' }
    ] },
  { id: 'blitzer', von: 'Manager-Assistent', titel: 'Drei Blitzer vor dem Stadion',
    text: 'Der Bürgermeister, für den wir keine Zeit hatten, hat die Straße zum Stadion zur Schrittzone erklärt. Mit drei Blitzern. Der Mannschaftsbus wurde heute auf dem Parkplatz geblitzt.',
    standard: 1, wahl: [
      { name: 'Foto nachholen, mit Ansprache', wirkung: { moral: 0.99, vertrauen: 2, fans: 1 }, folge: 'Er spricht 40 Minuten. Am Abend sind zwei der drei Blitzer verschwunden.' },
      { name: 'Alle kommen mit dem Rad', wirkung: { fans: 2, frische: -3 }, folge: 'Der Torwart fährt Tandem mit dem Zeugwart. Einer von beiden tritt nicht.', schlagzeile: 'Auf zwei Rädern zum Heimspiel: {verein} trickst Blitzer aus' },
      { name: 'Strafzettel zahlen', wirkung: { kasse: -500 }, folge: 'Immerhin sind es schöne Fotos. Eins hängt im Büro.' }
    ] },
  { id: 'spotruhm', von: 'Fanpost', titel: '{spieler} kann nirgends mehr hin', sponsor: true,
    text: 'Der Werbespot läuft jetzt im Fernsehen. {spieler} wird beim Bäcker erkannt und muss immer den Spruch aus dem Spot sagen. Wir möchten gern einen zweiten Teil drehen und zahlen {geld}.',
    standard: 1, wahl: [
      { name: 'Teil zwei drehen', wirkung: { umsatz: 1300, spielerFrische: -20, laune: 8 }, folge: 'Diesmal muss {spieler} singen. Die Kabine kennt den Text schon auswendig.' },
      { name: 'Einer reicht', wirkung: { spielerFrische: 8, laune: -4 }, folge: '{spieler} atmet auf und kauft sein Brot jetzt mit falschem Bart.' },
      { name: 'Die ganze Mannschaft spielt mit', wirkung: { umsatz: 900, frische: -4, fans: 3, laune: 10 }, folge: 'Elf Mann, ein Spruch, 60 Versuche. Im Ort wird er jetzt auf Hochzeiten gesagt.' }
    ] },
  { id: 'wortgehalten', titel: 'Sie haben Wort gehalten', sponsor: true,
    text: 'Vor ein paar Wochen haben Sie uns versprochen, dass die Mannschaft die Kurve kriegt. Wir haben nachgeschaut: Sie sind raus aus dem Keller! Wir möchten uns bedanken.',
    standard: 0, wahl: [
      { name: 'Eine Prämie wäre schön', wirkung: { umsatz: 1600, laune: 5 }, folge: 'Das Geld ist am selben Tag da. Dazu ein Kugelschreiber mit Gravur.' },
      { name: 'Trikots für die Fankurve', wirkung: { fans: 5, laune: 8 }, folge: 'Die Kurve sieht aus wie neu gestrichen.' },
      { name: 'Ein Wort beim Vorstand', wirkung: { vertrauen: 5, laune: 5 }, folge: 'Der Vorstand spricht Sie jetzt mit „mein lieber Trainer“ an.' }
    ] },
  { id: 'wortgebrochen', titel: 'Sie hatten uns etwas versprochen', sponsor: true,
    text: 'Vor ein paar Wochen haben Sie uns versprochen, dass die Mannschaft die Kurve kriegt. Wir haben auf die Tabelle geschaut. Wir haben sie auch umgedreht, das half ein wenig.',
    standard: 2, wahl: [
      { name: 'Ehrlich entschuldigen', wirkung: { vertrauen: -1, laune: 6 }, folge: 'Das beeindruckt mehr als jede Ausrede. Man gibt Ihnen noch Zeit.' },
      { name: 'Noch einmal versprechen', wirkung: {}, folge: 'Diesmal mit Hand aufs Herz.',
        wagnis: { chance: 0.35, gut: { laune: 10, moral: 1.03 }, schlecht: { vertrauen: -4, laune: -12 }, folgeGut: 'Sie glauben Ihnen tatsächlich. Die Mannschaft hört davon und will Sie nicht blamieren.', folgeSchlecht: '{sponsor} hat den ersten Brief noch und liest ihn dem Vorstand vor.' } },
      { name: 'Auf den Rasen schieben', wirkung: { vertrauen: -2, laune: -6 }, folge: 'Der Platzwart hat mitgehört. Er grüßt nicht mehr.' }
    ] },
  { id: 'altesschild', von: 'Fanclub', titel: 'Wir waren das nicht',
    text: 'Heute früh hing am Stadion wieder das alte Schild mit dem alten Namen. Wir haben damit nichts zu tun. Die Leiter gehört auch nicht uns, obwohl unser Name draufsteht.',
    standard: 1, wahl: [
      { name: 'Schild hängen lassen', wirkung: { fans: 4, laune: -10 }, folge: 'Das Stadion hat jetzt zwei Namen. Der Sponsor zählt nach und findet nur einen gut.' },
      { name: 'Schild kommt ins Vereinsheim', wirkung: { fans: 2, laune: 2 }, folge: 'Es hängt über der Theke, mit eigener Lampe. Alle können damit leben.' },
      { name: 'Leiter einziehen', wirkung: { fans: -3, laune: 5, kasse: 100 }, folge: 'Der Platzwart freut sich über die Leiter. Sonst freut sich keiner.' }
    ] },
  { id: 'postkarte', von: 'Post aus der großen Stadt', titel: 'Eine Karte von {wer}',
    text: 'Hallo Trainer, hier ist {wer}. Der Großklub hat elf Trainingsplätze, aber keinen Platzwart, der mit mir schimpft. Mein erstes Trikot möchte ich euch schenken. Was macht ihr damit?',
    standard: 0, wahl: [
      { name: 'Ins Vereinsheim hängen', wirkung: { fans: 4 }, folge: 'Neben dem Kegelpokal. Jedes Kind im Ort weiß jetzt, wo {wer} angefangen hat.', schlagzeile: 'Trikot aus der großen Stadt: {wer} vergisst {verein} nicht' },
      { name: 'Versteigern', wirkung: { umsatz: 900, fans: -1 }, folge: 'Der Metzger bekommt den Zuschlag und trägt es beim Wursten.' },
      { name: 'Zum Heimspiel einladen', wirkung: { kasse: -200, fans: 3, moral: 1.02 }, folge: 'Der Platzwart schimpft extra laut. {wer} hat Tränen in den Augen.' }
    ] },
  { id: 'mofaparkplatz', von: 'Kassenwart', titel: 'Mein Parkplatz ist weg', talent: 'alle',
    text: 'Seit {talent} einen eigenen Parkplatz hat, wollen alle in der Jugend einen. Heute standen sieben Mofas, ein Traktor und ein Pony vor der Tür. Ich habe beim Friedhof geparkt.',
    standard: 1, wahl: [
      { name: 'Eine Fahrschule nur für die Jugend', wirkung: { kasse: -300, monate: 2 }, folge: '{talent} lernt bremsen. Das hilft auch im Strafraum.' },
      { name: 'Parkplatz wieder wegnehmen', wirkung: { monate: -1, vertrauen: 2 }, folge: 'Der Kassenwart fährt feierlich ein. {talent} schmollt eine Weile.' },
      { name: 'Das Pony darf bleiben', wirkung: { fans: 4, vertrauen: -1 }, folge: 'Es steht jetzt auf dem Platz des Kassenwarts und frisst seine Hecke.' }
    ] },
  { id: 'nachhilfe', von: 'Co-Trainer', titel: 'Ich gebe jetzt Unterricht', talent: 'alle',
    text: 'Chef, die Zwei von {talent} hat sich herumgesprochen. Seitdem sitzt die halbe Jugend mit Mathebüchern in meinem Büro. Pizza ist schon die fünfte weg. Ich fühle mich gebraucht.',
    standard: 1, wahl: [
      { name: 'Pizza auf Vereinskosten', wirkung: { kasse: -250, monate: 2, fans: 2 }, folge: 'Alle können jetzt Brüche, vor allem Achtel.' },
      { name: 'Nur noch montags', wirkung: { monate: 1 }, folge: '{talent} hilft inzwischen selbst den Jüngeren. Der Co-Trainer wischt sich eine Träne weg.' },
      { name: 'Der Co-Trainer soll Taktik machen', wirkung: { moral: 1.02, monate: -1 }, folge: 'Er malt die nächste Aufstellung als Pizza. Sie funktioniert.' }
    ] },
  { id: 'maehmeister', von: 'Platzwart', titel: 'Wer war an meinem Mäher?',
    text: 'Chef, seit Ihre Spieler selbst gemäht haben, geht es rund. Der Kapitän will jetzt jeden Dienstag fahren und hat dem Mäher einen Namen gegeben: „Brigitte“. Das ist MEIN Mäher.',
    standard: 1, wahl: [
      { name: 'Wettmähen gegen den Kapitän', wirkung: { fans: 3, frische: -2 }, folge: 'Der Platzwart gewinnt mit drei Bahnen Vorsprung. Der Kapitän darf Brigitte zum Trost einmal putzen.' },
      { name: 'Finger weg von Brigitte', wirkung: { vertrauen: 1, moral: 0.99 }, folge: 'Der Platzwart ist versöhnt. Den Namen hat er allerdings behalten.' },
      { name: 'Einen zweiten Mäher kaufen', wirkung: { kasse: -500, moral: 1.03 }, folge: 'Er heißt „Heinz“. Der Kapitän ist selig.' }
    ] },
  { id: 'doppelmaskottchen', von: 'Fanclub', titel: 'Jetzt haben wir zwei',
    text: 'Das alte Maskottchen ist wieder da und trifft auf das neue. Beide standen beim letzten Spiel an der Eckfahne und haben sich angestarrt. Die Kinder wissen nicht, wen sie umarmen sollen.',
    standard: 0, wahl: [
      { name: 'Sie treten als Paar auf', wirkung: { fans: 3 }, folge: 'Seit Samstag halten sie Händchen. Die Kinder planen schon die Hochzeit.', schlagzeile: 'Zwei Maskottchen, ein Verein: Liebe bei {verein}' },
      { name: 'Ein Wettrennen entscheidet', wirkung: {}, folge: 'Einmal quer über den Platz, mit vollem Kostüm.',
        wagnis: { chance: 0.6, gut: { fans: 5 }, schlecht: { fans: 1, kasse: -200 }, folgeGut: 'Zieleinlauf Kopf an Kopf, das Stadion tobt.', folgeSchlecht: 'Beide stolpern über dieselbe Eckfahne. Die Näherin hat viel zu tun.' } },
      { name: 'Das alte dem Rivalen schenken', wirkung: { fans: -1, umsatz: 400 }, folge: '{rivale} zahlt sogar dafür. Der Kopf hatte übrigens einen Riss.' }
    ] },
  { id: 'cokostuem', von: 'Manager-Assistent', titel: 'Er zieht es nicht mehr aus',
    text: 'Seit der Co-Trainer im Maskottchen-Kostüm steckte, will er nicht mehr heraus. Gestern saß er damit in der Spielbesprechung. Seine Taktik war gut, aber man hat sie kaum verstanden.',
    standard: 1, wahl: [
      { name: 'Er darf das Kostüm tragen', wirkung: { fans: 4, vertrauen: -2 }, folge: 'Er winkt nach jedem Tor. Nach Gegentoren zeigt er mit der Tatze auf die Tafel.' },
      { name: 'Nur an Spieltagen', wirkung: { fans: 2 }, folge: 'Er zählt die Tage bis Samstag.' },
      { name: 'Einen Schauspieler einstellen', wirkung: { kasse: -350, fans: 1, vertrauen: 1 }, folge: 'Der Neue ist gut. Der Co-Trainer sitzt daneben und verbessert ihn.' }
    ] },
  { id: 'enten', von: 'Platzwart', titel: 'Die Enten sind geblieben',
    text: 'Chef, der Regen ist weg, aber ein Entenpaar nicht. Es brütet jetzt genau auf dem Elfmeterpunkt. Sechs Eier. Der Schiedsrichter sagt, es gibt keine Regel dafür.',
    standard: 1, wahl: [
      { name: 'Ein Entenhaus am Spielfeldrand bauen', wirkung: { kasse: -250, fans: 4 }, folge: 'Die Familie zieht um und schaut seitdem jedes Heimspiel. Bei Toren wird geschnattert.', schlagzeile: 'Sechs kleine Fans: Entenfamilie zieht bei {verein} ein' },
      { name: 'Der Platzwart setzt sie vorsichtig um', wirkung: { fans: 1 }, folge: 'Er trägt das Nest in seinem Hut zum Teich. Seitdem trägt er Mütze.' },
      { name: 'Drum herum trainieren', wirkung: { moral: 1.02, frische: -3 }, folge: 'Keiner traut sich mehr, flach zu schießen. Die Kopfbälle werden viel besser.' }
    ] },
  { id: 'stirnlampe', von: 'Torwarttrainer', titel: 'Das Licht ist jetzt ganz aus',
    text: 'Aus dem Flackern ist Dunkelheit geworden. Beim Abendtraining standen gestern drei Mann im falschen Tor. Einer hat bis neun Uhr auf den Ball gewartet, der war im Schrank.',
    standard: 1, wahl: [
      { name: 'Elektriker, diesmal richtig', wirkung: { kasse: -700, moral: 1.02 }, folge: 'Es werde Licht. Der Elektriker grüßt Sie jetzt mit Vornamen.' },
      { name: 'Morgens trainieren', wirkung: { frische: -3 }, folge: 'Um sieben Uhr ist es hell. Die Spieler sind es noch nicht.' },
      { name: 'Training mit Kerzen für die Fans', wirkung: { fans: 4, moral: 0.99 }, folge: 'Hunderte Lichter am Zaun. Fußballerisch war nichts zu sehen, aber alle hatten Gänsehaut.' }
    ] },
  { id: 'zwergenpost', von: 'Poststelle', titel: '64 Pakete für den Trainer',
    text: 'Seit der Homestory schicken die Leser Gartenzwerge. 64 sind es bis heute. Sie stehen im Flur, auf der Treppe und in der Dusche. Der Zeugwart grüßt sie schon einzeln.',
    standard: 0, wahl: [
      { name: 'Als Glücksbringer verkaufen', wirkung: { kasse: 400, fans: 2 }, folge: 'Ausverkauft. Im Ort steht jetzt in jedem Vorgarten eine Abwehrkette.' },
      { name: 'Eine Zwergentribüne bauen', wirkung: { kasse: -150, fans: 4 }, folge: 'Block Z ist immer ausverkauft und nie zu laut.', schlagzeile: 'Block Z: 64 Gartenzwerge schauen {verein} zu' },
      { name: 'Taktik mit Zwergen erklären', wirkung: { moral: 1.03 }, folge: 'Endlich versteht jeder die Viererkette. Der Rechtsverteidiger hat eine Angel.' }
    ] },
  { id: 'gurkenmaske', von: 'Mannschaftsrat', titel: 'Wir wollen wieder Gurken',
    text: 'Trainer, seit dem Wochenende im Wellnesshotel ist nichts mehr, wie es war. Die Haut spannt. Die Abwehr fragt nach Klangschalen. Das Hotel würde uns einen Mannschaftspreis machen.',
    standard: 1, wahl: [
      { name: 'Noch ein Wochenende, diesmal bezahlt', wirkung: { kasse: -900, frische: 10, moral: 1.01 }, folge: 'Alle glänzen. Der Torwart rutscht einmal aus seinen eigenen Handschuhen.' },
      { name: 'Gurken gibt es im Salat', wirkung: { moral: 0.98 }, folge: 'Beim Abendessen legt sich der Kapitän trotzdem zwei Scheiben auf die Augen.' },
      { name: 'Der Zeugwart macht die Masken', wirkung: { kasse: -50 }, folge: 'Er rührt alles in einem Trikoteimer an.',
        wagnis: { chance: 0.5, gut: { frische: 6 }, schlecht: { moral: 0.98 }, folgeGut: 'Es wirkt erstaunlich gut. Er überlegt, ein Studio zu eröffnen.', folgeSchlecht: 'Es war Rasendünger dabei. Zwei Bärte wachsen jetzt schneller.' } }
    ] },
  { id: 'wetterfee', von: 'Die Wetterfee', titel: 'Morgen wird es stürmisch',
    text: 'Lieber Trainer, seit meinem Tor gegen euch kann ich nicht mehr schlafen. Ich möchte Stürmerin werden! Wenigstens für ein Freundschaftsspiel. Dafür sage ich im Fernsehen euren Namen.',
    standard: 1, wahl: [
      { name: 'Ein Freundschaftsspiel mit ihr', wirkung: { umsatz: 800, fans: 2, frische: -5 }, folge: 'Sie trifft wieder. Ihr Jubel ist ein Tiefausläufer von links.', schlagzeile: 'Hoch über {verein}: Wetterfee trifft erneut' },
      { name: 'Sonne für jeden Heimspieltag, bitte', wirkung: { fans: 3 }, folge: 'Sie verspricht es live im Fernsehen. Danach hagelt es, aber alle kommen.' },
      { name: 'Der Kapitän liest dafür das Wetter vor', wirkung: { ruf: 2, moral: 0.99 }, folge: 'Er steht genau vor dem Regen. Die Quote ist trotzdem fabelhaft.' }
    ] },
  { id: 'heimwerker', von: 'Vorstand', titel: 'Die Farbe ist noch dran',
    text: 'Unser Vereinsheim trägt weiterhin fremde Farben. Gestern hat eine Reisegruppe davor Fotos gemacht und nach dem anderen Verein gefragt. Der Vorstand bittet um Vorschläge. Um schnelle.',
    standard: 1, wahl: [
      { name: 'Der Vorstand streicht selbst', wirkung: { vertrauen: -1, fans: 4 }, folge: 'Drei Herren im Anzug auf einer Leiter. Die Fans reichen Kaffee hinauf.', schlagzeile: 'Vorstand von {verein} greift zur Farbrolle' },
      { name: 'Maler bestellen', wirkung: { kasse: -450, vertrauen: 2 }, folge: 'Nach zwei Tagen ist alles wieder unser. Der Maler hat innen gleich mitgemacht.' },
      { name: 'Alles bunt', wirkung: { kasse: -150, fans: 2, vertrauen: -1 }, folge: 'Es sieht aus wie eine Tüte Bonbons. Jetzt weiß wenigstens keiner mehr, wem es gehört.' }
    ] },
  { id: 'heldenhelm', von: 'Freiwillige Feuerwehr', titel: 'Ein Helm für den Trainer',
    text: 'Wir haben gesehen, wie Sie den Grillstand gerettet haben. So einen brauchen wir. Wir verleihen Ihnen den goldenen Helm und fragen: Kommen Sie zu unserer großen Übung?',
    standard: 1, wahl: [
      { name: 'Hingehen, mit der Mannschaft', wirkung: { fans: 4, frische: -4, moral: 1.02 }, folge: 'Schlauchziehen, Leiterklettern, Erbsensuppe. Der Torwart will nie wieder etwas anderes machen.' },
      { name: 'Helm annehmen, Übung absagen', wirkung: { fans: 1, ruf: 1 }, folge: 'Er steht im Büro. Bei Pressekonferenzen setzen Sie ihn manchmal auf.' },
      { name: 'Tausch: Übung gegen Rasensprengen', wirkung: { fans: 2, frische: 2 }, folge: 'Der Platz ist in vier Minuten nass, der Platzwart auch.' }
    ] },
  { id: 'senfstand', von: 'Der Metzger', titel: 'Vom Grill blieb nur der Senf',
    text: 'Sie wissen ja, was von meinem Stand übrig blieb. Seitdem verkaufe ich nur noch Senf. Und die Leute lieben ihn! „Röstsenf vom Stadionbrand“, 40 Gläser am Tag. Steigen Sie mit ein?',
    standard: 1, wahl: [
      { name: 'Einsteigen', wirkung: { umsatz: -300 }, folge: 'Sie kaufen 500 Gläser und viele kleine Löffel.',
        wagnis: { chance: 0.6, gut: { umsatz: 1500, fans: 2 }, schlecht: { fans: 1 }, folgeGut: 'Ein Feinkostladen aus der Hauptstadt kauft alles auf.', folgeSchlecht: 'Die Gläser stehen jetzt im Ballschrank. Es gibt sehr lange Senf.', schlagzeileGut: 'Röstsenf vom Stadionbrand begeistert Feinschmecker' } },
      { name: 'Ein neuer Grill wäre schöner', wirkung: { kasse: -300, fans: 4 }, folge: 'Er weint in die Schürze. Am Samstag raucht es wieder, diesmal mit Absicht.' },
      { name: 'Viel Glück mit dem Senf', wirkung: {}, folge: 'Er schickt Ihnen ein Glas. Es ist wirklich sehr gut.' }
    ] },
  { id: 'feuerwehrhunger', von: 'Kassenwart', titel: 'Die Feuerwehr kommt jetzt immer',
    text: 'Seit dem Brand am Grillstand kommt die Feuerwehr zu jedem Heimspiel, „nur zur Sicherheit“. Achtzehn Mann. Sie sichern vor allem die Bratwurst und essen auf Vereinskosten.',
    standard: 2, wahl: [
      { name: 'Gäste sind Gäste', wirkung: { kasse: -350, fans: 3 }, folge: 'Nach Siegen gibt es dafür eine Wasserfontäne über dem Mittelkreis.' },
      { name: 'Wurst gegen Autowäsche', wirkung: { fans: 1, vertrauen: 2 }, folge: 'Der Mannschaftsbus hat noch nie so geglänzt. Der Vorstand stellt sich mit seinem Wagen auch an.' },
      { name: 'Jeder zahlt selbst', wirkung: { kasse: 100, fans: -2 }, folge: 'Sie zahlen. Beim nächsten Einsatz suchen sie das Stadion auffällig lange.' }
    ] },
  { id: 'prueferfan', von: 'Kassenwart', titel: 'Der Steuerprüfer singt',
    text: 'Setzen Sie sich bitte. Der spitze Herr vom Finanzamt hat sich eine Dauerkarte gekauft. Er steht in der Fankurve, trägt einen Schal und schlägt die Trommel. Sehr genau im Takt.',
    standard: 0, wahl: [
      { name: 'Er darf Vorsänger werden', wirkung: { fans: 4 }, folge: 'Alle Strophen sind jetzt nummeriert. Niemand singt mehr zu früh.' },
      { name: 'Um Steuertipps bitten', wirkung: { umsatz: 800, vertrauen: 1 }, folge: 'In der Halbzeitpause findet er drei vergessene Rückzahlungen. Dafür will er nur eine Bratwurst. Mit Beleg.' },
      { name: 'Ihm aus dem Weg gehen', wirkung: { vertrauen: -1 }, folge: 'Er winkt Ihnen von der Tribüne zu. Der Kassenwart versteckt sich hinter dem Eckfähnchen.' }
    ] },
  { id: 'fairplaypreis', von: 'Verband', titel: 'Ein Preis fürs Stehenbleiben',
    text: 'Ihre Stürmer fallen nicht mehr um. Das ist so selten, dass wir einen Preis erfunden haben: den „Aufrechten Fußballer“ in Bronze. Er wiegt 30 Kilo. Wer nimmt ihn entgegen?',
    standard: 1, wahl: [
      { name: 'Die ganze Mannschaft', wirkung: { fans: 3, ruf: 1, frische: -3 }, folge: 'Beim Gruppenfoto fällt der Preis um. Alle anderen bleiben stehen.', schlagzeile: 'Standhaft: {verein} gewinnt Preis für faire Stürmer' },
      { name: 'Der Vorsitzende', wirkung: { vertrauen: 4 }, folge: 'Er hält eine Rede über Haltung. Danach hat er Rücken.' },
      { name: 'Preisgeld statt Bronze', wirkung: { umsatz: 700, ruf: -1 }, folge: 'Der Verband schluckt und zahlt. Der Kassenwart findet das sehr aufrecht.' }
    ] },
  { id: 'stadttheater', von: 'Intendant des Stadttheaters', titel: 'Ihre Stürmer sind große Kunst',
    text: 'Ich sah Ihre Stürmer fallen und habe geweint. Diese Verzweiflung! Diese Rolle seitwärts! Ich brauche sie für „Der sterbende Schwan“. Der Verein bekommt {geld}.',
    standard: 1, wahl: [
      { name: 'Vorhang auf', wirkung: { umsatz: 1100, frische: -5, fans: 2 }, folge: 'Fünf Vorhänge. Einer der Stürmer stirbt seitdem auch beim Kaffeeholen.', schlagzeile: 'Stürmer von {verein} sterben auf der Bühne' },
      { name: 'Lieber Tore als Theater', wirkung: { moral: 1.02 }, folge: 'Die Mannschaft trainiert Abschlüsse. Nur einer übt heimlich die Verbeugung.' },
      { name: 'Das Theater spielt in der Halbzeit', wirkung: { fans: 3, vertrauen: -1 }, folge: 'Zwölf Minuten Ballett im Mittelkreis. Der Vorsitzende hat seine Bratwurst fallen lassen.' }
    ] }
].map(e => ({ ...e, fortsetzung: true }));
