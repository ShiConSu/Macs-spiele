// Spielerakte: Laufbahn eines Spielers Saison für Saison (Verein, Einsätze, Tore, Stärke) und eine Kurve der Stärke.
// Öffnet sich als Fenster über dem Spielerprofil oder der Verhandlung und kehrt beim Schließen dorthin zurück.
// Fremde, nicht gescoutete Spieler zeigen keine Stärke: Die Akte verrät nicht mehr als der Scout.
import { text, passend, blaettern, fensterRahmen, runde1, FENSTER as W, T, F } from '../ui.js';
import { POSITIONEN } from '../daten/inhalte.js';
import { vereinsDaten, spielerVon } from '../kern/liga.js';
import { schaetzung, besitzer } from '../kern/transfer.js';
import { akteZeilen } from '../kern/rekorde.js';


function finde(stand, id) {
  for (const v of Object.values(stand.vereine)) { const s = spielerVon(v, id); if (s) return s; }
  return stand.markt.vereinslos.find(s => s.id === id) ?? null;
}

// Öffnet die Akte. Das bisherige Fenster (Profil oder Verhandlung) wird gemerkt.
export function oeffneAkte(sz, id) {
  if (!finde(sz.stand, id)) return;
  sz.fenster = { art: 'akte', id, zurueck: sz.fenster, seite: 0 };
  sz.neu();
}
export function schliesseAkte(sz) { sz.fenster = sz.fenster?.zurueck ?? null; sz.neu(); }

export function zeichneAkte(sz) {
  const st = sz.stand, f = sz.fenster, s = finde(st, f.id);
  if (!s) { sz.fenster = null; return; }
  const v = besitzer(st, s), genau = schaetzung(st, s).genau, zeilen = akteZeilen(st, s, v?.id ?? '');
  sz.rein(fensterRahmen(sz, `Laufbahn: ${s.vorname} ${s.name}`, () => schliesseAkte(sz)));
  const sp = zeilen.reduce((a, z) => a + z.spiele, 0), tore = zeilen.reduce((a, z) => a + z.tore, 0);
  sz.rein(text(sz, W.x + 32, W.y + 104, `${POSITIONEN[s.pos].name}, ${s.alter} Jahre, ${sp} ${sp === 1 ? 'Ligaspiel' : 'Ligaspiele'}, ${tore} ${tore === 1 ? 'Tor' : 'Tore'}`, 28, T.text2).setOrigin(0, 0.5));

  // Tabelle links: neueste Saison zuerst, die laufende in Gelb
  const pro = 7, seiten = Math.max(1, Math.ceil(zeilen.length / pro)); f.seite = Math.min(f.seite, seiten - 1);
  [['Saison', 32, 0], ['Verein', 128, 0], ['Spiele', 440, 1], ['Tore', 516, 1], ['Stärke', 616, 1]].forEach(([n, x, o]) => sz.rein(text(sz, W.x + x, W.y + 160, n, 24, T.leise).setOrigin(o, 0.5)));
  zeilen.slice(f.seite * pro, (f.seite + 1) * pro).forEach((z, i) => {
    const y = W.y + 204 + i * 46, farbe = z.laeuft ? T.gelb : T.text;
    sz.rein(text(sz, W.x + 32, y, String(z.saison), 28, farbe).setOrigin(0, 0.5), passend(text(sz, W.x + 128, y, z.verein ? vereinsDaten(z.verein).name : 'vereinslos', 28, farbe).setOrigin(0, 0.5), 232));
    [[z.spiele, 440], [z.tore, 516], [genau ? runde1(z.staerke) : '?', 616]].forEach(([w, x]) => sz.rein(text(sz, W.x + x, y, String(w), 28, farbe).setOrigin(1, 0.5)));
  });
  sz.rein(blaettern(sz, W.x + 616, W.u - 60, f.seite, seiten, n => { f.seite = n; sz.neu(); }));

  // Kurve rechts: Stärke über die Saisons (älteste links)
  const kx = W.x + 660, ky = W.y + 160, kb = W.b - 692, oben = ky + 50, unten = W.u - 130;
  sz.rein(text(sz, kx, ky, 'Stärke im Verlauf', 24, T.leise).setOrigin(0, 0.5));
  if (!genau) sz.rein(text(sz, kx, ky + 40, 'Unbekannt. Erst ein Scout zeigt, wie stark er ist und war.', 28, T.text2, { wordWrap: { width: kb } }));
  else {
    const pkt = [...zeilen].reverse().slice(-12), werte = pkt.map(z => z.staerke);
    const lo = Math.max(1, Math.floor(Math.min(...werte)) - 1), hi = Math.min(20, Math.ceil(Math.max(...werte)) + 1), g = sz.rein(sz.add.graphics());
    const px = i => kx + 60 + (pkt.length === 1 ? (kb - 80) / 2 : i * (kb - 80) / (pkt.length - 1)), py = w => unten - (w - lo) / Math.max(1, hi - lo) * (unten - oben);
    g.lineStyle(2, F.weiss, 0.15).lineBetween(kx + 40, oben, kx + kb, oben).lineBetween(kx + 40, unten, kx + kb, unten);
    sz.rein(text(sz, kx + 28, oben, String(hi), 24, T.leise).setOrigin(1, 0.5), text(sz, kx + 28, unten, String(lo), 24, T.leise).setOrigin(1, 0.5));
    g.lineStyle(4, F.blau, 1);
    for (let i = 1; i < pkt.length; i++) g.lineBetween(px(i - 1), py(werte[i - 1]), px(i), py(werte[i]));
    pkt.forEach((z, i) => g.fillStyle(z.laeuft ? F.gelb : F.weiss, 1).fillCircle(px(i), py(werte[i]), 7));
    sz.rein(text(sz, px(0), unten + 28, String(pkt[0].saison), 24, T.leise).setOrigin(pkt.length === 1 ? 0.5 : 0, 0.5));
    if (pkt.length > 1) sz.rein(text(sz, px(pkt.length - 1), unten + 28, String(pkt.at(-1).saison), 24, T.leise).setOrigin(1, 0.5));
  }
}
