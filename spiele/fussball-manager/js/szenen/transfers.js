// Oberfläche für Transfermarkt und Verträge: Bereich „Transfers“, Verhandlungsfenster, Vertrag und Verkauf eigener Spieler.
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { text, fett, zahl, knopf, hauptknopf, auswahlKnopf, tafel, zeile, position, umschalter, passend, balken, fensterRahmen, runde1, FENSTER, INHALT, KNOPF_H, T, F, K } from '../ui.js';
import { POSITIONEN, WERTNAMEN } from '../daten/inhalte.js';
import { TRANSFER } from '../daten.js';
import { vereinsDaten, eigenerVerein, spielerVon, euro } from '../kern/liga.js';
import { staerke } from '../kern/spieler.js';
import { scoutKosten } from '../kern/verein.js';
import { eigenStufe, verkaufsAerger } from '../kern/eigengewaechs.js';
import {
  fenster, fensterHinweis, marktListe, schaetzung, scoute, istGescoutet, besitzer, ablose, gehaltsWunsch, wunschLaufzeit,
  bieten, verlaengern, aufListe, setzeAufListe, angebotAnnehmen, angebotAblehnen, rolle, absageGrund, unverkaeuflich
} from '../kern/transfer.js';
import { oeffneAkte } from './akte.js';
import { eigenartName, eigenartSymbol } from '../ui/eigenart.js';
import { charakter, bindeText } from '../kern/charakter.js';

const { x: X, y: Y, b: B, h: H, r: R } = INHALT, W = FENSTER;
export const TRANSFER_ANSICHTEN = [['markt', 'Markt'], ['angebote', 'Angebote'], ['verlauf', 'Verlauf']];
const sterne = n => '★'.repeat(n) + '☆'.repeat(5 - n);
// Schrittweite der Plus- und Minusknöpfe: etwa ein Zwanzigstel, immer ein glatter Betrag
export const schritt = x => { const z = 10 ** Math.floor(Math.log10(Math.max(20, x))); return Math.max(1, x / z < 2 ? z / 10 : x / z < 5 ? z / 5 : z / 2); };
const mehr = x => Math.round(x + schritt(x)), weniger = x => Math.max(0, Math.round(x - schritt(x * 0.99)));
export const POS_FILTER = [['', 'Alle'], ['TW', 'Tor'], ['AB', 'Abwehr'], ['MF', 'Mittelfeld'], ['ST', 'Sturm']];
export const ALTER_FILTER = [['', 'Alle'], ['jung', 'Bis 23'], ['mitte', '24 bis 29'], ['alt', 'Ab 30']];
const SORTIERUNG = [['staerke', 'Stärke'], ['preis', 'Preis']];

export function staerkeText(stand, s) {
  const g = schaetzung(stand, s);
  return g.genau ? runde1(staerke(s)) : `${g.von}–${g.bis}`;
}

