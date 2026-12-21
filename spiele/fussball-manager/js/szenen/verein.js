import { T, F, K } from '../ui/thema.js';
// Oberfläche für den Reiter „Verein“: Finanzen, Sponsoren, Stadion, Fans & Shop, Personal.
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { text, knopf, tafel, balken, tippflaeche } from '../ui.js';
import { STADION, PERSONAL, AKTIONEN, STUFEN } from '../daten/inhalte.js';
import { VEREIN } from '../daten.js';
import { zeichneVorstand } from './vorstand.js';
import { vereinsDaten, eigenerVerein, wochenGehaelter, saisonFinanzen, euro } from '../kern/liga.js';
import {
  PLAETZE, platzName, kapazitaet, zuschauer, bauen, naechsteStufe, setzePreis, bestellen, aktionPlanen, aktionMoeglich,
  sponsorAnnehmen, setzePersonal, personalKosten, ausbauDef, auslastung, ausbauNutzen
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
// Links das Stadion als Grafik (Draufsicht, wächst mit jedem Ausbau, Baustelle gelb gestrichelt), darunter die Auslastung,
// rechts die Ausbauten mit Stufe, geschätztem Nutzen und Bau-Knopf.
function stadion(sz, y) {
  const s = sz.stand, v = s.verein, kap = kapazitaet(s), h = UNTEN - y - 34, au = auslastung(s);
  sz.rein(tafel(sz, 16, y, 1248, h));
  const bau = v.bau ? `Baustelle: ${ausbauDef(v.bau.id).name}, fertig in ${v.bau.rest} ${v.bau.rest === 1 ? 'Spieltag' : 'Spieltagen'}` : 'Keine Baustelle';
  sz.rein(text(sz, 36, y + 12, `${(kap.steh + kap.sitz).toLocaleString('de-DE')} Plätze (${kap.steh} Steh, ${kap.sitz} Sitz) · ${bau}`, 24, v.bau ? T.gelb : T.text, { fontStyle: 'bold' }));
  zeichneStadion(sz, 28, y + 48, 520, h - 136, s);
  // Auslastung der letzten Heimspiele
  const ya = y + h - 80, info = sz.stadionInfo && naechsteStufe(s, sz.stadionInfo) ? ausbauNutzen(s, sz.stadionInfo) : null;
  if (info) { // angetippter Ausbau: ausführliche Schätzung
    sz.rein(text(sz, 36, ya, ausbauDef(sz.stadionInfo).name, 20, T.gelb, { fontStyle: 'bold' }));
    sz.rein(text(sz, 36, ya + 24, info.lang, 20, T.text2, { wordWrap: { width: 510 } }));
  } else if (au) {
    sz.rein(text(sz, 36, ya, `Auslastung: ${au.prozent} % (Ø ${au.zuschauer.toLocaleString('de-DE')} Zuschauer, letzte ${au.spiele === 1 ? 'Heimspiel' : `${au.spiele} Heimspiele`})`, 20, au.prozent >= 95 ? T.gelb : T.text, { fontStyle: 'bold' }));
    sz.rein(balken(sz, 36, ya + 30, 504, 10, au.prozent / 100));
    const ohne = au.ohneSteh + au.ohneSitz;
    sz.rein(text(sz, 36, ya + 50, `Steh ${au.steh} %, Sitz ${au.sitz} %${ohne ? ` · im Schnitt ${ohne} ohne Platz` : ''}`, 20, T.text2));
  } else sz.rein(text(sz, 36, ya + 10, 'Auslastung: Nach dem ersten Heimspiel steht hier, wie voll das Stadion ist und was ein Ausbau bringt.', 20, T.leise, { wordWrap: { width: 510 } }));
  STADION.forEach((a, i) => {
    const yy = y + 48 + i * 46, n = naechsteStufe(s, a.id), stufe = v.stadion[a.id], nutzen = n ? ausbauNutzen(s, a.id) : null;
    sz.rein(sz.add.rectangle(562, yy, 690, 44, 0xffffff, i % 2 ? 0.03 : 0.07).setOrigin(0).setRounded(8));
    sz.rein(text(sz, 574, yy + 13, a.name, 22, stufe ? T.gut : T.text, { fontStyle: 'bold' }).setOrigin(0, 0.5));
    sz.rein(text(sz, 800, yy + 13, `${stufe}/${a.max}`, 22, T.text2).setOrigin(0, 0.5));
    const gut = nutzen?.euro >= 10;
    if (n) sz.rein(tippflaeche(sz, 562, yy, 436, 44, () => { sz.stadionInfo = sz.stadionInfo === a.id ? '' : a.id; sz.neu(); }, { alpha: sz.stadionInfo === a.id ? 0.08 : 0, rand: sz.stadionInfo === a.id ? 0.3 : 0 }));
    sz.rein(passend(text(sz, 574, yy + 33, nutzen ? nutzen.kurz : a.text, 20, gut ? T.gut : T.leise).setOrigin(0, 0.5), n ? 420 : 560));
    if (n) sz.rein(knopf(sz, 1124, yy + 22, 244, 40, `${euro(n.kosten)} · ${n.bau} Sp.`, aktion(sz, () => bauen(s, a.id)), { farbe: K.zweit, groesse: 20 }).setAktiv(!v.bau && s.kasse >= n.kosten));
    else sz.rein(text(sz, 1240, yy + 22, 'fertig', 20, T.gut).setOrigin(1, 0.5));
  });
}
// Text auf eine Breite in Pixeln kürzen
function passend(t, breite) {
  let inhalt = t.text;
  while (t.width > breite && inhalt.length > 4) { inhalt = inhalt.slice(0, -2).trimEnd(); t.setText(inhalt + '…'); }
  return t;
}

// Draufsicht: Spielfeld mit allen Linien in der Mitte, Stehränge hinter den Toren und gegenüber, Sitztribüne unten,
// Dach mit Streben, Flutlichtmasten mit Lichtkegeln, Gebäude mit Details, Bäume und Wege. Zuschauer als Punkte,
// so viele wie zuletzt im Schnitt da waren. Noch nicht Gebautes ist als blasser Umriss angedeutet.
export function zeichneStadion(sz, x, y, w, h, stand) {
  const v = stand.verein, st = v.stadion, bauId = v.bau?.id, g = sz.add.graphics(), labels = [];
  const vd = vereinsDaten(stand.eigen), au = auslastung(stand);
  const vollSteh = au ? au.steh / 100 : 0.35, vollSitz = au ? au.sitz / 100 : 0.35;
  const zz = i => { const t = Math.sin(i * 12.9898 + 4.1414) * 43758.5453; return t - Math.floor(t); }; // fester Zufall, Bild bleibt gleich
  const fans = [vd.farbe1, vd.farbe2, 0xd9c6a5, 0x9aa7b8, vd.farbe1, 0x4a5568];
  sz.rein(g);
  g.fillStyle(0x0e1a2c, 1).fillRoundedRect(x, y, w, h, 12);
  const cx = x + w / 2, cy = y + h / 2 - 2, fw = 220, fh = 136, sw = 18; // Spielfeld, Breite eines Stehrangs
  // Umgebung: Wege und Bäume
  g.fillStyle(0x1a2840, 1).fillRect(x + 6, cy - 4, w - 12, 8).fillRect(cx - 4, y + 6, 8, h - 12);
  for (let i = 0; i < 18; i++) {
    const tx = i % 2 ? x + 14 + zz(i) * 18 : x + w - 32 + zz(i) * 18, ty = y + 64 + zz(i + 50) * (h - 128);
    if (Math.abs(ty - cy) < 12) continue;
    g.fillStyle(0x1f4d33, 1).fillCircle(tx, ty, 7 + zz(i + 9) * 4); g.fillStyle(0x2c6b45, 1).fillCircle(tx - 2, ty - 2, 4 + zz(i + 9) * 2);
  }
  const baustelle = (rx, ry, rw, rh) => {
    g.fillStyle(F.gelb, 0.18).fillRect(rx, ry, rw, rh);
    g.lineStyle(2.5, F.gelb, 0.95);
    for (let i = 0; i < rw; i += 12) { g.lineBetween(rx + i, ry, rx + Math.min(rw, i + 6), ry); g.lineBetween(rx + i, ry + rh, rx + Math.min(rw, i + 6), ry + rh); }
    for (let i = 0; i < rh; i += 12) { g.lineBetween(rx, ry + i, rx, ry + Math.min(rh, i + 6)); g.lineBetween(rx + rw, ry + i, rx + rw, ry + Math.min(rh, i + 6)); }
  };
  const leer = (rx, ry, rw, rh) => g.lineStyle(1.5, 0xffffff, 0.14).strokeRect(rx, ry, rw, rh);
  // Zuschauer als Punkte in einem Rechteck (Stufen quer oder längs)
  let nr = 0;
  const menge = (rx, ry, rw, rh, anteil, quer) => {
    const schritt = 5;
    for (let a = rx + 3; a < rx + rw - 2; a += schritt) for (let b = ry + 3; b < ry + rh - 2; b += schritt) {
      nr++;
      if (zz(nr) > anteil) continue;
      g.fillStyle(fans[Math.floor(zz(nr + 999) * fans.length)], 1).fillCircle(a + 1 + (zz(nr + 7) - 0.5), b + 1 + (zz(nr + 3) - 0.5), 1.7);
    }
    g.lineStyle(1, 0x000000, 0.25);
    if (quer) for (let b = ry + 5; b < ry + rh; b += 5) g.lineBetween(rx, b, rx + rw, b); else for (let a = rx + 5; a < rx + rw; a += 5) g.lineBetween(a, ry, a, ry + rh);
  };
  const stehblock = (rx, ry, rw, rh, farbe, quer) => { g.fillStyle(farbe, 1).fillRect(rx, ry, rw, rh); menge(rx, ry, rw, rh, vollSteh, quer); };
  // Stehränge: Stufe 1 hinter beiden Toren, Stufe 2 eine zweite Reihe, Stufe 3 die Gegengerade
  const steh = st.steh ?? 0, nSteh = steh + (bauId === 'steh' ? 1 : 0);
  for (let k = 0; k < 2; k++) {
    const d = sw + k * (sw + 3);
    for (const seite of [-1, 1]) {
      const rx = seite < 0 ? cx - fw / 2 - 8 - d : cx + fw / 2 + 8 + d - sw, ry = cy - fh / 2 + 6, rh = fh - 12;
      if (steh > k) stehblock(rx, ry, sw, rh, k ? 0x6f6150 : 0x8c7b66, false);
      else if (nSteh > k && bauId === 'steh') baustelle(rx, ry, sw, rh); else leer(rx, ry, sw, rh);
    }
  }
  { const rx = cx - fw / 2 + 10, ry = cy - fh / 2 - 34;
    if (steh > 2) stehblock(rx, ry, fw - 20, 22, 0x8c7b66, true); else if (nSteh > 2 && bauId === 'steh') baustelle(rx, ry, fw - 20, 22); else leer(rx, ry, fw - 20, 22); }
  // Sitztribüne unten: Stufe 1 Unterrang, Stufe 2 Oberrang; Sitzreihen, besetzte Plätze als Punkte
  const trib = st.tribuene ?? 0, nTrib = trib + (bauId === 'tribuene' ? 1 : 0);
  for (let k = 0; k < 2; k++) {
    const ry = cy + fh / 2 + 10 + k * 26, rw = fw - 10 + k * 40, rx = cx - rw / 2;
    if (trib > k) {
      g.fillStyle(k ? 0x2f5fb0 : 0x3d7be0, 1).fillRect(rx, ry, rw, 22);
      g.lineStyle(1, 0xffffff, 0.22); for (let b = ry + 5; b < ry + 22; b += 5) g.lineBetween(rx + 2, b, rx + rw - 2, b);
      g.lineStyle(2, 0x0e1a2c, 0.9).lineBetween(cx, ry, cx, ry + 22); // Treppe in der Mitte
      menge(rx, ry, rw, 22, vollSitz, true);
    } else if (nTrib > k && bauId === 'tribuene') baustelle(rx, ry, rw, 22); else leer(rx, ry, rw, 22);
  }
  // Rasen mit Mähstreifen; Rasenheizung als warme Rohrleitungen
  g.fillStyle(0x16452c, 1).fillRect(cx - fw / 2 - 6, cy - fh / 2 - 4, fw + 12, fh + 8); // Laufbahn/Rand
  g.fillStyle(F.rasen1, 1).fillRect(cx - fw / 2, cy - fh / 2, fw, fh);
  for (let i = 0; i < 10; i++) if (i % 2) g.fillStyle(F.rasen2, 1).fillRect(cx - fw / 2 + i * fw / 10, cy - fh / 2, fw / 10, fh);
  if (st.heizung) { g.lineStyle(1.5, 0xff9a4a, 0.4); for (let i = 1; i < 8; i++) g.lineBetween(cx - fw / 2 + 4, cy - fh / 2 + i * fh / 8, cx + fw / 2 - 4, cy - fh / 2 + i * fh / 8); }
  else if (bauId === 'heizung') baustelle(cx - fw / 2 + 2, cy - fh / 2 + 2, fw - 4, fh - 4);
  // Linien: Außenlinie, Mittellinie, Mittelkreis mit Punkt, Strafräume, Torräume, Elfmeterpunkte, Teilkreise, Ecken, Tore
  const l = cx - fw / 2 + 4, r = cx + fw / 2 - 4, o = cy - fh / 2 + 4, u = cy + fh / 2 - 4;
  g.lineStyle(1.6, 0xffffff, 0.8).strokeRect(l, o, r - l, u - o).lineBetween(cx, o, cx, u).strokeCircle(cx, cy, 19);
  g.strokeRect(l, cy - 35, 34, 70).strokeRect(r - 34, cy - 35, 34, 70).strokeRect(l, cy - 15, 12, 30).strokeRect(r - 12, cy - 15, 12, 30);
  g.beginPath(); g.arc(l + 24, cy, 16, -0.9, 0.9); g.strokePath(); g.beginPath(); g.arc(r - 24, cy, 16, Math.PI - 0.9, Math.PI + 0.9); g.strokePath();
  for (const [ex, ey, a0] of [[l, o, 0], [r, o, Math.PI / 2], [r, u, Math.PI], [l, u, -Math.PI / 2]]) { g.beginPath(); g.arc(ex, ey, 4, a0, a0 + Math.PI / 2); g.strokePath(); }
  g.fillStyle(0xffffff, 0.9).fillCircle(cx, cy, 1.8).fillCircle(l + 24, cy, 1.5).fillCircle(r - 24, cy, 1.5);
  g.fillStyle(0xffffff, 1).fillRect(l - 5, cy - 6, 5, 12).fillRect(r, cy - 6, 5, 12);
  // Dach über Tribüne und Gegengerade, mit Streben
  const dach = (rx, ry, rw, rh) => {
    g.fillStyle(0xd7e3f5, 0.2).fillRect(rx, ry, rw, rh);
    g.lineStyle(1, 0xd7e3f5, 0.45).strokeRect(rx, ry, rw, rh);
    for (let i = 0; i <= rw; i += 18) g.lineBetween(rx + i, ry, rx + Math.min(rw, i + 9), ry + rh).lineBetween(rx + Math.min(rw, i + 9), ry + rh, rx + Math.min(rw, i + 18), ry);
  };
  if (st.dach) { dach(cx - fw / 2 - 20, cy + fh / 2 + 6, fw + 40, 58); if (steh > 2) dach(cx - fw / 2 + 6, cy - fh / 2 - 38, fw - 12, 30); }
  else if (bauId === 'dach') baustelle(cx - fw / 2 - 20, cy + fh / 2 + 6, fw + 40, 58);
  // Flutlicht: vier Masten mit Lampenkopf und Lichtkegel zum Feld
  const mx0 = fw / 2 + 40, my0 = fh / 2 + 28, masten = [[cx - mx0, cy - my0], [cx + mx0, cy - my0], [cx - mx0, cy + my0], [cx + mx0, cy + my0]];
  for (const [mx, my] of masten) {
    if (st.flutlicht) {
      const zx = cx + (mx < cx ? -fw / 4 : fw / 4), zy = cy + (my < cy ? -fh / 5 : fh / 5);
      const wx = (zy - my) * 0.35, wy = -(zx - mx) * 0.35;
      g.fillStyle(0xfff3b0, 0.13).fillTriangle(mx, my, zx + wx, zy + wy, zx - wx, zy - wy);
      g.fillStyle(0x2a3446, 1).fillCircle(mx, my, 6);
      g.fillStyle(0xfff3b0, 1).fillRect(mx - 6, my - 4, 12, 8);
      g.fillStyle(0xffffff, 1); for (let i = 0; i < 4; i++) g.fillRect(mx - 5 + (i % 2) * 6, my - 3 + Math.floor(i / 2) * 4, 3, 2);
    } else if (bauId === 'flutlicht') g.lineStyle(2, F.gelb, 0.95).strokeRect(mx - 6, my - 4, 12, 8);
    else g.lineStyle(1.5, 0xffffff, 0.14).strokeRect(mx - 6, my - 4, 12, 8);
  }
  // Gebäude am Rand mit Dachfirst, Fenstern und Eigenheiten
  const haus = (id, rx, ry, rw, rh, farbe, name, details) => {
    if (st[id]) {
      g.fillStyle(0x000000, 0.25).fillRect(rx + 3, ry + 3, rw, rh); // Schatten
      g.fillStyle(farbe, 1).fillRect(rx, ry, rw, rh);
      g.lineStyle(1.5, 0xffffff, 0.18).lineBetween(rx + 4, ry + rh / 2, rx + rw - 4, ry + rh / 2); // First
      details(rx, ry, rw, rh);
    } else { leer(rx, ry, rw, rh); if (id === bauId) baustelle(rx, ry, rw, rh); }
    labels.push(text(sz, rx + rw / 2, ry + rh / 2, name, 20, st[id] ? T.text : id === bauId ? T.gelb : T.leise, { fontStyle: st[id] ? 'bold' : 'normal' }).setOrigin(0.5));
  };
  haus('heim', x + 6, y + h - 44, 112, 38, 0x6b4f3a, 'Vereinsheim', (rx, ry, rw) => {
    g.fillStyle(0xffd27a, 0.8); for (let i = 0; i < 4; i++) g.fillRect(rx + 10 + i * 28, ry + 3, 8, 5);
    g.fillStyle(vd.farbe1, 1).fillCircle(rx + rw + 10, ry + 10, 7); g.fillStyle(vd.farbe2, 1).fillCircle(rx + rw + 10, ry + 10, 3); // Sonnenschirm
  });
  haus('shop', x + w - 118, y + h - 44, 112, 38, 0x5a3f7a, 'Fanshop', (rx, ry, rw) => {
    for (let i = 0; i < 10; i++) g.fillStyle(i % 2 ? vd.farbe1 : vd.farbe2, 1).fillRect(rx + i * rw / 10, ry - 6, rw / 10, 6); // Markise
  });
  haus('internat', x + 6, y + 6, 112, 38, 0x2e6b5e, 'Internat', (rx, ry, rw, rh) => {
    g.fillStyle(0xbfe3ff, 0.55); for (let i = 0; i < 6; i++) { g.fillRect(rx + 8 + i * 18, ry + 4, 7, 5); g.fillRect(rx + 8 + i * 18, ry + rh - 9, 7, 5); }
  });
  // Anzeigetafel über der Gegengerade
  g.fillStyle(0x111827, 1).fillRect(cx - 22, y + 8, 44, 16); g.lineStyle(1, 0xffffff, 0.3).strokeRect(cx - 22, y + 8, 44, 16);
  g.fillStyle(F.gelb, 0.9).fillRect(cx - 16, y + 13, 10, 6).fillRect(cx + 6, y + 13, 10, 6);
  if (bauId) { // Kran neben der Baustelle
    g.lineStyle(2, F.gelb, 0.9).lineBetween(x + w - 40, y + 70, x + w - 40, y + 34).lineBetween(x + w - 64, y + 34, x + w - 12, y + 34).lineBetween(x + w - 20, y + 34, x + w - 20, y + 46);
    labels.push(text(sz, x + w - 14, y + 22, 'Baustelle', 20, T.gelb, { fontStyle: 'bold' }).setOrigin(1, 0.5));
  }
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
