// Verein, Personal: links der Trainerstab, rechts die gewählte Person mit Auftrag und Nutzen oder drei Bewerber.
import { text, fett, zahl, knopf, tafel, zeile, passend, runde1, INHALT, KNOPF_H, T, F, K } from '../ui.js';
import { SCHAERFE } from '../ui/thema.js';
import { PERSONAL } from '../daten/inhalte.js';
import { AUFTRAEGE, KOENNEN, STAB_ZEICHEN } from '../daten/stab.js';
import { euro, saisonFinanzen } from '../kern/liga.js';
import { jahresPlus, jungerTorwart } from '../kern/training.js';
import { groesstesTalent } from '../kern/jugend.js';
import {
  personal, personVon, auftragVon, eingearbeitet, wirkungListe, eigenschaft, lohnVon, personalKosten, abfindung, bewerber, neueBewerberIn, einstellen, trennen, setzeAuftrag
} from '../kern/stab.js';

const { x: X, y: Y, h: H, r: R } = INHALT, LB = 460, RX = X + LB + 16, RB = R - RX;
const NUTZEN = {
  co: 'Frische zusätzlich geholt, über alle Spieler', tw: 'Gegentore verhindert (geschätzt)', physio: 'Spieltage Verletzungspause erspart',
  scout: 'nützliche Berichte geliefert', jugend: 'Wertpunkte zusätzlich in der Jugend gelernt'
};
const tage = n => `${n} ${n === 1 ? 'Spieltag' : 'Spieltagen'}`;

// Rundes Zeichen der Stelle. Einmal gezeichnet, danach aus dem Speicher.
function zeichen(sz, x, y, d, rolle, besetzt) {
  const name = `stab-${rolle}-${besetzt ? 1 : 0}-${d}`, px = Math.round(d * SCHAERFE);
  if (!sz.textures.exists(name)) {
    const t = sz.textures.createCanvas(name, px, px), c = t.getContext(), hex = f => '#' + f.toString(16).padStart(6, '0');
    c.scale(px / 48, px / 48);
    c.fillStyle = hex(besetzt ? F.spur : F.grund); c.beginPath(); c.arc(24, 24, 24, 0, 7); c.fill();
    c.strokeStyle = besetzt ? T.akzent : T.leise; c.lineWidth = 2.4; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(STAB_ZEICHEN[rolle]));
    t.refresh();
  }
  sz.rein(sz.add.image(x, y, name).setDisplaySize(d, d));
}
const tue = (sz, fn) => () => { const e = fn(); sz.meldung = e.grund; sz.stabFrage = ''; if (e.ok) sz.stabSuche = false; sz.sichern(); sz.neu(); return e; };

export function zeichneStab(sz) {
  const s = sz.stand, rolle = PERSONAL.some(p => p.id === sz.stabRolle) ? sz.stabRolle : (sz.stabRolle = 'co');
  sz.rein(tafel(sz, X, Y, LB, H), tafel(sz, RX, Y, RB, H));
  const f = saisonFinanzen(s), ein = f.zuschauer + f.sponsor + f.fernsehen + f.fanartikel + f.praemie, summe = personalKosten(s);
  sz.rein(fett(sz, X + 20, Y + 30, 'Dein Trainerstab', 36).setOrigin(0, 0.5), zahl(sz, X + LB - 20, Y + 30, euro(summe), 36).setOrigin(1, 0.5));
  sz.rein(text(sz, X + 20, Y + 58, s.spieltag > 1 && ein > 0 ? `Je Spieltag, das sind ${Math.max(1, Math.round(100 * summe * s.spieltag / ein))} % deiner Einnahmen` : 'Gehälter je Spieltag. Freie Stellen kosten nichts.', 24, T.text2).setOrigin(0, 0.5));
  PERSONAL.forEach((p, i) => {
    const yy = Y + 80 + i * 101, h = 93, wer = personVon(s, p.id), da = !!personal(s, p.id), my = yy + h / 2;
    const z = zeile(sz, X + 12, yy, LB - 24, h, { gewaehlt: p.id === rolle, aktion: () => { sz.stabRolle = p.id; sz.stabSuche = false; sz.stabFrage = ''; sz.neu(); } });
    z.stelle = p.id; sz.rein(z);
    zeichen(sz, X + 52, my, 52, p.id, da);
    sz.rein(text(sz, X + 92, yy + 20, p.name, 24, T.text2).setOrigin(0, 0.5));
    sz.rein(passend(fett(sz, X + 92, yy + 45, da ? wer?.name ?? 'Besetzt' : 'Stelle ist frei', 28, da ? T.text : T.gelb).setOrigin(0, 0.5), 240));
    sz.rein(passend(text(sz, X + 92, yy + 71, da ? `Auftrag: ${auftragVon(s, p.id).name}` : '3 Bewerber warten', 24, T.text2).setOrigin(0, 0.5), 240));
    if (da && wer) sz.rein(zahl(sz, X + LB - 28, my, euro(lohnVon(s, wer)), 36).setOrigin(1, 0.5));
  });
  if (!personal(s, rolle) || sz.stabSuche) zeigeBewerber(sz, rolle); else zeigePerson(sz, rolle);
}

