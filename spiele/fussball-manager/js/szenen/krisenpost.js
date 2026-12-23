// Krisen in der Post: Filmplakat im Brief, das Mini-Game läuft im Mailfenster, danach steht dort das ausführliche Ergebnis.
import { text, fett, zahl, INHALT, T, F } from '../ui.js';
import { ereignisDaten, medien, entscheide } from '../kern/medien.js';
import { stufeVon, euro } from '../kern/liga.js';
import { speichern } from '../kern/speicher.js';
import { krisenOrt, filmhoehe, STREIFEN } from '../ui/lehrfilm.js';

const NOTE = { held: 'sehr gut', glimpflich: 'befriedigend', abgebrannt: 'ungenügend' };
const FARBE = { held: T.gut, glimpflich: T.gelb, abgebrannt: T.schlecht };
const ort = (sz, id) => krisenOrt(id, stufeVon(sz.stand));

// Plakat zwischen Text und Antworten, ein Klick startet den Film
export function plakat(sz, x, oben, breite, unten, los) {
  const id = medien(sz.stand).ereignis.id, wahl = ereignisDaten(id).wahl.findIndex(w => w.spiel), bild = `plakat_${id}_${ort(sz, id)}`;
  if (wahl < 0 || !sz.textures.exists(bild) || unten - oben < 110) return;
  const h = Math.min(unten - oben, breite * 0.314), i = sz.add.image(x + breite / 2, oben + (unten - oben) / 2, bild).setDisplaySize(h / 0.314, h).setInteractive({ useHandCursor: true }), s = i.scale;
  i.on('pointerover', () => i.setScale(s * 1.012)).on('pointerout', () => i.setScale(s)).on('pointerup', () => los(wahl));
  i.plakat = true; sz.rein(i);
}

// ---------- Film im Mailfenster ----------
const rahmen = b => { const h = filmhoehe(b); return { h, y: INHALT.u - 12 - h - STREIFEN }; };
export function zeichneFilmrahmen(sz, x, b) {
  const { h, y } = rahmen(b);
  sz.rein(sz.add.rectangle(x - 3, y + STREIFEN - 3, b + 6, h + 6, 0x0b0908).setOrigin(0).setRounded(10), text(sz, x + b / 2, y + STREIFEN + h / 2, 'Gleich geht es los …', 28, T.leise).setOrigin(0.5));
}
// Erst das Ergebnis entscheidet den Brief; wer vorher zurückgeht, behält die Wahl.
export function starteFilm(sz, id, sp) {
  const { stand, nr } = sz, brief = medien(stand).ereignis.nr, x = INHALT.x + 460 + 16 + 16, b = INHALT.r - x - 16, { nacht } = F;
  sz.sichern(); sz.filmLaeuft = brief; sz.neu();
  // Das Büro bleibt sichtbar, ist aber leicht abgedunkelt und reagiert nicht, bis der Film vorbei ist
  const dunkel = [sz.add.rectangle(0, 0, 1280, 100, nacht, 0.35).setOrigin(0), sz.add.rectangle(0, 100, INHALT.x + 468, 620, nacht, 0.35).setOrigin(0)];
  sz.input.enabled = false; sz.input.setDefaultCursor('default');
  const zurueck = () => {
    const film = sz.scene.get(sp.szene), kaputt = film.ladefehler;
    film.scene.stop(); dunkel.forEach(o => o.destroy()); sz.filmLaeuft = 0; sz.input.enabled = true; sz.postOffen = brief;
    if (kaputt) sz.meldung = 'Das Mini-Game lädt gerade nicht. Bitte noch einmal versuchen.';
    sz.neu();
  };
  sz.scene.launch(sp.szene, {
    fenster: { x, y: rahmen(b).y, b }, ort: ort(sz, medien(stand).ereignis.id), seed: (stand.seed ^ (stand.saison * 131 + stand.spieltag)) >>> 0,
    ergebnis: (art, bilanz) => { entscheide(stand, id, false, art, bilanz); speichern(stand, nr); }, // zählt sofort, auch wenn danach das Fenster zugeht
    fertig: zurueck, zurueck
  });
  return { ok: true, spiel: sp.szene };
}

// ---------- Ergebnis in der Mail ----------
export function zeichneErgebnis(sz, f, x, y, b) {
  const sp = ereignisDaten(f.krise).wahl.find(w => w.spiel).spiel, bild = `ergebnis_${f.krise}_${f.art}_${ort(sz, f.krise)}`, g = 232, da = sz.textures.exists(bild), l = da ? x + g + 20 : x + 12, r = x + b - 12;
  if (da) sz.rein(sz.add.image(x, y, bild).setOrigin(0).setDisplaySize(g, g));
  sz.rein(zahl(sz, l, y + 18, `${f.anteil} % ${sp.wert}`, 36, FARBE[f.art]).setOrigin(0, 0.5), fett(sz, r, y + 18, `Note: ${NOTE[f.art]}`, 28, FARBE[f.art]).setOrigin(1, 0.5));
  // Zahlen aus dem Mini-Game: Gutes grün, Schlechtes rot, eine Null bleibt grau
  const zh = Math.min(38, 190 / sp.zahlen.length);
  sp.zahlen.forEach(([name, wertung], i) => {
    const yy = y + 42 + i * zh, n = f.zahlen[i], farbe = !n ? T.leise : wertung > 0 ? T.gut : wertung < 0 ? T.schlecht : T.gelb;
    sz.rein(sz.add.rectangle(l, yy, r - l, 1, 0xffffff, 0.1).setOrigin(0), text(sz, l, yy + zh / 2, name, 28, n ? T.text2 : T.leise).setOrigin(0, 0.5), fett(sz, r, yy + zh / 2, String(n), 28, farbe).setOrigin(1, 0.5));
  });
  // Folgen für den Verein: vorher, nachher, Unterschied
  const kb = (b - 24) / 3, ky = y + g + 14, punkte = n => String(Math.round(n));
  [['Kasse', euro], ['Fans', punkte], ['Vorstand', punkte]].forEach(([name, zeige], i) => {
    const xx = x + i * (kb + 12), d = Math.round(f.nach[i] - f.vor[i]);
    sz.rein(sz.add.rectangle(xx, ky, kb, 74, F.flaeche).setOrigin(0).setRounded(8), text(sz, xx + 14, ky + 20, name, 24, T.leise).setOrigin(0, 0.5),
      zahl(sz, xx + kb - 14, ky + 24, d ? (d > 0 ? '+' : '−') + zeige(Math.abs(d)) : 'unverändert', d ? 36 : 28, d > 0 ? T.gut : d < 0 ? T.schlecht : T.leise).setOrigin(1, 0.5),
      text(sz, xx + 14, ky + 54, d ? `${zeige(f.vor[i])} → ${zeige(f.nach[i])}` : zeige(f.nach[i]), 24, T.text2).setOrigin(0, 0.5));
  });
}
