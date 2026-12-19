# SARKH

**In einem Satz:** Der Spieler führt den verfluchten Krieger Sard durch die düstere Stadt Sarkh und knackt Hindernisse, indem er erst eine Schwachstelle (einen „Makel“) schafft und sie dann mit Gewalt bricht, bis er das Asche-Astrolabium in den Händen hält.
**Stimmung:** düster, zynisch, unheimlich
**Steuerung:** Maus oder Tippen (Verb wählen, dann auf Bild oder Gegenstand klicken), muss auf dem Handy funktionieren: ja, im Querformat
**Spieldauer einer Runde:** etwa 15–25 Minuten für beide Räume

## Regeln
- Ziel / Sieg: Das Asche-Astrolabium hinter der Bronzetür in der Zisterne nehmen. Dann erscheint das Ende.
- Niederlage: Keine. Wie im klassischen Point-and-Click gibt es keinen Tod und keine Sackgasse, jede Rätselkette bleibt lösbar.
- Punkte oder Fortschritt: Fortschritt über Merker (gefundene Gegenstände, geschaffene Makel, geöffnete Wege). Das Schwert Veyra gibt per SPRECHEN einen Hinweis, der zum aktuellen Stand passt.
- Kernregel „Makel“: ERZWINGEN wirkt nur auf Dinge mit Schwachstelle. Makellose Hindernisse blocken, Veyra spottet.
- 9 Verben im 3×3-Raster: Betrachten, Nehmen, Öffnen, Bewegen, Benutzen, Kombinieren, Sprechen, Geben, Erzwingen.

## Spielgefühl
- Erfolg: Ein Makel entsteht → kurzes Knistern und ein grauer Staubschleier am Objekt. Erzwingen gelingt → kurzer Bildschirm-Ruck und ein harter Bruch-Ton. Neuer Gegenstand → Inventarplatz leuchtet kurz auf.
- Fehler: Kein Wackeln, sondern Worte. Sard oder Veyra kommentieren trocken (Standard-Absagen), damit falsche Versuche unterhalten statt frustrieren.
- Schwierigkeit: Raum 1 bringt die Makel-Regel mit einer kurzen Kette bei (Strick → Handel → Paste → Riegel). Raum 2 verlangt sie mit Ablenkung und zwei Schritten an derselben Tür.

## Erste Version (spielbar)
Der Prototyp läuft schon durch beide Räume. Die erste fertige Version heißt „Kapitel 1“ und braucht noch:
- Echte Bilder: Zisternen-Hintergrund und die Figuren Alchemist, Malakor, Kult-Wache (der Richtplatz ist schon eingebaut).
- Sard läuft in vier Richtungen mit echten Bildern (Gehzyklus Südost und Nordost, dazu ein Stehbild), Klickbereiche an die Bilder angepasst.
- Handy: Tippen zeigt erst den Namen des Objekts, zweites Tippen führt die Aktion aus (es gibt kein Überfahren mit der Maus); Hinweis „Bitte quer halten“.
- Rückmeldung: die Effekte aus „Spielgefühl“ plus etwa fünf Soundeffekte (Makel, Bruch, Gegenstand, Tür, Ende).
- Ein Schlussbild mit Text, das auf die nächste Ebene der Stadt neugierig macht.

## Später
- Spielstand im Browser speichern.
- Raum 3 „Trog“ (mittlere Stadtebene) und Malakors Rache nach dem Diebstahl.
- Musik im Hintergrund, alle acht Laufrichtungen.
- Kampfszene, weitere Fraktionen (Salz-Archonten, Asche-Gilde) als Gesprächspartner.

## Für die anderen Skills
- Grafik: 1970er-Dark-Fantasy-Ölmalerei auf grober Leinwand, starkes Hell-Dunkel, wilde Pinselstriche, kein Comic-Strich, kein Text im Bild. Farben: gebrannte Umbra, Rußschwarz, Schiefergrau, dunkles Karmesin, warme Fackelakzente. Benötigt: `hintergruende/zisterne.jpg` (1920 × 1080), `figuren/alchemist.png`, `malakor.png`, `wache.png` (freigestellt, Füße unten), Sard-Gehzyklus SO und NO je 8 Bilder, `sard_idle_s_f01.png`. Wasserzeichen vor der Veröffentlichung entfernen oder neu erzeugen. Details in `assets/README.md`.
- Sound: nur Effekte, keine Musik in Kapitel 1. Knistern/Zischen (Makel), Metall- oder Steinbruch (Erzwingen), dumpfes Aufnehmen (Gegenstand), schwere Tür, tiefer Abschlusston. Nur CC0 oder selbst erzeugt, mit Quelle in `LIZENZEN.md`. Ton startet erst nach dem ersten Klick.
- Texte/Story: Ton kalt, zynisch, Sword-and-Sorcery-Horror ohne Heldenpathos, Übernatürliches wirkt wie verdorbene Materie. Sard spricht knapp und sezierend, Veyra kühl und spöttisch. Alle Texte stehen in `js/daten.js`. Neue Sätze kurz halten (Handy).

## Annahmen
- „Kapitel 1“ bleibt bei zwei Räumen; mehr Räume erst, wenn diese fertig wirken.
- Handy-Bedienung mit zweimal Tippen gewählt, weil Hover dort fehlt.
- Musik und Speichern bewusst verschoben, damit Kapitel 1 klein bleibt.
- Der Strick vom Galgen als Bezahlung für den Alchemisten ist eine eigene Ergänzung und kann geändert werden.
