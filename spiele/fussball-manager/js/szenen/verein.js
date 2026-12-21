import { T, F, K } from '../ui/thema.js';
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

const OBEN = 92, UNTEN = 632, GRAU = K.flaeche, GRUEN = K.wahl;
export const ANSICHTEN = [['finanzen', 'Finanzen'], ['sponsoren', 'Sponsoren'], ['stadion', 'Stadion'], ['fans', 'Fans & Shop'], ['personal', 'Personal'], ['vorstand', 'Vorstand']];
const plus = w => (w > 0 ? '+' : '') + euro(w);
const farbe = w => (w < 0 ? T.schlecht : w > 0 ? T.gut : T.text2);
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
  if (sz.meldung) sz.rein(text(sz, 640, UNTEN - 18, sz.meldung, 22, T.gelb).setOrigin(0.5));
}
const aktion = (sz, fn) => () => { const e = fn(); if (e && typeof e === 'object') sz.meldung = e.grund; sz.sichern(); sz.neu(); };

// ---------- Finanzen ----------
function finanzen(sz, y) {
  const s = sz.stand, v = eigenerVerein(s), f = saisonFinanzen(s), h = UNTEN - y - 34;
  sz.rein(tafel(sz, 16, y, 616, h), tafel(sz, 648, y, 616, h));
  sz.rein(text(sz, 36, y + 14, 'Kontostand', 24, T.leise), text(sz, 612, y + 6, euro(s.kasse), 40, s.kasse < 0 ? T.schlecht : T.text, { fontStyle: 'bold' }).setOrigin(1, 0));
  sz.rein(text(sz, 36, y + 64, `Saison ${s.saison} bisher`, 24, T.text, { fontStyle: 'bold' }));
  const ein = [['Eintritt', f.zuschauer], ['Sponsoren', f.sponsor], ['Fernsehgeld', f.fernsehen], ['Fanartikel, Imbiss', f.fanartikel], ['Transfers', f.transfers], ['Prämien', f.praemie]];
  const aus = [['Gehälter', f.gehaelter], ['Personal', f.personal], ['Stadion', f.stadion], ['Aktionen, Scout', f.aktionen + f.scout], ['Zinsen', f.zinsen], ['Ereignisse', f.sonstiges]];
  [ein, aus].forEach((liste, sp) => liste.forEach(([n, w], i) => {
    const x = 36 + sp * 300, yy = y + 98 + i * 30;
    sz.rein(text(sz, x, yy, n, 22, T.text2), text(sz, x + 276, yy, plus(w), 22, farbe(w)).setOrigin(1, 0));
  }));
  sz.rein(sz.add.rectangle(36, y + 286, 576, 2, 0xffffff, 0.3).setOrigin(0));
  sz.rein(text(sz, 36, y + 296, 'Ergebnis', 26, T.text, { fontStyle: 'bold' }), text(sz, 612, y + 296, plus(f.saldo), 26, farbe(f.saldo), { fontStyle: 'bold' }).setOrigin(1, 0));
  sz.rein(text(sz, 36, y + 340, `Fest je Spieltag: Gehälter ${euro(wochenGehaelter(v))}, Personal ${euro(personalKosten(s))}`, 22, T.text2, { wordWrap: { width: 580 } }));
  if (s.kasse < 0) sz.rein(text(sz, 36, y + 396, `Im Minus kostet jeder Spieltag ${String(VEREIN.zins * 100).replace('.', ',')} % Dispozinsen.`, 22, T.schlecht));
  // Rechts: Ergebnis der letzten Spieltage als Balken
  const verlauf = s.verein.verlauf, max = Math.max(1000, ...verlauf.map(x => Math.abs(x.saldo)));
  sz.rein(text(sz, 668, y + 14, 'Plus und Minus der letzten Spieltage', 24, T.text, { fontStyle: 'bold' }));
  const mitte = y + 170, bb = 38;
  sz.rein(sz.add.rectangle(668, mitte, 576, 2, 0xffffff, 0.4).setOrigin(0, 0.5));
  verlauf.forEach((x, i) => {
    const hh = Math.max(2, Math.abs(x.saldo) / max * 110);
    sz.rein(sz.add.rectangle(672 + i * 41, mitte, bb - 4, hh, x.saldo >= 0 ? F.gut : F.schlecht).setOrigin(0, x.saldo >= 0 ? 1 : 0));
    sz.rein(text(sz, 672 + i * 41 + (bb - 4) / 2, y + 290, String(x.spieltag), 18, T.leise).setOrigin(0.5, 0));
  });
  if (!verlauf.length) sz.rein(text(sz, 956, mitte - 40, 'Nach dem ersten Spieltag geht es los.', 22, T.leise).setOrigin(0.5));
  sz.rein(text(sz, 668, y + 330, 'Grün = Plus, Rot = Minus. Heimspiele bringen Eintritt, auswärts gibt es nur Sponsorengeld und Online-Shop.', 20, T.leise, { wordWrap: { width: 576 } }));
}

