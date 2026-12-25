// Oberfläche der Ruhmeshalle im Bereich „Liga“: Rekorde mit Trainerbilanz und Bestenliste, Erfolge als Sammelkarten.
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { text, fett, zahl, tafel, passend, INHALT, T, F } from '../ui.js';
import { ERFOLGE, REKORDE } from '../daten/erfolge.js';
import { vereinsDaten } from '../kern/liga.js';
import { wirkungText } from '../kern/medien.js';
import { trainer, anrede } from '../kern/trainer.js';
import { polaroid } from '../ui/fest.js';
import { rekorde, trainerBilanz, bestenliste, erfolgeAnzahl } from '../kern/rekorde.js';

const { x: X, y: Y, b: B, h: H, r: R } = INHALT;

export function zeichneRekorde(sz) {
  const s = sz.stand, r = rekorde(s), lb = 760, x = X + lb + 16, b = R - x;
  sz.rein(tafel(sz, X, Y, lb, H), tafel(sz, x, Y, b, H));
  const einVerein = REKORDE.every(([k]) => !r.liste[k] || r.liste[k].verein === s.eigen);
  REKORDE.forEach(([k, titel], i) => {
    const m = Y + 24 + i * 34, e = r.liste[k], neu = e && e.saison === s.saison;
    if (i % 2 === 0) sz.rein(sz.add.rectangle(X + 10, m, lb - 20, 32, F.flaeche).setOrigin(0, 0.5).setRounded(6));
    sz.rein(passend(text(sz, X + 24, m, titel, 28, T.text2).setOrigin(0, 0.5), 260));
    const d = e ? sz.rein(text(sz, X + lb - 24, m, (einVerein ? '' : vereinsDaten(e.verein).kurz + ' ') + e.saison, 28, neu ? T.gelb : T.leise).setOrigin(1, 0.5)) : null;
    sz.rein(passend(text(sz, X + 296, m, e ? e.info : 'noch offen', 28, e ? T.text : T.leise).setOrigin(0, 0.5), lb - 24 - (d ? d.width + 16 : 0) - 296));
  });
  // Rechts: Trainerbilanz und Bestenliste
  const z = trainerBilanz(s);
  sz.rein(passend(fett(sz, x + 24, Y + 32, trainer(s) ? `Bilanz ${trainer(s).name}` : 'Deine Bilanz', 36).setOrigin(0, 0.5), b - 150), text(sz, R - 24, Y + 32, z.saisons ? `${z.saisons} ${z.saisons === 1 ? 'Saison' : 'Saisons'}` : 'Erste Saison', 24, T.text2).setOrigin(1, 0.5));
  [[z.s, 'Siege'], [z.u, 'Remis'], [z.n, 'Niederl.'], [`${z.sp ? Math.round(100 * z.s / z.sp) : 0} %`, 'Quote']].forEach(([w, n], i) => {
    const m = x + 24 + (b - 48) * (i + 0.5) / 4;
    sz.rein(zahl(sz, m, Y + 84, String(w), 60).setOrigin(0.5), text(sz, m, Y + 126, n, 24, T.leise).setOrigin(0.5));
  });
  sz.rein(text(sz, x + 24, Y + 176, `Meister ${z.meister}, Aufstiege ${z.aufstiege}, Pokale ${z.pokale}`, 28, T.text2).setOrigin(0, 0.5), text(sz, x + 24, Y + 204, `Tore ${z.tf}:${z.tg}`, 28, T.text2).setOrigin(0, 0.5));
  const tore = bestenliste(s, 'tore', 8), spiele = bestenliste(s, 'spiele', 1)[0];
  sz.rein(fett(sz, x + 24, Y + 256, 'Deine besten Torjäger', 36).setOrigin(0, 0.5));
  if (!tore.length) sz.rein(text(sz, x + 24, Y + 292, 'Noch keine Tore.', 28, T.text2).setOrigin(0, 0.5));
  tore.forEach((t, i) => {
    const m = Y + 292 + i * 30;
    sz.rein(passend(text(sz, x + 24, m, `${i + 1}. ${t.name}`, 28).setOrigin(0, 0.5), 230), text(sz, R - 24, m, `${t.tore} in ${t.spiele} Spielen`, 28, T.text2).setOrigin(1, 0.5));
  });
  if (spiele) sz.rein(passend(text(sz, x + 24, Y + H - 30, `Meiste Spiele: ${spiele.name} (${spiele.spiele})`, 24, T.leise).setOrigin(0, 0.5), b - 48));
}

export function zeichneErfolge(sz) {
  const s = sz.stand, r = rekorde(s), bk = (B - 48 - 36) / 4, hk = 92;
  sz.rein(tafel(sz, X, Y, B, H));
  sz.rein(fett(sz, X + 24, Y + 30, `${erfolgeAnzahl(s)} von ${ERFOLGE.length} Erfolgen geschafft`, 36).setOrigin(0, 0.5), text(sz, X + 24, Y + 56, 'Jeder Erfolg bringt einmal eine Belohnung.', 28, T.text2).setOrigin(0, 0.5));
  sz.blaettern('erfolge', ERFOLGE, 20, R - 12, Y + 36).forEach((e, i) => {
    const x = X + 24 + (i % 4) * (bk + 12), y = Y + 84 + Math.floor(i / 4) * (hk + 8), da = r.erfolge[e.id] !== undefined;
    sz.rein(sz.add.rectangle(x, y, bk, hk, da ? F.flaecheHoch : F.flaeche).setOrigin(0).setRounded(10));
    sz.rein(sz.add.circle(x + 26, y + 26, 13, da ? F.gut : F.spur), fett(sz, x + 26, y + 26, da ? '✓' : '?', 24, da ? T.akzentText : T.leise).setOrigin(0.5));
    sz.rein(passend(fett(sz, x + 48, y + 26, anrede(s, e.name), 28, da ? T.text : T.text2).setOrigin(0, 0.5), bk - (da ? 110 : 64)));
    if (da) sz.rein(text(sz, x + bk - 14, y + 26, String(r.erfolge[e.id]), 24, T.leise).setOrigin(1, 0.5));
    sz.rein(passend(text(sz, x + 14, y + 54, anrede(s, e.text), 24, T.text2).setOrigin(0, 0.5), bk - 28), passend(text(sz, x + 14, y + 76, wirkungText(s, e.belohnung), 24, da ? T.leise : T.gut).setOrigin(0, 0.5), bk - 28));
  });
}

// Fotos der Feiern (Aufstiege, Titel, Pokalsiege), neueste zuerst
export function zeichneFotos(sz) {
  const album = [...(sz.stand.album ?? [])].reverse(), bk = 288, hk = 252;
  sz.rein(tafel(sz, X, Y, B, H));
  if (!album.length) { sz.rein(fett(sz, X + B / 2, Y + H / 2 - 20, 'Hier hängen bald deine schönsten Momente', 36).setOrigin(0.5), text(sz, X + B / 2, Y + H / 2 + 20, 'Von jedem Aufstieg, jeder Meisterschaft und jedem Pokalsieg bleibt ein Foto.', 28, T.text2).setOrigin(0.5)); return; }
  sz.rein(fett(sz, X + 24, Y + 30, album.length === 1 ? '1 Foto' : `${album.length} Fotos`, 36).setOrigin(0, 0.5));
  sz.blaettern('fotos', album, 8, R - 12, Y + 30).forEach((f, i) => sz.rein(polaroid(sz, X + 24 + (i % 4) * (bk + 16), Y + 60 + Math.floor(i / 4) * (hk + 12), bk, hk, f)));
}
