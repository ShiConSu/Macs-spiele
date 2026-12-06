/*
  SARKH – DATEN
  =============
  Hier steht der ganze INHALT des Spiels: Gegenstände, Räume, Hotspots
  (anklickbare Stellen), Texte und Rätsel-Regeln.
  Die Technik (Zeichnen, Laufen, Klicks) steckt in spiel.js.

  Wichtige Idee: Jede Aktion ist eine kleine Funktion, die ein Werkzeug "s"
  bekommt. Damit kann sie reden und den Spielzustand ändern:
    s.sard("…")  s.veyra("…")  s.npc("Name", "…")   → Text in der Dialogzeile
    s.hat("item")  s.gib("item")  s.weg("item")      → Inventar
    s.ist("flag")  s.setze("flag")                   → Merker (Rätsel-Fortschritt)
    s.makel("id")  s.hatMakel("id")                  → Makel schaffen / prüfen
    s.raum("id", x, y)  s.ende()                     → Raumwechsel / Spielende

  Koordinaten: Die Bühne ist immer 960 × 540 groß (16:9), egal wie groß
  das Fenster ist. rect = {x, y, w, h} ist der Klickbereich,
  stand = wohin Sard läuft, bevor er handelt.
*/

const VERBEN = [
  'BETRACHTEN', 'NEHMEN', 'ÖFFNEN',
  'BEWEGEN', 'BENUTZEN', 'KOMBINIEREN',
  'SPRECHEN', 'GEBEN', 'ERZWINGEN'
];

// Wie das Verb in der Aktionszeile klingt ("Betrachte Galgen").
const VERB_TEXT = {
  BETRACHTEN: 'Betrachte', NEHMEN: 'Nimm', ÖFFNEN: 'Öffne',
  BEWEGEN: 'Bewege', BENUTZEN: 'Benutze', KOMBINIEREN: 'Kombiniere',
  SPRECHEN: 'Sprich mit', GEBEN: 'Gib', ERZWINGEN: 'Erzwinge'
};
// Verben, die zwei Dinge brauchen ("Kombiniere A mit B", "Gib A an B").
const VERB_ZWEI = { BENUTZEN: 'mit', KOMBINIEREN: 'mit', GEBEN: 'an' };

// ---------------------------------------------------------------- Gegenstände
const ITEMS = {
  veyra: {
    name: 'Veyra', farbe: '#c9ccd1',
    BETRACHTEN: s => {
      s.sard('Rauchsilber. Keine Scharte, kein Rost, keine Rune. Das Einzige, das ich nicht verderben kann.');
      s.veyra('Starr mich nicht an wie ein Bauer einen Spiegel, Werkmeister.');
    },
    SPRECHEN: s => s.veyra(veyraHinweis(s))
  },
  strick: {
    name: 'Strick des Gehenkten', farbe: '#7a5a3a',
    BETRACHTEN: s => s.sard('Hanf, steif von Salz und dem, was aus einem Toten tropft. Es gibt Leute, die dafür bezahlen.')
  },
  schale: {
    name: 'Rissige Knochenschale', farbe: '#d8cfb8',
    BETRACHTEN: s => s.sard('Eine Schädeldecke, zur Opferschale geschliffen. Gesprungen. Was in sie hineinkommt, sucht sich seinen Weg.')
  },
  salz: {
    name: 'Knochensalz-Phiole', farbe: '#e6e1d3',
    BETRACHTEN: s => s.sard('Grauweißes Salz aus gekochtem Gebein. Es frisst, was es berührt – Knochen zuerst.')
  },
  fusel: {
    name: 'Glutfusel', farbe: '#b5532c',
    BETRACHTEN: s => s.sard('Alchemistenschnaps mit einem Stück Glutkohle im Hals der Flasche. Riecht nach Lampenöl und schlechten Entscheidungen.')
  },
  paste: {
    name: 'Ätzende Knochenpaste', farbe: '#a8b27a',
    BETRACHTEN: s => s.sard('Graue Paste, die leise zischt. Sie macht aus Eisen Schorf. Genug für mehr als eine Tür.')
  },
  sporen: {
    name: 'Zisternen-Sporen', farbe: '#7f8f5a',
    BETRACHTEN: s => s.sard('Feuchte, blasse Fruchtkörper. Wer sie atmet, sieht Dinge, die nicht da sind – und übersieht die, die es sind.')
  },
  koeder: {
    name: 'Halluzinogener Rauchköder', farbe: '#9a7fb0',
    BETRACHTEN: s => s.sard('Ein glimmender Lappen voller Sporen. Der Rauch kriecht schwer und süßlich am Boden.')
  }
};

