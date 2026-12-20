// Oberfläche für Transfermarkt und Verträge: Reiter „Transfers“, Verhandlungsfenster, Spielerprofil.
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { text, knopf, tafel, tippflaeche, kuerze } from '../ui.js';
import { POSITIONEN } from '../daten/inhalte.js';
import { TRANSFER } from '../daten.js';
import { vereinsDaten, eigenerVerein, spielerVon, euro } from '../kern/liga.js';
import { staerke } from '../kern/spieler.js';
import { scoutKosten } from '../kern/verein.js';
import {
  fenster, fensterHinweis, marktListe, schaetzung, scoute, istGescoutet, besitzer, ablose, gehaltsWunsch, wunschLaufzeit,
  bieten, verlaengern, aufListe, setzeAufListe, angebotAnnehmen, angebotAblehnen, absageGrund, unverkaeuflich
} from '../kern/transfer.js';
import { laufbahnKnopf } from './akte.js';

const OBEN = 92, UNTEN = 632;
const GRAU = 0x24352b, GRUEN = 0x2f9e5b;
const runde1 = x => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',');
const sterne = n => '★'.repeat(n) + '☆'.repeat(5 - n);
export const schritt = x => (x < 10000 ? 500 : x < 50000 ? 1000 : 5000);
const lohnSchritt = x => (x < 500 ? 10 : 50);
export const POS_FILTER = ['', 'TW', 'AB', 'MF', 'ST'];
export const ALTER_FILTER = [['', 'Alle'], ['jung', '≤ 23'], ['mitte', '24–29'], ['alt', '30 +']];

export function staerkeText(stand, s) {
  const g = schaetzung(stand, s);
  return g.genau ? runde1(staerke(s)) : `${g.von}–${g.bis}`;
}

