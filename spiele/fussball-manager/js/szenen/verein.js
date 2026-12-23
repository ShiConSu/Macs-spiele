// Oberfläche für den Bereich „Verein“: Finanzen, Sponsoren, Stadion, Fans, Personal (Vorstand in vorstand.js).
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { arenaTextur } from '../ui/arena.js';
import { comicTextur, maleDorfplatz, dorfplatzGeladen } from '../ui/dorfplatz.js';
import { maleArenaort, arenaortGeladen } from '../ui/arenaort.js';
import { maleStadionort, ortGeladen } from '../ui/stadionort.js';
import { BILD_B } from '../daten/stadionbild.js';
import { text, fett, zahl, knopf, tafel, zeile, balken, umschalter, passend, INHALT, KNOPF_H, T, F, K } from '../ui.js';
import { STADION, PERSONAL, AKTIONEN, STUFEN } from '../daten/inhalte.js';
import { VEREIN } from '../daten.js';
import { shirtEinkauf, bestellMenge, personalLohn } from '../kern/geld.js';
import { zeichneVorstand } from './vorstand.js';
import { leuteBild, buchhalterBild, spruch } from './leute.js';
import { vereinsDaten, eigenerVerein, wochenGehaelter, saisonFinanzen, euro, stufeVon } from '../kern/liga.js';
import {
  PLAETZE, platzName, kapazitaet, zuschauer, bauen, naechsteStufe, setzePreis, bestellen, aktionPlanen, aktionMoeglich,
  buchhalterLage, sponsorAnnehmen, setzePersonal, personalKosten, ausbauDef, auslastung, ausbauNutzen, ausbauName, ausbauText, gesperrt, stadionBild, aktionKosten
} from '../kern/verein.js';

const { x: X, y: Y, b: B, h: H, r: R } = INHALT, HB = (B - 16) / 2, X2 = X + HB + 16;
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
  sz.rein(fett(sz, X + 24, Y + 32, `Saison ${s.saison} bisher`, 36).setOrigin(0, 0.5), zahl(sz, X + 720, Y + 32, plus(f.saldo), 36, farbe(f.saldo)).setOrigin(1, 0.5));
  [['Einnahmen', 0], ['Ausgaben', 1]].forEach(([n, sp]) => sz.rein(text(sz, X + 24 + sp * 360, Y + 76, n, 24, T.leise).setOrigin(0, 0.5)));
  [ein, aus].forEach((liste, sp) => liste.forEach(([n, w], i) => {
    const x = X + 24 + sp * 360, yy = Y + 106 + i * 34;
    if (i % 2 === 0) sz.rein(sz.add.rectangle(x - 10, yy, 356, 32, F.flaeche, 0.6).setOrigin(0, 0.5).setRounded(6));
    sz.rein(text(sz, x, yy, n, 28, T.text2).setOrigin(0, 0.5), text(sz, x + 326, yy, plus(w), 28, farbe(w)).setOrigin(1, 0.5));
  }));
  sz.rein(sz.add.rectangle(X + 24, Y + 324, 696, 1, 0xffffff, 0.12).setOrigin(0));
  sz.rein(text(sz, X + 24, Y + 352, 'Fest je Spieltag', 28, T.text2).setOrigin(0, 0.5), text(sz, X + 720, Y + 352, `Gehälter ${euro(wochenGehaelter(v))}, Personal ${euro(personalKosten(s))}`, 28).setOrigin(1, 0.5));
  if (s.kasse < 0) sz.rein(text(sz, X + 24, Y + 388, `Im Minus kostet jeder Spieltag ${String(VEREIN.zins * 100).replace('.', ',')} % Zinsen.`, 24, T.schlecht).setOrigin(0, 0.5));
  else sz.rein(text(sz, X + 24, Y + 388, 'Eintritt gibt es nur bei Heimspielen.', 24, T.leise).setOrigin(0, 0.5));
  // Rechts: Buchhalter mit Laune, darunter das Ergebnis der letzten Spieltage als Balken
  const lage = buchhalterLage(s); leuteBild(sz, buchhalterBild(lage.laune), X + 768, Y + 8, b2 - 16, (b2 - 16) * 9 / 16, spruch(s, 'buchhalter', lage.laune));
  const verlauf = s.verein.verlauf.slice(-12), max = Math.max(1000, ...verlauf.map(x => Math.abs(x.saldo))), x0 = X + 784, bb = (b2 - 48) / 12, mitte = Y + 442;
  sz.rein(fett(sz, x0, Y + 304, lage.spieltage ? `Letzte${lage.spieltage === 1 ? 'r Spieltag' : ' ' + lage.spieltage + ' Spieltage'}` : 'Letzte Spieltage', 36).setOrigin(0, 0.5));
  if (lage.spieltage) sz.rein(zahl(sz, x0 + b2 - 48, Y + 304, plus(lage.summe), 36, farbe(lage.summe)).setOrigin(1, 0.5));
  sz.rein(sz.add.rectangle(x0, mitte, b2 - 48, 2, 0xffffff, 0.4).setOrigin(0, 0.5));
  verlauf.forEach((x, i) => {
    const hh = Math.max(4, Math.abs(x.saldo) / max * 106);
    sz.rein(sz.add.rectangle(x0 + i * bb + 3, mitte, bb - 6, hh, x.saldo >= 0 ? F.gut : F.schlecht).setOrigin(0, x.saldo >= 0 ? 1 : 0).setRounded(3));
    sz.rein(text(sz, x0 + (i + 0.5) * bb, Y + H - 28, `${x.spieltag}.`, 24, T.leise).setOrigin(0.5));
  });
  if (!verlauf.length) sz.rein(text(sz, x0 + (b2 - 48) / 2, mitte - 50, 'Nach dem ersten Spieltag\ngeht es hier los.', 24, T.text2, { align: 'center' }).setOrigin(0.5));
}