// ---------- Sponsoren ----------
function sponsoren(sz, y) {
  const s = sz.stand, v = s.verein;
  PLAETZE.forEach((slot, i) => {
    const yy = y + i * 148, vertrag = v.sponsoren[slot];
    sz.rein(tafel(sz, 16, yy, 1248, 140));
    sz.rein(text(sz, 36, yy + 14, platzName(slot), 24, T.text, { fontStyle: 'bold' }));
    if (vertrag) {
      sz.rein(text(sz, 36, yy + 52, vertrag.name, 30, T.gelb, { fontStyle: 'bold' }));
      sz.rein(text(sz, 36, yy + 96, `${euro(vertrag.betrag)} je Spieltag · ${euro(vertrag.praemie)} je Sieg · Vertrag bis ${vertrag.bis}`, 24, T.text2));
      return;
    }
    sz.rein(text(sz, 36, yy + 52, 'Frei. Bitte wählen:', 22, T.schlecht), text(sz, 36, yy + 80, `Sonst nimmt der Assistent\nin ${Math.max(1, VEREIN.sponsorAutoNach - v.sponsorLeer[slot])} Sp. „Ausgewogen“.`, 20, T.leise));
    v.sponsorAngebote[slot].forEach((a, j) => {
      const x = 300 + j * 322;
      sz.rein(sz.add.rectangle(x, yy + 8, 314, 124, 0xffffff, 0.06).setOrigin(0).setStrokeStyle(2, 0xffffff, 0.12));
      sz.rein(text(sz, x + 12, yy + 14, `${ART[a.art]} · ${a.laufzeit} ${a.laufzeit === 1 ? 'Saison' : 'Saisons'}`, 20, T.leise));
      sz.rein(text(sz, x + 12, yy + 40, a.name, 22, T.text, { fontStyle: 'bold' }));
      sz.rein(text(sz, x + 12, yy + 72, `${euro(a.betrag)}/Sp.\n${euro(a.praemie)}/Sieg`, 20, T.text2));
      sz.rein(knopf(sz, x + 240, yy + 96, 128, 52, 'Annehmen', aktion(sz, () => sponsorAnnehmen(s, slot, a.nr)), { farbe: K.zweit, groesse: 20 }));
    });
  });
}