// ---------- Reiter Transfers ----------
export function zeichneTransfers(sz) {
  const st = sz.stand, t = sz.transfer, y0 = OBEN + 8;
  sz.rein(tafel(sz, 16, y0, 1248, UNTEN - y0));
  const angebote = st.markt.angebote.length;
  [['markt', 'Markt'], ['angebote', angebote ? `Angebote (${angebote})` : 'Angebote'], ['verlauf', 'Verlauf']].forEach(([id, name], i) =>
    sz.rein(knopf(sz, 110 + i * 196, y0 + 40, 188, 60, name, () => { t.ansicht = id; t.seite = 0; sz.neu(); }, { farbe: t.ansicht === id ? GRUEN : GRAU, groesse: 24 })));
  sz.rein(text(sz, 1240, y0 + 40, fensterHinweis(st), 24, fenster(st) ? '#7fd37f' : '#f2c230').setOrigin(1, 0.5));
  if (t.ansicht === 'angebote') return zeichneAngebote(sz, y0);
  if (t.ansicht === 'verlauf') return zeichneVerlauf(sz, y0);

  // Filter
  POS_FILTER.forEach((p, i) => sz.rein(knopf(sz, 58 + i * 86, y0 + 110, 80, 56, p || 'Alle', () => { t.pos = p; t.seite = 0; sz.neu(); }, { farbe: t.pos === p ? GRUEN : GRAU, groesse: 22 })));
  ALTER_FILTER.forEach(([a, n], i) => sz.rein(knopf(sz, 508 + i * 94, y0 + 110, 88, 56, n, () => { t.alter = a; t.seite = 0; sz.neu(); }, { farbe: t.alter === a ? GRUEN : GRAU, groesse: 22 })));
  [['staerke', 'Stärke'], ['preis', 'Preis']].forEach(([id, n], i) => sz.rein(knopf(sz, 916 + i * 112, y0 + 110, 106, 56, n, () => { t.sortierung = id; t.seite = 0; sz.neu(); }, { farbe: t.sortierung === id ? GRUEN : GRAU, groesse: 22 })));
  sz.rein(knopf(sz, 1168, y0 + 110, 140, 56, t.nurListe ? '✓ Günstig' : 'Günstig', () => { t.nurListe = !t.nurListe; t.seite = 0; sz.neu(); }, { farbe: t.nurListe ? GRUEN : GRAU, groesse: 22 }));

  const liste = marktListe(st, { pos: t.pos, alter: t.alter, nurListe: t.nurListe, sortierung: t.sortierung });
  const proSeite = 6, seiten = Math.max(1, Math.ceil(liste.length / proSeite));
  t.seite = Math.min(t.seite, seiten - 1);
  const ky = y0 + 156;
  [['Pos', 26], ['Name', 70], ['Alter', 360], ['Verein', 440], ['Stärke', 580], ['Talent', 700], ['Ablöse', 1000], ['Gehalt/Wo.', 1236]].forEach(([n, x], i, a) =>
    sz.rein(text(sz, x, ky, n, 22, '#9fb8a6').setOrigin(i >= a.length - 2 ? 1 : 0, 0)));
  liste.slice(t.seite * proSeite, (t.seite + 1) * proSeite).forEach((e, i) => {
    const s = e.s, y = ky + 30 + i * 52, g = schaetzung(st, s);
    sz.rein(tippflaeche(sz, 22, y, 1236, 48, () => oeffneVerhandlung(sz, s.id), { alpha: i % 2 ? 0.04 : 0.08 }));
    sz.rein(sz.add.circle(46, y + 24, 18, POSITIONEN[s.pos].farbe), text(sz, 46, y + 24, s.pos, 20, '#0f1a14', { fontStyle: 'bold' }).setOrigin(0.5));
    sz.rein(text(sz, 70, y + 24, kuerze(`${s.vorname[0]}. ${s.name}`, 18), 24).setOrigin(0, 0.5));
    sz.rein(text(sz, 360, y + 24, String(s.alter), 24, '#cfe3d4').setOrigin(0, 0.5));
    sz.rein(text(sz, 440, y + 24, e.verein ? vereinsDaten(e.verein).kurz + (e.gelistet ? ' · Liste' : '') : 'vereinslos', 24, e.verein ? (e.gelistet ? '#f2c230' : '#e1f0e1') : '#7fd37f').setOrigin(0, 0.5));
    sz.rein(text(sz, 580, y + 24, staerkeText(st, s), 24, g.genau ? '#f2c230' : '#ffffff', { fontStyle: 'bold' }).setOrigin(0, 0.5));
    sz.rein(text(sz, 700, y + 24, sterne(g.talent), 22, '#f2c230').setOrigin(0, 0.5));
    sz.rein(text(sz, 1000, y + 24, e.verein ? euro(e.preis) : 'ablösefrei', 24, e.verein ? '#ffffff' : '#7fd37f').setOrigin(1, 0.5));
    sz.rein(text(sz, 1236, y + 24, euro(gehaltsWunsch(st, s, true)), 24, '#cfe3d4').setOrigin(1, 0.5));
  });
  if (!liste.length) sz.rein(text(sz, 640, ky + 140, 'Keine Spieler für diese Filter.', 26, '#9fb8a6').setOrigin(0.5));
  sz.rein(text(sz, 32, UNTEN - 24, sz.meldung || `Zeile antippen: verhandeln · Spanne = geschätzt, Scout macht sie genau · Kader ${eigenerVerein(st).kader.length}/${TRANSFER.kaderMax}`, 22, sz.meldung ? '#f2c230' : '#9fb8a6').setOrigin(0, 0.5));
  sz.rein(text(sz, 1060, UNTEN - 24, `${t.seite + 1}/${seiten}`, 22, '#9fb8a6').setOrigin(1, 0.5));
  sz.rein(knopf(sz, 1110, UNTEN - 24, 64, 44, '◀', () => { t.seite = (t.seite + seiten - 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
  sz.rein(knopf(sz, 1190, UNTEN - 24, 64, 44, '▶', () => { t.seite = (t.seite + 1) % seiten; sz.neu(); }, { farbe: GRAU, groesse: 24 }));
}

function zeichneAngebote(sz, y0) {
  const st = sz.stand, m = st.markt, eigen = eigenerVerein(st);
  sz.rein(text(sz, 40, y0 + 92, 'Angebote für deine Spieler', 26, '#ffffff', { fontStyle: 'bold' }));
  m.angebote.slice(0, 4).forEach((a, i) => {
    const s = spielerVon(eigen, a.spieler), y = y0 + 132 + i * 64;
    if (!s) return;
    sz.rein(sz.add.rectangle(32, y, 1216, 58, 0xffffff, 0.06).setOrigin(0));
    sz.rein(text(sz, 48, y + 29, `${vereinsDaten(a.von).name} bietet ${euro(a.betrag)} für ${s.vorname} ${s.name} (${s.pos}, Stärke ${runde1(staerke(s))}, Marktwert ${euro(s.marktwert)})`, 22, '#e1f0e1').setOrigin(0, 0.5));
    sz.rein(knopf(sz, 1060, y + 29, 160, 52, 'Annehmen', () => { sz.meldung = angebotAnnehmen(st, a.nr).grund; sz.sichern(); sz.neu(); }, { farbe: GRUEN, groesse: 22 }).setAktiv(!!fenster(st)));
    sz.rein(knopf(sz, 1186, y + 29, 80, 52, '✕', () => { angebotAblehnen(st, a.nr); sz.meldung = 'Angebot abgelehnt.'; sz.sichern(); sz.neu(); }, { farbe: 0xb03a2e, groesse: 24 }));
  });
  if (!m.angebote.length) sz.rein(text(sz, 48, y0 + 140, fenster(st) ? 'Noch keine Angebote. Sie kommen nach den Spieltagen im offenen Fenster.' : 'Angebote gibt es nur, solange das Transferfenster offen ist.', 24, '#9fb8a6'));
  const ly = y0 + 400;
  sz.rein(text(sz, 40, ly, 'Deine Transferliste', 26, '#ffffff', { fontStyle: 'bold' }));
  const liste = m.eigeneListe.map(l => ({ l, s: spielerVon(eigen, l.id) })).filter(x => x.s);
  liste.slice(0, 6).forEach(({ l, s }, i) => sz.rein(text(sz, 40 + (i % 3) * 400, ly + 40 + Math.floor(i / 3) * 34, kuerze(`${s.pos} ${s.name}: ${euro(l.preis)}`, 30), 24, '#f2c230')));
  if (!liste.length) sz.rein(text(sz, 40, ly + 40, 'Leer. Im Kader einen Spieler antippen, um ihn anzubieten.', 24, '#9fb8a6'));
  if (sz.meldung) sz.rein(text(sz, 40, UNTEN - 24, sz.meldung, 24, '#f2c230').setOrigin(0, 0.5));
}

function zeichneVerlauf(sz, y0) {
  const st = sz.stand, name = id => (id ? vereinsDaten(id).kurz : 'frei');
  sz.rein(text(sz, 40, y0 + 92, 'Letzte Wechsel in der Liga', 26, '#ffffff', { fontStyle: 'bold' }));
  st.markt.transfers.slice(0, 11).forEach((tr, i) => {
    const y = y0 + 132 + i * 36, eigen = tr.von === st.eigen || tr.nach === st.eigen;
    sz.rein(text(sz, 40, y, `${tr.saison} · Sp. ${tr.spieltag + 1}`, 22, '#9fb8a6'));
    sz.rein(text(sz, 220, y, kuerze(tr.name, 26), 24, eigen ? '#f2c230' : '#e1f0e1'));
    sz.rein(text(sz, 600, y, `${name(tr.von)} → ${name(tr.nach)}`, 24, eigen ? '#f2c230' : '#e1f0e1'));
    sz.rein(text(sz, 1000, y, tr.betrag ? euro(tr.betrag) : 'ablösefrei', 24, '#cfe3d4').setOrigin(1, 0));
  });
  if (!st.markt.transfers.length) sz.rein(text(sz, 40, y0 + 132, 'Noch keine Wechsel.', 24, '#9fb8a6'));
}

// ---------- Fenster (Overlay) ----------
function rahmen(sz, titel) {
  const blocker = sz.rein(sz.add.rectangle(0, 0, 1280, 720, 0x000000, 0.6).setOrigin(0).setInteractive());
  blocker.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => {}); // fängt Tipps neben dem Fenster ab
  sz.rein(tafel(sz, 200, 60, 880, 600, 0.97));
  sz.rein(text(sz, 228, 76, titel, 30, '#ffffff', { fontStyle: 'bold' }));
  sz.rein(knopf(sz, 1036, 100, 64, 64, '✕', () => schliesse(sz), { farbe: GRAU, groesse: 28 }));
}
export function schliesse(sz) { sz.fenster = null; sz.neu(); }
function regler(sz, y, name, wert, minus, plus, hinweis = '') {
  sz.rein(text(sz, 228, y, name, 24, '#9fb8a6').setOrigin(0, 0.5));
  sz.rein(knopf(sz, 470, y, 72, 56, '−', minus, { farbe: GRAU, groesse: 30 }));
  sz.rein(text(sz, 620, y, wert, 28, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5));
  sz.rein(knopf(sz, 770, y, 72, 56, '+', plus, { farbe: GRAU, groesse: 30 }));
  if (hinweis) sz.rein(text(sz, 828, y, hinweis, 22, '#cfe3d4').setOrigin(0, 0.5));
}
function laufzeitKnoepfe(sz, y, f, beginn, aendern) {
  sz.rein(text(sz, 228, y, 'Laufzeit', 24, '#9fb8a6').setOrigin(0, 0.5));
  [1, 2, 3].forEach((l, i) => sz.rein(knopf(sz, 500 + i * 136, y, 128, 56, `bis ${beginn + l}`, () => aendern(l), { farbe: f.laufzeit === l ? GRUEN : GRAU, groesse: 22 })));
}
function spielerKopf(sz, s, y, verein) {
  const st = sz.stand, g = schaetzung(st, s);
  sz.rein(sz.add.circle(250, y + 22, 22, POSITIONEN[s.pos].farbe), text(sz, 250, y + 22, s.pos, 20, '#0f1a14', { fontStyle: 'bold' }).setOrigin(0.5));
  sz.rein(text(sz, 284, y + 22, `${s.alter} Jahre · ${verein} · Stärke ${staerkeText(st, s)} · Talent ${sterne(g.talent)}`, 24, '#e1f0e1').setOrigin(0, 0.5));
  const werte = g.genau ? `Technik ${s.werte.tec} · Tempo ${s.werte.tmp} · Kraft ${s.werte.kra} · Übersicht ${s.werte.ueb} · Torwart ${s.werte.tor}` : 'Einzelwerte unbekannt. Ein Scout schaut ihn sich genau an.';
  sz.rein(text(sz, 228, y + 62, werte, 22, g.genau ? '#cfe3d4' : '#9fb8a6'));
}

// Verhandlung mit einem fremden oder vereinslosen Spieler
export function oeffneVerhandlung(sz, id) {
  const s = finde(sz.stand, id);
  if (!s) return;
  const lz = wunschLaufzeit(s);
  sz.fenster = { art: 'verhandlung', id, betrag: ablose(sz.stand, s), laufzeit: lz, gehalt: gehaltsWunsch(sz.stand, s, true, lz), meldung: '', farbe: '#f2c230' };
  sz.neu();
}
export function finde(stand, id) {
  for (const v of Object.values(stand.vereine)) { const s = spielerVon(v, id); if (s) return s; }
  return stand.markt.vereinslos.find(s => s.id === id) ?? null;
}
export function zeichneVerhandlung(sz) {
  const st = sz.stand, f = sz.fenster, s = finde(st, f.id);
  if (!s || besitzer(st, s)?.id === st.eigen) { sz.fenster = null; return; }
  const v = besitzer(st, s), offen = !!fenster(st);
  rahmen(sz, `${s.vorname} ${s.name}`);
  spielerKopf(sz, s, 120, v ? vereinsDaten(v.id).name : 'vereinslos');
  laufbahnKnopf(sz, 975, 190, s.id);
  if (!istGescoutet(st, s)) sz.rein(knopf(sz, 850, 100, 240, 56, `Scout (${euro(scoutKosten(st))})`, () => { const e = scoute(st, s); f.meldung = e.ok ? 'Der Scout hat ihn genau angeschaut.' : e.grund; f.farbe = e.ok ? '#7fd37f' : '#ff8a80'; sz.sichern(); sz.neu(); }, { farbe: GRAU, groesse: 22 }));
  let y = 290;
  if (v) {
    regler(sz, y, 'Ablöse', euro(f.betrag), () => { f.betrag = Math.max(0, f.betrag - schritt(f.betrag)); sz.neu(); }, () => { f.betrag += schritt(f.betrag); sz.neu(); }, `Forderung ${euro(ablose(st, s))}`);
    y += 72;
  } else { sz.rein(text(sz, 228, y, 'Vereinslos: keine Ablöse, nur Gehalt und Laufzeit.', 24, '#7fd37f').setOrigin(0, 0.5)); y += 60; }
  regler(sz, y, 'Gehalt/Woche', euro(f.gehalt), () => { f.gehalt = Math.max(10, f.gehalt - lohnSchritt(f.gehalt)); sz.neu(); }, () => { f.gehalt += lohnSchritt(f.gehalt); sz.neu(); }, `Wunsch ${euro(gehaltsWunsch(st, s, true, f.laufzeit))}`);
  y += 72;
  laufzeitKnoepfe(sz, y, f, st.saison - 1, l => { f.laufzeit = l; f.gehalt = gehaltsWunsch(st, s, true, l); sz.neu(); });
  sz.rein(text(sz, 228, y + 44, `Wunschlaufzeit: ${wunschLaufzeit(s)} ${wunschLaufzeit(s) === 1 ? 'Jahr' : 'Jahre'} (sonst etwas mehr Gehalt) · Kasse ${euro(st.kasse)}`, 22, '#9fb8a6'));
  const sperre = !offen ? fensterHinweis(st) : absageGrund(st, s) || unverkaeuflich(st, s);
  const meldung = f.meldung || sperre;
  sz.rein(text(sz, 640, 560, meldung, 24, f.meldung ? f.farbe : '#f2c230', { align: 'center', wordWrap: { width: 820 } }).setOrigin(0.5));
  sz.rein(knopf(sz, 500, 618, 320, 64, 'Angebot abgeben', () => abgeben(sz), { groesse: 26 }).setAktiv(offen && !sperre));
  sz.rein(knopf(sz, 840, 618, 240, 64, 'Schließen', () => schliesse(sz), { farbe: GRAU, groesse: 26 }));
}
export function abgeben(sz) {
  const st = sz.stand, f = sz.fenster, s = finde(st, f.id);
  const e = bieten(st, s, { betrag: f.betrag, gehalt: f.gehalt, laufzeit: f.laufzeit });
  if (e.gegen?.betrag) f.betrag = e.gegen.betrag;
  if (e.gegen?.gehalt) f.gehalt = e.gegen.gehalt;
  sz.sichern();
  if (e.ok) { sz.fenster = null; sz.meldung = e.grund; sz.neu(); return e; }
  f.meldung = e.grund + (e.gegen ? ' Wert ist eingetragen.' : ''); f.farbe = e.gegen ? '#f2c230' : '#ff8a80';
  sz.neu();
  return e;
}

// Profil eines eigenen Spielers: Vertrag verlängern, auf die Transferliste setzen.
export function oeffneProfil(sz, id) {
  const s = spielerVon(eigenerVerein(sz.stand), id);
  if (!s) return;
  const lz = wunschLaufzeit(s), l = aufListe(sz.stand, s);
  sz.fenster = { art: 'profil', id, laufzeit: lz, gehalt: gehaltsWunsch(sz.stand, s, false, lz), preis: l ? l.preis : Math.max(500, Math.round(s.marktwert / 500) * 500), meldung: '', farbe: '#f2c230' };
  sz.neu();
}
export function zeichneProfil(sz) {
  const st = sz.stand, f = sz.fenster, s = spielerVon(eigenerVerein(st), f.id);
  if (!s) { sz.fenster = null; return; }
  rahmen(sz, `${s.vorname} ${s.name}`);
  spielerKopf(sz, s, 120, 'dein Spieler');
  laufbahnKnopf(sz, 900, 100, s.id);
  sz.rein(text(sz, 228, 226, `Vertrag bis ${s.vertrag.bis} · ${euro(s.vertrag.gehalt)} pro Woche · Marktwert ${euro(s.marktwert)}`, 24, s.vertrag.bis <= st.saison ? '#f2c230' : '#ffffff'));
  if (s.vertrag.bis <= st.saison) sz.rein(text(sz, 228, 256, 'Der Vertrag endet nach dieser Saison. Ohne Verlängerung geht er ablösefrei.', 22, '#f2c230'));
  sz.rein(text(sz, 228, 288, 'Vertrag verlängern', 26, '#ffffff', { fontStyle: 'bold' }));
  regler(sz, 360, 'Gehalt/Woche', euro(f.gehalt), () => { f.gehalt = Math.max(10, f.gehalt - lohnSchritt(f.gehalt)); sz.neu(); }, () => { f.gehalt += lohnSchritt(f.gehalt); sz.neu(); }, `Wunsch ${euro(gehaltsWunsch(st, s, false, f.laufzeit))}`);
  laufzeitKnoepfe(sz, 426, f, st.saison, l => { f.laufzeit = l; f.gehalt = gehaltsWunsch(st, s, false, l); sz.neu(); });
  sz.rein(knopf(sz, 1000, 426, 150, 56, 'Anbieten', () => verlaengernKlick(sz), { groesse: 22 }));
  const l = aufListe(st, s);
  sz.rein(text(sz, 228, 464, l ? `Auf der Transferliste für ${euro(l.preis)}` : 'Verkaufen', 26, '#ffffff', { fontStyle: 'bold' }));
  regler(sz, 532, 'Preis', euro(f.preis), () => { f.preis = Math.max(500, f.preis - schritt(f.preis)); sz.neu(); }, () => { f.preis += schritt(f.preis); sz.neu(); });
  sz.rein(knopf(sz, 1000, 532, 150, 56, l ? 'Ändern' : 'Anbieten', () => { setzeAufListe(st, s, f.preis); f.meldung = `${s.name} steht für ${euro(f.preis)} auf der Liste.`; f.farbe = '#7fd37f'; sz.sichern(); sz.neu(); }, { groesse: 22 }));
  if (f.meldung) sz.rein(text(sz, 640, 576, f.meldung, 22, f.farbe).setOrigin(0.5));
  if (l) sz.rein(knopf(sz, 500, 618, 320, 64, 'Von der Liste nehmen', () => { setzeAufListe(st, s, 0); f.meldung = 'Von der Liste genommen.'; f.farbe = '#7fd37f'; sz.sichern(); sz.neu(); }, { farbe: 0xb03a2e, groesse: 24 }));
  sz.rein(knopf(sz, 840, 618, 240, 64, 'Schließen', () => schliesse(sz), { farbe: GRAU, groesse: 26 }));
}
export function verlaengernKlick(sz) {
  const st = sz.stand, f = sz.fenster, s = spielerVon(eigenerVerein(st), f.id);
  const e = verlaengern(st, s, { gehalt: f.gehalt, laufzeit: f.laufzeit });
  if (e.gegen?.gehalt) f.gehalt = e.gegen.gehalt;
  f.meldung = e.grund + (e.gegen ? ' Wert ist eingetragen.' : ''); f.farbe = e.ok ? '#7fd37f' : e.gegen ? '#f2c230' : '#ff8a80';
  sz.sichern(); sz.neu();
  return e;
}
