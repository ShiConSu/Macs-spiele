// Oberfläche für Transfermarkt und Verträge: Bereich „Transfers“, Verhandlungsfenster, Vertrag und Verkauf eigener Spieler.
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { text, fett, zahl, knopf, hauptknopf, auswahlKnopf, tafel, zeile, position, umschalter, passend, fensterRahmen, runde1, FENSTER, INHALT, T, F, K } from '../ui.js';
import { POSITIONEN } from '../daten/inhalte.js';
import { TRANSFER } from '../daten.js';
import { vereinsDaten, eigenerVerein, spielerVon, euro } from '../kern/liga.js';
import { staerke } from '../kern/spieler.js';
import { scoutKosten } from '../kern/verein.js';
import {
  fenster, fensterHinweis, marktListe, schaetzung, scoute, istGescoutet, besitzer, ablose, gehaltsWunsch, wunschLaufzeit,
  bieten, verlaengern, aufListe, setzeAufListe, angebotAnnehmen, angebotAblehnen, absageGrund, unverkaeuflich
} from '../kern/transfer.js';
import { oeffneAkte } from './akte.js';

const { x: X, y: Y, b: B, h: H, r: R } = INHALT, W = FENSTER;
export const TRANSFER_ANSICHTEN = [['markt', 'Markt'], ['angebote', 'Angebote'], ['verlauf', 'Verlauf']];
const sterne = n => '★'.repeat(n) + '☆'.repeat(5 - n);
export const schritt = x => (x < 10000 ? 500 : x < 50000 ? 1000 : 5000);
const lohnSchritt = x => (x < 500 ? 10 : 50);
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
  filter(X, 224, 'Position', 'pos', POS_FILTER); filter(X + 232, 196, 'Alter', 'alter', ALTER_FILTER); filter(X + 436, 190, 'Sortierung', 'sortierung', SORTIERUNG);
  sz.rein(knopf(sz, X + 634 + 105, Y + 36, 210, 72, 'Nur günstige', () => { t.nurListe = !t.nurListe; sz.seite.markt = 0; sz.neu(); }, { farbe: t.nurListe ? K.wahl : K.flaeche }));
  const kader = eigenerVerein(st).kader.length;
  sz.rein(text(sz, X + 866, Y + 36, `Kader\n${kader} von ${TRANSFER.kaderMax}`, 24, kader >= TRANSFER.kaderMax ? T.gelb : T.text2).setOrigin(0, 0.5));

  const liste = marktListe(st, { pos: t.pos, alter: t.alter, nurListe: t.nurListe, sortierung: t.sortierung }), ky = Y + 98;
  [['Spieler', 72, 0], ['Alter', 400, 1], ['Verein', 430, 0], ['Talent', 660, 0], ['Ablöse', 970, 1], ['Gehalt', 1088, 1], ['Stärke', 1214, 1]].forEach(([n, x, o]) => sz.rein(text(sz, X + x, ky, n, 24, T.leise).setOrigin(o, 0.5)));
  sz.blaettern('markt', liste, 6, R, Y + 36).forEach((e, i) => {
    const s = e.s, y = Y + 116 + i * 67, m = y + 31, g = schaetzung(st, s);
    sz.rein(zeile(sz, X, y, B, 62, { aktion: () => oeffneVerhandlung(sz, s.id) })).spieler = s.id;
    sz.rein(position(sz, X + 18, m, s.pos), passend(fett(sz, X + 72, m, `${s.vorname[0]}. ${s.name}`, 28).setOrigin(0, 0.5), 270));
    sz.rein(text(sz, X + 400, m, String(s.alter), 28, T.text2).setOrigin(1, 0.5));
    sz.rein(passend(text(sz, X + 430, m, e.verein ? ort(e.verein) : 'vereinslos', 28, e.verein ? T.text2 : T.gut).setOrigin(0, 0.5), 215));
    sz.rein(text(sz, X + 660, m, sterne(g.talent), 24, T.text).setOrigin(0, 0.5));
    sz.rein(text(sz, X + 970, m, e.verein ? euro(e.preis) : 'frei', 28, !e.verein || e.gelistet ? T.gut : T.text).setOrigin(1, 0.5));
    sz.rein(text(sz, X + 1088, m, euro(gehaltsWunsch(st, s, true)), 28, T.text2).setOrigin(1, 0.5));
    sz.rein(zahl(sz, X + 1214, m, staerkeText(st, s), 36, g.genau ? T.text : T.text2).setOrigin(1, 0.5));
  });
  if (!liste.length) sz.rein(text(sz, X + B / 2, Y + 300, 'Keine Spieler für diese Auswahl.', 28, T.text2).setOrigin(0.5));
}
export const ort = id => vereinsDaten(id).name.split(' ').at(-1);