// Regeln für zwei Dinge. Reihenfolge von a/b ist egal.
const REGELN = [
  { verb: 'KOMBINIEREN', a: 'salz', b: 'schale', dann: s => {
      s.weg('salz'); s.weg('schale'); s.gib('paste');
      s.sard('Salz in die Schale, ein Tropfen Speichel. Es zischt, der Knochen weicht auf. Eine Paste, die Metall verdaut.');
      s.veyra('Wie häuslich. Du warst einmal Erster Werkmeister von Vael-Kor, und jetzt rührst du Brei.');
  }},
  { verb: 'KOMBINIEREN', a: 'sporen', b: 'fusel', dann: s => {
      s.weg('sporen'); s.weg('fusel'); s.gib('koeder');
      s.sard('Sporen in einen Fetzen, Fusel darüber, die Glut daran. Er raucht, ohne zu brennen. Gut.');
  }},
  { verb: 'GEBEN', a: 'strick', b: 'alchemist', dann: s => {
      s.weg('strick'); s.gib('salz'); s.gib('fusel'); s.setze('handel');
      s.npc('Alchemist', 'Galgenhanf! Frisch! Hier – Knochensalz, das Beste aus den Kesseln der Asche-Gilde. Und Fusel für den Weg nach unten.');
      s.npc('Alchemist', 'Der Schacht dort vorne im Pflaster führt zu den Zisternen. Der Riegel ist Archonten-Eisen. Ohne Makel. Keiner kriegt ihn auf.');
  }},
  { verb: 'BENUTZEN', a: 'paste', b: 'riegel', dann: s => {
      if (s.hatMakel('riegel')) return s.sard('Der Riegel ist schon morsch. Mehr Paste wäre Verschwendung.');
      s.makel('riegel');
      s.sard('Ich streiche die Paste auf das Eisen. Es wird stumpf, dann grau, dann spröde wie Schlacke.');
      s.veyra('Da ist er, dein Makel. Jetzt darfst du grob werden.');
  }},
  { verb: 'BENUTZEN', a: 'paste', b: 'tuer', dann: s => {
      if (!s.ist('wacheVerwirrt')) return s.npc('Kult-Wache', 'Zurück von der Tür des Bleichen Sterns!');
      if (!s.ist('risseEntdeckt')) return s.sard('Wohin damit? Ich sehe noch keine Schwachstelle. Erst hinsehen.');
      if (s.hatMakel('tuer')) return s.sard('Die Risse klaffen schon. Es reicht.');
      s.makel('tuer');
      s.sard('Ich drücke die Paste in die Haarrisse. Die Bronze schwitzt grün und knistert.');
      s.veyra('Hörst du das? So klingt etwas, das aufgibt.');
  }},
  { verb: 'BENUTZEN', a: 'koeder', b: 'wache', dann: s => {
      s.weg('koeder'); s.setze('wacheVerwirrt');
      s.sard('Ich lasse den glimmenden Lappen zu seinen Füßen fallen.');
      s.npc('Kult-Wache', 'Der … der Stern … er blutet ins Wasser … seht ihr es nicht?');
      s.veyra('Er betet jetzt eine Pfütze an. Ein Fortschritt für ihn.');
  }},
  { verb: 'GEBEN', a: 'koeder', b: 'wache', dann: s => s.sard('Er würde ihn mir in den Hals rammen. Besser, ich lasse ihn einfach in seiner Nähe glimmen.') }
];