// ---------- Stadion ----------
// Links das Stadion als Grafik (Draufsicht, wächst mit jedem Ausbau, Baustelle gelb gestrichelt),
// rechts die Ausbauten mit Stufe, Wirkung und Bau-Knopf.
function stadion(sz, y) {
  const s = sz.stand, v = s.verein, kap = kapazitaet(s), h = UNTEN - y - 34;
  sz.rein(tafel(sz, 16, y, 1248, h));
  const bau = v.bau ? `Baustelle: ${ausbauDef(v.bau.id).name}, fertig in ${v.bau.rest} ${v.bau.rest === 1 ? 'Spieltag' : 'Spieltagen'}` : 'Keine Baustelle';
  sz.rein(text(sz, 36, y + 12, `${kap.steh + kap.sitz} Plätze (${kap.steh} Steh, ${kap.sitz} Sitz) · ${bau}`, 24, v.bau ? T.gelb : T.text, { fontStyle: 'bold' }));
  zeichneStadion(sz, 28, y + 48, 520, h - 118, v);
  STADION.forEach((a, i) => {
    const yy = y + 48 + i * 46, n = naechsteStufe(s, a.id), stufe = v.stadion[a.id];
    sz.rein(sz.add.rectangle(562, yy, 690, 44, 0xffffff, i % 2 ? 0.03 : 0.07).setOrigin(0).setRounded(8));
    sz.rein(text(sz, 574, yy + 13, a.name, 22, stufe ? T.gut : T.text, { fontStyle: 'bold' }).setOrigin(0, 0.5));
    sz.rein(text(sz, 800, yy + 13, `${stufe}/${a.max}`, 22, T.text2).setOrigin(0, 0.5));
    sz.rein(text(sz, 574, yy + 33, a.text, 20, T.leise).setOrigin(0, 0.5));
    if (n) sz.rein(knopf(sz, 1124, yy + 22, 244, 40, `${euro(n.kosten)} · ${n.bau} Sp.`, aktion(sz, () => bauen(s, a.id)), { farbe: K.zweit, groesse: 20 }).setAktiv(!v.bau && s.kasse >= n.kosten));
    else sz.rein(text(sz, 1240, yy + 22, 'fertig', 20, T.gut).setOrigin(1, 0.5));
  });
  sz.rein(text(sz, 36, y + h - 62, `Bezahlt wird sofort. Unterhalt je Spieltag: ${String(VEREIN.unterhalt * 100).replace('.', ',')} % der Baukosten, dazu ${euro(VEREIN.stadionBetrieb)} je Heimspiel.`, 20, T.leise, { wordWrap: { width: 510 } }));
}

