import { T, F, K } from '../ui/thema.js';
// Oberfläche für den Reiter „Training“: Trainingsplan mit Entwicklung des Kaders und die Jugendabteilung.
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { text, knopf, tafel, kuerze, tippflaeche } from '../ui.js';
import { POSITIONEN, STUFEN, WERTNAMEN } from '../daten/inhalte.js';
import { TRAINING, TRANSFER } from '../daten.js';
import { eigenerVerein, euro, spielerVon } from '../kern/liga.js';
import { staerke } from '../kern/spieler.js';
import { personal } from '../kern/verein.js';
import { training, setzeTraining, trainingslager, lagerMoeglich, fortschritt, veraenderung, einzel, einzelWerte, setzeEinzel, entferneEinzel } from '../kern/training.js';
import { jugend, hochziehen, entlassen, talentSchaetzung, jahrgangsGroesse, mentorKandidaten, setzeMentor, sichtung, sichtungMoeglich, sichtungsKosten, waehleKandidat } from '../kern/jugend.js';
import { zufall } from '../kern/zufall.js';

const OBEN = 92, UNTEN = 632, GRAU = K.flaeche, GRUEN = K.wahl;
export const TRAINING_ANSICHTEN = [['plan', 'Trainingsplan'], ['einzel', 'Einzeltraining'], ['jugend', 'Jugend']];
export const SCHWERPUNKT_TEXT = {
  ausgewogen: ['Ausgewogen', 'Alle Werte der Position wachsen gleichmäßig.'],
  technik: ['Technik', 'Technik und Übersicht schnell, Tempo und Kraft langsam.'],
  kondition: ['Kondition', 'Tempo und Kraft schnell, der Rest langsam.'],
  torwart: ['Torwart', 'Torhüter lernen Halten, Feldspieler ausgewogen.'],
  erholung: ['Erholung', 'Kein Fortschritt, +8 Frische je Woche, keine Verletzungen.']
};
export const INTENSITAET_TEXT = { locker: 'Locker', normal: 'Normal', hart: 'Hart' };
const zahl1 = x => (x > 0 ? '+' : x < 0 ? '−' : '±') + Math.abs(x).toFixed(1).replace('.', ',');

export function zeichneTraining(sz) {
  const y0 = OBEN + 8;
  TRAINING_ANSICHTEN.forEach(([id, name], i) => sz.rein(knopf(sz, 124 + i * 208, y0 + 34, 200, 56, name, () => { sz.trainingAnsicht = id; sz.meldung = ''; sz.jugendFrage = 0; sz.pateFuer = 0; sz.neu(); }, { farbe: sz.trainingAnsicht === id ? GRUEN : GRAU, groesse: 22 })));
  ({ jugend: jugendAnsicht, einzel: einzelAnsicht }[sz.trainingAnsicht] ?? plan)(sz, y0 + 72);
  if (sz.meldung) sz.rein(text(sz, 640, UNTEN - 18, sz.meldung, 22, T.gelb).setOrigin(0.5));
}

// ---------- Trainingsplan ----------
export function waehleTraining(sz, werte) { setzeTraining(sz.stand, werte); sz.sichern(); sz.neu(); }
export function lagerBuchen(sz) {
  const s = sz.stand, e = trainingslager(s, zufall((s.zufall ^ 0x1a6e) >>> 0));
  sz.meldung = e.ok ? 'Trainingslager gebucht: alle frisch, Teamgeist für 3 Spieltage.' : e.grund;
  sz.sichern(); sz.neu();
  return e;
}