function zeichneAngebote(sz) {
  const st = sz.stand, m = st.markt, eigen = eigenerVerein(st), offen = !!fenster(st), lb = 800;
  const angebote = m.angebote.map(a => ({ a, s: spielerVon(eigen, a.spieler) })).filter(x => x.s);
  sz.rein(tafel(sz, X, Y, lb, H));
  sz.rein(fett(sz, X + 24, Y + 48, 'Angebote für deine Spieler', 28).setOrigin(0, 0.5));
  sz.blaettern('angebote', angebote, 4, X + lb - 12, Y + 48).forEach(({ a, s }, i) => {
    const y = Y + 100 + i * 101, my = y + 47;
    sz.rein(zeile(sz, X + 12, y, lb - 24, 94));
    sz.rein(passend(fett(sz, X + 32, my - 17, `${euro(a.betrag)} für ${s.name}`, 28).setOrigin(0, 0.5), 430), passend(text(sz, X + 32, my + 18, `${vereinsDaten(a.von).name}, Marktwert ${euro(s.marktwert)}`, 24, a.betrag >= s.marktwert ? T.gut : T.text2).setOrigin(0, 0.5), 430));
    sz.rein(knopf(sz, X + lb - 246, my, 168, 72, 'Annehmen', () => { sz.meldung = angebotAnnehmen(st, a.nr).grund; sz.sichern(); sz.neu(); }, { farbe: K.flaeche }).setAktiv(offen));
    sz.rein(knopf(sz, X + lb - 88, my, 128, 72, 'Nein', () => { angebotAblehnen(st, a.nr); sz.meldung = 'Angebot abgelehnt.'; sz.sichern(); sz.neu(); }, { farbe: K.flaeche }));
  });
  if (!angebote.length) sz.rein(text(sz, X + lb / 2, Y + 280, offen ? 'Noch keine Angebote. Sie kommen\nnach den Spieltagen im offenen Fenster.' : 'Angebote gibt es nur, solange\ndas Transferfenster offen ist.', 28, T.text2, { align: 'center' }).setOrigin(0.5));
  // Rechts: eigene Transferliste
  const x = X + lb + 16, b = R - x, liste = m.eigeneListe.map(l => ({ l, s: spielerVon(eigen, l.id) })).filter(z => z.s);
  sz.rein(tafel(sz, x, Y, b, H), fett(sz, x + 24, Y + 48, 'Zum Verkauf', 28).setOrigin(0, 0.5));
  liste.slice(0, 5).forEach(({ l, s }, i) => {
    const y = Y + 100 + i * 80;
    sz.rein(zeile(sz, x + 12, y, b - 24, 74, { aktion: () => oeffneProfil(sz, s.id, 'verkauf') }), position(sz, x + 28, y + 37, s.pos), passend(fett(sz, x + 76, y + 37, s.name, 28).setOrigin(0, 0.5), 170), text(sz, x + b - 28, y + 37, euro(l.preis), 28, T.text2).setOrigin(1, 0.5));
  });
  if (!liste.length) sz.rein(text(sz, x + b / 2, Y + 280, 'Niemand. Im Kader einen\nSpieler wählen, dann\n„Verkaufen“ antippen.', 28, T.text2, { align: 'center' }).setOrigin(0.5));
}

function zeichneVerlauf(sz) {
  const st = sz.stand, name = id => (id ? ort(id) : 'vereinslos');
  sz.rein(tafel(sz, X, Y, B, H));
  sz.rein(fett(sz, X + 24, Y + 48, 'Letzte Wechsel in der Liga', 28).setOrigin(0, 0.5));
  sz.blaettern('verlauf', st.markt.transfers, 8, R - 12, Y + 48).forEach((tr, i) => {
    const y = Y + 122 + i * 49, eigen = tr.von === st.eigen || tr.nach === st.eigen, f = eigen ? T.gelb : T.text;
    if (i % 2 === 0) sz.rein(sz.add.rectangle(X + 12, y - 24, B - 24, 48, F.flaeche).setOrigin(0).setRounded(12));
    sz.rein(text(sz, X + 28, y, `${tr.saison}, ${tr.spieltag + 1}. Spieltag`, 24, T.leise).setOrigin(0, 0.5), passend(fett(sz, X + 270, y, tr.name, 28, f).setOrigin(0, 0.5), 340));
    sz.rein(passend(text(sz, X + 630, y, `${name(tr.von)} zu ${name(tr.nach)}`, 28, eigen ? T.gelb : T.text2).setOrigin(0, 0.5), 400), text(sz, R - 28, y, tr.betrag ? euro(tr.betrag) : 'ablösefrei', 28, T.text2).setOrigin(1, 0.5));
  });
  if (!st.markt.transfers.length) sz.rein(text(sz, X + B / 2, Y + 280, 'Noch keine Wechsel.', 28, T.text2).setOrigin(0.5));
}

