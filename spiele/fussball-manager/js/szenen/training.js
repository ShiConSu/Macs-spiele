// Oberfläche für Training, Einzeltraining und Jugend (Bereich „Team“).
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { text, fett, zahl, knopf, tafel, zeile, position, umschalter, balken, passend, fensterRahmen, runde1, FENSTER, INHALT, KNOPF_H, T, F, K } from '../ui.js';
import { POSITIONEN, WERTNAMEN } from '../daten/inhalte.js';
import { TRAINING, TRANSFER } from '../daten.js';
import { eigenerVerein, euro, spielerVon } from '../kern/liga.js';
import { staerke } from '../kern/spieler.js';
import { personal, personVon } from '../kern/stab.js';
import { training, stammIntensitaet, setzeTraining, trainingslager, lagerMoeglich, lagerKosten, fortschritt, veraenderung, einzel, einzelWerte, setzeEinzel, entferneEinzel } from '../kern/training.js';
import { jugend, hochziehen, entlassen, talentSchaetzung, mentorKandidaten, setzeMentor, sichtung, sichtungMoeglich, sichtungsKosten, waehleKandidat, eigenheit } from '../kern/jugend.js';
import { talentBild } from '../ui/talentkopf.js';
import { zufall } from '../kern/zufall.js';

const { x: X, y: Y, b: B, h: H, r: R } = INHALT, LINKS = 560, RX = X + LINKS + 16, RB = R - RX;
const zeilenHoehe = n => Math.min(30, Math.floor((H - 104) / Math.max(1, n)));
export const TRAINING_ANSICHTEN = [['plan', 'Training'], ['einzel', 'Einzeltraining'], ['jugend', 'Jugend']];
export const SCHWERPUNKT_TEXT = {
  ausgewogen: ['Ausgewogen', 'Alle Werte wachsen gleichmäßig.'],
  technik: ['Technik', 'Technik und Übersicht wachsen schnell.'],
  kondition: ['Kondition', 'Tempo und Kraft wachsen schnell.'],
  torwart: ['Torwart', 'Torhüter lernen Halten, der Rest ausgewogen.'],
  erholung: ['Erholung', 'Kein Fortschritt, dafür Frische +8 je Woche.']
};
export const INTENSITAET_TEXT = { locker: 'Locker', normal: 'Normal', hart: 'Hart' };
const zahl1 = x => (x > 0 ? '+' : x < 0 ? '−' : '±') + Math.abs(x).toFixed(1).replace('.', ',');
const sterne = t => '★'.repeat(t.sterne) + '☆'.repeat(5 - t.sterne);
const genau = t => (t.fehler ? `± ${String(t.fehler).replace('.', ',')}` : 'sicher');

export function zeichneTraining(sz) {
  ({ jugend: jugendAnsicht, einzel: einzelAnsicht }[sz.trainingAnsicht] ?? plan)(sz);
}

// ---------- Trainingsplan ----------
export function waehleTraining(sz, werte) { setzeTraining(sz.stand, werte); sz.sichern(); sz.neu(); }
export function lagerBuchen(sz) {
  const s = sz.stand, e = trainingslager(s, zufall((s.zufall ^ 0x1a6e) >>> 0));
  sz.meldung = e.ok ? 'Trainingslager gebucht: alle frisch, Teamgeist für 3 Spieltage.' : e.grund;
  sz.sichern(); sz.neu();
  return e;
}

