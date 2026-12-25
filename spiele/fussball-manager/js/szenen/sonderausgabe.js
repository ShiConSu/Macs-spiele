// Sonderausgabe der Lokalzeitung zum Saisonende: Aufmacher mit Bild, darunter Spieler der Saison, Tor der Saison und Abschiede.
// sz braucht stand und rein(). Inhalt: kern/saisonfinale.js, Texte: daten/saisonfinale.js, Satz und Farben wie in zeitung.js.
import { passend } from '../ui.js';
import { ZEITUNG } from '../daten/medien.js';
import { festbildName } from '../ui/fest.js';
import { talentName } from '../ui/talentkopf.js';
import { stufeVon, ligaName } from '../kern/liga.js';
import { sonderausgabe } from '../kern/saisonfinale.js';
import { satz, titelSatz, druck, ausschnitt, artikelText, KOPF, GRAU, GRUEN, ROT } from './zeitung.js';

export function zeichneSonderausgabe(sz, x, y, b, h) {
  const st = sz.stand, a = sz.ausgabe ??= sonderausgabe(st), l = x + 24, r = x + b - 24, w = r - l, unten = y + h - 16;
  sz.rein(sz.add.image(x, y, 'zeitung_papier').setOrigin(0).setDisplaySize(b, h));
  const g = sz.rein(sz.add.graphics()), strich = (x1, y1, x2, y2, d = 1, alpha = 0.45) => g.lineStyle(d, 0x1d1a14, alpha).lineBetween(x1, y1, x2, y2);
  // Kopf
  satz(sz, x + b / 2, y + 34, ZEITUNG, 42, { fontFamily: KOPF, padding: { x: 6, y: 6 } }).setOrigin(0.5);
  g.fillStyle(GRUEN, 1).fillRect(l, y + 62, w, 24);
  satz(sz, l + 10, y + 74, `Sonderausgabe zur Saison ${st.saison}`, 16, { color: '#f8f2e2', fontStyle: 'bold' }).setOrigin(0, 0.5); satz(sz, r - 10, y + 74, ligaName(st), 15, { color: '#f8f2e2' }).setOrigin(1, 0.5);
  // Aufmacher: Schlagzeile, Bild, Artikel
  let gr = 38; const titel = titelSatz(sz, l, y + 92, a.titel, gr); while (titel.width > w && gr > 26) titel.setFontSize(gr -= 1);
  const oben = titel.y + titel.height + 6, mitte = y + 366, fb = 420, fh = mitte - 30 - oben, bild = festbildName(a.bild, stufeVon(st));
  if (sz.textures.exists(bild)) druck(sz, 'sonderfoto', l, oben, fb, fh, JSON.stringify([bild, Math.round(fh)]), (c, cw, ch) => ausschnitt(sz, c, cw, ch, bild, 0.1, 0.72));
  g.lineStyle(1, 0x1d1a14, 0.8).strokeRect(l, oben, fb, fh);
  passend(satz(sz, l, mitte - 26, a.zeile, 15, { fontStyle: 'italic', color: GRAU }), fb);
  artikelText(sz, l + fb + 20, oben, w - fb - 20, a.text);
  // Unten drei Spalten
  strich(l, mitte, r, mitte, 2, 0.8);
  const luecke = 28, sb = (w - 2 * luecke) / 3, sx = i => l + i * (sb + luecke), kopf = (i, t) => satz(sz, sx(i), mitte + 10, t, 16, { fontStyle: 'bold', color: ROT });
  strich(sx(1) - luecke / 2, mitte + 12, sx(1) - luecke / 2, unten); strich(sx(2) - luecke / 2, mitte + 12, sx(2) - luecke / 2, unten);
  const block = (i, name, zeilen, text) => {
    if (name) passend(titelSatz(sz, sx(i), mitte + 32, name, 24), sb);
    zeilen.forEach((z, k) => passend(satz(sz, sx(i), mitte + 64 + k * 19, z, 15, { fontStyle: 'bold', color: GRAU }), sb));
    satz(sz, sx(i), mitte + (name ? 70 + zeilen.length * 19 : 36), text, 16, { wordWrap: { width: sb }, lineSpacing: 1 });
  };
  kopf(0, 'Spieler der Saison');
  const s = a.spieler;
  if (s) {
    const kopfbild = s.kopf !== undefined && sz.textures.exists(talentName(s.kopf)) ? talentName(s.kopf) : '';
    block(0, s.name, [`${{ TW: 'Tor', AB: 'Abwehr', MF: 'Mittelfeld', ST: 'Sturm' }[s.pos]}, ${s.alter} Jahre`], s.text);
    if (kopfbild) { druck(sz, 'sonderkopf', sx(0) + sb - 60, unten - 60, 60, 60, kopfbild, (c, cw, ch) => { c.fillStyle = '#d9e3cf'; c.fillRect(0, 0, cw, ch); ausschnitt(sz, c, cw, ch, kopfbild, 0, 0.3); }); g.strokeRect(sx(0) + sb - 60, unten - 60, 60, 60); }
  } else block(0, '', [], 'Die Jury konnte sich auf niemanden einigen.');
  kopf(1, 'Tor der Saison'); block(1, a.tor.name, a.tor.zeilen, a.tor.text);
  kopf(2, 'Abschiede');
  if (a.bleiben) block(2, '', [], a.bleiben);
  const zeigen = a.abschiede.length > 3 ? 2 : a.abschiede.length;
  a.abschiede.slice(0, zeigen).forEach((p, i) => {
    const py = mitte + 34 + i * 62;
    [[p.name, 17, { fontStyle: 'bold' }], [p.text, 15, {}], [p.bilanz, 15, { color: GRAU }]].forEach(([inhalt, px, o], k) => passend(satz(sz, sx(2), py + (k ? 3 + k * 18 : 0), inhalt, px, o), sb));
  });
  if (a.abschiede.length > zeigen) satz(sz, sx(2), mitte + 34 + zeigen * 62, a.mehr(a.abschiede.length - zeigen), 16, { fontStyle: 'italic', color: GRAU });
}
