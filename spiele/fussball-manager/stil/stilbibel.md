# Stilbibel: Tabellenführer
Gefühl in einem Satz: Abendspiel unter Flutlicht – ruhige Konzentration im Trainerbüro, Spannung, wenn der Ball rollt.

## Look
- Medium: flache Vektorgrafik, im Spiel selbst gezeichnet (Phaser-Formen), keine Bilddateien nötig
- Licht: dunkles Stadionblau, ein weicher Lichtkegel von oben rechts (Hintergrund „flutlicht“, entsteht beim Laden)
- Formen: runde Ecken überall (Karten 14 px, Knöpfe halbrund bis 30 px), keine harten Kästen
- Linien: dünne, helle Ränder mit wenig Deckkraft; Spielfeldlinien weiß mit halber Deckkraft
- Tiefe: Karten liegen mit leichtem Schatten über dem Hintergrund; nur der wichtigste Knopf leuchtet
- Detailgrad: Hintergrund ruhig und dunkel, Inhalt hell, Akzent nur für Aktion und Auswahl

## Palette (Hex-Werte in palette.json)
- Welt: Nacht #070c15, Stadionblau #0a1220, Flutlicht #1f3b5c, Karte #14223a, Rasen #1d6b3f
- Akzent Limette #c8f03c: wichtigste Aktion (gefüllt) und Auswahl (Umriss mit Tönung)
- Zweitakzent Himmelblau #3ec5ff: Fortschrittsbalken und Gegner-Anteile
- Bedeutung: Grün #7ce39a gut, Gelb #ffcf4a eigener Verein und Warnung, Rot #ff7a6b schlecht
- Nie: Limette als Fläche hinter weißer Schrift; mehr als ein leuchtender Knopf pro Bildschirm

## Welt
- Orte: Trainerbüro (Karten auf Stadionblau), Spieltag (Anzeigetafel oben, Ticker links, Konferenz rechts), Saisonende (Tafel in der Mitte)
- Positionen behalten ihre Farben: TW gelb, AB blau, MF grün, ST rot
- Vereinswappen werden aus den Vereinsfarben gezeichnet (Schild mit Schrägstreifen)
- Zeitung ist bewusst anders: Papierton und Serifenschrift, wie ein Blatt auf dem Schreibtisch

## Oberfläche (Vorgaben für ui-design)
- Schrift: Barlow (Text, Knöpfe), Barlow Condensed (Zahlen, Überschriften, Anzeigetafel), beide SIL OFL, Dateien in assets/schrift/
- Knopfarten: haupt (Limette gefüllt), zweit (Fläche mit Limetten-Umriss, für Aktionen in Listen), wahl (ausgewählt), flaeche (normal), gefahr (Rot)
- Reiterleiste unten mit gezeichneten Symbolen, Zähler als Kreis oben rechts am Symbol

## Prompt-Baustein (falls später Bilder entstehen)
"flat vector illustration, night football stadium under floodlights, deep navy blue palette with lime green accents, soft light cone from top right, clean shapes, no text, no logos"

## Nie
- Text im Bild, echte Vereine, Logos oder Trikots echter Marken, Stil eines bestehenden Spiels

## Entscheidungen
- 2026-12-20 · Route „Flutlicht“ gewählt (aus drei Routen) · moderner Look, gute Lesbarkeit auf dem Handy, ohne Bilddateien machbar
- 2026-12-20 · Rot für Gefahr-Knöpfe auf #d13f45 abgedunkelt · weiße Schrift erreicht so Kontrast 4,7
- 2026-12-20 · Comic-Bilder (KI, Gemini) für besondere Momente, zuerst Kabine zur Halbzeit in drei Ligastufen und drei Stimmungen · erste Fassung mit hellem Rahmen (am 21.12. ersetzt)
- 2026-12-21 · Comic-Bilder ohne Rahmen, Farben ins Stadionblau gezogen (Schatten nach #0a1220, leichter Blauschleier, weniger Sättigung), Ränder weich in die Kartenfarbe #14223a ausgeblendet · heller Comic-Rahmen und warme Farben wirkten aufgeklebt. Prompt-Zusatz für neue Bilder: "No frame, no border, full bleed. Night-time floodlight mood, cool dark navy blue shadows (#0a1220), muted colours, a single lime green accent (#c8f03c)."
