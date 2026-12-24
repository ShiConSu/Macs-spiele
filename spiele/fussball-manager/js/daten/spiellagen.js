// Der Bericht des Co-Trainers zur Halbzeit. Ein Thema beschreibt, was der Gegner macht (gegner), und bietet vier Maßnahmen zur Wahl.
// Welche davon stimmt, entscheidet erst der Fall (wir): Dieselbe Beobachtung zum Gegner verlangt je nach eigener Lage etwas anderes.
// best = beste Maßnahme (grund erklärt sie), ok = vertretbare zweite Wahl (darf fehlen), nein = Begründung zu jeder der drei anderen, auch zur vertretbaren.
// Regeln beim Ergänzen: Der Bericht nennt nur Beobachtungen, nie die Lösung. Unter nein darf nichts stehen, das hier genauso gut wäre wie best.
// wenn(e) hält Text und Spiel zusammen (e aus lageZahlen in kern/halbzeit.js: Spielstand, Schüsse, Ballbesitz, Frische, sys = ihre Formation,
// tempo = unser Schnellster gegen ihren langsamsten Verteidiger, luft = unser Kopfballstürmer gegen ihre Abwehr, ihrTempo = ihr schnellster Stürmer gegen unsere Abwehr).
// gewicht = so oft liegt das Thema im Topf (ohne Angabe 1). wie sagt, ob der Gegner dafür offensiv oder defensiv stehen muss. teil: a = wirkt auf den Angriff, d = auf die Abwehr.
// {schnell}, {kopf}, {schuss}, {technik}, {pass}, {sechser}, {aufbau} = der jeweils passende eigene Spieler, {lahm} = ihr langsamster Verteidiger,
// {star} = ihr bester Mittelfeldspieler, {spitze}, {flink}, {turm} = ihr bester, schnellster und wuchtigster Stürmer, {gtw} = ihr Torwart
const a = text => ({ text, teil: 'angriff' }), d = text => ({ text, teil: 'abwehr' });