function zeigePerson(sz, rolle) {
  const s = sz.stand, p = personVon(s, rolle), def = PERSONAL.find(x => x.id === rolle), x = RX + 24, b = RB - 48, k = personal(s, rolle);
  zeichen(sz, x + 44, Y + 64, 88, rolle, true);
  sz.rein(text(sz, x + 108, Y + 30, `${def.name}${p ? `, ${p.alter} Jahre` : ''}, ${KOENNEN[k]}`, 24, T.text2).setOrigin(0, 0.5));
  sz.rein(fett(sz, x + 108, Y + 60, p?.name ?? 'Besetzt', 36).setOrigin(0, 0.5));
  if (p) {
    sz.rein(text(sz, x + 108, Y + 92, `„${p.spruch}“`, 28, T.text2).setOrigin(0, 0.5));
    [[`Stärke: ${p.staerke}`, p.plus, T.gut], [`Macke: ${p.macke}`, p.minus, T.gelb]].forEach(([titel, w, f], i) => {
      const bb = (b - 12) / 2, xx = x + i * (bb + 12);
      sz.rein(zeile(sz, xx, Y + 124, bb, 66));
      sz.rein(passend(fett(sz, xx + 14, Y + 144, titel, 28, f).setOrigin(0, 0.5), bb - 28), passend(text(sz, xx + 14, Y + 170, eigenschaft(w), 24, T.text2).setOrigin(0, 0.5), bb - 28));
    });
  }
  const an = auftragVon(s, rolle), fertig = eingearbeitet(s, rolle);
  sz.rein(fett(sz, x, Y + 218, 'Auftrag', 36).setOrigin(0, 0.5));
  sz.rein(text(sz, x + b, Y + 218, fertig ? 'Ein neuer Auftrag wirkt erst nach dem nächsten Spieltag' : 'Eingewöhnung: wirkt nach dem nächsten Spieltag', 24, fertig ? T.leise : T.gelb).setOrigin(1, 0.5));
  AUFTRAEGE[rolle].liste.forEach((a, i) => {
    const bb = (b - 24) / 3, xx = x + i * (bb + 12), z = zeile(sz, xx, Y + 240, bb, 104, { gewaehlt: a.id === an.id, aktion: tue(sz, () => setzeAuftrag(s, rolle, a.id)) });
    z.auftrag = a.id; sz.rein(z);
    sz.rein(fett(sz, xx + 14, Y + 262, a.name, 28).setOrigin(0, 0.5), text(sz, xx + 14, Y + 280, a.text, 24, T.text2, { wordWrap: { width: bb - 28 } }));
  });
  // Nutzen: links die Zahl der Saison, rechts was gerade wirkt
  const n = s.verein.stab[rolle].nutzen, ny = Y + 360, liste = wirkungListe(s, rolle).slice(0, ['talent', 'diamant'].includes(an.id) ? 4 : 5);
  sz.rein(sz.add.rectangle(x, ny, b, 160, F.grund, 0.6).setOrigin(0).setRounded(10));
  sz.rein(text(sz, x + 18, ny + 24, `Saison ${s.saison}`, 24, T.leise).setOrigin(0, 0.5));
  sz.rein(zahl(sz, x + 18, ny + 72, ['tw', 'jugend'].includes(rolle) ? runde1(n) : Math.round(n).toLocaleString('de-DE'), 84, n > 0 ? T.gut : T.text2).setOrigin(0, 0.5));
  sz.rein(text(sz, x + 18, ny + 108, NUTZEN[rolle], 24, T.text2, { wordWrap: { width: 210 } }));
  sz.rein(sz.add.rectangle(x + 250, ny + 16, 1, 128, 0xffffff, 0.14).setOrigin(0));
  sz.rein(text(sz, x + 270, ny + 24, 'Wirkt gerade', 24, T.leise).setOrigin(0, 0.5));
  if (!liste.length) sz.rein(text(sz, x + 270, ny + 50, 'Noch nichts.', 24, T.text2).setOrigin(0, 0.5));
  liste.forEach((w, i) => sz.rein(passend(text(sz, x + 270, ny + 50 + i * 23, w.text, 24, w.gut ? T.gut : T.gelb).setOrigin(0, 0.5), b - 290)));
  // Wen betrifft es? Beim Torwarttalent und beim Rohdiamanten steht der Name dabei.
  const kind = an.id === 'talent' ? jungerTorwart(s) : an.id === 'diamant' ? groesstesTalent(s) : null, mitName = an.id === 'talent' || an.id === 'diamant';
  if (mitName) sz.rein(passend(text(sz, x + 270, ny + 142, !kind ? 'Gerade gibt es niemanden zu fördern.' : jahresPlus(kind) > 0 ? `Schützling: ${kind.name}, ${kind.alter} Jahre` : `${kind.name} ist mit ${kind.alter} zu alt, um noch dazuzulernen.`, 24, kind && jahresPlus(kind) > 0 ? T.text : T.gelb).setOrigin(0, 0.5), b - 290));
  const frage = sz.stabFrage === rolle, ab = abfindung(s, rolle), yk = Y + H - 38;
  sz.rein(knopf(sz, x + 95, yk, 190, KNOPF_H, 'Bewerber ansehen', () => { sz.stabSuche = true; sz.stabFrage = ''; sz.neu(); }, { farbe: K.flaeche }));
  sz.rein(knopf(sz, x + 295, yk, 190, KNOPF_H, frage ? 'Sicher?' : 'Trennen', () => { if (frage) tue(sz, () => trennen(s, rolle))(); else { sz.stabFrage = rolle; sz.neu(); } }, { farbe: frage ? K.gefahr : K.flaeche }).setAktiv(s.kasse >= ab));
  sz.rein(text(sz, x + 404, yk, `Abfindung ${euro(ab)}`, 24, T.text2).setOrigin(0, 0.5));
}

