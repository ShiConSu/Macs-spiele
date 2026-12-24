// Ansprache in der Kabine: Das Stimmungsbarometer (0 = schläfrig, 100 = außer Rand und Band) soll in den schmalen grünen Bereich.
// Bis zu fünf Sätze, je Runde liegen drei aus: einer kühlt, einer wärmt, einer heizt ein. Nach der Wahl läuft ein Zeiger durch die Spanne
// des Satzes, der Klick stoppt ihn. Kein Start liegt so, dass schon der erste Satz ins Ziel führen kann. Regeln in js/kern/halbzeit.js.
export const REDE = {
  saetze: 5, gemerkt: 36, streuung: 3,                     // gemerkt = so viele Sätze lang kommt kein Satz wieder
  zeiger: { tempo: 80, schneller: 8 },                     // Punkte je Sekunde, dazu je Satz etwas mehr
  arten: {
    kuehl: { name: 'kühlt', von: -26, bis: -4 },
    warm: { name: 'wärmt', von: 3, bis: 25 },
    heiss: { name: 'heizt ein', von: 10, bis: 35 }
  },
  stufen: [
    { bis: 35, name: 'schläfrig', moral: 0.97 },
    { bis: 66, name: 'wach', moral: 1.02 },
    { bis: 71, name: 'Feuer und Flamme', moral: 1.06, ziel: true },
    { bis: 87, name: 'überdreht', moral: 1.01 },
    { bis: 100, name: 'außer Rand und Band', moral: 0.95 }
  ]
};
// Laune nach der ersten Hälfte: start = Stand des Barometers, eigen = worauf diese Mannschaft besonders reagiert
export const LAUNEN = {
  hitzig: { start: 95, eigen: { art: 'kuehl', mal: 0.75 }, tipp: 'Sie kochen. Ruhige Worte dringen kaum durch.',
    zitate: ['Zwei Spieler diskutieren durch die geschlossene Tür weiter mit dem Schiedsrichter.', 'Einer tritt gegen den Mülleimer. Der Mülleimer gewinnt.', 'Alle reden gleichzeitig, am lautesten über den Schiedsrichter.'] },
  geknickt: { start: 22, eigen: { art: 'heiss', mal: 0.7 }, tipp: 'Sie sind niedergeschlagen. Geschrei wirkt schwächer.',
    zitate: ['Niemand sagt etwas. Der Kapitän zählt die Fliesen.', 'Alle starren auf ihre Schuhe. Selbst der Tee sieht traurig aus.', 'Einer fragt leise, ob man auch zur Halbzeit gehen darf.'] },
  gluecklos: { start: 28, eigen: { art: 'warm', mal: 1.4 }, tipp: 'Nur das Glück fehlte. Zuspruch wirkt besonders gut.',
    zitate: ['„Der Ball will einfach nicht rein!“, ruft der Sturm im Chor.', 'Einer hängt ein Hufeisen über die Tür. Es fällt herunter.', '„Noch so eine Chance, dann klappt es“, murmelt einer immer wieder.'] },
  bequem: { start: 22, eigen: { art: 'warm', mal: 0.5 }, tipp: 'Sie sind zu zufrieden. Nette Worte wirken nur halb.',
    zitate: ['Einer verteilt schon Kuchen. Zwei planen laut die Siegesfeier.', 'Die Abwehr macht Selfies mit der Anzeigetafel.', '„Läuft doch!“, sagt einer und zieht die Schuhe aus.'] },
  hungrig: { start: 28, eigen: { art: 'warm', mal: 1.4 }, tipp: 'Sie brennen auf mehr. Schon ein Lob zündet richtig.',
    zitate: ['Keiner setzt sich hin. Alle wollen sofort wieder raus.', 'Der Kapitän klatscht jeden ab, zweimal.', '„Noch eins, noch eins!“, schallt es durch den Gang.'] },
  schlaefrig: { start: 10, eigen: { art: 'heiss', mal: 1.3 }, tipp: 'Sie schlafen fast. Lautes wirkt besonders stark.',
    zitate: ['Einer gähnt. Ein anderer fragt, gegen wen wir heute spielen.', 'Im Entmüdungsbecken wird gedöst, dabei war noch gar nichts los.', 'Der Zeugwart meldet: Fünf Trikots sind noch völlig trocken.'] },
  wartend: { start: 24, eigen: null, tipp: 'Sie warten auf dich. Alles wirkt ganz normal.',
    zitate: ['Alle schauen dich an. Einer hält schon den Stift für die Tafel bereit.', '„Und jetzt, Trainer?“, fragt der Kapitän.', 'Die Mannschaft sitzt aufrecht da wie vor einer Klassenarbeit.'] }
};
// [Satz oder Tat des Trainers, Reaktion der Kabine]. {name} = ein Spieler aus der Elf. Neue Sätze immer hinten anfügen, der Spielstand merkt sich die Nummer.
export const SAETZE = {
  kuehl: [
    ['„Alle hinsetzen und dreimal tief durchatmen.“', 'Beim zweiten Mal muss {name} husten. Der Rest atmet weiter.'],
    ['„Wir trinken jetzt einen Schluck. Wasser, {name}!“', '{name} stellt die Limo enttäuscht zurück.'],
    ['Du sagst eine Minute lang gar nichts.', 'Es wird so still, dass man den Kühlschrank brummen hört.'],
    ['„Vergesst den Schiedsrichter. Der hat uns auch vergessen.“', 'Ein paar grinsen. Die Fäuste gehen wieder auf.'],
    ['Du verteilst Bananen.', 'Mit vollem Mund kann keiner schimpfen.'],
    ['„Es ist nur ein Fußballspiel.“', 'Alle schauen dich an, als hättest du geflucht. Aber es wird ruhiger.'],
    ['Du erzählst von deinem Urlaub an der Nordsee.', 'Nach zwei Minuten Wattwanderung ist auch der Letzte friedlich.'],
    ['„Augen zu. Stellt euch eine Wiese vor.“', '{name} fragt, ob die Wiese frisch gemäht ist.'],
    ['Du legst {name} die Hand auf die Schulter.', '{name} atmet aus. Die halbe Bank atmet mit.'],
    ['„Wer noch einmal meckert, wäscht die Trikots.“', 'Schlagartig meckert niemand mehr.'],
    ['Du bindest dir in aller Ruhe die Schuhe zu.', 'Alle schauen zu. Bei der zweiten Schleife ist es still.'],
    ['„Eins nach dem anderen. Erst passen, dann schießen.“', 'Alle nicken. Das klingt machbar.'],
    ['Du lässt kalte Handtücher verteilen.', 'Es zischt fast, als sie im Nacken landen.'],
    ['„Wir haben noch 45 Minuten Zeit. Das ist eine Menge.“', '{name} rechnet kurz nach und lehnt sich zurück.'],
    ['Du schaltest das Radio ein. Es läuft Fahrstuhlmusik.', 'Einer schwebt innerlich schon im dritten Stock.'],
    ['„Niemand verlässt den Raum, bevor alle gelächelt haben.“', '{name} lächelt als Letzter. Es sieht ungewohnt aus.'],
    ['Du schälst in aller Ruhe einen Apfel.', 'Alle warten, ob die Schale reißt. Sie reißt nicht.'],
    ['„Ich habe auch schon mal ein Spiel verloren. Es tat kaum weh.“', '{name} nickt langsam. Das beruhigt.'],
    ['Du machst das große Licht aus.', 'Im Halbdunkel flüstern auf einmal alle.'],
    ['„Schuhe aus, Füße hoch, zwei Minuten Pause.“', 'Es riecht streng. Aber es ist friedlich.']
  ],
  warm: [
    ['„Ich würde mit keiner anderen Elf tauschen.“', '{name} wischt sich eine Träne weg. War natürlich Schweiß.'],
    ['„{name}, genau so weiter!“', '{name} wächst um drei Zentimeter.'],
    ['Du klatschst jeden einzeln ab.', 'Beim Torwart brennt dir die Hand.'],
    ['„Eure Eltern sitzen da oben. Winkt mal nachher.“', 'Alle setzen sich gerade hin.'],
    ['Du liest einen Brief von einem kleinen Fan vor.', 'Der Kleine wünscht sich ein Tor. Und einen Hund. Alle wollen helfen.'],
    ['„Das nächste Tor machen wir. Ich spüre es im Knie.“', 'Dein Knie hat in dieser Saison oft recht gehabt.'],
    ['„Denkt an das Training am Dienstag. Da konntet ihr es!“', 'Stimmt. Am Dienstag war es wirklich gut.'],
    ['„Wer heute alles gibt, muss morgen nicht zum Waldlauf.“', 'Plötzlich sitzen alle auf der Stuhlkante.'],
    ['Du zeigst auf das Vereinswappen an der Wand.', 'Es hängt schief. {name} rückt es gerade. Alle klatschen.'],
    ['„Einer für alle. Den Rest kennt ihr.“', '„Alle für einen!“, ruft {name}. Zu früh, aber laut.'],
    ['„Nach dem Spiel gibt es Bratwurst.“', 'Es kommt Bewegung in die Bank.'],
    ['Du malst einen Ball und ein Tor an die Tafel.', '„Da rein?“, fragt {name}. Genau da rein.'],
    ['„Ihr spielt besser, als ihr glaubt.“', 'Man sieht, wie sie anfangen, es zu glauben.'],
    ['„Holt euch gegenseitig ab, wenn einer hängen lässt!“', '{name} stupst seinen Nachbarn an. Der stupst zurück.'],
    ['„Heute feiern wir jeden gewonnenen Zweikampf!“', 'Zwei üben schon einmal den Jubel.'],
    ['Du zeigst ein Foto vom letzten Sieg.', '{name} hatte da noch eine bessere Frisur. Alle lachen.'],
    ['„Ich habe allen erzählt, wie gut ihr seid.“', 'Jetzt müssen sie es nur noch beweisen.'],
    ['Du schreibst „WIR“ groß an die Tafel.', '{name} malt ein Ausrufezeichen dahinter.'],
    ['„Der Platzwart sagt, ihr seid die Besten seit Jahren.“', 'Der Platzwart sagt sonst nie etwas.'],
    ['Du stellst dich zur Mannschaft in den Kreis.', 'Arm in Arm schaukelt der ganze Kreis hin und her.']
  ],
  heiss: [
    ['Du trittst gegen die Taktiktafel.', 'Die Tafel fällt um. {name} steht vor Schreck stramm.'],
    ['„Die da drüben lachen gerade über uns!“', 'Jetzt lacht hier keiner mehr.'],
    ['Du stimmst das Vereinslied an. Laut und falsch.', 'Bei der zweiten Strophe singen alle. Noch falscher.'],
    ['„Wollt ihr gewinnen? Ich höre nichts!“', '„JAAA!“ Im Flur fällt ein Besen um.'],
    ['Du drehst die Musik bis zum Anschlag auf.', 'Der Boden wackelt. {name} tanzt mit dem Medizinball.'],
    ['Du wirfst deine Mütze auf den Boden und springst darauf.', 'Die Mütze ist hin. Die Mannschaft ist wach.'],
    ['„Meine Oma läuft mehr als ihr, und die hat Rollschuhe an!“', 'Keiner will gegen deine Oma verlieren.'],
    ['Du haust mit der Faust auf den Massagetisch.', 'Der Tisch klappt zusammen. {name} lag noch drauf.'],
    ['„Raus mit euch und zeigt ihnen, wem dieser Platz gehört!“', 'Der Kapitän trommelt auf die Spinde. Alle trommeln mit.'],
    ['Du brüllst einfach los. Ohne Worte.', 'Nach kurzem Zögern brüllt die ganze Kabine zurück.'],
    ['„Wer nicht dreckig vom Platz kommt, geht zu Fuß heim!“', '{name} reibt sich schon einmal Rasen aufs Knie.'],
    ['Du lässt alle auf die Bänke steigen und hüpfen.', 'Die Bank kracht. Egal, weiter!'],
    ['Du pustest mit aller Kraft in die Trillerpfeife.', 'Allen klingeln die Ohren. Jetzt hören sie aber zu.'],
    ['„Heute schreiben wir Geschichte!“', '{name} fragt, ob das benotet wird. Der Rest tobt.'],
    ['Du reißt die Kabinentür auf. „Hört ihr die Fans?“', 'Man hört sie. Alle springen auf.'],
    ['„Ich will Gras fliegen sehen!“', 'Der Platzwart im Flur wird blass.'],
    ['Du zählst laut von zehn herunter.', 'Bei drei hält es keinen mehr auf der Bank.'],
    ['Du trommelst mit zwei Trinkflaschen auf den Spind.', '{name} trommelt mit. Der Spind gibt nach.'],
    ['„Wer als Letzter draußen ist, trägt nachher die Taschen!“', 'Im Türrahmen stecken drei Mann gleichzeitig fest.'],
    ['Du hältst die Eckfahne hoch wie ein Schwert.', '„Attacke!“, schreit {name}. Alle schreien mit.']
  ]
};
