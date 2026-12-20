// Oberfläche für den Reiter „Tabelle“: eigene Liga, die anderen beiden Ligen und der Verbandspokal.
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { text, knopf, tafel, wappen } from '../ui.js';
import { LIGEN, AUFSTEIGER } from '../daten/inhalte.js';
import { POKAL } from '../daten.js';
import { vereinsDaten, tabelleSortiert, stufeVon, ligaIds } from '../kern/liga.js';
import { imPokal, rundenName } from '../kern/pokal.js';
import { zeichneRekorde, zeichneErfolge } from './ruhmeshalle.js';

const OBEN = 92, UNTEN = 632, GRAU = 0x24352b, GRUEN = 0x2f9e5b;
export const TABELLEN_ANSICHTEN = [['liga', 'Meine Liga'], ['andere', 'Andere Ligen'], ['pokal', 'Pokal'], ['rekorde', 'Rekorde'], ['erfolge', 'Erfolge']];
const kurz = id => vereinsDaten(id).kurz;

export function zeichneTabelle(sz) {
  const y0 = OBEN + 8;
  TABELLEN_ANSICHTEN.forEach(([id, name], i) => sz.rein(knopf(sz, 124 + i * 208, y0 + 34, 200, 56, name, () => { sz.tabellenAnsicht = id; sz.neu(); }, { farbe: sz.tabellenAnsicht === id ? GRUEN : GRAU, groesse: 22 })));
  const f = { liga, andere, pokal, rekorde: zeichneRekorde, erfolge: zeichneErfolge }[sz.tabellenAnsicht] ?? liga;
  f(sz, y0 + 72);
}

// Markierung links am Rand: grün = Aufstiegsplatz, rot = Abstiegsplatz.
function zone(stufe, i, n) {
  if (i < AUFSTEIGER && stufe < LIGEN.length - 1) return 0x2f9e5b;
  if (i >= n - AUFSTEIGER && stufe > 0) return 0xe0483d;
  return null;
}

// ---------- Eigene Liga ----------
function liga(sz, y) {
  const s = sz.stand, st = stufeVon(s), h = UNTEN - y;
  sz.rein(tafel(sz, 16, y, 760, h), tafel(sz, 792, y, 472, h));
  sz.rein(text(sz, 32, y + 10, LIGEN[st].name, 26, '#ffffff', { fontStyle: 'bold' }));
  const kopf = [['Pl', 32], ['Verein', 120], ['Sp', 450], ['S', 505], ['U', 550], ['N', 595], ['Tore', 640], ['Pkt', 760]];
  kopf.forEach(([n, x], i) => sz.rein(text(sz, x, y + 46, n, 22, '#9fb8a6').setOrigin(i === kopf.length - 1 ? 1 : 0, 0)));
  const tab = tabelleSortiert(s);
  tab.forEach((z, i) => {
    const yy = y + 74 + i * 44, f = z.id === s.eigen ? '#f2c230' : '#ffffff', vd = vereinsDaten(z.id), zf = zone(st, i, tab.length);
    if (z.id === s.eigen) sz.rein(sz.add.rectangle(24, yy, 744, 42, 0xf2c230, 0.12).setOrigin(0));
    if (zf !== null) sz.rein(sz.add.rectangle(18, yy + 2, 6, 38, zf).setOrigin(0));
    sz.rein(text(sz, 32, yy + 21, `${i + 1}.`, 24, f).setOrigin(0, 0.5), wappen(sz, 92, yy + 21, vd, 32));
    sz.rein(text(sz, 120, yy + 21, vd.name, 24, f).setOrigin(0, 0.5));
    [[z.sp, 450], [z.s, 505], [z.u, 550], [z.n, 595], [`${z.tf}:${z.tg}`, 640]].forEach(([w, x]) => sz.rein(text(sz, x, yy + 21, String(w), 24, f).setOrigin(0, 0.5)));
    sz.rein(text(sz, 760, yy + 21, String(z.pkt), 24, f, { fontStyle: 'bold' }).setOrigin(1, 0.5));
  });
  const legende = [st < LIGEN.length - 1 ? 'Grün: Aufstieg' : '', st > 0 ? 'Rot: Abstieg' : ''].filter(Boolean).join(' · ');
  sz.rein(text(sz, 32, UNTEN - 12, legende, 20, '#9fb8a6').setOrigin(0, 1));
  // Rechts: nächster und letzter Spieltag der eigenen Liga
  const ids = ligaIds(s), naechster = s.plan[s.spieltag], letzter = (s.ergebnisse[s.ergebnisse.length - 1] ?? []).filter(e => ids.includes(e.heim));
  sz.rein(text(sz, 812, y + 10, naechster ? `${s.spieltag + 1}. Spieltag` : 'Saison beendet', 24, '#ffffff', { fontStyle: 'bold' }));
  (naechster ?? []).forEach(([hm, g], i) => sz.rein(text(sz, 812, y + 46 + i * 34, `${kurz(hm)} – ${kurz(g)}`, 24, hm === s.eigen || g === s.eigen ? '#f2c230' : '#e1f0e1')));
  if (letzter.length) {
    sz.rein(text(sz, 812, y + 196, `${s.ergebnisse.length}. Spieltag (Ergebnisse)`, 24, '#ffffff', { fontStyle: 'bold' }));
    letzter.forEach((e, i) => sz.rein(text(sz, 812, y + 232 + i * 34, `${kurz(e.heim)} ${e.th}:${e.tg} ${kurz(e.gast)}`, 24, e.heim === s.eigen || e.gast === s.eigen ? '#f2c230' : '#e1f0e1')));
  }
  sz.rein(text(sz, 812, UNTEN - 12, 'Kürzel: erste Buchstaben des Ortes', 20, '#9fb8a6').setOrigin(0, 1));
}

