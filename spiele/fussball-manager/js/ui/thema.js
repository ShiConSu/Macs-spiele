// Farben und Schrift im Stil „Flutlicht“. Quelle ist stil/palette.json; Werte hier gleich halten.
// T = Textfarben (Zeichenketten), F = Flächenfarben (Zahlen), K = Knopfarten.
export const T = {
  text: '#eef3ff', text2: '#c9d6ea', leise: '#8fa3c2', grund: '#0a1220',
  akzent: '#c8f03c', akzentText: '#0b1220', blau: '#3ec5ff',
  gut: '#7ce39a', gelb: '#ffcf4a', schlecht: '#ff7a6b'
};
export const F = {
  grund: 0x0a1220, nacht: 0x070c15, karte: 0x14223a, karteRand: 0x8cb4ff, flaeche: 0x1b2b45, flaecheHoch: 0x243756,
  akzent: 0xc8f03c, blau: 0x3ec5ff, gut: 0x7ce39a, gelb: 0xffcf4a, schlecht: 0xff7a6b, gefahr: 0xd13f45,
  gesperrt: 0x2a3446, rasen1: 0x1d6b3f, rasen2: 0x1a6039, leise: 0x8fa3c2, weiss: 0xffffff
};
// Knopfarten: haupt = wichtigste Aktion (Limette), zweit = Aktion in Listen, wahl = ausgewählt, flaeche = normal, gefahr = löschen/ablehnen.
export const K = { haupt: 'haupt', zweit: 'zweit', wahl: 'wahl', flaeche: 'flaeche', gefahr: 'gefahr' };
export const SCHRIFT = 'Barlow, system-ui, -apple-system, "Segoe UI", sans-serif';
export const SCHRIFT_ZAHL = '"Barlow Condensed", Barlow, system-ui, sans-serif';
export const RADIUS = 14;

// Schärfe: Auf großen oder hochauflösenden Bildschirmen zeichnet das Spiel intern doppelt so fein (2 × 1280 × 720)
// und verkleinert dann, statt ein kleines Bild hochzuziehen. Das hält Schrift und Linien scharf.
export const SCHAERFE = (() => {
  if (typeof window === 'undefined') return 1;
  const px = Math.max(screen.width, screen.height) * (window.devicePixelRatio || 1);
  return px > 1500 ? 2 : 1;
})();
// Schriftgrößen werden zentral etwas verkleinert (Faktor), nie unter die Untergrenze.
export const SCHRIFT_FAKTOR = 0.9, SCHRIFT_MIN = 20;

// Art oder Zahl in eine Flächenfarbe übersetzen (für Tippflächen und Balken).
export const farbeVon = f => (typeof f === 'number' ? f : { haupt: F.akzent, zweit: F.flaeche, wahl: F.akzent, flaeche: F.flaeche, gefahr: F.gefahr }[f] ?? F.flaeche);