// ---------- Sponsoren ----------
function sponsoren(sz) {
  const s = sz.stand, v = s.verein, h = 136;
  PLAETZE.forEach((slot, i) => {
    const yy = Y + i * (h + 16), vertrag = v.sponsoren[slot];
    sz.rein(tafel(sz, X, yy, B, h));
    sz.rein(text(sz, X + 24, yy + 28, platzName(slot).replace(/ \(.*/, ''), 24, T.text2).setOrigin(0, 0.5));
    if (vertrag) {
      sz.rein(passend(fett(sz, X + 24, yy + 68, vertrag.name, 36).setOrigin(0, 0.5), 480), text(sz, X + 24, yy + 102, `Vertrag bis ${vertrag.bis}`, 24, T.text2).setOrigin(0, 0.5));
      [[euro(vertrag.betrag), 'je Spieltag', X + 800], [euro(vertrag.praemie), 'je Sieg', X + 1060]].forEach(([w, n, x]) => sz.rein(zahl(sz, x, yy + 58, w, 36).setOrigin(0.5), text(sz, x, yy + 88, n, 24, T.text2).setOrigin(0.5)));
      return;
    }
    const rest = Math.max(1, VEREIN.sponsorAutoNach - v.sponsorLeer[slot]);
    sz.rein(fett(sz, X + 24, yy + 60, 'Platz ist frei', 28, T.gelb).setOrigin(0, 0.5), text(sz, X + 24, yy + 96, `Assistent wählt\nin ${rest} ${rest === 1 ? 'Spieltag' : 'Spieltagen'}`, 24, T.leise).setOrigin(0, 0.5));
    v.sponsorAngebote[slot].forEach((a, j) => {
      const b = 316, x = X + 252 + j * (b + 8), m = yy + h / 2;
      sz.rein(zeile(sz, x, yy + 12, b, h - 24, { aktion: aktion(sz, () => sponsorAnnehmen(s, slot, a.nr)) })).angebot = a.nr;
      sz.rein(passend(fett(sz, x + 18, m - 28, a.name, 28).setOrigin(0, 0.5), b - 36));
      sz.rein(text(sz, x + 18, m - 2, `${ART[a.art]}, ${a.laufzeit} ${a.laufzeit === 1 ? 'Saison' : 'Saisons'}`, 24, T.text2).setOrigin(0, 0.5));
      sz.rein(passend(fett(sz, x + 18, m + 26, `${euro(a.betrag)} + ${euro(a.praemie)}/Sieg`, 24, T.akzent).setOrigin(0, 0.5), b - 30));
    });
  });
}

// ---------- Stadion ----------
// Links das Stadion als Grafik (Blick von oben, wächst mit jedem Ausbau, Baustelle gelb gestrichelt), darunter die Auslastung,
// rechts die Ausbauten: das Nützlichste zuerst, Fertiges zuletzt.
function stadion(sz) {
  const s = sz.stand, v = s.verein, kap = kapazitaet(s), au = auslastung(s), lb = 720, hb = 396, x = X + lb + 16, b = R - x;
  sz.rein(tafel(sz, X, Y, lb, H), tafel(sz, x, Y, b, H));
  zeichneStadion(sz, X + 8, Y + 8, lb - 16, hb, s);
  const ya = Y + hb + 44, info = sz.stadionInfo && naechsteStufe(s, sz.stadionInfo) ? ausbauNutzen(s, sz.stadionInfo) : null;
  if (info) sz.rein(text(sz, X + 24, ya - 10, info.lang, 24, T.text2, { wordWrap: { width: lb - 48 } })); // angetippter Ausbau
  else {
    sz.rein(fett(sz, X + 24, ya, `${tausend(kap.steh + kap.sitz)} Plätze`, 28).setOrigin(0, 0.5));
    if (!au) sz.rein(text(sz, X + 24, ya + 36, 'Nach dem ersten Heimspiel steht hier, wie voll es war.', 24, T.text2).setOrigin(0, 0.5));
    else {
      const ohne = au.ohneSteh + au.ohneSitz;
      sz.rein(text(sz, X + lb - 24, ya, `zuletzt im Schnitt ${tausend(au.zuschauer)}` + (ohne >= 5 ? `, ${tausend(ohne)} ohne Platz` : ''), 24, ohne >= 5 ? T.gelb : T.text2).setOrigin(1, 0.5));
      [['Stehplätze', au.steh, kap.steh], ['Sitzplätze', au.sitz, kap.sitz]].forEach(([n, p, k], i) => {
        const y = ya + 36 + i * 28;
        sz.rein(text(sz, X + 24, y, k ? `${n} ${tausend(k)}` : `Keine ${n}`, 24, T.text2).setOrigin(0, 0.5));
        if (k) sz.rein(balken(sz, X + 270, y, lb - 380, 8, p / 100), fett(sz, X + lb - 24, y, `${p} %`, 24).setOrigin(1, 0.5));
      });
    }
  }
  const rang = a => (v.bau?.id === a.id ? 1e9 : naechsteStufe(s, a.id) ? (a.id === 'umzug' ? 1e8 : ausbauNutzen(s, a.id).euro ?? 1) : gesperrt(s, a.id) ? 0 : -1);
  const liste = [...STADION].sort((a, c) => rang(c) - rang(a));
  const titel = v.bau ? 'Baustelle' : 'Ausbauen';
  sz.rein(passend(fett(sz, x + 24, Y + 30, titel, 36, v.bau ? T.gelb : T.text).setOrigin(0, 0.5), b - 270), text(sz, x + 24, Y + 56, v.bau ? `Fertig in ${v.bau.rest} ${v.bau.rest === 1 ? 'Spieltag' : 'Spieltagen'}` : 'Antippen zeigt Details', 24, T.text2).setOrigin(0, 0.5));
  sz.blaettern('stadion', liste, 8, x + b - 12, Y + 36).forEach((a, i) => {
    const yy = Y + 80 + i * 64, n = naechsteStufe(s, a.id), nutzen = n ? ausbauNutzen(s, a.id) : null, imBau = v.bau?.id === a.id, breit = b - 24 - (n && !imBau ? 160 : 0);
    sz.rein(zeile(sz, x + 12, yy, b - 24, 60, { gewaehlt: sz.stadionInfo === a.id && !!n, aktion: n ? () => { sz.stadionInfo = sz.stadionInfo === a.id ? '' : a.id; sz.neu(); } : null }));
    const zu = n ? '' : gesperrt(s, a.id), [vorn, hinten] = (nutzen ? nutzen.kurz : zu && !v.stadion[a.id] ? a.text : ausbauText(s, a.id)).split(' · ');
    sz.rein(passend(fett(sz, x + 24, yy + 14, ausbauName(s, a.id) + (n?.plus && a.id !== 'umzug' ? `: +${tausend(n.plus)}` : ''), 28).setOrigin(0, 0.5), breit - 24));
    sz.rein(passend(text(sz, x + 24, yy + 32, hinten ? hinten.replace('≈ ', 'ca. ') : vorn, 24, nutzen?.euro >= 10 ? T.gut : T.text2).setOrigin(0, 0.5), breit - 24));
    if (hinten) sz.rein(passend(text(sz, x + 24, yy + 49, vorn, 24, T.leise).setOrigin(0, 0.5), breit - 24));
    if (imBau) sz.rein(fett(sz, x + b - 28, yy + 16, 'im Bau', 24, T.gelb).setOrigin(1, 0.5));
    else if (n) sz.rein(knopf(sz, x + b - 20 - 72, yy + 30, 144, 48, `${euro(n.kosten)}\n${n.bau} Spieltage`, aktion(sz, () => bauen(s, a.id)), { farbe: K.flaeche, groesse: 24 }).setAktiv(!v.bau && s.kasse >= n.kosten));
    else if (zu) sz.rein(text(sz, x + b - 28, yy + 16, zu, 24, T.text2).setOrigin(1, 0.5));
    else sz.rein(fett(sz, x + b - 28, yy + 16, 'fertig', 24, T.gut).setOrigin(1, 0.5));
  });
}

// Blick von oben ins Stadion: jeder Ausbau ist zu sehen, Baustellen sind gelb, noch nicht Gebautes ist blass umrandet.
// Zuschauer sitzen und stehen so dicht wie zuletzt im Schnitt.
// Vor dem Umzug ist es der gezeichnete Dorfplatz, danach das gezeichnete Stadion, nach dem zweiten die gezeichnete Arena. Fehlt ein Bild, springt ui/arena.js ein.
const DORF_NAMEN = [['heim', 'Vereinsheim', 408, 282], ['internat', 'Internat', 948, 52], ['shop', 'Fanshop', 1106, 292]];
const ORT_NAMEN = [['heim', 'Vereinsheim', 506, 402], ['internat', 'Internat', 912, 254], ['shop', 'Fanshop', 968, 402]];
const ARENA_NAMEN = { heim: ['Klubhaus', 285, 268, 'Klubwelt', 285, 194], internat: ['Akademie', 1110, 252, 'Leistungszentrum', 1110, 194], shop: ['Großer Fanshop', 1302, 320, 'Megastore', 1346, 288] };
const arenaNamen = a => Object.entries(ARENA_NAMEN).map(([id, n]) => [id, ...n.slice(a[id] > 2 ? 3 : 0).slice(0, 3)]).concat(a.parkplatz > 1 ? [['parkplatz', 'Parkhaus', 1362, 350]] : []);
function zeichneComic(sz, x, y, b, h, v, o, male, namen) {
  comicTextur(sz, 'stadionbild', b, h, o, { radius: 14, male });
  sz.rein(sz.add.image(x, y, 'stadionbild').setOrigin(0).setDisplaySize(b, h));
  const m = b / BILD_B;
  for (const [id, name, px, py] of namen) {
    const da = o.ausbau[id], t = (da ? fett : text)(sz, x + px * m, y + (da || id !== 'internat' ? py : 215) * m, name, 24, da ? T.text : id === v.bau?.id ? T.gelb : T.text2).setOrigin(0.5);
    sz.rein(sz.add.rectangle(t.x, t.y, t.width + 12, 22, F.grund, 0.62).setRounded(6), t);
    sz.inhalt.bringToTop(t);
  }
}
export function zeichneStadion(sz, x, y, b, h, stand) {
  const v = stand.verein, st = stadionBild(stand), vd = vereinsDaten(stand.eigen), au = auslastung(stand);
  const voll = au ? { steh: au.steh / 100, sitz: au.sitz / 100 } : { steh: 0.35, sitz: 0.35 };
  const o = { ausbau: st, bau: v.bau?.id, farbe1: vd.farbe1, farbe2: vd.farbe2, voll };
  if (!st.umzug && dorfplatzGeladen(sz)) return zeichneComic(sz, x, y, b, h, v, o, maleDorfplatz, DORF_NAMEN);
  if (st.umzug === 2 && arenaortGeladen(sz)) return zeichneComic(sz, x, y, b, h, v, o, maleArenaort, arenaNamen(st));
  if (st.umzug === 1 && ortGeladen(sz)) return zeichneComic(sz, x, y, b, h, v, o, maleStadionort, ORT_NAMEN.map(([id, name, ...p]) => [id, st[id] > 1 ? ausbauDef(id).name2 : name, ...p]));
  const pr = arenaTextur(sz, 'stadionbild', b, h, { kamera: 'luft', ausbau: st, bau: v.bau?.id, farbe1: vd.farbe1, farbe2: vd.farbe2, voll, umrisse: true }, { radius: 14 });
  sz.rein(sz.add.image(x, y, 'stadionbild').setOrigin(0).setDisplaySize(b, h));
  for (const [id, name, ort] of [['heim', 'Vereinsheim', [-64, 60, 0]], ['internat', 'Internat', [0, 71, 9]], ['shop', 'Fanshop', [63, 60, 0]]]) {
    const [px, py] = pr(...ort), da = st[id], t = (da ? fett : text)(sz, 0, 0, name, 24, da ? T.text : id === v.bau?.id ? T.gelb : T.text2).setOrigin(0.5);
    const mx = Math.max(x + t.width / 2 + 14, Math.min(x + b - t.width / 2 - 14, x + px)), my = Math.max(y + 22, y + py + (id === 'internat' ? -4 : 22));
    sz.rein(sz.add.rectangle(mx, my, t.width + 12, 22, F.grund, 0.62).setRounded(6), t.setPosition(mx, my));
    sz.inhalt.bringToTop(t);
  }
}

// ---------- Fans ----------
function regler(sz, x, y, b, name, info, wert, minus, plusF) {
  sz.rein(fett(sz, x, y - (info ? 11 : 0), name, 28).setOrigin(0, 0.5));
  if (info) sz.rein(text(sz, x, y + 12, info, 24, T.text2).setOrigin(0, 0.5));
  sz.rein(knopf(sz, x + b - 180, y, KNOPF_H, KNOPF_H, '−', minus, { farbe: K.flaeche, groesse: 36 }), zahl(sz, x + b - 100, y, wert, 36).setOrigin(0.5), knopf(sz, x + b - 20, y, KNOPF_H, KNOPF_H, '+', plusF, { farbe: K.flaeche, groesse: 36 }));
}
function fans(sz) {
  const s = sz.stand, v = s.verein, st = stufeVon(s), menge = bestellMenge(st), heim = naechstesHeimspiel(s), kap = kapazitaet(s), z = heim ? zuschauer(s, heim.gegner) : null;
  sz.rein(tafel(sz, X, Y, HB, H), tafel(sz, X2, Y, HB, H));
  const stimmung = v.fans >= 80 ? 'begeistert' : v.fans >= 60 ? 'zufrieden' : v.fans >= 40 ? 'geteilter Meinung' : v.fans >= 20 ? 'verärgert' : 'richtig sauer';
  sz.rein(fett(sz, X + 24, Y + 30, `Die Fans sind ${stimmung}`, 36).setOrigin(0, 0.5), zahl(sz, X + HB - 24, Y + 30, String(Math.round(v.fans)), 36).setOrigin(1, 0.5), balken(sz, X + 24, Y + 60, HB - 48, 8, v.fans / 100));
  const pr = (art, d) => aktion(sz, () => { setzePreis(s, art, v.preise[art] + d); });
  const erw = (n, k) => (z && k ? `erwartet ${tausend(n)} von ${tausend(k)}` : k ? '' : 'noch keine Plätze');
  regler(sz, X + 24, Y + 112, HB - 48, 'Stehplatz', erw(z?.steh, kap.steh), euro(v.preise.steh), pr('steh', -1), pr('steh', 1));
  regler(sz, X + 24, Y + 172, HB - 48, 'Sitzplatz', erw(z?.sitz, kap.sitz), euro(v.preise.sitz), pr('sitz', -1), pr('sitz', 1));
  regler(sz, X + 24, Y + 232, HB - 48, 'Fanartikel', `Einkauf ${euro(shirtEinkauf(st))}`, euro(v.preise.shirt), pr('shirt', -1), pr('shirt', 1));
  sz.rein(sz.add.rectangle(X + 24, Y + 276, HB - 48, 1, 0xffffff, 0.12).setOrigin(0));
  // Lager
  sz.rein(fett(sz, X + 24, Y + 306, `Lager: ${tausend(v.lager)} Stück`, 28, v.lager ? T.text : T.gelb).setOrigin(0, 0.5), text(sz, X + HB - 24, Y + 306, v.autoBestellen ? `bestellt nach unter ${tausend(Math.round(menge * VEREIN.nachbestellenUnter))}` : 'du bestellst selbst', 24, T.text2).setOrigin(1, 0.5));
  sz.rein(knopf(sz, X + 24 + 150, Y + 352, 300, KNOPF_H, `${tausend(menge)} für ${euro(menge * shirtEinkauf(st))}`, aktion(sz, () => bestellen(s)), { farbe: K.flaeche }));
  sz.rein(knopf(sz, X + HB - 24 - 90, Y + 352, 180, KNOPF_H, 'Automatisch', aktion(sz, () => { v.autoBestellen = !v.autoBestellen; }), { farbe: v.autoBestellen ? K.wahl : K.flaeche }));
  // Rechts: Aktionen beim nächsten Heimspiel
  sz.rein(fett(sz, X2 + 24, Y + 30, 'Aktion beim nächsten Heimspiel', 36).setOrigin(0, 0.5));
  sz.rein(passend(text(sz, X2 + 24, Y + 58, heim ? `${heim.spieltag}. Spieltag gegen ${vereinsDaten(heim.gegner).name}` : 'Diese Saison kein Heimspiel mehr', 24, T.text2).setOrigin(0, 0.5), HB - 48));
  AKTIONEN.forEach((a, i) => {
    const yy = Y + 84 + i * 84, geplant = v.aktion === a.id, nein = aktionMoeglich(s, a.id), m = yy + 38;
    sz.rein(zeile(sz, X2 + 12, yy, HB - 24, 76, { gewaehlt: geplant }));
    sz.rein(fett(sz, X2 + 28, m - 16, a.name, 28).setOrigin(0, 0.5), passend(text(sz, X2 + 28, m + 10, nein && !geplant ? nein : a.text, 24, nein && !geplant ? T.gelb : T.text2).setOrigin(0, 0.5), HB - 260));
    sz.rein(knopf(sz, X2 + HB - 24 - 90, m, 180, KNOPF_H, geplant ? 'Absagen' : `Für ${euro(aktionKosten(s, a.id))}`, aktion(sz, () => aktionPlanen(s, geplant ? '' : a.id)), { farbe: K.flaeche }).setAktiv(geplant || !nein));
  });
}

// ---------- Personal ----------
function personal(sz) {
  const s = sz.stand, v = s.verein;
  sz.rein(tafel(sz, X, Y, B, H));
  sz.rein(fett(sz, X + 24, Y + 30, `Kostet zusammen ${euro(personalKosten(s))} je Spieltag`, 36).setOrigin(0, 0.5));
  PERSONAL.forEach((p, i) => {
    const yy = Y + 64 + i * 72;
    sz.rein(fett(sz, X + 24, yy + 17, p.name, 28).setOrigin(0, 0.5), text(sz, X + 24, yy + 41, p.text, 24, T.text2).setOrigin(0, 0.5));
    sz.rein(umschalter(sz, X + 508, yy, B - 520, 58, STUFEN.map((n, k) => [k, `${k ? n : 'Keiner'}\n${k ? euro(personalLohn(stufeVon(s), k)) : 'kostenlos'}`]), v.personal[p.id], k => { setzePersonal(s, p.id, k); sz.sichern(); sz.neu(); }, { groesse: 24 }));
  });
}