// ---------- Die anderen beiden Ligen ----------
function andere(sz, y) {
  const s = sz.stand, eigene = stufeVon(s), h = UNTEN - y;
  LIGEN.map((_, st) => st).filter(st => st !== eigene).forEach((st, k) => {
    const x = 16 + k * 632;
    sz.rein(tafel(sz, x, y, 616, h));
    sz.rein(text(sz, x + 16, y + 10, LIGEN[st].name, 24, '#ffffff', { fontStyle: 'bold' }));
    sz.rein(text(sz, x + 16, y + 46, 'Pl  Verein', 20, '#9fb8a6'), text(sz, x + 470, y + 46, 'Tore', 20, '#9fb8a6'), text(sz, x + 596, y + 46, 'Pkt', 20, '#9fb8a6').setOrigin(1, 0));
    const tab = tabelleSortiert(s, st);
    tab.forEach((z, i) => {
      const yy = y + 72 + i * 42, vd = vereinsDaten(z.id), zf = zone(st, i, tab.length);
      if (zf !== null) sz.rein(sz.add.rectangle(x + 2, yy + 2, 6, 36, zf).setOrigin(0));
      sz.rein(text(sz, x + 16, yy + 20, `${i + 1}.`, 22, '#ffffff').setOrigin(0, 0.5), wappen(sz, x + 70, yy + 20, vd, 30));
      sz.rein(text(sz, x + 94, yy + 20, vd.name, 22, '#ffffff').setOrigin(0, 0.5));
      sz.rein(text(sz, x + 470, yy + 20, `${z.tf}:${z.tg}`, 22, '#e1f0e1').setOrigin(0, 0.5), text(sz, x + 596, yy + 20, String(z.pkt), 22, '#ffffff', { fontStyle: 'bold' }).setOrigin(1, 0.5));
    });
  });
  sz.rein(text(sz, 640, UNTEN - 12, 'Am Saisonende tauschen die zwei Besten jeder Liga mit den zwei Letzten der Liga darüber.', 20, '#9fb8a6').setOrigin(0.5, 1));
}

// ---------- Verbandspokal ----------
export function pokalStatus(stand) {
  const p = stand.pokal;
  if (!p) return '';
  if (p.sieger) return p.sieger === stand.eigen ? 'Wir sind Pokalsieger!' : `Pokalsieger: ${vereinsDaten(p.sieger).name}`;
  const naechste = `${rundenName(p.runde)} nach dem ${POKAL.nachSpieltag[p.runde]}. Spieltag`;
  if (imPokal(stand)) return `Wir sind dabei. Nächste Runde: ${naechste}.`;
  if (p.runde === 0 && stufeVon(stand) === LIGEN.length - 1) return `Landesligisten steigen im Achtelfinale ein. Erste Runde: nach dem ${POKAL.nachSpieltag[0]}. Spieltag.`;
  if (p.runde === 1 && stufeVon(stand) === LIGEN.length - 1) return `Wir steigen jetzt ein: ${naechste}.`;
  return `Für uns ist der Pokal vorbei. Nächste Runde: ${naechste}.`;
}

function pokal(sz, y) {
  const s = sz.stand, p = s.pokal, h = UNTEN - y;
  sz.rein(tafel(sz, 16, y, 616, h), tafel(sz, 648, y, 616, h));
  sz.rein(text(sz, 36, y + 10, 'Verbandspokal', 26, '#ffffff', { fontStyle: 'bold' }));
  sz.rein(text(sz, 36, y + 48, pokalStatus(s), 22, imPokal(s) || p?.sieger === s.eigen ? '#7fd37f' : '#f2c230', { wordWrap: { width: 576 } }));
  sz.rein(text(sz, 36, y + 124, 'Unser Weg', 24, '#ffffff', { fontStyle: 'bold' }));
  const meine = (p?.spiele ?? []).map((runde, i) => [i, runde.find(x => x.heim === s.eigen || x.gast === s.eigen)]).filter(([, x]) => x);
  if (!meine.length) sz.rein(text(sz, 36, y + 160, 'Noch kein Pokalspiel.', 22, '#9fb8a6'));
  meine.forEach(([i, x], k) => {
    const ich = x.heim === s.eigen ? 0 : 1, sieg = x.elf ? x.elf[ich] > x.elf[1 - ich] : (ich ? x.tg > x.th : x.th > x.tg);
    sz.rein(text(sz, 36, y + 160 + k * 36, rundenName(i), 22, '#cfe3d4'), text(sz, 230, y + 160 + k * 36, ergebnis(x), 22, sieg ? '#7fd37f' : '#ff8a80'));
  });
  sz.rein(text(sz, 36, UNTEN - 12, `Prämie je gewonnener Runde: ${POKAL.praemie.map(x => x / 1000).join(' / ')} Tausend €. Der Klassentiefere hat Heimrecht.`, 20, '#9fb8a6', { wordWrap: { width: 576 } }).setOrigin(0, 1));
  // Rechts: letzte gespielte Runde
  const letzte = p?.spiele.length ? p.spiele[p.spiele.length - 1] : null;
  sz.rein(text(sz, 668, y + 10, letzte ? rundenName(p.spiele.length - 1) : 'Noch keine Runde gespielt', 26, '#ffffff', { fontStyle: 'bold' }));
  (letzte ?? []).forEach((x, i) => sz.rein(text(sz, 668, y + 52 + i * 40, ergebnis(x), 22, x.heim === s.eigen || x.gast === s.eigen ? '#f2c230' : '#e1f0e1')));
}
const ergebnis = x => `${kurz(x.heim)} ${x.th}:${x.tg} ${kurz(x.gast)}` + (x.elf ? ` (i. E. ${x.elf[0]}:${x.elf[1]})` : '');
