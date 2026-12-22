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
- Vereinswappen werden aus den Vereinsfarben gezeichnet: sechs Schildformen, zehn Muster, Gold- oder Silberrand, Medaillon mit einem Motiv zum Ortsnamen, ab 80 px ein Band mit dem Kürzel. Kein Verein gleicht einem anderen
- Zeitung ist bewusst anders: Titelseite auf Papier mit Serifenschrift (Kopf 56, Aufmacher 42, Meldungen 26, Text 24), Fotos einfarbig im Druckraster, dazu Tabelle und Anzeige des Sponsors
- Stadionbilder kommen alle aus js/ui/arena.js: räumlich gezeichnet, Ausbau, Zuschauer und Vereinsfarben wie im Spielstand. Mit Flutlicht Nacht und Lichtkegel, ohne Flutlicht Abendrot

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