// ---------- Bereich Transfers ----------
export function zeichneTransfers(sz) {
  ({ angebote: zeichneAngebote, verlauf: zeichneVerlauf }[sz.transfer.ansicht] ?? zeichneMarkt)(sz);
}
function zeichneMarkt(sz) {
  const st = sz.stand, t = sz.transfer;
  const filter = (x, b, titel, schluessel, liste) => sz.rein(auswahlKnopf(sz, x, Y, b, titel, liste.find(([id]) => id === t[schluessel])[1], () =>
    sz.waehleAus(titel, liste.map(([id, name]) => ({ id, name })), t[schluessel], id => { t[schluessel] = id; sz.seite.markt = 0; sz.neu(); })));
  filter(X, 180, 'Position', 'pos', POS_FILTER); filter(X + 188, 150, 'Alter', 'alter', ALTER_FILTER); filter(X + 346, 150, 'Sortierung', 'sortierung', SORTIERUNG);
  sz.rein(knopf(sz, X + 504 + 75, Y + 24, 150, 48, 'Nur günstige', () => { t.nurListe = !t.nurListe; sz.seite.markt = 0; sz.neu(); }, { farbe: t.nurListe ? K.wahl : K.flaeche }));
  const kader = eigenerVerein(st).kader.length;
  sz.rein(text(sz, X + 676, Y + 24, `Kader: ${kader} von ${TRANSFER.kaderMax}`, 28, kader >= TRANSFER.kaderMax ? T.gelb : T.text2).setOrigin(0, 0.5));

  const liste = marktListe(st, { pos: t.pos, alter: t.alter, nurListe: t.nurListe, sortierung: t.sortierung }), ty = Y + 60, ky = ty + 18, rh = 30;
  sz.rein(tafel(sz, X, ty, B, H - 60));
  [['Pos', 16, 0], ['Spieler', 56, 0], ['Alter', 316, 1], ['Verein', 336, 0], ['Charakter', 540, 0], ['Talent', 722, 0], ['Vertrag', 868, 1], ['Ablöse', 990, 1], ['Gehalt', 1100, 1], ['Stärke', B - 16, 1]].forEach(([n, x, o]) => sz.rein(text(sz, X + x, ky, n, 24, T.leise).setOrigin(o, 0.5)));
  const proSeite = Math.floor((H - 60 - 44) / rh);
  sz.blaettern('markt', liste, proSeite, R, Y + 24).forEach((e, i) => {
    const s = e.s, y = ty + 34 + i * rh, m = y + rh / 2, g = schaetzung(st, s);
    sz.rein(zeile(sz, X + 8, y, B - 16, rh, { blank: i % 2 === 1, aktion: () => oeffneVerhandlung(sz, s.id) })).spieler = s.id;
    sz.rein(position(sz, X + 16, m, s.pos), passend(fett(sz, X + 56, m, `${s.vorname} ${s.name}`, 28).setOrigin(0, 0.5), 222), eigenartName(sz, X + 540, m, s, 172));
    sz.rein(text(sz, X + 316, m, String(s.alter), 28, T.text2).setOrigin(1, 0.5));
    sz.rein(passend(text(sz, X + 336, m, e.verein ? vereinsDaten(e.verein).name : 'vereinslos', 28, e.verein ? T.text2 : T.gut).setOrigin(0, 0.5), 194));
    sz.rein(text(sz, X + 722, m, sterne(g.talent), 24, T.text).setOrigin(0, 0.5));
    sz.rein(text(sz, X + 868, m, String(s.vertrag?.bis ?? '–'), 28, T.text2).setOrigin(1, 0.5));
    sz.rein(text(sz, X + 990, m, e.verein ? euro(e.preis) : 'frei', 28, !e.verein || e.gelistet ? T.gut : T.text).setOrigin(1, 0.5));
    sz.rein(text(sz, X + 1100, m, euro(gehaltsWunsch(st, s, true)), 28, T.text2).setOrigin(1, 0.5));
    sz.rein(zahl(sz, X + B - 16, m, staerkeText(st, s), 28, g.genau ? T.text : T.text2).setOrigin(1, 0.5));
  });
  if (!liste.length) sz.rein(text(sz, X + B / 2, Y + 300, 'Keine Spieler für diese Auswahl.', 28, T.text2).setOrigin(0.5));
}
export const ort = id => vereinsDaten(id).name.split(' ').at(-1);

