// Oberfläche für den Reiter „Verein“: Finanzen, Sponsoren, Stadion, Fans & Shop, Personal.
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { text, knopf, tafel, balken } from '../ui.js';
import { STADION, PERSONAL, AKTIONEN, STUFEN } from '../daten/inhalte.js';
import { VEREIN } from '../daten.js';
import { zeichneVorstand } from './vorstand.js';
import { vereinsDaten, eigenerVerein, wochenGehaelter, saisonFinanzen, euro } from '../kern/liga.js';
import {
  PLAETZE, platzName, kapazitaet, zuschauer, bauen, naechsteStufe, setzePreis, bestellen, aktionPlanen, aktionMoeglich,
  sponsorAnnehmen, setzePersonal, personalKosten, ausbauDef
} from '../kern/verein.js';

const OBEN = 92, UNTEN = 632, GRAU = 0x24352b, GRUEN = 0x2f9e5b;
export const ANSICHTEN = [['finanzen', 'Finanzen'], ['sponsoren', 'Sponsoren'], ['stadion', 'Stadion'], ['fans', 'Fans & Shop'], ['personal', 'Personal'], ['vorstand', 'Vorstand']];
const plus = w => (w > 0 ? '+' : '') + euro(w);
const farbe = w => (w < 0 ? '#ff8a80' : w > 0 ? '#7fd37f' : '#cfe3d4');
const ART = { sicher: 'Sicher', ausgewogen: 'Ausgewogen', erfolg: 'Erfolgsabhängig' };

// Nächstes Heimspiel (für die Zuschauerschätzung)
export function naechstesHeimspiel(stand) {
  for (let t = stand.spieltag; t < stand.plan.length; t++) {
    const p = stand.plan[t].find(x => x[0] === stand.eigen);
    if (p) return { spieltag: t + 1, gegner: p[1] };
  }
  return null;
}

export function zeichneVerein(sz) {
  const y0 = OBEN + 8;
  ANSICHTEN.forEach(([id, name], i) => sz.rein(knopf(sz, 124 + i * 208, y0 + 34, 200, 56, name, () => { sz.vereinAnsicht = id; sz.meldung = ''; sz.neu(); }, { farbe: sz.vereinAnsicht === id ? GRUEN : GRAU, groesse: 22 })));
  const f = { finanzen, sponsoren, stadion, fans, personal, vorstand: zeichneVorstand }[sz.vereinAnsicht] ?? finanzen;
  f(sz, y0 + 72);
  if (sz.meldung) sz.rein(text(sz, 640, UNTEN - 18, sz.meldung, 22, '#f2c230').setOrigin(0.5));
}
const aktion = (sz, fn) => () => { const e = fn(); if (e && typeof e === 'object') sz.meldung = e.grund; sz.sichern(); sz.neu(); };

