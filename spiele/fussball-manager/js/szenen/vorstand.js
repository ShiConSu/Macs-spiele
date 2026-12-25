// Ansicht „Vorstand“ im Bereich Verein: Vertrauen, Ruf, Laufbahn und Angebote anderer Vereine.
import { text, fett, zahl, knopf, tafel, zeile, balken, umschalter, passend, INHALT, KNOPF_H, T, K } from '../ui.js';
import { LIGEN } from '../daten/inhalte.js';
import { KARRIERE, VORSTAND } from '../daten.js';
import { vereinsDaten, stufeVon, platz, euro } from '../kern/liga.js';
import { zielGeld, vorstandGeld, startKasse } from '../kern/geld.js';
import { karriere, pleiteGrenze, wechsleVerein, angebotAblehnen } from '../kern/karriere.js';
import { trainer, anrede } from '../kern/trainer.js';
import { trainerBueste } from '../ui/trainerbild.js';
import { leuteBild, vorstandsBild, spruch } from './leute.js';
import { vorstandsLaune, ZIEL_ARTEN, zielArt, zielWaehlbar, zielFuer, waehleZiel, wunschText, wunschKurz, antragChance, antragMoeglich, antragBetrag, antragGestellt, antragStellen } from '../kern/vorstand.js';

const { x: X, y: Y, b: B, h: H } = INHALT, HB = (B - 16) / 2, X2 = X + HB + 16;

const ZIEL_TEXT = {
  vorsichtig: 'Leichter zu schaffen, bringt aber nur wenig Vertrauen.',
  normal: 'Mit diesem Platz rechnet der Vorstand.',
  ehrgeizig: 'Sofort Geld, Prämie bei Erfolg. Verfehlen kostet viel Vertrauen.'
};

