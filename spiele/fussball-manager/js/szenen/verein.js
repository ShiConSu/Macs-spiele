// Oberfläche für den Bereich „Verein“: Finanzen, Sponsoren, Stadion, Fans (Vorstand in vorstand.js, Personal in stab.js).
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { arenaTextur } from '../ui/arena.js';
import { comicTextur } from '../ui/dorfplatz.js';
import { comicOrt } from '../ui/comicstadion.js';
import { balkenOrt } from '../daten/baustelle.js';
import { BILD_B } from '../daten/stadionbild.js';
import { text, fett, zahl, knopf, tafel, zeile, balken, umschalter, passend, INHALT, KNOPF_H, T, F, K } from '../ui.js';
import { STADION, AKTIONEN, LIGEN } from '../daten/inhalte.js';
import { VEREIN } from '../daten.js';
import { shirtEinkauf, bestellMenge } from '../kern/geld.js';
import { zeichneVorstand } from './vorstand.js';
import { zeichneStab } from './stab.js';
import { zeichnePrestige } from './prestige.js';
import { leuteBild, buchhalterBild, spruch } from './leute.js';
import { vereinsDaten, eigenerVerein, wochenGehaelter, saisonFinanzen, euro, stufeVon } from '../kern/liga.js';
import { oeffneSponsorfenster, ART } from './sponsorfenster.js';
import { trikot } from '../ui/werbung.js';
import { firmenlogo } from '../ui/firmenlogo.js';
import {
  offenePlaetze, platzAb, stadionName, platzName, bandenFirmen, zwielichtig, wunschName, wunschText, festBetrag, siegPraemie, saisonWert, launeStufe, launeFolge
} from '../kern/sponsoren.js';
import {
  kapazitaet, zuschauer, bauen, naechsteStufe, setzePreis, bestellen, aktionPlanen, aktionMoeglich,
  buchhalterLage, personalKosten, ausbauDef, auslastung, ausbauNutzen, ausbauName, ausbauText, gesperrt, stadionBild, stadionNachher, baustelle, bauSperre, aktionKosten
} from '../kern/verein.js';

