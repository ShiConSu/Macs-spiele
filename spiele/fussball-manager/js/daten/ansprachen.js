// Ansprache in der Kabine: Das Stimmungsbarometer (0 = schläfrig, 100 = außer Rand und Band) soll in den grünen Bereich.
// Bis zu drei Sätze, je Runde liegen drei aus: einer kühlt, einer wärmt, einer heizt ein. Wie stark, ist jedes Mal etwas anders. Regeln in js/kern/halbzeit.js.
export const REDE = {
  saetze: 3, gemerkt: 24, streuung: 5,                     // gemerkt = so viele Sätze lang kommt kein Satz wieder
  arten: {
    kuehl: { name: 'kühlt', von: -30, bis: -8 },
    warm: { name: 'wärmt', von: 6, bis: 24 },
    heiss: { name: 'heizt ein', von: 22, bis: 50 }
  },
  stufen: [
    { bis: 35, name: 'schläfrig', moral: 0.97 },
    { bis: 62, name: 'wach', moral: 1.02 },
    { bis: 74, name: 'Feuer und Flamme', moral: 1.06, ziel: true },
    { bis: 88, name: 'überdreht', moral: 1.01 },
    { bis: 100, name: 'außer Rand und Band', moral: 0.95 }
  ]
};
// Laune nach der ersten Hälfte: start = Stand des Barometers, eigen = worauf diese Mannschaft besonders reagiert
export const LAUNEN = {
  hitzig: { start: 91, eigen: { art: 'heiss', mal: 1.4 }, tipp: 'Sie kochen schon. Jedes laute Wort ist Öl im Feuer.',
    zitate: ['Zwei Spieler diskutieren durch die geschlossene Tür weiter mit dem Schiedsrichter.', 'Einer tritt gegen den Mülleimer. Der Mülleimer gewinnt.', 'Alle reden gleichzeitig, am lautesten über den Schiedsrichter.'] },
  geknickt: { start: 20, eigen: { art: 'heiss', mal: 0.5 }, tipp: 'Sie sind niedergeschlagen. Geschrei wirkt nur halb.',
    zitate: ['Niemand sagt etwas. Der Kapitän zählt die Fliesen.', 'Alle starren auf ihre Schuhe. Selbst der Tee sieht traurig aus.', 'Einer fragt leise, ob man auch zur Halbzeit gehen darf.'] },
  gluecklos: { start: 36, eigen: { art: 'warm', mal: 1.4 }, tipp: 'Nur das Glück fehlte. Zuspruch wirkt besonders gut.',
    zitate: ['„Der Ball will einfach nicht rein!“, ruft der Sturm im Chor.', 'Einer hängt ein Hufeisen über die Tür. Es fällt herunter.', '„Noch so eine Chance, dann klappt es“, murmelt einer immer wieder.'] },
  bequem: { start: 26, eigen: { art: 'warm', mal: 0.5 }, tipp: 'Sie sind zu zufrieden. Nette Worte wirken nur halb.',
    zitate: ['Einer verteilt schon Kuchen. Zwei planen laut die Siegesfeier.', 'Die Abwehr macht Selfies mit der Anzeigetafel.', '„Läuft doch!“, sagt einer und zieht die Schuhe aus.'] },
  hungrig: { start: 46, eigen: { art: 'warm', mal: 1.4 }, tipp: 'Sie brennen auf mehr. Schon ein Lob zündet richtig.',
    zitate: ['Keiner setzt sich hin. Alle wollen sofort wieder raus.', 'Der Kapitän klatscht jeden ab, zweimal.', '„Noch eins, noch eins!“, schallt es durch den Gang.'] },
  schlaefrig: { start: 10, eigen: { art: 'heiss', mal: 1.3 }, tipp: 'Sie schlafen fast. Lautes wirkt besonders stark.',
    zitate: ['Einer gähnt. Ein anderer fragt, gegen wen wir heute spielen.', 'Im Entmüdungsbecken wird gedöst, dabei war noch gar nichts los.', 'Der Zeugwart meldet: Fünf Trikots sind noch völlig trocken.'] },
  wartend: { start: 30, eigen: null, tipp: 'Sie warten auf dich. Alles wirkt ganz normal.',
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
    ['„Wir haben noch 45 Minuten Zeit. Das ist eine Menge.“', '{name} rechnet kurz nach und lehnt sich zurück.']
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
    ['„Holt euch gegenseitig ab, wenn einer hängen lässt!“', '{name} stupst seinen Nachbarn an. Der stupst zurück.']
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
    ['„Heute schreiben wir Geschichte!“', '{name} fragt, ob das benotet wird. Der Rest tobt.']
  ]
};