// Links Angebote oder die eigene Verkaufsliste, rechts alles über den gewählten Spieler.
function zeichneAngebote(sz) {
  const st = sz.stand, m = st.markt, eigen = eigenerVerein(st), offen = !!fenster(st), lb = 640, seite = sz.angebotSeite === 'verkauf' ? 'verkauf' : 'angebote';
  const angebote = m.angebote.map(a => ({ a, s: spielerVon(eigen, a.spieler) })).filter(x => x.s), liste = m.eigeneListe.map(l => ({ l, s: spielerVon(eigen, l.id) })).filter(z => z.s);
  const zeilen = seite === 'angebote' ? angebote : liste, schluessel = z => (z.a ? 'a' + z.a.nr : 'l' + z.s.id);
  sz.rein(tafel(sz, X, Y, lb, H));
  sz.rein(umschalter(sz, X + 12, Y + 12, zeilen.length > 8 ? 380 : lb - 24, KNOPF_H, [['angebote', `Angebote ${angebote.length || ''}`.trim()], ['verkauf', `Zum Verkauf ${liste.length || ''}`.trim()]], seite, id => { sz.angebotSeite = id; sz.neu(); }));
  if (!zeilen.some(z => schluessel(z) === sz.angebotWahl)) sz.angebotWahl = zeilen.length ? schluessel(zeilen[0]) : '';
  const seiteInhalt = zeilen.length > 8 ? sz.blaettern('angebote', zeilen, 8, X + lb - 12, Y + 32) : zeilen;
  seiteInhalt.forEach((z, i) => {
    const { a, l, s } = z, y = Y + 64 + i * 62, my = y + 28;
    const o = sz.rein(zeile(sz, X + 12, y, lb - 24, 56, { gewaehlt: schluessel(z) === sz.angebotWahl, aktion: () => { sz.angebotWahl = schluessel(z); sz.neu(); } })); o.angebot = a?.nr;
    sz.rein(position(sz, X + 28, my - 11, s.pos), passend(fett(sz, X + 68, my - 11, `${s.vorname} ${s.name}`, 28).setOrigin(0, 0.5), 300), text(sz, X + 68, my + 12, `${s.alter} Jahre, ${sterne(s.talent)}`, 24, T.text2).setOrigin(0, 0.5));
    sz.rein(fett(sz, X + lb - 100, my - 11, euro(a ? a.betrag : l.preis), 28, a && a.betrag >= s.marktwert ? T.gut : T.text).setOrigin(1, 0.5), passend(text(sz, X + lb - 100, my + 12, a ? ort(a.von) : 'dein Preis', 24, T.text2).setOrigin(1, 0.5), 200));
    sz.rein(zahl(sz, X + lb - 28, my, runde1(staerke(s)), 36).setOrigin(1, 0.5));
  });
  if (!zeilen.length) sz.rein(text(sz, X + lb / 2, Y + 240, seite === 'verkauf' ? 'Niemand steht zum Verkauf.\nIm Kader einen Spieler wählen,\ndann „Verkaufen“ antippen.' : offen ? 'Noch keine Angebote. Sie kommen\nnach den Spieltagen im offenen Fenster.' : 'Angebote gibt es nur, solange\ndas Transferfenster offen ist.', 28, T.text2, { align: 'center' }).setOrigin(0.5));
  zeichneAngebotDetail(sz, zeilen.find(z => schluessel(z) === sz.angebotWahl), X + lb + 16, offen);
}
function zeichneAngebotDetail(sz, z, x, offen) {
  const st = sz.stand, b = R - x;
  sz.rein(tafel(sz, x, Y, b, H));
  if (!z) { sz.rein(text(sz, x + b / 2, Y + 240, 'Hier steht alles über den\nSpieler, für den geboten wird.', 28, T.leise, { align: 'center' }).setOrigin(0.5)); return; }
  const { a, l, s } = z, stat = st.statistik[s.id] ?? [0, 0], ro = rolle(st, s);
  sz.rein(zahl(sz, x + b - 24, Y + 40, runde1(staerke(s)), 84).setOrigin(1, 0.5));
  sz.rein(text(sz, x + 24, Y + 24, s.vorname, 24, T.text2).setOrigin(0, 0.5), passend(fett(sz, x + 24, Y + 48, s.name, 36).setOrigin(0, 0.5), b - 160));
  sz.rein(text(sz, x + 24, Y + 80, `${POSITIONEN[s.pos].name}, ${s.alter} Jahre, Talent ${sterne(s.talent)}`, 24, T.text2).setOrigin(0, 0.5));
  sz.rein(eigenartSymbol(sz, x + 33, Y + 102, s), passend(text(sz, x + 50, Y + 102, `${charakter(s).name}: ${charakter(s).wirkung}`, 24, T.text2).setOrigin(0, 0.5), b - 74));
  // Werte links, Lage rechts
  const gew = POSITIONEN[s.pos].gewichte, sp = 290;
  Object.keys(gew).sort((p, q) => gew[q] - gew[p]).forEach((k, i) => { const y = Y + 134 + i * 28; sz.rein(text(sz, x + 24, y, WERTNAMEN[k], 24, T.text2).setOrigin(0, 0.5), balken(sz, x + 120, y, 120, 8, s.werte[k] / 20), fett(sz, x + sp - 14, y, String(s.werte[k]), 24).setOrigin(1, 0.5)); });
  const fakten = [['Spiele, Tore', `${stat[0]}, ${stat[1]}`], ['Vertrag bis', String(s.vertrag.bis), s.vertrag.bis <= st.saison ? T.gelb : T.text], ['Pro Woche', euro(s.vertrag.gehalt)], ['Marktwert', euro(s.marktwert)]];
  fakten.forEach(([n, w, f = T.text], i) => { const y = Y + 134 + i * 28; sz.rein(text(sz, x + sp + 18, y, n, 24, T.text2).setOrigin(0, 0.5), fett(sz, x + b - 24, y, w, 24, f).setOrigin(1, 0.5)); });
  sz.rein(sz.add.rectangle(x + 24, Y + 250, b - 48, 1, 0xffffff, 0.12).setOrigin(0));
  sz.rein(fett(sz, x + 24, Y + 274, ro.stamm ? 'Steht in deiner Elf' : `Nummer ${ro.rang} von ${ro.von} auf seiner Position`, 24, ro.stamm ? T.gelb : T.text).setOrigin(0, 0.5));
  sz.rein(passend(text(sz, x + 24, Y + 300, ro.ersatz ? `Ersatz wäre ${ro.ersatz.name}, Stärke ${runde1(staerke(ro.ersatz))}` : 'Auf seiner Position rückt niemand nach', 24, ro.ersatz ? T.text2 : T.schlecht).setOrigin(0, 0.5), b - 48));
  const aerger = verkaufsAerger(st, s);
  if (aerger) sz.rein(passend(text(sz, x + 24, Y + 325, `${eigenStufe(st, s).name}: Ein Verkauf kostet ${aerger} Fans-Punkte`, 24, T.schlecht).setOrigin(0, 0.5), b - 48));
  const kn = (b - 64) / 2;
  if (a) {
    const p = Math.round((a.betrag / Math.max(1, s.marktwert) - 1) * 100);
    sz.rein(passend(fett(sz, x + 24, Y + 352, `${vereinsDaten(a.von).name} bietet ${euro(a.betrag)}`, 36).setOrigin(0, 0.5), b - 48), text(sz, x + 24, Y + 382, Math.abs(p) < 2 ? 'So viel wie sein Marktwert' : `${Math.abs(p)} % ${p > 0 ? 'über' : 'unter'} seinem Marktwert`, 24, p >= 0 ? T.gut : T.schlecht).setOrigin(0, 0.5));
    sz.rein(knopf(sz, x + 24 + kn / 2, Y + H - 44, kn, KNOPF_H, 'Ablehnen', () => { angebotAblehnen(st, a.nr); sz.meldung = 'Angebot abgelehnt.'; sz.sichern(); sz.neu(); }, { farbe: K.flaeche }), knopf(sz, x + b - 24 - kn / 2, Y + H - 44, kn, KNOPF_H, 'Annehmen', () => { sz.meldung = angebotAnnehmen(st, a.nr).grund; sz.sichern(); sz.neu(); }, { farbe: K.flaeche }).setAktiv(offen));
  } else {
    sz.rein(fett(sz, x + 24, Y + 352, `Du verlangst ${euro(l.preis)}`, 36).setOrigin(0, 0.5));
    sz.rein(knopf(sz, x + b / 2, Y + H - 44, b - 48, KNOPF_H, 'Preis ändern', () => oeffneProfil(sz, s.id, 'verkauf'), { farbe: K.flaeche }));
  }
}

