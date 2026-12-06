# SARKH – Bilder ablegen

Das Spiel sucht seine Bilder hier. **Fehlt ein Bild, malt es einen Platzhalter** –
du kannst also jederzeit einzelne Bilder hinzufügen. Dateinamen genau so schreiben
(klein, ohne Umlaute).

| Ordner | Datei | Format | Inhalt |
|---|---|---|---|
| `hintergruende/` | `richtplatz.jpg` | 1920 × 1080 (16:9) | Richtplatz auf den Klippen |
| `hintergruende/` | `zisterne.jpg` | 1920 × 1080 (16:9) | Überflutete Zisterne |
| `figuren/` | `alchemist.png` | PNG, **transparenter Hintergrund**, Figur füllt die Höhe, Füße am unteren Rand | Alchemist-Händler |
| `figuren/` | `malakor.png` | wie oben | Hohepriester Malakor |
| `figuren/` | `wache.png` | wie oben | Kult-Wache |
| `figuren/` | `soeldner.png` | wie oben | Söldner (noch kein Bild vorhanden) |
| `sard/` | `sard_walk_so_f01.png` … `f08.png` | wie oben, alle Frames gleich groß | Gehzyklus Südost |
| `sard/` | `sard_walk_no_f01.png` … `f08.png` | wie oben | Gehzyklus Nordost |
| `sard/` | `sard_idle_s_f01.png` | wie oben | Stehen, Blick nach Süden |
| `items/` | `<id>.png` (z. B. `paste.png`) | PNG, quadratisch | Inventar-Symbol (optional) |

## Schon eingebaut (Stand 2026-12-06)

- `hintergruende/richtplatz.jpg` – Alchemist, Söldner, Galgen und Statue sind ins Bild gemalt, darum zeichnet das Spiel dort keine eigenen Figuren.
- `sard/sard_walk_o_f01–f08.png` – Gehzyklus nach Osten (Seitenansicht), aus einem Greenscreen-Sheet ausgeschnitten. Westen ist gespiegelt, die übrigen Richtungen nehmen vorerst die nächstliegende.

Tipp für Gemini: Sheets mit **knallgrünem Hintergrund** lassen sich sauber freistellen.

## Richtungen und Spiegeln

Kürzel: `n`, `no`, `o`, `so`, `s`, `sw`, `w`, `nw`.
Fehlt eine Richtung, nimmt das Spiel die **gespiegelte** Gegenrichtung,
sonst die nächstliegende vorhandene Richtung:
`sw` ← `so`, `nw` ← `no`, `w` ← `o`. Mit SO und NO hast du also schon vier
Richtungen. (Achtung: Gespiegelt wechselt Veyra die Seite – muss geprüft werden,
ob das stört.)

## Wichtig bei Gemini-Bildern (muss geprüft werden)

- Gemini-Bilder tragen oft ein **sichtbares Wasserzeichen**. Für den Prototyp ok,
  für eine Veröffentlichung besser zuschneiden oder neu erzeugen.
- Gemini liefert JPG **ohne Transparenz**. Figuren und Sard-Frames brauchen
  PNG mit transparentem Hintergrund (Hintergrund entfernen, z. B. in der
  macOS-Vorschau oder mit einem kostenlosen Online-Werkzeug).
- Ein Gehzyklus-Sheet (alle 8 Posen auf einem Bild) muss in **8 gleich große
  Einzelbilder** zerschnitten werden. Das kann Claude übernehmen, wenn du das
  Sheet hochlädst.
- Hotspots an das echte Bild anpassen: Spiel öffnen, Taste **H** drücken, dann
  zeigt es Klickbereiche und Mauskoordinaten. Die Zahlen stehen in `js/daten.js`.