// Draufsicht: Spielfeld in der Mitte, Stehränge hinter den Toren und gegenüber, Sitztribüne unten,
// Dach, Flutlichtmasten, Gebäude. Noch nicht Gebautes ist als blasser Umriss angedeutet.
export function zeichneStadion(sz, x, y, w, h, v) {
  const st = v.stadion, bauId = v.bau?.id, g = sz.add.graphics(), labels = [];
  sz.rein(g);
  g.fillStyle(0x0e1a2c, 1).fillRoundedRect(x, y, w, h, 12);
  const cx = x + w / 2, cy = y + h / 2 - 4, fw = 190, fh = 118; // Spielfeld
  const umriss = (rx, ry, rw, rh, gebaut, farbe, id) => {
    if (gebaut) g.fillStyle(farbe, 1).fillRect(rx, ry, rw, rh);
    else g.lineStyle(1.5, 0xffffff, 0.14).strokeRect(rx, ry, rw, rh);
    if (id && id === bauId && !gebaut) baustelle(rx, ry, rw, rh);
  };
  const baustelle = (rx, ry, rw, rh) => {
    g.fillStyle(F.gelb, 0.18).fillRect(rx, ry, rw, rh);
    g.lineStyle(2.5, F.gelb, 0.95);
    for (let i = 0; i < rw; i += 12) g.lineBetween(rx + i, ry, rx + Math.min(rw, i + 6), ry); // gestrichelt oben und unten
    for (let i = 0; i < rw; i += 12) g.lineBetween(rx + i, ry + rh, rx + Math.min(rw, i + 6), ry + rh);
    for (let i = 0; i < rh; i += 12) { g.lineBetween(rx, ry + i, rx, ry + Math.min(rh, i + 6)); g.lineBetween(rx + rw, ry + i, rx + rw, ry + Math.min(rh, i + 6)); }
  };
  // Stehränge: Stufe 1 hinter beiden Toren, Stufe 2 eine zweite Reihe, Stufe 3 die Gegengerade
  const steh = st.steh ?? 0, nSteh = steh + (bauId === 'steh' ? 1 : 0);
  for (let k = 0; k < 2; k++) {
    const d = 16 + k * 18, gebaut = steh > k, plan = nSteh > k;
    for (const seite of [-1, 1]) {
      const rx = seite < 0 ? cx - fw / 2 - 8 - d : cx + fw / 2 + 8 + d - 16;
      if (gebaut) umriss(rx, cy - fh / 2 + 6, 16, fh - 12, true, k ? 0x7a6a58 : 0x8c7b66);
      else if (plan && bauId === 'steh') baustelle(rx, cy - fh / 2 + 6, 16, fh - 12);
      else umriss(rx, cy - fh / 2 + 6, 16, fh - 12, false);
    }
  }
  { const gebaut = steh > 2; const rx = cx - fw / 2 + 10, ry = cy - fh / 2 - 34;
    if (gebaut) umriss(rx, ry, fw - 20, 22, true, 0x8c7b66); else if (nSteh > 2 && bauId === 'steh') baustelle(rx, ry, fw - 20, 22); else umriss(rx, ry, fw - 20, 22, false); }
  // Sitztribüne unten: Stufe 1 Unterrang, Stufe 2 Oberrang
  const trib = st.tribuene ?? 0, nTrib = trib + (bauId === 'tribuene' ? 1 : 0);
  for (let k = 0; k < 2; k++) {
    const ry = cy + fh / 2 + 10 + k * 26, rw = fw - 10 + k * 40, rx = cx - rw / 2;
    if (trib > k) { g.fillStyle(k ? 0x2f5fb0 : 0x3d7be0, 1).fillRect(rx, ry, rw, 22); g.lineStyle(1, 0xffffff, 0.25); for (let i = rx + 8; i < rx + rw; i += 10) g.lineBetween(i, ry + 4, i, ry + 18); }
    else if (nTrib > k && bauId === 'tribuene') baustelle(rx, ry, rw, 22); else umriss(rx, ry, rw, 22, false);
  }
  // Dach über Tribüne und Gegengerade
  if (st.dach) { g.fillStyle(0xd7e3f5, 0.22).fillRect(cx - fw / 2 - 20, cy + fh / 2 + 6, fw + 40, 58); g.fillRect(cx - fw / 2, cy - fh / 2 - 40, fw, 30); }
  else if (bauId === 'dach') baustelle(cx - fw / 2 - 20, cy + fh / 2 + 6, fw + 40, 58);
  // Rasen mit Linien; Rasenheizung als warme Rohrleitungen
  g.fillStyle(F.rasen1, 1).fillRect(cx - fw / 2, cy - fh / 2, fw, fh);
  for (let i = 0; i < 6; i++) if (i % 2) g.fillStyle(F.rasen2, 1).fillRect(cx - fw / 2 + i * fw / 6, cy - fh / 2, fw / 6, fh);
  if (st.heizung) { g.lineStyle(1.5, 0xff9a4a, 0.45); for (let i = 1; i < 6; i++) g.lineBetween(cx - fw / 2 + 4, cy - fh / 2 + i * fh / 6, cx + fw / 2 - 4, cy - fh / 2 + i * fh / 6); }
  else if (bauId === 'heizung') baustelle(cx - fw / 2 + 2, cy - fh / 2 + 2, fw - 4, fh - 4);
  g.lineStyle(2, 0xffffff, 0.75).strokeRect(cx - fw / 2 + 4, cy - fh / 2 + 4, fw - 8, fh - 8);
  g.lineBetween(cx, cy - fh / 2 + 4, cx, cy + fh / 2 - 4).strokeCircle(cx, cy, 18);
  g.strokeRect(cx - fw / 2 + 4, cy - 26, 26, 52).strokeRect(cx + fw / 2 - 30, cy - 26, 26, 52);
  // Flutlicht: vier Masten mit Lichtkegel
  const mx0 = fw / 2 + 44, my0 = fh / 2 + 32, masten = [[cx - mx0, cy - my0], [cx + mx0, cy - my0], [cx - mx0, cy + my0], [cx + mx0, cy + my0]];
  for (const [mx, my] of masten) {
    if (st.flutlicht) { g.fillStyle(0xfff3b0, 0.12).fillCircle(mx, my, 22); g.fillStyle(0xfff3b0, 1).fillCircle(mx, my, 6); }
    else if (bauId === 'flutlicht') { g.lineStyle(2, F.gelb, 0.95).strokeCircle(mx, my, 7); }
    else g.lineStyle(1.5, 0xffffff, 0.14).strokeCircle(mx, my, 6);
  }
  // Gebäude am Rand
  const haus = (id, rx, ry, rw, rh, farbe, name) => {
    umriss(rx, ry, rw, rh, !!st[id], farbe, id);
    labels.push(text(sz, rx + rw / 2, ry + rh / 2, name, 20, st[id] ? T.text : id === bauId ? T.gelb : T.leise, { fontStyle: st[id] ? 'bold' : 'normal' }).setOrigin(0.5));
  };
  haus('heim', x + 8, y + h - 52, 120, 44, 0x6b4f3a, 'Vereinsheim');
  haus('shop', x + w - 128, y + h - 52, 120, 44, 0x5a3f7a, 'Fanshop');
  haus('internat', x + 8, y + 8, 120, 44, 0x2e6b5e, 'Internat');
  if (bauId) labels.push(text(sz, x + w - 14, y + 22, 'Baustelle', 20, T.gelb, { fontStyle: 'bold' }).setOrigin(1, 0.5));
  sz.rein(...labels);
}