export const THEMEN = [
  // ---------- Angreifen ----------
  { id: 'kette', wie: 'offensiv', gegner: 'Ihre Abwehrkette schiebt fast bis zur Mittellinie vor.',
    optionen: { tief: a('Sofort steil hinter die Kette, {schnell} startet früh'), klatsch: a('Ball vorne prallen lassen, der dritte Mann spielt steil'), gegen: a('Stürmer kommt kurz, das Mittelfeld startet in seinen Rücken'), breit: a('Breit aufbauen und viele hohe Flanken schlagen') },
    faelle: [
      { id: 1, wenn: e => e.tempo >= 3, best: 'tief', ok: 'gegen', wir: '{pass} hat im Mittelfeld Zeit und kann den Kopf heben. {schnell} ist schneller als {lahm}, wartet aber immer auf den Ball in den Fuß.',
        grund: 'Hohe Kette, kein Druck auf den Passgeber, Tempovorteil: Da muss der Ball sofort in die Tiefe.',
        nein: { klatsch: 'Der Umweg gibt ihrer Kette Zeit zum Zurücklaufen. {pass} kann doch selbst steil spielen.', gegen: 'Das öffnet auch Raum, ist aber langsamer als der direkte Ball auf {schnell}.', breit: 'Bis zur Flanke sind sie alle zurück, und der Platz im Rücken ist weg.' } },
      { id: 2, best: 'klatsch', ok: 'gegen', wir: '{pass} hat sofort einen Mann im Rücken und kann sich nicht drehen. Seine Steilpässe landen im Aus. Neben ihm steht oft einer frei, der nach vorn schaut.',
        grund: 'Unter Druck kommt kein sauberer Steilpass. Ein Prallball findet den Mitspieler, der schon mit Blick nach vorn steht.',
        nein: { tief: 'Genau diese Pässe landen ja im Aus. {pass} steht unter Druck und sieht das Feld nicht.', gegen: 'Der Laufweg ist gut. Der Passgeber bleibt aber unter Druck.', breit: 'Damit lässt du den Raum hinter der Kette ungenutzt.' } },
      { id: 3, best: 'gegen', ok: 'klatsch', wir: '{lahm} klebt an {kopf} und geht sogar bis in den Mittelkreis mit. Hinter ihm rückt keiner nach. Von uns startet da aber keiner hinein.',
        grund: 'Wenn ihr Verteidiger mitgeht, reißt hinter ihm ein Loch. Dorthin muss ein anderer starten.',
        nein: { tief: '{lahm} steht direkt am Mann. Der Raum entsteht erst, wenn du ihn herausziehst.', klatsch: 'Hilft beim Aufbau. Ohne Lauf in das Loch hinter {lahm} fehlt aber der Abnehmer.', breit: 'Flanken nutzen das Loch in der Mitte ihrer Kette nicht.' } }
    ] },
  { id: 'block', wie: 'defensiv', wenn: e => e.besitz >= 47, gegner: 'Sie verteidigen mit zwei engen Ketten am eigenen Strafraum. Nach jedem Ballgewinn schicken sie sofort {flink}.',
    optionen: { verlagern: a('Das Spiel schnell auf die ballferne Seite verlagern'), rueck: a('Bis zur Grundlinie gehen und flach in den Rückraum legen'), rest: d('Drei Mann sichern ab, nach Ballverlust sofort nachsetzen'), steil: a('Früher steil in die Spitze spielen') },
    faelle: [
      { id: 1, best: 'verlagern', ok: 'rest', wir: 'Wir greifen fast nur über eine Seite an, und dort stehen sie dann zu fünft. Auf der anderen Seite hebt unser Mann den Arm.',
        grund: 'Ein enger Block schiebt zum Ball. Wer schnell verlagert, greift an, bevor er drüben ankommt.',
        nein: { rueck: 'Gegen fünf Mann auf engem Raum kommst du nicht zur Grundlinie.', rest: 'Gegen Konter vernünftig, vorne ändert es aber nichts.', steil: 'Hinter einer Kette am eigenen Strafraum ist kein Platz für Steilpässe.' } },
      { id: 2, wenn: e => e.luft <= 2, best: 'rueck', ok: 'verlagern', wir: 'Außen brechen wir oft durch, aber unsere Flanken köpfen sie weg. Ihre Verteidiger laufen dabei alle bis auf die Torlinie mit.',
        grund: 'Sinkt die ganze Abwehr zur Torlinie, ist der Raum am Elfmeterpunkt frei.',
        nein: { verlagern: 'Schadet nicht. Durchgebrochen seid ihr aber schon, es fehlt nur der richtige letzte Ball.', rest: 'Hinten drückt es gerade nicht. Der letzte Pass ist das Problem.', steil: 'Hinter einer Kette am eigenen Strafraum ist kein Platz für Steilpässe.' } },
      { id: 3, wenn: e => e.gegner >= 1, best: 'rest', ok: 'verlagern', wir: 'Wir drücken mit acht Mann. Zweimal lief {flink} schon allein auf {aufbau} zu, weil nach dem Ballverlust alle stehen blieben.',
        grund: 'Wer einen tiefen Block belagert, braucht eine gute Absicherung. Sonst entscheidet ihr Konter das Spiel.',
        nein: { verlagern: 'Gut gegen den Block. Ihre Konter laufen aber weiter ins Leere hinter uns.', rueck: 'Das bringt noch mehr Leute nach vorn und lässt {aufbau} wieder allein.', steil: 'Schnelle Ballverluste sind genau das, worauf {flink} wartet.' } }
    ] },
  { id: 'fuenfer', gewicht: 3, wenn: e => e.sys === '5-3-2', gegner: 'Sie spielen ein 5-3-2: hinten fünf Mann, davor nur drei für die ganze Breite.',
    optionen: { verlagern: a('Mit wenigen Pässen von Seite zu Seite verlagern'), doppel: a('Außen einen zweiten Mann nachschicken, zwei gegen einen'), fern: a('Den Rückraum besetzen, {schuss} zieht von dort ab'), flanken: a('Früh und hoch in den Strafraum flanken') },
    faelle: [
      { id: 1, best: 'verlagern', ok: 'doppel', wir: 'Ihre drei im Mittelfeld schieben komplett zum Ball. Wir brauchen fünf Querpässe bis zur anderen Seite, dann sind sie auch schon da.',
        grund: 'Drei Mann können die Breite nicht abdecken, wenn der Ball schneller läuft als sie.',
        nein: { doppel: 'Auch richtig gedacht. Auf der Ballseite sind sie aber gerade zu viele.', fern: 'Ihre drei stehen auf der Ballseite noch davor. Erst muss der Ball schnell hinüber.', flanken: 'In der Mitte warten drei Innenverteidiger auf jede hohe Flanke.' } },
      { id: 2, best: 'doppel', ok: 'verlagern', wir: 'Ihr äußerer Verteidiger bekommt keine Hilfe aus dem Mittelfeld. Unser Außenspieler rennt sich trotzdem fest, weil hinter ihm keiner mitkommt.',
        grund: 'Im 5-3-2 ist der Außenmann oft allein. Zwei gegen einen kann er nicht verteidigen.',
        nein: { verlagern: 'Bringt den Ball nach außen. Dort steht unser Mann aber wieder allein.', fern: 'Der freie Raum liegt gerade außen, nicht vor dem Strafraum.', flanken: 'Früh geflankt heißt: Drei Innenverteidiger köpfen in Ruhe heraus.' } },
      { id: 3, best: 'fern', ok: 'verlagern', wir: 'Ihre drei im Mittelfeld fallen bis zur eigenen Kette zurück. {schuss} bekam den Ball zweimal frei an der Strafraumgrenze und hat ihn quer gelegt.',
        grund: 'Acht Mann im Strafraum heißt: davor steht keiner. Der Schuss zwingt sie heraus.',
        nein: { verlagern: 'Hält sie in Bewegung. Der freie Schütze ist aber schon da.', doppel: 'Außen durch und dann in acht Mann hinein? Frei ist der Platz davor.', flanken: 'Acht Mann im Strafraum, da kommt keine Flanke an.' } }
    ] },
  { id: 'laeufer', gewicht: 3, wenn: e => e.sys === '3-5-2', gegner: 'Sie spielen im 3-5-2, und ihre beiden Außenläufer stehen sehr hoch.',
    optionen: { ruecken: a('Nach Ballgewinn sofort in den Raum hinter die Außenläufer'), binden: a('Ihre drei Verteidiger mit drei Angreifern zustellen'), hoch: d('Unsere Außen breit und hoch stellen, sie müssen mit zurück'), mitte: a('Mit kurzen Pässen durch die Mitte kombinieren') },
    faelle: [
      { id: 1, best: 'ruecken', ok: 'hoch', wir: 'Wir erobern im Mittelfeld viele Bälle, spielen dann aber erst einmal zurück. {schnell} steht außen schon bereit.',
        grund: 'Neben einer Dreierkette ist außen Platz, solange die Läufer vorne sind. Das gilt nur in den ersten Sekunden.',
        nein: { binden: 'Stört ihren Aufbau. Unser Problem ist aber das Spiel nach dem Ballgewinn.', hoch: 'Drängt sie zurück. Den freien Raum dahinter schließt du damit aber selbst.', mitte: 'In der Mitte haben sie mit fünf Mann immer Überzahl.' } },
      { id: 2, wenn: e => e.gegner >= 1, best: 'hoch', ok: 'ruecken', wir: 'Unsere Außenspieler laufen ihnen bis zum eigenen Strafraum hinterher. Wir stehen hinten zu siebt und bekommen den Ball kaum noch.',
        grund: 'Stehen unsere Außen hoch, müssen ihre Läufer sich entscheiden: angreifen oder verteidigen.',
        nein: { ruecken: 'Der Raum ist da. Im Moment gewinnen wir hinten aber kaum Bälle, die man dorthin spielen könnte.', binden: 'Dann fehlen hinten noch mehr Leute gegen ihre Läufer.', mitte: 'Dafür brauchst du erst einmal den Ball, und in der Mitte sind sie zu fünft.' } },
      { id: 3, wenn: e => e.fit >= 55, best: 'binden', ok: 'hoch', wir: 'Außen haben wir es im Griff. Aber {kopf} läuft vorne fast allein drei Verteidiger an. Zwei sind immer frei und eröffnen in aller Ruhe.',
        grund: 'Drei gegen drei: Jeder ihrer Verteidiger hat Druck, und der saubere Aufbau ist vorbei.',
        nein: { ruecken: 'Dafür müssten wir Bälle gewinnen. Ihre freien Verteidiger spielen aber ungestört.', hoch: 'Hilft ein wenig. Ihre Innenverteidiger haben aber weiter alle Zeit.', mitte: 'Unser Problem ist ihr ruhiger Aufbau, nicht unser Passspiel.' } }
    ] },
  { id: 'zentrum', gewicht: 3, wenn: e => e.sys === '4-4-2' && e.wirsys !== '4-4-2', gegner: 'Sie spielen ein klassisches 4-4-2. In der Mitte stehen nur {star} und ein zweiter Mann, wir sind dort zu dritt.',
    optionen: { dreieck: a('Im Zentrum kurz passen und den freien Dritten suchen'), oeffnen: a('In die Mitte locken und dann schnell nach außen öffnen'), linien: a('{technik} zwischen Abwehr und Mittelfeld anspielen'), lang: a('Das Mittelfeld mit langen Bällen überspielen') },
    faelle: [
      { id: 1, best: 'dreieck', ok: 'linien', wir: 'Ihre Außen bleiben brav an der Linie. Trotzdem spielen wir ständig außen herum, wo jeder seinen Gegenspieler hat.',
        grund: 'Drei gegen zwei in der Mitte ist unser Vorteil. Einer von uns ist dort immer frei.',
        nein: { oeffnen: 'Außen hat jeder seinen Gegenspieler. Frei sind wir in der Mitte.', linien: 'Guter Raum, aber vor ihm steht noch das Mittelfeld. Erst die Überzahl ausspielen.', lang: 'Damit schießt du über unsere eigene Überzahl hinweg.' } },
      { id: 2, best: 'oeffnen', wir: 'Inzwischen rücken ihre Außen weit nach innen, um zu helfen. {pass} spielt sich in der Mitte fest, und unsere Außenleute stehen blank.',
        grund: 'Ihre Hilfe in der Mitte fehlt außen. Wer sie anlockt und dann öffnet, hat dort freie Bahn.',
        nein: { dreieck: 'Die Überzahl ist weg, seit ihre Außen einrücken.', linien: 'Zwischen ihren Reihen ist es jetzt eng, weil vier Mann in der Mitte stehen.', lang: 'Lange Bälle bekommt ihre Viererkette. Die freien Leute stehen außen.' } },
      { id: 3, wenn: e => !e.d || e.d < 0, best: 'linien', ok: 'dreieck', wir: '{star} und sein Nebenmann stürmen gemeinsam auf jeden Ballführenden los. Ihre Abwehr bleibt dabei hinten stehen.',
        grund: 'Rücken beide Sechser heraus, entsteht hinter ihnen ein Loch. Dort kann sich {technik} drehen.',
        nein: { dreieck: 'Geht auch. Bleibt der Ball aber vor ihnen, laufen sie euch wieder an.', oeffnen: 'Außen herum bleibt das große Loch in der Mitte ungenutzt.', lang: 'Der lange Ball fliegt über das Loch hinweg direkt zu ihrer Abwehr.' } }
    ] },
  { id: 'sturm', gewicht: 3, wenn: e => e.sys === '4-3-3' && e.wirsys !== '3-5-2', gegner: 'Sie spielen im 4-3-3, und ihre drei Stürmer arbeiten kaum nach hinten mit.',
    optionen: { nach: a('Beide Außenverteidiger schalten sich mit vorne ein'), einer: d('Immer nur ein Außenverteidiger geht vor, der andere bleibt'), neben: a('{technik} besetzt den Raum neben ihrem Sechser'), jagen: d('Unsere Stürmer decken ihre Verteidiger bis hinten mit ab') },
    faelle: [
      { id: 1, wenn: e => e.gegner <= 4 && e.d <= 0, best: 'nach', ok: 'einer', wir: '{sechser} lässt sich schon zwischen unsere Innenverteidiger fallen, hinten ist alles sicher. Vorne sind wir auf beiden Seiten einer gegen einen.',
        grund: 'Ihre Stürmer gehen nicht mit, und hinten steht ein dritter Mann. Also volle Überzahl außen.',
        nein: { einer: 'Sicher, aber halbherzig. {sechser} sichert ja schon ab.', neben: 'In der Mitte stehen ihre drei. Frei sind die Außenbahnen.', jagen: 'Ihre Verteidiger tun uns nichts. Das kostet nur Kraft.' } },
      { id: 2, wenn: e => e.gegner >= 2, best: 'einer', wir: 'Unsere Außenverteidiger stürmen beide mit. Verlieren wir den Ball, laufen ihre drei Stürmer auf zwei von uns zu.',
        grund: 'Bleibt einer hinten, stehen drei gegen drei. Ihre faulen Stürmer sind dann keine Gefahr mehr.',
        nein: { nach: 'Genau so entsteht ihr Konter mit drei gegen zwei.', neben: 'Bringt vorne etwas, hinten läuft aber weiter der Konter.', jagen: 'Die Gefahr kommt von ihren Stürmern, nicht von ihren Verteidigern.' } },
      { id: 3, best: 'neben', ok: 'einer', wir: 'Auch im Mittelfeld wollen alle nach vorn. Vor ihrer Abwehr bleibt nur ein Mann übrig, und links und rechts von ihm läuft bei uns keiner hin.',
        grund: 'Ein einzelner Sechser kann nicht beide Seiten decken. Daneben hat {technik} freie Bahn aufs Tor.',
        nein: { nach: 'Dann stehen hinten zwei gegen ihre drei Stürmer. Der freie Raum liegt sowieso in der Mitte.', einer: 'Solide abgesichert, aber den Raum neben ihrem Sechser nutzt noch keiner.', jagen: 'Damit ziehst du unsere Stürmer weg von dort, wo Platz ist.' } }
    ] },
  { id: 'mann', gegner: 'Sie decken Mann gegen Mann über das ganze Feld. Jeder folgt seinem Gegenspieler.',
    optionen: { dribbling: a('{technik} soll konsequent ins Eins gegen eins gehen'), rochade: a('Vorne ständig die Positionen tauschen und Lücken ziehen'), marsch: a('{aufbau} marschiert mit dem Ball ins Mittelfeld'), fuss: a('Positionen halten und den Ball sicher in den Fuß spielen') },
    faelle: [
      { id: 1, best: 'dribbling', ok: 'rochade', wir: '{technik} hat seinen Bewacher schon zweimal stehen lassen. Danach kam niemand mehr zum Aushelfen.',
        grund: 'Bei reiner Manndeckung sichert keiner ab. Ein gewonnenes Eins gegen eins reißt alles auf.',
        nein: { rochade: 'Verwirrt sie auch. Der kürzeste Weg ist aber {technik}, der seinen Mann im Griff hat.', marsch: 'Kann klappen, dauert aber. Vorne ist das Duell schon gewonnen.', fuss: 'Wer sich nicht bewegt, ist bei Manndeckung immer gedeckt.' } },
      { id: 2, best: 'rochade', ok: 'marsch', wir: 'Im direkten Zweikampf ziehen wir meistens den Kürzeren. Auffällig ist nur: {lahm} folgt seinem Stürmer sogar bis an die Seitenlinie.',
        grund: 'Zieh ihre Verteidiger aus der Mitte. In das Loch startet dann ein anderer.',
        nein: { dribbling: 'Die direkten Zweikämpfe verlieren wir ja gerade.', marsch: 'Bringt sie ins Grübeln. Mehr Platz schafft es, {lahm} aus der Mitte zu ziehen.', fuss: 'Stehst du still, steht dein Bewacher daneben und gewinnt den Zweikampf.' } },
      { id: 3, best: 'marsch', ok: 'rochade', wir: 'Alle sind zugestellt, nur {aufbau} hat nie einen Gegner. Er spielt den Ball trotzdem immer sofort wieder ab.',
        grund: 'Der freie Mann muss andribbeln. Greift ihn einer an, wird dessen Gegenspieler frei.',
        nein: { dribbling: 'Unsere freie Überzahl steht hinten bei {aufbau}, nicht vorne.', rochade: 'Hilft, aber ihr freier Zugriff bleibt. Zwing sie erst, {aufbau} anzugreifen.', fuss: 'So bleiben alle gedeckt, und {aufbau} hat nichts von seiner Freiheit.' } }
    ] },
  { id: 'ecken', wenn: e => e.schuesse <= 6, gegner: 'Aus dem Spiel heraus lassen sie wenig zu. Unsere beste Chance sind die Ecken.',
    optionen: { kurz: a('Ecken kurz ausführen und dann erst flanken'), vorn: a('Auf den kurzen Pfosten schlagen und verlängern'), lang: a('Weit auf den langen Pfosten, dort läuft {kopf} ein'), rueck: a('Flach in den Rückraum auf {schuss}') },
    faelle: [
      { id: 1, best: 'rueck', ok: 'kurz', wir: 'Alle elf stehen dann in ihrem Fünfmeterraum. Hohe Bälle fischt {gtw} herunter. An der Strafraumgrenze steht niemand.',
        grund: 'Stehen alle am Tor, ist der Schütze an der Strafraumgrenze frei.',
        nein: { kurz: 'Zieht sie etwas auseinander. Der freie Mann steht aber schon an der Strafraumgrenze.', vorn: 'Mitten hinein in elf Mann, da kommt der Ball nicht durch.', lang: 'Hohe Bälle holt {gtw} heute alle.' } },
      { id: 2, best: 'kurz', wir: 'In der Mitte sind sie stark besetzt, auch hinten am langen Pfosten und vor dem Strafraum. Nur zu unserem Eckenschützen kommt nie einer heraus.',
        grund: 'Außen sind wir zwei gegen null. Sie müssen heraus, und ihre Ordnung in der Mitte zerfällt.',
        nein: { vorn: 'Die Mitte ist stark besetzt. Hol sie erst heraus.', lang: 'Auch am langen Pfosten stehen sie gut.', rueck: 'Vor dem Strafraum haben sie auch jemanden.' } },
      { id: 3, wenn: e => e.luft >= 1, best: 'lang', ok: 'kurz', wir: 'Sie drängen sich alle in der vorderen Hälfte des Strafraums, und {gtw} bleibt auf der Linie. {kopf} ist kopfballstark, läuft aber immer mit in die Menge.',
        grund: 'Hinten ist frei, der Torwart kommt nicht heraus, und {kopf} gewinnt das Kopfballduell.',
        nein: { kurz: 'Geht, verschenkt aber den freien Raum am langen Pfosten.', vorn: 'Genau dort drängen sie sich.', rueck: 'Flach durch die vordere Menge kommt der Ball nicht an.' } },
      { id: 4, best: 'vorn', wir: 'Am kurzen Pfosten steht nur ein kleiner Mann. Die Großen warten alle in der Mitte und hinten, {gtw} auch. Vor dem Strafraum lauern zwei auf den Konter.',
        grund: 'Vorne kurz berührt, ist der Ball an den Großen und am Torwart vorbei, bevor sie reagieren.',
        nein: { kurz: 'Zwei warten schon auf den Konter. Ein Fehlpass außen, und sie sind weg.', lang: 'Dort warten ihre Großen und der Torwart.', rueck: 'Im Rückraum lauern zwei auf genau diesen Ball.' } }
    ] },
  { id: 'rueckstand', wenn: e => e.d < 0, gegner: 'Sie führen und ziehen sich jetzt weit zurück. Mehr als Kontern wollen sie nicht.',
    optionen: { flanken: a('Zweiter Mann in den Strafraum, dann Flanken von außen'), halb: a('Flach auf {technik} zwischen ihre Reihen spielen'), nach: a('Alle rücken nach und erobern den Ball sofort zurück'), risiko: a('Ab sofort mit allen Mann stürmen') },
    faelle: [
      { id: 1, wenn: e => e.luft >= 1, best: 'flanken', ok: 'nach', wir: 'In der Mitte ist alles dicht, aber Flanken dürfen wir schlagen, sooft wir wollen. {kopf} gewinnt seine Kopfbälle, nur ist er drinnen immer allein.',
        grund: 'Außen lassen sie uns, in der Luft sind wir besser. Es fehlt nur ein zweiter Abnehmer.',
        nein: { halb: 'In der Mitte ist alles dicht.', nach: 'Gut für den Druck. Vorne fehlt dann aber weiter der zweite Mann.', risiko: 'Noch 45 Minuten. Wer jetzt alles öffnet, kassiert den Konter zum Ende.' } },
      { id: 2, wenn: e => e.luft <= 1, best: 'halb', ok: 'nach', wir: 'Unsere hohen Bälle köpfen sie alle heraus. Zwischen ihrem Mittelfeld und ihrer Abwehr ist aber Luft, dort winkt {technik} schon länger.',
        grund: 'In der Luft verlieren wir, zwischen den Reihen ist Platz. Also flach dorthin.',
        nein: { flanken: 'Noch ein Mann im Strafraum ändert nichts, wenn sie jeden hohen Ball gewinnen.', nach: 'Hält den Druck hoch. Der Weg zum Tor führt aber über {technik}.', risiko: 'Noch 45 Minuten. Wer jetzt alles öffnet, kassiert den Konter zum Ende.' } },
      { id: 3, wenn: e => e.fit >= 55, best: 'nach', wir: 'Unsere Angriffe sind ordentlich, doch jeder geklärte Ball landet bei {star}. Dann traben wir vierzig Meter zurück und fangen von vorn an.',
        grund: 'Wer nachrückt, holt den zweiten Ball. So kommen sie nicht mehr zum Durchatmen.',
        nein: { flanken: 'Noch mehr Leute im Strafraum, und bei {star} steht wieder keiner.', halb: 'Die Angriffe sind schon gut. Uns fehlt der Ball danach.', risiko: 'Alle stürmen, und {star} hat noch mehr Platz für den Konter.' } }
    ] },
  { id: 'muede', gegner: 'Sie sind viel gelaufen, und die Wege zurück werden immer langsamer.', wenn: e => e.gfit <= e.fit + 6,
    optionen: { druck: a('Selbst früh draufgehen und sie hinten zu Fehlern zwingen'), laufen: a('Breit stehen und den Ball laufen lassen, bis Lücken kommen'), ruhe: d('Tempo rausnehmen und den Ball in den eigenen Reihen halten'), hin: a('Schnelles Hin und Her mit langen Bällen') },
    faelle: [
      { id: 1, wenn: e => e.d <= 0 && e.fit >= 65, best: 'druck', ok: 'laufen', wir: 'Unsere Jungs wirken frisch. {lahm} spielt hinten schon Pässe ins Aus, obwohl ihn keiner angreift. Wir warten trotzdem an der Mittellinie.',
        grund: 'Müde Beine machen Fehler, vor allem unter Druck. Wir haben die Kraft dafür.',
        nein: { laufen: 'Macht sie noch müder. Ihre Fehler am eigenen Tor nutzt du so aber nicht.', ruhe: 'Damit schenkst du ihnen die Pause, die sie brauchen.', hin: 'Bei langen Bällen darf ihre Abwehr einfach stehen bleiben und köpfen.' } },
      { id: 2, wenn: e => e.d <= 0 && e.fit <= 88, best: 'laufen', wir: 'Bei uns werden die Beine auch schwer, und ein Tor brauchen wir trotzdem. Unsere Pässe sitzen aber noch.',
        grund: 'Der Ball läuft, nicht wir. Sie müssen hinterher, und dabei gehen Lücken auf.',
        nein: { druck: 'Dafür fehlt uns selbst die Kraft. Nach zehn Minuten stehen wir offen.', ruhe: 'Schont uns, bringt aber kein Tor.', hin: 'Das macht uns genauso kaputt wie sie.' } },
      { id: 3, wenn: e => e.d > 0 && e.fit <= 92, best: 'ruhe', ok: 'laufen', wir: 'Wir führen, aber auch unsere Beine werden schwer. Gefährlich wurde es nur, wenn wir den Ball gleich wieder verloren haben.',
        grund: 'Mit Führung und schweren Beinen ist eigener Ballbesitz die beste Abwehr.',
        nein: { druck: 'Mit schweren Beinen vorne draufgehen reißt hinten alles auf.', laufen: 'Richtige Richtung. Auf Lücken musst du mit Führung aber gar nicht spielen.', hin: 'Ein offenes Spiel gibt ihnen genau die Ballverluste, die sie brauchen.' } }
    ] },
  // ---------- Aufbau unter Druck und Pressing ----------
  { id: 'aufbau', wie: 'offensiv', wenn: e => e.besitz <= 56 && e.wirsys !== '3-5-2', gegner: 'Sie laufen uns schon am eigenen Strafraum an, und wir verlieren dort zu viele Bälle.',
    optionen: { kippen: a('{sechser} lässt sich zwischen die Innenverteidiger fallen'), lang: a('Lang auf {kopf}, das Mittelfeld holt den zweiten Ball'), aussen: a('Über den Torwart den freien Außenverteidiger suchen'), dribbeln: a('Unsere Verteidiger sollen sich herausdribbeln') },
    faelle: [
      { id: 1, wenn: e => ['4-4-2', '3-5-2', '5-3-2'].includes(e.sys) && ['4-4-2', '4-3-3', '4-2-3-1'].includes(e.wirsys), best: 'kippen', ok: 'aussen', wir: 'Ihre beiden Stürmer nehmen sich je einen Innenverteidiger. Unsere Außen sind auch zugestellt. Nur {sechser} steht davor herum und bekommt den Ball nicht.',
        grund: 'Drei gegen zwei: Einer hinten ist immer frei und kann in Ruhe eröffnen.',
        nein: { lang: 'Nur nötig, wenn hinten gar nichts geht. Zu dritt können wir es spielerisch lösen.', aussen: 'Entlastet kurz. Die Außen sind aber zugestellt, dann ist der Ball wieder weg.', dribbeln: 'Verliert der letzte Mann den Ball, laufen sie allein aufs Tor.' } },
      { id: 2, wenn: e => e.luft >= 1, best: 'lang', wir: 'Sie gehen volles Risiko: Jeder hat hinten seinen Mann, auch {sechser} und die Außen, und sogar unser Torwart wird angelaufen. {kopf} steht vorne gegen einen einzigen Verteidiger.',
        grund: 'Wer hinten alles zustellt, ist vorne dünn besetzt. Ein Ball überspielt sechs Mann.',
        nein: { kippen: 'Sein Bewacher kommt einfach mit. Dann ist es hinten noch enger.', aussen: 'Der Torwart wird angelaufen und die Außen sind zugestellt.', dribbeln: 'Verliert der letzte Mann den Ball, laufen sie allein aufs Tor.' } },
      { id: 3, best: 'aussen', ok: 'lang', wir: 'Sie laufen im Bogen an und machen die Mitte zu, auch {sechser} ist zugestellt. Unseren Torwart lassen sie in Ruhe, und unsere Außen stehen weit weg ganz allein.',
        grund: 'Der Torwart ist der freie Mann. Mit ihm kommt der Ball an ihrer ersten Reihe vorbei nach außen.',
        nein: { kippen: 'Er bleibt zugestellt und macht die Mitte noch voller.', lang: 'Kann man machen. Damit gibst du aber eine sichere Lösung für einen Zweikampf her.', dribbeln: 'Verliert der letzte Mann den Ball, laufen sie allein aufs Tor.' } }
    ] },
  { id: 'eroeffnung', wenn: e => e.fit >= 55, gegner: 'Sie bauen jeden Angriff flach von hinten auf.',
    optionen: { vorne: a('Ganz vorne anlaufen und den Rückpass zustellen'), falle: a('Mitte zustellen, nach außen lenken und dort zupacken'), mitte: d('Im Mittelfeld eng warten und dort die Pässe abfangen'), jeder: a('Jeder greift an, sobald er in der Nähe ist') },
    faelle: [
      { id: 1, wenn: e => e.d <= 0, best: 'vorne', ok: 'falle', wir: '{lahm} braucht drei Kontakte, um den Ball zu stoppen, und schiebt ihn dann zu {gtw}. Der schlägt ihn unter Druck blind ins Feld.',
        grund: 'Fehler direkt am eigenen Tor sind die besten Ballgewinne. Ohne Rückpass sitzt {lahm} in der Falle.',
        nein: { falle: 'Auch gut. Der Fehler passiert aber schon viel näher am Tor.', mitte: 'Dann darf {lahm} in Ruhe stoppen, schauen und spielen.', jeder: 'Läuft nur einer an, spielen sie ihn aus. Pressing geht nur gemeinsam.' } },
      { id: 2, wenn: e => e.sys !== '3-5-2', best: 'falle', ok: 'mitte', wir: 'In der Mitte löst {star} mit dem ersten Kontakt jeden Druck. Ihre Außenverteidiger nehmen den Ball dagegen mit dem Rücken zum Feld an.',
        grund: 'Die Seitenlinie verteidigt mit. Wer dort mit dem Rücken zum Feld steht, kommt nicht mehr heraus.',
        nein: { vorne: 'Ohne die Mitte zu schließen, findet der erste Pass wieder {star}.', mitte: 'Nimmt {star} aus dem Spiel. Die leichten Ballgewinne außen lässt du aber liegen.', jeder: 'Rennt jeder einzeln los, ist {star} sofort frei.' } },
      { id: 3, wenn: e => e.gegner >= 1, best: 'mitte', ok: 'falle', wir: 'Laufen wir vorne an, sind sie mit zwei Pässen durch, und hinter uns ist alles offen, auch außen. Stehen wir einmal eng, fällt ihnen nichts ein.',
        grund: 'Gegen gute Aufbauspieler gilt: Ordnung vor Druck. Der Fehler kommt dann im engen Mittelfeld.',
        nein: { vorne: 'Genau das überspielen sie mit zwei Pässen.', falle: 'Nicht dumm, aber auch außen kamen sie durch. Erst muss die Ordnung stimmen.', jeder: 'Dann hat jeder von ihnen Platz für den einfachen Pass.' } }
    ] },
  // ---------- Verteidigen ----------
  { id: 'zehner', gewicht: 3, wenn: e => e.sys === '4-2-3-1' && e.d >= -1, gegner: 'Bei ihnen läuft alles über {star}. Er spielt als Zehner zwischen unserem Mittelfeld und unserer Abwehr.',
    optionen: { mann: d('{sechser} nimmt ihn in Manndeckung'), eng: d('Die Reihen enger zusammenschieben, zwischen ihnen kein Platz'), quelle: d('Die beiden Sechser hinter ihm früh anlaufen'), tief: d('Die Abwehr weiter zurückziehen') },
    faelle: [
      { id: 1, best: 'eng', ok: 'mann', wir: 'Unser Mittelfeld rückt auf, unsere Abwehr bleibt hinten. Dazwischen liegen 25 Meter, und nicht nur {star} läuft dort frei herum.',
        grund: 'Das Loch ist das Problem, nicht der eine Mann. Rücken die Reihen zusammen, ist der Raum weg.',
        nein: { mann: 'Bremst ihn. Das Loch bleibt aber, und der Nächste nutzt es.', quelle: 'Dann rückt das Mittelfeld noch weiter auf und das Loch wird größer.', tief: 'Damit wird der Abstand zum Mittelfeld noch größer.' } },
      { id: 2, wenn: e => e.fit >= 55, best: 'quelle', ok: 'eng', wir: 'Unsere Reihen stehen eng. {star} weicht ständig aus und zieht jeden Bewacher mit. Ihre beiden Sechser haben dabei alle Zeit der Welt für den perfekten Pass.',
        grund: 'Der Raum ist schon eng. Jetzt braucht der Passgeber Druck, dann kommt der Ball gar nicht erst an.',
        nein: { mann: 'Er zieht seinen Bewacher weg, und in der Mitte fehlt uns einer.', eng: 'Wir stehen schon eng. Mehr holst du damit kaum noch heraus.', tief: 'Dann haben ihre Passgeber noch mehr Zeit und noch mehr Platz.' } },
      { id: 3, best: 'mann', ok: 'eng', wir: 'Die Abstände stimmen. Er bleibt immer in der Mitte, und ohne ihn spielen sie nur quer. {sechser} hat bisher gar keinen Gegenspieler.',
        grund: 'Ein einziger kreativer Mann, der stehen bleibt, und ein freier Sechser: Das passt genau.',
        nein: { eng: 'Schadet nie. Die Abstände stimmen aber schon, und {sechser} bleibt arbeitslos.', quelle: 'Ihre Sechser spielen nur quer. Gefährlich wird erst {star}.', tief: 'Dann darf er direkt vor unserem Strafraum passen und schießen.' } }
    ] },
  { id: 'neuner', wenn: e => e.d >= -1, gegner: '{spitze} lässt sich immer wieder weit ins Mittelfeld fallen und holt sich dort die Bälle.',
    optionen: { mit: d('Ein Innenverteidiger geht mit, die anderen rücken eng zusammen'), weiter: d('Die Abwehr bleibt stehen, {sechser} übernimmt ihn'), abseits: d('Auf Abseits spielen'), zurueck: d('Die ganze Abwehr zieht sich weiter zurück') },
    faelle: [
      { id: 1, best: 'weiter', wir: '{aufbau} geht jedes Mal mit. Genau in dieses Loch starten dann ihre Mittelfeldspieler. {sechser} hat gerade wenig zu tun.',
        grund: 'Sie wollen {aufbau} herauslocken. Bleibt die Kette zu und der Sechser übernimmt, läuft der Trick ins Leere.',
        nein: { mit: 'Genau auf das Loch hinter {aufbau} warten sie.', abseits: 'Wer aus dem Mittelfeld startet, ist beim Pass selten im Abseits.', zurueck: 'Dann kann sich {spitze} vor uns in Ruhe drehen.' } },
      { id: 2, best: 'mit', wir: 'Dadurch sind sie im Mittelfeld einer mehr, und {sechser} hat schon zwei Mann um sich. In die Tiefe startet bei ihnen niemand. Unsere Verteidiger decken vorne nur Luft.',
        grund: 'Hinten haben wir einen Mann übrig, im Mittelfeld fehlt einer. Da nach vorn keiner startet, ist das Risiko klein.',
        nein: { weiter: '{sechser} hat schon zwei Gegner. Ein dritter ist zu viel.', abseits: 'Es startet niemand in die Tiefe, also gibt es auch kein Abseits.', zurueck: 'Noch mehr Verteidiger ohne Gegner, noch mehr Platz im Mittelfeld.' } }
    ] },
  { id: 'flanken', wenn: e => e.d >= -1 && e.gegner >= 1, gegner: 'Fast jeder Angriff von ihnen endet mit einer Flanke auf {turm}.',
    optionen: { raus: d('Außen früher herausrücken und die Flanke verhindern'), hoch: d('Die Abwehr weiter vorschieben, weg vom eigenen Tor'), zweiter: d('{sechser} sichert vor dem Strafraum die zweiten Bälle'), fuenf: d('Alle zurück in den Fünfmeterraum') },
    faelle: [
      { id: 1, wenn: e => e.wirsys !== '3-5-2', best: 'raus', ok: 'hoch', wir: 'Unsere Außenverteidiger bleiben drei Meter weg und schauen zu. In der Mitte ist {turm} kaum zu halten.',
        grund: 'Den Zweikampf in der Luft verlieren wir. Also darf die Flanke gar nicht erst kommen.',
        nein: { hoch: 'Hält ihn weiter weg. Geflankt wird aber weiter ungestört.', zweiter: 'Es gibt kaum Abpraller, {turm} gewinnt schon den ersten Ball.', fuenf: 'Dann steht {turm} direkt vor dem Tor und nimmt dem Torwart die Sicht.' } },
      { id: 2, wenn: e => e.ihrTempo <= 3, best: 'hoch', ok: 'raus', wir: 'Sie flanken schon aus dem Halbfeld, weit vor unserem Strafraum. Unsere Kette klebt trotzdem am Fünfer. Schnelle Leute haben sie vorne kaum.',
        grund: 'Zwanzig Meter vor dem Tor ist ein Kopfball harmlos. Bei ihrem Tempo ist das Risiko dahinter klein.',
        nein: { raus: 'Stört die Flanke. Aus dem Halbfeld ist der Weg dorthin aber weit, und {turm} bleibt am Tor.', zweiter: 'Hilft erst nach dem Kopfball. Der kommt aber direkt vor unserem Tor.', fuenf: 'Noch näher ans eigene Tor? Da wird jeder Kopfball gefährlich.' } },
      { id: 3, best: 'zweiter', ok: 'raus', wir: 'Unsere Innenverteidiger köpfen das meiste weg. Aber jeder Abpraller landet bei {star}, und der schießt dann völlig frei.',
        grund: 'Den ersten Ball gewinnen wir. Gefährlich ist der zweite, und dort steht keiner von uns.',
        nein: { raus: 'Weniger Flanken sind gut. Bei den übrigen steht {star} aber wieder frei.', hoch: 'Die Kopfbälle gewinnen wir doch. Es fehlt ein Mann vor der Abwehr.', fuenf: 'Dann hat {star} vor dem Strafraum noch mehr Platz.' } }
    ] },
  { id: 'tiefe', wenn: e => e.ihrTempo >= 1 && e.gegner >= 1, gegner: '{flink} startet ständig hinter unsere Abwehr und ist im Laufduell kaum zu halten.',
    optionen: { fallen: d('Die Abwehr zehn Meter tiefer stellen'), gegen: d('Nach Ballverlust sofort den Passgeber angreifen'), rest: d('Bei eigenen Angriffen bleiben immer drei Mann hinten'), abseits: d('Weiter aufrücken und auf Abseits spielen') },
    faelle: [
      { id: 1, wenn: e => e.d >= 0, best: 'fallen', ok: 'rest', wir: 'Die Pässe kommen aus ihrem ruhigen Aufbau, wenn wir hinten eigentlich alle da sind. Vorne kommen unsere Leute nie rechtzeitig an den Passgeber.',
        grund: 'Kein Druck auf den Ball heißt: Kette nach hinten. Ohne Raum im Rücken ist sein Tempo wertlos.',
        nein: { gegen: 'Es passiert nicht nach Ballverlusten, sondern in ihrem ruhigen Aufbau.', rest: 'Mehr Leute hinten helfen etwas. Steht die Kette zu hoch, läuft er aber trotzdem durch.', abseits: 'Ohne Druck auf den Passgeber ist die Abseitsfalle ein Glücksspiel.' } },
      { id: 2, wenn: e => e.fit >= 55, best: 'gegen', ok: 'fallen', wir: 'Es passiert immer in den ersten Sekunden, nachdem wir vorne den Ball verloren haben. {star} darf dann in Ruhe schauen. Abgesichert haben wir mit drei Mann.',
        grund: 'Der Pass ist nur gefährlich, wenn {star} Zeit hat. Fünf Sekunden Druck, und der Konter ist tot.',
        nein: { fallen: 'Nimmt ihm Raum. Dafür reißt das Feld auseinander, und {star} hat noch mehr Zeit.', rest: 'Drei Mann sind schon hinten. Der ungestörte Pass ist das Problem.', abseits: 'Mit freiem Passgeber geht die Abseitsfalle schief.' } },
      { id: 3, wenn: e => e.wirsys !== '3-5-2', best: 'rest', ok: 'gegen', wir: 'Unsere Außenverteidiger sind beide gleichzeitig vorne. Unser Nachsetzen klappt oft, aber rutscht ein Ball durch, steht {aufbau} allein gegen ihn.',
        grund: 'Gegen einen Sprinter braucht es Absicherung: einer am Mann, einer dahinter.',
        nein: { fallen: 'Hinten steht ja nur {aufbau}. Tiefer stehen macht aus einem Mann keine drei.', gegen: 'Machen wir schon ordentlich. Wenn es einmal nicht klappt, fehlt der zweite Mann.', abseits: 'Bei einem einzigen Mann hinten gibt es keine Linie für die Abseitsfalle.' } }
    ] },
  { id: 'freistoss', wenn: e => e.d >= -1, gegner: 'Aus dem Spiel bringen sie wenig zustande. Gefährlich sind nur die Freistöße und Ecken von {star}.',
    optionen: { stellen: d('Gegner stellen und nach außen lenken statt zu grätschen'), raum: d('Bei Standards im Raum verteidigen statt Mann gegen Mann'), davor: d('Bei Standards einen Mann vor den Strafraum stellen'), fest: d('Bei Standards enger an den Mann und festhalten') },
    faelle: [
      { id: 1, wenn: e => e.gelb >= 1, best: 'stellen', wir: 'Im Strafraum klären wir das meiste. Aber wir gehen in jeden Zweikampf mit vollem Risiko, eine Karte haben wir auch schon. So bekommt er alle paar Minuten einen Freistoß.',
        grund: 'Ohne Foul kein Freistoß. Aus dem Spiel fällt ihnen ja nichts ein, da reicht es, sie zu stellen.',
        nein: { raum: 'Im Strafraum klären wir gut. Es gibt nur viel zu viele Freistöße.', davor: 'Geklärt wird gut. Die Zahl der Freistöße ist das Problem.', fest: 'Festhalten im Strafraum gibt Elfmeter, erst recht mit einem strengen Schiedsrichter.' } },
      { id: 2, best: 'raum', ok: 'davor', wir: 'Wir foulen wenig. Aber bei jeder Ecke läuft einer unseren Manndeckern in den Weg, und {turm} steht plötzlich blank.',
        grund: 'Gegen Blocks hilft Raumdeckung: Wer seinen Raum bewacht, muss keinem hinterherlaufen.',
        nein: { stellen: 'Wir foulen kaum. Das Problem ist die Zuordnung im Strafraum.', davor: 'Nützlich für Abpraller. {turm} steht aber schon beim ersten Ball frei.', fest: 'Wer geblockt wird, kommt gar nicht erst an den Mann. Und Festhalten gibt Elfmeter.' } },
      { id: 3, best: 'davor', ok: 'raum', wir: 'Den ersten Ball köpfen wir fast immer heraus. Alle elf stehen dabei in unserem Strafraum, und der nächste Schuss kommt sofort von der Strafraumkante.',
        grund: 'Der erste Ball ist geklärt. Ein Mann vor dem Strafraum nimmt ihnen den zweiten und startet unseren Konter.',
        nein: { stellen: 'Weniger Fouls sind nie falsch. Die Ecken und den zweiten Ball löst das nicht.', raum: 'Geht auch, aber den ersten Ball gewinnen wir ja schon.', fest: 'Den ersten Ball haben wir. Festhalten bringt nur einen Elfmeter.' } }
    ] },
  { id: 'fuehrung', wenn: e => e.d > 0, gegner: 'Sie müssen kommen und greifen jetzt mit sechs, sieben Mann an. Hinten bleiben nur zwei.',
    optionen: { konter: a('Nach Ballgewinn sofort mit drei Mann nach vorn'), sichern: d('Nach Ballgewinn erst quer oder zurück, Ball sichern'), doppeln: d('Außen doppeln und die Mitte mit einem Mann mehr besetzen'), klaeren: d('Alle hinten rein und jeden Ball wegschlagen') },
    faelle: [
      { id: 1, wenn: e => e.fit >= 60 && e.tempo >= 2, best: 'konter', ok: 'sichern', wir: 'Hinten stehen wir gut. {schnell} und die Leute neben ihm haben noch Luft, bleiben nach dem Ballgewinn aber stehen und warten.',
        grund: 'Drei gegen zwei mit frischen Leuten: Das ist die Chance, das Spiel zu entscheiden.',
        nein: { sichern: 'Nicht falsch. Aber in fünf Sekunden sind sie zurück, und die Chance ist weg.', doppeln: 'Hinten stehen wir schon gut. Vorne fehlt dann einer.', klaeren: 'Jeder weggeschlagene Ball kommt sofort zurück.' } },
      { id: 2, wenn: e => e.fit <= 92, best: 'sichern', ok: 'doppeln', wir: 'Unsere Konter verpuffen, weil keiner mehr nachkommt. Der Ball ist sofort wieder weg, und dann sind wir selbst offen.',
        grund: 'Ohne Kraft zum Nachrücken ist der schnelle Konter ein Geschenk. Mit Ballbesitz kommen wir zum Luftholen.',
        nein: { konter: 'Dafür fehlt die Kraft. Jeder verlorene Ball kommt als Gegenkonter zurück.', doppeln: 'Macht hinten dicht. Den Ball haben sie dann aber dauernd.', klaeren: 'Dann rollt gleich der nächste Angriff, und keiner kann verschnaufen.' } },
      { id: 3, wenn: e => e.gegner >= 2, best: 'doppeln', ok: 'sichern', wir: 'Zum Kontern kommen wir gar nicht. Sie flanken von beiden Seiten, und im Strafraum sind sie fünf gegen vier.',
        grund: 'Erst die Unterzahl im Strafraum beheben und die Flanken stören. Vorher gewinnen wir keinen Ball.',
        nein: { konter: 'Dann fehlen hinten noch drei Mann, und wir sind jetzt schon in Unterzahl.', sichern: 'Sinnvoll, sobald wir den Ball haben. Bis dahin fällt aber eher das Tor.', klaeren: 'Dann flanken sie ungestört weiter, und jeder Ball kommt zurück.' } }
    ] }
];
// Alle Fälle einzeln, mit den Angaben ihres Themas. Aus dieser Liste sucht die Regel den Bericht aus.
export const LAGEN = THEMEN.flatMap(t => t.faelle.map(f => ({ ...f, id: `${t.id}-${f.id}`, thema: t.id, gewicht: t.gewicht ?? 1, wie: t.wie, gegner: t.gegner, optionen: t.optionen, wenn: e => (!t.wenn || t.wenn(e)) && (!f.wenn || f.wenn(e)) })));