function zeichneVerlauf(sz) {
  const st = sz.stand, name = id => (id ? ort(id) : 'vereinslos');
  sz.rein(tafel(sz, X, Y, B, H));
  sz.rein(fett(sz, X + 24, Y + 32, 'Letzte Wechsel in der Liga', 36).setOrigin(0, 0.5));
  sz.blaettern('verlauf', st.markt.transfers, 17, R - 12, Y + 32).forEach((tr, i) => {
    const y = Y + 84 + i * 30, eigen = tr.von === st.eigen || tr.nach === st.eigen, f = eigen ? T.gelb : T.text;
    if (i % 2 === 0) sz.rein(sz.add.rectangle(X + 10, y - 15, B - 20, 30, F.flaeche).setOrigin(0).setRounded(6));
    sz.rein(text(sz, X + 28, y, `${tr.saison}, ${tr.spieltag + 1}. Spieltag`, 28, T.leise).setOrigin(0, 0.5), passend(fett(sz, X + 270, y, tr.name, 28, f).setOrigin(0, 0.5), 340));
    sz.rein(passend(text(sz, X + 630, y, `${name(tr.von)} zu ${name(tr.nach)}`, 28, eigen ? T.gelb : T.text2).setOrigin(0, 0.5), 400), text(sz, R - 28, y, tr.betrag ? euro(tr.betrag) : 'ablösefrei', 28, T.text2).setOrigin(1, 0.5));
  });
  if (!st.markt.transfers.length) sz.rein(text(sz, X + B / 2, Y + 280, 'Noch keine Wechsel.', 28, T.text2).setOrigin(0.5));
}

