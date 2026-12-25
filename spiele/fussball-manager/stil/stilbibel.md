# Stilbibel: Tore, Titel & Tantiemen
Gefühl in einem Satz: Abendspiel unter Flutlicht – ruhige Konzentration im Trainerbüro, Spannung, wenn der Ball rollt.

## Look
- Medium: flache Vektorgrafik, im Spiel selbst gezeichnet (Phaser-Formen), keine Bilddateien nötig
- Licht: dunkles Stadionblau, ein weicher Lichtkegel von oben rechts (Hintergrund „flutlicht“, entsteht beim Laden)
- Formen: runde Ecken überall (Karten 20 px, Knöpfe und Listenzeilen 16 px), keine harten Kästen
- Linien: dünne, helle Ränder mit wenig Deckkraft; Spielfeldlinien weiß mit halber Deckkraft
- Tiefe: Karten liegen mit leichtem Schatten über dem Hintergrund; nur der wichtigste Knopf leuchtet
- Detailgrad: Hintergrund ruhig und dunkel, Inhalt hell, Akzent nur für Aktion und Auswahl

## Palette (Hex-Werte in palette.json)
- Welt: Nacht #070c15, Stadionblau #0a1220, Flutlicht #1f3b5c, Karte #14223a, Rasen #1d6b3f
- Akzent Limette #c8f03c: wichtigste Aktion (gefüllt) und Auswahl (Umriss mit Tönung)
- Himmelblau #3ec5ff: eigener Verein in Vergleichen, Balken · Violett #8d74b8: Gegner in Vergleichen
- Bedeutung: Grün #7ce39a gut, Gelb #ffcf4a „hier hinschauen“ (offene Aufgabe, eigene Tabellenzeile), Rot #ff7a6b schlecht
- Nie: Limette als Fläche hinter weißer Schrift; mehr als ein leuchtender Knopf pro Bildschirm

## Welt
- Orte: Zentrale (Spielkarte unter Flutlicht), Vereinsbereiche (Karten auf Stadionblau), Spieltag (Anzeigetafel mit Verlaufsleiste, Ticker links, Zahlen rechts), Saisonende
- Positionen stehen als Kürzel (TW, AB, MF, ST) in ruhigem Grau, ohne eigene Farbe
- Frische: Ring um den Spieler auf dem Feld, Balken in Listen (grün, gelb, rot)
- Vereinswappen werden aus den Vereinsfarben gezeichnet: sechs Schildformen, zehn Muster, Gold- oder Silberrand, ein gemaltes Motiv zum Ortsnamen mit hellem Rand (unter 36 px ein einfaches Zeichen im Medaillon), ab 80 px ein Band mit dem Kürzel. Kein Verein gleicht einem anderen
- Zeitung ist bewusst anders: farbige Titelseite auf hellem Papier, Kopf in Fraktur (UnifrakturCook), Schlagzeilen in Playfair Display, Text in Source Serif, Grün #1f5a3a und Rot #a8321f als Druckfarben, gemalte Bilder in Farbe. Kleine Bilder stehen neben den Meldungen
- Stadionbilder kommen alle aus js/ui/arena.js: räumlich gezeichnet, Ausbau, Zuschauer und Vereinsfarben wie im Spielstand. Mit Flutlicht Nacht und Lichtkegel, ohne Flutlicht Abendrot

