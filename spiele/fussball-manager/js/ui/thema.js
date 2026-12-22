// Farben und Schrift im Stil „Flutlicht“. Quelle ist stil/palette.json; Werte hier gleich halten.
// T = Textfarben (Zeichenketten), F = Flächenfarben (Zahlen), K = Knopfarten.
export const T = {
  text: '#eef3ff', text2: '#c9d6ea', leise: '#9db0cd', grund: '#0a1220',
  akzent: '#c8f03c', akzentText: '#0b1220', blau: '#3ec5ff',
  gut: '#7ce39a', gelb: '#ffcf4a', schlecht: '#ff7a6b'
};
export const F = {
  grund: 0x0a1220, nacht: 0x070c15, karte: 0x14223a, karteRand: 0x8cb4ff, flaeche: 0x1b2b45, flaecheHoch: 0x243756,
  akzent: 0xc8f03c, blau: 0x3ec5ff, gut: 0x7ce39a, gelb: 0xffcf4a, schlecht: 0xff7a6b, gefahr: 0xd13f45,
  gesperrt: 0x1b2b45, gegner: 0x8d74b8, spur: 0x33435c, rasen1: 0x1d6b3f, rasen2: 0x1a6039, leise: 0x9db0cd, weiss: 0xffffff
};
// Knopfarten: haupt = die eine wichtigste Aktion des Bildschirms (Limette), flaeche = alle anderen Aktionen,
// wahl = gerade ausgewählt (Limetten-Umriss), gefahr = löschen, ablehnen, „Sicher?“.
export const K = { haupt: 'haupt', wahl: 'wahl', flaeche: 'flaeche', gefahr: 'gefahr' };
export const SCHRIFT = 'Barlow, system-ui, -apple-system, "Segoe UI", sans-serif';
export const SCHRIFT_ZAHL = '"Barlow Condensed", Barlow, system-ui, sans-serif';
export const RADIUS = 12, KNOPF_RADIUS = 8;

// Schärfe: Auf großen oder hochauflösenden Bildschirmen zeichnet das Spiel intern doppelt so fein (2 × 1280 × 720)
// und verkleinert dann, statt ein kleines Bild hochzuziehen. Das hält Schrift und Linien scharf.
export const SCHAERFE = (() => {
  if (typeof window === 'undefined') return 1;
  const px = Math.max(screen.width, screen.height) * (window.devicePixelRatio || 1);
  return px > 1500 ? 2 : 1;
})();
// Großer Bildschirm zuerst (Entscheidung vom 22.12.2026): vier Schriftgrößen Klein 16, Text 18, Titel 24, Anzeige 56.
// Im Code stehen die Stufen als 24 (klein), 28 (text), 36 (titel) und 84 (anzeige); jede Angabe rastet auf ihre Stufe ein.
// Zurück zum Handy-Maß: hier wieder 24/28/36/84 eintragen.
export const SCHRIFT_STUFEN = { klein: 16, text: 18, titel: 24, anzeige: 56 };
export const schriftGroesse = g => (g <= 25 ? SCHRIFT_STUFEN.klein : g <= 31 ? SCHRIFT_STUFEN.text : g <= 59 ? SCHRIFT_STUFEN.titel : SCHRIFT_STUFEN.anzeige);
// Raster für den großen Bildschirm: Knopfhöhe, Listenzeile, Abstand
export const KNOPF_H = 40, ZEILE_H = 30, LUECKE = 8;
