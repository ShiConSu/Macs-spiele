// Oberfläche für Training, Einzeltraining und Jugend (Bereich „Team“).
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { text, fett, zahl, knopf, tafel, zeile, position, umschalter, balken, passend, fensterRahmen, runde1, FENSTER, INHALT, T, F, K } from '../ui.js';
import { POSITIONEN, STUFEN, WERTNAMEN } from '../daten/inhalte.js';
import { TRAINING, TRANSFER } from '../daten.js';
import { eigenerVerein, euro, spielerVon } from '../kern/liga.js';
import { staerke } from '../kern/spieler.js';
import { personal } from '../kern/verein.js';
import { training, setzeTraining, trainingslager, lagerMoeglich, lagerKosten, fortschritt, veraenderung, einzel, einzelWerte, setzeEinzel, entferneEinzel } from '../kern/training.js';
import { jugend, hochziehen, entlassen, talentSchaetzung, mentorKandidaten, setzeMentor, sichtung, sichtungMoeglich, sichtungsKosten, waehleKandidat } from '../kern/jugend.js';
import { zufall } from '../kern/zufall.js';

const { x: X, y: Y, b: B, h: H, r: R } = INHALT, LINKS = 608, RX = X + LINKS + 16, RB = R - RX;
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
  const s = sz.stand, t = training(s), int = TRAINING.intensitaeten[t.intensitaet];
  sz.rein(tafel(sz, X, Y, LINKS, H));
  sz.rein(fett(sz, X + 24, Y + 34, 'Schwerpunkt der Woche', 28).setOrigin(0, 0.5));
  const b = (LINKS - 48 - 16) / 3;
  Object.keys(SCHWERPUNKT_TEXT).forEach((id, i) => {
    sz.rein(knopf(sz, X + 24 + b / 2 + (i % 3) * (b + 8), Y + 98 + Math.floor(i / 3) * 80, b, 72, SCHWERPUNKT_TEXT[id][0], () => waehleTraining(sz, { schwerpunkt: id }), { farbe: t.schwerpunkt === id ? K.wahl : K.flaeche }));
  });
  sz.rein(text(sz, X + 24, Y + 238, SCHWERPUNKT_TEXT[t.schwerpunkt][1], 24, T.text2).setOrigin(0, 0.5));
  sz.rein(umschalter(sz, X + 24, Y + 268, LINKS - 48, 72, Object.entries(INTENSITAET_TEXT), t.intensitaet, id => waehleTraining(sz, { intensitaet: id })));
  const risiko = int.risiko === 0 ? 'keine Verletzungen' : int.risiko < 0.01 ? 'selten Verletzungen' : 'öfter Verletzungen';
  const fr = int.frische ? `Frische ${int.frische > 0 ? '+' : '−'}${Math.abs(int.frische)}` : 'Frische bleibt';
  sz.rein(text(sz, X + 24, Y + 366, `Tempo ${Math.round(int.fortschritt * 100)} %, ${fr}, ${risiko}`, 24, T.text2).setOrigin(0, 0.5));
  // Trainingslager
  const m = lagerMoeglich(s);
  sz.rein(sz.add.rectangle(X + 24, Y + 394, LINKS - 48, 2, 0xffffff, 0.1).setOrigin(0));
  sz.rein(fett(sz, X + 24, Y + 434, 'Trainingslager', 28).setOrigin(0, 0.5));
  sz.rein(text(sz, X + 24, Y + 468, t.teamgeist > 0 ? `Teamgeist noch ${t.teamgeist} ${t.teamgeist > 1 ? 'Spieltage' : 'Spieltag'}` : 'Vor Spieltag 1 und im Winter', 24, t.teamgeist > 0 ? T.gut : T.text2).setOrigin(0, 0.5));
  sz.rein(knopf(sz, X + LINKS - 24 - 105, Y + 452, 210, 72, euro(lagerKosten(sz.stand)), () => lagerBuchen(sz), { farbe: K.flaeche }).setAktiv(m.ok));

  // Rechts: Entwicklung seit Saisonbeginn
  const v = eigenerVerein(s), liste = [...v.kader].sort((a, c) => veraenderung(s, c) - veraenderung(s, a) || staerke(c) - staerke(a));
  const neu = new Set((s.letzteFortschritte ?? []).map(([id]) => id)); // Pfeil = in der letzten Woche besser geworden
  sz.rein(tafel(sz, RX, Y, RB, H));
  sz.rein(fett(sz, RX + 24, Y + 34, 'Entwicklung', 28).setOrigin(0, 0.5), text(sz, RX + 24, Y + 66, 'seit Saisonbeginn', 24, T.text2).setOrigin(0, 0.5));
  sz.rein(text(sz, RX + 24, Y + 110, 'Spieler', 24, T.leise).setOrigin(0, 0.5), text(sz, RX + 372, Y + 110, 'Plus', 24, T.leise).setOrigin(1, 0.5), text(sz, RX + 392, Y + 110, 'Nächster', 24, T.leise).setOrigin(0, 0.5), text(sz, RX + RB - 24, Y + 110, 'Stärke', 24, T.leise).setOrigin(1, 0.5));
  sz.blaettern('training', liste, 7, RX + RB - 16, Y + 48).forEach((sp, i) => {
    const y = Y + 154 + i * 51, d = veraenderung(s, sp);
    sz.rein(position(sz, RX + 24, y, sp.pos));
    const n = sz.rein(passend(fett(sz, RX + 72, y, sp.name, 28, sp.verletzt > 0 ? T.schlecht : T.text).setOrigin(0, 0.5), 190));
    if (neu.has(sp.id)) sz.rein(sz.add.triangle(RX + 72 + n.width + 18, y, 0, 14, 8, 0, 16, 14, F.gut));
    sz.rein(text(sz, RX + 372, y, zahl1(d), 28, d > 0 ? T.gut : d < 0 ? T.schlecht : T.text2).setOrigin(1, 0.5));
    sz.rein(balken(sz, RX + 392, y, 100, 12, Math.max(0.02, Math.min(1, fortschritt(sp)))));
    sz.rein(zahl(sz, RX + RB - 24, y, runde1(staerke(sp)), 36).setOrigin(1, 0.5));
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
  sz.rein(fett(sz, X + 24, Y + 34, `${liste.length} von ${E.max} Plätzen belegt`, 28).setOrigin(0, 0.5));
  sz.rein(text(sz, X + 24, Y + 66, `Lernt ${String(E.fokus).replace('.', ',')}-mal so schnell, Frische −${E.frische} je Woche`, 24, T.text2).setOrigin(0, 0.5));
  if (!liste.length) sz.rein(text(sz, X + LINKS / 2, Y + 280, 'Rechts einen Spieler antippen.\nJunge Talente lernen am schnellsten.', 28, T.text2, { align: 'center' }).setOrigin(0.5));
  liste.forEach((e, i) => {
    const sp = spielerVon(v, e.id), y = Y + 92 + i * 140, werte = einzelWerte(sp), b = (LINKS - 48 - 84 - (werte.length - 1) * 6) / werte.length;
    sz.rein(sz.add.rectangle(X + 12, y, LINKS - 24, 132, F.flaeche).setOrigin(0).setRounded(14));
    sz.rein(position(sz, X + 28, y + 28, sp.pos), passend(fett(sz, X + 80, y + 28, `${sp.vorname} ${sp.name}, ${sp.alter}`, 28).setOrigin(0, 0.5), 400), zahl(sz, X + LINKS - 28, y + 28, runde1(staerke(sp)), 36).setOrigin(1, 0.5));
    werte.forEach((k, j) => sz.rein(knopf(sz, X + 24 + b / 2 + j * (b + 6), y + 88, b, 72, `${WERTNAMEN[k]}\n${sp.werte[k]}`, () => einzelWahl(sz, e.id, k), { farbe: e.wert === k ? K.wahl : K.flaeche, groesse: 24 })));
    const weg = knopf(sz, X + LINKS - 24 - 36, y + 88, 72, 72, '', () => einzelRaus(sz, e.id), { farbe: K.flaeche });
    weg.add(sz.add.graphics().lineStyle(4, 0xeef3ff, 1).lineBetween(-10, -10, 10, 10).lineBetween(10, -10, -10, 10));
    sz.rein(weg);
  });
  // Rechts: Kader zum Auswählen (jüngste zuerst)
  const kader = [...v.kader].sort((a, b) => a.alter - b.alter || staerke(b) - staerke(a));
  sz.rein(tafel(sz, RX, Y, RB, H));
  sz.rein(fett(sz, RX + 24, Y + 34, 'Wer trainiert extra?', 28).setOrigin(0, 0.5), text(sz, RX + 24, Y + 66, 'Balken: Fortschritt', 24, T.text2).setOrigin(0, 0.5));
  sz.blaettern('einzel', kader, 6, RX + RB - 16, Y + 48).forEach((sp, i) => {
    const y = Y + 98 + i * 68, m = y + 32, drin = liste.some(e => e.id === sp.id);
    const bester = einzelWerte(sp).sort((a, b) => POSITIONEN[sp.pos].gewichte[b] - POSITIONEN[sp.pos].gewichte[a])[0];
    sz.rein(zeile(sz, RX + 12, y, RB - 24, 64, { gewaehlt: drin, aktion: () => (drin ? einzelRaus(sz, sp.id) : einzelWahl(sz, sp.id, bester)) })).spieler = sp.id;
    sz.rein(position(sz, RX + 28, m, sp.pos), passend(fett(sz, RX + 80, m, sp.name, 28).setOrigin(0, 0.5), 220), text(sz, RX + 330, m, `${sp.alter} J.`, 28, T.text2).setOrigin(0, 0.5));
    sz.rein(balken(sz, RX + 410, m, 90, 12, Math.max(0.02, Math.min(1, fortschritt(sp)))), zahl(sz, RX + RB - 28, m, runde1(staerke(sp)), 36).setOrigin(1, 0.5));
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
  sz.meldung = e.ok ? 'Sichtungstag: Nimm eines der drei Talente auf.' : e.grund;
  sz.sichern(); sz.neu();
  return e;
}
export function kandidatNehmen(sz, id) {
  const e = waehleKandidat(sz.stand, id);
  sz.meldung = e.ok ? `${e.spieler.vorname} ${e.spieler.name} kommt in die Jugend.` : e.grund;
  sz.sichern(); sz.neu();
  return e;
}

function jugendAnsicht(sz) {
  const s = sz.stand, j = jugend(s), v = eigenerVerein(s), b = j.bilanz ?? [0, 0, 0], l = j.spiele?.[0];
  sz.rein(tafel(sz, X, Y, B, H));
  const kand = j.sichtung?.saison === s.saison ? j.sichtung.kandidaten : [];
  if (kand.length) return sichtungstag(sz, kand, j);
  sz.rein(fett(sz, X + 24, Y + 34, j.spieler.length ? `${j.spieler.length} Talente, Trainer: ${STUFEN[personal(s, 'jugend')]}` : 'Keine Talente in der Jugend', 28).setOrigin(0, 0.5));
  const aj = j.spieler.length < TRAINING.jugendSpielMin ? `Die A-Jugend spielt erst ab ${TRAINING.jugendSpielMin} Talenten.` : `A-Jugend: ${b[0]} Siege, ${b[1]} Remis, ${b[2]} Niederlagen` + (l ? `, zuletzt ${l.th}:${l.tg}` : '');
  sz.rein(passend(text(sz, X + 24, Y + 66, aj, 24, T.text2).setOrigin(0, 0.5), 620));
  const m = sichtungMoeglich(s), fertig = j.sichtung?.saison === s.saison;
  sz.rein(knopf(sz, j.spieler.length > 5 ? R - 392 : R - 147, Y + 52, 270, 72, fertig ? 'Sichtung war schon' : `Sichtungstag ${euro(sichtungsKosten(s))}`, () => sichtungStarten(sz), { farbe: K.flaeche }).setAktiv(m.ok));
  const liste = [...j.spieler].sort((a, c) => staerke(c) - staerke(a));
  if (!liste.length) sz.rein(text(sz, X + B / 2, Y + 290, 'Im Sommer kommt der nächste Jahrgang.\nOder du lädst zum Sichtungstag ein.', 28, T.text2, { align: 'center' }).setOrigin(0.5));
  else [['Name', 80, 0], ['Alter', 380, 1], ['Talent', 410, 0], ['Stärke', 660, 1]].forEach(([n, x, o]) => sz.rein(text(sz, X + x, Y + 112, n, 24, T.leise).setOrigin(o, 0.5)));
  sz.blaettern('jugend', liste, 5, R - 12, Y + 52).forEach((sp, i) => {
    const y = Y + 130 + i * 76, t = talentSchaetzung(s, sp), my = y + 36, pate = sp.mentor ? spielerVon(v, sp.mentor) : null, frage = sz.jugendFrage === sp.id;
    sz.rein(zeile(sz, X + 12, y, B - 24, 72));
    sz.rein(position(sz, X + 28, my, sp.pos), passend(fett(sz, X + 80, my, `${sp.vorname} ${sp.name}`, 28).setOrigin(0, 0.5), 240));
    sz.rein(text(sz, X + 380, my, String(sp.alter), 28, sp.alter >= TRAINING.jugendAusscheiden - 1 ? T.gelb : T.text).setOrigin(1, 0.5));
    sz.rein(text(sz, X + 410, my - 14, sterne(t), 24, T.text).setOrigin(0, 0.5), text(sz, X + 410, my + 16, genau(t), 24, T.leise).setOrigin(0, 0.5));
    sz.rein(zahl(sz, X + 660, my, runde1(staerke(sp)), 36).setOrigin(1, 0.5));
    const kn = (x, br, name, fn, farbe = K.flaeche) => sz.rein(knopf(sz, x + br / 2, my, br, 64, name, fn, { farbe, groesse: 24 }));
    kn(X + 684, 186, pate ? `Pate ${pate.name}` : 'Pate wählen', () => { sz.pateFuer = sp.id; sz.neu(); }, pate ? K.wahl : K.flaeche);
    kn(X + 878, 172, 'Zu den Profis', () => jugendHoch(sz, sp.id)).setAktiv(v.kader.length < TRANSFER.kaderMax);
    kn(X + 1058, 154, frage ? 'Sicher?' : 'Entlassen', () => jugendWeg(sz, sp.id), frage ? K.gefahr : K.flaeche);
  });
  if (sz.pateFuer) pateFenster(sz);
}
// Drei Kandidaten, einer darf bleiben
function sichtungstag(sz, kand, j) {
  sz.rein(fett(sz, X + B / 2, Y + 50, 'Sichtungstag: Einer darf bleiben', 36).setOrigin(0.5));
  kand.forEach((sp, i) => {
    const b = (B - 48 - 32) / 3, x = X + 24 + i * (b + 16), y = Y + 100, m = x + b / 2, t = talentSchaetzung(sz.stand, sp);
    sz.rein(sz.add.rectangle(x, y, b, H - 124, F.flaeche).setOrigin(0).setRounded(16));
    sz.rein(passend(fett(sz, m, y + 50, `${sp.vorname} ${sp.name}`, 28).setOrigin(0.5), b - 32), text(sz, m, y + 90, `${POSITIONEN[sp.pos].name}, ${sp.alter} Jahre`, 28, T.text2).setOrigin(0.5));
    sz.rein(zahl(sz, m, y + 164, runde1(staerke(sp)), 84).setOrigin(0.5));
    sz.rein(text(sz, m, y + 236, sterne(t), 36).setOrigin(0.5), text(sz, m, y + 272, `Talent ${genau(t)}`, 24, T.leise).setOrigin(0.5));
    sz.rein(knopf(sz, m, y + 336, b - 40, 72, 'Aufnehmen', () => kandidatNehmen(sz, sp.id), { farbe: K.flaeche }).setAktiv(j.spieler.length < TRAINING.jugendMax));
  });
}
// Fenster: Pate für ein Talent auswählen
function pateFenster(sz) {
  const s = sz.stand, t = jugend(s).spieler.find(x => x.id === sz.pateFuer), W = FENSTER;
  if (!t) { sz.pateFuer = 0; return; }
  const zu = () => { sz.pateFuer = 0; sz.neu(); }, kand = mentorKandidaten(s, t).slice(0, 8);
  sz.rein(fensterRahmen(sz, `Pate für ${t.vorname} ${t.name} (${t.pos})`, zu));
  sz.rein(text(sz, W.x + 32, W.y + 106, `Gleiche Position lernt ${Math.round((TRAINING.mentorGleich - 1) * 100)} % schneller, andere ${Math.round((TRAINING.mentorAnders - 1) * 100)} %.`, 24, T.text2).setOrigin(0, 0.5));
  if (!kand.length) sz.rein(text(sz, W.x + W.b / 2, W.y + 300, `Kein freier Spieler ab ${TRAINING.mentorAb} Jahren im Kader.`, 28, T.text2).setOrigin(0.5));
  kand.forEach((m, i) => {
    const b = (W.b - 64 - 16) / 2, x = W.x + 32 + (i % 2) * (b + 16), y = W.y + 136 + Math.floor(i / 2) * 84;
    sz.rein(zeile(sz, x, y, b, 76, { gewaehlt: t.mentor === m.id, aktion: () => pateWaehlen(sz, t.id, m.id) }));
    sz.rein(position(sz, x + 18, y + 38, m.pos), passend(fett(sz, x + 72, y + 38, m.name, 28).setOrigin(0, 0.5), b - 260), text(sz, x + b - 18, y + 38, `${m.alter} Jahre`, 24, m.pos === t.pos ? T.gut : T.text2).setOrigin(1, 0.5));
  });
  if (t.mentor) sz.rein(knopf(sz, W.x + W.b / 2, W.u - 60, 360, 72, 'Ohne Pate', () => pateWaehlen(sz, t.id, 0), { farbe: K.flaeche }));
}