function plan(sz) {
  const s = sz.stand, t = training(s);
  sz.rein(tafel(sz, X, Y, LINKS, H));
  sz.rein(fett(sz, X + 24, Y + 30, 'Schwerpunkt der Woche', 36).setOrigin(0, 0.5));
  const b = (LINKS - 48 - 16) / 3;
  Object.keys(SCHWERPUNKT_TEXT).forEach((id, i) => {
    sz.rein(knopf(sz, X + 24 + b / 2 + (i % 3) * (b + 8), Y + 82 + Math.floor(i / 3) * 48, b, KNOPF_H, SCHWERPUNKT_TEXT[id][0], () => waehleTraining(sz, { schwerpunkt: id }), { farbe: t.schwerpunkt === id ? K.wahl : K.flaeche }));
  });
  sz.rein(text(sz, X + 24, Y + 166, SCHWERPUNKT_TEXT[t.schwerpunkt][1], 28, T.text2).setOrigin(0, 0.5));
  // Belastungssteuerung: wer gespielt hat, kann locker trainieren, während die anderen Gas geben
  sz.rein(fett(sz, X + 24, Y + 206, 'Intensität', 36).setOrigin(0, 0.5));
  const beschreibe = id => {
    const int = TRAINING.intensitaeten[id], risiko = int.risiko === 0 ? 'kein Risiko' : int.risiko < 0.01 ? 'selten verletzt' : 'öfter verletzt';
    return `Lerntempo ${Math.round(int.fortschritt * 100)} %, ${int.frische ? `Frische ${int.frische > 0 ? '+' : '−'}${Math.abs(int.frische)}` : 'Frische ±0'}, ${risiko}`;
  };
  [['Stammspieler', 'ab 45 Min. gespielt', stammIntensitaet(t), 'stamm'], ['Übrige Spieler', 'Bank und Tribüne', t.intensitaet, 'intensitaet']].forEach(([name, info, aktiv, feld], i) => {
    const y = Y + 236 + i * 76;
    sz.rein(fett(sz, X + 24, y, name, 28).setOrigin(0, 0.5), text(sz, X + 24, y + 22, info, 24, T.leise).setOrigin(0, 0.5));
    sz.rein(umschalter(sz, X + 200, y - 10, LINKS - 224, KNOPF_H, Object.entries(INTENSITAET_TEXT), aktiv, id => waehleTraining(sz, { [feld]: id })));
    sz.rein(text(sz, X + 200, y + 44, beschreibe(aktiv), 24, T.text2).setOrigin(0, 0.5));
  });
  sz.rein(text(sz, X + 24, Y + 398, 'Nach jedem Spieltag holt jeder ein gutes Drittel der fehlenden Frische zurück.', 24, T.leise).setOrigin(0, 0.5));
  sz.rein(text(sz, X + 24, Y + 420, 'Spieler mit viel Tempo und Kraft ermüden langsamer.', 24, T.leise).setOrigin(0, 0.5));
  // Trainingslager
  const m = lagerMoeglich(s);
  sz.rein(sz.add.rectangle(X + 24, Y + 448, LINKS - 48, 1, 0xffffff, 0.1).setOrigin(0));
  sz.rein(fett(sz, X + 24, Y + 480, 'Trainingslager', 36).setOrigin(0, 0.5));
  sz.rein(text(sz, X + 24, Y + 508, t.teamgeist > 0 ? `Teamgeist noch ${t.teamgeist} ${t.teamgeist > 1 ? 'Spieltage' : 'Spieltag'}` : 'Vor Spieltag 1 und im Winter', 28, t.teamgeist > 0 ? T.gut : T.text2).setOrigin(0, 0.5));
  sz.rein(text(sz, X + 24, Y + 534, 'Alle Spieler frisch, Teamgeist für 3 Spieltage.', 24, T.leise).setOrigin(0, 0.5));
  sz.rein(knopf(sz, X + LINKS - 24 - 90, Y + 494, 180, KNOPF_H, euro(lagerKosten(sz.stand)), () => lagerBuchen(sz), { farbe: K.flaeche }).setAktiv(m.ok));

  // Rechts: Entwicklung seit Saisonbeginn
  const v = eigenerVerein(s), liste = [...v.kader].sort((a, c) => veraenderung(s, c) - veraenderung(s, a) || staerke(c) - staerke(a));
  const neu = new Set((s.letzteFortschritte ?? []).map(([id]) => id)); // Pfeil = in der letzten Woche besser geworden
  sz.rein(tafel(sz, RX, Y, RB, H));
  sz.rein(fett(sz, RX + 24, Y + 30, 'Entwicklung seit Saisonbeginn', 36).setOrigin(0, 0.5));
  sz.rein(text(sz, RX + 24, Y + 68, 'Spieler', 24, T.leise).setOrigin(0, 0.5), text(sz, RX + 372, Y + 68, 'Plus', 24, T.leise).setOrigin(1, 0.5), text(sz, RX + 400, Y + 68, 'Nächster Punkt', 24, T.leise).setOrigin(0, 0.5), text(sz, RX + RB - 24, Y + 68, 'Stärke', 24, T.leise).setOrigin(1, 0.5));
  const rh = zeilenHoehe(liste.length);
  liste.forEach((sp, i) => {
    const y = Y + 84 + rh / 2 + i * rh, d = veraenderung(s, sp);
    if (i % 2 === 0) sz.rein(sz.add.rectangle(RX + 10, y, RB - 20, rh - 2, F.flaeche, 0.6).setOrigin(0, 0.5).setRounded(6));
    sz.rein(position(sz, RX + 24, y, sp.pos));
    const n = sz.rein(passend(fett(sz, RX + 64, y, `${sp.vorname} ${sp.name}`, 28, sp.verletzt > 0 ? T.schlecht : T.text).setOrigin(0, 0.5), 230));
    if (neu.has(sp.id)) sz.rein(sz.add.triangle(RX + 64 + n.width + 14, y, 0, 10, 6, 0, 12, 10, F.gut));
    sz.rein(text(sz, RX + 372, y, zahl1(d), 28, d > 0 ? T.gut : d < 0 ? T.schlecht : T.text2).setOrigin(1, 0.5));
    sz.rein(balken(sz, RX + 400, y, 120, 8, Math.max(0.02, Math.min(1, fortschritt(sp)))));
    sz.rein(zahl(sz, RX + RB - 24, y, runde1(staerke(sp)), 28).setOrigin(1, 0.5));
  });
}

