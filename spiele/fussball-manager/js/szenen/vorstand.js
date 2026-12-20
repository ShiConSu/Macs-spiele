// Ansicht „Vorstand“ im Reiter Verein: Vertrauen, Ruf, Laufbahn und Angebote anderer Vereine.
import { text, knopf, tafel, balken } from '../ui.js';
import { LIGEN } from '../daten/inhalte.js';
import { KARRIERE } from '../daten.js';
import { vereinsDaten, stufeVon, platz, euro } from '../kern/liga.js';
import { karriere, pleiteGrenze, wechsleVerein, angebotAblehnen } from '../kern/karriere.js';

const UNTEN = 632;

export function zeichneVorstand(sz, y) {
  const s = sz.stand, k = karriere(s), h = UNTEN - y - 34, st = stufeVon(s);
  sz.rein(tafel(sz, 16, y, 616, h), tafel(sz, 648, y, 616, h));
  // Links: Vertrauen und Ruf
  sz.rein(text(sz, 36, y + 12, 'Vertrauen des Vorstands', 24, '#ffffff', { fontStyle: 'bold' }));
  const vf = k.vertrauen < 55 ? '#ff8a80' : k.vertrauen < 75 ? '#f2c230' : '#7fd37f'; // wie die Balkenfarbe
  sz.rein(balken(sz, 36, y + 64, 440, 22, k.vertrauen / 100), text(sz, 612, y + 64, `${k.vertrauen} / 100`, 24, vf, { fontStyle: 'bold' }).setOrigin(1, 0.5));
  sz.rein(text(sz, 36, y + 96, `Ziel: Platz ${s.ziel} in der ${LIGEN[st].kurz}` + (s.spieltag ? ` · jetzt Platz ${platz(s)}` : ''), 22, '#e1f0e1'));
  sz.rein(text(sz, 36, y + 128, `Siege bringen Vertrauen, Niederlagen kosten es. Wer weit hinter dem Ziel liegt oder ins Minus rutscht, verliert mehr. Unter ${euro(pleiteGrenze(s))} ist der Verein pleite.`, 20, '#9fb8a6', { wordWrap: { width: 576 } }));
  sz.rein(text(sz, 36, y + 214, 'Ruf als Trainer', 24, '#ffffff', { fontStyle: 'bold' }));
  sz.rein(balken(sz, 36, y + 266, 440, 22, k.ruf / 100), text(sz, 612, y + 266, `${k.ruf} / 100`, 24, '#ffffff', { fontStyle: 'bold' }).setOrigin(1, 0.5));
  sz.rein(text(sz, 36, y + 298, `Ab ${KARRIERE.rufFuerAngebot} fragen größere Vereine an, wenn eine Saison besser läuft als erwartet.`, 20, '#9fb8a6', { wordWrap: { width: 576 } }));
  // Rechts: Angebote, darunter Laufbahn
  sz.rein(text(sz, 668, y + 12, k.entlassen ? 'Sie sind entlassen' : 'Angebote anderer Vereine', 24, k.entlassen ? '#ff8a80' : '#ffffff', { fontStyle: 'bold' }));
  if (k.entlassen) sz.rein(text(sz, 668, y + 46, `${k.grund} Wählen Sie Ihren neuen Verein:`, 20, '#f2c230', { wordWrap: { width: 576 } }));
  else if (!k.angebote.length) sz.rein(text(sz, 668, y + 46, 'Zurzeit keine. Angebote kommen nach starken Spielzeiten und gelten bis zum ersten Spieltag.', 20, '#9fb8a6', { wordWrap: { width: 576 } }));
  const yA = y + (k.entlassen ? 96 : 50);
  k.angebote.forEach((id, i) => {
    const vd = vereinsDaten(id), yy = yA + i * 64, frage = sz.wechselFrage === id;
    sz.rein(text(sz, 668, yy + 4, vd.name, 22, '#ffffff', { fontStyle: 'bold' }), text(sz, 668, yy + 32, `${LIGEN[stufeVon(s, id)].kurz} · Kasse ${euro(KARRIERE.startKasse[stufeVon(s, id)])}`, 20, '#cfe3d4'));
    sz.rein(knopf(sz, k.entlassen ? 1180 : 1066, yy + 28, k.entlassen ? 156 : 140, 54, frage ? 'Sicher?' : 'Annehmen', () => annehmen(sz, id), { farbe: frage ? 0xb03a2e : 0x2f9e5b, groesse: 20 }));
    if (!k.entlassen) sz.rein(knopf(sz, 1200, yy + 28, 112, 54, 'Nein', () => ablehnen(sz, id), { farbe: 0x24352b, groesse: 20 }));
  });
  const yL = Math.max(y + 250, yA + k.angebote.length * 64 + 16);
  sz.rein(text(sz, 668, yL, 'Laufbahn', 24, '#ffffff', { fontStyle: 'bold' }));
  k.stationen.slice(-4).reverse().forEach((x, i) => sz.rein(text(sz, 668, yL + 36 + i * 30, `${x.von}${x.bis ? (x.bis > x.von ? '–' + x.bis : '') : ' bis heute'}: ${vereinsDaten(x.verein).name}`, 20, x.bis ? '#cfe3d4' : '#f2c230')));
}

// Annehmen braucht zweites Tippen. Danach beginnt das Büro beim neuen Verein (Kopfleiste und Wappen neu).
export function annehmen(sz, id) {
  if (sz.wechselFrage !== id) { sz.wechselFrage = id; sz.meldung = 'Wirklich wechseln? Kader, Kasse und Stadion des neuen Vereins übernehmen. Nochmal tippen.'; sz.neu(); return { frage: true }; }
  sz.wechselFrage = '';
  const e = wechsleVerein(sz.stand, id);
  if (!e.ok) { sz.meldung = e.grund; sz.neu(); return e; }
  sz.sichern();
  sz.scene.start('Buero', { stand: sz.stand, nr: sz.nr, bereich: 'Post' });
  return e;
}
export function ablehnen(sz, id) {
  const e = angebotAblehnen(sz.stand, id);
  sz.wechselFrage = ''; sz.meldung = e.ok ? `Abgesagt: ${vereinsDaten(id).name}.` : e.grund;
  sz.sichern(); sz.neu();
  return e;
}
