// Oberfläche für den Bereich „Verein“: Finanzen, Sponsoren, Stadion, Fans, Personal (Vorstand in vorstand.js).
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { text, fett, zahl, knopf, tafel, zeile, balken, umschalter, passend, INHALT, T, F, K } from '../ui.js';
import { STADION, PERSONAL, AKTIONEN, STUFEN } from '../daten/inhalte.js';
import { VEREIN } from '../daten.js';
import { zeichneVorstand } from './vorstand.js';
import { vereinsDaten, eigenerVerein, wochenGehaelter, saisonFinanzen, euro } from '../kern/liga.js';
import {
  PLAETZE, platzName, kapazitaet, zuschauer, bauen, naechsteStufe, setzePreis, bestellen, aktionPlanen, aktionMoeglich,
  sponsorAnnehmen, setzePersonal, personalKosten, ausbauDef, auslastung, ausbauNutzen
} from '../kern/verein.js';

const { x: X, y: Y, b: B, h: H, r: R } = INHALT, HB = 608, X2 = X + HB + 16;
export const ANSICHTEN = [['finanzen', 'Finanzen'], ['sponsoren', 'Sponsoren'], ['stadion', 'Stadion'], ['fans', 'Fans'], ['personal', 'Personal'], ['vorstand', 'Vorstand']];
const plus = w => (w > 0 ? '+' : '') + euro(w);
const farbe = w => (w < 0 ? T.schlecht : w > 0 ? T.gut : T.text2);
const ART = { sicher: 'Sicher', ausgewogen: 'Ausgewogen', erfolg: 'Viel bei Sieg' };
const tausend = n => n.toLocaleString('de-DE');

// Nächstes Heimspiel (für die Zuschauerschätzung)
export function naechstesHeimspiel(stand) {
  for (let t = stand.spieltag; t < stand.plan.length; t++) {
    const p = stand.plan[t].find(x => x[0] === stand.eigen);
    if (p) return { spieltag: t + 1, gegner: p[1] };
  }
  return null;
}

export function zeichneVerein(sz) {
  ({ sponsoren, stadion, fans, personal, vorstand: zeichneVorstand }[sz.vereinAnsicht] ?? finanzen)(sz);
}
const aktion = (sz, fn) => () => { const e = fn(); if (e && typeof e === 'object') sz.meldung = e.grund; sz.sichern(); sz.neu(); };