// ---------- Finanzen ----------
function finanzen(sz, y) {
  const s = sz.stand, v = eigenerVerein(s), f = saisonFinanzen(s), h = UNTEN - y - 34;
  sz.rein(tafel(sz, 16, y, 616, h), tafel(sz, 648, y, 616, h));
  sz.rein(text(sz, 36, y + 14, 'Kontostand', 24, '#9fb8a6'), text(sz, 612, y + 6, euro(s.kasse), 40, s.kasse < 0 ? '#ff8a80' : '#ffffff', { fontStyle: 'bold' }).setOrigin(1, 0));
  sz.rein(text(sz, 36, y + 64, `Saison ${s.saison} bisher`, 24, '#ffffff', { fontStyle: 'bold' }));
  const ein = [['Eintritt', f.zuschauer], ['Sponsoren', f.sponsor], ['Fernsehgeld', f.fernsehen], ['Fanartikel, Imbiss', f.fanartikel], ['Transfers', f.transfers], ['Prämien', f.praemie]];
  const aus = [['Gehälter', f.gehaelter], ['Personal', f.personal], ['Stadion', f.stadion], ['Aktionen, Scout', f.aktionen + f.scout], ['Zinsen', f.zinsen], ['Ereignisse', f.sonstiges]];
  [ein, aus].forEach((liste, sp) => liste.forEach(([n, w], i) => {
    const x = 36 + sp * 300, yy = y + 98 + i * 30;
    sz.rein(text(sz, x, yy, n, 22, '#e1f0e1'), text(sz, x + 276, yy, plus(w), 22, farbe(w)).setOrigin(1, 0));
  }));
  sz.rein(sz.add.rectangle(36, y + 286, 576, 2, 0xffffff, 0.3).setOrigin(0));
  sz.rein(text(sz, 36, y + 296, 'Ergebnis', 26, '#ffffff', { fontStyle: 'bold' }), text(sz, 612, y + 296, plus(f.saldo), 26, farbe(f.saldo), { fontStyle: 'bold' }).setOrigin(1, 0));
  sz.rein(text(sz, 36, y + 340, `Fest je Spieltag: Gehälter ${euro(wochenGehaelter(v))}, Personal ${euro(personalKosten(s))}`, 22, '#cfe3d4', { wordWrap: { width: 580 } }));
  if (s.kasse < 0) sz.rein(text(sz, 36, y + 396, `Im Minus kostet jeder Spieltag ${String(VEREIN.zins * 100).replace('.', ',')} % Dispozinsen.`, 22, '#ff8a80'));
  // Rechts: Ergebnis der letzten Spieltage als Balken
  const verlauf = s.verein.verlauf, max = Math.max(1000, ...verlauf.map(x => Math.abs(x.saldo)));
  sz.rein(text(sz, 668, y + 14, 'Plus und Minus der letzten Spieltage', 24, '#ffffff', { fontStyle: 'bold' }));
  const mitte = y + 170, bb = 38;
  sz.rein(sz.add.rectangle(668, mitte, 576, 2, 0xffffff, 0.4).setOrigin(0, 0.5));
  verlauf.forEach((x, i) => {
    const hh = Math.max(2, Math.abs(x.saldo) / max * 110);
    sz.rein(sz.add.rectangle(672 + i * 41, mitte, bb - 4, hh, x.saldo >= 0 ? 0x7fd37f : 0xe0483d).setOrigin(0, x.saldo >= 0 ? 1 : 0));
    sz.rein(text(sz, 672 + i * 41 + (bb - 4) / 2, y + 290, String(x.spieltag), 18, '#9fb8a6').setOrigin(0.5, 0));
  });
  if (!verlauf.length) sz.rein(text(sz, 956, mitte - 40, 'Nach dem ersten Spieltag geht es los.', 22, '#9fb8a6').setOrigin(0.5));
  sz.rein(text(sz, 668, y + 330, 'Grün = Plus, Rot = Minus. Heimspiele bringen Eintritt, auswärts gibt es nur Sponsorengeld und Online-Shop.', 20, '#9fb8a6', { wordWrap: { width: 576 } }));
}

// ---------- Sponsoren ----------
function sponsoren(sz, y) {
  const s = sz.stand, v = s.verein;
  PLAETZE.forEach((slot, i) => {
    const yy = y + i * 148, vertrag = v.sponsoren[slot];
    sz.rein(tafel(sz, 16, yy, 1248, 140));
    sz.rein(text(sz, 36, yy + 14, platzName(slot), 24, '#ffffff', { fontStyle: 'bold' }));
    if (vertrag) {
      sz.rein(text(sz, 36, yy + 52, vertrag.name, 30, '#f2c230', { fontStyle: 'bold' }));
      sz.rein(text(sz, 36, yy + 96, `${euro(vertrag.betrag)} je Spieltag · ${euro(vertrag.praemie)} je Sieg · Vertrag bis ${vertrag.bis}`, 24, '#e1f0e1'));
      return;
    }
    sz.rein(text(sz, 36, yy + 52, 'Frei. Bitte wählen:', 22, '#ff8a80'), text(sz, 36, yy + 80, `Sonst nimmt der Assistent\nin ${Math.max(1, VEREIN.sponsorAutoNach - v.sponsorLeer[slot])} Sp. „Ausgewogen“.`, 20, '#9fb8a6'));
    v.sponsorAngebote[slot].forEach((a, j) => {
      const x = 300 + j * 322;
      sz.rein(sz.add.rectangle(x, yy + 8, 314, 124, 0xffffff, 0.06).setOrigin(0).setStrokeStyle(2, 0xffffff, 0.12));
      sz.rein(text(sz, x + 12, yy + 14, `${ART[a.art]} · ${a.laufzeit} ${a.laufzeit === 1 ? 'Saison' : 'Saisons'}`, 20, '#9fb8a6'));
      sz.rein(text(sz, x + 12, yy + 40, a.name, 22, '#ffffff', { fontStyle: 'bold' }));
      sz.rein(text(sz, x + 12, yy + 72, `${euro(a.betrag)}/Sp.\n${euro(a.praemie)}/Sieg`, 20, '#e1f0e1'));
      sz.rein(knopf(sz, x + 240, yy + 96, 128, 52, 'Annehmen', aktion(sz, () => sponsorAnnehmen(s, slot, a.nr)), { groesse: 20 }));
    });
  });
}

