// Elfmeterschießen zum Selberspielen, ohne Bildschirm: Wir wählen den Schützen, zielen und dosieren die Kraft. Beim Gegner setzen wir die Handschuhe unseres Torwarts und den Moment des Sprungs.
// Der gegnerische Torwart verrät sich mit Körper oder Augen. Nur eins von beiden ist ehrlich, das merkt man sich von Schuss zu Schuss.
import { ELFER, TYPEN, NOTIZEN, ELFERTEXTE, ECKEN } from '../daten/elfmeter.js';
import { zufall } from './zufall.js';

const klemme = (x, a, b) => Math.max(a, Math.min(b, x));
export const SPALTEN = [-1, 0, 1];
export const spalte = x => (Math.abs(x) < ELFER.mitte ? 0 : Math.sign(x));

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
// Fadenkreuz: So weit schlägt es aus (Pixel)
export const wackeln = (p, s) => ELFER.wackeln[0] + ELFER.wackeln[1] * (1 - ruhe(p, s));
// Wo das Fadenkreuz zur Zeit t (Sekunden) steht. Drei Schwingungen, die sich nie gleich wiederholen: Man kann ihnen folgen, aber man muss den Moment abpassen. ziel ist der Punkt unter dem Zeiger.
export function fadenkreuz(p, s, ziel, t) {
  const w = wackeln(p, s);
  return { x: ziel.x + w * (0.6 * Math.sin(t * 5.4) + 0.25 * Math.sin(t * 9.7) + 0.15 * Math.sin(t * 2.1)) / ELFER.tor[0], y: ziel.y + w * (0.6 * Math.cos(t * 4.5) + 0.25 * Math.sin(t * 8.3) + 0.15 * Math.sin(t * 1.7)) / ELFER.tor[1] };
}
// Grüner Bereich der Schusskraft [von, bis]: gute Schützen haben viel Platz, schwache und nervöse nur einen schmalen Streifen
export function gruen(p, s) { const g = ELFER.gut, halb = klemme(g.eng + g.je * (ruhe(p, s) - g.ab), g.eng, g.weit) / 2; return [g.um - halb, g.um + halb]; }
// Wohin der Ball bei dieser Kraft fliegt: genau aufs Ziel, mit zu viel Kraft darüber
export const flugziel = (p, s, ziel, kraft) => ({ x: ziel.x, y: ziel.y + ELFER.steigt * Math.max(0, kraft - gruen(p, s)[1]) });
// Wo ein Torwart liegt oder steht, wenn seine Handschuhe bei hand sind. Pixel, x ab Tormitte, y ab Rasen. Danach wird gezeichnet und gehalten, damit beides dasselbe ist.
export function lage(hand, seite = spalte(hand.x)) {
  const hx = hand.x * ELFER.tor[0], hy = Math.max(14, hand.y * ELFER.tor[1]), L = ELFER.figur.lang;
  if (!seite) { const hoch = hy > 180, y = hoch ? Math.max(0, hy - 250) : 0; return { seite, hoch, hx, hy, fx: hx, fy: y, kx: hx, ky: y + (hy < 81 ? 140 : 180) }; }
  const fy = Math.max(10, hy - 150); return { seite, hoch: false, hx, hy, fx: hx - seite * Math.sqrt(L * L - (hy - fy) ** 2), fy, kx: hx, ky: hy };
}
// Berührt der Torwart den Ball? 'hand', 'koerper', 'fuss' oder ''
export function beruehrt(hand, ziel, reich) {
  const l = lage(hand), x = ziel.x * ELFER.tor[0], y = ziel.y * ELFER.tor[1]; if (Math.hypot(x - l.hx, y - l.hy) <= reich) return 'hand';
  const dx = l.kx - l.fx, dy = l.ky - l.fy, t = klemme(((x - l.fx) * dx + (y - l.fy) * dy) / (dx * dx + dy * dy), 0, 1), nah = Math.hypot(x - l.fx - t * dx, y - l.fy - t * dy) <= ELFER.figur.dick + ELFER.figur.ball + (!l.seite && y - l.fy < 100 ? ELFER.figur.stand : 0); // im Stehen sind die Beine breiter als der Körper
  return !nah ? '' : t < 0.4 ? 'fuss' : 'koerper';
}
// Reichweite ihrer Handschuhe bei unserem Schuss
export const reichweiteSie = (p, s, kraft) => ELFER.sie.hand * (1 + p.sie.halten + Math.min(0.5, ELFER.sie.weich * Math.max(0, gruen(p, s)[0] - kraft)) - ELFER.sie.fest * Math.max(0, kraft - gruen(p, s)[0]) - ELFER.sie.sauber * (ruhe(p, s) - 0.5));
const rahmen = z => (Math.max(Math.abs(z.x) - 1, z.y - 1) > ELFER.rand ? 'daneben' : z.y > 1 - ELFER.rand ? 'latte' : Math.abs(z.x) > 1 - ELFER.rand ? 'pfosten' : '');
function werte(p, r, s, ziel, hand, reich, keeper) {
  const am = rahmen(ziel), womit = am ? '' : beruehrt(hand, ziel, reich), seite = dran(p), drin = !am && !womit, sprung = spalte(hand.x);
  const was = drin ? 'tor' : am || (womit === 'fuss' ? 'fuss' : 'gehalten');
  const e = { seite, drin, art: was, womit, ziel, hand, reich, sprung, schuetze: s.name, keeper, text: r.wahl(ELFERTEXTE[was]).replace('{schuetze}', s.name).replace('{keeper}', keeper).replace('{ecke}', ECKEN[spalte(ziel.x)]) };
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
  const j = p.jetzt, k = klemme(kraft, 0, 1), z = flugziel(p, s, { x: klemme(ziel.x, -1.4, 1.4), y: klemme(ziel.y, 0.05, 1.4) }, k), r = zufall(p.s), [mitte, streut] = ELFER.sie.seite; z.y = Math.min(z.y, 1.6);
  const hand = { x: j.plan * klemme(r.normal(mitte, streut), 0.45, 0.88), y: klemme(z.y + r.normal(0, ELFER.sie.hoehe), 0.08, 0.92) }, kullert = klemme((0.45 - k) / 0.3, 0, 1); hand.x += (klemme(z.x, -0.9, 0.9) - hand.x) * kullert; // einen Kullerball holt er sich aus jeder Ecke
  p.verlauf.push({ koerper: j.koerper, augen: j.augen, sprung: j.plan }); if (!spalte(z.x)) p.mitte++;
  return werte(p, r, s, z, hand, reichweiteSie(p, s, k), p.sie.torwart);
}
// Reichweite unserer Handschuhe
export const reichweite = p => ELFER.hand * (1 + p.wir.halten);
// Wo die Handschuhe wirklich sind, wenn der Ball ankommt. zeit: Sekunden zwischen Schuss und Absprung, negativ = zu früh. Wer zu spät springt, bleibt auf halbem Weg hängen.
export function ankunft(h, zeit) { const a = 1 - 0.7 * klemme((zeit - ELFER.genau) / ELFER.spaet, 0, 1); return { x: h.x * a, y: 0.33 + (h.y - 0.33) * a }; }
// Wohin der Gegner wirklich schießt: Wer zu früh springt, dem schiebt er den Ball in die andere Ecke.
export function gegnerziel(p, hand, zeit) {
  const z = p.jetzt.ziel; return zeit < -ELFER.frueh && spalte(hand.x) && spalte(z.x) === spalte(hand.x) ? { x: -z.x, y: z.y } : z;
}
// Der Gegner schießt: hand = Punkt, an den die Handschuhe gehen
export function springe(p, hand, zeit = 0) {
  if (p.ende || wirSchiessen(p) || !punktOk(hand) || !Number.isFinite(zeit)) return null;
  const j = p.jetzt, s = p.sie.schuetzen[j.i], r = zufall(p.s), h = { x: klemme(hand.x, -1, 1), y: klemme(hand.y, 0, 1) }, ziel = { ...gegnerziel(p, h, zeit) };
  if (r.zahl() < ELFER.fehl * (1.9 - 1.8 * ruhe(p, s))) { if (r.zahl() < 0.5) ziel.y = 1.02 + 0.25 * r.zahl(); else ziel.x = (Math.sign(ziel.x) || 1) * (1 + 0.25 * r.zahl()); }
  return werte(p, r, s, ziel, ankunft(h, zeit), reichweite(p), p.wir.torwart);
}
export const gewonnen = p => p.ende && p.tore[p.ich] > p.tore[1 - p.ich];