// ---------- Finanzen ----------
function finanzen(sz) {
  const s = sz.stand, v = eigenerVerein(s), f = saisonFinanzen(s), b2 = B - 760;
  sz.rein(tafel(sz, X, Y, 744, H), tafel(sz, X + 760, Y, b2, H));
  const ein = [['Eintritt', f.zuschauer], ['Sponsoren', f.sponsor], ['Fernsehgeld', f.fernsehen], ['Fanartikel, Imbiss', f.fanartikel], ['Transfers', f.transfers], ['Prämien', f.praemie]];
  const aus = [['Gehälter', f.gehaelter], ['Personal', f.personal], ['Stadion', f.stadion], ['Aktionen, Scout', f.aktionen + f.scout], ['Zinsen', f.zinsen], ['Ereignisse', f.sonstiges]];
  sz.rein(fett(sz, X + 24, Y + 40, `Saison ${s.saison} bisher`, 28).setOrigin(0, 0.5), zahl(sz, X + 720, Y + 42, plus(f.saldo), 36, farbe(f.saldo)).setOrigin(1, 0.5));
  [ein, aus].forEach((liste, sp) => liste.forEach(([n, w], i) => {
    const x = X + 24 + sp * 360, yy = Y + 104 + i * 48;
    sz.rein(text(sz, x, yy, n, 24, T.text2).setOrigin(0, 0.5), text(sz, x + 336, yy, plus(w), 28, farbe(w)).setOrigin(1, 0.5));
  }));
  sz.rein(sz.add.rectangle(X + 24, Y + 388, 696, 2, 0xffffff, 0.12).setOrigin(0));
  sz.rein(text(sz, X + 24, Y + 424, 'Fest je Spieltag', 24, T.text2).setOrigin(0, 0.5), text(sz, X + 720, Y + 424, `Gehälter ${euro(wochenGehaelter(v))}, Personal ${euro(personalKosten(s))}`, 24).setOrigin(1, 0.5));
  if (s.kasse < 0) sz.rein(text(sz, X + 24, Y + 468, `Im Minus kostet jeder Spieltag ${String(VEREIN.zins * 100).replace('.', ',')} % Zinsen.`, 24, T.schlecht).setOrigin(0, 0.5));
  else sz.rein(text(sz, X + 24, Y + 468, 'Heimspiele bringen Eintritt, auswärts kommt nur Sponsorengeld.', 24, T.leise).setOrigin(0, 0.5));
  // Rechts: Ergebnis der letzten Spieltage als Balken
  const verlauf = s.verein.verlauf.slice(-8), max = Math.max(1000, ...verlauf.map(x => Math.abs(x.saldo))), x0 = X + 784, bb = (b2 - 48) / 8, mitte = Y + 270;
  sz.rein(fett(sz, x0, Y + 40, 'Letzte Spieltage', 28).setOrigin(0, 0.5));
  sz.rein(sz.add.rectangle(x0, mitte, b2 - 48, 2, 0xffffff, 0.4).setOrigin(0, 0.5));
  verlauf.forEach((x, i) => {
    const hh = Math.max(4, Math.abs(x.saldo) / max * 150);
    sz.rein(sz.add.rectangle(x0 + i * bb + 4, mitte, bb - 8, hh, x.saldo >= 0 ? F.gut : F.schlecht).setOrigin(0, x.saldo >= 0 ? 1 : 0).setRounded(4));
    sz.rein(text(sz, x0 + (i + 0.5) * bb, Y + 456, `${x.spieltag}.`, 24, T.leise).setOrigin(0.5));
  });
  if (!verlauf.length) sz.rein(text(sz, x0 + (b2 - 48) / 2, mitte - 50, 'Nach dem ersten Spieltag\ngeht es hier los.', 24, T.text2, { align: 'center' }).setOrigin(0.5));
}

