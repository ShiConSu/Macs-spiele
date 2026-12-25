// Elfmeterschießen zum Selberspielen, ohne Bildschirm: Wir wählen den Schützen, zielen und dosieren die Kraft. Beim Gegner setzen wir die Handschuhe unseres Torwarts und den Moment des Sprungs.
// Der gegnerische Torwart verrät sich mit Körper oder Augen. Nur eins von beiden ist ehrlich, das merkt man sich von Schuss zu Schuss.
import { ELFER, TYPEN, NOTIZEN, ELFERTEXTE, ECKEN } from '../daten/elfmeter.js';
import { zufall } from './zufall.js';

const klemme = (x, a, b) => Math.max(a, Math.min(b, x));
export const SPALTEN = [-1, 0, 1];
export const spalte = x => (Math.abs(x) < ELFER.mitte ? 0 : Math.sign(x));
const weite = (a, b) => Math.hypot((a.x - b.x) * ELFER.tor[0], (a.y - b.y) * ELFER.tor[1]); // Abstand in Pixeln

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
    const i = p.sie.schuetzen.findIndex(s => !s.weg), s = p.sie.schuetzen[i], x = r.zahl(), seite = x < 0.56 ? s.lieb : r.wahl(SPALTEN.filter(q => q !== s.lieb));
    const neigung = s.blick === 'neu' ? s.neigung : s.blick, stimmt = r.zahl() < ELFER.notiz, zu = seite || r.wahl([-1, 1]);
    p.jetzt = { i, ziel: { x: seite ? seite * (0.6 + 0.34 * r.zahl()) : 0.4 * r.zahl() - 0.2, y: r.zahl() < 0.35 ? 0.6 + 0.33 * r.zahl() : 0.06 + 0.32 * r.zahl() }, anlauf: ELFER.anlauf[0] + (ELFER.anlauf[1] - ELFER.anlauf[0]) * r.zahl(), augen: (neigung === 'gucker') === stimmt ? zu : -zu };
  }
  p.s = r.s;
}
// Wie ruhig ein Schütze gerade ist, 0 bis 1. Der entscheidende Schuss kostet Nerven.
export const ruhe = (p, s) => klemme(s.sicher - (entscheidend(p) ? ELFER.druck * (s.druck ?? 1) : 0), 0.05, 0.95);
// Fadenkreuz: So weit schlägt es aus (Pixel), abhängig vom Schützen und von zu viel Kraft
export const wackeln = (p, s, kraft = 0) => (ELFER.wackeln[0] + ELFER.wackeln[1] * (1 - ruhe(p, s))) * (1 + ELFER.wild * Math.max(0, kraft - ELFER.gut[1]));
// Wo das Fadenkreuz zur Zeit t (Sekunden) steht. Drei Schwingungen, die sich nie gleich wiederholen: Man kann ihnen folgen, aber man muss den Moment abpassen. ziel ist der Punkt unter dem Zeiger.
export function fadenkreuz(p, s, ziel, kraft, t) {
  const w = wackeln(p, s, kraft);
  return { x: ziel.x + w * (0.6 * Math.sin(t * 5.4) + 0.25 * Math.sin(t * 9.7) + 0.15 * Math.sin(t * 2.1)) / ELFER.tor[0], y: ziel.y + w * (0.6 * Math.cos(t * 4.5) + 0.25 * Math.sin(t * 8.3) + 0.15 * Math.sin(t * 1.7)) / ELFER.tor[1] + ELFER.steigt * Math.max(0, kraft - ELFER.gut[1]) };
}
// Wie oft der gegnerische Torwart einen Ball aufs Tor hält, wenn er nach sprung geht (-1, 0, 1)
export function haltequote(p, ziel, kraft, sprung, s) {
  const wo = spalte(ziel.x), g = ELFER.griff; if (wo !== sprung) return wo ? klemme((ELFER.zentral[0] - Math.abs(ziel.x)) * ELFER.zentral[1], 0, 0.6) : ELFER.fuss;
  const [mx, my, bx, by] = sprung ? g.seite : g.mitte;
  return klemme(g.sicher + p.sie.halten - g.ferne * Math.hypot((ziel.x - sprung * mx) / bx, (ziel.y - my) / by) - g.kraft * (kraft - 0.35) - g.sauber * (ruhe(p, s) - 0.5), 0.03, 0.97);
}
const rahmen = z => (Math.max(Math.abs(z.x) - 1, z.y - 1) > ELFER.rand ? 'daneben' : z.y > 1 - ELFER.rand ? 'latte' : Math.abs(z.x) > 1 - ELFER.rand ? 'pfosten' : '');
function werte(p, r, s, ziel, hand, chance, keeper) {
  const am = rahmen(ziel), gehalten = !am && r.zahl() < chance, seite = dran(p), drin = !am && !gehalten, sprung = spalte(hand.x);
  const was = drin ? 'tor' : am || (sprung === spalte(ziel.x) || seite !== p.ich ? 'gehalten' : 'fuss');
  const e = { seite, drin, art: was, ziel, hand, sprung, schuetze: s.name, keeper, text: r.wahl(ELFERTEXTE[was]).replace('{schuetze}', s.name).replace('{keeper}', keeper).replace('{ecke}', ECKEN[spalte(ziel.x)]) };
  if (drin) p.tore[seite]++;
  p.folge.push([seite, drin]); s.weg = true; p.s = r.s;
  p.ende = vorbei(p.tore, p.folge.length) || (p.folge.length >= 70 && p.folge.length % 2 === 0);
  if (p.ende && p.tore[0] === p.tore[1]) p.tore[r.ganz(0, 1)]++; // nur theoretisch, wie beim ausgewürfelten Schießen
  if (!p.ende) vorbereiten(p);
  return e;
}
const punktOk = z => Number.isFinite(z?.x) && Number.isFinite(z?.y);
// Unser Schuss: i = Schütze, ziel = Punkt im oder neben dem Tor (dort stand das Fadenkreuz), kraft 0 bis 1
export function schiesse(p, i, ziel, kraft) {
  const s = p.wir.schuetzen[i];
  if (p.ende || !wirSchiessen(p) || !s || s.weg || !punktOk(ziel) || !Number.isFinite(kraft)) return null;
  const j = p.jetzt, z = { x: klemme(ziel.x, -1.6, 1.6), y: klemme(ziel.y, 0.05, 1.6) }, k = klemme(kraft, 0, 1); p.verlauf.push({ koerper: j.koerper, augen: j.augen, sprung: j.plan }); if (!spalte(z.x)) p.mitte++;
  return werte(p, zufall(p.s), s, z, { x: j.plan * 0.7, y: z.y }, haltequote(p, z, k, j.plan, s), p.sie.torwart);
}
// Reichweite unserer Handschuhe. zeit: Sekunden zwischen Schuss und Absprung, negativ = zu früh
export const reichweite = (p, zeit) => ELFER.hand * (1 + p.wir.halten) * (1 - 0.7 * klemme((Math.abs(zeit) - ELFER.genau) / ELFER.spaet, 0, 1));
// Wohin der Gegner wirklich schießt: Wer zu früh springt, dem schiebt er den Ball in die andere Ecke.
export function gegnerziel(p, hand, zeit) {
  const z = p.jetzt.ziel; return zeit < -ELFER.frueh && spalte(hand.x) && spalte(z.x) === spalte(hand.x) ? { x: -z.x, y: z.y } : z;
}
// Der Gegner schießt: hand = Punkt, an den die Handschuhe gehen
export function springe(p, hand, zeit = 0) {
  if (p.ende || wirSchiessen(p) || !punktOk(hand) || !Number.isFinite(zeit)) return null;
  const j = p.jetzt, s = p.sie.schuetzen[j.i], r = zufall(p.s), h = { x: klemme(hand.x, -1, 1), y: klemme(hand.y, 0, 1) }, ziel = { ...gegnerziel(p, h, zeit) };
  if (r.zahl() < ELFER.fehl * (1.9 - 1.8 * ruhe(p, s))) { if (r.zahl() < 0.5) ziel.y = 1.02 + 0.25 * r.zahl(); else ziel.x = (Math.sign(ziel.x) || 1) * (1 + 0.25 * r.zahl()); }
  return werte(p, r, s, ziel, h, klemme((1 - weite(h, ziel) / reichweite(p, zeit)) * 2.1 - 0.25 * (ruhe(p, s) - 0.5), 0, 0.95), p.wir.torwart);
}
export const gewonnen = p => p.ende && p.tore[p.ich] > p.tore[1 - p.ich];
