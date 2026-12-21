import { T, F, K } from '../ui/thema.js';
// Ansicht „Vorstand“ im Reiter Verein: Vertrauen, Ruf, Laufbahn und Angebote anderer Vereine.
import { text, knopf, tafel, balken, chip } from '../ui.js';
import { LIGEN } from '../daten/inhalte.js';
import { KARRIERE, VORSTAND } from '../daten.js';
import { vereinsDaten, stufeVon, platz, euro } from '../kern/liga.js';
import { karriere, pleiteGrenze, wechsleVerein, angebotAblehnen } from '../kern/karriere.js';
import { ZIEL_ARTEN, zielArt, zielWaehlbar, zielFuer, waehleZiel, wunschText, wunschKurz, antragChance, antragMoeglich, antragBetrag, antragGestellt, antragStellen } from '../kern/vorstand.js';

const UNTEN = 632, GRAU = K.flaeche;

const ZIEL_TEXT = {
  vorsichtig: 'Leichter zu schaffen, bringt aber nur wenig Vertrauen.',
  normal: 'Der Vorstand rechnet mit diesem Platz nach Kaderstärke.',
  ehrgeizig: 'Sofort Geld und Prämie bei Erfolg. Verfehlen kostet viel Vertrauen.'
};

export function zeichneVorstand(sz, y) {
  const s = sz.stand, k = karriere(s), h = UNTEN - y - 34, st = stufeVon(s);
  sz.rein(tafel(sz, 16, y, 616, h), tafel(sz, 648, y, 616, h));
  // Links: Vertrauen, Saisonziel, Ruf
  sz.rein(text(sz, 36, y + 12, 'Vertrauen des Vorstands', 24, T.text, { fontStyle: 'bold' }));
  const vf = k.vertrauen < 55 ? T.schlecht : k.vertrauen < 75 ? T.gelb : T.gut; // wie die Balkenfarbe
  sz.rein(balken(sz, 36, y + 58, 440, 22, k.vertrauen / 100), text(sz, 612, y + 58, `${k.vertrauen} / 100`, 24, vf, { fontStyle: 'bold' }).setOrigin(1, 0.5));
  sz.rein(text(sz, 36, y + 82, `Unter ${euro(pleiteGrenze(s))} Kasse ist der Verein pleite.`, 18, T.leise));
  const art = zielArt(s), z = VORSTAND.ziele[art];
  sz.rein(text(sz, 36, y + 118, 'Saisonziel', 24, T.text, { fontStyle: 'bold' }));
  if (zielWaehlbar(s)) {
    sz.rein(text(sz, 612, y + 122, 'Vor Spieltag 1 verhandeln', 20, T.gelb).setOrigin(1, 0));
    ZIEL_ARTEN.forEach((a, i) => sz.rein(knopf(sz, 128 + i * 192, y + 180, 184, 64, `${VORSTAND.ziele[a].name}\nPlatz ${zielFuer(s, a)}`, () => zielWahl(sz, a), { farbe: a === 'normal' ? K.wahl : GRAU, groesse: 19 })));
    sz.rein(text(sz, 36, y + 222, 'Tippen zum Festlegen. ' + ZIEL_TEXT.ehrgeizig + ` (${euro(VORSTAND.ziele.ehrgeizig.zuschuss[st])} sofort, ${euro(VORSTAND.ziele.ehrgeizig.praemie[st])} Prämie)`, 18, T.text2, { wordWrap: { width: 576 } }));
  } else {
    sz.rein(text(sz, 36, y + 154, `${z.name}: Platz ${s.ziel} in der ${LIGEN[st].kurz}` + (s.spieltag ? ` · jetzt Platz ${platz(s)}` : ''), 22, s.spieltag && platz(s) > s.ziel ? T.gelb : T.text2));
    sz.rein(text(sz, 36, y + 186, ZIEL_TEXT[art] + ` Geschafft: +${z.erreicht} Vertrauen` + (z.praemie ? ` und ${euro(z.praemie[st])}` : '') + `, sonst −${z.verfehlt} je Platz.`, 18, T.leise, { wordWrap: { width: 576 } }));
  }
  sz.rein(text(sz, 36, y + 272, 'Ruf als Trainer', 24, T.text, { fontStyle: 'bold' }));
  sz.rein(balken(sz, 36, y + 318, 440, 22, k.ruf / 100), text(sz, 612, y + 318, `${k.ruf} / 100`, 24, T.text, { fontStyle: 'bold' }).setOrigin(1, 0.5));
  sz.rein(text(sz, 36, y + 344, `Ab ${KARRIERE.rufFuerAngebot} fragen größere Vereine an, wenn eine Saison besser läuft als erwartet.`, 18, T.leise, { wordWrap: { width: 576 } }));
  // Rechts: Angebote (wenn es welche gibt), sonst Wunsch und Anträge; darunter Laufbahn
  if (k.entlassen || k.angebote.length) return angebote(sz, y, k);
  sz.rein(text(sz, 668, y + 12, 'Wunsch des Vorstands', 24, T.text, { fontStyle: 'bold' }));
  const w = k.wunsch;
  if (w) {
    sz.rein(chip(sz, 1244 - 24 - 12 * wunschKurz(w).length, y + 26, wunschKurz(w), { groesse: 18 }));
    sz.rein(text(sz, 668, y + 50, wunschText(w), 20, T.text, { wordWrap: { width: 576 } }));
    const stand = w.art === 'tore' ? `Bisher ${w.zaehler} von ${w.ziel} Toren. ` : w.art === 'kasse' ? `Kasse jetzt ${euro(s.kasse)}. ` : '';
    sz.rein(text(sz, 668, y + 108, `${stand}Lohn: ${euro(VORSTAND.wunschGeld[st])} und +${VORSTAND.wunschVertrauen} Vertrauen.`, 18, T.text2, { wordWrap: { width: 576 } }));
  } else sz.rein(text(sz, 668, y + 48, 'Gerade keiner. Während der Saison meldet sich der Vorstand ab und zu mit einem Wunsch, der Geld und Vertrauen bringt.', 20, T.leise, { wordWrap: { width: 576 } }));
  const yA = y + 168, ch = Math.round(antragChance(s) * 100);
  sz.rein(text(sz, 668, yA, 'Anträge', 24, T.text, { fontStyle: 'bold' }), text(sz, 1244, yA + 4, `Chance ${ch} %`, 20, ch >= 50 ? T.gut : T.gelb).setOrigin(1, 0));
  [['stadion', 'Stadionzuschuss', s.verein?.bau ? `${euro(antragBetrag(s, 'stadion'))} für den laufenden Ausbau` : 'Erst einen Ausbau beginnen'], ['zuschuss', 'Geld für Neuzugänge', `${euro(antragBetrag(s, 'zuschuss'))} für Transfers`]].forEach(([id, name, info], i) => {
    const yy = yA + 40 + i * 62, m = antragMoeglich(s, id);
    sz.rein(text(sz, 668, yy + 4, name, 21, T.text, { fontStyle: 'bold' }), text(sz, 668, yy + 32, antragGestellt(s, id) ? 'Diese Saison schon gestellt' : info, 18, T.text2));
    sz.rein(knopf(sz, 1168, yy + 26, 152, 52, sz.antragFrage === id ? 'Sicher?' : 'Beantragen', () => antrag(sz, id), { farbe: sz.antragFrage === id ? K.gefahr : K.zweit, groesse: 20 }).setAktiv(m.ok));
  });
  sz.rein(text(sz, 668, yA + 168, `Je Saison einmal. Ein Nein kostet ${VORSTAND.antragNein} Vertrauen.`, 18, T.leise));
  laufbahn(sz, k, y + 362, 1);
}