// ---------- Fenster ----------
export function schliesse(sz) { sz.fenster = null; sz.neu(); }
// Zahl mit − und +, rechts daneben ein Hinweis (z. B. der Wunsch des Spielers)
function regler(sz, y, name, wert, minus, plus, hinweis = '') {
  sz.rein(text(sz, W.x + 24, y, name, 28, T.text2).setOrigin(0, 0.5));
  sz.rein(knopf(sz, W.x + 240, y, KNOPF_H, KNOPF_H, '−', minus, { farbe: K.flaeche, groesse: 36 }), fett(sz, W.x + 360, y, wert, 28).setOrigin(0.5), knopf(sz, W.x + 480, y, KNOPF_H, KNOPF_H, '+', plus, { farbe: K.flaeche, groesse: 36 }));
  if (hinweis) sz.rein(text(sz, W.x + 524, y, hinweis, 24, T.text2).setOrigin(0, 0.5));
}
function laufzeit(sz, y, f, beginn, aendern, hinweis = '') {
  sz.rein(text(sz, W.x + 24, y, 'Vertrag bis', 28, T.text2).setOrigin(0, 0.5));
  sz.rein(umschalter(sz, W.x + 220, y - KNOPF_H / 2, 280, KNOPF_H, [1, 2, 3].map(l => [l, String(beginn + l)]), f.laufzeit, aendern));
  if (hinweis) sz.rein(text(sz, W.x + 524, y, hinweis, 24, T.text2).setOrigin(0, 0.5));
}
const meldungFuss = (sz, meldung, farbe) => { if (meldung) sz.rein(text(sz, W.x + W.b / 2, W.u - 92, meldung, 24, farbe, { align: 'center', wordWrap: { width: W.b - 80 } }).setOrigin(0.5)); };