## Mini-Games (Krisen): Lehrfilm der 50er
**Umstellung läuft (23.12.2026):** Kulissen und Figuren werden nach und nach gemalt wie die übrigen Comic-Bilder (Tusche, Schraffur, Aquarell), je Mini-Game drei Orte: Kreisliga, Profi, Bundesliga (Grenzen wie `buehne()` in js/kern/ticker.js). Fertig: Brand am Grillstand. Karten, Anzeigen, Sprechblasen und Titelschrift bleiben im Lehrfilm-Stil. Die Regeln zu Linien, Farben und Tiefe unten gelten nur noch für die nicht umgestellten Mini-Games.
Gefühl: Ein fröhlicher Lehrfilm erklärt völlig gelassen, was gerade schiefgeht. Der Witz entsteht aus dem Gegensatz. Bausteine: js/ui/lehrfilm.js.
- Rahmen: Nur der Zeichenstil kommt vom Lehrfilm. Im Spiel steht nie „Film“, „Film ab“ oder eine Lektionsnummer; Knöpfe sagen, was der Spieler tut („Selbst löschen!“). Die Hauptfigur steht auf der Startkarte daneben, dort stehen höchstens drei Regeln. Am Ende gibt es eine Schulnote.
- Linien: Pinselstrich in Tinte #211c1d, nie Reinschwarz. Außen kräftig und unten rechts dicker, innen dünn, offene Linien laufen spitz zu
- Farbe: flache Felder, leicht gegen die Linie verrutscht. Höchstens eine Glanzfläche je Ding, keine Verläufe, keine Schraffur
- Palette: Creme #f3e7c6, Senf #e3a92f, Tomate #cf4b33, Petrol #2f7f7d, Mint #a8cfba, Holz #d39a5c. Limette und Stadionblau kommen hier nicht vor
- Tiefe: Kulisse blasser und mit dünneren Linien. Die Gefahr hat Tomate und Senf zusammen und ein Gesicht
- Figuren: einfache Grundform, Tortenaugen, Schlaucharme, weiße Handschuhe, große Schuhe. Keine Zähne, keine Bartstoppeln, keine echten Hände
- Bewegung: 8 gezeichnete Bilder je Sekunde, Haltungen statt weicher Übergänge. Filmkorn, seltene Kratzer, runde Bildecken. Bei „weniger Bewegung“ steht das alles still
- Schrift: Fontdiner Swanky nur für Titel, Knöpfe, Sprechblasen und Schilder. Regeln und Zahlen bleiben in Barlow
- Kulissen: Jedes Mini-Game hat einen eigenen Ort in zwei Fassungen, Dorfplatz (Stufe 1 bis 4: Holz, geflickt, Bier) und Arena (Stufe 5 bis 8: Schwarz-Weiß-Gold, Sekt, übertriebener Luxus). Alles Spielrelevante steht in beiden an derselben Stelle. Jede Kulisse zeigt auf den ersten Blick Fußball (Tor, Linien, Anzeigetafel, Eckfahne, Ball), keine beliebige Landschaft
- Humor: Die Hauptfigur bleibt höflich und heiter. Höchstens drei Schilderwitze je Bild. Jeder Witz muss ohne Erklärung verständlich sein
- Ort im Spiel: Der Film läuft im Mailfenster, nie bildschirmfüllend, das Büro bleibt leicht abgedunkelt sichtbar. Anzeigen stehen über dem Film, Karten und Anzeigen in Büro-Schriftgröße. Danach zeigt die Mail Bild, Note, Zahlen und die Folgen für den Verein
- Hauptfigur: Jedes Mini-Game hat eine eigene, die erkennbar an diesen Ort gehört (Wurst am Grillstand, Sparschwein mit Vereinsschal beim Steuerprüfer, Schwalbe in kurzer Hose in der Schwalbenschule, Schwein mit Bauchfenster und Trainerkappe in der Pressekonferenz). Keine Figur wandert ohne Grund in ein anderes Mini-Game
- Gegenspieler: Jedes Mini-Game hat eine eigene Figur mit einfacher Grundform (Flamme beim Brand, Bleistift beim Steuerprüfer, drei Trillerpfeifen als Jury). Ihre Haltung kündigt an, was gleich passiert, dazu gehört immer ein kurzer Ton
- Nie: Maskottchen, Posen oder Farben bekannter Spiele (kein Werbemännchen mit gehobenem Daumen oder Zwinkern, kein blau-gelber Anzug), echte Marken; spielwichtiger Text nur im Bild

## Oberfläche (Vorgaben für ui-design)
- Schrift: Barlow (Text, Knöpfe), Barlow Condensed (Zahlen, Überschriften, Anzeigetafel), beide SIL OFL, Dateien in assets/schrift/
- Vier Schriftgrößen im ganzen Spiel: 24 klein, 28 Text, 36 Titel, 84 Anzeige (rasten in thema.js automatisch ein)
- Knopfarten: haupt (Limette gefüllt, höchstens eine je Bildschirm), flaeche (alle anderen Aktionen), wahl (Limetten-Umriss), gefahr (Rot)
- Hauptleiste unten mit fünf Bereichen und gezeichneten Symbolen, Zähler als gelber Kreis; Unterbereiche als Reiter in der Kopfzeile

## Prompt-Baustein (falls später Bilder entstehen)
"flat vector illustration, night football stadium under floodlights, deep navy blue palette with lime green accents, soft light cone from top right, clean shapes, no text, no logos"