function angebote(sz, y, k) {
  const s = sz.stand;
  sz.rein(text(sz, 668, y + 12, k.entlassen ? 'Sie sind entlassen' : 'Angebote anderer Vereine', 24, k.entlassen ? T.schlecht : T.text, { fontStyle: 'bold' }));
  if (k.entlassen) sz.rein(text(sz, 668, y + 46, `${k.grund} Wählen Sie Ihren neuen Verein:`, 20, T.gelb, { wordWrap: { width: 576 } }));
  const yA = y + (k.entlassen ? 96 : 50);
  k.angebote.forEach((id, i) => {
    const vd = vereinsDaten(id), yy = yA + i * 64, frage = sz.wechselFrage === id;
    sz.rein(text(sz, 668, yy + 4, vd.name, 22, T.text, { fontStyle: 'bold' }), text(sz, 668, yy + 32, `${LIGEN[stufeVon(s, id)].kurz} · Kasse ${euro(KARRIERE.startKasse[stufeVon(s, id)])}`, 20, T.text2));
    sz.rein(knopf(sz, k.entlassen ? 1180 : 1066, yy + 28, k.entlassen ? 156 : 140, 54, frage ? 'Sicher?' : 'Annehmen', () => annehmen(sz, id), { farbe: frage ? K.gefahr : K.zweit, groesse: 20 }));
    if (!k.entlassen) sz.rein(knopf(sz, 1200, yy + 28, 112, 54, 'Nein', () => ablehnen(sz, id), { farbe: K.flaeche, groesse: 20 }));
  });
  laufbahn(sz, k, Math.max(y + 250, yA + k.angebote.length * 64 + 16), 4);
}
function laufbahn(sz, k, yL, n) {
  const st = k.stationen.slice(-n).reverse(), f = x => `${x.von}${x.bis ? (x.bis > x.von ? '–' + x.bis : '') : ' bis heute'}: ${vereinsDaten(x.verein).name}`;
  if (n === 1) { sz.rein(text(sz, 668, yL, `Laufbahn: ${f(st[0])}` + (k.stationen.length > 1 ? ` (${k.stationen.length} Stationen)` : ''), 18, T.leise)); return; }
  sz.rein(text(sz, 668, yL, 'Laufbahn', 24, T.text, { fontStyle: 'bold' }));
  st.forEach((x, i) => sz.rein(text(sz, 668, yL + 36 + i * 30, f(x), 20, x.bis ? T.text2 : T.gelb)));
}

export function zielWahl(sz, art) {
  const e = waehleZiel(sz.stand, art);
  sz.meldung = e.ok ? `Abgemacht: Platz ${e.ziel}.` : e.grund;
  sz.sichern(); sz.neu();
  return e;
}
// Antrag braucht zweites Tippen (ein Nein kostet Vertrauen)
export function antrag(sz, art) {
  if (sz.antragFrage !== art) { sz.antragFrage = art; sz.meldung = `Chance ${Math.round(antragChance(sz.stand) * 100)} %. Zum Beantragen noch einmal tippen.`; sz.neu(); return { frage: true }; }
  sz.antragFrage = '';
  const e = antragStellen(sz.stand, art);
  sz.meldung = e.grund;
  sz.sichern(); sz.neu();
  return e;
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