// ---------- Einzeltraining ----------
export function einzelWahl(sz, id, wert) {
  const e = setzeEinzel(sz.stand, id, wert);
  sz.meldung = e.ok ? '' : e.grund; sz.sichern(); sz.neu();
  return e;
}
export function einzelRaus(sz, id) { const e = entferneEinzel(sz.stand, id); sz.meldung = ''; sz.sichern(); sz.neu(); return e; }

function einzelAnsicht(sz) {
  const s = sz.stand, v = eigenerVerein(s), liste = einzel(s), E = TRAINING.einzel;
  sz.rein(tafel(sz, X, Y, LINKS, H));
  sz.rein(fett(sz, X + 24, Y + 30, `${liste.length} von ${E.max} Plätzen belegt`, 36).setOrigin(0, 0.5));
  sz.rein(text(sz, X + 24, Y + 58, `Lernt ${String(E.fokus).replace('.', ',')}-mal so schnell, Frische −${E.frische} je Woche`, 24, T.text2).setOrigin(0, 0.5));
  if (!liste.length) sz.rein(text(sz, X + LINKS / 2, Y + 280, 'Rechts einen Spieler antippen.\nJunge Talente lernen am schnellsten.', 28, T.text2, { align: 'center' }).setOrigin(0.5));
  liste.forEach((e, i) => {
    const sp = spielerVon(v, e.id), y = Y + 84 + i * 100, werte = einzelWerte(sp), b = (LINKS - 48 - 52 - (werte.length - 1) * 6) / werte.length;
    sz.rein(sz.add.rectangle(X + 12, y, LINKS - 24, 92, F.flaeche).setOrigin(0).setRounded(10));
    sz.rein(position(sz, X + 28, y + 22, sp.pos), passend(fett(sz, X + 68, y + 22, `${sp.vorname} ${sp.name}, ${sp.alter}`, 28).setOrigin(0, 0.5), 380), zahl(sz, X + LINKS - 28, y + 22, runde1(staerke(sp)), 36).setOrigin(1, 0.5));
    werte.forEach((k, j) => sz.rein(knopf(sz, X + 24 + b / 2 + j * (b + 6), y + 64, b, KNOPF_H, `${WERTNAMEN[k]} ${sp.werte[k]}`, () => einzelWahl(sz, e.id, k), { farbe: e.wert === k ? K.wahl : K.flaeche, groesse: 24 })));
    const weg = knopf(sz, X + LINKS - 24 - 20, y + 64, KNOPF_H, KNOPF_H, '', () => einzelRaus(sz, e.id), { farbe: K.flaeche });
    weg.add(sz.add.graphics().lineStyle(3, 0xeef3ff, 1).lineBetween(-7, -7, 7, 7).lineBetween(7, -7, -7, 7));
    sz.rein(weg);
  });
  // Rechts: Kader zum Auswählen (jüngste zuerst)
  const kader = [...v.kader].sort((a, b) => a.alter - b.alter || staerke(b) - staerke(a));
  sz.rein(tafel(sz, RX, Y, RB, H));
  sz.rein(fett(sz, RX + 24, Y + 30, 'Wer trainiert extra?', 36).setOrigin(0, 0.5));
  sz.rein(text(sz, RX + 24, Y + 68, 'Spieler', 24, T.leise).setOrigin(0, 0.5), text(sz, RX + 330, Y + 68, 'Alter', 24, T.leise).setOrigin(0, 0.5), text(sz, RX + 400, Y + 68, 'Fortschritt', 24, T.leise).setOrigin(0, 0.5), text(sz, RX + RB - 24, Y + 68, 'Stärke', 24, T.leise).setOrigin(1, 0.5));
  const rh = zeilenHoehe(kader.length);
  kader.forEach((sp, i) => {
    const y = Y + 84 + i * rh, m = y + rh / 2, drin = liste.some(e => e.id === sp.id);
    const bester = einzelWerte(sp).sort((a, b) => POSITIONEN[sp.pos].gewichte[b] - POSITIONEN[sp.pos].gewichte[a])[0];
    sz.rein(zeile(sz, RX + 10, y, RB - 20, rh, { gewaehlt: drin, blank: i % 2 === 1, aktion: () => (drin ? einzelRaus(sz, sp.id) : einzelWahl(sz, sp.id, bester)) })).spieler = sp.id;
    sz.rein(position(sz, RX + 24, m, sp.pos), passend(fett(sz, RX + 64, m, `${sp.vorname} ${sp.name}`, 28).setOrigin(0, 0.5), 250), text(sz, RX + 330, m, `${sp.alter} J.`, 28, T.text2).setOrigin(0, 0.5));
    sz.rein(balken(sz, RX + 400, m, 120, 8, Math.max(0.02, Math.min(1, fortschritt(sp)))), zahl(sz, RX + RB - 24, m, runde1(staerke(sp)), 28).setOrigin(1, 0.5));
  });
}