export function zeichneVorstand(sz) {
  const s = sz.stand, k = karriere(s), st = stufeVon(s), b = HB - 48, x = X + 24;
  sz.rein(tafel(sz, X, Y, HB, H), tafel(sz, X2, Y, HB, H));
  const linie = (lx, y) => sz.rein(sz.add.rectangle(lx, y, b, 1, 0xffffff, 0.12).setOrigin(0));
  // Links: Bild mit Laune, Vertrauen, Saisonziel
  const laune = vorstandsLaune(s), wert = (lx, y, name, w, farbe, info) => {
    sz.rein(fett(sz, lx, y, name, 36).setOrigin(0, 0.5), zahl(sz, lx + b, y, String(w), 36, farbe).setOrigin(1, 0.5), balken(sz, lx, y + 28, b, 8, w / 100));
    sz.rein(text(sz, lx, y + 52, info, 28, T.text2).setOrigin(0, 0.5));
  };
  leuteBild(sz, vorstandsBild(s, laune), X + 8, Y + 8, HB - 16, 292, spruch(s, 'vorstand', laune));
  wert(x, Y + 328, 'Vertrauen des Vorstands', k.vertrauen, { gut: T.gut, mittel: T.gelb, schlecht: T.schlecht }[laune], `Unter ${euro(pleiteGrenze(s))} ist der Verein pleite.`);
  linie(x, Y + 398);
  const art = zielArt(s), z = VORSTAND.ziele[art];
  if (zielWaehlbar(s)) {
    sz.rein(fett(sz, x, Y + 428, 'Saisonziel festlegen', 36).setOrigin(0, 0.5), text(sz, x + b, Y + 428, 'bis zum 1. Spieltag', 28, T.gelb).setOrigin(1, 0.5));
    sz.rein(umschalter(sz, x, Y + 450, b, 58, ZIEL_ARTEN.map(a => [a, `${VORSTAND.ziele[a].name}\nPlatz ${zielFuer(s, a)}`]), art, a => zielWahl(sz, a), { groesse: 24 }));
    const text2 = art === 'ehrgeizig' ? `${euro(zielGeld(st, 'ehrgeizig', 'zuschuss'))} sofort, ${euro(zielGeld(st, 'ehrgeizig', 'praemie'))} bei Erfolg. Verfehlen kostet viel Vertrauen.` : ZIEL_TEXT[art];
    sz.rein(text(sz, x, Y + 520, text2, 28, T.text2, { wordWrap: { width: b } }));
  } else {
    const p = platz(s);
    sz.rein(fett(sz, x, Y + 428, `Saisonziel: Platz ${s.ziel}`, 36).setOrigin(0, 0.5));
    if (s.spieltag) sz.rein(fett(sz, x + b, Y + 428, `jetzt Platz ${p}`, 36, p > s.ziel ? T.gelb : T.gut).setOrigin(1, 0.5));
    sz.rein(text(sz, x, Y + 452, `${z.name}. Geschafft: +${z.erreicht} Vertrauen` + (z.praemie ? ` und ${euro(zielGeld(st, art, 'praemie'))}` : '') + `.\nVerfehlt: −${z.verfehlt} Vertrauen je Platz.`, 28, T.text2, { wordWrap: { width: b }, lineSpacing: 6 }));
  }
  // Rechts: Angebote (wenn es welche gibt), sonst Wunsch und Anträge; darunter Ruf und Laufbahn
  const ruf = y => wert(X2 + 24, y, anrede(s, 'Dein Ruf als Trainer'), k.ruf, T.text, `Ab ${KARRIERE.rufFuerAngebot} fragen stärkere Vereine deiner Liga an.`);
  if (k.entlassen || k.angebote.length) { angebote(sz, k); linie(X2 + 24, Y + 430); return ruf(Y + 462); }
  const x2 = X2 + 24, w = k.wunsch;
  sz.rein(fett(sz, x2, Y + 30, w ? `Wunsch: ${wunschKurz(w)}` : 'Kein Wunsch des Vorstands', 36).setOrigin(0, 0.5));
  if (w) {
    const stand = w.art === 'tore' ? `Bisher ${w.zaehler} von ${w.ziel}. ` : w.art === 'kasse' ? `Jetzt ${euro(s.kasse)}. ` : '';
    sz.rein(text(sz, x2, Y + 52, wunschText(w), 28, T.text2, { wordWrap: { width: b } }));
    sz.rein(text(sz, x2, Y + 126, `${stand}Lohn: ${euro(vorstandGeld(st, 'wunschGeld'))}, +${VORSTAND.wunschVertrauen} Vertrauen`, 28, T.gut).setOrigin(0, 0.5));
  } else sz.rein(text(sz, x2, Y + 52, 'Ab und zu meldet er sich mit einem Wunsch, der Geld und Vertrauen bringt.', 28, T.text2, { wordWrap: { width: b } }));
  linie(x2, Y + 150);
  const ch = Math.round(antragChance(s) * 100);
  sz.rein(fett(sz, x2, Y + 180, 'Um Geld bitten', 36).setOrigin(0, 0.5), text(sz, x2 + b, Y + 180, `Chance ${ch} %`, 28, ch >= 50 ? T.gut : T.gelb).setOrigin(1, 0.5));
  [['stadion', 'Für den Stadionbau', s.verein?.baustellen.length ? euro(antragBetrag(s, 'stadion')) : 'Erst einen Ausbau beginnen'], ['zuschuss', 'Für neue Spieler', euro(antragBetrag(s, 'zuschuss'))]].forEach(([id, name, info], i) => {
    const m = Y + 232 + i * 60, frage = sz.antragFrage === id;
    sz.rein(fett(sz, x2, m - 11, name, 28).setOrigin(0, 0.5), text(sz, x2, m + 12, antragGestellt(s, id) ? 'Diese Saison schon gestellt' : info, 24, T.text2).setOrigin(0, 0.5));
    sz.rein(knopf(sz, x2 + b - 80, m, 160, KNOPF_H, frage ? 'Sicher?' : 'Bitten', () => antrag(sz, id), { farbe: frage ? K.gefahr : K.flaeche }).setAktiv(antragMoeglich(s, id).ok));
  });
  sz.rein(text(sz, x2, Y + 340, `Einmal je Saison. Ein Nein kostet ${VORSTAND.antragNein} Vertrauen.`, 24, T.leise).setOrigin(0, 0.5));
  linie(x2, Y + 372); ruf(Y + 404); linie(x2, Y + 484);
  const t = trainer(s);
  if (!t) return laufbahn(sz, k, Y + 514, 1);
  sz.rein(trainerBueste(sz, t.id, x2 + 52, Y + H, 104, 112), passend(fett(sz, x2 + 118, Y + 526, t.name, 28).setOrigin(0, 0.5), b - 280), text(sz, x2 + 118, Y + 556, `${t.art}, hier seit ${k.stationen.at(-1).von}`, 28, T.text2).setOrigin(0, 0.5));
  sz.rein(knopf(sz, x2 + b - 70, Y + 526, 140, KNOPF_H, 'Steckbrief', () => sz.zeigeTrainer(), { farbe: K.flaeche }));
}

