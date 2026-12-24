// Sichtungstag im Jugendbereich: Fenster mit der Wahl (selbst zuschauen oder Trainer schicken), Start des Mini-Games, danach die Kandidaten.
import { text, fett, zahl, knopf, passend, fensterRahmen, runde1, FENSTER, INHALT, KNOPF_H, T, F, K } from '../ui.js';
import { POSITIONEN } from '../daten/inhalte.js';
import { TRAINING } from '../daten.js';
import { euro, stufeVon } from '../kern/liga.js';
import { staerke } from '../kern/spieler.js';
import { sichtung, sichtungsKosten, sichtungMoeglich, waehleKandidat, talentSchaetzung, eigenheit, freieKoepfe } from '../kern/jugend.js';
import { KOEPFE } from '../daten/nachwuchs.js';
import { talentBild } from '../ui/talentkopf.js';
import { krisenOrt, filmhoehe, STREIFEN } from '../ui/lehrfilm.js';
import { zufall } from '../kern/zufall.js';

const { x: X, y: Y, b: B, h: H } = INHALT, LB = 824, FB = 756; // Breite der linken Karte und des Films
const startwert = s => (s.seed ^ s.saison * 17 ^ 0x51c7) >>> 0;
const punkte = x => (x > 0 ? '+' : x < 0 ? '−' : '±') + Math.abs(x).toFixed(1).replace('.', ',');