// Verhandlung mit einem fremden oder vereinslosen Spieler
export function oeffneVerhandlung(sz, id) {
  const s = finde(sz.stand, id);
  if (!s) return;
  const lz = wunschLaufzeit(s);
  sz.fenster = { art: 'verhandlung', id, betrag: ablose(sz.stand, s), laufzeit: lz, gehalt: gehaltsWunsch(sz.stand, s, true, lz), meldung: '', farbe: T.gelb };
  sz.neu();
}
export function finde(stand, id) {
  for (const v of Object.values(stand.vereine)) { const s = spielerVon(v, id); if (s) return s; }
  return stand.markt.vereinslos.find(s => s.id === id) ?? null;
}
export function zeichneVerhandlung(sz) {
  const st = sz.stand, f = sz.fenster, s = finde(st, f.id);
  if (!s || besitzer(st, s)?.id === st.eigen) { sz.fenster = null; return; }
  const v = besitzer(st, s), offen = !!fenster(st), g = schaetzung(st, s);
  sz.rein(fensterRahmen(sz, `${s.vorname} ${s.name}`, () => schliesse(sz)));
  sz.rein(text(sz, W.x + 24, W.y + 72, `${POSITIONEN[s.pos].name}, ${s.alter} Jahre, ${v ? vereinsDaten(v.id).name : 'vereinslos'}`, 28, T.text2).setOrigin(0, 0.5));
  const werte = g.genau ? `Technik ${s.werte.tec}, Tempo ${s.werte.tmp}, Kraft ${s.werte.kra}, Übersicht ${s.werte.ueb}, Torwart ${s.werte.tor}` : 'Geschätzt. Ein Scout schaut ihn sich genau an.';
  sz.rein(fett(sz, W.x + 24, W.y + 104, `Stärke ${staerkeText(st, s)}`, 28).setOrigin(0, 0.5), text(sz, W.x + 180, W.y + 104, sterne(g.talent), 28).setOrigin(0, 0.5), text(sz, W.x + 24, W.y + 132, werte, 24, T.text2).setOrigin(0, 0.5));
  if (!istGescoutet(st, s)) sz.rein(knopf(sz, W.r - 260, W.y + 100, 180, KNOPF_H, `Scout ${euro(scoutKosten(st))}`, () => { const e = scoute(st, s); f.meldung = e.ok ? 'Der Scout hat ihn genau angeschaut.' : e.grund; f.farbe = e.ok ? T.gut : T.schlecht; sz.sichern(); sz.neu(); }, { farbe: K.flaeche }));
  sz.rein(knopf(sz, W.r - 84, W.y + 100, 144, KNOPF_H, 'Laufbahn', () => oeffneAkte(sz, s.id), { farbe: K.flaeche }));
  sz.rein(eigenartSymbol(sz, W.x + 34, W.y + 170, s, 22), passend(fett(sz, W.x + 54, W.y + 162, `${charakter(s).name}: ${charakter(s).wirkung}`, 24).setOrigin(0, 0.5), W.b - 80), passend(text(sz, W.x + 54, W.y + 182, `Als Kapitän: ${bindeText(s)}`, 24, T.text2).setOrigin(0, 0.5), W.b - 80));
  let y = W.y + 232;
  if (v) regler(sz, y, 'Ablöse', euro(f.betrag), () => { f.betrag = weniger(f.betrag); sz.neu(); }, () => { f.betrag = mehr(f.betrag); sz.neu(); }, `Forderung ${euro(ablose(st, s))}`);
  else sz.rein(text(sz, W.x + 24, y, 'Keine Ablöse, nur Gehalt und Laufzeit.', 28, T.gut).setOrigin(0, 0.5));
  y += 56;
  regler(sz, y, 'Gehalt je Woche', euro(f.gehalt), () => { f.gehalt = Math.max(5, weniger(f.gehalt)); sz.neu(); }, () => { f.gehalt = mehr(f.gehalt); sz.neu(); }, `Wunsch ${euro(gehaltsWunsch(st, s, true, f.laufzeit))}`);
  y += 56;
  laufzeit(sz, y, f, st.saison - 1, l => { f.laufzeit = l; f.gehalt = gehaltsWunsch(st, s, true, l); sz.neu(); }, `Wunsch ${st.saison - 1 + wunschLaufzeit(s)}, Kasse ${euro(st.kasse)}`);
  const sperre = !offen ? fensterHinweis(st) : absageGrund(st, s) || unverkaeuflich(st, s);
  meldungFuss(sz, f.meldung || sperre, f.meldung ? f.farbe : T.gelb);
  sz.rein(hauptknopf(sz, W.x + W.b / 2, W.u - 44, 300, 48, 'Angebot abgeben', () => abgeben(sz)).setAktiv(offen && !sperre));
}
export function abgeben(sz) {
  const st = sz.stand, f = sz.fenster, s = finde(st, f.id);
  const e = bieten(st, s, { betrag: f.betrag, gehalt: f.gehalt, laufzeit: f.laufzeit });
  if (e.gegen?.betrag) f.betrag = e.gegen.betrag;
  if (e.gegen?.gehalt) f.gehalt = e.gegen.gehalt;
  sz.sichern();
  if (e.ok) { sz.fenster = null; sz.meldung = e.grund; sz.neu(); return e; }
  f.meldung = e.grund + (e.gegen ? ' Wert ist eingetragen.' : ''); f.farbe = e.gegen ? T.gelb : T.schlecht;
  sz.neu();
  return e;
}