// ---------- Stadion ----------
function stadion(sz, y) {
  const s = sz.stand, v = s.verein, kap = kapazitaet(s), h = UNTEN - y - 34;
  sz.rein(tafel(sz, 16, y, 1248, h));
  const bau = v.bau ? `Baustelle: ${ausbauDef(v.bau.id).name}, fertig in ${v.bau.rest} ${v.bau.rest === 1 ? 'Spieltag' : 'Spieltagen'}` : 'Keine Baustelle';
  sz.rein(text(sz, 36, y + 12, `${kap.steh + kap.sitz} Plätze (${kap.steh} Steh, ${kap.sitz} Sitz) · ${bau}`, 24, v.bau ? '#f2c230' : '#ffffff', { fontStyle: 'bold' }));
  STADION.forEach((a, i) => {
    const yy = y + 48 + i * 44, n = naechsteStufe(s, a.id), stufe = v.stadion[a.id];
    sz.rein(sz.add.rectangle(28, yy, 1224, 40, 0xffffff, i % 2 ? 0.03 : 0.07).setOrigin(0));
    sz.rein(text(sz, 40, yy + 21, a.name, 22, stufe ? '#7fd37f' : '#ffffff', { fontStyle: 'bold' }).setOrigin(0, 0.5));
    sz.rein(text(sz, 250, yy + 21, `${stufe}/${a.max}`, 22, '#cfe3d4').setOrigin(0, 0.5));
    sz.rein(text(sz, 310, yy + 21, a.text, 20, '#e1f0e1').setOrigin(0, 0.5));
    if (n) sz.rein(knopf(sz, 1120, yy + 21, 252, 40, `${euro(n.kosten)} · ${n.bau} Sp.`, aktion(sz, () => bauen(s, a.id)), { groesse: 20 }).setAktiv(!v.bau && s.kasse >= n.kosten));
    else sz.rein(text(sz, 1240, yy + 21, 'fertig', 20, '#7fd37f').setOrigin(1, 0.5));
  });
  sz.rein(text(sz, 36, y + h - 12, `Bezahlt wird sofort. Unterhalt je Spieltag: ${String(VEREIN.unterhalt * 100).replace('.', ',')} % der Baukosten, dazu ${euro(VEREIN.stadionBetrieb)} je Heimspiel.`, 20, '#9fb8a6').setOrigin(0, 0.5));
}