// ----------------------------------------------------- Standard-Absagen
// Wenn für eine Kombination nichts definiert ist, kommt einer dieser Sätze.
const ABSAGEN = {
  BETRACHTEN: ['Nichts, was mir nicht schon tausendmal begegnet ist.'],
  NEHMEN: ['Das bleibt, wo es ist.', 'Wozu? Ich trage genug Totes mit mir herum.'],
  ÖFFNEN: ['Da ist nichts zu öffnen.'],
  BEWEGEN: ['Es rührt sich nicht. Und es ist mir die Mühe nicht wert.'],
  BENUTZEN: ['Das ergibt keinen Sinn.', 'Nein.'],
  KOMBINIEREN: ['Das passt nicht zusammen.', 'Selbst der Fluch weiß damit nichts anzufangen.'],
  SPRECHEN: ['Es antwortet nicht. Die meisten Dinge tun das nicht.'],
  GEBEN: ['Behalt ich.', 'Das will hier niemand.'],
  ERZWINGEN: ['Kein Makel, kein Ansatz. Ich verschwende keine Kraft an etwas Ganzes.']
};
const VEYRA_SPOTT = [
  'Brillant, Werkmeister.',
  'Ich zähle mit. Das war Nummer drei.',
  'Vael-Kor wäre stolz. Oder belustigt.'
];

// ------------------------------------------------------- Veyra als Rätsel-Kompass
function veyraHinweis(s) {
  if (s.raumId === 'richtplatz') {
    if (s.ist('riegelOffen')) return 'Der Schacht wartet. Unten stinkt es nach Vael-Kor.';
    if (s.hatMakel('riegel')) return 'Der Riegel ist spröde wie altes Glas. Brich ihn.';
    if (s.hat('paste')) return 'Der Riegel ist makellos. Noch. Gib ihm einen Fehler, dann darfst du ihn brechen.';
    if (s.hat('salz') && s.hat('schale')) return 'Salz, das Knochen frisst, und eine Schale aus Knochen. Muss ich es dir buchstabieren?';
    if (s.hat('salz')) return 'Knochensalz ohne Gefäß ist nur Staub. Auf dem Altar lag doch etwas Gesprungenes.';
    if (!s.hat('strick') && !s.ist('handel')) return 'Der Alchemist will bezahlt werden. Was hängt hier, das ein Aasgeier wie er begehrt?';
    if (s.hat('strick')) return 'Du hältst Galgenhanf in der Hand und stehst neben einem Händler. Ich sage nichts.';
    return 'Sieh dich um. Der Söldner zittert nicht ohne Grund.';
  }
  if (s.ist('tuerOffen')) return 'Nimm das Astrolabium, bevor Malakor mit dem Beten fertig ist.';
  if (!s.hat('sporen') && !s.hat('koeder') && !s.ist('wacheVerwirrt')) return 'Die Wände blühen. Pilze, die Träume fressen. Nimm dir welche.';
  if (s.hat('sporen')) return 'Sporen und Fusel. Selbst ein Alchemist würde das begreifen.';
  if (!s.ist('wacheVerwirrt')) return 'Die Wache hat Augen. Gib ihr etwas anderes zum Ansehen.';
  if (!s.ist('risseEntdeckt')) return 'Sieh dir die Tür an. Diesmal richtig.';
  if (!s.hatMakel('tuer')) return 'Haarrisse. Und deine Paste hat noch Appetit.';
  return 'Jetzt. Erzwing es.';
}