// Eigener Spieler: Vertrag verlängern (teil 'vertrag') oder auf die Transferliste setzen (teil 'verkauf').
export function oeffneProfil(sz, id, teil = 'vertrag') {
  const s = spielerVon(eigenerVerein(sz.stand), id);
  if (!s) return;
  const lz = wunschLaufzeit(s), l = aufListe(sz.stand, s);
  sz.fenster = { art: 'profil', teil, id, laufzeit: lz, gehalt: gehaltsWunsch(sz.stand, s, false, lz), preis: l ? l.preis : Math.max(20, s.marktwert), meldung: '', farbe: T.gelb };
  sz.neu();
}
export function zeichneProfil(sz) {
  const st = sz.stand, f = sz.fenster, s = spielerVon(eigenerVerein(st), f.id);
  if (!s) { sz.fenster = null; return; }
  const l = aufListe(st, s), m = W.x + W.b / 2;
  sz.rein(fensterRahmen(sz, `${s.vorname} ${s.name}`, () => schliesse(sz)));
  sz.rein(text(sz, W.x + 24, W.y + 72, `${POSITIONEN[s.pos].name}, ${s.alter} Jahre, Stärke ${runde1(staerke(s))}, Talent ${sterne(schaetzung(st, s).talent)}`, 28, T.text2).setOrigin(0, 0.5));
  sz.rein(umschalter(sz, W.x + 24, W.y + 96, W.b - 48, KNOPF_H, [['vertrag', 'Vertrag'], ['verkauf', 'Verkauf']], f.teil, id => { f.teil = id; f.meldung = ''; sz.neu(); }));
  if (f.teil === 'verkauf') {
    sz.rein(text(sz, W.x + 24, W.y + 176, l ? `Steht für ${euro(l.preis)} auf der Transferliste.` : 'Steht nicht zum Verkauf.', 28, l ? T.gelb : T.text).setOrigin(0, 0.5));
    regler(sz, W.y + 232, 'Preis', euro(f.preis), () => { f.preis = Math.max(20, weniger(f.preis)); sz.neu(); }, () => { f.preis = mehr(f.preis); sz.neu(); }, `Marktwert ${euro(s.marktwert)}`);
    if (l) sz.rein(knopf(sz, m, W.y + 296, 300, KNOPF_H, 'Von der Liste nehmen', () => { setzeAufListe(st, s, 0); f.meldung = 'Von der Liste genommen.'; f.farbe = T.gut; sz.sichern(); sz.neu(); }, { farbe: K.gefahr }));
    else sz.rein(text(sz, W.x + 24, W.y + 288, 'Vereine bieten nur im offenen Transferfenster.', 24, T.text2).setOrigin(0, 0.5));
    const aerger = verkaufsAerger(st, s);
    if (aerger) sz.rein(text(sz, W.x + 24, W.y + 340, `${eigenStufe(st, s).name}: Ein Verkauf kostet ${aerger} Fans-Punkte.`, 24, T.schlecht).setOrigin(0, 0.5));
    sz.rein(hauptknopf(sz, m, W.u - 44, 300, 48, l ? 'Preis ändern' : 'Zum Verkauf anbieten', () => { setzeAufListe(st, s, f.preis); f.meldung = `${s.name} steht für ${euro(f.preis)} auf der Liste.`; f.farbe = T.gut; sz.sichern(); sz.neu(); }));
  } else {
    const endet = s.vertrag.bis <= st.saison;
    sz.rein(text(sz, W.x + 24, W.y + 176, `Jetzt: bis ${s.vertrag.bis}, ${euro(s.vertrag.gehalt)} pro Woche` + (endet ? '. Sonst geht er ablösefrei.' : ''), 28, endet ? T.gelb : T.text).setOrigin(0, 0.5));
    regler(sz, W.y + 232, 'Gehalt je Woche', euro(f.gehalt), () => { f.gehalt = Math.max(5, weniger(f.gehalt)); sz.neu(); }, () => { f.gehalt = mehr(f.gehalt); sz.neu(); }, `Wunsch ${euro(gehaltsWunsch(st, s, false, f.laufzeit))}`);
    laufzeit(sz, W.y + 288, f, st.saison, z => { f.laufzeit = z; f.gehalt = gehaltsWunsch(st, s, false, z); sz.neu(); }, `Wunsch ${st.saison + wunschLaufzeit(s)}`);
    sz.rein(hauptknopf(sz, m, W.u - 44, 300, 48, 'Vertrag anbieten', () => verlaengernKlick(sz)));
  }
  meldungFuss(sz, f.meldung, f.farbe);
}
export function verlaengernKlick(sz) {
  const st = sz.stand, f = sz.fenster, s = spielerVon(eigenerVerein(st), f.id);
  const e = verlaengern(st, s, { gehalt: f.gehalt, laufzeit: f.laufzeit });
  if (e.gegen?.gehalt) f.gehalt = e.gegen.gehalt;
  f.meldung = e.grund + (e.gegen ? ' Wert ist eingetragen.' : ''); f.farbe = e.ok ? T.gut : e.gegen ? T.gelb : T.schlecht;
  sz.sichern(); sz.neu();
  return e;
}
