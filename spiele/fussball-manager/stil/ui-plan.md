# UI-Plan: Tore, Titel & Tantiemen
## Wege
Titel (3 Spielstände) → Zentrale ⇄ Spieltag → Zentrale … → Saisonende → Zentrale (neue Saison)
„Zum Spiel“ ist von jedem Bereich einen Tipper entfernt (oben rechts, in der Zentrale groß in der Spielkarte).

## Raster (1280 × 720)
Großer Bildschirm ist führend (seit 22.12.2026), das Handy bleibt bedienbar, aber klein.
- Kopfzeile y 0–56: Wappen, Bereiche (Zentrale, Team, Transfers, Liga, Verein), Kasse, Menü, „Zum Spiel“
- Unterleiste y 56–96: Unterbereiche des Bereichs, rechts ein Hinweis
- Inhalt x 16–1264, y 108–704 auf Karten mit 8–16 px Abstand
- Schrift in vier Stufen: 16 (klein), 18 (Text), 24 (Titel), 56 (Anzeige); Knöpfe 40 hoch, Hauptknöpfe 48, Tabellenzeilen 26–30
- Stufen und Maße stehen zentral in js/ui/thema.js (SCHRIFT_STUFEN, KNOPF_H, ZEILE_H) und lassen sich dort zurückdrehen

## Bereiche
- Zentrale: Übersicht (nächstes Spiel, Stärkevergleich, Form, Aufgaben mit Knopf, Tabellenausschnitt), Post, Zeitung (Titelseite je Spieltag, blättern durch die Ausgaben)
- Team: Aufstellung (Feld links, ganzer Kader rechts), Kader (alle Spieler mit allen Werten, sortierbar, Details rechts), Training, Einzeltraining, Jugend
- Transfers: Markt, Angebote (links Angebote oder Verkaufsliste, rechts Werte, Vertrag, Bilanz, Rolle, Ersatz und Vergleich mit dem Marktwert), Verlauf
- Liga: Meine Liga, Spielplan (ganze Saison links, Spieltag rechts zum Durchklicken), Andere Ligen, Pokal, Rekorde, Erfolge
- Verein: Finanzen, Sponsoren, Stadion, Fans, Personal, Vorstand
- Jeder Bereich merkt sich die zuletzt offene Ansicht. Ton (alles stumm, dazu Stadion und Effekte in vier Stufen), Speichern und Titel liegen im Menü.

## Spieltag
- Anzeigetafel mit Torgefahr-Welle (oben wir, unten der Gegner, Minuten darunter, Fußbälle für Tore), Ticker links, Vergleichswerte und Konferenz rechts
- Unten: Pause, Tempo, Ton, Wechseln, Taktik; rechts alle anderen Plätze untereinander
- Wechseln im ganzen Bildschirm: Feld links, passende Ersatzspieler rechts
- Halbzeit: eine Seite mit drei Spalten, links Kabinenbild, Stimmungsbarometer und drei Sätze, Mitte Bericht des Co-Trainers mit vier Maßnahmen (nach der Wahl nur noch eigene und beste mit Begründung), rechts drei Kniff-Karten; Zahlen der ersten Hälfte in der Kopfzeile
- Taktik: Ausrichtung, Pressing, Härte, Schlussphase

## Saisonende
- Platz groß links mit Hauptknopf, rechts Tabelle oder Rückblick

## Erster Eindruck
- Die Zentrale nennt offene Aufgaben mit dem Knopf, der sie löst; der gefüllte Limetten-Knopf ist immer der nächste Schritt

