// Elfmeterschießen zum Selberspielen, ohne Bildschirm: Wir wählen den Schützen, zielen und dosieren die Kraft. Beim Gegner setzen wir die Handschuhe unseres Torwarts und den Moment des Sprungs.
// Der gegnerische Torwart verrät sich mit Körper oder Augen. Nur eins von beiden ist ehrlich, das merkt man sich von Schuss zu Schuss.
import { ELFER, STRAFSTOSS, POSEN, FIGURMASS, TYPEN, NOTIZEN, ELFERTEXTE, ECKEN } from '../daten/elfmeter.js';
import { TORWARTMASKEN } from '../daten/elfermaske.js';
import { zufall } from './zufall.js';

const klemme = (x, a, b) => Math.max(a, Math.min(b, x));
export const SPALTEN = [-1, 0, 1];
export const spalte = x => (Math.abs(x) < ELFER.mitte ? 0 : Math.sign(x));

// wir und sie: { torwart: { name, wert }, schuetzen: [{ id, name, wert, typ, art (Name des Charakters), muede }] }, ich: 0 daheim, 1 auswärts, hilfe: Torwarttrainer
// einzel: { seite, druck, tore } für einen einzelnen Elfmeter im laufenden Spiel, seite schießt, druck: Er kann das Spiel entscheiden, tore: Spielstand
export function neuesElfer(seed, ich, wir, sie, hilfe = 0, einzel = null) {
  const r = zufall(seed), alle = [...wir.schuetzen, ...sie.schuetzen], schnitt = alle.reduce((a, s) => a + s.wert, 0) / alle.length, tw = (wir.torwart.wert - sie.torwart.wert) / 2;
  const sicher = s => klemme(0.5 + ELFER.sicherheit * (s.wert - schnitt) + (TYPEN[s.typ]?.sicher ?? 0) - (s.muede ? 0.08 : 0), 0.1, 0.95);
  const p = {
    s: 0, ich, ...(einzel ? { einzel: { seite: einzel.seite, druck: !!einzel.druck } } : {}), tore: [...(einzel?.tore ?? [0, 0])], folge: [], ende: false, mitte: 0, verlauf: [],
    wir: { torwart: wir.torwart.name, halten: ELFER.torwart * tw + hilfe, schuetzen: wir.schuetzen.map(s => { const typ = TYPEN[s.typ] ?? TYPEN.sonst; return { id: s.id, name: s.name, sicher: sicher(s), druck: typ.druck, art: s.art ?? '', bild: (s.muede ? TYPEN.muede : typ).bild, spruch: r.wahl((s.muede ? TYPEN.muede : typ).sprueche), weg: false }; }) },
    // Lieblingsecke, dazu die letzten fünf Elfmeter auf dem Spickzettel
    sie: { torwart: sie.torwart.name, halten: -ELFER.torwart * tw, ehrlich: r.wahl(['koerper', 'augen']), schuetzen: sie.schuetzen.map(s => { const lieb = r.zahl() < 0.14 ? 0 : r.wahl([-1, 1]), blick = r.wahl(['gucker', 'taeuscher', 'neu']); return { id: s.id, name: s.name, sicher: sicher(s), lieb, blick, neigung: r.wahl(['gucker', 'taeuscher']), notiz: r.wahl(NOTIZEN[blick]), weg: false }; }).sort((a, b) => b.sicher - a.sicher) }
  };
  const ziehe = lieb => { const x = r.zahl(); return x < 0.56 ? lieb : r.wahl(SPALTEN.filter(q => q !== lieb)); };
  for (const s of p.sie.schuetzen) { s.zettel = SPALTEN.map(() => 0); for (let i = 0; i < 5; i++) s.zettel[ziehe(s.lieb) + 1]++; }
  // Im laufenden Spiel gibt es nur einen Schuss: Was der gegnerische Torwart bei früheren Elfmetern getan hat, steht schon da
  if (einzel) for (let i = 0; i < STRAFSTOSS.merkt; i++) { const { plan, koerper, augen } = zeichen(r, p); p.verlauf.push({ koerper, augen, sprung: plan }); }
  p.s = r.s; vorbereiten(p);
  return p;
}
export const dran = p => p.einzel?.seite ?? p.folge.length % 2;           // 0: der Gastgeber schießt, 1: der Gast
export const wirSchiessen = p => dran(p) === p.ich;
export const runde = p => Math.floor(p.folge.length / 2) + 1;
// Wer noch schießen darf. Erst wenn alle einmal dran waren, geht es von vorn los.
export const freie = p => p.wir.schuetzen.map((s, i) => i).filter(i => !p.wir.schuetzen[i].weg);
// Kann dieser Schuss das Elfmeterschießen beenden? Dann zittern die Knie.
export function entscheidend(p) { if (p.einzel) return p.einzel.druck; return [true, false].some(drin => vorbei(p.tore.map((t, i) => t + (drin && i === dran(p) ? 1 : 0)), p.folge.length + 1)); }
function vorbei([a, b], n) {
  if (n > 10) return n % 2 === 0 && a !== b;
  const offen = [5 - Math.ceil(n / 2), 5 - Math.floor(n / 2)];
  return a + offen[0] < b || b + offen[1] < a;
}
// Was der gegnerische Torwart vorhat und was Körper und Augen dazu zeigen
function zeichen(r, p) {
  const bleibt = r.zahl() < Math.min(0.7, ELFER.bleibt + ELFER.gemerkt * p.mitte), plan = bleibt ? 0 : r.wahl([-1, 1]), echt = plan && r.zahl() < ELFER.zeichen ? plan : plan ? -plan : r.wahl([-1, 1]);
  const anders = r.wahl([-1, 1]), k = p.sie.ehrlich === 'koerper'; return { plan, koerper: k ? echt : anders, augen: k ? anders : echt };
}
// Vor jedem Schuss steht schon fest, was der andere vorhat. Gezeigt werden nur die Zeichen.
function vorbereiten(p) {
  const r = zufall(p.s);
  if (wirSchiessen(p)) {
    if (!freie(p).length) for (const s of p.wir.schuetzen) s.weg = false;
    p.jetzt = zeichen(r, p);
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
// Wo ein Torwart liegt oder steht, wenn seine Handschuhe bei hand sind: pose, Ort (x ab Tormitte, y ab Rasen, in Pixeln) und Drehung nach oben. Danach wird gezeichnet und gehalten, damit beides dasselbe ist.
export function lage(hand, seite = spalte(hand.x)) {
  const x = hand.x * ELFER.tor[0], y = Math.max(14, hand.y * ELFER.tor[1]);
  if (!seite) { const pose = y < 150 ? 'bereit' : 'streckt'; return { pose, seite, x, y: pose === 'bereit' ? 0 : Math.max(0, y - POSEN.streckt.griff), w: 0 }; }
  const lang = q => Math.hypot(POSEN[q].x - POSEN[q].fuss[0], POSEN[q].y - POSEN[q].fuss[1]) * FIGURMASS, steil = Math.asin((y - Math.max(10, y - 150)) / lang('flach')), pose = steil < 0.5 ? 'flach' : 'hoch', q = POSEN[pose];
  return { pose, seite, x, y, w: steil - Math.atan2(q.fuss[1] - q.y, q.x - q.fuss[0]) };
}
// Hat er den Ball in Reichweite der Handschuhe, geht er ganz an den Ball: So steht oder fliegt er dann
export function fanglage(hand, ziel) {
  const seite = spalte(hand.x); if (seite) return lage(ziel, seite);
  const l = lage(hand); for (let q = 0; q <= 130; q += 6) for (const v of [q, -q]) for (const pose of [l.pose, l.pose === 'bereit' ? 'streckt' : 'bereit']) { const n = { ...l, pose, y: pose === 'bereit' ? 0 : Math.max(0, ziel.y * ELFER.tor[1] - POSEN.streckt.griff), x: l.x + v }; if (trifft(n, ziel)) return n; } // im Stehen: den kürzesten Schritt, bis Bein, Handschuh oder Körper am Ball ist
  return l;
}
const felder = Object.fromEntries(Object.entries(TORWARTMASKEN).map(([k, m]) => [k, { b: m.b, z: m.z.split(' ').map(h => [...h].map(c => parseInt(c, 16).toString(2).padStart(4, '0')).join('').padStart(m.b, '0').slice(-m.b)) }]));
// Trifft der Ball den gemalten Torwart? Liefert den Bildpunkt oder null
export function trifft(l, ziel) {
  const dx = ziel.x * ELFER.tor[0] - l.x, dy = ziel.y * ELFER.tor[1] - l.y, m = l.seite || 1, u = dx * m, c = Math.cos(l.w), s = Math.sin(l.w), q = POSEN[l.pose], f = felder[l.pose];
  const px = q.x + (u * c + dy * s) / FIGURMASS, py = q.y - (dy * c - u * s) / FIGURMASS, r = ELFER.ball / FIGURMASS + 5, n = Math.ceil(r / 8);
  for (let j = Math.floor(py / 8) - n; j <= Math.floor(py / 8) + n; j++) for (let i = Math.floor(px / 8) - n; i <= Math.floor(px / 8) + n; i++) if (f.z[j]?.[i] === '1' && Math.hypot(i * 8 + 4 - px, j * 8 + 4 - py) <= r) return [px, py];
  return null;
}
// Berührt der Torwart den Ball? 'hand', 'koerper', 'fuss' oder ''
export function beruehrt(hand, ziel, reich) {
  if (Math.hypot((ziel.x - hand.x) * ELFER.tor[0], ziel.y * ELFER.tor[1] - Math.max(14, hand.y * ELFER.tor[1])) <= reich) return 'hand';
  const l = lage(hand), t = trifft(l, ziel); if (!t) return '';
  return (l.seite ? t[0] < 200 : t[1] > POSEN[l.pose].y - 170) ? 'fuss' : 'koerper';
}
// Reichweite ihrer Handschuhe bei unserem Schuss
export const reichweiteSie = (p, s, kraft) => ELFER.sie.hand * (1 + p.sie.halten + Math.min(0.5, ELFER.sie.weich * Math.max(0, gruen(p, s)[0] - kraft)) - ELFER.sie.fest * Math.max(0, kraft - gruen(p, s)[0]) - ELFER.sie.sauber * (ruhe(p, s) - 0.5));
const rahmen = z => (Math.max(Math.abs(z.x) - 1, z.y - 1) > ELFER.rand ? 'daneben' : z.y > 1 - ELFER.rand ? 'latte' : Math.abs(z.x) > 1 - ELFER.rand ? 'pfosten' : '');
function werte(p, r, s, ziel, hand, reich, keeper) {
  const am = rahmen(ziel), womit = am ? '' : beruehrt(hand, ziel, reich), seite = dran(p), drin = !am && !womit, sprung = spalte(hand.x);
  const was = drin ? 'tor' : am || (womit === 'fuss' ? 'fuss' : 'gehalten');
  const e = { seite, drin, id: s.id ?? 0, art: was, womit, ziel, hand, reich, sprung, schuetze: s.name, keeper, text: r.wahl(ELFERTEXTE[was]).replace('{schuetze}', s.name).replace('{keeper}', keeper).replace('{ecke}', ECKEN[spalte(ziel.x)]) };
  if (drin) p.tore[seite]++;
  p.folge.push([seite, drin]); s.weg = true; p.s = r.s;
  p.ende = !!p.einzel || vorbei(p.tore, p.folge.length) || (p.folge.length >= 70 && p.folge.length % 2 === 0);
  if (p.ende && !p.einzel && p.tore[0] === p.tore[1]) p.tore[r.ganz(0, 1)]++; // nur theoretisch, wie beim ausgewürfelten Schießen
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