// ---------- Sponsoren ----------
function sponsoren(sz) {
  const s = sz.stand, v = s.verein, h = 160;
  PLAETZE.forEach((slot, i) => {
    const yy = Y + i * (h + 16), vertrag = v.sponsoren[slot];
    sz.rein(tafel(sz, X, yy, B, h));
    sz.rein(text(sz, X + 24, yy + 34, platzName(slot).replace(/ \(.*/, ''), 24, T.text2).setOrigin(0, 0.5));
    if (vertrag) {
      sz.rein(passend(fett(sz, X + 24, yy + 86, vertrag.name, 36).setOrigin(0, 0.5), 480), text(sz, X + 24, yy + 128, `Vertrag bis ${vertrag.bis}`, 24, T.text2).setOrigin(0, 0.5));
      [[euro(vertrag.betrag), 'je Spieltag', X + 800], [euro(vertrag.praemie), 'je Sieg', X + 1060]].forEach(([w, n, x]) => sz.rein(zahl(sz, x, yy + 66, w, 36).setOrigin(0.5), text(sz, x, yy + 106, n, 24, T.text2).setOrigin(0.5)));
      return;
    }
    const rest = Math.max(1, VEREIN.sponsorAutoNach - v.sponsorLeer[slot]);
    sz.rein(fett(sz, X + 24, yy + 72, 'Platz ist frei', 28, T.gelb).setOrigin(0, 0.5), text(sz, X + 24, yy + 116, `Assistent wählt\nin ${rest} ${rest === 1 ? 'Spieltag' : 'Spieltagen'}`, 24, T.leise).setOrigin(0, 0.5));
    v.sponsorAngebote[slot].forEach((a, j) => {
      const b = 316, x = X + 252 + j * (b + 8), m = yy + h / 2;
      sz.rein(zeile(sz, x, yy + 12, b, h - 24, { aktion: aktion(sz, () => sponsorAnnehmen(s, slot, a.nr)) })).angebot = a.nr;
      sz.rein(passend(fett(sz, x + 18, m - 42, a.name, 28).setOrigin(0, 0.5), b - 36));
      sz.rein(text(sz, x + 18, m - 6, `${ART[a.art]}, ${a.laufzeit} ${a.laufzeit === 1 ? 'Saison' : 'Saisons'}`, 24, T.text2).setOrigin(0, 0.5));
      sz.rein(passend(fett(sz, x + 18, m + 36, `${euro(a.betrag)} + ${euro(a.praemie)}/Sieg`, 24, T.akzent).setOrigin(0, 0.5), b - 30));
    });
  });
}

// ---------- Stadion ----------
// Links das Stadion als Grafik (Draufsicht, wächst mit jedem Ausbau, Baustelle gelb gestrichelt), darunter die Auslastung,
// rechts die Ausbauten: das Nützlichste zuerst, Fertiges zuletzt.
function stadion(sz) {
  const s = sz.stand, v = s.verein, kap = kapazitaet(s), au = auslastung(s), lb = 656, x = X + lb + 16, b = R - x;
  sz.rein(tafel(sz, X, Y, lb, H), tafel(sz, x, Y, b, H));
  zeichneStadion(sz, X + 8, Y + 8, lb - 16, 372, s);
  const ya = Y + 404, info = sz.stadionInfo && naechsteStufe(s, sz.stadionInfo) ? ausbauNutzen(s, sz.stadionInfo) : null;
  if (info) sz.rein(text(sz, X + 24, ya - 10, info.lang, 24, T.text2, { wordWrap: { width: lb - 48 } })); // angetippter Ausbau
  else {
    sz.rein(fett(sz, X + 24, ya, `${tausend(kap.steh + kap.sitz)} Plätze`, 28).setOrigin(0, 0.5));
    if (!au) sz.rein(text(sz, X + 24, ya + 48, 'Nach dem ersten Heimspiel steht hier, wie voll es war.', 24, T.text2).setOrigin(0, 0.5));
    else {
      const ohne = au.ohneSteh + au.ohneSitz;
      sz.rein(text(sz, X + lb - 24, ya, `zuletzt im Schnitt ${tausend(au.zuschauer)}` + (ohne >= 5 ? `, ${ohne} ohne Platz` : ''), 24, ohne >= 5 ? T.gelb : T.text2).setOrigin(1, 0.5));
      [['Stehplätze', au.steh, kap.steh], ['Sitzplätze', au.sitz, kap.sitz]].forEach(([n, p, k], i) => {
        const y = ya + 38 + i * 34;
        sz.rein(text(sz, X + 24, y, k ? `${n} ${tausend(k)}` : `Keine ${n}`, 24, T.text2).setOrigin(0, 0.5));
        if (k) sz.rein(balken(sz, X + 270, y, lb - 380, 12, p / 100), fett(sz, X + lb - 24, y, `${p} %`, 24).setOrigin(1, 0.5));
      });
    }
  }
  const rang = a => (naechsteStufe(s, a.id) ? (v.bau?.id === a.id ? 1e9 : ausbauNutzen(s, a.id).euro ?? 1) : -1);
  const liste = [...STADION].sort((a, c) => rang(c) - rang(a));
  const titel = v.bau ? 'Baustelle' : 'Ausbauen';
  sz.rein(passend(fett(sz, x + 24, Y + 34, titel, 28, v.bau ? T.gelb : T.text).setOrigin(0, 0.5), b - 270), text(sz, x + 24, Y + 66, v.bau ? `Fertig in ${v.bau.rest} ${v.bau.rest === 1 ? 'Spieltag' : 'Spieltagen'}` : 'Antippen zeigt Details', 24, T.text2).setOrigin(0, 0.5));
  sz.blaettern('stadion', liste, 4, x + b - 12, Y + 48).forEach((a, i) => {
    const yy = Y + 96 + i * 102, n = naechsteStufe(s, a.id), stufe = v.stadion[a.id], nutzen = n ? ausbauNutzen(s, a.id) : null, imBau = v.bau?.id === a.id, breit = b - 24 - (n && !imBau ? 196 : 0);
    sz.rein(zeile(sz, x + 12, yy, b - 24, 94, { gewaehlt: sz.stadionInfo === a.id && !!n, aktion: n ? () => { sz.stadionInfo = sz.stadionInfo === a.id ? '' : a.id; sz.neu(); } : null }));
    const [vorn, hinten] = (nutzen ? nutzen.kurz : a.text).split(' · ');
    sz.rein(passend(fett(sz, x + 28, yy + 21, a.name + (a.max > 1 ? ` ${stufe}/${a.max}` : ''), 28).setOrigin(0, 0.5), breit - 24));
    sz.rein(passend(text(sz, x + 28, yy + 50, hinten ? hinten.replace('≈ ', 'ca. ') : vorn, 24, nutzen?.euro >= 10 ? T.gut : T.text2).setOrigin(0, 0.5), breit - 24));
    if (hinten) sz.rein(passend(text(sz, x + 28, yy + 76, vorn, 24, T.leise).setOrigin(0, 0.5), breit - 24));
    if (imBau) sz.rein(fett(sz, x + b - 32, yy + 24, 'im Bau', 24, T.gelb).setOrigin(1, 0.5));
    else if (n) sz.rein(knopf(sz, x + b - 24 - 88, yy + 47, 176, 78, `${euro(n.kosten)}\n${n.bau} Spieltage`, aktion(sz, () => bauen(s, a.id)), { farbe: K.flaeche, groesse: 24 }).setAktiv(!v.bau && s.kasse >= n.kosten));
    else sz.rein(fett(sz, x + b - 32, yy + 24, 'fertig', 24, T.gut).setOrigin(1, 0.5));
  });
}

// Draufsicht: Spielfeld mit allen Linien in der Mitte, Stehränge hinter den Toren und gegenüber, Sitztribüne unten,
// Dach mit Streben, Flutlichtmasten mit Lichtkegeln, Gebäude mit Details, Bäume und Wege. Zuschauer als Punkte,
// so viele wie zuletzt im Schnitt da waren. Noch nicht Gebautes ist als blasser Umriss angedeutet.
export function zeichneStadion(sz, x0, y0, breite, hoehe, stand) {
  const w = 520, mass = breite / w, h = hoehe / mass, x = 0, y = 0; // Zeichnung in fester Größe, dann vergrößert
  const v = stand.verein, st = v.stadion, bauId = v.bau?.id, g = sz.add.graphics({ x: x0, y: y0 }).setScale(mass), labels = [];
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
    labels.push((st[id] ? fett : text)(sz, x0 + (rx + rw / 2) * mass, y0 + (ry + rh / 2) * mass, name, 24, st[id] ? T.text : id === bauId ? T.gelb : T.leise).setOrigin(0.5));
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
  }
  sz.rein(...labels);
}

