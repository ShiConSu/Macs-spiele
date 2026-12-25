// Gemalte Symbole liegen in Bögen mit acht quadratischen Feldern je Reihe: assets/bilder/symbole/.
export const WAPPEN_BOGEN = 'bogen_wappen', SPONSOREN_BOGEN = 'bogen_sponsoren';
export const SYMBOLBOEGEN = { [WAPPEN_BOGEN]: 'wappen', [SPONSOREN_BOGEN]: 'sponsoren' };
// Malt Feld nr in der Größe g mittig um x/y auf eine Leinwand
export function malFeld(c, bild, nr, x, y, g) {
  const f = bild.width / 8;
  c.imageSmoothingQuality = 'high'; c.drawImage(bild, nr % 8 * f, Math.floor(nr / 8) * f, f, f, x - g / 2, y - g / 2, g, g);
}