function plan(sz, y) {
  const s = sz.stand, t = training(s), h = UNTEN - y - 34, int = TRAINING.intensitaeten[t.intensitaet];
  sz.rein(tafel(sz, 16, y, 616, h), tafel(sz, 648, y, 616, h));
  sz.rein(text(sz, 36, y + 12, 'Schwerpunkt der Woche', 24, T.text, { fontStyle: 'bold' }));
  Object.keys(SCHWERPUNKT_TEXT).forEach((id, i) => {
    const x = 128 + (i % 3) * 192, yy = y + 74 + Math.floor(i / 3) * 62;
    sz.rein(knopf(sz, x, yy, 184, 56, SCHWERPUNKT_TEXT[id][0], () => waehleTraining(sz, { schwerpunkt: id }), { farbe: t.schwerpunkt === id ? GRUEN : GRAU, groesse: 22 }));
  });
  sz.rein(text(sz, 36, y + 170, SCHWERPUNKT_TEXT[t.schwerpunkt][1], 20, T.text2, { wordWrap: { width: 576 } }));
  sz.rein(text(sz, 36, y + 206, 'Intensität', 24, T.text, { fontStyle: 'bold' }));
  Object.keys(INTENSITAET_TEXT).forEach((id, i) => sz.rein(knopf(sz, 128 + i * 192, y + 268, 184, 56, INTENSITAET_TEXT[id], () => waehleTraining(sz, { intensitaet: id }), { farbe: t.intensitaet === id ? GRUEN : GRAU, groesse: 22 })));
  const risiko = int.risiko === 0 ? 'keine Verletzungen' : int.risiko < 0.01 ? 'selten Verletzungen' : 'öfter Verletzungen';
  const frische = int.frische ? `Frische ${int.frische > 0 ? '+' : '−'}${Math.abs(int.frische)} je Woche` : 'Frische bleibt';
  sz.rein(text(sz, 36, y + 304, `Fortschritt ${Math.round(int.fortschritt * 100)} % · ${frische} · ${risiko}`, 20, T.text2));
  // Trainingslager
  const m = lagerMoeglich(s);
  sz.rein(text(sz, 36, y + 344, t.teamgeist > 0 ? `Teamgeist aus dem Lager: noch ${t.teamgeist} Spieltag${t.teamgeist > 1 ? 'e' : ''}` : 'Trainingslager: vor Spieltag 1 und in der Winterpause', 20, t.teamgeist > 0 ? T.gut : T.leise, { wordWrap: { width: 300 } }));
  sz.rein(knopf(sz, 486, y + 360, 252, 56, `Trainingslager ${euro(TRAINING.lagerKosten)}`, () => lagerBuchen(sz), { farbe: GRAU, groesse: 20 }).setAktiv(m.ok));

  // Rechts: Entwicklung seit Saisonbeginn
  const v = eigenerVerein(s), liste = [...v.kader].sort((a, b) => veraenderung(s, b) - veraenderung(s, a) || staerke(b) - staerke(a));
  const neu = new Set((s.letzteFortschritte ?? []).map(([id]) => id)); // ▲ = in der letzten Woche besser geworden
  const proSeite = 8, seiten = Math.max(1, Math.ceil(liste.length / proSeite));
  sz.seite.training = Math.min(sz.seite.training ?? 0, seiten - 1);
  sz.rein(text(sz, 668, y + 12, 'Entwicklung seit Saisonbeginn', 24, T.text, { fontStyle: 'bold' }));
  sz.rein(text(sz, 668, y + 46, 'Spieler', 20, T.leise), text(sz, 948, y + 46, 'Stärke', 20, T.leise).setOrigin(1, 0), text(sz, 1040, y + 46, '+/−', 20, T.leise).setOrigin(1, 0), text(sz, 1064, y + 46, 'nächster Punkt', 20, T.leise));
  liste.slice(sz.seite.training * proSeite, (sz.seite.training + 1) * proSeite).forEach((sp, i) => {
    const yy = y + 92 + i * 36, d = veraenderung(s, sp);
    sz.rein(sz.add.circle(682, yy, 13, POSITIONEN[sp.pos].farbe), text(sz, 682, yy, sp.pos, 14, T.grund, { fontStyle: 'bold' }).setOrigin(0.5));
    const nt = text(sz, 702, yy, `${kuerze(sp.name, 12)} (${sp.alter})`, 21, sp.verletzt > 0 ? T.schlecht : T.text).setOrigin(0, 0.5);
    sz.rein(nt);
    if (neu.has(sp.id)) sz.rein(text(sz, 702 + nt.width + 8, yy, '▲', 18, T.gut).setOrigin(0, 0.5));
    sz.rein(text(sz, 948, yy, staerke(sp).toFixed(1).replace('.', ','), 21, T.gelb).setOrigin(1, 0.5));
    sz.rein(text(sz, 1040, yy, zahl1(d), 21, d > 0 ? T.gut : d < 0 ? T.schlecht : T.text2).setOrigin(1, 0.5));
    sz.rein(sz.add.rectangle(1068, yy, 172, 12, 0xffffff, 0.1).setOrigin(0, 0.5).setRounded(6), sz.add.rectangle(1068, yy, Math.max(12, 172 * Math.min(1, fortschritt(sp))), 12, F.blau).setOrigin(0, 0.5).setRounded(6));
  });
  if (seiten > 1) {
    sz.rein(text(sz, 1090, UNTEN - 64, `${sz.seite.training + 1}/${seiten}`, 22, T.leise).setOrigin(1, 0.5));
    sz.rein(knopf(sz, 1136, UNTEN - 64, 64, 48, '◀', () => { sz.seite.training = (sz.seite.training + seiten - 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
    sz.rein(knopf(sz, 1210, UNTEN - 64, 64, 48, '▶', () => { sz.seite.training = (sz.seite.training + 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
  }
  sz.rein(text(sz, 668, UNTEN - 64, '▲ = letzte Woche besser geworden. Jung\nund talentiert wächst schnell, ab 31 nicht.', 18, T.leise).setOrigin(0, 0.5));
}

// ---------- Jugend ----------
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

// ---------- Einzeltraining ----------
const zahlK = x => x.toFixed(1).replace('.', ',');
export function einzelWahl(sz, id, wert) {
  const e = setzeEinzel(sz.stand, id, wert);
  sz.meldung = e.ok ? '' : e.grund; sz.sichern(); sz.neu();
  return e;
}
export function einzelRaus(sz, id) { const e = entferneEinzel(sz.stand, id); sz.meldung = ''; sz.sichern(); sz.neu(); return e; }

function einzelAnsicht(sz, y) {
  const s = sz.stand, v = eigenerVerein(s), h = UNTEN - y - 34, liste = einzel(s), E = TRAINING.einzel;
  sz.rein(tafel(sz, 16, y, 616, h), tafel(sz, 648, y, 616, h));
  sz.rein(text(sz, 36, y + 12, `Einzeltraining · ${liste.length}/${E.max} Spieler`, 24, T.text, { fontStyle: 'bold' }));
  sz.rein(text(sz, 36, y + 44, `Der gewählte Wert lernt ${String(E.fokus).replace('.', ',')}-mal so schnell, die anderen ${Math.round(E.rest * 100)} %. Kostet ${E.frische} Frische je Woche.`, 20, T.text2, { wordWrap: { width: 576 } }));
  if (!liste.length) sz.rein(text(sz, 36, y + 120, 'Noch niemand. Rechts einen Spieler antippen.', 22, T.leise));
  liste.forEach((e, i) => {
    const sp = spielerVon(v, e.id), yy = y + 104 + i * 98;
    sz.rein(sz.add.rectangle(24, yy, 600, 92, 0xffffff, 0.04).setOrigin(0));
    sz.rein(sz.add.circle(48, yy + 22, 14, POSITIONEN[sp.pos].farbe), text(sz, 48, yy + 22, sp.pos, 14, T.grund, { fontStyle: 'bold' }).setOrigin(0.5));
    sz.rein(text(sz, 70, yy + 22, kuerze(`${sp.vorname} ${sp.name} (${sp.alter})`, 24), 22, T.text).setOrigin(0, 0.5));
    sz.rein(text(sz, 520, yy + 22, `Stärke ${zahlK(staerke(sp))}`, 20, T.gelb).setOrigin(1, 0.5));
    sz.rein(knopf(sz, 584, yy + 22, 64, 40, '✕', () => einzelRaus(sz, e.id), { farbe: GRAU, groesse: 22 }));
    einzelWerte(sp).forEach((k, j) => sz.rein(knopf(sz, 98 + j * 140, yy + 66, 132, 40, `${WERTNAMEN[k]} ${sp.werte[k]}`, () => einzelWahl(sz, e.id, k), { farbe: e.wert === k ? GRUEN : GRAU, groesse: 18 })));
  });
  sz.rein(text(sz, 36, UNTEN - 64, 'Am meisten bringt es bei jungen Spielern mit Talent.\nIm Postfach steht jede Woche, wer besser wurde.', 18, T.leise).setOrigin(0, 0.5));
  // Rechts: Kader zum Auswählen (jüngste zuerst)
  const kader = [...v.kader].sort((a, b) => a.alter - b.alter || staerke(b) - staerke(a)), proSeite = 8, seiten = Math.max(1, Math.ceil(kader.length / proSeite));
  sz.seite.einzel = Math.min(sz.seite.einzel ?? 0, seiten - 1);
  sz.rein(text(sz, 668, y + 12, 'Spieler hinzufügen', 24, T.text, { fontStyle: 'bold' }));
  sz.rein(text(sz, 668, y + 46, 'Spieler', 20, T.leise), text(sz, 1010, y + 46, 'Stärke', 20, T.leise).setOrigin(1, 0), text(sz, 1036, y + 46, 'nächster Punkt', 20, T.leise));
  kader.slice(sz.seite.einzel * proSeite, (sz.seite.einzel + 1) * proSeite).forEach((sp, i) => {
    const yy = y + 92 + i * 36, drin = liste.some(e => e.id === sp.id);
    const bester = einzelWerte(sp).sort((a, b) => POSITIONEN[sp.pos].gewichte[b] - POSITIONEN[sp.pos].gewichte[a])[0];
    sz.rein(tippflaeche(sz, 660, yy - 17, 592, 34, () => (drin ? einzelRaus(sz, sp.id) : einzelWahl(sz, sp.id, bester)), { alpha: drin ? 0.12 : 0.03, farbe: drin ? F.gut : 0xffffff }));
    sz.rein(sz.add.circle(682, yy, 13, POSITIONEN[sp.pos].farbe), text(sz, 682, yy, sp.pos, 14, T.grund, { fontStyle: 'bold' }).setOrigin(0.5));
    sz.rein(text(sz, 702, yy, kuerze(`${sp.name} (${sp.alter})`, 17), 21, drin ? T.gut : T.text).setOrigin(0, 0.5));
    sz.rein(text(sz, 1010, yy, zahlK(staerke(sp)), 21, T.gelb).setOrigin(1, 0.5));
    sz.rein(sz.add.rectangle(1040, yy, 200, 12, 0xffffff, 0.1).setOrigin(0, 0.5).setRounded(6), sz.add.rectangle(1040, yy, Math.max(12, 200 * Math.min(1, fortschritt(sp))), 12, F.blau).setOrigin(0, 0.5).setRounded(6));
  });
  if (seiten > 1) {
    sz.rein(text(sz, 1090, UNTEN - 64, `${sz.seite.einzel + 1}/${seiten}`, 22, T.leise).setOrigin(1, 0.5));
    sz.rein(knopf(sz, 1136, UNTEN - 64, 64, 48, '◀', () => { sz.seite.einzel = (sz.seite.einzel + seiten - 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
    sz.rein(knopf(sz, 1210, UNTEN - 64, 64, 48, '▶', () => { sz.seite.einzel = (sz.seite.einzel + 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
  }
  sz.rein(text(sz, 668, UNTEN - 64, 'Antippen: hinzufügen\noder herausnehmen', 18, T.leise).setOrigin(0, 0.5));
}

// ---------- Jugend: Paten, Sichtungstag, A-Jugend ----------
export function pateWaehlen(sz, talentId, mentorId) {
  const e = setzeMentor(sz.stand, talentId, mentorId);
  sz.pateFuer = 0; sz.meldung = e.ok ? (mentorId ? 'Pate eingeteilt: Das Talent lernt schneller.' : 'Kein Pate mehr.') : e.grund;
  sz.sichern(); sz.neu();
  return e;
}
export function sichtungStarten(sz) {
  const s = sz.stand, e = sichtung(s, zufall((s.seed ^ s.saison * 17 ^ 0x51c7) >>> 0));
  sz.meldung = e.ok ? 'Sichtungstag: Wählen Sie ein Talent aus.' : e.grund;
  sz.sichern(); sz.neu();
  return e;
}
export function kandidatNehmen(sz, id) {
  const e = waehleKandidat(sz.stand, id);
  sz.meldung = e.ok ? `${e.spieler.vorname} ${e.spieler.name} kommt in die Jugend.` : e.grund;
  sz.sichern(); sz.neu();
  return e;
}

function jugendKopf(sz, y) {
  const s = sz.stand, j = jugend(s), stufe = personal(s, 'jugend'), v = eigenerVerein(s), b = j.bilanz ?? [0, 0, 0], l = j.spiele?.[0];
  sz.rein(text(sz, 36, y + 12, `Jugend · Trainer: ${STUFEN[stufe]} · Internat: ${s.verein?.stadion.internat ? 'ja' : 'nein'} · Profikader ${v.kader.length}/${TRANSFER.kaderMax}`, 22, T.text, { fontStyle: 'bold' }));
  const aj = j.spieler.length < TRAINING.jugendSpielMin ? `A-Jugend spielt erst ab ${TRAINING.jugendSpielMin} Talenten.` : `A-Jugend: ${b[0]} S · ${b[1]} U · ${b[2]} N` + (l ? ` · zuletzt ${l.th}:${l.tg} gegen ${l.gegner}` + (l.tore.length ? ` (${kuerze(l.tore.join(', '), 30)})` : '') : '');
  sz.rein(text(sz, 36, y + 44, aj, 20, T.text2));
  const m = sichtungMoeglich(s), fertig = j.sichtung?.saison === s.saison;
  sz.rein(knopf(sz, 1130, y + 34, 236, 52, fertig ? 'Sichtung war schon' : `Sichtungstag ${euro(sichtungsKosten(s))}`, () => sichtungStarten(sz), { farbe: GRAU, groesse: 19 }).setAktiv(m.ok));
}

function jugendAnsicht(sz, y) {
  const s = sz.stand, j = jugend(s), h = UNTEN - y - 34, v = eigenerVerein(s);
  sz.rein(tafel(sz, 16, y, 1248, h));
  jugendKopf(sz, y);
  // Sichtungstag: drei Kandidaten, einer darf kommen
  const kand = j.sichtung?.saison === s.saison ? j.sichtung.kandidaten : [];
  if (kand.length) {
    sz.rein(text(sz, 36, y + 84, 'Sichtungstag: Ein Talent darf bleiben. Die anderen gehen wieder.', 22, T.gelb, { fontStyle: 'bold' }));
    kand.forEach((sp, i) => {
      const x = 36 + i * 408, yy = y + 124, t = talentSchaetzung(s, sp);
      sz.rein(sz.add.rectangle(x, yy, 392, 220, 0xffffff, 0.05).setOrigin(0).setRounded(8).setStrokeStyle(1, F.karteRand));
      sz.rein(sz.add.circle(x + 32, yy + 34, 18, POSITIONEN[sp.pos].farbe), text(sz, x + 32, yy + 34, sp.pos, 18, T.grund, { fontStyle: 'bold' }).setOrigin(0.5));
      sz.rein(text(sz, x + 62, yy + 34, kuerze(`${sp.vorname} ${sp.name}`, 20), 22, T.text, { fontStyle: 'bold' }).setOrigin(0, 0.5));
      sz.rein(text(sz, x + 20, yy + 76, `${sp.alter} Jahre · ${POSITIONEN[sp.pos].name} · Stärke ${zahlK(staerke(sp))}`, 20, T.text2));
      sz.rein(text(sz, x + 20, yy + 110, '★'.repeat(t.sterne) + '☆'.repeat(5 - t.sterne) + (t.fehler ? `  ± ${String(t.fehler).replace('.', ',')}` : '  genau'), 24, T.gelb));
      sz.rein(knopf(sz, x + 196, yy + 180, 300, 56, 'Aufnehmen', () => kandidatNehmen(sz, sp.id), { farbe: K.zweit, groesse: 22 }).setAktiv(j.spieler.length < TRAINING.jugendMax));
    });
    return;
  }
  const kopf = [['Pos', 36], ['Name', 84], ['Alter', 330], ['Stärke', 396], ['Talent (geschätzt)', 486], ['Pate', 712]];
  kopf.forEach(([n, x]) => sz.rein(text(sz, x, y + 80, n, 20, T.leise)));
  if (!j.spieler.length) sz.rein(text(sz, 36, y + 130, 'Zurzeit keine Talente in der Jugend. Im Sommer kommt der nächste Jahrgang, oder Sie laden zum Sichtungstag.', 22, T.text2));
  const liste = [...j.spieler].sort((a, b) => staerke(b) - staerke(a)), proSeite = 5, seiten = Math.max(1, Math.ceil(liste.length / proSeite));
  sz.seite.jugend = Math.min(sz.seite.jugend ?? 0, seiten - 1);
  liste.slice(sz.seite.jugend * proSeite, (sz.seite.jugend + 1) * proSeite).forEach((sp, i) => {
    const yy = y + 110 + i * 50, t = talentSchaetzung(s, sp), mitte = yy + 23, pate = sp.mentor ? spielerVon(v, sp.mentor) : null;
    sz.rein(sz.add.rectangle(24, yy, 1232, 46, 0xffffff, 0.04).setOrigin(0));
    sz.rein(sz.add.circle(52, mitte, 16, POSITIONEN[sp.pos].farbe), text(sz, 52, mitte, sp.pos, 18, T.grund, { fontStyle: 'bold' }).setOrigin(0.5));
    sz.rein(text(sz, 84, mitte, kuerze(`${sp.vorname} ${sp.name}`, 19), 22).setOrigin(0, 0.5));
    sz.rein(text(sz, 330, mitte, String(sp.alter), 22, sp.alter >= TRAINING.jugendAusscheiden - 1 ? T.gelb : T.text).setOrigin(0, 0.5));
    sz.rein(text(sz, 396, mitte, zahlK(staerke(sp)), 22, T.gelb).setOrigin(0, 0.5));
    sz.rein(text(sz, 486, mitte, '★'.repeat(t.sterne) + '☆'.repeat(5 - t.sterne) + (t.fehler ? ` ±${String(t.fehler).replace('.', ',')}` : ' genau'), 22, T.gelb).setOrigin(0, 0.5));
    sz.rein(knopf(sz, 800, mitte, 180, 44, pate ? kuerze(pate.name, 12) : 'Pate wählen', () => { sz.pateFuer = sp.id; sz.meldung = ''; sz.neu(); }, { farbe: pate ? K.wahl : GRAU, groesse: 19 }));
    sz.rein(knopf(sz, 990, mitte, 184, 44, 'Zu den Profis', () => jugendHoch(sz, sp.id), { farbe: K.zweit, groesse: 19 }).setAktiv(v.kader.length < TRANSFER.kaderMax));
    const frage = sz.jugendFrage === sp.id;
    sz.rein(knopf(sz, 1172, mitte, 160, 44, frage ? 'Sicher?' : 'Entlassen', () => jugendWeg(sz, sp.id), { farbe: frage ? K.gefahr : GRAU, groesse: 19 }));
  });
  if (seiten > 1) {
    sz.rein(text(sz, 1090, UNTEN - 64, `${sz.seite.jugend + 1}/${seiten}`, 22, T.leise).setOrigin(1, 0.5));
    sz.rein(knopf(sz, 1136, UNTEN - 64, 64, 48, '◀', () => { sz.seite.jugend = (sz.seite.jugend + seiten - 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
    sz.rein(knopf(sz, 1210, UNTEN - 64, 64, 48, '▶', () => { sz.seite.jugend = (sz.seite.jugend + 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
  }
  sz.rein(text(sz, 36, UNTEN - 64, `Wer in der A-Jugend spielt, lernt schneller. Ein Pate (ab ${TRAINING.mentorAb}, gleiche Position am besten) beschleunigt zusätzlich.`, 18, T.leise, { wordWrap: { width: 1000 } }).setOrigin(0, 0.5));
  if (sz.pateFuer) pateFenster(sz, y, h);
}

// Fenster: Pate für ein Talent auswählen
function pateFenster(sz, y, h) {
  const s = sz.stand, t = jugend(s).spieler.find(x => x.id === sz.pateFuer);
  if (!t) { sz.pateFuer = 0; return; }
  const kand = mentorKandidaten(s, t).slice(0, 8);
  sz.rein(sz.add.rectangle(0, 0, 1280, 720, 0x000000, 0.55).setOrigin(0).setInteractive());
  sz.rein(tafel(sz, 240, y + 10, 800, h - 20, 0.98));
  sz.rein(text(sz, 264, y + 26, `Pate für ${t.vorname} ${t.name} (${t.pos})`, 24, T.text, { fontStyle: 'bold' }));
  sz.rein(text(sz, 264, y + 60, `Gleiche Position: ${Math.round((TRAINING.mentorGleich - 1) * 100)} % schneller, andere: ${Math.round((TRAINING.mentorAnders - 1) * 100)} %.`, 20, T.text2));
  if (!kand.length) sz.rein(text(sz, 264, y + 110, `Kein freier Spieler ab ${TRAINING.mentorAb} Jahren im Kader.`, 22, T.leise));
  kand.forEach((m, i) => {
    const x = 444 + (i % 2) * 392, yy = y + 124 + Math.floor(i / 2) * 60;
    sz.rein(knopf(sz, x, yy, 380, 52, kuerze(`${m.pos} · ${m.name} (${m.alter})`, 26), () => pateWaehlen(sz, t.id, m.id), { farbe: t.mentor === m.id ? K.wahl : m.pos === t.pos ? K.zweit : GRAU, groesse: 20 }));
  });
  const yU = y + h - 52;
  if (t.mentor) sz.rein(knopf(sz, 444, yU, 380, 52, 'Keinen Paten', () => pateWaehlen(sz, t.id, 0), { farbe: GRAU, groesse: 20 }));
  sz.rein(knopf(sz, 836, yU, 380, 52, 'Schließen', () => { sz.pateFuer = 0; sz.neu(); }, { farbe: GRAU, groesse: 20 }));
}