const { x: X, y: Y, b: B, h: H, r: R } = INHALT, HB = (B - 16) / 2, X2 = X + HB + 16;
export const ANSICHTEN = [['finanzen', 'Finanzen'], ['sponsoren', 'Sponsoren'], ['stadion', 'Stadion'], ['fans', 'Fans'], ['personal', 'Personal'], ['prestige', 'Prestige'], ['vorstand', 'Vorstand']];
const plus = w => (w > 0 ? '+' : '') + euro(w);
const farbe = w => (w < 0 ? T.schlecht : w > 0 ? T.gut : T.text2);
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
  ({ sponsoren, stadion, fans, personal: zeichneStab, prestige: zeichnePrestige, vorstand: zeichneVorstand }[sz.vereinAnsicht] ?? finanzen)(sz);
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
// Je Werbeplatz eine Zeile. Mit Vertrag: Logo, Wunsch, Laune und Geld. Frei: drei Angebote nebeneinander zum Vergleichen.
function sponsoren(sz) {
  const st = sz.stand, v = st.verein, h = (H - 32) / 3, offen = offenePlaetze(st), frei = k => !v.sponsoren[k] && v.sponsorAngebote[k].length > 0;
  let zeilen = offen;
  if (offen.length > 3) {
    const seiten = [['trikot', offen.includes('name') ? 'Trikot und Stadion' : 'Trikot', ['haupt', 'aermel', 'name']], ['banden', offen.includes('bus') ? 'Banden und Bus' : 'Banden', ['bande1', 'bande2', 'bus']]];
    const aktiv = seiten.find(s => s[0] === sz.sponsorSeite) ?? seiten.find(s => s[2].some(k => k !== 'name' && frei(k))) ?? seiten[0];
    zeilen = aktiv[2];
    sz.rein(umschalter(sz, R - 480, 60, 480, 32, seiten.map(([id, name, l]) => [id, name + (l.some(frei) ? ` (${l.filter(frei).length} frei)` : '')]), aktiv[0], id => { sz.sponsorSeite = id; sz.neu(); }));
  } else sz.rein(text(sz, R, 76, `Ab der ${LIGEN[platzAb('aermel')].kurz}: Werbung auf dem Ärmel`, 24, T.leise).setOrigin(1, 0.5));
  zeilen.forEach((slot, i) => {
    const y = Y + i * (h + 16);
    sz.rein(tafel(sz, X, y, B, h));
    if (!offen.includes(slot)) { // Ausblick auf höhere Ligen
      sz.rein(text(sz, X + 24, y + 34, platzName(slot), 24, T.text2).setOrigin(0, 0.5), text(sz, X + 24, y + 64, `Gibt es ab der ${LIGEN[platzAb(slot)].kurz}`, 28, T.leise).setOrigin(0, 0.5));
      return;
    }
    if (v.sponsoren[slot]) sponsorVertrag(sz, slot, y, h); else sponsorAngebote(sz, slot, y, h);
  });
}
const launeFarbe = l => (l >= VEREIN.sponsorLaune.verlaengertAb ? [F.gut, T.gut] : l >= VEREIN.sponsorLaune.kuerztUnter ? [F.gelb, T.gelb] : [F.schlecht, T.schlecht]);
function sponsorVertrag(sz, slot, y, h) {
  const st = sz.stand, s = st.verein.sponsoren[slot], x1 = X + 156, x2 = X + 556, x3 = X + 948, b2 = 344, [flaeche, schrift] = launeFarbe(s.laune);
  sz.rein(slot === 'haupt' ? trikot(sz, X + 80, y + h / 2, vereinsDaten(st.eigen), s.name, 114, st.verein.sponsoren.aermel?.name) : firmenlogo(sz, X + 80, y + h / 2, s.name, 104));
  sz.rein(text(sz, x1, y + 34, platzName(slot), 24, T.text2).setOrigin(0, 0.5));
  sz.rein(passend(fett(sz, x1, y + 68, s.name, 36).setOrigin(0, 0.5), 380));
  sz.rein(text(sz, x1, y + 102, `Vertrag bis ${s.bis}`, 24, T.text2).setOrigin(0, 0.5));
  if (slot === 'name') sz.rein(passend(fett(sz, x1, y + 132, stadionName(st), 28, T.akzent).setOrigin(0, 0.5), 380));
  // Wunsch und Laune
  sz.rein(text(sz, x2, y + 34, 'Wunsch', 24, T.text2).setOrigin(0, 0.5), fett(sz, x2 + 72, y + 34, wunschName(s.name), 28).setOrigin(0, 0.5));
  if (s.zuletzt) sz.rein(text(sz, x2 + b2, y + 34, s.zuletzt === 'ja' ? 'zuletzt erfüllt' : 'zuletzt verfehlt', 24, s.zuletzt === 'ja' ? T.gut : T.schlecht).setOrigin(1, 0.5));
  sz.rein(passend(text(sz, x2, y + 60, wunschText(st, s.name), 24, T.text2).setOrigin(0, 0.5), b2));
  sz.rein(text(sz, x2, y + 100, 'Laune', 24, T.text2).setOrigin(0, 0.5), fett(sz, x2 + 72, y + 100, launeStufe(s.laune), 28, schrift).setOrigin(0, 0.5), zahl(sz, x2 + b2, y + 100, String(Math.round(s.laune)), 28).setOrigin(1, 0.5));
  sz.rein(balken(sz, x2, y + 124, b2, 10, s.laune / 100, flaeche));
  sz.rein(passend(text(sz, x2, y + 150, launeFolge(s), 24, s.gekuerzt ? T.schlecht : T.text2).setOrigin(0, 0.5), b2));
  // Geld
  [['je Spieltag', euro(festBetrag(s)), 28], ['je Sieg', euro(siegPraemie(s)), 28], ['Saison, geschätzt', euro(saisonWert(st, { betrag: festBetrag(s), praemie: siegPraemie(s) })), 36]].forEach(([n, w, g], k) =>
    sz.rein(text(sz, x3, y + 46 + k * 46, n, 24, T.text2).setOrigin(0, 0.5), zahl(sz, R - 24, y + 46 + k * 46, w, g, s.gekuerzt ? T.schlecht : T.text).setOrigin(1, 0.5)));
}
function sponsorAngebote(sz, slot, y, h) {
  const st = sz.stand, v = st.verein, rest = Math.max(1, VEREIN.sponsorAutoNach - v.sponsorLeer[slot]), b = 330;
  sz.rein(text(sz, X + 24, y + 34, platzName(slot).replace(/ \(.*/, ''), 24, T.text2).setOrigin(0, 0.5), fett(sz, X + 24, y + 64, 'Platz ist frei', 28, T.gelb).setOrigin(0, 0.5));
  if (slot === 'name') sz.rein(text(sz, X + 24, y + 88, `Ein neuer Name\nkostet ${VEREIN.stadionnameFans} Fanpunkte.\nHier wählst nur du.`, 24, T.leise));
  else sz.rein(text(sz, X + 24, y + 88, `Der Assistent wählt\nin ${rest} ${rest === 1 ? 'Spieltag' : 'Spieltagen'} ${v.sponsorAngebote[slot].some(a => a.art === 'ausgewogen') ? 'das\nausgewogene' : 'ein'} Angebot.`, 24, T.leise));
  v.sponsorAngebote[slot].forEach((a, j) => {
    const x = X + 220 + j * (b + 8), yy = y + 10, dunkel = zwielichtig(a.name);
    sz.rein(zeile(sz, x, yy, b, h - 20, { aktion: () => oeffneSponsorfenster(sz, slot, a.nr) })).angebot = a.nr;
    sz.rein(firmenlogo(sz, x + 38, yy + 36, a.name, 48));
    sz.rein(passend(fett(sz, x + 74, yy + 24, a.name, 28).setOrigin(0, 0.5), b - 88));
    sz.rein(text(sz, x + 74, yy + 48, `${ART[a.art]}, ${a.laufzeit} ${a.laufzeit === 1 ? 'Saison' : 'Saisons'}`, 24, T.text2).setOrigin(0, 0.5));
    const marke = a.poker === 'ja' ? 'ausgehandelt' : a.treu ? 'Treuebonus' : '';
    if (marke) sz.rein(fett(sz, x + b - 14, yy + 82, marke, 24, T.gut).setOrigin(1, 0.5));
    sz.rein(passend(text(sz, x + 14, yy + 82, dunkel ? 'Zwielichtig' : `Wunsch: ${wunschName(a.name)}`, 24, dunkel ? T.schlecht : T.text).setOrigin(0, 0.5), b - 28));
    sz.rein(passend(text(sz, x + 14, yy + 102, dunkel ? `Fans −${VEREIN.zwielicht.fans[slot === 'haupt' ? 'haupt' : 'bande']} sofort, danach langsam weniger` : wunschText(st, a.name), 24, T.text2).setOrigin(0, 0.5), b - 28));
    sz.rein(passend(text(sz, x + 14, yy + 126, `${euro(a.betrag)} je Spieltag, ${euro(a.praemie)} je Sieg`, 24, T.text).setOrigin(0, 0.5), b - 28));
    sz.rein(text(sz, x + 14, yy + 150, 'Saison, geschätzt', 24, T.text2).setOrigin(0, 0.5), zahl(sz, x + b - 14, yy + 150, euro(saisonWert(st, a)), 28, T.akzent).setOrigin(1, 0.5));
  });
}

// ---------- Stadion ----------
const tage = n => `${n} ${n === 1 ? 'Spieltag' : 'Spieltage'}`;
// Links das Stadion als Grafik (Blick von oben, wächst mit jedem Ausbau, Baustelle mit gelbem Umriss), darunter die Auslastung,
// rechts die Ausbauten: das Nützlichste zuerst, Fertiges zuletzt.
function stadion(sz) {
  const s = sz.stand, v = s.verein, kap = kapazitaet(s), au = auslastung(s), lb = 720, hb = 396, x = X + lb + 16, b = R - x;
  sz.rein(tafel(sz, X, Y, lb, H), tafel(sz, x, Y, b, H));
  zeichneStadion(sz, X + 8, Y + 8, lb - 16, hb, s);
  const ya = Y + hb + 44, info = sz.stadionInfo && naechsteStufe(s, sz.stadionInfo) ? ausbauNutzen(s, sz.stadionInfo) : null;
  if (info) sz.rein(text(sz, X + 24, ya - 10, info.lang, 24, T.text2, { wordWrap: { width: lb - 48 } })); // angetippter Ausbau
  else {
    sz.rein(fett(sz, X + 24, ya, `${stadionName(s) ? stadionName(s) + ', ' : ''}${tausend(kap.steh + kap.sitz)} Plätze`, 28).setOrigin(0, 0.5));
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
  const rang = a => (baustelle(s, a.id) ? 1e9 : naechsteStufe(s, a.id) ? (a.id === 'umzug' ? 1e8 : ausbauNutzen(s, a.id).euro ?? 1) : gesperrt(s, a.id) ? 0 : -1);
  const liste = [...STADION].sort((a, c) => rang(c) - rang(a));
  const bs = v.baustellen, bald = Math.min(...bs.map(z => z.rest)), umzug = bs.some(z => z.id === 'umzug');
  const titel = bs.length > 1 ? `${bs.length} Baustellen` : bs.length ? 'Baustelle' : 'Ausbauen', stand = !bs.length ? 'Antippen zeigt Details' : umzug ? `Umzug, noch ${tage(bald)}` : `${bs.length > 1 ? 'nächste fertig' : 'Fertig'} in ${bald} ${bald === 1 ? 'Spieltag' : 'Spieltagen'}`;
  sz.rein(passend(fett(sz, x + 24, Y + 30, titel, 36, bs.length ? T.gelb : T.text).setOrigin(0, 0.5), b - 270), text(sz, x + 24, Y + 56, stand, 24, T.text2).setOrigin(0, 0.5));
  sz.blaettern('stadion', liste, 8, x + b - 12, Y + 36).forEach((a, i) => {
    const yy = Y + 80 + i * 64, n = naechsteStufe(s, a.id), nutzen = n ? ausbauNutzen(s, a.id) : null, imBau = baustelle(s, a.id), sperre = n && !imBau ? bauSperre(s, a.id) : '', breit = b - 24 - (n && !imBau ? 160 : 0);
    sz.rein(zeile(sz, x + 12, yy, b - 24, 60, { gewaehlt: sz.stadionInfo === a.id && !!n, aktion: n ? () => { sz.stadionInfo = sz.stadionInfo === a.id ? '' : a.id; sz.neu(); } : null }));
    const zu = n ? '' : gesperrt(s, a.id), [vorn, hinten] = (sperre ? sperre : nutzen ? nutzen.kurz : zu && !v.stadion[a.id] ? a.text : ausbauText(s, a.id)).split(' · ');
    sz.rein(passend(fett(sz, x + 24, yy + 14, ausbauName(s, a.id) + (n?.plus && a.id !== 'umzug' ? `: +${tausend(n.plus)}` : ''), 28).setOrigin(0, 0.5), breit - 24));
    sz.rein(passend(text(sz, x + 24, yy + 32, hinten ? hinten.replace('≈ ', 'ca. ') : vorn, 24, sperre ? T.gelb : nutzen?.euro >= 10 ? T.gut : T.text2).setOrigin(0, 0.5), breit - 24));
    if (hinten) sz.rein(passend(text(sz, x + 24, yy + 49, vorn, 24, T.leise).setOrigin(0, 0.5), breit - 24));
    if (imBau) sz.rein(fett(sz, x + b - 28, yy + 14, `noch ${tage(imBau.rest)}`, 24, T.gelb).setOrigin(1, 0.5));
    else if (n) sz.rein(knopf(sz, x + b - 20 - 72, yy + 30, 144, 48, `${euro(n.kosten)}\n${n.bau} Spieltage`, aktion(sz, () => bauen(s, a.id)), { farbe: K.flaeche, groesse: 24 }).setAktiv(!sperre && s.kasse >= n.kosten));
    else if (zu) sz.rein(text(sz, x + b - 28, yy + 16, zu, 24, T.text2).setOrigin(1, 0.5));
    else sz.rein(fett(sz, x + b - 28, yy + 16, 'fertig', 24, T.gut).setOrigin(1, 0.5));
  });
}

// Das Stadion als Bild: jeder Ausbau ist zu sehen, was gerade gebaut wird, steht blass mit gelbem Umriss und Fortschrittsbalken da.
// Zuschauer sitzen und stehen so dicht wie zuletzt im Schnitt. Namen erscheinen erst, wenn die Maus auf einem Gebäude liegt (Handy: antippen).
// Vor dem Umzug ist es der gezeichnete Dorfplatz, danach das gezeichnete Stadion, nach dem zweiten die gezeichnete Arena. Fehlt ein Bild, springt ui/arena.js ein.
// GEBAEUDE: je Ort die Fläche im Grundbild (1440 × 810) als x, y, Breite, Höhe. In der Arena sind die Top-Gebäude höher.
const GEBAEUDE = [
  { heim: [264, 92, 250, 178], internat: [890, 82, 124, 180], shop: [1020, 106, 172, 162] },
  { heim: [416, 272, 188, 120], internat: [832, 266, 74, 124], shop: [910, 270, 120, 122], parkplatz: [390, 698, 1050, 112] },
  { heim: [196, 280, 180, 118], internat: [1068, 268, 84, 110], shop: [1130, 294, 110, 114], parkplatz: [150, 670, 1240, 140] }
];
const ARENA_HOCH = { heim: [208, 226, 168, 176], internat: [1068, 226, 104, 150], shop: [1130, 262, 118, 148], parkplatz: [1282, 378, 158, 160] };
const gebaeudeFlaeche = (st, id) => (st.umzug > 1 && st[id] > (id === 'parkplatz' ? 1 : 2) ? ARENA_HOCH : GEBAEUDE[st.umzug])[id];
function gebaeudeName(s, st, id) {
  const a = ausbauDef(id), stufe = st[id];
  if (baustelle(s, id)) return `${ausbauName(s, id)}, noch ${tage(baustelle(s, id).rest)}`;
  return stufe ? a['name' + stufe] ?? a.name : `${a.name}, noch nicht gebaut`;
}
function zeichneComic(sz, x, y, b, h, st, o, male) {
  const s = sz.stand, m = b / BILD_B, bs = s.verein.baustellen;
  comicTextur(sz, 'stadionbild', b, h, o, { radius: 14, male });
  sz.rein(sz.add.image(x, y, 'stadionbild').setOrigin(0).setDisplaySize(b, h));
  const felder = Object.keys(GEBAEUDE[st.umzug]).filter(id => id !== 'parkplatz' || st.parkplatz || baustelle(s, id)).map(id => [id, gebaeudeFlaeche(o.nachher ?? st, id)]);
  const balkenY = {}, belegt = []; // Balken je Baustelle; liegen zwei übereinander, rückt der zweite nach unten
  for (const bau of bs) {
    const ort = balkenOrt(bau.id, st, stadionNachher(s, bau.id));
    if (!ort) continue;
    const bx = Math.max(x + 50, Math.min(x + b - 50, x + ort[0] * m));
    let by = Math.max(y + 41, y + ort[1] * m); // darüber bleibt Platz für das Schild
    while (belegt.some(([px, py]) => Math.abs(px - bx) < 94 && Math.abs(py - by) < 20)) by += 20;
    belegt.push([bx, by]); balkenY[bau.id] = by - y;
    fortschritt(sz, bx, by, ausbauDef(bau.id).bau, bau.rest);
    if (!felder.some(([id]) => id === bau.id)) felder.push([bau.id, [(bx - x) / m - 50 / m, (by - y) / m - 10 / m, 100 / m, 20 / m]]);
  }
  // Schild mit dem Namen, ein einziges für alle Gebäude
  const t = fett(sz, 0, 0, '', 24).setOrigin(0.5), r = sz.add.rectangle(0, 0, 10, 26, F.grund, 0.86).setRounded(6), schild = sz.add.container(0, 0, [r, t]).setVisible(false);
  let offen = '', uhr = null;
  const zu = () => { offen = ''; if (schild.active) schild.setVisible(false); };
  const zeige = (id, [fx, fy, fb]) => {
    offen = id; t.setText(gebaeudeName(s, st, id)); r.setSize(t.width + 16, 26).setOrigin(0.5);
    const halb = t.width / 2 + 14, unten = id in balkenY ? balkenY[id] - 24 : fy * m - 16;
    schild.setPosition(Math.max(x + halb, Math.min(x + b - halb, x + (fx + fb / 2) * m)), Math.max(y + 18, y + unten)).setVisible(true);
  };
  for (const [id, f] of felder) {
    const feld = sz.add.rectangle(x + f[0] * m, y + f[1] * m, f[2] * m, f[3] * m, 0xffffff, 0.001).setOrigin(0).setInteractive();
    // Maus: Schild weg, sobald sie das Gebäude verlässt. Finger: Schild bleibt nach dem Antippen kurz stehen
    const tippen = p => { zeige(id, f); uhr?.remove(); uhr = p.wasTouch ? sz.time.delayedCall(1800, zu) : null; };
    feld.on('pointerover', tippen).on('pointerdown', tippen).on('pointerout', p => { if (!p.wasTouch && offen === id) zu(); });
    feld.name = 'gebaeude-' + id; sz.rein(feld);
  }
  schild.name = 'gebaeudeschild'; sz.rein(schild);
}
// Fortschrittsbalken einer Baustelle: ein Feld je Spieltag Bauzeit, fertige Spieltage sind gelb
function fortschritt(sz, x, y, tage, rest) {
  const b = 88, je = (b - 8) / tage, g = sz.add.graphics();
  g.fillStyle(F.grund, 0.9).fillRoundedRect(x - b / 2, y - 8, b, 16, 6).lineStyle(1.5, F.gelb, 1).strokeRoundedRect(x - b / 2, y - 8, b, 16, 6);
  for (let i = 0; i < tage; i++) g.fillStyle(i < tage - rest ? F.gelb : 0xffffff, i < tage - rest ? 1 : 0.2).fillRect(x - b / 2 + 4 + i * je + 1, y - 4, je - 2, 8);
  sz.rein(g);
}
export function zeichneStadion(sz, x, y, b, h, stand) {
  const v = stand.verein, st = stadionBild(stand), vd = vereinsDaten(stand.eigen), au = auslastung(stand);
  const voll = au ? { steh: au.steh / 100, sitz: au.sitz / 100 } : { steh: 0.35, sitz: 0.35 };
  const o = { ausbau: st, nachher: stadionNachher(stand), farbe1: vd.farbe1, farbe2: vd.farbe2, voll, firmen: bandenFirmen(stand) }, male = comicOrt(sz, st);
  if (male) return zeichneComic(sz, x, y, b, h, st, o, male);
  const pr = arenaTextur(sz, 'stadionbild', b, h, { kamera: 'luft', ausbau: st, bau: v.baustellen.map(z => z.id), farbe1: vd.farbe1, farbe2: vd.farbe2, voll, umrisse: true }, { radius: 14 });
  sz.rein(sz.add.image(x, y, 'stadionbild').setOrigin(0).setDisplaySize(b, h));
  for (const [id, name, ort] of [['heim', 'Vereinsheim', [-64, 60, 0]], ['internat', 'Internat', [0, 71, 9]], ['shop', 'Fanshop', [63, 60, 0]]]) {
    const [px, py] = pr(...ort), da = st[id], t = (da ? fett : text)(sz, 0, 0, name, 24, da ? T.text : baustelle(stand, id) ? T.gelb : T.text2).setOrigin(0.5);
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