// ---------- Fans ----------
function regler(sz, x, y, b, name, info, wert, minus, plusF) {
  sz.rein(fett(sz, x, y - (info ? 16 : 0), name, 28).setOrigin(0, 0.5));
  if (info) sz.rein(text(sz, x, y + 17, info, 24, T.text2).setOrigin(0, 0.5));
  sz.rein(knopf(sz, x + b - 224, y, 72, 72, '−', minus, { farbe: K.flaeche, groesse: 36 }), zahl(sz, x + b - 130, y, wert, 36).setOrigin(0.5), knopf(sz, x + b - 36, y, 72, 72, '+', plusF, { farbe: K.flaeche, groesse: 36 }));
}
function fans(sz) {
  const s = sz.stand, v = s.verein, heim = naechstesHeimspiel(s), kap = kapazitaet(s), z = heim ? zuschauer(s, heim.gegner) : null;
  sz.rein(tafel(sz, X, Y, HB, H), tafel(sz, X2, Y, HB, H));
  const stimmung = v.fans >= 80 ? 'begeistert' : v.fans >= 60 ? 'zufrieden' : v.fans >= 40 ? 'geteilter Meinung' : v.fans >= 20 ? 'verärgert' : 'richtig sauer';
  sz.rein(fett(sz, X + 24, Y + 36, `Die Fans sind ${stimmung}`, 28).setOrigin(0, 0.5), zahl(sz, X + HB - 24, Y + 36, String(Math.round(v.fans)), 36).setOrigin(1, 0.5), balken(sz, X + 24, Y + 70, HB - 48, 12, v.fans / 100));
  const pr = (art, d) => aktion(sz, () => { setzePreis(s, art, v.preise[art] + d); });
  const erw = (n, k) => (z && k ? `erwartet ${tausend(n)} von ${tausend(k)}` : k ? '' : 'noch keine Plätze');
  regler(sz, X + 24, Y + 136, HB - 48, 'Stehplatz', erw(z?.steh, kap.steh), euro(v.preise.steh), pr('steh', -1), pr('steh', 1));
  regler(sz, X + 24, Y + 220, HB - 48, 'Sitzplatz', erw(z?.sitz, kap.sitz), euro(v.preise.sitz), pr('sitz', -1), pr('sitz', 1));
  regler(sz, X + 24, Y + 304, HB - 48, 'Fanartikel', `Einkauf ${euro(VEREIN.shirtEinkauf)}`, euro(v.preise.shirt), pr('shirt', -1), pr('shirt', 1));
  sz.rein(sz.add.rectangle(X + 24, Y + 356, HB - 48, 2, 0xffffff, 0.12).setOrigin(0));
  // Lager
  sz.rein(fett(sz, X + 24, Y + 388, `Lager: ${v.lager} Stück`, 28, v.lager ? T.text : T.gelb).setOrigin(0, 0.5), text(sz, X + HB - 24, Y + 388, v.autoBestellen ? `bestellt nach unter ${VEREIN.nachbestellenUnter}` : 'du bestellst selbst', 24, T.text2).setOrigin(1, 0.5));
  sz.rein(knopf(sz, X + 24 + 168, Y + 456, 336, 72, `${VEREIN.bestellMenge} für ${euro(VEREIN.bestellMenge * VEREIN.shirtEinkauf)}`, aktion(sz, () => bestellen(s)), { farbe: K.flaeche }));
  sz.rein(knopf(sz, X + HB - 24 - 108, Y + 456, 216, 72, 'Automatisch', aktion(sz, () => { v.autoBestellen = !v.autoBestellen; }), { farbe: v.autoBestellen ? K.wahl : K.flaeche }));
  // Rechts: Aktionen beim nächsten Heimspiel
  sz.rein(fett(sz, X2 + 24, Y + 36, 'Aktion beim nächsten Heimspiel', 28).setOrigin(0, 0.5));
  sz.rein(passend(text(sz, X2 + 24, Y + 70, heim ? `${heim.spieltag}. Spieltag gegen ${vereinsDaten(heim.gegner).name}` : 'Diese Saison kein Heimspiel mehr', 24, T.text2).setOrigin(0, 0.5), HB - 48));
  AKTIONEN.forEach((a, i) => {
    const yy = Y + 102 + i * 134, geplant = v.aktion === a.id, nein = aktionMoeglich(s, a.id), m = yy + 63;
    sz.rein(zeile(sz, X2 + 12, yy, HB - 24, 126, { gewaehlt: geplant }));
    sz.rein(fett(sz, X2 + 32, m - 22, a.name, 28).setOrigin(0, 0.5), text(sz, X2 + 32, m + 18, nein && !geplant ? nein : a.text.replace(', ', '\n'), 24, nein && !geplant ? T.gelb : T.text2).setOrigin(0, 0.5).setY(m + (a.text.includes(', ') && !(nein && !geplant) ? 26 : 16)));
    sz.rein(knopf(sz, X2 + HB - 28 - 98, m, 196, 72, geplant ? 'Absagen' : `Für ${euro(a.kosten)}`, aktion(sz, () => aktionPlanen(s, geplant ? '' : a.id)), { farbe: K.flaeche }).setAktiv(geplant || !nein));
  });
}

// ---------- Personal ----------
function personal(sz) {
  const s = sz.stand, v = s.verein;
  sz.rein(tafel(sz, X, Y, B, H));
  sz.rein(fett(sz, X + 24, Y + 34, `Kostet zusammen ${euro(personalKosten(s))} je Spieltag`, 28).setOrigin(0, 0.5));
  PERSONAL.forEach((p, i) => {
    const yy = Y + 64 + i * 88;
    sz.rein(fett(sz, X + 24, yy + 24, p.name, 28).setOrigin(0, 0.5), text(sz, X + 24, yy + 57, p.text, 24, T.text2).setOrigin(0, 0.5));
    sz.rein(umschalter(sz, X + 508, yy, B - 520, 80, STUFEN.map((n, k) => [k, `${k ? n : 'Keiner'}\n${k ? euro(VEREIN.personalGehalt[k]) : 'kostenlos'}`]), v.personal[p.id], k => { setzePersonal(s, p.id, k); sz.sichern(); sz.neu(); }, { groesse: 24 }));
  });
}