## Entscheidungen
- 2026-12-20 · Reiter mit gezeichneten Symbolen statt Schriftzeichen · Schriftzeichen fehlten in manchen Schriften
- 2026-12-20 · Zähler als Kreis statt „(3)“ im Namen · Namen bleiben kurz und gleich breit
- 2026-12-20 · Knopflage unverändert gelassen · alle Tippziele bleiben, Tests und Gewohnheit brechen nicht
- 2026-12-20 · Auf scharfen Bildschirmen (Retina, Handy) wird intern in doppelter Auflösung gezeichnet, Schrift 10 % kleiner (mindestens 20 px) · Schrift war unscharf und wirkte zu groß
- 2026-12-20 · Halbzeitfenster: Kabinenbild links, Ansprache rechts untereinander · Bild braucht Platz, Knöpfe bleiben 64 px hoch
- 2026-12-22 · Fünf Bereiche unten statt acht Reiter und eine zweite Knopfreihe · Wege kürzer, Unterbereiche immer sichtbar
- 2026-12-22 · Zentrale als Startbildschirm · vorher fehlten nächster Gegner und offene Aufgaben auf einen Blick
- 2026-12-22 · Schrift mindestens 24 px (ersetzt 20 px vom 20.12.) · auf dem iPhone quer war Kleines schwer lesbar
- 2026-12-22 · Neue Karriere fragt nach Liga und Verein (ein Bildschirm, Kreisliga vorgewählt) · Leertaste startet weiterhin direkt
- 2026-12-24 · Startauswahl: noch nicht erspielte Ligen tragen ein Schloss, lassen sich ansehen, aber nicht starten
- 2026-12-22 · Tabellen mit 16 oder 18 Vereinen auf zwei Seiten, die Seite mit dem eigenen Verein zuerst · Schrift bleibt groß genug fürs Handy
- 2026-12-22 · Beträge ab einer Million als „1,2 Mio. €“ · lange Zahlen passen nicht in die Spalten
- 2026-12-22 · Großer Bildschirm statt Handy führend: Schrift 16/18/24/56 statt 24/28/36/84, Knöpfe 40 statt 72, Bereiche oben statt unten, Kader, Aufstellung und Tabellen ohne Blättern · mehr Inhalt auf einmal; ersetzt die Handy-Regeln vom selben Tag, auf Probe
- 2026-12-22 · Trikot-Symbol statt „Elf“ für Spieler der Startelf · Symbol ist schneller erfasst als ein Wort
- 2026-12-22 · Halbzeit-Reiter heißt „Analyse“, Kräfte entfallen, Schlussoffensive ist Teil der Taktik · Begriff passte nicht, Kräfte doppelten die Taktik
- 2026-12-22 · Reiter „Spielplan“: alle Spieltage der Saison auf einer Seite, jeder Spieltag mit allen Partien per Pfeil oder Antippen erreichbar; „Meine Liga“ nutzt dieselbe Spieltagskarte · Wunsch nach einem Spielplan zum Durchklicken
- 2026-12-24 · Halbzeit ohne Reiter, alles auf einer Seite · die Hälfte der Entscheidungen lag versteckt hinter „Analyse“
- 2026-12-24 · Halbzeit: ein Absatz des Co-Trainers statt drei Beobachtern mit einem Irrtum · eine taktische Herleitung ist verständlicher als ein Logikrätsel
- 2026-12-24 · Halbzeit: vier ausformulierte Maßnahmen statt drei Schlagworte, Urteil in drei Stufen · Entscheidungen sollen echten Fußballsachverstand verlangen
- 2026-12-24 · Ansprache als Stimmungsbarometer statt vier fester Töne · vier immer gleiche Knöpfe mit Abnutzung machten keinen Spaß; Maus über einem Satz zeigt seine Spanne auf dem Barometer, danach stoppt ein Klick irgendwo den Zeiger
- 2026-12-24 · Charakter der Profis als silbernes Symbol, in Aufstellung und Transfermarkt mit Namen, die Wirkung in der Detailspalte und im Wechselfenster · die Entscheidung fällt dort, wo die Wirkung steht; Farbe bleibt für gut, schlecht und Achtung frei
- 2026-12-24 · Kapitän: helle Binde mit C ersetzt in Listen das Trikot-Symbol, gewählt wird neben Formation und Ausrichtung · wer die Binde trägt, steht immer in der Elf
- 2026-12-24 · Rivale mit roter Flamme in Tabelle und Spielplan, Derby in Gelb in der Zentrale, Vergleich beider Vereine direkt im Derbybrief · alles für die Antwort steht dort, wo man antwortet
- 2026-12-25 · Fortsetzungsbriefe zeigen oben einen gelb markierten Kasten „Was bisher geschah“ mit Spieltag, Brief und eigener Antwort; Antworten mit Folgen tragen „Nachspiel möglich“ · man muss sich nichts merken und weiß vorher, dass die Wahl zählt
- 2026-12-25 · Post und Wochenberichte getrennt; ein Bericht meldet sich nur als neu, wenn jemand ausfällt, Ausfälle stehen darin gelb und zuerst, dazu ein Eintrag unter „Zu erledigen“ · Briefe mit Entscheidung gingen zwischen Routinemeldungen unter
- 2026-12-24 · Feiern: Konfetti liegt hinter Tafeln mit Text, Wimpel in Vereinsfarben sind das Zeichen für „steht fest“ · Jubel darf nie das Lesen stören
- 2026-12-25 · Trainerwahl: zehn Porträts links, ein Steckbrief rechts, statt zehn Karten voller Text · man vergleicht erst Gesichter, dann Zahlen; der Name ist ein echtes Eingabefeld über der Leinwand, damit am Handy die Tastatur aufgeht
- 2026-12-25 · Trainerfiguren stehen freigestellt in der Szene (Kabine, Fotos, Spielstand, Vorstand) statt als Passfoto im Rahmen; Kopfleiste und Urkunde zeigen ein Medaillon, die Auswahl randlose Sammelkarten · die Figur soll zur Welt gehören, nicht aufgeklebt wirken (js/ui/trainerbild.js)
- 2026-12-25 · Nach dem Abpfiff steht der Trainer unten im Tickerfeld, jubelt oder leidet und sagt einen Satz · das Ergebnis bekommt ein Gesicht, ohne dass ein Fenster aufgeht; der Ticker zeigt dafür weniger ältere Zeilen
- 2026-12-25 · Spielstandkarte: Vereinsname oben über die ganze Breite, darunter Wappen, Stand der Dinge und Trainer nebeneinander · Verein und Trainer sind auf einen Blick zu erkennen
- 2026-12-24 · Vollendete Karriere öffnet die Urkunde statt der Zentrale · das Spiel hat ein sichtbares Ende
