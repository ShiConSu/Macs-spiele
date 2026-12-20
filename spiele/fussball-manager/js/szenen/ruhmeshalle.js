// Oberfläche der Ruhmeshalle im Reiter „Tabelle“: Rekorde mit Trainerbilanz und Bestenliste, Erfolge als Sammelkarten.
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich ab Höhe y.
import { text, tafel, kuerze } from '../ui.js';
import { ERFOLGE, REKORDE } from '../daten/erfolge.js';
import { vereinsDaten } from '../kern/liga.js';
import { rekorde, trainerBilanz, bestenliste, erfolgeAnzahl } from '../kern/rekorde.js';

const UNTEN = 632, GOLD = 0xf2c230;
// Text auf eine Breite in Pixeln kürzen (Namen sind unterschiedlich lang)
function passend(t, breite) {
  let inhalt = t.text;
  while (t.width > breite && inhalt.length > 4) { inhalt = inhalt.slice(0, -2).trimEnd(); t.setText(inhalt + '…'); }
  return t;
}

export function zeichneRekorde(sz, y) {
  const s = sz.stand, r = rekorde(s), h = UNTEN - y;
  sz.rein(tafel(sz, 16, y, 760, h), tafel(sz, 792, y, 472, h));
  sz.rein(text(sz, 32, y + 10, 'Rekorde', 26, '#ffffff', { fontStyle: 'bold' }));
  sz.rein(text(sz, 760, y + 14, 'neu in dieser Saison = gelb', 22, '#9fb8a6').setOrigin(1, 0));
  const einVerein = REKORDE.every(([k]) => !r.liste[k] || r.liste[k].verein === s.eigen);
  const datum = e => (einVerein ? String(e.saison) : `${e.saison} · ${vereinsDaten(e.verein).kurz}`);
  REKORDE.forEach(([k, titel], i) => {
    const yy = y + 66 + i * 39, e = r.liste[k], neu = e && e.saison === s.saison;
    sz.rein(text(sz, 32, yy, titel, 22, '#9fb8a6').setOrigin(0, 0.5));
    const d = e ? sz.rein(text(sz, 760, yy, datum(e), 22, '#9fb8a6').setOrigin(1, 0.5)) : null;
    sz.rein(passend(text(sz, 296, yy, e ? e.info : '–', 24, neu ? '#f2c230' : '#ffffff').setOrigin(0, 0.5), 760 - (d ? d.width + 16 : 0) - 296));
  });

  // Rechts: Trainerbilanz und Bestenliste
  const b = trainerBilanz(s), x = 808;
  sz.rein(text(sz, x, y + 10, 'Deine Trainerbilanz', 26, '#ffffff', { fontStyle: 'bold' }));
  const zeilen = [
    `${b.sp} Pflichtspiele: ${b.s} S · ${b.u} U · ${b.n} N`,
    `Tore ${b.tf}:${b.tg} · Siegquote ${b.sp ? Math.round(100 * b.s / b.sp) : 0} %`,
    `Meister ${b.meister} · Aufstiege ${b.aufstiege} · Pokal ${b.pokale}`,
    `${b.saisons} ${b.saisons === 1 ? 'Saison' : 'Saisons'} · ${b.vereine} ${b.vereine === 1 ? 'Verein' : 'Vereine'} · Erfolge ${erfolgeAnzahl(s)}/${ERFOLGE.length}`
  ];
  zeilen.forEach((z, i) => sz.rein(text(sz, x, y + 54 + i * 34, z, 22, '#e1f0e1')));
  sz.rein(text(sz, x, y + 200, 'Bestenliste (Ligaspiele für dich)', 22, '#9fb8a6'));
  const tore = bestenliste(s, 'tore', 4), spiele = bestenliste(s, 'spiele', 1)[0];
  if (!tore.length && !spiele) sz.rein(text(sz, x, y + 236, 'Noch keine Einträge. Das ändert der erste Spieltag.', 22, '#cfe3d4', { wordWrap: { width: 440 } }));
  tore.forEach((z, i) => {
    const yy = y + 246 + i * 38;
    sz.rein(passend(text(sz, x, yy, `${i + 1}. ${z.name}`, 24, '#ffffff').setOrigin(0, 0.5), 250));
    sz.rein(text(sz, 1248, yy, `${z.tore} Tore · ${z.spiele} Sp.`, 22, '#f2c230').setOrigin(1, 0.5));
  });
  if (spiele) sz.rein(text(sz, x, y + 412, `Die meisten Einsätze: ${kuerze(spiele.name, 16)} (${spiele.spiele})`, 22, '#cfe3d4'));
}

export function zeichneErfolge(sz, y) {
  const s = sz.stand, r = rekorde(s);
  sz.rein(tafel(sz, 16, y, 1248, UNTEN - y));
  sz.rein(text(sz, 32, y + 8, `Erfolge: ${erfolgeAnzahl(s)} von ${ERFOLGE.length}`, 26, '#ffffff', { fontStyle: 'bold' }));
  sz.rein(text(sz, 1248, y + 12, 'Zum Sammeln, ohne Prämie', 22, '#9fb8a6').setOrigin(1, 0));
  const spalten = 3, bk = 404, hk = 62;
  ERFOLGE.forEach((e, i) => {
    const sx = 26 + (i % spalten) * (bk + 8), sy = y + 50 + Math.floor(i / spalten) * (hk + 6), da = r.erfolge[e.id] !== undefined;
    sz.rein(sz.add.rectangle(sx, sy, bk, hk, da ? GOLD : 0xffffff, da ? 0.16 : 0.04).setOrigin(0).setStrokeStyle(2, da ? GOLD : 0xffffff, da ? 0.8 : 0.12));
    sz.rein(sz.add.circle(sx + 30, sy + hk / 2, 20, da ? GOLD : 0x444b47), text(sz, sx + 30, sy + hk / 2, da ? '★' : '?', 24, da ? '#0f1a14' : '#9fb8a6', { fontStyle: 'bold' }).setOrigin(0.5));
    sz.rein(text(sz, sx + 60, sy + 4, e.name, 24, da ? '#ffffff' : '#cfe3d4', { fontStyle: 'bold' }));
    if (da) sz.rein(text(sz, sx + bk - 10, sy + 6, String(r.erfolge[e.id]), 22, '#f2c230').setOrigin(1, 0));
    sz.rein(text(sz, sx + 60, sy + 33, e.text, 22, da ? '#e1f0e1' : '#9fb8a6'));
  });
}
