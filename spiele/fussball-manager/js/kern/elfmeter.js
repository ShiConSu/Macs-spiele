// Elfmeterschießen zum Selberspielen, ohne Bildschirm: Wir wählen Schützen und Ecke, beim Gegner die Sprungrichtung unseres Torwarts.
// Der gegnerische Torwart verrät sich mit Körper oder Augen. Nur eins von beiden ist ehrlich, das merkt man sich von Schuss zu Schuss.
import { ELFER, TYPEN, NOTIZEN, ELFERTEXTE, ECKEN } from '../daten/elfmeter.js';
import { zufall } from './zufall.js';

const klemme = (x, a, b) => Math.max(a, Math.min(b, x));
export const SPALTEN = [-1, 0, 1];
const art = z => (z.s ? (z.hoch ? 'hoch' : 'flach') : z.hoch ? 'mitteHoch' : 'mitteFlach');

// wir und sie: { torwart: { name, wert }, schuetzen: [{ id, name, wert, typ, art (Name des Charakters), muede }] }, ich: 0 daheim, 1 auswärts, hilfe: Torwarttrainer
export function neuesElfer(seed, ich, wir, sie, hilfe = 0) {
  const r = zufall(seed), alle = [...wir.schuetzen, ...sie.schuetzen], schnitt = alle.reduce((a, s) => a + s.wert, 0) / alle.length, tw = (wir.torwart.wert - sie.torwart.wert) / 2;
  const sicher = s => klemme(0.5 + ELFER.sicherheit * (s.wert - schnitt) + (TYPEN[s.typ]?.sicher ?? 0) - (s.muede ? 0.08 : 0), 0.1, 0.95);
  const p = {
    s: 0, ich, tore: [0, 0], folge: [], ende: false, mitte: 0, verlauf: [],
    wir: { torwart: wir.torwart.name, halten: ELFER.torwart * tw + hilfe, schuetzen: wir.schuetzen.map(s => { const typ = TYPEN[s.typ] ?? TYPEN.sonst; return { id: s.id, name: s.name, sicher: sicher(s), druck: typ.druck, art: s.art ?? '', bild: (s.muede ? TYPEN.muede : typ).bild, spruch: r.wahl((s.muede ? TYPEN.muede : typ).sprueche), weg: false }; }) },
    // Lieblingsecke, dazu die letzten fünf Elfmeter auf dem Spickzettel
    sie: { torwart: sie.torwart.name, halten: -ELFER.torwart * tw, ehrlich: r.wahl(['koerper', 'augen']), schuetzen: sie.schuetzen.map(s => { const lieb = r.zahl() < 0.14 ? 0 : r.wahl([-1, 1]), blick = r.wahl(['gucker', 'taeuscher', 'neu']); return { name: s.name, sicher: sicher(s), lieb, blick, neigung: r.wahl(['gucker', 'taeuscher']), notiz: r.wahl(NOTIZEN[blick]), weg: false }; }).sort((a, b) => b.sicher - a.sicher) }
  };
  const ziehe = lieb => { const x = r.zahl(); return x < 0.56 ? lieb : r.wahl(SPALTEN.filter(q => q !== lieb)); };
  for (const s of p.sie.schuetzen) { s.zettel = SPALTEN.map(() => 0); for (let i = 0; i < 5; i++) s.zettel[ziehe(s.lieb) + 1]++; }
  p.s = r.s; vorbereiten(p);
  return p;
}
export const dran = p => p.folge.length % 2;           // 0: der Gastgeber schießt, 1: der Gast
export const wirSchiessen = p => dran(p) === p.ich;
export const runde = p => Math.floor(p.folge.length / 2) + 1;
// Wer noch schießen darf. Erst wenn alle einmal dran waren, geht es von vorn los.
export const freie = p => p.wir.schuetzen.map((s, i) => i).filter(i => !p.wir.schuetzen[i].weg);
// Kann dieser Schuss das Elfmeterschießen beenden? Dann zittern die Knie.
export function entscheidend(p) { return [true, false].some(drin => vorbei(p.tore.map((t, i) => t + (drin && i === dran(p) ? 1 : 0)), p.folge.length + 1)); }
function vorbei([a, b], n) {
  if (n > 10) return n % 2 === 0 && a !== b;
  const offen = [5 - Math.ceil(n / 2), 5 - Math.floor(n / 2)];
  return a + offen[0] < b || b + offen[1] < a;
}
// Vor jedem Schuss steht schon fest, was der andere vorhat. Gezeigt werden nur die Zeichen.
function vorbereiten(p) {
  const r = zufall(p.s);
  if (wirSchiessen(p)) {
    if (!freie(p).length) for (const s of p.wir.schuetzen) s.weg = false;
    const bleibt = r.zahl() < Math.min(0.7, ELFER.bleibt + ELFER.gemerkt * p.mitte), plan = bleibt ? 0 : r.wahl([-1, 1]), echt = plan && r.zahl() < ELFER.zeichen ? plan : plan ? -plan : r.wahl([-1, 1]);
    const anders = r.wahl([-1, 1]), k = p.sie.ehrlich === 'koerper'; p.jetzt = { plan, koerper: k ? echt : anders, augen: k ? anders : echt };
  } else {
    if (p.sie.schuetzen.every(s => s.weg)) for (const s of p.sie.schuetzen) s.weg = false;
    const i = p.sie.schuetzen.findIndex(s => !s.weg), s = p.sie.schuetzen[i], x = r.zahl(), spalte = x < 0.56 ? s.lieb : r.wahl(SPALTEN.filter(q => q !== s.lieb));
    const neigung = s.blick === 'neu' ? s.neigung : s.blick, stimmt = r.zahl() < ELFER.notiz, zu = spalte || r.wahl([-1, 1]);
    p.jetzt = { i, ziel: { s: spalte, hoch: r.zahl() < 0.35 }, augen: (neigung === 'gucker') === stimmt ? zu : -zu };
  }
  p.s = r.s;
}
const ruhig = (p, s) => klemme(s.sicher - (entscheidend(p) ? ELFER.druck * (s.druck ?? 1) : 0), 0.05, 0.95);
// So oft geht der Schuss am Tor vorbei. Ein sicherer Schütze halbiert das, ein wackliger verdoppelt es fast.
export const daneben = (p, s, ziel) => klemme(ELFER.daneben[art(ziel)] * (1.9 - 1.8 * ruhig(p, s)), 0.005, 0.6);
const haelt = (p, ziel, sprung, plus, s) => (ziel.s === sprung ? klemme(ELFER.halten[art(ziel)] + plus - 0.3 * (ruhig(p, s) - 0.5), 0.05, 0.97) : ziel.s === 0 ? ELFER.fuss : 0);
function werte(p, r, s, ziel, sprung, plus, keeper) {
  const fehl = r.zahl() < daneben(p, s, ziel), gehalten = !fehl && r.zahl() < haelt(p, ziel, sprung, plus, s), seite = dran(p), drin = !fehl && !gehalten;
  const was = drin ? 'tor' : fehl ? 'daneben' : ziel.s === sprung ? 'gehalten' : 'fuss';
  const e = { seite, drin, art: was, ziel, sprung, schuetze: s.name, keeper, text: r.wahl(ELFERTEXTE[was]).replace('{schuetze}', s.name).replace('{keeper}', keeper).replace('{ecke}', ECKEN[ziel.s]) };
  if (drin) p.tore[seite]++;
  p.folge.push([seite, drin]); s.weg = true; p.s = r.s;
  p.ende = vorbei(p.tore, p.folge.length) || (p.folge.length >= 70 && p.folge.length % 2 === 0);
  if (p.ende && p.tore[0] === p.tore[1]) p.tore[r.ganz(0, 1)]++; // nur theoretisch, wie beim ausgewürfelten Schießen
  if (!p.ende) vorbereiten(p);
  return e;
}
// Unser Schuss: i = Schütze, ziel = { s, hoch }
export function schiesse(p, i, ziel) {
  const s = p.wir.schuetzen[i];
  if (p.ende || !wirSchiessen(p) || !s || s.weg || !SPALTEN.includes(ziel?.s)) return null;
  const j = p.jetzt; p.verlauf.push({ koerper: j.koerper, augen: j.augen, sprung: j.plan }); if (!ziel.s) p.mitte++;
  return werte(p, zufall(p.s), s, { s: ziel.s, hoch: !!ziel.hoch }, j.plan, p.sie.halten, p.sie.torwart);
}
// Der Gegner schießt: sprung = Richtung unseres Torwarts
export function springe(p, sprung) {
  if (p.ende || wirSchiessen(p) || !SPALTEN.includes(sprung)) return null;
  const j = p.jetzt; return werte(p, zufall(p.s), p.sie.schuetzen[j.i], j.ziel, sprung, p.wir.halten, p.wir.torwart);
}
export const gewonnen = p => p.ende && p.tore[p.ich] > p.tore[1 - p.ich];