// ---------- Fans & Shop ----------
function regler(sz, x, y, name, wert, minus, plusF) {
  sz.rein(text(sz, x, y, name, 22, T.leise).setOrigin(0, 0.5));
  sz.rein(knopf(sz, x + 214, y, 60, 48, '−', minus, { farbe: GRAU, groesse: 26 }));
  sz.rein(text(sz, x + 304, y, wert, 24, T.text, { fontStyle: 'bold' }).setOrigin(0.5));
  sz.rein(knopf(sz, x + 394, y, 60, 48, '+', plusF, { farbe: GRAU, groesse: 26 }));
}
function fans(sz, y) {
  const s = sz.stand, v = s.verein, h = UNTEN - y - 34, heim = naechstesHeimspiel(s);
  sz.rein(tafel(sz, 16, y, 616, h), tafel(sz, 648, y, 616, h));
  const stimmung = v.fans >= 80 ? 'begeistert' : v.fans >= 60 ? 'zufrieden' : v.fans >= 40 ? 'geteilter Meinung' : v.fans >= 20 ? 'verärgert' : 'auf den Barrikaden';
  sz.rein(text(sz, 36, y + 12, `Fans: ${Math.round(v.fans)}/100, ${stimmung}`, 24, T.text, { fontStyle: 'bold' }));
  sz.rein(balken(sz, 36, y + 54, 576, 16, v.fans / 100));
  const pr = (art, d) => aktion(sz, () => { setzePreis(s, art, v.preise[art] + d); });
  regler(sz, 36, y + 102, 'Stehplatz', euro(v.preise.steh), pr('steh', -1), pr('steh', 1));
  regler(sz, 36, y + 158, 'Sitzplatz', euro(v.preise.sitz), pr('sitz', -1), pr('sitz', 1));
  if (heim) {
    const z = zuschauer(s, heim.gegner), kap = kapazitaet(s);
    sz.rein(text(sz, 36, y + 196, `Heimspiel ${heim.spieltag} gegen ${vereinsDaten(heim.gegner).kurz}: etwa ${z.steh}/${kap.steh} Steh, ${z.sitz}/${kap.sitz} Sitz`, 20, T.text2, { wordWrap: { width: 580 } }));
  }
  sz.rein(text(sz, 36, y + 248, `Aktion beim nächsten Heimspiel`, 22, T.text, { fontStyle: 'bold' }));
  AKTIONEN.forEach((a, i) => {
    const yy = y + 296 + i * 54, geplant = v.aktion === a.id, nein = aktionMoeglich(s, a.id);
    sz.rein(knopf(sz, 140, yy, 210, 48, geplant ? `✓ ${a.name}` : a.name, aktion(sz, () => aktionPlanen(s, geplant ? '' : a.id)), { farbe: geplant ? GRUEN : GRAU, groesse: 20 }).setAktiv(geplant || !nein));
    sz.rein(text(sz, 256, yy, `${euro(a.kosten)} · ${nein && !geplant ? nein : a.text}`, 20, T.text2).setOrigin(0, 0.5));
  });
  // Rechts: Fanartikel
  sz.rein(text(sz, 668, y + 12, 'Fanartikel (Trikot, Schal, Mütze)', 24, T.text, { fontStyle: 'bold' }));
  regler(sz, 668, y + 70, 'Verkaufspreis', euro(v.preise.shirt), pr('shirt', -1), pr('shirt', 1));
  sz.rein(text(sz, 668, y + 120, `Im Lager: ${v.lager} Stück · Einkauf ${euro(VEREIN.shirtEinkauf)} je Stück`, 22, v.lager ? T.text2 : T.schlecht));
  sz.rein(knopf(sz, 820, y + 178, 300, 56, `${VEREIN.bestellMenge} bestellen (${euro(VEREIN.bestellMenge * VEREIN.shirtEinkauf)})`, aktion(sz, () => bestellen(s)), { farbe: K.zweit, groesse: 22 }));
  sz.rein(knopf(sz, 1150, y + 178, 200, 56, v.autoBestellen ? '✓ Automatisch' : 'Automatisch', aktion(sz, () => { v.autoBestellen = !v.autoBestellen; }), { farbe: v.autoBestellen ? GRUEN : GRAU, groesse: 20 }));
  sz.rein(text(sz, 668, y + 230, `Automatisch: Der Assistent bestellt ${VEREIN.bestellMenge} Stück nach, sobald weniger als ${VEREIN.nachbestellenUnter} im Lager sind. Lagern kostet ${String(VEREIN.lagerKosten).replace('.', ',')} € je Stück und Spieltag.${v.stadion.shop ? ' Der Fanshop verkauft 50 % mehr.' : ''}`, 20, T.leise, { wordWrap: { width: 576 } }));
  sz.rein(text(sz, 668, y + 330, 'Teurer heißt mehr Gewinn je Stück, aber weniger Käufer. Mehr Fans und mehr Zuschauer kaufen mehr.', 20, T.leise, { wordWrap: { width: 576 } }));
}

// ---------- Personal ----------
function personal(sz, y) {
  const s = sz.stand, v = s.verein;
  sz.rein(text(sz, 36, y + 4, `Personal kostet zusammen ${euro(personalKosten(s))} je Spieltag. Höhere Stufe = stärkere Wirkung.`, 22, T.text2));
  PERSONAL.forEach((p, i) => {
    const yy = y + 40 + i * 84, stufe = v.personal[p.id];
    sz.rein(tafel(sz, 16, yy, 1248, 78));
    sz.rein(text(sz, 36, yy + 10, p.name, 24, T.text, { fontStyle: 'bold' }), text(sz, 36, yy + 44, p.text, 20, T.leise));
    STUFEN.forEach((n, k) => sz.rein(knopf(sz, 520 + k * 186, yy + 39, 178, 62, `${n}\n${k ? euro(VEREIN.personalGehalt[k]) : '0 €'}`, aktion(sz, () => { setzePersonal(s, p.id, k); }), { farbe: stufe === k ? GRUEN : GRAU, groesse: 20 })));
  });
}