function zeigeBewerber(sz, rolle) {
  const s = sz.stand, def = PERSONAL.find(p => p.id === rolle), x = RX + 24, b = RB - 48, da = personal(s, rolle), ab = da ? abfindung(s, rolle) : 0;
  sz.rein(fett(sz, x, Y + 32, da ? `Ersatz für ${personVon(s, rolle)?.name ?? def.name}` : `${def.name} gesucht`, 36).setOrigin(0, 0.5));
  sz.rein(text(sz, x, Y + 62, `Neue Bewerber in ${tage(neueBewerberIn(s))}.` + (ab ? ` Die Trennung kostet ${euro(ab)} Abfindung.` : ' Gehalt je Spieltag, Trennung kostet vier Gehälter.'), 24, T.text2).setOrigin(0, 0.5));
  if (da) sz.rein(knopf(sz, x + b - 60, Y + 40, 120, KNOPF_H, 'Zurück', () => { sz.stabSuche = false; sz.neu(); }, { farbe: K.flaeche }));
  bewerber(s, rolle).forEach((p, i) => {
    const h = 156, yy = Y + 90 + i * (h + 10), tb = b - 220;
    sz.rein(zeile(sz, x, yy, b, h));
    const name = sz.rein(fett(sz, x + 18, yy + 28, p.name, 36).setOrigin(0, 0.5));
    sz.rein(text(sz, x + 18 + (Array.isArray(name) ? name[0] : name).width + 12, yy + 30, `${p.alter} Jahre, ${KOENNEN[p.k]}`, 24, T.text2).setOrigin(0, 0.5));
    sz.rein(passend(text(sz, x + 18, yy + 58, `„${p.spruch}“`, 28, T.text2).setOrigin(0, 0.5), tb));
    [[p.staerke, p.plus, T.gut], [p.macke, p.minus, T.gelb]].forEach(([n, w, f], j) => {
      const t = fett(sz, x + 18, yy + 92 + j * 30, `${n}:`, 28, f).setOrigin(0, 0.5);
      sz.rein(t, passend(text(sz, x + 26 + t.width, yy + 92 + j * 30, eigenschaft(w), 24, T.text2).setOrigin(0, 0.5), tb - t.width - 8));
    });
    sz.rein(zahl(sz, x + b - 96, yy + 38, euro(lohnVon(s, p)), 36).setOrigin(0.5), text(sz, x + b - 96, yy + 64, 'je Spieltag', 24, T.leise).setOrigin(0.5));
    const kn = knopf(sz, x + b - 96, yy + 112, 156, KNOPF_H, 'Einstellen', tue(sz, () => einstellen(s, rolle, p.id)), { farbe: K.flaeche }).setAktiv(!ab || s.kasse >= ab);
    kn.bewerber = p.id; sz.rein(kn);
  });
}
