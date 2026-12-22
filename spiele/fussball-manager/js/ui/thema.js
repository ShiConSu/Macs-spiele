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
export const RADIUS = 20, KNOPF_RADIUS = 16;

// Schärfe: Auf großen oder hochauflösenden Bildschirmen zeichnet das Spiel intern doppelt so fein (2 × 1280 × 720)
// und verkleinert dann, statt ein kleines Bild hochzuziehen. Das hält Schrift und Linien scharf.
export const SCHAERFE = (() => {
  if (typeof window === 'undefined') return 1;
  const px = Math.max(screen.width, screen.height) * (window.devicePixelRatio || 1);
  return px > 1500 ? 2 : 1;
})();
// Vier Schriftgrößen für das ganze Spiel: Klein 24, Text 28, Titel 36, Anzeige 84.
// Jede Angabe rastet auf die nächste Stufe ein, damit nichts aus der Reihe tanzt.
export const SCHRIFT_STUFEN = { klein: 24, text: 28, titel: 36, anzeige: 84 };
export const schriftGroesse = g => (g <= 25 ? 24 : g <= 31 ? 28 : g <= 59 ? 36 : 84);
