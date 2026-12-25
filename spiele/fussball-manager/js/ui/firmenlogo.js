// Logo eines Sponsors: farbiges Schild mit dem gemalten Zeichen der Branche, gezeichnet auf eine Leinwand und je Größe gemerkt.
// Licht kommt wie bei Wappen und Symbolen von links oben.
import { FIRMEN, FIRMENZEICHEN } from '../daten/sponsoren.js';
import { brancheVon } from '../kern/sponsoren.js';
import { malFeld, SPONSOREN_BOGEN } from './bogen.js';
import { SCHAERFE } from './thema.js';

// g = Kantenlänge in Spielpixeln, x und y = Mitte
export function firmenlogo(s, x, y, name, g = 64) {
  const branche = brancheVon(name), [, farbe, zeichen] = FIRMEN[branche] ?? ['', '#5b6d8b', 'umbrella'], px = Math.round(g * SCHAERFE), feld = Math.ceil(px * 1.16), nr = Object.keys(FIRMEN).indexOf(branche),
    bogen = nr >= 0 && s.textures.exists(SPONSOREN_BOGEN) ? s.textures.get(SPONSOREN_BOGEN).getSourceImage() : null, key = `firma-${branche}-${px}${bogen ? '-bild' : ''}`;
  if (!s.textures.exists(key)) {
    const t = s.textures.createCanvas(key, feld, feld), c = t.context, schild = new Path2D(), motiv = new Path2D();
    schild.roundRect(-50, -50, 100, 100, 22);
    motiv.addPath(new Path2D(FIRMENZEICHEN[zeichen]), new DOMMatrix().scale(0.27).translate(-128, -128));
    c.setTransform(px / 100, 0, 0, px / 100, feld / 2, feld / 2);
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = px * 0.06; c.shadowOffsetY = px * 0.03; c.fillStyle = farbe; c.fill(schild); c.restore();
    const licht = c.createLinearGradient(-30, -50, 30, 50); licht.addColorStop(0, 'rgba(255,255,255,.28)'); licht.addColorStop(0.55, 'rgba(255,255,255,0)'); licht.addColorStop(1, 'rgba(0,0,0,.24)');
    c.fillStyle = licht; c.fill(schild);
    c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.roundRect(-44, -44, 88, 88, 17); c.stroke();
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = px * 0.04; c.shadowOffsetY = px * 0.02;
    if (bogen) malFeld(c, bogen, nr, 0, 0, 82); else { c.fillStyle = '#ffffff'; c.fill(motiv); }
    c.restore();
    t.refresh();
  }
  const bild = s.add.image(x, y, key).setDisplaySize(feld / SCHAERFE, feld / SCHAERFE); bild.firma = name;
  return bild;
}
