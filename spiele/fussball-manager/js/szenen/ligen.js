// Oberfläche für den Bereich „Liga“: eigene Liga, die anderen beiden Ligen und der Verbandspokal (Rekorde, Erfolge in ruhmeshalle.js).
// Alle Funktionen bekommen die Büro-Szene (sz) und zeichnen in deren Inhaltsbereich.
import { text, fett, tafel, wappen, passend, INHALT, T, F } from '../ui.js';
import { LIGEN, AUFSTEIGER } from '../daten/inhalte.js';
import { POKAL } from '../daten.js';
import { vereinsDaten, tabelleSortiert, stufeVon, ligaIds } from '../kern/liga.js';
import { imPokal, rundenName } from '../kern/pokal.js';
import { zeichneRekorde, zeichneErfolge } from './ruhmeshalle.js';

const { x: X, y: Y, b: B, h: H } = INHALT, HB = 608, X2 = X + HB + 16;
export const TABELLEN_ANSICHTEN = [['liga', 'Meine Liga'], ['andere', 'Andere Ligen'], ['pokal', 'Pokal'], ['rekorde', 'Rekorde'], ['erfolge', 'Erfolge']];
// Kurzer Name: der Ort, z. B. „Kieselbach“
export const ort = id => vereinsDaten(id).name.split(' ').at(-1);

export function zeichneTabelle(sz) {
  ({ andere, pokal, rekorde: zeichneRekorde, erfolge: zeichneErfolge }[sz.tabellenAnsicht] ?? liga)(sz);
}

// Markierung links am Rand: grün = Aufstiegsplatz, rot = Abstiegsplatz.
function zone(stufe, i, n) {
  if (i < AUFSTEIGER && stufe < LIGEN.length - 1) return F.gut;
  if (i >= n - AUFSTEIGER && stufe > 0) return F.schlecht;
  return null;
}
// Tabelle einer Liga. spalten = [[Überschrift, rechter Rand, Inhalt(z)], …]
export function zeichneLigatabelle(sz, stand, st, x, y, b, spalten, { zh = 50, namen = 330 } = {}) {
  const o = [text(sz, x + 24, y, 'Verein', 24, T.leise).setOrigin(0, 0.5), ...spalten.map(([n, r]) => text(sz, x + r, y, n, 24, T.leise).setOrigin(1, 0.5))];
  tabelleSortiert(stand, st).forEach((z, i, tab) => {
    const m = y + 44 + i * zh, ich = z.id === stand.eigen, f = ich ? T.gelb : T.text, zf = zone(st, i, tab.length), vd = vereinsDaten(z.id);
    if (ich) o.push(sz.add.rectangle(x + 12, m, b - 24, zh - 4, F.flaecheHoch).setOrigin(0, 0.5).setRounded(12));
    if (zf !== null) o.push(sz.add.rectangle(x + 4, m, 6, zh - 12, zf).setOrigin(0, 0.5).setRounded(3));
    o.push(text(sz, x + 56, m, `${i + 1}.`, 28, f).setOrigin(1, 0.5), wappen(sz, x + 86, m, vd, 34), passend((ich ? fett : text)(sz, x + 114, m, vd.name, 28, f).setOrigin(0, 0.5), namen));
    spalten.forEach(([, r, inhalt], k) => o.push((k === spalten.length - 1 ? fett : text)(sz, x + r, m, String(inhalt(z)), 28, ich ? f : k === spalten.length - 1 ? T.text : T.text2).setOrigin(1, 0.5)));
  });
  return o;
}
const legende = (sz, x, y, st) => {
  let nx = x;
  for (const [an, farbe, name] of [[st < LIGEN.length - 1, F.gut, 'Aufstieg'], [st > 0, F.schlecht, 'Abstieg']]) if (an) {
    const t = text(sz, nx + 16, y, name, 24, T.leise).setOrigin(0, 0.5);
    sz.rein(sz.add.rectangle(nx, y, 6, 22, farbe).setOrigin(0, 0.5).setRounded(3), t); nx += t.width + 44;
  }
};
// Eine Partie in einer Karte: Heim links, Ergebnis Mitte, Gast rechts
function partie(sz, x, y, b, heim, gast, mitte, farbe) {
  const m = x + b / 2, w = b / 2 - 52;
  sz.rein(passend(text(sz, m - 50, y, ort(heim), 24, farbe).setOrigin(1, 0.5), w), fett(sz, m, y, mitte, 24, farbe).setOrigin(0.5), passend(text(sz, m + 50, y, ort(gast), 24, farbe).setOrigin(0, 0.5), w));
}