// ---------- Fenster ----------
export function schliesse(sz) { sz.fenster = null; sz.neu(); }
// Zahl mit − und +, rechts daneben ein Hinweis (z. B. der Wunsch des Spielers)
function regler(sz, y, name, wert, minus, plus, hinweis = '') {
  sz.rein(text(sz, W.x + 32, y, name, 28, T.text2).setOrigin(0, 0.5));
  sz.rein(knopf(sz, W.x + 296, y, 72, 72, '−', minus, { farbe: K.flaeche, groesse: 36 }), fett(sz, W.x + 440, y, wert, 28).setOrigin(0.5), knopf(sz, W.x + 584, y, 72, 72, '+', plus, { farbe: K.flaeche, groesse: 36 }));
  if (hinweis) sz.rein(text(sz, W.x + 648, y, hinweis, 24, T.text2).setOrigin(0, 0.5));
}
function laufzeit(sz, y, f, beginn, aendern, hinweis = '') {
  sz.rein(text(sz, W.x + 32, y, 'Vertrag bis', 28, T.text2).setOrigin(0, 0.5));
  sz.rein(umschalter(sz, W.x + 260, y - 36, 360, 72, [1, 2, 3].map(l => [l, String(beginn + l)]), f.laufzeit, aendern));
  if (hinweis) sz.rein(text(sz, W.x + 648, y, hinweis, 24, T.text2).setOrigin(0, 0.5));
}
const meldungFuss = (sz, meldung, farbe) => { if (meldung) sz.rein(text(sz, W.x + W.b / 2, W.u - 126, meldung, 24, farbe, { align: 'center', wordWrap: { width: W.b - 80 } }).setOrigin(0.5)); };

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
  sz.rein(text(sz, W.x + 32, W.y + 104, `${POSITIONEN[s.pos].name}, ${s.alter} Jahre, ${v ? vereinsDaten(v.id).name : 'vereinslos'}`, 28, T.text2).setOrigin(0, 0.5));
  const werte = g.genau ? `Technik ${s.werte.tec}, Tempo ${s.werte.tmp}, Kraft ${s.werte.kra}, Übersicht ${s.werte.ueb}, Torwart ${s.werte.tor}` : 'Geschätzt. Ein Scout schaut ihn sich genau an.';
  sz.rein(fett(sz, W.x + 32, W.y + 146, `Stärke ${staerkeText(st, s)}`, 28).setOrigin(0, 0.5), text(sz, W.x + 250, W.y + 146, sterne(g.talent), 28).setOrigin(0, 0.5), text(sz, W.x + 32, W.y + 182, werte, 24, T.text2).setOrigin(0, 0.5));
  if (!istGescoutet(st, s)) sz.rein(knopf(sz, W.r - 340, W.y + 156, 200, 72, `Scout ${euro(scoutKosten(st))}`, () => { const e = scoute(st, s); f.meldung = e.ok ? 'Der Scout hat ihn genau angeschaut.' : e.grund; f.farbe = e.ok ? T.gut : T.schlecht; sz.sichern(); sz.neu(); }, { farbe: K.flaeche }));
  sz.rein(knopf(sz, W.r - 126, W.y + 156, 204, 72, 'Laufbahn', () => oeffneAkte(sz, s.id), { farbe: K.flaeche }));
  let y = W.y + 250;
  if (v) regler(sz, y, 'Ablöse', euro(f.betrag), () => { f.betrag = Math.max(0, f.betrag - schritt(f.betrag)); sz.neu(); }, () => { f.betrag += schritt(f.betrag); sz.neu(); }, `Forderung ${euro(ablose(st, s))}`);
  else sz.rein(text(sz, W.x + 32, y, 'Keine Ablöse, nur Gehalt und Laufzeit.', 28, T.gut).setOrigin(0, 0.5));
  y += 82;
  regler(sz, y, 'Gehalt je Woche', euro(f.gehalt), () => { f.gehalt = Math.max(10, f.gehalt - lohnSchritt(f.gehalt)); sz.neu(); }, () => { f.gehalt += lohnSchritt(f.gehalt); sz.neu(); }, `Wunsch ${euro(gehaltsWunsch(st, s, true, f.laufzeit))}`);
  y += 82;
  laufzeit(sz, y, f, st.saison - 1, l => { f.laufzeit = l; f.gehalt = gehaltsWunsch(st, s, true, l); sz.neu(); }, `Wunsch ${st.saison - 1 + wunschLaufzeit(s)}, Kasse ${euro(st.kasse)}`);
  const sperre = !offen ? fensterHinweis(st) : absageGrund(st, s) || unverkaeuflich(st, s);
  meldungFuss(sz, f.meldung || sperre, f.meldung ? f.farbe : T.gelb);
  sz.rein(hauptknopf(sz, W.x + W.b / 2, W.u - 56, 420, 80, 'Angebot abgeben', () => abgeben(sz)).setAktiv(offen && !sperre));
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
  sz.fenster = { art: 'profil', teil, id, laufzeit: lz, gehalt: gehaltsWunsch(sz.stand, s, false, lz), preis: l ? l.preis : Math.max(500, Math.round(s.marktwert / 500) * 500), meldung: '', farbe: T.gelb };
  sz.neu();
}
export function zeichneProfil(sz) {
  const st = sz.stand, f = sz.fenster, s = spielerVon(eigenerVerein(st), f.id);
  if (!s) { sz.fenster = null; return; }
  const l = aufListe(st, s), m = W.x + W.b / 2;
  sz.rein(fensterRahmen(sz, `${s.vorname} ${s.name}`, () => schliesse(sz)));
  sz.rein(text(sz, W.x + 32, W.y + 104, `${POSITIONEN[s.pos].name}, ${s.alter} Jahre, Stärke ${runde1(staerke(s))}, Talent ${sterne(schaetzung(st, s).talent)}`, 28, T.text2).setOrigin(0, 0.5));
  sz.rein(umschalter(sz, W.x + 32, W.y + 138, W.b - 64, 72, [['vertrag', 'Vertrag'], ['verkauf', 'Verkauf']], f.teil, id => { f.teil = id; f.meldung = ''; sz.neu(); }));
  if (f.teil === 'verkauf') {
    sz.rein(text(sz, W.x + 32, W.y + 254, l ? `Steht für ${euro(l.preis)} auf der Transferliste.` : 'Steht nicht zum Verkauf.', 28, l ? T.gelb : T.text).setOrigin(0, 0.5));
    regler(sz, W.y + 336, 'Preis', euro(f.preis), () => { f.preis = Math.max(500, f.preis - schritt(f.preis)); sz.neu(); }, () => { f.preis += schritt(f.preis); sz.neu(); }, `Marktwert ${euro(s.marktwert)}`);
    if (l) sz.rein(knopf(sz, m, W.y + 424, 420, 72, 'Von der Liste nehmen', () => { setzeAufListe(st, s, 0); f.meldung = 'Von der Liste genommen.'; f.farbe = T.gut; sz.sichern(); sz.neu(); }, { farbe: K.gefahr }));
    else sz.rein(text(sz, W.x + 32, W.y + 410, 'Vereine bieten nur im offenen Transferfenster.', 24, T.text2).setOrigin(0, 0.5));
    sz.rein(hauptknopf(sz, m, W.u - 56, 420, 80, l ? 'Preis ändern' : 'Zum Verkauf anbieten', () => { setzeAufListe(st, s, f.preis); f.meldung = `${s.name} steht für ${euro(f.preis)} auf der Liste.`; f.farbe = T.gut; sz.sichern(); sz.neu(); }));
  } else {
    const endet = s.vertrag.bis <= st.saison;
    sz.rein(text(sz, W.x + 32, W.y + 254, `Jetzt: bis ${s.vertrag.bis}, ${euro(s.vertrag.gehalt)} pro Woche` + (endet ? '. Sonst geht er ablösefrei.' : ''), 28, endet ? T.gelb : T.text).setOrigin(0, 0.5));
    regler(sz, W.y + 336, 'Gehalt je Woche', euro(f.gehalt), () => { f.gehalt = Math.max(10, f.gehalt - lohnSchritt(f.gehalt)); sz.neu(); }, () => { f.gehalt += lohnSchritt(f.gehalt); sz.neu(); }, `Wunsch ${euro(gehaltsWunsch(st, s, false, f.laufzeit))}`);
    laufzeit(sz, W.y + 422, f, st.saison, z => { f.laufzeit = z; f.gehalt = gehaltsWunsch(st, s, false, z); sz.neu(); }, `Wunsch ${st.saison + wunschLaufzeit(s)}`);
    sz.rein(hauptknopf(sz, m, W.u - 56, 420, 80, 'Vertrag anbieten', () => verlaengernKlick(sz)));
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