// ---------------------------------------------------------------------- Räume
// begehbar = Rechteck, in dem Sard laufen darf.
// figuren = NPCs, die gezeichnet werden (Bild aus assets/figuren/, sonst Platzhalter).
const RAEUME = {
  richtplatz: {
    name: 'Richtplatz auf den Klippen',
    bild: 'assets/hintergruende/richtplatz.jpg',
    begehbar: { x: 40, y: 405, w: 880, h: 120 },
    start: { x: 150, y: 480 },
    figuren: [
      { id: 'soeldner', bild: 'assets/figuren/soeldner.png', x: 800, y: 365, h: 160, farbe: '#5a4a3a', imBild: true },
      { id: 'alchemist', bild: 'assets/figuren/alchemist.png', x: 585, y: 385, h: 185, farbe: '#4a3b2b', imBild: true }
    ],
    hotspots: [
      { id: 'galgen', name: 'Galgen', rect: { x: 75, y: 20, w: 110, h: 320 }, stand: { x: 170, y: 430 },
        BETRACHTEN: s => {
          if (s.ist('strickGenommen')) return s.sard('Ein Stück Strick weniger. Den Gerippen ist es gleich.');
          s.sard('Zwei Galgen, zwei Gerippe. Salzwind und Möwen haben sie blank genagt. Der Strick hält noch, zäher als die Männer daran.');
        },
        NEHMEN: s => {
          if (s.ist('strickGenommen')) return s.sard('Hier gibt es nichts mehr, was jemand vermissen würde.');
          s.setze('strickGenommen'); s.gib('strick');
          s.sard('Ein Schnitt mit Veyra, und ein gutes Stück Galgenhanf gehört mir.');
          s.veyra('Ich bin ein Schwert, kein Brotmesser.');
        },
        BEWEGEN: s => s.sard('Das Gerippe schwingt und klappert. Es hat es nicht eilig.'),
        SPRECHEN: s => s.sard('Er hat sein letztes Wort schon gesagt. Vermutlich war es ein Fluch.')
      },
      { id: 'altar', name: 'Opferaltar', rect: { x: 645, y: 270, w: 135, h: 125 }, stand: { x: 690, y: 430 },
        BETRACHTEN: s => {
          s.setze('schaleEntdeckt');
          s.sard('Kalkstein, nass von frischem Blut, darauf abgenagte Knochen. Dazwischen eine Schale aus Schädelknochen – gesprungen, ein Riss quer durch.');
        },
        NEHMEN: s => {
          if (s.ist('schaleGenommen')) return s.sard('Nur noch Kalk und alte Flecken.');
          s.setze('schaleGenommen'); s.gib('schale');
          s.sard('Die rissige Knochenschale. Gesprungenes hat seinen Nutzen.');
        },
        ERZWINGEN: null // kein Makel → Standard-Absage
      },
      { id: 'soeldner', name: 'Söldner', rect: { x: 745, y: 205, w: 125, h: 160 }, stand: { x: 800, y: 430 },
        BETRACHTEN: s => s.sard('Söldner der Archonten, einer steht, einer hockt. Die Hände am Griff, die Knöchel weiß. Sie haben Angst. Nicht vor dem Galgen. Vor mir.'),
        SPRECHEN: s => {
          s.npc('Söldner', 'Bleib mir vom Leib, Graukopf. Ich hab gesehen, wie du hier raufgekommen bist.');
          s.npc('Söldner', 'Willst du runter in die Zisternen? Frag den Alchemisten. Der kauft alles, was vom Galgen kommt – und verkauft Salz, das Eisen frisst.');
        },
        BEWEGEN: s => { s.sard('Ich mache einen Schritt auf ihn zu.'); s.npc('Söldner', 'Bleib, wo du bist!'); },
        ERZWINGEN: null
      },
      { id: 'alchemist', name: 'Alchemist-Händler', rect: { x: 530, y: 195, w: 112, h: 190 }, stand: { x: 540, y: 430 },
        BETRACHTEN: s => s.sard('Gebeugt unter einer nassen Kutte, die Finger gelb vom Schwefel, Phiolen am Gürtel wie Fischeier. Er befingert die Knochen auf dem Altar. Ein Aasgeier mit Waage.'),
        SPRECHEN: s => {
          if (s.ist('handel')) return s.npc('Alchemist', 'Wir sind quitt. Und der Schacht frisst dich ohnehin. Geh nur.');
          s.npc('Alchemist', 'Knochensalz? Gewiss, gewiss. Aber nicht für Worte. Bring mir etwas vom Galgen – Hanf vom Gehenkten bringt bei der Asche-Gilde gutes Geld.');
        },
        GEBEN: null // → wird über REGELN geregelt
      },
      { id: 'statue', name: 'Steinerner Riese', rect: { x: 632, y: 12, w: 156, h: 180 }, stand: { x: 690, y: 430 },
        BETRACHTEN: s => s.sard('Ein Riese aus Stein, die Bronzehaut voller Sprünge. Archonten-Kunst. Sie verehren, was sie nicht verstehen.'),
        ERZWINGEN: s => { s.sard('Risse hat er genug. Aber was soll ich mit einem umgestürzten Götzen?'); s.veyra('Endlich ein Makel, den du nicht ausnutzt. Ich bin gerührt.'); }
      },
      { id: 'glut', name: 'Glutschale', rect: { x: 876, y: 200, w: 80, h: 175 }, stand: { x: 880, y: 440 },
        BETRACHTEN: s => s.sard('Feuer im Regen, mit Leichenfett genährt. Jemand gibt sich Mühe, dass die Toten gesehen werden.'),
        NEHMEN: s => s.sard('Glut habe ich schon. Die hier stinkt nur schöner.')
      },
      { id: 'riegel', name: 'Schacht-Riegel', rect: { x: 250, y: 445, w: 130, h: 65 }, stand: { x: 400, y: 475 },
        ausgang: { wenn: 'riegelOffen', ziel: 'zisterne', x: 170, y: 460, name: 'Schacht hinab' },
        BETRACHTEN: s => {
          if (s.ist('riegelOffen')) return s.sard('Der Schacht. Kalte, nasse Luft steigt herauf.');
          if (s.hatMakel('riegel')) return s.sard('Das Eisen ist zerfressen, voller Blasen und Schorf. Ein Schlag genügt.');
          s.sard('Ein Gitter über einem Schacht, verriegelt mit Archonten-Eisen. Makellos geschmiedet. Kein Rost, kein Spiel.');
        },
        ÖFFNEN: s => s.sard('Verriegelt. Mit bloßen Händen bekomme ich ihn so nicht auf.'),
        ERZWINGEN: {
          makel: 'riegel', fertig: 'riegelOffen',
          ohneMakel: s => { s.sard('Ich ziehe. Das Eisen gibt keinen Fingerbreit nach.'); s.veyra('Makelloses bricht man nicht, Werkmeister. Das solltest gerade du wissen.'); },
          erfolg: s => { s.setze('riegelOffen'); s.sard('Ein Ruck. Der Riegel zerbröselt wie verbrannter Knochen. Das Gitter schwingt auf.'); }
        }
      }
    ]
  },

  zisterne: {
    name: 'Überflutete Zisterne',
    bild: 'assets/hintergruende/zisterne.jpg',
    begehbar: { x: 40, y: 410, w: 880, h: 110 },
    start: { x: 170, y: 460 },
    figuren: [
      { id: 'malakor', bild: 'assets/figuren/malakor.png', x: 560, y: 425, h: 200, farbe: '#d9d3c2' },
      { id: 'wache', bild: 'assets/figuren/wache.png', x: 700, y: 440, h: 190, farbe: '#3d3a44' }
    ],
    hotspots: [
      { id: 'astrolabium', name: 'Asche-Astrolabium', sichtbar: s => s.ist('tuerOffen'),
        rect: { x: 770, y: 230, w: 70, h: 70 }, stand: { x: 800, y: 440 },
        BETRACHTEN: s => s.sard('Ringe aus geschwärzter Bronze, ineinander gelagert, gefüllt mit grauer Asche, die sich bewegt, obwohl kein Wind geht. Vael-Kor-Arbeit.'),
        NEHMEN: s => {
          s.sard('Ich nehme es. Die Asche darin richtet sich nach mir aus wie Eisenspäne nach einem Magneten.');
          s.veyra('Malakor wird schreien. Ich freue mich darauf.');
          s.ende();
        }
      },
      { id: 'leiter', name: 'Schacht hinauf', rect: { x: 60, y: 130, w: 90, h: 280 }, stand: { x: 110, y: 450 },
        ausgang: { wenn: null, ziel: 'richtplatz', x: 410, y: 480, name: 'Schacht hinauf' },
        BETRACHTEN: s => s.sard('Rostige Sprossen nach oben, zum Richtplatz.')
      },
      { id: 'basalt', name: 'Basaltwände', rect: { x: 170, y: 60, w: 230, h: 260 }, stand: { x: 280, y: 440 },
        BETRACHTEN: s => {
          s.sard('Schwarzer Basalt, fugenlos gesetzt. Vael-Kor-Werk. Ich kenne die Hand, die diese Steine gesetzt hat.');
          s.veyra('Deine. Sag es ruhig.');
        },
        ERZWINGEN: null
      },
      { id: 'sporen', name: 'Sporenbewuchs', rect: { x: 410, y: 300, w: 110, h: 90 }, stand: { x: 460, y: 440 },
        BETRACHTEN: s => s.sard('Blasse Pilze in den Fugen, feucht wie Augen. Zisternen-Sporen. Die Asche-Gilde wiegt sie in Silber auf.'),
        NEHMEN: s => {
          if (s.hat('sporen') || s.hat('koeder') || s.ist('wacheVerwirrt')) return s.sard('Ich habe genug davon geatmet.');
          s.gib('sporen'); s.sard('Ich breche eine Handvoll ab. Sie stauben, wenn man sie anfasst.');
        }
      },
      { id: 'malakor', name: 'Hohepriester Malakor', rect: { x: 520, y: 220, w: 80, h: 205 }, stand: { x: 520, y: 470 },
        BETRACHTEN: s => s.sard('Malakor, Hohepriester des Bleichen Sterns. Bleiche Robe, bleiche Haut, ein Lächeln wie ein Schnitt. Er betet zur Tür.'),
        SPRECHEN: s => {
          if (s.ist('tuerOffen')) return s.npc('Malakor', 'NEIN! Das Astrolabium gehört dem Stern! Fass es nicht an, Verfluchter!');
          s.npc('Malakor', 'Hinter dieser Bronze ruht das Asche-Astrolabium. Der Stern wird es mir geben, wenn die Tür sich in ihrer Zeit öffnet.');
          s.npc('Malakor', 'Sie ist makellos, Fremder. Vael-Kor-Bronze. Kein Mensch zwingt sie.');
          s.veyra('Kein Mensch. Wie beruhigend.');
        },
        ERZWINGEN: s => s.sard('Später vielleicht. Er ist nützlicher, solange er betet.')
      },
      { id: 'wache', name: 'Kult-Wache', rect: { x: 665, y: 250, w: 70, h: 190 }, stand: { x: 650, y: 470 },
        BETRACHTEN: s => s.ist('wacheVerwirrt')
          ? s.sard('Er kniet am Wasser und flüstert mit seinem Spiegelbild. Der hält uns nicht mehr auf.')
          : s.sard('Ein Kultist mit Speer, die Pupillen weit, die Lippen wund vom Beten. Er bewacht die Tür.'),
        SPRECHEN: s => s.ist('wacheVerwirrt')
          ? s.npc('Kult-Wache', '… so viele Sterne … im Wasser …')
          : s.npc('Kult-Wache', 'Kein Schritt weiter, Ungläubiger. Die Tür gehört dem Bleichen Stern.'),
        ERZWINGEN: s => { s.sard('Ich könnte ihn töten. Malakor würde schreien, und der ganze Kult käme die Treppe herunter.'); s.veyra('Ausnahmsweise denkst du nach. Wie ungewohnt.'); }
      },
      { id: 'tuer', name: 'Bronzetür', rect: { x: 740, y: 110, w: 150, h: 300 }, stand: { x: 800, y: 440 },
        sperre: s => !s.ist('wacheVerwirrt') && s.npc('Kult-Wache', 'Zurück von der Tür des Bleichen Sterns!'),
        BETRACHTEN: s => {
          if (s.ist('tuerOffen')) return s.sard('Aufgebrochen. Dahinter glimmt etwas Graues.');
          if (!s.ist('wacheVerwirrt')) return s.sard('Eine mächtige Bronzetür. Die Wache steht davor, ich komme nicht nah genug heran.');
          s.setze('risseEntdeckt');
          s.sard('Aus der Nähe: Haarrisse in der Legierung, fein wie Spinnweben. Die Zisterne hat jahrhundertelang daran genagt.');
        },
        ÖFFNEN: s => s.sard('Kein Griff, kein Schloss. Diese Tür öffnet man nicht. Man bricht sie.'),
        ERZWINGEN: {
          makel: 'tuer', fertig: 'tuerOffen',
          ohneMakel: s => { s.sard('Ich stemme mich gegen die Bronze. Sie ist kalt und vollkommen ungerührt.'); s.veyra('Makellos. Wie ich. Du weißt, wie das ausgeht.'); },
          erfolg: s => {
            s.setze('tuerOffen');
            s.sard('Ich trete gegen die geschwächte Stelle. Die Bronze reißt mit einem Laut wie brechendes Eis.');
            s.npc('Malakor', 'Was hast du getan?!');
          }
        }
      }
    ]
  }
};