// ---------- Eigene Liga ----------
function liga(sz) {
  const s = sz.stand, st = stufeVon(s), x = X + 776, b = B - 776;
  sz.rein(tafel(sz, X, Y, 760, H), tafel(sz, x, Y, b, 248), tafel(sz, x, Y + 264, b, 248));
  sz.rein(zeichneLigatabelle(sz, s, st, X, Y + 32, 760, [['Sp', 480, z => z.sp], ['S', 526, z => z.s], ['U', 572, z => z.u], ['N', 618, z => z.n], ['Tore', 690, z => `${z.tf}:${z.tg}`], ['Pkt', 740, z => z.pkt]], { zh: 52, namen: 320 }));
  legende(sz, X + 24, Y + H - 28, st);
  // Rechts: nächster und letzter Spieltag der eigenen Liga
  const ids = ligaIds(s), naechster = s.plan[s.spieltag], letzter = (s.ergebnisse.at(-1) ?? []).filter(e => ids.includes(e.heim)), f = (h, g) => (h === s.eigen || g === s.eigen ? T.gelb : T.text);
  sz.rein(fett(sz, x + 24, Y + 36, naechster ? `${s.spieltag + 1}. Spieltag` : 'Saison beendet', 28).setOrigin(0, 0.5));
  (naechster ?? []).forEach(([hm, g], i) => partie(sz, x + 16, Y + 86 + i * 42, b - 32, hm, g, 'gegen', f(hm, g)));
  sz.rein(fett(sz, x + 24, Y + 300, letzter.length ? `${s.ergebnisse.length}. Spieltag` : 'Ergebnisse', 28).setOrigin(0, 0.5));
  letzter.forEach((e, i) => partie(sz, x + 16, Y + 350 + i * 42, b - 32, e.heim, e.gast, `${e.th}:${e.tg}`, f(e.heim, e.gast)));
  if (!letzter.length) sz.rein(text(sz, x + b / 2, Y + 400, 'Noch kein Spiel gespielt.', 24, T.text2).setOrigin(0.5));
}

// ---------- Die anderen beiden Ligen ----------
function andere(sz) {
  const s = sz.stand, eigene = stufeVon(s);
  LIGEN.map((_, st) => st).filter(st => st !== eigene).forEach((st, k) => {
    const x = k ? X2 : X;
    sz.rein(tafel(sz, x, Y, HB, H), passend(fett(sz, x + 24, Y + 34, LIGEN[st].name, 28).setOrigin(0, 0.5), HB - 48));
    sz.rein(zeichneLigatabelle(sz, s, st, x, Y + 74, HB, [['Tore', 514, z => `${z.tf}:${z.tg}`], ['Pkt', 584, z => z.pkt]], { zh: 47, namen: 310 }));
    legende(sz, x + 24, Y + H - 22, st);
  });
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

function pokal(sz) {
  const s = sz.stand, p = s.pokal, b = HB - 48, dabei = imPokal(s) || p?.sieger === s.eigen;
  sz.rein(tafel(sz, X, Y, HB, H), tafel(sz, X2, Y, HB, H));
  sz.rein(fett(sz, X + 24, Y + 36, 'Verbandspokal', 28).setOrigin(0, 0.5), text(sz, X + 24, Y + 62, pokalStatus(s), 24, dabei ? T.gut : T.text2, { wordWrap: { width: b } }));
  sz.rein(fett(sz, X + 24, Y + 178, 'Unser Weg', 28).setOrigin(0, 0.5));
  const meine = (p?.spiele ?? []).map((runde, i) => [i, runde.find(x => x.heim === s.eigen || x.gast === s.eigen)]).filter(([, x]) => x);
  if (!meine.length) sz.rein(text(sz, X + 24, Y + 220, 'Noch kein Pokalspiel.', 24, T.text2).setOrigin(0, 0.5));
  meine.forEach(([i, x], k) => {
    const ich = x.heim === s.eigen ? 0 : 1, sieg = x.elf ? x.elf[ich] > x.elf[1 - ich] : (ich ? x.tg > x.th : x.th > x.tg), y = Y + 224 + k * 40;
    sz.rein(text(sz, X + 24, y, rundenName(i), 24, T.text2).setOrigin(0, 0.5), passend(text(sz, X + 210, y, `gegen ${ort(ich ? x.heim : x.gast)}`, 24).setOrigin(0, 0.5), 220));
    sz.rein(fett(sz, X + HB - 24, y, `${ich ? x.tg : x.th}:${ich ? x.th : x.tg}` + (x.elf ? ` (${x.elf[ich]}:${x.elf[1 - ich]} i. E.)` : ''), 24, sieg ? T.gut : T.schlecht).setOrigin(1, 0.5));
  });
  sz.rein(text(sz, X + 24, Y + H - 86, `Siegprämien: ${POKAL.praemie.map(x => x / 1000).join(', ')} Tausend €.\nDer Verein aus der tieferen Liga hat Heimrecht.`, 24, T.leise, { lineSpacing: 6 }));
  // Rechts: letzte gespielte Runde
  const letzte = p?.spiele.length ? p.spiele.at(-1) : null;
  sz.rein(fett(sz, X2 + 24, Y + 36, letzte ? rundenName(p.spiele.length - 1) : 'Ergebnisse', 28).setOrigin(0, 0.5));
  if (!letzte) sz.rein(text(sz, X2 + HB / 2, Y + 250, 'Noch keine Runde gespielt.', 24, T.text2).setOrigin(0.5));
  (letzte ?? []).forEach((x, i) => partie(sz, X2 + 16, Y + 92 + i * 50, HB - 32, x.heim, x.gast, `${x.th}:${x.tg}` + (x.elf ? '*' : ''), x.heim === s.eigen || x.gast === s.eigen ? T.gelb : T.text));
  if (letzte?.some(x => x.elf)) sz.rein(text(sz, X2 + 24, Y + H - 28, '* nach Elfmeterschießen', 24, T.leise).setOrigin(0, 0.5));
}