// ---------- Jugend: Talente, Paten, Sichtungstag, A-Jugend ----------
export function jugendHoch(sz, id) {
  const e = hochziehen(sz.stand, id);
  sz.meldung = e.ok ? `${e.spieler.name} spielt jetzt bei den Profis (Vertrag bis ${e.spieler.vertrag.bis}, ${euro(e.spieler.vertrag.gehalt)} je Woche).` : e.grund;
  sz.jugendFrage = 0; sz.sichern(); sz.neu();
  return e;
}
export function jugendWeg(sz, id) {
  if (sz.jugendFrage !== id) { sz.jugendFrage = id; sz.meldung = 'Zum Entlassen noch einmal tippen.'; sz.neu(); return { ok: false, frage: true }; }
  const e = entlassen(sz.stand, id);
  sz.jugendFrage = 0; sz.meldung = e.ok ? 'Der Spieler hat die Jugend verlassen.' : ''; sz.sichern(); sz.neu();
  return e;
}
export function pateWaehlen(sz, talentId, mentorId) {
  const e = setzeMentor(sz.stand, talentId, mentorId);
  sz.pateFuer = 0; sz.meldung = e.ok ? (mentorId ? 'Pate eingeteilt: Das Talent lernt schneller.' : 'Kein Pate mehr.') : e.grund;
  sz.sichern(); sz.neu();
  return e;
}
export function sichtungStarten(sz) {
  const s = sz.stand, e = sichtung(s, zufall((s.seed ^ s.saison * 17 ^ 0x51c7) >>> 0));
  sz.meldung = e.ok ? '' : e.grund;
  sz.sichern(); sz.neu();
  return e;
}
export function kandidatNehmen(sz, id) {
  const e = waehleKandidat(sz.stand, id);
  sz.meldung = e.ok ? `${e.spieler.vorname} ${e.spieler.name} kommt in die Jugend.` : e.grund;
  sz.sichern(); sz.neu();
  return e;
}