export function sichtungFragen(sz) { const m = sichtungMoeglich(sz.stand); if (!m.ok) { sz.meldung = m.grund; sz.neu(); return m; } sz.sichtungOffen = true; sz.neu(); return m; }
// Ohne Mini-Game oder mit dessen Ergebnis: Geld weg, Kandidaten da
export function sichtungStarten(sz, spiel = null) {
  const s = sz.stand, e = sichtung(s, zufall(startwert(s)), spiel);
  sz.sichtungOffen = false; sz.meldung = e.ok ? '' : e.grund; sz.sichern(); sz.neu();
  return e;
}
export function kandidatNehmen(sz, id) {
  const e = waehleKandidat(sz.stand, id);
  sz.meldung = e.ok ? `${e.spieler.vorname} ${e.spieler.name} kommt in die Jugend.` : e.grund;
  sz.sichern(); sz.neu();
  return e;
}
export function sichtungFenster(sz) {
  const W = { ...FENSTER, y: 150, h: 420 }, zu = () => { sz.sichtungOffen = false; sz.neu(); }, a = TRAINING.sichtungAusgang, b = (W.b - 48 - 20) / 2, y = W.y + 112;
  sz.rein(fensterRahmen(sz, `Sichtungstag für ${euro(sichtungsKosten(sz.stand))}`, zu, W), text(sz, W.x + 24, W.y + 74, 'Einmal je Saison kommen Kinder aus der ganzen Region zum Probetraining. Eines davon darf bleiben.', 28, T.text2).setOrigin(0, 0.5));
  [['Selbst zuschauen', 'Wer die echten Talente erkennt, darf sich eines davon aussuchen.', [['Sehr gut beobachtet', `Kandidaten ${punkte(a.held)} Stärke`, T.gut], ['Ganz gut', 'Kandidaten wie beim Trainer', T.text2], ['Nichts gesehen', `Nur ${TRAINING.sichtungWenig}, ${punkte(a.abgebrannt)} Stärke`, T.schlecht]], K.haupt, () => starteSichtung(sz)],
    ['Den Trainer schicken', 'Er bringt drei ordentliche Kandidaten mit, ohne Risiko.', [['Immer gleich', 'Drei Kandidaten', T.text2]], K.flaeche, () => sichtungStarten(sz)]].forEach(([name, satz, zeilen, farbe, los], i) => {
    const x = W.x + 24 + i * (b + 20);
    sz.rein(sz.add.rectangle(x, y, b, 284, F.flaeche).setOrigin(0).setRounded(10), fett(sz, x + 20, y + 30, name, 36).setOrigin(0, 0.5), text(sz, x + 20, y + 52, satz, 28, T.text2, { wordWrap: { width: b - 40 }, lineSpacing: 3 }));
    zeilen.forEach(([l, r, f], k) => sz.rein(text(sz, x + 20, y + 128 + k * 30, l, 28, T.text2).setOrigin(0, 0.5), fett(sz, x + b - 20, y + 128 + k * 30, r, 28, f).setOrigin(1, 0.5)));
    sz.rein(knopf(sz, x + b / 2, y + 246, b - 40, KNOPF_H, name, los, { farbe }));
  });
}
// Das Mini-Game läuft in der linken Karte. Bezahlt wird erst mit dem Ergebnis.
export function starteSichtung(sz) {
  const s = sz.stand, h = filmhoehe(FB), x = X + (LB - FB) / 2, y = Y + (H - h - STREIFEN) / 2;
  sz.sichtungOffen = false; sz.sichtungLaeuft = true; sz.sichern(); sz.neu();
  sz.rein(sz.add.rectangle(X, Y, LB, H, F.karte).setOrigin(0).setRounded(12), sz.add.rectangle(x - 3, y + STREIFEN - 3, FB + 6, h + 6, 0x0b0908).setOrigin(0).setRounded(10), text(sz, x + FB / 2, y + STREIFEN + h / 2, 'Gleich geht es los …', 28, T.leise).setOrigin(0.5));
  const dunkel = [sz.add.rectangle(0, 0, 1280, 100, F.nacht, 0.35).setOrigin(0), sz.add.rectangle(X + LB + 8, 100, 1280 - X - LB - 8, 620, F.nacht, 0.35).setOrigin(0)];
  sz.input.enabled = false; sz.input.setDefaultCursor('default');
  const zurueck = () => {
    const film = sz.scene.get('Sichtung'), kaputt = film.ladefehler;
    film.scene.stop(); dunkel.forEach(o => o.destroy()); sz.sichtungLaeuft = false; sz.input.enabled = true;
    if (kaputt) sz.meldung = 'Das Mini-Game lädt gerade nicht. Bitte noch einmal versuchen.';
    sz.neu();
  };
  sz.scene.launch('Sichtung', { fenster: { x, y, b: FB }, ort: krisenOrt(stufeVon(s)), seed: startwert(s), frei: freieKoepfe(s), alle: [...Array(KOEPFE).keys()],
    ergebnis: (art, b) => { sichtung(s, zufall(startwert(s)), { art, koepfe: b.gefunden }); sz.sichern(); }, // zählt sofort, auch wenn danach das Fenster zugeht
    fertig: zurueck, zurueck });
}
// Die Kandidaten, einer darf bleiben
export function zeichneKandidaten(sz, kand, j) {
  sz.rein(fett(sz, X + B / 2, Y + 36, `${{ held: 'Sehr gut beobachtet! ', glimpflich: 'Ganz gut beobachtet. ', abgebrannt: 'Wenig gesehen. ' }[j.sichtung.art] ?? 'Sichtungstag: '}Einer darf bleiben`, 36).setOrigin(0.5));
  const n = kand.length, b = (B - 48 - 32) / 3, links = X + (B - n * b - (n - 1) * 16) / 2;
  kand.forEach((sp, i) => {
    const x = links + i * (b + 16), y = Y + 68, m = x + b / 2, t = talentSchaetzung(sz.stand, sp), e = eigenheit(sp);
    sz.rein(sz.add.rectangle(x, y, b, 508, F.flaeche).setOrigin(0).setRounded(10));
    sz.rein(talentBild(sz, sp.kopf, m - 90, y + 16, 180, 180));
    sz.rein(passend(fett(sz, m, y + 220, `${sp.vorname} ${sp.name}`, 36).setOrigin(0.5), b - 32), text(sz, m, y + 248, `${POSITIONEN[sp.pos].name}, ${sp.alter} Jahre`, 28, T.text2).setOrigin(0.5));
    sz.rein(zahl(sz, m, y + 292, runde1(staerke(sp)), 84).setOrigin(0.5));
    sz.rein(text(sz, m, y + 336, '★'.repeat(t.sterne) + '☆'.repeat(5 - t.sterne), 36).setOrigin(0.5), text(sz, m, y + 360, `Talent ${t.fehler ? `± ${String(t.fehler).replace('.', ',')}` : 'sicher'}`, 24, T.leise).setOrigin(0.5));
    if (e) sz.rein(fett(sz, m, y + 392, e.name, 28).setOrigin(0.5), text(sz, m, y + 408, e.wirkung, 24, T.akzent, { align: 'center', wordWrap: { width: b - 40 } }).setOrigin(0.5, 0));
    sz.rein(knopf(sz, m, y + 474, b - 40, KNOPF_H, 'Aufnehmen', () => kandidatNehmen(sz, sp.id), { farbe: K.flaeche }).setAktiv(j.spieler.length < TRAINING.jugendMax));
  });
}