// ---------- Fans & Shop ----------
function regler(sz, x, y, name, wert, minus, plusF) {
  sz.rein(text(sz, x, y, name, 22, '#9fb8a6').setOrigin(0, 0.5));
  sz.rein(knopf(sz, x + 214, y, 60, 48, '−', minus, { farbe: GRAU, groesse: 26 }));
  sz.rein(text(sz, x + 304, y, wert, 24, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5));
  sz.rein(knopf(sz, x + 394, y, 60, 48, '+', plusF, { farbe: GRAU, groesse: 26 }));
}
function fans(sz, y) {
  const s = sz.stand, v = s.verein, h = UNTEN - y - 34, heim = naechstesHeimspiel(s);
  sz.rein(tafel(sz, 16, y, 616, h), tafel(sz, 648, y, 616, h));
  const stimmung = v.fans >= 80 ? 'begeistert' : v.fans >= 60 ? 'zufrieden' : v.fans >= 40 ? 'geteilter Meinung' : v.fans >= 20 ? 'verärgert' : 'auf den Barrikaden';
  sz.rein(text(sz, 36, y + 12, `Fans: ${Math.round(v.fans)}/100, ${stimmung}`, 24, '#ffffff', { fontStyle: 'bold' }));
  sz.rein(balken(sz, 36, y + 54, 576, 16, v.fans / 100));
  const pr = (art, d) => aktion(sz, () => { setzePreis(s, art, v.preise[art] + d); });
  regler(sz, 36, y + 102, 'Stehplatz', euro(v.preise.steh), pr('steh', -1), pr('steh', 1));
  regler(sz, 36, y + 158, 'Sitzplatz', euro(v.preise.sitz), pr('sitz', -1), pr('sitz', 1));
  if (heim) {
    const z = zuschauer(s, heim.gegner), kap = kapazitaet(s);
    sz.rein(text(sz, 36, y + 196, `Heimspiel ${heim.spieltag} gegen ${vereinsDaten(heim.gegner).kurz}: etwa ${z.steh}/${kap.steh} Steh, ${z.sitz}/${kap.sitz} Sitz`, 20, '#cfe3d4', { wordWrap: { width: 580 } }));
  }
  sz.rein(text(sz, 36, y + 248, `Aktion beim nächsten Heimspiel`, 22, '#ffffff', { fontStyle: 'bold' }));
  AKTIONEN.forEach((a, i) => {
    const yy = y + 296 + i * 54, geplant = v.aktion === a.id, nein = aktionMoeglich(s, a.id);
    sz.rein(knopf(sz, 140, yy, 210, 48, geplant ? `✓ ${a.name}` : a.name, aktion(sz, () => aktionPlanen(s, geplant ? '' : a.id)), { farbe: geplant ? GRUEN : GRAU, groesse: 20 }).setAktiv(geplant || !nein));
    sz.rein(text(sz, 256, yy, `${euro(a.kosten)} · ${nein && !geplant ? nein : a.text}`, 20, '#cfe3d4').setOrigin(0, 0.5));
  });
  // Rechts: Fanartikel
  sz.rein(text(sz, 668, y + 12, 'Fanartikel (Trikot, Schal, Mütze)', 24, '#ffffff', { fontStyle: 'bold' }));
  regler(sz, 668, y + 70, 'Verkaufspreis', euro(v.preise.shirt), pr('shirt', -1), pr('shirt', 1));
  sz.rein(text(sz, 668, y + 120, `Im Lager: ${v.lager} Stück · Einkauf ${euro(VEREIN.shirtEinkauf)} je Stück`, 22, v.lager ? '#e1f0e1' : '#ff8a80'));
  sz.rein(knopf(sz, 820, y + 178, 300, 56, `${VEREIN.bestellMenge} bestellen (${euro(VEREIN.bestellMenge * VEREIN.shirtEinkauf)})`, aktion(sz, () => bestellen(s)), { groesse: 22 }));
  sz.rein(knopf(sz, 1150, y + 178, 200, 56, v.autoBestellen ? '✓ Automatisch' : 'Automatisch', aktion(sz, () => { v.autoBestellen = !v.autoBestellen; }), { farbe: v.autoBestellen ? GRUEN : GRAU, groesse: 20 }));
  sz.rein(text(sz, 668, y + 230, `Automatisch: Der Assistent bestellt ${VEREIN.bestellMenge} Stück nach, sobald weniger als ${VEREIN.nachbestellenUnter} im Lager sind. Lagern kostet ${String(VEREIN.lagerKosten).replace('.', ',')} € je Stück und Spieltag.${v.stadion.shop ? ' Der Fanshop verkauft 50 % mehr.' : ''}`, 20, '#9fb8a6', { wordWrap: { width: 576 } }));
  sz.rein(text(sz, 668, y + 330, 'Teurer heißt mehr Gewinn je Stück, aber weniger Käufer. Mehr Fans und mehr Zuschauer kaufen mehr.', 20, '#9fb8a6', { wordWrap: { width: 576 } }));
}

// ---------- Personal ----------
function personal(sz, y) {
  const s = sz.stand, v = s.verein;
  sz.rein(text(sz, 36, y + 4, `Personal kostet zusammen ${euro(personalKosten(s))} je Spieltag. Höhere Stufe = stärkere Wirkung.`, 22, '#cfe3d4'));
  PERSONAL.forEach((p, i) => {
    const yy = y + 40 + i * 84, stufe = v.personal[p.id];
    sz.rein(tafel(sz, 16, yy, 1248, 78));
    sz.rein(text(sz, 36, yy + 10, p.name, 24, '#ffffff', { fontStyle: 'bold' }), text(sz, 36, yy + 44, p.text, 20, '#9fb8a6'));
    STUFEN.forEach((n, k) => sz.rein(knopf(sz, 520 + k * 186, yy + 39, 178, 62, `${n}\n${k ? euro(VEREIN.personalGehalt[k]) : '0 €'}`, aktion(sz, () => { setzePersonal(s, p.id, k); }), { farbe: stufe === k ? GRUEN : GRAU, groesse: 20 })));
  });
}