// Links alle Talente als Karten mit Porträt, rechts das gewählte Talent mit allem, was man tun kann.
const LB = 824, DX = X + LB + 16, DB = B - LB - 16;
function jugendAnsicht(sz) {
  const s = sz.stand, j = jugend(s), b = j.bilanz ?? [0, 0, 0], l = j.spiele?.[0];
  const kand = j.sichtung?.saison === s.saison ? j.sichtung.kandidaten : [];
  if (kand.length) { sz.rein(tafel(sz, X, Y, B, H)); return sichtungstag(sz, kand, j); }
  sz.rein(tafel(sz, X, Y, LB, H), tafel(sz, DX, Y, DB, H));
  const n = j.spieler.length, m = sichtungMoeglich(s), fertig = j.sichtung?.saison === s.saison;
  sz.rein(fett(sz, X + 24, Y + 30, n ? `${n} ${n === 1 ? 'Talent' : 'Talente'}, Trainer: ${personal(s, 'jugend') ? personVon(s, 'jugend')?.name ?? 'im Amt' : 'keiner'}` : 'Keine Talente in der Jugend', 36).setOrigin(0, 0.5));
  const aj = n < TRAINING.jugendSpielMin ? `Die A-Jugend spielt erst ab ${TRAINING.jugendSpielMin} Talenten.` : `A-Jugend: ${b[0]} Siege, ${b[1]} Remis, ${b[2]} Niederlagen` + (l ? `, zuletzt ${l.th}:${l.tg}` : '');
  sz.rein(passend(text(sz, X + 24, Y + 58, aj, 28, T.text2).setOrigin(0, 0.5), LB - 290));
  sz.rein(knopf(sz, X + LB - 134, Y + 40, 220, KNOPF_H, fertig ? 'Sichtung war schon' : `Sichtungstag ${euro(sichtungsKosten(s))}`, () => sichtungStarten(sz), { farbe: K.flaeche }).setAktiv(m.ok));
  const liste = [...j.spieler].sort((a, c) => staerke(c) - staerke(a)), wahl = liste.find(x => x.id === sz.talentWahl) ?? liste[0];
  if (!wahl) {
    sz.rein(text(sz, X + LB / 2, Y + 290, 'Im Sommer kommt der nächste Jahrgang.\nOder du lädst zum Sichtungstag ein.', 28, T.text2, { align: 'center' }).setOrigin(0.5));
    return;
  }
  const kb = (LB - 24 - 32) / 5, kh = 244;
  liste.forEach((sp, i) => {
    const x = X + 12 + (i % 5) * (kb + 8), y = Y + 84 + Math.floor(i / 5) * (kh + 8), t = talentSchaetzung(s, sp), e = eigenheit(sp);
    sz.rein(zeile(sz, x, y, kb, kh, { gewaehlt: sp === wahl, aktion: () => { sz.talentWahl = sp.id; sz.jugendFrage = 0; sz.neu(); } })).talent = sp.id;
    sz.rein(talentBild(sz, sp.kopf, x + 8, y + 8, kb - 16, 116));
    sz.rein(passend(fett(sz, x + 10, y + 140, sp.name, 28).setOrigin(0, 0.5), kb - 20));
    sz.rein(text(sz, x + 10, y + 162, `${sp.pos}, ${sp.alter} Jahre`, 24, sp.alter >= TRAINING.jugendAusscheiden - 1 ? T.gelb : T.text2).setOrigin(0, 0.5), zahl(sz, x + kb - 10, y + 160, runde1(staerke(sp)), 36).setOrigin(1, 0.5));
    sz.rein(text(sz, x + 10, y + 186, sterne(t), 24).setOrigin(0, 0.5), passend(text(sz, x + 10, y + 208, e?.name ?? '', 24, T.text2).setOrigin(0, 0.5), kb - 20));
    sz.rein(balken(sz, x + 10, y + 230, kb - 20, 6, Math.max(0.02, Math.min(1, fortschritt(sp)))));
  });
  talentDetail(sz, wahl);
  if (sz.pateFuer) pateFenster(sz);
}
function talentDetail(sz, sp) {
  const s = sz.stand, v = eigenerVerein(s), t = talentSchaetzung(s, sp), e = eigenheit(sp), x = DX + 20, b = DB - 40, pate = sp.mentor ? spielerVon(v, sp.mentor) : null, frage = sz.jugendFrage === sp.id;
  sz.rein(talentBild(sz, sp.kopf, x, Y + 20, 132, 132));
  const tx = x + 148, tb = b - 148;
  sz.rein(passend(fett(sz, tx, Y + 34, `${sp.vorname} ${sp.name}`, 36).setOrigin(0, 0.5), tb), text(sz, tx, Y + 62, `${POSITIONEN[sp.pos].name}, ${sp.alter} Jahre`, 28, T.text2).setOrigin(0, 0.5));
  sz.rein(text(sz, tx, Y + 88, sterne(t), 28).setOrigin(0, 0.5), text(sz, tx, Y + 110, t.fehler ? `Talent geschätzt, ${genau(t)}` : 'Talent sicher eingeschätzt', 24, T.leise).setOrigin(0, 0.5));
  sz.rein(text(sz, tx, Y + 138, 'Stärke', 24, T.leise).setOrigin(0, 0.5), zahl(sz, tx + 52, Y + 137, runde1(staerke(sp)), 36).setOrigin(0, 0.5));
  if (e) {
    sz.rein(fett(sz, x, Y + 178, e.name, 28).setOrigin(0, 0.5));
    const satz = text(sz, x, Y + 192, e.text, 24, T.text2, { wordWrap: { width: b }, lineSpacing: 3 });
    sz.rein(satz, text(sz, x, satz.y + satz.height + 6, e.wirkung, 24, T.akzent, { wordWrap: { width: b }, lineSpacing: 3 }));
  }
  // Werte seiner Position, der Balken zeigt den Weg zum nächsten Punkt
  Object.keys(POSITIONEN[sp.pos].gewichte).forEach((k, i) => {
    const y = Y + 316 + i * 26;
    sz.rein(text(sz, x, y, WERTNAMEN[k], 24, T.text2).setOrigin(0, 0.5), zahl(sz, x + 130, y, String(sp.werte[k]), 28).setOrigin(1, 0.5), balken(sz, x + 146, y, b - 146, 6, Math.max(0.02, sp.fort?.[k] ?? 0)));
  });
  const hinweis = sp.pause ? `Trainingspause: noch ${sp.pause} ${sp.pause === 1 ? 'Spieltag' : 'Spieltage'}` : sp.alter >= TRAINING.jugendAusscheiden - 1 ? 'Geht im Sommer, wenn er keinen Profivertrag bekommt' : '';
  if (hinweis) sz.rein(passend(fett(sz, x, Y + 442, hinweis, 24, T.gelb).setOrigin(0, 0.5), b));
  sz.rein(knopf(sz, x + b / 2, Y + 478, b, KNOPF_H, 'Zu den Profis holen', () => jugendHoch(sz, sp.id)).setAktiv(v.kader.length < TRANSFER.kaderMax));
  sz.rein(knopf(sz, x + b / 2, Y + 524, b, KNOPF_H, pate ? `Pate: ${pate.name}` : 'Pate wählen', () => { sz.pateFuer = sp.id; sz.neu(); }, { farbe: pate ? K.wahl : K.flaeche }));
  sz.rein(knopf(sz, x + b / 2, Y + 568, b, 34, frage ? 'Wirklich entlassen?' : 'Entlassen', () => jugendWeg(sz, sp.id), { farbe: frage ? K.gefahr : K.flaeche, groesse: 24 }));
}
// Drei Kandidaten, einer darf bleiben
function sichtungstag(sz, kand, j) {
  sz.rein(fett(sz, X + B / 2, Y + 36, 'Sichtungstag: Einer darf bleiben', 36).setOrigin(0.5));
  kand.forEach((sp, i) => {
    const b = (B - 48 - 32) / 3, x = X + 24 + i * (b + 16), y = Y + 68, m = x + b / 2, t = talentSchaetzung(sz.stand, sp), e = eigenheit(sp);
    sz.rein(sz.add.rectangle(x, y, b, 508, F.flaeche).setOrigin(0).setRounded(10));
    sz.rein(talentBild(sz, sp.kopf, m - 90, y + 16, 180, 180));
    sz.rein(passend(fett(sz, m, y + 220, `${sp.vorname} ${sp.name}`, 36).setOrigin(0.5), b - 32), text(sz, m, y + 248, `${POSITIONEN[sp.pos].name}, ${sp.alter} Jahre`, 28, T.text2).setOrigin(0.5));
    sz.rein(zahl(sz, m, y + 292, runde1(staerke(sp)), 84).setOrigin(0.5));
    sz.rein(text(sz, m, y + 336, sterne(t), 36).setOrigin(0.5), text(sz, m, y + 360, `Talent ${genau(t)}`, 24, T.leise).setOrigin(0.5));
    if (e) sz.rein(fett(sz, m, y + 392, e.name, 28).setOrigin(0.5), text(sz, m, y + 408, e.wirkung, 24, T.akzent, { align: 'center', wordWrap: { width: b - 40 } }).setOrigin(0.5, 0));
    sz.rein(knopf(sz, m, y + 474, b - 40, KNOPF_H, 'Aufnehmen', () => kandidatNehmen(sz, sp.id), { farbe: K.flaeche }).setAktiv(j.spieler.length < TRAINING.jugendMax));
  });
}
// Fenster: Pate für ein Talent auswählen
function pateFenster(sz) {
  const s = sz.stand, t = jugend(s).spieler.find(x => x.id === sz.pateFuer), W = FENSTER;
  if (!t) { sz.pateFuer = 0; return; }
  const zu = () => { sz.pateFuer = 0; sz.neu(); }, kand = mentorKandidaten(s, t).slice(0, 8);
  sz.rein(fensterRahmen(sz, `Pate für ${t.vorname} ${t.name} (${t.pos})`, zu));
  sz.rein(text(sz, W.x + 24, W.y + 72, `Gleiche Position lernt ${Math.round((TRAINING.mentorGleich - 1) * 100)} % schneller, andere ${Math.round((TRAINING.mentorAnders - 1) * 100)} %.`, 24, T.text2).setOrigin(0, 0.5));
  if (!kand.length) sz.rein(text(sz, W.x + W.b / 2, W.y + 300, `Kein freier Spieler ab ${TRAINING.mentorAb} Jahren im Kader.`, 28, T.text2).setOrigin(0.5));
  kand.forEach((m, i) => {
    const b = (W.b - 48 - 16) / 2, x = W.x + 24 + (i % 2) * (b + 16), y = W.y + 100 + Math.floor(i / 2) * 56;
    sz.rein(zeile(sz, x, y, b, 48, { gewaehlt: t.mentor === m.id, aktion: () => pateWaehlen(sz, t.id, m.id) }));
    sz.rein(position(sz, x + 16, y + 24, m.pos), passend(fett(sz, x + 56, y + 24, m.name, 28).setOrigin(0, 0.5), b - 200), text(sz, x + b - 16, y + 24, `${m.alter} Jahre`, 24, m.pos === t.pos ? T.gut : T.text2).setOrigin(1, 0.5));
  });
  if (t.mentor) sz.rein(knopf(sz, W.x + W.b / 2, W.u - 44, 280, KNOPF_H, 'Ohne Pate', () => pateWaehlen(sz, t.id, 0), { farbe: K.flaeche }));
}
