// Oberfläche der Ruhmeshalle im Bereich „Liga“: Rekorde mit Trainerbilanz und Bestenliste, Erfolge als Sammelkarten.
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { text, fett, zahl, tafel, passend, INHALT, T, F } from '../ui.js';
import { ERFOLGE, REKORDE } from '../daten/erfolge.js';
import { vereinsDaten } from '../kern/liga.js';
import { wirkungText } from '../kern/medien.js';
import { rekorde, trainerBilanz, bestenliste, erfolgeAnzahl } from '../kern/rekorde.js';

const { x: X, y: Y, b: B, h: H, r: R } = INHALT;

export function zeichneRekorde(sz) {
  const s = sz.stand, r = rekorde(s), lb = 760, x = X + lb + 16, b = R - x;
  sz.rein(tafel(sz, X, Y, lb, H), tafel(sz, x, Y, b, H));
  const einVerein = REKORDE.every(([k]) => !r.liste[k] || r.liste[k].verein === s.eigen);
  REKORDE.forEach(([k, titel], i) => {
    const m = Y + 32 + i * 50, e = r.liste[k], neu = e && e.saison === s.saison;
    if (i % 2 === 0) sz.rein(sz.add.rectangle(X + 12, m, lb - 24, 48, F.flaeche).setOrigin(0, 0.5).setRounded(12));
    sz.rein(passend(text(sz, X + 24, m, titel, 24, T.text2).setOrigin(0, 0.5), 260));
    const d = e ? sz.rein(text(sz, X + lb - 24, m, (einVerein ? '' : vereinsDaten(e.verein).kurz + ' ') + e.saison, 24, neu ? T.gelb : T.leise).setOrigin(1, 0.5)) : null;
    sz.rein(passend(text(sz, X + 296, m, e ? e.info : 'noch offen', 24, e ? T.text : T.leise).setOrigin(0, 0.5), lb - 24 - (d ? d.width + 16 : 0) - 296));
  });
  // Rechts: Trainerbilanz und Bestenliste
  const z = trainerBilanz(s);
  sz.rein(fett(sz, x + 24, Y + 36, 'Deine Bilanz', 28).setOrigin(0, 0.5), text(sz, R - 24, Y + 36, z.saisons ? `${z.saisons} ${z.saisons === 1 ? 'Saison' : 'Saisons'}` : 'Erste Saison', 24, T.text2).setOrigin(1, 0.5));
  [[z.s, 'Siege'], [z.u, 'Remis'], [z.n, 'Niederl.'], [`${z.sp ? Math.round(100 * z.s / z.sp) : 0} %`, 'Quote']].forEach(([w, n], i) => {
    const m = x + 24 + (b - 48) * (i + 0.5) / 4;
    sz.rein(zahl(sz, m, Y + 92, String(w), 36).setOrigin(0.5), text(sz, m, Y + 128, n, 24, T.leise).setOrigin(0.5));
  });
  sz.rein(text(sz, x + 24, Y + 176, `Meister ${z.meister}, Aufstiege ${z.aufstiege}, Pokale ${z.pokale}`, 24, T.text2).setOrigin(0, 0.5), text(sz, x + 24, Y + 210, `Tore ${z.tf}:${z.tg}`, 24, T.text2).setOrigin(0, 0.5));
  const tore = bestenliste(s, 'tore', 4), spiele = bestenliste(s, 'spiele', 1)[0];
  sz.rein(fett(sz, x + 24, Y + 266, 'Deine besten Torjäger', 28).setOrigin(0, 0.5));
  if (!tore.length) sz.rein(text(sz, x + 24, Y + 310, 'Noch keine Tore.', 24, T.text2).setOrigin(0, 0.5));
  tore.forEach((t, i) => {
    const m = Y + 312 + i * 40;
    sz.rein(passend(text(sz, x + 24, m, `${i + 1}. ${t.name}`, 24).setOrigin(0, 0.5), 230), text(sz, R - 24, m, `${t.tore} in ${t.spiele} Spielen`, 24, T.text2).setOrigin(1, 0.5));
  });
  if (spiele) sz.rein(passend(text(sz, x + 24, Y + H - 30, `Meiste Spiele: ${spiele.name} (${spiele.spiele})`, 24, T.leise).setOrigin(0, 0.5), b - 48));
}

export function zeichneErfolge(sz) {
  const s = sz.stand, r = rekorde(s), bk = (B - 48 - 24) / 3, hk = 128;
  sz.rein(tafel(sz, X, Y, B, H));
  sz.rein(fett(sz, X + 24, Y + 34, `${erfolgeAnzahl(s)} von ${ERFOLGE.length} Erfolgen geschafft`, 28).setOrigin(0, 0.5), text(sz, X + 24, Y + 66, 'Jeder Erfolg bringt einmal eine Belohnung.', 24, T.text2).setOrigin(0, 0.5));
  sz.blaettern('erfolge', ERFOLGE, 9, R - 12, Y + 48).forEach((e, i) => {
    const x = X + 24 + (i % 3) * (bk + 12), y = Y + 96 + Math.floor(i / 3) * (hk + 8), da = r.erfolge[e.id] !== undefined;
    sz.rein(sz.add.rectangle(x, y, bk, hk, da ? F.flaecheHoch : F.flaeche).setOrigin(0).setRounded(16));
    sz.rein(sz.add.circle(x + 36, y + 32, 20, da ? F.gut : F.spur), fett(sz, x + 36, y + 32, da ? '✓' : '?', 28, da ? T.akzentText : T.leise).setOrigin(0.5));
    sz.rein(passend(fett(sz, x + 68, y + 32, e.name, 28, da ? T.text : T.text2).setOrigin(0, 0.5), bk - (da ? 146 : 82)));
    if (da) sz.rein(text(sz, x + bk - 16, y + 32, String(r.erfolge[e.id]), 24, T.leise).setOrigin(1, 0.5));
    sz.rein(passend(text(sz, x + 18, y + 72, e.text, 24, T.text2).setOrigin(0, 0.5), bk - 32), passend(text(sz, x + 18, y + 102, wirkungText(s, e.belohnung), 24, da ? T.leise : T.gut).setOrigin(0, 0.5), bk - 32));
  });
}