function angebote(sz, k) {
  const s = sz.stand, x = X2 + 24, b = HB - 48;
  sz.rein(fett(sz, x, Y + 30, k.entlassen ? 'Du bist entlassen' : 'Andere Vereine wollen dich', 36, k.entlassen ? T.schlecht : T.text).setOrigin(0, 0.5));
  if (k.entlassen) sz.rein(text(sz, x, Y + 52, `${k.grund} Such dir einen neuen Verein aus.`, 28, T.text2, { wordWrap: { width: b } }));
  const yA = Y + (k.entlassen ? 110 : 60);
  k.angebote.slice(0, 3).forEach((id, i) => {
    const vd = vereinsDaten(id), yy = yA + i * 64, frage = sz.wechselFrage === id, m = yy + 28;
    sz.rein(zeile(sz, X2 + 12, yy, HB - 24, 56));
    sz.rein(passend(fett(sz, x + 4, m - 11, vd.name, 28).setOrigin(0, 0.5), 300), passend(text(sz, x + 4, m + 12, `${LIGEN[stufeVon(s, id)].kurz}, ${euro(startKasse(stufeVon(s, id)))}`, 24, T.text2).setOrigin(0, 0.5), 300));
    sz.rein(knopf(sz, x + b - (k.entlassen ? 70 : 152), m, 140, KNOPF_H, frage ? 'Sicher?' : 'Annehmen', () => annehmen(sz, id), { farbe: frage ? K.gefahr : K.flaeche }));
    if (!k.entlassen) sz.rein(knopf(sz, x + b - 36, m, 72, KNOPF_H, 'Nein', () => ablehnen(sz, id), { farbe: K.flaeche }));
  });
  laufbahn(sz, k, Y + 320, 2);
}
function laufbahn(sz, k, y, n) {
  const st = k.stationen.slice(-n).reverse(), f = x => `${x.von}${x.bis ? (x.bis > x.von ? ' bis ' + x.bis : '') : ' bis heute'}: ${vereinsDaten(x.verein).name}`;
  if (n > 1) sz.rein(fett(sz, X2 + 24, y, 'Deine Stationen', 36).setOrigin(0, 0.5));
  st.forEach((x, i) => sz.rein(passend(text(sz, X2 + 24, y + (n > 1 ? 32 + i * 28 : 0), (n > 1 ? '' : 'Hier seit ') + (n > 1 ? f(x) : x.von + (k.stationen.length > 1 ? `, ${k.stationen.length}. Station` : '')), 28, T.text2).setOrigin(0, 0.5), HB - 48)));
}

export function zielWahl(sz, art) {
  const e = waehleZiel(sz.stand, art);
  sz.meldung = e.ok ? `Abgemacht: Platz ${e.ziel}.` : e.grund;
  sz.sichern(); sz.neu();
  return e;
}
// Antrag braucht zweites Tippen (ein Nein kostet Vertrauen)
export function antrag(sz, art) {
  if (sz.antragFrage !== art) { sz.antragFrage = art; sz.meldung = `Chance ${Math.round(antragChance(sz.stand) * 100)} %. Zum Bitten noch einmal tippen.`; sz.neu(); return { frage: true }; }
  sz.antragFrage = '';
  const e = antragStellen(sz.stand, art);
  sz.meldung = e.grund;
  sz.sichern(); sz.neu();
  return e;
}

// Annehmen braucht zweites Tippen. Danach beginnt das Büro beim neuen Verein (Kopfleiste und Wappen neu).
export function annehmen(sz, id) {
  if (sz.wechselFrage !== id) { sz.wechselFrage = id; sz.meldung = 'Du übernimmst Kader, Kasse und Stadion des neuen Vereins. Zum Wechseln noch einmal tippen.'; sz.neu(); return { frage: true }; }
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
