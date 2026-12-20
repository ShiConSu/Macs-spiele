// Oberfläche für den Reiter „Training“: Trainingsplan mit Entwicklung des Kaders und die Jugendabteilung.
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { text, knopf, tafel, kuerze } from '../ui.js';
import { POSITIONEN, STUFEN } from '../daten/inhalte.js';
import { TRAINING, TRANSFER } from '../daten.js';
import { eigenerVerein, euro } from '../kern/liga.js';
import { staerke } from '../kern/spieler.js';
import { personal } from '../kern/verein.js';
import { training, setzeTraining, trainingslager, lagerMoeglich, fortschritt, veraenderung } from '../kern/training.js';
import { jugend, hochziehen, entlassen, talentSchaetzung, jahrgangsGroesse } from '../kern/jugend.js';
import { zufall } from '../kern/zufall.js';

const OBEN = 92, UNTEN = 632, GRAU = 0x24352b, GRUEN = 0x2f9e5b;
export const TRAINING_ANSICHTEN = [['plan', 'Trainingsplan'], ['jugend', 'Jugend']];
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
  TRAINING_ANSICHTEN.forEach(([id, name], i) => sz.rein(knopf(sz, 124 + i * 208, y0 + 34, 200, 56, name, () => { sz.trainingAnsicht = id; sz.meldung = ''; sz.jugendFrage = 0; sz.neu(); }, { farbe: sz.trainingAnsicht === id ? GRUEN : GRAU, groesse: 22 })));
  (sz.trainingAnsicht === 'jugend' ? jugendAnsicht : plan)(sz, y0 + 72);
  if (sz.meldung) sz.rein(text(sz, 640, UNTEN - 18, sz.meldung, 22, '#f2c230').setOrigin(0.5));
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
  sz.rein(text(sz, 36, y + 12, 'Schwerpunkt der Woche', 24, '#ffffff', { fontStyle: 'bold' }));
  Object.keys(SCHWERPUNKT_TEXT).forEach((id, i) => {
    const x = 128 + (i % 3) * 192, yy = y + 74 + Math.floor(i / 3) * 62;
    sz.rein(knopf(sz, x, yy, 184, 56, SCHWERPUNKT_TEXT[id][0], () => waehleTraining(sz, { schwerpunkt: id }), { farbe: t.schwerpunkt === id ? GRUEN : GRAU, groesse: 22 }));
  });
  sz.rein(text(sz, 36, y + 170, SCHWERPUNKT_TEXT[t.schwerpunkt][1], 20, '#cfe3d4', { wordWrap: { width: 576 } }));
  sz.rein(text(sz, 36, y + 206, 'Intensität', 24, '#ffffff', { fontStyle: 'bold' }));
  Object.keys(INTENSITAET_TEXT).forEach((id, i) => sz.rein(knopf(sz, 128 + i * 192, y + 268, 184, 56, INTENSITAET_TEXT[id], () => waehleTraining(sz, { intensitaet: id }), { farbe: t.intensitaet === id ? GRUEN : GRAU, groesse: 22 })));
  const risiko = int.risiko === 0 ? 'keine Verletzungen' : int.risiko < 0.01 ? 'selten Verletzungen' : 'öfter Verletzungen';
  const frische = int.frische ? `Frische ${int.frische > 0 ? '+' : '−'}${Math.abs(int.frische)} je Woche` : 'Frische bleibt';
  sz.rein(text(sz, 36, y + 304, `Fortschritt ${Math.round(int.fortschritt * 100)} % · ${frische} · ${risiko}`, 20, '#cfe3d4'));
  // Trainingslager
  const m = lagerMoeglich(s);
  sz.rein(text(sz, 36, y + 344, t.teamgeist > 0 ? `Teamgeist aus dem Lager: noch ${t.teamgeist} Spieltag${t.teamgeist > 1 ? 'e' : ''}` : 'Trainingslager: vor Spieltag 1 und in der Winterpause', 20, t.teamgeist > 0 ? '#7fd37f' : '#9fb8a6', { wordWrap: { width: 300 } }));
  sz.rein(knopf(sz, 486, y + 360, 252, 56, `Trainingslager ${euro(TRAINING.lagerKosten)}`, () => lagerBuchen(sz), { farbe: GRAU, groesse: 20 }).setAktiv(m.ok));

  // Rechts: Entwicklung seit Saisonbeginn
  const v = eigenerVerein(s), liste = [...v.kader].sort((a, b) => veraenderung(s, b) - veraenderung(s, a) || staerke(b) - staerke(a));
  const proSeite = 8, seiten = Math.max(1, Math.ceil(liste.length / proSeite));
  sz.seite.training = Math.min(sz.seite.training ?? 0, seiten - 1);
  sz.rein(text(sz, 668, y + 12, 'Entwicklung seit Saisonbeginn', 24, '#ffffff', { fontStyle: 'bold' }));
  sz.rein(text(sz, 668, y + 46, 'Spieler', 20, '#9fb8a6'), text(sz, 948, y + 46, 'Stärke', 20, '#9fb8a6').setOrigin(1, 0), text(sz, 1040, y + 46, '+/−', 20, '#9fb8a6').setOrigin(1, 0), text(sz, 1064, y + 46, 'nächster Punkt', 20, '#9fb8a6'));
  liste.slice(sz.seite.training * proSeite, (sz.seite.training + 1) * proSeite).forEach((sp, i) => {
    const yy = y + 92 + i * 36, d = veraenderung(s, sp);
    sz.rein(sz.add.circle(682, yy, 13, POSITIONEN[sp.pos].farbe), text(sz, 682, yy, sp.pos, 14, '#0f1a14', { fontStyle: 'bold' }).setOrigin(0.5));
    sz.rein(text(sz, 702, yy, kuerze(`${sp.name} (${sp.alter})`, 17), 21, sp.verletzt > 0 ? '#ff8a80' : '#ffffff').setOrigin(0, 0.5));
    sz.rein(text(sz, 948, yy, staerke(sp).toFixed(1).replace('.', ','), 21, '#f2c230').setOrigin(1, 0.5));
    sz.rein(text(sz, 1040, yy, zahl1(d), 21, d > 0 ? '#7fd37f' : d < 0 ? '#ff8a80' : '#cfe3d4').setOrigin(1, 0.5));
    sz.rein(sz.add.rectangle(1068, yy, 172, 12, 0x000000, 0.45).setOrigin(0, 0.5), sz.add.rectangle(1068, yy, Math.max(2, 172 * Math.min(1, fortschritt(sp))), 12, 0x7fd37f).setOrigin(0, 0.5));
  });
  if (seiten > 1) {
    sz.rein(text(sz, 1090, UNTEN - 64, `${sz.seite.training + 1}/${seiten}`, 22, '#9fb8a6').setOrigin(1, 0.5));
    sz.rein(knopf(sz, 1136, UNTEN - 64, 64, 48, '◀', () => { sz.seite.training = (sz.seite.training + seiten - 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
    sz.rein(knopf(sz, 1210, UNTEN - 64, 64, 48, '▶', () => { sz.seite.training = (sz.seite.training + 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
  }
  sz.rein(text(sz, 668, UNTEN - 64, 'Junge mit Talent wachsen am schnellsten,\nab 31 lassen alle nach.', 18, '#9fb8a6').setOrigin(0, 0.5));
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

function jugendAnsicht(sz, y) {
  const s = sz.stand, j = jugend(s), stufe = personal(s, 'jugend'), h = UNTEN - y - 34, v = eigenerVerein(s);
  sz.rein(tafel(sz, 16, y, 1248, h));
  sz.rein(text(sz, 36, y + 12, `Jugendabteilung · Jugendtrainer: ${STUFEN[stufe]} · Internat: ${s.verein?.stadion.internat ? 'ja' : 'nein'}`, 24, '#ffffff', { fontStyle: 'bold' }));
  sz.rein(text(sz, 36, y + 46, `Nächster Jahrgang im Sommer: ${jahrgangsGroesse(s)} Talente. Mit 19 gehen Talente ohne Profivertrag. Profikader: ${v.kader.length}/${TRANSFER.kaderMax}.`, 20, '#cfe3d4'));
  const kopf = [['Pos', 36], ['Name', 84], ['Alter', 390], ['Stärke', 470], ['Talent (geschätzt)', 580]];
  kopf.forEach(([n, x]) => sz.rein(text(sz, x, y + 84, n, 20, '#9fb8a6')));
  if (!j.spieler.length) sz.rein(text(sz, 36, y + 130, 'Zurzeit keine Talente in der Jugend. Im Sommer kommt der nächste Jahrgang.', 22, '#cfe3d4'));
  const liste = [...j.spieler].sort((a, b) => staerke(b) - staerke(a)), proSeite = 6, seiten = Math.max(1, Math.ceil(liste.length / proSeite));
  sz.seite.jugend = Math.min(sz.seite.jugend ?? 0, seiten - 1);
  liste.slice(sz.seite.jugend * proSeite, (sz.seite.jugend + 1) * proSeite).forEach((sp, i) => {
    const yy = y + 116 + i * 50, t = talentSchaetzung(s, sp), mitte = yy + 23;
    sz.rein(sz.add.rectangle(24, yy, 1232, 46, 0xffffff, 0.04).setOrigin(0));
    sz.rein(sz.add.circle(52, mitte, 16, POSITIONEN[sp.pos].farbe), text(sz, 52, mitte, sp.pos, 18, '#0f1a14', { fontStyle: 'bold' }).setOrigin(0.5));
    sz.rein(text(sz, 84, mitte, kuerze(`${sp.vorname} ${sp.name}`, 22), 22).setOrigin(0, 0.5));
    sz.rein(text(sz, 390, mitte, String(sp.alter), 22, sp.alter >= TRAINING.jugendAusscheiden - 1 ? '#f2c230' : '#ffffff').setOrigin(0, 0.5));
    sz.rein(text(sz, 470, mitte, staerke(sp).toFixed(1).replace('.', ','), 22, '#f2c230').setOrigin(0, 0.5));
    sz.rein(text(sz, 580, mitte, '★'.repeat(t.sterne) + '☆'.repeat(5 - t.sterne) + (t.fehler ? `  ± ${String(t.fehler).replace('.', ',')}` : '  genau'), 22, '#f2c230').setOrigin(0, 0.5));
    sz.rein(knopf(sz, 960, mitte, 200, 44, 'Zu den Profis', () => jugendHoch(sz, sp.id), { farbe: GRUEN, groesse: 20 }).setAktiv(v.kader.length < TRANSFER.kaderMax));
    const frage = sz.jugendFrage === sp.id;
    sz.rein(knopf(sz, 1160, mitte, 176, 44, frage ? 'Sicher?' : 'Entlassen', () => jugendWeg(sz, sp.id), { farbe: frage ? 0xb23a30 : GRAU, groesse: 20 }));
  });
  if (seiten > 1) {
    sz.rein(text(sz, 1090, UNTEN - 64, `${sz.seite.jugend + 1}/${seiten}`, 22, '#9fb8a6').setOrigin(1, 0.5));
    sz.rein(knopf(sz, 1136, UNTEN - 64, 64, 48, '◀', () => { sz.seite.jugend = (sz.seite.jugend + seiten - 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
    sz.rein(knopf(sz, 1210, UNTEN - 64, 64, 48, '▶', () => { sz.seite.jugend = (sz.seite.jugend + 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
  }
  sz.rein(text(sz, 36, UNTEN - 64, 'Talente lernen jede Woche dazu. Ein besserer Jugendtrainer (Verein → Personal) bringt bessere Talente und schätzt sie genauer.', 18, '#9fb8a6', { wordWrap: { width: 1000 } }).setOrigin(0, 0.5));
}