## Nie
- Text im Bild, echte Vereine, Logos oder Trikots echter Marken, Stil eines bestehenden Spiels

## Entscheidungen
- 2026-12-20 · Route „Flutlicht“ gewählt (aus drei Routen) · moderner Look, gute Lesbarkeit auf dem Handy, ohne Bilddateien machbar
- 2026-12-20 · Rot für Gefahr-Knöpfe auf #d13f45 abgedunkelt · weiße Schrift erreicht so Kontrast 4,7
- 2026-12-20 · Comic-Bilder (KI, Gemini) für besondere Momente, zuerst Kabine zur Halbzeit in drei Ligastufen und drei Stimmungen · erste Fassung mit hellem Rahmen (am 21.12. ersetzt)
- 2026-12-21 · Comic-Bilder ohne Rahmen, Farben ins Stadionblau gezogen (Schatten nach #0a1220, leichter Blauschleier, weniger Sättigung), Ränder weich in die Kartenfarbe #14223a ausgeblendet · heller Comic-Rahmen und warme Farben wirkten aufgeklebt. Prompt-Zusatz für neue Bilder: "No frame, no border, full bleed. Night-time floodlight mood, cool dark navy blue shadows (#0a1220), muted colours, a single lime green accent (#c8f03c)."
- 2026-12-22 · Einheitliches Design für alle Bildschirme: vier Schriftgrößen statt 17, jede Farbe hat genau eine Bedeutung, alle Bildschirme aus demselben Baukasten (js/ui.js) · vorher wirkten Bereiche verschieden, Gelb und Blau waren mehrdeutig
- 2026-12-22 · Stadion räumlich statt flach, dieselbe Zeichnung für Zentrale, Verein und Zeitung · flache Formen wirkten billig, und eine Quelle hält alle Bilder gleich
- 2026-12-22 · Wappen mit Form, Muster, Metallrand und Motiv statt Einheitsschild mit Buchstabe · Vereine sind auch klein in der Tabelle zu unterscheiden
- 2026-12-22 · Töne: echte Stadionstimmung statt Pieptönen, Größe wächst mit der Liga · Motive nur zu besonderen Momenten, keine Dauermusik
- 2026-12-22 · Spielsymbole plastisch (js/ui/symbole.js): Verlauf, Lichtkante, Dicke und Schatten, Licht von links oben wie bei den Wappen. Navigation und Knöpfe bleiben flach · Dinge aus dem Spiel sind greifbar, Bedienung bleibt ruhig
- 2026-12-22 · Tor = Fußball, eigenes Tor mit grüner, Gegentor mit roter Kante an der Zeile · eingefärbter Ball war nicht als Ball zu erkennen
- 2026-12-22 · Ladebildschirm als Comic-Bild (KI, Gemini) mit Bewegung in Zeitlupe: Papier, Geld und Tasse schweben, Telefon klingelt, Flutlicht flimmert leicht, einzelne Fotoblitze · Figuren selbst bleiben still, bewegte Gesichter würden gebastelt wirken
- 2026-12-22 · Spiel heißt „Tore, Titel & Tantiemen“ (vorher „Tabellenführer“) · der alte Name war zu allgemein, der neue nennt Sport, Erfolg und Geld. Interne Kennungen der Spielstände bleiben gleich, damit alte Stände laden
- 2026-12-22 · Name als Comic-Schriftzug (bilder/schriftzug.webp): gebogen, gelb-orange mit roter Tiefe, Tuscherand und Schraffur, Band in Limette · einziges Element mit dieser Schrift, Oberfläche bleibt bei Barlow
- 2026-12-23 · Mini-Games als Lehrfilm der 50er (aus vier gezeichneten Stilen gewählt), zwei Kulissen je nach Liga · eigenständig, lustig und klar lesbar; der Bruch zum übrigen Spiel ist gewollt wie bei der Zeitung
- 2026-12-23 · Kuh und Haus aus den Mini-Game-Kulissen entfernt, dafür Tor, Anzeigetafel, Eckfahne und schlafender Torwart · die alten Motive waren zu beliebig, der Bezug zum Fußball fehlte
- 2026-12-23 · Schlafender Torwart aus allen Kulissen entfernt, Sparschwein statt Wurst beim Steuerprüfer · beides war ohne Erklärung nicht verständlich
- 2026-12-23 · Mini-Games laufen im Mailfenster statt im Vollbild, ausführliches Ergebnis in der Mail · der Spieler bleibt gefühlt im eigentlichen Spiel
- 2026-12-23 · „Film ab“ und Lektionsnummern entfernt · der Stil ist Lehrfilm, die Handlung ist Vereinsalltag
- 2026-12-23 · Comic-Bilder von Vorstand und Buchhalter (KI, Gemini): kühler, etwas dunkler, Ränder laufen ins Nachtblau aus · so passen sie zur Oberfläche und zu den Kabinenbildern
- 2026-12-23 · Stadionseite bis 5.000 Plätze als Comic-Bild (KI, Gemini), Ausbauten als Einzelteile darüber, Zuschauer und Licht per Code · jeder Ausbau ist sofort sichtbar, ohne ein Bild je Kombination
- 2026-12-23 · Stadion nach dem Umzug (bis 25.000 Plätze) als Comic: Ränge wachsen in drei Bildstufen nach der Platzzahl, moderne Gebäude und Parkplatz als Einzelteile · drei Orte statt eines Bilds je Kombination, der Aufstieg bleibt trotzdem sichtbar
- 2026-12-23 · Arena ab 25.000 Plätzen als Comic am Stadtrand (Straßenbahn, Gewerbehallen, Skyline), drei ganze Bilder statt Einzelteile · die Umgebung wächst mit dem Verein: Dorf, Ortsrand, Stadtrand
- 2026-12-23 · Zentrale und Zeitungsfoto zeigen Ausschnitte derselben Comic-Stadien, auch beim Gegner · ein Stadion sieht überall gleich aus
- 2026-12-23 · Klubwelt, Megastore, Leistungszentrum und Parkhaus als letzte Stufe, nur in der Arena, größer und heller als vorher · in der 1. Liga soll es noch etwas zu bauen geben
- 2026-12-24 · Zuschauer im Stadion als kleine Tuschefiguren: verschiedene Größen, Haltungen, Haare, Mützen und Schals, gedeckte Farben mit Schattenseite, höchstens ein Drittel in Vereinsfarben. Sitze ebenfalls etwas gedeckter · die alten Figuren wirkten wie einfache Formen und waren zu grell für die gemalten Bilder
- 2026-12-23 · Baustellen im Stadionbild: das künftige Gebäude blass mit gelbem Umriss, darüber ein Balken mit einem Feld je Spieltag. Gebäudenamen nur beim Drüberfahren oder Antippen, keine Rahmen um leere Bauplätze · das Bild bleibt ruhig, der Fortschritt ist trotzdem klar
- 2026-12-23 · Mini-Games bekommen gemalte Kulissen und Figuren (KI, Gemini) statt gezeichneter Lehrfilm-Bilder, zuerst Brand am Grillstand, dann Der Steuerprüfer, Die Schwalbenschule und Das Phrasenschwein · passt zu Stadion, Kabine und Vorstand, und je Liga gibt es einen eigenen Ort
- 2026-12-24 · Porträts der Talente als Comic-Bilder (KI, Gemini), vier je Eigenheit, graues Trikot vor dunkelblauem Verlauf · das Gesicht zeigt die Eigenheit auf einen Blick (Stirnband, Schirmmütze, Brille, Gähnen, Lachen, Stoppuhr, Schnitzelsemmel, Handy)
- 2026-12-24 · Mini-Game „Sichtungstag“: gemalte Körper in zwei Staturen und zwei Hautfarben, darauf die 32 Porträtköpfe, die Hautfarbe wird je Kopf gemischt; Eltern in zwei Comic-Feldern oben. Figuren und Bälle in Mini-Games werden immer gemalt, nie per Code gezeichnet · gezeichnete Körper passten nicht zu den Köpfen
- 2026-12-24 · Zeitung in Farbe statt grauem Druckraster, mit eigenen Schriften, Wappen in der Tabelle, Stimme vom Spielfeldrand und Kleinanzeigen · das alte Blatt wirkte leer und die gemalten Bilder gingen im Raster unter
- 2026-12-25 · Wappenmotive, Sponsorenzeichen und Pokale gemalt; der Meister der 1. Liga bekommt eine edle Meisterschale statt der Goldenen Grillplatte · passt zu den übrigen Bildern, der größte Titel braucht Würde
